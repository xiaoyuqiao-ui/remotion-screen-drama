import React from 'react';
import { Avatar, Icon, Pointer, Type, xy, smooth, out, lerp } from './lib';
import './desktop.css';

const contacts = ['peer', 'guide'];
const pad = (value) => String(value).padStart(2, '0');

function clock(base, seconds) {
  const [h, m] = (base || '20:16').split(':').map(Number);
  const now = (h * 3600 + m * 60 + Math.floor(seconds) + 86400) % 86400;
  return [Math.floor(now / 3600), Math.floor(now / 60) % 60, now % 60].map(pad).join(':');
}

function Wallpaper() {
  // A static landscape keeps the movement of the cursor and status line legible.
  const prefix = React.useId().replace(/:/g, '');
  return (
    <svg width="1080" height="1830" style={xy(0, 0)} viewBox="0 0 1080 1830">
      <defs>
        <linearGradient id={prefix + 'mist'} x1="0" y1="0" x2="0.13" y2="1">
          <stop stopColor="#fff" />
          <stop offset=".64" stopColor="#e0efff" />
          <stop offset="1" stopColor="#b0d7fc" stopOpacity=".1" />
        </linearGradient>
        <linearGradient id={prefix + 'hill'} x1=".1" y1="0" x2=".9" y2="1">
          <stop stopColor="#b8e84e" />
          <stop offset=".5" stopColor="#70bc25" />
          <stop offset="1" stopColor="#257a1b" />
        </linearGradient>
        <path
          id={prefix + 'cloud'}
          d="M0 115 Q8 66 73 70 Q99 13 156 38 Q235 -53 299 56 Q392 41 408 115 C262 148 145 153 0 115Z"
        />
      </defs>
      {[
        [652, 146, 1.45, 0.76],
        [-230, 349, 2.12, 0.88],
        [359, 831, 2.65, 0.89],
        [-114, 1033, 1.35, 0.91],
      ].map(([x, y, size, alpha], i) => (
        <use
          key={i}
          href={'#' + prefix + 'cloud'}
          transform={'translate(' + x + ' ' + y + ') scale(' + size + ')'}
          fill={'url(#' + prefix + 'mist)'}
          opacity={alpha}
        />
      ))}
      <path d="M0 1327 Q280 1304 488 1274 Q770 1196 1080 1258 V1830 H0Z" fill="#79b875" />
      <path
        d="M0 1206 Q276 1173 680 1307 Q830 1348 1080 1398 V1830 H0Z"
        fill={'url(#' + prefix + 'hill)'}
      />
      <path d="M0 1540 Q630 1365 1080 1423 V1830 H0Z" fill="#5caa29" />
      <path d="M0 1510 Q682 1429 1080 1553 V1830 H0Z" fill={'url(#' + prefix + 'hill)'} />
      <path d="M0 1624 Q410 1560 1080 1715 V1830 H0Z" fill="#286e14" opacity=".18" />
      <g transform="translate(660 1400)">
        <ellipse cx="59" cy="173" rx="148" ry="11" fill="#265411" opacity=".45" />
        <path d="M-8 177 L-5 51 L6 51 L10 177Z" fill="#524024" />
        <path d="M0 -57 Q66 -4 51 37 Q102 114 -1 118 Q-89 109 -50 30 Q-47 -19 0 -57" fill="#155425" />
        <path d="M0 -57 Q-45 3 -29 59 Q-37 106 6 112 Q-85 122 -56 38 Q-63 3 0 -57" fill="#2c7829" />
        <path d="M0 -57 Q-54 -15 -37 45 Q-60 16 -38 -20Z" fill="#67972a" />
      </g>
    </svg>
  );
}

function Background({ story, scene, t, state }) {
  return (
    <>
      <Wallpaper />
      {['我的电脑', '我的文档', '即时消息', '电子邮件', '音乐播放'].map((label, i) => (
        <div
          key={label}
          style={{
            ...xy(8, 57 + i * 182, 192),
            textAlign: 'center',
            color: 'white',
            fontSize: 33,
            textShadow: '2px 3px 5px #041942',
          }}
        >
          <Icon
            name={['pc', 'folder', 'msg', 'mail', 'music'][i]}
            size={94}
            style={{ filter: 'drop-shadow(3px 4px 2px #12254444)', marginBottom: 4 }}
          />
          <div>{label}</div>
        </div>
      ))}
      <div className="player-skin" style={xy(364, 37, 657, 132)}>
        <div className="player-lcd">
          <span className="cut">01.　立体声　 /　 STEREO</span>
          <div className="levels">
            {Array.from({ length: 22 }, (_, i) => (
              <span
                key={i}
                style={{
                  height:
                    6 +
                    Math.round(6 * Math.abs(Math.cos(t * 3 + i * 0.43) * Math.sin(0.82 * i - t * 4))) * 6,
                }}
              />
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '5px 12px' }}>
          <Icon name="music" size={37} />
          <span style={{ fontSize: 25, color: 'white' }}>
            {pad(Math.floor(t / 60))}:{pad(Math.floor(t % 60))}
          </span>
          <div
            style={{
              flex: 1,
              height: 7,
              borderRadius: 5,
              background: '#232e42',
              boxShadow: '0 1px 2px #fff7',
            }}
          >
            <div
              style={{
                height: 7,
                width: (t % 240) / 2.4 + '%',
                background: '#6ddaff',
                position: 'relative',
              }}
            >
              <i
                style={{
                  ...xy('100%', -7, 15, 20),
                  background: 'linear-gradient(#fff,#9ab3ce)',
                  border: '1px solid #445266',
                }}
              />
            </div>
          </div>
        </div>
      </div>
      <div className="taskbar">
        <div className="start">
          <Icon name="pc" size={45} />
          开始
        </div>
        {contacts.map((k) => (
          <div key={k} className={'task ' + (state.active === k ? 'active' : '')}>
            <Avatar
              story={story}
              t={t}
              who={k}
              size={39}
              online={k !== 'peer' || !state.offline}
              style={{ boxShadow: '0 0 0 2px #fff8' }}
            />
            <span className="cut">{story.people[k].name}</span>
          </div>
        ))}
        <div className="task-clock">
          <Icon name="sound" size={42} />
          中　{clock(scene.time, t).slice(0, 5)}
        </div>
      </div>
    </>
  );
}

function Title({ who, story, wait, offline, indicator, t }) {
  const { name, signature } = story.people[who];
  return (
    <>
      <div className="win-bar" style={{ height: 76 }}>
        <Icon name="msg" size={52} />
        <span className="cut">
          {wait ? indicator : '与 ' + name + ' 聊天中　-　即时消息 ' + story.year}
        </span>
        <div className="title-controls">
          {['min', 'max', 'close'].map((k) => (
            <div key={k} className={'win-ctrl ' + k}>
              <i />
            </div>
          ))}
        </div>
      </div>
      <div className="chat-id">
        {who === 'guide' &&
          Array.from({ length: 48 }, (_, i) => {
            const r = 2 + (i % 4);
            return (
              <i
                key={i}
                className="guide-star"
                style={{
                  ...xy((i * 267) % 990, (i * 93 + i * i * 13) % 183, r, r),
                  opacity: 0.34 + 0.22 * Math.sin(t * 1.7 + i * 3),
                }}
              />
            );
          })}
        <Avatar story={story} who={who} size={129} online={!offline} t={t} />
        <div style={{ marginLeft: 43, position: 'relative', width: 753 }}>
          <div style={{ display: 'flex', alignItems: 'center', fontWeight: 700, fontSize: 52 }}>
            <span className="cut">{name}</span>
            <span className="status" style={{ flexShrink: 0 }}>
              <i className="online-dot" style={offline ? { background: '#999' } : {}} />
              {offline ? '离线' : '在线'}
            </span>
          </div>
          {signature && (
            <div className="cut" style={{ fontSize: 36, marginTop: 9 }}>
              {signature}
            </div>
          )}
        </div>
      </div>
      <div className="chat-tools">
        {[
          ['camera', '视频'],
          ['folder', '传文件'],
          ['mail', '邮件'],
          ['clock', '聊天记录'],
        ].map(([icon, text]) => (
          <div key={icon}>
            <Icon name={icon} size={46} />
            {text}
            <span>▼</span>
          </div>
        ))}
      </div>
    </>
  );
}

function ChatLog({ who, story, scene, state, t }) {
  // Keep complete recent turns. Reserve space for the line that is still arriving.
  const all = state.threads[who];
  let budget = 604;
  let first = all.length;
  while (first > 0) {
    const message = all[first - 1];
    const lines = message.text
      .split('\n')
      .reduce((n, line) => n + Math.max(1, Math.ceil(Array.from(line).length / 15)), 0);
    const height = 68 + 74 * lines;
    if (height > budget && first !== all.length) break;
    budget -= height;
    first--;
  }
  return (
    <div className="log">
      <div className="log-date">
        <i />
        {story.year} 年　{clock(scene.time, 0).slice(0, 5)}
        <i />
      </div>
      <div className="log-list">
        {!all.length && (
          <div className="empty">
            <div style={{ marginBottom: 17 }}>
              <Icon name="msg" size={68} style={{ opacity: 0.43 }} />
            </div>
            和{story.people[who].name}还没有聊天记录。
          </div>
        )}
        {all.slice(first).map(({ at, who: author, text, highlight }, i) => (
          <div
            key={i + first}
            className="log-entry"
            style={{ transform: 'translateY(' + 14 * (1 - out(t, at, at + 0.15)) + 'px)' }}
          >
            <div className={'log-head author-' + author}>
              <strong className="cut">{story.people[author].name}</strong>
              <span>{clock(scene.time, at)}</span>
            </div>
            <div className={'log-text' + (highlight ? ' highlight' : '')}>{text}</div>
          </div>
        ))}
      </div>
      <div className="scroll">
        <div>▲</div>
        <div className="drag" style={{ height: Math.max(149, 407 - all.length * 65) }}>
          ≡
        </div>
        <div>▼</div>
      </div>
    </div>
  );
}

function ChatWindow({ story, scene, t, state, who }) {
  const active = state.active === who;
  const offline = who === 'peer' && state.offline;
  const wait = active && state.typing && !offline;
  const indicator = '对方正在输入' + '…'.repeat(1 + (Math.floor(t * 3) % 3));
  const text = active ? state.input : '';
  const action = t - state.send < 0.82 ? state.send : state.nextSend;
  const moving = t >= action - 0.91 && t < action + 0.82;
  return (
    <div className={'win-shell chat ' + who}>
      <Title {...{ who, story, t, wait, offline, indicator }} />
      <ChatLog {...{ who, story, scene, state, t }} />
      <div className="compose-tools">
        {['text', 'smile', 'shake', 'photo', 'disk', 'music'].map((k) => (
          <Icon key={k} name={k} size={44} />
        ))}
        <span>消息记录　▾</span>
      </div>
      <div className="compose-input">{active && <Type s={text} t={t} blink={!text} />}</div>
      <div className="compose-actions">
        <span
          style={{
            fontSize: wait ? 36 : 29,
            fontWeight: wait ? 700 : 400,
            color: wait ? '#025ca4' : '#466580',
          }}
        >
          {wait ? indicator : offline ? '好友已下线' : '按 Enter 键发送消息'}
        </span>
        <div className="win-button" style={{ marginLeft: 'auto' }}>
          关闭(C)
        </div>
        <div
          className={'win-button send ' + (text ? 'chosen' : '')}
          style={active && t - state.send < 0.14 ? { background: '#89bce6' } : {}}
        >
          发送(S)<span>▾</span>
        </div>
      </div>
      {active && (
        <Pointer
          t={t}
          track={
            moving
              ? [
                  [action - 0.91, 890, 1332],
                  [action - 0.34, 840, 1451],
                  [action + 0.29, 840, 1451],
                  [action + 0.82, 890, 1332],
                ]
              : [[0, 890, 1332]]
          }
          clicks={moving ? [action] : []}
        />
      )}
    </div>
  );
}

export default function Desktop({ story, scene, t, state }) {
  const dual = scene.dual ?? 0;
  const focus = dual > 0 ? smooth(t, dual, dual + 0.38) : 1;
  const shakeAge = t - state.shake;
  const shake = shakeAge >= 0 && shakeAge < 0.36 ? 1 - smooth(shakeAge, 0.16, 0.36) : 0;
  return (
    <div className="screen-desktop">
      <Background {...{ story, scene, t, state }} />
      {contacts.map((who, i) => {
        const active = state.active === who;
        if (!active && focus === 1) return null;
        const scale = lerp(0.51, 1, focus);
        const x = lerp(i ? 552 : 18, 40, focus) + (active ? Math.sin(shakeAge * 85) * 14 * shake : 0);
        const y = lerp(348 + i * 198, 214, focus) + (active ? Math.sin(shakeAge * 112) * 12 * shake : 0);
        return (
          <div
            key={who}
            style={{
              ...xy(x, y, 1000, 1510),
              zIndex: active ? 2 : 1,
              opacity: active ? 1 : 1 - focus,
              transform: 'scale(' + scale + ')',
              transformOrigin: 'top left',
            }}
          >
            <ChatWindow {...{ story, scene, t, state, who }} />
          </div>
        );
      })}
    </div>
  );
}
