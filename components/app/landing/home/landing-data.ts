import { type CategoryEntry, type ComponentEntry, INSTALLABLE_COUNT } from "@/lib/registry";

/** The registry fields the landing reads for a component, small enough for the client. */
export type LandingComponent = Pick<ComponentEntry, "slug" | "name" | "launchedAt"> & {
  examples?: { previewKey: string }[];
};

export type LandingEntry = { category: string; component: LandingComponent };

function toLanding(component: ComponentEntry): LandingComponent {
  return {
    slug: component.slug,
    name: component.name,
    launchedAt: component.launchedAt,
    examples: component.examples?.slice(0, 1).map(({ previewKey }) => ({ previewKey })),
  };
}

/** The most recent launches, newest first, named after their newest variant. */
export function newEntries(source: CategoryEntry[]): (LandingEntry & { previewKey?: string })[] {
  return source
    .flatMap((category) =>
      category.components
        .filter((c) => c.launchedAt)
        .map((component) => {
          const variant = component.examples
            ?.filter((e) => e.launchedAt)
            .sort((a, b) => (b.launchedAt ?? "").localeCompare(a.launchedAt ?? ""))[0];
          return {
            category: category.slug,
            previewKey: variant?.previewKey,
            component: toLanding(
              variant ? { ...component, name: variant.name, launchedAt: variant.launchedAt } : component,
            ),
          };
        }),
    )
    .sort((a, b) => (b.component.launchedAt ?? "").localeCompare(a.component.launchedAt ?? ""));
}

export const WEB_COUNT = INSTALLABLE_COUNT;
