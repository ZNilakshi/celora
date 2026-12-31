import { expect, test } from "vitest";
import { ALBUM_PACKAGES, GUEST_GALLERY_PRICE, PLANS } from "@/config/plans";
import { formatTime, timeLeft } from "@/lib/invitation";
import { whatsappLink } from "@/lib/whatsapp";

test("prices match docs/SPEC.md", () => {
  expect(Object.fromEntries(PLANS.map((p) => [p.id, p.price]))).toEqual({
    "wedding-essential": 5000, "wedding-complete": 10000, "wedding-signature-custom": 20000, "wedding-signature-luxe": 100000,
    "birthday-essential": 5000, "birthday-complete": 10000,
    "corporate-basic": 15000, "corporate-business": 35000,
    "baby-shower-basic": 3900, "baby-shower-plus": 6900,
  });
  expect(ALBUM_PACKAGES.map((a) => a.price)).toEqual([25000, 35000]);
  expect(GUEST_GALLERY_PRICE).toBe(2000);
});

test("times read the Sri Lankan way", () => {
  expect(formatTime("09:42")).toBe("9.42 am");
  expect(formatTime("12:05")).toBe("12.05 pm");
  expect(formatTime("00:10")).toBe("12.10 am");
});

test("countdown uses Sri Lankan time and stops at the start", () => {
  const start = "2027-11-20T09:00:00+05:30";
  expect(timeLeft(start, Date.parse("2027-11-19T02:29:58Z"))).toEqual({ days: 1, hours: 1, minutes: 0, seconds: 2 });
  expect(timeLeft(start, Date.parse("2027-11-20T03:30:00Z"))).toBeNull();
});

test("WhatsApp links encode the message and keep digits only", () => {
  expect(whatsappLink("Hi & bye")).toBe("https://wa.me/?text=Hi%20%26%20bye");
  expect(whatsappLink("Hi", "+94 77 000 0000")).toBe("https://wa.me/94770000000?text=Hi");
});
