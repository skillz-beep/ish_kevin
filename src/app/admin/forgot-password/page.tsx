"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setSuccess(false);

    const redirectTo = "https://ish-kevin.pages.dev/admin/update-password/";
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });

    if (error) {
      setMessage(error.message);
    } else {
      setSuccess(true);
      setMessage("If this email belongs to an account, a password reset link has been sent. Check your inbox and spam folder.");
    }
    setBusy(false);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0b100d] px-5 py-12 text-white">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#171e19] p-7 sm:p-9">
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#27D17F]">Account recovery</p>
        <h1 className="mt-3 text-3xl font-black uppercase">Reset password<span className="text-[#27D17F]">.</span></h1>
        <p className="mt-3 text-sm leading-6 text-white/50">Enter your administrator email. We will send you a secure reset link.</p>
        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <label className="block text-xs font-bold text-white/70">Email address
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 w-full rounded-lg border border-white/15 bg-[#0d130f] px-4 py-3 text-sm outline-none focus:border-[#27D17F]" />
          </label>
          {message && <p role="status" className={`rounded-lg p-3 text-xs leading-5 ${success ? "border border-[#27D17F]/30 bg-[#27D17F]/10 text-[#a7f3ce]" : "border border-red-400/30 bg-red-400/10 text-red-200"}`}>{message}</p>}
          <button disabled={busy} className="w-full rounded-full bg-[#27D17F] px-5 py-3.5 text-xs font-black uppercase tracking-widest text-black disabled:opacity-50">{busy ? "Sending..." : "Send reset link"}</button>
        </form>
        <Link href="/admin/login/" className="mt-6 inline-block text-xs text-white/50 hover:text-[#27D17F]">← Back to admin login</Link>
      </div>
    </main>
  );
}
