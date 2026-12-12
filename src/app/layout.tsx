import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "وجهة | الإرشاد الجامعي وتحليل المفاضلة في سوريا",
  description:
    "منصة ذكية لمساعدة طلاب الشهادة الثانوية في سوريا على اختيار تخصصهم الجامعي وتحليل فرص القبول بموضوعية.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
