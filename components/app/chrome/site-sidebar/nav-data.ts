import { TOP_LEVEL_CATEGORIES } from "@/lib/component-paths";
import { registry } from "@/lib/registry";

// `key` is a Chrome message key; a null key keeps `name` (a product name).
export type NavLink = {
  slug: string;
  href: string;
  key: "sidebar.home" | "sidebar.overview" | "sidebar.setup" | `docsPages.${
    "motionGuides" | "agentGuide"
  }` | null;
  name?: string;
};

export const INTRO: NavLink[] = [
  { slug: "home", key: "sidebar.home", href: "/components/motion" },
];

export const PATTERNS: NavLink[] = [
  { slug: "motion-patterns", key: "docsPages.motionGuides", href: "/docs/motion-patterns" },
  { slug: "ai-agents", key: "docsPages.agentGuide", href: "/docs/ai-agents" },
  { slug: "openui", key: null, name: "OpenUI", href: "/docs/openui" },
];

const SIDEBAR_CATEGORY_ORDER: Record<string, number> = {
  agents: 0,
  motion: 1,
  blocks: 2,
};

export const SIDEBAR_CATEGORIES = registry.filter((category) => !TOP_LEVEL_CATEGORIES.includes(category.slug)).sort(
  (a, b) =>
    (SIDEBAR_CATEGORY_ORDER[a.slug] ?? Number.MAX_SAFE_INTEGER) -
    (SIDEBAR_CATEGORY_ORDER[b.slug] ?? Number.MAX_SAFE_INTEGER),
);
