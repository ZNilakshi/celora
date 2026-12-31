"use client";

import { useState, type FormEvent } from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextField } from "@/components/ui/field";
import { ErrorText, useSave, useTick } from "@/components/ui/submit";
import { callApi } from "@/lib/api-client";
import { formatDate } from "@/lib/invitation";
import type { TaskView } from "@/lib/planner";

const day = (date: string) => formatDate(date, "en", { day: "numeric", month: "long", year: "numeric" });

/** Groups come from the server, which knows today's date. */
export function Checklist({ eventId, groups, total, done }: { eventId: string; groups: { title: string; late?: boolean; tasks: TaskView[] }[]; total: number; done: number }) {
  const [open, setOpen] = useState<TaskView | "new" | null>(null);
  const { busy, error, save } = useSave();
  const addReady = <Button disabled={busy} onClick={() => save(() => callApi(`/api/events/${eventId}/planner`, "PUT", { readyTasks: true }))}>{busy ? "Adding…" : "Use the ready list"}</Button>;
  return (
    <div className="grid grid-cols-1 gap-6">
      {total === 0 ? (
        <Card className="grid justify-items-start gap-4"><h2 className="text-2xl">Start with a ready list</h2><p>We add common tasks with dates counted back from your day. You can change or remove any of them.</p>{addReady}</Card>
      ) : (
        <div>
          <progress value={done} max={total} aria-label="Tasks done" className="h-2 w-full appearance-none overflow-hidden [&::-moz-progress-bar]:bg-violet [&::-webkit-progress-bar]:bg-line [&::-webkit-progress-value]:bg-violet" />
          <p className="mt-1 text-ink-soft">{done} of {total} tasks done</p>
        </div>
      )}
      <Button variant="secondary" className="justify-self-start" onClick={() => setOpen("new")}>Add your own task</Button>
      <ErrorText>{error}</ErrorText>
      {groups.map((group) => (
        <section key={group.title}>
          <h2 className={`mb-1 text-2xl ${group.late ? "text-danger" : ""}`}>{group.title}</h2>
          <ul className="divide-y divide-line border-y border-line">{group.tasks.map((task) => <Row key={task.id} eventId={eventId} task={task} onOpen={() => setOpen(task)} />)}</ul>
        </section>
      ))}
      {open && <TaskSheet eventId={eventId} task={open === "new" ? undefined : open} onClose={() => setOpen(null)} />}
    </div>
  );
}

function Row({ eventId, task, onOpen }: { eventId: string; task: TaskView; onOpen: () => void }) {
  const { checked, error, change } = useTick(task.done, (done) => callApi(`/api/events/${eventId}/planner/tasks/${task.id}`, "PUT", { title: task.title, done }));
  return (
    <li className="py-1">
      <div className="flex items-center justify-between gap-3">
        <label className="flex min-h-14 min-w-0 flex-1 items-center gap-3 py-1">
          <input type="checkbox" checked={checked} onChange={(event) => change(event.target.checked)} className="size-6 shrink-0 accent-violet" />
          <span className="min-w-0"><span className={`block wrap-anywhere ${checked ? "text-ink-soft line-through" : ""}`}>{task.title}</span><span className="text-ink-soft">{day(task.due)}</span></span>
        </label>
        <Button variant="quiet" aria-label={`Edit ${task.title}`} onClick={onOpen}>Edit</Button>
      </div>
      <ErrorText>{error}</ErrorText>
    </li>
  );
}

function TaskSheet({ eventId, task, onClose }: { eventId: string; task?: TaskView; onClose: () => void }) {
  const { busy, error, save } = useSave();
  const url = `/api/events/${eventId}/planner/tasks${task ? `/${task.id}` : ""}`;
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { title, due } = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    // An unchanged date is left out, so ready tasks keep following the event's date.
    save(() => callApi(url, task ? "PUT" : "POST", { title, done: task?.done ?? false, ...(due !== task?.due && { dueDate: due }) }), onClose);
  }
  return (
    <BottomSheet open onClose={onClose} title={task ? "Edit task" : "Add a task"}>
      <form onSubmit={submit} noValidate className="grid grid-cols-1 gap-4">
        <TextField label="Task" name="title" maxLength={120} defaultValue={task?.title} autoComplete="off" />
        <TextField label="Do it by" name="due" type="date" defaultValue={task?.due} />
        <ErrorText>{error}</ErrorText>
        <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save task"}</Button>
        {task && <Button variant="quiet" className="text-danger" disabled={busy} onClick={() => { if (window.confirm("Remove this task?")) save(() => callApi(url, "DELETE"), onClose); }}>Remove task</Button>}
      </form>
    </BottomSheet>
  );
}
