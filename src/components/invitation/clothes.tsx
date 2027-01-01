import { CLOTHES, type Cloth } from "@/lib/clothes";
import type { Language } from "@/lib/invitation";

const GOLD = "#d9b04c", DARK = "#434857", SHADE = "rgb(0 0 0 / 0.14)", LIGHT = "rgb(255 255 255 / 0.35)";
const edge = { stroke: "rgb(0 0 0 / 0.28)", strokeWidth: 0.9, strokeLinejoin: "round" } as const;
const SLEEVED = "M42 31L24 39L17 62L27 66L31 53L31 92H69L69 53L73 66L83 62L76 39L58 31C55 36 45 36 42 31Z";

/** Each one hangs from the same hanger, in a space of 100 by 140. All drawn by us. `c` is its colour; a suit is dark, with the colour on its tie. */
const DRAWINGS: Record<Cloth, (c: string) => React.ReactNode> = {
  saree: (c) => <><path d="M26 33Q50 27 74 33L71 130Q61 134 52 130L50 112Q38 116 29 111Z" fill={c} {...edge} /><path d="M29 103Q39 108 50 104L50 112Q38 116 29 111ZM52 121Q61 125 71 121L71 130Q61 134 52 130Z" fill={GOLD} /><path d="M50 30L52 130M38 31L40 105M62 31L62 124" fill="none" stroke={SHADE} strokeWidth="1.6" /><path d="M68 32L65.500 122" stroke={GOLD} strokeWidth="2.400" fill="none" /></>,
  osariya: (c) => <><path d="M41 31C31 32 23 38 24 50L35 52L34 64H66L65 52L76 50C77 38 69 32 59 31Q50 39 41 31Z" fill={c} {...edge} /><path d="M35 64H65L74 130Q50 136 26 130Z" fill={c} {...edge} /><path d="M31 62Q50 56 69 62L74 76Q66 72 61 78Q55 71 50 78Q44 71 39 78Q33 72 26 76Z" fill={c} {...edge} /><path d="M41 31Q48 46 66 62" fill="none" stroke={GOLD} strokeWidth="3.500" /><path d="M26.800 124Q50 130 73.200 124L74 130Q50 136 26 130Z" fill={GOLD} /><path d="M42 80L38 126M50 80V127M58 80L62 126" stroke={SHADE} strokeWidth="1.500" fill="none" /></>,
  lehenga: (c) => <><path d="M41 31L29 37L31 48L37 47L37 56H63L63 47L69 48L71 37L59 31Q50 41 41 31Z" fill={c} {...edge} /><path d="M37 56H63" stroke={GOLD} strokeWidth="3" /><path d="M37 66H63L84 128Q50 139 16 128Z" fill={c} {...edge} /><path d="M37 66H63L64 70H36Z" fill={GOLD} /><path d="M18 121Q50 132 82 121L84 128Q50 139 16 128Z" fill={GOLD} /><path d="M43 71L32 124M50 71V127M57 71L68 124" stroke={SHADE} strokeWidth="1.600" fill="none" /></>,
  dress: (c) => <><path d="M41 31L36 36L39 62L22 128Q50 138 78 128L61 62L64 36L59 31Q50 46 41 31Z" fill={c} {...edge} /><path d="M39 60H61V65H38.300Z" fill={SHADE} /><path d="M45 67L37 128M55 67L63 128" stroke={SHADE} strokeWidth="1.600" fill="none" /><path d="M41 72L31 124" stroke={LIGHT} strokeWidth="2" /></>,
  salwar: (c) => <><path d="M37 96H49L47 132H39ZM51 96H63L61 132H53Z" fill={LIGHT} {...edge} /><path d="M37 96H49L47 132H39ZM51 96H63L61 132H53Z" fill={c} opacity=".55" /><path d="M42 31L25 39L21 58L30 61L33 52L29 104H71L67 52L70 61L79 58L75 39L58 31Q50 42 42 31Z" fill={c} {...edge} /><path d="M29.400 98H70.600L71 104H29Z" fill={GOLD} /><path d="M42 30Q34 60 36 92L42 92Q42 60 47 35ZM58 30Q66 60 64 92L58 92Q58 60 53 35Z" fill={GOLD} opacity=".75" /></>,
  suit: (c) => <><path d="M34 88H66L68 133H53L50 102L47 133H32Z" fill={DARK} {...edge} /><path d="M34 88H66L68 133H53L50 102L47 133H32Z" fill={SHADE} /><path d="M43 30H57L55 60H45Z" fill="#ffffff" /><path d="M48 34H52L54 56L50 61L46 56Z" fill={c} {...edge} /><path d="M42 30L24 38L16 78L26 81L31 58L30 96H49.500L50 62ZM58 30L76 38L84 78L74 81L69 58L70 96H50.500L50 62Z" fill={DARK} {...edge} /><path d="M42 30L36 45L42 47L39 51L50 66L44 40ZM58 30L64 45L58 47L61 51L50 66L56 40Z" fill={SHADE} {...edge} /><path d="M58 55H65V59H58Z" fill={c} /><circle cx="50" cy="74" r="1.400" fill={GOLD} /><circle cx="50" cy="83" r="1.400" fill={GOLD} /></>,
  national: (c) => <><path d="M34 90H66L67 133H33Z" fill={c} {...edge} /><path d="M50 90L52 133M42 92L41 133" stroke={SHADE} strokeWidth="1.500" /><path d="M43 29H57V33L75 40L82 80L73 82L68 60L68 102H32L32 60L27 82L18 80L25 40L43 33Z" fill="#fffdf6" {...edge} /><path d="M43 29H57V34H43Z" fill={c} /><path d="M50 34V64" stroke={GOLD} strokeWidth="1.600" /><path d="M30 46Q50 58 62 102L68 102Q58 54 32 41Z" fill={c} {...edge} /></>,
  shirt: (c) => <><path d="M34 90H66L68 133H53L50 103L47 133H32Z" fill={DARK} {...edge} /><path d={SLEEVED} fill={c} {...edge} /><path d="M42 31L50 40L44 45L38 33ZM58 31L50 40L56 45L62 33Z" fill={LIGHT} {...edge} /><path d="M50 40V92" stroke={SHADE} strokeWidth="1.600" />{[50, 61, 72, 83].map((y) => <circle key={y} cx="52" cy={y} r="1.200" fill="#ffffff" />)}<path d="M55 51H64V61H55Z" fill={SHADE} /></>,
  kurta: (c) => <><path d="M38 108H49L48 133H40ZM51 108H62L60 133H52Z" fill="#fffdf6" {...edge} /><path d="M43 29H57V33L75 40L82 78L73 80L68 60L71 116H56L54 104H46L44 116H29L32 60L27 80L18 78L25 40L43 33Z" fill={c} {...edge} /><path d="M43 29H57V34H43ZM47.500 34H52.500V66L50 70L47.500 66Z" fill={GOLD} />{[42, 50, 58].map((y) => <circle key={y} cx="50" cy={y} r="1.100" fill="#ffffff" />)}</>,
};

/** One piece on its hanger. The hook ends on the rail above it. */
export function OnHanger({ cloth, colour, className = "" }: { cloth: Cloth; colour: string; className?: string }) {
  return (
    <svg viewBox="0 0 100 140" aria-hidden="true" className={className}>
      <path d="M50 22V17C50 13 57 13 57 7.500A6.500 6.500 0 0 0 44 7" fill="none" stroke="#8f8a7d" strokeWidth="2.200" strokeLinecap="round" />
      <path d="M50 21L24 36Q21 39 25 39H75Q79 39 76 36Z" fill="none" stroke="#a9742f" strokeWidth="3.600" strokeLinejoin="round" />
      {DRAWINGS[cloth](colour)}
    </svg>
  );
}

const QUIET = ["#c9a24a", "#8d9a80", "#b98a86", "#7f93a8", "#a59a86"];

/** The clothes the host chose, side by side on a rail, in the colours to wear. */
export function ClothesRail({ clothes, colours, language }: { clothes: Cloth[]; colours?: string[]; language: Language }) {
  const tones = colours?.length ? colours : QUIET;
  return (
    <ul data-clothes="" className="mt-5 flex flex-wrap gap-y-5 in-[.text-center]:justify-center">
      {clothes.map((cloth, i) => (
        <li key={cloth} className={`${clothes.length === 2 || clothes.length === 4 ? "w-1/2" : "w-1/3"} max-w-40 text-center`}>
          <span aria-hidden="true" className="block h-1 bg-current opacity-45" />
          <OnHanger cloth={cloth} colour={tones[i % tones.length]} className="-mt-1 w-full px-1.5" />
          <span className="block px-1 leading-snug">{CLOTHES[cloth][language]}</span>
        </li>
      ))}
    </ul>
  );
}
