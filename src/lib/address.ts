import { coupleNames, type Draft } from "@/lib/draft";
import { EVENT_KINDS } from "@/lib/event-types";

/** Kept for the website itself, or easy to mistake for it. */
const RESERVED = new Set(["www", "app", "api", "admin", "mail", "email", "ftp", "smtp", "imap", "pop", "webmail", "blog", "shop", "help", "support", "status", "static", "assets", "cdn", "media", "files", "login", "signin", "sign-in", "signup", "sign-up", "account", "pay", "payment", "payments", "billing", "bank", "secure", "security", "invite", "invites", "join", "designs", "plans", "terms", "privacy", "refunds", "test", "dev", "staging", "demo", "wedvibe", "celora"]);
export const MAX_ADDRESS = 50;

/** Turns what was typed into letters, numbers and dashes. */
export const toAddress = (text: string) => text.normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f'’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-/, "").slice(0, MAX_ADDRESS);

/** The part of a guest's private link that the host can change. The random ending always stays. */
export const MAX_LINK_NAME = 30;
export const toLinkName = (text: string) => toAddress(text).slice(0, MAX_LINK_NAME).replace(/-$/, "");
/** "/i/nimal-perera-x7k2m9pqr4tz" becomes ["nimal-perera", "x7k2m9pqr4tz"]. */
export function splitLink(path: string) {
  const at = path.lastIndexOf("-");
  return [path.slice(path.lastIndexOf("/") + 1, at), path.slice(at + 1)] as const;
}

/** Why an address cannot be used, or null when its form is fine. */
export function addressProblem(address: string) {
  if (address.length < 4) return "Use at least 4 letters or numbers.";
  if (address.length > MAX_ADDRESS) return `Use ${MAX_ADDRESS} characters or fewer.`;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(address)) return "Use small letters, numbers and single dashes, with no dash at the end.";
  return RESERVED.has(address) ? "This name is kept for our website." : null;
}

/** Ideas from the names and date, best first. Empty when the names are not in English letters. */
export function addressIdeas(draft: Pick<Draft, "names" | "eventType" | "date">) {
  const names = toAddress(coupleNames(draft).slice(0, 30)).replace(/-$/, "");
  if (!draft.names.some((name) => toAddress(name))) return [];
  const [year, month, day] = draft.date.split("-");
  const word = EVENT_KINDS[draft.eventType].linkWord;
  return [`${names}-${word}`, `${names}-${word}-${year}`, `${names}-${day}-${month}-${year}`, `the-${names}-${word}`].filter((idea) => !addressProblem(idea));
}

/** The domain whose subdomains open invitations. On your own computer "localhost" works without any setup. */
export const INVITE_DOMAIN = process.env.NEXT_PUBLIC_INVITE_DOMAIN || (process.env.NODE_ENV === "development" ? "localhost" : "");

/**
 * Where an invitation lives: https://nik-lak-wedding.example.com, or https://example.com/invite/nik-lak-wedding
 * when the website is not running on that domain.
 */
export function inviteUrl(origin: string, address: string) {
  const host = subdomainOrigin(origin, address);
  return host ?? `${origin}/invite/${address}`;
}

/** Private links carry the couple's names in front as well: https://nik-lak-wedding.example.com/i/... */
export const privateUrl = (origin: string, address: string | undefined, path: string) => `${(address && subdomainOrigin(origin, address)) || origin}${path}`;

function subdomainOrigin(origin: string, address: string) {
  if (!INVITE_DOMAIN || !URL.canParse(origin)) return null;
  const { protocol, hostname, port } = new URL(origin);
  if (hostname !== INVITE_DOMAIN && !hostname.endsWith(`.${INVITE_DOMAIN}`)) return null;
  return `${protocol}//${address}.${INVITE_DOMAIN}${port && `:${port}`}`;
}
