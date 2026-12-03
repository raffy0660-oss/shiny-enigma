import React from 'react';

// Logo SMA NEGERI 1 DAMPIT, digambar ulang sebagai vektor.
// Koordinat dalam ruang 1230 x 1260 (diturunkan dari bingkai referensi).
export const LOGO_W = 1230;
export const LOGO_H = 1260;

const OUTER =
  'M65 118 L615 30 L1165 118 C1165 640 1004 1020 615 1230 C226 1020 65 640 65 118 Z';
const CX = 615;
const CY = 640;
const INNER_T = `translate(${CX} ${CY}) scale(0.905 0.905) translate(${-CX} ${-CY})`;

const starPts = (cx: number, cy: number, rOut: number, rIn: number, rot: number) => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? rOut : rIn;
    const a = rot + (i * Math.PI) / 5;
    pts.push(`${(cx + Math.cos(a) * r).toFixed(2)},${(cy + Math.sin(a) * r).toFixed(2)}`);
  }
  return pts.join(' ');
};

// bintang lima menunjuk ke bawah (sesuai logo asli)
const SC = {x: 610, y: 388};
const SR = 168;
const DOWN = Math.PI / 2; // ujung bawah
const tipAngle = (i: number) => DOWN + (i * 2 * Math.PI) / 5;
const pt = (a: number, r: number) =>
  `${(SC.x + Math.cos(a) * r).toFixed(2)},${(SC.y + Math.sin(a) * r).toFixed(2)}`;

const HAND_D =
  'M150 78 C140 70 134 90 134 130 C135 200 150 245 200 295 C260 355 340 410 372 440 L372 515 L472 515 L476 450 C474 390 448 320 400 298 C360 285 310 285 270 250 C240 225 205 190 192 172 C190 140 188 100 175 82 C168 72 158 70 150 78 Z';

const Hand: React.FC<{id: string}> = ({id}) => (
  <g>
    <path d={HAND_D} fill={`url(#${id}-hand)`} stroke="#0a1a64" strokeWidth="6" strokeLinejoin="round" />
    <path d="M192 192 L300 345" fill="none" stroke="#2a3a8c" strokeWidth="6" strokeLinecap="round" />
  </g>
);

export const Logo: React.FC<{
  id?: string;
  /** 0..1 posisi kilau spekular, null = mati */
  sweep?: number | null;
  sweepStrength?: number;
  style?: React.CSSProperties;
}> = ({id = 'lg', sweep = null, sweepStrength = 1, style}) => {
  const sw = sweep === null ? null : sweep;
  return (
    <svg
      viewBox={`0 0 ${LOGO_W} ${LOGO_H}`}
      width={LOGO_W}
      height={LOGO_H}
      style={{display: 'block', overflow: 'visible', ...style}}
    >
      <defs>
        <linearGradient id={`${id}-red`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff3347" />
          <stop offset="0.45" stopColor="#e10f27" />
          <stop offset="1" stopColor="#8e0716" />
        </linearGradient>
        <linearGradient id={`${id}-blue`} x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0" stopColor="#2a73ee" />
          <stop offset="0.5" stopColor="#1b5ad4" />
          <stop offset="1" stopColor="#123e9c" />
        </linearGradient>
        <radialGradient id={`${id}-bglow`} cx="0.45" cy="0.3" r="0.7">
          <stop offset="0" stopColor="#5b9bff" stopOpacity="0.38" />
          <stop offset="1" stopColor="#5b9bff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-edge`} cx="0.5" cy="0.48" r="0.62">
          <stop offset="0.62" stopColor="#06174d" stopOpacity="0" />
          <stop offset="1" stopColor="#06174d" stopOpacity="0.5" />
        </radialGradient>
        <linearGradient id={`${id}-hand`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#d6dcf3" />
        </linearGradient>
        <linearGradient id={`${id}-page`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dcd8f0" />
        </linearGradient>
        <linearGradient id={`${id}-gold1`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f4cf3c" />
          <stop offset="1" stopColor="#d9a413" />
        </linearGradient>
        <linearGradient id={`${id}-gold2`} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e9b92a" />
          <stop offset="1" stopColor="#c4930f" />
        </linearGradient>
        <path id={`${id}-arc`} d="M172 288 Q610 112 1048 288" />
        <clipPath id={`${id}-clip`}>
          <path d={OUTER} />
        </clipPath>
        <linearGradient id={`${id}-spec`} gradientUnits="userSpaceOnUse"
          x1={sw === null ? 0 : -500 + sw * 2300} y1="100"
          x2={sw === null ? 0 : -500 + sw * 2300 + 360} y2="520">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.42" stopColor="#fff2d4" stopOpacity="0.28" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="0.58" stopColor="#fff2d4" stopOpacity="0.28" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <filter id={`${id}-soft`} x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur stdDeviation="1.2" />
        </filter>
      </defs>

      {/* perisai: tepi merah */}
      <path d={OUTER} fill="#4a0510" />
      <path d={OUTER} fill={`url(#${id}-red)`} transform={`translate(${CX} ${CY}) scale(0.992) translate(${-CX} ${-CY})`} />
      {/* kilau tepi atas-kiri merah */}
      <path d={OUTER} fill="none" stroke="#ff8c97" strokeOpacity="0.55" strokeWidth="5" clipPath={`url(#${id}-clip)`}
        transform={`translate(${CX} ${CY}) scale(0.985) translate(${-CX} ${-CY})`} />

      {/* isi biru */}
      <g transform={INNER_T}>
        <path d={OUTER} fill="#2b0309" transform={`translate(${CX} ${CY}) scale(1.012) translate(${-CX} ${-CY})`} />
        <path d={OUTER} fill={`url(#${id}-blue)`} />
        <path d={OUTER} fill={`url(#${id}-bglow)`} />
        <path d={OUTER} fill={`url(#${id}-edge)`} />
      </g>

      {/* teks melengkung atas */}
      <text
        fontFamily="'Archivo Narrow', 'Liberation Sans', Arial, sans-serif"
        fontWeight={700}
        fontSize={122}
        fill="#eef5ff"
        letterSpacing={2}
        textAnchor="middle"
      >
        <textPath href={`#${id}-arc`} startOffset="50%" textLength={900} lengthAdjust="spacingAndGlyphs">
          SMA NEGERI 1 DAMPIT
        </textPath>
      </text>

      {/* bintang */}
      <g strokeLinejoin="round">
        {[0, 1, 2, 3, 4].map((i) => {
          const a = tipAngle(i);
          const vl = a - Math.PI / 5;
          const vr = a + Math.PI / 5;
          return (
            <polygon
              key={i}
              points={`${pt(a, SR)} ${pt(vr, SR * 0.55)} ${pt(a, SR * 0.3)} ${pt(vl, SR * 0.55)}`}
              fill={`url(#${id}-gold${i % 2 === 0 ? 1 : 2})`}
              stroke="#5c4a0c"
              strokeWidth="3"
            />
          );
        })}
        <polygon points={starPts(SC.x, SC.y, SR * 0.55, SR * 0.3, DOWN + Math.PI / 5)} fill="#f7f9ff" stroke="#6b6a88" strokeWidth="2.5" />
        <polygon points={starPts(SC.x, SC.y, SR * 0.13, SR * 0.055, -Math.PI / 2)} fill="#0b0b12" />
      </g>

      {/* tangan, buku, teks bawah (ruang koordinat potongan 5x) */}
      <g transform="translate(315 420) scale(0.6)">
        <Hand id={id} />
        <g transform="translate(986 0) scale(-1 1)">
          <Hand id={id} />
        </g>
        <g stroke="#0a1a64" strokeWidth="6" strokeLinejoin="round">
          <path d="M160 570 C250 574 420 560 490 600 L490 738 C420 696 250 696 82 690 Z" fill={`url(#${id}-page)`} />
          <path d="M826 570 C736 574 566 560 496 600 L496 738 C566 696 736 696 904 690 Z" fill={`url(#${id}-page)`} />
        </g>
        <path d="M493 600 L493 745" stroke="#2a3a8c" strokeWidth="6" />
        <text
          x="495" y="893"
          fontFamily="Archivo, 'Liberation Sans', Arial, sans-serif"
          fontWeight={700}
          fontSize={118}
          fill="#eef5ff"
          textAnchor="middle"
          textLength={740}
          lengthAdjust="spacingAndGlyphs"
        >
          KAB. MALANG
        </text>
      </g>

      {/* kilau spekular */}
      {sw !== null && (
        <g clipPath={`url(#${id}-clip)`} style={{mixBlendMode: 'screen', opacity: sweepStrength}}>
          <rect x="0" y="0" width={LOGO_W} height={LOGO_H} fill={`url(#${id}-spec)`} />
        </g>
      )}
    </svg>
  );
};
