"use client";

import { ChevronRight, FileText, Search } from "lucide-react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
} from "motion/react";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { AgentDisclosure } from "@/components/agents/agent-disclosure";
import { TextShimmer } from "@/components/motion/text-shimmer";
import { EASE_IN_OUT, EASE_OUT } from "@/lib/ease";
import { useMessages } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** English defaults. Override per instance with `labels`, or app-wide with `LocaleProvider`. */
export const aiReasoningMessages = {
  thinking: "Thinking",
  thought: "Thought",
  thoughtFor: "Thought for {seconds}s",
  lookupOne: "{count} lookup",
  lookupOther: "{count} lookups",
  searched: "Searched",
  searching: "Searching",
  read: "Read",
  reading: "Reading",
};

export type AIReasoningMessages = typeof aiReasoningMessages;

type Translate = (
  key: keyof AIReasoningMessages,
  values?: Record<string, string | number>,
) => string;

export interface ReasoningSource {
  /** The page's address. Its domain names the chip. */
  url: string;
  /** Chip label; falls back to the domain. */
  title?: string;
}

export interface ReasoningStep {
  /** Stable across renders, used as the row key. */
  id: string;
  /**
   * `thought` is the model's own text (an AI SDK `reasoning` part); `search`
   * and `read` are tool calls made while thinking.
   */
  kind: "thought" | "search" | "read";
  /** The thought, the search query, or what was read. */
  text: string;
  /** Pages a search found, shown as chips under it. */
  sources?: ReasoningSource[];
}

export interface AIReasoningProps {
  /** The steps so far, oldest first. A demo plays when omitted. */
  steps?: ReasoningStep[];
  /**
   * True while the model is still thinking: the last step is the live one and
   * the header counts the seconds. Default: false
   */
  streaming?: boolean;
  /**
   * How long the model thought, in seconds, for a reply that was already done
   * when it mounted. Measured live otherwise.
   */
  seconds?: number;
  /** The user's message, drawn as a bubble. Only the demo draws one by default. */
  prompt?: string;
  /** The reply, shown once thinking ends. */
  answer?: ReactNode;
  /** Override any built-in string, e.g. for translation. */
  labels?: Partial<AIReasoningMessages>;
  /** Classes merged onto the root. */
  className?: string;
}

const FOLD_DELAY = 900;
const WORDS = /(\s+)/;
const WWW = /^www\./;

/** A demo step also says how long it plays for, in ms. */
type DemoStep = ReasoningStep & { duration: number };

const DEMO_PROMPT =
  "Is it cheaper to fly Seoul to Bangkok midweek, or is that a myth?";

const DEMO_STEPS: DemoStep[] = [
  {
    id: "t1",
    kind: "thought",
    text: "The claim usually comes from US domestic routes. Seoul to Bangkok is a leisure route with a lot of low-cost carriers, so demand may peak on different days. I should look at actual fares across a month rather than trust the rule.",
    duration: 2600,
  },
  {
    id: "s1",
    kind: "search",
    text: "ICN to BKK fares by day of week",
    sources: [
      {
        url: "https://www.skyscanner.net/routes/icn/bkk",
        title: "Skyscanner",
      },
      { url: "https://www.google.com/travel/flights", title: "Google Flights" },
      { url: "https://www.kayak.com/flight-routes/ICN-BKK", title: "Kayak" },
    ],
    duration: 1500,
  },
  {
    id: "t2",
    kind: "thought",
    text: "Google's price graph shows Tuesday and Wednesday departures about 12% under Friday and Sunday for the next eight weeks. The gap is bigger on full-service carriers than on Jeju Air or T'way.",
    duration: 2400,
  },
  {
    id: "r1",
    kind: "read",
    text: "kayak.com, best time to book ICN–BKK",
    duration: 1200,
  },
  {
    id: "t3",
    kind: "thought",
    text: "Kayak agrees on the weekday and adds that the cheapest month is May. So it is real here, but small, and the return day matters as much as the outbound one.",
    duration: 2200,
  },
];

const DEMO_ANSWER =
  "It's real on this route, but modest. Leaving on a Tuesday or Wednesday is about 12% cheaper than a Friday over the next two months, mostly on Korean Air and Thai. Low-cost carriers barely change by day. Pick a midweek return too, since that is where most of the saving is.";

const domainOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(WWW, "");
  } catch {
    return url;
  }
};

/** A tint per site, from its name, so the same site keeps its colour. */
const TINTS = [
  "from-teal-400 to-teal-600",
  "from-sky-400 to-blue-600",
  "from-orange-400 to-orange-600",
  "from-violet-400 to-violet-600",
  "from-rose-400 to-rose-600",
];
const tintOf = (domain: string) =>
  TINTS[
    [...domain].reduce((sum, c) => sum + c.charCodeAt(0), 0) % TINTS.length
  ];

/** Plays the demo steps, revealing the live thought a few words at a time. */
function usePlayback(active: boolean) {
  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!active || index >= DEMO_STEPS.length) return;
    const step = DEMO_STEPS[index];
    const start = performance.now();
    let frame = 0;
    const tick = () => {
      const t = Math.min(1, (performance.now() - start) / step.duration);
      setProgress(t);
      if (t < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setIndex((i) => i + 1);
        setProgress(0);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, index]);

  // The demo runs again after a pause, so a page that sits open keeps showing it.
  useEffect(() => {
    if (!active || index < DEMO_STEPS.length) return;
    const replay = setTimeout(() => {
      setIndex(0);
      setProgress(0);
    }, 4200);
    return () => clearTimeout(replay);
  }, [active, index]);

  const steps = DEMO_STEPS.slice(0, index + 1).map((step, i) => {
    if (i < index || step.kind !== "thought") return step;
    const words = step.text.split(WORDS);
    return {
      ...step,
      text: words.slice(0, Math.ceil(words.length * progress)).join(""),
    };
  });
  return { steps, streaming: index < DEMO_STEPS.length };
}

/** Seconds spent thinking, counted live while `streaming`. */
function useSeconds(streaming: boolean, given?: number) {
  const started = useRef<number | null>(streaming ? performance.now() : null);
  const [now, setNow] = useState(0);
  const [frozen, setFrozen] = useState<number | undefined>(given);

  useEffect(() => {
    if (!streaming) {
      if (started.current !== null) {
        setFrozen((performance.now() - started.current) / 1000);
        started.current = null;
      }
      return;
    }
    started.current ??= performance.now();
    setFrozen(undefined);
    const tick = setInterval(() => setNow(performance.now()), 200);
    return () => clearInterval(tick);
  }, [streaming]);

  if (streaming && started.current !== null) {
    return Math.max(0, (now - started.current) / 1000);
  }
  return frozen;
}

/** Folds the chain a beat after thinking ends; stays open while it runs. */
function useFold(streaming: boolean) {
  const [doneAtMount] = useState(!streaming);
  const [open, setOpen] = useState(streaming);
  const [answered, setAnswered] = useState(!streaming);

  useEffect(() => {
    if (streaming) {
      setOpen(true);
      setAnswered(false);
      return;
    }
    if (answered) return;
    const fold = setTimeout(() => {
      setOpen(false);
      setAnswered(true);
    }, FOLD_DELAY);
    return () => clearTimeout(fold);
  }, [streaming, answered]);

  return { doneAtMount, open, setOpen, answered };
}

export function AIReasoning({
  steps: stepsProp,
  streaming: streamingProp = false,
  seconds: secondsProp,
  prompt,
  answer,
  labels,
  className,
}: AIReasoningProps) {
  const t = useMessages("aiReasoning", aiReasoningMessages, labels);
  const reduce = useReducedMotion() ?? false;
  const baseId = useId();
  const bodyId = `${baseId}-body`;

  const isDemo = stepsProp === undefined;
  const demo = usePlayback(isDemo);
  const steps = stepsProp ?? demo.steps;
  const streaming = isDemo ? demo.streaming : streamingProp;
  const seconds = useSeconds(streaming, secondsProp);
  const { doneAtMount, open, setOpen, answered } = useFold(streaming);
  const shownPrompt = prompt ?? (isDemo ? DEMO_PROMPT : undefined);
  const shownAnswer = answer ?? (isDemo ? DEMO_ANSWER : undefined);

  const lookups = steps.filter((step) => step.kind !== "thought").length;
  const secs =
    seconds === undefined ? undefined : Math.max(1, Math.round(seconds));
  const summary =
    secs === undefined ? t("thought") : t("thoughtFor", { seconds: secs });
  const expanded = streaming || open;

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn("flex w-full max-w-md flex-col gap-4", className)}
        data-state={streaming ? "streaming" : "done"}
      >
        {shownPrompt ? (
          <p className="max-w-[85%] self-end text-pretty rounded-2xl rounded-br-md bg-muted px-3.5 py-2 text-[14px] text-foreground leading-snug">
            {shownPrompt}
          </p>
        ) : null}

        <div>
          {streaming ? (
            <div className="flex h-7 items-center gap-2 text-[13px] text-foreground">
              <Glyph reduce={reduce} streaming />
              <TextShimmer className="font-medium" duration={1.6}>
                {t("thinking")}
              </TextShimmer>
              {seconds === undefined ? null : (
                <span className="font-mono text-[11.5px] text-muted-foreground tabular-nums">
                  {Math.floor(seconds)}s
                </span>
              )}
            </div>
          ) : (
            <button
              aria-controls={bodyId}
              aria-expanded={expanded}
              className="group flex h-7 items-center gap-2 rounded-md text-[13px] text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => setOpen(!expanded)}
              type="button"
            >
              <Glyph reduce={reduce} streaming={false} />
              <span className="font-medium">{summary}</span>
              {lookups > 0 ? (
                <span>
                  ·{" "}
                  {t(lookups === 1 ? "lookupOne" : "lookupOther", {
                    count: lookups,
                  })}
                </span>
              ) : null}
              <ChevronRight
                aria-hidden="true"
                className={cn(
                  "size-3.5 transition-transform duration-200",
                  expanded && "rotate-90",
                )}
              />
            </button>
          )}

          <AgentDisclosure id={bodyId} open={expanded && steps.length > 0}>
            <ol className="pt-2">
              {steps.map((step, index) => (
                <Step
                  isLast={index === steps.length - 1}
                  key={step.id}
                  live={streaming && index === steps.length - 1}
                  reduce={reduce}
                  step={step}
                  still={doneAtMount}
                  t={t}
                />
              ))}
            </ol>
          </AgentDisclosure>
        </div>

        <AnimatePresence>
          {answered && shownAnswer ? (
            <motion.div
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              className="text-pretty text-[15px] text-foreground/90 leading-7"
              initial={
                doneAtMount
                  ? false
                  : { opacity: 0, y: 4, filter: "blur(4px)" }
              }
              transition={{ duration: 0.4, ease: EASE_OUT, delay: 0.1 }}
            >
              {shownAnswer}
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Outside the live region: the ticking count must not be announced. */}
        <p className="sr-only" role="status">
          {streaming ? t("thinking") : summary}
        </p>
      </div>
    </MotionConfig>
  );
}

const VERBS = {
  search: ["searched", "searching"],
  read: ["read", "reading"],
} as const;

const SPARK =
  "M8 0C8.5 4.4 11.6 7.5 16 8C11.6 8.5 8.5 11.6 8 16C7.5 11.6 4.4 8.5 0 8C4.4 7.5 7.5 4.4 8 0Z";

/**
 * A four-point spark. While thinking it turns a quarter at a time, lit to the
 * theme accent, with a small spark that winks beside it. Done, it rests grey.
 */
function Glyph({ streaming, reduce }: { streaming: boolean; reduce: boolean }) {
  const id = useId().replace(/:/g, "");
  const turning = streaming && !reduce;

  return (
    <span
      aria-hidden="true"
      className="relative flex size-5 items-center justify-center"
    >
      <motion.svg
        aria-hidden="true"
        animate={
          turning
            ? { rotate: [0, 45, 90], scale: [1, 0.8, 1] }
            : { rotate: 0, scale: 1 }
        }
        className="size-[15px]"
        transition={
          turning
            ? {
                duration: 0.7,
                ease: EASE_IN_OUT,
                repeat: Number.POSITIVE_INFINITY,
                repeatDelay: 0.45,
              }
            : { duration: 0.3, ease: EASE_OUT }
        }
        viewBox="0 0 16 16"
      >
        <defs>
          <linearGradient id={id} x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" />
            <stop offset="100%" stopColor="var(--accent)" />
          </linearGradient>
        </defs>
        <path className="fill-foreground/25" d={SPARK} />
        <path
          className="transition-opacity duration-300"
          d={SPARK}
          fill={`url(#${id})`}
          opacity={streaming ? 1 : 0}
        />
      </motion.svg>
      {turning ? (
        <motion.svg
          animate={{
            opacity: [0, 1, 0],
            scale: [0.4, 1, 0.4],
          }}
          aria-hidden="true"
          className="absolute top-0 right-0 size-1.5 text-accent"
          transition={{
            duration: 1.15,
            ease: "easeInOut",
            repeat: Number.POSITIVE_INFINITY,
            delay: 0.35,
          }}
          viewBox="0 0 16 16"
        >
          <path d={SPARK} fill="currentColor" />
        </motion.svg>
      ) : null}
    </span>
  );
}

function StepNode({
  kind,
  live,
  reduce,
}: {
  kind: ReasoningStep["kind"];
  live: boolean;
  reduce: boolean;
}) {
  const Icon = kind === "search" ? Search : FileText;
  return (
    <span className="relative flex h-6 w-5 shrink-0 items-center justify-center">
      {live && !reduce ? <Orbit /> : null}
      {kind === "thought" ? (
        <span
          className={cn(
            "relative size-[7px] rounded-full transition-colors duration-300",
            live ? "bg-accent" : "bg-foreground/25",
          )}
        />
      ) : (
        <Icon
          aria-hidden="true"
          className={cn(
            "relative transition-[color,width,height] duration-300",
            live ? "size-3 text-accent" : "size-3.5 text-muted-foreground",
          )}
        />
      )}
    </span>
  );
}

/** An accent comet that circles the live step. */
function Orbit() {
  return (
    <motion.span
      animate={{ rotate: 360 }}
      aria-hidden="true"
      className="absolute top-1/2 left-1/2 -mt-[9px] -ml-[9px] size-[18px] rounded-full bg-[conic-gradient(from_0deg,transparent_0deg,var(--accent)_330deg,transparent_331deg)] opacity-40 [mask:radial-gradient(circle,transparent_7px,#000_7.5px)]"
      transition={{
        duration: 0.9,
        ease: "linear",
        repeat: Number.POSITIVE_INFINITY,
      }}
    />
  );
}

function SourceChips({
  sources,
  still,
}: {
  sources: ReasoningSource[];
  still: boolean;
}) {
  return (
    <div className="mt-1.5 flex flex-wrap gap-1.5">
      {sources.map((source, i) => {
        const domain = domainOf(source.url);
        return (
          <motion.a
            animate={{ opacity: 1, y: 0 }}
            className="flex h-6 items-center gap-1.5 rounded-full bg-card pr-2.5 pl-1 text-[12px] text-muted-foreground ring-1 ring-border transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            href={source.url}
            initial={still ? false : { opacity: 0, y: 3 }}
            key={source.url}
            rel="noopener noreferrer"
            target="_blank"
            transition={{ duration: 0.25, ease: EASE_OUT, delay: i * 0.05 }}
          >
            <span
              aria-hidden="true"
              className={cn(
                "flex size-4 items-center justify-center rounded-full bg-gradient-to-b font-semibold text-[9px] text-white uppercase",
                tintOf(domain),
              )}
            >
              {domain[0]}
            </span>
            {source.title ?? domain}
          </motion.a>
        );
      })}
    </div>
  );
}

function Step({
  step,
  live,
  isLast,
  still,
  reduce,
  t,
}: {
  step: ReasoningStep;
  live: boolean;
  isLast: boolean;
  still: boolean;
  reduce: boolean;
  t: Translate;
}) {
  return (
    <motion.li
      animate={{ opacity: 1, y: 0 }}
      className="relative flex list-none gap-3 pb-3 last:pb-1"
      data-kind={step.kind}
      data-state={live ? "live" : "done"}
      initial={still ? false : { opacity: 0, y: 4 }}
      transition={{ duration: 0.25, ease: EASE_OUT }}
    >
      {/* The thread between steps. It draws down from the node above. */}
      {isLast ? null : (
        <motion.span
          animate={{ scaleY: 1 }}
          aria-hidden="true"
          className="absolute top-[22px] bottom-0 left-[9.5px] w-px origin-top bg-gradient-to-b from-border-strong to-transparent"
          initial={still ? false : { scaleY: 0 }}
          transition={{ duration: 0.35, ease: EASE_OUT }}
        />
      )}
      <StepNode kind={step.kind} live={live} reduce={reduce} />
      <div className="min-w-0 flex-1 pt-[2px]">
        {step.kind === "thought" ? (
          <p
            className={cn(
              "text-pretty text-[13.5px] leading-[22px] transition-colors duration-500",
              live ? "text-foreground/80" : "text-muted-foreground",
            )}
          >
            {step.text}
          </p>
        ) : (
          <p className="flex min-w-0 items-baseline gap-2 text-[13px] leading-[22px]">
            <span
              className={cn(
                "shrink-0 transition-colors duration-300",
                live ? "text-foreground" : "text-foreground/70",
              )}
            >
              {t(VERBS[step.kind][live ? 1 : 0])}
            </span>
            <span className="min-w-0 truncate">
              {live ? (
                <TextShimmer duration={1.6}>{step.text}</TextShimmer>
              ) : (
                step.text
              )}
            </span>
          </p>
        )}
        {step.sources && step.sources.length > 0 && !live ? (
          <SourceChips sources={step.sources} still={still} />
        ) : null}
      </div>
    </motion.li>
  );
}
