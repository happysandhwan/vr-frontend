import { AnnouncementBar } from "@/components/header/AnnouncementBar";
import { HeaderBar } from "@/components/header/HeaderBar";
import { fetchParentCategories } from "@/services/categoryService";

/**
 * The site header (announcement bar + sticky header), shared by every page
 * through the root layout. HeaderBar handles desktop, tablet and phone
 * layouts, search, cart count, account menu and the mobile drawer.
 */
export async function Header() {
  const categories = await fetchParentCategories();

  return (
    <>
      <AnnouncementBar />
      <header className="header header--sticky">
        <HeaderBar categories={categories} />
      </header>
    </>
  );
}
