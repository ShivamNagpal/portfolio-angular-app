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
