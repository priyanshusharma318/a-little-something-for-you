import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "A Little Something For You ✨",
  description:
    "A thoughtful, playful birthday surprise made with a little extra effort — 12 December 2026.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#fdf4f8",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="min-h-screen bg-cream text-burgundy antialiased selection:bg-pink-200/70 selection:text-burgundy overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
