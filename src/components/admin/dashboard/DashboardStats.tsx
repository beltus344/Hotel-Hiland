"use client";

import {
  BedDouble,
  CalendarCheck,
  CheckCircle2,
  Clock3,
  DoorOpen,
  Users,
} from "lucide-react";

interface DashboardStatsProps {
  totalRooms: number;
  activeRooms: number;
  totalBookings: number;
  pendingBookings: number;
  confirmedBookings: number;
  totalCustomers: number;
  loading: boolean;
}

const statMeta = [
  {
    key: "totalRooms",
    label: "Total Rooms",
    icon: BedDouble,
    color: "text-[#084C2B] dark:text-[#E7EFE9]",
    bg: "bg-[#F7F5EF] dark:bg-[#111A15]",
  },
  {
    key: "activeRooms",
    label: "Active Rooms",
    icon: DoorOpen,
    color: "text-[#0B6E3D] dark:text-[#80C99A]",
    bg: "bg-emerald-50 dark:bg-emerald-950",
  },
  {
    key: "totalBookings",
    label: "Total Bookings",
    icon: CalendarCheck,
    color: "text-[#8A6A35] dark:text-[#E2C18C]",
    bg: "bg-[#B8955A]/15",
  },
  {
    key: "pendingBookings",
    label: "Pending Bookings",
    icon: Clock3,
    color: "text-amber-700 dark:text-amber-300",
    bg: "bg-amber-50 dark:bg-amber-950",
  },
  {
    key: "confirmedBookings",
    label: "Confirmed Bookings",
    icon: CheckCircle2,
    color: "text-emerald-700 dark:text-emerald-300",
    bg: "bg-emerald-50 dark:bg-emerald-950",
  },
  {
    key: "totalCustomers",
    label: "Total Customers",
    icon: Users,
    color: "text-[#084C2B] dark:text-[#E7EFE9]",
    bg: "bg-[#F7F5EF] dark:bg-[#111A15]",
  },
] as const;

export default function DashboardStats(props: DashboardStatsProps) {
  const values: Record<(typeof statMeta)[number]["key"], number> = {
    totalRooms: props.totalRooms,
    activeRooms: props.activeRooms,
    totalBookings: props.totalBookings,
    pendingBookings: props.pendingBookings,
    confirmedBookings: props.confirmedBookings,
    totalCustomers: props.totalCustomers,
  };

  return (
    <section
      aria-label="Hotel summary"
      className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3"
    >
      {statMeta.map((stat) => {
        const Icon = stat.icon;

        return (
          <article
            key={stat.key}
            className="flex items-center gap-3.5 rounded-2xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] p-4 shadow-sm transition-colors hover:border-[#B8955A]/60 sm:gap-4 sm:p-5"
          >
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}
            >
              <Icon size={20} strokeWidth={1.8} />
            </span>

            <div className="min-w-0">
              <h2 className="truncate text-[11px] font-semibold uppercase tracking-wider text-[#68736B] dark:text-[#A6B2A8]">
                {stat.label}
              </h2>

              {props.loading ? (
                <div
                  className="mt-1.5 h-7 w-12 animate-pulse rounded-md bg-[#F7F5EF] dark:bg-[#111A15]"
                  aria-label="Loading statistic"
                />
              ) : (
                <p className="mt-0.5 font-heading text-2xl font-semibold leading-tight text-[#084C2B] dark:text-[#E7EFE9] sm:text-3xl">
                  {values[stat.key]}
                </p>
              )}
            </div>
          </article>
        );
      })}
    </section>
  );
}
