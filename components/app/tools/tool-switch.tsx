"use client";

import { useTranslations } from "use-intl";
import { DEFAULT_SEED } from "@/lib/moji";
import { Link } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { AssetAvatar } from "./avatars/asset-avatar";
import { DEFAULT_NAME, DEFAULT_VARIANT } from "./avatars/catalog";
import { AssetMoji } from "./moji/asset-moji";

export type ToolSlug = "avatars" | "moji";

const TOOLS = [
  { slug: "avatars", href: "/tools/avatars" },
  { slug: "moji", href: "/tools/mojis" },
] as const satisfies readonly { slug: ToolSlug; href: string }[];

/** The two tools as a segmented rail: the current one pressed, the other a link. */
export function ToolSwitch({ current }: { current: ToolSlug }) {
  const t = useTranslations("Chrome.header");

  return (
    <div className="inline-flex h-8 items-center gap-0.5 rounded-lg bg-muted p-0.5">
      {TOOLS.map(({ slug, href }) => (
        <Link
          key={slug}
          href={href}
          aria-current={slug === current ? "page" : undefined}
          className={cn(
            "inline-flex h-7 items-center justify-center gap-1.5 rounded-md bg-muted px-2 text-[0.6875rem] font-medium text-foreground transition-colors hover:bg-background/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
            "aria-[current=page]:bg-background aria-[current=page]:font-semibold",
          )}
        >
          <span className="flex size-5 shrink-0 items-center justify-center overflow-hidden rounded-md">
            {slug === "avatars" ? (
              <AssetAvatar name={DEFAULT_NAME} variant={DEFAULT_VARIANT} size={20} />
            ) : (
              <AssetMoji seed={DEFAULT_SEED} size={20} />
            )}
          </span>
          {t(slug)}
        </Link>
      ))}
    </div>
  );
}
