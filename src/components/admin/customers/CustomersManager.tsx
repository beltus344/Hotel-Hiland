
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw, Search, AlertCircle } from "lucide-react";

import { getAllBookings } from "@/services/booking.service";

import type { Booking } from "@/types/booking";

import CustomerStats from "./CustomerStats";
import CustomerTable, { type CustomerRecord } from "./CustomerTable";
import Pagination from "@/components/shared/Pagination";

export default function CustomersManager() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const loadCustomers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllBookings();

      setBookings(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load customers."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function fetchInitialCustomers() {
      try {
        const data = await getAllBookings();
        if (!active) return;
        setBookings(data);
        setError("");
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load customers."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void fetchInitialCustomers();
    return () => {
      active = false;
    };
  }, []);

  // Create unique customer records using phone number
  const customers = useMemo(() => {
    const groups = new Map<string, CustomerRecord>();

    const sortedBookings = [...bookings].sort(
      (a, b) =>
        new Date(b.created_at).getTime() -
        new Date(a.created_at).getTime()
    );

    sortedBookings.forEach((booking) => {
      const phoneKey =
        booking.customer_phone.replace(/\D/g, "") ||
        booking.id;

      const existing = groups.get(phoneKey);

      if (existing) {
        existing.bookings.push(booking);
        existing.totalBookings += 1;

        if (booking.status === "CONFIRMED") {
          existing.confirmedBookings += 1;
        } else if (booking.status === "PENDING") {
          existing.pendingBookings += 1;
        } else if (booking.status === "CANCELLED") {
          existing.cancelledBookings += 1;
        }

        if (!existing.customer_email && booking.customer_email) {
          existing.customer_email = booking.customer_email;
        }
      } else {
        groups.set(phoneKey, {
          id: phoneKey,
          customer_name: booking.customer_name,
          customer_phone: booking.customer_phone,
          customer_email: booking.customer_email,
          totalBookings: 1,
          confirmedBookings:
            booking.status === "CONFIRMED" ? 1 : 0,
          pendingBookings:
            booking.status === "PENDING" ? 1 : 0,
          cancelledBookings:
            booking.status === "CANCELLED" ? 1 : 0,
          lastBookingAt: booking.created_at,
          bookings: [booking],
        });
      }
    });

    return Array.from(groups.values());
  }, [bookings]);

  const returningCustomers = customers.filter(
    (customer) => customer.totalBookings > 1
  ).length;

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "PENDING"
  ).length;

  const filteredCustomers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) return customers;

    return customers.filter(
      (customer) =>
        customer.customer_name.toLowerCase().includes(query) ||
        customer.customer_phone.toLowerCase().includes(query) ||
        customer.customer_email?.toLowerCase().includes(query)
    );
  }, [customers, searchQuery]);
  const totalPages = Math.ceil(filteredCustomers.length / pageSize);
  const page = Math.min(currentPage, Math.max(totalPages, 1));
  const visibleCustomers = filteredCustomers.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-6">
      {/* Summary */}
      <CustomerStats
        totalCustomers={customers.length}
        totalBookings={bookings.length}
        returningCustomers={returningCustomers}
        pendingBookings={pendingBookings}
      />

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950 px-4 py-3 text-sm text-red-700 dark:text-red-300"
        >
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      {/* Customer Toolbar */}
      <div className="overflow-hidden rounded-2xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] shadow-sm">
        <div className="flex flex-col gap-4 border-b border-[#E4E1D8] dark:border-[#34453A] bg-[#F7F5EF]/50 dark:bg-[#111A15]/50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-heading text-xl font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
              Customer Management
            </h2>

            <p className="mt-1 text-xs text-[#68736B] dark:text-[#A6B2A8]">
              Manage customer information and booking history.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadCustomers()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] px-4 py-2 text-xs font-semibold text-[#084C2B] dark:text-[#E7EFE9] transition hover:border-[#B8955A] disabled:opacity-50"
          >
            <RefreshCw
              size={14}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        <div className="p-4 sm:px-5">
          <div className="relative w-full sm:max-w-sm">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#68736B] dark:text-[#A6B2A8]"
            />

            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search name, phone or email..."
              className="w-full rounded-full border border-[#E4E1D8] dark:border-[#34453A] bg-[#F7F5EF]/60 dark:bg-[#111A15]/60 py-2.5 pl-10 pr-4 text-base text-[#202923] dark:text-[#F1F0E8] outline-none transition focus:border-[#B8955A] focus:bg-white dark:focus:bg-[#19251E] sm:text-sm"
            />
          </div>
        </div>
      </div>

      {/* Customers */}
      <CustomerTable
        customers={visibleCustomers}
        loading={loading}
      />
      <Pagination
        currentPage={page}
        pageSize={pageSize}
        totalItems={filteredCustomers.length}
        onPageChange={setCurrentPage}
      />
    </div>
  );
}
