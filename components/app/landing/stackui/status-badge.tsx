import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const STATUS = {
  online: { dot: "bg-green-500", ping: "bg-green-300" },
  offline: { dot: "bg-gray-400", ping: "bg-gray-300" },
  maintenance: { dot: "bg-orange-500", ping: "bg-orange-300" },
} as const;

const SIZE = {
  sm: "text-xs px-1.5 py-1 gap-1.5",
  md: "text-sm px-1.5 py-1 gap-2",
  lg: "text-base px-1.5 py-1 gap-2",
} as const;

/**
 * Status pill copied from the reference landing page: a dark inner capsule
 * that holds the pulsing dot and the bold name, with secondary text beside it.
 */
export function StatusBadge({
  status = "online",
  size = "lg",
  primaryText,
  showIndicator = true,
  animated = true,
  className,
  primaryTextClassName,
  secondaryTextClassName,
  children,
}: {
  status?: keyof typeof STATUS;
  size?: keyof typeof SIZE;
  primaryText?: string;
  showIndicator?: boolean;
  animated?: boolean;
  className?: string;
  primaryTextClassName?: string;
  secondaryTextClassName?: string;
  children?: ReactNode;
}) {
  const tone = STATUS[status];

  return (
    <div
      className={cn(
        "inline-flex flex-wrap items-center rounded-xl font-semibold transition-colors",
        SIZE[size],
        className,
      )}
    >
      <div className="flex h-auto items-center gap-1.5 rounded-lg bg-background px-2.5 py-2 text-foreground">
        <div className="flex items-center gap-2">
          {showIndicator ? (
            <span className="relative flex size-fit items-center justify-center">
              <span
                className={cn(
                  "absolute inline-flex size-full rounded-full opacity-75",
                  animated && "animate-ping [animation-duration:2.25s]",
                  tone.ping,
                )}
              />
              <span className="relative inline-flex size-3.5 rounded-full" >
                <span className={cn("size-full rounded-full", tone.dot)} />
              </span>
            </span>
          ) : null}
          {primaryText ? (
            <span className={cn("font-semibold leading-none", primaryTextClassName)}>{primaryText}</span>
          ) : null}
        </div>
      </div>
      {children ? (
        <span className={cn("font-normal leading-none text-muted-foreground", secondaryTextClassName)}>
          {children}
        </span>
      ) : null}
    </div>
  );
}
