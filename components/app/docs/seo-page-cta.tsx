import { ArrowRight } from "lucide-react";
import { useTranslations } from "use-intl";
import { Link } from "@/lib/navigation";
import { cn } from "@/lib/utils";

/** The way in from a guide: browse the free components it is built from. */
export function SeoPageCta({
  browseHref,
  className,
}: {
  browseHref: string;
  className?: string;
}) {
  const t = useTranslations("Docs.guideArticle");

  return (
    <p className={cn("flex flex-wrap items-center gap-x-4 gap-y-2 text-sm", className)}>
      <Link
        href={browseHref}
        className="group inline-flex items-center gap-1 font-medium text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
      >
        {t("browse")}
        <ArrowRight
          aria-hidden="true"
          className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none"
        />
      </Link>
    </p>
  );
}
