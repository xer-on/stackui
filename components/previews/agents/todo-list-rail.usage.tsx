"use client";

import { useState } from "react";
import { PlanRail, type PlanStep } from "@/components/agents/todo-list-rail";

const PLAN: PlanStep[] = [
  {
    id: "read",
    title: "Read the project structure",
    detail: "src/, lib/, tests/",
    status: "pending",
  },
  { id: "find", title: "Find the failing checkout tests", status: "pending" },
  { id: "patch", title: "Patch the discount rounding", status: "pending" },
  { id: "verify", title: "Run the suite again", status: "pending" },
];

export function PlanRailUsage() {
  const [steps, setSteps] = useState(PLAN);

  // Stands in for your agent: finish the live step, then start the next one.
  // Your own code moves a step to running when it begins it, and to done or
  // error when it ends.
  function advance() {
    setSteps((current) => {
      const live = current.findIndex((step) => step.status === "running");
      const start = current.findIndex((step) => step.status === "pending");
      if (live === -1 && start === -1) return current;

      return current.map((step, index): PlanStep => {
        if (index === live) return { ...step, status: "done" };
        if (index === start && (live === -1 || start === live + 1)) {
          return { ...step, status: "running" };
        }
        return step;
      });
    });
  }

  return (
    <div className="flex w-full max-w-lg flex-col items-start gap-3">
      <PlanRail steps={steps} title="Implementation plan" />
      <button
        type="button"
        onClick={advance}
        className="rounded-full border border-border px-3 py-1.5 text-xs font-medium text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
      >
        Next step
      </button>
    </div>
  );
}
