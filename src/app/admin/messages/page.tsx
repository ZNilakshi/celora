import { PlaceTop } from "@/components/account/places";
import { box, Nothing } from "@/components/admin/parts";
import { HandledButton } from "@/components/admin/handled-button";
import { buttonClass } from "@/components/ui/button";
import { DataPage, StatusBadge } from "@/components/ui/page";
import { formatDate } from "@/lib/invitation";
import { whatsappLink } from "@/lib/whatsapp";
import { adminSupport } from "@/server/services/support";
import { pageAdmin } from "@/server/session";

async function Messages() {
  const messages = await adminSupport(await pageAdmin());
  if (messages.length === 0) return <Nothing>No messages yet. Messages from the Help page and ideas for customized designs appear here.</Nothing>;
  return (
    <ul className="grid grid-cols-1 gap-4">
      {messages.map((message) => (
        <li key={message.id} className={`${box} grid min-w-0 grid-cols-1 gap-4 p-5 md:p-7`}>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2"><div className="min-w-0 flex-1 basis-40"><h2 className="text-xl">{message.topic}</h2><p className="wrap-anywhere text-ink-soft">{[message.name, message.phone && `+${message.phone}`, formatDate(message.at, "en", { day: "numeric", month: "short" })].filter(Boolean).join(", ")}</p></div><StatusBadge tone={message.handled ? "good" : "wait"}>{message.handled ? "Answered" : "To answer"}</StatusBadge></div>
          <p className="rounded-2xl bg-(--butter) p-4 wrap-anywhere whitespace-pre-line">{message.text}</p>
          <div className="flex flex-wrap gap-2">
            {message.phone && <a href={`tel:+${message.phone}`} className={buttonClass("secondary")}>Call</a>}
            {message.phone && <a href={whatsappLink(`Hello ${message.name}, thank you for your message to Celora.`, message.phone)} target="_blank" rel="noopener noreferrer" className={buttonClass("secondary")}>WhatsApp</a>}
            {message.email && <a href={`mailto:${message.email}`} className={buttonClass("secondary")}>Email</a>}
            <HandledButton id={message.id} handled={message.handled} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function AdminMessagesPage() {
  return <DataPage><PlaceTop title="Messages" /><Messages /></DataPage>;
}
