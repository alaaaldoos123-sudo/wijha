import rawMajors from "../../data/majors.json";
import rawCutoffs from "../../data/admission_cutoffs.json";
import { MajorsListSchema, CutoffsListSchema } from "@/schemas/major.schema";
import MajorsExplorer from "@/components/MajorsExplorer";

export default function HomePage() {
  const majors = MajorsListSchema.parse(rawMajors);
  const cutoffs = CutoffsListSchema.parse(rawCutoffs);

  return (
    <main>
      <MajorsExplorer majors={majors} cutoffs={cutoffs} />
    </main>
  );
}
