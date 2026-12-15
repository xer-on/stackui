<p align="center">
  <img src="public/stackui-mark.png" alt="stackui logo" width="72" />
</p>

<h1 align="center">stackui</h1>

<p align="center">
  Animated React components you own. Copy the source or install with the shadcn CLI.
</p>

<p align="center">
  <a href="https://www.stackui.space"><strong>Website</strong></a> ·
  <a href="https://www.stackui.space/components/motion">Components</a> ·
  <a href="https://www.stackui.space/guides">Guides</a> ·
  <a href="https://www.stackui.space/tools/mojis">Moji Studio</a> ·
  <a href="https://github.com/xer-on/stackui">GitHub</a>
</p>

<p align="center">
  <a href="./LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-111111?style=flat-square" /></a>
  <img alt="React 19" src="https://img.shields.io/badge/React-19-111111?style=flat-square" />
  <img alt="TypeScript strict" src="https://img.shields.io/badge/TypeScript-strict-111111?style=flat-square" />
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS-4-111111?style=flat-square" />
  <img alt="motion v12" src="https://img.shields.io/badge/motion-v12-111111?style=flat-square" />
</p>

## Overview

**stackui** is a collection of motion-first React components for modern interfaces. Every component is distributed as copy-paste source through shadcn-compatible registry endpoints, so the code lives in your project with no runtime dependency on this site.

The library covers motion primitives, composed blocks, AI-agent interfaces, charts, micro-interactions and Web Audio interface sounds. It is built with React 19, TypeScript, Tailwind CSS 4 and [motion](https://motion.dev) (Framer Motion v12). The docs site is a fully static TanStack Start build prerendered at build time and served from Cloudflare Workers static assets.

[![stackui landing page in light theme](assets/screenshots/landing-light.png)](https://www.stackui.space)

<p align="center"><sub>The stackui landing page in light theme.</sub></p>

## Why stackui

- **You own the code.** Every component ships as readable TypeScript source with its internal helpers. Copy the files or install them once; nothing calls back to stackui at runtime.
- **shadcn-compatible by default.** Install through the `@stackui` namespace or a direct registry URL. Components use shadcn semantic tokens, so they inherit your palette.
- **Motion that behaves.** Animations use named tokens from `lib/ease.ts`, animate transform and opacity, exit faster than they enter, and treat reduced motion as a designed state.
- **Accessible foundations.** Keyboard and focus behavior, focus-trapped overlays and translatable screen-reader strings through `useMessages` are part of the components.
- **Built for agents.** A static registry, `llms.txt` and a Markdown twin of every page let coding agents discover, read and install components without scraping HTML.

## Quick start

Install a component into any project that already uses shadcn/ui:

```bash
# Install from the @stackui namespace
npx shadcn@latest add @stackui/button-base

# Or from the registry URL
npx shadcn@latest add https://www.stackui.space/r/button-base.json
```

Every component page shows the raw source, so you can also copy files by hand. Internal helpers ship with the component. To set up colors and motion tokens, see [Theme setup](https://www.stackui.space/docs/theme).

## Moji Studio

[Moji Studio](https://www.stackui.space/tools/mojis) is an interactive studio for stackui's seed-driven SVG avatars. Pick a shape, expression and background, type a seed, and copy the JSX. One deterministic SVG string is drawn per seed — no network requests, fonts or images — and reduced-motion preferences keep it still.

```bash
npx shadcn@latest add @stackui/moji
```

[![Moji Studio in light theme](assets/screenshots/moji-light.png)](https://www.stackui.space/tools/mojis)

<p align="center"><sub>Moji Studio in light theme: every seed draws a different character.</sub></p>

## Explore stackui

| Section | Path | What you'll find |
|---|---|---|
| [Components](https://www.stackui.space/components/motion) | `/components/motion` | Motion primitives: buttons, tabs, menus, tooltips, breadcrumbs, color pickers |
| [Blocks](https://www.stackui.space/components/blocks) | `/components/blocks` | Composed widgets: swap, dynamic island, command palette, expandable actions |
| [AI agents](https://www.stackui.space/components/agents) | `/components/agents` | Chat layouts, prompt inputs, messages, approvals, tool results |
| [Charts](https://www.stackui.space/charts) | `/charts` | Composition, ranking, funnel, calendar and financial visualizations |
| [Micro interactions](https://www.stackui.space/micro-interactions) | `/micro-interactions` | Like, bookmark, follow, copy, send, rating and reactions |
| [Sounds](https://www.stackui.space/sounds) | `/sounds` | Interface sounds made live with Web Audio |
| [Moji Studio](https://www.stackui.space/tools/mojis) | `/tools/mojis` | Emoji-style avatars drawn from a seed string |
| [Avatar Studio](https://www.stackui.space/tools/avatars) | `/tools/avatars` | Deterministic SVG avatars from a name, with variants, effects and motion |
| [Playground](https://www.stackui.space/playground) | `/playground` | Tune spring, tween and stagger properties, watch them play and copy the motion code |
| [Themes](https://www.stackui.space/themes) | `/themes` | Pick a primary color and base gray, preview every component in light and dark, copy the CSS tokens |
| [Brand](https://www.stackui.space/brand) | `/brand` | The type scale, radius, sizes, colors, surfaces and motion tokens behind stackui |

## Guides

Step-by-step builds and practical references for React animation. Browse all guides at [stackui.space/guides](https://www.stackui.space/guides).

### Tutorials

- [Framer Motion Animated Tabs with a Sliding Indicator](https://www.stackui.space/guides/framer-motion-animated-tabs)
- [Dynamic Island in React: Build an iPhone-style Pill](https://www.stackui.space/guides/dynamic-island-react)
- [Shader Background in Next.js: Animated WebGL Hero](https://www.stackui.space/guides/shader-background-nextjs)
- [Animated Sidebar in Next.js: Collapsible shadcn-style Nav](https://www.stackui.space/guides/animated-sidebar-nextjs)
- [iOS Wheel Picker in React: Build a Scroll Time Picker](https://www.stackui.space/guides/ios-wheel-picker-react)
- [Animated Number Counter in React: Count-Up and Tickers](https://www.stackui.space/guides/animated-number-counter-react)
- [AI Chat UI in React: Build a Streaming Chat Interface](https://www.stackui.space/guides/ai-chat-ui-react)
- [Animations for AI Chat Interfaces in React](https://www.stackui.space/guides/ai-chat-animations-react)

### Comparisons and references

- [Best React Animation Libraries 2027, Compared](https://www.stackui.space/guides/best-react-animation-libraries-2027)
- [Reduced Motion in Framer Motion: useReducedMotion Guide](https://www.stackui.space/guides/reduced-motion-framer-motion)

## Documentation

- [AI agent guide](https://www.stackui.space/docs/ai-agents) — registry endpoints, WebMCP tools and the four-step agent flow.
- [Motion guides](https://www.stackui.space/docs/motion-patterns) — decision framework, motion tokens, timing, recipes and reduced motion.
- [Theme setup](https://www.stackui.space/docs/theme) — install the shadcn token layer or paste the stackui theme CSS into your `globals.css`.
- [OpenUI integration](https://www.stackui.space/docs/openui) — register stackui components with OpenUI and stream generative UI.

## For agents and machines

Every page links a Markdown twin at `<path>.md`, and the home page advertises discovery documents through `Link` headers. The machine-readable entry points are all static:

| Endpoint | Purpose |
|---|---|
| [`/llms.txt`](https://www.stackui.space/llms.txt) | Markdown discovery index in `llmstxt.org` format |
| [`/r`](https://www.stackui.space/r) | JSON catalogue of every component |
| `/r/<slug>` | Component detail with files, dependencies and source |
| [`/registry.json`](https://www.stackui.space/registry.json) | shadcn directory-compatible catalogue |
| `/r/<slug>.json` | shadcn install item with inline file content |
| `/r/<slug>/raw` | Copy-ready plain-text source |
| [`/theme.css`](https://www.stackui.space/theme.css) | Theme tokens, motion animations and surface utilities |
| `/components/<category>/<slug>.md` | Component documentation as Markdown |

## Development

Requires [Bun](https://bun.sh). From the repository root:

```bash
bun install
bun run dev             # local site on port 3000
bun run typecheck       # site and worker
bun run lint            # Biome
bun run check           # typecheck, lint, registry and message validation
bun test                # accessibility tests
bun run preview         # serve dist/client with the Worker
bun run build           # prerender every page + registry endpoints into dist/client
```

Run `bun run check` and `bun test` before opening a pull request. For architecture notes, conventions and contribution rules, read [AGENTS.md](./AGENTS.md) and [CONTRIBUTING.md](./CONTRIBUTING.md).

## Contributing

Issues and pull requests are welcome. If you are adding a component, changing behavior or fixing docs, open an issue first for larger changes so the approach can be agreed before the code is written.

## License

MIT © 2026 Rifat Rahman. See [LICENSE](./LICENSE) for details.
