"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStudent, MAX_COMPARE_ITEMS } from "@/context/StudentContext";

export default function TopNav() {
  const pathname = usePathname();
  const { compareIds, wishlistIds, studentPct, track, notice, clearNotice } =
    useStudent();

  const linkStyle = (href: string) =>
    `inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium transition ${
      pathname === href
        ? "bg-teal-50 text-teal-800 border border-teal-200"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    }`;

  return (
    <div className="print:hidden">
      <nav className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-xl font-bold text-teal-800">وجهة</span>
            {studentPct !== null && (
              <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                {studentPct}% • {track === "general" ? "عام" : "موازي"}
              </span>
            )}
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <Link href="/" className={linkStyle("/")}>
              <span>استكشاف</span>
            </Link>

            <Link href="/compare" className={linkStyle("/compare")}>
              <span>المقارنة</span>
              <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-bold text-slate-700">
                {compareIds.length}/{MAX_COMPARE_ITEMS}
              </span>
            </Link>

            <Link href="/wishlist" className={linkStyle("/wishlist")}>
              <span>رغباتي</span>
              <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-bold text-slate-700">
                {wishlistIds.length}
              </span>
            </Link>
          </div>
        </div>
      </nav>

      {/* شريط التنبيهات (مثل تجاوز حد الـ 3 تخصصات) */}
      {notice && (
        <div className="fixed top-16 left-1/2 z-50 w-[92%] max-w-md -translate-x-1/2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900 shadow-md">
          <div className="flex items-center justify-between gap-3">
            <span>{notice}</span>
            <button
              type="button"
              onClick={clearNotice}
              className="shrink-0 rounded-md px-2 py-0.5 text-xs font-bold text-amber-800 hover:bg-amber-100"
            >
              إغلاق
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
