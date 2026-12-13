import type { ReactElement } from "react";
import { ogImage } from "@/lib/og";
import { type OgCardKind, ogImagePath } from "@/lib/og-paths";
import { allComponents, registry } from "@/lib/registry";
import { clampText } from "@/lib/seo";
import { seoPagePath, seoPages } from "@/lib/seo-pages";
import { SITE_URL } from "@/lib/site";
import { variantCopy } from "@/lib/variant-copy";
import { allVariantPages } from "@/lib/variant-pages";

// The card art has room for roughly this much body text before it overflows.
const OG_DESCRIPTION_LIMIT = 120;

const PAGE_CARDS = {
  openui: {
    title: "OpenUI + stackui",
    description:
      "Register animated React components, generate OpenUI Lang, and render an interactive UI stream.",
    label: "Integration guide",
    command: "www.stackui.space/docs/openui",
  },
  guides: {
    title: "React animation guides",
    description:
      "How to build common animated React interfaces, step by step, with stackui components.",
    label: "Guides",
    command: "www.stackui.space/guides",
  },
} as const;

type Card = {
  /** Published path, e.g. /og/cards/component/button.png. */
  path: string;
  kind?: OgCardKind;
  slug?: string;
  title: string;
  description: string;
  label: string;
  command: string;
  homepage: boolean;
};

/**
 * Every social card the site links, rendered to PNG once per build by
 * scripts/build-static.ts. Same card art as the old /api/og route.
 */
export function ogCards(): Card[] {
  const card = (
    kind: OgCardKind | undefined,
    slug: string | undefined,
    fields: Omit<Card, "path" | "kind" | "slug" | "homepage" | "description"> & {
      description: string;
    },
  ): Card => ({
    path: ogImagePath(kind, slug),
    kind,
    slug,
    homepage: !kind,
    ...fields,
    description: clampText(fields.description, OG_DESCRIPTION_LIMIT),
  });

  return [
    card(undefined, undefined, {
      title: "stackui",
      description: "Animated components. Ready to make yours.",
      label: "Motion components",
      command: "npx shadcn add @stackui/...",
    }),
    ...allComponents().map((component) =>
      card("component", component.slug, {
        title: component.name,
        description: component.description,
        label: "Component",
        command: `npx shadcn add @stackui/${component.slug}`,
      }),
    ),
    ...allVariantPages().map(({ example }) => {
      const copy = variantCopy[example.installSlug];
      return card("variant", example.installSlug, {
        title: copy?.name ?? example.name,
        description: copy?.description ?? example.description ?? "",
        label: "Component",
        command: `npx shadcn add @stackui/${example.installSlug}`,
      });
    }),
    ...registry.map((category) =>
      card("category", category.slug, {
        title: category.name,
        description: category.description,
        label: category.name,
        command: "npx shadcn add @stackui/...",
      }),
    ),
    ...Object.entries(PAGE_CARDS).map(([slug, page]) => card("page", slug, page)),
    ...seoPages("guides").map((page) =>
      card("guide", page.slug, {
        title: page.heading,
        description: page.description,
        label: "Guide",
        command: `${SITE_URL}${seoPagePath("guides", page.slug)}`,
      }),
    ),
  ];
}

export function ogCardElement(
  card: Card,
  assets: { backgroundSrc: string; logoSrc: string },
): ReactElement {
  return ogImage({ ...card, ...assets });
}
