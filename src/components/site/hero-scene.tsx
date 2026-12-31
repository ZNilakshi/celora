// The picture behind the first words of the home page. All artwork is our own.
const DARK = "#180c38";

function Palm({ x, y, size, lean }: { x: number; y: number; size: number; lean: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} fill={DARK}>
      <path d={`M-9 0Q${lean * 0.15}-170 ${lean - 4}-330H${lean + 4}Q${lean * 0.3 + 10}-170 11 0z`} />
      <g transform={`translate(${lean} -330)`}>
        {[-196, -168, -138, -104, -70, -38, -8, 20].map((turn) => <path key={turn} d="M0 0C34-34 92-40 140 6 126 2 118 4 112 12 104 0 94-2 86 8 78-4 66-6 58 4 48-8 24-6 0 0z" transform={`rotate(${turn})`} />)}
        <circle cx="-8" cy="10" r="9" /><circle cx="9" cy="12" r="9" />
      </g>
    </g>
  );
}

/** Drives to the right. The wheels stand on 0. */
function TukTuk() {
  const skin = "#9a6645";
  const hair = "#14102a";
  return (
    <g>
      {/* cans on strings */}
      <path d="M-122-44Q-160-40-186-12M-122-40Q-150-24-160-8M-122-48Q-180-52-222-10" fill="none" stroke="#fffdfa" strokeWidth="1.8" />
      {[[-190, -10, 20], [-162, -9, -14], [-226, -10, 34]].map(([x, y, turn]) => <g key={x} transform={`translate(${x} ${y}) rotate(${turn})`}><rect x="-9" y="-7" width="18" height="14" rx="2" fill="#dcdcff" /><path d="M-4-7V7M4-7V7" stroke="#5457e0" strokeWidth="1.6" /></g>)}
      {/* inside */}
      <path d="M-112-150H96L104-60H-112z" fill="#1f1147" />
      <path d="M-104-78H-18V-100C-18-106-104-106-104-100z" fill="#5457e0" />
      {/* the couple */}
      <path d="M-46-78C-46-108-44-120-34-120H-24C-14-120-10-108-10-78z" fill="#fffbf3" /><path d="M-29-120V-80" stroke="#dcdcf0" strokeWidth="2" />
      <circle cx="-28" cy="-133" r="12" fill={skin} /><path d="M-40-133C-42-150-14-152-16-133-22-141-34-142-40-133z" fill={hair} />
      <path d="M-92-78C-94-104-88-118-78-118H-70C-58-118-54-104-52-78z" fill="#ffffff" />
      <path d="M-88-134C-104-118-104-96-108-82H-88z" fill="#ffffff" fillOpacity="0.75" />
      <circle cx="-72" cy="-131" r="11.5" fill={skin} /><path d="M-84-129C-88-148-62-150-61-133-68-141-78-140-84-129z" fill={hair} /><circle cx="-85" cy="-136" r="7" fill={hair} />
      {[[-91, -141], [-84, -145], [-92, -133]].map(([x, y]) => <circle key={y} cx={x} cy={y} r="3" fill="#ffffff" />)}
      <path d="M-62-108C-54-98-48-98-40-106" fill="none" stroke={skin} strokeWidth="7" strokeLinecap="round" />
      {/* the driver */}
      <path d="M22-62C20-104 26-118 38-118H46C58-118 60-96 58-62z" fill="#d98a5b" /><path d="M50-108C60-94 70-92 86-96" fill="none" stroke={skin} strokeWidth="8" strokeLinecap="round" />
      <circle cx="44" cy="-131" r="11.5" fill={skin} /><path d="M32-131C30-148 58-149 56-132 50-139 40-140 32-131z" fill={hair} />
      {/* body */}
      <path d="M-6-152V-70M-114-152V-70" stroke="#fffdfa" strokeWidth="7" />
      <path d="M98-152L112-98" stroke="#fffdfa" strokeWidth="6" strokeLinecap="round" /><path d="M72-148H94L107-100H84z" fill="#fff3df" fillOpacity="0.28" />
      <path d="M-122-80H-14C-6-80-6-48 4-48H54C62-48 62-102 84-102H108C120-96 126-70 126-50 126-34 118-28 108-28H-112C-124-28-128-40-126-56z" fill="#fffdfa" />
      <path d="M-126-58H-4L4-48H126L125-40H-126z" fill="#5457e0" />
      <path d="M-126-150C-128-190-108-206-76-206H46C80-206 94-188 108-150z" fill="#5457e0" /><path d="M-126-150H108L105-158H-126z" fill="#1f1147" />
      <circle cx="117" cy="-80" r="9" fill="#ffe2a8" stroke="#5457e0" strokeWidth="3" />
      {/* flowers along the roof */}
      <path d="M-122-150Q-92-128-64-150T-6-150T52-150T106-150" fill="none" stroke="#8fb28f" strokeWidth="4" />
      {[-122, -108, -92, -78, -64, -50, -35, -20, -6, 8, 23, 38, 52, 66, 80, 94, 106].map((x, i) => <circle key={x} cx={x} cy={i % 4 === 2 ? -139 : i % 4 === 0 ? -151 : -144} r={i % 4 === 0 ? 7.5 : 5} fill={i % 2 ? "#ffffff" : "#f2b27a"} />)}
      {/* wheels */}
      {[[-80, 24], [94, 23]].map(([x, r]) => <g key={x} transform={`translate(${x} ${-r})`}><path d="M-34-4A34 34 0 0 1 34-4z" fill="#5457e0" /><circle r={r} fill="#14102a" /><circle r="12" fill="#dcdcff" /><circle r="4.5" fill="#14102a" /></g>)}
    </g>
  );
}

/** A couple leaves in a tuk-tuk at sunset. The middle stays in view on phones. */
export function HeroScene() {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 -z-10 size-full" aria-hidden="true">
      <defs>
        <linearGradient id="hs-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1c1147" /><stop offset="0.4" stopColor="#4b2382" /><stop offset="0.6" stopColor="#a04a9e" /><stop offset="0.74" stopColor="#ee8791" /><stop offset="0.86" stopColor="#ffd3a6" />
        </linearGradient>
        <radialGradient id="hs-glow"><stop offset="0.2" stopColor="#ffe9bd" stopOpacity="0.75" /><stop offset="1" stopColor="#f2a56f" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#hs-sky)" />
      <circle cx="905" cy="650" r="260" fill="url(#hs-glow)" /><circle cx="905" cy="650" r="78" fill="#fff0cf" />
      <g fill="none" stroke="#2a1558" strokeWidth="3.5" strokeLinecap="round"><path d="M1090 500q12-12 22 0 10-12 22 0M1146 470q9-9 17 0 8-9 17 0M560 520q9-9 17 0 8-9 17 0" /></g>
      <path d="M0 690C130 610 220 640 330 672 440 600 520 590 640 668 760 640 860 690 980 676 1090 610 1200 600 1330 664 1430 620 1520 630 1600 660V900H0z" fill="#a8569f" />
      <path d="M0 738C160 660 300 690 440 730 600 690 720 716 860 740 1010 700 1180 690 1320 730 1430 700 1530 700 1600 716V900H0z" fill="#6d378c" />
      <path d="M0 778C220 720 380 748 560 770 760 752 1000 764 1180 768 1340 740 1490 742 1600 756V900H0z" fill="#3f1f6b" />
      <Palm x={250} y={800} size={1.25} lean={70} /><Palm x={130} y={812} size={0.95} lean={-50} /><Palm x={1370} y={800} size={1.35} lean={-90} /><Palm x={1500} y={806} size={1} lean={46} />
      <Palm x={590} y={776} size={0.5} lean={34} /><Palm x={1090} y={774} size={0.46} lean={-26} />
      <path d="M0 800C400 786 1200 786 1600 800V900H0z" fill="#1f1147" /><path d="M0 818H1600" stroke="#dcdcff" strokeOpacity="0.45" strokeWidth="3" strokeDasharray="46 34" />
      <g transform="translate(800 808) scale(0.88)"><g className="tuk-tuk"><TukTuk /></g></g>
    </svg>
  );
}

/** The soft edge between two parts of a page. Takes its colour from the text colour. */
export function Wave({ className = "", flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg viewBox="0 0 1440 90" preserveAspectRatio="none" className={`block h-[clamp(1.75rem,6vw,5.5rem)] w-full ${flip ? "rotate-180" : ""} ${className}`} aria-hidden="true">
      <path d="M0 56C240 44 420 66 700 80 960 92 1200 66 1440 6V91H0z" fill="currentColor" />
    </svg>
  );
}
