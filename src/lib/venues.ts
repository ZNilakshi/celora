export type Venue = readonly [name: string, town: string];

/** Hotels in Sri Lanka that often have weddings and parties. Only suggestions: people can type any place. The first ones show before anything is typed. */
export const VENUES: readonly Venue[] = [
  ["Cinnamon Grand Colombo", "Colombo 03"], ["Shangri-La Colombo", "Colombo 01"], ["Galle Face Hotel", "Colombo 03"], ["Mount Lavinia Hotel", "Mount Lavinia"], ["Waters Edge", "Battaramulla"], ["Earl's Regency", "Kandy"],
  // Colombo and near it
  ["Hilton Colombo", "Colombo 02"], ["Taj Samudra", "Colombo 03"], ["The Kingsbury", "Colombo 01"], ["Cinnamon Lakeside Colombo", "Colombo 02"], ["Cinnamon Life", "Colombo 02"], ["ITC Ratnadipa", "Colombo 01"],
  ["NH Collection Colombo", "Colombo 03"], ["Radisson Blu Hotel Galadari", "Colombo 01"], ["Marino Beach Colombo", "Colombo 03"], ["Ramada Colombo", "Colombo 03"], ["Renuka City Hotel", "Colombo 03"], ["Jetwing Colombo Seven", "Colombo 07"],
  ["Tintagel Colombo", "Colombo 07"], ["Grand Oriental Hotel", "Colombo 01"], ["Hilton Colombo Residences", "Colombo 02"], ["The Grand Kandyan", "Kandy"],
  // Negombo and the airport
  ["Jetwing Blue", "Negombo"], ["Jetwing Beach", "Negombo"], ["Jetwing Sea", "Negombo"], ["Jetwing Lagoon", "Negombo"], ["Heritance Negombo", "Negombo"], ["Goldi Sands Hotel", "Negombo"], ["Grandeeza Luxury Hotel", "Negombo"], ["Lespri Grand", "Negombo"], ["Pegasus Reef Hotel", "Wattala"], ["The Gateway Hotel Airport Garden", "Seeduwa"],
  // West coast
  ["CLOVE Beach", "Wadduwa"], ["Reef Villa", "Wadduwa"], ["The Blue Water", "Wadduwa"], ["Club Waskaduwa Beach Resort & Spa", "Waskaduwa"], ["Anantara Kalutara", "Kalutara"], ["Avani Kalutara", "Kalutara"], ["Royal Palms Beach Hotel", "Kalutara"], ["Tangerine Beach Hotel", "Kalutara"],
  ["Cinnamon Bey", "Beruwala"], ["Occidental Eden Beruwala", "Beruwala"], ["Taj Bentota Resort & Spa", "Bentota"], ["Cinnamon Bentota Beach", "Bentota"], ["NH Bentota Ceysands Resort", "Bentota"], ["Pandanus Beach Resort & Spa", "Induruwa"], ["Heritance Ahungalla", "Ahungalla"], ["Sheraton Kosgoda Turtle Beach Resort", "Kosgoda"],
  // South
  ["Jetwing Lighthouse", "Galle"], ["Le Grand Galle", "Galle"], ["Amangalla", "Galle Fort"], ["Galle Fort Hotel", "Galle Fort"], ["Radisson Blu Resort Galle", "Galle"], ["The Fortress Resort & Spa", "Koggala"], ["Weligama Bay Marriott Resort & Spa", "Weligama"], ["Dickwella Resort & Spa", "Dickwella"], ["Anantara Peace Haven", "Tangalle"], ["Shangri-La Hambantota", "Hambantota"],
  // Kandy and the hills
  ["The Golden Crown Hotel", "Kandy"], ["Cinnamon Citadel Kandy", "Kandy"], ["Mahaweli Reach Hotel", "Kandy"], ["Queen's Hotel", "Kandy"], ["Hotel Suisse", "Kandy"], ["Hotel Topaz", "Kandy"], ["Amaya Hills", "Kandy"], ["Aarunya Nature Resort & Spa", "Kandy"], ["Theva Residency", "Kandy"], ["The Radh", "Kandy"],
  ["The Grand Hotel", "Nuwara Eliya"], ["Jetwing St. Andrew's", "Nuwara Eliya"], ["Araliya Green Hills", "Nuwara Eliya"], ["The Blackpool Resort & Spa", "Nuwara Eliya"], ["Heritance Tea Factory", "Kandapola"], ["Ramboda Falls Hotel", "Ramboda"], ["98 Acres Resort & Spa", "Ella"],
  // The middle and the north of the country
  ["Heritance Kandalama", "Dambulla"], ["Amaya Lake", "Dambulla"], ["Jetwing Lake", "Dambulla"], ["Pelwehera Village Resort", "Dambulla"], ["Jetwing Vil Uyana", "Sigiriya"], ["Kassapa Lions Rock", "Sigiriya"], ["Water Garden Sigiriya", "Sigiriya"], ["Cinnamon Lodge Habarana", "Habarana"], ["Habarana Village by Cinnamon", "Habarana"],
  ["Heritage Hotel", "Anuradhapura"], ["Rajarata Hotel", "Anuradhapura"], ["Jetwing Jaffna", "Jaffna"], ["The Thinnai", "Jaffna"], ["The Valampuri", "Jaffna"], ["North Gate by Jetwing", "Jaffna"],
  // East, and Sabaragamuwa
  ["Trinco Blu by Cinnamon", "Trincomalee"], ["Amaranthe Bay Resort & Spa", "Trincomalee"], ["Jungle Beach by Uga", "Trincomalee"], ["Pigeon Island Beach Resort", "Nilaveli"], ["Uga Bay", "Pasikudah"], ["Amaya Beach", "Pasikudah"], ["Kethumathee Hotel & Banquet", "Ratnapura"],
];

// Small marks do not matter: "earls" finds Earl's.
const plain = (text: string) => text.toLowerCase().replace(/['’.]/g, "").split(/[^\p{L}\p{N}]+/u).filter(Boolean);

/** Hotels where every typed word starts a word of the name or town. A hotel that is already chosen is not offered again. */
export function findVenues(typed: string, limit = 6): Venue[] {
  const wanted = plain(typed);
  const found = VENUES.filter(([name, town]) => name !== typed.trim() && wanted.every((word) => plain(`${name} ${town}`).some((part) => part.startsWith(word))));
  return found.slice(0, limit);
}
