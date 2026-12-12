"use client";

import { MojiAvatar } from "@/components/motion/moji";
import { EXPRESSION_VALUES, SHAPE_VALUES } from "@/lib/moji/types";

// One avatar per body shape so the whole catalog is visible on the page.
const GALLERY = SHAPE_VALUES.map((shape, index) => ({
  shape,
  seed: `moji-${shape}`,
  expression: EXPRESSION_VALUES[index % EXPRESSION_VALUES.length],
}));

export function MojiPreview() {
  return (
    <div className="p-6">
      <ul className="mx-auto grid w-full max-w-3xl grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-4 lg:grid-cols-6">
        {GALLERY.map(({ shape, seed, expression }) => (
          <li key={shape} className="flex flex-col items-center gap-1.5">
            <MojiAvatar
              size={84}
              seed={seed}
              shape={shape}
              expression={expression}
              animOnHover
            />
            <span className="text-[11px] capitalize text-muted-foreground">{shape}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
