import { Hero } from "@/components/home/Hero";
import { IntroSection } from "@/components/home/IntroSection";
import { FeaturedDestinations } from "@/components/home/FeaturedDestinations";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";
import { MarketsTeaser } from "@/components/home/MarketsTeaser";
import { PaymentMethodsShowcase } from "@/components/home/PaymentMethodsShowcase";
import { FeaturedVideos } from "@/components/home/FeaturedVideos";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { getMarketSnapshot } from "@/lib/markets";

export const revalidate = 0;

export default async function HomePage() {
  const properties = await db.getProperties();
  const featured = properties.find((p) => p.isFeatured) || properties[0] || null;
  const settings = getSettings();
  const marketQuotes = settings.markets.enabled
    ? (await getMarketSnapshot()).quotes
    : [];

  return (
    <div className="flex flex-col min-h-screen">
      <Hero featured={featured} />
      <IntroSection />
      <FeaturedDestinations />
      <MarketsTeaser quotes={marketQuotes} />
      <FeaturedVideos />
      <PaymentMethodsShowcase />
      <WhyChooseUs />
    </div>
  );
}
