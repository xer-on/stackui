"use client";

import { ChevronRight, RefreshCw } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslations } from "use-intl";
import { Button } from "@/components/motion/button";
import { RangeSlider } from "@/components/motion/range-slider";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/motion/select";
import {
  ALL_AVATAR_VARIANTS,
  type AvatarEffect,
  type AvatarFamily,
  type AvatarVariant,
} from "@/lib/avatar";
import { Segmented, SegmentedItem } from "../segmented";
import { AssetAvatar } from "./asset-avatar";
import type { StudioView } from "./studio";

const AUTO = "all" as const;
const FAMILIES: AvatarFamily[] = ["gradient", "fluid", "classic", "paletteless"];
const EFFECTS: AvatarEffect[] = ["none", "noise"];

type VariantChoice = AvatarVariant | AvatarFamily | "all";

function toLabel(value: string) {
  return value.replace(/[-_]/g, " ").replace(/\b\w/g, (character) => character.toUpperCase());
}

/** A labelled field whose trigger shows the current avatar, as the panel does. */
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

/** An Off/On pair, the panel's switch for the avatar's own motion. */
function ToggleRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  const t = useTranslations("Pages.avatars.panel");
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

/** Name preview, variant, effect, clipping and motion for the avatar on the stage. */
export function ControlPanel({
  name,
  shuffle,
  variant,
  setVariant,
  effect,
  setEffect,
  circle,
  setCircle,
  size,
  setSize,
  motion,
  setMotion,
  view,
  onViewChange,
}: {
  name: string;
  shuffle: () => void;
  variant: VariantChoice;
  setVariant: (value: VariantChoice) => void;
  effect: AvatarEffect;
  setEffect: (value: AvatarEffect) => void;
  circle: boolean;
  setCircle: (value: boolean) => void;
  size: number;
  setSize: (value: number) => void;
  motion: boolean;
  setMotion: (value: boolean) => void;
  view: StudioView;
  onViewChange: (view: StudioView) => void;
}) {
  const t = useTranslations("Pages.avatars.panel");
  const nameOf = (value: string, all: string) => (value === AUTO ? all : toLabel(value));
  const preview = (nextVariant: string, nextEffect: string) => (
    <AssetAvatar
      name={name}
      size={26}
      variant={nextVariant as VariantChoice}
      effect={nextEffect as AvatarEffect}
      circle={circle}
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
              <AssetAvatar
                name={name}
                variant={variant}
                effect={effect}
                circle={circle}
                size={40}
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold">{nameOf(variant, t("allVariants"))}</p>
              <p className="truncate text-[0.625rem] text-muted-foreground">
                {effect === "noise" ? t("noise") : t("none")}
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
            label={t("variant")}
            value={variant}
            onChange={(value) => setVariant(value as VariantChoice)}
            options={[AUTO, ...FAMILIES, ...ALL_AVATAR_VARIANTS]}
            optionLabel={(value) => nameOf(value, t("allVariants"))}
            preview={(value) => preview(value, effect)}
          />
          <ChoiceSelect
            label={t("effect")}
            value={effect}
            onChange={(value) => setEffect(value as AvatarEffect)}
            options={EFFECTS}
            optionLabel={(value) => (value === "noise" ? t("noise") : t("none"))}
            preview={(value) => preview(variant, value)}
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

          <ToggleRow label={t("circle")} value={circle} onChange={setCircle} />
          <ToggleRow label={t("motion")} value={motion} onChange={setMotion} />
        </div>
      </div>
    </div>
  );
}
