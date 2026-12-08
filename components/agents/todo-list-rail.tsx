"use client";

import { Check, ChevronDown, ListChecks, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type ReactNode, useId } from "react";
import { ClipResizeFrame } from "@/components/agents/clip-resize-frame";
import { TextShimmer } from "@/components/motion/text-shimmer";
import { EASE_OUT, SPRING_SWAP } from "@/lib/ease";
import { useStatusOpen } from "@/lib/hooks/use-status-open";
import { formatNumber, useLocale, useMessages } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export type PlanStepStatus = "pending" | "running" | "done" | "error";

export interface PlanStep {
  /** Stable identity for the step, used as the list key. */
  id: string;
  /** What the step does, in one short line. */
  title: string;
  /** Extra line under the title, such as what the step is reading right now. */
  detail?: string;
  /** Where the step stands. Default: "pending" */
  status?: PlanStepStatus;
}

/** English defaults. Override per instance with `labels`, or app-wide with `LocaleProvider`. */
export const planRailMessages = {
  label: "Agent plan",
  title: "Plan",
  drafting: "Writing the plan",
  empty: "No steps yet",
  progress: "Step {step} of {total}",
  done: "Done · {count}/{total}",
  stopped: "Stopped",
  statusPending: "Pending",
  statusRunning: "Running",
  statusDone: "Done",
  statusError: "Error",
};

export type PlanRailMessages = typeof planRailMessages;

export interface PlanRailProps {
  /** Ordered steps, oldest first. The one marked running is the live step. */
  steps: PlanStep[];
  /** Header title. Default: the localized "Plan" */
  title?: ReactNode;
  /** Set while the plan is still being written, before any step starts. Default: false */
  drafting?: boolean;
  /** Whether the steps are shown, for controlled use. */
  open?: boolean;
  /** Whether the steps start open when uncontrolled. Default: true */
  defaultOpen?: boolean;
  /** Called with the new open state when the card opens or folds. */
  onOpenChange?: (open: boolean) => void;
  /** Folds the card once every step is done or stopped. Default: true */
  collapseOnFinish?: boolean;
  /** Override any built-in string. */
  labels?: Partial<PlanRailMessages>;
  /** Classes merged onto the root element. */
  className?: string;
}

const STATUS_MESSAGE: Record<PlanStepStatus, keyof PlanRailMessages> = {
  pending: "statusPending",
  running: "statusRunning",
  done: "statusDone",
  error: "statusError",
};

const TITLE_CLASS: Record<PlanStepStatus, string> = {
  pending: "text-muted-foreground/70",
  running: "text-foreground",
  done: "text-muted-foreground",
  error: "text-destructive",
};

/**
 * One bar per step, filled as the step starts. A stopped step fills in the
 * destructive colour.
 */
function PlanSegments({ steps }: { steps: PlanStep[] }) {
  const reduce = useReducedMotion() ?? false;

  return (
    <div aria-hidden="true" className="flex gap-1 px-1.5 pb-2.5">
      {steps.map((step) => {
        const status = step.status ?? "pending";
        return (
          <span
            key={step.id}
            className="h-1 min-w-0 flex-1 overflow-hidden rounded-full bg-border-strong"
          >
            <motion.span
              initial={false}
              animate={{ scaleX: status === "pending" ? 0 : 1 }}
              transition={reduce ? { duration: 0 } : { duration: 0.4, ease: EASE_OUT }}
              className={cn(
                "block h-full origin-left rounded-full rtl:origin-right",
                status === "error" ? "bg-destructive" : "bg-primary",
              )}
            />
          </span>
        );
      })}
    </div>
  );
}

/**
 * A numbered mark on the rail, with the rail continuing into the next step.
 */
function PlanRow({
  step,
  number,
  statusText,
  last,
}: {
  step: PlanStep;
  number: string;
  statusText: string;
  last: boolean;
}) {
  const reduce = useReducedMotion() ?? false;
  const status = step.status ?? "pending";

  return (
    <motion.li
      initial={reduce ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduce ? { duration: 0 } : { duration: 0.22, ease: EASE_OUT }}
      className="flex gap-2.5 px-1.5"
    >
      <div className="flex w-5 shrink-0 flex-col items-center">
        <span
          className={cn(
            "relative flex size-5 items-center justify-center rounded-full border text-[10px] font-medium tabular-nums",
            status === "pending" && "border-border-strong text-muted-foreground",
            status === "running" && "border-primary/40 text-foreground",
            status === "done" && "border-transparent bg-primary text-primary-foreground",
            status === "error" &&
              "border-destructive/30 bg-destructive/10 text-destructive",
          )}
        >
          {status === "done" ? (
            <Check aria-hidden="true" className="size-3" strokeWidth={3} />
          ) : status === "error" ? (
            <X aria-hidden="true" className="size-3" strokeWidth={3} />
          ) : (
            number
          )}
          {status === "running" ? (
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              className={cn("absolute inset-0 size-full", !reduce && "animate-spin")}
            >
              <circle
                cx="10"
                cy="10"
                r="9"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeDasharray="14 43"
                strokeLinecap="round"
                className="text-primary"
              />
            </svg>
          ) : null}
        </span>
        {last ? null : (
          <span
            aria-hidden="true"
            className={cn(
              "mt-1 w-px flex-1 rounded-full",
              status === "done" ? "bg-primary/40" : "bg-border-strong",
            )}
          />
        )}
      </div>
      <div className={cn("min-w-0 flex-1", last ? "pb-1.5" : "pb-3")}>
        <p className={cn("text-sm leading-5", TITLE_CLASS[status])}>
          <span className="sr-only">{statusText}: </span>
          {status === "running" ? (
            <TextShimmer>{step.title}</TextShimmer>
          ) : (
            step.title
          )}
        </p>
        {step.detail ? (
          <p className="mt-0.5 truncate text-xs leading-4 text-muted-foreground/70">
            {step.detail}
          </p>
        ) : null}
      </div>
    </motion.li>
  );
}

/**
 * An agent's plan as a numbered rail: a bar per step and a timeline that fills
 * as the work runs, folding away once every step is done. Pass the steps from
 * your agent, or stream them in while `drafting`.
 */
export function PlanRail({
  steps,
  title,
  drafting = false,
  open,
  defaultOpen = true,
  onOpenChange,
  collapseOnFinish = true,
  labels,
  className,
}: PlanRailProps) {
  const t = useMessages("planRail", planRailMessages, labels);
  const { locale } = useLocale();
  const reduce = useReducedMotion() ?? false;
  const triggerId = useId();
  const contentId = useId();

  const total = steps.length;
  const done = steps.filter((step) => (step.status ?? "pending") === "done").length;
  const stopped = steps.some((step) => step.status === "error");
  const finished =
    total > 0 &&
    steps.every((step) => step.status === "done" || step.status === "error");
  const active = steps.findIndex(
    (step) => (step.status ?? "pending") === "running" || (step.status ?? "pending") === "pending",
  );
  // Reopens when finished work gets a new step; folds once everything is done.
  const [currentOpen, setOpen] = useStatusOpen({
    status: finished,
    initialStatus: false,
    open,
    defaultOpen,
    onOpenChange,
    decide: (wasFinished, isFinished) => {
      if (wasFinished && !isFinished) return true;
      if (!wasFinished && isFinished && collapseOnFinish) return false;
      return undefined;
    },
  });

  const statusText =
    total === 0
      ? drafting
        ? t("drafting")
        : null
      : finished
        ? stopped
          ? t("stopped")
          : t("done", { count: done, total })
        : t("progress", { step: active + 1, total });

  const finishedTone = stopped ? "text-destructive" : "text-primary";

  return (
    // The card's bottom edge glides as steps arrive or the plan folds.
    <ClipResizeFrame
      role="region"
      aria-label={t("label")}
      className={cn("w-full", className)}
    >
      <button
        id={triggerId}
        type="button"
        aria-expanded={currentOpen}
        aria-controls={contentId}
        onClick={() => setOpen(!currentOpen)}
        className="group flex h-11 w-full items-center gap-2.5 rounded-2xl px-3.5 text-start outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ListChecks
          aria-hidden="true"
          className={cn(
            "size-4 shrink-0",
            finished ? finishedTone : "text-muted-foreground",
          )}
        />
        <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground/90">
          {title ?? t("title")}
        </span>
        {statusText ? (
          <span
            className={cn(
              "shrink-0 text-xs font-medium tabular-nums",
              finished ? finishedTone : "text-muted-foreground",
            )}
          >
            {statusText}
          </span>
        ) : null}
        <motion.span
          aria-hidden="true"
          animate={{ rotate: currentOpen ? 180 : 0 }}
          transition={reduce ? { duration: 0 } : SPRING_SWAP}
          className="text-muted-foreground/50 transition-colors group-hover:text-muted-foreground"
        >
          <ChevronDown className="size-3.5" />
        </motion.span>
      </button>

      <AnimatePresence initial={false} mode="popLayout">
        {currentOpen ? (
          <motion.div
            key="plan"
            id={contentId}
            role="region"
            aria-labelledby={triggerId}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.2, ease: EASE_OUT } }}
            exit={{ opacity: 0, transition: { duration: 0.14, ease: EASE_OUT } }}
            className="w-full"
          >
            {total === 0 ? (
              drafting ? null : (
                <p className="px-1.5 pb-2 text-xs text-muted-foreground">{t("empty")}</p>
              )
            ) : (
              <>
                <PlanSegments steps={steps} />
                <ol aria-live="polite" className="pb-1.5">
                  {steps.map((step, index) => {
                    const status = step.status ?? "pending";
                    return (
                      <PlanRow
                        key={step.id}
                        step={step}
                        last={index === total - 1}
                        number={formatNumber(index + 1, locale)}
                        statusText={t(STATUS_MESSAGE[status])}
                      />
                    );
                  })}
                </ol>
              </>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </ClipResizeFrame>
  );
}
