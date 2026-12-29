import { Suspense } from "react";

import HeroSection from "@/components/sections/HeroSection";
import AboutSection from "@/components/sections/AboutSection";
import HighlightsSection from "@/components/sections/HighlightsSection";
import FeaturedRooms from "@/components/sections/FeaturedRooms";
import WhyChooseUs from "@/components/sections/WhyChooseUs";
import GalleryPreview from "@/components/sections/GalleryPreview";
import LocationSection from "@/components/sections/LocationSection";
import ReviewsSection from "@/components/sections/ReviewsSection";
import FaqSection from "@/components/sections/FaqSection";
import PoliciesSection from "@/components/sections/PoliciesSection";
import BookingCTA from "@/components/sections/BookingCTA";

export default function Home() {
  return (
    <main className="flex-1">
      {/* 1. Hero Banner */}
      <Suspense
        fallback={
          <section className="min-h-[480px] bg-primary md:min-h-[540px]" />
        }
      >
        <HeroSection />
      </Suspense>

      {/* 2. About Hotel */}
      <Suspense
        fallback={<section className="min-h-[420px] bg-background" />}
      >
        <AboutSection />
      </Suspense>

      {/* 3. Key Highlights */}
      <HighlightsSection />

      {/* 4. Featured Rooms */}
        <Suspense fallback={<section className="min-h-[380px] bg-background" />}>
          <FeaturedRooms />
        </Suspense>

      {/* 5. Why Choose Us */}
      <Suspense fallback={<section className="min-h-[320px] border-t border-border bg-surface" />}>
        <WhyChooseUs />
      </Suspense>

      {/* 6. Gallery Preview */}
      <Suspense
        fallback={
          <section className="min-h-[380px] border-t border-border bg-background" />
        }
      >
        <GalleryPreview />
      </Suspense>

      {/* 7. Location & Directions */}
      <Suspense fallback={<section className="min-h-[320px] border-t border-border bg-surface" />}>
        <LocationSection />
      </Suspense>

      {/* 8. Guest Reviews */}
      <Suspense fallback={<section className="min-h-[320px] border-t border-border bg-background" />}>
        <ReviewsSection />
      </Suspense>

      {/* 9. FAQs */}
      <Suspense fallback={<section className="min-h-[320px] border-t border-border bg-surface" />}>
        <FaqSection />
      </Suspense>

      {/* 10. Policies */}
      <PoliciesSection />

      {/* 11. Final Booking Call-to-Action */}
      <Suspense fallback={<section className="min-h-[250px] bg-background" />}>
        <BookingCTA />
      </Suspense>
    </main>
  );
}
