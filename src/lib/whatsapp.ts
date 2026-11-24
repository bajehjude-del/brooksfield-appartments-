const supportNumber = process.env.NEXT_PUBLIC_WHATSAPP_SUPPORT_NUMBER?.replace(/\D/g, "") || "";
const supportDisplay = process.env.NEXT_PUBLIC_WHATSAPP_SUPPORT_DISPLAY || "";

export const PLATFORM_SUPPORT_WHATSAPP = {
  number: supportNumber,
  displayNumber: supportDisplay,
  supportName: "Aura Stays Support",
  defaultSupportMessage: "Hello Aura Stays, I need help with a booking or an inquiry.",
  isConfigured: supportNumber.length >= 10 && supportNumber.length <= 15,
};

export function sanitizeWhatsAppNumber(phone?: string | null): string {
  if (!phone) return "";
  return phone.replace(/\D/g, "");
}

export function isValidWhatsAppNumber(phone: string): boolean {
  const digits = sanitizeWhatsAppNumber(phone);
  return digits.length >= 10 && digits.length <= 15;
}

export function createWhatsAppChatUrl(phone: string | undefined, message: string): string {
  const cleanPhone = sanitizeWhatsAppNumber(phone) || PLATFORM_SUPPORT_WHATSAPP.number;
  if (!cleanPhone) return "";
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message.trim())}`;
}

export function createPropertyInquiryMessage(propertyTitle: string, location: string): string {
  return `Hello, I'm interested in booking ${propertyTitle} located in ${location}. Is this property available?`;
}
