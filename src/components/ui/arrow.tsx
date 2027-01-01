const PATHS = {
  /** Goes to another page. */ out: "M6.500 17.500l11-11M8.500 6.500h9v9",
  back: "M19 12H5.500M11.500 6l-6 6 6 6",
  up: "M12 19V5.500M6 11.500l6-6 6 6",
  /** Opens something large. */ expand: "M14 4.500h5.500V10M19.500 4.500L13 11M10 19.500H4.500V14M4.500 19.500L11 13",
};
const MOVES = { out: "group-hover:translate-x-0.5 group-hover:-translate-y-0.5", back: "group-hover:-translate-x-0.5", up: "group-hover:-translate-y-0.5", expand: "group-hover:scale-115" };
const TONES = { sun: "bg-(--sun) text-violet-deep", white: "bg-white/90 text-violet-deep", line: "border border-current" };

/** The arrow of our own pages, in a circle. It moves a little when the .group around it is pointed at. */
export function Arrow({ to = "out", tone = "sun", className = "size-10" }: { to?: keyof typeof PATHS; tone?: keyof typeof TONES; /** Size and place. */ className?: string }) {
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full ${TONES[tone]} ${className}`}>
      <svg viewBox="0 0 24 24" className={`size-[52%] fill-none stroke-current stroke-[1.9] transition-transform duration-300 [stroke-linecap:round] [stroke-linejoin:round] motion-reduce:transition-none ${MOVES[to]}`}><path d={PATHS[to]} /></svg>
    </span>
  );
}
