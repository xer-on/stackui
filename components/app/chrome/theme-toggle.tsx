"use client";

import { Moon, Sun } from "lucide-react";
import { useTranslations } from "use-intl";
import { useTheme } from "next-themes";
import { type ComponentProps, useEffect, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/motion/dropdown-menu";
import { Tooltip } from "@/components/motion/tooltip";
import { cn } from "@/lib/utils";

const THEMES = [
  { value: "light", label: "light", icon: Sun },
  { value: "dark", label: "dark", icon: Moon },
] as const;

/**
 * The menu's trigger. The tooltip hands its ref and aria props to this
 * component, which passes them to the button the menu trigger clones, so one
 * button anchors both.
 */
function TriggerButton({
  theme,
  label,
  ...props
}: ComponentProps<"button"> & { theme: string; label: string }) {
  const Icon = THEMES.find((item) => item.value === theme)?.icon ?? Moon;
  return (
    <DropdownMenuTrigger>
      <button
        type="button"
        aria-label={label}
        {...props}
        className="inline-flex size-8 items-center justify-center rounded-md border border-border bg-card text-muted-foreground outline-none transition-colors hover:border-border-strong hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:border-border-strong data-[state=open]:text-foreground"
      >
        <Icon aria-hidden="true" className="size-4" />
      </button>
    </DropdownMenuTrigger>
  );
}

/** One icon button that opens a Light and Dark menu. */
export function ThemeToggle({ className }: { className?: string }) {
  const t = useTranslations("Chrome.theme");
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  // The stored theme is unknown until mount; the site's dark default stands in
  // so the server and first client render match.
  const current: "light" | "dark" = mounted && resolvedTheme === "light" ? "light" : "dark";

  return (
    <div className={cn("inline-flex", className)}>
      <DropdownMenu>
        <Tooltip content={t("label")} side="bottom">
          <TriggerButton theme={current} label={t("label")} />
        </Tooltip>
        <DropdownMenuContent align="end" className="min-w-36">
          <DropdownMenuRadioGroup value={current} onValueChange={setTheme}>
            {THEMES.map(({ value, label, icon: Icon }) => (
              <DropdownMenuRadioItem key={value} value={value} closeOnSelect>
                <Icon aria-hidden="true" />
                {t(label)}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
