import { type AvatarVariant, DEFAULT_AVATAR_VARIANT } from "@/lib/avatar";

const FIRST = [
  "ada",
  "alan",
  "amara",
  "aria",
  "boris",
  "bram",
  "castor",
  "cleo",
  "dara",
  "edda",
  "elio",
  "faye",
  "freya",
  "gita",
  "hana",
  "ilse",
  "ines",
  "juno",
  "kai",
  "lena",
  "lumi",
  "milo",
  "noor",
  "orin",
];

const LAST = ["vale", "ross", "moss", "reyes", "stern"];

/** The names the gallery offers. Any other string draws an avatar too. */
export const NAMES = FIRST.flatMap((first) => LAST.map((last) => `${first}-${last}`));

/** The name the studio opens on. */
export const DEFAULT_NAME = "stackui";

/** The variant the studio opens on: the engine's own default. */
export const DEFAULT_VARIANT: AvatarVariant = DEFAULT_AVATAR_VARIANT;

/** A name from the gallery pool. */
export function randomName() {
  return NAMES[Math.floor(Math.random() * NAMES.length)] as string;
}
