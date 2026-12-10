/**
 * Maskot tetes darah beranimasi (SVG orisinal).
 * Animasi: melayang, berkedip, melambai, dan layar glukometer berdenyut.
 * Semua animasi dimatikan bila pengguna memilih prefers-reduced-motion.
 */
export function Mascot({ size = 280 }: { size?: number }) {
  return (
    <svg
      className="mascot"
      width={size}
      height={size * (290 / 260)}
      viewBox="0 0 260 290"
      role="img"
      aria-label="Maskot tetes darah yang melambai sambil memegang alat cek gula darah"
    >
      <defs>
        <radialGradient id="m-body" cx="38%" cy="38%" r="75%">
          <stop offset="0%" stopColor="#f7a1b3" />
          <stop offset="55%" stopColor="#f16d7a" />
          <stop offset="100%" stopColor="#d14e5b" />
        </radialGradient>
        <linearGradient id="m-device" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#87a93d" />
          <stop offset="100%" stopColor="#5a7724" />
        </linearGradient>
      </defs>

      {/* bayangan di lantai */}
      <ellipse className="m-shadow" cx="130" cy="276" rx="58" ry="8" fill="rgba(32,38,26,0.16)" />

      <g className="m-float">
        {/* kaki */}
        <path d="M110 236 L107 258" stroke="#d14e5b" strokeWidth="8" strokeLinecap="round" />
        <path d="M150 236 L153 258" stroke="#d14e5b" strokeWidth="8" strokeLinecap="round" />
        {/* sepatu */}
        <path d="M88 262 q0 -12 18 -12 q14 0 16 10 q2 8 -6 8 h-22 q-6 0 -6 -6z" fill="#6f8f2e" />
        <path d="M172 262 q0 -12 -18 -12 q-14 0 -16 10 q-2 8 6 8 h22 q6 0 6 -6z" fill="#6f8f2e" />
        <path d="M92 266 h28" stroke="#c6d97a" strokeWidth="3" strokeLinecap="round" />
        <path d="M140 266 h28" stroke="#c6d97a" strokeWidth="3" strokeLinecap="round" />

        {/* lengan kiri melambai */}
        <g className="m-wave">
          <path d="M66 172 Q44 158 36 128" stroke="#e05d6a" strokeWidth="10" fill="none" strokeLinecap="round" />
          <circle cx="35" cy="122" r="12" fill="#f16d7a" stroke="#d14e5b" strokeWidth="2" />
          <path d="M28 113 q2 -8 7 -9" stroke="#d14e5b" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </g>

        {/* badan tetes */}
        <path
          d="M130 18 C130 18 58 112 58 166 A72 72 0 0 0 202 166 C202 112 130 18 130 18 Z"
          fill="url(#m-body)"
          stroke="#c64552"
          strokeWidth="3"
        />
        <ellipse cx="100" cy="104" rx="9" ry="20" fill="#fff" opacity="0.45" transform="rotate(25 100 104)" />
        <circle cx="110" cy="76" r="4" fill="#fff" opacity="0.5" />

        {/* mata */}
        <g className="m-eyes">
          <ellipse cx="108" cy="158" rx="15" ry="18" fill="#fff" />
          <ellipse cx="152" cy="158" rx="15" ry="18" fill="#fff" />
          <circle className="m-pupil" cx="111" cy="161" r="9" fill="#3a1f1a" />
          <circle className="m-pupil" cx="155" cy="161" r="9" fill="#3a1f1a" />
          <circle cx="114" cy="157" r="3" fill="#fff" />
          <circle cx="158" cy="157" r="3" fill="#fff" />
        </g>

        {/* pipi dan senyum */}
        <ellipse cx="90" cy="186" rx="10" ry="6" fill="#f7a1b3" opacity="0.85" />
        <ellipse cx="170" cy="186" rx="10" ry="6" fill="#f7a1b3" opacity="0.85" />
        <path d="M114 190 Q130 206 146 190" stroke="#3a1f1a" strokeWidth="4" fill="none" strokeLinecap="round" />

        {/* lengan kanan + glukometer */}
        <path d="M196 178 Q212 176 218 166" stroke="#e05d6a" strokeWidth="10" fill="none" strokeLinecap="round" />
        <g className="m-device">
          <rect x="216" y="104" width="10" height="16" rx="2" fill="#f9e3c7" stroke="#5a7724" strokeWidth="1.5" />
          <rect x="202" y="116" width="38" height="58" rx="10" fill="url(#m-device)" stroke="#45601a" strokeWidth="2" />
          <rect x="208" y="123" width="26" height="22" rx="4" fill="#eff6dd" />
          <path className="m-pulse" d="M210 136 h5 l3 -6 l4 11 l3 -5 h7" stroke="#d14e5b" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="213" cy="156" r="3.5" fill="#c6d97a" />
          <circle cx="221" cy="156" r="3.5" fill="#c6d97a" />
          <circle cx="229" cy="156" r="3.5" fill="#c6d97a" />
        </g>
        <circle cx="216" cy="168" r="11" fill="#f16d7a" stroke="#d14e5b" strokeWidth="2" />
      </g>
    </svg>
  );
}
