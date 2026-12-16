export type FlatCategoryOption = {
  id: number;
  name: string;
  slug: string;
  parentId?: number | null;
};

/** Build a parent→children map from a flat category list. */
export function buildChildrenMap(
  categories: FlatCategoryOption[]
): Map<number, number[]> {
  const ids = new Set(categories.map((c) => c.id));
  const byParent = new Map<number, number[]>();

  for (const category of categories) {
    const parentId = category.parentId ?? null;
    if (parentId == null || !ids.has(parentId)) continue;
    const list = byParent.get(parentId) || [];
    list.push(category.id);
    byParent.set(parentId, list);
  }

  return byParent;
}

/** All descendant IDs of a category (not including itself). */
export function getDescendantIds(
  categoryId: number,
  byParent: Map<number, number[]>
): number[] {
  const children = byParent.get(categoryId) || [];
  const result: number[] = [];
  for (const childId of children) {
    result.push(childId, ...getDescendantIds(childId, byParent));
  }
  return result;
}

/** Expand selected IDs so each parent includes all descendants. */
export function expandCategorySelection(
  selectedIds: number[],
  categories: FlatCategoryOption[]
): number[] {
  if (!selectedIds.length) return [];
  const byParent = buildChildrenMap(categories);
  const next = new Set<number>();
  for (const id of selectedIds) {
    next.add(id);
    for (const descendantId of getDescendantIds(id, byParent)) {
      next.add(descendantId);
    }
  }
  return Array.from(next);
}

/** Top-level selected category slugs for URL (parent selected → only parent slug). */
export function categoryIdsToTopLevelSlugs(
  selectedIds: number[],
  categories: FlatCategoryOption[]
): string[] {
  if (!selectedIds.length) return [];
  const selected = new Set(selectedIds);
  const byId = new Map(categories.map((c) => [c.id, c]));

  return selectedIds
    .filter((id) => {
      const parentId = byId.get(id)?.parentId ?? null;
      return parentId == null || !selected.has(parentId);
    })
    .map((id) => byId.get(id)?.slug)
    .filter((slug): slug is string => Boolean(slug?.trim()))
    .map((slug) => slug.trim().toLowerCase());
}

/** Resolve category slugs to expanded IDs (parent slug → parent + descendants). */
export function categorySlugsToExpandedIds(
  slugs: string[],
  categories: FlatCategoryOption[]
): number[] {
  if (!slugs.length || !categories.length) return [];
  const bySlug = new Map(
    categories.map((c) => [c.slug.trim().toLowerCase(), c.id])
  );
  const ids = slugs
    .map((slug) => bySlug.get(slug.trim().toLowerCase()))
    .filter((id): id is number => id != null);
  return expandCategorySelection(ids, categories);
}
