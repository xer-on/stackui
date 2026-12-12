"use client";

import { Maximize2, Minimize2, RotateCcw, Settings2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslations } from "use-intl";
import { ThemeToggle } from "@/components/app/chrome/theme-toggle";
import { InlineInstallBar } from "@/components/app/landing/stackui/inline-install-bar";
import { Avatar } from "@/components/motion/avatar";
import {
  type AvatarEffect,
  type AvatarFamily,
  type AvatarVariant,
  resolveVariant,
} from "@/lib/avatar";
import { ToolSwitch } from "../tool-switch";
import { DEFAULT_NAME, randomName } from "./catalog";
import { ControlPanel } from "./control-panel";
import { AvatarGallery } from "./gallery";
import { Stage } from "./stage";
import { Studio, type StudioView, ToolbarButton, ToolbarSection, useDesktop } from "./studio";

const DEFAULT_SIZE = 128;
const INSTALL = "npx shadcn@latest add @stackui/avatar";

type VariantChoice = AvatarVariant | AvatarFamily | "all";

function snippetFor({
  name,
  variant,
  effect,
  circle,
  size,
  motion,
}: {
  name: string;
  variant: VariantChoice;
  effect: AvatarEffect;
  circle: boolean;
  size: number;
  motion: boolean;
}) {
  const lines = [
    "<Avatar",
    `  name="${name}"`,
    `  variant="${resolveVariant(name, variant)}"`,
  ];
  if (effect !== "none") lines.push(`  effect="${effect}"`);
  if (circle) lines.push("  circle");
  if (size !== DEFAULT_SIZE) lines.push(`  size={${size}}`);
  if (motion) lines.push("  animate");
  lines.push("/>");
  return `import { Avatar } from '@/components/motion/avatar'\n\n${lines.join("\n")}`;
}

/** The avatar tool: a wall of names, tuned live on the stage. */
export function AvatarStudio({ initialView = "gallery" }: { initialView?: StudioView }) {
  const t = useTranslations("Pages.avatars");
  const desktop = useDesktop();
  const [name, setName] = useState(DEFAULT_NAME);
  const [variant, setVariant] = useState<VariantChoice>("all");
  const [effect, setEffect] = useState<AvatarEffect>("none");
  const [circle, setCircle] = useState(false);
  const [size, setSize] = useState(DEFAULT_SIZE);
  const [motion, setMotion] = useState(true);
  const [view, setView] = useState<StudioView>(initialView);
  const [expanded, setExpanded] = useState(false);
  // null = follow the viewport: docked on desktop, closed on a phone.
  const [panelOpen, setPanelOpen] = useState<boolean | null>(null);
  const panelShown = (panelOpen ?? desktop) && !expanded;

  // Only an expanded canvas reserves keys; otherwise the page keeps them.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      if (target instanceof HTMLElement && target.closest("input, textarea, select")) return;
      if (event.key === "Escape") setExpanded(false);
      if (event.key === "f" || event.key === "F") {
        event.preventDefault();
        setExpanded((value) => !value);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const active = name.trim() || DEFAULT_NAME;
  const code = snippetFor({ name: active, variant, effect, circle, size, motion });
  const shuffle = () => setName(randomName());

  const reset = () => {
    setName(DEFAULT_NAME);
    setVariant("all");
    setEffect("none");
    setCircle(false);
    setSize(DEFAULT_SIZE);
    setMotion(true);
    setView("gallery");
    setExpanded(false);
  };

  return (
    <>
      {/* The studio paints over the page shell, so the page keeps its heading here. */}
      <h1 className="sr-only">{t("meta.title")}</h1>
      <Studio
        expanded={expanded}
        panelOpen={panelOpen}
        onPanelOpenChange={setPanelOpen}
        panelLabel={t("studio.panel")}
        installBar={
          view === "gallery" && !expanded ? (
            <InlineInstallBar packageName="@stackui/avatar" eventLabel="avatar-studio" />
          ) : null
        }
        topLeft={
          <ToolbarSection label={t("studio.tools")} className="top-2 left-2 md:top-3 md:left-3">
            <ToolSwitch current="avatars" />
          </ToolbarSection>
        }
        topRight={
          <ToolbarSection label={t("studio.actions")} className="top-2 right-2 md:top-3 md:right-3">
            <ToolbarButton
              label={t("studio.panel")}
              pressed={panelShown}
              onClick={() => setPanelOpen(!panelShown)}
            >
              <Settings2 className="size-4" />
            </ToolbarButton>
            <ToolbarButton
              label={expanded ? t("studio.collapse") : t("studio.expand")}
              pressed={expanded}
              onClick={() => setExpanded((value) => !value)}
            >
              {expanded ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
            </ToolbarButton>
            <ToolbarButton label={t("studio.reset")} onClick={reset}>
              <RotateCcw className="size-4" />
            </ToolbarButton>
            <div className="flex size-8 items-center justify-center rounded-xl bg-muted">
              <ThemeToggle />
            </div>
          </ToolbarSection>
        }
        canvas={
          view === "gallery" ? (
            <AvatarGallery
              selectedName={active}
              onSelect={setName}
              variant={variant}
              effect={effect}
              circle={circle}
              wide={!panelShown}
              motion={motion}
            />
          ) : (
            <Stage
              name={name}
              onNameChange={setName}
              onRandomize={shuffle}
              code={code}
              install={INSTALL}
              preview={
                <Avatar
                  key={`${active}-${variant}-${effect}-${circle}`}
                  name={active}
                  variant={variant}
                  effect={effect}
                  circle={circle}
                  size={size}
                  animate={motion}
                />
              }
            />
          )
        }
        panel={
          <ControlPanel
            name={active}
            shuffle={shuffle}
            variant={variant}
            setVariant={setVariant}
            effect={effect}
            setEffect={setEffect}
            circle={circle}
            setCircle={setCircle}
            size={size}
            setSize={setSize}
            motion={motion}
            setMotion={setMotion}
            view={view}
            onViewChange={setView}
          />
        }
      />
    </>
  );
}
