import { useTranslations } from "use-intl";
import { Link } from "@/lib/navigation";

/** Slim footer that closes the content column on docs pages. */
export function DocsFooter() {
  const t = useTranslations("Chrome");
  // `page` links go through the router; machine endpoints are plain anchors.
  const links = [
    { href: "/docs/ai-agents", label: t("docsPages.forCodingAgents"), page: true },
    { href: "/llms.txt", label: "llms.txt" },
  ];

  return (
    <footer className="mt-16 flex flex-col gap-4 border-t border-border pt-6 pb-2 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
      <Link prefetch={false} href="/" className="inline-flex items-center gap-2 text-foreground">
        <span className="font-medium">stackui</span>
        <span className="hidden text-muted-foreground md:inline">{t("footer.docsTagline")}</span>
      </Link>
      <nav aria-label={t("footer.label")}>
        <ul className="flex flex-wrap gap-x-4 gap-y-2">
          {links.map((item) => (
            <li key={item.href}>
              {item.page ? (
                <Link prefetch={false} href={item.href} className="transition-colors hover:text-foreground">
                  {item.label}
                </Link>
              ) : (
                <a href={item.href} className="transition-colors hover:text-foreground">
                  {item.label}
                </a>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </footer>
  );
}
