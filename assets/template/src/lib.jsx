import React from 'react';
import { Img, staticFile } from 'remotion';
export const unit = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
export const smooth = (t, a, b) => {
  const p = unit(t, a, b);
  return p * p * (3 - 2 * p);
};
export const out = (t, a, b) => 1 - (1 - unit(t, a, b)) ** 3;
export const reveal = (s, t, a, b) =>
  Array.from(s)
    .slice(0, Math.round(unit(t, a, b) * Array.from(s).length))
    .join('');
export const lerp = (a, b, v) => a + (b - a) * v;
export const pad = (x) => String(x).padStart(2, '0');
export const xy = (left, top, width, height) => ({ position: 'absolute', left, top, width, height });
export const full = { position: 'absolute', inset: 0 };
export function mouse(t, keys) {
  let i = Math.max(
      0,
      keys.findLastIndex((q) => t >= q[0]),
    ),
    a = keys[i],
    b = keys[i + 1];
  if (!b) return a.slice(1);
  let p = smooth(t, a[0], b[0]);
  return a.slice(1).map((v, j) => lerp(v, b[j + 1], p));
}
export function Star({ size = 36, style }) {
  return (
    <svg width={size} height={size} style={style} viewBox="-20 -20 40 40">
      <path
        d="M0 -20C1.5 -5 5.5 -1.6 19 0C5 1.6 1.7 5 0 20C-1.7 5 -5 1.6 -19 0C-5 -1.6 -1.5 -5 0 -20"
        fill="currentColor"
      />
    </svg>
  );
}
export function Pointer({ t, track, clicks = [], size = 1 }) {
  let [x, y] = mouse(t, track),
    q = t - (clicks.filter((d) => d <= t).at(-1) ?? -2);
  if (t < track[0][0]) return null;
  return (
    <div
      style={{
        ...xy(x, y, 42, 57),
        zIndex: 19,
        transformOrigin: 'top left',
        transform: 'scale(' + size * (q < 0.16 ? 1 - 0.19 * Math.sin((q / 0.16) * Math.PI) : 1) + ')',
      }}
    >
      {q < 0.3 && (
        <div
          style={{
            ...xy(-35, -35, 70, 70),
            borderRadius: '50%',
            border: '3px solid #148cee',
            opacity: 1 - q / 0.3,
            transform: 'scale(' + (q / 0.3 + 0.2) + ')',
          }}
        />
      )}
      <svg viewBox="-3 -3 46 64" width="46" height="64">
        <path
          d="M0 0V47L12.5 35L23 55L31 51L21 31H38Z"
          fill="white"
          stroke="#0d1721"
          strokeWidth="3.4"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
export function Type({ s, t, blink = true, color }) {
  return (
    <span style={{ whiteSpace: 'pre-wrap', color }}>
      {s}
      <i
        style={{
          display: 'inline-block',
          height: '1.08em',
          verticalAlign: '-.15em',
          width: 4,
          background: 'currentColor',
          opacity: !blink || t % 1 < 0.53 ? 1 : 0,
        }}
      />
    </span>
  );
}
export function Icon({ name, size = 50, style }) {
  const paths = {
    pc: (
      <>
        <rect x="4" y="4" width="40" height="31" rx="4" fill="#e3edf4" stroke="#446c88" strokeWidth="2" />
        <path d="M8 8H40V30H8Z" fill="#2881bf" />
        <path d="M8 9H38Q21 12 8 25Z" fill="#a9f0ff" />
        <path d="M18 35H30V40H38V44H10V40H18Z" fill="#a0b5c8" stroke="#345070" strokeWidth="1.5" />
        <circle cx="39" cy="32" r="1.7" fill="#83e542" />
      </>
    ),
    folder: (
      <>
        <path d="M3 39V8H19L23 12H42V39Z" fill="#e5a53d" stroke="#9a6214" strokeWidth="2" />
        <path d="M7 14H38V35H7Z" fill="#fff9d9" />
        <path d="M3 40L8 18H46L41 40Z" stroke="#ac640d" strokeWidth="1.6" fill="#ffc958" />
        <path d="M9 19H45L44 24H8Z" fill="#ffeb95" />
      </>
    ),
    msg: (
      <>
        <path
          d="M12 4H32Q40 4 40 12V23Q40 31 30 31H18L7 39L8 30Q2 29 2 22V12Q2 4 12 4"
          fill="#40a6e8"
          stroke="#174f97"
          strokeWidth="1.8"
        />
        <path d="M11 7H31Q37 7 37 12H6Q6 8 11 7" fill="#98d7ff" />
        <path
          d="M20 17H39Q46 17 46 24V32Q46 40 40 40L42 46L32 40H21Q13 40 13 33V24Q13 17 20 17"
          fill="#a3db4d"
          stroke="#417e20"
          strokeWidth="2"
        />
        <path d="M17 25Q17 20 23 20H37Q42 20 43 25" fill="#d7f68e" />
        {[22, 29, 36].map((x) => (
          <circle key={x} cx={x} cy="30" r="2.1" fill="#224e4d" />
        ))}
      </>
    ),
    mail: (
      <>
        <rect x="2" y="8" width="44" height="32" fill="#fff5ca" stroke="#9d702d" strokeWidth="2.2" rx="2" />
        <path d="M3 39L24 19L45 39M3 10L24 28L45 10" fill="#ffe3a2" stroke="#b3823a" strokeWidth="1.7" />
        <path d="M3 10L24 25L45 10" fill="#fffcec" />
      </>
    ),
    camera: (
      <>
        <path d="M29 20L45 11V39L29 29Z" fill="#326ba6" stroke="#164275" strokeWidth="2" />
        <rect x="3" y="10" width="31" height="29" rx="6" fill="#8ab7dc" stroke="#3270a1" strokeWidth="2" />
        <circle cx="18" cy="24" r="9" fill="#184171" stroke="#e8ffff" strokeWidth="3" />
        <circle cx="16" cy="21" r="3" fill="#82dafe" />
      </>
    ),
    clock: (
      <>
        <circle cx="24" cy="24" r="20" fill="#ffffed" stroke="#4781b2" strokeWidth="4" />
        <path d="M24 10V24L35 31" fill="none" stroke="#284377" strokeWidth="4" strokeLinecap="round" />
        <circle cx="24" cy="24" r="3" fill="#dd6352" />
      </>
    ),
    photo: (
      <>
        <rect x="2" y="6" width="44" height="35" rx="2" fill="#b2e2ff" stroke="#397baa" strokeWidth="2" />
        <circle cx="14" cy="16" r="5.8" fill="#ffbe18" />
        <path d="M4 39L16 25L22 29L32 16L44 31V39Z" fill="#509543" />
      </>
    ),
    disk: (
      <>
        <path d="M5 4H37L43 10V44H5Z" fill="#4d89be" stroke="#264b78" strokeWidth="2" />
        <path d="M12 5H34V21H12Z" fill="#bbcedb" />
        <path d="M23 6H29V19H23Z" fill="#2a425a" />
        <path d="M11 26H37V43H11Z" fill="#faf9ed" />
      </>
    ),
    text: (
      <>
        <path
          d="M3 36L15 4H24L35 36H28L25 28H13L10 36ZM15 22H23L19 11Z"
          fill="#15528c"
          fillRule="evenodd"
        />
        <rect x="2" y="40" width="43" height="5" fill="#db4933" />
      </>
    ),
    sound: (
      <>
        <path d="M3 17H12L24 6V42L12 31H3Z" fill="#ffe694" stroke="#4c7291" strokeWidth="2" />
        <path
          d="M30 16Q38 24 30 32M35 10Q49 24 35 38"
          stroke="#fff"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
      </>
    ),
    music: (
      <>
        <circle cx="24" cy="24" r="21" fill="#2b8cd7" stroke="#e6faff" strokeWidth="3" />
        <path d="M6 20Q18 -7 41 16Z" fill="#a7edff" />
        <path d="M18 11L38 24L18 37Z" fill="#ffde54" stroke="#f68800" strokeWidth="1.7" />
      </>
    ),
    shake: (
      <>
        <rect x="10" y="8" width="28" height="32" fill="#f3fcff" stroke="#3c88be" strokeWidth="2.2" />
        <path d="M10 9H38V16H10Z" fill="#43a9e4" />
        <path
          d="M5 5L1 16L6 24L1 32L5 43M43 5L47 16L42 24L47 32L43 43"
          stroke="#e09615"
          strokeWidth="2.6"
          fill="none"
        />
      </>
    ),
    star: (
      <path
        d="M24 1L31 16L47 18L35 29L38 46L24 38L10 46L13 29L1 18L17 16Z"
        fill="#ffce24"
        stroke="#ae6515"
        strokeWidth="1.6"
      />
    ),
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      style={{ flexShrink: 0, verticalAlign: 'middle', ...style }}
    >
      {paths[name] || (
        <>
          <circle cx="24" cy="24" r="21" fill="#ffda40" stroke="#b16d00" strokeWidth="2" />
          <path d="M8 17Q19 -3 39 14Q19 8 8 17" fill="#fff395" />
          {name === 'grin' ? (
            <path d="M10 22Q16 13 21 22M27 22Q32 13 38 22" stroke="#522900" strokeWidth="3" fill="none" />
          ) : (
            <>
              <ellipse cx="16" cy="20" rx="2.7" ry="4" fill="#512300" />
              <ellipse cx="32" cy="20" rx="2.7" ry="4" fill="#512300" />
            </>
          )}
          <path d="M12 27Q24 45 36 27Q24 32 12 27" fill="#d94e22" stroke="#68321a" strokeWidth="1.8" />
        </>
      )}
    </svg>
  );
}

export function Avatar({ who, story, t = 0, size = 100, online = true, round = 6, style }) {
  const person = story.people[who];
  return (
    <div
      style={{
        position: 'relative',
        flexShrink: 0,
        width: size,
        height: size,
        borderRadius: round,
        overflow: 'hidden',
        boxShadow: '0 0 0 3px #fff,0 0 0 5px #7091ad',
        filter: online ? 'none' : 'grayscale(1)',
        background: '#102547',
        ...style,
      }}
    >
      {person.avatar ? (
        <Img
          src={staticFile(person.avatar)}
          style={{ ...full, width: '100%', height: '100%', objectFit: 'cover' }}
        />
      ) : who === 'guide' ? (
        <div
          style={{
            ...full,
            background: 'radial-gradient(ellipse at 53% 45%,#73bbeb,#384f9d 23%,#161e5c 51%,#051231)',
          }}
        >
          {Array.from({ length: 32 }, (_, i) => (
            <div
              key={i}
              style={{
                ...xy(((i * 71) % 97) + '%', ((i * i * 47) % 101) + '%', size * 0.018, size * 0.018),
                borderRadius: 20,
                background: '#fff',
                opacity: 0.4 + 0.33 * Math.sin(i + t * 2),
              }}
            />
          ))}
          <Star
            size={size * 0.54}
            style={{
              ...xy('23%', '22%'),
              color: '#f6ffff',
              transform: 'scale(' + (1 + 0.085 * Math.sin(t * 3)) + ')',
            }}
          />
        </div>
      ) : (
        <svg viewBox="0 0 100 100" width="100%" height="100%">
          <rect width="100" height="100" fill={who === 'me' ? '#41abcc' : '#f9b15d'} />
          <circle cx="67" cy="30" r="17" fill="#fff4be" />
          <path d="M0 67L23 40 45 60 59 48 100 74V100H0" fill={who === 'me' ? '#128681' : '#bb5e37'} />
          <path d="M0 70 Q30 55 57 75T100 68V100H0" fill={who === 'me' ? '#014e69' : '#583443'} />
          <path d="M0 95L60 76 74 78 53 84 70 89 74 100H48L57 93 45 88Z" fill="#ffe89b" opacity=".83" />
        </svg>
      )}
    </div>
  );
}
