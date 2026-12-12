"use client";

import { useState } from "react";
import { ServiceBento } from "@/components/motion/service-bento";

export function ServiceBentoPreview() {
  const [paused, setPaused] = useState(false);
  return (
    <div className="w-full max-w-5xl">
      <ServiceBento paused={paused} onPausedChange={setPaused} />
    </div>
  );
}
