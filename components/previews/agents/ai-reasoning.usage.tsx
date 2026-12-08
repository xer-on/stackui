"use client";

import { useChat } from "@ai-sdk/react";
import { isToolUIPart, type UIMessage } from "ai";
import {
  AIReasoning,
  type ReasoningSource,
  type ReasoningStep,
} from "@/components/agents/ai-reasoning";

function AssistantMessage({ message }: { message: UIMessage }) {
  const steps: ReasoningStep[] = [];
  let answer = "";
  let thinking = false;

  message.parts.forEach((part, i) => {
    if (part.type === "reasoning") {
      steps.push({ id: `${message.id}-${i}`, kind: "thought", text: part.text });
      thinking ||= part.state === "streaming";
    } else if (isToolUIPart(part) && part.type === "tool-web_search") {
      steps.push({
        id: part.toolCallId,
        kind: "search",
        text: (part.input as { query?: string } | undefined)?.query ?? "",
        sources: part.state === "output-available" ? (part.output as { results: ReasoningSource[] }).results : [],
      });
    } else if (part.type === "text") {
      answer += part.text;
    }
  });

  return <AIReasoning answer={answer} steps={steps} streaming={thinking} />;
}

export function Chat() {
  const { messages } = useChat();
  return messages.map((message) =>
    message.role === "assistant" ? (
      <AssistantMessage key={message.id} message={message} />
    ) : null
  );
}
