import { useId } from 'react';
import { sanitizeId, smoothClosedPath, wobblePoints } from '../lib/svg.js';

/* ═══════════════════════════════════════════════════════════════════════════
   WAX SEAL — molten rose-plum wax, a metallic gold rim & foil-flake details
   ═══════════════════════════════════════════════════════════════════════════ */

const MAIN_WOBBLE = [5, -1, 3, -3, 6, 0, 2, -4, 4, -2, 5, -1, 3, -3, 6, -2, 4, -3, 2, -4, 5, -1, 3, -3];
const POUR_WOBBLE = [4, -2, 5, 0, 2, -3, 4, -1, 6, -2, 3, -2, 4, 0];

const FLAKES = [
  [44, 56, 2.1, 20],
  [152, 54, 1.8, 65],
  [161, 118, 1.5, -15],
  [136, 163, 2.2, 40],
  [72, 164, 1.7, 10],
  [34, 116, 1.6, 80],
  [88, 24, 1.4, -30],
  [120, 28, 1.8, 25],
  [74, 41, 1.2, 50],
  [148, 142, 1.1, 70],
];

const BEADS = Array.from({ length: 24 }, (_, i) => {
  const angle = (i / 24) * Math.PI * 2;
  return [100 + Math.cos(angle) * 48.5, 100 + Math.sin(angle) * 48.5];
});

/**
 * @param {object} props
 * @param {string} props.monogram  e.g. "A & A"
 */
export default function WaxSeal({ monogram = 'A & A', className = '' }) {
  const uid = sanitizeId(useId());
  const mainBlob = smoothClosedPath(wobblePoints({ cx: 100, cy: 100, radius: 82, wobble: MAIN_WOBBLE }));
  const pourBlob = smoothClosedPath(
    wobblePoints({ cx: 112, cy: 110, radius: 60, wobble: POUR_WOBBLE, rotate: 18 }),
  );

  return (
    <svg
      className={['wax-seal', className].filter(Boolean).join(' ')}
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id={`${uid}-wax`} cx="34%" cy="28%" r="82%">
          <stop offset="0" stopColor="#eaaabc" />
          <stop offset="0.26" stopColor="#c97f99" />
          <stop offset="0.58" stopColor="#a15372" />
          <stop offset="0.86" stopColor="#7f3655" />
          <stop offset="1" stopColor="#652744" />
        </radialGradient>
        <radialGradient id={`${uid}-wax-deep`} cx="40%" cy="30%" r="85%">
          <stop offset="0" stopColor="#b76c88" />
          <stop offset="0.6" stopColor="#873b5b" />
          <stop offset="1" stopColor="#5c223c" />
        </radialGradient>
        <radialGradient id={`${uid}-disc`} cx="38%" cy="32%" r="80%">
          <stop offset="0" stopColor="#ad5e7e" />
          <stop offset="0.55" stopColor="#883a5b" />
          <stop offset="1" stopColor="#5e223d" />
        </radialGradient>
        <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fdf3d3" />
          <stop offset="0.28" stopColor="#e3c27c" />
          <stop offset="0.52" stopColor="#a87e40" />
          <stop offset="0.76" stopColor="#ecd292" />
          <stop offset="1" stopColor="#b58d4c" />
        </linearGradient>
        <linearGradient id={`${uid}-foil`} x1="0" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor="#fff5da" />
          <stop offset="0.4" stopColor="#eacb88" />
          <stop offset="0.7" stopColor="#c29a54" />
          <stop offset="1" stopColor="#f6e2ae" />
        </linearGradient>
        <linearGradient id={`${uid}-glint`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.8" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${uid}-rim-shine`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="0.45" stopColor="#ffffff" stopOpacity="0.15" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <filter id={`${uid}-blur`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="1.8" />
        </filter>
        <filter id={`${uid}-soft`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="1" />
        </filter>
        <filter id={`${uid}-emboss`} x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="1.4" stdDeviation="0.55" floodColor="#34101f" floodOpacity="0.78" />
          <feDropShadow dx="0" dy="-0.8" stdDeviation="0.35" floodColor="#ffe9c4" floodOpacity="0.5" />
        </filter>
        <clipPath id={`${uid}-clip`}>
          <circle cx="100" cy="100" r="82" />
        </clipPath>
      </defs>

      {/* molten wax that spilled out under the stamp */}
      <ellipse cx="158" cy="152" rx="13" ry="9.5" fill={`url(#${uid}-wax-deep)`} />
      <ellipse cx="38" cy="158" rx="9" ry="7" fill={`url(#${uid}-wax-deep)`} />
      <path d={pourBlob} fill={`url(#${uid}-wax-deep)`} />

      {/* main wax body */}
      <path d={mainBlob} fill={`url(#${uid}-wax)`} />
      <path
        d="M 36 126 C 22 94 33 58 62 36"
        stroke="#ffe3ea"
        strokeOpacity="0.55"
        strokeWidth="5"
        strokeLinecap="round"
        filter={`url(#${uid}-blur)`}
      />
      <path
        d="M 166 80 C 176 102 174 126 160 148"
        stroke="#4a1529"
        strokeOpacity="0.35"
        strokeWidth="7"
        strokeLinecap="round"
        filter={`url(#${uid}-blur)`}
      />

      {/* pressed inner disc */}
      <circle cx="100" cy="100" r="61" fill={`url(#${uid}-disc)`} />
      <path
        d="M 48 112 A 57 57 0 0 1 92 45"
        stroke="#3c1226"
        strokeOpacity="0.5"
        strokeWidth="4.5"
        strokeLinecap="round"
        filter={`url(#${uid}-soft)`}
      />
      <path
        d="M 152 86 A 57 57 0 0 1 112 154"
        stroke="#f4b9cb"
        strokeOpacity="0.3"
        strokeWidth="2.6"
        strokeLinecap="round"
        filter={`url(#${uid}-soft)`}
      />

      {/* metallic gold rim */}
      <circle cx="100" cy="100" r="62" stroke={`url(#${uid}-gold)`} strokeWidth="5.6" />
      <circle cx="100" cy="100" r="57.6" stroke="#5a2038" strokeOpacity="0.55" strokeWidth="1" />
      <circle cx="100" cy="100" r="65.8" stroke={`url(#${uid}-gold)`} strokeWidth="1.3" strokeOpacity="0.9" />
      <path
        d="M 50 76 A 58 58 0 0 1 104 42"
        stroke={`url(#${uid}-rim-shine)`}
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* beaded inner ring */}
      {BEADS.map(([cx, cy], index) => (
        <circle key={index} cx={cx} cy={cy} r="1.15" fill="#f4dfae" opacity="0.85" />
      ))}

      {/* gold foil flakes pressed into the wax */}
      {FLAKES.map(([x, y, size, rot], index) => (
        <path
          key={index}
          d={`M ${-1.6 * size} ${-0.7 * size} L ${1.3 * size} ${-1.5 * size} L ${2 * size} ${0.8 * size} L ${-0.5 * size} ${1.4 * size} Z`}
          transform={`translate(${x} ${y}) rotate(${rot})`}
          fill={index % 3 === 0 ? '#fff0c8' : '#eccb85'}
          opacity={index % 2 === 0 ? 0.9 : 0.75}
        />
      ))}

      {/* tiny stars above & below the monogram */}
      <path d="M 100 64 l 2.4 3.6 l -2.4 3.6 l -2.4 -3.6 Z" fill={`url(#${uid}-gold)`} />
      <path d="M 100 129 l 2.4 3.6 l -2.4 3.6 l -2.4 -3.6 Z" fill={`url(#${uid}-gold)`} />
      <circle cx="88" cy="68" r="1.2" fill="#f5e2b4" />
      <circle cx="112" cy="68" r="1.2" fill="#f5e2b4" />
      <circle cx="88" cy="132" r="1.2" fill="#f5e2b4" />
      <circle cx="112" cy="132" r="1.2" fill="#f5e2b4" />

      {/* embossed gold monogram */}
      <text
        x="100"
        y="113"
        textAnchor="middle"
        fontFamily="'Pinyon Script', 'Snell Roundhand', cursive"
        fontSize="47"
        fill={`url(#${uid}-foil)`}
        filter={`url(#${uid}-emboss)`}
      >
        {monogram}
      </text>

      {/* moving light reflection (animated on the cover) */}
      <g clipPath={`url(#${uid}-clip)`}>
        <g className="seal__glint">
          <rect x="-24" y="-130" width="48" height="260" transform="rotate(28)" fill={`url(#${uid}-glint)`} />
        </g>
      </g>
    </svg>
  );
}
