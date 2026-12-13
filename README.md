# stackui

Animated React components, distributed as copy-paste source through shadcn-compatible registry endpoints. Copy the file, or install it with the shadcn CLI into any project that already uses shadcn/ui.

Built with React 19, TypeScript, Tailwind CSS 4 and [motion](https://motion.dev) (Framer Motion v12). The docs site is a fully static TanStack Start build, served from Cloudflare Workers static assets.

## Install

```bash
# shadcn namespace
npx shadcn@latest add @stackui/button-base

# direct URL
npx shadcn@latest add https://www.stackui.space/r/button-base.json
```

Every component page also shows the raw source, so you can copy files instead. Internal helpers ship with the component; no runtime dependency on this site.

## What is in the box

| Section | Path | What it holds |
|---|---|---|
| Components | `/components/motion` | Motion primitives: buttons, tabs, menus, tooltips, breadcrumbs, color pickers |
| Blocks | `/components/blocks` | Composed widgets: swap, dynamic island, command palette, expandable actions |
| AI agents | `/components/agents` | Chat layouts, prompt inputs, messages, approvals, tool results |
| Charts | `/charts` | Composition, ranking, funnel, calendar and financial visualizations |
| Micro interactions | `/micro-interactions` | Like, bookmark, follow, copy, send, rating and reactions |
| Sounds | `/sounds` | Interface sounds made live with Web Audio |

## Development

```bash
bun install
bun run dev             # local site on port 3000
bun run typecheck       # site and worker
bun run lint            # Biome
bun run check           # typecheck, lint, registry and message validation
bun test                # accessibility tests
bun run build           # prerender every page + registry endpoints into dist/client
```

The machine surface lives at `/r` (`/r/<slug>.json` for shadcn, `/r/<slug>/raw` for plain source), plus `/registry.json`, `/llms.txt` and a Markdown twin for every page.

## License

MIT. See [LICENSE](./LICENSE).
