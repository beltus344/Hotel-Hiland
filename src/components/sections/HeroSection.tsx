import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import GalleryImage from "@/components/gallery/GalleryImage";
import { connection } from "next/server";
import { getHomepageContent } from "@/lib/homepage-content";
import { getContactSettings } from "@/lib/contact-settings";

interface HeroContent {
  title?: string;
  subtitle?: string;
  description?: string;
  buttonText?: string;
  buttonLink?: string;
  backgroundImage?: string;
}

const defaultHero: Required<HeroContent> = {
  title: "Comfort, Elegance & Hospitality",
  subtitle: "Welcome to our hotel",
  description:
    "Experience a welcoming stay with comfortable accommodation and warm hospitality at our hotel.",
  buttonText: "Explore Rooms",
  buttonLink: "/rooms",
  backgroundImage: "/images/hotel-hiland-hero.webp.png",
};

export default async function HeroSection() {
  await connection();
  const contact = await getContactSettings();
  const contactHero: Required<HeroContent> = {
    ...defaultHero,
    subtitle: `Welcome to ${contact.hotel_name}`,
    description: `Experience a welcoming stay with comfortable accommodation and warm hospitality at ${contact.hotel_name}.`,
  };
  let hero: Required<HeroContent> = contactHero;

  try {
    const content = await getHomepageContent();
    const savedHero = content?.hero as HeroContent | undefined;

    if (savedHero) {
      hero = {
        title: savedHero.title || defaultHero.title,
        subtitle: savedHero.subtitle || contactHero.subtitle,
        description: savedHero.description || contactHero.description,
        buttonText: savedHero.buttonText || defaultHero.buttonText,
        buttonLink: savedHero.buttonLink || defaultHero.buttonLink,
        backgroundImage:
          savedHero.backgroundImage || defaultHero.backgroundImage,
      };
    }
  } catch (error) {
    console.error("Hero section error:", error);
  }

  return (
    <section className="relative flex min-h-[380px] items-center overflow-hidden bg-primary md:min-h-[540px]">

      {/* Dynamic Hotel Background Image: mobile pe object-right taaki right side wala HOTEL board aur entrance na kate */}
      <GalleryImage
        src={hero.backgroundImage}
        alt={`${contact.hotel_name} exterior and reception`}
        fill
        width={1920}
        height={1080}
        preload
        quality={75}
        sizes="100vw"
        className="object-cover object-right md:origin-bottom md:scale-110 md:object-bottom"
      />

      {/* Smooth Left-to-Right Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-transparent md:from-black/80 md:via-black/40 md:to-black/15" />

      {/* Hero Content */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 py-10 sm:px-6 md:py-14 lg:px-8">
        <div className="max-w-2xl">

                  {/* Location Pill Badge (Extra Large & Prominent) */}
          <div className="mb-5 inline-flex items-center gap-3 rounded-full border border-[#E2C18C]/80 bg-black/55 px-5 py-2.5 shadow-xl backdrop-blur-md md:mb-6 md:px-6 md:py-3">
            <MapPin size={20} className="shrink-0 text-[#E2C18C]" />
            <span className="text-base font-bold tracking-wide text-white sm:text-lg">
              Beside Hotel Vivanta, Kolkata
            </span>
          </div>



         <p className="mb-2 font-sans text-sm font-bold uppercase tracking-[0.22em] text-[#E2C18C] sm:text-base md:mb-3 md:text-lg">
  {hero.subtitle}
</p>


          <h1 className="font-heading text-3xl font-semibold leading-tight text-white sm:text-5xl lg:text-6xl">
            {hero.title}
          </h1>

          <p className="mt-3 max-w-lg font-sans text-xs leading-5 text-white/85 sm:text-base sm:leading-6 md:mt-4">
            {hero.description}
          </p>

          {/* Action Buttons */}
          <div className="mt-5 flex flex-wrap gap-3 md:mt-7 md:gap-3.5">
            <Link
              href={hero.buttonLink}
              className="group inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 font-sans text-xs font-semibold text-white shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent sm:px-6 sm:py-3 sm:text-sm"
            >
              <span>{hero.buttonText}</span>
              <ArrowRight
                size={16}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>

            <Link
              href="/contact"
              className="inline-flex items-center rounded-full border border-white/75 bg-white/10 px-5 py-2.5 font-sans text-xs font-semibold text-white backdrop-blur-sm transition-all duration-300 hover:bg-white hover:text-primary dark:bg-[#19251E]/10 dark:hover:bg-[#19251E] dark:hover:text-[#80C99A] sm:px-6 sm:py-3 sm:text-sm"
            >
              Contact Us
            </Link>
          </div>

          {/* Trust Highlights */}
          <div className="mt-5 flex flex-wrap items-center gap-2 text-[11px] text-white/85 sm:gap-3 sm:text-xs md:mt-7">
            <span className="rounded-full bg-black/30 px-2.5 py-1 backdrop-blur-sm sm:px-3">
              ✓ 24/7 Front Desk
            </span>
            <span className="rounded-full bg-black/30 px-2.5 py-1 backdrop-blur-sm sm:px-3">
              ✓ Prime Kolkata Location
            </span>
            <span className="rounded-full bg-black/30 px-2.5 py-1 backdrop-blur-sm sm:px-3">
              ✓ Clean &amp; Cozy Rooms
            </span>
          </div>

        </div>
      </div>

    </section>
  );
}
