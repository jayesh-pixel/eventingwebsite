// WhatsApp events (EventType 3, labelled "WhatsApp" in the dashboard) are booked over WhatsApp
// with the organiser instead of through the ticket/payment flow.
export const WHATSAPP_EVENT_TYPE = 3;

type WhatsAppEventFields = {
  EventType?: number | string | null;
  WhatsAppPhoneNumber?: string | number | null;
  WhatsappNumber?: string | number | null;
  whatsappNumber?: string | number | null;
  EventName?: string | null;
};

// wa.me needs the number in international format without "+" or spaces.
// The dashboard stores 10-digit Indian numbers, so those get the 91 prefix.
const toWhatsAppNumber = (raw: string | number | null | undefined): string | null => {
  const digits = String(raw ?? "").replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return digits;
  if (digits.length === 11 && digits.startsWith("0")) return `91${digits.slice(1)}`;
  return null;
};

export const isWhatsAppEvent = (event: WhatsAppEventFields | null | undefined): boolean =>
  Number(event?.EventType) === WHATSAPP_EVENT_TYPE;

/**
 * WhatsApp chat link for a WhatsApp-type event, or null when the event is a
 * normal booking event or has no usable WhatsApp number.
 */
export const getWhatsAppBookingLink = (
  event: WhatsAppEventFields | null | undefined,
  pageUrl?: string,
): string | null => {
  if (!event || !isWhatsAppEvent(event)) return null;
  const number = toWhatsAppNumber(
    event.WhatsAppPhoneNumber ?? event.WhatsappNumber ?? event.whatsappNumber,
  );
  if (!number) return null;

  const name = (event.EventName || "this event").trim();
  const message = `Hi, I would like to book for ${name}.${pageUrl ? `\n${pageUrl}` : ""}`;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
};

/**
 * Price text for event cards in listings. A missing price (WhatsApp or registration
 * events have no tickets) gives null so the card shows no price instead of "₹null".
 */
export const formatListingPrice = (
  price: number | string | null | undefined,
): { amount: string; suffix: string } | null => {
  if (price === null || price === undefined || price === "") return null;
  const value = Number(price);
  if (!Number.isFinite(value) || value < 0) return null;
  if (value === 0) return { amount: "Free", suffix: "" };
  return { amount: `₹${value.toLocaleString("en-IN")}`, suffix: "onwards" };
};
