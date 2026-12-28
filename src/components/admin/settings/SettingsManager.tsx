"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

export default function SettingsManager() {
  const supabase = createClient();

  const [adminEmail, setAdminEmail] = useState("");
  const [loadingUser, setLoadingUser] = useState(true);
  const [copied, setCopied] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function loadUser() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        setAdminEmail(user?.email ?? "");
      } finally {
        setLoadingUser(false);
      }
    }

    void loadUser();
  }, [supabase]);

  async function handleCopyEmail() {
    if (!adminEmail) return;
    try {
      await navigator.clipboard.writeText(adminEmail);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked silently
    }
  }

  async function handlePasswordUpdate(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setSaving(true);
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) throw updateError;

      setNewPassword("");
      setConfirmPassword("");
      setSuccess("Password updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update password. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  const avatarLetter = adminEmail
    ? adminEmail.charAt(0).toUpperCase()
    : "A";

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B8955A]">
          Hotel Hiland · Admin
        </p>
        <h2 className="mt-0.5 font-heading text-2xl font-semibold text-[#084C2B] dark:text-[#E7EFE9] sm:text-3xl">
          Account &amp; Security
        </h2>
        <p className="mt-1 text-xs text-[#68736B] dark:text-[#A6B2A8] sm:text-sm">
          Manage your administrator profile and login credentials.
        </p>
      </div>

      {/* Balanced 2-Column Layout */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left Column: Admin Profile Card */}
        <section className="overflow-hidden rounded-2xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] shadow-sm lg:col-span-5">
          <div className="flex items-center gap-2 border-b border-[#E4E1D8] dark:border-[#34453A] px-5 py-3.5">
            <ShieldCheck size={17} className="text-[#0B6E3D] dark:text-[#80C99A]" />
            <h3 className="font-heading text-lg font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
              Admin Profile
            </h3>
          </div>

          <div className="space-y-5 p-5">
            {/* Avatar & Role */}
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#084C2B] font-heading text-xl font-semibold text-[#E2C18C] ring-2 ring-[#B8955A]/40">
                {avatarLetter}
              </div>

              <div className="min-w-0">
                <p className="font-sans text-sm font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
                  Administrator
                </p>
                <span className="mt-0.5 inline-flex items-center rounded-full bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 text-[10px] font-semibold text-[#0B6E3D] dark:text-[#80C99A] ring-1 ring-emerald-200 dark:ring-emerald-800">
                  Hotel Hiland · Full Access
                </span>
              </div>
            </div>

            {/* Email Box with Copy */}
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#68736B] dark:text-[#A6B2A8]">
                Login Email
              </label>

              <div className="mt-1.5 flex items-center justify-between gap-2 rounded-xl border border-[#E4E1D8] dark:border-[#34453A] bg-[#F7F5EF] dark:bg-[#111A15] px-3.5 py-2.5">
                <div className="flex min-w-0 items-center gap-2.5 text-sm text-[#202923] dark:text-[#F1F0E8]">
                  <Mail size={15} className="shrink-0 text-[#B8955A]" />
                  {loadingUser ? (
                    <span className="text-[#68736B] dark:text-[#A6B2A8]">Loading...</span>
                  ) : (
                    <span className="truncate font-medium">
                      {adminEmail || "Not available"}
                    </span>
                  )}
                </div>

                {adminEmail && (
                  <button
                    type="button"
                    onClick={() => void handleCopyEmail()}
                    aria-label="Copy admin email"
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-[#68736B] dark:text-[#A6B2A8] transition hover:bg-white dark:hover:bg-[#19251E] hover:text-[#084C2B] dark:hover:text-[#E7EFE9]"
                  >
                    {copied ? (
                      <>
                        <Check size={13} className="text-emerald-600 dark:text-emerald-300" />
                        <span className="text-emerald-700 dark:text-emerald-300">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={13} />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Right Column: Change Password Card */}
        <section className="overflow-hidden rounded-2xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] shadow-sm lg:col-span-7">
          <div className="flex items-center gap-2 border-b border-[#E4E1D8] dark:border-[#34453A] px-5 py-3.5">
            <Lock size={17} className="text-[#0B6E3D] dark:text-[#80C99A]" />
            <h3 className="font-heading text-lg font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
              Change Password
            </h3>
          </div>

          <form onSubmit={handlePasswordUpdate} className="space-y-4 p-5">
            {error && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300"
              >
                <AlertCircle size={15} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div
                role="status"
                className="flex items-center gap-2 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950 px-3.5 py-2.5 text-xs text-emerald-700 dark:text-emerald-300"
              >
                <CheckCircle2 size={15} className="shrink-0" />
                <span>{success}</span>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="new-password"
                  className="block text-[11px] font-semibold uppercase tracking-wider text-[#68736B] dark:text-[#A6B2A8]"
                >
                  New Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="new-password"
                    type={showNewPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min. 6 characters"
                    required
                    className="w-full rounded-xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] px-3.5 py-2.5 pr-10 text-sm text-[#202923] dark:text-[#F1F0E8] outline-none transition focus:border-[#B8955A]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    aria-label={
                      showNewPassword ? "Hide new password" : "Show new password"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#68736B] dark:text-[#A6B2A8] hover:text-[#084C2B] dark:hover:text-[#E7EFE9]"
                  >
                    {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="confirm-password"
                  className="block text-[11px] font-semibold uppercase tracking-wider text-[#68736B] dark:text-[#A6B2A8]"
                >
                  Confirm Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    required
                    className="w-full rounded-xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] px-3.5 py-2.5 pr-10 text-sm text-[#202923] dark:text-[#F1F0E8] outline-none transition focus:border-[#B8955A]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#68736B] dark:text-[#A6B2A8] hover:text-[#084C2B] dark:hover:text-[#E7EFE9]"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={16} />
                    ) : (
                      <Eye size={16} />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-[11px] text-[#68736B] dark:text-[#A6B2A8]">
                Use at least 6 characters with a mix of letters and numbers.
              </p>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#084C2B] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0B6E3D] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving && <Loader2 size={14} className="animate-spin" />}
                <span>{saving ? "Updating..." : "Update Password"}</span>
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
