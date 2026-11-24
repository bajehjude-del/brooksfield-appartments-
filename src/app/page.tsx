import { Hero } from "@/components/home/Hero";
import { CategoriesBar } from "@/components/home/CategoriesBar";
import { FeaturedDestinations } from "@/components/home/FeaturedDestinations";
import { PopularStays } from "@/components/home/PopularStays";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";
import { db } from "@/lib/db";

export const revalidate = 0; // ensure fresh data

export default async function HomePage() {
  const properties = await db.getProperties();

  return (
    <div className="flex flex-col min-h-screen">
      {/* HERO SECTION */}
      <Hero />

      {/* CATEGORIES BAR */}
      <CategoriesBar />

      {/* POPULAR STAYS */}
      <PopularStays properties={properties} />

      {/* FEATURED DESTINATIONS */}
      <FeaturedDestinations />

      {/* WHY CHOOSE US */}
      <WhyChooseUs />
    </div>
  );
}
