import { getOgImage, SEO_PAGES, SITE_NAME } from "@/lib/seo";
import { getOrganizationSchema } from "@/lib/schema";
import { getSiteUrl } from "@/lib/site";
import type { Metadata } from "next";
import { Poppins, Unna } from "next/font/google";
import { Suspense } from "react";
import { StoreProvider } from "@/services/redux/provider";
import { WebsiteProgressBar } from "@/components/shared/WebsiteProgressBar";
import AuthModals from "@/components/auth/AuthModals";
import { WebsiteFooter } from "@/components/footer/WebsiteFooter";
import { WebsiteHeader } from "@/components/header/WebsiteHeader";
import { MobileAppChrome } from "@/components/mobile/MobileAppChrome";
import { CartHydrator } from "@/components/cart/CartHydrator";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "@/styles/index.css";
import "./globals.css";

export const dynamic = "force-dynamic";

/* Editorial headings */
const unna = Unna({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-unna",
});

/* Body and interface */
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-poppins",
});

const home = SEO_PAGES.home;
const siteUrl = getSiteUrl();
const ogImage = getOgImage();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: home.title,
    template: `%s`,
  },
  description: home.description,
  keywords: home.keywords,
  applicationName: SITE_NAME,
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: [{ url: "/logo/apple-touch-icon.png", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_IN",
    title: home.title,
    description:
      "Shop premium groceries, spices, dry fruits, puja items, sweets, and daily essentials with fast delivery across India.",
    url: siteUrl,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: home.title,
    description:
      "Premium groceries, puja items, spices, dry fruits, sweets, and daily essentials delivered across India.",
    images: [ogImage.url],
  },
  alternates: {
    canonical: siteUrl,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationLd = getOrganizationSchema();

  return (
    <html lang="en" className={`${unna.variable} ${poppins.variable} h-full antialiased`}>
      <body className="website-layout min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationLd),
          }}
        />
        <StoreProvider>
          <WebsiteProgressBar />
          <CartHydrator />
          <AuthModals />
          <Suspense fallback={null}>
            <WebsiteHeader />
          </Suspense>
          <main className="flex-1">{children}</main>
          <Suspense fallback={null}>
            <WebsiteFooter />
          </Suspense>
          <MobileAppChrome />
          <ToastContainer
            position="top-right"
            autoClose={4000}
            newestOnTop
            closeOnClick
            pauseOnHover
            theme="colored"
            style={{ zIndex: 10000 }}
          />
        </StoreProvider>
      </body>
    </html>
  );
}
