import { site } from "@/config/site";

export type PolicySection = { title: string; points: string[] };

export function PolicyPage({ title, intro, sections }: { title: string; intro: string; sections: PolicySection[] }) {
  return (
    <article>
      <header className="under-bar bg-(--dew) text-violet-deep">
        <div className="page-width pt-[calc(var(--bar)+2rem)] pb-10 md:pt-[calc(var(--bar)+4rem)] md:pb-16">
          <h1 className="text-5xl md:text-8xl">{title}</h1>
          <p className="mt-4 max-w-[50ch] md:text-xl">{intro}</p>
        </div>
      </header>
      <div className="page-width py-10 md:py-16">
      <div className="max-w-[68ch]">
        {site.policiesAreDraft && (
          <p className="mt-5 border border-indigo bg-paper px-4 py-3">
            <strong>Draft.</strong> {site.company} still has to check and confirm this page before launch.
          </p>
        )}
        {sections.map((section) => (
          <section key={section.title} className="mt-9">
            <h2 className="text-2xl">{section.title}</h2>
            <ul className="mt-3 grid list-disc gap-2 pl-5 marker:text-indigo">
              {section.points.map((point) => <li key={point}>{point}</li>)}
            </ul>
          </section>
        ))}
        <section className="mt-9">
          <h2 className="text-2xl">Contact</h2>
          <p className="mt-3">
            {site.email ? <>Write to <a className="underline underline-offset-4" href={`mailto:${site.email}`}>{site.email}</a>.</> : "Contact details will be added here before launch."}
          </p>
        </section>
      </div>
      </div>
    </article>
  );
}
