"use client";

import { BorderBeam } from "border-beam";
import { useReducedMotion } from "motion/react";
import { useTranslations } from "use-intl";
import { Link } from "@/lib/navigation";

const focus =
  "outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring";

/** Installable component count, variants included, as a link into the library. */
export function HeroEyebrow({ count }: { count: number }) {
  const t = useTranslations("Landing.hero");
  const reduceMotion = useReducedMotion();

  return (
    <BorderBeam
      active={!reduceMotion}
      className="inline-block max-w-full rounded-full"
      colorVariant="colorful"
      duration={3}
      size="md"
      staticColors
      strength={1}
      saturation={1.5}
      theme="auto"
    >
      <div className="inline-flex items-center rounded-full border border-border bg-background p-0.5 text-xs">
        <Link
          href="/components/motion"
          className={`inline-flex min-h-7 items-center rounded-full py-1 pr-3 pl-2 text-foreground transition-colors ${focus}`}
        >
          {/* One text run: flex would drop the space between items. */}
          <span>
            {t.rich("libraryCount", {
              count,
              library: "React",
              num: (chunks) => <span className="font-medium">{chunks}</span>,
              muted: (chunks) => <span className="text-muted-foreground">{chunks}</span>,
              sr: (chunks) => <span className="sr-only">{chunks}</span>,
            })}
          </span>
        </Link>
      </div>
    </BorderBeam>
  );
}
