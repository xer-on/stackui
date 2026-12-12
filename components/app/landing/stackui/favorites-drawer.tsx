"use client";

import { Heart, Trash2, X } from "lucide-react";
import { useState } from "react";
import { useTranslations } from "use-intl";
import { Drawer } from "@/components/motion/drawer";
import { useFavorites } from "@/lib/favorites";
import { Link } from "@/lib/navigation";
import { cn } from "@/lib/utils";

/** The dock's favorites: a heart that opens the components saved on the page. */
export function FavoritesDrawer({ className }: { className?: string }) {
  const t = useTranslations("Landing.dock");
  const card = useTranslations("Landing.card");
  const { items, count, remove, clear } = useFavorites();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t("openFavorites", { count })}
        aria-haspopup="dialog"
        className={cn(
          "inline-flex h-8 items-center gap-1.5 rounded-lg bg-background px-2.5 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          className,
        )}
      >
        <Heart aria-hidden="true" className={cn("size-3.5", count > 0 && "fill-current text-rose-500")} />
        <span className="hidden text-xs font-medium sm:inline">{t("favorites")}</span>
        {count > 0 ? (
          <span className="inline-flex size-4.5 min-w-4.5 items-center justify-center rounded-full bg-muted px-1 text-[10px] font-bold text-foreground">
            {count}
          </span>
        ) : null}
      </button>

      <Drawer open={open} onOpenChange={setOpen} side="right" ariaLabel={t("favoritesTitle")} labels={{ close: t("close") }}>
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
            <h2 className="text-sm font-semibold">{t("favoritesTitle")}</h2>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t("close")}
              className="inline-flex size-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </div>

          {items.length === 0 ? (
            <p className="px-4 py-6 text-sm text-muted-foreground">{t("favoritesEmpty")}</p>
          ) : (
            <ul className="min-h-0 flex-1 overflow-y-auto p-2">
              {items.map((item) => (
                <li key={item.slug} className="flex items-center gap-1 rounded-lg pr-1 transition-colors hover:bg-muted">
                  <Link
                    href={item.href}
                    prefetch={false}
                    onClick={() => setOpen(false)}
                    className="min-w-0 flex-1 truncate rounded-lg px-2 py-1.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {item.name}
                  </Link>
                  <button
                    type="button"
                    onClick={() => remove(item.slug)}
                    aria-label={card("unfavorite", { name: item.name })}
                    className="inline-flex size-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    <Trash2 aria-hidden="true" className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          {items.length > 0 ? (
            <div className="border-t border-border p-2">
              <button
                type="button"
                onClick={clear}
                className="w-full rounded-lg px-2 py-1.5 text-left text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {t("clear")}
              </button>
            </div>
          ) : null}
        </div>
      </Drawer>
    </>
  );
}
