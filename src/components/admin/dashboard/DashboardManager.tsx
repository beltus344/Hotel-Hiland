"use client";

import {
  startTransition,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { AlertCircle, X } from "lucide-react";

import DashboardActivity, {
  type DashboardCustomer,
} from "@/components/admin/dashboard/DashboardActivity";
import DashboardStats from "@/components/admin/dashboard/DashboardStats";
import { getAllBookings } from "@/services/booking.service";
import { getAllRooms } from "@/services/room.service";
import type { Booking } from "@/types/booking";
import type { Room } from "@/types/room";

export default function DashboardManager() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const [bookingData, roomData] = await Promise.all([
        getAllBookings(),
        getAllRooms(),
      ]);

      setBookings(bookingData);
      setRooms(roomData);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    startTransition(() => {
      void fetchDashboard(false);
    });
  }, [fetchDashboard]);

  const handleRefresh = useCallback(() => {
    if (loading || refreshing) return;
    setError("");
    void fetchDashboard(true);
  }, [loading, refreshing, fetchDashboard]);

  const customers = useMemo<DashboardCustomer[]>(() => {
    const latestByPhone = new Map<string, DashboardCustomer>();

    for (const booking of bookings) {
      const phoneKey = booking.customer_phone.replace(/\D/g, "");
      if (!phoneKey) continue;

      const current = latestByPhone.get(phoneKey);
      const currentTime = current
        ? new Date(current.latestBookingAt).getTime()
        : Number.NEGATIVE_INFINITY;
      const bookingTime = new Date(booking.created_at).getTime();

      if (!current || bookingTime > currentTime) {
        latestByPhone.set(phoneKey, {
          phoneKey,
          customer_name: booking.customer_name,
          customer_phone: booking.customer_phone,
          latestBookingAt: booking.created_at,
        });
      }
    }

    return [...latestByPhone.values()].sort(
      (a, b) =>
        new Date(b.latestBookingAt).getTime() -
        new Date(a.latestBookingAt).getTime()
    );
  }, [bookings]);

  const stats = useMemo(
    () => ({
      totalRooms: rooms.length,
      activeRooms: rooms.filter((room) => room.is_active).length,
      totalBookings: bookings.length,
      pendingBookings: bookings.filter((b) => b.status === "PENDING").length,
      confirmedBookings: bookings.filter((b) => b.status === "CONFIRMED").length,
    }),
    [rooms, bookings]
  );

  return (
    <div className="space-y-4">
      {error && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950 px-4 py-3 text-sm text-red-700 dark:text-red-300"
        >
          <AlertCircle size={17} className="shrink-0" />
          <span className="flex-1 break-words">{error}</span>
          <button
            type="button"
            aria-label="Dismiss error"
            onClick={() => setError("")}
            className="rounded-lg p-1 text-red-600 dark:text-red-400 transition hover:bg-red-100 dark:hover:bg-red-900"
          >
            <X size={15} />
          </button>
        </div>
      )}

      <DashboardActivity
        bookings={bookings}
        customers={customers}
        loading={loading}
        refreshing={refreshing}
        onRefresh={handleRefresh}
      >
        <DashboardStats
          totalRooms={stats.totalRooms}
          activeRooms={stats.activeRooms}
          totalBookings={stats.totalBookings}
          pendingBookings={stats.pendingBookings}
          confirmedBookings={stats.confirmedBookings}
          totalCustomers={customers.length}
          loading={loading}
        />
      </DashboardActivity>
    </div>
  );
}
