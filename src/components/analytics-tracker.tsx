"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { supabase } from "@/lib/supabase";

function getVisitorId(): string {
  const key = "ish-kevin-visitor";
  try {
    const existing = window.localStorage.getItem(key);
    if (existing) return existing;
    const created = typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `ik-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    window.localStorage.setItem(key, created);
    return created;
  } catch {
    return `session-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }
}

export default function AnalyticsTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;
    const agent = navigator.userAgent;
    const device_type = /tablet|ipad/i.test(agent)
      ? "tablet"
      : /mobile|android|iphone/i.test(agent)
        ? "mobile"
        : "desktop";
    void supabase.from("page_views").insert({
      path: pathname,
      referrer: document.referrer || null,
      device_type,
      visitor_id: getVisitorId(),
    }).then(({ error }) => {
      if (error) console.warn("Page-view tracking failed:", error.message);
    });
  }, [pathname]);

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;
    const recordClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const anchor = event.target.closest("a");
      if (!anchor || !anchor.href) return;
      try {
        const destination = new URL(anchor.href);
        if (destination.origin === window.location.origin) return;
        const label = (anchor.innerText || anchor.getAttribute("aria-label") || destination.hostname)
          .trim()
          .replace(/\s+/g, " ")
          .slice(0, 160);
        void supabase.from("link_clicks").insert({
          label: label || destination.hostname,
          destination_url: destination.href,
          page_path: pathname,
          visitor_id: getVisitorId(),
        }).then(({ error }) => {
          if (error) console.warn("Link-click tracking failed:", error.message);
        });
      } catch {
        // Ignore malformed links.
      }
    };
    document.addEventListener("click", recordClick, true);
    return () => document.removeEventListener("click", recordClick, true);
  }, [pathname]);

  return null;
}
