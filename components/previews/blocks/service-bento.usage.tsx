"use client";

import { useState } from "react";
import { ServiceBento } from "@/components/motion/service-bento";

export function ServiceBentoUsage() {
  const [paused, setPaused] = useState(false);

  return (
    <div className="w-full">
      <ServiceBento
        monthlyPrice={1990}
        previousPrice={32000}
        currency="USD"
        defaultBrand={1}
        paused={paused}
        onPausedChange={setPaused}
      />
    </div>
  );
}
