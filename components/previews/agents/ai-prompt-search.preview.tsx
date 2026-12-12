"use client";

import { Globe, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { AIPromptSearch, type AiPromptSearchAgent } from "@/components/agents/ai-prompt-search";

const AGENTS: AiPromptSearchAgent[] = [
  {
    value: "general",
    label: "General agent",
    description: "Answers from its tools",
    icon: <Sparkles />,
  },
  {
    value: "web",
    label: "Web search agent",
    description: "Reads pages and cites them",
    icon: <Globe />,
  },
];

export function AiPromptSearchPreview() {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState<{ text: string; note: string } | null>(null);

  useEffect(() => {
    if (!loading) return;
    const timer = window.setTimeout(() => {
      setLoading(false);
      setSent((current) =>
        current ? { ...current, note: "Done. Swap the timeout for your own request." } : current
      );
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [loading]);

  return (
    <div className="flex min-h-[320px] w-full max-w-xl flex-col justify-center gap-3">
      <AIPromptSearch
        agents={AGENTS}
        defaultAgent="web"
        defaultSearch
        loading={loading}
        onSubmit={(prompt, submission) => {
          setLoading(true);
          const agent = AGENTS.find((entry) => entry.value === submission.agent)?.label;
          setSent({
            text: prompt,
            note: `${submission.search ? "Searching the web" : "Thinking"} as ${agent}…`,
          });
        }}
        onStop={() => {
          setLoading(false);
          setSent((current) => (current ? { ...current, note: "Stopped." } : current));
        }}
      />
      <p className="min-h-8 px-2 text-xs text-muted-foreground">
        {sent ? `${sent.text} · ${sent.note}` : null}
      </p>
    </div>
  );
}
