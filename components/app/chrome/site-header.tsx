"use client";

import { useTranslations } from "use-intl";
import { HeaderControls } from "@/components/app/chrome/header-controls";
import { HeaderNav } from "@/components/app/chrome/header-nav";
import { LogoAvatar } from "@/components/app/chrome/logo-avatar";
import { MobileNav } from "@/components/app/chrome/mobile-nav";
import { SiteSearch } from "@/components/app/chrome/site-search";
import { ChromeButton } from "@/components/app/landing/stackui/chrome-button";
import { Link, usePathname } from "@/lib/navigation";
import { cn } from "@/lib/utils";

/**
 * The floating pill header: logo and navigation left, search, controls and
 * the primary action right.
 */
export function SiteHeader() {
  const t = useTranslations("Chrome.header");
  const pathname = usePathname();

  return (
    <header
      className={cn(
        "pointer-events-none sticky top-3 z-50 mx-auto w-full max-w-6xl px-3 sm:px-4 md:px-6 2xl:max-w-7xl",
        // The home hero panel rises under the pill; other pages keep their flow.
        pathname === "/" ? "-mb-17" : "mb-3",
      )}
    >
      <div className="pointer-events-auto relative mx-auto flex h-14 items-center justify-between gap-3 rounded-2xl border border-border bg-background px-3 backdrop-blur-lg transition-colors duration-300 md:px-4 lg:px-6">
        <div className="flex min-w-0 items-center gap-4 lg:gap-5">
          <Link
            href="/"
            className="group inline-flex items-center gap-2.5 text-foreground transition-transform motion-safe:active:scale-[0.97]"
          >
            <LogoAvatar />
            <span className="text-sm font-semibold tracking-tight">stackui</span>
          </Link>
          <HeaderNav pathname={pathname} />
        </div>

        <div className="flex min-w-0 items-center justify-end gap-1.5 sm:gap-2">
          <div className="mr-1 hidden w-full flex-1 sm:block md:w-auto md:flex-none">
            <SiteSearch />
          </div>
          <a
            href="https://github.com/xer-on/stackui"
            target="_blank"
            rel="noreferrer"
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-card text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground"
          >
            <span className="sr-only">{t("github")}</span>
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-4">
              <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55 0-.27-.01-1.16-.02-2.1-3.2.7-3.88-1.36-3.88-1.36-.52-1.32-1.28-1.67-1.28-1.67-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.81 1.19 1.84 1.19 3.1 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14 0 1.55-.01 2.79-.01 3.17 0 .3.21.67.8.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
            </svg>
          </a>
          <HeaderControls />
          <ChromeButton
            href="/components/motion"
            label={t("cta")}
            className="hidden sm:inline-flex lg:hidden xl:inline-flex"
          />
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
