import { notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import { useFormatter, useTranslations } from "use-intl";
import { JsonLd, type JsonLdSchema } from "@/components/app/analytics/json-ld";
import { ComponentGuide } from "@/components/app/docs/component-guide";
import { CopyPage } from "@/components/app/docs/copy-page";
import { AnchorHeading } from "@/components/app/docs/heading-anchor";
import { InstallBlock } from "@/components/app/docs/install-block";
import { PagePager, PagePagerButtons } from "@/components/app/docs/page-pager";
import { PropsTable } from "@/components/app/docs/props-table";
import { type RelatedItem, RelatedSection } from "@/components/app/docs/related-section";
import { getTranslations } from "@/i18n/server";
import { componentDates } from "@/lib/component-dates";
import { categoryPath, componentPath } from "@/lib/component-paths";
import { componentSeo } from "@/lib/component-seo";
import { componentSummaries } from "@/lib/component-summaries";
import { sourceBundle, sourceRef } from "@/lib/source-bundle";
import { prepareSources, preloadVisibleSources } from "@/lib/source-file-fn";
import { getComponentProps } from "@/lib/props-extractor";
import { findCategory, findComponent } from "@/lib/registry";
import {
  breadcrumbJsonLd,
  componentJsonLd,
  componentKeywords,
  relatedComponents,
} from "@/lib/seo";
import { pageUrlFor } from "@/lib/signature";
import { soundApiDocs } from "@/lib/sound-api-docs";
import { variantCopy } from "@/lib/variant-copy";
import { isSplitPage, variantPath } from "@/lib/variant-pages";
import { DefaultTabs } from "./component-page/default-tabs";
import { ExampleBlock } from "./component-page/example-block";
import { componentMetadata } from "./component-page/metadata";
import type {
  ComponentPageInput,
  ExampleData,
  SourceView,
  VariantCardData,
} from "./component-page/types";
import { VariantCard } from "./component-page/variant-card";

/**
 * Everything a component page shows that needs the repository or Shiki:
 * sources, usage files, props docs and the manual install files. Runs at
 * build time; client navigation fetches the result as static JSON.
 */
export const getComponentPage = createServerFn({ method: "GET" })
  .middleware([staticFunctionMiddleware])
  .validator((input: ComponentPageInput) => input)
  .handler(async ({ data: { category, slug } }) => {
    const cat = findCategory(category);
    const comp = findComponent(category, slug);
    if (!cat || !comp) return null;

    const t = getTranslations("Docs.component");
    const seo = componentSeo[comp.slug];
    const title = seo?.title ?? t("seoTitle", { name: comp.name });
    const description =
      seo?.description ?? t("metaDescription", { description: comp.description });
    const catName = cat.name;
    const pageUrl = pageUrlFor(cat.slug, comp.slug);

    // A page of separate components links to one page per variant instead of
    // rendering every variant's code here.
    const split = isSplitPage(comp);
    const variants: VariantCardData[] = split
      ? (comp.examples ?? []).map((example) => {
          const copy = example.installSlug ? variantCopy[example.installSlug] : undefined;
          return {
            slug: example.slug,
            name: copy?.name ?? example.name,
            previewKey: example.previewKey,
            href: variantPath(cat.slug, comp.slug, example.slug),
          };
        })
      : [];

    const examples: ExampleData[] = [];
    const examplesShareSource =
      (comp.examples?.length ?? 0) > 1 &&
      new Set(comp.examples?.map((example) => example.file)).size === 1;
    for (const [index, example] of (split ? [] : (comp.examples ?? [])).entries()) {
      const usageFile = example.usageFile ?? example.previewFile;
      const showApi = !examplesShareSource || index === (comp.examples?.length ?? 0) - 1;
      const [usage, bundle] = await Promise.all([
        sourceRef(usageFile),
        sourceBundle({
          category: cat.slug,
          installSlug: example.installSlug ?? comp.slug,
          mainFile: example.file,
          pageUrl,
        }),
      ]);
      examples.push({
        example,
        usage,
        bundle,
        propsDocs: showApi ? getComponentProps(example.file) : [],
      });
    }

    let main: SourceView | null = null;
    if (!comp.examples?.length) {
      const usageFile = comp.usageFile ?? `components/previews/${category}/${slug}.preview.tsx`;
      const [usage, bundle] = await Promise.all([
        sourceRef(usageFile),
        sourceBundle({ category: cat.slug, installSlug: comp.slug, mainFile: comp.file, pageUrl }),
      ]);
      main = { usage, bundle };
    }
    const hasVariantInstallCommands = split || examples.some(({ example }) => example.installSlug);
    // The page-level install: the main component, or the one component its
    // examples share.
    const manual = hasVariantInstallCommands
      ? null
      : (main?.bundle ??
        (await sourceBundle({ category: cat.slug, installSlug: comp.slug, mainFile: comp.file, pageUrl })));
    await prepareSources([
      ...examples.flatMap(({ usage, bundle }) => [usage, ...bundle.files]),
      ...(main ? [main.usage, ...main.bundle.files] : []),
      ...(manual ? manual.files : []),
    ]);

    const related: RelatedItem[] = relatedComponents(cat.slug, comp.slug, 3);


    const jsonLd: JsonLdSchema[] = [
      breadcrumbJsonLd([
        { name: "stackui", path: "/" },
        { name: catName, path: categoryPath(cat.slug) },
        { name: comp.name, path: componentPath(cat.slug, comp.slug) },
      ]),
      componentJsonLd(cat, comp, { headline: title, description }),
    ];

    return {
      metadata: componentMetadata({
        catSlug: cat.slug,
        comp,
        keywords: componentKeywords(cat, comp),
        title,
        description,
        imageAlt: t("ogImageAlt", { name: comp.name }),
      }),
      jsonLd,
      catSlug: cat.slug,
      catName,
      comp,
      englishName: comp.name,
      summary: componentSummaries[comp.slug] ?? null,
      examples,
      variants,
      main,
      manual,
      hasVariantInstallCommands,
      propsDocs: comp.examples?.length
        ? []
        : cat.slug === "sounds"
          ? soundApiDocs(comp.slug)
          : getComponentProps(comp.file),
      related,
      updatedAt: componentDates(cat.slug, comp.slug).updatedAt,
    };
  });

export type ComponentPageData = NonNullable<Awaited<ReturnType<typeof getComponentPage>>>;

/** Loader for every route that renders a component page. */
export async function loadComponentPage(input: ComponentPageInput) {
  const data = await getComponentPage({ data: input });
  if (!data) throw notFound();
  await preloadVisibleSources([...data.examples, ...(data.main ? [data.main] : [])]);
  return data;
}

export function ComponentPage({ data }: { data: ComponentPageData }) {
  const t = useTranslations("Docs.component");
  const format = useFormatter();
  const { comp, catSlug } = data;

  return (
    <div className="min-w-0">
      <JsonLd data={data.jsonLd} />
      <div id="overview" className="scroll-mt-24">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <AnchorHeading
              as="h1"
              headingClassName="text-3xl font-medium tracking-tight text-foreground"
            >
              {comp.name}
            </AnchorHeading>
            {data.summary ? (
              <p className="mt-2 max-w-xl text-pretty text-muted-foreground">{data.summary}</p>
            ) : null}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <CopyPage
              pageUrl={pageUrlFor(catSlug, comp.slug)}
              markdownPath={`${componentPath(catSlug, comp.slug)}.md`}
              componentName={data.englishName}
            />
            {/* Hidden on phones, as Copy Page is; the pager at the foot of
                the page covers them. */}
            <PagePagerButtons category={catSlug} slug={comp.slug} className="hidden sm:flex" />
          </div>
        </div>
      </div>

      {data.variants.length ? (
        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {data.variants.map((variant) => (
            <VariantCard key={variant.slug} variant={variant} component={comp} category={catSlug} />
          ))}
        </div>
      ) : data.examples.length ? (
        <div className="mt-12 flex flex-col gap-20">
          {data.examples.map((example) => (
            <ExampleBlock
              key={example.example.slug}
              data={example}
            />
          ))}
        </div>
      ) : data.main ? (
        <DefaultTabs category={catSlug} slug={comp.slug} {...data.main} />
      ) : null}

      {!data.hasVariantInstallCommands ? (
        <section id="install" className="mt-12 scroll-mt-24 border-t border-border pt-8">
          <div className="min-w-0">
            <AnchorHeading section="install" headingClassName="text-sm font-medium text-foreground">
              {t("install")}
            </AnchorHeading>
            <p className="mt-1 text-sm text-muted-foreground">{t("installDescription")}</p>
            <div className="mt-3">
              <InstallBlock slug={comp.slug} bundle={data.manual} />
            </div>
          </div>
        </section>
      ) : null}

      {data.propsDocs.length ? (
        <section id="api-reference" className="mt-12 scroll-mt-24 border-t border-border pt-8">
          <AnchorHeading
            section="api-reference"
            headingClassName="text-sm font-medium text-foreground"
          >
            {t("apiReference")}
          </AnchorHeading>
          <div className="mt-4">
            <PropsTable docs={data.propsDocs} idPrefix="api-reference" />
          </div>
        </section>
      ) : null}

      {comp.guide ? <ComponentGuide guide={comp.guide} /> : null}

      <RelatedSection related={data.related} />

            <p className="mt-6 text-xs text-muted-foreground">
        {t.rich("updated", {
          date: format.dateTime(new Date(`${data.updatedAt}T00:00:00Z`), {
            dateStyle: "medium",
            timeZone: "UTC",
          }),
          time: (chunks) => <time dateTime={data.updatedAt}>{chunks}</time>,
        })}
      </p>
      <PagePager category={catSlug} slug={comp.slug} />
    </div>
  );
}
