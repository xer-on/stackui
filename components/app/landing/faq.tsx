import { useTranslations } from "use-intl";
import type { ReactNode } from "react";

// Two questions: what most visitors ask before trying a component.
const FAQ_IDS = ["free", "install"] as const;

const code = (chunks: ReactNode) => (
  <code className="rounded bg-muted px-1 py-0.5 text-xs [overflow-wrap:anywhere]">{chunks}</code>
);

/** The landing FAQ as accordion items. */
export function useFaqItems() {
  const t = useTranslations("Landing.faq");
  const answers: Record<(typeof FAQ_IDS)[number], ReactNode> = {
    free: t.rich("free.answer", {
      link: (chunks) => <span className="underline underline-offset-4">{chunks}</span>,
    }),
    install: t.rich("install.answer", {
      command: "npx shadcn@latest add @stackui/button-base",
      code,
    }),
  };
  return FAQ_IDS.map((id) => ({
    id,
    title: t(`${id}.question`),
    description: answers[id],
  }));
}
