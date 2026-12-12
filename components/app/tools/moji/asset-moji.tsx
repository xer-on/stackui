import { memo } from "react";
import {
  createAvatar,
  DEFAULT_BACKGROUND_STYLE,
  DEFAULT_EXPRESSION,
  DEFAULT_SHAPE,
  type MojiBackgroundStyleChoice,
  type MojiExpressionChoice,
  type MojiShapeChoice,
} from "@/lib/moji";

/** One moji as static inline SVG, for the grids where a hundred engines would hurt. */
export const AssetMoji = memo(function AssetMoji({
  seed,
  size,
  shape = DEFAULT_SHAPE,
  expression = DEFAULT_EXPRESSION,
  backgroundStyle = DEFAULT_BACKGROUND_STYLE,
}: {
  seed: string;
  size: number;
  shape?: MojiShapeChoice;
  expression?: MojiExpressionChoice;
  backgroundStyle?: MojiBackgroundStyleChoice;
}) {
  return (
    <span
      className="block"
      style={{ width: size, height: size }}
      // The engine returns a self-contained, aria-hidden SVG string.
      dangerouslySetInnerHTML={{
        __html: createAvatar(seed, { size, shape, expression, backgroundStyle }),
      }}
    />
  );
});
