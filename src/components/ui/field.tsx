import { useId, type ComponentProps } from "react";

const control =
  "w-full min-h-12 rounded-xl border border-violet/40 bg-white px-4 py-2.5 text-base text-ink placeholder:text-ink-soft/80 focus-visible:border-violet aria-invalid:border-danger";

type Extra = { label: string; hint?: string; error?: string };

function Wrap({ id, label, hint, error, children }: Extra & { id: string; children: React.ReactNode }) {
  return (
    <div className="grid min-w-0 grid-cols-1 content-start gap-1.5">
      <label htmlFor={id} className="font-semibold">{label}</label>
      {children}
      {(error || hint) && (
        <p id={`${id}-note`} className={error ? "text-danger" : "text-ink-soft"} role={error ? "alert" : undefined}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

export function TextField({ label, hint, error, className = "", ...props }: ComponentProps<"input"> & Extra) {
  const auto = useId();
  const id = props.id ?? auto;
  return (
    <Wrap id={id} label={label} hint={hint} error={error}>
      <input {...props} id={id} aria-invalid={error ? true : undefined} aria-describedby={error || hint ? `${id}-note` : undefined} className={`${control} ${className}`} />
    </Wrap>
  );
}

export function TextArea({ label, hint, error, className = "", ...props }: ComponentProps<"textarea"> & Extra) {
  const auto = useId();
  const id = props.id ?? auto;
  return (
    <Wrap id={id} label={label} hint={hint} error={error}>
      <textarea rows={3} {...props} id={id} aria-invalid={error ? true : undefined} aria-describedby={error || hint ? `${id}-note` : undefined} className={`${control} ${className}`} />
    </Wrap>
  );
}

export function SelectField({ label, hint, error, className = "", options, ...props }: ComponentProps<"select"> & Extra & { options: readonly (readonly [value: string, label: string])[] }) {
  const auto = useId();
  const id = props.id ?? auto;
  return (
    <Wrap id={id} label={label} hint={hint} error={error}>
      <select {...props} id={id} aria-describedby={error || hint ? `${id}-note` : undefined} className={`${control} ${className}`}>
        {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
      </select>
    </Wrap>
  );
}
