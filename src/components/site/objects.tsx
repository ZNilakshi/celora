// Small things that lie around the pictures on the home page. All drawn by us.
import type { ReactNode } from "react";
import { SCENES, type SceneName } from "@/components/albums/scenes";

const Art = ({ box, children }: { box: string; children: ReactNode }) => <svg viewBox={box} className="block w-full overflow-visible" aria-hidden="true">{children}</svg>;
const SHADE = "drop-shadow-[0_0.35em_0.35em_rgb(20_12_8/0.38)]";

/** Temple flower */
export function Araliya({ petal = "#fffaf0" }: { petal?: string }) {
  return (
    <div className={SHADE}><Art box="-50 -50 100 100">
      {[0, 72, 144, 216, 288].map((turn) => <g key={turn} transform={`rotate(${turn})`}><path d="M0 3C-26-8-27-42-6-48 16-50 26-22 0 3z" fill={petal} stroke="#e4b9a8" strokeWidth="1" /><path d="M0 2C-11-6-13-22-5-29 4-26 9-12 0 2z" fill="#f8b62d" opacity="0.85" /></g>)}
    </Art></div>
  );
}
/** Betel leaves, given at weddings */
export function Betel({ dark = false }: { dark?: boolean }) {
  const [skin, vein] = dark ? ["#2f6148", "#7fae8d"] : ["#4f8a63", "#a9d0b0"];
  return (
    <div className={SHADE}><Art box="0 0 100 124">
      <path d="M50 22C22-8-6 28 8 62 18 88 40 100 50 122 60 100 82 88 92 62 106 28 78-8 50 22z" fill={skin} />
      <path d="M50 4V116M50 34C34 34 22 44 16 60M50 34C66 34 78 44 84 60M50 58C40 60 32 68 28 80M50 58C60 60 68 68 72 80" fill="none" stroke={vein} strokeWidth="2" strokeLinecap="round" opacity="0.8" />
    </Art></div>
  );
}
export function Sprig({ colour = "#6f9c7f" }: { colour?: string }) {
  return (
    <div className={SHADE}><Art box="0 0 120 220">
      <path d="M60 218C52 150 66 84 60 10" fill="none" stroke="#4d7259" strokeWidth="3" />
      {[[62, 34, 38], [58, 34, -38], [63, 78, 52], [58, 82, -52], [60, 126, 60], [56, 130, -60], [57, 172, 66], [56, 176, -66]].map(([x, y, turn], i) => <path key={turn} d="M0 0C-17-14-17-42 0-56 17-42 17-14 0 0z" transform={`translate(${x} ${y}) rotate(${turn})`} fill={i % 2 ? colour : "#87b295"} />)}
      <path d="M60 12C48 0 50-14 60-24 70-14 72 0 60 12z" fill={colour} />
    </Art></div>
  );
}
/** Jasmine on a string */
export function Jasmine() {
  return (
    <div className={SHADE}><Art box="0 0 260 70">
      <path d="M8 18Q130 96 252 18" fill="none" stroke="#7ba287" strokeWidth="3" />
      {Array.from({ length: 13 }, (_, i) => { const t = i / 12; return <g key={i} transform={`translate(${8 + 244 * t} ${18 + 156 * t * (1 - t)})`}>{[0, 60, 120, 180, 240, 300].map((turn) => <ellipse key={turn} cy="-7" rx="3.6" ry="7" transform={`rotate(${turn + i * 14})`} fill="#fffdf5" stroke="#e2dcc4" strokeWidth="0.6" />)}<circle r="2.6" fill="#f4d479" /></g>; })}
    </Art></div>
  );
}
export function Pen() {
  return <div className={SHADE}><Art box="0 0 30 230"><path d="M7 60H23V196H7z" fill="#1f1147" /><path d="M7 60C7 20 10 4 15 4S23 20 23 60z" fill="#4b2382" /><path d="M6 58H24V68H6zM8 196H22L15 228z" fill="#e6bd68" /><path d="M15 206V226" stroke="#6b4a14" strokeWidth="1.4" /><path d="M21 14C27 18 27 40 25 54" fill="none" stroke="#e6bd68" strokeWidth="3" /></Art></div>;
}
export function Rings() {
  return <div className={SHADE}><Art box="0 0 130 90"><circle cx="46" cy="50" r="33" fill="none" stroke="#e0ac46" strokeWidth="8" /><circle cx="46" cy="50" r="33" fill="none" stroke="#fbe3a6" strokeWidth="2" /><circle cx="88" cy="54" r="27" fill="none" stroke="#f0cd7c" strokeWidth="6" /><path d="M88 6l12 10-12 14-12-14z" fill="#f4fbff" stroke="#a9c7da" strokeWidth="1.5" /></Art></div>;
}
export function Camera() {
  return (
    <div className={SHADE}><Art box="0 0 180 130">
      <path d="M58 22L68 6H112L122 22z" fill="#2c2447" /><rect x="6" y="20" width="168" height="104" rx="14" fill="#1f1833" /><rect x="6" y="46" width="168" height="50" fill="#5a3f33" />
      <circle cx="90" cy="72" r="42" fill="#d9d5e8" /><circle cx="90" cy="72" r="35" fill="#14102a" /><circle cx="90" cy="72" r="22" fill="#3a3485" /><circle cx="82" cy="63" r="7" fill="#cfd3ff" opacity="0.8" /><rect x="18" y="28" width="26" height="12" rx="3" fill="#ffe8b4" /><circle cx="154" cy="33" r="6" fill="#e0604c" />
    </Art></div>
  );
}
export function Tea() {
  return (
    <div className={SHADE}><Art box="0 0 140 140">
      <circle cx="66" cy="70" r="62" fill="#fffdf8" /><circle cx="66" cy="70" r="54" fill="none" stroke="#5457e0" strokeWidth="2.5" strokeDasharray="5 5" /><path d="M96 58C134 44 138 92 98 84" fill="none" stroke="#f1ece2" strokeWidth="9" /><circle cx="66" cy="70" r="40" fill="#f1ece2" /><circle cx="66" cy="70" r="34" fill="#a85a26" /><path d="M44 58A28 28 0 0 1 80 46" fill="none" stroke="#e1a16d" strokeWidth="4" strokeLinecap="round" />
    </Art></div>
  );
}
export function Cake() {
  return (
    <div className={SHADE}><Art box="0 0 150 170">
      <ellipse cx="75" cy="154" rx="70" ry="13" fill="#e6bd68" /><rect x="18" y="98" width="114" height="54" rx="6" fill="#fffaf2" /><rect x="34" y="54" width="82" height="46" rx="6" fill="#ffe3de" /><rect x="50" y="20" width="50" height="36" rx="6" fill="#fffaf2" />
      <path d="M18 108q9.500 16 19 0t19 0 19 0 19 0 19 0 19 0V100H18z" fill="#cfd3ff" /><path d="M34 62q8.200 13 16.400 0t16.400 0 16.400 0 16.400 0 16.400 0V54H34z" fill="#fff" />
      {[[58, 20], [75, 14], [92, 20], [30, 97], [120, 97], [112, 53]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="8" fill="#e98593" stroke="#fff" strokeWidth="2" />)}
    </Art></div>
  );
}
export function Balloon({ colour = "#ff9d8f" }: { colour?: string }) {
  return <Art box="0 0 90 210"><path d="M45 104C30 140 62 160 44 208" fill="none" stroke="#fff" strokeWidth="1.6" opacity="0.8" /><path d="M45 104C10 86 2 60 6 40 12-6 78-6 84 40 88 60 80 86 45 104z" fill={colour} /><path d="M38 110L45 102 52 110z" fill={colour} /><path d="M20 40C22 24 30 16 40 13" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.6" /></Art>;
}
export function Heart({ colour = "#ff8f9c" }: { colour?: string }) {
  return <div className={SHADE}><Art box="0 0 100 92"><path d="M50 90C-24 40 14-18 50 20 86-18 124 40 50 90z" fill={colour} /><path d="M20 34C20 22 27 15 36 15" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.6" /></Art></div>;
}
export function BabyShoes() {
  return <div className={SHADE}><Art box="0 0 170 100">{[0, 78].map((x) => <g key={x} transform={`translate(${x} 0)`}><path d="M8 18C22 8 44 8 50 20 52 40 86 38 86 66 86 88 72 92 48 92H22C6 92 4 78 6 60z" fill="#fff7ef" stroke="#e7cdbd" strokeWidth="2" /><path d="M8 80H85" stroke="#f2a48f" strokeWidth="5" /><path d="M30 42C18 30 16 46 30 46 44 50 46 34 32 42z" fill="#f2a48f" /></g>)}</Art></div>;
}
/** An envelope with a guest's name */
export function Letter({ to, tone = "#fffdf8" }: { to: string; tone?: string }) {
  return (
    <div className="relative aspect-8/5 rounded-[0.4em]! shadow-[0_0.7em_1.2em_-0.4em_rgb(20_12_40/0.45)]" style={{ background: tone }}>
      <span className="absolute top-[0.7em] right-[0.7em] grid h-[2.5em] w-[2em] place-items-center border-2 border-dotted border-white bg-indigo text-white"><svg viewBox="0 0 24 24" className="w-[1.3em]" aria-hidden="true"><path d="M12 21C-6 9 5-3 12 6 19-3 30 9 12 21z" fill="currentColor" /></svg></span>
      <span className="absolute bottom-[0.9em] left-[1em] font-display text-[1.35em] leading-tight text-violet-deep">{to}</span>
      <span className="absolute bottom-[0.6em] left-[1.35em] h-px w-[60%] bg-violet/30" />
    </div>
  );
}
export function Print({ scene, note }: { scene: SceneName; note?: string }) {
  const Scene = SCENES[scene];
  return <div className="rounded-[0.2em] bg-white p-[0.6em] pb-[2.2em] shadow-[0_0.8em_1.4em_-0.5em_rgb(20_12_40/0.55)]"><div className="aspect-square overflow-hidden"><Scene /></div>{note && <span className="absolute inset-x-0 bottom-[0.45em] text-center font-display text-[1.1em] text-ink">{note}</span>}</div>;
}
/** A small white note */
export function Note({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-[1em] bg-white p-[1em] leading-snug text-ink shadow-[0_0.8em_1.6em_-0.6em_rgb(20_12_40/0.5)] ${className}`}>{children}</div>;
}
