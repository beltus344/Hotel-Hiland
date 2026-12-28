"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowRight,
  BedDouble,
  CalendarCheck,
  CalendarDays,
  ExternalLink,
  Home,
  Images,
  Inbox,
  Loader2,
  MessageCircle,
  Phone,
  RefreshCw,
  UserRound,
  Users,
} from "lucide-react";

import type { Booking, BookingStatus } from "@/types/booking";

export interface DashboardCustomer {
  phoneKey: string;
  customer_name: string;
  customer_phone: string;
  latestBookingAt: string;
}

interface DashboardActivityProps {
  bookings: Booking[];
  customers: DashboardCustomer[];
  loading: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  children?: ReactNode;
}

const quickActions = [
  { label: "Home Page", href: "/admin/home", icon: Home },
  { label: "Rooms", href: "/admin/rooms", icon: BedDouble },
  { label: "Gallery", href: "/admin/gallery", icon: Images },
  { label: "Bookings", href: "/admin/bookings", icon: CalendarCheck },
];

const statusStyles: Record<BookingStatus, string> = {
  PENDING: "bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 ring-amber-200",
  CONFIRMED: "bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 ring-emerald-200 dark:ring-emerald-800",
  CANCELLED: "bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300 ring-red-200",
};

const statusDots: Record<BookingStatus, string> = {
  PENDING: "bg-amber-500",
  CONFIRMED: "bg-emerald-600",
  CANCELLED: "bg-red-500",
};

function formatDate(value: string) {
  if (!value) return "—";
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getNightCount(checkIn: string, checkOut: string) {
  const start = new Date(`${checkIn.slice(0, 10)}T00:00:00`).getTime();
  const end = new Date(`${checkOut.slice(0, 10)}T00:00:00`).getTime();
  if (Number.isNaN(start) || Number.isNaN(end)) return 0;
  const diff = Math.round((end - start) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 0;
}

function getBookingRef(id: string) {
  return `HH-${id.slice(0, 8).toUpperCase()}`;
}

function getWhatsAppUrl(name: string, phone: string) {
  const digits = phone.replace(/\D/g, "");
  const formatted = digits.length === 10 ? `91${digits}` : digits;
  const message = encodeURIComponent(
    `Hello ${name}, thank you for choosing Hotel Hiland. How can we assist you?`
  );
  return `https://wa.me/${formatted}?text=${message}`;
}

export default function DashboardActivity({
  bookings,
  customers,
  loading,
  refreshing = false,
  onRefresh,
  children,
}: DashboardActivityProps) {
  return (
    <div className="space-y-5">
      {/* Clean Single-Row Top Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B8955A]">
            Hotel Hiland · Kolkata
          </p>
          <h2 className="mt-0.5 font-heading text-2xl font-semibold text-[#084C2B] dark:text-[#E7EFE9] sm:text-3xl">
            Overview
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading || refreshing}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] px-3.5 py-2 text-xs font-semibold text-[#084C2B] dark:text-[#E7EFE9] shadow-sm transition hover:border-[#B8955A] hover:bg-[#F7F5EF] dark:hover:bg-[#111A15] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {refreshing || loading ? (
                <Loader2 size={14} className="animate-spin text-[#B8955A]" />
              ) : (
                <RefreshCw size={14} />
              )}
              <span>{refreshing ? "Refreshing..." : "Refresh"}</span>
            </button>
          )}

          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#084C2B] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0B6E3D]"
          >
            <span>Live Website</span>
            <ExternalLink size={13} className="text-[#E2C18C]" />
          </Link>
        </div>
      </div>

      {/* Simple Clean Quick Actions Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] px-4 py-3 shadow-sm sm:px-5">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#68736B] dark:text-[#A6B2A8]">
          Quick Actions
        </span>

        <div className="flex flex-wrap items-center gap-2">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.href}
                href={action.href}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E1D8] dark:border-[#34453A] bg-[#F7F5EF]/70 dark:bg-[#111A15]/70 px-3 py-1.5 text-xs font-medium text-[#084C2B] dark:text-[#E7EFE9] transition hover:border-[#B8955A] hover:bg-[#084C2B] hover:text-white"
              >
                <Icon size={13} />
                <span>{action.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Stat Cards Slot */}
      {children}

      {/* Recent Activity Grid */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Recent Bookings */}
        <section
          className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] shadow-sm"
          aria-labelledby="recent-bookings-title"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#E4E1D8] dark:border-[#34453A] px-5 py-3.5">
            <h3
              id="recent-bookings-title"
              className="font-heading text-lg font-semibold text-[#084C2B] dark:text-[#E7EFE9]"
            >
              Recent Bookings
            </h3>
            <Link
              href="/admin/bookings"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#0B6E3D] dark:text-[#80C99A] transition hover:text-[#B8955A]"
            >
              View All
              <ArrowRight size={13} />
            </Link>
          </div>

          {loading ? (
            <div className="flex flex-1 items-center justify-center gap-2 py-12 text-sm text-[#68736B] dark:text-[#A6B2A8]">
              <Loader2 size={17} className="animate-spin text-[#B8955A]" />
              <span>Loading bookings...</span>
            </div>
          ) : bookings.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center px-4 py-12 text-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F7F5EF] dark:bg-[#111A15] text-[#B8955A]">
                <Inbox size={20} />
              </span>
              <p className="mt-3 text-sm font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
                No bookings yet
              </p>
              <p className="mt-1 text-xs text-[#68736B] dark:text-[#A6B2A8]">
                New booking records will appear here.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#E4E1D8]">
              {bookings.slice(0, 5).map((booking) => {
                const nights = getNightCount(booking.check_in, booking.check_out);

                return (
                  <li
                    key={booking.id}
                    className="space-y-2 px-5 py-3.5 transition-colors hover:bg-[#F7F5EF]/45 dark:hover:bg-[#111A15]/45"
                  >
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <p className="truncate text-sm font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
                            {booking.customer_name}
                          </p>
                          <span className="font-mono text-[10px] text-[#68736B] dark:text-[#A6B2A8]">
                            {getBookingRef(booking.id)}
                          </span>
                        </div>

                        <div className="mt-1 flex items-center gap-2">
                          <a
                            href={`tel:${booking.customer_phone}`}
                            className="inline-flex min-w-0 items-center gap-1 text-xs text-[#68736B] dark:text-[#A6B2A8] hover:text-[#0B6E3D] dark:hover:text-[#80C99A]"
                          >
                            <Phone size={11} className="shrink-0" />
                            <span className="truncate">
                              {booking.customer_phone}
                            </span>
                          </a>

                          <a
                            href={getWhatsAppUrl(
                              booking.customer_name,
                              booking.customer_phone
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Message ${booking.customer_name} on WhatsApp`}
                            className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 transition hover:bg-emerald-600 hover:text-white"
                          >
                            <MessageCircle size={11} />
                          </a>
                        </div>
                      </div>

                      <span
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold ring-1 ${
                          statusStyles[booking.status]
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            statusDots[booking.status]
                          }`}
                        />
                        {booking.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#68736B] dark:text-[#A6B2A8]">
                      <CalendarDays size={13} className="shrink-0 text-[#B8955A]" />
                      <span>
                        {formatDate(booking.check_in)} –{" "}
                        {formatDate(booking.check_out)}
                      </span>
                      {nights > 0 && (
                        <span className="rounded-full bg-[#F7F5EF] dark:bg-[#111A15] px-2 py-0.5 text-[10px] font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
                          {nights}N
                        </span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Recent Customers */}
        <section
          className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] shadow-sm"
          aria-labelledby="recent-customers-title"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#E4E1D8] dark:border-[#34453A] px-5 py-3.5">
            <h3
              id="recent-customers-title"
              className="font-heading text-lg font-semibold text-[#084C2B] dark:text-[#E7EFE9]"
            >
              Recent Customers
            </h3>
            <Link
              href="/admin/customers"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#0B6E3D] dark:text-[#80C99A] transition hover:text-[#B8955A]"
            >
              View All
              <ArrowRight size={13} />
            </Link>
          </div>

          {loading ? (
            <div className="flex flex-1 items-center justify-center gap-2 py-12 text-sm text-[#68736B] dark:text-[#A6B2A8]">
              <Loader2 size={17} className="animate-spin text-[#B8955A]" />
              <span>Loading customers...</span>
            </div>
          ) : customers.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center px-4 py-12 text-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F7F5EF] dark:bg-[#111A15] text-[#B8955A]">
                <Users size={20} />
              </span>
              <p className="mt-3 text-sm font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
                No customers yet
              </p>
              <p className="mt-1 text-xs text-[#68736B] dark:text-[#A6B2A8]">
                Customers will appear after a booking is recorded.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#E4E1D8]">
              {customers.slice(0, 5).map((customer) => (
                <li
                  key={customer.phoneKey}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-[#F7F5EF]/45 dark:hover:bg-[#111A15]/45"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#084C2B]/8 text-[#084C2B] dark:text-[#E7EFE9]">
                      <UserRound size={16} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
                        {customer.customer_name}
                      </p>

                      <div className="mt-0.5 flex items-center gap-2">
                        <a
                          href={`tel:${customer.customer_phone}`}
                          className="inline-flex min-w-0 items-center gap-1 text-xs text-[#68736B] dark:text-[#A6B2A8] hover:text-[#0B6E3D] dark:hover:text-[#80C99A]"
                        >
                          <Phone size={11} className="shrink-0" />
                          <span className="truncate">
                            {customer.customer_phone}
                          </span>
                        </a>

                        <a
                          href={getWhatsAppUrl(
                            customer.customer_name,
                            customer.customer_phone
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Message ${customer.customer_name} on WhatsApp`}
                          className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 transition hover:bg-emerald-600 hover:text-white"
                        >
                          <MessageCircle size={11} />
                        </a>
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-[#68736B] dark:text-[#A6B2A8]">
                      Latest Stay
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-[#202923] dark:text-[#F1F0E8]">
                      {formatDate(customer.latestBookingAt)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
