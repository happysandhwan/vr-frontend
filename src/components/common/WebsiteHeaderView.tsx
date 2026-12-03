import { WebsiteHeaderBar } from "@/components/header/WebsiteHeaderBar";
import type { HeaderParentCategory } from "@/services/categoryService";

type WebsiteHeaderViewProps = {
  categories: HeaderParentCategory[];
};

export function WebsiteHeaderView({ categories }: WebsiteHeaderViewProps) {
  return (
    <>
      <div className="announcement-bar" role="region" aria-label="Announcement">
        <div className="container">
          <div className="announcement-bar-content">
            <p className="announcement-bar-message">
              Everyday essentials, rooted in tradition.
            </p>
          </div>
        </div>
      </div>
      <header className="header header--sticky">
        <WebsiteHeaderBar categories={categories} />
      </header>
    </>
  );
}
