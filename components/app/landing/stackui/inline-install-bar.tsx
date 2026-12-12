"use client";

import { ChevronsUpDown } from "lucide-react";
import { useTranslations } from "use-intl";
import { CopyButton } from "@/components/app/docs/copy-button";
import { PACKAGE_MANAGERS, type PackageManager, usePackageManager } from "@/lib/package-manager";
import { cn } from "@/lib/utils";

const PACKAGE = "@stackui/button-base";

/** The shadcn add command for one package manager. */
function command(pm: PackageManager, packageName: string): string {
  switch (pm) {
    case "npm":
      return `npx shadcn@latest add ${packageName}`;
    case "yarn":
      return `yarn dlx shadcn@latest add ${packageName}`;
    case "bun":
      return `bunx --bun shadcn@latest add ${packageName}`;
    default:
      return `pnpm dlx shadcn@latest add ${packageName}`;
  }
}

/** The hero's one-line install bar: package manager picker, command, copy. */
export function InlineInstallBar({
  className,
  packageName = PACKAGE,
  eventLabel = "landing-hero",
}: {
  className?: string;
  /** Registry item to install. Default: the hero's own component. */
  packageName?: string;
  /** Analytics label for the copy event. Default: "landing-hero" */
  eventLabel?: string;
}) {
  const t = useTranslations("Landing.hero");
  const { manager: pm, setManager: setPm } = usePackageManager();
  const text = command(pm, packageName);
  const [binary, ...args] = text.split(" ");

  return (
    <div className={cn("flex min-w-0 items-center rounded-xl border-2 border-muted bg-background p-1", className)}>
      <div className="flex h-10 w-full min-w-0 items-center gap-2 rounded-lg bg-muted px-1.5 pe-2.5">
        <button
          type="button"
          onClick={() =>
            setPm(PACKAGE_MANAGERS[(PACKAGE_MANAGERS.indexOf(pm) + 1) % PACKAGE_MANAGERS.length])
          }
          aria-label={t("packageManager")}
          className="inline-flex h-8 shrink-0 cursor-pointer items-center rounded-md bg-background px-2.5 text-[0.6875rem] font-medium text-foreground transition-colors hover:bg-background/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {pm}
          <ChevronsUpDown aria-hidden="true" className="-me-1 size-4.5 opacity-80 sm:size-4" />
        </button>
        <span aria-hidden="true" className="h-4 w-px shrink-0 bg-border" />
        <code className="min-w-0 flex-1 truncate font-mono text-[0.8125rem] whitespace-nowrap select-all">
          <span className="text-[#6F42C1] dark:text-[#B392F0]">{binary}</span>{" "}
          <span className="text-[#032F62] dark:text-[#9ECBFF]">{args.join(" ")}</span>
        </code>
        <CopyButton
          text={text}
          eventName="copy_install_command"
          eventLabel={eventLabel}
          className="size-7 shrink-0 rounded-md border-0 bg-background text-muted-foreground hover:text-foreground"
        />
      </div>
    </div>
  );
}
