"use client";

import { Heart } from "lucide-react";
import { useTranslations } from "use-intl";
import { type Favorite, useFavorites } from "@/lib/favorites";
import { cn } from "@/lib/utils";

/** A heart that saves one component into the landing dock's favorites. */
export function FavoriteButton({ item, className }: { item: Favorite; className?: string }) {
  const t = useTranslations("Landing.card");
  const { has, toggle } = useFavorites();
  const saved = has(item.slug);

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={t(saved ? "unfavorite" : "favorite", { name: item.name })}
      onClick={() => toggle(item)}
      className={cn(
        "inline-flex size-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        saved && "text-rose-500 hover:text-rose-500",
        className,
      )}
    >
      <Heart aria-hidden="true" className={cn("size-3.5", saved && "fill-current")} />
    </button>
  );
}
