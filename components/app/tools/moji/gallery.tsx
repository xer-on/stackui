"use client";

import { MojiAvatar } from "@/components/motion/moji";
import type {
  MojiBackgroundStyleChoice,
  MojiExpressionChoice,
  MojiShapeChoice,
} from "@/lib/moji";
import { cn } from "@/lib/utils";

import { SEEDS } from "./catalog";

const REVEAL = "moji-tile-in 420ms cubic-bezier(0.2, 0, 0, 1) both";

const CSS =
  "@keyframes moji-tile-in{from{opacity:0;transform:translateY(14px);filter:blur(6px)}to{opacity:1;transform:none;filter:blur(0)}}";

type MojiGalleryProps = {
  selectedSeed: string;
  onSelect: (seed: string) => void;
  shape: MojiShapeChoice;
  expression: MojiExpressionChoice;
  backgroundStyle: MojiBackgroundStyleChoice;
  wide: boolean;
  motion: boolean;
  wobble: boolean;
  hover: boolean;
  click: boolean;
};

export function MojiGallery({
  selectedSeed,
  onSelect,
  shape,
  expression,
  backgroundStyle,
  wide,
  motion,
  wobble,
  hover,
  click,
}: MojiGalleryProps) {
  return (
    <div className="h-full overflow-y-auto overscroll-contain">
      <style>{CSS}</style>
      <ul
        className={cn(
          "grid list-none gap-4 p-2 pb-32",
          wide
            ? "grid-cols-2 sm:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 2xl:grid-cols-8"
            : "grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6",
        )}
      >
        {SEEDS.map((seed, index) => (
          <li key={seed} className="contents">
            <button
              type="button"
              data-seed={seed}
              onClick={() => onSelect(seed)}
              aria-current={seed === selectedSeed ? "true" : undefined}
              style={{
                animation: REVEAL,
                animationDelay: `${Math.min(index * 45, 360)}ms`,
              }}
              className="group relative flex aspect-square w-full cursor-pointer select-none flex-col justify-between overflow-hidden rounded-[1.25rem] bg-muted p-4 text-start outline-none focus-visible:ring-2 focus-visible:ring-ring aria-[current=true]:bg-foreground/[0.04]"
            >
              <span
                aria-hidden
                className={cn(
                  "pointer-events-none absolute inset-0 z-0 flex items-center justify-center self-center",
                  "sm:inset-1",
                )}
              >
                <span className="flex size-full max-h-full max-w-full items-center justify-center">
                  <span className="flex size-full items-center justify-center [&_svg]:size-full">
                    <MojiAvatar
                      seed={seed}
                      shape={shape}
                      expression={expression}
                      backgroundStyle={backgroundStyle}
                      size={320}
                      animate={motion}
                      animWobble={wobble}
                      animOnHover={hover}
                      animOnClick={click}
                    />
                  </span>
                </span>
              </span>
              <span className="absolute inset-x-4 bottom-4 z-10 truncate text-[0.625rem] font-medium text-muted-foreground capitalize">
                {seed}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
