import { useId } from 'react';
import { sanitizeId } from '../lib/svg.js';

/* ═══════════════════════════════════════════════════════════════════════════
   RIBBON BOW — a hand-drawn satin bow with loops, swallow-tail ends and a
   wrapped knot. Each part is a separate group so GSAP can untie it.
   viewBox: 420 × 330 · knot centre: (210, 124) → 37.6% from the top
   ═══════════════════════════════════════════════════════════════════════════ */

/* viewBox: 420 × 330 · knot centre: (210, 124) → 37.6% from the top.
   Keep the viewBox in sync with `--bow-h` (×0.7857) and `--knot-y` (×0.3758)
   in OpeningCover.css. */

const TAIL =
  'M 198 128 C 190 174 160 224 110 284 L 142 270 L 152 304 C 176 262 204 196 222 132 Z';

const LOOP_OUTER =
  'M 206 116 C 188 82 152 40 112 34 C 66 27 26 56 30 94 C 34 134 84 154 142 148 C 174 145 195 138 206 130 Z';
const LOOP_HOLE =
  'M 194 122 C 174 96 140 62 108 56 C 76 50 54 68 58 92 C 62 114 100 128 140 128 C 164 128 182 126 194 122 Z';

const KNOT =
  'M 189 100 C 199 94 221 94 231 100 C 236 112 236 134 231 148 C 221 154 199 154 189 148 C 184 134 184 112 189 100 Z';

function TailArt({ uid }) {
  return (
    <>
      <path d={TAIL} fill={`url(#${uid}-tail)`} stroke="#a44d6a" strokeOpacity="0.35" strokeWidth="1.1" />
      {/* soft sheen down the centre */}
      <path
        d="M 207 146 C 199 184 172 228 131 276"
        stroke="#ffe9ed"
        strokeOpacity="0.5"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
        filter={`url(#${uid}-soft)`}
      />
      {/* shadowed fold near the knot */}
      <path
        d="M 199 131 C 205 148 209 162 206 184 L 219 174 C 222 158 221 144 222 133 Z"
        fill="#8e3c59"
        opacity="0.32"
        filter={`url(#${uid}-soft)`}
      />
      {/* fine gold threads woven near the selvedge */}
      <path
        d="M 194 136 C 186 176 157 222 119 272"
        stroke="#f2d49a"
        strokeOpacity="0.7"
        strokeWidth="1.2"
        fill="none"
      />
      <path
        d="M 216 140 C 208 186 180 240 150 294"
        stroke="#f2d49a"
        strokeOpacity="0.62"
        strokeWidth="1.2"
        fill="none"
      />
      <path d="M 112 282 L 143 269 L 151 301" stroke="#9c4663" strokeOpacity="0.35" strokeWidth="1.6" fill="none" strokeLinejoin="round" />
    </>
  );
}

function LoopArt({ uid }) {
  return (
    <>
      {/* underside of the loop for a hint of thickness */}
      <path d={LOOP_OUTER} transform="translate(-3 8)" fill="#8d3d59" opacity="0.4" filter={`url(#${uid}-soft)`} />
      <path d={LOOP_OUTER} fill={`url(#${uid}-loop)`} stroke="#a44d6a" strokeOpacity="0.4" strokeWidth="1.1" />

      {/* light catching the top fold */}
      <path
        d="M 199 112 C 179 79 145 46 108 40"
        stroke="#ffe9ed"
        strokeOpacity="0.62"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
        filter={`url(#${uid}-soft)`}
      />
      {/* fold sweep across the belly of the loop */}
      <path
        d="M 201 128 C 171 140 128 142 92 128"
        stroke="#b25875"
        strokeOpacity="0.45"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
        filter={`url(#${uid}-soft)`}
      />
      <path
        d="M 202 116 C 180 97 152 76 122 65"
        stroke="#ffe3e8"
        strokeOpacity="0.4"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
        filter={`url(#${uid}-soft)`}
      />
      {/* gold thread following the outer curve */}
      <path
        d="M 198 108 C 180 78 148 48 112 42"
        stroke="#f2d49a"
        strokeOpacity="0.55"
        strokeWidth="1.2"
        strokeLinecap="round"
        fill="none"
      />

      {/* the opening — the shadowed inside of the loop */}
      <path d={LOOP_HOLE} fill={`url(#${uid}-hole)`} />
      <path
        d="M 194 122 C 174 96 140 62 108 56 C 76 50 54 68 58 92"
        stroke="#ffd4de"
        strokeOpacity="0.45"
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M 188 116 C 170 94 140 68 110 62"
        stroke="#6d2a44"
        strokeOpacity="0.45"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
    </>
  );
}

function KnotArt({ uid }) {
  return (
    <>
      <path d={KNOT} transform="translate(-1 4)" fill="#8a3955" opacity="0.45" filter={`url(#${uid}-soft)`} />
      <path d={KNOT} fill={`url(#${uid}-knot)`} stroke="#a44d6a" strokeOpacity="0.45" strokeWidth="1.1" />
      <path
        d="M 190 113 C 202 107 219 107 231 113"
        stroke="#9e4765"
        strokeOpacity="0.4"
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M 189 136 C 202 130 219 130 231 136"
        stroke="#9e4765"
        strokeOpacity="0.4"
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
      />
      <ellipse cx="205" cy="110" rx="10" ry="5" fill="#fff0f2" opacity="0.38" filter={`url(#${uid}-soft)`} />
    </>
  );
}

export default function RibbonBow({ className = '' }) {
  const uid = sanitizeId(useId());
  const mirror = 'translate(420 0) scale(-1 1)';

  return (
    <svg
      className={['ribbon-bow', className].filter(Boolean).join(' ')}
      viewBox="0 0 420 330"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${uid}-tail`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f9cad4" />
          <stop offset="0.35" stopColor="#f0a6b7" />
          <stop offset="0.68" stopColor="#de859c" />
          <stop offset="1" stopColor="#c66d88" />
        </linearGradient>
        <linearGradient id={`${uid}-loop`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fcdae1" />
          <stop offset="0.3" stopColor="#f3b0c0" />
          <stop offset="0.62" stopColor="#e690a6" />
          <stop offset="1" stopColor="#c96f8a" />
        </linearGradient>
        <linearGradient id={`${uid}-hole`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7c304d" />
          <stop offset="0.5" stopColor="#9d4866" />
          <stop offset="1" stopColor="#bd607d" />
        </linearGradient>
        <linearGradient id={`${uid}-knot`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#a8516d" />
          <stop offset="0.22" stopColor="#e38da3" />
          <stop offset="0.46" stopColor="#fcd6dd" />
          <stop offset="0.7" stopColor="#efa6b8" />
          <stop offset="1" stopColor="#b45e7a" />
        </linearGradient>
        <filter id={`${uid}-soft`} x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="1.7" />
        </filter>
      </defs>

      <g className="bow__sway">
        {/* hanging swallow-tail ends */}
        <g className="bow__tail bow__tail--left">
          <TailArt uid={uid} />
        </g>
        <g className="bow__tail bow__tail--right">
          <g transform={mirror}>
            <TailArt uid={uid} />
          </g>
        </g>

        {/* loops */}
        <g className="bow__loop bow__loop--left">
          <LoopArt uid={uid} />
        </g>
        <g className="bow__loop bow__loop--right">
          <g transform={mirror}>
            <LoopArt uid={uid} />
          </g>
        </g>

        {/* centre knot */}
        <g className="bow__knot">
          <KnotArt uid={uid} />
        </g>
      </g>
    </svg>
  );
}
