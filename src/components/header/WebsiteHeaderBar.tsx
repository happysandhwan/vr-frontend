"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { HeaderLogo } from "@/components/header/HeaderLogo";
import { HeaderSearch } from "@/components/header/HeaderSearch";
import { HeaderStaticActions } from "@/components/header/HeaderStaticActions";
import { MobileNavigation } from "@/components/header/MobileNavigation";
import type { HeaderParentCategory } from "@/services/categoryService";
type WebsiteHeaderBarProps = {
  categories: HeaderParentCategory[];
};

export function WebsiteHeaderBar({ categories }: WebsiteHeaderBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const pathname = usePathname();
  const menu = categories.map((category) => ({
    id: category.id,
    label: category.name,
    url: `/category/${category.slug}`,
    children: [],
  }));

  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;

    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
    };
  }, [menuOpen]);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 1024) {
        setMenuOpen(false);
      }
    };

    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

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
      <div className="container">
        <div className={`header-content${searchOpen ? " is-search-open" : ""}`}>
          <HeaderLogo />

          <nav
            className="header-inline-categories"
            aria-label="Product categories"
          >
            <Link
              href="/products"
              className={`header-inline-category${pathname === "/products" ? " is-active" : ""}`}
              aria-current={pathname === "/products" ? "page" : undefined}
            >
              All Products
            </Link>
            {menu.map((item) => {
              const active =
                pathname === item.url ||
                pathname?.startsWith(`${item.url}/`);
              return (
                <Link
                  key={item.id}
                  href={item.url}
                  className={`header-inline-category${active ? " is-active" : ""}`}
                  aria-current={active ? "page" : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className={`header-tools${searchOpen ? " is-search-open" : ""}`}>
            <HeaderSearch onOpenChange={setSearchOpen} />

            <div className="header-actions">
              <HeaderStaticActions />
              {menu.length > 0 ? (
                <button
                  type="button"
                  className="icon-button header-menu-toggle"
                  aria-label={menuOpen ? "Close menu" : "Open menu"}
                  aria-expanded={menuOpen}
                  aria-controls="mobile-navigation"
                  onClick={() => setMenuOpen((open) => !open)}
                >
                  {menuOpen ? <X size={20} /> : <Menu size={20} />}
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      {menu.length > 0 ? (
        <div
          id="mobile-navigation"
          className={`mobile-nav-overlay${menuOpen ? " is-open" : ""}`}
          aria-hidden={!menuOpen}
        >
          <button
            type="button"
            className="mobile-nav-backdrop"
            tabIndex={menuOpen ? 0 : -1}
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
          />
          <div className="mobile-nav-panel">
            <div className="container">
              <MobileNavigation
                items={menu}
                isOpen={menuOpen}
                onClose={() => setMenuOpen(false)}
              />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
