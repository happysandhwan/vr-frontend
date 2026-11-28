import { fetchParentCategories } from "@/services/categoryService";
import { WebsiteHeaderView } from "@/components/common/WebsiteHeaderView";

export async function WebsiteHeader() {
  const categories = await fetchParentCategories();
  return <WebsiteHeaderView categories={categories} />;
}
