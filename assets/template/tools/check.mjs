// node tools/check.mjs [movie.mp4]    Requires ffmpeg + ffprobe on PATH.
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const out = join(root, 'out');
const movie = process.argv[2] ? resolve(process.argv[2]) : join(out, 'film.mp4');
const ffprobe = process.env.FFPROBE_BIN || 'ffprobe';
const ffmpeg = process.env.FFMPEG_BIN || 'ffmpeg';
const report = { movie: basename(movie), errors: [] };
mkdirSync(out, { recursive: true });

// Stream decoded frame records and PCM, keeping memory independent of runtime.
async function run(bin, args, consume) {
  const p = spawn(bin, ['-v', 'error', ...args], {
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  });
  let errors = '';
  p.stderr.on('data', (data) => {
    errors = (errors + data).slice(-1200);
  });
  const status = new Promise((ok, fail) => {
    p.once('error', (e) => fail(new Error(`${basename(bin)}: ${e.code}`)));
    p.once('close', ok);
  });
  const [code] = await Promise.all([status, consume(p.stdout)]);
  if (code !== 0 || errors.trim()) {
    console.error(errors.trim());
    throw new Error(`${basename(bin)} failed while reading ${report.movie}`);
  }
}

function check(ok, reason) {
  if (!ok) report.errors.push(reason);
}

// Each row shows first, middle and last frame. Keep both ends of long stories.
function samples(lengths) {
  const count = Math.min(16, lengths.length);
  const chosen = new Set(
    Array.from({ length: count }, (_, i) =>
      Math.round((i * (lengths.length - 1)) / Math.max(count - 1, 1)),
    ),
  );
  let start = 0;
  const ids = new Set();
  lengths.forEach((n, i) => {
    if (chosen.has(i)) {
      ids.add(start);
      ids.add(start + Math.floor(n / 2));
      ids.add(start + n - 1);
    }
    start += n;
  });
  return [...ids];
}

async function inspect() {
  const story = JSON.parse(readFileSync(join(root, 'story.json'), 'utf8').replace(/^\uFEFF/, ''));
  const fps = story.fps;
  const lengths = story.scenes.map((s) => Math.round(s.duration * fps));
  if (fps !== 30 || !lengths.length || lengths.some((n) => !Number.isSafeInteger(n) || n < 1))
    throw new Error('Expected a 30 fps story with at least one frame per scene');
  const frames = lengths.reduce((a, b) => a + b, 0);
  const seconds = frames / fps;
  report.expected = { frames, fps, seconds, audio: Boolean(story.audio || story.sound) };

  let meta = '';
  await run(
    ffprobe,
    [
      '-show_entries',
      'stream=codec_type,codec_name,width,height,pix_fmt,avg_frame_rate,start_time,duration,sample_rate',
      '-of',
      'json',
      movie,
    ],
    async (stream) => {
      for await (const chunk of stream) meta += chunk;
    },
  );
  const { streams } = JSON.parse(meta);
  const video = streams.filter((s) => s.codec_type === 'video');
  const audio = streams.filter((s) => s.codec_type === 'audio');
  if (video.length !== 1 || audio.length > 1)
    throw new Error('Expected one video and at most one audio stream');
  const [v] = video,
    [a] = audio;
  report.streams = streams;
  const [num, den] = v.avg_frame_rate.split('/').map(Number);
  check(v.codec_name === 'h264' && ['yuv420p', 'yuvj420p'].includes(v.pix_fmt), 'Expected H.264 4:2:0');
  check(v.width === 1080 && v.height === 1920 && num / den === fps, 'Expected 1080 × 1920 at 30 fps');
  check(
    Math.abs(+v.start_time) < 0.001 && Math.abs(v.duration - seconds) < 0.001,
    'Video start or duration mismatch',
  );
  check(!report.expected.audio || a, 'Expected an audio stream');
  if (a) {
    check(a.codec_name === 'aac', 'Expected AAC');
    check(Math.abs(a.start_time - v.start_time) <= 1 / fps, 'Audio starts more than one frame out of sync');
    check(Math.abs(a.duration - seconds) <= 1 / fps, 'Audio duration mismatch');
  }

  // Probe decoded frames, not just nb_frames or the container duration.
  let seen = 0,
    samplesRead = 0,
    videoDrift = 0,
    audioDrift = 0;
  await run(
    ffprobe,
    ['-show_frames', '-show_entries', 'frame=media_type,pts_time,nb_samples', '-of', 'compact=p=0', movie],
    async (stream) => {
      for await (const line of createInterface({ input: stream, crlfDelay: Infinity })) {
        const fields = Object.fromEntries(line.split('|').map((part) => part.split('=')));
        if (fields.media_type === 'video') {
          videoDrift = Math.max(videoDrift, Math.abs(fields.pts_time - seen / fps));
          seen++;
        } else if (fields.media_type === 'audio') {
          audioDrift = Math.max(audioDrift, Math.abs(fields.pts_time - samplesRead / a.sample_rate));
          samplesRead += +fields.nb_samples;
        }
      }
    },
  );
  report.decoded = { frames: seen, samplesPerChannel: samplesRead, videoDrift, audioDrift };
  check(seen === frames && videoDrift < 0.001, 'Decoded frame count or presentation timestamps mismatch');
  if (a) {
    check(audioDrift <= 1 / fps, 'Audio presentation timestamps drift by over one frame');
    check(
      Math.abs(samplesRead / a.sample_rate - seconds) <= 1 / fps + 1024 / a.sample_rate,
      'Decoded audio length mismatch including AAC padding',
    );
  }
  if (seen !== frames) return;

  const ids = samples(lengths);
  const select = ids.map((n) => 'eq(n,' + n + ')').join('+');
  const vf = `select='${select}',scale=216:384,tile=3x${Math.ceil(ids.length / 3)}:nb_frames=${ids.length}:padding=2`;
  const args = [
    '-xerror',
    '-nostdin',
    '-y',
    '-i',
    movie,
    '-map',
    '0:v:0',
    '-vf',
    vf,
    '-frames:v',
    '1',
    '-q:v',
    '2',
    '-update',
    '1',
    join(out, 'cuts.jpg'),
  ];
  if (a) args.push('-map', '0:a:0', '-f', 's16le', 'pipe:1');
  let audible = false;
  await run(ffmpeg, args, async (stream) => {
    for await (const chunk of stream) if (!audible) audible = chunk.some((byte) => byte !== 0);
  });
  if (a) check(audible, 'Decoded audio is entirely silent');
  report.contactSheet = { file: 'cuts.jpg', frames: ids };
}

try {
  await inspect();
} catch (error) {
  report.errors.push(error.code || error.message);
}
report.passed = report.errors.length === 0;
writeFileSync(join(out, 'qa.json'), JSON.stringify(report, null, 2) + '\n');
console.log(report.passed ? 'PASS' : 'FAIL', 'out/qa.json', ...report.errors);
if (!report.passed) process.exitCode = 1;
