"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function AdminPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;
    supabase.auth.getUser().then(async ({ data, error }) => {
      if (!active) return;
      const user = data.user;
      if (error || !user) {
        router.replace("/admin/login/");
        return;
      }
      if (user.app_metadata?.role !== "admin") {
        await supabase.auth.signOut();
        router.replace("/admin/login/");
        return;
      }
      setEmail(user.email ?? "");
      setChecking(false);
    });
    return () => { active = false; };
  }, [router]);

  async function signOut() {
    await supabase.auth.signOut();
    router.replace("/admin/login/");
  }

  if (checking) {
    return <main className="flex min-h-screen items-center justify-center bg-[#0b100d] text-sm text-white/60">Verifying administrator access...</main>;
  }

  return (
    <main className="min-h-screen bg-[#0b100d] px-5 py-10 text-white">
      <div className="mx-auto max-w-5xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div><p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#27D17F]">Trappish Records</p><h1 className="mt-2 text-3xl font-black uppercase">Admin dashboard<span className="text-[#27D17F]">.</span></h1><p className="mt-2 text-xs text-white/45">Signed in as {email}</p></div>
          <button onClick={signOut} className="rounded-full border border-white/20 px-5 py-3 text-xs font-bold uppercase tracking-widest hover:border-[#27D17F]">Sign out</button>
        </header>
        <section className="mt-10 rounded-xl border border-[#27D17F]/25 bg-[#17221b] p-6">
          <h2 className="text-lg font-black uppercase">Authentication is active</h2>
          <p className="mt-2 text-sm leading-6 text-white/55">Your administrator account is verified and protected by Supabase Auth. The content-management tools can now be connected to the existing releases, honours, events and media storage tables.</p>
        </section>
      </div>
    </main>
  );
}
