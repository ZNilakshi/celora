"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, use, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { SignOutButton } from "@/components/account/auth-forms";
import { Logo } from "@/components/ui/logo";

/** One kind of event in the menu. */
export type MenuEvent = { slug: string; name: string; tint: string; picture: string };

const link = "flex min-h-11 items-center rounded-full px-4 font-medium transition-colors hover:bg-ivory/12";
const more = [["Photo websites", "/albums"], ["Plans", "/plans"]];
const row = "flex min-h-13 items-center font-display text-xl underline-offset-4 hover:underline";

/** The person who is signed in. */
export type Member = { name: string; email: string; admin: boolean };

/** Shows one thing to visitors and another to members. Until the answer comes, it is the one for visitors. */
function Who({ member, visitor, children }: { member: Promise<Member | null>; visitor: ReactNode; children: (member: Member) => ReactNode }) {
  const found = use(member);
  return found ? children(found) : visitor;
}

/**
 * One dark green bar that floats over the page and stays at the top. It opens downwards: the kinds of events, and on phones the whole menu.
 * It is --bar high with its space. A page with a colour of its own at the top lies under it (.under-bar in globals.css).
 */
export function SiteHeader({ events, member }: { events: MenuEvent[]; member: Promise<Member | null> }) {
  const [panel, setPanel] = useState<"menu" | "profile" | null>(null);
  const open = panel !== null, menu = panel === "menu", profile = panel === "profile";
  const root = useRef<HTMLElement>(null);
  const close = () => setPanel(null);

  useEffect(() => {
    if (!open) return;
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setPanel(null);
      // Only the button for this size of screen can take it.
      root.current!.querySelectorAll<HTMLElement>("[aria-expanded=true]").forEach((button) => button.focus());
    };
    const away = (event: Event) => { if (!root.current!.contains(event.target as Node)) setPanel(null); };
    addEventListener("keydown", key);
    addEventListener("pointerdown", away);
    return () => { removeEventListener("keydown", key); removeEventListener("pointerdown", away); };
  }, [open]);

  const toggle = { type: "button", "aria-expanded": menu, "aria-controls": "site-menu", onClick: () => setPanel(menu ? null : "menu") } as const;
  const signIn = <Link href="/sign-in" onClick={close} className={`${link} max-md:hidden`}>Sign in</Link>;
  const signInRow = <li><Link href="/sign-in" onClick={close} className={row}>Sign in</Link></li>;
  return (
    <header ref={root} className="pointer-events-none sticky top-0 z-30 h-(--bar) px-3 pt-3 md:px-6 md:pt-4 print:hidden">
      <a href="#main" className="sr-only focus:not-sr-only focus:pointer-events-auto focus:absolute focus:z-50 focus:bg-ivory focus:p-3 focus:text-violet">Skip to content</a>
      <nav aria-label="Main" className="pointer-events-auto mx-auto max-w-[calc(var(--page,72rem)-3rem)] overflow-hidden rounded-[1.9rem] bg-violet-deep text-ivory shadow-[0_0.9rem_2rem_-0.9rem_rgb(30_38_14/0.65)]">
        <div className="flex min-h-15 items-center pr-2 pl-4 md:min-h-16 md:pr-2.5 md:pl-6">
          <Link href="/" onClick={close} className="mr-auto flex min-h-11 items-center md:mr-6"><Logo dark className="h-9 md:h-10" /></Link>
          <div className="mr-auto hidden items-center md:flex">
            <button {...toggle} className={`${link} gap-2 ${menu ? "bg-ivory/12" : ""}`}>
              Designs
              <svg viewBox="0 0 24 24" aria-hidden="true" className={`size-4 fill-none stroke-current stroke-2 transition-transform ${menu ? "rotate-180" : ""}`}><path d="M5 9l7 7 7-7" /></svg>
            </button>
            {more.map(([label, href]) => <Link key={href} href={href} onClick={close} className={link}>{label}</Link>)}
          </div>
          <Suspense fallback={signIn}>
            <Who member={member} visitor={signIn}>
              {({ name }) => (
                <button type="button" aria-label={`Your profile, ${name}`} aria-expanded={profile} aria-controls="site-menu" onClick={() => setPanel(profile ? null : "profile")} className="order-1 ml-1 flex min-h-11 items-center gap-2.5 rounded-full p-1 transition-colors hover:bg-ivory/12 md:order-none md:pr-4">
                  <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-(--butter) font-semibold text-violet-deep uppercase">{name.trim().slice(0, 1)}</span>
                  <span className="hidden max-w-32 truncate font-medium md:block">{name.trim().split(/\s+/)[0]}</span>
                </button>
              )}
            </Who>
          </Suspense>
          <Link href="/sign-up" onClick={close} className="ml-1 flex min-h-11 items-center rounded-full bg-(--sun) px-5 font-semibold text-violet-deep transition-colors hover:bg-[#a9c466]">Create<span className="max-lg:sr-only">&nbsp;your invitation</span></Link>
          <button {...toggle} aria-label="Menu" className="order-2 ml-0.5 grid size-11 place-items-center rounded-full md:hidden">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6 fill-none stroke-current stroke-[1.8]"><path d={menu ? "M6 6l12 12M18 6L6 18" : "M4 8.500h16M4 15.500h16"} /></svg>
          </button>
        </div>
        <div id="site-menu" hidden={!open} className="max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain px-3 pt-1 pb-3 md:px-4 md:pb-4">
          {menu && <>
            <ul aria-label="Designs for" className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3">
              {events.map(({ slug, name, tint, picture }) => (
                <li key={slug} className="last:col-span-2">
                  <Link href={`/designs/${slug}`} onClick={close} style={{ "--tint": tint } as CSSProperties} className="group relative flex h-20 items-center overflow-hidden rounded-[1.1rem] bg-(--tint) pr-11 pl-3 font-display text-[1.05rem] leading-tight text-violet-deep sm:pl-4 sm:text-lg lg:h-32 lg:pr-28 lg:pl-5 lg:text-2xl">
                    {name}
                    <Image src={picture} alt="" width={720} height={1520} sizes="96px" className="absolute top-5 right-2 w-9 rotate-6 rounded-md! shadow-[0_0.5rem_1rem_-0.25rem_rgb(40_48_30/0.45)] transition-transform duration-300 group-hover:-translate-y-1.5 motion-reduce:transition-none sm:right-3 sm:w-10 lg:top-4 lg:right-5 lg:w-[5.25rem]" />
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="mt-2 divide-y divide-ivory/15 px-2 md:hidden">
              {more.map(([label, href]) => <li key={href}><Link href={href} onClick={close} className={row}>{label}</Link></li>)}
              <Suspense fallback={signInRow}><Who member={member} visitor={signInRow}>{() => null}</Who></Suspense>
            </ul>
          </>}
          {profile && <Suspense fallback={null}><Who member={member} visitor={null}>{({ name, email, admin }) => (
            <div className="grid gap-4 px-2 pt-2 pb-2 md:flex md:flex-wrap md:items-center md:justify-end md:gap-x-8 md:border-t md:border-ivory/15 md:pt-4">
              <p className="wrap-anywhere md:mr-auto"><span className="block font-display text-2xl leading-tight">{name}</span><span className="text-ivory/75">{email}</span></p>
              <ul className="divide-y divide-ivory/15 border-y border-ivory/15 md:flex md:gap-8 md:divide-y-0 md:border-0">
                {(admin ? [["Admin", "/admin"], ["My account", "/app/account"]] : [["My dashboard", "/app"], ["My account", "/app/account"]]).map(([label, href]) => <li key={href}><Link href={href} onClick={close} className={row}>{label}</Link></li>)}
              </ul>
              <div className="grid *:border-ivory *:text-ivory *:hover:bg-ivory *:hover:text-violet-deep"><SignOutButton /></div>
            </div>
          )}</Who></Suspense>}
        </div>
      </nav>
    </header>
  );
}
