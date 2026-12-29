import React from 'react';
import {
  AbsoluteFill,
  Composition,
  Sequence,
  registerRoot,
  useCurrentFrame,
  useVideoConfig,
  Html5Audio,
  Img,
  staticFile,
  delayRender,
  continueRender,
  cancelRender,
} from 'remotion';
import story from '../story.json';
import { compile, atTime } from './timeline.mjs';
import { Title, Device } from './Device';
import Desktop from './Desktop';
import { xy, smooth, reveal, full, Star } from './lib';

const film = compile(story);
const family = '"DramaText","Microsoft YaHei","PingFang SC","Noto Sans CJK SC","Noto Sans SC",sans-serif';
if (story.font && typeof document !== 'undefined') {
  const handle = delayRender('Loading local typeface');
  new FontFace('DramaText', 'url("' + staticFile(story.font) + '")')
    .load()
    .then((f) => {
      document.fonts.add(f);
      continueRender(handle);
    })
    .catch(cancelRender);
}

function ImageShot({ scene, t }) {
  return (
    <Img
      src={staticFile(scene.src)}
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        objectPosition: scene.position ?? 'center',
        transform: 'scale(' + (1 + (0.035 * t) / scene.duration) + ')',
      }}
    />
  );
}
function Note({ scene, t }) {
  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(ellipse at 20% 0%,#5986a0,#19324a 78%)',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          width: 954,
          border: '6px solid #376a9c',
          borderRadius: 12,
          background: '#fffcf1',
          boxShadow: '0 32px 80px #12233870',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            fontSize: 46,
            color: 'white',
            background: 'linear-gradient(#77baf1,#2770b3)',
            padding: '17px 34px',
          }}
        >
          {scene.label ?? '邮件草稿'}
        </div>
        <div
          style={{
            padding: '34px 55px',
            borderBottom: '2px solid #bfcccf',
            background: '#f1f5f8',
            fontSize: 49,
            color: '#365676',
          }}
        >
          {scene.subject ?? story.title}
        </div>
        <div
          style={{
            padding: 54,
            height: 940,
            fontSize: 55,
            lineHeight: 1.68,
            whiteSpace: 'pre-wrap',
            overflowWrap: 'anywhere',
          }}
        >
          {reveal(scene.text, t, 0, scene.duration * 0.7)}
          <span style={{ opacity: t % 1 < 0.54 ? 1 : 0 }}>│</span>
        </div>
      </div>
    </AbsoluteFill>
  );
}

const shots = { device: Device, title: Title, desktop: Desktop, image: ImageShot, note: Note };
function Shot({ scene }) {
  // Use the local Sequence clock even if Studio mounts a shot early.
  const t = Math.max(0, Math.min(scene.length - 1, useCurrentFrame())) / story.fps;
  const state = atTime(scene, t);
  const View = shots[scene.kind];
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <View {...{ scene, state, t, story }} />
    </AbsoluteFill>
  );
}
function Frame({ children }) {
  return (
    <AbsoluteFill
      style={{
        background: '#050d1c',
        color: '#12233a',
        fontFamily: family,
        lineHeight: 1.32,
        overflow: 'hidden',
      }}
    >
      <style>{'*{box-sizing:border-box}'}</style>
      {children}
    </AbsoluteFill>
  );
}
function Movie() {
  const f = useCurrentFrame(),
    { fps } = useVideoConfig();
  const time = f / fps;
  const subtitle = story.captions?.find((c) => time >= c.start && time < c.end);
  return (
    <Frame>
      {story.audio && <Html5Audio src={staticFile(story.audio)} volume={story.volume ?? 1} />}
      {story.sound && <Html5Audio src={staticFile('_screen-fx.wav')} volume={story.fxVolume ?? 1} />}
      {film.scenes.map((scene) => (
        <Sequence
          key={scene.from}
          from={scene.from}
          name={scene.name ?? scene.kind}
          durationInFrames={scene.length}
        >
          <Shot scene={scene} />
        </Sequence>
      ))}
      {subtitle && (
        <div
          style={{
            ...xy(40, 1524, 1000),
            textAlign: 'center',
            fontWeight: 700,
            fontSize: 57,
            whiteSpace: 'pre-wrap',
            lineHeight: 1.48,
            color: 'white',
            WebkitTextStroke: '9px #0d1a27',
            paintOrder: 'stroke fill',
          }}
        >
          {subtitle.text}
        </div>
      )}
      <div
        style={{
          ...full,
          background: '#050c17',
          opacity: smooth(f, Math.max(0, film.frames - 16), film.frames - 1),
        }}
      />
    </Frame>
  );
}
function Cover() {
  const first = film.scenes.find((s) => s.kind === 'title');
  return (
    <Frame>
      <AbsoluteFill
        style={{
          background: 'radial-gradient(ellipse at 64% 26%,#184264,#080f21 72%)',
          color: '#fceecf',
          textAlign: 'center',
        }}
      >
        {Array.from({ length: 90 }, (_, i) => (
          <div
            key={i}
            style={{
              ...xy((i * 73) % 1080, (i * i * 47) % 1920, 4, 4),
              background: '#bceafa',
              borderRadius: 3,
              opacity: 0.15 + (i % 9) / 20,
            }}
          />
        ))}
        <div style={{ marginTop: 300 }}>
          <Star size={120} style={{ color: '#a4f4dc' }} />
        </div>
        <div style={{ fontSize: 52, color: '#a4f4dc', letterSpacing: 8, marginTop: 65 }}>{story.year}</div>
        <div
          style={{
            fontSize: Math.min(150, 923 / Array.from(story.title).length),
            fontWeight: 700,
            marginTop: 120,
          }}
        >
          {story.title}
        </div>
        <div style={{ fontSize: 68, whiteSpace: 'pre-wrap', lineHeight: 1.63, margin: '150px 70px 0' }}>
          {story.tagline ?? first?.text}
        </div>
        <div style={{ ...xy(0, 1750, '100%'), fontSize: 30, color: '#ccddea' }}>{story.disclosure}</div>
      </AbsoluteFill>
    </Frame>
  );
}

const base = { width: 1080, height: 1920, fps: story.fps };
const Root = () => (
  <>
    <Composition {...base} id="Film" component={Movie} durationInFrames={film.frames} />
    <Composition {...base} id="Cover" component={Cover} durationInFrames={1} />
  </>
);
registerRoot(Root);
