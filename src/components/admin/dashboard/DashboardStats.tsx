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
    color: "text-[#084C2B]",
    bg: "bg-[#F7F5EF]",
  },
  {
    key: "activeRooms",
    label: "Active Rooms",
    icon: DoorOpen,
    color: "text-[#0B6E3D]",
    bg: "bg-emerald-50",
  },
  {
    key: "totalBookings",
    label: "Total Bookings",
    icon: CalendarCheck,
    color: "text-[#8A6A35]",
    bg: "bg-[#B8955A]/15",
  },
  {
    key: "pendingBookings",
    label: "Pending Bookings",
    icon: Clock3,
    color: "text-amber-700",
    bg: "bg-amber-50",
  },
  {
    key: "confirmedBookings",
    label: "Confirmed Bookings",
    icon: CheckCircle2,
    color: "text-emerald-700",
    bg: "bg-emerald-50",
  },
  {
    key: "totalCustomers",
    label: "Total Customers",
    icon: Users,
    color: "text-[#084C2B]",
    bg: "bg-[#F7F5EF]",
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
            className="flex items-center gap-3.5 rounded-2xl border border-[#E4E1D8] bg-white p-4 shadow-sm transition-colors hover:border-[#B8955A]/60 sm:gap-4 sm:p-5"
          >
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}
            >
              <Icon size={20} strokeWidth={1.8} />
            </span>

            <div className="min-w-0">
              <h2 className="truncate text-[11px] font-semibold uppercase tracking-wider text-[#68736B]">
                {stat.label}
              </h2>

              {props.loading ? (
                <div
                  className="mt-1.5 h-7 w-12 animate-pulse rounded-md bg-[#F7F5EF]"
                  aria-label="Loading statistic"
                />
              ) : (
                <p className="mt-0.5 font-heading text-2xl font-semibold leading-tight text-[#084C2B] sm:text-3xl">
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
