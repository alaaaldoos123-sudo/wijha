"use client";

import type { MajorCutoff } from "@/schemas/major.schema";
import { useStudent } from "@/context/StudentContext";
import { evaluateAdmission, type AdmissionZone } from "@/lib/scoring";

interface MajorDetailActionsProps {
  majorId: string;
  branchEligibility: ("scientific" | "literary" | "vocational")[];
  generalCutoff?: MajorCutoff;
  parallelCutoff?: MajorCutoff;
}

const ZONE_BADGE: Record<AdmissionZone, string> = {
  safe: "bg-emerald-100 text-emerald-800 border-emerald-200",
  good: "bg-sky-100 text-sky-800 border-sky-200",
  competitive: "bg-amber-100 text-amber-800 border-amber-200",
  ambitious: "bg-slate-100 text-slate-700 border-slate-200",
};

export default function MajorDetailActions({
  majorId,
  branchEligibility,
  generalCutoff,
  parallelCutoff,
}: MajorDetailActionsProps) {
  const {
    studentPct,
    selectedScale,
    branch,
    track,
    setTrack,
    compareIds,
    wishlistIds,
    toggleCompare,
    toggleWishlist,
  } = useStudent();

  const isCompared = compareIds.includes(majorId);
  const isWishlisted = wishlistIds.includes(majorId);
  const isBranchEligible = branchEligibility.includes(branch);

  const activeCutoff = track === "general" ? generalCutoff : parallelCutoff;
  const evaluation =
    activeCutoff && studentPct !== null
      ? evaluateAdmission(studentPct, activeCutoff, selectedScale)
      : null;

  return (
    <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      {/* تنبيه عدم تطابق الفرع إن وُجد */}
      {!isBranchEligible && (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-900">
          تنبيه: هذا التخصص غير متاح لفرعك المختار حالياً (
          {branch === "scientific" ? "علمي" : "أدبي"}).
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* تقييم القبول حسب معدل الطالب المحفوظ */}
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">
              وضعك الحالي ({track === "general" ? "عام" : "موازي"}):
            </span>
            <button
              type="button"
              onClick={() =>
                setTrack(track === "general" ? "parallel" : "general")
              }
              className="text-xs font-semibold text-teal-700 underline hover:text-teal-900"
            >
              تبديل إلى {track === "general" ? "الموازي" : "العام"}
            </button>
          </div>

          {evaluation && studentPct !== null ? (
            <div className="mt-2 flex flex-wrap items-center gap-2.5">
              <span
                className={`rounded-full border px-3 py-1 text-xs font-bold ${
                  ZONE_BADGE[evaluation.zone]
                }`}
              >
                {evaluation.label_ar}
              </span>
              <span className="text-xs text-slate-600">
                معدلك <strong>{studentPct}%</strong> مقابل متوسط 4 سنوات{" "}
                <strong>{evaluation.meanPct}%</strong> (الفارق{" "}
                <strong dir="ltr">
                  {evaluation.diffFromMean >= 0
                    ? `+${evaluation.diffFromMean}%`
                    : `${evaluation.diffFromMean}%`}
                </strong>
                )
              </span>
            </div>
          ) : (
            <p className="mt-1.5 text-xs text-slate-500">
              أدخل معدلك الصافي في الصفحة الرئيسية لتقييم فرصتك في هذا التخصص.
            </p>
          )}
        </div>

        {/* أزرار الإجراءات */}
        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <button
            type="button"
            onClick={() => toggleCompare(majorId)}
            className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
              isCompared
                ? "border-teal-600 bg-teal-50 text-teal-800"
                : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {isCompared ? "✓ مضاف للمقارنة" : "+ قارن التخصص"}
          </button>

          <button
            type="button"
            onClick={() => toggleWishlist(majorId)}
            className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
              isWishlisted
                ? "border-amber-500 bg-amber-50 text-amber-800"
                : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {isWishlisted ? "★ في قائمة رغباتي" : "☆ أضف للرغبات"}
          </button>
        </div>
      </div>
    </section>
  );
}
