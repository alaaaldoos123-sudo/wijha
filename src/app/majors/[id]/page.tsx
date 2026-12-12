import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { notFound } from "next/navigation";
import rawMajors from "../../../../data/majors.json";
import rawCutoffs from "../../../../data/admission_cutoffs.json";
import {
  MajorsListSchema,
  CutoffsListSchema,
  MajorProfileSchema,
} from "@/schemas/major.schema";
import { toNetPercentage } from "@/lib/scoring";
import MajorDetailActions from "@/components/MajorDetailActions";

const FINANCIAL_LOAD_LABELS: Record<"low" | "medium" | "high", string> = {
  low: "منخفضة",
  medium: "متوسطة",
  high: "مرتفعة نسبياً",
};

export function generateStaticParams() {
  const majors = MajorsListSchema.parse(rawMajors);
  return majors.map((major) => ({ id: major.id }));
}

export default async function MajorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const majors = MajorsListSchema.parse(rawMajors);
  const major = majors.find((m) => m.id === id);
  if (!major) notFound();

  const profilePath = path.join(process.cwd(), "data", "profiles", `${id}.json`);
  if (!fs.existsSync(profilePath)) notFound();

  const profile = MajorProfileSchema.parse(
    JSON.parse(fs.readFileSync(profilePath, "utf8"))
  );

  const cutoffs = CutoffsListSchema.parse(rawCutoffs);
  const generalCutoff = cutoffs.find(
    (c) => c.major_id === id && c.track === "general"
  );
  const parallelCutoff = cutoffs.find(
    (c) => c.major_id === id && c.track === "parallel"
  );

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="mb-6 print:hidden">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
        >
          <span>→</span>
          <span>العودة إلى قائمة التخصصات</span>
        </Link>
      </div>

      {/* بطاقة الترويسة */}
      <header className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-teal-800">
          <span className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1">
            {major.university_ar} • {major.city_ar}
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">
            مدة الدراسة: {major.duration_years} سنوات
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">
            مستوى الصعوبة: {profile.overview.difficulty_level} / 5
          </span>
          {major.has_aptitude_test && (
            <span className="rounded-full border border-purple-200 bg-purple-50 px-3 py-1 text-purple-800">
              يتطلب فحص قبول عملي
            </span>
          )}
        </div>

        <h1 className="mt-4 text-3xl font-bold text-slate-900">
          {major.name_ar}
        </h1>
        <p className="mt-2 text-base leading-relaxed text-slate-600">
          {major.summary_ar}
        </p>
      </header>

      {/* التقييم الشخصي للطالب + أزرار المقارنة والرغبات */}
      <MajorDetailActions
        majorId={major.id}
        branchEligibility={major.branch_eligibility}
        generalCutoff={generalCutoff}
        parallelCutoff={parallelCutoff}
      />

      {/* سجل معدلات القبول (عام وموازي) */}
      <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="mb-4 text-lg font-bold text-slate-900">
          سجل معدلات القبول الصافية (آخر 4 سنوات)
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="pb-2.5 font-semibold">العام الدراسي</th>
                <th className="pb-2.5 font-semibold">القبول العام (%)</th>
                <th className="pb-2.5 font-semibold">القبول الموازي (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {generalCutoff?.history.map((entry) => {
                const parallelEntry = parallelCutoff?.history.find(
                  (p) => p.year === entry.year
                );
                return (
                  <tr key={entry.year}>
                    <td className="py-2.5 font-medium text-slate-800">
                      {entry.year}
                    </td>
                    <td className="py-2.5 font-bold text-teal-800">
                      {toNetPercentage(entry.cutoff_score, entry.max_score)}%
                    </td>
                    <td className="py-2.5 font-bold text-sky-800">
                      {parallelEntry
                        ? `${toNetPercentage(
                            parallelEntry.cutoff_score,
                            parallelEntry.max_score
                          )}%`
                        : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* الأقسام التفصيلية */}
      <div className="space-y-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="mb-3 text-lg font-bold text-slate-900">
            نظرة عامة والحياة الجامعية
          </h2>
          <p className="text-sm leading-relaxed text-slate-700">
            {profile.overview.about_ar}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-700">
            <strong className="text-slate-900">طبيعة الدوام: </strong>
            {profile.overview.daily_life_ar} ({profile.overview.attendance_style_ar})
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="mb-3 text-lg font-bold text-slate-900">
            المقررات الأساسية والتخصصات
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <h3 className="mb-2 text-sm font-semibold text-slate-800">
                أبرز المواد الدراسية:
              </h3>
              <ul className="list-inside list-disc space-y-1 text-sm text-slate-600">
                {profile.academics.core_subjects_ar.map((sub) => (
                  <li key={sub}>{sub}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="mb-2 text-sm font-semibold text-slate-800">
                مسارات التخصص:
              </h3>
              <ul className="list-inside list-disc space-y-1 text-sm text-slate-600">
                {profile.academics.specializations_ar.map((spec) => (
                  <li key={spec}>{spec}</li>
                ))}
              </ul>
            </div>
          </div>
          <p className="mt-4 rounded-xl bg-slate-50 p-3.5 text-sm text-slate-700">
            <strong className="text-slate-900">نصيحة دراسية: </strong>
            {profile.academics.study_tips_ar}
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              الأدوات والتكاليف الدراسية
            </h2>
            <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
              الكلفة التقديرية:{" "}
              {
                FINANCIAL_LOAD_LABELS[
                  profile.costs_and_tools.estimated_financial_load_ar
                ]
              }
            </span>
          </div>
          <ul className="list-inside list-disc space-y-1 text-sm text-slate-600">
            {profile.costs_and_tools.essential_tools_ar.map((tool) => (
              <li key={tool}>{tool}</li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-slate-600">
            {profile.costs_and_tools.notes_ar}
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="mb-3 text-lg font-bold text-slate-900">
            شائعات وحقائق حول التخصص
          </h2>
          <div className="space-y-3">
            {profile.myths_vs_reality.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm"
              >
                <p className="font-semibold text-rose-700">
                  الشائعة: «{item.myth_ar}»
                </p>
                <p className="mt-1.5 text-slate-700">
                  <strong className="text-emerald-700">الواقع: </strong>
                  {item.reality_ar}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="mb-3 text-lg font-bold text-slate-900">
            المستقبل المهني وسوق العمل
          </h2>
          <div className="mb-3 flex flex-wrap gap-2">
            {profile.career_and_future.job_titles_ar.map((title) => (
              <span
                key={title}
                className="rounded-lg border border-teal-100 bg-teal-50 px-3 py-1 text-xs font-medium text-teal-800"
              >
                {title}
              </span>
            ))}
          </div>
          <div className="space-y-2 text-sm text-slate-700">
            <p>
              <strong className="text-slate-900">السوق المحلي: </strong>
              {profile.career_and_future.local_market_ar}
            </p>
            <p>
              <strong className="text-slate-900">العمل عن بُعد والخارج: </strong>
              {profile.career_and_future.remote_and_abroad_ar}
            </p>
            <p>
              <strong className="text-slate-900">الدراسات العليا: </strong>
              {profile.career_and_future.postgrad_paths_ar}
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
