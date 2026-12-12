"use client";

import { Search } from "lucide-react";
import { useMemo, useState, useSyncExternalStore } from "react";
import { useTranslations } from "use-intl";
import {
  type CommandItem,
  CommandPalette,
} from "@/components/motion/command-palette";
import { useRouter } from "@/lib/navigation";
import { componentSearchEntries } from "@/lib/site-search";

// `name` is a Chrome message key; OpenUI is a product name.
const PAGES = [
  { slug: "home", name: "sidebar.home", href: "/" },
  { slug: "playground", name: "header.playground", href: "/playground" },
  { slug: "theme", name: "docsPages.themeSetup", href: "/docs/theme" },
  { slug: "ai-agents", name: "docsPages.aiAgents", href: "/docs/ai-agents" },
  {
    slug: "motion-patterns",
    name: "docsPages.motionGuides",
    href: "/docs/motion-patterns",
  },
  { slug: "openui", name: null, href: "/docs/openui" },
] as const;

const noSubscribe = () => () => {};

/**
 * Whether the shortcut reads ⌘ or Ctrl. The server and the first client
 * render say ⌘, so hydration matches; other platforms switch right after.
 */
function useIsMac() {
  return useSyncExternalStore(
    noSubscribe,
    () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent),
    () => true,
  );
}

/** Site search trigger backed by the library's own command palette. */
export function SiteSearch() {
  const t = useTranslations("Chrome");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const isMac = useIsMac();

  // No row icons: every row in a group would repeat the same one, and the
  // group label already names the category. Text rows scan faster.
  const items = useMemo<CommandItem[]>(
    () => [
      ...componentSearchEntries().map((entry) => ({
        ...entry,
        onSelect: () => router.push(entry.href),
      })),
      ...PAGES.map((page) => ({
        id: page.slug,
        label: page.name ? t(page.name) : "OpenUI",
        group: t("search.pages"),
        keywords: [page.slug],
        onSelect: () => router.push(page.href),
      })),
    ],
    [router, t],
  );

  return (
    <>
      <button
        type="button"
        aria-label={t("search.label")}
        onClick={() => setOpen(true)}
        className="group flex h-9 w-9 shrink-0 items-center justify-center gap-2 rounded-md border border-border bg-transparent p-1 text-xs text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring 2xl:w-52 2xl:justify-start 2xl:pr-1.5"
      >
        <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
          <Search aria-hidden="true" className="size-4" />
        </span>
        <span className="hidden min-w-0 flex-1 truncate text-left 2xl:block">
          {t("search.trigger")}
        </span>
        <span className="ml-auto hidden shrink-0 items-center gap-1 2xl:inline-flex">
          <kbd className="pointer-events-none inline-flex h-5 min-w-5 items-center justify-center rounded bg-muted px-1 font-sans text-[11px] font-medium text-muted-foreground">
            {isMac ? "⌘" : "Ctrl"}
          </kbd>
          <kbd className="pointer-events-none inline-flex h-5 min-w-5 items-center justify-center rounded bg-muted px-1 font-sans text-[11px] font-medium text-muted-foreground">
            K
          </kbd>
        </span>
      </button>
      <CommandPalette
        items={items}
        open={open}
        onOpenChange={setOpen}
        placeholder={t("search.placeholder")}
        emptyMessage={t("search.empty")}
        recent="stackui-site-search-recent"
      />
    </>
  );
}
