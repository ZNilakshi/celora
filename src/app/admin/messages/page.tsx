import { HandledButton } from "@/components/admin/handled-button";
import { buttonClass } from "@/components/ui/button";
import { DataPage, StatusBadge } from "@/components/ui/page";
import { formatDate } from "@/lib/invitation";
import { whatsappLink } from "@/lib/whatsapp";
import { adminSupport } from "@/server/services/support";
import { pageAdmin } from "@/server/session";

async function Messages() {
  const messages = await adminSupport(await pageAdmin());
  if (messages.length === 0) return <p className="mt-5">No messages yet. Messages from the Help page and ideas for customized designs appear here.</p>;
  return (
    <ul className="mt-5 grid grid-cols-1 gap-4">
      {messages.map((message) => (
        <li key={message.id} className="grid min-w-0 grid-cols-1 gap-3 border border-line bg-paper p-5">
          <div className="flex flex-wrap items-start justify-between gap-2"><h2 className="text-xl">{message.topic}</h2><StatusBadge tone={message.handled ? "good" : "wait"}>{message.handled ? "Answered" : "To answer"}</StatusBadge></div>
          <p className="wrap-anywhere whitespace-pre-line">{message.text}</p>
          <p className="wrap-anywhere text-ink-soft">{[message.name, message.phone && `+${message.phone}`, message.email, formatDate(message.at, "en", { day: "numeric", month: "long", hour: "numeric", minute: "2-digit" })].filter(Boolean).join(", ")}</p>
          <div className="flex flex-wrap gap-2">
            {message.phone && <a href={`tel:+${message.phone}`} className={buttonClass("secondary")}>Call</a>}
            {message.phone && <a href={whatsappLink(`Hello ${message.name}, thank you for your message to WedVibe.`, message.phone)} target="_blank" rel="noopener noreferrer" className={buttonClass("secondary")}>Reply on WhatsApp</a>}
            {message.email && <a href={`mailto:${message.email}`} className={buttonClass("secondary")}>Reply by email</a>}
            <HandledButton id={message.id} handled={message.handled} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function AdminMessagesPage() {
  return <DataPage><h1 className="text-4xl">Messages</h1><Messages /></DataPage>;
}
