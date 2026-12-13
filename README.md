# PortfolioAngularApp

Portfolio website built with Angular 22, Angular Material, and Tailwind CSS 3.

## Setup

Use Node.js 24.19.0 (specified in `.nvmrc`), then install the dependencies:

```sh
nvm use
npm ci
```

Angular 22 requires Node.js `^22.22.3 || ^24.15.0 || >=26.0.0` and TypeScript 6.0. See the [Angular version compatibility guide](https://angular.dev/reference/versions).

Tailwind stays on the latest 3.4 release because the existing styles use Sass and Angular Material's Sass theming API. Tailwind 4 requires a separate migration to its CSS build workflow.

## Development server

Run `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The application will automatically reload if you change any of the source files.

The development configuration externalizes the unused `marked-katex-extension` import to work around [ngx-markdown's optional KaTeX import issue](https://github.com/jfcere/ngx-markdown/issues/681). If KaTeX is enabled later, install its dependencies and remove this external import configuration.

Zone.js is imported only in the browser entry point, `src/main.ts`. Keep it out of the shared build polyfills: loading it during server rendering replaces the dev server's global `Promise` constructor and causes Sass imports to fail on later rebuilds. The server uses Angular's default zoneless change detection, while the browser explicitly enables Zone.js change detection. The test target loads its own Zone.js polyfills.

## Code scaffolding

Run `ng generate component component-name` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Build

Run `npm run build` to validate and generate the content data, routes, and sitemap, then build and prerender the project. The build artifacts will be stored in the `dist/` directory.

Run `npm run serve:ssr:portfolio-angular-app` to serve the built application with Express. SSR allows the portfolio domain and local development hosts. For another SSR hostname, set Angular's `NG_ALLOWED_HOSTS` environment variable to a comma-separated list of allowed hosts.

### Unknown routes and SPA fallback

Production serves the static output on Cloudflare Pages. Preserve its SPA fallback to the root `index.html` so Angular can resolve valid dynamic URLs such as `/blogs/:slug` when their prerendered HTML is unavailable. The blog metadata and Markdown must still be available to the client.

The final Angular `**` route renders the Page not found component for unmatched URLs and sets `noindex`, which is cleared when navigating to a valid page. This error route is a pattern rather than a published content URL, so it has no entry in the prerender list or sitemap. A root `404.html` would disable Cloudflare's default SPA fallback; deployed HTTP status handling is separate from this application-level error page. See [Cloudflare's serving behavior](https://developers.cloudflare.com/pages/configuration/serving-pages/#single-page-application-spa-rendering).

## Logo and icons

The logo is `src/assets/brand/logo.svg`. After changing it, run `npm run build-brand` to regenerate the white nav-bar logo, the favicons and the Apple touch icon, and commit the results. The script needs Google Chrome (set `CHROME_BIN` if it isn't in the default macOS location) and macOS's `sips`.

## Background colors

Shared background colors are defined once as space-separated RGB channels in `src/styles.scss` and exposed through `theme.extend.colors` in `tailwind.config.js`:

| Token     | Value         | Usage                                                                  |
| --------- | ------------- | ---------------------------------------------------------------------- |
| `page`    | `3 7 18`      | `bg-page` for page sections and the footer                             |
| `surface` | `17 24 39`    | `bg-surface` for the navbar, dropdown panels, and Markdown code blocks |
| `card`    | `107 114 128` | `bg-card/30` for translucent content cards                             |

Use these tokens for those background roles so a later palette change can be made centrally. Opacity modifiers such as `/30` work through Tailwind's `<alpha-value>` mapping. Text, control states, and semantic status colors use their existing utilities or Material theme overrides.

## Heading typography

Heading roles are defined in the `@layer components` block in `src/styles.scss`. Choose the HTML heading level for the document outline and choose a role for its appearance:

| Class                | Below 640 px | From 640 px | Weight | Line height | Usage                           |
| -------------------- | ------------ | ----------- | ------ | ----------- | ------------------------------- |
| `heading-display`    | 48 px        | 60 px       | 700    | 1           | Homepage name                   |
| `heading-page`       | 30 px        | 36 px       | 700    | 1.25        | Page, article, and error titles |
| `heading-section`    | 24 px        | 30 px       | 700    | 1.25        | Major section titles            |
| `heading-card`       | 20 px        | 20 px       | 600    | 1.375       | Card headings                   |
| `heading-subsection` | 18 px        | 18 px       | 600    | 1.375       | Compact subsection headings     |
| `heading-label`      | 12 px        | 12 px       | 600    | 1.5         | Uppercase section labels        |

Sizes use Tailwind's rem-based scale; pixel equivalents assume a 16 px root size. Responsive roles explicitly retain their line height at the `sm` breakpoint. Roles include word wrapping; colors, alignment, and margins remain on the individual elements. For example, use `<h1 class="heading-page text-white mb-2">About</h1>`.

Markdown headings are scoped under `.markdown-body`: `h1` through `h4` reuse the page, section, card, and subsection roles. The smaller `h5` and `h6` styles are centralized there at 16 px and 14 px with semibold weight and snug line height.

## Notifications

Inject the root `NotificationService` from `src/app/shared/services/notification.service.ts` in pages or services. Use `success(message)`, `error(message)`, `info(message)`, or `show({ message, kind, durationMs })`. Notification presentation is registered globally through Angular Material and `src/styles.scss`.

Angular Material 22 automatically provides `MatSnackBar`, so no root `MatSnackBarModule` import is needed. Keeping it out of `AppModule` lets its dependencies load with the lazy pages that use notifications, while `NotificationService` remains a shared root instance.

Success and info messages dismiss after 3 seconds; errors dismiss after 5 seconds. A positive, finite `durationMs` overrides that default. New messages replace the current notification, and notifications are displayed only in the browser. Queueing can be added inside the service later using Material's dismissal events, while existing page calls continue to work.

## Running unit tests

Run `npm test` to execute the unit tests in headless Chrome via [Karma](https://karma-runner.github.io). Run `npm run test-browser` for interactive tests.

## Running end-to-end tests

Run `ng e2e` to execute the end-to-end tests via a platform of your choice. To use this command, you need to first add a package that implements end-to-end testing capabilities.

## Further help

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI Overview and Command Reference](https://angular.io/cli) page.
