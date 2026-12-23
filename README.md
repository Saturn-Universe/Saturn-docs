# Saturn Docs

Official bilingual documentation site for [Saturn](https://github.com/Saturn-Universe/Saturn) and the Saturn Universe Mode ecosystem, built with [VitePress](https://vitepress.dev/).

- **Live site (GitHub Pages)**: `https://saturn-universe.github.io/Saturn-docs/`
- **Core runtime**: [Saturn-Universe/Saturn](https://github.com/Saturn-Universe/Saturn)
- **Official Mode bundles**: [arena-mode](https://github.com/Saturn-Universe/arena-mode) · [knowledge-wiki](https://github.com/Saturn-Universe/knowledge-wiki)

## Local Development

```bash
pnpm install
pnpm dev
```

Build production static output (including VitePress dead-link checks):

```bash
pnpm build
pnpm preview
```

If deploying to a custom domain at the root path `/`, override `DOCS_BASE=/` at build time:

```bash
DOCS_BASE=/ pnpm build
```

## Directory Structure

- `docs/` — Simplified Chinese (`zh-CN`, default locale)
- `docs/en/` — English (`en-US`)
- `docs/.vitepress/` — VitePress configuration and theme customization
- `docs/public/assets/` — Shared brand marks and architecture diagrams
