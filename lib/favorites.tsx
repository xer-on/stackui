"use client";

import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";

/** One saved component: enough to name it and link back to its page. */
export type Favorite = {
  /** Registry identity, e.g. `motion/button`. */
  slug: string;
  /** Display name. */
  name: string;
  /** Page path. */
  href: string;
};

const STORAGE_KEY = "stackui-favorites-v1";

type FavoritesValue = {
  /** The saved components, in the order they were saved. */
  items: Favorite[];
  /** How many components are saved. */
  count: number;
  /** Whether one component is saved. */
  has: (slug: string) => boolean;
  /** Saves a component, or removes it when it is already saved. */
  toggle: (item: Favorite) => void;
  /** Removes one saved component. */
  remove: (slug: string) => void;
  /** Removes every saved component. */
  clear: () => void;
};

const FavoritesContext = createContext<FavoritesValue>({
  items: [],
  count: 0,
  has: () => false,
  toggle: () => undefined,
  remove: () => undefined,
  clear: () => undefined,
});

function isFavorite(value: unknown): value is Favorite {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return typeof item.slug === "string" && typeof item.name === "string" && typeof item.href === "string";
}

function readStored(): Favorite[] {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = stored ? JSON.parse(stored) : null;
    return Array.isArray(parsed) ? parsed.filter(isFavorite) : [];
  } catch {
    // Storage can be blocked or hold junk; start empty.
    return [];
  }
}

/** Remembers which components the visitor saved, on the landing page only. */
export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Favorite[]>([]);

  // Read after mount so the server render and the first client render agree.
  useEffect(() => setItems(readStored()), []);

  const store = useCallback((next: Favorite[]) => {
    setItems(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage can be blocked; the choice lasts for this visit.
    }
  }, []);

  const has = useCallback((slug: string) => items.some((item) => item.slug === slug), [items]);

  const toggle = useCallback(
    (item: Favorite) => {
      store(items.some((saved) => saved.slug === item.slug) ? items.filter((saved) => saved.slug !== item.slug) : [...items, item]);
    },
    [items, store],
  );

  const remove = useCallback((slug: string) => store(items.filter((item) => item.slug !== slug)), [items, store]);

  const clear = useCallback(() => store([]), [store]);

  const value = useMemo(
    () => ({ items, count: items.length, has, toggle, remove, clear }),
    [items, has, toggle, remove, clear],
  );
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

/** The landing page's saved components. */
export function useFavorites() {
  return useContext(FavoritesContext);
}
