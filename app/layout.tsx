import type { Metadata } from "next";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/newsreader";
import "./globals.css";
import "./rail.css";

export const metadata: Metadata = {
  title: "Writely — Write with confidence",
  description:
    "A calm writing workspace that checks spelling, grammar, clarity, and tone as you type.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
