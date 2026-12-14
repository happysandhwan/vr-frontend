import { fetchParentCategories } from "@/services/categoryService";
import { HeaderBar } from "@/components/header/HeaderBar";

export default async function HeaderBarContent() {
  const categories = await fetchParentCategories();
  return (
    <header className="header header--sticky">
      <HeaderBar categories={categories} />
    </header>
  );
}