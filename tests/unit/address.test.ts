import { afterEach, expect, test, vi } from "vitest";
import { addressIdeas, toAddress } from "@/lib/address";

afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });

test("names become addresses", () => {
  expect(toAddress(" Nik & Lak's Wedding! ")).toBe("nik-laks-wedding-");
  expect(toAddress("Zoë")).toBe("zoe");
  expect(addressIdeas({ names: ["Nik", "Lak"], eventType: "wedding", date: "2027-01-03" })[0]).toBe("nik-lak-wedding");
  expect(addressIdeas({ names: ["නික්", "ලක්"], eventType: "wedding", date: "2027-01-03" })).toEqual([]);
});

test("links use the domain only when the website runs on it", async () => {
  vi.stubEnv("NEXT_PUBLIC_INVITE_DOMAIN", "example.com");
  vi.resetModules();
  const { inviteUrl, privateUrl } = await import("@/lib/address");
  expect(inviteUrl("https://www.example.com", "nik-lak-wedding")).toBe("https://nik-lak-wedding.example.com");
  expect(inviteUrl("https://notexample.com", "nik-lak-wedding")).toBe("https://notexample.com/invite/nik-lak-wedding");
  expect(privateUrl("https://example.com", "nik-lak-wedding", "/i/nimal-x")).toBe("https://nik-lak-wedding.example.com/i/nimal-x");
  expect(privateUrl("https://example.com", undefined, "/i/nimal-x")).toBe("https://example.com/i/nimal-x");
});
