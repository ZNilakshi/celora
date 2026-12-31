/** A link that opens WhatsApp. With no phone number the sender picks the chat. */
export function whatsappLink(message: string, phone = "") {
  return `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}
