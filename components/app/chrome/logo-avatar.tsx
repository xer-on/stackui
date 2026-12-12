"use client";

import { MojiAvatar } from "@/components/motion/moji";
import { cn } from "@/lib/utils";

/**
 * The header's mascot: the reference header's moji avatar and animations
 * (idle breathing and gaze, a surprised face on hover, a bounced expression on
 * click). The component disables its motion under reduced motion.
 */
export function LogoAvatar({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative flex size-9 shrink-0 items-center justify-center overflow-visible",
        className,
      )}
    >
      <MojiAvatar
        seed="o"
        shape="lion"
        expression="loving"
        backgroundStyle="all"
        animate
        animOnClick
        animOnHover
        size={40}
        className="relative transition-transform"
      />
    </span>
  );
}
