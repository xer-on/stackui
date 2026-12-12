import type {
  MojiShape,
  MojiExpression,
  MojiBackgroundStyle,
  MojiShapeChoice,
  MojiExpressionChoice,
  MojiBackgroundStyleChoice,
} from './catalog'
import type { MojiLayout } from './layout'

/** Default deterministic seed used across StackUI avatar libraries. */
export const DEFAULT_SEED = "stackui"

/**
 * Output format supported by createAvatar.
 */
export const MojiOutputFormat = {
  svg: 'svg',
  json: 'json',
} as const

export type MojiOutputFormat = (typeof MojiOutputFormat)[keyof typeof MojiOutputFormat]

/**
 * Structured JSON representation of a generated moji avatar.
 */
export interface MojiJson {
  /** Deterministic identity seed. */
  seed: string
  /** Physical shape profile. */
  shape: MojiShape
  /** Facial expression of the avatar. */
  expression: MojiExpression
  /** Rendered size in pixels if specified. */
  size?: number
  /** Applied background style. */
  backgroundStyle: MojiBackgroundStyle
  /** Complete standalone SVG markup. */
  svg: string
  /** Ready-to-use Data URI string. */
  dataUri: string
  /** Calculated internal geometric layout data. */
  layout: MojiLayout
}

/**
 * Options used to customize the deterministic generation of a moji avatar.
 */
export interface MojiOptions {
  /** Deterministic avatar identity seed (used when passing a single options object). */
  seed?: string
  /** The size in pixels of the rendered avatar SVG (width and height). */
  size?: number
  /** Shape id, or `"all"` to pick deterministically from the seed. Defaults to circle. */
  shape?: MojiShapeChoice
  /** Expression id, or `"all"` to pick deterministically from the seed. Defaults to neutral. */
  expression?: MojiExpressionChoice
  /** Background style, or `"all"` to pick deterministically from the seed. Defaults to solid. */
  backgroundStyle?: MojiBackgroundStyleChoice
  /** Output format ("svg" or "json"). Defaults to "svg". */
  format?: MojiOutputFormat | 'svg' | 'json'
}
