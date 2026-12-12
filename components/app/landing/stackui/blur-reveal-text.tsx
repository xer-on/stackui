"use client";

import { motion, useInView } from "motion/react";
import { useRef } from "react";
import { EASE_OUT } from "@/lib/ease";
import { cn } from "@/lib/utils";

/**
 * Reveals text word by word: each word runs from blurred to sharp. Pass a
 * changing `replayKey` to play the reveal again with new text.
 */
export function BlurRevealText({
  text,
  className,
  segmentClassName,
  stagger = 0.05,
  delay = 0.1,
  blurAmount = "10px",
  duration = 0.35,
  yOffset = 8,
  inView = false,
  replayKey,
}: {
  text: string;
  className?: string;
  segmentClassName?: string;
  stagger?: number;
  delay?: number;
  blurAmount?: string;
  duration?: number;
  yOffset?: number;
  inView?: boolean;
  replayKey?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const visible = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  // Index in the key would make lint complain; word + occurrence is stable.
  const seen = new Map<string, number>();
  const words = text.split(" ");
  const tokens = words.map((word, index) => {
    const occurrence = seen.get(word) ?? 0;
    seen.set(word, occurrence + 1);
    return { key: `${word}-${occurrence}`, word, last: index === words.length - 1 };
  });

  return (
    <motion.span
      ref={ref}
      key={replayKey ?? "static"}
      aria-label={text}
      className={cn("inline-flex flex-wrap items-baseline", className)}
      initial="hidden"
      animate={inView ? (visible ? "visible" : "hidden") : "visible"}
      variants={{ hidden: {}, visible: { transition: { staggerChildren: stagger, delayChildren: delay } } }}
    >
      {tokens.map((token) => (
        <motion.span
          key={token.key}
          aria-hidden="true"
          className={cn("inline-block whitespace-pre", segmentClassName)}
          variants={{
            hidden: { opacity: 0, filter: `blur(${blurAmount})`, y: yOffset },
            visible: {
              opacity: 1,
              filter: "blur(0px)",
              y: 0,
              transition: { duration, ease: EASE_OUT },
            },
          }}
        >
          {token.word}
          {token.last ? "" : "\u00A0"}
        </motion.span>
      ))}
    </motion.span>
  );
}
