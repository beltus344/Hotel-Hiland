
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Hotel, LockKeyhole, Mail, Eye, EyeOff } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (loginError || !data.user) {
        throw new Error("Invalid email or password.");
      }

      const { data: admin, error: adminError } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", data.user.id)
        .maybeSingle();

      if (adminError || !admin) {
        await supabase.auth.signOut();
        throw new Error("You are not authorized to access the admin panel.");
      }

      router.replace("/admin");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-[#F7F5EF] dark:bg-[#111A15] px-5 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] p-8 shadow-xl">

        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#084C2B] text-[#E2C18C]">
            <Hotel size={27} />
          </div>

          <h1 className="font-heading text-3xl font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
            Hotel Hiland
          </h1>

          <p className="mt-2 text-sm text-[#68736B] dark:text-[#A6B2A8]">
            Administrator Login
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#202923] dark:text-[#F1F0E8]">
              Email Address
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-[#E4E1D8] dark:border-[#34453A] px-4 focus-within:border-[#0B6E3D] dark:focus-within:border-[#3F7354]">
              <Mail size={18} className="text-[#68736B] dark:text-[#A6B2A8]" />
              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter admin email"
                className="h-12 w-full bg-transparent text-sm outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#202923] dark:text-[#F1F0E8]">
              Password
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-[#E4E1D8] dark:border-[#34453A] px-4 focus-within:border-[#0B6E3D] dark:focus-within:border-[#3F7354]">
              <LockKeyhole size={18} className="text-[#68736B] dark:text-[#A6B2A8]" />

              <input
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="h-12 w-full bg-transparent text-sm outline-none"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="text-[#68736B] dark:text-[#A6B2A8]"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 dark:bg-red-950 p-3 text-sm text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex h-12 w-full items-center justify-center rounded-xl bg-[#0B6E3D] text-sm font-semibold text-white transition hover:bg-[#084C2B] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign In to Dashboard"}
          </button>

        </form>

        <p className="mt-6 text-center text-xs text-[#68736B] dark:text-[#A6B2A8]">
          Authorized Hotel Hiland administrators only.
        </p>
      </div>
    </main>
  );
}
