import { LiquidMetal } from "@paper-design/shaders-react";
import { type ReactNode, useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const CHROME = {
  colorBack: "#AAAAAC",
  colorTint: "#ffffff",
  fallback: "from-slate-300 via-slate-100 to-slate-400",
  background: "from-slate-300/30 via-slate-100/20 to-transparent",
};

/**
 * The reference header's liquid-metal ring: a chrome shader behind the pill,
 * with a CSS gradient for the first frames before the shader has loaded.
 */
export function LiquidBorder({
  children,
  className,
  innerClassName,
}: {
  children?: ReactNode;
  className?: string;
  innerClassName?: string;
}) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 150);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      className={cn(
        "relative isolate flex items-center justify-center overflow-hidden leading-none [&_canvas]:rounded-[inherit]",
        className,
      )}
    >
      <div
        className={cn(
          "pointer-events-none absolute inset-0 rounded-[inherit] bg-linear-to-b transition-all duration-700",
          ready ? CHROME.background : CHROME.fallback,
        )}
      />
      <LiquidMetal
        className="pointer-events-none absolute inset-0 size-full overflow-hidden [&_canvas]:rounded-[inherit]"
        shape="none"
        colorBack={CHROME.colorBack}
        colorTint={CHROME.colorTint}
        speed={0.6}
        repetition={4}
        softness={0.5}
        shiftRed={0.3}
        shiftBlue={0.3}
        distortion={0}
        contour={0}
        angle={45}
        scale={8}
        offsetX={0.1}
        offsetY={-0.1}
      />
      <div className={cn("relative z-10 flex items-center justify-center leading-none", innerClassName)}>
        {children}
      </div>
    </div>
  );
}
