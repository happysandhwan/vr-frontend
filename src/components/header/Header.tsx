import { Suspense } from "react";
import { AnnouncementBar } from "@/components/header/AnnouncementBar";
import { HeaderBar } from "@/components/header/HeaderBar";
import { fetchParentCategories } from "@/services/categoryService";

function AnnouncementBarSkeleton() {
  return (
    <div className="vt-announce vt-announce--skeleton" aria-hidden="true">
      <span className="vt-announce__skeleton-line" />
    </div>
  );
}

function HeaderBarSkeleton() {
  return (
    <header className="header header--sticky vt-header-skeleton" aria-hidden="true">
      <div className="container">
        <div className="header-content">
          <span className="vt-header-skeleton__search" />
          <span className="vt-header-skeleton__logo" />
          <div className="vt-header-skeleton__actions">
            <span className="vt-header-skeleton__action vt-header-skeleton__action--cart" />
            <span className="vt-header-skeleton__action vt-header-skeleton__action--account" />
            <span className="vt-header-skeleton__action vt-header-skeleton__action--menu" />
          </div>
          <div className="vt-header-skeleton__categories">
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
        </div>
      </div>
    </header>
  );
}

async function HeaderBarContent() {
  const categories = await fetchParentCategories();
  return (
    <header className="header header--sticky">
      <HeaderBar categories={categories} />
    </header>
  );
}

/**
 * The site header (announcement bar + sticky header), shared by every page
 * through the root layout. HeaderBar handles desktop, tablet and phone
 * layouts, search, cart count, account menu and the mobile drawer.
 */
export function Header() {
  return (
    <>
      <Suspense fallback={<AnnouncementBarSkeleton />}>
        <AnnouncementBar />
      </Suspense>
      <Suspense fallback={<HeaderBarSkeleton />}>
        <HeaderBarContent />
      </Suspense>
    </>
  );
}
