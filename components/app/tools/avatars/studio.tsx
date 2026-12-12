"use client";

import { type ReactNode, useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export type StudioView = "gallery" | "seed";

/** True from 64rem up, where the panel docks instead of sliding over the canvas. */
export function useDesktop() {
  const [desktop, setDesktop] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 64rem)");
    const sync = () => setDesktop(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  return desktop;
}

/** One floating pill of toolbar buttons over the canvas. */
export function ToolbarSection({
  children,
  className,
  label,
}: {
  children: ReactNode;
  className?: string;
  label: string;
}) {
  return (
    <fieldset
      aria-label={label}
      className={cn(
        "pointer-events-auto absolute z-50 flex select-none items-center justify-center gap-1 rounded-xl border-2 border-muted bg-background p-1.5",
        className,
      )}
    >
      {children}
    </fieldset>
  );
}

/** A 32px toolbar cell: the muted square that holds one icon button. */
export function ToolbarButton({
  label,
  pressed,
  onClick,
  children,
}: {
  label: string;
  pressed?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <div className="flex size-8 items-center justify-center rounded-xl bg-muted">
      <button
        type="button"
        aria-label={label}
        aria-pressed={pressed}
        title={label}
        onClick={onClick}
        className={cn(
          "inline-flex size-8 cursor-pointer items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          pressed && "bg-background font-semibold text-foreground",
        )}
      >
        {children}
      </button>
    </div>
  );
}

/**
 * The tool's frame: a rounded canvas with a docked control panel on the right.
 * Below 64rem the panel slides over the canvas with a backdrop instead.
 */
export function Studio({
  canvas,
  topLeft,
  topRight,
  panel,
  panelOpen,
  onPanelOpenChange,
  panelLabel,
  expanded,
  installBar,
}: {
  canvas: ReactNode;
  topLeft?: ReactNode;
  topRight?: ReactNode;
  panel: ReactNode;
  /** null keeps the panel docked whenever there is room for it. */
  panelOpen?: boolean | null;
  onPanelOpenChange: (open: boolean) => void;
  panelLabel: string;
  expanded: boolean;
  /** The floating install bar at the canvas's bottom edge. */
  installBar?: ReactNode;
}) {
  const desktop = useDesktop();
  const shown = (panelOpen ?? desktop) && !expanded;

  return (
    <div className="relative flex h-[calc(100dvh-4.25rem)] w-full flex-col overflow-hidden bg-muted p-2 text-foreground">
      {shown && !desktop ? (
        <button
          type="button"
          aria-label={panelLabel}
          tabIndex={-1}
          onClick={() => onPanelOpenChange(false)}
          className="absolute inset-0 z-10 cursor-default bg-foreground/30 backdrop-blur-sm"
        />
      ) : null}

      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        <div className="relative min-h-0 flex-1 overflow-hidden rounded-2xl bg-background">
          <div className="relative h-full">{canvas}</div>
          {topLeft}
          {topRight}
          {installBar ? (
            <div className="pointer-events-auto absolute bottom-6 left-1/2 z-30 w-[calc(100%-2rem)] max-w-[calc(100%-2rem)] -translate-x-1/2 md:left-6 md:right-auto md:w-auto md:max-w-none md:translate-x-0">
              {installBar}
            </div>
          ) : null}
        </div>

        <aside
          aria-label={panelLabel}
          inert={!shown}
          className={cn(
            "absolute inset-y-0 right-0 z-20 flex w-80 flex-col overflow-hidden rounded-2xl bg-background transition-transform duration-300 ease-out motion-reduce:transition-none lg:static lg:z-auto lg:ml-2 lg:h-full lg:translate-x-0",
            shown ? "translate-x-0" : "translate-x-[calc(100%+0.5rem)]",
            !shown && desktop && "lg:hidden",
          )}
        >
          {panel}
        </aside>
      </div>
    </div>
  );
}
