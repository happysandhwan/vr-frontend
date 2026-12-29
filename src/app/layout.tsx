import { getOgImage, SEO_PAGES, SITE_NAME } from "@/lib/seo";
import { getOrganizationSchema } from "@/lib/schema";
import { getSiteUrl } from "@/lib/site";
import type { Metadata, Viewport } from "next";
import { Poppins, Unna } from "next/font/google";
import { StoreProvider } from "@/services/redux/provider";
import { WebsiteProgressBar } from "@/components/shared/WebsiteProgressBar";
import AuthModals from "@/components/auth/AuthModals";
import { Footer } from "@/components/footer/Footer";
import { Header } from "@/components/header/Header";
import { MobileAppChrome } from "@/components/mobile/MobileAppChrome";
import { CartHydrator } from "@/components/cart/CartHydrator";
import { AnalyticsRouteTracker } from "@/components/shared/AnalyticsRouteTracker";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "@/styles/index.css";
import "./globals.css";
import Script from "next/script";
export const revalidate = 300;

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
  verification: {
    google: "MUyTx734MUeeGJ5VTqb8oA1qqGP04mgI2FWAOZbaQGE",
  },
  other: {
    "google-adsense-account": "ca-pub-9990901854032867",
  },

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
    description: home.description,
    url: siteUrl,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: home.title,
    description: home.description,
    images: [ogImage.url],
  },
  alternates: {
    canonical: siteUrl,
  },
};

// Android: shrink the page when the keyboard opens, so bottom sheets stay visible.
export const viewport: Viewport = {
  interactiveWidget: "resizes-content",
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
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9990901854032867"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-MRTSNQXFJV"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="beforeInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            window.gtag = gtag;
            gtag('js', new Date());
            gtag('config', 'G-MRTSNQXFJV', { send_page_view: false });
          `}
        </Script>
        <Script
          id="organization-jsonld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationLd),
          }}
        />
        <StoreProvider>
          <AnalyticsRouteTracker />
          <WebsiteProgressBar />
          <CartHydrator />
          <AuthModals />
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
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
