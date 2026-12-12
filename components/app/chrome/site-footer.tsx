import type { ComponentProps, ReactNode } from "react";
import { useTranslations } from "use-intl";
import { categoryPath } from "@/lib/component-paths";
import { Link } from "@/lib/navigation";
import { FooterWordmark } from "./footer-wordmark";

// A constant, not `new Date()`: prerendered HTML and the client must render the same year.
const COPYRIGHT_YEAR = 2026;

type FooterLink = { href: string; label: string };

/** Site pages go through the router; machine files stay plain anchors. */
function FooterAnchor({
  href,
  children,
  ...props
}: Omit<ComponentProps<"a">, "href"> & { href: string; children: ReactNode }) {
  if (href.startsWith("/") && !href.includes(".")) {
    return (
      <Link prefetch={false} href={href} {...props}>
        {children}
      </Link>
    );
  }
  return <a href={href} {...props}>{children}</a>;
}

const LINK = "text-sm text-muted-foreground transition-colors hover:text-foreground";

/**
 * The site footer: the brand and three short link columns, then a bottom bar
 * with the copyright, then the "stack" keycaps to sign off. Individual
 * components are linked from the sidebar, category pages and sitemap, not here.
 */
export function SiteFooter() {
  const t = useTranslations("Chrome");

  const columns: { id: string; title: string; links: FooterLink[] }[] = [
    {
      id: "library",
      title: t("footer.columns.library"),
      links: [
        { href: categoryPath("motion"), label: t("header.components") },
        { href: categoryPath("blocks"), label: t("header.blocks") },
        { href: categoryPath("agents"), label: t("header.agents") },
        { href: categoryPath("charts"), label: t("header.charts") },
        { href: categoryPath("micro-interactions"), label: t("header.micro-interactions") },
        { href: categoryPath("sounds"), label: t("header.sounds") },
        { href: "/tools/mojis", label: t("header.moji") },
        { href: "/tools/avatars", label: t("header.avatars") },
      ],
    },
    {
      id: "learn",
      title: t("footer.columns.learn"),
      links: [
        { href: "/docs/motion-patterns", label: t("header.motionGuides") },
        { href: "/guides", label: t("header.howToGuides") },
        { href: "/docs/theme", label: t("docsPages.theming") },
      ],
    },
    {
      id: "agents",
      title: t("footer.columns.agents"),
      links: [
        { href: "/docs/ai-agents", label: t("footer.agentGuide") },
        { href: "/llms.txt", label: "llms.txt" },
      ],
    },
  ];

  return (
    <footer className="relative isolate overflow-hidden border-t border-border/60">
      <div className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-2 gap-x-8 gap-y-10 px-4 pt-14 pb-8 md:grid-cols-4">
        {/* Brand: its own row until the columns fit beside it. */}
        <div className="col-span-2 max-w-xs md:col-span-1">
          <Link prefetch={false} href="/" className="inline-flex items-center">
            <span className="text-lg font-medium tracking-[-0.01em] text-foreground">stackui</span>
          </Link>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{t("footer.description")}</p>
        </div>

        {columns.map((column) => (
          <nav key={column.id} aria-label={column.title}>
            <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">{column.title}</p>
            <ul className="mt-4 space-y-2.5">
              {column.links.map((link) => (
                <li key={link.href}>
                  <FooterAnchor href={link.href} className={LINK}>
                    {link.label}
                  </FooterAnchor>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div className="col-span-full border-t border-border/60 pt-6 text-sm text-muted-foreground">
          <p>{t("footer.copyright", { year: COPYRIGHT_YEAR })}</p>
        </div>
      </div>

      <FooterWordmark />
    </footer>
  );
}
