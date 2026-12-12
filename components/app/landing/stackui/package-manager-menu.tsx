"use client";

import { useTranslations } from "use-intl";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/motion/dropdown-menu";
import { PACKAGE_MANAGERS, type PackageManager, usePackageManager } from "@/lib/package-manager";
import { cn } from "@/lib/utils";
import { PM_ICONS } from "./pm-icons";

/** The dock's package manager chip: picks the manager install commands use. */
export function PackageManagerMenu({ className }: { className?: string }) {
  const t = useTranslations("Landing.dock");
  const { manager, setManager } = usePackageManager();
  const CurrentIcon = PM_ICONS[manager];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <button
          type="button"
          aria-label={t("packageManager", { name: manager })}
          className={cn(
            "inline-flex h-8 items-center gap-1.5 rounded-lg bg-background px-2.5 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
            className,
          )}
        >
          <CurrentIcon />
          <span className="font-mono text-xs font-semibold">{manager}</span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" sideOffset={8} className="min-w-40">
        <DropdownMenuLabel>{t("packageManagerTitle")}</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={manager} onValueChange={(value) => setManager(value as PackageManager)}>
          {PACKAGE_MANAGERS.map((packageManager) => {
            const Icon = PM_ICONS[packageManager];
            return (
              <DropdownMenuRadioItem key={packageManager} value={packageManager} closeOnSelect>
                <Icon />
                {packageManager}
              </DropdownMenuRadioItem>
            );
          })}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
