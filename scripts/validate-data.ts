import fs from "node:fs";
import path from "node:path";
import {
  MajorsListSchema,
  CutoffsListSchema,
  MajorProfileSchema,
} from "../src/schemas/major.schema";

const dataDir = path.join(process.cwd(), "data");
const profilesDir = path.join(dataDir, "profiles");

function readJson(filePath: string): unknown {
  if (!fs.existsSync(filePath)) {
    throw new Error(`الملف غير موجود: ${filePath}`);
  }
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function validateAll(): void {
  console.log("🔍 جاري فحص ملفات البيانات في مجلد /data ...");

  const rawMajors = readJson(path.join(dataDir, "majors.json"));
  const majors = MajorsListSchema.parse(rawMajors);

  const rawCutoffs = readJson(path.join(dataDir, "admission_cutoffs.json"));
  const cutoffs = CutoffsListSchema.parse(rawCutoffs);

  const majorIds = new Set(majors.map((m) => m.id));
  if (majorIds.size !== majors.length) {
    throw new Error("يوجد تكرار في major_id داخل ملف majors.json");
  }

  for (const major of majors) {
    const hasCutoff = cutoffs.some((c) => c.major_id === major.id);
    if (!hasCutoff) {
      throw new Error(`الاختصاص "${major.id}" لا يملك حدود قبول في admission_cutoffs.json`);
    }

    const profilePath = path.join(profilesDir, `${major.id}.json`);
    const rawProfile = readJson(profilePath);
    const profile = MajorProfileSchema.parse(rawProfile);

    if (profile.major_id !== major.id) {
      throw new Error(`عدم تطابق major_id داخل ملف ${major.id}.json`);
    }
  }

  console.log(`✅ تم التحقق بنجاح من ${majors.length} اختصاص وملفاتها الكاملة!`);
}

try {
  validateAll();
} catch (error) {
  console.error("❌ فشل التحقق من البيانات:");
  console.error(error);
  process.exit(1);
}
