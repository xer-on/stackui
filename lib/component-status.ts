// Overview pages that lead their list instead of sorting in with the items
// they cover.
const PINNED_FIRST = new Set(["sound-kit"]);

function isPinned(item: unknown) {
  return (
    typeof item === "object" &&
    item !== null &&
    "slug" in item &&
    typeof item.slug === "string" &&
    PINNED_FIRST.has(item.slug)
  );
}

/** Sidebar order: pinned overviews first, then alphabetical by the shown name. */
export function sidebarOrder<T>(items: readonly T[], nameOf: (item: T) => string) {
  return [...items].sort(
    (a, b) =>
      Number(isPinned(b)) - Number(isPinned(a)) ||
      nameOf(a).localeCompare(nameOf(b), "en", { sensitivity: "base" }),
  );
}
