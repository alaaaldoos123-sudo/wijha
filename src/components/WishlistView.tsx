"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Major, MajorCutoff } from "@/schemas/major.schema";
import { evaluateAdmission, type AdmissionZone } from "@/lib/scoring";
import { useStudent } from "@/context/StudentContext";

interface WishlistViewProps {
  majors: Major[];
  cutoffs: MajorCutoff[];
}

const ZONE_BADGE: Record<AdmissionZone, string> = {
  safe: "bg-emerald-100 text-emerald-800 border-emerald-200",
  good: "bg-sky-100 text-sky-800 border-sky-200",
  competitive: "bg-amber-100 text-amber-800 border-amber-200",
  ambitious: "bg-slate-100 text-slate-700 border-slate-200",
};

export default function WishlistView({ majors, cutoffs }: WishlistViewProps) {
  const {
    isHydrated,
    studentPct,
    selectedScale,
    branch,
    track,
    setTrack,
    wishlistIds,
    compareIds,
    toggleWishlist,
    moveWishlistItem,
    clearWishlist,
    toggleCompare,
  } = useStudent();

  const [printDate, setPrintDate] = useState<string>("");

  useEffect(() => {
    setPrintDate(new Date().toLocaleDateString("ar-SY"));
  }, []);

  if (!isHydrated) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center text-sm text-slate-500">
        جاري تحميل مسودة الرغبات...
      </div>
    );
  }

  const orderedItems = wishlistIds
    .map((id) => {
      const major = majors.find((m) => m.id === id);
      if (!major) return null;
      const cutoff = cutoffs.find(
        (c) => c.major_id === id && c.track === track
      );
      const evaluation =
        cutoff && studentPct !== null
          ? evaluateAdmission(studentPct, cutoff, selectedScale)
          : cutoff
          ? evaluateAdmission(0, cutoff, selectedScale)
          : null;

      return { major, evaluation };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  // فحوص استرشادية ذكية لحماية الطالب من أخطاء ترتيب المفاضلة
  const hasAnySafeOrGood = orderedItems.some(
    ({ evaluation, major }) =>
      major.branch_eligibility.includes(branch) &&
      evaluation &&
      (evaluation.zone === "safe" || evaluation.zone === "good")
  );
  const hasAptitudeTestMajors = orderedItems.some(
    ({ major }) => major.has_aptitude_test
  );
  const hasIneligibleBranchMajors = orderedItems.some(
    ({ major }) => !major.branch_eligibility.includes(branch)
  );

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      {/* ترويسة الطباعة فقط */}
      <div className="mb-6 hidden border-b border-slate-300 pb-4 print:block">
        <h1 className="text-2xl font-bold text-slate-900">
          وجهة — مسودة بطاقة الرغبات الجامعية
        </h1>
        <p className="mt-1 text-xs text-slate-600">
          المعدل الصافي: {studentPct !== null ? `${studentPct}%` : "غير محدد"} •
          الفرع: {branch === "scientific" ? "علمي" : "أدبي"} • المفاضلة:{" "}
          {track === "general" ? "عام" : "موازي"}
          {printDate ? ` • التاريخ: ${printDate}` : ""}
        </p>
      </div>

      {/* العنوان والإجراءات */}
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            مسودة رغباتي ({orderedItems.length})
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            رتّب رغباتك حسب الأولوية (من الرغبة الأولى للأخيرة) واحفظها أو
            اطبعها قبل التقديم الرسمي للمفاضلة.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs">
            <button
              type="button"
              onClick={() => setTrack("general")}
              className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                track === "general"
                  ? "bg-white text-teal-800 shadow-xs"
                  : "text-slate-600"
              }`}
            >
              عام
            </button>
            <button
              type="button"
              onClick={() => setTrack("parallel")}
              className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                track === "parallel"
                  ? "bg-white text-teal-800 shadow-xs"
                  : "text-slate-600"
              }`}
            >
              موازي
            </button>
          </div>

          {orderedItems.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => window.print()}
                className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white transition hover:bg-teal-800"
              >
                طباعة / حفظ PDF
              </button>
              <button
                type="button"
                onClick={clearWishlist}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                مسح القائمة
              </button>
            </>
          )}
        </div>
      </header>

      {/* تنبيهات توازن قائمة الرغبات */}
      {orderedItems.length > 0 && (
        <div className="mb-6 space-y-2.5">
          {studentPct !== null && !hasAnySafeOrGood && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900">
              تنبيه استرشادي: جميع رغباتك الحالية تقع في منطقة المنافسة أو
              الطموح. يُنصح بإضافة رغبة واحدة على الأقل في «منطقة أمان مرتفعة»
              أو «فرصة جيدة» لتجنّب الاستنكاف في المفاضلة.
            </div>
          )}

          {hasAptitudeTestMajors && (
            <div className="rounded-xl border border-purple-200 bg-purple-50 px-4 py-3 text-xs font-medium text-purple-900">
              ملاحظة هامة: تتضمن قائمتك تخصصاً يتطلب اجتياز فحص قبول عملي؛
              تأكد من متابعة مواعيد التسجيل للفحص في الجامعة قبل انتهاء المهلة.
            </div>
          )}

          {hasIneligibleBranchMajors && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-900">
              تنبيه فرع: تحتوي قائمتك على تخصص غير متاح لفرعك المختار حالياً (
              {branch === "scientific" ? "علمي" : "أدبي"}).
            </div>
          )}
        </div>
      )}

      {/* حالة الفراغ أو القائمة المرتبة */}
      {orderedItems.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-base font-semibold text-slate-800">
            قائمة رغباتك فارغة حالياً
          </p>
          <p className="mt-1 text-sm text-slate-500">
            تصفح التخصصات واضغط على «☆ رغباتي» لبناء مسودتك الخاصة وترتيبها.
          </p>
          <Link
            href="/"
            className="mt-5 inline-block rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-teal-800"
          >
            استكشاف التخصصات
          </Link>
        </section>
      ) : (
        <ol className="space-y-3">
          {orderedItems.map(({ major, evaluation }, index) => {
            const isCompared = compareIds.includes(major.id);
            const isEligible = major.branch_eligibility.includes(branch);

            return (
              <li
                key={major.id}
                className="break-inside-avoid rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  {/* رقم الرغبة وتفاصيل التخصص */}
                  <div className="flex items-start gap-3.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-700 text-sm font-bold text-white">
                      {index + 1}
                    </span>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/majors/${major.id}`}
                          className="text-lg font-bold text-slate-900 hover:text-teal-700"
                        >
                          {major.name_ar}
                        </Link>

                        {evaluation && studentPct !== null && (
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                              ZONE_BADGE[evaluation.zone]
                            }`}
                          >
                            {evaluation.label_ar}
                          </span>
                        )}

                        {major.has_aptitude_test && (
                          <span className="rounded-full border border-purple-200 bg-purple-50 px-2.5 py-0.5 text-xs font-medium text-purple-800">
                            فحص قبول
                          </span>
                        )}

                        {!isEligible && (
                          <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-800">
                            غير متاح للفرع
                          </span>
                        )}
                      </div>

                      <p className="mt-1 text-xs text-slate-500">
                        {major.university_ar} • {major.duration_years} سنوات
                        {evaluation && (
                          <>
                            {" "}
                            • متوسط 4 سنوات:{" "}
                            <strong className="text-slate-800">
                              {evaluation.meanPct}%
                            </strong>{" "}
                            • آخر قبول:{" "}
                            <strong className="text-slate-800">
                              {evaluation.latestPct}%
                            </strong>
                          </>
                        )}
                      </p>
                    </div>
                  </div>

                  {/* أزرار الترتيب والإجراءات */}
                  <div className="flex flex-wrap items-center gap-1.5 print:hidden">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => moveWishlistItem(major.id, "up")}
                      className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                      title="رفع للأعلى"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      disabled={index === orderedItems.length - 1}
                      onClick={() => moveWishlistItem(major.id, "down")}
                      className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                      title="خفض للأسفل"
                    >
                      ↓
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleCompare(major.id)}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                        isCompared
                          ? "border-teal-600 bg-teal-50 text-teal-800"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {isCompared ? "✓ للمقارنة" : "+ قارن"}
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleWishlist(major.id)}
                      className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50"
                    >
                      حذف
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      <footer className="mt-8 text-center text-xs text-slate-500">
        هذه المسودة أداة تنظيم شخصية محفوظة على جهازك فقط، ولا تُغني عن التقديم
        الرسمي عبر مراكز أو تطبيق المفاضلة المعتمد من وزارة التعليم العالي.
      </footer>
    </main>
  );
}
