import type { Metadata } from "next";
import "./globals.css";
import AnalyticsTracker from "@/components/analytics-tracker";

export const metadata: Metadata = {
  metadataBase: new URL("https://13440075.ish-kevin.pages.dev"),
  title: {
    default: "Ish Kevin | Official Artist Website",
    template: "%s | Ish Kevin",
  },
  description:
    "Explore Ish Kevin's music, albums, EPs, collaborations, achievements and the world of Trappish Records.",
  applicationName: "Ish Kevin",
  openGraph: {
    title: "Ish Kevin | Official Artist Website",
    description:
      "Discover the music, journey and latest releases of Ish Kevin.",
    url: "https://13440075.ish-kevin.pages.dev",
    siteName: "Ish Kevin",
    type: "website",
    images: ["/images/rwanda-cover.webp"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ish Kevin | Official Artist Website",
    description:
      "Discover the music, journey and latest releases of Ish Kevin.",
    images: ["/images/rwanda-cover.webp"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}<AnalyticsTracker /></body>
    </html>
  );
}
