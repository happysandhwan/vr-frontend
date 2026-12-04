"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { HeroBannerSection } from "@/components/sections/HeroBannerSection";
import type { Banner } from "@/services/bannerService";

type HeroBannerContextValue = {
  registeredPathname: string | null;
  banners: Banner[];
  setBanners: (pathname: string, banners: Banner[]) => void;
};

const HeroBannerContext = createContext<HeroBannerContextValue | null>(null);
const EMPTY_BANNERS: Banner[] = [];

export function useHeroBannerContext() {
  const context = useContext(HeroBannerContext);
  if (!context) {
    throw new Error(
      "Hero banner context must be used within StoreCatalogLayout."
    );
  }
  return context;
}

type HeroBannerRegistrationProps = {
  banners: Banner[];
};

export function HeroBannerRegistration({
  banners,
}: HeroBannerRegistrationProps) {
  const pathname = usePathname();
  const { registeredPathname, banners: registeredBanners, setBanners } =
    useHeroBannerContext();

  useEffect(() => {
    setBanners(pathname, banners);
  }, [pathname, banners, setBanners]);

  if (registeredPathname === pathname && registeredBanners === banners) {
    return null;
  }

  return <HeroBannerSection banners={banners} />;
}

type StoreCatalogLayoutProps = {
  children: ReactNode;
};

export default function StoreCatalogLayout({
  children,
}: StoreCatalogLayoutProps) {
  const pathname = usePathname();
  const [registeredBanner, setRegisteredBanner] = useState<{
    pathname: string;
    banners: Banner[];
  } | null>(null);
  const setBanners = useCallback(
    (bannerPathname: string, banners: Banner[]) => {
      setRegisteredBanner({ pathname: bannerPathname, banners });
    },
    []
  );
  const banners = registeredBanner?.pathname === pathname
    ? registeredBanner.banners
    : EMPTY_BANNERS;
  const contextValue = useMemo(
    () => ({
      registeredPathname: registeredBanner?.pathname ?? null,
      banners,
      setBanners,
    }),
    [banners, registeredBanner?.pathname, setBanners]
  );

  return (
    <HeroBannerContext.Provider value={contextValue}>
      {children}
    </HeroBannerContext.Provider>
  );
}
