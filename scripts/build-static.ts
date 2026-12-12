// Runs after `vite build`. Writes everything the site serves that isn't a
// page into dist/client: registry JSON and Markdown, llms.txt, sitemap,
// robots.txt, social cards, `_redirects` and `_headers`. Cloudflare serves the
// folder as static assets; worker/index.ts serves the /r endpoints from
// dist/client/__worker/routes.json so their headers stay exact.
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { Resvg } from "@resvg/resvg-js";
import satori from "satori";
import { buildComponentMarkdown, buildVariantMarkdown } from "../lib/component-markdown";
import { categoryPath, componentPath } from "../lib/component-paths";
import { buildGuideMarkdown, GUIDE_SLUGS } from "../lib/guide-markdown";
import { OG_SIZE } from "../lib/og";
import { ogCardElement, ogCards } from "../lib/og-cards";
import { loadCardFonts } from "../lib/og-fonts";
import {
  avatarsMarkdown,
  brandMarkdown,
  mojisMarkdown,
  playgroundMarkdown,
  seoIndexMarkdown,
  themesMarkdown,
} from "../lib/page-markdown";
import { redirectsFile } from "../lib/redirects";
import { allComponents, registry } from "../lib/registry";
import {
  allRegistryTargets,
  allShadcnTargets,
  buildEntry,
  buildIndex,
  buildShadcnItem,
  buildShadcnRegistry,
} from "../lib/registry-server";
import { robotsTxt } from "../lib/robots";
import { SITE_TAGLINE } from "../lib/seo";
import { seoPagePath, seoPages } from "../lib/seo-pages";
import { seoPageMarkdown } from "../lib/seo-pages/markdown";
import { SITE_URL } from "../lib/site";
import { sitemapXml } from "../lib/sitemap";
import { readSourceFile } from "../lib/source-files";
import { THEME_CSS } from "../lib/theme-css";
import { buildThemeItem, THEME_SLUG } from "../lib/theme-registry";
import { variantCopy } from "../lib/variant-copy";
import { allVariantPages, docsPathFor, variantPath } from "../lib/variant-pages";

const OUT = "dist/client";
/** Bodies the Worker serves live here, out of the way of public URLs. */
const WORKER_DIR = "__worker";

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, OPTIONS",
};
const CACHE = { "cache-control": "public, max-age=300, s-maxage=3600" };
const JSON_TYPE = { "content-type": "application/json" };
const RESVG_OPTIONS = { fitTo: { mode: "width" as const, value: OG_SIZE.width } };

async function write(file: string, body: string | Uint8Array) {
  const target = path.join(OUT, file);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, body);
}

const json = (data: unknown) => JSON.stringify(data);

// Several outputs share these, and each one reads and bundles source files.
function once<T>(build: () => Promise<T>) {
  let result: Promise<T> | undefined;
  return () => {
    result ??= build();
    return result;
  };
}
const registryIndex = once(buildIndex);
const shadcnRegistry = once(buildShadcnRegistry);
const variantPages = new Map(
  allVariantPages().map((ref) => [variantPath(ref.category, ref.comp.slug, ref.example.slug), ref]),
);
const markdownCache = new Map<string, ReturnType<typeof buildComponentMarkdown>>();
function componentMarkdown(categorySlug: string, slug: string) {
  const key = `${categorySlug}/${slug}`;
  let markdown = markdownCache.get(key);
  if (!markdown) {
    markdown = buildComponentMarkdown(categorySlug, slug);
    markdownCache.set(key, markdown);
  }
  return markdown;
}

// ---------------------------------------------------------------------------
// /r: served by the Worker with the exact headers the old route handlers sent.

type WorkerRoute = { asset: string; headers: Record<string, string> };
const workerRoutes: Record<string, WorkerRoute> = {};

async function workerRoute(urlPath: string, body: string, headers: Record<string, string>) {
  const asset = `/${WORKER_DIR}${urlPath === "/" ? "/index" : urlPath}.body`;
  await write(asset, body);
  workerRoutes[urlPath] = { asset, headers };
}

async function buildRegistry() {
  await workerRoute("/r", json(await registryIndex()), {
    ...JSON_TYPE,
    ...CACHE,
    ...CORS,
    link: '</llms.txt>; rel="describedby"; type="text/plain"',
  });
  await workerRoute("/r/registry.json", json(await shadcnRegistry()), {
    ...JSON_TYPE,
    ...CACHE,
    ...CORS,
    link: '</r>; rel="alternate"; type="application/json", </llms.txt>; rel="describedby"; type="text/plain"',
  });

  for (const target of allRegistryTargets()) {
    const { slug, categorySlug, pageSlug } = target;
    const entry = await buildEntry(categorySlug, slug);
    // A variant of a split page has its own docs page.
    const docsPath = docsPathFor(categorySlug, pageSlug, slug);
    if (entry) {
      await workerRoute(`/r/${slug}`, json(entry), {
        ...JSON_TYPE,
        ...CACHE,
        ...CORS,
        link: `</r/${slug}/raw>; rel="alternate"; type="text/plain", <${docsPath}.md>; rel="alternate"; type="text/markdown", </llms.txt>; rel="describedby"; type="text/plain"`,
      });
    }
    await workerRoute(`/r/${slug}/raw`, await readSourceFile(target.file), {
      "content-type": "text/plain; charset=utf-8",
      ...CACHE,
      ...CORS,
      "x-robots-tag": "noindex",
      link: `</r/${slug}>; rel="alternate"; type="application/json"`,
    });
    const variant = variantPages.get(docsPath);
    const markdown = variant
      ? await buildVariantMarkdown(categorySlug, pageSlug, variant.example.slug)
      : await componentMarkdown(categorySlug, pageSlug);
    if (markdown) {
      await workerRoute(`/r/${slug}.md`, markdown, {
        "content-type": "text/markdown; charset=utf-8",
        ...CACHE,
        ...CORS,
        "x-robots-tag": "noindex",
        link: `<${docsPath}>; rel="canonical"; type="text/html"`,
      });
    }
  }

  // stackui's extra theme tokens, a registry dependency of components using them.
  const themeItem = json(buildThemeItem());
  await workerRoute(`/r/${THEME_SLUG}.json`, themeItem, {
    ...JSON_TYPE,
    ...CACHE,
    ...CORS,
    link: '</r/registry.json>; rel="collection"; type="application/json"',
  });
  await write(`/${THEME_SLUG}.json`, themeItem);

  for (const target of allShadcnTargets()) {
    const item = await buildShadcnItem(target.categorySlug, target.slug);
    if (!item) continue;
    await workerRoute(`/r/${target.slug}.json`, json(item), {
      ...JSON_TYPE,
      ...CACHE,
      ...CORS,
      link: '</r/registry.json>; rel="collection"; type="application/json"',
    });
    // shadcn directory items at /{slug}.json: same item without file contents.
    const directoryItem = await buildShadcnItem(target.categorySlug, target.slug, {
      includeContent: false,
    });
    if (directoryItem) await write(`/${target.slug}.json`, json(directoryItem));
  }

  await write(`/${WORKER_DIR}/routes.json`, json(workerRoutes));
}

// ---------------------------------------------------------------------------
// Plain static files.

async function buildMarkdownPages() {
  // Component Markdown at the page URL plus ".md".
  for (const component of allComponents()) {
    const markdown = await componentMarkdown(component.category.slug, component.slug);
    if (!markdown) continue;
    await write(`${componentPath(component.category.slug, component.slug)}.md`, markdown);
  }
  for (const [pagePath, { category, comp, example }] of variantPages) {
    const markdown = await buildVariantMarkdown(category, comp.slug, example.slug);
    if (markdown) await write(`${pagePath}.md`, markdown);
  }
  for (const slug of GUIDE_SLUGS) {
    const markdown = buildGuideMarkdown(slug);
    if (markdown) await write(`/docs/${slug}.md`, markdown);
  }
  for (const page of seoPages("guides")) {
    await write(`${seoPagePath("guides", page.slug)}.md`, seoPageMarkdown("guides", page));
  }
  // Every other page: list and site pages.
  await write("/guides.md", seoIndexMarkdown("guides"));
  await write("/brand.md", brandMarkdown(await readFile("brand.md", "utf8")));
  await write("/themes.md", themesMarkdown());
  await write("/tools/mojis.md", mojisMarkdown());
  await write("/tools/avatars.md", avatarsMarkdown());
  await write("/playground.md", playgroundMarkdown());
}

/** Docs guides and how-to guides, as Markdown sections. */
function guideSections() {
  const sections: string[] = [];
  for (const slug of GUIDE_SLUGS) {
    const markdown = buildGuideMarkdown(slug);
    if (markdown) sections.push(markdown.trim(), "", "---", "");
  }
  for (const page of seoPages("guides")) {
    sections.push(seoPageMarkdown("guides", page).trim(), "", "---", "");
  }
  return sections;
}

/** One category's component docs, every page's Markdown in sidebar order. */
async function categorySections(categorySlug: string) {
  const sections: string[] = [];
  for (const component of allComponents()) {
    if (component.category.slug !== categorySlug) continue;
    const markdown = await componentMarkdown(component.category.slug, component.slug);
    if (markdown) sections.push(markdown.trim(), "", "---", "");
  }
  return sections;
}

/** The per-category doc files under /llms/, next to llms-full.txt. */
const LLMS_PARTS = [
  ...registry.map((category) => ({
    path: `/llms/${category.slug}.txt`,
    title: category.name,
    category: category.slug,
  })),
  { path: "/llms/guides.txt", title: "Guides", category: null },
];

/**
 * Every guide and component page's Markdown in one file, so an agent can load
 * the docs in one fetch, plus the same docs split by category under /llms/,
 * small enough for one context: an agent building chat UI loads
 * /llms/agents.txt rather than all of it.
 */
async function buildLlmsFullTxt() {
  const idx = await registryIndex();
  const header = (title: string) => [
    `# ${idx.name}${title ? `: ${title}` : ""}`,
    "",
    `> ${SITE_TAGLINE}.`,
    "",
    `Index: ${SITE_URL}/llms.txt`,
    "",
  ];
  const guides = guideSections();
  const byCategory = new Map<string, string[]>();
  for (const category of registry) byCategory.set(category.slug, await categorySections(category.slug));

  await write(
    "/llms-full.txt",
    [...header(""), ...guides, ...registry.flatMap((c) => byCategory.get(c.slug) ?? [])].join("\n"),
  );
  for (const part of LLMS_PARTS) {
    const body = part.category ? (byCategory.get(part.category) ?? []) : guides;
    await write(part.path, [...header(part.title), ...body].join("\n"));
  }
}

type RegistryIndex = Awaited<ReturnType<typeof buildIndex>>;

/** One category's pages as a Markdown list, each split page with its variants under it. */
function componentList(idx: RegistryIndex, categorySlug: string) {
  const installList = (slugs: string[]) => slugs.map((slug) => `\`${slug}\``).join(", ");
  return idx.components
    .filter((c) => c.category === categorySlug)
    .flatMap((c) => [
      `- [${c.name}](${c.markdown_url}): ${c.description} Install: ${installList(c.install_slugs)}`,
      ...[...variantPages]
        .filter(([, v]) => v.category === c.category && v.comp.slug === c.slug)
        .map(([pagePath, v]) => {
          const copy = variantCopy[v.example.installSlug];
          return `  - [${copy?.name ?? v.example.name}](${SITE_URL}${pagePath}.md): ${copy?.summary ?? v.example.description ?? ""} Install: \`${v.example.installSlug}\``;
        }),
    ]);
}

/** Each category page's Markdown twin: what the category holds and every page in it. */
async function buildCategoryMarkdown() {
  const idx = await registryIndex();
  for (const category of registry) {
    const list = componentList(idx, category.slug);
    if (!list.length) continue;
    await write(
      `${categoryPath(category.slug)}.md`,
      [
        `# ${category.name}`,
        "",
        `> ${category.description}`,
        "",
        `Install any page with \`npx shadcn@latest add @stackui/<install-slug>\`. Every page's full docs in one file: ${SITE_URL}/llms/${category.slug}.txt`,
        "",
        ...list,
        "",
      ].join("\n"),
    );
  }
}

/** llms.txt, which doubles as the home page's Markdown twin at /index.md. */
async function buildLlmsTxt() {
  const idx = await registryIndex();
  const lines = [
    `# ${idx.name}`,
    "",
    `> ${SITE_TAGLINE}.`,
    "",
    "stackui is copy-paste source, not a package: each component installs into the project with the shadcn CLI as `@stackui/<install-slug>`, with its npm dependencies and, when it uses them, stackui's extra theme tokens. Components are React with Tailwind CSS v4 and Framer Motion (`motion`), respect reduced motion, and take a `className` and `labels` for translation.",
    "",
    "## Start here",
    "",
    `1. Set up once: a shadcn project needs nothing more (run \`npx shadcn@latest init\` if it has no components.json). Without shadcn, paste ${idx.endpoints.theme_css} into globals.css.`,
    `2. Find a component: the Components list below or the index at ${idx.endpoints.index} (every page with its \`install_slugs\` and \`variants\`).`,
    `3. Read its docs before writing code: ${idx.endpoints.markdown_by_slug} has usage, every prop with its type and default, the data types its props take, composition and accessibility.`,
    "4. Install: `npx shadcn@latest add @stackui/<install-slug>`. A page that splits into variants (Button) installs only by its variants' slugs.",
    "5. Compose with the named exports in the added files. There is no runtime `stackui` package.",
    "",
    "## Endpoints",
    "",
    `- Registry index (JSON, install slugs and variants per page): ${idx.endpoints.index}`,
    `- Component docs (Markdown) by slug: ${idx.endpoints.markdown_by_slug}`,
    `- Component detail (JSON: files, dependencies, props, types): ${idx.endpoints.detail}`,
    `- Raw source (text/plain): ${idx.endpoints.raw}`,
    `- shadcn registry: ${idx.endpoints.shadcn_registry}`,
    `- Theme tokens as a shadcn item: ${idx.endpoints.theme_item}`,
    `- Theme CSS to paste: ${idx.endpoints.theme_css}`,
    `- WebMCP (in a browser tab that supports it): every page registers read-only tools on \`document.modelContext\`: \`search_components\`, \`get_component_docs\`, \`get_install_command\` and \`read_page\` (the open page as Markdown). Guide: ${SITE_URL}/docs/ai-agents#webmcp`,
    `- Discovery: API catalog at ${SITE_URL}/.well-known/api-catalog`,
    `- Docs for one category, one file each: ${LLMS_PARTS.map((part) => `${SITE_URL}${part.path}`).join(", ")}`,
    `- Every doc in one file (large): ${SITE_URL}/llms-full.txt`,
    "",
    "## Components",
    "",
    ...registry.flatMap((category) => {
      const list = componentList(idx, category.slug);
      if (!list.length) return [];
      return [
        `### ${category.name}`,
        "",
        `All ${category.name} docs in one file: ${SITE_URL}/llms/${category.slug}.txt`,
        "",
        ...list,
        "",
      ];
    }),
    "## Guides",
    "",
    `- [Theme Setup](${SITE_URL}/docs/theme.md): The tokens components use, with shadcn or as pasted CSS.`,
    `- [Motion Guides](${SITE_URL}/docs/motion-patterns.md): Purposeful motion, timing, easing, recipes, and reduced motion.`,
    `- [Agent Guide](${SITE_URL}/docs/ai-agents.md): WebMCP tools, registry endpoints, and install flows.`,
    `- [OpenUI Guide](${SITE_URL}/docs/openui.md): Register stackui components and render streamed generative interfaces.`,
    "",
    "## How-to guides",
    "",
    `- [All guides](${SITE_URL}/guides)`,
    ...seoPages("guides").map(
      (page) => `- [${page.title}](${SITE_URL}${seoPagePath("guides", page.slug)}.md): ${page.description}`,
    ),
    "",
    "## Copying by hand",
    "",
    "Without the shadcn CLI: fetch a component's detail JSON, copy every file in `files` to its `path` (component files and their internal helpers such as `@/lib/utils`, typed `util`), install its `dependencies`, and add the theme tokens once.",
    "",
  ];
  await write("/llms.txt", lines.join("\n"));
  await write("/index.md", lines.join("\n"));
}

// ---------------------------------------------------------------------------
// /.well-known: where agents look for the site's APIs.

/** RFC 9727 API catalog: the registry. */
function apiCatalog() {
  const docs = [
    { href: `${SITE_URL}/docs/ai-agents`, type: "text/html" },
    { href: `${SITE_URL}/llms.txt`, type: "text/plain" },
  ];
  return {
    linkset: [{ anchor: `${SITE_URL}/r`, "service-doc": docs }],
  };
}

async function buildOgCards() {
  const dataUri = async (file: string) =>
    `data:image/png;base64,${(await readFile(path.join("public", file))).toString("base64")}`;
  const [fonts, backgroundSrc, logoSrc] = await Promise.all([
    loadCardFonts(),
    dataUri("og/component-gallery.png"),
    dataUri("stackui-mark.png"),
  ]);
  const cards = ogCards();
  // A few at a time: each render holds the 1200x630 bitmap in memory.
  for (let index = 0; index < cards.length; index += 8) {
    await Promise.all(
      cards.slice(index, index + 8).map(async (card) => {
        const svg = await satori(ogCardElement(card, { backgroundSrc, logoSrc }), { ...OG_SIZE, fonts });
        await write(card.path, new Resvg(svg, RESVG_OPTIONS).render().asPng());
      }),
    );
  }
  return cards.length;
}

/** Response headers for the static files (Cloudflare `_headers`). */
const HEADERS = `/
  Link: </llms.txt>; rel="describedby"; type="text/plain", </index.md>; rel="alternate"; type="text/markdown", </.well-known/api-catalog>; rel="api-catalog", </docs/ai-agents>; rel="service-doc"

/.well-known/api-catalog
  Content-Type: application/linkset+json
  Access-Control-Allow-Origin: *
  Access-Control-Allow-Methods: GET, HEAD, OPTIONS
  Link: </.well-known/api-catalog>; rel="api-catalog"
  Cache-Control: public, max-age=300, s-maxage=3600

/assets/*
  Cache-Control: public, max-age=31536000, immutable

/manifest.webmanifest
  Content-Type: application/manifest+json
  Cache-Control: public, max-age=3600

/og/cards/*
  Cache-Control: public, max-age=3600

/*.md
  Content-Type: text/markdown; charset=utf-8
  Access-Control-Allow-Origin: *
  Access-Control-Allow-Methods: GET, OPTIONS
  X-Robots-Tag: noindex
  Cache-Control: public, max-age=300, s-maxage=3600

/*.json
  Access-Control-Allow-Origin: *
  Access-Control-Allow-Methods: GET, OPTIONS
  Cache-Control: public, max-age=300, s-maxage=3600

/llms.txt
  Access-Control-Allow-Origin: *
  Access-Control-Allow-Methods: GET, OPTIONS
  Cache-Control: public, max-age=300, s-maxage=3600

/llms-full.txt
  Content-Type: text/plain; charset=utf-8
  Access-Control-Allow-Origin: *
  Access-Control-Allow-Methods: GET, OPTIONS
  Cache-Control: public, max-age=300, s-maxage=3600

/llms/*
  Content-Type: text/plain; charset=utf-8
  Access-Control-Allow-Origin: *
  Access-Control-Allow-Methods: GET, OPTIONS
  Cache-Control: public, max-age=300, s-maxage=3600

/theme.css
  Access-Control-Allow-Origin: *
  Access-Control-Allow-Methods: GET, OPTIONS
  Cache-Control: public, max-age=300, s-maxage=3600

/__worker/*
  X-Robots-Tag: noindex
`;

const started = Date.now();
await rm(path.join(OUT, WORKER_DIR), { recursive: true, force: true });
await buildRegistry();
await buildMarkdownPages();
await Promise.all([
  buildLlmsTxt(),
  buildCategoryMarkdown(),
  write("/.well-known/api-catalog", JSON.stringify(apiCatalog(), null, 2)),
  buildLlmsFullTxt(),
  write("/registry.json", json(await shadcnRegistry())),
  write("/theme.css", THEME_CSS),
  write("/sitemap.xml", sitemapXml()),
  write("/robots.txt", robotsTxt()),
  write("/_redirects", redirectsFile()),
  write("/_headers", HEADERS),
]);
const cardCount = await buildOgCards();
console.log(
  `Static build: ${Object.keys(workerRoutes).length} registry responses, ${cardCount} social cards, in ${((Date.now() - started) / 1000).toFixed(1)}s.`,
);
