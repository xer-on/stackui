"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { EASE_IN_OUT, EASE_OUT, SPRING_PRESS, SPRING_SWAP } from "@/lib/ease";
import { useControllable } from "@/lib/hooks/use-controllable";
import { useLocale, useMessages } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** English defaults. Override per instance with `labels`, or app-wide with `LocaleProvider`. */
export const serviceBentoMessages = {
  designsTitle: "One team for the whole product",
  designsDescription:
    "Interfaces, brand and motion, shipped by the same people who design them.",
  pricingTitle: "One flat monthly price",
  pricingDescription:
    "Every piece of the work above for a single fee, billed month to month.",
  pauseTitle: "Pause when the work slows",
  activeDescription: "Billing runs only while the plan is active.",
  pausedDescription: "A paused plan keeps its place until you resume.",
  selectBrand: "Select {name}",
  invoice: "Invoice",
  pause: "Pause",
  resume: "Resume",
};

export type ServiceBentoMessages = typeof serviceBentoMessages;

/** One brand tile in the showcase panel. */
export interface ServiceBentoBrand {
  /** Brand name, used for the screen-reader label and the monogram fallback. */
  name: string;
  /** Glyph shown inside the tile, e.g. an icon. Default: the brand name's first letter */
  icon?: ReactNode;
}

export interface ServiceBentoProps {
  /** Price billed each month, shown in the invoice panel. Default: 1990 */
  monthlyPrice?: number;
  /** Struck-through anchor price shown as the previous invoice. Default: 32000 */
  previousPrice?: number;
  /** ISO 4217 currency code for both prices. Default: "USD" */
  currency?: string;
  /** BCP 47 locale for number formatting. Default: the app locale, else "en-US" */
  locale?: string;
  /** Paused state (controlled). Default: false */
  paused?: boolean;
  /** Initial paused state (uncontrolled). Default: false */
  defaultPaused?: boolean;
  /** Called with the next paused state when the control is pressed. */
  onPausedChange?: (paused: boolean) => void;
  /** Index of the selected brand (controlled). Default: 1 */
  brand?: number;
  /** Index of the selected brand (uncontrolled). Default: 1 */
  defaultBrand?: number;
  /** Called with the next brand index when a tile is picked. */
  onBrandChange?: (index: number) => void;
  /** Brand tiles in the showcase panel. Default: the five built-in names */
  brands?: ServiceBentoBrand[];
  /** Whether the showcase advances brands on a timer. Default: true */
  autoPlay?: boolean;
  /** Delay between automatic brand switches, in milliseconds. Default: 2600 */
  brandRotationInterval?: number;
  /** Delay between pause-control spotlights, in milliseconds. Default: 4400 */
  spotlightInterval?: number;
  /** Label on the viewer's pointer. Default: "You" */
  userLabel?: string;
  /** Label on the teammate's pointer. Default: "Teammate" */
  collaboratorLabel?: string;
  /** Override any built-in string. */
  labels?: Partial<ServiceBentoMessages>;
  /** Extra classes merged onto the wrapper. */
  className?: string;
}

const DEFAULT_BRANDS: ServiceBentoBrand[] = [
  { name: "Acme" },
  { name: "Orbit" },
  { name: "Lumen" },
  { name: "Verve" },
  { name: "Keel" },
];

const TILES = Array.from({ length: 28 * 9 }, (_, index) => index);
const LIFTED_TILES = new Set([
  5, 14, 23, 34, 41, 53, 62, 71, 79, 88, 97, 108, 119, 131, 146, 157, 169, 184,
  199, 213, 226, 241,
]);
const BRIGHT_TILES = new Set([17, 45, 76, 103, 138, 176, 205, 234]);
const INVOICE_BARS = [62, 44, 70, 36, 56];
const RINGS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const INVOICE_FLIP_MS = 3900;

function currencyFormatter(locale: string, currency: string) {
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    });
  } catch {
    // shortcut: a malformed currency code falls back to plain digits, upgrade to a warning when consumers pass user input.
    return new Intl.NumberFormat();
  }
}

/**
 * A three-panel showcase for a service plan: rotating brand tiles, a monthly
 * invoice that flips to the original price, and a pause control with a moving
 * spotlight.
 */
export function ServiceBento({
  monthlyPrice = 1990,
  previousPrice = 32000,
  currency = "USD",
  locale,
  paused,
  defaultPaused = false,
  onPausedChange,
  brand,
  defaultBrand = 1,
  onBrandChange,
  brands = DEFAULT_BRANDS,
  autoPlay = true,
  brandRotationInterval = 2600,
  spotlightInterval = 4400,
  userLabel = "You",
  collaboratorLabel = "Teammate",
  labels,
  className,
}: ServiceBentoProps) {
  const t = useMessages("serviceBento", serviceBentoMessages, labels);
  const reduceMotion = useReducedMotion();
  const { locale: appLocale } = useLocale();
  const [isPaused, setIsPaused] = useControllable(
    paused,
    defaultPaused,
    onPausedChange,
  );
  const [selected, setSelected] = useControllable(brand, defaultBrand, onBrandChange);
  const [lit, setLit] = useState(false);
  const [showPrevious, setShowPrevious] = useState(false);
  const stripRef = useRef<HTMLDivElement | null>(null);
  const [stripWidth, setStripWidth] = useState(0);

  const count = brands.length;
  const current = count > 0 ? Math.min(Math.max(selected, 0), count - 1) : 0;
  const numberLocale = locale ?? appLocale ?? "en-US";
  const price = useMemo(
    () => currencyFormatter(numberLocale, currency),
    [numberLocale, currency],
  );

  useEffect(() => {
    if (!autoPlay || reduceMotion || isPaused || count < 2) return;
    const timer = setInterval(
      () => setSelected((current + 1) % count),
      brandRotationInterval,
    );
    return () => clearInterval(timer);
  }, [autoPlay, brandRotationInterval, count, current, isPaused, reduceMotion, setSelected]);

  useEffect(() => {
    if (reduceMotion || isPaused) return;
    const timer = setInterval(() => setLit((on) => !on), spotlightInterval);
    return () => clearInterval(timer);
  }, [isPaused, reduceMotion, spotlightInterval]);

  useEffect(() => {
    const timer = setInterval(() => setShowPrevious((on) => !on), INVOICE_FLIP_MS);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const node = stripRef.current;
    if (!node) return;
    const measure = () => setStripWidth(node.offsetWidth);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const youX =
    stripWidth > 0
      ? (stripWidth * (15 + (70 * current) / Math.max(count - 1, 1))) / 100 - 18
      : 0;

  return (
    <div className={cn("@container w-full", className)}>
      <div className="grid w-full gap-2 @min-[640px]:h-[600px] @min-[640px]:grid-cols-12 @min-[640px]:grid-rows-2">
        <section className="relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card p-5 @min-[640px]:col-span-12">
          <TileField />
          <div className="relative flex items-center justify-center py-10">
            <div
              ref={stripRef}
              className="relative flex flex-wrap items-center justify-center gap-2 @min-[640px]:gap-3"
            >
              {brands.map((item, index) => {
                const isSelected = index === current;
                return (
                  <motion.button
                    key={item.name}
                    type="button"
                    aria-pressed={isSelected}
                    aria-label={t("selectBrand", { name: item.name })}
                    onClick={() => setSelected(index)}
                    animate={
                      reduceMotion ? undefined : { y: isSelected ? -5 : 0, scale: isSelected ? 1.05 : 1 }
                    }
                    transition={SPRING_SWAP}
                    className={cn(
                      "grid size-14 place-items-center rounded-xl border transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                      isSelected
                        ? "border-transparent bg-primary text-primary-foreground shadow-lg shadow-foreground/10"
                        : "border-border bg-background text-muted-foreground hover:border-border-strong hover:text-foreground",
                    )}
                  >
                    {item.icon ?? (
                      <span className="text-base font-semibold">
                        {item.name.slice(0, 1)}
                      </span>
                    )}
                  </motion.button>
                );
              })}
              <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                <motion.div
                  className="absolute bottom-[-14px] left-0"
                  animate={{ x: youX }}
                  transition={SPRING_SWAP}
                  style={{ opacity: stripWidth > 0 ? 1 : 0 }}
                >
                  <Pointer label={userLabel} />
                </motion.div>
                <div className="absolute -top-6 right-1">
                  <Pointer label={collaboratorLabel} invert />
                </div>
              </div>
            </div>
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-card via-card/80 to-transparent" />
          <Copy
            className="relative"
            description={t("designsDescription")}
            title={t("designsTitle")}
          />
        </section>

        <section className="relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card p-5 @min-[640px]:col-span-7 @min-[640px]:row-start-2">
          <Copy description={t("pricingDescription")} title={t("pricingTitle")} />
          <div className="mt-4 flex justify-center">
            <div className="w-full max-w-[360px] overflow-hidden rounded-xl border border-border bg-background p-4 shadow-sm">
              <p className="text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                {t("invoice")}
              </p>
              <AnimatePresence initial={false} mode="popLayout">
                <motion.div
                  key={showPrevious ? "previous" : "current"}
                  initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: reduceMotion ? 0 : -20 }}
                  transition={
                    reduceMotion ? { duration: 0 } : { duration: 0.45, ease: EASE_OUT }
                  }
                >
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-2xl font-semibold tracking-tight text-foreground">
                      {price.format(showPrevious ? previousPrice : monthlyPrice)}
                    </span>
                    {showPrevious ? null : (
                      <span className="text-sm text-muted-foreground line-through">
                        {price.format(previousPrice)}
                      </span>
                    )}
                  </div>
                  <div aria-hidden="true" className="mt-3 space-y-2">
                    {INVOICE_BARS.map((width) => (
                      <span
                        key={width}
                        className="block h-2 rounded-full bg-foreground/10"
                        style={{ width: `${width}%` }}
                      />
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </section>

        <section className="relative flex min-h-[280px] flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card p-5 @min-[640px]:col-span-5 @min-[640px]:row-start-2">
          <div className="relative flex flex-1 items-center justify-center">
            <Rings paused={isPaused} />
            <motion.button
              type="button"
              aria-pressed={isPaused}
              onClick={() => setIsPaused(!isPaused)}
              whileTap={reduceMotion ? undefined : { scale: 0.97 }}
              transition={SPRING_PRESS}
              className={cn(
                "relative z-10 grid h-11 min-w-[132px] place-items-center rounded-full border px-5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                isPaused
                  ? "border-transparent bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground hover:border-border-strong",
                lit && !isPaused && "ring-2 ring-primary/30",
              )}
            >
              {isPaused ? t("resume") : t("pause")}
            </motion.button>
          </div>
          <Copy
            className="mt-4"
            description={isPaused ? t("pausedDescription") : t("activeDescription")}
            title={t("pauseTitle")}
          />
        </section>
      </div>
    </div>
  );
}

function TileField() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 hidden grid-cols-[repeat(28,1fr)] grid-rows-[repeat(9,1fr)] gap-1 p-2 @min-[640px]:grid"
    >
      {TILES.map((index) => (
        <span
          key={index}
          className={cn(
            "rounded-[3px]",
            BRIGHT_TILES.has(index)
              ? "bg-foreground/10"
              : LIFTED_TILES.has(index)
                ? "bg-foreground/[0.07]"
                : "bg-foreground/[0.035]",
          )}
        />
      ))}
    </div>
  );
}

function Rings({ paused }: { paused: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 grid place-items-center"
    >
      {RINGS.map((ring) => (
        <motion.span
          key={ring}
          className="absolute rounded-full border border-border"
          style={{ width: 152 + ring * 26, height: 92 + ring * 17 }}
          initial={{ opacity: 0.85 }}
          animate={{ opacity: paused ? 0.3 : [0.85, 0.45, 0.85] }}
          transition={{ duration: 4.4, repeat: Infinity, ease: EASE_IN_OUT, delay: ring * 0.1 }}
        />
      ))}
    </div>
  );
}

function Pointer({ label, invert }: { label: string; invert?: boolean }) {
  return (
    <span
      className={cn(
        "flex items-center gap-1 rounded-full py-0.5 pr-2 pl-1 text-[10px] font-medium ring-1",
        invert
          ? "bg-foreground text-background ring-foreground/20"
          : "bg-background text-foreground ring-border-strong",
      )}
    >
      <svg aria-hidden="true" viewBox="0 0 12 12" className="size-2.5 fill-current">
        <path d="M1.6 1.3 10 5.5 6 6.6 4.4 10.4z" />
      </svg>
      {label}
    </span>
  );
}

function Copy({
  title,
  description,
  className,
}: {
  title: string;
  description: string;
  className?: string;
}) {
  return (
    <div className={cn("max-w-[46ch] space-y-1", className)}>
      <h3 className="text-sm font-medium text-foreground">{title}</h3>
      <p className="text-xs leading-relaxed text-muted-foreground">{description}</p>
    </div>
  );
}
