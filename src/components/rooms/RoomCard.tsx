
import Link from "next/link";
import Image from "next/image";

import {
  ArrowRight,
  BedDouble,
  ImageOff,
  Snowflake,
  Users,
  Wind,
} from "lucide-react";

import type { Room } from "@/types/room";
import { isPublicSupabaseImage } from "@/lib/public-storage-image";

interface RoomCardProps {
  room: Room;
  hotelName: string;
}

export default function RoomCard({ room, hotelName }: RoomCardProps) {
  const image = room.images?.[0];
  const isAC = room.category === "AC";

  const roomType =
    room.room_type?.replaceAll("_", " ") || "Standard";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#B8955A]/60 hover:shadow-xl">

      {/* Room Image */}
      <div className="relative h-60 overflow-hidden bg-[#F7F5EF] dark:bg-[#111A15]">
        {image ? (
          <>
            <Image
              src={image}
              unoptimized={isPublicSupabaseImage(image)}
              alt={`${hotelName} Room ${room.room_number}`}
              width={640}
              height={240}
              sizes="(max-width: 768px) 100vw, 33vw"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
          </>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-[#68736B] dark:text-[#A6B2A8]">
            <ImageOff size={28} className="text-[#B8955A]/70" />

            <span className="font-sans text-xs font-medium">
              Room photo coming soon
            </span>
          </div>
        )}

        {/* Category Badge */}
        <span
          className={`absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full border border-white/25 px-3 py-1 font-sans text-[11px] font-semibold backdrop-blur-md ${
            isAC
              ? "bg-[#084C2B]/85 text-white"
              : "bg-white/90 dark:bg-[#19251E]/90 text-[#8A6D3B] dark:text-[#E2C18C]"
          }`}
        >
          {isAC ? <Snowflake size={12} /> : <Wind size={12} />}

          {isAC ? "AC Room" : "Non-AC Room"}
        </span>

        {/* Room Type Badge */}
        <span className="absolute bottom-3.5 left-3.5 rounded-full bg-white/95 dark:bg-[#19251E]/95 px-3 py-1 font-sans text-[11px] font-semibold text-[#084C2B] dark:text-[#E7EFE9] shadow-sm">
          {roomType}
        </span>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">

        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-sans text-[10px] font-bold uppercase tracking-[0.22em] text-[#B8955A]">
              {hotelName}
            </p>

            <h3 className="mt-0.5 font-heading text-2xl font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
              Room {room.room_number}
            </h3>
          </div>

          <div className="text-right">
            <p className="whitespace-nowrap font-heading text-2xl font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
              ₹{Number(room.price_per_night).toLocaleString("en-IN")}
            </p>

            <p className="font-sans text-[11px] text-[#68736B] dark:text-[#A6B2A8]">
              per night
            </p>
          </div>
        </div>

        <p className="mt-3 line-clamp-2 font-sans text-sm leading-6 text-[#68736B] dark:text-[#A6B2A8]">
          {room.description ||
            `Enjoy a comfortable and peaceful stay at ${hotelName}, Kolkata.`}
        </p>

        {/* Meta Information */}
        <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-[#E4E1D8] dark:border-[#34453A] pt-3.5 font-sans text-xs font-medium text-[#202923] dark:text-[#F1F0E8]">

          <span className="inline-flex items-center gap-1.5">
            <Users size={14} className="text-[#B8955A]" />
            {room.capacity} Guests
          </span>

          {room.bed_type && (
            <span className="inline-flex items-center gap-1.5">
              <BedDouble size={14} className="text-[#B8955A]" />
              {room.bed_type}
            </span>
          )}
        </div>

        {/* Additional Features */}
        <div className="mt-3 flex flex-wrap gap-2">

          {room.has_balcony && (
            <span className="rounded-full bg-[#F7F5EF] dark:bg-[#111A15] px-3 py-1 text-[11px] font-medium text-[#084C2B] dark:text-[#E7EFE9]">
              Balcony
            </span>
          )}

          {room.room_view && room.room_view !== "OTHER" && (
            <span className="rounded-full bg-[#F7F5EF] dark:bg-[#111A15] px-3 py-1 text-[11px] font-medium text-[#084C2B] dark:text-[#E7EFE9]">
              {room.room_view} View
            </span>
          )}

          {room.amenities?.slice(0, 3).map((amenity) => (
            <span
              key={amenity}
              className="rounded-full bg-[#F7F5EF] dark:bg-[#111A15] px-3 py-1 text-[11px] font-medium text-[#68736B] dark:text-[#A6B2A8]"
            >
              {amenity}
            </span>
          ))}

          {(room.amenities?.length ?? 0) > 3 && (
            <span className="rounded-full bg-[#F7F5EF] dark:bg-[#111A15] px-3 py-1 text-[11px] font-medium text-[#68736B] dark:text-[#A6B2A8]">
              +{room.amenities.length - 3} more
            </span>
          )}
        </div>

        {/* CTA */}
        <div className="mt-auto pt-5">
          <Link
            href={`/rooms/${room.id}`}
            className="group/btn flex w-full items-center justify-center gap-2 rounded-full bg-[#084C2B] px-5 py-2.5 font-sans text-xs font-semibold text-white shadow-sm transition-all duration-300 hover:bg-[#B8955A] sm:text-sm"
          >
            <span>View Room Details</span>

            <ArrowRight
              size={15}
              className="transition-transform duration-300 group-hover/btn:translate-x-1"
            />
          </Link>
        </div>
      </div>
    </article>
  );
}
