# AGENTS.md

This file provides shared project guidance for coding agents working in this repository. `CLAUDE.md` is a relative symlink to this file.

## Project Overview

Angular 22 portfolio website for ShivamNagpal.dev with Tailwind CSS 3 and Angular Material. Hosted on Cloudflare. Uses **Static Site Generation (SSG)**: every route in `routes.txt` (generated at build time from `routes.base.txt` + content) is pre-rendered into a real `index.html` (output under `dist/portfolio-angular-app/browser/<route>/index.html`) for SEO, then hydrated client-side. The codebase also includes Express SSR support (`server.ts`), but production deploys serve the static pre-rendered output, not the SSR server.

## Commands

- `npm start` — Dev server at localhost:4200
- `npm run build` — Full build (registers git hooks, runs prettier check, then `ng build`)
- `npm test` — Run tests headless (Karma + Jasmine, ChromeHeadless, no watch)
- `npm run test-browser` — Run tests in interactive Chrome
- `npx ng test --include='**/home/*.spec.ts'` — Run a single component's tests
- `npm run prettier` — Auto-format all files
- `npm run serve:ssr:portfolio-angular-app` — Serve the SSR build from `dist/`

## Architecture

**Module structure:** Root `AppModule` declares only `AppComponent`. All page components (Home, NavBar, Contact, Videos, Blogs) are **standalone components** imported directly.

**Routing:** Defined in `app-routing.module.ts` — `/` (Home), `/about`, `/code`, `/blogs`, `/blogs/:slug`, `/videos`, `/contact`. **All routes are lazy-loaded** via `loadComponent` so each page is its own JS chunk. Static routes carry `data: { title, description }` for SEO.

**SSG / Pre-rendering:** `angular.json` configures `prerender: { routesFile: "routes.txt" }`. Both `routes.txt` and `src/sitemap.xml` are **generated at build time** from committed base files plus `blogs.jsonl`:

- `scripts/build-routes.js` → `routes.txt` from `routes.base.txt` + non-draft blog slugs
- `scripts/build-sitemap.js` → `src/sitemap.xml` from `sitemap.base.xml` + non-draft blog entries (lastmod = `publishedDate`)

Both outputs are gitignored. At build time, every listed route in `routes.txt` is rendered to a static HTML file (visible in `dist/portfolio-angular-app/browser/<route>/index.html`); build log says `Prerendered N static routes`. **When adding a new static route, add it to `app-routing.module.ts`, `routes.base.txt`, and `sitemap.base.xml`** — otherwise the route works at runtime but isn't pre-rendered or indexed, hurting SEO. Blog detail entries pick up automatically from `blogs.jsonl`.

**SSR (unused in prod):** `server.ts` runs an Express server using Angular's `CommonEngine`. The SSR module is `app.module.server.ts`. Production hosting on Cloudflare uses the pre-rendered static output, not this server.

**Styling:** Global theme in `src/styles.scss` combines Angular Material (Azure/Blue palette) with Tailwind CSS. Components use Tailwind utility classes extensively. Shared background colors use `page`, `surface`, and `card` tokens defined as RGB channel variables in `src/styles.scss` and mapped in `tailwind.config.js`. Use `bg-page` for page backgrounds, `bg-surface` for solid panels, and `bg-card/30` for translucent cards. Foreground, interaction, and status colors retain their existing palette utilities or Material theme overrides.

**Typography:** Shared heading roles (`heading-display`, `heading-page`, `heading-section`, `heading-card`, `heading-subsection`, `heading-label`) are defined in the `@layer components` block in `src/styles.scss`. Choose heading tags for document hierarchy and roles for visual appearance. Keep colors, alignment, and spacing on the element. Markdown headings reuse this scale inside `.markdown-body`.

**Responsive design:** All pages must work on both desktop and mobile. Use Tailwind responsive breakpoints (`sm:`, `md:`, `lg:`, `xl:`) — never build desktop-only layouts.

## Commit Message Format

Enforced by git hook (`.githooks/commit-msg`):

```
<type>: #<issue-id> | <description>
```

Types: `feature`, `fix`, `build`, `refactor`, `performance`, `docs`, `test`, `style`, `setup`

Example: `feature: #14 | Initial project setup`

## CI

GitHub Actions (`.github/workflows/build_pr.yml`) runs on PRs to `staging`/`production`: `npm ci` → `npm test` → `npm run build`. Node 24.19.0, read from `.nvmrc`.

## Key Details

- **Dependencies:** Use exact versions for direct dependencies and dev dependencies. Keep `package.json` and `package-lock.json` in sync when updating them; `.npmrc` saves exact versions for npm installs.
- **Change detection:** All components use `OnPush`. Keep template-visible async state in signals or explicitly mark the component for checking, and replace object or array inputs when their values change.
- **Dependency injection:** Use constructor injection for class dependencies in components and services. Use `@Inject(...)` for tokens such as `DOCUMENT` and `PLATFORM_ID`. Tests use `TestBed.inject(...)` to retrieve dependencies from the test injector.
- Components use `takeUntilDestroyed()` pattern for RxJS subscription cleanup
- `NgOptimizedImage` used for performance-critical images
- Pre-rendering routes must be kept in sync across `routes.base.txt` (static), `app-routing.module.ts`, and `sitemap.base.xml`. Blog detail entries in both the generated `routes.txt` and `src/sitemap.xml` come from `blogs.jsonl` automatically.
- **Content data** is split into two shapes:
  - **Paginated types** (`blogs`, `videos`, `projects`): source of truth is `src/assets/data/<type>.jsonl` (one JSON object per line, committed). `scripts/build-data-pages.js` runs at build time, sorts/filters each type, and emits per-page JSON files plus a manifest under `src/assets/data/<type>/page-N.json` and `src/assets/data/<type>/index.json`. Generated files are gitignored. Editing content = editing the JSONL.
  - **Flat types** (`companies`, `talks`, `skills`, `social-links`): committed JSON arrays at `src/assets/data/<type>.json`. Loaded as a single fetch.
- **DataService** (`src/app/shared/services/data.service.ts`) exposes per-type observables:
  - Paginated: `<type>Manifest$`, `get<Type>Page(n)`, `findBlogBySlug(slug)` (uses manifest's `keys[]` to resolve which page contains a slug)
  - Flat: `companies$`, `talks$`, `skills$`, `socialLinks$`
  - All cached via `shareReplay({ bufferSize: 1, refCount: false })`; per-page fetches memoised in a `Map`
- **HTTP transfer cache** (auto-enabled via `provideClientHydration()`) embeds the SSG-time fetch responses into pre-rendered HTML, so client hydration is instant — no double fetch, no flash. With pagination, only the rendered page (not the full data set) is embedded.
- **Tag filtering** is shared across Code/Videos/Blogs via `src/app/shared/components/tag-filter/` (multi-select dropdown) and `src/app/shared/utils/tag-filter.ts` (`filterAndSortByTags`, `uniqueTags`). Filter applies to the **currently-loaded page only** — not the full set across pages. Acknowledged trade-off of static pagination.
- **Pagination URL**: paginated listing routes accept `?page=N` query param (omit for page 1). No new route entries needed; pages 2+ rely on SPA fallback (not pre-rendered).
- **Test fixtures** + a `STUB_DATA_SERVICE` (covers manifest, page getters, and `findBlogBySlug`) are in `src/app/data/test-fixtures.ts`.
- **Blog posts**: Markdown body in `src/assets/blogs/<slug>.md`, metadata in `src/assets/data/blogs.jsonl` (rendered via `ngx-markdown`). Publishing a new post:
  1. Append a JSON line to `src/assets/data/blogs.jsonl`
  2. Write `src/assets/blogs/<slug>.md`
  3. `npm run build` (or `npm run build-data && npm run build-routes && npm run build-sitemap`) regenerates pages, manifest, `routes.txt`, and `src/sitemap.xml` — the new `/blogs/<slug>` is picked up everywhere automatically
- **Validation**: `scripts/validate-blogs.js` runs before the page fan-out and `ng build`. It enforces: every non-draft blog slug has a matching `.md`; no orphan `.md` files; no duplicate slugs/ids in any JSONL. Posts with `"draft": true` are excluded from listings and from the generated `routes.txt`, and don't need a `.md` file.

## SEO

- **Per-route metadata**: each static route in `app-routing.module.ts` carries `data: { title, description }`. `AppComponent` listens for `NavigationEnd` and feeds `SeoService` (`src/app/shared/services/seo.service.ts`).
- **Dynamic routes** (e.g. `/blogs/:slug`) set their metadata in their own component on `ngOnInit` using `SeoService.setMeta(...)`.
- **JSON-LD structured data**: a single `<script id="json-ld" type="application/ld+json">` element in `src/index.html` is populated via `SeoService.setStructuredData(...)`. Currently set on `/` (Person) and `/blogs/:slug` (BlogPosting). Other routes call `setStructuredData(null)` to clear it.
- **Default OG image**: `src/assets/og-image.png` (1200×630 PNG, branded). Wired into `index.html` and the SeoService default. **The PNG must exist** for shared-link previews to render — provide it manually.

## Logo and icons

- **The logo** is `src/assets/brand/logo.svg`: an S in two halves on a 100 × 100 grid. The top half (gray-900 `#111827`) ends in a point that fits a notch in the bottom half (sky-600 `#0284C7`), like a request handed from one service to the next. It is the single source for every icon file.
- **Icon files** are generated from it by `npm run build-brand` (`scripts/build-brand.js`; headless Chrome + macOS `sips`):
  - `src/assets/brand/logo-white.svg`: white over sky-400 `#38BDF8`, for dark backgrounds. The nav bar shows it beside the wordmark as a decorative image (`alt=""`).
  - `src/assets/brand/favicon.svg`: the dark logo on a gray-900 rounded tile, readable on light and dark browser tabs
  - `src/assets/brand/apple-touch-icon.png`: 180×180, the same tile without rounding, since iOS rounds it
  - `src/favicon.ico`: 16 and 32 px of the tile

  The outputs are committed; rerun the script when `logo.svg` changes. It isn't part of `npm run build`.

- Keep the logo's tile dark, never yellow: a bold S in a yellow square already belongs to another brand.
