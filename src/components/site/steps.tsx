import type { ReactNode } from "react";

/* Drawn on a 64 by 64 ground: yellow shapes with leaf green lines. */
const sun = "var(--sun)", white = "#fff";
const Tulip = ({ x, y, size = 1 }: { x: number; y: number; size?: number }) => <g transform={`translate(${x} ${y}) scale(${size})`}><path d="M0 9v9M0 15c-3 0-5-2-5-5 3 0 5 2 5 5z" fill="none" /><path d="M-6-4c2 0 3 1 3.500 2.500C-2-4-1-5.500 0-7c1 1.500 2 3 2.500 5.500C3-3 4-4 6-4c0 7-1 13-6 13S-6 3-6-4z" fill={sun} /></g>;

const STEPS: [title: string, text: string, picture: ReactNode][] = [
  ["Choose a design", "Add your names, date and venue.", <><rect x="25" y="8" width="28" height="40" rx="3" fill={sun} transform="rotate(9 39 28)" /><rect x="12" y="12" width="30" height="42" rx="3" fill={white} /><Tulip x={27} y={25} size={1.050} /><path d="M19 48.500h16" /></>],
  ["Preview it free", "See what your guests will see.", <><rect x="18" y="6" width="28" height="52" rx="6" fill={white} /><path d="M28 11h8" /><path d="M18 18h28v20H18z" fill={sun} /><path d="M32 34c-9-6-6-11.500-3-11.500 1.500 0 2.500 1 3 2 .5-1 1.500-2 3-2 3 0 6 5.500-3 11.500z" fill={white} /><path d="M25 45h14M28 50.500h8" /></>],
  ["Pay once", "Bank transfer. Upload your receipt.", <><path d="M14 7h32v46l-5.300-4-5.300 4-5.400-4-5.300 4-5.300-4-5.400 4z" fill={white} /><path d="M21 17h18M21 25h18M21 33h9" /><circle cx="45" cy="42" r="12" fill={sun} /><path d="M39.500 42.500l4 4 7.500-8.500" strokeWidth="2.600" /></>],
  ["Share the link", "Send on WhatsApp. Get replies.", <><path d="M10 10h32a5 5 0 0 1 5 5v17a5 5 0 0 1-5 5H24l-9 8v-8h-5a5 5 0 0 1-5-5V15a5 5 0 0 1 5-5z" fill={white} /><path d="M26 31c-9-6-6-11.500-3-11.500 1.500 0 2.500 1 3 2 .5-1 1.500-2 3-2 3 0 6 5.500-3 11.500z" fill={sun} /><path d="M32 42h23a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H32a4 4 0 0 1-4-4v-8a4 4 0 0 1 4-4z" fill={sun} /><path d="M37.500 50l4 4 7.500-8" strokeWidth="2.600" /></>],
];

/** How it works, in four large pictures on one line: downwards on phones, across on computers. */
export function Steps() {
  return (
    <ol className="grid lg:grid-cols-4">
      {STEPS.map(([title, text, picture], i) => (
        <li key={title} className="glide group relative flex items-center gap-5 pb-9 last:pb-0 lg:flex-col lg:gap-7 lg:pb-0 lg:text-center">
          {i < STEPS.length - 1 && <span aria-hidden="true" className="absolute top-14 left-14 h-full border-l-3 border-dashed border-violet/45 lg:top-20 lg:left-1/2 lg:h-auto lg:w-full lg:border-t-3 lg:border-l-0" />}
          <div aria-hidden="true" className="relative size-28 shrink-0 rounded-full bg-white shadow-[0_16px_32px_-16px_rgb(60_54_18/0.5)] transition-transform duration-300 group-hover:-translate-y-1.5 lg:size-40">
            <svg viewBox="0 0 64 64" className="absolute inset-[19%]" fill="none" stroke="var(--color-violet)" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round">{picture}</svg>
            <span className="absolute -top-1 -left-1 grid size-10 place-items-center rounded-full bg-violet text-xl font-bold text-white lg:top-0 lg:left-0 lg:size-12 lg:text-2xl">{i + 1}</span>
          </div>
          <div>
            <h3 className="font-sans! text-[1.375rem]! leading-tight font-bold! tracking-normal! lg:text-2xl!">{title}</h3>
            <p className="mt-1.5 text-lg leading-snug text-balance lg:mx-auto lg:max-w-[15rem]">{text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
