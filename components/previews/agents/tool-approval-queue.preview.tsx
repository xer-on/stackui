"use client";

import { RotateCcw } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  type ToolApprovalCall,
  type ToolApprovalDecision,
  ToolApprovalQueue,
} from "@/components/agents/tool-approval-queue";

const CALLS: ToolApprovalCall[] = [
  {
    id: "search",
    tool: "grep",
    title: "Search the component catalog",
    input: { pattern: 'slug: "tooltip"' },
    state: "output-available",
    output: [
      "components/motion/tooltip.tsx:1",
      "lib/registry.ts:1187",
      "components/previews/motion/tooltip.preview.tsx:1",
    ],
  },
  {
    id: "tests",
    tool: "bash",
    title: "Run the accessibility suite",
    input: "bun test tests/a11y.test.tsx",
    reason:
      "The approval card changed, so the suite needs a rerun before the commit.",
    state: "approval-requested",
    output: ["PASS tests/a11y.test.tsx", "Ran 14 tests across 1 file"],
  },
  {
    id: "delete",
    tool: "delete_file",
    title: "Delete the legacy fixture",
    input: { path: "tests/fixtures/legacy-tool.json" },
    reason: "Nothing reads it after the snapshot rewrite.",
    destructive: true,
    state: "approval-requested",
    output: ["Removed 1 file"],
  },
];

export function ToolApprovalQueuePreview() {
  const [calls, setCalls] = useState<ToolApprovalCall[]>(CALLS);
  const [run, setRun] = useState(0);
  const timers = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const respond = ({
    id,
    decision,
  }: {
    id: string;
    decision: ToolApprovalDecision;
  }) => {
    clearTimers();
    setCalls((current) =>
      current.map((call) =>
        call.id === id
          ? {
              ...call,
              state: decision === "allow" ? "approval-responded" : "output-denied",
            }
          : call,
      ),
    );
    if (decision === "deny") return;
    timers.current.push(
      window.setTimeout(
        () =>
          setCalls((current) =>
            current.map((call) =>
              call.id === id ? { ...call, state: "output-available" } : call,
            ),
          ),
        900,
      ),
    );
  };

  const replay = () => {
    clearTimers();
    setCalls(CALLS);
    setRun((value) => value + 1);
  };

  return (
    <div className="relative h-[380px] w-full max-w-lg">
      <ToolApprovalQueue
        calls={calls}
        key={run}
        onRespond={respond}
        className="max-w-md"
      />
      <button
        className="absolute bottom-0 left-0 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-medium text-muted-foreground text-xs outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        onClick={replay}
        type="button"
      >
        <RotateCcw className="size-3" />
        Replay
      </button>
    </div>
  );
}
