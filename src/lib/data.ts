import fs from "node:fs";
import path from "node:path";
import rawMajors from "../../data/majors.json";
import rawCutoffs from "../../data/admission_cutoffs.json";
import {
  MajorsListSchema,
  CutoffsListSchema,
  MajorProfileSchema,
  type Major,
  type MajorCutoff,
  type MajorProfile,
} from "@/schemas/major.schema";

export function getAllMajors(): Major[] {
  return MajorsListSchema.parse(rawMajors);
}

export function getAllCutoffs(): MajorCutoff[] {
  return CutoffsListSchema.parse(rawCutoffs);
}

export function getAllProfilesMap(): Record<string, MajorProfile> {
  const majors = getAllMajors();
  const profilesMap: Record<string, MajorProfile> = {};

  for (const major of majors) {
    const profilePath = path.join(
      process.cwd(),
      "data",
      "profiles",
      `${major.id}.json`
    );
    if (fs.existsSync(profilePath)) {
      const raw = JSON.parse(fs.readFileSync(profilePath, "utf8"));
      profilesMap[major.id] = MajorProfileSchema.parse(raw);
    }
  }

  return profilesMap;
}
