"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function UpdatePasswordPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === "PASSWORD_RECOVERY" || (event === "INITIAL_SESSION" && session)) {
        setReady(true);
      }
    });

    supabase.auth.getSession().then(({ data }) => {
      if (active && data.session) setReady(true);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    if (password.length < 8) {
      setMessage("Use at least 8 characters for your new password.");
      return;
    }
    if (password !== confirmPassword) {
      setMessage("The passwords do not match.");
      return;
    }

    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setMessage(error.message);
      setBusy(false);
      return;
    }
    setMessage("Your password has been updated. You can now sign in.");
    await supabase.auth.signOut();
    setBusy(false);
    window.setTimeout(() => router.replace("/admin/login/"), 1200);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0b100d] px-5 py-12 text-white">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#171e19] p-7 sm:p-9">
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#27D17F]">Secure account recovery</p>
        <h1 className="mt-3 text-3xl font-black uppercase">Choose a password<span className="text-[#27D17F]">.</span></h1>
        {!ready ? (
          <p className="mt-5 text-sm leading-6 text-white/55">Checking your recovery link. If this page stays here, request a new reset link because the previous one may have expired.</p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <label className="block text-xs font-bold text-white/70">New password
              <input type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 w-full rounded-lg border border-white/15 bg-[#0d130f] px-4 py-3 text-sm outline-none focus:border-[#27D17F]" />
            </label>
            <label className="block text-xs font-bold text-white/70">Confirm new password
              <input type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="mt-2 w-full rounded-lg border border-white/15 bg-[#0d130f] px-4 py-3 text-sm outline-none focus:border-[#27D17F]" />
            </label>
            {message && <p role="status" className="rounded-lg border border-white/10 bg-black/20 p-3 text-xs leading-5 text-white/75">{message}</p>}
            <button disabled={busy} className="w-full rounded-full bg-[#27D17F] px-5 py-3.5 text-xs font-black uppercase tracking-widest text-black disabled:opacity-50">{busy ? "Updating..." : "Update password"}</button>
          </form>
        )}
        <Link href="/admin/login/" className="mt-6 inline-block text-xs text-white/50 hover:text-[#27D17F]">← Back to admin login</Link>
      </div>
    </main>
  );
}
