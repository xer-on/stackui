"use client";

import { useTranslations } from "use-intl";
import { useSiteSound } from "@/components/app/chrome/site-sound";
import { MuteToggle } from "@/components/motion/mute-toggle";
import { Tooltip } from "@/components/motion/tooltip";
import { cn } from "@/lib/utils";

/** The header's sound switch: stackui's Mute Toggle, sized like the theme button. */
export function SoundToggle({ className }: { className?: string }) {
  const t = useTranslations("Chrome.sound");
  const { enabled, setEnabled } = useSiteSound();
  return (
    <Tooltip content={enabled ? t("mute") : t("unmute")} side="bottom">
      <MuteToggle
        muted={!enabled}
        onMutedChange={(muted) => setEnabled(!muted)}
        labels={{ mute: t("label") }}
        className={cn(
          "size-8 rounded-md border border-border bg-card text-muted-foreground hover:border-border-strong hover:text-foreground [&_svg]:size-4",
          className,
        )}
      />
    </Tooltip>
  );
}
