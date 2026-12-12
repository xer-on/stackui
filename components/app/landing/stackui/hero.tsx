import { useTranslations } from "use-intl";
import { Link } from "@/lib/navigation";
import { HeroAvatar } from "./hero-avatar";
import { HeroBadgeText } from "./hero-badge-text";
import { HeroSurface } from "./hero-surface";
import { InlineInstallBar } from "./inline-install-bar";
import { PixelFillButton } from "./pixel-fill-button";
import { ProximityGrid } from "./proximity-grid";
import { StatusBadge } from "./status-badge";

/**
 * The home hero, laid out like the reference landing page: a muted rounded
 * panel holding a rotating badge, a two-line headline with inline spheres,
 * the install bar and the primary CTA.
 */
export function SpaceHero() {
  const t = useTranslations("Landing.hero");
  const phrases = t.raw("badgePhrases") as string[];

  return (
    <section className="relative overflow-hidden pt-24 pb-8 md:pb-12">
      <HeroSurface className="mx-2 max-w-[77.5rem] overflow-hidden rounded-[2.5rem] bg-muted md:mx-auto">
        <ProximityGrid
          cellSize={72}
          gap={6}
          proximity={3}
          inset={7}
          className="[--proximity-cell:color-mix(in_oklab,var(--color-foreground)_5%,transparent)]"
        >
          <div className="relative flex flex-col items-center justify-center px-5 pt-12 pb-16 text-center sm:px-6 md:pt-20 md:pb-24">
          <Link
            href="/components/motion"
            className="group inline-flex items-center outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <StatusBadge
              status="online"
              primaryText="stackui"
              className="cursor-pointer select-none border-none bg-background transition-colors"
              secondaryTextClassName="inline-flex items-center gap-1.5 pr-1"
            >
              <HeroBadgeText phrases={phrases} />
            </StatusBadge>
          </Link>

          <h1 className="mt-7 max-w-5xl text-balance text-[3.125rem] font-semibold leading-[1.08] tracking-tight text-foreground sm:text-[4rem] md:text-[4.75rem] lg:text-[5.25rem]">
            {t("headline")}
            <br />
            {t("headlineWith")} <HeroAvatar variant="doodle" /> {t("headlineUi")}{" "}
            <HeroAvatar variant="lumina" className="motion-safe:animate-orb-hue" />
          </h1>

          <p className="mt-6 max-w-[58ch] text-balance text-lg leading-relaxed tracking-tight text-muted-foreground sm:text-xl">
            {t("subtitle")}
          </p>

          <div className="mt-8 flex w-full justify-center">
            <InlineInstallBar className="w-fit max-w-full" />
          </div>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row sm:flex-wrap">
            <PixelFillButton href="/components/motion">{t("browseComponents")}</PixelFillButton>
          </div>
          </div>
        </ProximityGrid>
      </HeroSurface>
    </section>
  );
}
