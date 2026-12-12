"use client";

import { cn } from "@/lib/utils";

type IconProps = { className?: string };

/** pnpm's block mark: an orange top-left corner over a dark grid. */
function PnpmIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={cn("size-3.5", className)}>
      <rect x="1" y="1" width="4" height="4" rx="0.75" fill="#F69220" />
      <rect x="6" y="1" width="4" height="4" rx="0.75" fill="#F69220" />
      <rect x="11" y="1" width="4" height="4" rx="0.75" fill="#F69220" />
      <rect x="1" y="6" width="4" height="4" rx="0.75" fill="#4E4E4E" />
      <rect x="6" y="6" width="4" height="4" rx="0.75" fill="#F69220" />
      <rect x="11" y="6" width="4" height="4" rx="0.75" fill="#4E4E4E" />
      <rect x="1" y="11" width="4" height="4" rx="0.75" fill="#4E4E4E" />
      <rect x="6" y="11" width="4" height="4" rx="0.75" fill="#4E4E4E" />
      <rect x="11" y="11" width="4" height="4" rx="0.75" fill="#4E4E4E" />
    </svg>
  );
}

/** npm's red tile with its white n. */
function NpmIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={cn("size-3.5", className)}>
      <rect width="16" height="16" rx="3" fill="#CB3837" />
      <path d="M4 12V4h8v8h-2.6V6.6h-1.2V12H4Z" fill="#FFFFFF" />
    </svg>
  );
}

/** yarn's blue ball with its white Y. */
function YarnIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={cn("size-3.5", className)}>
      <circle cx="8" cy="8" r="7" fill="#2C8EBB" />
      <path d="M5 5.2 8 9v2M11 5.2 8 9" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" fill="none" />
    </svg>
  );
}

/** bun's cream tile with its dark bunny. */
function BunIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={cn("size-3.5", className)}>
      <rect width="16" height="16" rx="3.5" fill="#FBF0DF" />
      <path d="M5.2 6.4C4.9 4.4 5.6 2.6 6.6 2.6s1.5 1.6 1.3 3.3M10.8 6.4c.3-2 0.4-3.8-0.6-3.8s-1.5 1.6-1.3 3.3" stroke="#2E2E2E" strokeWidth="1.1" strokeLinecap="round" fill="none" />
      <circle cx="8" cy="9.6" r="3.2" fill="#2E2E2E" />
      <circle cx="6.9" cy="9.1" r="0.5" fill="#FBF0DF" />
      <circle cx="9.1" cy="9.1" r="0.5" fill="#FBF0DF" />
    </svg>
  );
}

/** The brand mark for each package manager the install command supports. */
export const PM_ICONS = {
  pnpm: PnpmIcon,
  npm: NpmIcon,
  yarn: YarnIcon,
  bun: BunIcon,
} as const;
