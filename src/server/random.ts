import "server-only";
import { randomInt } from "node:crypto";

// No letters or digits that look alike.
const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";
/** Secure random text for links that must not be guessed. */
export const randomSuffix = (length: number) => Array.from({ length }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
