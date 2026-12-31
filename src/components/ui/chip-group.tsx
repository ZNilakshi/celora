"use client";

/** One choice from a few, as large boxes. */
export function ChipGroup<T extends string>({ label, options, value, onChange, className = "" }: {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <div role="group" aria-label={label} className={`flex flex-wrap gap-2 ${className}`}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className="min-h-11 border rounded-full border-violet/40 bg-paper px-5 font-medium text-violet transition-colors hover:border-violet aria-pressed:border-violet aria-pressed:bg-violet aria-pressed:text-ivory"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
