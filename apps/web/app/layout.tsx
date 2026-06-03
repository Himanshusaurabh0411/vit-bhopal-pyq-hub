import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "@/components/vibe/providers";

export const metadata: Metadata = {
  title: "VIT Bhopal PYQ Hub | Papers & GPA Calculator",
  description: "VIT Bhopal-only previous year question paper archive with a VIT GPA calculator."
};

export const viewport: Viewport = {
  themeColor: "#F5F8FA",
  width: "device-width",
  initialScale: 1
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
