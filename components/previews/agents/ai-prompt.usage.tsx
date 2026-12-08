"use client";

import { Bug, FileText, ListChecks, ScanSearch } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  AIPrompt,
  type AiPromptCommand,
  type AiPromptModel,
  type AiPromptSubmission,
} from "@/components/agents/ai-prompt";

const MODELS: AiPromptModel[] = [
  {
    value: "gpt-5.2",
    label: "GPT-5.2",
    efforts: ["Low", "Medium", "High"],
  },
  {
    value: "claude-sonnet-4",
    label: "Claude Sonnet 4",
    efforts: ["Low", "Medium", "High", "Max"],
    defaultEffort: "Medium",
  },
];

const COMMANDS: AiPromptCommand[] = [
  { value: "review", label: "Review", description: "Check the open changes", icon: <ScanSearch /> },
  { value: "fix", label: "Fix", description: "Repair a failing test", icon: <Bug /> },
  { value: "plan", label: "Plan", description: "Break the task into steps", icon: <ListChecks /> },
  { value: "summarize", label: "Summarize", description: "Shorten the thread", icon: <FileText /> },
];

export function AiPromptUsage() {
  const timer = useRef<number | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [reply, setReply] = useState<string>();

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  // Swap the timeout for your model call. `submission` carries the model,
  // reasoning level, files and command, so nothing has to be read back.
  const submit = (prompt: string, submission: AiPromptSubmission) => {
    setReply(undefined);
    setLoading(true);
    timer.current = window.setTimeout(() => {
      setLoading(false);
      setReply(`${prompt} — sent to ${submission.model ?? "the default model"}`);
    }, 1200);
  };

  const stop = () => {
    if (timer.current) window.clearTimeout(timer.current);
    setLoading(false);
  };

  return (
    <div className="w-full max-w-xl">
      <AIPrompt
        models={MODELS}
        commands={COMMANDS}
        promo={{ text: "Files, a slash command and a model are optional.", action: "Docs" }}
        placeholder="Describe the change you want, or drag a file in"
        loading={loading}
        onSubmit={submit}
        onStop={stop}
      />
      {reply ? <p className="px-2 pt-2 text-xs text-muted-foreground">{reply}</p> : null}
    </div>
  );
}
