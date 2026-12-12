"use client";

import { useReducedMotion } from "motion/react";
import { useId, useMemo } from "react";

import {
  type AvatarColors,
  type AvatarEffect,
  type AvatarFamily,
  type AvatarVariant,
  createAvatar,
  DEFAULT_AVATAR_VARIANT,
} from "@/lib/avatar";
import { cn } from "@/lib/utils";

export interface AvatarProps {
  /** Deterministic identity that picks the palette and geometry. Default: "stackui". */
  name?: string;
  /** One of the 21 variants, a family ("gradient", "fluid", "classic", "paletteless") or "all". Default: "pebble". */
  variant?: AvatarVariant | AvatarFamily | "all";
  /** Exactly five hex colours. Omitted, a harmonious palette is generated from the name. */
  colors?: AvatarColors;
  /** Rendered width and height in pixels, 1 to 4096. Default: 64. */
  size?: number;
  /** Clip the avatar to a circle instead of its own silhouette. Default: false. */
  circle?: boolean;
  /** SVG post-processing effect ("none" or "noise"), when the variant supports it. Default: "none". */
  effect?: AvatarEffect;
  /** Animate the variant, when it supports animation and the effect is "none". Ignored for reduced motion. Default: false. */
  animate?: boolean;
  /** Extra classes on the inline wrapper. */
  className?: string;
}

/**
 * A deterministic SVG avatar drawn from a name: 21 procedural variants across four
 * families, coloured by a palette generated from the same string.
 */
export function Avatar({
  name,
  variant = DEFAULT_AVATAR_VARIANT,
  colors,
  size = 64,
  circle = false,
  effect = "none",
  animate = false,
  className,
}: AvatarProps) {
  const uid = useId();
  // SMIL ignores the CSS media query, so the pose is frozen from the hook instead.
  const reduce = useReducedMotion();

  const svg = useMemo(
    () =>
      createAvatar({
        name,
        variant,
        colors,
        size,
        circle,
        effect,
        animate: animate && !reduce,
        uid,
      }),
    [name, variant, colors, size, circle, effect, animate, reduce, uid],
  );

  return (
    <span
      className={cn("inline-block leading-none", className)}
      // The engine returns a complete, escaped <svg> string built only from validated input.
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
