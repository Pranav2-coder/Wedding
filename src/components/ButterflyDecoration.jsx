import { useId } from 'react';
import { sanitizeId } from '../lib/svg.js';

/* ═══════════════════════════════════════════════════════════════════════════
   BUTTERFLY DECORATION — watercolour-soft wings with gold-dusted details.
   The `.bf__wings` group is animated (subtle flutter) by GSAP on the cover.
   ═══════════════════════════════════════════════════════════════════════════ */

const TONES = {
  lavender: {
    edge: '#8a6cb6',
    fore: ['#a389cf', '#c9b5e5', '#f6e0e8'],
    hind: ['#b193d9', '#edd0dc', '#fdf1ea'],
    body: ['#6f5498', '#9a7ec4'],
  },
  blush: {
    edge: '#b76280',
    fore: ['#d989a1', '#f1b4c3', '#fdf0e6'],
    hind: ['#eb9fb4', '#f8d3db', '#fff4ec'],
    body: ['#8f4a67', '#c57d97'],
  },
};

const FOREWING = 'M 58 44 C 52 28 40 12 24 7 C 12 4 5 11 7 22 C 10 36 30 48 54 54 Z';
const HINDWING = 'M 57 55 C 42 52 22 56 15 70 C 11 80 18 89 28 88 C 34 94 40 92 42 86 C 50 80 55 71 58 62 Z';

function WingArt({ uid, tone }) {
  const t = TONES[tone];
  return (
    <>
      <path
        d={HINDWING}
        fill={`url(#${uid}-hind)`}
        stroke={t.edge}
        strokeOpacity="0.5"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path
        d={FOREWING}
        fill={`url(#${uid}-fore)`}
        stroke={t.edge}
        strokeOpacity="0.55"
        strokeWidth="1"
        strokeLinejoin="round"
      />

      {/* wing veins */}
      <path
        d="M 54 46 C 44 36 32 24 16 14"
        stroke="#fff7f3"
        strokeOpacity="0.7"
        strokeWidth="1.1"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M 48 50 C 34 42 20 34 10 26"
        stroke="#fff7f3"
        strokeOpacity="0.45"
        strokeWidth="0.9"
        strokeLinecap="round"
        fill="none"
      />

      {/* forewing eye-spot */}
      <circle cx="30" cy="27" r="5.2" stroke="#f6e2b4" strokeWidth="1.2" fill="none" opacity="0.9" />
      <circle cx="30" cy="27" r="2" fill="#fdf1d3" opacity="0.92" />
      <circle cx="16" cy="20" r="1.8" fill="#fff6ef" opacity="0.88" />
      <circle cx="10" cy="30" r="1.6" fill="#fff6ef" opacity="0.78" />
      <circle cx="24" cy="42" r="1.8" fill="#fff6ef" opacity="0.72" />

      {/* hindwing pearls */}
      <path
        d="M 50 60 C 38 62 28 68 22 78"
        stroke="#fff7f3"
        strokeOpacity="0.55"
        strokeWidth="1"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="29" cy="74" r="4.6" fill="#fdeed9" opacity="0.78" />
      <circle cx="29" cy="74" r="4.6" stroke="#f3d59a" strokeWidth="1" fill="none" opacity="0.95" />
      <circle cx="40" cy="70" r="2.2" fill="#fbe2bd" opacity="0.88" />
      <circle cx="27" cy="85" r="1.4" fill="#fff6ef" opacity="0.82" />
      <circle cx="36" cy="86" r="1.3" fill="#fff6ef" opacity="0.72" />
    </>
  );
}

export default function ButterflyDecoration({ tone = 'lavender', className = '' }) {
  const uid = sanitizeId(useId());
  const t = TONES[tone] || TONES.lavender;

  return (
    <svg
      className={['bf__art', className].filter(Boolean).join(' ')}
      viewBox="0 0 120 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${uid}-fore`} x1="1" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={t.fore[0]} />
          <stop offset="0.55" stopColor={t.fore[1]} />
          <stop offset="1" stopColor={t.fore[2]} />
        </linearGradient>
        <linearGradient id={`${uid}-hind`} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={t.hind[0]} />
          <stop offset="0.6" stopColor={t.hind[1]} />
          <stop offset="1" stopColor={t.hind[2]} />
        </linearGradient>
        <linearGradient id={`${uid}-body`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={t.body[1]} />
          <stop offset="1" stopColor={t.body[0]} />
        </linearGradient>
      </defs>

      <g className="bf__wings">
        <WingArt uid={uid} tone={tone} />
        <g transform="translate(120 0) scale(-1 1)">
          <WingArt uid={uid} tone={tone} />
        </g>
      </g>

      <g className="bf__body">
        <path
          d="M 58 32 C 54 25 50 19 45 14"
          stroke={t.body[0]}
          strokeWidth="1.2"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M 62 32 C 66 25 70 19 75 14"
          stroke={t.body[0]}
          strokeWidth="1.2"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="44.5" cy="13.5" r="1.7" fill={t.body[0]} />
        <circle cx="75.5" cy="13.5" r="1.7" fill={t.body[0]} />
        <ellipse cx="60" cy="58" rx="3.4" ry="16" fill={`url(#${uid}-body)`} />
        <ellipse cx="60" cy="44" rx="4.4" ry="8" fill={`url(#${uid}-body)`} />
        <circle cx="60" cy="35" r="4.2" fill={t.body[0]} />
        <path d="M 60 45 V 71" stroke="#f7e4ea" strokeOpacity="0.35" strokeWidth="1" strokeLinecap="round" />
      </g>
    </svg>
  );
}
