"use client";

import { Avatar } from "@/components/motion/avatar";
import { ALL_AVATAR_VARIANTS } from "@/lib/avatar";

const label = (variant: string) => variant.replace(/-/g, " ");

// One avatar per variant so the whole catalog is visible on the page.
export function AvatarPreview() {
  return (
    <div className="p-6">
      <ul className="mx-auto grid w-full max-w-3xl grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-4 lg:grid-cols-6">
        {ALL_AVATAR_VARIANTS.map((variant) => (
          <li key={variant} className="flex flex-col items-center gap-1.5">
            <Avatar
              name={`avatar-${variant}`}
              variant={variant}
              size={72}
              animate={variant === "invader"}
              className="rounded-xl"
            />
            <span className="text-[11px] capitalize text-muted-foreground">{label(variant)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
