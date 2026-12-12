import type { MajorCutoff } from "@/schemas/major.schema";
import { ADMISSION_CONFIG } from "@/config/admission";

export type AdmissionZone = "safe" | "good" | "competitive" | "ambitious";

export interface AdmissionEvaluation {
  zone: AdmissionZone;
  label_ar: string;
  meanPct: number;              // متوسط المعدل المئوي لآخر 4-5 سنوات
  minPct: number;               // أدنى معدل في النطاق التاريخي
  maxPct: number;               // أعلى معدل في النطاق التاريخي
  latestPct: number;            // معدل أحدث دورة متوفرة (للعرض المرجعي)
  diffFromMean: number;         // الفارق بين معدل الطالب ومتوسط السنوات
  equivalentMeanScore: number;  // ما يعادل المتوسط على سلم السنة الحالية للعرض
}

/**
 * يحوّل المجموع الصافي إلى معدل مئوي مقرب لأقرب منزلتين عشريتين
 */
export function toNetPercentage(rawScore: number, maxScore: number): number {
  if (maxScore <= 0) return 0;
  const pct = (rawScore / maxScore) * 100;
  return Math.min(100, Math.max(0, Number(pct.toFixed(2))));
}

/**
 * يقيّم فرصة القبول بالاعتماد على متوسط ونطاق آخر 4-5 سنوات بالمعدل المئوي الصافي (%)
 */
export function evaluateAdmission(
  studentPct: number,
  cutoffData: MajorCutoff,
  displayMaxScore: number = ADMISSION_CONFIG.defaultMaxScore
): AdmissionEvaluation {
  const sortedHistory = [...cutoffData.history].sort((a, b) => a.year - b.year);

  // 1. تحويل جميع السنوات (4-5 سنوات) إلى نسب مئوية صافية
  const yearlyPcts = sortedHistory.map(
    (entry) => (entry.cutoff_score / entry.max_score) * 100
  );

  // 2. حساب متوسط السنوات واستخراج الحد الأدنى والأعلى
  const sum = yearlyPcts.reduce((acc, val) => acc + val, 0);
  const rawMean = sum / yearlyPcts.length;
  const rawMin = Math.min(...yearlyPcts);
  const rawMax = Math.max(...yearlyPcts);
  const rawLatest = yearlyPcts[yearlyPcts.length - 1];

  const meanPct = Number(rawMean.toFixed(2));
  const minPct = Number(rawMin.toFixed(2));
  const maxPct = Number(rawMax.toFixed(2));
  const latestPct = Number(rawLatest.toFixed(2));
  const diffFromMean = Number((studentPct - meanPct).toFixed(2));

  // 3. تحديد منطقة القبول بناءً على المتوسط والنطاق التاريخي للسنوات
  let zone: AdmissionZone;
  let label_ar: string;

  if (diffFromMean >= 0.75) {
    zone = "safe";
    label_ar = "منطقة أمان مرتفعة";
  } else if (diffFromMean >= 0) {
    zone = "good";
    label_ar = "فرصة جيدة";
  } else if (studentPct >= minPct) {
    zone = "competitive";
    label_ar = "منطقة منافسة (ضمن النطاق التاريخي)";
  } else {
    zone = "ambitious";
    label_ar = "خيار طموح";
  }

  return {
    zone,
    label_ar,
    meanPct,
    minPct,
    maxPct,
    latestPct,
    diffFromMean,
    equivalentMeanScore: Math.round((meanPct / 100) * displayMaxScore),
  };
}
