
"use client";

import { useRef, useState } from "react";
import { CalendarDays, CheckCircle2, Users, BedDouble } from "lucide-react";
import { submitBookingRequest } from "@/services/booking.service";

export default function BookingForm({ hotelName }: { hotelName: string }) {
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [adults, setAdults] = useState("2");
  const [children, setChildren] = useState("0");
  const [selectedRoom] = useState("");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [request, setRequest] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [bookingId, setBookingId] = useState<string | null>(null);
  const submissionInProgressRef = useRef(false);

  async function handleSubmitBooking() {
    if (submissionInProgressRef.current || bookingId) return;
    setSubmitError("");
    if (!name.trim()) {
      setSubmitError("Please enter your full name.");
      return;
    }

    const phoneDigits = phone.replace(/\D/g, "");
    if (!phone.trim() || phoneDigits.length < 7 || phoneDigits.length > 15) {
      setSubmitError("Please enter a valid mobile number.");
      return;
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setSubmitError("Please enter a valid email address.");
      return;
    }

    const today = new Date();
    const todayString = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, "0"), String(today.getDate()).padStart(2, "0")].join("-");
    if (!checkIn || !checkOut || checkIn < todayString || checkOut <= checkIn) {
      setSubmitError("Please select valid check-in and check-out dates.");
      return;
    }

    await submitBookingOnce();
  }

  async function submitBookingOnce(): Promise<boolean> {
    if (submissionInProgressRef.current || bookingId) return false;
    submissionInProgressRef.current = true;
    setIsSubmitting(true);
    setSubmitError("");
    try {
      const id = await submitBookingRequest({
        customerName: name.trim(),
        customerPhone: phone.trim(),
        customerEmail: email.trim(),
        checkIn,
        checkOut,
        adults: Number(adults),
        children: Number(children),
        roomId: selectedRoom || null,
        specialRequest: request.trim(),
      });
      setBookingId(id);
      return true;
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Unable to submit your booking request. Please try again.");
      return false;
    } finally {
      submissionInProgressRef.current = false;
      setIsSubmitting(false);
    }
  }

  if (bookingId) {
    const reference = `HH-${bookingId.slice(0, 8).toUpperCase()}`;
    return <section className="flex min-h-screen items-center justify-center bg-[#F7F5EF] dark:bg-[#111A15] px-4 py-12"><div className="w-full max-w-lg rounded-2xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] p-8 text-center shadow-sm"><CheckCircle2 size={38} className="mx-auto text-[#0B6E3D] dark:text-[#80C99A]" /><h1 className="mt-4 font-heading text-3xl font-semibold text-[#084C2B] dark:text-[#E7EFE9]">Request Submitted!</h1><p className="mt-2 text-sm text-[#68736B] dark:text-[#A6B2A8]">Thank you for choosing {hotelName}. Our team will contact you shortly.</p><div className="mt-5 rounded-xl bg-[#F7F5EF] dark:bg-[#111A15] p-4"><p className="text-xs font-semibold uppercase tracking-wider text-[#68736B] dark:text-[#A6B2A8]">Booking Reference</p><p className="mt-1 font-mono text-lg font-bold text-[#084C2B] dark:text-[#E7EFE9]">{reference}</p></div></div></section>;
  }

  return (
    <section className="min-h-screen bg-[#F7F5EF] dark:bg-[#111A15] px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-4xl">

        <div className="mb-8 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#B8955A]">
            {hotelName.toUpperCase()}
          </p>
          <h1 className="mt-2 font-heading text-4xl font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
            Book Your Stay
          </h1>
          <p className="mt-3 text-sm text-[#68736B] dark:text-[#A6B2A8]">
            Share your stay details and our team will contact you.
          </p>
        </div>

        <div className="space-y-6 rounded-2xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] p-5 shadow-sm sm:p-8">

          {/* Stay Details */}
          <div>
            <h2 className="mb-4 flex items-center gap-2 font-heading text-xl font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
              <CalendarDays size={20} className="text-[#B8955A]" />
              Stay Details
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-2 text-sm font-medium text-[#202923] dark:text-[#F1F0E8]">
                Check-in Date *
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="w-full rounded-xl border border-[#E4E1D8] dark:border-[#34453A] px-4 py-3 outline-none focus:border-[#0B6E3D] dark:focus:border-[#3F7354]"
                />
              </label>

              <label className="space-y-2 text-sm font-medium text-[#202923] dark:text-[#F1F0E8]">
                Check-out Date *
                <input
                  type="date"
                  min={checkIn || undefined}
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full rounded-xl border border-[#E4E1D8] dark:border-[#34453A] px-4 py-3 outline-none focus:border-[#0B6E3D] dark:focus:border-[#3F7354]"
                />
              </label>

              <label className="space-y-2 text-sm font-medium text-[#202923] dark:text-[#F1F0E8]">
                Adults *
                <select
                  value={adults}
                  onChange={(e) => setAdults(e.target.value)}
                  className="w-full rounded-xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] px-4 py-3 outline-none focus:border-[#0B6E3D] dark:focus:border-[#3F7354]"
                >
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>{n} Adults</option>
                  ))}
                </select>
              </label>

              <label className="space-y-2 text-sm font-medium text-[#202923] dark:text-[#F1F0E8]">
                Children
                <select
                  value={children}
                  onChange={(e) => setChildren(e.target.value)}
                  className="w-full rounded-xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] px-4 py-3 outline-none focus:border-[#0B6E3D] dark:focus:border-[#3F7354]"
                >
                  {[0, 1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>{n} Children</option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <div className="border-t border-[#E4E1D8] dark:border-[#34453A]" />

          {/* Optional Room */}
          <div>
            <h2 className="mb-2 flex items-center gap-2 font-heading text-xl font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
              <BedDouble size={20} className="text-[#B8955A]" />
              Select a Room
              <span className="text-xs font-normal text-[#68736B] dark:text-[#A6B2A8]">(Optional)</span>
            </h2>

            <p className="mb-4 text-sm text-[#68736B] dark:text-[#A6B2A8]">
              You can choose a room after checking availability, or skip this step.
            </p>

            <button
              type="button"
              className="rounded-full border border-[#084C2B] dark:border-[#3F7354] px-5 py-2.5 text-sm font-semibold text-[#084C2B] dark:text-[#E7EFE9] hover:bg-[#084C2B] hover:text-white"
            >
              Check Available Rooms
            </button>

            {selectedRoom && (
              <p className="mt-3 text-sm text-[#0B6E3D] dark:text-[#80C99A]">
                Selected room: {selectedRoom}
              </p>
            )}
          </div>

          <div className="border-t border-[#E4E1D8] dark:border-[#34453A]" />

          {/* Guest Details */}
          <div>
            <h2 className="mb-4 flex items-center gap-2 font-heading text-xl font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
              <Users size={20} className="text-[#B8955A]" />
              Guest Details
            </h2>

            <div className="space-y-4">
              <label className="block space-y-2 text-sm font-medium text-[#202923] dark:text-[#F1F0E8]">
                Full Name *
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-[#E4E1D8] dark:border-[#34453A] px-4 py-3 outline-none focus:border-[#0B6E3D] dark:focus:border-[#3F7354]"
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block space-y-2 text-sm font-medium text-[#202923] dark:text-[#F1F0E8]">
                  Mobile Number *
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Enter mobile number"
                    className="w-full rounded-xl border border-[#E4E1D8] dark:border-[#34453A] px-4 py-3 outline-none focus:border-[#0B6E3D] dark:focus:border-[#3F7354]"
                  />
                </label>

                <label className="block space-y-2 text-sm font-medium text-[#202923] dark:text-[#F1F0E8]">
                  Email Address
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter email address"
                    className="w-full rounded-xl border border-[#E4E1D8] dark:border-[#34453A] px-4 py-3 outline-none focus:border-[#0B6E3D] dark:focus:border-[#3F7354]"
                  />
                </label>
              </div>

              <label className="block space-y-2 text-sm font-medium text-[#202923] dark:text-[#F1F0E8]">
                Special Request (Optional)
                <textarea
                  rows={3}
                  value={request}
                  onChange={(e) => setRequest(e.target.value)}
                  placeholder="Any special request?"
                  className="w-full rounded-xl border border-[#E4E1D8] dark:border-[#34453A] px-4 py-3 outline-none focus:border-[#0B6E3D] dark:focus:border-[#3F7354]"
                />
              </label>
            </div>
          </div>

          {submitError && <p role="alert" className="rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950 p-3 text-sm text-red-700 dark:text-red-300">{submitError}</p>}

          <button
            type="button"
            onClick={handleSubmitBooking}
            disabled={isSubmitting}
            className="w-full rounded-full bg-[#084C2B] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#B8955A]"
          >
            {isSubmitting ? "Submitting Request..." : "Submit Booking Request"}
          </button>

          <p className="text-center text-xs text-[#68736B] dark:text-[#A6B2A8]">
            No online payment required. Our team will contact you to confirm your booking.
          </p>
        </div>
      </div>
    </section>
  );
}
