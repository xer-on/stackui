"use client";

import { ChevronRight, RefreshCw } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslations } from "use-intl";
import { Button } from "@/components/motion/button";
import { RangeSlider } from "@/components/motion/range-slider";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/motion/select";
import {
  BACKGROUND_STYLE_VALUES,
  EXPRESSION_VALUES,
  type MojiBackgroundStyleChoice,
  type MojiExpressionChoice,
  type MojiShapeChoice,
  SHAPE_VALUES,
} from "@/lib/moji";
import { Segmented, SegmentedItem } from "../segmented";
import { AssetMoji } from "./asset-moji";
import type { StudioView } from "./studio";

const AUTO = "all" as const;

function toLabel(value: string) {
  return value.replace(/[-_]/g, " ").replace(/\b\w/g, (character) => character.toUpperCase());
}

/** A labelled field whose trigger shows the current moji shape, as the panel does. */
function ChoiceSelect({
  label,
  value,
  onChange,
  options,
  optionLabel,
  preview,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  optionLabel: (value: string) => string;
  preview: (value: string) => ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-[0.6875rem] font-semibold text-muted-foreground">{label}</span>
      <Select value={value} onValueChange={(next) => next && onChange(next)}>
        <SelectTrigger className="h-10 border-0 bg-muted px-2.5 text-xs">
          <span className="flex min-w-0 items-center gap-2">
            <span className="grid size-7 shrink-0 place-items-center overflow-hidden rounded-md bg-background">
              {preview(value)}
            </span>
            <span className="truncate">{optionLabel(value)}</span>
          </span>
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option} value={option}>
              <span className="flex min-w-0 items-center gap-2">
                <span className="grid size-7 shrink-0 place-items-center overflow-hidden rounded-md bg-muted">
                  {preview(option)}
                </span>
                <span className="truncate">{optionLabel(option)}</span>
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

/** An Off/On pair, the panel's switch for the moji's own motion. */
function ToggleRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  const t = useTranslations("Pages.mojis.panel");
  return (
    <div className="flex flex-col gap-2">
      <span className="text-[0.6875rem] font-semibold text-muted-foreground">{label}</span>
      <Segmented label={label} className="w-full">
        {[false, true].map((next) => (
          <SegmentedItem
            key={String(next)}
            pressed={value === next}
            onClick={() => onChange(next)}
            className="flex-1"
          >
            {next ? t("on") : t("off")}
          </SegmentedItem>
        ))}
      </Segmented>
    </div>
  );
}

/** Seed, shape, expression, background and motion for the moji on the stage. */
export function ControlPanel({
  seed,
  shuffle,
  shape,
  setShape,
  expression,
  setExpression,
  backgroundStyle,
  setBackgroundStyle,
  size,
  setSize,
  motion,
  setMotion,
  wobble,
  setWobble,
  hover,
  setHover,
  click,
  setClick,
  view,
  onViewChange,
}: {
  seed: string;
  shuffle: () => void;
  shape: MojiShapeChoice;
  setShape: (value: MojiShapeChoice) => void;
  expression: MojiExpressionChoice;
  setExpression: (value: MojiExpressionChoice) => void;
  backgroundStyle: MojiBackgroundStyleChoice;
  setBackgroundStyle: (value: MojiBackgroundStyleChoice) => void;
  size: number;
  setSize: (value: number) => void;
  motion: boolean;
  setMotion: (value: boolean) => void;
  wobble: boolean;
  setWobble: (value: boolean) => void;
  hover: boolean;
  setHover: (value: boolean) => void;
  click: boolean;
  setClick: (value: boolean) => void;
  view: StudioView;
  onViewChange: (view: StudioView) => void;
}) {
  const t = useTranslations("Pages.mojis.panel");
  const name = (value: string, all: string) => (value === AUTO ? all : toLabel(value));
  const preview = (
    nextShape: string,
    nextExpression: string,
    nextBackground: string,
  ) => (
    <AssetMoji
      seed={seed}
      size={26}
      shape={nextShape as MojiShapeChoice}
      expression={nextExpression as MojiExpressionChoice}
      backgroundStyle={nextBackground as MojiBackgroundStyleChoice}
    />
  );

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-10 shrink-0 items-center px-3">
        <h2 className="sr-only">{t("title")}</h2>
        <Segmented label={t("title")}>
          <SegmentedItem
            pressed={view === "seed"}
            onClick={() => onViewChange("seed")}
            className="px-3"
          >
            {t("stage")}
          </SegmentedItem>
          <SegmentedItem
            pressed={view === "gallery"}
            onClick={() => onViewChange("gallery")}
            className="px-3"
          >
            {t("gallery")}
            <ChevronRight className="size-3" />
          </SegmentedItem>
        </Segmented>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="flex flex-col gap-4 p-3.5">
          <div className="flex items-center gap-3 rounded-xl bg-muted p-2.5">
            <div className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-[0.625rem] bg-background">
              <AssetMoji
                seed={seed}
                shape={shape}
                expression={expression}
                backgroundStyle={backgroundStyle}
                size={40}
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold">
                {name(shape, t("allShapes"))}
              </p>
              <p className="truncate text-[0.625rem] text-muted-foreground">
                {name(expression, t("allExpressions"))}
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={t("shuffle")}
              className="size-8 shrink-0 rounded-lg bg-background text-muted-foreground hover:bg-background hover:text-foreground"
              onClick={shuffle}
            >
              <RefreshCw className="size-3.5" />
            </Button>
          </div>

          <ChoiceSelect
            label={t("shape")}
            value={shape}
            onChange={(value) => setShape(value as MojiShapeChoice)}
            options={[AUTO, ...SHAPE_VALUES]}
            optionLabel={(value) => name(value, t("allShapes"))}
            preview={(value) => preview(value, expression, backgroundStyle)}
          />
          <ChoiceSelect
            label={t("expression")}
            value={expression}
            onChange={(value) => setExpression(value as MojiExpressionChoice)}
            options={[AUTO, ...EXPRESSION_VALUES]}
            optionLabel={(value) => name(value, t("allExpressions"))}
            preview={(value) => preview(shape, value, backgroundStyle)}
          />
          <ChoiceSelect
            label={t("background")}
            value={backgroundStyle}
            onChange={(value) => setBackgroundStyle(value as MojiBackgroundStyleChoice)}
            options={[AUTO, ...BACKGROUND_STYLE_VALUES]}
            optionLabel={(value) => name(value, t("all"))}
            preview={(value) => preview(shape, expression, value)}
          />

          {view === "seed" ? (
            <div className="flex flex-col gap-2">
              <span className="text-[0.6875rem] font-semibold text-muted-foreground">
                {t("size")} · {size}px
              </span>
              <RangeSlider
                value={size}
                onValueChange={setSize}
                min={32}
                max={256}
                step={8}
                aria-label={t("size")}
                formatValueText={(value) => `${value}px`}
              />
            </div>
          ) : null}

          <ToggleRow label={t("motion")} value={motion} onChange={setMotion} />
          <ToggleRow label={t("wobble")} value={wobble} onChange={setWobble} />
          <ToggleRow label={t("hover")} value={hover} onChange={setHover} />
          <ToggleRow label={t("click")} value={click} onChange={setClick} />
        </div>
      </div>
    </div>
  );
}
