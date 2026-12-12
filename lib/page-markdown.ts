// Markdown twins for the pages that have no component or guide behind them:
// the list and site pages. Each one is written to `<page path>.md` by
// scripts/build-static.ts, and each page links it with rel="alternate"
// type="text/markdown". Build scripts only: it reads every message file.
import { messages } from "@/i18n/messages";
import { seoPagePath, seoPages } from "@/lib/seo-pages";
import type { SeoPageKind } from "@/lib/seo-pages/types";
import { SITE_URL } from "@/lib/site";

const url = (path: string) => `${SITE_URL}${path}`;
const quote = (value: string) => JSON.stringify(value);

/** Frontmatter, title and summary line, the same opening as the docs guides. */
function page(path: string, title: string, description: string, body: string[]) {
  return [
    "---",
    `title: ${quote(title)}`,
    `description: ${quote(description)}`,
    `documentation: ${quote(url(path))}`,
    `markdown: ${quote(url(`${path}.md`))}`,
    "---",
    "",
    `# ${title}`,
    "",
    `> ${description}`,
    "",
    ...body,
    "",
  ].join("\n");
}

/** /guides: every guide page. */
export function seoIndexMarkdown(kind: SeoPageKind) {
  const copy = messages.Docs.guideIndex;
  const body = [
    copy.intro,
    "",
    ...seoPages(kind).map(
      (entry) => `- [${entry.heading}](${url(`${seoPagePath(kind, entry.slug)}.md`)}): ${entry.description}`,
    ),
  ];
  return page(`/${kind}`, copy.title, copy.description, body);
}

// ---------------------------------------------------------------------------
// Site pages

/** /brand: the brand system file itself, under the usual frontmatter. */
export function brandMarkdown(source: string) {
  const copy = messages.Pages.brand.meta;
  // Drop the file's own title and its note about where the page lives.
  const body = source
    .replace(/^# .*\n+/, "")
    .replace(/^A live version of this file.*\n+/m, "")
    .trim();
  return page("/brand", copy.title, copy.description, [body]);
}

/** /themes: what the theme picker does and where its CSS goes. */
export function themesMarkdown() {
  const copy = messages.Pages.themes;
  const body = [
    copy.intro,
    "",
    `- Colors: ${Object.values(copy.colors).join(", ")}`,
    `- Base grays: ${Object.values(copy.bases).join(", ")}`,
    `- Modes: ${Object.values(copy.modes).join(", ")}`,
    "",
    copy.cssHint,
    "",
    `The tokens every component uses, and how to install them: ${url("/docs/theme.md")}`,
  ];
  return page("/themes", copy.meta.title, copy.meta.description, body);
}

/** /tools/mojis: the moji studio, its views and the component behind it. */
export function mojisMarkdown() {
  const copy = messages.Pages.mojis;
  const body = [
    copy.stage.description,
    "",
    `- Views: ${copy.studio.gallery}, ${copy.studio.stage}`,
    `- Controls: ${copy.panel.shape}, ${copy.panel.expression}, ${copy.panel.background}, ${copy.panel.size}, ${copy.panel.motion}, ${copy.panel.wobble}, ${copy.panel.hover}, ${copy.panel.click}`,
    "- Install: `npx shadcn@latest add @stackui/moji`",
    "- Docs: [Moji](/components/moji.md)",
  ];
  return page("/tools/mojis", copy.meta.title, copy.meta.description, body);
}

/** /tools/avatars: the avatar studio, its views and the component behind it. */
export function avatarsMarkdown() {
  const copy = messages.Pages.avatars;
  const body = [
    copy.stage.description,
    "",
    `- Views: ${copy.studio.gallery}, ${copy.studio.stage}`,
    `- Controls: ${copy.panel.variant}, ${copy.panel.effect}, ${copy.panel.circle}, ${copy.panel.size}, ${copy.panel.motion}`,
    "- Install: `npx shadcn@latest add @stackui/avatar`",
    "- Docs: [Avatar](/components/avatar.md)",
  ];
  return page("/tools/avatars", copy.meta.title, copy.meta.description, body);
}

/** /playground: each motion type it teaches. */
export function playgroundMarkdown() {
  const copy = messages.Pages.playground;
  const types = ["spring", "tween", "stagger", "keyframes", "gestures", "layout", "scroll"] as const;
  const body = [
    copy.header.body,
    "",
    ...types.map((key) => `- **${copy[key].label}:** ${copy[key].blurb}`),
    "",
    `Motion tokens and recipes as text: ${url("/docs/motion-patterns.md")}`,
  ];
  return page("/playground", copy.meta.title, copy.meta.description, body);
}
