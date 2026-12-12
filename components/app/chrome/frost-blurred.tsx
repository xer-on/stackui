import type { CSSProperties, HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type FrostBlurredSide = "top" | "bottom" | "left" | "right";

export interface FrostBlurredProps extends HTMLAttributes<HTMLDivElement> {
  /** Number of stacked blur layers; more layers, smoother ramp. Default: 7. */
  layers?: number;
  /** Multiplies every layer's blur radius. Default: 1. */
  strength?: number;
  /** Depth of the blur band. Default: `"62%"` of the parent. */
  height?: string | number;
  /** Edge the frost grows from. Default: `"bottom"`. */
  side?: FrostBlurredSide;
  /** Background wash at the far edge, 0–1. Default: 0 (none). */
  tint?: number;
  /** More frost; below 1 thins it out. Default: 0.9. */
  opacity?: number;
}

const BLUR_STEPS = [0.084, 0.125, 0.214, 0.386, 0.664, 0.986, 1.15];

function maskFor(index: number, count: number, side: FrostBlurredSide) {
  const step = 100 / count;
  const start = (index * step).toFixed(2);
  const peak = ((index + 1) * step).toFixed(2);
  const peak2 = ((index + 2) * step).toFixed(2);
  const end = ((index + 3) * step).toFixed(2);
  const dir = { top: "to top", bottom: "to bottom", left: "to left", right: "to right" }[side];

  if (index === count - 1) return `linear-gradient(${dir}, transparent ${start}%, black 100%, black 100%)`;
  if (index === count - 2) return `linear-gradient(${dir}, transparent ${start}%, black ${peak}%, black 100%, transparent 100%)`;
  return `linear-gradient(${dir}, transparent ${start}%, black ${peak}%, black ${peak2}%, transparent ${end}%)`;
}

/**
 * A frosted band ramped from no blur to heavy blur along one edge, so content
 * scrolls away into softness. Decorative, so it stays out of the accessibility
 * tree. Without children it renders the band alone; with children it wraps them
 * and lays the band over their edge.
 */
export function FrostBlurred({
  layers = 7,
  strength = 1,
  height = "62%",
  side = "bottom",
  tint = 0,
  opacity = 0.9,
  className,
  children,
  style,
  ...props
}: FrostBlurredProps) {
  const count = Math.max(1, Math.round(layers));
  const depth = typeof height === "number" ? `${height}px` : height;
  const horizontal = side === "left" || side === "right";

  const blurs =
    count === BLUR_STEPS.length
      ? BLUR_STEPS.map((step) => step * strength)
      : Array.from({ length: count }, (_, index) => {
          const t = count === 1 ? 1 : index / (count - 1);
          return 0.084 * (1.15 / 0.084) ** t * strength;
        });
  const edge: CSSProperties = horizontal
    ? { width: depth, top: 0, bottom: 0, left: side === "left" ? 0 : undefined, right: side === "right" ? 0 : undefined }
    : { height: depth, left: 0, right: 0, top: side === "top" ? 0 : undefined, bottom: side === "bottom" ? 0 : undefined };

  const overlay = (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute z-10 select-none overflow-hidden",
        children ? undefined : className,
      )}
      style={{ ...edge, ...(children ? undefined : style) }}
      {...(children ? undefined : props)}
    >
      {blurs.map((blur, index) => {
        const mask = maskFor(index, count, side);
        return (
          <div
            key={blur}
            className="absolute inset-0"
            style={{
              zIndex: index + 1,
              opacity,
              backdropFilter: `blur(${blur.toFixed(3)}rem)`,
              WebkitBackdropFilter: `blur(${blur.toFixed(3)}rem)`,
              maskImage: mask,
              WebkitMaskImage: mask,
            }}
          />
        );
      })}
      {tint > 0 ? (
        <div
          className="absolute inset-0"
          style={{
            zIndex: count + 1,
            background: `linear-gradient(${side === "top" ? "to top" : side === "bottom" ? "to bottom" : side === "left" ? "to left" : "to right"}, transparent 0%, color-mix(in oklab, var(--background) ${Math.round(tint * 100)}%, transparent) 100%)`,
          }}
        />
      ) : null}
    </div>
  );

  if (!children) return overlay;

  return (
    <div className={cn("relative", className)} style={style} {...props}>
      {children}
      {overlay}
    </div>
  );
}
