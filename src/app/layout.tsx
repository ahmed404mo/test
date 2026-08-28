import type { Metadata, Viewport } from "next";
import { AppChrome } from "@/components/AppChrome";
import { GameMusic } from "@/components/GameMusic";
import "./globals.css";

export const metadata: Metadata = {
  title: "جزر المغامرات — تدريب مهارات التفكير للأطفال",
  description:
    "منصة تفاعلية تدرّب الأطفال على مهارات التفكير عبر جزر مغامرات و أنشطة لعب ممتعة.",
};

export const viewport: Viewport = {
  themeColor: "#38bdf8",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="font-body">
        {children}
        <AppChrome />
        <GameMusic />
      </body>
    </html>
  );
}
