import {
  categoryIdsToTopLevelSlugs,
  categorySlugsToExpandedIds,
  expandCategorySelection,
  type FlatCategoryOption,
} from "@/utils/categoryFilterHelpers";

export type ShopFilterState = {
  categoryIds: number[];
};

export type ShopUrlState = {
  filters: ShopFilterState;
  search: string;
  pageNumber: number;
};

export type ShopFilterSeed = {
  /** Preferred: category slugs for the URL */
  categorySlugs?: string[];
  /** Legacy fallback — prefer categorySlugs when available */
  categoryIds?: number[];
  search?: string;
  page?: number;
};

function parseNumberList(raw: string | null): number[] {
  if (!raw?.trim()) return [];
  return raw
    .split(",")
    .map((id) => Number(id.trim()))
    .filter((id) => Number.isFinite(id) && id > 0);
}

function parseSlugList(raw: string | null): string[] {
  if (!raw?.trim()) return [];
  return raw
    .split(",")
    .map((slug) => slug.trim().toLowerCase())
    .filter(Boolean);
}

/** Read shop filters from URL search params. */
export function parseShopSearchParams(
  searchParams: URLSearchParams,
  categories: FlatCategoryOption[] = []
): ShopUrlState {
  const categorySlugs = parseSlugList(
    searchParams.get("category") ||
      searchParams.get("categorySlugs") ||
      searchParams.get("categories")
  );

  let categoryIds: number[] = [];
  if (categorySlugs.length && categories.length) {
    categoryIds = categorySlugsToExpandedIds(categorySlugs, categories);
  } else {
    // Legacy support for old ?categoryIds= links
    const rawCategoryIds = parseNumberList(searchParams.get("categoryIds"));
    categoryIds = categories.length
      ? expandCategorySelection(rawCategoryIds, categories)
      : rawCategoryIds;
  }

  const search = (searchParams.get("search") || "").trim();

  const pageRaw = Number(
    searchParams.get("page") || searchParams.get("pageNumber") || 1
  );
  const pageNumber =
    Number.isFinite(pageRaw) && pageRaw > 0 ? Math.floor(pageRaw) : 1;

  return {
    filters: {
      categoryIds,
    },
    search,
    pageNumber,
  };
}

type BuildShopQueryArgs = {
  filters: ShopFilterState;
  search: string;
  pageNumber: number;
  categories: FlatCategoryOption[];
  /** When true, category lives in the path (`/category/[slug]`) — omit from query */
  omitCategory?: boolean;
};

/** Build query string for the shop page (omits defaults). */
export function buildShopQueryString({
  filters,
  search,
  pageNumber,
  categories,
  omitCategory = false,
}: BuildShopQueryArgs): string {
  const params = new URLSearchParams();

  if (!omitCategory) {
    const categorySlugs = categoryIdsToTopLevelSlugs(
      filters.categoryIds,
      categories
    );
    if (categorySlugs.length) {
      params.set("category", categorySlugs.join(","));
    }
  }

  if (search.trim()) {
    params.set("search", search.trim());
  }
  if (pageNumber > 1) {
    params.set("page", String(pageNumber));
  }

  return params.toString();
}

/**
 * Build a shop href from a category/search seed.
 * Single category → `/category/{slug}` (tid-web style).
 * Multi / no category → `/products?...`
 */
export function buildShopHref(seed?: ShopFilterSeed): string {
  if (!seed) return "/products";

  const categorySlugs = (seed.categorySlugs || [])
    .map((slug) => slug.trim().toLowerCase())
    .filter(Boolean);

  const params = new URLSearchParams();

  if (seed.search?.trim()) {
    params.set("search", seed.search.trim());
  }
  if (seed.page && seed.page > 1) {
    params.set("page", String(seed.page));
  }
  const qs = params.toString();

  // Dedicated category page (same layout as store)
  if (categorySlugs.length === 1 && !seed.categoryIds?.length) {
    return qs
      ? `/category/${encodeURIComponent(categorySlugs[0])}?${qs}`
      : `/category/${encodeURIComponent(categorySlugs[0])}`;
  }

  if (categorySlugs.length) {
    params.set("category", categorySlugs.join(","));
  } else if (seed.categoryIds?.length) {
    params.set("categoryIds", seed.categoryIds.join(","));
  }

  const fullQs = params.toString();
  return fullQs ? `/products?${fullQs}` : "/products";
}

/** Normalize query strings for equality checks (order-independent). */
export function normalizeQueryString(qs: string): string {
  const params = new URLSearchParams(qs.startsWith("?") ? qs.slice(1) : qs);
  const keys = Array.from(params.keys()).sort();
  const normalized = new URLSearchParams();
  for (const key of keys) {
    const values = params.getAll(key);
    for (const value of values) normalized.append(key, value);
  }
  return normalized.toString();
}
