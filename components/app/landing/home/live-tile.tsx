"use client";

import { ArrowUpRight } from "lucide-react";
import { useInView } from "motion/react";
import { useTranslations } from "use-intl";
import { useRef } from "react";
import { PreviewFit } from "@/components/app/landing/preview-fit";
import { FavoriteButton } from "@/components/app/landing/stackui/favorite-button";
import { previews } from "@/components/previews";
import { Link } from "@/lib/navigation";
import type { WallTile } from "./wall-picks";

/**
 * One registry tile: the real component, playable in place, over a footer
 * bar that names it and links to its page.
 */
export function LiveTile({ tile }: { tile: WallTile }) {
  const t = useTranslations("Landing.card");
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "200px 0px" });
  const Preview = previews[tile.previewKey];

  return (
    <article
      ref={ref}
      className="group/tile flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-border bg-card"
    >
      {inView && Preview ? (
        <PreviewFit
          hover={false}
          interactive
          // Small controls render on a narrow stage and scale up to fill
          // more of the tile.
          stageWidth={tile.small ? 240 : undefined}
          maxScale={tile.small ? 1.35 : 0.9}
          className="m-0 rounded-none bg-transparent p-4"
        >
          <Preview />
        </PreviewFit>
      ) : (
        <div aria-hidden="true" className="min-h-0 flex-1" />
      )}
      <div className="flex items-center justify-between gap-2 border-t border-border px-3 py-1.5">
        <Link
          href={tile.href}
          prefetch={false}
          aria-label={t("view", { name: tile.name })}
          className="min-w-0 truncate text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {tile.name}
        </Link>
        <div className="flex shrink-0 items-center gap-0.5">
          <FavoriteButton item={{ slug: tile.key, name: tile.name, href: tile.href }} className="size-6" />
          <ArrowUpRight
            aria-hidden="true"
            className="size-3.5 text-muted-foreground transition-colors group-hover/tile:text-foreground"
          />
        </div>
      </div>
    </article>
  );
}
