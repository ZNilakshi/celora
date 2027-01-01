import type { ReactNode } from "react";

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

export const CloseIcon = () => <Icon><path d="M6 6l12 12M18 6L6 18" /></Icon>;
/** Oil lamp */
export const HomeIcon = () => <Icon><path d="M12 3c2 2.2 2 3.8 0 5-2-1.2-2-2.8 0-5zM4 11h16c-.6 3-3.6 4.5-8 4.5S4.6 14 4 11zM12 15.5V20M8 20.5h8" /></Icon>;
/** Envelope */
export const StudioIcon = () => <Icon><path d="M3.5 6.5h17v12h-17zM3.5 7l8.5 6.5L20.5 7" /></Icon>;
export const GuestsIcon = () => <Icon><circle cx="9" cy="8.5" r="3" /><circle cx="17" cy="10" r="2.2" /><path d="M3.5 19c.4-3.6 2.5-5.4 5.5-5.4s5.1 1.8 5.5 5.4M16.5 14.7c2.3.1 3.7 1.5 4 4.3" /></Icon>;
export const PlannerIcon = () => <Icon><path d="M5 4.5h14v16H5zM8.5 9.5l1.2 1.2 2-2.2M14 10h2.5M8.5 15l1.2 1.2 2-2.2M14 15.5h2.5" /></Icon>;
/** Petals */
export const MemoriesIcon = () => <Icon><path d="M12 20c-5.5-2.5-8-5.5-8-9 3 0 5.2 1 6.3 2.6M12 20c5.5-2.5 8-5.5 8-9-3 0-5.2 1-6.3 2.6M12 20c-3-4.5-3-10.5 0-15.5 3 5 3 11 0 15.5z" /></Icon>;
export const PlayIcon = () => <Icon><path d="M9 17.5V6l10-2v11.5" /><circle cx="6.5" cy="17.5" r="2.5" /><circle cx="16.5" cy="15.5" r="2.5" /></Icon>;
export const PauseIcon = () => <Icon><path d="M8.5 5.5v13M15.5 5.5v13" /></Icon>;
export const SoundOnIcon = () => <Icon><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11" /></Icon>;
export const SoundOffIcon = () => <Icon><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5" /></Icon>;
export const FilterIcon = () => <Icon><path d="M4 7h16M7 12h10M10 17h4" /></Icon>;
export const PlayMark = () => <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>;
/** Points down. Turn it for up. */
export const ChevronIcon = () => <Icon><path d="M6 9.5l6 6 6-6" /></Icon>;
