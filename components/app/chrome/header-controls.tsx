"use client";

import { usePathname } from "@/lib/navigation";
import { SoundToggle } from "./sound-toggle";
import { ThemeToggle } from "./theme-toggle";

/**
 * The header's sound and theme toggles. The landing page shows both in its
 * dock instead, so it does not get a second pair in the header.
 */
export function HeaderControls() {
  const pathname = usePathname();
  if (pathname === "/") return null;

  return (
    <>
      <SoundToggle />
      <ThemeToggle />
    </>
  );
}
