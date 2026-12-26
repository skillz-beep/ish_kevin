
"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { supabase } from "@/lib/supabase";

const platforms = [
  { name: "Spotify", url: "https://open.spotify.com/artist/27rjDVGfZG4eorQwrZt2ZD", color: "#1DB954", icon: "spotify" },
  { name: "Apple Music", url: "https://music.apple.com/artist/ish-kevin/1520975217", color: "#FFFFFF", icon: "apple" },
  { name: "YouTube", url: "https://www.youtube.com/@IshKevin", color: "#FF0033", icon: "youtube" },
  { name: "Audiomack", url: "https://audiomack.com/ish-kevin", color: "#FFA200", icon: "audiomack" },
  { name: "Boomplay", url: "https://www.boomplay.com/share/artist/EQLn7fP29oiXDCuEBT6CfFgS", color: "#F5C518", icon: "boomplay" },
  { name: "Deezer", url: "https://www.deezer.com/en/artist/93661632", color: "#A238FF", icon: "deezer" },
  { name: "SoundCloud", url: "https://soundcloud.com/user-778104909", color: "#FF5500", icon: "soundcloud" },
];

const socials = [
  { name: "Instagram", url: "https://www.instagram.com/ishkevin_/", color: "#E4405F", icon: "instagram" },
  { name: "TikTok", url: "https://www.tiktok.com/@ishkevin_", color: "#25F4EE", icon: "tiktok" },
  { name: "X", url: "https://twitter.com/Ishkevin_", color: "#FFFFFF", icon: "x" },
  { name: "Facebook", url: "https://web.facebook.com/ishkevin.forill", color: "#1877F2", icon: "facebook" },
  { name: "YouTube", url: "https://www.youtube.com/@IshKevin", color: "#FF0033", icon: "youtube" },
];

const albums = [
  {
    title: "Trappish III",
    year: "2026",
    image: "https://cdnx.premiumread.com/?f=webp&q=85&url=https%3A%2F%2Fwww.newtimes.co.rw%2Fthenewtimes%2Fuploads%2Fimages%2F2026%2F09%2F18%2F115000.jpg&w=1992",
  },
  {
    title: "Blood Sweat & Tears",
    year: "2023",
    image: "https://i.audiomack.com/ish-kevin/72e9564dbb.webp?width=600",
  },
  {
    title: "Trappish II",
    year: "2022",
    image: "https://media.afrocharts.com/file/afrocharts-media/uploads/2022/3/ishkevin--p-CZRTODWLujM-1-afrocharts-623de93c370e6b718dbb9a9.jpg",
  },
  {
    title: "Trappish Music",
    year: "2019",
    image: "https://i.audiomack.com/ish-kevin/063906948b.webp?width=600",
  },
];

const eps = [
  {
    title: "Semana",
    year: "2024",
    image: "https://assets.audiomack.com/ish-kevin/f6ff5acd2e5d459b7e1017755782524b6a8ca9df5d47377d06c7a1af5a387efb.jpeg?height=1000&max=true&width=1000",
  },
  {
    title: "Long Way Up",
    year: "2023",
    image: "https://i.scdn.co/image/ab67616d0000b273a66a9e67004007ffe4523ed5",
  },
  {
    title: "Kagacuku",
    year: "2023",
    image: "https://media.afrocharts.com/file/afrocharts-media/uploads/2023/11/1200x1200bf-60-afrocharts-655fcf3cef57f7f4893ad2e-500x500.jpg",
  },
  {
    title: "Drill Movement",
    year: "2021",
    image: "",
  },
];

const singles = [
  "Abajeune (Intro)", "Aura", "Loved & Hated", "Greatness",
  "VIP Access", "Amakosi", "No Cap", "Respectful (Indero)",
  "Gutsinda II", "Intwari (The Cause)", "Rwanda", "Africa Rise",
  "No Body", "Chat Chat", "Henikeni", "Kibasumba",
  "Tugendee", "Waki Waki", "Babahungu T.M.A", "Bizima",
  "Iki?", "Bezos", "Praying for My Downfall", "Long Way",
  "Attention", "Soldier II", "Pause II", "Kiberinka",
];

const collabos = [
  { title: "Question", artists: "Kenny Sol" },
  { title: "Best Friend", artists: "Njerae" },
  { title: "Ndabaga", artists: "Logan Joe, OG2Tone, Pro Zed & BibiBoi" },
  { title: "Body", artists: "Ririmba" },
  { title: "Back 2 Back", artists: "Buruklyn Boyz" },
  { title: "Full Stop", artists: "Juno Kizigenza" },
  { title: "Nahagarika Nkande", artists: "Logan Joe, OG2Tone, Kenny K-Shot & Ririmba" },
  { title: "Clout", artists: "YCee" },
  { title: "Powa", artists: "Confy & Kivumbi King" },
  { title: "Kiberinka", artists: "RMH" },
  { title: "Big Shaq", artists: "Shemi" },
  { title: "Amor", artists: "Igor Mabano" },
  { title: "Uwanjye", artists: "Kagurano Rwimo" },
  { title: "BST", artists: "Young Lunya" },
  { title: "Kill Em With It", artists: "Singah" },
  { title: "Bad Boy", artists: "AV" },
  { title: "Waramutse Rwanda", artists: "Alen Mun" },
  { title: "Mpunga", artists: "Last Queen" },
  { title: "Muri Game", artists: "Ririmba & Pro Zed" },
  { title: "Brocode", artists: "OG2Tone, Ririmba & Kenny K-Shot" },
  { title: "Bakalo", artists: "Papa Cyangwe" },
];

const officialVideos: Record<string, string> = {
  "VIP Access": "YYH0s6DUguA",
  "Best Friend": "bw676ewmt00",
  "Question": "_azZVxdj_QU",
};

function youtubeUrl(title: string, artists = "") {
  const id = officialVideos[title];
  if (id) return `https://www.youtube.com/watch?v=${id}`;
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(`Ish Kevin ${title} ${artists} official`)}`;
}

type DbRelease = {
  id: string; title: string; release_type: string; release_year: number | null;
  cover_url: string | null; artists: string[]; youtube_url: string | null; spotify_url: string | null;
  is_featured: boolean; sort_order: number;
};
type DbHonour = { id: string; category: string; title: string; organization: string | null; honour_year: number | null; description: string | null };
type DbEvent = { id: string; title: string; venue: string | null; city: string | null; country: string | null; starts_at: string | null; ticket_url: string | null; poster_url: string | null; description: string | null };
function releasePublicUrl(row: DbRelease) {
  return row.youtube_url || row.spotify_url || youtubeUrl(row.title, (row.artists ?? []).join(", "));
}
function settingText(value: unknown): string {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "text" in value) return String((value as { text?: unknown }).text ?? "");
  return "";
}

const honours = [
  {
    category: "INTERNATIONAL MEDIA RECOGNITION",
    items: [
      { year: "INTERNATIONAL", title: "Mouv’ — Radio France", description: "Named International Rap Artist of the Week." },
      { year: "2021", title: "The Native", description: "Ranked #9 on The Native’s Top 12 Best African Rappers list." },
      { year: "2021", title: "GRM Daily", description: "Featured in “7 Hard Drill Tracks from Around the World” for No Cap." },
    ],
  },
  {
    category: "AWARD NOMINATIONS & COMPETITIONS",
    items: [
      { year: "2022", title: "Johnnie Walker Africa Top 30", description: "Continental nominee." },
      { year: "2021", title: "Galsen Hip Hop Awards", description: "Nominated in Senegal, including recognition for Best Lyricist." },
      { year: "2021", title: "The Next Pop Star Rwanda", description: "National runner-up." },
    ],
  },
  {
    category: "CAREER MILESTONES & INSTITUTIONAL HONOURS",
    items: [
      { year: "SEPTEMBER 2025", title: "Universal Music Group", description: "Signed a landmark deal." },
      { year: "2023", title: "Trace Awards & Festival", description: "Headlined the opening night festival at Camp Kigali and attended a reception with the President of Rwanda." },
      { year: "2023 — PRESENT", title: "Trappish Records", description: "Founded the Kigali-based independent label and helped pioneer Rwanda’s Kinyatrap and drill movement." },
    ],
  },
];

function BrandIcon({
  type,
  className = "h-5 w-5",
  style,
}: {
  type: string;
  className?: string;
  style?: CSSProperties;
}) {
  const common = {
    className,
    viewBox: "0 0 24 24",
    fill: "currentColor",
    "aria-hidden": true as const,
    style,
  };

  switch (type) {
    case "spotify":
      return <svg {...common}><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.59 14.42a.75.75 0 0 1-1.03.25c-2.83-1.73-6.39-2.12-10.58-1.16a.75.75 0 1 1-.34-1.46c4.59-1.05 8.53-.6 11.7 1.34.35.22.46.68.25 1.03Zm1.47-3.26a.94.94 0 0 1-1.29.31c-3.24-1.99-8.18-2.56-12.01-1.4a.94.94 0 1 1-.54-1.8c4.38-1.33 9.82-.69 13.53 1.59.44.27.58.85.31 1.3Zm.13-3.4C14.3 7.47 8.16 7.27 4.6 8.35a1.13 1.13 0 1 1-.66-2.16c4.08-1.24 10.86-1 15.15 1.54a1.13 1.13 0 0 1-.9 2.03Z" /></svg>;
    case "apple":
      return <svg {...common}><path d="M16.37 12.3c.02 2.3 2.02 3.06 2.04 3.07-.02.05-.32 1.1-1.05 2.18-.63.93-1.29 1.85-2.33 1.87-1.02.02-1.35-.6-2.52-.6s-1.54.58-2.5.62c-1 .04-1.76-1-2.4-1.93-1.31-1.9-2.31-5.37-.96-7.72a3.72 3.72 0 0 1 3.14-1.9c.98-.02 1.9.66 2.5.66.6 0 1.72-.82 2.9-.7.5.02 1.92.2 2.83 1.52-.07.04-1.69.98-1.65 2.93ZM14.46 6.7c.53-.64.89-1.53.79-2.42-.76.03-1.68.51-2.23 1.15-.49.56-.92 1.46-.8 2.32.84.06 1.7-.42 2.24-1.05Z" /></svg>;
    case "youtube":
      return <svg {...common}><path d="M23.5 6.2a3 3 0 0 0-2.1-2.12C19.55 3.56 12 3.56 12 3.56s-7.55 0-9.4.52A3 3 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.12c1.85.52 9.4.52 9.4.52s7.55 0 9.4-.52a3 3 0 0 0 2.1-2.12A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" /></svg>;
    case "audiomack":
      return <svg {...common}><path d="M3 5h3v14H3zm5 3h3v11H8zm5-3h3v14h-3zm5 5h3v9h-3z" /></svg>;
    case "boomplay":
      return <svg {...common}><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-2.5 5.5 7 4.5-7 4.5v-9Z" /></svg>;
    case "deezer":
      return <svg {...common}><path d="M2 15h4v5H2zm5-3h4v8H7zm5-3h4v11h-4zm5-4h5v15h-5z" /></svg>;
    case "soundcloud":
      return <svg {...common}><path d="M1 15.5a.5.5 0 0 0 1 0v-4a.5.5 0 0 0-1 0v4Zm2 2a.5.5 0 0 0 1 0v-7a.5.5 0 0 0-1 0v7Zm2 .5a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v9Zm2 0a.5.5 0 0 0 1 0V6a.5.5 0 0 0-1 0v12Zm2 0a.5.5 0 0 0 1 0V4a.5.5 0 0 0-1 0v14Zm2-9a5 5 0 0 1 9.5 2 3.5 3.5 0 0 1-.5 7H11V9Z" /></svg>;
    case "instagram":
      return <svg {...common} fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="18" cy="6" r="1" fill="currentColor" stroke="none" /></svg>;
    case "tiktok":
      return <svg {...common}><path d="M19.6 7.2a5.3 5.3 0 0 1-3.3-1.1v7.5a5.6 5.6 0 1 1-4.8-5.5v3a2.7 2.7 0 1 0 1.8 2.5V2h3a5.3 5.3 0 0 0 3.3 3.1v2.1Z" /></svg>;
    case "x":
      return <svg {...common}><path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3L12 14.9 5.8 22H2.6l7.3-8.4L1.2 2h6.5l4.5 6.7L18.9 2Zm-1.1 18h1.7L6.7 3.9H4.9L17.8 20Z" /></svg>;
    case "facebook":
      return <svg {...common}><path d="M13.5 22v-8.7h2.9l.4-3.4h-3.3V7.7c0-1 .3-1.7 1.7-1.7H17V2.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.8H7.5v3.4h2.8V22h3.2Z" /></svg>;
    default:
      return <span className="text-xs font-black">{type.slice(0, 1).toUpperCase()}</span>;
  }
}

function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#E7474F]">{children}</p>;
}

function ArtworkCard({ item }: { item: { title: string; year: string; image: string; href?: string } }) {
  const [failed, setFailed] = useState(false);

  return (
    <a href={item.href || youtubeUrl(item.title)} target="_blank" rel="noreferrer" className="group min-w-0">
      <div className="relative aspect-square overflow-hidden rounded-xl border border-white/10 bg-[#2B3035]">
        {item.image && !failed ? (
          <img src={item.image} alt={`${item.title} cover artwork`} onError={() => setFailed(true)} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <div className="flex h-full flex-col items-center justify-center bg-gradient-to-br from-[#394047] to-[#111416]">
            <span className="text-4xl font-black text-[#E7474F]">IK.</span>
            <span className="mt-2 text-[10px] font-bold uppercase text-white/50">{item.title}</span>
          </div>
        )}
        <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2.5 py-1 text-[9px] font-bold">{item.year}</span>
      </div>
      <h3 className="mt-3 truncate text-xs font-black uppercase sm:text-sm">{item.title}</h3>
    </a>
  );
}

function CompactSong({ title, artists = "", href }: { title: string; artists?: string; href?: string }) {
  return (
    <a
      href={href || youtubeUrl(title, artists)}
      target="_blank"
      rel="noreferrer"
      className="flex min-w-0 items-center gap-2.5 rounded-lg border border-white/[0.08] bg-[#24292D] px-3 py-2.5 transition hover:border-[#E7474F]/50 hover:bg-[#30363B]"
    >
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#343A40] text-[10px] text-[#E7474F]">▶</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[11px] font-bold uppercase">{title}</span>
        {artists && <span className="mt-0.5 block truncate text-[9px] text-white/40">{artists}</span>}
      </span>
      <span className="shrink-0 text-[10px] text-[#E7474F]">↗</span>
    </a>
  );
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<"Singles" | "Collabos">("Singles");
  const [menuOpen, setMenuOpen] = useState(false);
  const [dbReleases, setDbReleases] = useState<DbRelease[]>([]);
  const [dbHonours, setDbHonours] = useState<DbHonour[]>([]);
  const [dbEvents, setDbEvents] = useState<DbEvent[]>([]);
  const [catalogLoaded, setCatalogLoaded] = useState(false);
  const [honoursLoaded, setHonoursLoaded] = useState(false);
  const [siteSettings, setSiteSettings] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    async function loadPublicContent() {
      const [releaseResult, honourResult, eventResult, settingsResult] = await Promise.all([
        supabase.from("releases").select("id,title,release_type,release_year,cover_url,artists,youtube_url,spotify_url,is_featured,sort_order").eq("is_published", true).order("sort_order", { ascending: true }),
        supabase.from("honours").select("id,category,title,organization,honour_year,description").eq("is_published", true).order("sort_order", { ascending: true }),
        supabase.from("events").select("id,title,venue,city,country,starts_at,ticket_url,poster_url,description").eq("is_published", true).not("title", "is", null).neq("title", "").order("starts_at", { ascending: true }),
        supabase.from("site_settings").select("key,value").eq("is_public", true),
      ]);
      if (!active) return;
      if (!releaseResult.error) { setDbReleases((releaseResult.data ?? []) as DbRelease[]); setCatalogLoaded(true); }
      if (!honourResult.error) { setDbHonours((honourResult.data ?? []) as DbHonour[]); setHonoursLoaded(true); }
      if (!eventResult.error) setDbEvents((eventResult.data ?? []) as DbEvent[]);
      if (!settingsResult.error && settingsResult.data) {
        const next: Record<string, string> = {};
        for (const row of settingsResult.data) next[row.key] = settingText(row.value);
        setSiteSettings(next);
      }
    }
    void loadPublicContent();
    return () => { active = false; };
  }, []);

  const displayAlbums = catalogLoaded
    ? dbReleases.filter((item) => item.release_type === "album").map((item) => ({ title: item.title, year: item.release_year ? String(item.release_year) : "", image: item.cover_url || "", href: releasePublicUrl(item) }))
    : albums;
  const displayEps = catalogLoaded
    ? dbReleases.filter((item) => item.release_type === "ep").map((item) => ({ title: item.title, year: item.release_year ? String(item.release_year) : "", image: item.cover_url || "", href: releasePublicUrl(item) }))
    : eps;
  const displaySingles = catalogLoaded
    ? dbReleases.filter((item) => item.release_type === "single").map((item) => ({ title: item.title, artists: "", href: releasePublicUrl(item) }))
    : singles.map((title) => ({ title, artists: "", href: youtubeUrl(title) }));
  const displayCollabos = catalogLoaded
    ? dbReleases.filter((item) => item.release_type === "collaboration").map((item) => ({ title: item.title, artists: (item.artists ?? []).join(", "), href: releasePublicUrl(item) }))
    : collabos.map((item) => ({ ...item, href: youtubeUrl(item.title, item.artists) }));
  const featuredRelease = catalogLoaded
    ? dbReleases.find((item) => item.is_featured) || dbReleases.find((item) => item.release_type === "album") || dbReleases[0]
    : null;
  const latestRelease = featuredRelease
    ? { title: featuredRelease.title, year: featuredRelease.release_year ? String(featuredRelease.release_year) : "NEW", image: featuredRelease.cover_url || "", href: releasePublicUrl(featuredRelease) }
    : { ...albums[0], href: youtubeUrl(albums[0].title) };
  const displayHonourGroups = honoursLoaded
    ? Object.values(dbHonours.reduce<Record<string, { category: string; items: { year: string; title: string; description: string }[] }>>((groups, row) => {
        const category = row.category || "RECOGNITION & MILESTONES";
        if (!groups[category]) groups[category] = { category, items: [] };
        groups[category].items.push({ year: row.honour_year ? String(row.honour_year) : (row.organization || "RECOGNITION").toUpperCase(), title: row.title, description: row.description || row.organization || "" });
        return groups;
      }, {}))
    : honours;
  const displayPlatforms = platforms.map((platform) => {
    const key = ({ spotify: "spotify_url", apple: "apple_music_url", youtube: "youtube_url", audiomack: "audiomack_url", boomplay: "boomplay_url", deezer: "deezer_url", soundcloud: "soundcloud_url" } as Record<string, string>)[platform.icon];
    return { ...platform, url: (key && siteSettings[key]) || platform.url };
  });
  const displaySocials = socials.map((social) => {
    const key = ({ instagram: "instagram_url", tiktok: "tiktok_url", x: "x_url", facebook: "facebook_url", youtube: "youtube_url" } as Record<string, string>)[social.icon];
    return { ...social, url: (key && siteSettings[key]) || social.url };
  });

  return (
    <main className="artist-site min-h-screen overflow-x-hidden bg-[#111416] text-[#f2f4f1]">
      {/* NAVIGATION */}
      <header className="artist-nav fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#111416]/80 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <a href="#home" className="text-lg font-black tracking-widest sm:text-xl">ISH KEVIN<span className="text-[#E7474F]">.</span></a>
          <div className="hidden items-center gap-7 text-[10px] font-bold uppercase tracking-widest text-white/65 lg:flex">
            <a href="#home" className="hover:text-[#E7474F]">Home</a>
            <a href="#music" className="hover:text-[#E7474F]">Explore</a>
            <a href="#player" className="hover:text-[#E7474F]">Player</a>
            <a href="#events" className="hover:text-[#E7474F]">Events</a>
            <a href="#honours" className="hover:text-[#E7474F]">Honours</a>
            <a href="#about" className="hover:text-[#E7474F]">About</a>
            <a href="#connect" className="hover:text-[#E7474F]">Connect</a>
          </div>
          <a href="#player" className="hidden rounded-full bg-white px-5 py-3 text-[9px] font-black uppercase tracking-widest text-black lg:block">Listen now</a>
          <button onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu" aria-expanded={menuOpen} className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 text-xl lg:hidden">
            {menuOpen ? "×" : "☰"}
          </button>
        </nav>
        {menuOpen && (
          <div className="border-t border-white/10 bg-[#111416] px-5 py-5 lg:hidden">
            <div className="flex flex-col gap-4 text-xs font-bold uppercase tracking-widest text-white/70">
              {["Home", "Music", "Player", "Events", "Honours", "About", "Connect"].map((item) => (
                <a key={item} href={`#${item.toLowerCase()}`} onClick={() => setMenuOpen(false)} className="hover:text-[#E7474F]">{item}</a>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* FULL-BLEED CINEMATIC HERO */}
      <section
        id="home"
        className="artist-hero scroll-mt-20 relative isolate flex min-h-[min(860px,100svh)] items-end overflow-hidden bg-[#080D0B] px-5 pb-16 pt-32 sm:px-8 sm:pb-20 lg:px-10"
      >
        <img
          src={siteSettings.hero_image || "/images/rwanda-cover.webp"}
          alt="Ish Kevin — Rwanda"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
          fetchPriority="high"
        />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(10,12,14,0.96)_0%,rgba(10,12,14,0.84)_39%,rgba(10,12,14,0.12)_100%)]" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgba(8,10,12,0.90)_0%,rgba(8,10,12,0.05)_56%,rgba(8,10,12,0.24)_100%)]" />
        <div className="pointer-events-none absolute -right-28 top-24 -z-10 h-80 w-80 rounded-full bg-white/10 blur-[110px]" />

        <div className="relative mx-auto w-full max-w-7xl">
          <div className="max-w-3xl">
            <SectionLabel>ISH KEVIN · TRAPPISH RECORDS</SectionLabel>
            <h1 className="hero-headline mt-6 text-[clamp(4rem,13vw,9.5rem)] font-black uppercase leading-[0.76] tracking-[-0.075em] drop-shadow-2xl">
              MUSIC<br />THAT<br />MOVES<br /><span className="text-[#E7474F]">YOU.</span>
            </h1>
            <p className="mt-7 max-w-xl text-sm leading-7 text-white/85 drop-shadow sm:text-base sm:leading-8">
              {siteSettings.tagline || "The sound of a generation. Discover the music, explore the journey and experience the world of Ish Kevin."}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#music" className="rounded-full bg-white px-7 py-4 text-[10px] font-black uppercase tracking-widest text-black transition hover:bg-[#E7474F] hover:text-white">Start listening ↗</a>
              <a href="#honours" className="rounded-full border border-white/60 bg-black/15 px-7 py-4 text-[10px] font-bold uppercase tracking-widest text-white transition hover:bg-white hover:text-black">Explore artist ↗</a>
            </div>
            <div className="mt-12 flex items-center gap-4">
              <span className="h-px w-12 bg-[#E7474F]" />
              <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-white/75">TRAPPISH RECORDS</span>
            </div>
          </div>
        </div>
      </section>

      {/* SMALL NEW RELEASE STRIP */}
      <section className="bg-[#111416] px-5 py-7 sm:px-8 lg:px-6">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 rounded-xl border border-white/10 bg-[#24292D] p-3 sm:flex-row sm:items-center sm:gap-5 sm:p-4">
          <img src={latestRelease.image || albums[0].image} alt={`${latestRelease.title} artwork`} className="h-20 w-20 shrink-0 rounded-lg object-cover sm:h-24 sm:w-24" />
          <div className="min-w-0 flex-1">
            <SectionLabel>Featured release {latestRelease.year && `· ${latestRelease.year}`}</SectionLabel>
            <h2 className="mt-1 text-lg font-black uppercase sm:text-2xl">{latestRelease.title}</h2>
            <p className="mt-1 text-xs text-white/45">The latest chapter from Ish Kevin.</p>
          </div>
          <a href={latestRelease.href || "https://www.youtube.com/@IshKevin"} target="_blank" rel="noreferrer" className="shrink-0 rounded-full bg-[#E7474F] px-5 py-3 text-center text-[9px] font-black uppercase tracking-widest text-black hover:bg-white">
            Explore release ↗
          </a>
        </div>
      </section>

      {/* MUSIC */}
      <section id="music" className="scroll-mt-20 bg-[#1B1F22] px-5 py-16 sm:px-8 sm:py-20 lg:px-6">
        <div className="mx-auto max-w-7xl">
          <SectionLabel>The catalogue</SectionLabel>
          <h2 className="mt-3 text-4xl font-black uppercase sm:text-6xl">THE MUSIC<span className="text-[#E7474F]">.</span></h2>
          <p className="mt-3 max-w-xl text-sm leading-7 text-white/50">Albums, EPs, singles and collaborations. Explore the catalogue.</p>

          <div className="mt-12">
            <div className="mb-6 flex items-end justify-between">
              <div><SectionLabel>Full-length projects</SectionLabel><h3 className="mt-2 text-2xl font-black uppercase sm:text-3xl">ALBUMS<span className="text-[#E7474F]">.</span></h3></div>
              <span className="text-[9px] text-white/40">{displayAlbums.length} PROJECTS</span>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
              {displayAlbums.map((item) => <ArtworkCard key={item.title} item={item} />)}
            </div>
          </div>

          <div className="mt-14">
            <div className="mb-6 flex items-end justify-between">
              <div><SectionLabel>Extended plays</SectionLabel><h3 className="mt-2 text-2xl font-black uppercase sm:text-3xl">EPs<span className="text-[#E7474F]">.</span></h3></div>
              <span className="text-[9px] text-white/40">{displayEps.length} PROJECTS</span>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
              {displayEps.map((item) => <ArtworkCard key={item.title} item={item} />)}
            </div>
          </div>

          {/* COMPACT SINGLES AND COLLABOS */}
          <div className="mt-16 border-t border-white/10 pt-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <SectionLabel>Individual releases & features</SectionLabel>
                <h3 className="mt-2 text-2xl font-black uppercase sm:text-3xl">SINGLES & COLLABOS<span className="text-[#E7474F]">.</span></h3>
              </div>
              <span className="text-[9px] font-bold uppercase tracking-widest text-white/40">
                {activeTab === "Singles" ? `${displaySingles.length} TRACKS` : `${displayCollabos.length} COLLABORATIONS`}
              </span>
            </div>

            <div className="mt-6 flex gap-2">
              {(["Singles", "Collabos"] as const).map((tab) => (
                <button key={tab} onClick={() => setActiveTab(tab)} className={`rounded-full px-5 py-2.5 text-[9px] font-black uppercase tracking-widest transition ${activeTab === tab ? "bg-[#E7474F] text-black" : "border border-white/15 text-white/55 hover:border-[#E7474F] hover:text-white"}`}>
                  {tab}
                </button>
              ))}
            </div>

            {activeTab === "Singles" ? (
              <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {displaySingles.map((song) => <CompactSong key={song.title} title={song.title} artists={song.artists} href={song.href} />)}
              </div>
            ) : (
              <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {displayCollabos.map((song) => <CompactSong key={song.title} title={song.title} artists={song.artists} href={song.href} />)}
              </div>
            )}
            <p className="mt-4 text-[9px] leading-5 text-white/35">Select a song to open it on YouTube. Where a direct video link is not verified, the link searches for the official release.</p>
          </div>
        </div>
      </section>

      {/* SPOTIFY-STYLE PLAYER */}
      <section id="player" className="scroll-mt-20 bg-[#111416] px-5 py-16 sm:px-8 sm:py-20 lg:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <SectionLabel>Listen on the website</SectionLabel>
              <h2 className="mt-3 text-4xl font-black uppercase sm:text-5xl">LISTEN NOW<span className="text-[#E7474F]">.</span></h2>
              <p className="mt-3 text-sm text-white/45">Play Ish Kevin's music in the embedded Spotify player.</p>
            </div>
            <a href={displayPlatforms[0].url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-xs font-bold text-[#1DB954] hover:text-white">
              <BrandIcon type="spotify" className="h-5 w-5" /> Open Spotify ↗
            </a>
          </div>

          <div className="overflow-hidden rounded-xl border border-white/10 bg-[#181818] p-2 sm:p-4">
            <iframe
              title="Ish Kevin Spotify music player"
              src="https://open.spotify.com/embed/artist/27rjDVGfZG4eorQwrZt2ZD?utm_source=generator&theme=0"
              width="100%"
              height="352"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
              className="w-full rounded-lg border-0"
            />
          </div>
          <p className="mt-3 text-[10px] leading-5 text-white/35">Spotify may require the listener to sign in or have an active playback session, depending on their account and region.</p>
        </div>
      </section>

      {/* STREAMING PLATFORMS */}
      <section className="bg-[#1B1F22] px-5 py-16 sm:px-8 sm:py-20 lg:px-6">
        <div className="mx-auto max-w-7xl">
          <SectionLabel>Choose your platform</SectionLabel>
          <h2 className="mt-3 text-3xl font-black uppercase sm:text-5xl">STREAM THE MUSIC<span className="text-[#E7474F]">.</span></h2>
          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {displayPlatforms.map((platform) => (
              <a key={platform.name} href={platform.url} target="_blank" rel="noreferrer" className="flex min-w-0 items-center gap-3 rounded-xl border border-white/10 bg-[#24292D] px-3 py-4 transition hover:border-white/30 sm:px-4">
                <BrandIcon type={platform.icon} className="h-6 w-6 shrink-0" style={{ color: platform.color }} />
                <span className="truncate text-xs font-bold">{platform.name}</span>
                <span className="ml-auto text-xs text-white/35">↗</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* EVENTS — managed from the admin dashboard */}
        <section id="events" className="bg-[#111416] px-5 py-16 sm:px-8 sm:py-20 lg:px-6">
          <div className="mx-auto max-w-7xl">
            <SectionLabel>Live appearances</SectionLabel>
            <h2 className="mt-3 text-4xl font-black uppercase sm:text-5xl">UPCOMING EVENTS<span className="text-[#E7474F]">.</span></h2>
            <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {dbEvents.length === 0 && <div className="rounded-xl border border-dashed border-white/20 bg-[#24292D] px-6 py-12 text-center md:col-span-2 lg:col-span-3">
                <p className="text-xs font-black uppercase tracking-[0.25em] text-white/40">No events announced</p>
                <p className="mt-3 text-sm text-white/65">New shows and appearances will be posted here. Check back soon.</p>
              </div>}
              {dbEvents.map((event) => (
                <article key={event.id} className="overflow-hidden rounded-xl border border-white/10 bg-[#24292D]">
                  {event.poster_url && <div className="flex w-full items-center justify-center overflow-hidden bg-black/30 sm:aspect-[16/9]"><img src={event.poster_url} alt={`${event.title} event poster`} loading="lazy" decoding="async" className="block h-auto max-h-[520px] w-full object-contain sm:h-full sm:object-cover" /></div>}
                  <div className="p-5">
                  <p className="text-[9px] font-black uppercase tracking-widest text-[#E7474F]">{event.starts_at ? new Date(event.starts_at).toLocaleString() : "Date to be announced"}</p>
                  <h3 className="mt-3 text-xl font-black uppercase">{event.title}</h3>
                  <p className="mt-2 text-xs text-white/45">{[event.venue, event.city, event.country].filter(Boolean).join(" · ")}</p>
                  {event.description && <p className="mt-3 text-xs leading-6 text-white/55">{event.description}</p>}
                  {event.ticket_url && <a href={event.ticket_url} target="_blank" rel="noreferrer" className="mt-5 inline-flex rounded-full bg-[#E7474F] px-5 py-3 text-[9px] font-black uppercase tracking-widest text-white">Tickets / details ↗</a>}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

      {/* HONOURS */}
      <section id="honours" className="scroll-mt-20">
        <div className="relative flex min-h-[420px] items-end overflow-hidden bg-[#2B3035] sm:min-h-[540px]">
          <img src="/images/ishpresident.webp" alt="Ish Kevin alongside the President of Rwanda" className="absolute inset-0 h-full w-full object-cover object-[57%_center]" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111416] via-black/40 to-black/10" />
          <div className="relative mx-auto w-full max-w-7xl px-5 pb-12 pt-32 sm:px-8 sm:pb-16 lg:px-6">
            <SectionLabel>Honours · Awards · Milestones</SectionLabel>
            <h2 className="mt-5 text-5xl font-black uppercase leading-[0.9] sm:text-7xl">
              MORE THAN<br /><span className="text-4xl font-light italic text-[#E7474F] sm:text-6xl">music.</span>
            </h2>
            <p className="mt-5 max-w-xl text-sm leading-7 text-white/75">From Rwanda to the international stage. A journey shaped by recognition, ambition and a movement helping redefine Rwandan hip-hop.</p>
          </div>
        </div>

        <div className="bg-[#111416] px-5 py-14 sm:px-8 sm:py-20 lg:px-6">
          <div className="mx-auto max-w-7xl space-y-14">
            {displayHonourGroups.map((group, index) => (
              <div key={group.category}>
                <div className="mb-6 flex flex-wrap items-end gap-4 border-b border-white/10 pb-5">
                  <span className="text-4xl font-black text-[#E7474F]/50">0{index + 1}</span>
                  <h3 className="text-sm font-black uppercase tracking-widest sm:text-base">{group.category}</h3>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {group.items.map((item) => (
                    <article key={item.title} className="rounded-xl border border-white/10 bg-[#2B3035] p-5 transition hover:border-[#E7474F]/50 sm:p-6">
                      <p className="text-[9px] font-black tracking-widest text-[#E7474F]">{item.year}</p>
                      <h4 className="mt-4 text-lg font-black uppercase">{item.title}</h4>
                      <p className="mt-3 text-xs leading-6 text-white/50">{item.description}</p>
                    </article>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#2B3035] px-5 py-16 text-center sm:px-8 sm:py-20">
          <SectionLabel>Trappish Records</SectionLabel>
          <h3 className="mt-4 text-4xl font-black uppercase sm:text-6xl">THE STORY<br /><span className="font-light italic text-[#E7474F]">continues.</span></h3>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="scroll-mt-20 bg-[#111416] px-5 py-16 sm:px-8 sm:py-20 lg:px-6">
        <div className="mx-auto grid max-w-7xl gap-7 md:grid-cols-[0.75fr_1.1fr_0.9fr] md:items-center">
          <div>
            <SectionLabel>The artist</SectionLabel>
            <h2 className="mt-4 text-5xl font-black uppercase sm:text-6xl">ABOUT<br />ISH KEVIN<span className="text-[#E7474F]">.</span></h2>
          </div>
          <p className="max-w-xl text-sm leading-8 text-white/55">
            {siteSettings.biography || "Ish Kevin is the founder of Trappish Records and a defining voice in Rwanda’s Kinyatrap and drill movement. His music and creative vision have helped bring a distinct Rwandan sound to wider audiences."}
          </p>
          {siteSettings.about_image && <div className="overflow-hidden rounded-xl border border-white/10 bg-[#24292D] shadow-2xl">
            <img src={siteSettings.about_image} alt="Ish Kevin artist media" className="aspect-[4/5] max-h-[460px] w-full object-cover" loading="lazy" />
          </div>}
        </div>
      </section>

      {/* CONNECT */}
      <section id="connect" className="scroll-mt-20 bg-[#24292D] px-5 py-16 sm:px-8 sm:py-20 lg:px-6">
        <div className="mx-auto max-w-7xl">
          <SectionLabel>Stay connected</SectionLabel>
          <h2 className="mt-3 text-3xl font-black uppercase sm:text-5xl">FOLLOW THE JOURNEY<span className="text-[#E7474F]">.</span></h2>
          <p className="mt-4 max-w-xl text-sm leading-7 text-white/50">Follow Ish Kevin across his official social media platforms.</p>
          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {displaySocials.map((social) => (
              <a key={social.name} href={social.url} target="_blank" rel="noreferrer" className="flex min-w-0 items-center gap-3 rounded-xl border border-white/10 bg-[#111416] p-4 transition hover:border-white/30">
                <BrandIcon type={social.icon} className="h-6 w-6 shrink-0" style={{ color: social.color }} />
                <span className="truncate text-xs font-bold">{social.name}</span>
                <span className="ml-auto text-xs text-white/35">↗</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="artist-footer border-t border-white/10 bg-[#080A0B] px-5 py-9 sm:px-8 lg:px-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-center gap-2.5 text-center text-[10px] font-bold uppercase tracking-[0.2em] text-white/40">
          <span className="text-sm font-black tracking-[0.3em] text-white/85">ISH KEVIN</span>
          <span className="text-[9px] tracking-[0.35em] text-[#E7474F]">TRAPPISH RECORDS</span>
          <span className="pt-1 text-[9px] tracking-[0.18em]">© 2026 ALL RIGHTS RESERVED</span>
          <a href="https://wa.me/250791829990" target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center justify-center rounded-full border border-[#E7474F]/40 bg-[#E7474F]/10 px-5 py-2.5 text-[9px] font-black tracking-[0.18em] text-[#FFFFFF] shadow-[0_0_24px_rgba(211,154,255,0.13)] transition hover:border-[#E7474F] hover:bg-[#E7474F]/20 hover:text-white">Developed by Dan De Dax (0791829990)</a>
        </div>
      </footer>
    </main>
  );
}
