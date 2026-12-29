"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { MapPin, Phone, Mail } from "lucide-react";
import type { ContactSettings } from "@/types/contact-settings";
import { toPhoneHref } from "@/types/contact-settings";

const quickLinks = [
  { name: "Home", href: "/" },
  { name: "About Us", href: "/about" },
  { name: "Our Rooms", href: "/rooms" },
  { name: "Gallery", href: "/gallery" },
  { name: "Contact", href: "/contact" },
];

export default function Footer({ contactSettings }: { contactSettings: ContactSettings }) {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="bg-primary text-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-10 md:grid-cols-3 lg:px-8">

        {/* Hotel Information */}
        <div>
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src="/logo.png"
              alt={contactSettings.hotel_name}
              width={36}
              height={36}
              className="h-9 w-9 rounded bg-white/95 dark:bg-[#19251E]/95 object-contain p-0.5"
            />
            <div>
              <h2 className="font-heading text-xl font-bold tracking-wide leading-tight">
                {contactSettings.hotel_name.toUpperCase()}
              </h2>
              <p className="text-[9px] font-medium tracking-[0.25em] text-accent">
                COMFORT &amp; HOSPITALITY
              </p>
            </div>
          </Link>

          <p className="mt-4 max-w-xs text-sm leading-6 text-white/75">
            Experience comfort, elegance and exceptional hospitality at Hotel
            {contactSettings.hotel_name}.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="font-heading text-lg font-semibold">
            Quick Links
          </h3>

          <ul className="mt-3 space-y-2">
            {quickLinks.map((link) => (
              <li key={link.name}>
                <Link
                  href={link.href}
                  className="text-sm text-white/75 transition-colors hover:text-accent"
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact Information */}
        <div>
          <h3 className="font-heading text-lg font-semibold">
            Contact Us
          </h3>

          <div className="mt-3 space-y-2.5">
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 shrink-0 text-accent" size={16} />
              <p className="text-sm leading-5 text-white/75">
                {contactSettings.address}
              </p>
            </div>

            <div className="flex items-start gap-2.5">
              <Phone className="mt-0.5 shrink-0 text-accent" size={16} />
              <div className="flex flex-wrap gap-x-2 text-sm text-white/75">
                <a
                  href={toPhoneHref(contactSettings.landline)}
                  className="transition-colors hover:text-accent"
                >
                  {contactSettings.landline}
                </a>
                <span className="text-white/40">/</span>
                <a
                  href={toPhoneHref(contactSettings.mobile)}
                  className="transition-colors hover:text-accent"
                >
                  {contactSettings.mobile}
                </a>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Mail className="shrink-0 text-accent" size={16} />
              <a
                href={`mailto:${contactSettings.email}`}
                className="break-all text-sm text-white/75 transition-colors hover:text-accent"
              >
                {contactSettings.email}
              </a>
            </div>
          </div>
        </div>

      </div>

      {/* Copyright */}
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-6 py-3.5 text-center lg:px-8">
          <p className="text-xs text-white/60">
            © 2026 {contactSettings.hotel_name}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
