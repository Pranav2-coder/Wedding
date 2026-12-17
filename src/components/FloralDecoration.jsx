import { Fragment, useId } from 'react';
import { quadraticFrame, sanitizeId } from '../lib/svg.js';

/* ═══════════════════════════════════════════════════════════════════════════
   FLORAL DECORATION — hand-built botanical SVG art
   ───────────────────────────────────────────────────────────────────────────
   Every flower, leaf, sprig and garland is drawn in code (no raster stock), so
   it stays crisp at any size and can be re-coloured from the palettes below.

   Variants: 'corner' | 'garland' | 'intro-bottom' | 'sprig' | 'divider' |
             'card-corner' | 'wax-wreath'
   ═══════════════════════════════════════════════════════════════════════════ */

const TONES = {
  blush: { deep: '#d9809a', mid: '#efa6b8', light: '#f9ceda', pale: '#fde9ed', dark: '#bf617f' },
  rose: { deep: '#c36780', mid: '#e08da3', light: '#f3bac8', pale: '#fbdde5', dark: '#a64f6a' },
  lavender: { deep: '#9576be', mid: '#b698d8', light: '#d6c2ea', pale: '#ede2f8', dark: '#7b5aa6' },
  lilac: { deep: '#ac91cc', mid: '#c9b4e2', light: '#e2d4f1', pale: '#f3ebfa', dark: '#9174b5' },
  cream: { deep: '#d9a48a', mid: '#f0c7b0', light: '#f9e0d0', pale: '#fff2e9', dark: '#c1896d' },
};

const LEAF_TONES = {
  sage: { deep: '#789381', mid: '#9fb8a5', light: '#c9d9c6' },
  mist: { deep: '#78948f', mid: '#a2bcb6', light: '#cddcd8' },
  olive: { deep: '#909b70', mid: '#b4be95', light: '#d8dec3' },
  gold: { deep: '#a67f40', mid: '#cfa961', light: '#efd9a6' },
};

const GOLD = { deep: '#9a743a', mid: '#c9a45c', light: '#f0ddb0', pale: '#fdf3d9' };

/* ── Shape geometry (drawn pointing up from the origin) ─────────────────── */

function petalPath(len, width) {
  return `M 0 0 C ${-width} ${-len * 0.22} ${-width * 1.02} ${-len * 0.78} ${-width * 0.46} ${-len * 0.965} C ${-width * 0.18} ${-len * 1.035} ${width * 0.18} ${-len * 1.035} ${width * 0.46} ${-len * 0.965} C ${width * 1.02} ${-len * 0.78} ${width} ${-len * 0.22} 0 0 Z`;
}

const BLOSSOM_PETAL =
  'M 0 0 C -23 -9 -29 -33 -14 -43 C -8 -47 -3 -45 0 -38 C 3 -45 8 -47 14 -43 C 29 -33 23 -9 0 0 Z';

const LEAF_STRAIGHT = 'M 0 0 C 30 -20 34 -70 0 -100 C -34 -70 -30 -20 0 0 Z';
const LEAF_CURVED_R = 'M 0 0 C 34 -16 54 -62 24 -100 C -6 -70 -18 -28 0 0 Z';
const LEAF_CURVED_L = 'M 0 0 C -34 -16 -54 -62 -24 -100 C 6 -70 18 -28 0 0 Z';
const EUC_LEAF = 'M 0 0 C 16 -9 18 -32 0 -46 C -18 -32 -16 -9 0 0 Z';

const PEONY_RINGS = [
  { count: 8, len: 96, width: 52, start: 10, offset: 12, fill: 'pale', stroke: 0.4 },
  { count: 8, len: 82, width: 44, start: 8, offset: 34, fill: 'light', stroke: 0.32 },
  { count: 7, len: 62, width: 34, start: 4, offset: 4, fill: 'light', stroke: 0.3 },
  { count: 6, len: 44, width: 26, start: 2, offset: 30, fill: 'mid', stroke: 0.28 },
  { count: 5, len: 28, width: 18, start: 0, offset: 8, fill: 'deep', stroke: 0 },
];

const ROSE_RINGS = [
  { count: 5, len: 96, width: 62, start: 10, offset: 0, fill: 'mid', stroke: 0.34 },
  { count: 5, len: 78, width: 50, start: 7, offset: 36, fill: 'light', stroke: 0.3 },
  { count: 5, len: 56, width: 36, start: 4, offset: 10, fill: 'mid', stroke: 0.28 },
  { count: 4, len: 36, width: 25, start: 2, offset: 40, fill: 'deep', stroke: 0 },
];

/* ── Gradient definitions ────────────────────────────────────────────────── */

function FloralDefs({ uid }) {
  return (
    <defs>
      {Object.entries(TONES).map(([tone, c]) => (
        <Fragment key={tone}>
          <linearGradient id={`${uid}-petal-${tone}-pale`} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor={c.light} />
            <stop offset="1" stopColor={c.pale} />
          </linearGradient>
          <linearGradient id={`${uid}-petal-${tone}-light`} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor={c.mid} />
            <stop offset="1" stopColor={c.light} />
          </linearGradient>
          <linearGradient id={`${uid}-petal-${tone}-mid`} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor={c.deep} />
            <stop offset="0.6" stopColor={c.mid} />
            <stop offset="1" stopColor={c.light} />
          </linearGradient>
          <linearGradient id={`${uid}-petal-${tone}-deep`} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor={c.dark} />
            <stop offset="1" stopColor={c.deep} />
          </linearGradient>
        </Fragment>
      ))}

      {Object.entries(LEAF_TONES).map(([tone, c]) => (
        <linearGradient key={tone} id={`${uid}-leaf-${tone}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={c.deep} />
          <stop offset="0.55" stopColor={c.mid} />
          <stop offset="1" stopColor={c.light} />
        </linearGradient>
      ))}

      <linearGradient id={`${uid}-gold`} x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor={GOLD.deep} />
        <stop offset="0.5" stopColor={GOLD.mid} />
        <stop offset="1" stopColor={GOLD.light} />
      </linearGradient>

      <radialGradient id={`${uid}-gold-dot`} cx="35%" cy="30%" r="78%">
        <stop offset="0" stopColor={GOLD.pale} />
        <stop offset="0.55" stopColor="#d9b46c" />
        <stop offset="1" stopColor="#a47b3f" />
      </radialGradient>
    </defs>
  );
}

/* ── Flowers ─────────────────────────────────────────────────────────────── */

function Peony({ x, y, r = 50, rot = 0, tone = 'blush', uid }) {
  const scale = r / 106;
  const c = TONES[tone];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
      {PEONY_RINGS.map((ring, ringIndex) =>
        Array.from({ length: ring.count }, (_, i) => {
          const angle = ring.offset + (360 / ring.count) * i;
          return (
            <path
              key={`${ringIndex}-${i}`}
              d={petalPath(ring.len, ring.width)}
              transform={`rotate(${angle}) translate(0 ${-ring.start})`}
              fill={`url(#${uid}-petal-${tone}-${ring.fill})`}
              stroke={ring.stroke ? c.deep : 'none'}
              strokeOpacity={ring.stroke}
              strokeWidth="1.1"
              strokeLinejoin="round"
            />
          );
        }),
      )}
      <circle r="17" fill={c.dark} opacity="0.92" />
      {Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * Math.PI * 2 - Math.PI / 2;
        return (
          <circle
            key={i}
            cx={Math.cos(a) * 16.5}
            cy={Math.sin(a) * 16.5}
            r="3.8"
            fill={`url(#${uid}-gold-dot)`}
            stroke={GOLD.deep}
            strokeWidth="0.5"
          />
        );
      })}
      <circle r="6.2" fill={`url(#${uid}-gold-dot)`} stroke={GOLD.deep} strokeWidth="0.6" />
    </g>
  );
}

function Rose({ x, y, r = 40, rot = 0, tone = 'rose', uid }) {
  const scale = r / 104;
  const c = TONES[tone];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
      {ROSE_RINGS.map((ring, ringIndex) =>
        Array.from({ length: ring.count }, (_, i) => {
          const angle = ring.offset + (360 / ring.count) * i;
          return (
            <path
              key={`${ringIndex}-${i}`}
              d={petalPath(ring.len, ring.width)}
              transform={`rotate(${angle}) translate(0 ${-ring.start})`}
              fill={`url(#${uid}-petal-${tone}-${ring.fill})`}
              stroke={ring.stroke ? c.deep : 'none'}
              strokeOpacity={ring.stroke}
              strokeWidth="1.1"
              strokeLinejoin="round"
            />
          );
        }),
      )}
      <circle r="23" fill={`url(#${uid}-petal-${tone}-deep)`} />
      <path
        d="M 1 -18 C 16 -15 22 -2 16 10 C 8 22 -12 21 -18 8 C -23 -4 -14 -17 -2 -14 C 7 -11 7 2 -2 3 C -8 4 -10 -2 -5 -6"
        stroke={c.light}
        strokeOpacity="0.65"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
    </g>
  );
}

function Blossom({ x, y, r = 14, rot = 0, tone = 'blush', uid }) {
  const scale = r / 50;
  const c = TONES[tone];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
      {Array.from({ length: 5 }, (_, i) => (
        <path
          key={i}
          d={BLOSSOM_PETAL}
          transform={`rotate(${72 * i}) translate(0 -3)`}
          fill={`url(#${uid}-petal-${tone}-light)`}
          stroke={c.deep}
          strokeOpacity="0.4"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
      ))}
      <circle r="7.5" fill={c.deep} opacity="0.85" />
      {Array.from({ length: 5 }, (_, i) => {
        const a = (i / 5) * Math.PI * 2;
        return (
          <circle
            key={i}
            cx={Math.cos(a) * 11}
            cy={Math.sin(a) * 11}
            r="2.5"
            fill={`url(#${uid}-gold-dot)`}
            stroke={GOLD.deep}
            strokeWidth="0.5"
          />
        );
      })}
      <circle r="3.6" fill={`url(#${uid}-gold-dot)`} />
    </g>
  );
}

function Bud({ x, y, size = 20, rot = 0, tone = 'blush', uid }) {
  const s = size / 34;
  const c = TONES[tone];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path
        d="M -1 8 C -10 2 -14 -8 -12 -16 C -6 -12 -2 -4 -1 8 Z"
        fill={`url(#${uid}-leaf-sage)`}
        stroke={LEAF_TONES.sage.deep}
        strokeOpacity="0.45"
        strokeWidth="1.1"
      />
      <path
        d="M 1 8 C 10 2 14 -8 12 -16 C 6 -12 2 -4 1 8 Z"
        fill={`url(#${uid}-leaf-sage)`}
        stroke={LEAF_TONES.sage.deep}
        strokeOpacity="0.45"
        strokeWidth="1.1"
      />
      <path
        d="M 0 4 C 14 1 18 -16 0 -34 C -18 -16 -14 1 0 4 Z"
        fill={`url(#${uid}-petal-${tone}-light)`}
        stroke={c.deep}
        strokeOpacity="0.45"
        strokeWidth="1.3"
      />
      <path
        d="M 0 -32 C 7 -22 7 -4 0 4"
        stroke={c.deep}
        strokeOpacity="0.4"
        strokeWidth="1.2"
        fill="none"
      />
    </g>
  );
}

/* ── Foliage ─────────────────────────────────────────────────────────────── */

function Leaf({ x, y, len = 60, rot = 0, tone = 'sage', curve = 0, uid }) {
  const c = LEAF_TONES[tone];
  const scale = len / 100;
  const d = curve > 0 ? LEAF_CURVED_R : curve < 0 ? LEAF_CURVED_L : LEAF_STRAIGHT;
  const rib = curve > 0 ? 'M 0 -4 Q 14 -48 23 -92' : curve < 0 ? 'M 0 -4 Q -14 -48 -23 -92' : 'M 0 -4 L 0 -92';
  const veins =
    curve > 0
      ? ['M 8 -32 Q 18 -38 25 -47', 'M 13 -54 Q 21 -58 27 -65']
      : curve < 0
        ? ['M -8 -32 Q -18 -38 -25 -47', 'M -13 -54 Q -21 -58 -27 -65']
        : ['M 0 -28 Q 12 -34 20 -45', 'M 0 -50 Q 11 -56 17 -66'];

  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
      <path d={d} fill={`url(#${uid}-leaf-${tone})`} stroke={c.deep} strokeOpacity="0.5" strokeWidth="1.5" />
      <path d={rib} stroke={c.light} strokeOpacity="0.85" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      {veins.map((vein, i) => (
        <path
          key={i}
          d={vein}
          stroke={c.light}
          strokeOpacity="0.55"
          strokeWidth="1.6"
          strokeLinecap="round"
          fill="none"
        />
      ))}
    </g>
  );
}

function Eucalyptus({ x, y, len = 200, rot = 0, bend = 1, tone = 'mist', uid }) {
  const c = LEAF_TONES[tone];
  const p0 = [0, 0];
  const p1 = [bend * len * 0.22, -len * 0.52];
  const p2 = [bend * len * 0.04, -len];
  const count = 8;
  const leaves = [];

  for (let i = 0; i < count; i += 1) {
    const t = 0.14 + (i / (count - 1)) * 0.84;
    const frame = quadraticFrame(p0, p1, p2, t);
    const leafLen = len * (0.21 - 0.09 * t);
    for (const side of [-1, 1]) {
      leaves.push(
        <g
          key={`${i}-${side}`}
          transform={`translate(${frame.x.toFixed(1)} ${frame.y.toFixed(1)}) rotate(${(frame.angle + side * (62 - i * 2.2)).toFixed(1)}) scale(${(leafLen / 46).toFixed(3)})`}
        >
          <path d={EUC_LEAF} fill={`url(#${uid}-leaf-${tone})`} stroke={c.deep} strokeOpacity="0.45" strokeWidth="1.6" />
          <path d="M 0 -4 L 0 -38" stroke={c.light} strokeOpacity="0.7" strokeWidth="2" strokeLinecap="round" />
        </g>,
      );
    }
  }

  const tip = quadraticFrame(p0, p1, p2, 1);

  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path
        d={`M ${p0[0]} ${p0[1]} Q ${p1[0].toFixed(1)} ${p1[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`}
        stroke={c.deep}
        strokeWidth="2.6"
        strokeLinecap="round"
        fill="none"
      />
      {leaves}
      <g
        transform={`translate(${tip.x.toFixed(1)} ${tip.y.toFixed(1)}) rotate(${tip.angle.toFixed(1)}) scale(${((len * 0.13) / 46).toFixed(3)})`}
      >
        <path d={EUC_LEAF} fill={`url(#${uid}-leaf-${tone})`} stroke={c.deep} strokeOpacity="0.45" strokeWidth="1.6" />
      </g>
    </g>
  );
}

function GoldSprig({ x, y, len = 100, rot = 0, bend = 1, uid }) {
  const s = len / 100;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${bend * s} ${s})`}>
      <path
        d="M 0 2 C -7 -30 9 -66 2 -102"
        stroke={GOLD.mid}
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
      />
      {[
        ['M -1 -28 C 8 -36 15 -42 21 -52', 22, -54, 4.6],
        ['M 2 -48 C -8 -56 -15 -64 -19 -76', -20, -78, 4.2],
        ['M 4 -66 C 12 -74 18 -82 22 -92', 23, -94, 4],
        ['M 3 -84 C -4 -90 -8 -96 -11 -104', -12, -106, 3.6],
      ].map(([d, cx, cy, r], i) => (
        <Fragment key={i}>
          <path d={d} stroke={GOLD.mid} strokeWidth="1.6" strokeLinecap="round" fill="none" />
          <circle cx={cx} cy={cy} r={r} fill={`url(#${uid}-gold-dot)`} stroke={GOLD.deep} strokeWidth="0.7" />
        </Fragment>
      ))}
      <circle cx="2" cy="-104" r="4.6" fill={`url(#${uid}-gold-dot)`} stroke={GOLD.deep} strokeWidth="0.7" />
      <circle cx="-2" cy="-16" r="2.2" fill={GOLD.light} />
      <circle cx="4" cy="-40" r="2" fill={GOLD.light} />
      {[
        [9, -32, 54, 0.5],
        [-7, -57, -52, 0.46],
        [10, -75, 50, 0.42],
      ].map(([lx, ly, lr, ls], i) => (
        <g key={i} transform={`translate(${lx} ${ly}) rotate(${lr}) scale(${ls})`}>
          <path d={EUC_LEAF} fill={`url(#${uid}-gold)`} stroke={GOLD.deep} strokeOpacity="0.6" strokeWidth="1.6" />
        </g>
      ))}
    </g>
  );
}

function GoldDot({ x, y, r = 3, uid }) {
  return <circle cx={x} cy={y} r={r} fill={`url(#${uid}-gold-dot)`} stroke={GOLD.deep} strokeWidth="0.5" />;
}

/* ── Declarative art boards ──────────────────────────────────────────────── */

const BOARDS = {
  /* Lush bouquet for the bottom corners of the cover — mirror with `flip` */
  corner: {
    w: 460,
    viewBox: '0 0 460 440',
    items: [
      // airy back layer: eucalyptus, long leaves & golden sprigs
      { t: 'euc', x: 72, y: 402, len: 330, rot: 24, bend: 1, tone: 'mist' },
      { t: 'euc', x: 120, y: 412, len: 236, rot: 62, bend: -1, tone: 'sage' },
      { t: 'leaf', x: 56, y: 400, len: 176, rot: 6, tone: 'sage', curve: 0 },
      { t: 'leaf', x: 94, y: 402, len: 164, rot: 36, tone: 'mist', curve: 1 },
      { t: 'leaf', x: 136, y: 406, len: 150, rot: 66, tone: 'sage', curve: 1 },
      { t: 'leaf', x: 170, y: 410, len: 124, rot: 92, tone: 'mist', curve: 0 },
      { t: 'sprig', x: 58, y: 372, len: 178, rot: -14, bend: -1 },
      { t: 'sprig', x: 206, y: 350, len: 168, rot: 44, bend: 1 },
      { t: 'sprig', x: 316, y: 332, len: 128, rot: 76, bend: 1 },

      // hero blooms
      { t: 'peony', x: 154, y: 262, r: 62, tone: 'blush', rot: 10 },
      { t: 'peony', x: 300, y: 146, r: 55, tone: 'lavender', rot: -18 },
      { t: 'rose', x: 362, y: 272, r: 43, tone: 'rose', rot: 20 },
      { t: 'rose', x: 256, y: 320, r: 41, tone: 'cream', rot: -10 },
      { t: 'rose', x: 82, y: 186, r: 32, tone: 'lavender', rot: 15 },

      // buds tucked between the blooms
      { t: 'bud', x: 242, y: 72, size: 22, rot: 28, tone: 'blush' },
      { t: 'bud', x: 420, y: 88, size: 18, rot: 48, tone: 'lavender' },
      { t: 'bud', x: 34, y: 236, size: 18, rot: -32, tone: 'rose' },

      // leaves & sprigs layered in front for depth
      { t: 'leaf', x: 116, y: 216, len: 68, rot: -44, tone: 'sage', curve: -1 },
      { t: 'leaf', x: 196, y: 298, len: 72, rot: 104, tone: 'mist', curve: 1 },
      { t: 'leaf', x: 336, y: 186, len: 64, rot: 118, tone: 'sage', curve: 1 },
      { t: 'leaf', x: 292, y: 250, len: 60, rot: 58, tone: 'olive', curve: 1 },
      { t: 'leaf', x: 388, y: 308, len: 68, rot: 150, tone: 'sage', curve: 0 },
      { t: 'leaf', x: 222, y: 360, len: 70, rot: 34, tone: 'sage', curve: -1 },
      { t: 'sprig', x: 168, y: 330, len: 128, rot: 62, bend: 1 },

      // scattered five-petal blossoms
      { t: 'blossom', x: 214, y: 102, r: 15, tone: 'blush', rot: 0 },
      { t: 'blossom', x: 414, y: 134, r: 13, tone: 'lavender', rot: 20 },
      { t: 'blossom', x: 44, y: 286, r: 13, tone: 'cream', rot: 10 },
      { t: 'blossom', x: 214, y: 196, r: 12, tone: 'lilac', rot: 40 },
      { t: 'blossom', x: 422, y: 210, r: 12, tone: 'rose', rot: 15 },
      { t: 'blossom', x: 320, y: 378, r: 14, tone: 'blush', rot: -10 },
      { t: 'blossom', x: 86, y: 354, r: 12, tone: 'lavender', rot: 30 },
      { t: 'blossom', x: 438, y: 350, r: 11, tone: 'cream', rot: 0 },
      { t: 'blossom', x: 156, y: 392, r: 11, tone: 'blush', rot: 20 },

      // golden dew drops
      { t: 'dot', x: 190, y: 224, r: 3.2 },
      { t: 'dot', x: 330, y: 96, r: 2.8 },
      { t: 'dot', x: 96, y: 302, r: 2.6 },
      { t: 'dot', x: 382, y: 316, r: 3 },
      { t: 'dot', x: 262, y: 178, r: 2.4 },
    ],
  },

  /* Low floral garland that bridges the two cover corners along the bottom */
  garland: {
    w: 640,
    viewBox: '0 0 640 170',
    items: [
      { t: 'euc', x: 14, y: 168, len: 186, rot: 76, bend: 1, tone: 'mist' },
      { t: 'euc', x: 626, y: 168, len: 186, rot: -76, bend: -1, tone: 'sage' },
      { t: 'leaf', x: 96, y: 166, len: 86, rot: 70, tone: 'sage', curve: 1 },
      { t: 'leaf', x: 140, y: 168, len: 74, rot: 96, tone: 'olive', curve: 1 },
      { t: 'leaf', x: 544, y: 166, len: 86, rot: -70, tone: 'sage', curve: -1 },
      { t: 'leaf', x: 500, y: 168, len: 74, rot: -96, tone: 'olive', curve: -1 },
      { t: 'sprig', x: 118, y: 162, len: 110, rot: 52, bend: 1 },
      { t: 'sprig', x: 522, y: 162, len: 110, rot: -52, bend: -1 },
      { t: 'rose', x: 222, y: 134, r: 28, tone: 'blush', rot: 12 },
      { t: 'peony', x: 320, y: 142, r: 33, tone: 'lilac', rot: 0 },
      { t: 'rose', x: 418, y: 134, r: 28, tone: 'rose', rot: -14 },
      { t: 'leaf', x: 278, y: 168, len: 52, rot: 70, tone: 'sage', curve: 1 },
      { t: 'leaf', x: 362, y: 168, len: 52, rot: -70, tone: 'mist', curve: -1 },
      { t: 'blossom', x: 268, y: 110, r: 11, tone: 'lavender', rot: 0 },
      { t: 'blossom', x: 372, y: 108, r: 11, tone: 'blush', rot: 20 },
      { t: 'blossom', x: 166, y: 142, r: 10, tone: 'cream', rot: 10 },
      { t: 'blossom', x: 474, y: 142, r: 10, tone: 'cream', rot: -10 },
      { t: 'dot', x: 300, y: 100, r: 2.6 },
      { t: 'dot', x: 342, y: 104, r: 2.4 },
    ],
  },

  /* Centered bouquet that spills over the bottom of the introduction card */
  'intro-bottom': {
    w: 620,
    viewBox: '0 0 620 280',
    items: [
      { t: 'euc', x: 248, y: 276, len: 220, rot: -38, bend: -1, tone: 'mist' },
      { t: 'euc', x: 372, y: 276, len: 220, rot: 38, bend: 1, tone: 'sage' },
      { t: 'euc', x: 310, y: 278, len: 168, rot: -4, bend: 1, tone: 'mist' },
      { t: 'leaf', x: 310, y: 272, len: 152, rot: -6, tone: 'sage', curve: 0 },
      { t: 'leaf', x: 272, y: 274, len: 140, rot: -34, tone: 'sage', curve: -1 },
      { t: 'leaf', x: 348, y: 274, len: 140, rot: 34, tone: 'sage', curve: 1 },
      { t: 'leaf', x: 232, y: 276, len: 120, rot: -58, tone: 'mist', curve: -1 },
      { t: 'leaf', x: 388, y: 276, len: 120, rot: 58, tone: 'mist', curve: 1 },
      { t: 'leaf', x: 198, y: 280, len: 100, rot: -78, tone: 'olive', curve: -1 },
      { t: 'leaf', x: 422, y: 280, len: 100, rot: 78, tone: 'olive', curve: 1 },
      { t: 'sprig', x: 246, y: 250, len: 138, rot: -48, bend: -1 },
      { t: 'sprig', x: 374, y: 250, len: 138, rot: 48, bend: 1 },
      { t: 'sprig', x: 310, y: 240, len: 116, rot: 2, bend: 1 },
      { t: 'peony', x: 238, y: 186, r: 52, tone: 'blush', rot: 8 },
      { t: 'peony', x: 382, y: 186, r: 48, tone: 'lavender', rot: -14 },
      { t: 'rose', x: 310, y: 212, r: 38, tone: 'cream', rot: 6 },
      { t: 'rose', x: 178, y: 228, r: 33, tone: 'rose', rot: 18 },
      { t: 'rose', x: 442, y: 228, r: 31, tone: 'lilac', rot: -16 },
      { t: 'leaf', x: 270, y: 224, len: 58, rot: 52, tone: 'mist', curve: 1 },
      { t: 'leaf', x: 350, y: 224, len: 58, rot: -52, tone: 'mist', curve: -1 },
      { t: 'leaf', x: 120, y: 238, len: 54, rot: -112, tone: 'sage', curve: -1 },
      { t: 'leaf', x: 500, y: 238, len: 54, rot: 112, tone: 'sage', curve: 1 },
      { t: 'blossom', x: 310, y: 140, r: 14, tone: 'cream', rot: 0 },
      { t: 'blossom', x: 150, y: 174, r: 11, tone: 'blush', rot: 10 },
      { t: 'blossom', x: 470, y: 174, r: 11, tone: 'blush', rot: -10 },
      { t: 'blossom', x: 204, y: 118, r: 10, tone: 'lavender', rot: 20 },
      { t: 'blossom', x: 416, y: 118, r: 10, tone: 'lavender', rot: 0 },
      { t: 'blossom', x: 96, y: 214, r: 11, tone: 'lilac', rot: 30 },
      { t: 'blossom', x: 524, y: 214, r: 11, tone: 'lilac', rot: 10 },
      { t: 'bud', x: 268, y: 96, size: 20, rot: -22, tone: 'blush' },
      { t: 'bud', x: 352, y: 96, size: 20, rot: 22, tone: 'lavender' },
      { t: 'dot', x: 310, y: 108, r: 2.8 },
      { t: 'dot', x: 186, y: 142, r: 2.4 },
      { t: 'dot', x: 436, y: 142, r: 2.4 },
    ],
  },

  /* Delicate spray for the top corners of the cover (mirror with `flip`) */
  sprig: {
    w: 220,
    viewBox: '0 0 220 220',
    items: [
      { t: 'euc', x: -4, y: 4, len: 196, rot: 112, bend: 1, tone: 'mist' },
      { t: 'euc', x: 6, y: -4, len: 150, rot: 100, bend: -1, tone: 'sage' },
      { t: 'sprig', x: -2, y: 8, len: 132, rot: 126, bend: 1 },
      { t: 'leaf', x: 106, y: 78, len: 52, rot: 150, tone: 'sage', curve: 1 },
      { t: 'leaf', x: 84, y: 56, len: 46, rot: 92, tone: 'mist', curve: -1 },
      { t: 'leaf', x: 146, y: 42, len: 42, rot: 60, tone: 'olive', curve: 1 },
      { t: 'blossom', x: 126, y: 92, r: 13, tone: 'blush', rot: 0 },
      { t: 'blossom', x: 172, y: 58, r: 10, tone: 'lavender', rot: 20 },
      { t: 'blossom', x: 66, y: 116, r: 9, tone: 'cream', rot: 30 },
      { t: 'bud', x: 190, y: 112, size: 16, rot: 118, tone: 'rose' },
      { t: 'dot', x: 142, y: 132, r: 2.4 },
    ],
  },
};

/* Custom-drawn boards (line-work) */
const CUSTOM_BOARDS = {
  divider: {
    w: 460,
    viewBox: '0 0 460 56',
    render: (uid) => (
      <g>
        <path d="M 14 28 H 168" stroke={GOLD.mid} strokeWidth="1.4" strokeLinecap="round" />
        <path d="M 292 28 H 446" stroke={GOLD.mid} strokeWidth="1.4" strokeLinecap="round" />
        <path d="M 30 28 H 90" stroke={GOLD.light} strokeOpacity="0.7" strokeWidth="0.8" strokeLinecap="round" />
        <path d="M 370 28 H 430" stroke={GOLD.light} strokeOpacity="0.7" strokeWidth="0.8" strokeLinecap="round" />
        <path d="M 104 28 H 168" stroke={GOLD.deep} strokeOpacity="0.35" strokeWidth="0.7" strokeLinecap="round" />
        <path d="M 292 28 H 356" stroke={GOLD.deep} strokeOpacity="0.35" strokeWidth="0.7" strokeLinecap="round" />
        <path d="M 178 28 l 6 -6 l 6 6 l -6 6 Z" fill={`url(#${uid}-gold-dot)`} />
        <path d="M 270 28 l 6 -6 l 6 6 l -6 6 Z" fill={`url(#${uid}-gold-dot)`} />
        <circle cx="8" cy="28" r="2" fill={GOLD.mid} />
        <circle cx="452" cy="28" r="2" fill={GOLD.mid} />
        <Leaf x={213} y={34} len={27} rot={-80} tone="sage" curve={-1} uid={uid} />
        <Leaf x={247} y={34} len={27} rot={80} tone="sage" curve={1} uid={uid} />
        <Leaf x={225} y={29} len={16} rot={-50} tone="gold" curve={0} uid={uid} />
        <Leaf x={235} y={29} len={16} rot={50} tone="gold" curve={0} uid={uid} />
        <Blossom x={230} y={28} r={14} tone="blush" rot={-90} uid={uid} />
      </g>
    ),
  },

  'card-corner': {
    w: 120,
    viewBox: '0 0 120 120',
    render: (uid) => (
      <g>
        <path
          d="M 8 114 C 8 58 34 22 114 8"
          stroke={`url(#${uid}-gold)`}
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <path
          d="M 19 102 C 21 64 44 38 100 26"
          stroke={GOLD.mid}
          strokeOpacity="0.7"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <Leaf x={11} y={86} len={25} rot={-56} tone="gold" curve={1} uid={uid} />
        <Leaf x={17} y={60} len={23} rot={-28} tone="gold" curve={1} uid={uid} />
        <Leaf x={34} y={37} len={23} rot={8} tone="gold" curve={1} uid={uid} />
        <Leaf x={62} y={23} len={23} rot={52} tone="gold" curve={1} uid={uid} />
        <Leaf x={90} y={16} len={21} rot={86} tone="gold" curve={1} uid={uid} />
        <Blossom x={15} y={104} r={10} tone="blush" rot={10} uid={uid} />
        <circle cx="63" cy="36" r="2.2" fill={`url(#${uid}-gold-dot)`} />
        <circle cx="86" cy="54" r="1.8" fill={`url(#${uid}-gold-dot)`} />
      </g>
    ),
  },
};

/* ── Item renderer ───────────────────────────────────────────────────────── */

function renderItem(item, index, uid) {
  switch (item.t) {
    case 'peony':
      return <Peony key={index} {...item} uid={uid} />;
    case 'rose':
      return <Rose key={index} {...item} uid={uid} />;
    case 'blossom':
      return <Blossom key={index} {...item} uid={uid} />;
    case 'bud':
      return <Bud key={index} {...item} uid={uid} />;
    case 'leaf':
      return <Leaf key={index} {...item} uid={uid} />;
    case 'euc':
      return <Eucalyptus key={index} {...item} uid={uid} />;
    case 'sprig':
      return <GoldSprig key={index} {...item} uid={uid} />;
    case 'dot':
      return <GoldDot key={index} {...item} uid={uid} />;
    default:
      return null;
  }
}

/**
 * @param {object} props
 * @param {'corner'|'garland'|'intro-bottom'|'sprig'|'divider'|'card-corner'} props.variant
 * @param {boolean} props.flip  Mirror horizontally (handy for right-hand corners).
 */
export default function FloralDecoration({ variant = 'corner', flip = false, className = '', ...rest }) {
  const uid = sanitizeId(useId());
  const board = BOARDS[variant] || CUSTOM_BOARDS[variant] || BOARDS.corner;
  const custom = Boolean(board.render) ? board : CUSTOM_BOARDS[variant] || null;

  return (
    <svg
      className={['floral', className].filter(Boolean).join(' ')}
      viewBox={board.viewBox}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      <FloralDefs uid={uid} />
      <g transform={flip ? `translate(${board.w} 0) scale(-1 1)` : undefined}>
        {custom ? custom.render(uid) : board.items.map((item, index) => renderItem(item, index, uid))}
      </g>
    </svg>
  );
}
