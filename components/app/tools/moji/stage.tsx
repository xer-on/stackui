"use client";

import { RefreshCw } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslations } from "use-intl";
import { CopyButton } from "@/components/app/docs/copy-button";
import { Button } from "@/components/motion/button";
import { Input } from "@/components/motion/input";

/** One moji at full size with its seed, its snippet and the install line. */
export function Stage({
  preview,
  seed,
  onSeedChange,
  onRandomize,
  code,
  install,
}: {
  preview: ReactNode;
  seed: string;
  onSeedChange: (value: string) => void;
  onRandomize: () => void;
  code: string;
  install: string;
}) {
  const t = useTranslations("Pages.mojis.stage");

  return (
    <div className="h-full overflow-y-auto overscroll-contain">
      <div className="mx-auto flex min-h-full w-full max-w-6xl flex-col items-center justify-center gap-12 px-6 pt-16 pb-24 lg:flex-row lg:items-center lg:gap-16">
        <div className="flex min-w-0 flex-1 flex-col items-center gap-8 text-center lg:items-start lg:text-left">
          <div className="flex flex-col items-center gap-4 lg:items-start">
            <h1 className="text-5xl font-semibold tracking-[-0.04em] text-balance sm:text-7xl">
              {t("title")}
            </h1>
            <p className="max-w-md text-base leading-7 text-pretty text-muted-foreground">
              {t("description")}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 text-lg tracking-tight text-muted-foreground lg:justify-start">
            <span>{t("find")}</span>
            <div className="w-40">
              <Input
                value={seed}
                onChange={onSeedChange}
                aria-label={t("seed")}
                placeholder={t("placeholder")}
                className="rounded-none border-0 border-b border-foreground/40 bg-transparent px-0 text-lg"
              />
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={t("randomize")}
              onClick={onRandomize}
            >
              <RefreshCw className="size-4" />
            </Button>
          </div>

          <div className="flex w-full items-center justify-center lg:justify-start">
            {preview}
          </div>
        </div>

        <div className="flex w-full max-w-md shrink-0 flex-col gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2 px-1">
              <span className="text-[0.625rem] font-medium tracking-tight text-muted-foreground uppercase">
                {t("install")}
              </span>
              <CopyButton text={install} eventLabel="moji install" />
            </div>
            <code className="block rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs text-foreground">
              {install}
            </code>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2 px-1">
              <span className="text-[0.625rem] font-medium tracking-tight text-muted-foreground uppercase">
                {t("config")}
              </span>
              <span className="text-[0.625rem] text-muted-foreground">
                Moji.tsx
              </span>
            </div>
            <div className="relative rounded-lg border border-border bg-muted/40">
              <div className="absolute top-1.5 right-1.5">
                <CopyButton text={code} eventLabel="moji snippet" />
              </div>
              <pre className="overflow-x-auto p-3 pr-10 text-xs leading-5 text-foreground">
                <code>{code}</code>
              </pre>
            </div>
          </div>

          <p className="px-1 text-xs leading-5 text-muted-foreground">
            {t("footnote")}
          </p>
        </div>
      </div>
    </div>
  );
}
