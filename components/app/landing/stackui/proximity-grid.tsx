"use client";

import {
  type MotionValue,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { memo, type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type GridCellRadius = "square" | "rounded" | "full";

export interface ProximityGridProps {
  /** Cell size in pixels before the actual size is fitted to the container. Default: 64. */
  cellSize?: number;
  /** Gap between cells in pixels. Default: 4. */
  gap?: number;
  /** Corner radius style the tiles reach when the surface opens. Default: "rounded". */
  radius?: GridCellRadius;
  /** Cursor response radius, measured in cells. Default: 4. */
  proximity?: number;
  /** How far each tile shrinks inward when the surface opens, as a percentage. Default: 6. */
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
  // Every motion value is read before any early return: the transform only
  // subscribes to what it reads, and a short-circuit would leave the pointer
  // position untracked after the first cell evaluation.
  const influence = useTransform(() => {
    const active = pointerActive.get();
    const distance = Math.hypot(pointerX.get() - centerX, pointerY.get() - centerY);
    if (distance >= radius) return 0;

    const proximity = 1 - distance / radius;
    return proximity * proximity * (3 - 2 * proximity) * active;
  });

  // The surface comes apart before it lights up: the gaps and corners open
  // with the hover spring, then the tiles brighten behind that opening, so the
  // grid seems to rise out of the flat panel and the proximity pass follows.
  const clipPath = useTransform(
    pointerActive,
    (open) => `inset(${open * inset}% round ${open * maxCornerRadius}px)`,
  );
  const opacity = useTransform(() => {
    const open = pointerActive.get();
    return open * open * (0.45 + 0.55 * influence.get());
  });

  return (
    <motion.div
      className="transform-gpu will-change-[clip-path,opacity]"
      style={{ backgroundColor: CELL_COLOR, clipPath, opacity }}
    />
  );
});

/**
 * A full-bleed grid of cells on a flat surface. When the pointer enters, the
 * surface splits into tiles (space opens between them) and the cells nearest
 * the cursor light up; leaving merges it back into one flat panel. Decorative:
 * the cells never take pointer events, the container only listens so children
 * stay clickable.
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

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      // Touch has no leave event, so tracking it would strand the lit cells.
      if (isReducedMotion || event.pointerType !== "mouse") return;
      const rect = event.currentTarget.getBoundingClientRect();
      pointerX.set(event.clientX - rect.left);
      pointerY.set(event.clientY - rect.top);
      pointerActive.set(1);
    },
    [isReducedMotion, pointerX, pointerY, pointerActive],
  );

  const handlePointerLeave = useCallback(() => pointerActive.set(0), [pointerActive]);

  const responseRadius = metrics.cellSize * Math.max(1, proximity);
  const totalCells = metrics.columns * metrics.rows;

  const cells = useMemo(
    () =>
      Array.from({ length: totalCells }, (_, index) => {
        const column = index % metrics.columns;
        const row = Math.floor(index / metrics.columns);
        // The grid lays cells out cellSize + gap apart, so centres have to
        // include the gap or the response drifts toward the top-left corner.
        const pitch = metrics.cellSize + gap;
        return {
          id: `cell-${row}-${column}`,
          centerX: column * pitch + metrics.cellSize / 2,
          centerY: row * pitch + metrics.cellSize / 2,
        };
      }),
    [totalCells, metrics.columns, metrics.cellSize, gap],
  );

  return (
    <div
      ref={containerRef}
      onPointerEnter={handlePointerMove}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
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
