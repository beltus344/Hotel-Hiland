"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  ChevronDown,
  ChevronRight,
  LogOut,
  Menu,
  Search,
  Settings,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import ThemeToggle from "@/components/ui/ThemeToggle";

interface AdminHeaderProps {
  onOpenSidebar: () => void;
}

const pageNames: Record<string, string> = {
  "/admin": "Dashboard",
  "/admin/home": "Home Page Management",
  "/admin/rooms": "Rooms Management",
  "/admin/gallery": "Gallery Management",
  "/admin/contact-messages": "Contact Messages",
  "/admin/faqs": "FAQ Management",
  "/admin/bookings": "Bookings",
  "/admin/customers": "Customers",
  "/admin/enquiries": "Contact Enquiries",
  "/admin/settings": "Settings",
};

function getPageName(pathname: string) {
  if (pageNames[pathname]) return pageNames[pathname];
  const matchedKey = Object.keys(pageNames)
    .filter((key) => key !== "/admin")
    .find((key) => pathname.startsWith(`${key}/`));
  return matchedKey ? pageNames[matchedKey] : "Admin Panel";
}

export default function AdminHeader({ onOpenSidebar }: AdminHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  const currentPage = getPageName(pathname);

  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPathname, setMenuPathname] = useState(pathname);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const menuRef = useRef<HTMLDivElement>(null);

  if (menuPathname !== pathname) {
    setMenuPathname(pathname);
    setMenuOpen(false);
  }

  // Outside click & Escape press par dropdown close karo
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }

    if (menuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  async function handleLogout() {
    if (isLoggingOut) return;

    try {
      setIsLoggingOut(true);
      setLogoutError("");

      const { error } = await supabase.auth.signOut();
      if (error) throw error;

      setMenuOpen(false);
      router.replace("/admin-login");
      router.refresh();
    } catch (error) {
      setLogoutError(
        error instanceof Error
          ? error.message
          : "Unable to logout. Please try again."
      );
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-[#E4E1D8] dark:border-[#34453A] bg-white/95 dark:bg-[#19251E]/95 px-4 backdrop-blur-md sm:px-6 lg:h-[76px] lg:px-8">
      {/* Left Side */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open navigation"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E4E1D8] dark:border-[#34453A] text-[#68736B] dark:text-[#A6B2A8] transition-colors hover:border-[#B8955A] hover:text-[#084C2B] dark:hover:text-[#E7EFE9] lg:hidden"
        >
          <Menu size={20} />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-1.5 font-sans text-[11px] font-medium text-[#68736B] dark:text-[#A6B2A8]">
            <span>Admin</span>
            <ChevronRight size={12} className="shrink-0 text-[#B8955A]" />
            <span className="truncate font-semibold text-[#0B6E3D] dark:text-[#80C99A]">
              {currentPage}
            </span>
          </div>

          <h1 className="truncate font-heading text-xl font-semibold leading-tight text-[#084C2B] dark:text-[#E7EFE9] sm:text-2xl">
            {currentPage}
          </h1>
        </div>
      </div>

      {/* Right Side */}
      <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
        <ThemeToggle />
        {/* Search Pill */}
        <div className="hidden items-center gap-2 rounded-full border border-[#E4E1D8] dark:border-[#34453A] bg-[#F7F5EF] dark:bg-[#111A15] px-4 py-2 transition-colors focus-within:border-[#B8955A] md:flex">
          <Search size={15} className="shrink-0 text-[#68736B] dark:text-[#A6B2A8]" />

          <input
            type="text"
            placeholder="Search anything..."
            className="w-40 bg-transparent font-sans text-xs text-[#202923] dark:text-[#F1F0E8] outline-none placeholder:text-[#68736B] dark:placeholder:text-[#A6B2A8] lg:w-52"
          />

          <kbd className="rounded border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] px-1.5 py-0.5 font-sans text-[10px] font-medium text-[#68736B] dark:text-[#A6B2A8]">
            ⌘K
          </kbd>
        </div>

        {/* Notifications */}
        <button
          type="button"
          aria-label="Notifications"
          className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[#E4E1D8] dark:border-[#34453A] bg-[#F7F5EF] dark:bg-[#111A15] text-[#68736B] dark:text-[#A6B2A8] transition-colors hover:border-[#B8955A] hover:bg-white dark:hover:bg-[#19251E] hover:text-[#084C2B] dark:hover:text-[#E7EFE9] sm:h-10 sm:w-10"
        >
          <Bell size={17} strokeWidth={1.8} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#B8955A] ring-2 ring-white sm:right-2.5 sm:top-2.5" />
        </button>

        {/* Admin Profile Dropdown */}
        <div
          ref={menuRef}
          className="relative border-l border-[#E4E1D8] dark:border-[#34453A] pl-2.5 sm:pl-3.5"
        >
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            className="flex items-center gap-2.5 rounded-xl py-1 pr-1 transition-colors hover:bg-[#F7F5EF] dark:hover:bg-[#111A15] sm:gap-3 sm:pr-2"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#084C2B] font-heading text-base font-semibold text-[#E2C18C] ring-2 ring-[#B8955A]/40 sm:h-10 sm:w-10 sm:text-lg">
              A
            </div>

            <div className="hidden text-left sm:block">
              <p className="font-sans text-xs font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
                Administrator
              </p>
              <p className="font-sans text-[11px] text-[#68736B] dark:text-[#A6B2A8]">
                Hotel Hiland
              </p>
            </div>

            <ChevronDown
              size={14}
              className={`hidden text-[#68736B] dark:text-[#A6B2A8] transition-transform duration-200 sm:block ${
                menuOpen ? "rotate-180 text-[#084C2B] dark:text-[#E7EFE9]" : ""
              }`}
            />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-52 overflow-hidden rounded-2xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] p-1.5 shadow-lg"
            >
              <div className="border-b border-[#E4E1D8] dark:border-[#34453A] px-3 py-2 sm:hidden">
                <p className="font-sans text-xs font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
                  Administrator
                </p>
                <p className="font-sans text-[11px] text-[#68736B] dark:text-[#A6B2A8]">
                  Hotel Hiland
                </p>
              </div>

              <Link
                href="/admin/settings"
                role="menuitem"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 font-sans text-xs font-medium text-[#202923] dark:text-[#F1F0E8] transition-colors hover:bg-[#F7F5EF] dark:hover:bg-[#111A15] hover:text-[#084C2B] dark:hover:text-[#E7EFE9]"
              >
                <Settings size={15} className="text-[#68736B] dark:text-[#A6B2A8]" />
                <span>Settings</span>
              </Link>

              {logoutError && (
                <p
                  role="alert"
                  className="px-3 py-1.5 text-[11px] leading-4 text-red-600 dark:text-red-400"
                >
                  {logoutError}
                </p>
              )}

              <button
                type="button"
                role="menuitem"
                onClick={() => void handleLogout()}
                disabled={isLoggingOut}
                className="mt-0.5 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 font-sans text-xs font-semibold text-red-600 dark:text-red-400 transition-colors hover:bg-red-50 dark:hover:bg-red-950 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LogOut size={15} />
                <span>{isLoggingOut ? "Logging out..." : "Logout"}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
