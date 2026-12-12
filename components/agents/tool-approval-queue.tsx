"use client";

import {
  Check,
  ChevronRight,
  CircleAlert,
  FilePen,
  Globe,
  LoaderCircle,
  Send,
  SquareTerminal,
  Wrench,
  X,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { AgentDisclosure } from "@/components/agents/agent-disclosure";
import { EASE_OUT, EASE_OUT_CSS } from "@/lib/ease";
import { useMessages } from "@/lib/i18n";
import {
  capturePointer,
  releasePointer,
  TOUCH_GESTURE_CLASS,
} from "@/lib/touch";
import { cn } from "@/lib/utils";

export const toolApprovalQueueMessages = {
  waiting: "{current} of {total} waiting",
  allow: "Allow",
  holdHint: "Press and hold to confirm",
  deny: "Deny",
  remember: "Don't ask again for {tool}",
  asksEveryTime: "Asks every time",
  destructive: "Destructive",
  running: "Running",
  ran: "Ran",
  edited: "Edited",
  fetched: "Fetched",
  sent: "Sent",
  used: "Used",
  denied: "Denied",
  failed: "Failed",
};

export type ToolApprovalQueueMessages = typeof toolApprovalQueueMessages;

/** Where a call is in the approval lifecycle. */
export type ToolApprovalCallState =
  | "approval-requested"
  | "approval-responded"
  | "output-available"
  | "output-denied"
  | "output-error";

/** What the user decided about a call. */
export type ToolApprovalDecision = "allow" | "deny";

export interface ToolApprovalCall {
  /** Unique id, handed back through `onRespond`. */
  id: string;
  /** Tool name, e.g. `bash` or `write_file`. Picks the icon and the trace verb. */
  tool: string;
  /** Short description of the call, used as the card heading. */
  title: string;
  /** Shell command shown as a code line, or arguments shown as a key/value grid. */
  input?: string | Record<string, string | number | boolean>;
  /** Why the agent wants to run it, shown under the heading. */
  reason?: string;
  /** Needs a held Allow and is never remembered. Default: false */
  destructive?: boolean;
  /** Lifecycle position; only `approval-requested` calls ask for a decision. */
  state: ToolApprovalCallState;
  /** Tool output, revealed under the trace line once the call has run. */
  output?: string[];
  /** Replaces the tool icon. */
  icon?: ReactNode;
}

export interface ToolApprovalQueueProps {
  /** Calls to review, in order. Decided ones stack above the pending card. */
  calls: ToolApprovalCall[];
  /** Called when the current card is allowed or denied. */
  onRespond?: (response: {
    id: string;
    decision: ToolApprovalDecision;
    remember: boolean;
  }) => void;
  /** Overrides the English defaults. */
  labels?: Partial<ToolApprovalQueueMessages>;
  /** Extra classes for the queue. */
  className?: string;
}

/** How long the Allow button has to be held for a destructive call. */
const HOLD_MS = 900;

type Translate = (
  key: keyof ToolApprovalQueueMessages,
  values?: Record<string, string | number>,
) => string;

const TERMINAL_TOOL = /bash|shell|terminal|exec|command/;
const FILE_TOOL = /write|edit|file|patch/;
const WEB_TOOL = /fetch|web|browse|search|http/;
const SEND_TOOL = /mail|send|message|post/;

function toolKind(tool: string) {
  const name = tool.toLowerCase();
  if (TERMINAL_TOOL.test(name)) return "terminal";
  if (FILE_TOOL.test(name)) return "file";
  if (WEB_TOOL.test(name)) return "web";
  if (SEND_TOOL.test(name)) return "send";
  return "other";
}

const TOOL_ICONS = {
  terminal: SquareTerminal,
  file: FilePen,
  web: Globe,
  send: Send,
  other: Wrench,
};

const DONE_VERBS: Record<
  ReturnType<typeof toolKind>,
  keyof ToolApprovalQueueMessages
> = {
  terminal: "ran",
  file: "edited",
  web: "fetched",
  send: "sent",
  other: "used",
};

function inputSummary(input: ToolApprovalCall["input"]) {
  if (!input) return "";
  if (typeof input === "string") return input;
  const [first] = Object.values(input);
  return first === undefined ? "" : String(first);
}

function verbOf(call: ToolApprovalCall, t: Translate) {
  switch (call.state) {
    case "approval-responded":
      return t("running");
    case "output-denied":
      return t("denied");
    case "output-error":
      return t("failed");
    default:
      return t(DONE_VERBS[toolKind(call.tool)]);
  }
}

function ToolIcon({ call }: { call: ToolApprovalCall }) {
  const Icon = TOOL_ICONS[toolKind(call.tool)];
  return call.icon ?? <Icon aria-hidden="true" className="size-4" />;
}

/**
 * An approval queue: the call under review sits in a card, and every decided
 * call folds into a trace line above it, so the conversation keeps its history
 * without a wall of resolved cards. Destructive calls need a held Allow and
 * are never remembered.
 */
export function ToolApprovalQueue({
  calls,
  onRespond,
  labels,
  className,
}: ToolApprovalQueueProps) {
  const reduce = useReducedMotion() ?? false;
  const t = useMessages("toolApprovalQueue", toolApprovalQueueMessages, labels);
  const root = useRef<HTMLDivElement>(null);
  // A decision unmounts the focused card; the next one takes focus instead of
  // letting it fall back to the page.
  const keepFocus = useRef(false);

  const pending = calls.filter((call) => call.state === "approval-requested");
  const current = pending[0];
  const decided = calls.filter((call) => call.state !== "approval-requested");
  // Calls decided before the list mounted sit still rather than folding in.
  const [still] = useState(() => new Set(decided.map((call) => call.id)));

  const currentId = current?.id;
  useEffect(() => {
    if (!(currentId && keepFocus.current)) return;
    keepFocus.current = false;
    const active = document.activeElement;
    if (active && active !== document.body && !root.current?.contains(active)) {
      return;
    }
    root.current
      ?.querySelector<HTMLElement>("[data-approval-card]")
      ?.focus();
  }, [currentId]);

  const respond = (
    call: ToolApprovalCall,
    decision: ToolApprovalDecision,
    remember: boolean,
  ) => {
    keepFocus.current =
      root.current?.contains(document.activeElement) ?? false;
    onRespond?.({ id: call.id, decision, remember });
  };

  return (
    <div ref={root} className={cn("w-full max-w-md", className)}>
      <div className="rounded-2xl bg-muted/40 p-1.5">
        {decided.length > 0 ? (
          <div className="px-2.5 pt-1 pb-1.5">
            {decided.map((call) => (
              <motion.div
                key={call.id}
                animate={{ opacity: 1 }}
                initial={still.has(call.id) ? false : { opacity: 0 }}
                transition={{ duration: reduce ? 0 : 0.24, ease: EASE_OUT }}
              >
                <TraceLine call={call} reduce={reduce} t={t} />
              </motion.div>
            ))}
          </div>
        ) : null}
        <AnimatePresence initial={false} mode="popLayout">
          {current ? (
            <motion.div
              key={current.id}
              animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
              transition={{ duration: 0.22, ease: EASE_OUT }}
            >
              {pending.length > 1 ? (
                <p className="px-2.5 pb-1.5 text-muted-foreground text-xs tabular-nums">
                  {t("waiting", { current: 1, total: pending.length })}
                </p>
              ) : null}
              <ApprovalCard
                call={current}
                onRespond={(decision, remember) =>
                  respond(current, decision, remember)
                }
                reduce={reduce}
                t={t}
              />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}

function ApprovalCard({
  call,
  onRespond,
  reduce,
  t,
}: {
  call: ToolApprovalCall;
  onRespond: (decision: ToolApprovalDecision, remember: boolean) => void;
  reduce: boolean;
  t: Translate;
}) {
  const titleId = useId();
  const alwaysId = useId();
  const [always, setAlways] = useState(false);

  return (
    <section
      aria-labelledby={titleId}
      className="rounded-xl bg-background p-3 outline-none"
      data-approval-card=""
      tabIndex={-1}
    >
      <header className="mb-2.5 flex items-center gap-2">
        <span
          className={cn(
            "flex size-4 shrink-0 items-center justify-center",
            call.destructive ? "text-destructive" : "text-muted-foreground",
          )}
        >
          <ToolIcon call={call} />
        </span>
        <h2 className="font-medium text-foreground text-sm" id={titleId}>
          {call.title}
        </h2>
        <span className="font-mono text-muted-foreground text-xs">
          {call.tool}
        </span>
        {call.destructive ? (
          <span className="ml-auto rounded-full bg-destructive/10 px-2 py-0.5 font-medium text-[11px] text-destructive">
            {t("destructive")}
          </span>
        ) : null}
      </header>
      <ToolInput input={call.input} />
      {call.reason ? (
        <p className="mt-2 text-muted-foreground text-xs leading-relaxed">
          {call.reason}
        </p>
      ) : null}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {call.destructive ? (
          <span className="text-muted-foreground text-xs">
            {t("asksEveryTime")}
          </span>
        ) : (
          <label
            className="flex cursor-pointer select-none items-center gap-2 text-muted-foreground text-xs"
            htmlFor={alwaysId}
          >
            <input
              checked={always}
              className="peer sr-only"
              id={alwaysId}
              onChange={(event) => setAlways(event.target.checked)}
              type="checkbox"
            />
            <span
              aria-hidden="true"
              className="flex size-4 items-center justify-center rounded-[5px] border border-border bg-background transition-colors peer-checked:border-primary peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2"
            >
              <svg
                aria-hidden="true"
                className="size-3 text-primary-foreground"
                fill="none"
                viewBox="0 0 12 12"
              >
                <path
                  d="M2.5 6.2 5 8.5l4.5-5"
                  pathLength={1}
                  stroke="currentColor"
                  strokeDasharray={1}
                  strokeDashoffset={always ? 0 : 1}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.6}
                  style={{
                    transition: `stroke-dashoffset ${always ? 200 : 100}ms ${EASE_OUT_CSS}`,
                  }}
                />
              </svg>
            </span>
            {t("remember", { tool: call.tool })}
          </label>
        )}
        <div className="ml-auto flex items-center gap-1.5">
          <button
            className="h-8 rounded-full px-3.5 text-muted-foreground text-sm outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            onClick={() => onRespond("deny", false)}
            type="button"
          >
            {t("deny")}
          </button>
          {call.destructive ? (
            <HoldToAllow
              label={t("allow")}
              onConfirm={() => onRespond("allow", false)}
              reduce={reduce}
              t={t}
            />
          ) : (
            <button
              className="h-8 rounded-full bg-primary px-4 font-medium text-primary-foreground text-sm outline-none transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              onClick={() => onRespond("allow", always)}
              type="button"
            >
              {t("allow")}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

function ToolInput({ input }: { input: ToolApprovalCall["input"] }) {
  if (!input) return null;
  if (typeof input === "string") {
    return (
      <pre className="overflow-x-auto rounded-lg bg-muted/60 px-2.5 py-2 font-mono text-foreground text-xs leading-5">
        <span className="select-none text-muted-foreground">$ </span>
        {input}
      </pre>
    );
  }
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 rounded-lg bg-muted/60 px-2.5 py-2 text-xs">
      {Object.entries(input).map(([key, value]) => (
        <div className="contents" key={key}>
          <dt className="font-mono text-muted-foreground">{key}</dt>
          <dd className="truncate font-mono text-foreground">
            {String(value)}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * Allow for a destructive call. The fill wipes across while the button is held
 * and runs back when it is let go early, so a slip never confirms.
 */
function HoldToAllow({
  label,
  onConfirm,
  reduce,
  t,
}: {
  label: string;
  onConfirm: () => void;
  reduce: boolean;
  t: Translate;
}) {
  const timer = useRef<number | null>(null);
  const [holding, setHolding] = useState(false);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  const stop = () => {
    setHolding(false);
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
  };

  const start = () => {
    if (timer.current !== null) return;
    setHolding(true);
    timer.current = window.setTimeout(() => {
      timer.current = null;
      setHolding(false);
      onConfirm();
    }, HOLD_MS);
  };

  return (
    <button
      aria-label={`${label}. ${t("holdHint")}`}
      className={cn(
        "relative h-8 overflow-hidden rounded-full bg-destructive/10 px-4 font-medium text-destructive text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        TOUCH_GESTURE_CLASS,
      )}
      onBlur={stop}
      onContextMenu={(event) => event.preventDefault()}
      onKeyDown={(event) => {
        if ((event.key === " " || event.key === "Enter") && !event.repeat) {
          event.preventDefault();
          start();
        }
      }}
      onKeyUp={(event) => {
        if (event.key === " " || event.key === "Enter") {
          event.preventDefault();
          stop();
        }
      }}
      onPointerCancel={stop}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        start();
        capturePointer(event.currentTarget, event.pointerId);
      }}
      onPointerLeave={(event) => {
        // WebKit fires leave repeatedly for a touch that never moved.
        if (event.pointerType !== "touch") stop();
      }}
      onPointerUp={(event) => {
        releasePointer(event.currentTarget, event.pointerId);
        stop();
      }}
      type="button"
    >
      {label}
      {/* shortcut: a clip-path wipe instead of a scaled fill, so a copy of the
          label can invert in place under the fill; swap to a transform fill if
          the label ever stops being duplicated. */}
      <span
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-center bg-destructive text-destructive-foreground"
        style={{
          clipPath: holding ? "inset(0 0 0 0)" : "inset(0 100% 0 0)",
          transition: holding
            ? `clip-path ${HOLD_MS}ms linear`
            : reduce
              ? "none"
              : `clip-path 200ms ${EASE_OUT_CSS}`,
        }}
      >
        {label}
      </span>
    </button>
  );
}

function StatusIcon({
  state,
  reduce,
}: {
  state: ToolApprovalCallState;
  reduce: boolean;
}) {
  if (state === "approval-responded") {
    return (
      <LoaderCircle
        aria-hidden="true"
        className={cn("size-3.5 text-muted-foreground", !reduce && "animate-spin")}
      />
    );
  }
  if (state === "output-available") {
    return <Check aria-hidden="true" className="size-3.5 text-success" />;
  }
  if (state === "output-error") {
    return (
      <CircleAlert aria-hidden="true" className="size-3.5 text-destructive" />
    );
  }
  return <X aria-hidden="true" className="size-3.5 text-muted-foreground" />;
}

/**
 * A decided call, folded to one line. Running calls show their output as it
 * streams; finished ones open it on click.
 */
function TraceLine({
  call,
  reduce,
  t,
}: {
  call: ToolApprovalCall;
  reduce: boolean;
  t: Translate;
}) {
  const running = call.state === "approval-responded";
  const denied = call.state === "output-denied";
  const hasOutput = Boolean(call.output?.length) && !denied;
  const [open, setOpen] = useState(false);
  const outputId = useId();
  const showOutput = hasOutput && (running || open);

  return (
    <div>
      <button
        aria-controls={hasOutput ? outputId : undefined}
        aria-expanded={hasOutput ? showOutput : undefined}
        className="group/line flex w-full items-center gap-2.5 rounded-md py-1.5 text-left text-[13px] leading-5 outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default"
        disabled={!hasOutput || running}
        onClick={() => setOpen((value) => !value)}
        type="button"
      >
        <span className="flex size-4 shrink-0 items-center justify-center">
          <StatusIcon reduce={reduce} state={call.state} />
        </span>
        <span
          className={cn(
            "shrink-0",
            denied ? "text-muted-foreground" : "text-foreground",
          )}
        >
          {verbOf(call, t)}
        </span>
        <code
          className={cn(
            "min-w-0 truncate font-mono text-[12.5px]",
            denied
              ? "text-muted-foreground line-through"
              : "text-foreground",
          )}
        >
          {inputSummary(call.input)}
        </code>
        {hasOutput && !running ? (
          <ChevronRight
            aria-hidden="true"
            className={cn(
              "ml-auto size-3.5 shrink-0 text-muted-foreground transition-transform duration-200 ease-out group-hover/line:text-foreground",
              open && "rotate-90",
            )}
          />
        ) : null}
      </button>
      <AgentDisclosure className="mb-1.5 ml-6.5" open={showOutput}>
        <pre
          className="overflow-x-auto rounded-lg bg-muted/60 px-3 py-2 font-mono text-muted-foreground text-xs leading-5"
          id={outputId}
        >
          {call.output?.join("\n")}
        </pre>
      </AgentDisclosure>
    </div>
  );
}
