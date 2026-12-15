import { Suspense } from "react";
import { Menu, Search, ShoppingCart, User } from "lucide-react";
import { AnnouncementBar } from "@/components/header/AnnouncementBar";
import { AnnouncementRosette } from "@/components/header/AnnouncementBarMarquee";
import { HeaderFeatureBar } from "@/components/header/HeaderFeatureBar";
import HeaderBarContent from "@/components/header/HeaderBarContent";

function AnnouncementBarSkeleton() {
  return (
    <div className="vt-announce vt-announce--skeleton" aria-hidden="true">
      <div className="vt-announce__viewport">
        <div className="vt-announce__track">
          {Array.from({ length: 8 }, (_, groupIndex) => (
            <div className="vt-announce__group" key={groupIndex}>
              {["12rem", "9rem", "14rem", "10rem"].map((width, itemIndex) => (
                <span className="vt-announce__item" key={itemIndex}>
                  <span className="vt-announce__skeleton-line" style={{ width }} />
                  <span className="vt-announce__sep">
                    <AnnouncementRosette />
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function HeaderBarSkeleton() {
  return (
    <header className="header header--sticky vt-header-skeleton" aria-hidden="true">
      <div className="header-shell">
        <div className="container">
          <div className="header-content">
            <div className="header-search vt-header-skeleton__search">
              <span className="vt-header-skeleton__search-button">
                <Search size={20} aria-hidden />
              </span>
            </div>
            <span className="vt-header-skeleton__logo" />
            <div className="vt-header-skeleton__actions">
              <span className="vt-header-skeleton__action vt-header-skeleton__action--cart">
                <ShoppingCart size={20} aria-hidden />
              </span>
              <span className="vt-header-skeleton__action vt-header-skeleton__action--account">
                <User size={20} aria-hidden />
              </span>
              <span className="vt-header-skeleton__action vt-header-skeleton__action--menu">
                <Menu size={20} aria-hidden />
              </span>
            </div>
          </div>
        </div>
        <HeaderFeatureBar skeleton />
      </div>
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
