"use client";

import { ChangeEvent, FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Tab = "overview" | "releases" | "honours" | "events" | "media" | "settings";
type ReleaseRow = {
  id: string; title: string; release_type: string; release_year: number | null;
  cover_url: string | null; description: string | null; artists: string[];
  spotify_url: string | null; apple_music_url: string | null; youtube_url: string | null;
  audiomack_url: string | null; boomplay_url: string | null; soundcloud_url: string | null;
  deezer_url: string | null; is_featured: boolean; is_published: boolean; sort_order: number;
};
type HonourRow = {
  id: string; category: string; title: string; organization: string | null;
  honour_year: number | null; description: string | null; sort_order: number; is_published: boolean;
};
type EventRow = {
  id: string; title: string; venue: string | null; city: string | null; country: string | null;
  starts_at: string | null; ticket_url: string | null; poster_url: string | null; description: string | null;
  is_published: boolean; created_at: string;
};
type ViewRow = { id: number; path: string; referrer: string | null; country: string | null; device_type: string | null; visitor_id: string | null; viewed_at: string };
type ClickRow = { id: number; label: string; destination_url: string | null; page_path: string | null; visitor_id: string | null; clicked_at: string };
type MediaRow = { name: string; id: string; created_at: string; metadata?: { size?: number; mimetype?: string } | null };

type ReleaseDraft = {
  id: string; title: string; release_type: string; release_year: string; cover_url: string;
  description: string; artists: string; spotify_url: string; apple_music_url: string;
  youtube_url: string; audiomack_url: string; boomplay_url: string; soundcloud_url: string;
  deezer_url: string; is_featured: boolean; is_published: boolean;
};
type HonourDraft = { id: string; category: string; title: string; organization: string; honour_year: string; description: string; is_published: boolean };
type EventDraft = { id: string; title: string; venue: string; city: string; country: string; starts_at: string; ticket_url: string; poster_url: string; description: string; is_published: boolean };

const blankRelease = (): ReleaseDraft => ({
  id: "", title: "", release_type: "album", release_year: "", cover_url: "", description: "",
  artists: "", spotify_url: "", apple_music_url: "", youtube_url: "", audiomack_url: "",
  boomplay_url: "", soundcloud_url: "", deezer_url: "", is_featured: false, is_published: true,
});
const blankHonour = (): HonourDraft => ({
  id: "", category: "INTERNATIONAL MEDIA RECOGNITION", title: "", organization: "",
  honour_year: "", description: "", is_published: true,
});
const blankEvent = (): EventDraft => ({
  id: "", title: "", venue: "", city: "", country: "Rwanda", starts_at: "",
  ticket_url: "", poster_url: "", description: "", is_published: true,
});
const DEFAULT_SETTINGS: Record<string, string> = {
  hero_image: "/images/rwanda-cover.webp",
  about_image: "",
  tagline: "The sound of a generation. Discover the music, explore the journey and experience the world of Ish Kevin.",
  biography: "Ish Kevin is the founder of Trappish Records and a defining voice in Rwanda’s Kinyatrap and drill movement. His music and creative vision have helped bring a distinct Rwandan sound to wider audiences.",
  spotify_url: "https://open.spotify.com/artist/27rjDVGfZG4eorQwrZt2ZD",
  apple_music_url: "https://music.apple.com/artist/ish-kevin/1520975217",
  youtube_url: "https://www.youtube.com/@IshKevin",
  audiomack_url: "https://audiomack.com/ish-kevin",
  boomplay_url: "https://www.boomplay.com/share/artist/EQLn7fP29oiXDCuEBT6CfFgS",
  deezer_url: "https://www.deezer.com/en/artist/93661632",
  soundcloud_url: "https://soundcloud.com/user-778104909",
  instagram_url: "https://www.instagram.com/ishkevin_/",
  tiktok_url: "https://www.tiktok.com/@ishkevin_",
  x_url: "https://twitter.com/Ishkevin_",
  facebook_url: "https://web.facebook.com/ishkevin.forill",
};

function textFromSetting(value: unknown): string {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "text" in value) return String((value as { text?: unknown }).text ?? "");
  return "";
}
function safeError(error: { message?: string } | null | undefined) {
  return error?.message || "Something went wrong. Please try again.";
}
function Field({ label, value, onChange, placeholder = "", type = "text", required = false }: {
  label: string; value: string; onChange: (value: string) => void; placeholder?: string; type?: string; required?: boolean;
}) {
  return (
    <label className="block text-xs font-bold text-white/65">
      {label}
      <input type={type} value={value} required={required} onChange={(event) => onChange(event.target.value)} placeholder={placeholder}
        className="mt-2 w-full rounded-lg border border-white/10 bg-[#171A1D] px-3.5 py-3 text-sm text-white outline-none transition focus:border-[#E7474F]" />
    </label>
  );
}
function TextArea({ label, value, onChange, rows = 3 }: {
  label: string; value: string; onChange: (value: string) => void; rows?: number;
}) {
  return (
    <label className="block text-xs font-bold text-white/65">
      {label}
      <textarea value={value} onChange={(event) => onChange(event.target.value)} rows={rows}
        className="mt-2 w-full resize-y rounded-lg border border-white/10 bg-[#171A1D] px-3.5 py-3 text-sm text-white outline-none transition focus:border-[#E7474F]" />
    </label>
  );
}
function Switch({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-white/65">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="h-4 w-4 accent-[#E7474F]" />
      {label}
    </label>
  );
}
function PanelTitle({ eyebrow, title, detail }: { eyebrow: string; title: string; detail?: string }) {
  return <div className="mb-6"><p className="text-[9px] font-black uppercase tracking-[0.28em] text-[#E7474F]">{eyebrow}</p><h2 className="mt-2 text-2xl font-black uppercase sm:text-3xl">{title}<span className="text-[#E7474F]">.</span></h2>{detail && <p className="mt-2 text-xs leading-6 text-white/45">{detail}</p>}</div>;
}
function StatusPill({ published }: { published: boolean }) {
  return <span className={`rounded-full px-2.5 py-1 text-[9px] font-black uppercase tracking-wider ${published ? "bg-[#E7474F]/15 text-[#E7474F]" : "bg-white/10 text-white/45"}`}>{published ? "Published" : "Draft"}</span>;
}

export default function AdminPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [checking, setChecking] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [notice, setNotice] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [loadingData, setLoadingData] = useState(true);
  const [saving, setSaving] = useState(false);

  const [releases, setReleases] = useState<ReleaseRow[]>([]);
  const [honours, setHonours] = useState<HonourRow[]>([]);
  const [events, setEvents] = useState<EventRow[]>([]);
  const [views, setViews] = useState<ViewRow[]>([]);
  const [clicks, setClicks] = useState<ClickRow[]>([]);
  const [media, setMedia] = useState<MediaRow[]>([]);
  const [viewCount, setViewCount] = useState(0);
  const [clickCount, setClickCount] = useState(0);
  const [releaseDraft, setReleaseDraft] = useState<ReleaseDraft>(blankRelease);
  const [honourDraft, setHonourDraft] = useState<HonourDraft>(blankHonour);
  const [eventDraft, setEventDraft] = useState<EventDraft>(blankEvent);
  const [settings, setSettings] = useState<Record<string, string>>(DEFAULT_SETTINGS);
  const [uploading, setUploading] = useState(false);

  const refreshAll = useCallback(async () => {
    setLoadingData(true);
    setErrorMessage("");
    const [releaseResult, honourResult, eventResult, viewResult, clickResult, mediaResult, viewTotal, clickTotal, settingResult] = await Promise.all([
      supabase.from("releases").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: false }),
      supabase.from("honours").select("*").order("sort_order", { ascending: true }).order("honour_year", { ascending: false }),
      supabase.from("events").select("*").order("starts_at", { ascending: false }),
      supabase.from("page_views").select("id,path,referrer,country,device_type,visitor_id,viewed_at").order("viewed_at", { ascending: false }).limit(100),
      supabase.from("link_clicks").select("id,label,destination_url,page_path,visitor_id,clicked_at").order("clicked_at", { ascending: false }).limit(100),
      supabase.storage.from("artist-media").list("", { limit: 100, sortBy: { column: "created_at", order: "desc" } }),
      supabase.from("page_views").select("id", { count: "exact", head: true }),
      supabase.from("link_clicks").select("id", { count: "exact", head: true }),
      supabase.from("site_settings").select("key,value").eq("is_public", true),
    ]);
    const anyError = releaseResult.error || honourResult.error || eventResult.error || viewResult.error || clickResult.error || mediaResult.error || viewTotal.error || clickTotal.error || settingResult.error;
    if (anyError) setErrorMessage(safeError(anyError));
    setReleases((releaseResult.data ?? []) as ReleaseRow[]);
    setHonours((honourResult.data ?? []) as HonourRow[]);
    setEvents((eventResult.data ?? []) as EventRow[]);
    setViews((viewResult.data ?? []) as ViewRow[]);
    setClicks((clickResult.data ?? []) as ClickRow[]);
    setMedia((mediaResult.data ?? []) as MediaRow[]);
    setViewCount(viewTotal.count ?? 0);
    setClickCount(clickTotal.count ?? 0);
    if (settingResult.data) {
      const next = { ...DEFAULT_SETTINGS };
      for (const item of settingResult.data) next[item.key] = textFromSetting(item.value);
      setSettings(next);
    }
    setLoadingData(false);
  }, []);

  useEffect(() => {
    let active = true;
    supabase.auth.getUser().then(async ({ data, error }) => {
      if (!active) return;
      const user = data.user;
      if (error || !user || user.app_metadata?.role !== "admin") {
        await supabase.auth.signOut();
        router.replace("/admin/login/");
        return;
      }
      setEmail(user.email ?? "");
      setChecking(false);
      await refreshAll();
    });
    return () => { active = false; };
  }, [router, refreshAll]);

  const topPages = useMemo(() => {
    const totals = new Map<string, number>();
    for (const row of views) totals.set(row.path, (totals.get(row.path) ?? 0) + 1);
    return [...totals.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [views]);
  const topLinks = useMemo(() => {
    const totals = new Map<string, { count: number; url: string | null }>();
    for (const row of clicks) {
      const entry = totals.get(row.label) ?? { count: 0, url: row.destination_url };
      entry.count += 1;
      totals.set(row.label, entry);
    }
    return [...totals.entries()].sort((a, b) => b[1].count - a[1].count).slice(0, 6);
  }, [clicks]);
  const publishedReleases = releases.filter((item) => item.is_published).length;
  const publishedEvents = events.filter((item) => item.is_published).length;

  async function signOut() {
    await supabase.auth.signOut();
    router.replace("/admin/login/");
  }
  function updateRelease<K extends keyof ReleaseDraft>(key: K, value: ReleaseDraft[K]) {
    setReleaseDraft((current) => ({ ...current, [key]: value }));
  }
  function updateHonour<K extends keyof HonourDraft>(key: K, value: HonourDraft[K]) {
    setHonourDraft((current) => ({ ...current, [key]: value }));
  }
  function updateEvent<K extends keyof EventDraft>(key: K, value: EventDraft[K]) {
    setEventDraft((current) => ({ ...current, [key]: value }));
  }

  function editRelease(row: ReleaseRow) {
    setReleaseDraft({
      id: row.id, title: row.title, release_type: row.release_type, release_year: row.release_year ? String(row.release_year) : "",
      cover_url: row.cover_url ?? "", description: row.description ?? "", artists: (row.artists ?? []).join(", "),
      spotify_url: row.spotify_url ?? "", apple_music_url: row.apple_music_url ?? "", youtube_url: row.youtube_url ?? "",
      audiomack_url: row.audiomack_url ?? "", boomplay_url: row.boomplay_url ?? "", soundcloud_url: row.soundcloud_url ?? "",
      deezer_url: row.deezer_url ?? "", is_featured: row.is_featured, is_published: row.is_published,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function saveRelease(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true); setNotice(""); setErrorMessage("");
    const payload = {
      title: releaseDraft.title.trim(), release_type: releaseDraft.release_type,
      release_year: releaseDraft.release_year ? Number(releaseDraft.release_year) : null,
      cover_url: releaseDraft.cover_url.trim() || null, description: releaseDraft.description.trim() || null,
      artists: releaseDraft.artists.split(",").map((item) => item.trim()).filter(Boolean),
      spotify_url: releaseDraft.spotify_url.trim() || null, apple_music_url: releaseDraft.apple_music_url.trim() || null,
      youtube_url: releaseDraft.youtube_url.trim() || null, audiomack_url: releaseDraft.audiomack_url.trim() || null,
      boomplay_url: releaseDraft.boomplay_url.trim() || null, soundcloud_url: releaseDraft.soundcloud_url.trim() || null,
      deezer_url: releaseDraft.deezer_url.trim() || null, is_featured: releaseDraft.is_featured,
      is_published: releaseDraft.is_published, updated_at: new Date().toISOString(),
    };
    const result = releaseDraft.id
      ? await supabase.from("releases").update(payload).eq("id", releaseDraft.id)
      : await supabase.from("releases").insert(payload);
    if (result.error) setErrorMessage(safeError(result.error));
    else { setNotice(releaseDraft.id ? "Release updated." : "Release added."); setReleaseDraft(blankRelease()); await refreshAll(); }
    setSaving(false);
  }
  async function deleteRelease(id: string) {
    if (!window.confirm("Delete this release permanently?")) return;
    const { error } = await supabase.from("releases").delete().eq("id", id);
    if (error) setErrorMessage(safeError(error)); else { setNotice("Release deleted."); await refreshAll(); }
  }
  async function toggleRelease(row: ReleaseRow) {
    const { error } = await supabase.from("releases").update({ is_published: !row.is_published }).eq("id", row.id);
    if (error) setErrorMessage(safeError(error)); else await refreshAll();
  }

  function editHonour(row: HonourRow) {
    setHonourDraft({ id: row.id, category: row.category ?? "RECOGNITION & MILESTONES", title: row.title,
      organization: row.organization ?? "", honour_year: row.honour_year ? String(row.honour_year) : "",
      description: row.description ?? "", is_published: row.is_published });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function saveHonour(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setNotice(""); setErrorMessage("");
    const payload = { category: honourDraft.category, title: honourDraft.title.trim(), organization: honourDraft.organization.trim() || null,
      honour_year: honourDraft.honour_year ? Number(honourDraft.honour_year) : null, description: honourDraft.description.trim() || null,
      is_published: honourDraft.is_published };
    const result = honourDraft.id ? await supabase.from("honours").update(payload).eq("id", honourDraft.id) : await supabase.from("honours").insert(payload);
    if (result.error) setErrorMessage(safeError(result.error)); else { setNotice(honourDraft.id ? "Honour updated." : "Honour added."); setHonourDraft(blankHonour()); await refreshAll(); }
    setSaving(false);
  }
  async function deleteHonour(id: string) {
    if (!window.confirm("Delete this honour permanently?")) return;
    const { error } = await supabase.from("honours").delete().eq("id", id);
    if (error) setErrorMessage(safeError(error)); else { setNotice("Honour deleted."); await refreshAll(); }
  }
  async function toggleHonour(row: HonourRow) {
    const { error } = await supabase.from("honours").update({ is_published: !row.is_published }).eq("id", row.id);
    if (error) setErrorMessage(safeError(error)); else await refreshAll();
  }

  function editEvent(row: EventRow) {
    setEventDraft({ id: row.id, title: row.title, venue: row.venue ?? "", city: row.city ?? "", country: row.country ?? "",
      starts_at: row.starts_at ? new Date(row.starts_at).toISOString().slice(0, 16) : "", ticket_url: row.ticket_url ?? "",
      poster_url: row.poster_url ?? "", description: row.description ?? "", is_published: row.is_published });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function saveEvent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    setErrorMessage("");
    const title = eventDraft.title.trim();
    if (!title) {
      setErrorMessage("Enter an event title before saving.");
      return;
    }
    setSaving(true);
    const payload = { title, venue: eventDraft.venue.trim() || null, city: eventDraft.city.trim() || null,
      country: eventDraft.country.trim() || null, starts_at: eventDraft.starts_at ? new Date(eventDraft.starts_at).toISOString() : null,
      ticket_url: eventDraft.ticket_url.trim() || null, poster_url: eventDraft.poster_url.trim() || null,
      description: eventDraft.description.trim() || null, is_published: eventDraft.is_published };
    const result = eventDraft.id
      ? await supabase.from("events").update(payload).eq("id", eventDraft.id).select("id,title,is_published").single()
      : await supabase.from("events").insert(payload).select("id,title,is_published").single();
    if (result.error) {
      setErrorMessage(safeError(result.error));
    } else {
      setNotice(result.data.is_published ? "Success! Your event and poster are now published on the website Events section." : "Event saved as a draft. Turn on “Published on website” and save again to display it.");
      setEventDraft(blankEvent());
      await refreshAll();
    }
    setSaving(false);
  }
  async function uploadEventPoster(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true); setNotice(""); setErrorMessage("");
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/avif"];
    if (!allowed.includes(file.type)) {
      setErrorMessage("Choose a JPG, PNG, WebP or AVIF image.");
      setUploading(false); event.target.value = ""; return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage("Event poster must be 10 MB or smaller.");
      setUploading(false); event.target.value = ""; return;
    }
    const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const safeName = file.name.split(".").slice(0, -1).join(".").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "event";
    const path = `event-${Date.now()}-${safeName}.${extension}`;
    const { error } = await supabase.storage.from("artist-media").upload(path, file, {
      contentType: file.type, cacheControl: "3600", upsert: false,
    });
    if (error) {
      setErrorMessage(safeError(error));
    } else {
      const { data } = supabase.storage.from("artist-media").getPublicUrl(path);
      setEventDraft((current) => ({ ...current, poster_url: data.publicUrl }));
      setNotice("Poster uploaded successfully. Click “Save event & publish” below to put this event on the website.");
      await refreshAll();
    }
    setUploading(false); event.target.value = "";
  }

  async function deleteEvent(id: string) {
    if (!window.confirm("Delete this event permanently?")) return;
    const { error } = await supabase.from("events").delete().eq("id", id);
    if (error) setErrorMessage(safeError(error)); else { setNotice("Event deleted."); await refreshAll(); }
  }
  async function toggleEvent(row: EventRow) {
    const { error } = await supabase.from("events").update({ is_published: !row.is_published }).eq("id", row.id);
    if (error) setErrorMessage(safeError(error)); else await refreshAll();
  }

  async function uploadMedia(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true); setNotice(""); setErrorMessage("");
    if (!file.type.startsWith("image/")) { setErrorMessage("Please choose an image file."); setUploading(false); event.target.value = ""; return; }
    if (file.size > 10 * 1024 * 1024) { setErrorMessage("Image must be 10 MB or smaller."); setUploading(false); event.target.value = ""; return; }
    const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const cleanName = file.name.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) || "image";
    const path = `${Date.now()}-${cleanName}.${extension}`;
    const { error } = await supabase.storage.from("artist-media").upload(path, file, { contentType: file.type, cacheControl: "3600", upsert: false });
    if (error) setErrorMessage(safeError(error)); else { setNotice("Image uploaded. Copy its public URL to use it in a release or site setting."); await refreshAll(); }
    setUploading(false); event.target.value = "";
  }
  async function deleteMedia(name: string) {
    if (!window.confirm("Delete this image from the media library? Any page using its URL will stop displaying it.")) return;
    const { error } = await supabase.storage.from("artist-media").remove([name]);
    if (error) setErrorMessage(safeError(error)); else { setNotice("Image deleted."); await refreshAll(); }
  }
  async function copyMediaUrl(name: string) {
    const { data } = supabase.storage.from("artist-media").getPublicUrl(name);
    await navigator.clipboard.writeText(data.publicUrl);
    setNotice("Public image URL copied.");
  }

  async function setMediaAsAboutImage(name: string) {
    const { data } = supabase.storage.from("artist-media").getPublicUrl(name);
    const publicUrl = data.publicUrl;
    const { error } = await supabase.from("site_settings").upsert({
      key: "about_image",
      value: { text: publicUrl },
      is_public: true,
      updated_at: new Date().toISOString(),
    }, { onConflict: "key" });
    if (error) {
      setErrorMessage(safeError(error));
      return;
    }
    setSettings((current) => ({ ...current, about_image: publicUrl }));
    setNotice("Image is now visible in the public website's About section.");
  }
  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setNotice(""); setErrorMessage("");
    const rows = Object.entries(settings).map(([key, text]) => ({ key, value: { text }, is_public: true, updated_at: new Date().toISOString() }));
    const { error } = await supabase.from("site_settings").upsert(rows, { onConflict: "key" });
    if (error) setErrorMessage(safeError(error)); else setNotice("Website settings saved. Public pages will use the updated values.");
    setSaving(false);
  }

  if (checking) return <main className="flex min-h-screen items-center justify-center bg-[#111416] text-sm text-white/60">Verifying administrator access...</main>;

  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: "overview", label: "Overview" }, { id: "releases", label: "Music", count: releases.length },
    { id: "honours", label: "Honours", count: honours.length }, { id: "events", label: "Events", count: events.length },
    { id: "media", label: "Media", count: media.length }, { id: "settings", label: "Site settings" },
  ];

  return (
    <main className="admin-shell min-h-screen bg-[#111416] px-4 py-7 text-white sm:px-6 sm:py-10">
      <div className="mx-auto max-w-7xl">
        <header className="admin-topbar flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div><p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#E7474F]">Trappish Records</p><h1 className="mt-2 text-3xl font-black uppercase sm:text-4xl">Admin dashboard<span className="text-[#E7474F]">.</span></h1><p className="mt-2 text-xs text-white/45">Signed in as {email}</p></div>
          <div className="flex items-center gap-2"><a href="/" className="rounded-full border border-white/15 px-4 py-2.5 text-[10px] font-bold uppercase tracking-widest hover:border-[#E7474F]">View website ↗</a><button onClick={signOut} className="rounded-full border border-white/20 px-4 py-2.5 text-[10px] font-bold uppercase tracking-widest hover:border-[#E7474F]">Sign out</button></div>
        </header>

        <nav className="admin-tabs mt-7 flex gap-2 overflow-x-auto pb-2">
          {tabs.map((tab) => <button type="button" key={tab.id} aria-pressed={activeTab === tab.id} onClick={() => { setActiveTab(tab.id); setNotice(""); setErrorMessage(""); }}
            className={`shrink-0 rounded-full px-4 py-2.5 text-[10px] font-black uppercase tracking-widest transition ${activeTab === tab.id ? "bg-[#E7474F] text-black" : "border border-white/10 bg-[#1B1F22] text-white/55 hover:border-[#E7474F] hover:text-white"}`}>
            {tab.label}{tab.count !== undefined && <span className="ml-2 opacity-60">{tab.count}</span>}
          </button>)}
        </nav>

        {(notice || errorMessage) && <div className={`mt-5 rounded-lg border px-4 py-3 text-xs ${errorMessage ? "border-red-400/30 bg-red-400/10 text-red-200" : "border-[#E7474F]/25 bg-[#E7474F]/10 text-[#9af0c4]"}`}>{errorMessage || notice}</div>}
        {loadingData && <p className="mt-5 text-xs text-white/40">Loading dashboard data…</p>}

        {activeTab === "overview" && (
          <section className="mt-8">
            <PanelTitle eyebrow="At a glance" title="Website activity" detail="Live totals from your site's analytics tables, plus recent traffic and outbound platform clicks." />
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {[
                ["Total page views", viewCount.toLocaleString(), "All recorded visits"],
                ["Outbound link clicks", clickCount.toLocaleString(), "Music and social links"],
                ["Published releases", publishedReleases.toLocaleString(), `${releases.length} saved in catalogue`],
                ["Published events", publishedEvents.toLocaleString(), `${events.length} saved events`],
              ].map(([label, value, note]) => <div key={label} className="rounded-xl border border-white/10 bg-[#1B1F22] p-5"><p className="text-[9px] font-black uppercase tracking-widest text-white/40">{label}</p><p className="mt-3 text-3xl font-black tabular-nums">{value}</p><p className="mt-2 text-[10px] text-white/35">{note}</p></div>)}
            </div>
            <div className="mt-6 grid gap-5 lg:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-[#1B1F22] p-5">
                <h3 className="text-sm font-black uppercase">Most viewed pages</h3>
                <p className="mt-1 text-[10px] text-white/35">Based on the latest 100 recorded page views.</p>
                <div className="mt-5 space-y-4">{topPages.length ? topPages.map(([path, count]) => <div key={path}><div className="mb-1 flex justify-between gap-3 text-xs"><span className="truncate text-white/70">{path}</span><b className="text-[#E7474F]">{count}</b></div><div className="h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-[#E7474F]" style={{ width: `${Math.max(5, count / (topPages[0]?.[1] ?? 1) * 100)}%` }} /></div></div>) : <p className="py-6 text-xs text-white/35">No visits recorded yet. Page-view tracking is active once the latest website build is live.</p>}</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#1B1F22] p-5">
                <h3 className="text-sm font-black uppercase">Most clicked links</h3>
                <p className="mt-1 text-[10px] text-white/35">Based on the latest 100 outbound clicks.</p>
                <div className="mt-5 space-y-3">{topLinks.length ? topLinks.map(([label, item]) => <div key={label} className="flex items-center justify-between gap-3 border-b border-white/[0.06] pb-3 text-xs"><span className="min-w-0 truncate text-white/70">{label}</span><b className="shrink-0 text-[#E7474F]">{item.count}</b></div>) : <p className="py-6 text-xs text-white/35">No link clicks recorded yet.</p>}</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#1B1F22] p-5 lg:col-span-2">
                <h3 className="text-sm font-black uppercase">Recent visits</h3>
                <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[560px] text-left text-xs"><thead className="text-[9px] uppercase tracking-widest text-white/35"><tr><th className="pb-3">Page</th><th className="pb-3">Device</th><th className="pb-3">Country</th><th className="pb-3">Time</th></tr></thead><tbody>{views.slice(0, 10).map((row) => <tr key={row.id} className="border-t border-white/[0.06] text-white/60"><td className="py-3">{row.path}</td><td>{row.device_type ?? "—"}</td><td>{row.country ?? "—"}</td><td>{new Date(row.viewed_at).toLocaleString()}</td></tr>)}</tbody></table>{!views.length && <p className="py-5 text-xs text-white/35">Visits will appear here as people browse the site.</p>}</div>
              </div>
            </div>
            <button onClick={refreshAll} className="mt-5 rounded-full border border-white/15 px-4 py-2.5 text-[10px] font-bold uppercase tracking-widest hover:border-[#E7474F]">Refresh analytics ↻</button>
          </section>
        )}

        {activeTab === "releases" && (
          <section className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <div className="rounded-xl border border-white/10 bg-[#1B1F22] p-5 sm:p-6">
              <PanelTitle eyebrow="Catalogue management" title={releaseDraft.id ? "Edit release" : "Add a release"} detail="Manage albums, EPs, singles and collaborations. Published releases appear on the public music page." />
              <form onSubmit={saveRelease} className="space-y-4">
                <Field label="Release title" value={releaseDraft.title} onChange={(v) => updateRelease("title", v)} />
                <div className="grid grid-cols-2 gap-3">
                  <label className="block text-xs font-bold text-white/65">Type<select value={releaseDraft.release_type} onChange={(e) => updateRelease("release_type", e.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#171A1D] px-3 py-3 text-sm text-white"><option value="album">Album</option><option value="ep">EP</option><option value="single">Single</option><option value="collaboration">Collaboration</option></select></label>
                  <Field label="Year" type="number" value={releaseDraft.release_year} onChange={(v) => updateRelease("release_year", v)} placeholder="2026" />
                </div>
                <Field label="Cover image URL" value={releaseDraft.cover_url} onChange={(v) => updateRelease("cover_url", v)} placeholder="Paste a public media URL" />
                <Field label="Featured artists (comma separated)" value={releaseDraft.artists} onChange={(v) => updateRelease("artists", v)} placeholder="Artist one, Artist two" />
                <TextArea label="Description" value={releaseDraft.description} onChange={(v) => updateRelease("description", v)} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Spotify URL" value={releaseDraft.spotify_url} onChange={(v) => updateRelease("spotify_url", v)} />
                  <Field label="Apple Music URL" value={releaseDraft.apple_music_url} onChange={(v) => updateRelease("apple_music_url", v)} />
                  <Field label="YouTube URL" value={releaseDraft.youtube_url} onChange={(v) => updateRelease("youtube_url", v)} />
                  <Field label="Audiomack URL" value={releaseDraft.audiomack_url} onChange={(v) => updateRelease("audiomack_url", v)} />
                  <Field label="Boomplay URL" value={releaseDraft.boomplay_url} onChange={(v) => updateRelease("boomplay_url", v)} />
                  <Field label="Deezer URL" value={releaseDraft.deezer_url} onChange={(v) => updateRelease("deezer_url", v)} />
                  <Field label="SoundCloud URL" value={releaseDraft.soundcloud_url} onChange={(v) => updateRelease("soundcloud_url", v)} />
                </div>
                <div className="flex flex-wrap gap-5 rounded-lg bg-[#171A1D] p-3"><Switch label="Featured release" checked={releaseDraft.is_featured} onChange={(v) => updateRelease("is_featured", v)} /><Switch label="Published on website" checked={releaseDraft.is_published} onChange={(v) => updateRelease("is_published", v)} /></div>
                <div className="flex flex-wrap gap-2"><button disabled={saving} className="rounded-full bg-[#E7474F] px-5 py-3 text-[10px] font-black uppercase tracking-widest text-black disabled:opacity-50">{saving ? "Saving…" : releaseDraft.id ? "Save changes" : "Add release"}</button>{releaseDraft.id && <button type="button" onClick={() => setReleaseDraft(blankRelease())} className="rounded-full border border-white/15 px-5 py-3 text-[10px] font-bold uppercase tracking-widest">Cancel edit</button>}</div>
              </form>
            </div>
            <div>
              <div className="mb-4 flex items-end justify-between"><div><p className="text-[9px] font-black uppercase tracking-widest text-[#E7474F]">Your catalogue</p><h3 className="mt-2 text-xl font-black uppercase">All releases ({releases.length})</h3></div><button onClick={refreshAll} className="text-[10px] font-bold text-white/45 hover:text-[#E7474F]">Refresh ↻</button></div>
              <div className="space-y-2">{releases.map((row) => <article key={row.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-[#1B1F22] p-3">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[#343A40]">{row.cover_url ? <img src={row.cover_url} alt="" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-xs font-black text-[#E7474F]">IK.</div>}</div>
                <div className="min-w-0 flex-1"><p className="truncate text-xs font-black uppercase">{row.title}</p><p className="mt-1 text-[9px] uppercase tracking-wider text-white/35">{row.release_type} {row.release_year ? `· ${row.release_year}` : ""}</p><div className="mt-2"><StatusPill published={row.is_published} /></div></div>
                <div className="flex gap-2"><button onClick={() => void toggleRelease(row)} className="rounded-full border border-white/10 px-3 py-2 text-[9px] font-bold uppercase">{row.is_published ? "Unpublish" : "Publish"}</button><button onClick={() => editRelease(row)} className="rounded-full border border-[#E7474F]/30 px-3 py-2 text-[9px] font-bold uppercase text-[#E7474F]">Edit</button><button onClick={() => void deleteRelease(row.id)} className="rounded-full border border-red-400/20 px-3 py-2 text-[9px] font-bold uppercase text-red-300">Delete</button></div>
              </article>)}{!releases.length && <p className="rounded-xl border border-dashed border-white/15 p-8 text-center text-xs text-white/40">No releases saved yet. Add the first one using the form.</p>}</div>
            </div>
          </section>
        )}

        {activeTab === "honours" && (
          <section className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <div className="rounded-xl border border-white/10 bg-[#1B1F22] p-5 sm:p-6"><PanelTitle eyebrow="Awards and milestones" title={honourDraft.id ? "Edit honour" : "Add honour"} detail="Add media recognition, nominations, awards and career milestones." />
              <form onSubmit={saveHonour} className="space-y-4">
                <Field label="Title" value={honourDraft.title} onChange={(v) => updateHonour("title", v)} />
                <Field label="Organization / award body" value={honourDraft.organization} onChange={(v) => updateHonour("organization", v)} />
                <label className="block text-xs font-bold text-white/65">Category<select value={honourDraft.category} onChange={(e) => updateHonour("category", e.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#171A1D] px-3 py-3 text-sm text-white"><option>INTERNATIONAL MEDIA RECOGNITION</option><option>AWARD NOMINATIONS &amp; COMPETITIONS</option><option>CAREER MILESTONES &amp; INSTITUTIONAL HONOURS</option><option>OTHER RECOGNITION</option></select></label>
                <Field label="Year" type="number" value={honourDraft.honour_year} onChange={(v) => updateHonour("honour_year", v)} placeholder="2026" />
                <TextArea label="Description" value={honourDraft.description} onChange={(v) => updateHonour("description", v)} />
                <Switch label="Published on website" checked={honourDraft.is_published} onChange={(v) => updateHonour("is_published", v)} />
                <div className="flex flex-wrap gap-2"><button disabled={saving} className="rounded-full bg-[#E7474F] px-5 py-3 text-[10px] font-black uppercase tracking-widest text-black">{saving ? "Saving…" : honourDraft.id ? "Save changes" : "Add honour"}</button>{honourDraft.id && <button type="button" onClick={() => setHonourDraft(blankHonour())} className="rounded-full border border-white/15 px-5 py-3 text-[10px] font-bold uppercase tracking-widest">Cancel edit</button>}</div>
              </form>
            </div>
            <div className="space-y-2">{honours.map((row) => <article key={row.id} className="rounded-xl border border-white/10 bg-[#1B1F22] p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><p className="text-[9px] font-black uppercase tracking-widest text-[#E7474F]">{row.category}</p><h3 className="mt-2 text-sm font-black uppercase">{row.title}</h3><p className="mt-1 text-[10px] text-white/40">{row.organization ?? "—"} {row.honour_year ? `· ${row.honour_year}` : ""}</p>{row.description && <p className="mt-2 text-xs leading-5 text-white/50">{row.description}</p>}<div className="mt-3"><StatusPill published={row.is_published} /></div></div><div className="flex gap-2"><button onClick={() => void toggleHonour(row)} className="rounded-full border border-white/10 px-3 py-2 text-[9px] font-bold uppercase">{row.is_published ? "Unpublish" : "Publish"}</button><button onClick={() => editHonour(row)} className="rounded-full border border-[#E7474F]/30 px-3 py-2 text-[9px] font-bold uppercase text-[#E7474F]">Edit</button><button onClick={() => void deleteHonour(row.id)} className="rounded-full border border-red-400/20 px-3 py-2 text-[9px] font-bold uppercase text-red-300">Delete</button></div></div></article>)}{!honours.length && <p className="rounded-xl border border-dashed border-white/15 p-8 text-center text-xs text-white/40">No honours saved yet.</p>}</div>
          </section>
        )}

        {activeTab === "events" && (
          <section className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <div className="rounded-xl border border-white/10 bg-[#1B1F22] p-5 sm:p-6"><PanelTitle eyebrow="Live appearances" title={eventDraft.id ? "Edit event" : "Add event"} detail="Publish concerts, appearances, listening parties and other upcoming events." />
              <form onSubmit={saveEvent} className="space-y-4">
                <Field label="Event title" value={eventDraft.title} onChange={(v) => updateEvent("title", v)} required />
                <div className="grid grid-cols-2 gap-3"><Field label="Venue" value={eventDraft.venue} onChange={(v) => updateEvent("venue", v)} /><Field label="City" value={eventDraft.city} onChange={(v) => updateEvent("city", v)} /></div>
                <div className="grid grid-cols-2 gap-3"><Field label="Country" value={eventDraft.country} onChange={(v) => updateEvent("country", v)} /><Field label="Date & time" type="datetime-local" value={eventDraft.starts_at} onChange={(v) => updateEvent("starts_at", v)} /></div>
                <Field label="Ticket / event URL" value={eventDraft.ticket_url} onChange={(v) => updateEvent("ticket_url", v)} />
                <TextArea label="Description" value={eventDraft.description} onChange={(v) => updateEvent("description", v)} />
                <Switch label="Published on website" checked={eventDraft.is_published} onChange={(v) => updateEvent("is_published", v)} />
                <div className="space-y-3 rounded-xl border border-white/10 bg-[#171A1D] p-4">
                  <div>
                    <p className="text-xs font-black uppercase tracking-wider text-white">Event poster / photo</p>
                    <p className="mt-1 text-[10px] leading-5 text-white/45">Upload a JPG, PNG, WebP or AVIF flyer or artist photo (maximum 10 MB).</p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center rounded-full bg-[#E7474F] px-4 py-2.5 text-[9px] font-black uppercase tracking-widest text-white">
                    {uploading ? "Uploading…" : "Choose poster image"}
                    <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={uploading} onChange={uploadEventPoster} className="hidden" />
                  </label>
                  <Field label="Or paste poster image URL" value={eventDraft.poster_url} onChange={(v) => updateEvent("poster_url", v)} placeholder="https://..." />
                  {eventDraft.poster_url && <div className="overflow-hidden rounded-lg border border-white/10 bg-black/30">
                    <img src={eventDraft.poster_url} alt="Event poster preview" className="max-h-64 w-full object-contain" />
                    <button type="button" onClick={() => updateEvent("poster_url", "")} className="m-3 rounded-full border border-white/20 px-3 py-2 text-[9px] font-bold uppercase text-white/70">Remove poster</button>
                  </div>}
                </div>
                <div className="sticky bottom-3 z-10 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E7474F]/30 bg-[#202529]/95 p-3 shadow-2xl backdrop-blur">
                  <p className="text-[10px] leading-5 text-white/60">Your event goes live after you save it.</p>
                  <button type="submit" disabled={saving || uploading} className="rounded-full bg-[#E7474F] px-6 py-3 text-[10px] font-black uppercase tracking-widest text-white shadow-lg hover:bg-white hover:text-black disabled:cursor-not-allowed disabled:opacity-50">
                    {saving ? "Publishing…" : eventDraft.id ? "Save event & publish" : "Save event & publish"}
                  </button>
                </div>
              </form>
            </div>
            <div className="space-y-3">{events.map((row) => <article key={row.id} className="overflow-hidden rounded-xl border border-white/10 bg-[#1B1F22]"><div className="aspect-[16/7] w-full bg-black/30">{row.poster_url ? <img src={row.poster_url} alt={`${row.title} event poster`} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-[10px] font-bold uppercase tracking-[0.25em] text-white/25">No event poster uploaded</div>}</div><div className="flex flex-wrap items-start justify-between gap-3 p-4"><div className="min-w-0"><h3 className="text-sm font-black uppercase">{row.title}</h3><p className="mt-1 text-[10px] text-white/40">{[row.venue,row.city,row.country].filter(Boolean).join(" · ") || "Venue to be announced"}</p><p className="mt-1 text-[10px] text-[#E7474F]">{row.starts_at ? new Date(row.starts_at).toLocaleString() : "Date to be announced"}</p>{row.description && <p className="mt-2 text-xs leading-5 text-white/50">{row.description}</p>}<div className="mt-3"><StatusPill published={row.is_published} /></div></div><div className="flex gap-2"><button onClick={() => void toggleEvent(row)} className="rounded-full border border-white/10 px-3 py-2 text-[9px] font-bold uppercase">{row.is_published ? "Unpublish" : "Publish"}</button><button onClick={() => editEvent(row)} className="rounded-full border border-[#E7474F]/30 px-3 py-2 text-[9px] font-bold uppercase text-[#E7474F]">Edit</button><button onClick={() => void deleteEvent(row.id)} className="rounded-full border border-red-400/20 px-3 py-2 text-[9px] font-bold uppercase text-red-300">Delete</button></div></div></article>)}{!events.length && <p className="rounded-xl border border-dashed border-white/15 p-8 text-center text-xs text-white/40">No events yet. Add a show or appearance to publish it on the website.</p>}</div>
          </section>
        )}

        {activeTab === "media" && (
          <section className="mt-8">
            <PanelTitle eyebrow="Photo library" title="Media manager" detail="Upload approved artist photos and artwork to Supabase Storage. Copy a public URL to use it as a release cover or homepage image." />
            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-white/10 bg-[#1B1F22] p-5">
              <label className="inline-flex cursor-pointer items-center rounded-full bg-[#E7474F] px-5 py-3 text-[10px] font-black uppercase tracking-widest text-black">{uploading ? "Uploading…" : "Upload image +"}<input type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/svg+xml" disabled={uploading} onChange={uploadMedia} className="hidden" /></label>
              <p className="text-[10px] leading-5 text-white/40">JPEG, PNG, WebP, AVIF or SVG · maximum 10 MB per file.</p>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">{media.filter((item) => item.name && !item.name.endsWith("/")).map((item) => {
              const publicUrl = supabase.storage.from("artist-media").getPublicUrl(item.name).data.publicUrl;
              return <article key={item.name} className="overflow-hidden rounded-xl border border-white/10 bg-[#1B1F22]"><div className="aspect-square bg-[#2B3035]"><img src={publicUrl} alt={item.name} className="h-full w-full object-cover" loading="lazy" /></div><div className="p-3"><p className="truncate text-[10px] font-bold">{item.name}</p><p className="mt-1 text-[9px] text-white/35">{item.metadata?.size ? `${(item.metadata.size / 1024 / 1024).toFixed(2)} MB` : "Image file"}</p><div className="mt-3 grid grid-cols-2 gap-2">
                  <button onClick={() => void setMediaAsAboutImage(item.name)} className={`col-span-2 rounded-full px-2 py-2 text-[9px] font-black uppercase ${settings.about_image === publicUrl ? "bg-white text-black" : "bg-[#E7474F] text-black"}`}>
                    {settings.about_image === publicUrl ? "Currently on website ✓" : "Show in About section"}
                  </button>
                  <button onClick={() => void copyMediaUrl(item.name)} className="rounded-full border border-white/15 px-2 py-2 text-[9px] font-bold uppercase text-white/80">Copy URL</button>
                  <button onClick={() => void deleteMedia(item.name)} className="rounded-full border border-red-400/20 px-2 py-2 text-[9px] font-bold uppercase text-red-300">Delete</button>
                </div></div></article>;
            })}</div>
            {!media.length && <p className="mt-5 rounded-xl border border-dashed border-white/15 p-8 text-center text-xs text-white/40">Your uploaded images will appear here.</p>}
          </section>
        )}

        {activeTab === "settings" && (
          <section className="mt-8 max-w-4xl">
            <PanelTitle eyebrow="Public website controls" title="Site settings" detail="Change the homepage hero, artist introduction and the streaming/social profile links without editing code." />
            <form onSubmit={saveSettings} className="space-y-6 rounded-xl border border-white/10 bg-[#1B1F22] p-5 sm:p-7">
              <div><h3 className="mb-4 text-xs font-black uppercase tracking-widest text-[#E7474F]">Homepage content</h3><div className="space-y-4"><Field label="Hero image URL" value={settings.hero_image} onChange={(v) => setSettings((s) => ({ ...s, hero_image: v }))} placeholder="Upload in Media and paste the public URL" /><Field label="About section photo URL" value={settings.about_image} onChange={(v) => setSettings((s) => ({ ...s, about_image: v }))} placeholder="Choose an image from Media" /><TextArea label="Hero introduction" value={settings.tagline} onChange={(v) => setSettings((s) => ({ ...s, tagline: v }))} rows={3} /><TextArea label="Artist biography" value={settings.biography} onChange={(v) => setSettings((s) => ({ ...s, biography: v }))} rows={4} /></div></div>
              <div className="border-t border-white/10 pt-5"><h3 className="mb-4 text-xs font-black uppercase tracking-widest text-[#E7474F]">Streaming platforms</h3><div className="grid gap-3 sm:grid-cols-2">{[["spotify_url","Spotify"],["apple_music_url","Apple Music"],["youtube_url","YouTube"],["audiomack_url","Audiomack"],["boomplay_url","Boomplay"],["deezer_url","Deezer"],["soundcloud_url","SoundCloud"]].map(([key,label]) => <Field key={key} label={label} value={settings[key]} onChange={(v) => setSettings((s) => ({ ...s, [key]: v }))} />)}</div></div>
              <div className="border-t border-white/10 pt-5"><h3 className="mb-4 text-xs font-black uppercase tracking-widest text-[#E7474F]">Social profiles</h3><div className="grid gap-3 sm:grid-cols-2">{[["instagram_url","Instagram"],["tiktok_url","TikTok"],["x_url","X"],["facebook_url","Facebook"]].map(([key,label]) => <Field key={key} label={label} value={settings[key]} onChange={(v) => setSettings((s) => ({ ...s, [key]: v }))} />)}</div></div>
              <button disabled={saving} className="rounded-full bg-[#E7474F] px-6 py-3 text-[10px] font-black uppercase tracking-widest text-black disabled:opacity-50">{saving ? "Saving…" : "Save website settings"}</button>
            </form>
          </section>
        )}

        <footer className="admin-footer mt-14 border-t border-white/10 pt-5 text-[9px] font-bold uppercase tracking-[0.2em] text-white/30">
          <div className="flex flex-wrap items-center justify-between gap-3"><span>ISH KEVIN · TRAPPISH RECORDS</span><span>Admin workspace · Secure Supabase access</span></div>
        </footer>
      </div>
    </main>
  );
}
