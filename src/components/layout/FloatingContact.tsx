"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  X,
  Sparkles,
  Send,
  RotateCcw,
  Phone,
} from "lucide-react";
import type { ContactSettings } from "@/types/contact-settings";
import { toWhatsAppHref } from "@/types/contact-settings";

function WhatsAppIcon({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Official WhatsApp Green Circle */}
      <path
        fill="#25D366"
        d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16.004c0 2.353.614 4.65 1.78 6.674L2.667 29.333l6.828-1.791a13.277 13.277 0 0 0 6.509 1.696h.005c7.363 0 13.336-5.973 13.336-13.334 0-3.563-1.387-6.912-3.906-9.431a13.249 13.249 0 0 0-9.435-3.806Z"
      />
      {/* Crisp White Official Outline + Phone Handset */}
      <path
        fill="#FFFFFF"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M16.004 4.918c6.122 0 11.084 4.962 11.084 11.086 0 6.121-4.962 11.082-11.084 11.082h-.004a11.03 11.03 0 0 1-5.635-1.542l-.404-.24-4.187 1.098 1.117-4.082-.263-.419a11.03 11.03 0 0 1-1.707-5.897c0-6.124 4.963-11.086 11.083-11.086Zm-3.179 5.565c-.245-.544-.503-.555-.736-.565-.19-.008-.408-.008-.626-.008s-.572.082-.872.409c-.3.327-1.145 1.118-1.145 2.726 0 1.608 1.172 3.162 1.335 3.38.164.218 2.263 3.627 5.588 4.938 2.764 1.09 3.326.873 3.926.818.6-.054 1.935-.791 2.208-1.554.273-.763.273-1.418.191-1.554-.082-.136-.3-.218-.627-.382-.327-.164-1.935-.954-2.235-1.063-.3-.109-.518-.164-.736.164-.218.327-.845 1.063-1.036 1.281-.19.218-.381.245-.708.082-.327-.164-1.381-.509-2.63-1.622-.972-.867-1.628-1.937-1.819-2.264-.19-.327-.02-.504.143-.667.147-.146.327-.382.49-.573.164-.19.218-.327.327-.545.11-.218.055-.409-.027-.573-.082-.163-.718-1.78-1.008-2.426Z"
      />
    </svg>
  );
}

interface ChatMessage {
  id: number;
  sender: "bot" | "user";
  text: string;
}

function initialGreeting(hotelName: string): ChatMessage {
  return {
    id: 1,
    sender: "bot",
    text: `Welcome to ${hotelName}, Kolkata. How may I assist you today? Feel free to ask about rooms, location, check-in timings, or booking.`,
  };
}

const quickChips = [
  "Location & Directions",
  "Room Booking & Tariff",
  "Check-in / Check-out",
  "Contact Reception",
];

function getSmartReply(input: string, hotelName: string, address: string): string {
  const q = input.toLowerCase();

  // Location / Address
  if (
    q.includes("location") ||
    q.includes("address") ||
    q.includes("where") ||
    q.includes("kaha") ||
    q.includes("kahan") ||
    q.includes("ruby") ||
    q.includes("direction") ||
    q.includes("map")
  ) {
    return `${hotelName} is located at ${address}. Tap 'Chat on WhatsApp' below for exact directions.`;
  }

  // Booking / Rooms
  if (
    q.includes("room") ||
    q.includes("book") ||
    q.includes("available") ||
    q.includes("availability") ||
    q.includes("stay") ||
    q.includes("kamra")
  ) {
    return "Please visit our Rooms page to explore available options, or tap 'Chat on WhatsApp' below to confirm instant availability.";
  }

  // Price / Tariff
  if (
    q.includes("price") ||
    q.includes("rate") ||
    q.includes("tariff") ||
    q.includes("cost") ||
    q.includes("charge") ||
    q.includes("kitna") ||
    q.includes("rent")
  ) {
    return "Room rates vary by room category and travel dates. Share your dates on WhatsApp below to get the best available tariff.";
  }

  // Check-in / Check-out / Reception
  if (
    q.includes("time") ||
    q.includes("check") ||
    q.includes("reception") ||
    q.includes("open") ||
    q.includes("24") ||
    q.includes("late") ||
    q.includes("early")
  ) {
    return "Our front desk is open 24/7. For early check-in or late check-out requests, please confirm with reception on WhatsApp.";
  }

  // Contact / Phone / WhatsApp
  if (
    q.includes("contact") ||
    q.includes("phone") ||
    q.includes("call") ||
    q.includes("number") ||
    q.includes("whatsapp") ||
    q.includes("baat")
  ) {
    return "You can message our front desk directly using the WhatsApp button below, or submit an enquiry through our Contact page.";
  }

  // Amenities (WiFi / AC / Parking / Food)
  if (
    q.includes("wifi") ||
    q.includes("wi-fi") ||
    q.includes("ac") ||
    q.includes("parking") ||
    q.includes("food") ||
    q.includes("amenity") ||
    q.includes("amenities") ||
    q.includes("facility")
  ) {
    return `${hotelName} offers clean AC and Non-AC rooms, a comfortable stay, and 24/7 front desk support. Please contact reception to confirm specific facilities.`;
  }

  // Greetings
  if (
    q.includes("hi") ||
    q.includes("hello") ||
    q.includes("hey") ||
    q.includes("namaste") ||
    q.includes("hii")
  ) {
    return `Hello! Welcome to ${hotelName}. How can I help you today?`;
  }

  // Thanks
  if (q.includes("thank") || q.includes("shukriya") || q.includes("dhanyawad")) {
    return `You're welcome! Thank you for contacting ${hotelName}. Have a wonderful day!`;
  }

  return "Thank you for your message! For detailed assistance and an instant reply, please click 'Chat on WhatsApp' below.";
}

export default function FloatingContact({ contactSettings }: { contactSettings: ContactSettings }) {
  const whatsappUrl = toWhatsAppHref(
    contactSettings.whatsapp,
    `Hello ${contactSettings.hotel_name}, I would like to enquire about room availability.`
  );
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    initialGreeting(contactSettings.hotel_name),
  ]);
  const endRef = useRef<HTMLDivElement | null>(null);
  const nextMessageIdRef = useRef(2);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isTyping, isOpen]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setIsOpen(false);
    }
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  // Hide on admin routes
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;

    const userMessageId = nextMessageIdRef.current++;
    setMessages((prev) => [...prev, { id: userMessageId, sender: "user", text: trimmed }]);
    setInput("");
    setIsTyping(true);

    setTimeout(() => {
      const reply = getSmartReply(
        trimmed,
        contactSettings.hotel_name,
        contactSettings.address
      );
      const botMessageId = nextMessageIdRef.current++;
      setMessages((prev) => [
        ...prev,
        { id: botMessageId, sender: "bot", text: reply },
      ]);
      setIsTyping(false);
    }, 450);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    sendMessage(input);
  }

  function handleReset() {
    setMessages([initialGreeting(contactSettings.hotel_name)]);
    setInput("");
    setIsTyping(false);
  }

  return (
    <>
      {/* Floating Buttons (above mobile bottom nav) */}
      <div className="fixed bottom-20 right-4 z-50 flex flex-col items-center gap-2.5 md:bottom-5 md:right-5 md:gap-3">
        {/* WhatsApp (Official Original Icon) */}
        {!isOpen && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Contact ${contactSettings.hotel_name} on WhatsApp`}
            className="flex h-12 w-12 items-center justify-center rounded-full shadow-[0_6px_18px_rgba(37,211,102,0.45)] transition-all duration-300 hover:scale-105 hover:shadow-[0_8px_24px_rgba(37,211,102,0.6)] md:h-14 md:w-14"
          >
            <WhatsAppIcon className="h-full w-full" />
          </a>
        )}

        {/* AI Assistant Toggle (Sharp Round Portrait Avatar) */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-label={isOpen ? "Close chatbot" : `Open ${contactSettings.hotel_name} Assistant`}
            className="group relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border-2 border-[#E2C18C]/90 bg-[#084C2B] text-white shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl md:h-14 md:w-14"
          >
            {isOpen ? (
              <X size={22} className="text-[#E2C18C]" />
            ) : (
              <Image
                src="/images/chat-avatar.png"
                alt={`${contactSettings.hotel_name} Assistant`}
                width={128}
                height={128}
                quality={100}
                unoptimized
                priority
                className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
              />
            )}
          </button>

          {/* Online Status Dot (button ke bahar taaki kate nahi) */}
          {!isOpen && (
            <span className="pointer-events-none absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full bg-[#25D366] ring-2 ring-white" />
          )}
        </div>
      </div>

      {/* Chatbot Window */}
      {isOpen && (
        <div className="fixed bottom-36 right-4 z-50 flex h-[min(480px,calc(100dvh-160px))] w-[calc(100%-32px)] max-w-[360px] flex-col overflow-hidden rounded-2xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] shadow-2xl md:bottom-22 md:right-5 md:h-[min(520px,calc(100dvh-110px))]">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#B8955A]/30 bg-[#084C2B] px-4 py-3 text-white">
            <div className="flex items-center gap-3">
              <div className="relative shrink-0">
                <div className="h-10 w-10 overflow-hidden rounded-full border border-[#E2C18C]/70 bg-white/10">
                  <Image
                    src="/images/chat-avatar.png"
                    alt={`${contactSettings.hotel_name} Assistant`}
                    width={96}
                    height={96}
                    quality={100}
                    unoptimized
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-[#084C2B] bg-[#25D366]" />
              </div>

              <div>
                <h3 className="font-heading text-base font-semibold leading-tight">
                  {contactSettings.hotel_name} Assistant
                </h3>
                <p className="mt-0.5 flex items-center gap-1 text-[11px] text-[#E2C18C]">
                  <Sparkles size={10} />
                  <span>AI Assistant • Online</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleReset}
                title="Reset chat"
                aria-label="Reset chat"
                className="flex h-8 w-8 items-center justify-center rounded-full text-white/75 transition-colors hover:bg-white/15 dark:hover:bg-[#19251E]/15 hover:text-white"
              >
                <RotateCcw size={15} />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chatbot"
                className="flex h-8 w-8 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/15 dark:hover:bg-[#19251E]/15 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-[#F7F5EF] dark:bg-[#111A15] p-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={
                  msg.sender === "user"
                    ? "ml-auto w-fit max-w-[85%] rounded-2xl rounded-tr-none bg-[#084C2B] px-3.5 py-2.5 text-xs leading-5 text-white shadow-sm sm:text-sm"
                    : "max-w-[88%] rounded-2xl rounded-tl-none border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] px-3.5 py-2.5 text-xs leading-5 text-[#202923] dark:text-[#F1F0E8] shadow-sm sm:text-sm"
                }
              >
                {msg.text}
              </div>
            ))}

            {isTyping && (
              <div className="w-fit rounded-2xl rounded-tl-none border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] px-4 py-2.5 text-xs text-[#084C2B] dark:text-[#E7EFE9] shadow-sm">
                <span className="inline-flex gap-1">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#B8955A]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#B8955A] [animation-delay:120ms]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#B8955A] [animation-delay:240ms]" />
                </span>
              </div>
            )}

            <div ref={endRef} />
          </div>

          {/* Quick Chips */}
          <div className="border-t border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] px-3 py-2">
            <div className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {quickChips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => sendMessage(chip)}
                  className="shrink-0 rounded-full border border-[#E4E1D8] dark:border-[#34453A] bg-[#F7F5EF] dark:bg-[#111A15] px-3 py-1 text-[11px] font-medium text-[#084C2B] dark:text-[#E7EFE9] transition-colors hover:border-[#B8955A] hover:bg-white dark:hover:bg-[#19251E]"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          {/* Input + WhatsApp CTA */}
          <div className="border-t border-[#E4E1D8] dark:border-[#34453A] bg-[#F7F5EF]/80 dark:bg-[#111A15]/80 p-3">
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your question..."
                className="flex-1 rounded-full border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] px-4 py-2 text-xs text-[#202923] dark:text-[#F1F0E8] outline-none transition-colors focus:border-[#B8955A] sm:text-sm"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#084C2B] text-white transition-colors hover:bg-[#B8955A]"
              >
                <Send size={15} />
              </button>
            </form>

            <div className="mt-2 flex items-center gap-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#25D366] py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0" />
                <span>Chat on WhatsApp</span>
              </a>

              <a
                href="/contact"
                className="flex items-center justify-center gap-1 rounded-full border border-[#084C2B]/25 dark:border-[#3F7354]/25 bg-white dark:bg-[#19251E] px-3 py-1.5 text-xs font-semibold text-[#084C2B] dark:text-[#E7EFE9] transition-colors hover:border-[#B8955A]"
              >
                <Phone size={12} />
                <span>Contact</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
