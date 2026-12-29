import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Avatar, Star, full, reveal, smooth, unit, xy } from './lib';
import './device.css';

const mint = '#a9f1dd';
const numberSegments = [
  'abcdef',
  'bc',
  'abdeg',
  'abcdg',
  'bcfg',
  'acdfg',
  'acdefg',
  'abc',
  'abcdefg',
  'abcdfg',
];
const polygons = [
  '10,0 73,0 79,6 71,13 13,13 5,6',
  '73,16 81,9 87,15 87,64 80,71 73,65',
  '73,84 80,77 87,84 87,133 81,140 73,133',
  '14,136 72,136 79,143 73,149 10,149 5,143',
  '0,84 7,77 14,84 14,133 6,140 0,133',
  '0,15 6,9 14,16 14,65 7,71 0,64',
  '15,68 71,68 78,74 71,81 15,81 8,74',
];

function Digits({ year }) {
  return (
    <svg width="568" height="198" viewBox="0 0 430 150" style={{ color: mint }}>
      {String(year)
        .split('')
        .map((n, j) => (
          <g transform={'translate(' + j * 114 + ' 0)'} key={j}>
            {polygons.map((points, i) => (
              <polygon
                key={i}
                points={points}
                fill="currentColor"
                opacity={numberSegments[+n]?.includes('abcdefg'[i]) ? 1 : 0.062}
              />
            ))}
          </g>
        ))}
    </svg>
  );
}

// Avoid random state. The frame at any time must survive seeking backwards in Studio.
function Stars({ t }) {
  return (
    <div className="sd-sky">
      <svg style={full} width="100%" height="100%">
        {Array.from({ length: 124 }, (_, i) => (
          <circle
            key={i}
            cx={((i * 47.63 + 5) % 100) + '%'}
            cy={((i * i * 13.31 + 11) % 100) + '%'}
            r={i % 7 === 0 ? 2.3 : 1.3}
            fill="#d8f9ff"
            opacity={0.35 + 0.22 * Math.sin(i * 2.54 + t * 1.6)}
          />
        ))}
      </svg>
    </div>
  );
}

const widest = (s) => Math.max(1, ...s.split('\n').map((line) => Array.from(line).length));
const Caret = ({ t }) => <i className="sd-caret" style={{ opacity: t % 0.82 < 0.49 ? 1 : 0 }} />;

export function Title({ story, scene, t }) {
  const phase = unit(t, 0, scene.duration);
  const lines = scene.text.split('\n');
  const size = Math.min(91, Math.floor(866 / widest(scene.text)));
  return (
    <AbsoluteFill className="sd-intro">
      <Stars t={t} />
      <div style={{ ...full, opacity: smooth(phase, 0, 0.08) * (1 - smooth(phase, 0.91, 1)) }}>
        <div className="sd-titlerule">
          <Star size={58 + Math.sin(t * 3) * 4} />
        </div>
        <div className="sd-title" style={{ fontSize: Math.min(65, 773 / widest(story.title)) }}>
          {story.title}
        </div>
        <div
          style={{
            ...xy(0, 716, 1080, 212),
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'end',
            gap: 26,
          }}
        >
          <Digits year={story.year} />
          <span style={{ fontSize: 62, color: mint, lineHeight: 1.25 }}>年</span>
        </div>
        <div style={{ ...xy(80, 1008, 920), fontSize: size, lineHeight: 1.54, fontWeight: 600 }}>
          {lines.map((line, i) => {
            const start = 0.08 + (0.59 * i) / lines.length;
            const end = start + 0.56 / lines.length;
            // Keep each line anchored at its final width as the letters appear.
            return (
              <div key={i} style={{ whiteSpace: 'pre' }}>
                <span style={{ position: 'relative', display: 'inline-block', textAlign: 'left' }}>
                  <span style={{ visibility: 'hidden' }}>{line || ' '}</span>
                  <span style={xy(0, 0)}>
                    {reveal(line, phase, start, end)}
                    {i === lines.length - 1 && phase >= end && <Caret t={t} />}
                  </span>
                </span>
              </div>
            );
          })}
        </div>
        <div className="sd-disclosure">{story.disclosure}</div>
      </div>
    </AbsoluteFill>
  );
}

// Alternating growth rings and seams run the length of the desk.
function Desk() {
  return (
    <div className="sd-desk">
      <svg viewBox="0 0 1080 1920" width="1080" height="1920" style={full}>
        {Array.from({ length: 240 }, (_, i) => {
          const y = i * 8 + Math.sin(i) * 4;
          const n = 32 * Math.sin(0.29 * i),
            m = n + Math.cos(i * 1.2) * 3;
          return (
            <path
              key={i}
              d={'M-8 ' + y + ' q220 ' + n + ' 454 1 t650 ' + m}
              stroke={i % 3 ? '#572913' : '#ffd28c'}
              fill="none"
              opacity={0.09 + (i % 6) * 0.022}
              strokeWidth={1 + (i % 4)}
            />
          );
        })}
        {[273, 842, 1434, 1809].map((y) => (
          <g key={y}>
            <path d={'M0 ' + y + 'h1080'} stroke="#46240d" strokeWidth="8" opacity=".6" />
            <path d={'M0 ' + (y + 6) + 'h1080'} stroke="#ffd6a0" strokeWidth="3" opacity=".34" />
          </g>
        ))}
      </svg>
      <div className="sd-notebook">
        <div className="sd-clip" />
      </div>
      <div className="sd-pencil">
        <i />
        <b />
      </div>
    </div>
  );
}

const rows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
const functions = ['英汉', '汉英', '例句', '生词', '复习', '设置'];

function Keyboard({ letter }) {
  return (
    <div className="sd-base">
      <div className="sd-keybed">
        <div className="sd-keyrow" style={{ gap: 17 }}>
          {functions.map((key) => (
            <div className="sd-key sd-fn" key={key}>
              {key}
            </div>
          ))}
          <div className="sd-key sd-fn sd-power">开关</div>
        </div>
        {rows.map((row, i) => (
          <div className="sd-keyrow" key={row} style={{ paddingLeft: i * 22 }}>
            {row.split('').map((c, j) => (
              <div className={'sd-key' + (letter === c ? ' sd-pushed' : '')} key={c}>
                {c}
                {!i && <small>{(j + 1) % 10}</small>}
              </div>
            ))}
            {i === 2 && <div className="sd-key sd-long">退格</div>}
          </div>
        ))}
        <div className="sd-keyrow">
          {['切换', '符号', '空格', '确认', '返回'].map((key, i) => (
            <div key={key} className="sd-key sd-long" style={{ width: [116, 109, 266, 135, 105][i] }}>
              {key}
            </div>
          ))}
        </div>
        <div className="sd-pad">
          {[0, 90, 180, 270].map((a) => (
            <i key={a} style={{ transform: 'rotate(' + a + 'deg)' }} />
          ))}
          <b>OK</b>
        </div>
        <div className="sd-grille" />
      </div>
    </div>
  );
}

function Query({ scene, phase }) {
  return (
    <>
      <div className="sd-bar">
        英汉词典　›　查询<small>{scene.time}</small>
      </div>
      <div style={{ ...xy(42, 108), fontSize: Math.min(81, 1220 / widest(scene.word)), lineHeight: 1.16 }}>
        {reveal(scene.word, phase, 0, 0.31)}
        {phase < 0.34 && <Caret t={0} />}
      </div>
      <div
        className="sd-meaning"
        style={{ opacity: smooth(phase, 0.31, 0.37), fontSize: Math.min(63, 814 / widest(scene.meaning)) }}
      >
        {scene.meaning}
      </div>
    </>
  );
}

function Link({ name, phase, t }) {
  const glow = 62 + 60 * Math.sin(phase * Math.PI);
  return (
    <div style={{ ...full, color: '#e7ffff', textAlign: 'center' }}>
      <Stars t={t} />
      <div style={{ ...xy(0, 38, '100%'), fontSize: 58 }}>{name}</div>
      <Star size={glow} style={{ ...xy(454 - glow / 2, 179 - glow / 2), color: mint }} />
      <div style={{ ...xy(0, 251, '100%'), fontSize: 40, letterSpacing: 7 }}>
        {phase > 0.82 ? '连接成功' : '正在连接'}
      </div>
      <div style={{ ...xy(210, 332, 488, 6), background: '#738fa977' }}>
        <div style={{ width: phase * 100 + '%', height: '100%', background: mint }} />
      </div>
    </div>
  );
}

function Conversation({ scene, story, state, t }) {
  const { active, threads, input } = state;
  const latest = threads[active].at(-1);
  const who = input ? 'me' : (latest?.who ?? active);
  const message = input || latest?.text || '';
  const typed = !input && latest && who !== 'me' ? reveal(message, t, latest.at, latest.at + 0.7) : message;
  const font = Math.min(62, Math.floor(814 / widest(message)));
  return (
    <>
      <div className="sd-bar">
        <Avatar story={story} who={active} t={t} size={62} online round={5} style={{ marginRight: 22 }} />
        {story.people[active].name}
        <small>
          <i />
          在线
        </small>
      </div>
      <div className="sd-speaker">
        <span className={who === 'me' ? 'sd-self' : undefined}>{story.people[who].name}</span>
        <span style={{ marginLeft: 15 }}>›</span>
        <small>{scene.time}</small>
      </div>
      <div className="sd-msg" style={{ fontSize: font }}>
        {typed}
        <Caret t={t} />
      </div>
    </>
  );
}

export function Device({ story, scene, state, t }) {
  const boot = scene.boot;
  const phase = boot > 0 ? unit(t, 0, boot) : 1;
  const scale = 1 + 0.113 * smooth(phase, 0.46, 0.97) + 0.022 * unit(t, 0, scene.duration);
  const letter =
    phase < 0.31 ? scene.word.toUpperCase()[Math.floor((phase / 0.31) * scene.word.length)] : '';
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#27160b' }}>
      <Desk />
      <div className="sd-device" style={{ transform: 'scale(' + scale + ')' }}>
        <Keyboard letter={letter} />
        <div className="sd-lid">
          <div className="sd-lcd">
            {phase < 0.6 ? (
              <Query phase={phase} scene={scene} />
            ) : phase < 1 ? (
              <Link name={story.people[state.active].name} t={t} phase={smooth(phase, 0.6, 0.98)} />
            ) : (
              <Conversation scene={scene} story={story} state={state} t={t} />
            )}
            <div className="sd-lcd-glass" />
            <div
              style={{
                ...full,
                opacity: Math.max(0, 1 - Math.abs(phase - 0.6) * 19),
                background: '#f9fffa',
              }}
            />
          </div>
        </div>
        <div className="sd-hinge">
          <i />
          <i />
          <i />
        </div>
      </div>
      <div className="sd-light" />
    </AbsoluteFill>
  );
}
