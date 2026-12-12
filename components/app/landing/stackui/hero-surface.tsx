import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * The hero's rounded surface. It is its own view-transition snapshot, so the
 * theme-change circle grows inside this panel while the page around it flips
 * in one frame. The animation itself is started by the dock's theme button.
 */
export function HeroSurface({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      data-hero-surface="true"
      style={{ viewTransitionName: "hero-surface" }}
      className={cn("relative", className)}
    >
      {children}
    </div>
  );
}
