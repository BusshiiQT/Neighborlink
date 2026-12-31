// app/layout.tsx
import type { Metadata, Viewport } from "next";
import "./globals.css";
import Header from "@/components/Header";
import { siteUrl } from "@/utils/siteUrl";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "NeighborLink",
  description: "Buy, sell, and connect with your neighborhood.",
};

export const viewport: Viewport = {
  themeColor: "#000000",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Header />
        {children}
      </body>
    </html>
  );
}
