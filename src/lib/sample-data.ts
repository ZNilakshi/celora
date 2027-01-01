import type { InvitationData, Language } from "@/lib/invitation";
import { EVENT_KINDS } from "@/lib/event-types";
import type { TemplateCategory } from "@/lib/templates";

/** Made-up people and places, used only for previews. */
const wedding: InvitationData = {
  eventType: "wedding",
  language: "en",
  names: ["Nethmi", "Kavindu"],
  invitationLine: "Together with their families",
  message: "We would love to have you with us as we begin our life together.",
  startsAt: "2027-11-20T09:00:00+05:30",
  venue: { name: "The Lakeside Hall", address: "Kandy", mapQuery: "Kandy Lake, Kandy, Sri Lanka" },
  programme: [
    { time: "09:00", title: "Guests arrive" },
    { time: "09:42", title: "Poruwa ceremony", nekath: true },
    { time: "10:28", title: "Lighting the oil lamp", nekath: true },
    { time: "12:30", title: "Lunch" },
    { time: "15:45", title: "The couple leaves", nekath: true },
  ],
  dressCode: "Sarees, national dress or lounge suits",
  replyBy: "2027-10-30",
  music: { src: "/samples/music.m4a", title: "Sample melody" },
  cover: "/samples/couple.jpg",
  gallery: ["walk", "rings", "sea"].map((name) => ({ src: `/samples/${name}.jpg`, kind: "image" as const })),
  story: "We met at a friend's wedding, and danced until the band went home. Six years later, it is our turn.",
  clothes: ["saree", "suit", "national"],
  dressColours: ["#e8c65a", "#f4e3d7", "#b9c9a8", "#8fa9bf"],
  contacts: [{ name: "Sahan", phone: "000 000 0000" }],
  thanks: EVENT_KINDS.wedding.thanks,
  guest: { name: "Mr. and Mrs. Perera", seats: 2, meals: ["Chicken", "Fish", "Vegetarian"] },
};

const translations: Partial<Record<Language, Partial<InvitationData>>> = {
  si: {
    names: ["නෙත්මි", "කවිඳු"],
    invitationLine: "දෙපාර්ශ්වයේ පවුල් සමඟ",
    message: "අපගේ නව දිවියේ ආරම්භයට ඔබත් අප සමඟ එක්වන්න.",
    venue: { ...wedding.venue, name: "වැව අසබඩ ශාලාව", address: "මහනුවර" },
    programme: [
      { time: "09:00", title: "අමුත්තන් පිළිගැනීම" },
      { time: "09:42", title: "පෝරුවේ චාරිත්‍ර", nekath: true },
      { time: "10:28", title: "පොල්තෙල් පහන දැල්වීම", nekath: true },
      { time: "12:30", title: "දිවා භෝජනය" },
      { time: "15:45", title: "යුවළ පිටත්වීම", nekath: true },
    ],
    dressCode: "සාරි, ජාතික ඇඳුම හෝ ලවුන්ජ් සූට්",
    story: "අපි මුලින්ම හමුවුණේ මිතුරෙකුගේ විවාහ උත්සවයකදී. වසර හයකට පසු, දැන් අපගේ වාරයයි.",
    thanks: "අපගේ කතාවේ කොටසක් වීම ගැන ස්තූතියි.",
    guest: { name: "පෙරේරා මහතා සහ මහත්මිය", seats: 2, meals: ["කුකුල් මස්", "මාළු", "නිර්මාංශ"] },
  },
  ta: {
    names: ["நெத்மி", "கவிந்து"],
    invitationLine: "இரு குடும்பத்தாருடன் இணைந்து",
    message: "எங்கள் புதிய வாழ்வின் தொடக்கத்தில் நீங்களும் எங்களுடன் இணையுங்கள்.",
    venue: { ...wedding.venue, name: "ஏரிக்கரை மண்டபம்", address: "கண்டி" },
    programme: [
      { time: "09:00", title: "விருந்தினர் வரவேற்பு" },
      { time: "09:42", title: "போருவ சடங்கு", nekath: true },
      { time: "10:28", title: "விளக்கேற்றுதல்", nekath: true },
      { time: "12:30", title: "மதிய உணவு" },
      { time: "15:45", title: "மணமக்கள் புறப்பாடு", nekath: true },
    ],
    dressCode: "சேலை, தேசிய உடை அல்லது சூட்",
    story: "ஒரு நண்பரின் திருமணத்தில் நாங்கள் முதலில் சந்தித்தோம். ஆறு ஆண்டுகளுக்குப் பிறகு, இப்போது எங்கள் முறை.",
    thanks: "எங்கள் கதையின் ஒரு பகுதியாக இருப்பதற்கு நன்றி.",
    guest: { name: "திரு. திருமதி பெரேரா", seats: 2, meals: ["கோழி", "மீன்", "சைவம்"] },
  },
};

const others: Record<Exclude<TemplateCategory, "wedding">, Partial<InvitationData>> = {
  birthday: {
    names: ["Amaya"], detail: "7", invitationLine: EVENT_KINDS.birthday.invitationLine, message: "Come for games, kites and a big slice of cake.", startsAt: "2027-11-20T15:30:00+05:30",
    programme: [{ time: "15:30", title: "Friends arrive" }, { time: "16:00", title: "Games in the garden" }, { time: "17:00", title: "Cutting the cake" }],
  },
  corporate: {
    names: ["Annual Dinner"], detail: "Your Company", invitationLine: EVENT_KINDS.corporate.invitationLine, message: "An evening to thank our team and partners.", startsAt: "2027-11-20T18:30:00+05:30",
    programme: [{ time: "18:30", title: "Welcome drinks" }, { time: "19:15", title: "Opening words" }, { time: "19:45", title: "Dinner" }, { time: "21:00", title: "Awards and music" }],
    dressCode: "Business formal",
  },
  "baby-shower": {
    names: ["Sanduni", "Isuru"], invitationLine: EVENT_KINDS["baby-shower"].invitationLine, message: EVENT_KINDS["baby-shower"].message, startsAt: "2027-11-20T15:00:00+05:30",
    programme: [{ time: "15:00", title: "Tea and welcome" }, { time: "15:45", title: "Games and gifts" }, { time: "17:00", title: "Cake" }],
  },
};

/** Where one design suits a different person better. */
const byDesign: Record<string, Partial<InvitationData>> = {
  "birthday/monara": {
    names: ["Tharushi"], detail: "21", message: "Come and celebrate with food, music and family.", startsAt: "2027-11-20T18:00:00+05:30",
    programme: [{ time: "18:00", title: "Welcome drinks" }, { time: "19:00", title: "Cutting the cake" }, { time: "20:00", title: "Dinner and music" }],
  },
  "corporate/kandukara": {
    names: ["Family Day"], message: "A day in the hills with your team and your family.", startsAt: "2027-11-20T09:00:00+05:30",
    programme: [{ time: "09:00", title: "Tea and welcome" }, { time: "10:00", title: "Games on the lawn" }, { time: "12:30", title: "Lunch" }, { time: "15:00", title: "Prizes" }], dressCode: undefined,
  },
  "birthday/rae-eliya": {
    names: ["Dilani"], detail: "50", message: "Join us for dinner, music and old stories.", startsAt: "2027-11-20T19:00:00+05:30",
    programme: [{ time: "19:00", title: "Drinks under the lights" }, { time: "20:00", title: "Dinner" }, { time: "21:30", title: "Cake and dancing" }],
  },
  "corporate/meridian": {
    names: ["Partner Day"], message: "A morning of ideas, plans and good company.", startsAt: "2027-11-19T09:00:00+05:30",
    programme: [{ time: "09:00", title: "Registration and tea" }, { time: "09:30", title: "Opening talk" }, { time: "11:00", title: "Workshops" }, { time: "12:30", title: "Lunch" }], dressCode: undefined,
  },
};

export function sampleInvitation(templateId: string, language: Language = "en"): InvitationData {
  const category = templateId.split("/")[0] as TemplateCategory;
  if (category === "wedding") return { ...wedding, ...translations[language], language };
  // The photos and the story belong to the wedding.
  return { ...wedding, dressCode: undefined, dressColours: undefined, clothes: undefined, cover: undefined, gallery: undefined, story: undefined, thanks: EVENT_KINDS[category].thanks, guest: { ...wedding.guest, meals: undefined }, eventType: category, ...others[category], ...byDesign[templateId] };
}
