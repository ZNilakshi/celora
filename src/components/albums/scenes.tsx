import type { ReactNode } from "react";

// Drawn pictures that stand where a customer's photos go. All artwork is our own.
const SKIN = "#9a6645";
const HAIR = "#26170f";

function Scene({ sky, children }: { sky: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 300 360" preserveAspectRatio="xMidYMid slice" className="block size-full" aria-hidden="true">
      <rect width="300" height="360" fill={sky} />
      {children}
    </svg>
  );
}
type Place = { x: number; y: number; s?: number };

/** Feet at the bottom point. No faces, so anyone can see themselves. */
function Bride({ x, y, s = 1, dress = "#ffffff", trim = "#e8d3b0", veil = false }: Place & { dress?: string; trim?: string; veil?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {veil && <path d="M-6-186C-34-150-46-60-70-2 -40 4-20 0-8-6z" fill="#ffffff" opacity="0.6" />}
      <path d="M-15-112C-22-70-48-22-58 0H52C42-26 22-70 15-112z" fill={dress} />
      <path d="M-58 0H52L49-8H-54z" fill={trim} />
      <path d="M15-112C4-70-14-34-40-8" fill="none" stroke={trim} strokeWidth="3" />
      <path d="M-15-110C-19-128-18-144-13-151H13C18-144 18-128 15-110z" fill={dress} />
      <path d="M-13-148C-26-134-24-118-8-106" fill="none" stroke={SKIN} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12-148C24-138 28-128 32-116" fill="none" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
      <path d="M-5-164H5V-149H-5z" fill={SKIN} />
      <circle cx="0" cy="-173" r="13" fill={SKIN} />
      <path d="M-13-170C-16-192 14-194 13-174 6-184-6-184-13-170z" fill={HAIR} /><circle cx="-13" cy="-180" r="8" fill={HAIR} />
      {[[-19, -186], [-10, -189], [-21, -177]].map(([cx, cy]) => <circle key={cx} cx={cx} cy={cy} r="3.2" fill="#ffffff" />)}
    </g>
  );
}

function Groom({ x, y, s = 1, suit = "#26324a", shirt = "#ffffff", flip = false }: Place & { suit?: string; shirt?: string; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d="M-17-96H17L15 0H3L0-74-3 0H-15z" fill={suit} />
      <path d="M-20-92C-23-130-22-154-17-162H17C22-154 23-130 20-92z" fill={suit} />
      <path d="M-6-162H6L0-132z" fill={shirt} />
      <path d="M-18-156C-26-140-30-128-34-114" fill="none" stroke={suit} strokeWidth="10" strokeLinecap="round" /><circle cx="-35" cy="-111" r="5" fill={SKIN} />
      <path d="M18-156C25-136 25-116 21-96" fill="none" stroke={suit} strokeWidth="10" strokeLinecap="round" />
      <path d="M-5-176H5V-160H-5z" fill={SKIN} /><circle cx="0" cy="-185" r="13.5" fill={SKIN} />
      <path d="M-14-184C-17-204 16-206 14-184 8-192-4-194-14-184z" fill={HAIR} />
    </g>
  );
}

/** Side view, facing right. */
function Mother({ x, y, s = 1, dress }: Place & { dress: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M2-190C-22-188-24-160-18-130-14-118-8-120-4-134L8-168z" fill={HAIR} />
      <path d="M-11-150C-20-122-15-96-22-66-30-34-46-14-54 0H50C40-22 32-46 30-70 47-82 46-110 24-118 16-128 16-142 10-151z" fill={dress} />
      <path d="M30-70C10-60-6-40-18-4M12-66C6-44 6-24 10-2" fill="none" stroke="#000000" strokeOpacity="0.1" strokeWidth="4" strokeLinecap="round" />
      <path d="M-4-144C-14-124-10-112 24-106" fill="none" stroke={SKIN} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M-8-96C-2-82 10-78 25-78" fill="none" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
      <path d="M-4-166H7V-149H-4z" fill={SKIN} /><circle cx="5" cy="-174" r="13" fill={SKIN} />
      <path d="M-9-166C-14-190 10-196 16-180 6-182-2-178-9-166z" fill={HAIR} />
    </g>
  );
}

/** Asleep and wrapped. The head is at the point. */
function Baby({ x, y, s = 1, turn = 0, wrap, cap }: Place & { turn?: number; wrap: string; cap: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${s})`}>
      <path d="M-30 8C-46 50-34 112 0 122 34 112 46 50 30 8z" fill={wrap} />
      <path d="M-34 32C-10 58 18 72 37 72M34 30C14 52-8 62-37 66" fill="none" stroke="#000000" strokeOpacity="0.12" strokeWidth="4" strokeLinecap="round" />
      <circle r="28" fill={SKIN} />
      <path d="M-29-4C-32-44 32-44 29-4 12-14-12-14-29-4z" fill={cap} /><circle cy="-37" r="7" fill={cap} />
      <path d="M-15 5c3 4 8 4 11 0M4 5c3 4 8 4 11 0M-4 15c2 3 6 3 8 0" fill="none" stroke="#3d2417" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="-18" cy="12" r="4.5" fill="#d98b72" opacity="0.7" /><circle cx="18" cy="12" r="4.5" fill="#d98b72" opacity="0.7" />
    </g>
  );
}

const Flower = ({ x, y, s = 1, petal = "#ffffff", heart = "#f2b632" }: Place & { petal?: string; heart?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 72, 144, 216, 288].map((turn) => <path key={turn} d="M0 0C-11-8-10-24 0-26 10-24 11-8 0 0z" fill={petal} transform={`rotate(${turn})`} />)}
    <circle r="5" fill={heart} />
  </g>
);
const Leaf = ({ x, y, s = 1, turn = 0, colour = "#3f6b4a" }: Place & { turn?: number; colour?: string }) => <path d="M0 0C14-14 16-44 0-62-16-44-14-14 0 0z" transform={`translate(${x} ${y}) rotate(${turn}) scale(${s})`} fill={colour} />;
const Palm = ({ x, y, s = 1, colour = "#17302f" }: Place & { colour?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={colour}>
    <path d="M-5 0C-2-60 4-110 22-160L29-157C14-108 8-60 7 0z" />
    {[-150, -115, -70, -30, 5, 40].map((turn) => <path key={turn} d="M0 0C22-16 56-14 76 12 50 2 24 4 0 0z" transform={`translate(26 -158) rotate(${turn})`} />)}
  </g>
);
const Bird = ({ x, y, s = 1, colour = "#17302f" }: Place & { colour?: string }) => <path d="M-12-5C-6-9-2-6 0 0 2-6 6-9 12-5" transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={colour} strokeWidth="2.5" strokeLinecap="round" />;

function TeaRows({ colour }: { colour: string }) {
  return <g fill="none" stroke={colour} strokeWidth="5" strokeLinecap="round">{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M-10 ${276 + i * 20}C70 ${250 + i * 22} 190 ${300 + i * 16} 310 ${262 + i * 22}`} strokeDasharray="16 9" />)}</g>;
}

export const SCENES = {
  arch: () => (
    <Scene sky="#f3dfe0">
      <circle cx="150" cy="178" r="118" fill="#fbf0ee" /><rect y="318" width="300" height="42" fill="#d9b3b4" />
      <path d="M46 322V176C46 40 254 40 254 176V322" fill="none" stroke="#a97b4b" strokeWidth="8" />
      {[[46, 206, -20], [48, 160, 10], [64, 116, 30], [96, 82, 50], [204, 82, 130], [236, 116, 150], [252, 160, 170], [254, 206, 200]].map(([x, y, turn]) => <g key={`${x}-${y}`}><Leaf x={x} y={y} s={0.6} turn={turn - 60} /><Leaf x={x} y={y} s={0.55} turn={turn + 90} colour="#6c9470" /></g>)}
      {[[46, 190], [54, 138], [80, 98], [120, 74], [150, 68], [180, 74], [220, 98], [246, 138], [254, 190]].map(([x, y], i) => <Flower key={x} x={x} y={y} s={i % 2 ? 0.75 : 0.95} petal={i % 2 ? "#ffffff" : "#b8476a"} />)}
      <Bride x={126} y={330} s={1.05} veil /><Groom x={184} y={330} s={1.05} suit="#4a1329" />
    </Scene>
  ),
  rings: () => (
    <Scene sky="#8f2f50">
      {[[60, 90, 200], [240, 80, 140], [250, 280, 60], [52, 290, -60], [150, 330, 0], [150, 34, 180]].map(([x, y, turn]) => <Leaf key={`${x}-${y}`} x={x} y={y} s={1.5} turn={turn} colour="#5f1631" />)}
      <Flower x={92} y={110} s={2.2} petal="#f3dfe0" /><Flower x={222} y={250} s={2.5} petal="#ffffff" />
      <circle cx="128" cy="196" r="46" fill="none" stroke="#f0c869" strokeWidth="11" /><circle cx="180" cy="174" r="40" fill="none" stroke="#ffe5a6" strokeWidth="9" />
      <path d="M180 112l15 13-15 17-15-17z" fill="#ffffff" /><path d="M165 125H195M180 112V142" stroke="#bcd3e0" strokeWidth="2" />
    </Scene>
  ),
  bouquet: () => (
    <Scene sky="#dbe5d7">
      {[-52, -30, -10, 14, 36, 56].map((turn, i) => <Leaf key={turn} x={150} y={216} s={2.1} turn={turn} colour={i % 2 ? "#4b7a56" : "#7aa07d"} />)}
      {[[150, 100, 1.7, 0], [104, 128, 1.5, 1], [196, 126, 1.5, 1], [128, 166, 1.6, 2], [176, 170, 1.6, 0], [84, 172, 1.1, 2], [218, 174, 1.1, 0]].map(([x, y, s, c]) => <Flower key={x} x={x} y={y} s={s} petal={["#ffffff", "#e79cae", "#8f2f50"][c]} />)}
      <path d="M122 206H178L166 326H134z" fill="#ffffff" /><path d="M126 232L174 248M129 262L171 278" stroke="#dcc9b4" strokeWidth="3" /><path d="M118 214C140 224 160 224 182 214L178 238C160 246 140 246 122 238z" fill="#a97b4b" />
    </Scene>
  ),
  lamp: () => (
    <Scene sky="#3d0f22">
      <circle cx="150" cy="104" r="92" fill="#6d2340" /><circle cx="150" cy="104" r="56" fill="#9c4a45" />
      {[-46, 0, 46].map((x) => <g key={x} transform={`translate(${150 + x} ${x ? 112 : 96})`}><path d="M0-34C14-16 12 0 0 4-12 0-14-16 0-34z" fill="#ffb93d" /><path d="M0-18C6-8 5 0 0 2-5 0-6-8 0-18z" fill="#fff3c4" /></g>)}
      <g fill="#d9a441"><path d="M86 116H214C206 142 174 148 150 148S94 142 86 116z" /><path d="M143 148H157V292H143z" /><path d="M126 176H174L166 192H134zM130 226H170L163 240H137zM96 318C100 296 126 290 150 290S200 296 204 318z" /></g>
      <path d="M94 124H206" stroke="#ffe5a6" strokeWidth="4" strokeLinecap="round" /><rect y="318" width="300" height="42" fill="#260814" />
      {[40, 74, 226, 260].map((x, i) => <Flower key={x} x={x} y={326 - (i % 2) * 6} s={0.8} petal="#f3dfe0" />)}
    </Scene>
  ),
  cake: () => (
    <Scene sky="#f6ebe6">
      <path d="M0 0H300V44C260 76 230 40 200 58S130 78 100 52 40 70 0 44z" fill="#e5b9c1" /><rect y="300" width="300" height="60" fill="#c98a99" />
      <path d="M104 118H196V176H104zM80 176H220V240H80zM56 240H244V306H56z" fill="#ffffff" />
      <path d="M104 172H196M80 236H220M56 302H244" stroke="#e79cae" strokeWidth="8" strokeDasharray="1 13" strokeLinecap="round" />
      <Flower x={150} y={104} s={1.3} petal="#8f2f50" /><Flower x={112} y={184} s={1.05} petal="#e79cae" /><Flower x={196} y={246} s={1.25} petal="#8f2f50" /><Flower x={170} y={252} s={0.8} petal="#f3dfe0" />
      <Leaf x={130} y={106} s={0.5} turn={-80} /><Leaf x={216} y={250} s={0.6} turn={80} />
    </Scene>
  ),
  dance: () => (
    <Scene sky="#4a1a3a">
      {[[40, 52], [96, 78], [150, 88], [204, 78], [260, 52]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="17" fill="#ffd58a" opacity="0.25" /><circle cx={x} cy={y} r="7" fill="#ffe8b8" /></g>)}
      <path d="M0 26Q150 126 300 26" fill="none" stroke="#e8c98f" strokeWidth="2" />
      <ellipse cx="150" cy="322" rx="132" ry="24" fill="#6d2b50" /><Bride x={132} y={326} s={1.1} dress="#f8d9dd" trim="#d68a9c" /><Groom x={184} y={324} s={1.1} suit="#1d1430" />
      {[[52, 170], [80, 230], [248, 190], [226, 128], [70, 126], [258, 262]].map(([x, y], i) => <rect key={x} x={x} y={y} width="8" height="8" transform={`rotate(${i * 23} ${x} ${y})`} fill={["#ffd58a", "#e79cae", "#ffffff"][i % 3]} />)}
    </Scene>
  ),
  tea: () => (
    <Scene sky="#f7c99b">
      <circle cx="216" cy="92" r="34" fill="#fff0cf" /><path d="M0 172L74 98 134 160 206 112 300 182V360H0z" fill="#8fa9a3" /><path d="M0 214C60 168 130 196 180 188S270 190 300 204V360H0z" fill="#4f8068" /><path d="M0 262C80 232 190 290 300 248V360H0z" fill="#2c5f4a" />
      <TeaRows colour="#417a5d" /><Bride x={120} y={334} s={0.92} dress="#f2664b" trim="#ffd9a8" /><Groom x={170} y={332} s={0.92} suit="#f6ead6" shirt="#2c5f4a" />
    </Scene>
  ),
  bridge: () => (
    <Scene sky="#a9d3d0">
      <path d="M0 150C60 90 110 130 160 104S260 100 300 128V360H0z" fill="#5f9a82" />
      <g><rect y="154" width="300" height="20" fill="#d9b48b" />{[0, 1, 2, 3].map((i) => <path key={i} d={`M${i * 76 - 4} 172H${i * 76 + 72}V300H${i * 76 + 62}V216C${i * 76 + 62} 182 ${i * 76 + 14} 182 ${i * 76 + 14} 216V300H${i * 76 - 4}z`} fill="#c79a6c" />)}</g>
      <g transform="translate(26 114)"><rect width="110" height="38" rx="6" fill="#c5432f" /><rect x="116" width="96" height="38" rx="6" fill="#c5432f" />{[12, 36, 60, 84, 128, 152, 176].map((x) => <rect key={x} x={x} y="8" width="15" height="13" rx="2" fill="#fff0cf" />)}<path d="M0 28H212" stroke="#ffd9a8" strokeWidth="3" /></g>
      <path d="M0 296C80 268 200 312 300 282V360H0z" fill="#2c5f4a" /><Bride x={128} y={350} s={0.74} dress="#fff0e0" trim="#f0a35e" /><Groom x={170} y={350} s={0.74} suit="#12343b" />
    </Scene>
  ),
  beach: () => (
    <Scene sky="#f5a35f">
      <rect y="0" width="300" height="70" fill="#e97b55" /><rect y="70" width="300" height="60" fill="#f08f58" /><circle cx="150" cy="196" r="54" fill="#ffe39c" /><rect y="198" width="300" height="80" fill="#b4545a" />
      <path d="M96 210H204M112 224H188M124 238H176M134 252H166" stroke="#ffd48f" strokeWidth="5" strokeLinecap="round" /><path d="M0 268C90 254 200 286 300 264V360H0z" fill="#5d2b45" />
      <Palm x={34} y={330} s={1.3} colour="#35142c" /><Bride x={150} y={334} s={0.96} dress="#ffe9d2" trim="#f5a35f" /><Groom x={200} y={333} s={0.96} suit="#2a1026" /><Bird x={220} y={90} colour="#5d2b45" /><Bird x={246} y={104} s={0.7} colour="#5d2b45" />
    </Scene>
  ),
  rain: () => (
    <Scene sky="#33606a">
      {Array.from({ length: 26 }, (_, i) => <path key={i} d="M0 0L-7 22" transform={`translate(${(i * 47) % 310} ${(i * 71) % 330})`} stroke="#8fb9bd" strokeWidth="2.5" strokeLinecap="round" />)}
      <ellipse cx="150" cy="330" rx="118" ry="16" fill="#8fb9bd" opacity="0.5" /><Bride x={132} y={334} s={1.05} dress="#f7d9c0" trim="#f0a35e" /><Groom x={182} y={333} s={1.05} suit="#12343b" />
      <path d="M158 218V84" stroke="#fff0e0" strokeWidth="5" /><path d="M56 128C60 36 256 36 260 128 240 112 222 112 208 126 192 110 174 110 158 126 142 110 124 110 108 126 94 112 76 112 56 128z" fill="#f2664b" /><path d="M108 126C112 84 134 62 158 58 182 62 204 84 208 126" fill="none" stroke="#c5432f" strokeWidth="3" />
    </Scene>
  ),
  basket: () => (
    <Scene sky="#cfe0ec">
      <circle cx="150" cy="190" r="128" fill="#f7f3ea" /><path d="M58 206C62 60 238 60 242 206" fill="none" stroke="#b98a55" strokeWidth="11" />
      <ellipse cx="150" cy="206" rx="102" ry="30" fill="#ffffff" /><Baby x={114} y={186} s={0.95} turn={-68} wrap="#f0a987" cap="#fff6ea" />
      <path d="M46 212H254C250 290 214 312 150 312S50 290 46 212z" fill="#cf9f66" /><path d="M54 238H246M64 264H236M86 290H214" stroke="#a87840" strokeWidth="4" strokeDasharray="16 8" strokeLinecap="round" />
      <path d="M40 204C70 226 110 208 150 222S230 210 260 206L254 230C220 238 190 232 150 240S76 240 46 230z" fill="#ffffff" /><Flower x={226} y={210} s={0.9} petal="#f0a987" /><Flower x={204} y={222} s={0.7} />
    </Scene>
  ),
  booties: () => (
    <Scene sky="#f0a987">
      <rect y="230" width="300" height="130" fill="#f8d9c4" />
      {[[84, 0], [192, 8]].map(([x, turn]) => <g key={x} transform={`translate(${x} 214) rotate(${turn})`}><path d="M-30-66H26V-14C36-4 62-2 62 24 62 42 48 46 30 46H-12C-30 46-34 32-32 14z" fill="#ffffff" /><path d="M-34-70H30V-48H-34z" fill="#5f8fae" /><path d="M-30 30H60" stroke="#5f8fae" strokeWidth="6" strokeLinecap="round" /><path d="M4-26C14-34 26-24 14-14 2-24-10-10-4-32z" fill="#c05a34" /></g>)}
      {[[46, 70], [120, 48], [206, 76], [262, 44]].map(([x, y]) => <path key={x} d="M0 12C-22-2-14-18-3-13 0-11 0-9 0-8 0-9 0-11 3-13 14-18 22-2 0 12z" transform={`translate(${x} ${y})`} fill="#fdeade" />)}
    </Scene>
  ),
  moon: () => (
    <Scene sky="#27425a">
      {[[44, 60], [92, 30], [242, 56], [268, 130], [30, 170], [58, 300], [250, 296], [196, 26]].map(([x, y], i) => <path key={x} d="M0-9L2.5-2.5 9 0 2.5 2.5 0 9-2.5 2.5-9 0-2.5-2.5z" transform={`translate(${x} ${y}) scale(${i % 2 ? 0.8 : 1.3})`} fill="#ffe8a8" />)}
      <path d="M196 62C120 60 60 122 66 198 72 280 150 318 226 284 168 278 126 240 126 180 126 128 154 84 196 62z" fill="#ffe8a8" />
      <Baby x={164} y={176} s={0.86} turn={-34} wrap="#dce9f3" cap="#f0a987" /><path d="M0 332C50 306 90 336 140 320S250 312 300 334V360H0z" fill="#a9c6da" />
    </Scene>
  ),
  parents: () => (
    <Scene sky="#b9d3c9">
      <rect x="36" y="34" width="228" height="176" rx="6" fill="#eef6f2" /><path d="M150 34V210M36 122H264" stroke="#b9d3c9" strokeWidth="7" />
      <path d="M20 0H70C78 90 60 160 40 226H-10V0zM280 0H230C222 90 240 160 260 226H310V0z" fill="#ffffff" />
      <g><path d="M104 360C96 262 108 226 150 220H204C254 226 270 262 268 360z" fill="#27425a" /><path d="M176 200H202V230H176z" fill={SKIN} /><circle cx="190" cy="172" r="34" fill={SKIN} /><path d="M155 172C146 118 234 114 226 172 210 150 176 150 155 172z" fill={HAIR} /></g>
      <g><path d="M34 360C32 288 50 254 88 250H122C160 256 178 290 178 360z" fill="#f0a987" /><path d="M66 188C58 220 50 262 64 288 74 268 78 240 78 214z" fill={HAIR} /><path d="M94 226H118V258H94z" fill={SKIN} /><circle cx="106" cy="204" r="30" fill={SKIN} /><path d="M74 210C64 156 140 154 137 202 122 182 92 184 74 210z" fill={HAIR} /></g>
      <Baby x={116} y={302} s={0.72} turn={-72} wrap="#ffffff" cap="#ffe8a8" /><path d="M66 344C100 362 170 356 214 322" fill="none" stroke={SKIN} strokeWidth="17" strokeLinecap="round" />
    </Scene>
  ),
  teddy: () => (
    <Scene sky="#ffe8a8">
      <rect y="284" width="300" height="76" fill="#f2c56b" /><g fill="#b27a48"><circle cx="106" cy="92" r="24" /><circle cx="194" cy="92" r="24" /><circle cx="150" cy="130" r="58" /><path d="M96 190C74 250 84 316 150 316S226 250 204 190z" /><ellipse cx="82" cy="222" rx="20" ry="36" transform="rotate(28 82 222)" /><ellipse cx="218" cy="222" rx="20" ry="36" transform="rotate(-28 218 222)" /><circle cx="104" cy="308" r="28" /><circle cx="196" cy="308" r="28" /></g>
      <g fill="#e8bf8f"><ellipse cx="150" cy="148" rx="27" ry="21" /><ellipse cx="150" cy="248" rx="36" ry="44" /><circle cx="104" cy="308" r="14" /><circle cx="196" cy="308" r="14" /><circle cx="106" cy="92" r="11" /><circle cx="194" cy="92" r="11" /></g>
      <circle cx="128" cy="122" r="5" fill={HAIR} /><circle cx="172" cy="122" r="5" fill={HAIR} /><path d="M142 139H158L150 148zM150 148V155M140 158C146 163 154 163 160 158" fill={HAIR} stroke={HAIR} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M150 192L112 176V212zM150 192L188 176V212z" fill="#5f8fae" /><circle cx="150" cy="194" r="8" fill="#27425a" />
    </Scene>
  ),
  sunset: () => (
    <Scene sky="#f2b28c">
      <rect width="300" height="84" fill="#d98a7a" /><circle cx="196" cy="168" r="66" fill="#fff0c9" /><rect y="206" width="300" height="72" fill="#8d6a80" /><path d="M150 218H244M164 232H230M178 246H216" stroke="#ffe0b8" strokeWidth="5" strokeLinecap="round" /><path d="M0 270C100 254 200 288 300 262V360H0z" fill="#e7c49a" />
      <Mother x={132} y={334} s={1.3} dress="#ffffff" /><path d="M78 334C50 326 26 334 0 324" fill="none" stroke="#ffffff" strokeWidth="11" strokeLinecap="round" /><Bird x={60} y={70} colour="#6d4259" /><Bird x={88} y={54} s={0.7} colour="#6d4259" />
    </Scene>
  ),
  together: () => (
    <Scene sky="#c7d6bb">
      <path d="M0 200C70 150 150 190 210 160S280 160 300 170V360H0z" fill="#94b18a" /><path d="M0 296C90 276 200 312 300 286V360H0z" fill="#5d7f5c" />
      <path d="M232 296C230 220 236 180 246 130" stroke="#6b4a33" strokeWidth="13" strokeLinecap="round" fill="none" /><circle cx="246" cy="86" r="66" fill="#5d7f5c" /><circle cx="196" cy="112" r="38" fill="#6f936b" />
      <Mother x={116} y={338} s={1.16} dress="#c9684a" /><Groom x={186} y={338} s={1.16} suit="#e9e2d0" shirt="#2f4030" />
      {[[30, 326], [62, 344], [246, 336], [274, 318]].map(([x, y]) => <Flower key={x} x={x} y={y} s={0.6} />)}
    </Scene>
  ),
  garden: () => (
    <Scene sky="#f3d9cc">
      <circle cx="150" cy="164" r="116" fill="#fbeee6" />
      {[[20, 330, -14], [52, 346, 10], [250, 346, -8], [282, 330, 16], [90, 356, -24], [214, 356, 22]].map(([x, y, turn]) => <Leaf key={x} x={x} y={y} s={2.2} turn={turn} colour={x % 4 ? "#5d7f5c" : "#94b18a"} />)}
      <Mother x={144} y={340} s={1.4} dress="#7f9f86" />
      {[[26, 210, 1.6, 0], [62, 254, 1.2, 1], [272, 206, 1.5, 1], [240, 256, 1.3, 0], [30, 290, 1.1, 1], [270, 300, 1.2, 0], [92, 320, 1, 0], [212, 326, 1.1, 1]].map(([x, y, s, c]) => <Flower key={`${x}-${y}`} x={x} y={y} s={s} petal={c ? "#ffffff" : "#c9684a"} />)}
    </Scene>
  ),
  window: () => (
    <Scene sky="#4f6450">
      <rect x="64" y="30" width="172" height="270" fill="#fff3d9" /><path d="M150 30V300M64 118H236M64 208H236" stroke="#d9c49a" strokeWidth="6" /><path d="M0 0H60C76 120 66 220 44 330H0zM300 0H240C224 120 234 220 256 330H300z" fill="#7f9f86" /><rect y="318" width="300" height="42" fill="#2f4030" />
      <Mother x={144} y={332} s={1.34} dress="#c9684a" />
    </Scene>
  ),
  shoes: () => (
    <Scene sky="#e9d9c0">
      <rect y="246" width="300" height="114" fill="#c79f74" /><path d="M0 284H300M0 324H300" stroke="#b1875b" strokeWidth="3" />
      <g transform="rotate(-4 98 130)"><rect x="42" y="56" width="118" height="146" fill="#ffffff" /><rect x="54" y="68" width="94" height="96" fill="#2f4030" /><path d="M74 150C74 104 128 92 136 128 142 156 104 160 90 152z" fill="#94b18a" /><circle cx="120" cy="118" r="14" fill="#c7d6bb" /></g>
      {[196, 250].map((x) => <g key={x} transform={`translate(${x} 256)`}><path d="M-22-36H14V-14C26-10 32-2 30 12H-22z" fill="#c9684a" /><path d="M-24 8H32V17H-24z" fill="#ffffff" /><path d="M-4-26H14M-2-16H16" stroke="#ffffff" strokeWidth="3" /></g>)}
      <Flower x={206} y={134} s={1.3} petal="#c9684a" /><Flower x={240} y={112} s={1} /><Leaf x={222} y={190} s={0.95} turn={-8} />
    </Scene>
  ),
} satisfies Record<string, () => ReactNode>;
export type SceneName = keyof typeof SCENES;
