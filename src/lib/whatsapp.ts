export const DEFAULT_SUPPORT_MESSAGE =
  "Hello Brooksfield Apartments, I need help with a booking or an inquiry.";

export function sanitizeWhatsAppNumber(phone?: string | null): string {
  if (!phone) return "";
  return phone.replace(/\D/g, "");
}

export function isValidWhatsAppNumber(phone: string): boolean {
  const digits = sanitizeWhatsAppNumber(phone);
  return digits.length >= 10 && digits.length <= 15;
}

export function createWhatsAppChatUrl(phone: string | undefined, message: string): string {
  const cleanPhone = sanitizeWhatsAppNumber(phone);
  if (!cleanPhone) return "";
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message.trim())}`;
}

export interface PropertyInquiryDetails {
  title: string;
  location: string;
  url?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
}

export function createPropertyInquiryMessage(details: PropertyInquiryDetails): string {
  const lines = [
    `Hello, I found ${details.title} on your website and I'm interested in booking ${details.title} in ${details.location}.`,
  ];

  if (details.url) {
    lines.push(`Property: ${details.url}`);
  }
  if (details.checkIn) {
    lines.push(`Check-in: ${details.checkIn}`);
  }
  if (details.checkOut) {
    lines.push(`Check-out: ${details.checkOut}`);
  }
  if (details.guests && details.guests > 0) {
    lines.push(`Guests: ${details.guests}`);
  }

  lines.push("Could you please provide more information about availability and pricing?");
  return lines.join("\n");
}

