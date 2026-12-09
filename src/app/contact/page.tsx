import type { Metadata } from "next";
import { ContactClient } from "@/components/contact/ContactClient";

export const metadata: Metadata = {
  title: "Contact Us | Brooksfield Apartments",
  description: "Contact Brooksfield Apartments via WhatsApp for property enquiries and information.",
};

export default function ContactPage() {
  return <ContactClient />;
}
