export const ADMISSION_CONFIG = {
  currentYear: 2026,
  defaultMaxScore: 2200,
  availableScales: [
    { label_ar: "سلم 2200 (النظام الحديث)", value: 2200 },
    { label_ar: "سلم 2400 (النظام السابق)", value: 2400 },
    { label_ar: "سلم 2600 (مع الديانة)", value: 2600 },
  ],
} as const;
