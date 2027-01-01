import Image from "next/image";
import { Details, longDate, timeAndPlace } from "@/components/invitation/details";
import { newsreader } from "@/components/invitation/fonts";
import { InvitationShell } from "@/components/invitation/invitation-shell";
import yellow from "@/components/site/flowers/red.webp";
import type { TemplateProps } from "@/lib/templates";

const Mark = ({ className }: { className: string }) => (
  <span className={`relative block overflow-hidden rounded-full bg-[color:var(--c2a3518,#2a3518)] ${className}`}>
    <Image src={yellow} alt="" sizes="6rem" className="absolute top-[14%] left-[16%] h-auto w-[70%] max-w-none" />
  </span>
);

export default function TulipNight({ data, showReply = true, extra }: TemplateProps) {
  return (
    <InvitationShell
      data={data}
      extra={extra}
      className={`${newsreader.variable} bg-[color:var(--c12180c,#12180c)] text-[color:var(--cfbf3d3,#fbf3d3)] [--face-display:var(--font-news)]`}
      colours={{
        "--inv-gate": "radial-gradient(circle at 50% 35%, var(--c3d4a20,#3d4a20), var(--c12180c,#12180c) 70%)",
        "--inv-gate-ink": "var(--cfbf3d3,#fbf3d3)",
        "--inv-button": "var(--cf3cd4e,#f3cd4e)",
        "--inv-button-ink": "var(--c1c2410,#1c2410)",
        "--inv-radius": "1rem",
        "--env-paper": "var(--c26301a,#26301a)",
        "--env-flap": "var(--c303c20,#303c20)",
        "--env-liner": "var(--cf3cd4e,#f3cd4e)",
        "--env-ink": "var(--cfbf3d3,#fbf3d3)",
        "--env-card": "var(--c1c2412,#1c2412)",
        "--env-card-ink": "var(--cf9e391,#f9e391)",
      }}
      seal={<Mark className="size-full" />}
      card={<span className="block px-5 pt-6 text-center font-display text-2xl leading-tight font-light">{data.names.join(" & ")}</span>}
    >
      <header className="relative flex min-h-[max(40rem,100svh)] flex-col justify-end overflow-hidden bg-[radial-gradient(ellipse_80%_55%_at_50%_34%,var(--c4f5c28,#4f5c28),var(--c12180c,#12180c))] text-center">
        <div aria-hidden="true" className="absolute inset-x-0 -top-4 flex justify-center">
          <Image src={yellow} alt="" preload sizes="30rem" className="h-[calc(max(40rem,100svh)*1.3)] w-auto max-w-none rotate-3 drop-shadow-[0_0_4rem_rgb(243_205_78/0.35)]" />
        </div>
        <div className="relative bg-linear-to-t from-[color:var(--c12180c,#12180c)] from-45% to-transparent px-5 pt-36 pb-10">
          <p>{data.invitationLine}</p>
          <h1 className="mt-2 font-display text-[clamp(2.9rem,15.5vw,6.5rem)] leading-[0.98] font-light tracking-tight text-[color:var(--cf9e391,#f9e391)]">
            {data.names.map((name, i) => <span key={i} className="block md:inline">{i > 0 && <span className="italic md:mx-5">&amp; </span>}{name}</span>)}
          </h1>
          <p className="mt-5 font-display text-xl">{longDate(data)}</p>
          <p className="text-[color:var(--cdcd9b4,#dcd9b4)]">{timeAndPlace(data)}</p>
        </div>
      </header>
      <Details
        data={data}
        showReply={showReply}
        look={{
          section: "text-center",
          heading: "font-display text-4xl font-light text-[color:var(--cf9e391,#f9e391)]",
          message: "font-display text-3xl leading-tight font-light",
          countdown: "gap-2",
          cell: "rounded-2xl bg-[color:var(--c232d17,#232d17)] py-4",
          programme: "line",
          mark: <Mark className="size-9" />,
          rule: "border-[color:var(--c6b7440,#6b7440)]",
          accent: "text-[color:var(--cf3cd4e,#f3cd4e)]",
        }}
      />
    </InvitationShell>
  );
}
