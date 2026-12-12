import { seedNumber } from "./hash";
import {
  BACKGROUND_STYLE_VALUES,
  DEFAULT_BACKGROUND_STYLE,
  DEFAULT_EXPRESSION,
  DEFAULT_SHAPE,
  EXPRESSION_VALUES,
  SHAPE_VALUES,
  type MojiBackgroundStyle,
  type MojiBackgroundStyleChoice,
  type MojiExpression,
  type MojiExpressionChoice,
  type MojiShape,
  type MojiShapeChoice,
} from "../types";

function pickFromPool<T extends string>(
  seed: string,
  channel: string,
  pool: readonly T[],
): T {
  return pool[seedNumber(`${seed}|${channel}`) % pool.length] as T;
}

function resolveFromPool<T extends string>(
  seed: string,
  value: string | undefined,
  pool: readonly T[],
  fallback: T,
  channel: string,
  label: string,
): T {
  if (!value) return fallback;
  const lower = value.trim().toLowerCase() as T;
  if (pool.includes(lower)) return lower;
  if (lower === "all") return pickFromPool(seed, channel, pool);
  throw new RangeError(`Unknown ${label}: ${value}`);
}

export function resolveShape(
  seed: string,
  shape?: MojiShapeChoice | string,
): MojiShape {
  return resolveFromPool(
    seed,
    shape,
    SHAPE_VALUES,
    DEFAULT_SHAPE,
    "shape-picker",
    "shape",
  );
}

export function resolveExpression(
  seed: string,
  expression?: MojiExpressionChoice | string,
): MojiExpression {
  return resolveFromPool(
    seed,
    expression,
    EXPRESSION_VALUES,
    DEFAULT_EXPRESSION,
    "expression-picker",
    "expression",
  );
}

export function resolveBackgroundStyle(
  seed: string,
  backgroundStyle?: MojiBackgroundStyleChoice | string,
): MojiBackgroundStyle {
  return resolveFromPool(
    seed,
    backgroundStyle,
    BACKGROUND_STYLE_VALUES,
    DEFAULT_BACKGROUND_STYLE,
    "background-picker",
    "background style",
  );
}
