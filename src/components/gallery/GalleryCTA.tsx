import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getContactSettings } from "@/lib/contact-settings";

export default async function GalleryCTA() {
  const contact = await getContactSettings();
  return (
    <section className="border-t border-border bg-white dark:bg-[#19251E] px-6 py-14 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 rounded-2xl border border-[#B8955A]/30 bg-[#084C2B] px-8 py-10 text-center text-white shadow-sm sm:flex-row sm:text-left">
        <div>
          <p className="font-sans text-xs font-bold uppercase tracking-[0.24em] text-[#E2C18C]">
            Plan Your Stay
          </p>
          <h3 className="mt-1 font-heading text-2xl font-semibold text-white sm:text-3xl">
            Ready to Experience {contact.hotel_name}?
          </h3>
          <p className="mt-1 font-sans text-xs text-white/75 sm:text-sm">
            Check our room options and book your comfortable stay in Kolkata.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-center gap-3">
          <Link
            href="/rooms"
            className="group inline-flex items-center gap-2 rounded-full bg-[#B8955A] px-6 py-3 font-sans text-sm font-semibold text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-white dark:hover:bg-[#19251E] hover:text-[#084C2B] dark:hover:text-[#E7EFE9]"
          >
            <span>Explore Rooms</span>
            <ArrowRight
              size={15}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>

          <Link
            href="/contact"
            className="inline-flex items-center rounded-full border border-white/40 bg-white/10 dark:bg-[#19251E]/10 px-6 py-3 font-sans text-sm font-semibold text-white transition-colors hover:bg-white dark:hover:bg-[#19251E] hover:text-[#084C2B] dark:hover:text-[#E7EFE9]"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </section>
  );
}
