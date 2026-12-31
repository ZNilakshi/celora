export const DESIGN_STAGES = ["idea", "designing", "review", "changes", "approved"] as const;
export type DesignStage = (typeof DESIGN_STAGES)[number];

export const STAGE_LABELS: Record<DesignStage, string> = {
  idea: "Idea received", designing: "Designing", review: "Ready for the customer to check", changes: "Changes asked for", approved: "Approved",
};
/** What the customer reads. */
export const STAGE_NEWS: Record<DesignStage, string> = {
  idea: "We have your idea. We will contact you soon.",
  designing: "We are making your design. You can follow it here.",
  review: "Your design is ready. Please look at it, then approve it or ask for changes.",
  changes: "We have your changes and are working on them.",
  approved: "You approved this design. It is now on your invitation.",
};
export const STAGE_NEXT: Record<DesignStage, string[]> = {
  idea: ["We read your idea and contact you.", "We make the design and send pictures here.", "You check it, and approve it or ask for changes."],
  designing: ["We send news and pictures here.", "When it is ready, you check it here.", "You approve it or ask for changes."],
  review: ["Open the preview and look at every part.", "Approve it, or write what to change and tap Ask for changes."],
  changes: ["We change the design.", "You check it again here."],
  approved: ["Your invitation now has this design.", "Pay and publish on Home, if you have not done that yet.", "You can still change your words, date and venue."],
};
/** Kept in the messages when the customer approves. It needs no answer from the team. */
export const APPROVED_TEXT = "Approved the design";
export const DESIGN_STEPS = ["Idea", "Design", "Check", "Done"] as const;
export const stepOf = (stage: DesignStage) => ({ idea: 1, designing: 2, changes: 2, review: 3, approved: 4 })[stage];

/** Used for the design's folder, because browsers can read folder names and names are private. */
export const designCode = (eventId: string) => `wv-${eventId.slice(-6)}`;
export const isCustomDesign = (templateId: string) => templateId.startsWith("custom/");

/** What the idea form still has to ask about one event. `id` is left out when it has no invitation yet. */
export type BriefPart = { type: "wedding" | "homecoming"; id?: string; date: string; time: string; venueName: string; venueAddress: string };

export type DesignUpdate = { id: string; by: "team" | "customer"; text: string; pictureId?: string; at: string };
export type DesignView = { eventId: string; stage: DesignStage; /** "YYYY-MM-DD" */ dueDate?: string; hasPreview: boolean; /** Newest first. */ updates: DesignUpdate[] };
