import { getAllMajors, getAllCutoffs } from "@/lib/data";
import WishlistView from "@/components/WishlistView";

export default function WishlistPage() {
  const majors = getAllMajors();
  const cutoffs = getAllCutoffs();

  return <WishlistView majors={majors} cutoffs={cutoffs} />;
}
