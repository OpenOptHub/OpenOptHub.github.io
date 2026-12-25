# OpenOptHub website

OpenOptHub (Open Optimization Hub) is an independent open-science initiative for optimization research. This repository builds its organization website at [openopthub.github.io](https://openopthub.github.io/). The site introduces the mission, projects, research ecosystem, and ways to contribute.

[MetaBench](https://openopthub.github.io/MetaBench/) is the first flagship project. Its separately hosted research workspace contains the experiment documentation, datasets, and analysis tools. [MEALPY](https://github.com/thieu1995/mealpy) and [OPFUNU](https://github.com/thieu1995/opfunu) are foundational libraries with their own repositories.

## Architecture

Astro 7 and TypeScript generate static HTML for GitHub Pages. Tailwind CSS 4 provides the base and layout utilities. Shared CSS tokens define light and dark themes. Lucide renders inline icons, and Inter, Space Grotesk, and JetBrains Mono are self-hosted. SVG and small browser scripts handle the optimization illustration, theme switch, and keyboard-operable research workflow. The site has no application server or runtime data service.

| Path | Purpose |
| --- | --- |
| `src/pages/` | `/`, `/projects/`, `/ecosystem/`, `/research/`, `/about/`, `/contribute/`, `/updates/`, and the custom 404 |
| `src/layouts/` and `src/components/` | Shared navigation, SEO, page sections, and scientific visuals |
| `src/styles/global.css` | Theme tokens, typography, and shared layout styles |
| `src/lib/landscape.ts` | Synthetic objective, descent trajectories, and SVG projection |
| `src/data/` | Project registry, foundational libraries, site navigation, and optional release snapshots |
| `src/content/updates/` | Source-linked announcements validated by `src/content.config.ts` |
| `public/brand/` | Vector marks, original sharing art, and a captured MetaBench preview |
| `tests/` | Vitest and Playwright coverage, including axe accessibility scans |
| `scripts/` | Production verification, screenshot-based sharing artwork, and Lighthouse audits |
| `.github/workflows/deploy-pages.yml` | Validates, builds, and deploys `dist/` to the organization Pages root |

## Local development and validation

Use the Node.js version in [`.node-version`](.node-version). The committed npm lockfile is used in CI and for local installs.

```sh
npm ci
npm run dev
```

Run the production checks and preview the output locally.

```sh
npm run check
npm test
npm run build
npm run verify
npm run preview -- --host 127.0.0.1 --port 4321
```

The production verifier checks static routes, local links and anchors, canonical and social metadata, `404.html`, and the sitemap. Playwright can start its own preview against the already-built `dist/`.

```sh
npx playwright install chromium
npm run test:e2e
CAPTURE_SCREENSHOTS=1 npm run test:e2e -- screenshots.spec.ts
```

Browser tests cover direct navigation and refresh, mobile navigation, responsive widths, local theme persistence, motion controls, workflow interaction, JavaScript-disabled navigation, offline project metadata, and automated WCAG 2.2 AA checks. Review images are saved in `artifacts/screenshots/`. Set `PLAYWRIGHT_CHANNEL=chrome` to use an installed Google Chrome instead of Playwright’s Chromium.

For a Lighthouse measurement, start the production preview and run the audit in another terminal. Lighthouse uses local Chrome and writes HTML and JSON reports for mobile and desktop to `artifacts/lighthouse/`. A different local page URL can be supplied after `--`.

```sh
npm run audit
```

## Add a project

Add an entry to [the project registry](src/data/projects.ts) and include it in `projects`. Provide a stable lowercase ID, name, category, status, description, display order, logo assets, and the canonical project and repository URLs. Optional fields link to methodology, documentation, datasets, and publications. A preview is optional and its dimensions should match the local image. Active projects with `featured: true` appear on the home page.

To show coverage, add `src/data/metadata/<project-id>.json` with a release ID, scope, UTC publication date, source URL, and verified figures. The current [MetaBench snapshot](src/data/metadata/metabench.json) is based on the [published project coverage](https://openopthub.github.io/MetaBench/) and [release catalog](https://openopthub.github.io/MetaBench/data/releases.json). Keep counts tied to that release. A missing or invalid coverage record leaves the description and project dataset link available. The build and browser use checked-in metadata and local preview assets.

## Publish an update

Add one JSON file in [`src/content/updates/`](src/content/updates/), following the [pilot dataset entry](src/content/updates/metabench-pilot-002.json). Set `title`, `date` as `YYYY-MM-DD` in UTC, `kind`, `summary`, and the primary HTTPS `source`. Supported kinds are `Dataset release`, `Software release`, `Project`, and `Publication`. The home page shows the three most recent entries and `/updates/` shows the full history. The next deployed build includes the update.

## Update branding

- Change the theme colors, sizing, and fonts in [`src/styles/global.css`](src/styles/global.css). The OpenOptHub logo variants and favicon live in [`public/brand/`](public/brand/) and [`public/favicon.svg`](public/favicon.svg).
- Update [`scripts/render-social.mjs`](scripts/render-social.mjs) and run `npm run render:social` with Playwright Chromium installed to regenerate the editable SVG and the 1200×630 PNG. Update the image description in [`SiteLayout.astro`](src/layouts/SiteLayout.astro) if the artwork changes.
- The hero draws the projected surface and trajectories from an original synthetic mathematical objective. Update [`landscape.ts`](src/lib/landscape.ts) and review the illustration, motion control, and reduced-motion behavior after changes.
- Project logos and previews live with their corresponding registry entries. MetaBench marks come from the public [MetaBench brand assets](https://github.com/OpenOptHub/MetaBench/tree/main/web/public/brand). The WebP is a screenshot of the [live MetaBench overview](https://openopthub.github.io/MetaBench/metabench/). Its upstream [MIT notice](public/brand/metabench/LICENSE.txt) is included. MEALPY and OPFUNU illustrations are original ecosystem icons.
- Licenses for the bundled typefaces and icon paths are in [`public/brand/licenses/`](public/brand/licenses/).

The brand shares MetaBench’s Space Grotesk, Inter, and JetBrains Mono typefaces, paired light and dark palettes, mint accents, and mathematical surfaces. OpenOptHub uses a lavender-led palette and a contour mark that identify the organization across its editorial pages. [MetaBench source design tokens](https://github.com/OpenOptHub/MetaBench/blob/main/web/src/styles/global.css)

## Connect external project websites

Use absolute URLs in the registry, including the exact `/MetaBench/` capitalization. The MetaBench overview, methodology, dataset catalog, and workspace run in the MetaBench repository’s own Pages deployment.

When maintainers choose to update MetaBench, change its organization wordmark link in [`web/src/layouts/Site.astro`](https://github.com/OpenOptHub/MetaBench/blob/main/web/src/layouts/Site.astro) to `https://openopthub.github.io/`. Add an “OpenOptHub” entry to its mobile navigation and use the organization URL for the organization breadcrumb. Keep the MetaBench navigation linked to the project’s existing routes. Its current `openopthub-theme` storage key already matches the organization site on the shared origin. Review this change in the separate MetaBench repository after the organization site is live.

## Deploy to GitHub Pages

1. In `OpenOptHub/OpenOptHub.github.io`, open **Settings → Pages** and select **GitHub Actions** as the **Build and deployment** source.
2. Push or merge the reviewed website changes into `main` when publication is authorized. The workflow runs on relevant changes to `main`. **Actions → Deploy OpenOptHub to GitHub Pages → Run workflow** can also start a run on `main`.
3. If the `github-pages` environment has approval rules, complete its review. After a successful run, open `https://openopthub.github.io/` and directly refresh one of the nested routes.

The workflow uses Node and `npm ci`, validates the source, runs unit tests, verifies static output, and runs Chromium tests before uploading `dist/`. A separate job has the Pages and OIDC permissions needed to deploy the artifact. `site` is the organization URL and `base` is `/` in `astro.config.mjs`. [GitHub Pages workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## Known limitations

- Release coverage and previews are snapshots. Maintainers update them when selecting a new release. Linked project sites manage availability and changes to their own URLs.
- The animated paths use gradient descent on a synthetic objective for explanation. The published benchmarks and their protocols live in MetaBench.
- The site’s core navigation and research content are available without JavaScript. Theme overrides, motion controls, and the tabbed workflow require it.
- Automated accessibility checks and local Lighthouse runs cover the production build in Chromium. Real-world loading times depend on the deployed host, network, and device.
