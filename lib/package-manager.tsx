"use client";

import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";

/** The install command's package managers, in the order the docks show them. */
export const PACKAGE_MANAGERS = ["pnpm", "npm", "yarn", "bun"] as const;

/** One package manager the install command can be written for. */
export type PackageManager = (typeof PACKAGE_MANAGERS)[number];

const STORAGE_KEY = "stackui-package-manager";

type PackageManagerValue = {
  /** The manager whose install command is shown. */
  manager: PackageManager;
  /** Picks the manager and remembers it for the next visit. */
  setManager: (manager: PackageManager) => void;
};

const PackageManagerContext = createContext<PackageManagerValue>({
  manager: "pnpm",
  setManager: () => undefined,
});

/** Shares one package manager between the hero's install bar and the landing dock. */
export function PackageManagerProvider({ children }: { children: ReactNode }) {
  const [manager, setManagerState] = useState<PackageManager>("pnpm");

  // Read after mount: the server render can't know the visitor's choice.
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored && (PACKAGE_MANAGERS as readonly string[]).includes(stored)) {
        setManagerState(stored as PackageManager);
      }
    } catch {
      // Storage can be blocked; the default lasts for this visit.
    }
  }, []);

  const setManager = useCallback((next: PackageManager) => {
    setManagerState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage can be blocked; the choice lasts for this visit.
    }
  }, []);

  const value = useMemo(() => ({ manager, setManager }), [manager, setManager]);
  return <PackageManagerContext.Provider value={value}>{children}</PackageManagerContext.Provider>;
}

/** The landing page's package manager, shared by every install command on it. */
export function usePackageManager() {
  return useContext(PackageManagerContext);
}
