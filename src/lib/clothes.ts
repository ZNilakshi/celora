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
