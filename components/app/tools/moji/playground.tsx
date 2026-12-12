"use client";

import { Maximize2, Minimize2, RotateCcw, Settings2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslations } from "use-intl";
import { ThemeToggle } from "@/components/app/chrome/theme-toggle";
import { InlineInstallBar } from "@/components/app/landing/stackui/inline-install-bar";
import { MojiAvatar } from "@/components/motion/moji";
import {
  type MojiBackgroundStyleChoice,
  type MojiExpressionChoice,
  type MojiShapeChoice,
  resolveBackgroundStyle,
  resolveExpression,
  resolveShape,
} from "@/lib/moji";
import { ToolSwitch } from "../tool-switch";
import { DEFAULT_MOJI, randomSeed } from "./catalog";
import { ControlPanel } from "./control-panel";
import { MojiGallery } from "./gallery";
import { Stage } from "./stage";
import { Studio, type StudioView, ToolbarButton, ToolbarSection, useDesktop } from "./studio";

const DEFAULT_SIZE = 164;
const INSTALL = "npx shadcn@latest add @stackui/moji";

function snippetFor({
  seed,
  shape,
  expression,
  backgroundStyle,
  size,
}: {
  seed: string;
  shape: MojiShapeChoice;
  expression: MojiExpressionChoice;
  backgroundStyle: MojiBackgroundStyleChoice;
  size: number;
}) {
  const lines = [
    "<MojiAvatar",
    `  seed="${seed}"`,
    `  shape="${resolveShape(seed, shape)}"`,
    `  expression="${resolveExpression(seed, expression)}"`,
    `  backgroundStyle="${resolveBackgroundStyle(seed, backgroundStyle)}"`,
  ];
  if (size !== DEFAULT_SIZE) lines.push(`  size={${size}}`);
  lines.push("/>");
  return `import { MojiAvatar } from '@/components/motion/moji'\n\n${lines.join("\n")}`;
}

/** The moji tool: a wall of seeds, tuned live on the stage. */
export function MojiStudio({ initialView = "gallery" }: { initialView?: StudioView }) {
  const t = useTranslations("Pages.mojis");
  const desktop = useDesktop();
  const [seed, setSeed] = useState(DEFAULT_MOJI);
  const [shape, setShape] = useState<MojiShapeChoice>("all");
  const [expression, setExpression] = useState<MojiExpressionChoice>("all");
  const [backgroundStyle, setBackgroundStyle] = useState<MojiBackgroundStyleChoice>("all");
  const [size, setSize] = useState(DEFAULT_SIZE);
  const [motion, setMotion] = useState(true);
  const [wobble, setWobble] = useState(true);
  const [hover, setHover] = useState(true);
  const [click, setClick] = useState(true);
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

  const active = seed.trim() || DEFAULT_MOJI;
  const code = snippetFor({ seed: active, shape, expression, backgroundStyle, size });
  const shuffle = () => setSeed(randomSeed());

  const reset = () => {
    setSeed(DEFAULT_MOJI);
    setShape("all");
    setExpression("all");
    setBackgroundStyle("all");
    setSize(DEFAULT_SIZE);
    setMotion(true);
    setWobble(true);
    setHover(true);
    setClick(true);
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
            <InlineInstallBar packageName="@stackui/moji" eventLabel="moji-studio" />
          ) : null
        }
        topLeft={
          <ToolbarSection label={t("studio.tools")} className="top-2 left-2 md:top-3 md:left-3">
            <ToolSwitch current="moji" />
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
            <MojiGallery
              selectedSeed={active}
              onSelect={setSeed}
              shape={shape}
              expression={expression}
              backgroundStyle={backgroundStyle}
              wide={!panelShown}
              motion={motion}
              wobble={wobble}
              hover={hover}
              click={click}
            />
          ) : (
            <Stage
              seed={seed}
              onSeedChange={setSeed}
              onRandomize={shuffle}
              code={code}
              install={INSTALL}
              preview={
                <MojiAvatar
                  key={active}
                  seed={active}
                  shape={resolveShape(active, shape)}
                  expression={resolveExpression(active, expression)}
                  backgroundStyle={resolveBackgroundStyle(active, backgroundStyle)}
                  size={size}
                  animate={motion}
                  animWobble={wobble}
                  animOnHover={hover}
                  animOnClick={click}
                />
              }
            />
          )
        }
        panel={
          <ControlPanel
            seed={active}
            shuffle={shuffle}
            shape={shape}
            setShape={setShape}
            expression={expression}
            setExpression={setExpression}
            backgroundStyle={backgroundStyle}
            setBackgroundStyle={setBackgroundStyle}
            size={size}
            setSize={setSize}
            motion={motion}
            setMotion={setMotion}
            wobble={wobble}
            setWobble={setWobble}
            hover={hover}
            setHover={setHover}
            click={click}
            setClick={setClick}
            view={view}
            onViewChange={setView}
          />
        }
      />
    </>
  );
}
