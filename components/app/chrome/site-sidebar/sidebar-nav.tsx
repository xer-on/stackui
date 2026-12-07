"use client";

import { usePathname } from "@/lib/navigation";
import { WebSidebarNav } from "./web-sidebar-nav";

/** Nav list shared by the desktop sidebar and the mobile bottom sheet. */
export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return <WebSidebarNav pathname={pathname} onNavigate={onNavigate} />;
}
