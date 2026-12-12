import { memo } from "react";
import {
  type AvatarEffect,
  type AvatarFamily,
  type AvatarVariant,
  createAvatar,
} from "@/lib/avatar";

type VariantChoice = AvatarVariant | AvatarFamily | "all";

/** One avatar as static inline SVG, for the panels and toolbars around the stage. */
export const AssetAvatar = memo(function AssetAvatar({
  name,
  size,
  variant = "pebble",
  effect = "none",
  circle = false,
}: {
  name: string;
  size: number;
  variant?: VariantChoice;
  effect?: AvatarEffect;
  circle?: boolean;
}) {
  return (
    <span
      className="block"
      style={{ width: size, height: size }}
      // The engine returns a self-contained, aria-hidden SVG string.
      dangerouslySetInnerHTML={{
        __html: createAvatar({ name, variant, size, effect, circle }),
      }}
    />
  );
});
