import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";
import { SiteSettingsProvider } from "@/lib/site-settings-context";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FloatingWhatsApp } from "@/components/common/FloatingWhatsApp";
import { MobileNav } from "@/components/layout/MobileNav";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Brooksfield Apartments | Vacation Homes, Condos & Luxury Villa Rentals",
  description:
    "Find vacation rentals, modern luxury apartments, beachfront villas, and holiday homes worldwide. Book securely with verified hosts and direct WhatsApp concierge.",
  keywords: "vacation rentals, modern villas, luxury apartments, airbnb style stays, slow travel, booking",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={manrope.variable}>
      <body className="min-h-screen flex flex-col bg-white text-[#222222] antialiased selection:bg-[#FF385C]/20 selection:text-[#FF385C] font-sans">
        <AuthProvider>
          <SiteSettingsProvider>
            <Navbar />
            <main className="flex-1 pb-16 md:pb-0">{children}</main>
            <Footer />
            <MobileNav />
            <FloatingWhatsApp />
          </SiteSettingsProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
