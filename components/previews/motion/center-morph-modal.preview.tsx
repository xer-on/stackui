"use client";

import { Check } from "lucide-react";
import {
  CenterMorphModal,
  CenterMorphModalContent,
  CenterMorphModalTrigger,
} from "@/components/motion/center-morph-modal";

export function CenterMorphModalPreview() {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center">
      <CenterMorphModal>
        <CenterMorphModalTrigger>
          <button
            type="button"
            className="inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Open modal
          </button>
        </CenterMorphModalTrigger>

        <CenterMorphModalContent
          ariaLabel="Workspace plan"
          ariaDescribedBy="center-morph-plan-description"
        >
          <div className="p-7 sm:p-8">
            <p className="text-sm font-medium text-muted-foreground">
              Workspace plan
            </p>
            <h2 className="mt-5 max-w-xs pr-8 text-2xl font-medium tracking-tight text-foreground">
              A panel that grows out of its trigger.
            </h2>
            <p
              id="center-morph-plan-description"
              className="mt-3 text-sm leading-relaxed text-muted-foreground"
            >
              The trigger morphs into this panel without a backdrop flash, then
              hands focus to the content inside.
            </p>

            <div className="mt-7 space-y-3 border-y border-border py-5">
              {[
                "Trigger-anchored growth",
                "Focus moves into the panel",
                "Escape and outside press close",
              ].map((feature) => (
                <div
                  key={feature}
                  className="flex items-center gap-3 text-sm text-foreground"
                >
                  <Check
                    className="h-4 w-4 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <span>{feature}</span>
                </div>
              ))}
            </div>

            <p className="mt-7 text-sm text-muted-foreground">
              Composed from CenterMorphModal, CenterMorphModalTrigger and
              CenterMorphModalContent.
            </p>
          </div>
        </CenterMorphModalContent>
      </CenterMorphModal>
    </div>
  );
}
