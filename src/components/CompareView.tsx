"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Major, MajorCutoff, MajorProfile } from "@/schemas/major.schema";
import { evaluateAdmission, type AdmissionZone } from "@/lib/scoring";
import { useStudent, MAX_COMPARE_ITEMS } from "@/context/StudentContext";

interface CompareViewProps {
  majors: Major[];
  cutoffs: MajorCutoff[];
  profiles: Record<string, MajorProfile>;
}

const ZONE_BADGE: Record<AdmissionZone, string> = {
  safe: "bg-emerald-100 text-emerald-800 border-emerald-200",
  good: "bg-sky-100 text-sky-800 border-sky-200",
  competitive: "bg-amber-100 text-amber-800 border-amber-200",
  ambitious: "bg-slate-100 text-slate-700 border-slate-200",
};

const FINANCIAL_LABELS: Record<"low" | "medium" | "high", string> = {
  low: "منخفضة",
  medium: "متوسطة",
  high: "مرتفعة نسبياً",
};

export default function CompareView({
  majors,
  cutoffs,
  profiles,
}: CompareViewProps) {
  const {
    isHydrated,
    studentPct,
    selectedScale,
    branch,
    track,
    setTrack,
    compareIds,
    wishlistIds,
    toggleCompare,
    removeCompare,
    clearCompare,
    toggleWishlist,
  } = useStudent();

  const [printDate, setPrintDate] = useState<string>("");

  useEffect(() => {
    setPrintDate(new Date().toLocaleDateString("ar-SY"));
  }, []);

  if (!isHydrated) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 text-center text-sm text-slate-500">
        جاري تحميل جدول المقارنة...
      </div>
    );
  }

  const selectedItems = compareIds
    .map((id) => {
      const major = majors.find((m) => m.id === id);
      if (!major) return null;
      const profile = profiles[id];
      const cutoff = cutoffs.find(
        (c) => c.major_id === id && c.track === track
      );
      const evaluation =
        cutoff && studentPct !== null
          ? evaluateAdmission(studentPct, cutoff, selectedScale)
          : cutoff
          ? evaluateAdmission(0, cutoff, selectedScale)
          : null;

      return { major, profile, evaluation };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const availableToAdd = majors.filter((m) => !compareIds.includes(m.id));

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      {/* ترويسة خاصة بالطباعة فقط */}
      <div className="mb-6 hidden border-b border-slate-300 pb-4 print:block">
        <h1 className="text-2xl font-bold text-slate-900">
          وجهة — جدول مقارنة التخصصات الجامعية
        </h1>
        <p className="mt-1 text-xs text-slate-600">
          المعدل الصافي: {studentPct !== null ? `${studentPct}%` : "غير محدد"} •
          الفرع: {branch === "scientific" ? "علمي" : "أدبي"} • المفاضلة:{" "}
          {track === "general" ? "عام" : "موازي"}
          {printDate ? ` • التاريخ: ${printDate}` : ""}
        </p>
      </div>

      {/* شريط العنوان والإجراءات */}
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            مقارنة التخصصات ({selectedItems.length}/{MAX_COMPARE_ITEMS})
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            قارن بين حتى 3 تخصصات جنباً إلى جنب من حيث فرص القبول، الصعوبة،
            الكلفة، وسوق العمل.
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

          {selectedItems.length >= 2 && (
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white transition hover:bg-teal-800"
            >
              طباعة / حفظ PDF
            </button>
          )}

          {selectedItems.length > 0 && (
            <button
              type="button"
              onClick={clearCompare}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              مسح الكل
            </button>
          )}
        </div>
      </header>

      {/* شريط الإضافة السريعة عند اختيار أقل من 3 تخصصات */}
      {selectedItems.length > 0 &&
        selectedItems.length < MAX_COMPARE_ITEMS &&
        availableToAdd.length > 0 && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 print:hidden">
            <span className="text-xs font-semibold text-slate-700">
              {selectedItems.length === 1
                ? "اختر تخصصاً ثانياً على الأقل لبدء المقارنة:"
                : "يمكنك إضافة تخصص ثالث للمقارنة:"}
            </span>
            <select
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) {
                  toggleCompare(e.target.value);
                  e.target.value = "";
                }
              }}
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-teal-600 focus:outline-none"
            >
              <option value="" disabled>
                + اختر تخصصاً لإضافته...
              </option>
              {availableToAdd.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name_ar} — {m.university_ar}
                </option>
              ))}
            </select>
          </div>
        )}

      {/* حالة الفراغ */}
      {selectedItems.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-base font-semibold text-slate-800">
            لم تختر أي تخصصات للمقارنة بعد
          </p>
          <p className="mt-1 text-sm text-slate-500">
            ارجع إلى قائمة التخصصات واضغط على زر «+ قارن» على كليتين أو ثلاث
            كليات.
          </p>
          <Link
            href="/"
            className="mt-5 inline-block rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-teal-800"
          >
            استكشاف التخصصات
          </Link>
        </section>
      ) : (
        <section className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full min-w-[640px] border-collapse text-right text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="w-40 p-4 font-bold text-slate-700">
                  معيار المقارنة
                </th>
                {selectedItems.map(({ major }) => {
                  const isWishlisted = wishlistIds.includes(major.id);
                  return (
                    <th key={major.id} className="p-4 align-top">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link
                            href={`/majors/${major.id}`}
                            className="text-base font-bold text-slate-900 hover:text-teal-700"
                          >
                            {major.name_ar}
                          </Link>
                          <p className="mt-0.5 text-xs font-normal text-slate-500">
                            {major.university_ar}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeCompare(major.id)}
                          className="rounded-lg px-2 py-0.5 text-xs font-bold text-slate-400 hover:bg-rose-50 hover:text-rose-700 print:hidden"
                          title="إزالة من المقارنة"
                        >
                          ×
                        </button>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-1.5 print:hidden">
                        <button
                          type="button"
                          onClick={() => toggleWishlist(major.id)}
                          className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                            isWishlisted
                              ? "border-amber-400 bg-amber-50 text-amber-800"
                              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          {isWishlisted ? "★ في رغباتي" : "☆ أضف للرغبات"}
                        </button>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {/* 1. تقييم القبول */}
              <tr>
                <td className="bg-slate-50/60 p-4 font-semibold text-slate-700">
                  تقييم فرصتك ({track === "general" ? "عام" : "موازي"})
                </td>
                {selectedItems.map(({ major, evaluation }) => {
                  const isEligible = major.branch_eligibility.includes(branch);
                  return (
                    <td key={major.id} className="p-4 align-top">
                      {!isEligible && (
                        <div className="mb-2 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-900">
                          غير متاح لفرعك ({branch === "scientific" ? "علمي" : "أدبي"})
                        </div>
                      )}
                      {evaluation && studentPct !== null ? (
                        <div>
                          <span
                            className={`inline-block rounded-full border px-2.5 py-1 text-xs font-bold ${
                              ZONE_BADGE[evaluation.zone]
                            }`}
                          >
                            {evaluation.label_ar}
                          </span>
                          <p className="mt-2 text-xs text-slate-600">
                            الفارق عن المتوسط:{" "}
                            <strong dir="ltr">
                              {evaluation.diffFromMean >= 0
                                ? `+${evaluation.diffFromMean}%`
                                : `${evaluation.diffFromMean}%`}
                            </strong>
                          </p>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">
                          أدخل معدلك للتقييم
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>

              {/* 2. متوسط ونطاق آخر 4 سنوات */}
              <tr>
                <td className="bg-slate-50/60 p-4 font-semibold text-slate-700">
                  مؤشرات آخر 4 سنوات
                </td>
                {selectedItems.map(({ major, evaluation }) => (
                  <td key={major.id} className="p-4 align-top text-xs">
                    {evaluation ? (
                      <div className="space-y-1 text-slate-700">
                        <p>
                          المتوسط: <strong>{evaluation.meanPct}%</strong>
                        </p>
                        <p>
                          آخر قبول: <strong>{evaluation.latestPct}%</strong>
                        </p>
                        <p className="text-slate-500">
                          النطاق: {evaluation.minPct}% – {evaluation.maxPct}%
                        </p>
                      </div>
                    ) : (
                      "—"
                    )}
                  </td>
                ))}
              </tr>

              {/* 3. مدة الدراسة وفحص القبول */}
              <tr>
                <td className="bg-slate-50/60 p-4 font-semibold text-slate-700">
                  المدة وفحص القبول
                </td>
                {selectedItems.map(({ major }) => (
                  <td key={major.id} className="p-4 align-top text-xs text-slate-700">
                    <p className="font-semibold">{major.duration_years} سنوات</p>
                    <p className="mt-1">
                      {major.has_aptitude_test ? (
                        <span className="font-semibold text-purple-800">
                          يتطلب فحص قبول عملي
                        </span>
                      ) : (
                        <span className="text-slate-500">بدون فحص قبول</span>
                      )}
                    </p>
                  </td>
                ))}
              </tr>

              {/* 4. مستوى الصعوبة وطبيعة الدوام */}
              <tr>
                <td className="bg-slate-50/60 p-4 font-semibold text-slate-700">
                  الصعوبة والدوام
                </td>
                {selectedItems.map(({ major, profile }) => (
                  <td key={major.id} className="p-4 align-top text-xs text-slate-700">
                    {profile ? (
                      <>
                        <p className="font-bold text-slate-900">
                          {profile.overview.difficulty_level} / 5
                        </p>
                        <p className="mt-1 leading-relaxed text-slate-600">
                          {profile.overview.attendance_style_ar}
                        </p>
                      </>
                    ) : (
                      "—"
                    )}
                  </td>
                ))}
              </tr>

              {/* 5. الكلفة والأدوات */}
              <tr>
                <td className="bg-slate-50/60 p-4 font-semibold text-slate-700">
                  الكلفة والأدوات
                </td>
                {selectedItems.map(({ major, profile }) => (
                  <td key={major.id} className="p-4 align-top text-xs text-slate-700">
                    {profile ? (
                      <>
                        <p className="font-bold text-slate-900">
                          كلفة{" "}
                          {
                            FINANCIAL_LABELS[
                              profile.costs_and_tools.estimated_financial_load_ar
                            ]
                          }
                        </p>
                        <ul className="mt-1.5 list-inside list-disc space-y-1 text-slate-600">
                          {profile.costs_and_tools.essential_tools_ar.map(
                            (tool) => (
                              <li key={tool}>{tool}</li>
                            )
                          )}
                        </ul>
                      </>
                    ) : (
                      "—"
                    )}
                  </td>
                ))}
              </tr>

              {/* 6. أبرز المواد الدراسية */}
              <tr>
                <td className="bg-slate-50/60 p-4 font-semibold text-slate-700">
                  أبرز المواد
                </td>
                {selectedItems.map(({ major, profile }) => (
                  <td key={major.id} className="p-4 align-top text-xs text-slate-600">
                    {profile ? (
                      <ul className="list-inside list-disc space-y-1">
                        {profile.academics.core_subjects_ar
                          .slice(0, 4)
                          .map((sub) => (
                            <li key={sub}>{sub}</li>
                          ))}
                      </ul>
                    ) : (
                      "—"
                    )}
                  </td>
                ))}
              </tr>

              {/* 7. سوق العمل والمستقبل */}
              <tr>
                <td className="bg-slate-50/60 p-4 font-semibold text-slate-700">
                  سوق العمل
                </td>
                {selectedItems.map(({ major, profile }) => (
                  <td key={major.id} className="p-4 align-top text-xs text-slate-600">
                    {profile ? (
                      <div className="space-y-2 leading-relaxed">
                        <p>
                          <strong className="text-slate-800">محلياً: </strong>
                          {profile.career_and_future.local_market_ar}
                        </p>
                        <p>
                          <strong className="text-slate-800">عن بُعد/خارجياً: </strong>
                          {profile.career_and_future.remote_and_abroad_ar}
                        </p>
                      </div>
                    ) : (
                      "—"
                    )}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </section>
      )}

      <footer className="mt-8 text-center text-xs text-slate-500">
        تنويه: جميع مؤشرات القبول استرشادية مبنية على مفاضلات 2022–2025 ولا
        تُعدّ ضماناً رسمياً للقبول.
      </footer>
    </main>
  );
}
