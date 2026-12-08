import { AnnouncementBar } from "@/components/header/AnnouncementBar";
import { WebsiteHeaderBar } from "@/components/header/WebsiteHeaderBar";
import type { HeaderParentCategory } from "@/services/categoryService";

type WebsiteHeaderViewProps = {
  categories: HeaderParentCategory[];
};

export function WebsiteHeaderView({ categories }: WebsiteHeaderViewProps) {
  return (
    <>
      <AnnouncementBar />
      <header className="header header--sticky">
        <WebsiteHeaderBar categories={categories} />
      </header>
    </>
  );
}
