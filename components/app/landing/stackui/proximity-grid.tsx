"use client";

import {
  type MotionValue,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { memo, type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type GridCellRadius = "square" | "rounded" | "full";

export interface ProximityGridProps {
  /** Cell size in pixels before the actual size is fitted to the container. Default: 64. */
  cellSize?: number;
  /** Gap between cells in pixels. Default: 4. */
  gap?: number;
  /** Corner radius style a lit cell reaches. Default: "rounded". */
  radius?: GridCellRadius;
  /** Cursor response radius, measured in cells. Default: 4. */
  proximity?: number;
  /** How far a lit cell shrinks inward, as a percentage. Default: 6. */
  inset?: number;
  className?: string;
  children?: ReactNode;
}

interface GridMetrics {
  columns: number;
  cellSize: number;
  rows: number;
}

interface GridCellProps {
  centerX: number;
  centerY: number;
  radius: number;
  pointerX: MotionValue<number>;
  pointerY: MotionValue<number>;
  pointerActive: MotionValue<number>;
  maxCornerRadius: number;
  inset: number;
}

const CELL_COLOR = "var(--proximity-cell, var(--color-muted))";

const GridCell = memo(function GridCell({
  centerX,
  centerY,
  radius,
  pointerX,
  pointerY,
  pointerActive,
  maxCornerRadius,
  inset,
}: GridCellProps) {
  // Smoothstep falloff, flat 0 outside the response radius so distant cells
  // never re-render when the pointer moves elsewhere.
  const influence = useTransform(() => {
    const active = pointerActive.get();
    if (active <= 0) return 0;

    const distance = Math.hypot(pointerX.get() - centerX, pointerY.get() - centerY);
    if (distance >= radius) return 0;

    const proximity = 1 - distance / radius;
    return proximity * proximity * (3 - 2 * proximity) * active;
  });

  const clipPath = useTransform(
    influence,
    (value) => `inset(${value * inset}% round ${value * maxCornerRadius}px)`,
  );
  const opacity = useTransform(influence, [0, 1], [0.45, 1]);

  return (
    <motion.div
      className="transform-gpu will-change-[clip-path,opacity]"
      style={{ backgroundColor: CELL_COLOR, clipPath, opacity }}
    />
  );
});

/**
 * A full-bleed grid of cells that light up and round off as the cursor comes
 * near, then fall back to a faint static texture. Decorative: the cells never
 * take pointer events, the container only listens so children stay clickable.
 */
export function ProximityGrid({
  children,
  cellSize = 64,
  gap = 4,
  radius = "rounded",
  proximity = 4,
  inset = 6,
  className,
}: ProximityGridProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isReducedMotion = Boolean(useReducedMotion());

  const pointerX = useMotionValue(-1000);
  const pointerY = useMotionValue(-1000);
  const pointerActive = useSpring(useMotionValue(0), { stiffness: 480, damping: 36, mass: 0.8 });

  const [metrics, setMetrics] = useState<GridMetrics>({ columns: 12, cellSize, rows: 8 });

  const maxCornerRadius = useMemo(() => {
    if (radius === "square") return 0;
    if (radius === "full") return 9999;
    return Math.round(cellSize * 0.35);
  }, [radius, cellSize]);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const measure = () => {
      const rect = element.getBoundingClientRect();
      const width = Math.max(1, rect.width);
      const height = Math.max(1, rect.height);

      const columns = Math.max(1, Math.ceil((width + gap) / (cellSize + gap)));
      const fitted = Math.max(1, (width - gap * (columns - 1)) / columns);
      const rows = Math.max(1, Math.ceil((height + gap) / (fitted + gap)));

      setMetrics({ columns, cellSize: fitted, rows });
    };

    const observer = new ResizeObserver(measure);
    observer.observe(element);
    measure();

    return () => observer.disconnect();
  }, [cellSize, gap]);

  // Window-level, so the grid also works as a fixed background layer behind content
  // that would otherwise swallow every pointer event.
  useEffect(() => {
    const layer = containerRef.current;
    if (!layer || isReducedMotion) return;

    const move = (event: PointerEvent) => {
      // Touch has no leave event, so tracking it would strand the lit cells.
      if (event.pointerType !== "mouse") return;
      const rect = layer.getBoundingClientRect();
      pointerX.set(event.clientX - rect.left);
      pointerY.set(event.clientY - rect.top);
      pointerActive.set(1);
    };

    const leave = (event: PointerEvent) => {
      if (!event.relatedTarget) pointerActive.set(0);
    };

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerout", leave);

    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerout", leave);
    };
  }, [isReducedMotion, pointerX, pointerY, pointerActive]);

  const responseRadius = metrics.cellSize * Math.max(1, proximity);
  const totalCells = metrics.columns * metrics.rows;

  const cells = useMemo(
    () =>
      Array.from({ length: totalCells }, (_, index) => {
        const column = index % metrics.columns;
        const row = Math.floor(index / metrics.columns);
        return {
          id: `cell-${row}-${column}`,
          centerX: (column + 0.5) * metrics.cellSize,
          centerY: (row + 0.5) * metrics.cellSize,
        };
      }),
    [totalCells, metrics.columns, metrics.cellSize],
  );

  return (
    <div
      ref={containerRef}
      className={cn("relative size-full overflow-hidden", className)}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 grid content-start"
        style={{
          gap: `${gap}px`,
          gridAutoRows: `${metrics.cellSize}px`,
          gridTemplateColumns: `repeat(${metrics.columns}, ${metrics.cellSize}px)`,
        }}
      >
        {cells.map((cell) => (
          <GridCell
            key={cell.id}
            centerX={cell.centerX}
            centerY={cell.centerY}
            radius={responseRadius}
            pointerX={pointerX}
            pointerY={pointerY}
            pointerActive={pointerActive}
            maxCornerRadius={maxCornerRadius}
            inset={inset}
          />
        ))}
      </div>
      {children}
    </div>
  );
}
