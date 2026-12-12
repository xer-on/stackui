import { defineSound } from "./engine";

/**
 * The reference landing page's theme switch: a soft C-major chord that blooms
 * open as the new theme spreads across the page. Same chord, levels and
 * envelopes as the reference recording.
 */
export const bloomSound = defineSound({
  name: "Bloom",
  duration: 0.5,
  room: 0.4,
  build: (v) => {
    // [frequency, attack, decay]; the first two notes sit a few cents apart,
    // like the original's detuned pair.
    for (const [freq, attack, decay] of [
      [260.72, 0.02, 0.18],
      [330.77, 0.02, 0.18],
      [392, 0.025, 0.2],
      [493.88, 0.028, 0.22],
    ] as const) {
      v.tone({ freq, attack, decay, gain: 0.32 });
    }
  },
});
