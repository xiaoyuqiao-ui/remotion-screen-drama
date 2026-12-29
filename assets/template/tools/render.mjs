import { bundle } from '@remotion/bundler';
import { openBrowser, selectComposition, renderMedia, renderStill } from '@remotion/renderer';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { compile } from '../src/timeline.mjs';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const story = JSON.parse(fs.readFileSync('story.json', 'utf8'));
const timeline = compile(story);
const proof = process.argv.includes('--proof');
const concurrency = Number(process.env.FILM_JOBS || 4);
const url = await bundle({ entryPoint: path.resolve('src/index.jsx'), publicDir: path.resolve('public') });
const browser = await openBrowser('chrome', { logLevel: 'error' });
try {
  const options = {
    serveUrl: url,
    puppeteerInstance: browser,
    timeoutInMilliseconds: 60000,
    logLevel: 'error',
  };
  const composition = await selectComposition({ ...options, id: 'Film' });
  const cover = await selectComposition({ ...options, id: 'Cover' });
  await renderStill({
    ...options,
    composition: cover,
    frame: 0,
    output: 'out/cover.jpg',
    imageFormat: 'jpeg',
    jpegQuality: 96,
  });
  if (proof) {
    const idx = process.argv.indexOf('--at');
    const points =
      idx < 0
        ? timeline.scenes.flatMap((s) => [0.21, 0.59, 0.88].map((x) => s.from + Math.floor(s.length * x)))
        : process.argv[idx + 1].split(',').map((t) => Math.round(Number(t) * story.fps));
    if (points.length > 48 || points.some((i) => !Number.isInteger(i) || i < 0 || i >= timeline.frames))
      throw Error('Choose up to 48 timestamps inside the film with --at 1,3.5,8');
    const dir = fs.mkdtempSync(path.join('out', 'proof-'));
    for (const [i, frame] of points.entries())
      await renderStill({
        ...options,
        composition,
        frame,
        output: path.join(dir, String(i).padStart(2, '0') + '.jpg'),
        scale: 0.5,
        imageFormat: 'jpeg',
        jpegQuality: 96,
      });
    const cols = Math.min(points.length, points.length > 12 ? 6 : 3);
    execFileSync(
      process.env.FFMPEG_BIN || 'ffmpeg',
      [
        '-nostdin',
        '-v',
        'error',
        '-y',
        '-i',
        path.join(dir, '%02d.jpg'),
        '-vf',
        'scale=270:480:flags=lanczos,tile=' +
          cols +
          'x' +
          Math.ceil(points.length / cols) +
          ':nb_frames=' +
          points.length +
          ':padding=4:color=0x12253a',
        '-frames:v',
        '1',
        '-q:v',
        '2',
        'out/proof.jpg',
      ],
      { stdio: 'inherit' },
    );
    console.log('out/proof.jpg, individual frames in', dir, points);
  } else {
    let last = -1;
    await renderMedia({
      ...options,
      composition,
      codec: 'h264',
      colorSpace: 'bt709',
      crf: 16,
      x264Preset: 'veryfast',
      imageFormat: 'png',
      pixelFormat: 'yuv420p',
      audioCodec: 'aac',
      concurrency,
      overwrite: true,
      outputLocation: 'out/film.mp4',
      onProgress: ({ progress }) => {
        const n = Math.floor(progress * 10);
        if (n > last) {
          last = n;
          console.log(n * 10 + '%');
        }
      },
    });
    console.log('out/film.mp4');
  }
} finally {
  await browser.close({ silent: true });
}
