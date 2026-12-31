// Your words for this website. Change everything here, then set ready to true.
// "number" is the photo's place on the customer's page in admin: 1 is their first photo.
// Photos that are not in the list appear at the end by themselves.
export const words = {
  /** The website cannot be published until this is true. */
  ready: false,
  /** Shown in the browser tab and in WhatsApp. */
  title: "Waiting for you",
  description: "Photos from the months of waiting",

  heading: "Waiting for you",
  intro: "Hasini and Ruwan, and someone very small, due in June 2028.",
  /** Each month shows the next photo of the list below. */
  months: [
    { when: "Month 3", text: "Our secret, for one more week." },
    { when: "Month 5", text: "The garden grew, and so did you." },
    { when: "Month 7", text: "You kick when your father sings." },
    { when: "Month 9", text: "The bag is packed. We are ready." },
  ],

  /** The first one is the large picture at the top. */
  photos: [
    { number: 1, caption: "At the beach" },
    { number: 2, caption: "The first picture and the first shoes" },
    { number: 3, caption: "In the garden" },
    { number: 4, caption: "The two of us, nearly three" },
    { number: 5, caption: "Waiting at the window" },
  ],
};
