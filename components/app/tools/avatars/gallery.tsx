"use client";

import { Avatar } from "@/components/motion/avatar";
import type { AvatarEffect, AvatarFamily, AvatarVariant } from "@/lib/avatar";
import { cn } from "@/lib/utils";

import { NAMES } from "./catalog";

const REVEAL = "avatar-tile-in 420ms cubic-bezier(0.2, 0, 0, 1) both";

const CSS =
  "@keyframes avatar-tile-in{from{opacity:0;transform:translateY(14px);filter:blur(6px)}to{opacity:1;transform:none;filter:blur(0)}}";

type VariantChoice = AvatarVariant | AvatarFamily | "all";

type AvatarGalleryProps = {
  selectedName: string;
  onSelect: (name: string) => void;
  variant: VariantChoice;
  effect: AvatarEffect;
  circle: boolean;
  wide: boolean;
  motion: boolean;
};

export function AvatarGallery({
  selectedName,
  onSelect,
  variant,
  effect,
  circle,
  wide,
  motion,
}: AvatarGalleryProps) {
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
        {NAMES.map((name, index) => (
          <li key={name} className="contents">
            <button
              type="button"
              data-name={name}
              onClick={() => onSelect(name)}
              aria-current={name === selectedName ? "true" : undefined}
              style={{
                animation: REVEAL,
                animationDelay: `${Math.min(index * 45, 360)}ms`,
              }}
              className="group relative flex aspect-square w-full cursor-pointer select-none flex-col justify-between overflow-hidden rounded-[1.25rem] bg-muted p-4 text-start outline-none focus-visible:ring-2 focus-visible:ring-ring aria-[current=true]:bg-foreground/[0.04]"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden rounded-[1.25rem]"
              >
                <span className="flex size-full items-center justify-center [&_svg]:size-full">
                  <Avatar
                    name={name}
                    variant={variant}
                    effect={effect}
                    circle={circle}
                    size={320}
                    animate={motion}
                    className="size-full"
                  />
                </span>
              </span>
              <span className="absolute inset-x-4 bottom-4 z-10 flex">
                <span className="max-w-full truncate rounded-md bg-background/65 px-1.5 py-0.5 text-[0.625rem] font-medium text-foreground/80 capitalize backdrop-blur-sm">
                  {name.replace(/-/g, " ")}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
