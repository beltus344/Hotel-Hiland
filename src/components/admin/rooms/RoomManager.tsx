"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  AlertCircle,
  AlertTriangle,
  BedDouble,
  CheckCircle2,
  Loader2,
  Pencil,
  Plus,
  Power,
  RefreshCw,
  Search,
  Snowflake,
  Trash2,
  Users,
  Wind,
  X,
} from "lucide-react";

import RoomForm from "./RoomForm";
import RoomEditForm from "./RoomEditForm";
import { isPublicSupabaseImage } from "@/lib/public-storage-image";

import {
  getAllRooms,
  updateRoom,
  deleteRoom,
} from "@/services/room.service";

import type { Room } from "@/types/room";
import Pagination from "@/components/shared/Pagination";

export default function RoomManager() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [roomToDelete, setRoomToDelete] = useState<Room | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"ALL" | "AC" | "NON_AC">("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadRooms = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllRooms();
      setRooms(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load rooms."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function fetchInitialRooms() {
      try {
        const data = await getAllRooms();
        if (!active) return;
        setRooms(data);
        setError("");
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load rooms."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void fetchInitialRooms();
    return () => {
      active = false;
    };
  }, []);

  async function handleStatusChange(room: Room) {
    try {
      setUpdatingId(room.id);
      setError("");
      setSuccess("");

      await updateRoom(room.id, {
        is_active: !room.is_active,
      });

      setSuccess(
        room.is_active
          ? `Room #${room.room_number} deactivated successfully.`
          : `Room #${room.room_number} activated successfully.`
      );

      await loadRooms();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update room."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleDeleteRoom() {
    if (!roomToDelete) return;

    const selectedRoom = roomToDelete;

    try {
      setDeletingId(selectedRoom.id);
      setError("");
      setSuccess("");

      await deleteRoom(selectedRoom.id);

      setSuccess(
        `Room #${selectedRoom.room_number} deleted successfully.`
      );

      setRoomToDelete(null);

      await loadRooms();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete room. Check whether it has related booking records."
      );
    } finally {
      setDeletingId(null);
    }
  }

  function handleAddSuccess() {
    setShowForm(false);
    setSuccess("Room added successfully.");
    void loadRooms();
  }

  function handleEditSuccess() {
    setEditingRoom(null);
    setSuccess("Room updated successfully.");
    void loadRooms();
  }

  const acRooms = rooms.filter((room) => room.category === "AC").length;
  const nonAcRooms = rooms.filter((room) => room.category === "NON_AC").length;
  const activeRooms = rooms.filter((room) => room.is_active).length;
  const inactiveRooms = rooms.length - activeRooms;

  const filteredRooms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return rooms.filter((room) => {
      const matchesCategory =
        categoryFilter === "ALL" || room.category === categoryFilter;

      const matchesSearch =
        !q ||
        room.room_number.toLowerCase().includes(q) ||
        (room.room_type?.toLowerCase().replaceAll("_", " ") ?? "").includes(q);

      return matchesCategory && matchesSearch;
    });
  }, [rooms, searchQuery, categoryFilter]);
  const totalPages = Math.ceil(filteredRooms.length / pageSize);
  const page = Math.min(currentPage, Math.max(totalPages, 1));
  const visibleRooms = filteredRooms.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-6">
      {/* Add Room Form */}
      {showForm && !editingRoom && (
        <RoomForm
          onSuccess={handleAddSuccess}
          onCancel={() => setShowForm(false)}
        />
      )}

      {/* Edit Room Form */}
      {editingRoom && (
        <RoomEditForm
          room={editingRoom}
          onSuccess={handleEditSuccess}
          onCancel={() => setEditingRoom(null)}
        />
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="group relative overflow-hidden rounded-2xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#B8955A]/50 hover:shadow-md">
          <div className="absolute inset-x-0 top-0 h-0.5 bg-[#084C2B]/80" />
          <div className="flex items-center justify-between">
            <p className="font-sans text-[11px] font-bold uppercase tracking-wider text-[#68736B] dark:text-[#A6B2A8]">
              Total Rooms
            </p>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F7F5EF] dark:bg-[#111A15] text-[#084C2B] dark:text-[#E7EFE9] transition-colors group-hover:bg-[#084C2B] group-hover:text-white">
              <BedDouble size={18} />
            </div>
          </div>
          <p className="mt-3 font-heading text-3xl font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
            {rooms.length}
          </p>
          <p className="mt-1 font-sans text-xs text-[#68736B] dark:text-[#A6B2A8]">
            Complete inventory
          </p>
        </div>

        <div className="group relative overflow-hidden rounded-2xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#B8955A]/50 hover:shadow-md">
          <div className="absolute inset-x-0 top-0 h-0.5 bg-[#0B6E3D]" />
          <div className="flex items-center justify-between">
            <p className="font-sans text-[11px] font-bold uppercase tracking-wider text-[#68736B] dark:text-[#A6B2A8]">
              AC Rooms
            </p>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#084C2B]/5 text-[#0B6E3D] dark:text-[#80C99A] transition-colors group-hover:bg-[#0B6E3D] group-hover:text-white">
              <Snowflake size={18} />
            </div>
          </div>
          <p className="mt-3 font-heading text-3xl font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
            {acRooms}
          </p>
          <p className="mt-1 font-sans text-xs text-[#68736B] dark:text-[#A6B2A8]">
            Air conditioned
          </p>
        </div>

        <div className="group relative overflow-hidden rounded-2xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#B8955A]/50 hover:shadow-md">
          <div className="absolute inset-x-0 top-0 h-0.5 bg-[#B8955A]" />
          <div className="flex items-center justify-between">
            <p className="font-sans text-[11px] font-bold uppercase tracking-wider text-[#68736B] dark:text-[#A6B2A8]">
              Non-AC Rooms
            </p>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B8955A]/10 text-[#B8955A] transition-colors group-hover:bg-[#B8955A] group-hover:text-white">
              <Wind size={18} />
            </div>
          </div>
          <p className="mt-3 font-heading text-3xl font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
            {nonAcRooms}
          </p>
          <p className="mt-1 font-sans text-xs text-[#68736B] dark:text-[#A6B2A8]">
            Standard comfort
          </p>
        </div>

        <div className="group relative overflow-hidden rounded-2xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#B8955A]/50 hover:shadow-md">
          <div className="absolute inset-x-0 top-0 h-0.5 bg-emerald-600" />
          <div className="flex items-center justify-between">
            <p className="font-sans text-[11px] font-bold uppercase tracking-wider text-[#68736B] dark:text-[#A6B2A8]">
              Active Rooms
            </p>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 transition-colors group-hover:bg-emerald-600 group-hover:text-white">
              <CheckCircle2 size={18} />
            </div>
          </div>
          <p className="mt-3 font-heading text-3xl font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
            {activeRooms}
          </p>
          <p className="mt-1 font-sans text-xs text-[#68736B] dark:text-[#A6B2A8]">
            {inactiveRooms} inactive
          </p>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950 px-4 py-3 text-xs font-medium text-red-700 dark:text-red-300 shadow-sm sm:text-sm"
        >
          <AlertCircle size={16} className="shrink-0" />
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            className="ml-auto text-red-500 dark:text-red-300 transition-colors hover:text-red-700 dark:hover:text-red-300"
            aria-label="Dismiss error"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Success Alert */}
      {success && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950 px-4 py-3 text-xs font-medium text-emerald-800 dark:text-emerald-300 shadow-sm sm:text-sm"
        >
          <CheckCircle2 size={16} className="shrink-0" />
          <span>{success}</span>
          <button
            type="button"
            onClick={() => setSuccess("")}
            className="ml-auto text-emerald-600 dark:text-emerald-300 transition-colors hover:text-emerald-800 dark:hover:text-emerald-300"
            aria-label="Dismiss success message"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Room List */}
      <div className="overflow-hidden rounded-2xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] shadow-sm">
        {/* Header & Actions */}
        <div className="flex flex-col gap-4 border-b border-[#E4E1D8] dark:border-[#34453A] bg-[#F7F5EF]/50 dark:bg-[#111A15]/50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-heading text-xl font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
              All Rooms
            </h2>
            <p className="mt-0.5 font-sans text-xs text-[#68736B] dark:text-[#A6B2A8]">
              Manage your hotel room inventory, pricing, and availability.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void loadRooms()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] px-4 py-2 font-sans text-xs font-semibold text-[#084C2B] dark:text-[#E7EFE9] transition-colors hover:border-[#B8955A] hover:bg-[#F7F5EF] dark:hover:bg-[#111A15] disabled:opacity-50"
            >
              <RefreshCw
                size={14}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              type="button"
              onClick={() => {
                setEditingRoom(null);
                setShowForm((prev) => !prev);
              }}
              className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2 font-sans text-xs font-semibold shadow-sm transition-all ${
                showForm
                  ? "border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] text-[#202923] dark:text-[#F1F0E8] hover:border-[#084C2B] dark:hover:border-[#3F7354]"
                  : "bg-[#084C2B] text-white hover:bg-[#B8955A]"
              }`}
            >
              {showForm ? <X size={14} /> : <Plus size={14} />}
              {showForm ? "Close Form" : "Add Room"}
            </button>
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        {!loading && rooms.length > 0 && (
          <div className="flex flex-col gap-3 border-b border-[#E4E1D8] dark:border-[#34453A] px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xs">
              <Search
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#68736B] dark:text-[#A6B2A8]"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search room no. or type..."
                className="w-full rounded-full border border-[#E4E1D8] dark:border-[#34453A] bg-[#F7F5EF]/60 dark:bg-[#111A15]/60 py-2 pl-9 pr-4 font-sans text-xs text-[#202923] dark:text-[#F1F0E8] outline-none transition-colors focus:border-[#B8955A] focus:bg-white dark:focus:bg-[#19251E] sm:text-sm"
              />
            </div>

            <div className="flex items-center gap-1.5">
              {(["ALL", "AC", "NON_AC"] as const).map((cat) => {
                const active = categoryFilter === cat;
                const label =
                  cat === "ALL" ? "All" : cat === "AC" ? "AC" : "Non-AC";
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategoryFilter(cat);
                      setCurrentPage(1);
                    }}
                    className={`rounded-full px-3.5 py-1.5 font-sans text-xs font-semibold transition-colors ${
                      active
                        ? "bg-[#084C2B] text-white shadow-sm"
                        : "border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] text-[#68736B] dark:text-[#A6B2A8] hover:border-[#B8955A] hover:text-[#084C2B] dark:hover:text-[#E7EFE9]"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center gap-2.5 p-14 text-center text-sm text-[#68736B] dark:text-[#A6B2A8]">
            <Loader2 size={24} className="animate-spin text-[#B8955A]" />
            <span>Loading rooms...</span>
          </div>
        ) : rooms.length === 0 ? (
          <div className="p-14 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F7F5EF] dark:bg-[#111A15] text-[#B8955A]">
              <BedDouble size={26} />
            </div>
            <p className="font-heading text-xl font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
              No rooms added yet
            </p>
            <p className="mt-1 font-sans text-sm text-[#68736B] dark:text-[#A6B2A8]">
              Click <span className="font-semibold text-[#084C2B] dark:text-[#E7EFE9]">Add Room</span> above to create your first room.
            </p>
          </div>
        ) : filteredRooms.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-heading text-lg font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
              No matching rooms found
            </p>
            <p className="mt-1 font-sans text-xs text-[#68736B] dark:text-[#A6B2A8] sm:text-sm">
              Try clearing your search or switching the category filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left font-sans text-sm">
              <thead className="border-b border-[#E4E1D8] dark:border-[#34453A] bg-[#F7F5EF] dark:bg-[#111A15] text-[11px] font-bold uppercase tracking-wider text-[#68736B] dark:text-[#A6B2A8]">
                <tr>
                  <th className="px-5 py-3.5">Room</th>
                  <th className="px-5 py-3.5">Room Type</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Price / Night</th>
                  <th className="px-5 py-3.5">Capacity</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E4E1D8]/80">
                {visibleRooms.map((room) => {
                  const isUpdating = updatingId === room.id;
                  const isDeleting = deletingId === room.id;
                  const coverImage = room.images?.[0];

                  return (
                    <tr
                      key={room.id}
                      className="transition-colors hover:bg-[#F7F5EF]/60 dark:hover:bg-[#111A15]/60"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#E4E1D8] dark:border-[#34453A] bg-[#F7F5EF] dark:bg-[#111A15] text-[#B8955A]">
                            {coverImage ? (
                              <Image
                                src={coverImage}
                                unoptimized={isPublicSupabaseImage(coverImage)}
                                alt={`Room ${room.room_number}`}
                                width={56}
                                height={44}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <BedDouble size={18} />
                            )}
                          </div>
                          <div>
                            <p className="font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
                              #{room.room_number}
                            </p>
                            {room.bed_type && (
                              <p className="text-[11px] capitalize text-[#68736B] dark:text-[#A6B2A8]">
                                {room.bed_type.toLowerCase()} bed
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-3.5 font-medium text-[#202923] dark:text-[#F1F0E8]">
                        {room.room_type?.replaceAll("_", " ") || "Standard"}
                      </td>

                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                            room.category === "AC"
                              ? "bg-[#084C2B]/10 text-[#084C2B] dark:text-[#E7EFE9]"
                              : "bg-[#B8955A]/15 text-[#8A6D3B] dark:text-[#E2C18C]"
                          }`}
                        >
                          {room.category === "AC" ? (
                            <Snowflake size={12} />
                          ) : (
                            <Wind size={12} />
                          )}
                          {room.category === "AC" ? "AC" : "Non-AC"}
                        </span>
                      </td>

                      <td className="px-5 py-3.5 font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
                        ₹{Number(room.price_per_night).toLocaleString("en-IN")}
                      </td>

                      <td className="px-5 py-3.5 text-[#68736B] dark:text-[#A6B2A8]">
                        <span className="inline-flex items-center gap-1.5">
                          <Users size={14} className="text-[#B8955A]" />
                          {room.capacity} Guests
                        </span>
                      </td>

                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                            room.is_active
                              ? "bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-200/70 dark:ring-emerald-800/70"
                              : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 ring-1 ring-gray-200 dark:ring-gray-700"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              room.is_active
                                ? "bg-emerald-600"
                                : "bg-gray-400"
                            }`}
                          />
                          {room.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          {/* Edit */}
                          <button
                            type="button"
                            title="Edit room"
                            aria-label={`Edit room ${room.room_number}`}
                            disabled={isUpdating || isDeleting}
                            onClick={() => {
                              setShowForm(false);
                              setEditingRoom(room);
                              setError("");
                              setSuccess("");
                            }}
                            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] text-[#084C2B] dark:text-[#E7EFE9] transition-colors hover:border-[#B8955A] hover:bg-[#F7F5EF] dark:hover:bg-[#111A15] disabled:opacity-50"
                          >
                            <Pencil size={15} />
                          </button>

                          {/* Activate / Deactivate */}
                          <button
                            type="button"
                            title={room.is_active ? "Deactivate room" : "Activate room"}
                            aria-label={
                              room.is_active
                                ? `Deactivate room ${room.room_number}`
                                : `Activate room ${room.room_number}`
                            }
                            disabled={isUpdating || isDeleting}
                            onClick={() => void handleStatusChange(room)}
                            className={`flex h-9 w-9 items-center justify-center rounded-full border bg-white dark:bg-[#19251E] transition-colors disabled:opacity-50 ${
                              room.is_active
                                ? "border-[#E4E1D8] dark:border-[#34453A] text-[#B8955A] hover:border-[#B8955A] hover:bg-[#B8955A]/10"
                                : "border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950"
                            }`}
                          >
                            {isUpdating ? (
                              <Loader2 size={15} className="animate-spin" />
                            ) : (
                              <Power size={15} />
                            )}
                          </button>

                          {/* Delete */}
                          <button
                            type="button"
                            title="Delete room"
                            aria-label={`Delete room ${room.room_number}`}
                            disabled={isUpdating || isDeleting}
                            onClick={() => setRoomToDelete(room)}
                            className="flex h-9 w-9 items-center justify-center rounded-full border border-red-200 dark:border-red-900 bg-white dark:bg-[#19251E] text-red-600 dark:text-red-400 transition-colors hover:bg-red-50 dark:hover:bg-red-950 disabled:opacity-50"
                          >
                            {isDeleting ? (
                              <Loader2 size={15} className="animate-spin" />
                            ) : (
                              <Trash2 size={15} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {totalPages > 1 && <div className="p-4 sm:px-5">
          <Pagination
            currentPage={page}
            pageSize={pageSize}
            totalItems={filteredRooms.length}
            onPageChange={setCurrentPage}
          />
        </div>}
      </div>

      {/* Delete Confirmation Modal */}
      {roomToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              deletingId === null
            ) {
              setRoomToDelete(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-room-title"
            className="w-full max-w-md overflow-hidden rounded-2xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] shadow-2xl"
          >
            <div className="h-1 w-full bg-red-600" />
            <div className="p-6">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400">
                <AlertTriangle size={24} />
              </div>

              <h3
                id="delete-room-title"
                className="font-heading text-xl font-semibold text-[#084C2B] dark:text-[#E7EFE9]"
              >
                Delete Room?
              </h3>

              <p className="mt-2 text-sm leading-6 text-[#68736B] dark:text-[#A6B2A8]">
                Are you sure you want to delete room{" "}
                <strong className="text-[#084C2B] dark:text-[#E7EFE9]">
                  #{roomToDelete.room_number}
                </strong>
                ? This action cannot be undone.
              </p>

              <p className="mt-3 rounded-xl border border-red-100 dark:border-red-900 bg-red-50/70 dark:bg-red-950/70 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300">
                If booking records reference this room, the database may
                prevent deletion. You can deactivate the room instead.
              </p>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  disabled={deletingId !== null}
                  onClick={() => setRoomToDelete(null)}
                  className="rounded-full border border-[#E4E1D8] dark:border-[#34453A] px-5 py-2.5 text-xs font-semibold text-[#202923] dark:text-[#F1F0E8] transition-colors hover:bg-[#F7F5EF] dark:hover:bg-[#111A15] disabled:opacity-50 sm:text-sm"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={deletingId !== null}
                  onClick={() => void handleDeleteRoom()}
                  className="inline-flex items-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-red-700 disabled:opacity-50 sm:text-sm"
                >
                  {deletingId ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <Trash2 size={15} />
                  )}
                  Delete Room
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
