"use client";

import { useId, useState, type FormEvent } from "react";
import { callApi } from "@/lib/api-client";
import { mealText } from "@/lib/guests";
import type { InvitationData, ReplyAnswer } from "@/lib/invitation";
import type { Labels } from "@/lib/labels";

const ANSWERS: ReplyAnswer[] = ["accept", "maybe", "decline"];
const control = "min-h-12 rounded-(--inv-radius) border border-current/40 bg-transparent px-4";

/** Without guest.replyTo the form is a sample: it works, but sends nothing and says so. */
export function ReplyForm({ guest, labels }: { guest: InvitationData["guest"]; labels: Labels }) {
  const id = useId();
  const { seats, reply, replyTo, meals: options = [] } = guest;
  const [answer, setAnswer] = useState<ReplyAnswer | null>(reply?.answer ?? null);
  const [attending, setAttending] = useState(reply?.attending || seats);
  const [attendees, setAttendees] = useState<string[]>(reply?.attendees ?? []);
  const [meals, setMeals] = useState<string[]>(reply?.meals ?? []);
  const [message, setMessage] = useState(reply?.message ?? "");
  const [status, setStatus] = useState<"editing" | "missing" | "sending" | "failed" | "done">(reply ? "done" : "editing");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!answer) return setStatus("missing");
    setStatus("sending");
    const coming = answer === "decline" ? 0 : attending;
    try {
      if (replyTo) await callApi(replyTo.path, "POST", { eventId: replyTo.eventId, answer, attending: coming, attendees: Array.from({ length: coming }, (_, i) => attendees[i] ?? ""), ...(options.length > 0 && { meals: Array.from({ length: coming }, (_, i) => meals[i] ?? "") }), message: message.trim() });
      setStatus("done");
    } catch {
      setStatus("failed");
    }
  }

  const eating = mealText(meals.slice(0, attending));
  const names = attendees.slice(0, attending).map((name) => name.trim()).filter(Boolean);
  if (status === "done") {
    return (
      <div role="status" className="grid gap-3">
        <p className="font-display text-2xl">{replyTo ? labels.thanks : labels.sampleReply}</p>
        {replyTo && answer && <p>{labels.yourReply}: <strong>{labels[answer]}{answer !== "decline" && seats > 1 && ` (${attending} ${labels.people})`}</strong></p>}
        {replyTo && answer && answer !== "decline" && seats > 1 && names.length > 0 && <p className="wrap-anywhere">{names.join(", ")}</p>}
        {replyTo && answer && answer !== "decline" && eating && <p className="wrap-anywhere">{eating}</p>}
        {replyTo && message.trim() && <p className="wrap-anywhere whitespace-pre-line">“{message.trim()}”</p>}
        <button type="button" onClick={() => setStatus("editing")} className="min-h-11 justify-self-start underline underline-offset-4 in-[.text-center]:justify-self-center">
          {labels.change}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid grid-cols-1 gap-5 text-left" noValidate>
      <fieldset className="grid min-w-0 gap-2.5">
        <legend className="sr-only">{labels.reply}</legend>
        {ANSWERS.map((option) => (
          <label key={option} className={`${control} flex items-center gap-3 has-checked:border-transparent has-checked:bg-(--inv-button) has-checked:text-(--inv-button-ink) has-focus-visible:outline-3 has-focus-visible:outline-offset-2`}>
            <input
              type="radio"
              name={`${id}-answer`}
              value={option}
              checked={answer === option}
              onChange={() => {
                setAnswer(option);
                setStatus("editing");
              }}
              className="size-5 accent-current"
            />
            {labels[option]}
          </label>
        ))}
      </fieldset>

      {answer && answer !== "decline" && seats > 1 && (
        <>
          <div className="grid gap-1.5">
            <label htmlFor={`${id}-count`}>{labels.attending}</label>
            <select id={`${id}-count`} value={attending} onChange={(event) => setAttending(Number(event.target.value))} className={`${control} text-base [&>option]:text-black`}>
              {Array.from({ length: seats }, (_, i) => (
                <option key={i} value={i + 1}>{i + 1}</option>
              ))}
            </select>
          </div>
          <fieldset className="grid min-w-0 grid-cols-1 gap-2">
            <legend className="mb-1.5">{labels.attendees}</legend>
            {Array.from({ length: attending }, (_, i) => (
              <input key={i} type="text" maxLength={80} aria-label={`${labels.attendees} ${i + 1}`} placeholder={String(i + 1)} value={attendees[i] ?? ""} onChange={(event) => setAttendees(Array.from({ length: seats }, (_, n) => (n === i ? event.target.value : (attendees[n] ?? ""))))} className={`${control} w-full text-base placeholder:text-current placeholder:opacity-60`} />
            ))}
          </fieldset>
        </>
      )}

      {answer && answer !== "decline" && options.length > 0 && (
        <fieldset className="grid min-w-0 grid-cols-1 gap-2">
          <legend className="mb-1.5">{labels.meal}</legend>
          {Array.from({ length: attending }, (_, i) => (
            <select key={i} aria-label={`${labels.meal} ${attendees[i]?.trim() || `${labels.person} ${i + 1}`}`} value={options.includes(meals[i]) ? meals[i] : ""} onChange={(event) => setMeals(Array.from({ length: seats }, (_, n) => (n === i ? event.target.value : (meals[n] ?? ""))))} className={`${control} w-full text-base [&>option]:text-black`}>
              <option value="">{seats > 1 ? `${attendees[i]?.trim() || `${labels.person} ${i + 1}`}: ` : ""}{labels.noMeal}</option>
              {options.map((meal) => <option key={meal} value={meal}>{seats > 1 ? `${attendees[i]?.trim() || `${labels.person} ${i + 1}`}: ` : ""}{meal}</option>)}
            </select>
          ))}
        </fieldset>
      )}

      <div className="grid gap-1.5">
        <label htmlFor={`${id}-message`}>{labels.wish}</label>
        <textarea id={`${id}-message`} rows={3} maxLength={500} value={message} onChange={(event) => setMessage(event.target.value)} className={`${control} py-3 text-base`} />
      </div>

      {status === "missing" && <p role="alert">{labels.chooseAnswer}</p>}
      {status === "failed" && <p role="alert">{labels.failed}</p>}
      <button type="submit" disabled={status === "sending"} className="min-h-12 rounded-(--inv-radius) bg-(--inv-button) px-6 font-semibold text-(--inv-button-ink) disabled:opacity-60">
        {labels.send}
      </button>
    </form>
  );
}
