"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** A segmented tab track: a muted rail with pill-shaped segments inside it. */
export function Segmented({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <fieldset
      aria-label={label}
      className={cn(
        "inline-flex h-8 items-center gap-0.5 rounded-lg bg-muted p-0.5",
        className,
      )}
    >
      {children}
    </fieldset>
  );
}

/** One segment. Every segment paints its pill; the pressed one turns white. */
export function SegmentedItem({
  pressed,
  onClick,
  className,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "inline-flex h-7 cursor-pointer items-center justify-center gap-1.5 rounded-md bg-muted px-2 text-[0.6875rem] font-medium text-foreground transition-colors hover:bg-background/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-pressed:bg-background aria-pressed:font-semibold",
        className,
      )}
    >
      {children}
    </button>
  );
}
