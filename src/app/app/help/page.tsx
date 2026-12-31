import { SupportForm } from "@/components/help/support-form";
import { ButtonLink, buttonClass } from "@/components/ui/button";
import { DataPage, StatusBadge } from "@/components/ui/page";
import { site } from "@/config/site";
import { HELP, QUESTIONS } from "@/lib/help";
import { formatDate } from "@/lib/invitation";
import { whatsappLink } from "@/lib/whatsapp";
import { SUPPORT_TOPICS } from "@/server/schemas";
import { mySupport } from "@/server/services/support";
import { pageUser } from "@/server/session";

const summary = "flex min-h-14 cursor-pointer items-center justify-between gap-3 py-2 font-semibold after:text-2xl after:font-normal after:text-indigo after:content-['+'] in-open:after:content-['–'] [&::-webkit-details-marker]:hidden";

async function Help() {
  const messages = await mySupport(await pageUser());
  return (
    <div className="grid max-w-3xl grid-cols-1 gap-10">
      <div className="grid justify-items-start gap-4">
        <h1 className="text-4xl md:text-5xl">Help</h1>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/app?tour=1">Take the tour</ButtonLink>
          {site.whatsappNumber && <a href={whatsappLink("Hello, I need help with WedVibe.", site.whatsappNumber)} target="_blank" rel="noopener noreferrer" className={buttonClass("secondary")}>Ask us on WhatsApp</a>}
        </div>
      </div>
      <section>
        <h2 className="mb-3 text-2xl">How to use WedVibe</h2>
        <div className="divide-y divide-line border-y border-line">
          {HELP.map((topic) => (
            <details key={topic.id} name="how-to">
              <summary className={summary}>{topic.title}</summary>
              <ol className="grid list-decimal gap-2 pb-3 pl-6">{topic.steps.map((step) => <li key={step}>{step}</li>)}</ol>
              <ButtonLink href={topic.href} variant="secondary" className="mb-5">Open this page</ButtonLink>
            </details>
          ))}
        </div>
      </section>
      <section>
        <h2 className="mb-3 text-2xl">Common questions</h2>
        <div className="divide-y divide-line border-y border-line">{QUESTIONS.map(([question, answer]) => <details key={question}><summary className={summary}>{question}</summary><p className="pb-4">{answer}</p></details>)}</div>
      </section>
      <section className="grid grid-cols-1 gap-4">
        <h2 className="text-2xl">Write to us</h2>
        <SupportForm topics={SUPPORT_TOPICS} />
        {messages.length > 0 && <ul className="divide-y divide-line border-y border-line">{messages.map((message) => (
          <li key={message.id} className="flex flex-wrap items-start justify-between gap-2 py-3"><div className="min-w-0"><p className="font-semibold">{message.topic}</p><p className="wrap-anywhere">{message.text}</p><p className="text-ink-soft">{formatDate(message.at, "en", { day: "numeric", month: "long", year: "numeric" })}</p></div><StatusBadge tone={message.handled ? "good" : "wait"}>{message.handled ? "Answered" : "Sent"}</StatusBadge></li>
        ))}</ul>}
      </section>
    </div>
  );
}

export default function HelpPage() {
  return <DataPage><Help /></DataPage>;
}
