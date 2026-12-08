"use client";

import { Bot, Bug, FileText, ListChecks, ScanSearch, Sparkles } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { AIPrompt, type AiPromptSubmission } from "@/components/agents/ai-prompt";
import { EASE_OUT } from "@/lib/ease";
import { useFavicon } from "@/lib/hooks/use-favicon";

function ModelLogo({ url }: { url: string }) {
  const favicon = useFavicon(url);

  if (!favicon.src) return <Bot />;

  return (
    <img
      ref={favicon.ref}
      src={favicon.src}
      alt=""
      width={16}
      height={16}
      referrerPolicy="no-referrer"
      className="size-4 rounded-sm object-contain"
    />
  );
}

// Type "/" in the prompt to list these.
const COMMANDS = [
  { value: "review", label: "Review", description: "Check the open changes", icon: <ScanSearch /> },
  { value: "fix", label: "Fix", description: "Repair a failing test", icon: <Bug /> },
  { value: "plan", label: "Plan", description: "Break the task into steps", icon: <ListChecks /> },
  { value: "summarize", label: "Summarize", description: "Shorten the thread", icon: <FileText /> },
];

const MODELS = [
  {
    value: "gpt-5.2",
    label: "GPT-5.2",
    icon: <ModelLogo url="https://openai.com" />,
    efforts: ["Low", "Medium", "High"],
  },
  {
    value: "claude-sonnet-4",
    label: "Claude Sonnet 4",
    icon: <ModelLogo url="https://www.anthropic.com" />,
    efforts: ["Low", "Medium", "High", "Max"],
    defaultEffort: "Medium",
  },
  {
    value: "gemini-3.6-flash",
    label: "Gemini 3.6 Flash",
    // gemini.google.com has no /favicon.ico; Google DeepMind ships Gemini.
    icon: <ModelLogo url="https://deepmind.google" />,
    efforts: ["Fast", "Balanced", "Deep"],
  },
  {
    value: "grok-4.5",
    label: "Grok 4.5",
    icon: <ModelLogo url="https://x.ai" />,
    efforts: ["Fast", "Deep"],
  },
];

const PROMO = {
  icon: <Sparkles />,
  text: "Code execution and web search are on for this thread.",
  action: "Configure",
};

function describe(submission: AiPromptSubmission) {
  const parts = [
    submission.model ? MODELS.find((model) => model.value === submission.model)?.label : undefined,
    submission.effort,
    submission.command ? `/${submission.command.value}` : undefined,
    submission.files.length
      ? `${submission.files.length} ${submission.files.length === 1 ? "file" : "files"}`
      : undefined,
  ].filter(Boolean);

  return parts.length ? parts.join(" · ") : "No model, command or files";
}

export function AiPromptPreview() {
  const reduce = useReducedMotion() ?? false;
  const timer = useRef<number | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState<{ prompt: string; summary: string }>();

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const submit = (prompt: string, submission: AiPromptSubmission) => {
    setSent(undefined);
    setLoading(true);
    timer.current = window.setTimeout(() => {
      setLoading(false);
      setSent({ prompt, summary: describe(submission) });
    }, 1400);
  };

  const stop = () => {
    if (timer.current) window.clearTimeout(timer.current);
    setLoading(false);
  };

  return (
    <div className="flex min-h-[420px] w-full max-w-xl flex-col justify-center">
      <AIPrompt
        models={MODELS}
        commands={COMMANDS}
        promo={PROMO}
        defaultValue="Compare these two approaches and pick the one that survives a spike."
        loading={loading}
        onSubmit={submit}
        onStop={stop}
      />
      <div className="min-h-8 px-2 pt-2 text-xs text-muted-foreground">
        <AnimatePresence mode="wait">
          {sent ? (
            <motion.p
              key="sent"
              initial={reduce ? { opacity: 1 } : { opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.18, ease: EASE_OUT }}
            >
              <span className="text-foreground">{sent.prompt}</span> — {sent.summary}
            </motion.p>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
