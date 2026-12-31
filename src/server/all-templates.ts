import "server-only";
import { customTemplates } from "@/generated/custom-templates";
import { templates } from "@/generated/templates";

/** The gallery and the customers' own designs. Keep it on the server: the gallery must never list the second group. */
export const allTemplates = [...templates, ...customTemplates];
