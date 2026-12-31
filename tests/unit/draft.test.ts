import { expect, test } from "vitest";
import { createDraft, draftToInvitation, occasion } from "@/lib/draft";

const draft = createDraft({
  templateId: "wedding/araliya", eventType: "wedding", names: ["Ama", "Ravi"],
  date: "2028-03-10", time: "10:15", venueName: "Lake Hall", venueAddress: "Kandy",
});

test("a new draft becomes an invitation in Sri Lankan time", () => {
  const data = draftToInvitation(draft);
  expect(data.names).toEqual(["Ama", "Ravi"]);
  expect(data.startsAt).toBe("2028-03-10T10:15:00+05:30");
  expect(data.venue.mapQuery).toBe("Lake Hall, Kandy, Sri Lanka");
  expect(data.replyBy).toBe("2028-02-18");
});

test("programme is sorted and skips unfinished items", () => {
  const programme = [{ time: "12:00", title: "Lunch" }, { time: "", title: "No time" }, { time: "11:00", title: " " }, { time: "10:30", title: "Poruwa" }];
  expect(draftToInvitation({ ...draft, programme }).programme.map((i) => i.title)).toEqual(["Poruwa", "Lunch"]);
});

test("other events have their own words, and one name or two", () => {
  const start = { date: "2028-03-10", time: "16:00", venueName: "Garden", venueAddress: "" };
  const birthday = createDraft({ ...start, templateId: "birthday/sarungal", eventType: "birthday", names: ["Amaya", ""], detail: "7" });
  expect(draftToInvitation(birthday)).toMatchObject({ names: ["Amaya"], detail: "7", eventType: "birthday" });
  expect(occasion(birthday)).toBe("Amaya's birthday");
  expect(occasion(draft)).toBe("our wedding");
  const shower = createDraft({ ...start, templateId: "baby-shower/sihina", eventType: "baby-shower", names: ["Sanduni", "Isuru"] });
  expect(occasion(shower)).toBe("the baby shower for Sanduni & Isuru");
  expect(draftToInvitation(shower).detail).toBeUndefined();
});
