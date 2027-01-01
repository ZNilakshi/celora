const TONES = {
  white: { back: "#f3eed9", front: "#fffef9", fold: "#eadfb4", heart: "#f3cd4e" },
  yellow: { back: "#e8bd3a", front: "#f9dc74", fold: "#d3a325", heart: "#fff3c4" },
};
export type LilyTone = keyof typeof TONES;

/** One calla lily, drawn by us. Decoration only. */
export function Lily({ tone = "white", leaf = false, className = "" }: { tone?: LilyTone; leaf?: boolean; className?: string }) {
  const { back, front, fold, heart } = TONES[tone];
  return (
    <svg viewBox="0 0 120 260" aria-hidden="true" className={`pointer-events-none ${className}`}>
      <path d="M54 130C58 170 50 210 62 262" fill="none" stroke="#7f9a3c" strokeWidth="8" strokeLinecap="round" />
      {leaf && <><path d="M60 250C66 206 84 182 112 168C112 206 92 236 60 250Z" fill="#8fab49" />
      <path d="M60 250C74 222 90 196 112 168" fill="none" stroke="#6d8732" strokeWidth="1.5" /></>}
      <path d="M52 138C24 112 6 82 16 52C26 24 62 30 100 4C102 34 106 62 92 90C82 112 64 126 52 138Z" fill={back} />
      <path d="M30 60C38 42 66 42 92 20C92 46 88 66 74 84C58 92 38 82 30 60Z" fill={fold} opacity=".55" />
      <path d="M51 104C50 84 54 66 64 52" fill="none" stroke={heart} strokeWidth="8" strokeLinecap="round" />
      <path d="M52 140C26 114 4 84 16 52C22 76 38 90 60 88C78 86 90 72 97 52C102 86 76 118 52 140Z" fill={front} />
      <path d="M52 136C48 120 42 108 32 96" fill="none" stroke={fold} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
