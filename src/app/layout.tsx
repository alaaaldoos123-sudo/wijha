import type { Metadata } from "next";
import rawMajors from "../../data/majors.json";
import { MajorsListSchema } from "@/schemas/major.schema";
import { StudentProvider } from "@/context/StudentContext";
import TopNav from "@/components/TopNav";
import FloatingCompareBar from "@/components/FloatingCompareBar";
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
  const majors = MajorsListSchema.parse(rawMajors);
  const validMajorIds = majors.map((m) => m.id);
  const majorSummaries = majors.map((m) => ({ id: m.id, name_ar: m.name_ar }));

  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-screen bg-slate-50 pb-20 font-sans text-slate-900 antialiased print:bg-white print:pb-0">
        <StudentProvider validMajorIds={validMajorIds}>
          <TopNav />
          {children}
          <FloatingCompareBar majors={majorSummaries} />
        </StudentProvider>
      </body>
    </html>
  );
}
