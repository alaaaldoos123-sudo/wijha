import { getAllMajors, getAllCutoffs, getAllProfilesMap } from "@/lib/data";
import CompareView from "@/components/CompareView";

export default function ComparePage() {
  const majors = getAllMajors();
  const cutoffs = getAllCutoffs();
  const profiles = getAllProfilesMap();

  return <CompareView majors={majors} cutoffs={cutoffs} profiles={profiles} />;
}
