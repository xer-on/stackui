/** Categories with their own top-level section instead of /components/<category>. */
export const TOP_LEVEL_CATEGORIES = ["charts", "micro-interactions", "sounds"];

/** The top-level section a path is in, if any. */
export function topLevelCategory(pathname: string) {
  return TOP_LEVEL_CATEGORIES.find((slug) => {
    const path = categoryPath(slug);
    return pathname === path || pathname.startsWith(`${path}/`);
  });
}

export function isTopLevelPath(pathname: string) {
  return topLevelCategory(pathname) !== undefined;
}

/** Public documentation routes. */
export function categoryPath(category: string) {
  return TOP_LEVEL_CATEGORIES.includes(category) ? `/${category}` : `/components/${category}`;
}

export function componentPath(category: string, slug: string) {
  return `${categoryPath(category)}/${slug}`;
}

/** Pages whose catalog navigation is visible from the md breakpoint. */
export function hasSiteSidebar(pathname: string) {
  return (
    ["/components", "/docs"].some((path) => pathname.startsWith(path)) ||
    isTopLevelPath(pathname)
  );
}
