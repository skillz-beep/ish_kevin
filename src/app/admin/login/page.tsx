"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const ADMIN_USERNAME = "ishkevinadmin";
const ADMIN_AUTH_EMAIL = "nkurunzizadan250@gmail.com";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");

    if (username.trim().toLowerCase() !== ADMIN_USERNAME) {
      setMessage("Invalid username or password.");
      setBusy(false);
      return;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: ADMIN_AUTH_EMAIL,
      password,
    });

    if (error || !data.user) {
      setMessage("Invalid username or password.");
      setBusy(false);
      return;
    }

    const { data: claimData, error: claimError } =
      await supabase.functions.invoke("claim-admin");

    if (claimError || claimData?.role !== "admin") {
      await supabase.auth.signOut();
      setMessage(
        claimError?.message ??
          claimData?.error ??
          "This account is not authorized as the site administrator."
      );
      setBusy(false);
      return;
    }

    await supabase.auth.refreshSession();
    router.replace("/admin/");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0b100d] px-5 py-12 text-white">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#171e19] p-7 shadow-2xl sm:p-9">
        <Link href="/" className="text-xs font-black uppercase tracking-[0.25em] text-[#27D17F]">ISH KEVIN · TRAPPISH RECORDS</Link>
        <p className="mt-10 text-[10px] font-black uppercase tracking-[0.3em] text-[#27D17F]">Secure access</p>
        <h1 className="mt-3 text-3xl font-black uppercase">Admin login<span className="text-[#27D17F]">.</span></h1>
        <p className="mt-3 text-sm leading-6 text-white/50">Sign in with your administrator username and password.</p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <label className="block text-xs font-bold text-white/70">
            Username
            <input type="text" name="username" autoComplete="username" required value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Enter admin username" className="mt-2 w-full rounded-lg border border-white/15 bg-[#0d130f] px-4 py-3 text-sm text-white outline-none focus:border-[#27D17F]" />
          </label>
          <label className="block text-xs font-bold text-white/70">
            Password
            <div className="mt-2 flex rounded-lg border border-white/15 bg-[#0d130f] focus-within:border-[#27D17F]">
              <input type={showPassword ? "text" : "password"} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm text-white outline-none" />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="px-3 text-xs font-bold text-[#27D17F]">{showPassword ? "Hide" : "Show"}</button>
            </div>
          </label>
          {message && <p role="alert" className="rounded-lg border border-red-400/30 bg-red-400/10 p-3 text-xs leading-5 text-red-200">{message}</p>}
          <button disabled={busy} className="w-full rounded-full bg-[#27D17F] px-5 py-3.5 text-xs font-black uppercase tracking-widest text-black transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50">{busy ? "Signing in..." : "Sign in"}</button>
        </form>

        <div className="mt-6 flex justify-between text-xs text-white/45">
          <Link href="/admin/forgot-password/" className="hover:text-[#27D17F]">Forgot password?</Link>
          <Link href="/" className="hover:text-[#27D17F]">Back to website</Link>
        </div>
      </div>
    </main>
  );
}
