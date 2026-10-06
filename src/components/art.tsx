/**
 * Illustrated stand-ins for photography, so layouts read as finished before
 * real photos are uploaded. Pure SVG: no requests, sharp at any size.
 */

const PALETTES = [
  { sky: ["#f7d9b5", "#9cc9e8"], sea: ["#2a7fbf", "#0b3d6b"], sun: "#ffe7b3" }, // morning
  { sky: ["#ffd1a1", "#f29b74"], sea: ["#d0735a", "#4b2e5a"], sun: "#fff1cf" }, // sunset
  { sky: ["#bfe3f5", "#e9f6fb"], sea: ["#3fb6c8", "#1d6f99"], sun: "#ffffff" }, // midday sandbar
  { sky: ["#2b3d6b", "#7d6aa8"], sea: ["#1d2b52", "#0a1530"], sun: "#f4e3c1" }, // dusk
];

export function SeaScene({
  variant = 0,
  boat = true,
  className = "",
  label,
}: {
  variant?: number;
  boat?: boolean;
  className?: string;
  label?: string;
}) {
  const p = PALETTES[Math.abs(variant) % PALETTES.length];
  const id = `sea-${variant}-${boat ? 1 : 0}`;
  return (
    <svg
      viewBox="0 0 800 500"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.sky[1]} />
          <stop offset="1" stopColor={p.sky[0]} />
        </linearGradient>
        <linearGradient id={`${id}-sea`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.sea[0]} />
          <stop offset="1" stopColor={p.sea[1]} />
        </linearGradient>
      </defs>
      <rect width="800" height="500" fill={`url(#${id}-sky)`} />
      <circle cx="600" cy="230" r="62" fill={p.sun} opacity="0.85" />
      <path d="M0 300 Q200 286 400 300 T800 300 V500 H0 Z" fill={`url(#${id}-sea)`} />
      <path d="M0 340 Q100 330 200 340 T400 340 T600 340 T800 340" stroke="#ffffff" strokeOpacity="0.25" strokeWidth="3" fill="none" />
      <path d="M0 395 Q100 383 200 395 T400 395 T600 395 T800 395" stroke="#ffffff" strokeOpacity="0.18" strokeWidth="3" fill="none" />
      {/* skyline */}
      <path d="M0 300 V276 h30 v-18 h22 v24 h40 v-40 h26 v52 h34 v-30 h20 v34 h48 V300 Z" fill="#000" opacity="0.12" />
      {boat && (
        <g transform="translate(250 196)">
          {/* motor yacht */}
          <path d="M0 96 H300 L268 128 H34 Z" fill="#ffffff" />
          <path d="M40 96 L70 62 H220 L250 96 Z" fill="#f4f6f8" />
          <path d="M84 62 L104 36 H190 L206 62 Z" fill="#e9edf1" />
          <rect x="92" y="70" width="120" height="12" rx="4" fill="#20354f" opacity="0.85" />
          <rect x="114" y="44" width="70" height="9" rx="3" fill="#20354f" opacity="0.75" />
          <path d="M34 128 H268" stroke="#0b3d6b" strokeWidth="5" />
          <path d="M-20 136 Q60 128 140 136 T320 136" stroke="#ffffff" strokeOpacity="0.6" strokeWidth="4" fill="none" />
        </g>
      )}
    </svg>
  );
}
