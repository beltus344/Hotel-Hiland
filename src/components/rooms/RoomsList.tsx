"use client";

import { useState } from "react";
import {
  BedDouble,
  LayoutGrid,
  Snowflake,
  Wind,
  X,
} from "lucide-react";

import type { Room, RoomType } from "@/types/room";
import Pagination from "@/components/shared/Pagination";
import RoomCard from "./RoomCard";

interface RoomsListProps {
  rooms: Room[];
  hotelName: string;
}

type CategoryFilter = "ALL" | "AC" | "NON_AC";
type TypeFilter = "ALL" | RoomType;

const roomTypeOptions: { value: TypeFilter; label: string }[] = [
  { value: "ALL", label: "All Types" },
  { value: "STANDARD", label: "Standard" },
  { value: "DELUXE", label: "Deluxe" },
  { value: "SUPER_DELUXE", label: "Super Deluxe" },
  { value: "SUITE", label: "Suite" },
  { value: "DELUXE_AC", label: "Deluxe A.C." },
  { value: "EXECUTIVE_AC", label: "Executive A.C." },
  { value: "FAMILY_ROOM", label: "Family Room" },
  { value: "PREMIUM", label: "Premium" },
];

export default function RoomsList({ rooms, hotelName }: RoomsListProps) {
  const [categoryFilter, setCategoryFilter] =
    useState<CategoryFilter>("ALL");
  const [typeFilter, setTypeFilter] =
    useState<TypeFilter>("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 6;

  const acCount = rooms.filter(
    (room) => room.category === "AC"
  ).length;
  const nonAcCount = rooms.filter(
    (room) => room.category === "NON_AC"
  ).length;

  const filteredRooms = rooms.filter((room) => {
    const matchesCategory =
      categoryFilter === "ALL" || room.category === categoryFilter;
    const matchesType =
      typeFilter === "ALL" || room.room_type === typeFilter;
    return matchesCategory && matchesType;
  });
  const totalPages = Math.ceil(filteredRooms.length / pageSize);
  const page = Math.min(currentPage, Math.max(totalPages, 1));
  const visibleRooms = filteredRooms.slice((page - 1) * pageSize, page * pageSize);

  function changeCategory(value: CategoryFilter) {
    setCategoryFilter(value);
    setCurrentPage(1);
  }

  function changeType(value: TypeFilter) {
    setTypeFilter(value);
    setCurrentPage(1);
  }

  const hasActiveFilters =
    categoryFilter !== "ALL" || typeFilter !== "ALL";

  const getHeading = () => {
    if (typeFilter !== "ALL") {
      return (
        roomTypeOptions.find((option) => option.value === typeFilter)
          ?.label + " Rooms"
      );
    }
    if (categoryFilter === "AC") return "AC Rooms";
    if (categoryFilter === "NON_AC") return "Non-AC Rooms";
    return "All Rooms";
  };

  if (rooms.length === 0) {
    return (
      <section className="bg-[#F7F5EF] dark:bg-[#111A15] px-5 py-14">
        <div className="mx-auto max-w-md rounded-2xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] p-10 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#F7F5EF] dark:bg-[#111A15] text-[#B8955A]">
            <BedDouble size={26} />
          </div>
          <h2 className="font-heading text-2xl font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
            Rooms Coming Soon
          </h2>
          <p className="mt-2 font-sans text-sm leading-6 text-[#68736B] dark:text-[#A6B2A8]">
            Our comfortable rooms at {hotelName} will be listed here shortly.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-[#F7F5EF] dark:bg-[#111A15] px-5 pb-14 pt-6 sm:pb-16 sm:pt-8 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-5">
        {/* Compact Single-Row Header + Filters */}
        <div className="flex flex-col gap-4 border-b border-[#E4E1D8] dark:border-[#34453A] pb-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-heading text-2xl font-semibold text-[#084C2B] dark:text-[#E7EFE9] sm:text-3xl">
              {getHeading()}
            </h2>
            <p className="mt-0.5 font-sans text-xs text-[#68736B] dark:text-[#A6B2A8] sm:text-sm">
              Showing {filteredRooms.length}{" "}
              {filteredRooms.length === 1 ? "room" : "rooms"} available
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Category Pills */}
            <button
              type="button"
              onClick={() => changeCategory("ALL")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 font-sans text-xs font-semibold transition-all duration-200 ${
                categoryFilter === "ALL"
                  ? "bg-[#084C2B] text-white shadow-sm"
                  : "border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] text-[#202923] dark:text-[#F1F0E8] hover:border-[#B8955A] hover:text-[#084C2B] dark:hover:text-[#E7EFE9]"
              }`}
            >
              <LayoutGrid size={14} />
              All ({rooms.length})
            </button>

            <button
              type="button"
              onClick={() => changeCategory("AC")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 font-sans text-xs font-semibold transition-all duration-200 ${
                categoryFilter === "AC"
                  ? "bg-[#084C2B] text-white shadow-sm"
                  : "border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] text-[#202923] dark:text-[#F1F0E8] hover:border-[#B8955A] hover:text-[#084C2B] dark:hover:text-[#E7EFE9]"
              }`}
            >
              <Snowflake size={14} />
              AC ({acCount})
            </button>

            <button
              type="button"
              onClick={() => changeCategory("NON_AC")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 font-sans text-xs font-semibold transition-all duration-200 ${
                categoryFilter === "NON_AC"
                  ? "bg-[#084C2B] text-white shadow-sm"
                  : "border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] text-[#202923] dark:text-[#F1F0E8] hover:border-[#B8955A] hover:text-[#084C2B] dark:hover:text-[#E7EFE9]"
              }`}
            >
              <Wind size={14} />
              Non-AC ({nonAcCount})
            </button>

            {/* Subtle Divider on Desktop */}
            <span className="hidden h-6 w-px bg-[#E4E1D8] dark:bg-[#34453A] sm:block" />

            {/* Room Type Dropdown */}
            <div className="w-full sm:w-44">
              <label htmlFor="room-type-filter" className="sr-only">
                Filter by Room Type
              </label>
              <select
                id="room-type-filter"
                value={typeFilter}
                onChange={(event) => changeType(event.target.value as TypeFilter)}
                className="w-full rounded-full border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] px-4 py-2 font-sans text-xs font-semibold text-[#202923] dark:text-[#F1F0E8] outline-none transition focus:border-[#B8955A] focus:ring-2 focus:ring-[#B8955A]/20"
              >
                {roomTypeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Active Filter Chips (only shown when a filter is active) */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[#68736B] dark:text-[#A6B2A8]">
              Active:
            </span>
            {categoryFilter !== "ALL" && (
              <button
                type="button"
                onClick={() => changeCategory("ALL")}
                className="inline-flex items-center gap-1 rounded-full bg-[#E8EFE9] dark:bg-[#1B3023] px-2.5 py-1 text-xs font-semibold text-[#084C2B] dark:text-[#E7EFE9] hover:bg-[#d7e5da] dark:hover:bg-[#223D2D]"
              >
                {categoryFilter === "AC" ? "AC" : "Non-AC"}
                <X size={12} />
              </button>
            )}
            {typeFilter !== "ALL" && (
              <button
                type="button"
                onClick={() => changeType("ALL")}
                className="inline-flex items-center gap-1 rounded-full bg-[#F1EBDD] dark:bg-[#342D20] px-2.5 py-1 text-xs font-semibold text-[#8A6A35] dark:text-[#E2C18C] hover:bg-[#e7dec7] dark:hover:bg-[#403721]"
              >
                {
                  roomTypeOptions.find(
                    (option) => option.value === typeFilter
                  )?.label
                }
                <X size={12} />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                changeCategory("ALL");
                changeType("ALL");
              }}
              className="text-xs font-semibold text-[#084C2B] dark:text-[#E7EFE9] underline underline-offset-2 hover:text-[#B8955A]"
            >
              Clear all
            </button>
          </div>
        )}

        {/* Rooms Grid */}
        {filteredRooms.length === 0 ? (
          <div className="mx-auto max-w-md rounded-2xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] p-10 text-center shadow-sm">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#F7F5EF] dark:bg-[#111A15] text-[#B8955A]">
              <BedDouble size={23} />
            </div>
            <h3 className="font-heading text-xl font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
              No Rooms Found
            </h3>
            <p className="mt-2 font-sans text-sm text-[#68736B] dark:text-[#A6B2A8]">
              No rooms match your selected filters. Try changing the filters.
            </p>
            <button
              type="button"
              onClick={() => {
                changeCategory("ALL");
                changeType("ALL");
              }}
              className="mt-5 rounded-full bg-[#084C2B] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#0B6E3D]"
            >
              View All Rooms
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {visibleRooms.map((room) => (
              <RoomCard key={room.id} room={room} hotelName={hotelName} />
            ))}
          </div>
        )}
        <Pagination
          currentPage={page}
          pageSize={pageSize}
          totalItems={filteredRooms.length}
          onPageChange={setCurrentPage}
        />
      </div>
    </section>
  );
}
