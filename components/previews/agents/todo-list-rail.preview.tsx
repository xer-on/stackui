"use client";

import { RotateCcw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { PlanRail, type PlanStep } from "@/components/agents/todo-list-rail";

const PLAN = [
  { title: "Read the project structure", detail: "src/, lib/, tests/" },
  { title: "Find the failing checkout tests", detail: "3 failing in checkout.spec.ts" },
  { title: "Patch the discount rounding", detail: "lib/pricing.ts" },
  { title: "Run the suite again", detail: "142 passing" },
];

const DRAFT_TICKS = 2;
const TICKS_PER_STEP = 2;
const END_TICKS = DRAFT_TICKS + PLAN.length * TICKS_PER_STEP;
const TICK_MS = 600;
const RESTART_DELAY_MS = 1600;

function stepsAt(tick: number): PlanStep[] {
  return PLAN.map((step, index) => {
    const start = index * TICKS_PER_STEP;
    const status: PlanStep["status"] =
      tick >= start + TICKS_PER_STEP ? "done" : tick >= start ? "running" : "pending";

    return {
      id: `step-${index}`,
      title: step.title,
      // Only the live step carries its detail, so the timeline stays readable.
      detail: status === "running" ? step.detail : undefined,
      status,
    };
  });
}

function PlanRun({ onDone }: { onDone: () => void }) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const wait = tick >= END_TICKS ? RESTART_DELAY_MS : TICK_MS;
    const id = window.setTimeout(
      () => (tick >= END_TICKS ? onDone() : setTick((value) => value + 1)),
      wait,
    );
    return () => window.clearTimeout(id);
  }, [tick, onDone]);

  const drafted = tick >= DRAFT_TICKS;

  return (
    <PlanRail
      steps={drafted ? stepsAt(tick - DRAFT_TICKS) : []}
      drafting={!drafted}
      title="Implementation plan"
    />
  );
}

export function PlanRailPreview() {
  const [run, setRun] = useState(0);
  const replay = useCallback(() => setRun((value) => value + 1), []);

  return (
    <div className="relative h-[300px] w-full max-w-lg">
      <PlanRun key={run} onDone={replay} />
      <button
        type="button"
        onClick={replay}
        className="absolute bottom-0 left-0 inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-medium text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        <RotateCcw className="size-3" />
        Replay
      </button>
    </div>
  );
}
