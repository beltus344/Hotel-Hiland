
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import Link from "next/link";

import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Hash,
  Snowflake,
  Users,
  Wind,
  Wifi,
  Tv,
  Droplets,
  Shirt,
  CheckCircle2,
  MapPin,
  Building2,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { getContactSettings } from "@/lib/contact-settings";
import RoomGallery from "@/components/rooms/RoomGallery";

import type { Room } from "@/types/room";

interface RoomDetailsPageProps {
  params: Promise<{
    id: string;
  }>;
}

const amenityIcons: Record<string, typeof Wifi> = {
  "Wi-Fi": Wifi,
  TV: Tv,
  Geyser: Droplets,
  Wardrobe: Shirt,
};

async function RoomDetailsContent({
  params,
}: RoomDetailsPageProps) {
  await connection();
  const contact = await getContactSettings();

  const { id } = await params;
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("rooms")
    .select("*")
    .eq("id", id)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    console.error("Room details fetch error:", error.message);
    throw new Error("Unable to load room details.");
  }

  if (!data) {
    notFound();
  }

  const room = data as Room;
  const isAC = room.category === "AC";

  const roomType =
    room.room_type?.replaceAll("_", " ") || "Standard";

  const roomView =
    room.room_view?.replaceAll("_", " ") || "Other";

  const amenities = room.amenities ?? [];

  return (
    <>
      {/* Breadcrumb Bar */}
      <div className="border-b border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-3.5 font-sans text-xs text-[#68736B] dark:text-[#A6B2A8] sm:text-sm lg:px-8">

          <nav className="flex flex-wrap items-center gap-2">
            <Link
              href="/"
              className="transition-colors hover:text-[#084C2B] dark:hover:text-[#E7EFE9]"
            >
              Home
            </Link>

            <span>/</span>

            <Link
              href="/rooms"
              className="transition-colors hover:text-[#084C2B] dark:hover:text-[#E7EFE9]"
            >
              Rooms
            </Link>

            <span>/</span>

            <span className="font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
              Room {room.room_number}
            </span>
          </nav>

          <Link
            href="/rooms"
            className="inline-flex items-center gap-1.5 font-semibold text-[#084C2B] dark:text-[#E7EFE9] transition-colors hover:text-[#B8955A]"
          >
            <ArrowLeft size={14} />
            <span>Back to Rooms</span>
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <section className="mx-auto max-w-7xl px-5 pb-16 pt-8 sm:pt-10 lg:px-8">

        {/* Room Heading */}
        <div className="mb-6 border-b border-[#E4E1D8] dark:border-[#34453A] pb-5">

          <div className="flex flex-wrap items-center gap-3">

            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 font-sans text-[11px] font-semibold uppercase tracking-wider ${
                isAC
                  ? "bg-[#084C2B] text-white"
                  : "border border-[#B8955A]/40 bg-[#B8955A]/15 text-[#8A6D3B] dark:text-[#E2C18C]"
              }`}
            >
              {isAC ? (
                <Snowflake size={12} />
              ) : (
                <Wind size={12} />
              )}

              {isAC ? "AC Room" : "Non-AC Room"}
            </span>

            <span className="rounded-full border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] px-3.5 py-1 font-sans text-[11px] font-semibold uppercase tracking-wider text-[#084C2B] dark:text-[#E7EFE9]">
              {roomType}
            </span>

            <span className="inline-flex items-center gap-2 font-sans text-[10px] font-bold uppercase tracking-[0.26em] text-[#B8955A]">
              <span className="h-[1px] w-5 bg-[#B8955A]" />
              {contact.hotel_name}
            </span>
          </div>

          <h1 className="mt-3 font-heading text-3xl font-semibold text-[#084C2B] dark:text-[#E7EFE9] sm:text-5xl">
            Room {room.room_number}
          </h1>

          <p className="mt-2 font-sans text-sm text-[#68736B] dark:text-[#A6B2A8]">
            Explore the features and facilities available in this room.
          </p>
        </div>

        {/* Gallery + Information */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.5fr_0.85fr] lg:items-start">

          {/* Left Column */}
          <div className="space-y-6">

            {/* Room Gallery */}
            <RoomGallery
              images={room.images ?? []}
              roomNumber={room.room_number}
              hotelName={contact.hotel_name}
            />

            {/* Description */}
            <div className="rounded-2xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] p-6 shadow-sm sm:p-7">

              <div className="mb-2 flex items-center gap-2">
                <span className="h-[1px] w-5 bg-[#B8955A]" />

                <p className="font-sans text-[10px] font-bold uppercase tracking-[0.24em] text-[#B8955A]">
                  Overview
                </p>
              </div>

              <h2 className="font-heading text-2xl font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
                About This Room
              </h2>

              <p className="mt-3 whitespace-pre-line font-sans text-sm leading-7 text-[#68736B] dark:text-[#A6B2A8] sm:text-base">
                {room.description ||
                  `Enjoy a comfortable and peaceful stay at ${contact.hotel_name}, Kolkata.`}
              </p>
            </div>

            {/* Amenities */}
            <div className="rounded-2xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] p-6 shadow-sm sm:p-7">

              <div className="mb-2 flex items-center gap-2">
                <span className="h-[1px] w-5 bg-[#B8955A]" />

                <p className="font-sans text-[10px] font-bold uppercase tracking-[0.24em] text-[#B8955A]">
                  Facilities
                </p>
              </div>

              <h2 className="font-heading text-2xl font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
                Room Amenities
              </h2>

              {amenities.length > 0 ? (
                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">

                  {amenities.map((amenity) => {
                    const Icon =
                      amenityIcons[amenity] ?? CheckCircle2;

                    return (
                      <div
                        key={amenity}
                        className="flex items-center gap-2.5 rounded-xl border border-[#E4E1D8] dark:border-[#34453A] bg-[#F7F5EF]/60 dark:bg-[#111A15]/60 px-3 py-3"
                      >
                        <Icon
                          size={17}
                          className="shrink-0 text-[#B8955A]"
                        />

                        <span className="font-sans text-xs font-medium text-[#202923] dark:text-[#F1F0E8] sm:text-sm">
                          {amenity}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-4 font-sans text-sm text-[#68736B] dark:text-[#A6B2A8]">
                  Room amenities information will be updated soon.
                </p>
              )}
            </div>
          </div>

          {/* Right Column */}
          <aside className="relative overflow-hidden rounded-2xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] p-6 shadow-sm sm:p-7 lg:sticky lg:top-24">

            <div className="absolute inset-x-0 top-0 h-1 bg-[#B8955A]" />

            {/* Price */}
            <p className="font-sans text-[11px] font-bold uppercase tracking-[0.22em] text-[#B8955A]">
              Price per night
            </p>

            <div className="mt-1.5 flex items-baseline gap-1.5">
              <p className="font-heading text-4xl font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
                ₹{Number(room.price_per_night).toLocaleString("en-IN")}
              </p>

              <span className="font-sans text-xs text-[#68736B] dark:text-[#A6B2A8]">
                / night
              </span>
            </div>

            <div className="my-5 border-t border-[#E4E1D8] dark:border-[#34453A]" />

            {/* Information */}
            <h2 className="font-heading text-xl font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
              Room Information
            </h2>

            <div className="mt-4 divide-y divide-[#E4E1D8]/70 font-sans text-sm">

              {/* Room Number */}
              <div className="flex items-center justify-between gap-4 py-3">
                <span className="inline-flex items-center gap-2 text-[#68736B] dark:text-[#A6B2A8]">
                  <Hash size={15} className="text-[#B8955A]" />
                  Room Number
                </span>

                <span className="font-semibold text-[#202923] dark:text-[#F1F0E8]">
                  #{room.room_number}
                </span>
              </div>

              {/* Room Type */}
              <div className="flex items-center justify-between gap-4 py-3">
                <span className="inline-flex items-center gap-2 text-[#68736B] dark:text-[#A6B2A8]">
                  <BedDouble size={15} className="text-[#B8955A]" />
                  Room Type
                </span>

                <span className="font-semibold text-[#202923] dark:text-[#F1F0E8]">
                  {roomType}
                </span>
              </div>

              {/* Category */}
              <div className="flex items-center justify-between gap-4 py-3">
                <span className="inline-flex items-center gap-2 text-[#68736B] dark:text-[#A6B2A8]">
                  {isAC ? (
                    <Snowflake size={15} className="text-[#B8955A]" />
                  ) : (
                    <Wind size={15} className="text-[#B8955A]" />
                  )}

                  Category
                </span>

                <span className="font-semibold text-[#202923] dark:text-[#F1F0E8]">
                  {isAC ? "AC" : "Non-AC"}
                </span>
              </div>

              {/* Capacity */}
              <div className="flex items-center justify-between gap-4 py-3">
                <span className="inline-flex items-center gap-2 text-[#68736B] dark:text-[#A6B2A8]">
                  <Users size={15} className="text-[#B8955A]" />
                  Guest Capacity
                </span>

                <span className="font-semibold text-[#202923] dark:text-[#F1F0E8]">
                  {room.capacity} Guests
                </span>
              </div>

              {/* Bed Type */}
              <div className="flex items-center justify-between gap-4 py-3">
                <span className="inline-flex items-center gap-2 text-[#68736B] dark:text-[#A6B2A8]">
                  <BedDouble size={15} className="text-[#B8955A]" />
                  Bed Type
                </span>

                <span className="font-semibold text-[#202923] dark:text-[#F1F0E8]">
                  {room.bed_type?.replaceAll("_", " ") || "Not specified"}
                </span>
              </div>

              {/* Balcony */}
              <div className="flex items-center justify-between gap-4 py-3">
                <span className="inline-flex items-center gap-2 text-[#68736B] dark:text-[#A6B2A8]">
                  <Building2 size={15} className="text-[#B8955A]" />
                  Balcony
                </span>

                <span className="font-semibold text-[#202923] dark:text-[#F1F0E8]">
                  {room.has_balcony ? "Available" : "Not Available"}
                </span>
              </div>

              {/* View */}
              <div className="flex items-center justify-between gap-4 py-3">
                <span className="inline-flex items-center gap-2 text-[#68736B] dark:text-[#A6B2A8]">
                  <MapPin size={15} className="text-[#B8955A]" />
                  Room View
                </span>

                <span className="font-semibold text-[#202923] dark:text-[#F1F0E8]">
                  {roomView}
                </span>
              </div>
            </div>

            {/* Enquiry Button */}
            <div className="mt-6">

              <Link
                href="/contact"
                className="group flex w-full items-center justify-center gap-2 rounded-full bg-[#084C2B] px-5 py-3.5 font-sans text-sm font-semibold text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#B8955A]"
              >
                <span>Enquire About This Room</span>

                <ArrowRight
                  size={16}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>

              <p className="mt-3 text-center font-sans text-xs text-[#68736B] dark:text-[#A6B2A8]">
                Contact us for availability and room booking enquiries.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

function RoomDetailsLoading() {
  return (
    <section className="mx-auto max-w-7xl px-5 pb-16 pt-10 lg:px-8">
      <div className="mb-6 h-10 w-56 animate-pulse rounded-lg bg-[#E4E1D8]/60 dark:bg-[#34453A]/60" />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.5fr_0.85fr]">
        <div className="space-y-6">
          <div className="h-[350px] animate-pulse rounded-2xl bg-[#E4E1D8]/60 dark:bg-[#34453A]/60 sm:h-[480px]" />
          <div className="h-36 animate-pulse rounded-2xl bg-[#E4E1D8]/50 dark:bg-[#34453A]/50" />
        </div>

        <div className="h-96 animate-pulse rounded-2xl bg-[#E4E1D8]/60 dark:bg-[#34453A]/60" />
      </div>
    </section>
  );
}

export default function RoomDetailsPage({
  params,
}: RoomDetailsPageProps) {
  return (
    <main className="min-h-screen bg-[#F7F5EF] dark:bg-[#111A15]">
      <Suspense fallback={<RoomDetailsLoading />}>
        <RoomDetailsContent params={params} />
      </Suspense>
    </main>
  );
}
