
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import {
    getAllBookings,
    updateBooking,
} from "@/services/booking.service";

import { getAllRooms } from "@/services/room.service";

import type { Booking, BookingStatus } from "@/types/booking";
import type { Room } from "@/types/room";

import BookingToolbar from "./BookingToolbar";
import BookingList from "./BookingList";
import Pagination from "@/components/shared/Pagination";

export interface BookingDraft {
    status: BookingStatus;
    roomId: string;
    adminNotes: string;
}

export type BookingFilter = BookingStatus | "ALL";

export default function BookingsManager() {
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [rooms, setRooms] = useState<Room[]>([]);
    const [drafts, setDrafts] = useState<Record<string, BookingDraft>>({});

    const [loading, setLoading] = useState(true);
    const [savingId, setSavingId] = useState<string | null>(null);
    const [expandedNotesId, setExpandedNotesId] = useState<string | null>(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [filter, setFilter] = useState<BookingFilter>("PENDING");
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;
    const [today, setToday] = useState("");

    useEffect(() => {
        const timer = window.setTimeout(() => {
            const now = new Date();
            const year = now.getFullYear();
            const month = String(now.getMonth() + 1).padStart(2, "0");
            const day = String(now.getDate()).padStart(2, "0");
            setToday(`${year}-${month}-${day}`);
        }, 0);

        return () => window.clearTimeout(timer);
    }, []);

    const applyBookingData = useCallback((bookingData: Booking[], roomData: Room[]) => {
        setBookings(bookingData);
        setRooms(roomData);

        const initialDrafts: Record<string, BookingDraft> = {};
        bookingData.forEach((booking) => {
            initialDrafts[booking.id] = {
                status: booking.status,
                roomId: booking.room_id ?? "",
                adminNotes: booking.admin_notes ?? "",
            };
        });
        setDrafts(initialDrafts);
    }, []);

    // Load bookings and rooms
    const loadBookings = useCallback(async (showLoader = true) => {
        try {
            if (showLoader) setLoading(true);

            setError("");

            const [bookingData, roomData] = await Promise.all([
                getAllBookings(),
                getAllRooms(),
            ]);

            applyBookingData(bookingData, roomData);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Unable to load bookings."
            );
        } finally {
            if (showLoader) setLoading(false);
        }
    }, [applyBookingData]);

    useEffect(() => {
        let active = true;

        async function fetchInitialBookings() {
            try {
                const [bookingData, roomData] = await Promise.all([
                    getAllBookings(),
                    getAllRooms(),
                ]);
                if (!active) return;
                applyBookingData(bookingData, roomData);
                setError("");
            } catch (err) {
                if (active) {
                    setError(
                        err instanceof Error ? err.message : "Unable to load bookings."
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        void fetchInitialBookings();
        return () => {
            active = false;
        };
    }, [applyBookingData]);

    // Room lookup
    const roomMap = useMemo(
        () => new Map(rooms.map((room) => [room.id, room])),
        [rooms]
    );

    // Booking counts
    const pendingCount = bookings.filter(
        (booking) => booking.status === "PENDING"
    ).length;

    const confirmedCount = bookings.filter(
        (booking) => booking.status === "CONFIRMED"
    ).length;

    const cancelledCount = bookings.filter(
        (booking) => booking.status === "CANCELLED"
    ).length;

    const filterCounts: Record<BookingFilter, number> = {
        ALL: bookings.length,
        PENDING: pendingCount,
        CONFIRMED: confirmedCount,
        CANCELLED: cancelledCount,
    };

    // Search and filters
    const filteredBookings = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        return bookings.filter((booking) => {
            const matchesStatus =
                filter === "ALL" || booking.status === filter;

            const room = booking.room_id
                ? roomMap.get(booking.room_id)
                : null;

            const bookingRef = `HH-${booking.id.slice(0, 8)}`.toLowerCase();

            const matchesSearch =
                !query ||
                booking.customer_name.toLowerCase().includes(query) ||
                booking.customer_phone.toLowerCase().includes(query) ||
                booking.id.toLowerCase().includes(query) ||
                bookingRef.includes(query) ||
                (room?.room_number.toLowerCase().includes(query) ?? false);

            return matchesStatus && matchesSearch;
        });
    }, [bookings, filter, searchQuery, roomMap]);
    const totalPages = Math.ceil(filteredBookings.length / pageSize);
    const page = Math.min(currentPage, Math.max(totalPages, 1));
    const visibleBookings = filteredBookings.slice((page - 1) * pageSize, page * pageSize);

    // Update local draft
    function updateDraft(
        bookingId: string,
        updates: Partial<BookingDraft>
    ) {
        setDrafts((previous) => ({
            ...previous,
            [bookingId]: {
                ...previous[bookingId],
                ...updates,
            },
        }));

        setSuccess("");
        setError("");
    }

    // Save booking changes
    async function saveBookingUpdate(
        booking: Booking,
        nextStatus: BookingStatus,
        nextRoomId: string,
        nextNotes: string
    ) {
        if (nextStatus === "CONFIRMED" && !nextRoomId) {
            setError(
                `Please assign a room before confirming booking for ${booking.customer_name}.`
            );
            return;
        }

        try {
            setSavingId(booking.id);
            setError("");
            setSuccess("");

            await updateBooking({
                bookingId: booking.id,
                status: nextStatus,
                roomId: nextRoomId || null,
                adminNotes: nextNotes,
            });

            setSuccess(
                `Booking for ${booking.customer_name} marked as ${nextStatus}.`
            );

            await loadBookings(false);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Unable to update booking."
            );
        } finally {
            setSavingId(null);
        }
    }

    // Normal save
    async function handleSave(booking: Booking) {
        const draft = drafts[booking.id];

        if (!draft) return;

        await saveBookingUpdate(
            booking,
            draft.status,
            draft.roomId,
            draft.adminNotes
        );
    }

    // Quick confirm / cancel
    async function handleQuickStatus(
        booking: Booking,
        status: BookingStatus
    ) {
        const draft = drafts[booking.id];

        if (!draft) return;

        await saveBookingUpdate(
            booking,
            status,
            draft.roomId,
            draft.adminNotes
        );
    }

    function handleToggleNotes(bookingId: string) {
        setExpandedNotesId((current) =>
            current === bookingId ? null : bookingId
        );
    }

    return (
        <div className="space-y-5">
            <BookingToolbar
                total={bookings.length}
                pending={pendingCount}
                confirmed={confirmedCount}
                cancelled={cancelledCount}
                filter={filter}
                filterCounts={filterCounts}
                searchQuery={searchQuery}
                loading={loading}
                error={error}
                success={success}
                onFilterChange={(value) => {
                    setFilter(value);
                    setCurrentPage(1);
                }}
                onSearchChange={(value) => {
                    setSearchQuery(value);
                    setCurrentPage(1);
                }}
                onRefresh={() => void loadBookings()}
                onDismissError={() => setError("")}
                onDismissSuccess={() => setSuccess("")}
            />

            <BookingList
                bookings={visibleBookings}
                totalBookings={bookings.length}
                rooms={rooms}
                drafts={drafts}
                loading={loading}
                savingId={savingId}
                today={today}
                expandedNotesId={expandedNotesId}
                onDraftChange={updateDraft}
                onSave={(booking) => void handleSave(booking)}
                onQuickStatus={(booking, status) =>
                    void handleQuickStatus(booking, status)
                }
                onToggleNotes={handleToggleNotes}
            />
            <Pagination
                currentPage={page}
                pageSize={pageSize}
                totalItems={filteredBookings.length}
                onPageChange={setCurrentPage}
            />
        </div>
    );
}
