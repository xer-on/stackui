/**
 * Preset palettes for the moji avatars: the generator's preset mode only, so
 * no gradient package is needed at runtime.
 */
export interface PresetPalette {
  name: string;
  colors: string[];
}

export const PRESET_PALETTES: PresetPalette[] = [
  { name: "Phosphophyllite", colors: ["#7cf0c4", "#3aa0ff", "#0f2f5c", "#1b6b4a", "#8ceaff"] },
  { name: "Padparadscha", colors: ["#ff8f6b", "#ffd76b", "#6b4bff", "#ff8a0f", "#ffd9bd"] },
  { name: "Morganite", colors: ["#ffb1e4", "#8f6bff", "#2a1450", "#ff5596", "#bdc0ff"] },
  { name: "Red Beryl", colors: ["#ffd2a8", "#ff6b8f", "#4a1030", "#ffd34c", "#8b2252"] },
  { name: "Benito", colors: ["#a8e6ff", "#5e7bff", "#101a4a", "#4c9bff", "#b0d6ff"] },
  { name: "Bort", colors: ["#bcd6ff", "#1f4fd8", "#0a1a4a", "#6073ff", "#59adef"] },
  { name: "Euclase", colors: ["#e6d2ff", "#43c8ff", "#1a2a6b", "#7af0e6", "#2a7bba"] },
  { name: "Alexandrite", colors: ["#f7c63c", "#e93a2c", "#5c1208", "#ffaa1c", "#8b1a1a"] },
  { name: "Chrysoberyl", colors: ["#ffc2c2", "#c26bff", "#2e0f4a", "#9b59b6", "#e8a0ff"] },
  { name: "Cinnabar", colors: ["#cde7f3", "#2178e6", "#0a2a5c", "#7fa9e5", "#64cff5"] },
  { name: "Diamond", colors: ["#cdd7e6", "#5f7391", "#141c2b", "#87ceeb", "#86acbc"] },
  { name: "Hemimorphite", colors: ["#dfe9f5", "#4682b4", "#16273d", "#96a4e2", "#77c6d4"] },
  { name: "Antarcticite", colors: ["#f6ca3a", "#20a85d", "#0b3d28", "#6bffaa", "#2d7a4f"] },
  { name: "Ghost Quartz", colors: ["#e8c4ff", "#6b4bff", "#1a0f3d", "#a67bff", "#d4a0ff"] },
  { name: "Borthium", colors: ["#cdd7e6", "#141c2b", "#87ceeb", "#87ceeb", "#6b8fff"] },
  { name: "Tourmaline", colors: ["#ff6b8f", "#6bff8f", "#8f6bff", "#ffff6b", "#ff8f6b"] },
  { name: "Aquamarine", colors: ["#4dbfff", "#00a8cc", "#001f3f", "#0083b0", "#2db8ff"] },
  { name: "Tanzanite", colors: ["#6b4bff", "#a76bff", "#2a1a5c", "#8f6bff", "#c4a0ff"] },
  { name: "Fluorite", colors: ["#d46bff", "#9b6bff", "#3d1a6b", "#c99bff", "#e8c4ff"] },
  { name: "Lapis Lazuli", colors: ["#090909", "#2770EA", "#06C4F8", "#0CBFF9", "#1A8BBF"] },
  { name: "Garnet", colors: ["#3a5cff", "#1c2f8f", "#0a1440", "#6b8fff", "#c9a832"] },
  { name: "Sapphire", colors: ["#4c6bff", "#1a2f9c", "#050a2e", "#7f9aff", "#2140c4"] },
  { name: "Peridot", colors: ["#d4ff6b", "#8fbf1c", "#2a3d0a", "#e8ff9e", "#5c8f14"] },
];

const FALLBACK_COLORS = PRESET_PALETTES[0]?.colors ?? ["#7cf0c4", "#3aa0ff", "#0f2f5c", "#1b6b4a", "#8ceaff"];

/** FNV-1a hash with a final avalanche, matching the upstream seed function. */
export function seedFromString(input: string): number {
  let hash = 2166136261 >>> 0;
  for (let index = 0; index < input.length; index++) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x7feb352d) >>> 0;
  hash ^= hash >>> 15;
  hash = Math.imul(hash, 0x846ca68b) >>> 0;
  hash ^= hash >>> 16;
  return hash >>> 0;
}

export function toSeed(seed: number | string): number {
  return typeof seed === "number" ? seed : seedFromString(seed);
}

/** Deterministic five-color palette for a seed, preset mode only. */
export function presetPalette(seed: number | string): string[] {
  const value = toSeed(seed);
  const base = PRESET_PALETTES[value % PRESET_PALETTES.length]?.colors ?? FALLBACK_COLORS;
  const offset = value % base.length;
  return base.map((_, index) => base[(index + offset) % base.length] ?? "#6b5cff");
}
