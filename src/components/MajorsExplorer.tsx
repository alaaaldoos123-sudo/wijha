"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Major, MajorCutoff } from "@/schemas/major.schema";
import { ADMISSION_CONFIG } from "@/config/admission";
import { evaluateAdmission, type AdmissionZone } from "@/lib/scoring";
import { useStudent } from "@/context/StudentContext";

interface MajorsExplorerProps {
  majors: Major[];
  cutoffs: MajorCutoff[];
}

const ZONE_STYLES: Record<
  AdmissionZone,
  { badge: string; border: string }
> = {
  safe: {
    badge: "bg-emerald-100 text-emerald-800 border-emerald-200",
    border: "border-emerald-200",
  },
  good: {
    badge: "bg-sky-100 text-sky-800 border-sky-200",
    border: "border-sky-200",
  },
  competitive: {
    badge: "bg-amber-100 text-amber-800 border-amber-200",
    border: "border-amber-200",
  },
  ambitious: {
    badge: "bg-slate-100 text-slate-700 border-slate-200",
    border: "border-slate-200",
  },
};

export default function MajorsExplorer({
  majors,
  cutoffs,
}: MajorsExplorerProps) {
  const {
    inputMode,
    scoreInput,
    selectedScale,
    branch,
    track,
    studentPct,
    compareIds,
    wishlistIds,
    setInputMode,
    setScoreInput,
    setSelectedScale,
    setBranch,
    setTrack,
    toggleCompare,
    toggleWishlist,
  } = useStudent();

  const [searchQuery, setSearchQuery] = useState<string>("");

  const evaluatedMajors = useMemo(() => {
    return majors
      .filter((major) => major.branch_eligibility.includes(branch))
      .filter(
        (major) =>
          major.name_ar.includes(searchQuery.trim()) ||
          major.university_ar.includes(searchQuery.trim())
      )
      .map((major) => {
        const cutoff = cutoffs.find(
          (c) => c.major_id === major.id && c.track === track
        );
        const evaluation =
          cutoff && studentPct !== null
            ? evaluateAdmission(studentPct, cutoff, selectedScale)
            : cutoff
            ? evaluateAdmission(0, cutoff, selectedScale)
            : null;

        return { major, cutoff, evaluation };
      });
  }, [majors, cutoffs, branch, track, searchQuery, studentPct, selectedScale]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <header className="mb-8 text-center">
        <span className="inline-block rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1 text-sm font-medium text-teal-800">
          منصة وجهة للإرشاد الجامعي — سوريا
        </span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          اكتشف تخصصك الجامعي وحلّل فرص قبولك بواقعية
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-base text-slate-600">
          أدخل معدلك الصافي لتقييم موقعك مقارنة بحدود القبول الفعلية لآخر 4
          سنوات، وقارن بين التخصصات أو احفظها في قائمة رغباتك.
        </p>
      </header>

      {/* لوحة إدخال المعدل والفلاتر */}
      <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
          <div className="md:col-span-6">
            <div className="mb-2 flex items-center justify-between">
              <label className="text-sm font-semibold text-slate-800">
                معدلك أو مجموعك الصافي
              </label>
              <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setInputMode("percentage")}
                  className={`rounded-md px-2.5 py-1 font-medium transition ${
                    inputMode === "percentage"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  معدل مئوي (%)
                </button>
                <button
                  type="button"
                  onClick={() => setInputMode("raw")}
                  className={`rounded-md px-2.5 py-1 font-medium transition ${
                    inputMode === "raw"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  مجموع رقمي صافي
                </button>
              </div>
            </div>

            <div className="flex gap-2">
              <input
                type="number"
                step="0.01"
                min="0"
                max={inputMode === "percentage" ? 100 : selectedScale}
                value={scoreInput}
                onChange={(e) => setScoreInput(e.target.value)}
                placeholder={
                  inputMode === "percentage" ? "مثال: 92.4" : "مثال: 2040"
                }
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-lg font-bold text-slate-900 focus:border-teal-600 focus:bg-white focus:outline-none"
              />

              {inputMode === "raw" && (
                <select
                  value={selectedScale}
                  onChange={(e) => setSelectedScale(Number(e.target.value))}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 focus:border-teal-600 focus:outline-none"
                >
                  {ADMISSION_CONFIG.availableScales.map((scale) => (
                    <option key={scale.value} value={scale.value}>
                      من {scale.value}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <p className="mt-2 text-xs text-slate-500">
              {studentPct !== null ? (
                <>
                  المعدل الصافي المعتمد في التحليل:{" "}
                  <strong className="text-teal-700">{studentPct}%</strong> —
                  يرجى إدخال المجموع الصافي بعد طرح المواد غير المحتسبة حسب
                  دورتك.
                </>
              ) : (
                <span className="text-amber-700">
                  أدخل قيمة صحيحة ضمن النطاق لعرض منطقة القبول لكل كلية.
                </span>
              )}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 md:col-span-6">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-800">
                الفرع الثانوي
              </label>
              <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setBranch("scientific")}
                  className={`rounded-lg py-2 text-sm font-medium transition ${
                    branch === "scientific"
                      ? "bg-white text-teal-800 shadow-xs"
                      : "text-slate-600"
                  }`}
                >
                  علمي
                </button>
                <button
                  type="button"
                  onClick={() => setBranch("literary")}
                  className={`rounded-lg py-2 text-sm font-medium transition ${
                    branch === "literary"
                      ? "bg-white text-teal-800 shadow-xs"
                      : "text-slate-600"
                  }`}
                >
                  أدبي
                </button>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-800">
                نوع المفاضلة
              </label>
              <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setTrack("general")}
                  className={`rounded-lg py-2 text-sm font-medium transition ${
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
                  className={`rounded-lg py-2 text-sm font-medium transition ${
                    track === "parallel"
                      ? "bg-white text-teal-800 shadow-xs"
                      : "text-slate-600"
                  }`}
                >
                  موازي
                </button>
              </div>
            </div>

            <div className="col-span-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث باسم الكلية (مثال: معلوماتية، طب، عمارة، اقتصاد)..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>
      </section>

      {/* شبكة بطاقات الكليات */}
      {evaluatedMajors.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          لا توجد تخصصات مطابقة لخيارات البحث الحالية.
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {evaluatedMajors.map(({ major, evaluation }) => {
            const style =
              evaluation && studentPct !== null
                ? ZONE_STYLES[evaluation.zone]
                : ZONE_STYLES.ambitious;

            const isCompared = compareIds.includes(major.id);
            const isWishlisted = wishlistIds.includes(major.id);

            return (
              <article
                key={major.id}
                className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs transition hover:shadow-md ${style.border}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Link
                        href={`/majors/${major.id}`}
                        className="text-xl font-bold text-slate-900 hover:text-teal-700"
                      >
                        {major.name_ar}
                      </Link>
                      <p className="mt-0.5 text-sm text-slate-500">
                        {major.university_ar} • {major.duration_years} سنوات
                      </p>
                    </div>

                    {evaluation && studentPct !== null && (
                      <span
                        className={`shrink-0 rounded-full border px-3 py-1 text-xs font-bold ${style.badge}`}
                      >
                        {evaluation.label_ar}
                      </span>
                    )}
                  </div>

                  {major.has_aptitude_test && (
                    <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-purple-200 bg-purple-50 px-2.5 py-1 text-xs font-medium text-purple-800">
                      <span>يتطلب اجتياز فحص قبول عملي</span>
                    </div>
                  )}

                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    {major.summary_ar}
                  </p>
                </div>

                <div>
                  {evaluation && (
                    <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                      <div className="flex items-center justify-between text-xs text-slate-600">
                        <span>
                          متوسط 4 سنوات:{" "}
                          <strong className="text-slate-900">
                            {evaluation.meanPct}%
                          </strong>
                        </span>
                        <span>
                          آخر قبول:{" "}
                          <strong className="text-slate-900">
                            {evaluation.latestPct}%
                          </strong>
                        </span>
                      </div>

                      <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                        <span>أدنى سنة: {evaluation.minPct}%</span>
                        <span>أعلى سنة: {evaluation.maxPct}%</span>
                      </div>

                      {studentPct !== null && (
                        <div className="mt-2.5 border-t border-slate-200/80 pt-2 text-xs font-medium text-slate-700">
                          الفارق عن متوسط السنوات:{" "}
                          <span
                            dir="ltr"
                            className={
                              evaluation.diffFromMean >= 0
                                ? "font-bold text-emerald-700"
                                : "font-bold text-amber-700"
                            }
                          >
                            {evaluation.diffFromMean >= 0
                              ? `+${evaluation.diffFromMean}%`
                              : `${evaluation.diffFromMean}%`}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* شريط أزرار البطاقة */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <div className="flex items-center gap-1.5">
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
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                          isWishlisted
                            ? "border-amber-500 bg-amber-50 text-amber-800"
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        {isWishlisted ? "★ في رغباتي" : "☆ رغباتي"}
                      </button>
                    </div>

                    <Link
                      href={`/majors/${major.id}`}
                      className="text-xs font-semibold text-teal-700 hover:underline"
                    >
                      التفاصيل ←
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      <footer className="mt-10 text-center text-xs text-slate-500">
        تنويه: جميع المؤشرات المعروضة استرشادية مبنية على تحليل مفاضلات الأعوام
        2022–2025، والقبول النهائي يخضع للتنافس الفعلي في مفاضلة العام الدراسي.
      </footer>
    </div>
  );
}
