import { Suspense } from "react";
import BookingForm from "@/components/booking/BookingForm";
import { getContactSettings } from "@/lib/contact-settings";

async function BookingContent() {
  const contactSettings = await getContactSettings();
  return <BookingForm hotelName={contactSettings.hotel_name} />;
}

export default function BookingPage() {
  return <Suspense fallback={null}><BookingContent /></Suspense>;
}
