import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import ServiceWorker from "@/components/pwa/ServiceWorker";
import { themeInitScript } from "@/lib/theme";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "FavVideos — latest from your channels",
  description: "The latest upload from each of your favourite YouTube channels, in your priority order.",
  applicationName: "FavVideos",
  appleWebApp: { capable: true, title: "FavVideos", statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b10" },
  ],
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className={`${inter.variable} antialiased`}>
        {children}
        <ServiceWorker />
      </body>
    </html>
  );
}
