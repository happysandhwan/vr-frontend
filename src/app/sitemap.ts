import type { MetadataRoute } from "next";
import { SEO_PAGES } from "@/lib/seo";
import { getApiBaseUrl, getSiteUrl } from "@/lib/site";

/** Refresh sitemap about hourly so new products/blogs appear for crawlers. */
export const revalidate = 3600;

const FETCH_TIMEOUT_MS = 25_000;
const DEFAULT_PAGE_SIZE = 48;

type PaginatedRows = {
  success?: boolean;
  data?: {
    rows?: Array<Record<string, unknown>>;
    count?: number;
    pageNumber?: number;
    pageSize?: number;
  };
};

type SitemapSlugRow = {
  slug?: unknown;
  lastModified?: unknown;
};

type SitemapApiPayload = {
  success?: boolean;
  data?: {
    products?: SitemapSlugRow[];
    blogs?: SitemapSlugRow[];
    categories?: SitemapSlugRow[];
  };
};

type SlugEntry = { slug: string; lastModified?: Date };

function buildStaticRoutes(site: string): MetadataRoute.Sitemap {
  const corePaths = new Set(["/", "/products", "/categories", "/blogs", "/contact-us"]);

  return [
    {
      url: site,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${site}/products`,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${site}/categories`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${site}/blogs`,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${site}/contact-us`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    ...Object.values(SEO_PAGES)
      .filter((page) => !corePaths.has(page.path))
      .map((page) => ({
        url: new URL(page.path, `${site}/`).toString(),
        changeFrequency: "monthly" as const,
        priority: 0.4,
      })),
  ];
}

/** Accept ISO / Date only — skip display strings like "22 Feb 2026". */
function parseLastModified(value: unknown): Date | undefined {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? undefined : value;
  }
  if (typeof value !== "string") return undefined;

  const trimmed = value.trim();
  if (!trimmed) return undefined;

  const looksIso =
    /^\d{4}-\d{2}-\d{2}/.test(trimmed) || /^\d{4}\/\d{2}\/\d{2}/.test(trimmed);
  if (!looksIso) return undefined;

  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

function normalizeSlug(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const slug = value.trim().replace(/^\/+|\/+$/g, "");
  if (!slug || /[\s?#]/.test(slug)) return null;
  return slug;
}

function mapSlugRows(
  rows: SitemapSlugRow[] | undefined,
  slugKeys: string[] = ["slug"],
): SlugEntry[] {
  if (!Array.isArray(rows)) return [];

  const seen = new Set<string>();
  const out: SlugEntry[] = [];

  for (const row of rows) {
    let slug: string | null = null;
    for (const key of slugKeys) {
      slug = normalizeSlug((row as Record<string, unknown>)[key]);
      if (slug) break;
    }
    if (!slug || seen.has(slug)) continue;
    seen.add(slug);
    out.push({
      slug,
      lastModified: parseLastModified(row.lastModified),
    });
  }

  return out;
}

async function fetchJson<T>(
  path: string,
): Promise<{ data: T | null; error?: string }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  const url = `${getApiBaseUrl()}/${path.replace(/^\//, "")}`;

  try {
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
      // Match route revalidate so sitemap can be generated/ISR'd without
      // throwing Dynamic server usage errors from cache: "no-store".
      next: { revalidate: 3600 },
    });
    if (!res.ok) {
      return { data: null, error: `HTTP ${res.status} for ${url}` };
    }
    return { data: (await res.json()) as T };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown fetch error";
    return { data: null, error: `${message} (${url})` };
  } finally {
    clearTimeout(timeout);
  }
}

async function collectPaginatedSlugs(options: {
  endpoint: string;
  slugKeys: string[];
  dateKeys?: string[];
  pageSize?: number;
}): Promise<SlugEntry[]> {
  const pageSize = options.pageSize ?? DEFAULT_PAGE_SIZE;
  const dateKeys = options.dateKeys ?? ["updatedAt", "createdAt"];
  const seen = new Set<string>();
  const out: SlugEntry[] = [];
  let previousPageSignature: string | null = null;

  for (let page = 1; ; page += 1) {
    const query = new URLSearchParams({
      pageNumber: String(page),
      pageSize: String(pageSize),
    });
    const { data: payload, error } = await fetchJson<PaginatedRows>(
      `${options.endpoint}?${query.toString()}`,
    );

    if (!payload) {
      if (error) {
        console.error("[sitemap] Paginated fetch failed:", error);
      }
      break;
    }

    const rows = Array.isArray(payload.data?.rows) ? payload.data.rows : [];
    if (rows.length === 0) break;

    const pageSignature = rows
      .map((row) =>
        options.slugKeys
          .map((key) => normalizeSlug(row[key]))
          .find(Boolean) || "",
      )
      .join("\u001f");
    if (pageSignature && pageSignature === previousPageSignature) {
      console.error(
        `[sitemap] Pagination stopped for ${options.endpoint}: page ${page} repeated.`,
      );
      break;
    }
    previousPageSignature = pageSignature;

    for (const row of rows) {
      let slug: string | null = null;
      for (const key of options.slugKeys) {
        slug = normalizeSlug(row[key]);
        if (slug) break;
      }
      if (!slug || seen.has(slug)) continue;
      seen.add(slug);

      let lastModified: Date | undefined;
      for (const key of dateKeys) {
        lastModified = parseLastModified(row[key]);
        if (lastModified) break;
      }

      out.push({ slug, lastModified });
    }

    const count = Number(payload.data?.count ?? 0);
    const reportedPageSize = Number(payload.data?.pageSize);
    const effectivePageSize =
      Number.isFinite(reportedPageSize) && reportedPageSize > 0
        ? reportedPageSize
        : pageSize;
    if (
      (Number.isFinite(count) && count > 0 && page * effectivePageSize >= count) ||
      rows.length < effectivePageSize
    ) {
      break;
    }
  }

  return out;
}

function toAbsolutePath(site: string, path: string, slug: string): string {
  const safeSlug = slug
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
  return `${site}${path}/${safeSlug}`;
}

function toSitemapRoutes(
  site: string,
  path: string,
  items: SlugEntry[],
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"],
  priority: number,
): MetadataRoute.Sitemap {
  return items.map((item) => ({
    url: toAbsolutePath(site, path, item.slug),
    ...(item.lastModified ? { lastModified: item.lastModified } : {}),
    changeFrequency,
    priority,
  }));
}

async function loadFromSitemapApi(): Promise<{
  products: SlugEntry[];
  blogs: SlugEntry[];
  categories: SlugEntry[];
} | null> {
  const { data: payload, error } =
    await fetchJson<SitemapApiPayload>("customer/sitemap");

  if (payload?.success === false || !payload?.data) {
    if (error) {
      console.error("[sitemap] Lightweight sitemap API failed:", error);
    }
    return null;
  }

  return {
    products: mapSlugRows(payload.data.products, ["slug", "productSlug"]),
    blogs: mapSlugRows(payload.data.blogs, ["slug"]),
    categories: mapSlugRows(payload.data.categories, ["slug", "categorySlug"]),
  };
}

async function loadFromLegacyEndpoints(): Promise<{
  products: SlugEntry[];
  blogs: SlugEntry[];
  categories: SlugEntry[];
}> {
  const [products, blogs, categories] = await Promise.all([
    collectPaginatedSlugs({
      endpoint: "customer/all-products",
      slugKeys: ["productSlug"],
      dateKeys: ["updatedAt", "createdAt"],
      pageSize: DEFAULT_PAGE_SIZE,
    }),
    collectPaginatedSlugs({
      endpoint: "customer/blogs",
      slugKeys: ["slug"],
      dateKeys: ["updatedAt", "createdAt", "publishedAt"],
      pageSize: DEFAULT_PAGE_SIZE,
    }),
    collectPaginatedSlugs({
      endpoint: "customer/categories",
      slugKeys: ["slug", "categorySlug"],
      dateKeys: ["updatedAt", "createdAt"],
      pageSize: DEFAULT_PAGE_SIZE,
    }),
  ]);

  return { products, blogs, categories };
}

/** Pages whose content lives in the admin CMS; they 404 until published there. */
const CMS_PATHS = [
  "/faq",
  "/privacy-policy",
  "/terms-and-conditions",
  "/shipping-policy",
  "/refund-replacement-policy",
  "/cancellation-policy",
];

async function findUnpublishedPaths(): Promise<Set<string>> {
  const missing = await Promise.all(
    CMS_PATHS.map(async (path) => {
      const { error } = await fetchJson(`customer/cms-pages/slug${path}`);
      // Only a definite 404 removes a page, so an API outage does not.
      return error?.startsWith("HTTP 404") ? path : null;
    }),
  );
  return new Set(missing.filter((path): path is string => path !== null));
}

/**
 * Dynamic sitemap for Google / Bing.
 * Prefers lightweight `customer/sitemap` (slugs only). Falls back to store/blog
 * list endpoints. Always returns at least static routes if the API is down.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = getSiteUrl();
  const unpublished = await findUnpublishedPaths();
  const staticRoutes = buildStaticRoutes(site).filter(
    (route) => !unpublished.has(route.url.slice(site.length)),
  );

  try {
    const fromApi = await loadFromSitemapApi();
    const hasMissingSections =
      !fromApi ||
      fromApi.products.length === 0 ||
      fromApi.blogs.length === 0 ||
      fromApi.categories.length === 0;
    const legacy = hasMissingSections
      ? await loadFromLegacyEndpoints()
      : null;
    const sources = {
      products: fromApi?.products.length
        ? fromApi.products
        : legacy?.products ?? [],
      blogs: fromApi?.blogs.length ? fromApi.blogs : legacy?.blogs ?? [],
      categories: fromApi?.categories.length
        ? fromApi.categories
        : legacy?.categories ?? [],
    };

    if (
      sources.products.length === 0 &&
      sources.blogs.length === 0 &&
      sources.categories.length === 0
    ) {
      console.error(
        "[sitemap] No dynamic slugs from API; serving static routes only.",
      );
      return staticRoutes;
    }

    return [
      ...staticRoutes,
      ...toSitemapRoutes(site, "/product", sources.products, "weekly", 0.8),
      ...toSitemapRoutes(
        site,
        "/category",
        sources.categories,
        "weekly",
        0.75,
      ),
      ...toSitemapRoutes(site, "/blog", sources.blogs, "weekly", 0.6),
    ];
  } catch (error) {
    console.error(
      "[sitemap] Failed to build dynamic entries; serving static routes only.",
      error,
    );
    return staticRoutes;
  }
}
