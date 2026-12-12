import { DEFAULT_SEED } from "@/lib/moji";

const ADJECTIVES = [
  "brave",
  "cosmic",
  "crisp",
  "dizzy",
  "eager",
  "fuzzy",
  "gentle",
  "hollow",
  "icy",
  "jolly",
];

const NOUNS = [
  "acorn",
  "badger",
  "comet",
  "dune",
  "ember",
  "fern",
  "gecko",
  "harbor",
  "island",
  "juniper",
  "lumen",
  "meadow",
];

/** The seeds the gallery offers. Any other string draws a moji too. */
export const SEEDS = ADJECTIVES.flatMap((adjective) =>
  NOUNS.map((noun) => `${adjective}-${noun}`),
);

/** The moji the studio opens on. */
export const DEFAULT_MOJI = DEFAULT_SEED;

/** A seed from the gallery pool. */
export function randomSeed() {
  return SEEDS[Math.floor(Math.random() * SEEDS.length)] as string;
}
