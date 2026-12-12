"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStudent, MAX_COMPARE_ITEMS } from "@/context/StudentContext";

interface MajorSummaryItem {
  id: string;
  name_ar: string;
}

export default function FloatingCompareBar({
  majors,
}: {
  majors: MajorSummaryItem[];
}) {
  const pathname = usePathname();
  const { compareIds, removeCompare, clearCompare } = useStudent();

  if (compareIds.length === 0 || pathname === "/compare") return null;

  const selectedMajors = compareIds
    .map((id) => majors.find((m) => m.id === id))
    .filter((m): m is MajorSummaryItem => Boolean(m));

  const canCompare = selectedMajors.length >= 2;

  return (
    <div className="fixed right-0 bottom-0 left-0 z-40 border-t border-slate-200 bg-white/95 shadow-lg backdrop-blur-xs print:hidden">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-700">
            للمقارنة ({selectedMajors.length}/{MAX_COMPARE_ITEMS}):
          </span>
          {selectedMajors.map((major) => (
            <span
              key={major.id}
              className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-900"
            >
              <span>{major.name_ar}</span>
              <button
                type="button"
                onClick={() => removeCompare(major.id)}
                aria-label={`إزالة ${major.name_ar} من المقارنة`}
                className="text-teal-700 hover:text-rose-700"
              >
                ×
              </button>
            </span>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={clearCompare}
            className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          >
            مسح
          </button>

          {canCompare ? (
            <Link
              href="/compare"
              className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white transition hover:bg-teal-800"
            >
              قارن الآن ←
            </Link>
          ) : (
            <span className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-medium text-slate-500">
              اختر تخصصاً آخر للمقارنة
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
