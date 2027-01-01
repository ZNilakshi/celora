import Link from "next/link";
import { Arrow } from "@/components/ui/arrow";

export const BackLink = ({ href, children }: { href: string; children: string }) => (
  <Link href={href} className="group relative z-10 inline-flex min-h-11 items-center gap-2.5 font-semibold text-violet-deep underline-offset-4 hover:underline"><Arrow to="back" className="size-9" />{children}</Link>
);
