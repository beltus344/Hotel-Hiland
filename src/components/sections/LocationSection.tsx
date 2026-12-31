import Link from "next/link";
import { connection } from "next/server";
import {
  MapPin,
  Phone,
  Navigation,
  Hospital,
  ShoppingBag,
  TrainFront,
  Building2,
} from "lucide-react";
import { getContactSettings } from "@/lib/contact-settings";
import { toPhoneHref } from "@/types/contact-settings";

const nearbyPlaces = [
  {
    icon: Building2,
    name: "Super Collection O by OYO Ruby",
    distance: "Nearby",
  },
  {
    icon: Hospital,
    name: "Ruby General Hospital",
    distance: "Opposite the hotel",
  },
  {
    icon: ShoppingBag,
    name: "Acropolis Mall",
    distance: "Approx. 400 m",
  },
  {
    icon: TrainFront,
    name: "Kasba",
    distance: "Nearby locality",
  },
];


export default async function LocationSection() {
  await connection();
  const contact = await getContactSettings();

  const rawName = contact.hotel_name || "";
  const displayHotelName = /hotel hiland international/i.test(rawName)
    ? rawName.replace(
        /hotel hiland international/gi,
        "Super collection o by oyo ruby"
      )
    : "Hotel Hiland International";

  const address = contact.address;

  // Map embed & directions query so Google Maps shows the "Hotel Hiland International" label
  const mapQuery = encodeURIComponent(
    "Hotel Hiland International, Rajdanga Main Road, Kolkata"
  );
  const mapUrl = `https://www.google.com/maps?q=${mapQuery}&z=17&output=embed`;
  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;

  return (
    <section className="border-t border-border bg-surface px-6 py-12 md:py-16 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-1.5 font-sans text-xs font-bold uppercase tracking-[0.28em] text-accent">
              Find Us Easily
            </p>

            <h2 className="font-heading text-3xl font-semibold text-primary dark:text-[#80C99A] sm:text-4xl">
              Our Location
            </h2>

            <p className="mt-2 max-w-xl font-sans text-sm leading-6 text-muted sm:text-base">
              Conveniently located opposite Ruby Hospital on Rajdanga Main Road,
              Kolkata.
            </p>
          </div>

          <Link
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex shrink-0 items-center gap-2 border-b-2 border-accent pb-1 font-sans text-sm font-semibold text-primary dark:text-[#80C99A] transition-colors hover:text-accent"
          >
            <span>Open in Google Maps</span>
            <Navigation
              size={14}
              className="transition-transform duration-300 group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        {/* Map + Info Card */}
        <div className="grid items-stretch gap-6 lg:grid-cols-12">
          {/* Google Map (7 cols on desktop) */}
          <div className="min-h-[320px] overflow-hidden rounded-2xl border border-border bg-background shadow-sm lg:col-span-7 lg:min-h-[420px]">
            <iframe
              src={mapUrl}
              width="100%"
              height="100%"
              style={{ border: 0, minHeight: "360px" }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title={`${displayHotelName} Location Map`}
              allowFullScreen
            />
          </div>

          {/* Hotel Information Card (5 cols on desktop) */}
          <div className="flex flex-col justify-between rounded-2xl border border-border bg-background p-6 shadow-sm lg:col-span-5">
            <div>
              {/* Address */}
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary dark:text-[#80C99A]">
                  <MapPin size={20} />
                </div>

                <div>
                  <h3 className="font-heading text-xl font-semibold text-primary dark:text-[#80C99A]">
                    {displayHotelName}
                  </h3>
                  <p className="mt-1 font-sans text-sm leading-6 text-muted">
                    {address}
                  </p>
                </div>
              </div>

              {/* Phone */}
              <div className="mt-5 flex items-center gap-4 border-t border-border pt-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary dark:text-[#80C99A]">
                  <Phone size={19} />
                </div>

                <div>
                  <p className="font-sans text-xs text-muted">
                    Call for enquiries
                  </p>
                  <a
                    href={toPhoneHref(contact.landline)}
                    className="mt-0.5 block font-sans text-base font-semibold text-primary dark:text-[#80C99A] transition-colors hover:text-accent"
                  >
                    {contact.landline}
                  </a>
                  <a
                    href={toPhoneHref(contact.mobile)}
                    className="mt-0.5 block font-sans text-base font-semibold text-primary dark:text-[#80C99A] transition-colors hover:text-accent"
                  >
                    {contact.mobile}
                  </a>
                </div>
              </div>

              {/* Nearby Places */}
                           {/* Nearby Places (Refined 2-Column Grid) */}
              <div className="mt-6 border-t border-border pt-5">
                <h3 className="mb-3.5 font-heading text-xl font-semibold text-primary dark:text-[#80C99A]">
                  Nearby Landmarks
                </h3>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {nearbyPlaces.map((place) => {
                    const Icon = place.icon;

                    return (
                      <div
                        key={place.name}
                        className="group flex items-center gap-3 rounded-xl border border-border/80 bg-surface/80 p-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/60 hover:bg-surface hover:shadow-sm"
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent/12 text-accent transition-colors duration-200 group-hover:bg-accent group-hover:text-white">
                          <Icon size={17} />
                        </div>

                        <div className="min-w-0">
                          <p className="truncate font-sans text-xs font-semibold text-foreground sm:text-[13px]">
                            {place.name}
                          </p>
                          <p className="mt-0.5 font-sans text-[11px] font-medium text-primary/80 dark:text-[#80C99A]/85">
                            {place.distance}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>

            {/* Directions Button */}
            <Link
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 font-sans text-sm font-semibold text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent"
            >
              <span>Get Directions</span>
              <Navigation
                size={15}
                className="transition-transform duration-300 group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
