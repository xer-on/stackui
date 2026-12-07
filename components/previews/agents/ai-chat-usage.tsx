"use client";

import { useState } from "react";
import {
  AIChat,
  type ChatMessage,
  type ChatStatus,
} from "@/components/agents/ai-chat";

const REPLY =
  "Three files carry the change: the schema, the query and the route. Start with the schema.";

/**
 * A controlled chat: Send adds your message, then the reply arrives. Swap the
 * timeout for your API call and drive status from your client's own state.
 */
export function AIChatUsage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<ChatStatus>("ready");

  const send = (text: string) => {
    setMessages((current) => [
      ...current,
      { id: crypto.randomUUID(), role: "user", text },
    ]);
    setStatus("submitted");
    window.setTimeout(() => {
      setMessages((current) => [
        ...current,
        { id: crypto.randomUUID(), role: "assistant", text: REPLY },
      ]);
      setStatus("ready");
    }, 700);
  };

  return <AIChat messages={messages} onSend={send} status={status} />;
}
