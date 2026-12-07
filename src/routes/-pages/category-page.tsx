import { notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import { useTranslations } from "use-intl";
import { JsonLd, type JsonLdSchema } from "@/components/app/analytics/json-ld";
import { InteractionGallery } from "@/components/app/docs/interaction-gallery";
import { SoundGallery } from "@/components/app/docs/sound-gallery";
import { LandingComponentCard } from "@/components/app/landing/landing-component-card";
import { getTranslations } from "@/i18n/server";
import { categoryPath } from "@/lib/component-paths";
import { pageMetadata } from "@/lib/head";
import { ogImagePath } from "@/lib/og-paths";
import { type ComponentEntry, findCategory } from "@/lib/registry";
import { breadcrumbJsonLd, categoryJsonLd } from "@/lib/seo";

/** Copy per category in messages Docs.category; unknown categories read as motion. */
const CONTENT_KEYS = [
  "motion",
  "blocks",
  "charts",
  "micro-interactions",
  "sounds",
  "agents",
] as const;
type ContentKey = (typeof CONTENT_KEYS)[number];

function contentKey(slug: string): ContentKey {
  return CONTENT_KEYS.find((key) => key === slug) ?? "motion";
}

const AGENT_CATEGORY_GROUPS = [
  {
    id: "conversation",
    key: "conversation",
    slugs: ["prompt-input", "message", "message-bubble", "message-scroller"],
  },
  {
    id: "responses",
    key: "responses",
    slugs: ["streaming-response", "image-generation", "citations"],
  },
  {
    id: "progress",
    key: "progress",
    slugs: ["loading-states", "todo-list", "agent-activity"],
  },
  {
    id: "tools",
    key: "tools",
    slugs: ["tool-result", "code-block", "file-diff"],
  },
  {
    id: "human-control",
    key: "humanControl",
    slugs: ["tool-approval", "approval-card"],
  },
] as const;

type CategoryPageInput = { category: string };

type AgentGroup = {
  id: string;
  title: string;
  description: string;
  components: ComponentEntry[];
};

/**
 * A category listing: cards, agent groups, metadata and JSON-LD.
 */
export const getCategoryPage = createServerFn({ method: "GET" })
  .middleware([staticFunctionMiddleware])
  .validator((input: CategoryPageInput) => input)
  .handler(async ({ data: { category } }) => {
    const rawCat = findCategory(category);
    if (!rawCat) return null;

    const t = getTranslations("Docs.category");
    // Cards never show the guide; keep it out of the page data.
    const cat = {
      ...rawCat,
      components: rawCat.components.map(({ guide: _guide, ...comp }) => comp),
    };
    const key = contentKey(cat.slug);
    const title = t(`${key}.title`);
    const description = t(`${key}.description`);
    const path = categoryPath(cat.slug);

    const metadata = pageMetadata({
      path,
      title,
      description,
      image: ogImagePath("category", cat.slug),
      imageAlt: t("ogImageAlt", { name: cat.name }),
      types: { "text/markdown": `${path}.md`, "application/json": "/registry.json" },
      keywords: [
        `${rawCat.name} components`,
        "React motion components",
        "best motion components",
        "free motion components",
        "open source motion components",
        "framer motion components",
        "best framer motion components",
        "framer motion templates",
        "Tailwind CSS components",
        "shadcn-compatible components",
        "shadcn registry",
        "stackui",
        ...rawCat.components.map((comp) => comp.name),
      ],
    });

    const jsonLd: JsonLdSchema[] = [
      breadcrumbJsonLd([
        { name: "stackui", path: "/" },
        { name: cat.name, path },
      ]),
      categoryJsonLd(rawCat),
    ];

    const agentGroups: AgentGroup[] =
      cat.slug === "agents"
        ? AGENT_CATEGORY_GROUPS.map((group) => ({
            id: group.id,
            title: t(`agentGroups.${group.key}.title`),
            description: t(`agentGroups.${group.key}.description`),
            components: group.slugs.flatMap((slug) => {
              const component = cat.components.find((item) => item.slug === slug);
              return component ? [component] : [];
            }),
          }))
        : [];

    return {
      metadata,
      jsonLd,
      slug: cat.slug,
      name: cat.name,
      contentKey: key,
      components: cat.components,
      agentGroups,
    };
  });

export type CategoryPageData = NonNullable<Awaited<ReturnType<typeof getCategoryPage>>>;

/** Loader for the category listing routes. */
export async function loadCategoryPage(input: CategoryPageInput) {
  const data = await getCategoryPage({ data: input });
  if (!data) throw notFound();
  return data;
}

const GRID_CLASS =
  "grid grid-cols-1 gap-4 [grid-auto-rows:17rem] sm:grid-cols-2 2xl:grid-cols-3";

export function CategoryPage({ data }: { data: CategoryPageData }) {
  const t = useTranslations("Docs.category");
  const { slug, contentKey: key, components, agentGroups } = data;

  // The gallery has its own layout: a narrower centred column with a
  // centred heading and one line under it. No breadcrumb, and no platform
  // switch (web only).
  if (slug === "sounds") {
    return (
      <div className="mx-auto w-full max-w-5xl pt-8 sm:pt-14">
        <JsonLd data={data.jsonLd} />
        <header className="mx-auto max-w-xl text-center">
          <h1 className="text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
            {t("sounds.heading")}
          </h1>
          <p className="mt-3 text-muted-foreground">{t("sounds.subheading")}</p>
        </header>
        <SoundGallery />
      </div>
    );
  }

  if (slug === "micro-interactions") {
    return (
      <div className="mx-auto w-full max-w-5xl pt-8 sm:pt-14">
        <JsonLd data={data.jsonLd} />
        <header className="mx-auto max-w-xl text-center">
          <h1 className="text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
            {t("micro-interactions.heading")}
          </h1>
          <p className="mt-3 text-muted-foreground">{t("micro-interactions.subheading")}</p>
        </header>
        <InteractionGallery components={components} />
      </div>
    );
  }

  return (
    <div>
      <JsonLd data={data.jsonLd} />
      <h1 className="text-3xl font-medium tracking-tight text-foreground">
        {t(`${key}.heading`)}
      </h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">{t(`${key}.description`)}</p>
      <div>
        {agentGroups.length ? (
          <div className="mt-12 space-y-14">
            {agentGroups.map((group) => (
              <section key={group.id} id={group.id} className="scroll-mt-24">
                <div className="max-w-2xl">
                  <h2 className="text-xl font-medium tracking-tight text-foreground">
                    {group.title}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {group.description}
                  </p>
                </div>
                <div className={`mt-5 ${GRID_CLASS}`}>
                  {group.components.map((comp) => (
                    <LandingComponentCard key={comp.slug} component={comp} category={slug} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : components.length ? (
          <section className="mt-10">
            <h2 className="font-display text-xs font-medium uppercase text-muted-foreground">
              {t(`${key}.allLabel`)}
            </h2>
            <div className={`mt-4 ${GRID_CLASS}`}>
              {components.map((comp) => (
                <LandingComponentCard key={comp.slug} component={comp} category={slug} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
