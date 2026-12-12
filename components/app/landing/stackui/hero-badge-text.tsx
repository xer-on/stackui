"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { BlurRevealText } from "./blur-reveal-text";

/** Rotates through the badge phrases, revealing each one word by word. */
export function HeroBadgeText({
  phrases,
  delay = 3400,
  className,
}: {
  phrases: readonly string[];
  delay?: number;
  className?: string;
}) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (phrases.length < 2) return;
    const id = setInterval(() => setTick((value) => (value + 1) % phrases.length), delay);
    return () => clearInterval(id);
  }, [delay, phrases.length]);

  return (
    <BlurRevealText
      text={phrases[tick] ?? ""}
      replayKey={tick}
      blurAmount="8px"
      className={cn("inline-flex", className)}
    />
  );
}
