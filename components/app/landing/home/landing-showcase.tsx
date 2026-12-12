import { ArrowUpRight } from "lucide-react";
import { useTranslations } from "use-intl";
import { FrostBlurred } from "@/components/app/chrome/frost-blurred";
import { SiteFooter } from "@/components/app/chrome/site-footer";
import { SpaceHero } from "@/components/app/landing/stackui/hero";
import { LandingDock } from "@/components/app/landing/stackui/landing-dock";
import { ProximityGrid } from "@/components/app/landing/stackui/proximity-grid";
import { FavoritesProvider } from "@/lib/favorites";
import { PackageManagerProvider } from "@/lib/package-manager";
import { allComponents, INSTALLABLE_COUNT, registry } from "@/lib/registry";
import { LandingButton } from "./landing-button";
import { LiveTile } from "./live-tile";
import { wallTiles } from "./wall-picks";

/**
 * The home page: the landing hero, then the registry as a bento of live
 * components with the catalog's numbers under it.
 */
export function LandingShowcase() {
  const t = useTranslations("Landing");
  const tiles = wallTiles(registry);
  const stats = [
    { value: allComponents().length, label: t("registry.stats.components") },
    { value: INSTALLABLE_COUNT, label: t("registry.stats.installable") },
    {
      value: registry.flatMap((c) => c.components).reduce((n, c) => n + (c.examples?.length ?? 0), 0),
      label: t("registry.stats.previews"),
    },
    { value: registry.length, label: t("registry.stats.categories") },
    { value: "MIT", label: t("registry.stats.license") },
  ];

  return (
    <PackageManagerProvider>
      <FavoritesProvider>
        <div className="relative isolate">
          <ProximityGrid
            cellSize={72}
            gap={6}
            proximity={3}
            inset={7}
            className="pointer-events-none fixed inset-0 -z-10 [--proximity-cell:color-mix(in_oklab,var(--color-foreground)_5%,transparent)]"
          />
          <SpaceHero />

          <section
            aria-labelledby="landing-registry"
            className="mx-auto mt-24 max-w-7xl px-4 text-center sm:px-6"
          >
            <span className="inline-flex items-center rounded-full border border-border px-3 py-1 text-xs font-medium text-muted-foreground">
              {t("registry.badge")}
            </span>
            <h2
              id="landing-registry"
              className="mt-4 text-[34px] font-semibold tracking-tight sm:text-[46px] md:text-[54px]"
            >
              {t("registry.title")}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-balance text-sm text-muted-foreground sm:text-base">
              {t("registry.subtitle")}
            </p>

            {/* Bento of real components, playable in place: the grid rows carry the
                reference card's height. */}
            <div className="mt-8 grid grid-flow-dense grid-cols-1 gap-4 text-left [grid-auto-rows:7.5rem] sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
              {tiles.slice(0, 9).map((tile) => (
                <div key={tile.key} className={tile.rows === 3 ? "row-span-3" : "row-span-2"}>
                  <LiveTile tile={tile} />
                </div>
              ))}
            </div>

            <div className="mt-10 grid grid-cols-2 gap-4 text-left sm:grid-cols-3 lg:grid-cols-5">
              {stats.map((stat) => (
                <div key={stat.label} className="rounded-2xl bg-card p-6">
                  <p className="text-3xl font-semibold tracking-tight sm:text-4xl">{stat.value}</p>
                  <p className="mt-2 text-sm text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </div>

            <div className="mt-10 flex justify-center">
              <LandingButton href="/components/motion">
                {t("registry.explore")}
                <ArrowUpRight aria-hidden="true" />
              </LandingButton>
            </div>
          </section>

          <SiteFooter />
          <FrostBlurred className="fixed z-[9]" height="clamp(3.5rem,9vw,7rem)" />
          <LandingDock />
        </div>
      </FavoritesProvider>
    </PackageManagerProvider>
  );
}
