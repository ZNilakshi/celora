import Link from "next/link";
import type { ComponentProps } from "react";

const base =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 py-2.5 text-center font-semibold leading-tight transition-colors disabled:opacity-55 disabled:pointer-events-none";
const variants = {
  primary: "bg-(--button) text-(--button-ink) border border-(--button) hover:border-(--button-hover) hover:bg-(--button-hover)",
  secondary: "border border-violet bg-transparent text-violet hover:bg-violet hover:text-ivory",
  /** Starts an invitation: yellow with green words, and the other way round when it is pointed at. */
  create: "bg-(--sun) text-violet-deep border border-(--sun) hover:border-violet-deep hover:bg-violet-deep hover:text-(--sun)",
  light: "bg-ivory text-violet hover:bg-white",
  quiet: "px-4 text-violet underline decoration-indigo underline-offset-4 hover:decoration-2",
};
export type ButtonVariant = keyof typeof variants;

export function buttonClass(variant: ButtonVariant = "primary", className = "") {
  return `${base} ${variants[variant]} ${className}`;
}

export function Button({ variant, className, type = "button", ...props }: ComponentProps<"button"> & { variant?: ButtonVariant }) {
  return <button type={type} className={buttonClass(variant, className)} {...props} />;
}

export function ButtonLink({ variant, className, ...props }: ComponentProps<typeof Link> & { variant?: ButtonVariant; className?: string }) {
  return <Link className={buttonClass(variant, className)} {...props} />;
}
