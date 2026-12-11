import { z } from "zod";

export const MajorSchema = z.object({
  id: z.string().regex(/^[a-z0-9_]+$/, "يجب أن يكون المعرّف بأحرف إنكليزية صغيرة وأرقام وشرطة سفلية فقط"),
  name_ar: z.string().min(2),
  university_ar: z.string().min(2),
  city_ar: z.string().min(2),
  degree_type: z.enum(["bachelor", "institute"]),
  duration_years: z.number().int().min(2).max(6),
  branch_eligibility: z.array(z.enum(["scientific", "literary", "vocational"])).min(1),
  has_aptitude_test: z.boolean(),
  bridging_available: z.boolean(),
  summary_ar: z.string().min(10),
});

export const MajorsListSchema = z.array(MajorSchema).min(1);

export const CutoffEntrySchema = z.object({
  year: z.number().int().min(2018).max(2030),
  cutoff_score: z.number().positive(),
});

export const MajorCutoffSchema = z.object({
  major_id: z.string().min(1),
  track: z.enum(["general", "parallel"]),
  max_score_base: z.number().positive(),
  history: z.array(CutoffEntrySchema).min(3, "يجب توفر 3 سنوات على الأقل لحساب المؤشر الإحصائي"),
});

export const CutoffsListSchema = z.array(MajorCutoffSchema).min(1);

export const MajorProfileSchema = z.object({
  major_id: z.string().min(1),
  overview: z.object({
    about_ar: z.string().min(20),
    daily_life_ar: z.string().min(20),
    attendance_style_ar: z.string().min(5),
    difficulty_level: z.number().int().min(1).max(5),
  }),
  academics: z.object({
    core_subjects_ar: z.array(z.string().min(2)).min(3),
    specializations_ar: z.array(z.string().min(2)),
    teaching_language_ar: z.string().min(2),
    study_tips_ar: z.string().min(10),
  }),
  costs_and_tools: z.object({
    essential_tools_ar: z.array(z.string().min(2)).min(1),
    estimated_financial_load_ar: z.enum(["low", "medium", "high"]),
    notes_ar: z.string().min(10),
  }),
  myths_vs_reality: z
    .array(
      z.object({
        myth_ar: z.string().min(5),
        reality_ar: z.string().min(10),
      })
    )
    .min(1),
  career_and_future: z.object({
    job_titles_ar: z.array(z.string().min(2)).min(2),
    local_market_ar: z.string().min(15),
    remote_and_abroad_ar: z.string().min(15),
    postgrad_paths_ar: z.string().min(10),
  }),
  suggested_questions_ar: z.array(z.string().min(5)).length(3),
  images: z.array(
    z.object({
      url: z.string().min(1),
      caption_ar: z.string().min(2),
    })
  ),
});

export type Major = z.infer<typeof MajorSchema>;
export type MajorCutoff = z.infer<typeof MajorCutoffSchema>;
export type MajorProfile = z.infer<typeof MajorProfileSchema>;
