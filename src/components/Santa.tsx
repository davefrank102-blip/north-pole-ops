export function Santa() {
  return (
    <svg className="santa" viewBox="0 0 240 280" role="img" aria-label="Santa Claus">
      <defs>
        <radialGradient id="santaSky" cx="50%" cy="35%" r="75%">
          <stop offset="0%" stopColor="#d64545" />
          <stop offset="100%" stopColor="#6e141c" />
        </radialGradient>
        <linearGradient id="hatRed" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ff5a55" />
          <stop offset="100%" stopColor="#b1121c" />
        </linearGradient>
      </defs>
      <rect width="240" height="280" rx="28" fill="url(#santaSky)" />
      <g fill="#fff" opacity="0.45">
        <circle cx="28" cy="34" r="1.4" />
        <circle cx="54" cy="22" r="1" />
        <circle cx="206" cy="48" r="1.3" />
        <circle cx="188" cy="26" r="1" />
        <circle cx="24" cy="78" r="1.1" />
      </g>
      <circle cx="176" cy="58" r="20" fill="#fffaf4" />
      <circle cx="170" cy="52" r="7" fill="#fff" opacity="0.85" />
      <path d="M52 132c18-78 62-104 112-78 14 8 22 22 16 34-22-8-70 4-102 52-8-2-18-4-26-8z" fill="url(#hatRed)" />
      <ellipse cx="116" cy="138" rx="74" ry="22" fill="#fffaf4" />
      <ellipse cx="78" cy="132" rx="18" ry="10" fill="#fff" opacity="0.55" />
      <ellipse cx="58" cy="176" rx="12" ry="16" fill="#f0b892" />
      <ellipse cx="176" cy="176" rx="12" ry="16" fill="#f0b892" />
      <path d="M58 188c4 52 24 82 60 82s56-30 60-82c-12 16-32 26-60 26s-48-10-60-26z" fill="#fffaf6" />
      <ellipse cx="116" cy="176" rx="58" ry="60" fill="#f6c7a4" />
      <ellipse cx="78" cy="190" rx="16" ry="10" fill="#ef7d7a" opacity="0.45" />
      <ellipse cx="156" cy="190" rx="16" ry="10" fill="#ef7d7a" opacity="0.45" />
      <path d="M78 158c8-8 16-8 22-2" stroke="#fff" strokeWidth="3.2" fill="none" strokeLinecap="round" />
      <path d="M132 156c6-6 16-6 22 2" stroke="#fff" strokeWidth="3.2" fill="none" strokeLinecap="round" />
      <ellipse cx="94" cy="170" rx="8" ry="9" fill="#fff" />
      <ellipse cx="140" cy="170" rx="8" ry="9" fill="#fff" />
      <circle cx="96" cy="172" r="4" fill="#2c241f" />
      <circle cx="142" cy="172" r="4" fill="#2c241f" />
      <circle cx="97.5" cy="170.2" r="1.4" fill="#fff" />
      <circle cx="143.5" cy="170.2" r="1.4" fill="#fff" />
      <ellipse cx="116" cy="190" rx="12" ry="9" fill="#e89a84" />
      <ellipse cx="112" cy="187" rx="4" ry="2.4" fill="#f8d0bc" opacity="0.8" />
      <path d="M84 202c12 10 22 12 32 2-8 12-18 18-32 14-2-5 0-12 0-16z" fill="#fff" />
      <path d="M116 204c10 10 22 8 34-2 0 4 2 11 0 15-16 4-26-2-34-13z" fill="#fff" />
      <path d="M102 206c5 7 16 7 22 0" stroke="#c45b58" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d="M70 214c8 12 20 16 30 14" stroke="#e4edf6" strokeWidth="3" fill="none" opacity="0.8" strokeLinecap="round" />
      <path d="M28 250c20-30 46-40 92-40s72 10 92 40v30H28z" fill="#c81d28" />
      <path d="M34 246c22-16 48-20 86-12 40-8 66-4 90 14" fill="none" stroke="#fffaf4" strokeWidth="12" strokeLinecap="round" />
      <circle cx="92" cy="262" r="5" fill="#f0c14a" />
      <circle cx="116" cy="266" r="5" fill="#f0c14a" />
      <circle cx="140" cy="262" r="5" fill="#f0c14a" />
    </svg>
  );
}
