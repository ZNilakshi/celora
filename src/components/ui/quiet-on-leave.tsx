"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { quiet } from "@/lib/quiet";

/** Pages that were left stay in the document, hidden, and so do the previews inside them. Their music must stop. */
export function QuietOnLeave() {
  const path = usePathname();
  useEffect(() => () => quiet(), [path]);
  return null;
}
