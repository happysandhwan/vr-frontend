"use client";

import { useHydrated } from "@/components/mobile/useHydrated";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  Clock3,
  Info,
  LogOut,
  Mail,
  Package,
  ShoppingBasket,
  UserRound,
  X,
} from "lucide-react";
import { useAppDispatch } from "@/services/redux/hooks";
import { setAuthModalOpen } from "@/services/redux/slices/modalSlice";
import { useUserAuth } from "@/services/useUserAuth";
import { PROTECTED_ROUTE } from "@/components/mobile/MobileAppChrome";

type MenuItemNode = {
  id: number;
  label: string;
  url: string;
  children: MenuItemNode[];
};

type MobileNavigationProps = {
  items: MenuItemNode[];
  isOpen: boolean;
  onClose: () => void;
};

/** Original drawer content, kept verbatim for the protected cart & checkout. */
function LegacyMobileNavigation({
  items,
  isOpen,
  onClose,
}: MobileNavigationProps) {
  const [expandedIds, setExpandedIds] = useState<number[]>([]);
  useEffect(() => {
    if (!isOpen) {
      setExpandedIds([]);
    }
  }, [isOpen]);

  const toggleExpanded = (id: number) => {
    setExpandedIds((current) =>
      current.includes(id)
        ? current.filter((value) => value !== id)
        : [...current, id]
    );
  };

  return (
    <nav className="mobile-nav-list" aria-label="Mobile navigation">
      {items.map((item, index) => {
        const hasChildren = item.children.length > 0;
        const isExpanded = expandedIds.includes(item.id);

        return (
          <div
            key={item.id}
            className="mobile-nav-item"
            style={{ ["--nav-i" as string]: index }}
          >
            <div className="mobile-nav-row">
              <Link
                href={item.url}
                className="nav-button mobile-nav-link"
                tabIndex={isOpen ? 0 : -1}
                onClick={onClose}
              >
                {item.label}
              </Link>
              {hasChildren ? (
                <button
                  type="button"
                  className={`icon-button mobile-nav-expand${isExpanded ? " is-expanded" : ""}`}
                  aria-label={isExpanded ? "Collapse submenu" : "Expand submenu"}
                  aria-expanded={isExpanded}
                  tabIndex={isOpen ? 0 : -1}
                  onClick={() => toggleExpanded(item.id)}
                >
                  <ChevronDown size={18} />
                </button>
              ) : null}
            </div>

            {hasChildren ? (
              <div
                className={`mobile-nav-submenu${isExpanded ? " is-open" : ""}`}
              >
                <div className="mobile-nav-submenu-inner">
                  {item.children.map((child: MenuItemNode) => (
                    <Link
                      key={child.id}
                      href={child.url}
                      className="nav-button is-sub mobile-nav-link"
                      tabIndex={isOpen && isExpanded ? 0 : -1}
                      onClick={onClose}
                    >
                      {child.label}
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        );
      })}
    </nav>
  );
}

const EXPLORE_LINKS = [
  { href: "/about-us", label: "About Us", icon: Info },
  { href: "/blogs", label: "Our Blog", icon: BookOpen },
  { href: "/recently-viewed-products", label: "Recently Viewed", icon: Clock3 },
  { href: "/contact-us", label: "Contact Us", icon: Mail },
] as const;

/** App-style drawer: account, shop, explore. */
function AppDrawerNavigation({ items, isOpen, onClose }: MobileNavigationProps) {
  const pathname = usePathname() ?? "";
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user, isAuthenticated, logout } = useUserAuth();
  const mounted = useHydrated();
  const tab = isOpen ? 0 : -1;

  const signedIn = mounted && isAuthenticated && user;
  const firstName = signedIn ? String(user.name || "").trim().split(/\s+/)[0] : "";

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const handleLogin = () => {
    onClose();
    dispatch(setAuthModalOpen(true));
  };

  const handleLogout = () => {
    logout();
    onClose();
    dispatch(setAuthModalOpen(false));
    router.push("/");
  };

  return (
    <nav className="vt-drawer" aria-label="Mobile navigation">
      <div className="vt-drawer__head">
        <Link href="/" className="vt-drawer__brand" onClick={onClose} tabIndex={tab} aria-label="Vrindavan Tattva home">
          <Image src="/logo/site-vertical-logo.svg" alt="Vrindavan Tattva" width={792} height={488} className="vt-drawer__logo" />
        </Link>
        <button type="button" className="vt-drawer__close" onClick={onClose} tabIndex={tab} aria-label="Close menu">
          <X aria-hidden />
        </button>
      </div>

      <div className="vt-drawer__account">
        {signedIn ? (
          <>
            <span className="vt-drawer__avatar" aria-hidden>
              {firstName.charAt(0).toUpperCase() || <UserRound />}
            </span>
            <div className="vt-drawer__account-copy">
              <p className="vt-drawer__hello">Namaste{firstName ? `, ${firstName}` : ""}</p>
              <div className="vt-drawer__account-links">
                <Link href="/profile" onClick={onClose} tabIndex={tab}>My Profile</Link>
                <Link href="/orders" onClick={onClose} tabIndex={tab}>My Orders</Link>
              </div>
            </div>
          </>
        ) : (
          <>
            <span className="vt-drawer__avatar" aria-hidden><UserRound /></span>
            <div className="vt-drawer__account-copy">
              <p className="vt-drawer__hello">Namaste</p>
              <p className="vt-drawer__sub">Sign in for orders and faster checkout</p>
            </div>
            <button type="button" className="vt-drawer__signin" onClick={handleLogin} tabIndex={tab}>
              Sign in
            </button>
          </>
        )}
      </div>

      <div className="vt-drawer__scroll">
        <p className="vt-drawer__group">Shop</p>
        <ul className="vt-drawer__list">
          <li style={{ ["--nav-i" as string]: 0 }}>
            <Link href="/products" onClick={onClose} tabIndex={tab} className={`vt-drawer__link vt-drawer__link--feature${isActive("/products") ? " is-active" : ""}`}>
              <ShoppingBasket aria-hidden />
              <span>Shop all products</span>
              <ChevronRight aria-hidden className="vt-drawer__chev" />
            </Link>
          </li>
          {items.map((item, index) => (
            <li key={item.id} style={{ ["--nav-i" as string]: index + 1 }}>
              <Link href={item.url} onClick={onClose} tabIndex={tab} className={`vt-drawer__link${isActive(item.url) ? " is-active" : ""}`}>
                <span className="vt-drawer__initial" aria-hidden>{item.label.charAt(0)}</span>
                <span>{item.label}</span>
                <ChevronRight aria-hidden className="vt-drawer__chev" />
              </Link>
            </li>
          ))}
        </ul>

        <p className="vt-drawer__group">Explore</p>
        <ul className="vt-drawer__list">
          {EXPLORE_LINKS.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link href={href} onClick={onClose} tabIndex={tab} className={`vt-drawer__link${isActive(href) ? " is-active" : ""}`}>
                <Icon aria-hidden />
                <span>{label}</span>
                <ChevronRight aria-hidden className="vt-drawer__chev" />
              </Link>
            </li>
          ))}
          {signedIn ? (
            <li>
              <Link href="/orders" onClick={onClose} tabIndex={tab} className={`vt-drawer__link${isActive("/orders") ? " is-active" : ""}`}>
                <Package aria-hidden />
                <span>My Orders</span>
                <ChevronRight aria-hidden className="vt-drawer__chev" />
              </Link>
            </li>
          ) : null}
        </ul>

        {signedIn ? (
          <button type="button" className="vt-drawer__logout" onClick={handleLogout} tabIndex={tab}>
            <LogOut aria-hidden />
            Log out
          </button>
        ) : null}
      </div>
    </nav>
  );
}

export function MobileNavigation(props: MobileNavigationProps) {
  const pathname = usePathname() ?? "";
  if (PROTECTED_ROUTE.test(pathname)) return <LegacyMobileNavigation {...props} />;
  return <AppDrawerNavigation {...props} />;
}
