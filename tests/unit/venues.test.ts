import { expect, it } from "vitest";
import { findVenues, VENUES } from "@/lib/venues";

it("finds hotels by name or town, in any order of words", () => {
  expect(findVenues("")).toHaveLength(6);
  expect(findVenues("negombo jetwing").every(([name, town]) => name.startsWith("Jetwing") && town === "Negombo")).toBe(true);
  expect(findVenues("earls")).toEqual([["Earl's Regency", "Kandy"]]);
  expect(findVenues("Lake Hall")).toEqual([]);
  expect(findVenues("Galle Face Hotel")).toEqual([]); // already chosen
});

it("has each hotel once, short enough for the invitation", () => {
  expect(new Set(VENUES.map(([name]) => name)).size).toBe(VENUES.length);
  expect(VENUES.every(([name, town]) => name.length <= 80 && town.length > 0)).toBe(true);
});
