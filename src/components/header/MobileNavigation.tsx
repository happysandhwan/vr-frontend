"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  ChevronRight,
  Clock3,
  Grid2X2,
  Info,
  Leaf,
  LogOut,
  Mail,
  Package,
  UserRound,
  X,
} from "lucide-react";
import { useAppDispatch } from "@/services/redux/hooks";
import { setAuthModalOpen } from "@/services/redux/slices/modalSlice";
import { useUserAuth } from "@/services/useUserAuth";
import { useHydrated } from "@/components/mobile/useHydrated";

type MenuItemNode = {
  id: number;
  label: string;
  url: string;
  children: MenuItemNode[];
  categoryIcon?: string | null;
};

type MobileNavigationProps = {
  items: MenuItemNode[];
  isOpen: boolean;
  onClose: () => void;
};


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
        <nav className="vt-drawer__category-grid" aria-label="Shop categories">
          <Link
            href="/products"
            onClick={onClose}
            tabIndex={tab}
            aria-current={isActive("/products") ? "page" : undefined}
            style={{ ["--nav-i" as string]: 0 }}
            className={`vt-sheet__cat vt-sheet__cat--all-products${isActive("/products") ? " is-active" : ""}`}
          >
            <span className="vt-sheet__cat-icon" aria-hidden>
              <Grid2X2 />
            </span>
            <span className="vt-sheet__cat-copy">
              <span className="vt-sheet__cat-label">All Products</span>
              <span className="vt-sheet__cat-description">Explore the complete collection</span>
            </span>
            <span className="vt-sheet__cat-arrow" aria-hidden>
              <ChevronRight />
            </span>
          </Link>
          {items.map((item, index) => (
            <Link
              key={item.id}
              href={item.url}
              onClick={onClose}
              tabIndex={tab}
              aria-current={isActive(item.url) ? "page" : undefined}
              style={{ ["--nav-i" as string]: index + 1 }}
              className={`vt-sheet__cat${isActive(item.url) ? " is-active" : ""}`}
            >
              <span className="vt-sheet__cat-icon" aria-hidden>
                {item.categoryIcon ? (
                  <Image src={item.categoryIcon} alt="" fill sizes="56px" />
                ) : (
                  <Leaf />
                )}
              </span>
              <span className="vt-sheet__cat-label">{item.label}</span>
            </Link>
          ))}
        </nav>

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
  return <AppDrawerNavigation {...props} />;
}
