"use client";

import { useTranslations } from "use-intl";
import { SoundToggle } from "@/components/app/chrome/sound-toggle";
import { cn } from "@/lib/utils";
import { FavoritesDrawer } from "./favorites-drawer";
import { PackageManagerMenu } from "./package-manager-menu";
import { ThemeButton } from "./theme-button";

/**
 * The landing page's floating dock, as the reference site has it: theme,
 * sound, package manager and favorites on one floating pill.
 */
export function LandingDock({ className }: { className?: string }) {
  const t = useTranslations("Landing.dock");

  return (
    <nav aria-label={t("label")} className={cn("fixed bottom-22 left-1/2 z-50 -translate-x-1/2 md:bottom-5", className)}>
      <div className="inline-flex items-center gap-1 rounded-xl border-2 border-muted bg-muted p-0.5 backdrop-blur-lg">
        <ThemeButton className="size-8 rounded-lg bg-background" />
        <SoundToggle className="size-8 rounded-lg border-0 bg-background shadow-none" />
        <span aria-hidden="true" className="mx-1 h-3.5 w-px bg-border" />
        <PackageManagerMenu />
        <FavoritesDrawer />
      </div>
    </nav>
  );
}
