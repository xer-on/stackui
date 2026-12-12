"use client";

import { Moon, Sun } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useTheme } from "next-themes";
import { useTranslations } from "use-intl";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Tooltip } from "@/components/motion/tooltip";
import { useSound } from "@/lib/sound";
import { bloomSound } from "@/lib/sounds/bloom";
import { cn } from "@/lib/utils";

type ThemeName = "light" | "dark";

/**
 * The dock's theme switch: light, then dark. Ported from the reference site's
 * ModeSwitcher — the icon blur-morphs inside the button, the switch plays the
 * theme-change bloom, and the new theme is revealed as a circle growing from
 * the button across the whole page (700 ms, ease-in-out).
 */
export function ThemeButton({ className }: { className?: string }) {
  const t = useTranslations("Landing.dock");
  const { resolvedTheme, setTheme } = useTheme();
  const reduce = useReducedMotion();
  const play = useSound(bloomSound);
  const [mounted, setMounted] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setMounted(true), []);

  // Until mount the stored theme is unknown; the site's dark default stands in
  // so the server and first client render agree.
  const current: ThemeName = mounted && resolvedTheme === "light" ? "light" : "dark";
  const label = t("theme", { theme: current });

  const apply = () => {
    const next: ThemeName = current === "light" ? "dark" : "light";
    flushSync(() => setTheme(next));
    // next-themes writes the class after its state settles; write it now so the
    // snapshot the view transition captures already shows the new theme.
    document.documentElement.classList.toggle("dark", next === "dark");
  };

  // The reference's triggerThemeTransition, confined to the hero panel: the
  // circle starts at the button (clamped into the panel) and grows to the
  // panel's farthest corner, so the reveal stays inside the headline block.
  const switchTheme = async () => {
    play();
    const button = buttonRef.current;
    const surface = document.querySelector<HTMLElement>("[data-hero-surface]");
    if (reduce || !button || !surface || typeof document.startViewTransition !== "function") {
      apply();
      return;
    }

    const box = surface.getBoundingClientRect();
    const { top, left, width, height } = button.getBoundingClientRect();
    const x = Math.min(Math.max(left + width / 2 - box.left, 0), box.width);
    const y = Math.min(Math.max(top + height / 2 - box.top, 0), box.height);
    const radius = Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y));

    const transition = document.startViewTransition(() => {
      apply();
    });

    try {
      await transition.ready;
    } catch {
      // A second switch skips the first transition; the theme already changed.
      return;
    }

    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      // The reference's circle at a quicker 500 ms, matching the live site's
      // snappier feel; the radius and easing stay the original's.
      { duration: 500, easing: "ease-in-out", pseudoElement: "::view-transition-new(hero-surface)" },
    );
  };

  const Icon = current === "light" ? Sun : Moon;

  return (
    <Tooltip content={label} side="top">
      <button
        ref={buttonRef}
        type="button"
        onClick={switchTheme}
        aria-label={label}
        className={cn(
          "relative inline-flex size-8 items-center justify-center overflow-hidden rounded-lg bg-background text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          className,
        )}
      >
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={current}
            className="inline-flex items-center justify-center"
            initial={{ scale: 0.2, opacity: 0, filter: "blur(4px)", rotate: -15 }}
            animate={{ scale: 1, opacity: 1, filter: "blur(0px)", rotate: 0 }}
            exit={{ scale: 0.2, opacity: 0, filter: "blur(4px)", rotate: 15 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            <Icon aria-hidden="true" className="size-4" />
          </motion.span>
        </AnimatePresence>
      </button>
    </Tooltip>
  );
}
