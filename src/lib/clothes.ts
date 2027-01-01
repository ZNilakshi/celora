import type { Language } from "@/lib/invitation";

/** What a host can ask guests to wear. The drawings are in components/invitation/clothes.tsx. */
export const CLOTHES = {
  saree: { en: "Saree", si: "සාරිය", ta: "சேலை" },
  osariya: { en: "Kandyan saree", si: "ඔසරිය", ta: "கண்டிய சேலை" },
  lehenga: { en: "Lehenga", si: "ලෙහෙංගා", ta: "லெஹெங்கா" },
  dress: { en: "Dress", si: "ගවුම", ta: "கவுன்" },
  salwar: { en: "Salwar", si: "සල්වාර්", ta: "சல்வார்" },
  suit: { en: "Suit", si: "සූට්", ta: "சூட்" },
  national: { en: "National dress", si: "ජාතික ඇඳුම", ta: "தேசிய உடை" },
  shirt: { en: "Shirt and trousers", si: "කමිසය සහ කලිසම", ta: "சட்டை, கால்சட்டை" },
  kurta: { en: "Kurta", si: "කුර්තා", ta: "குர்தா" },
} as const satisfies Record<string, Record<Language, string>>;
export type Cloth = keyof typeof CLOTHES;
export const CLOTH_IDS = Object.keys(CLOTHES) as Cloth[];

/** Ready pairs of colours to wear. A host can also choose their own. */
export const DRESS_COLOURS = [
  { name: "Yellow and green", colours: ["#f0c63c", "#6f8f3f"] }, { name: "Blush and gold", colours: ["#e3a5ae", "#c79a3b"] },
  { name: "Maroon and gold", colours: ["#8a1f3d", "#c79a3b"] }, { name: "Navy and gold", colours: ["#24407a", "#c79a3b"] },
  { name: "Emerald and gold", colours: ["#1d6b4c", "#c79a3b"] }, { name: "Lavender and rose", colours: ["#a48fcf", "#d98aa8"] },
  { name: "Sky and peach", colours: ["#8fbfdd", "#f0b293"] }, { name: "Teal and coral", colours: ["#17797c", "#e57f6b"] },
  { name: "Ivory and brown", colours: ["#f2e8d5", "#8b6444"] }, { name: "Black and white", colours: ["#1f1f1f", "#ffffff"] },
] as const;
