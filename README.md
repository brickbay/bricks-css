# bricks-css

<img src="assets/logo.svg" width="72" height="72" alt="Brickbay">

[![CI](https://github.com/brickbay/bricks-css/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/brickbay/bricks-css/actions/workflows/ci.yml)
![brickbay css](assets/badge-bricks.svg)
![distribution](assets/badge-esm.svg)
![typescript](assets/badge-typescript.svg)
![node version](assets/badge-node.svg)

Shared styling layer for the Brickbay UI bricks: semantic `--bb-*` tokens, an opt-in `.bb-base` reset, ten theme presets (themes), scoped component CSS for all 36 bricks, and raw SVG icons. Every UI repo (`bricks-html`, `bricks-react`) copies or pins this repo so the same `.bb-*` class names, tokens, and themes style every brick.

**This repo is not a brick.** It has no `brick.json`, no manifest, and no runtime code; it is a plain CSS/SVG asset repo with a test suite. It is copied or pinned as-is by `bricks-html` (`bricks/<brick>/`) and `bricks-react` (`packages/<brick>/`); apps copy the CSS files they need into their static assets or load them from the pinned path.

## Contents

| Path | What it is |
| --- | --- |
| [`tokens/tokens.css`](tokens/tokens.css) | Default ("bricks") theme: every `--bb-*` token on `:root` with `color-scheme: light dark` and `light-dark()` values, plus `data-bb-mode` light/dark overrides |
| [`base/base.css`](base/base.css) | Opt-in `.bb-base` reset, focus-visible ring, `.bb-visually-hidden`, reduced-motion handling |
| [`themes/shadcn.css`](themes/shadcn.css) | shadcn/ui theme (neutral zinc palette, radius `0.5rem`, destructive red) under `:root[data-bb-theme="shadcn"]` |
| [`themes/bricks.css`](themes/bricks.css) | Default bricks theme under `:root[data-bb-theme="bricks"]` (identical values to `tokens.css`) |
| [`themes/material.css`](themes/material.css) | Material 3 baseline theme (purple `#6750a4`, dark primary `#d0bcff`, surface `#fef7ff`, dark background `#141218`) |
| [`themes/bootstrap.css`](themes/bootstrap.css) | Bootstrap 5 theme (`#0d6efd` primary, `#ffffff` background, `#212529` foreground, `#dee2e6` border, radius `0.375rem`) |
| [`themes/between.css`](themes/between.css) | Editorial theme from the Between family-plan site (embedded Fraunces, Manrope, IBM Plex Mono): paper cream, pine primary `#144b48`, coral focus `#d3593a`, Fraunces display over Manrope, radii `10/18/26px`, pill buttons, dot-grid paper |
| [`themes/botanical.css`](themes/botanical.css) | Sage and moss greens with clay focus `#b0673a`, serif display headings, pill buttons, soft green paper grid |
| [`themes/brutalist.css`](themes/brutalist.css) | Stark black/white with electric yellow `#ffe600`, square corners, 2px borders, hard offset shadows, uppercase controls |
| [`themes/terminal.css`](themes/terminal.css) | Monospace theme: phosphor green, near-black dark background `#060e0a`, square corners, dashed panel rules, prompt titles |
| [`themes/pastel.css`](themes/pastel.css) | Lavender and candy pinks, rounded type, pill controls, violet/pink shadows |
| [`themes/newspaper.css`](themes/newspaper.css) | Broadsheet: newsprint paper `#f6f1e4`, ink black, red accent `#9b2226`, serif type, double rules |
| [`components/<brick>.css`](components/) | One scoped stylesheet per brick for all 36 bricks |
| [`icons/<name>.svg`](icons/) + [`icons/icons.svg`](icons/icons.svg) | 18 raw 24x24 stroke icons and an SVG sprite with `<symbol id="bb-icon-<name>">` |
| [`site/`](site/) + [`scripts/build-site.mjs`](scripts/build-site.mjs) | Static docs site source and the zero-dependency build script that assembles `_site/` |
| [`tests/`](tests/) | Node test suite asserting token, theme, component, icon, and docs-site coverage |

## Usage

Install from npm (`npm install @brickbay/bricks-css`) and reference the stylesheets through its subpath exports, or copy (or pin) this repo into your app. Load tokens and base, then load only the component stylesheets you use:

```html
<html class="bb-base">
  <head>
    <link rel="stylesheet" href="bricks-css/tokens/tokens.css" />
    <link rel="stylesheet" href="bricks-css/base/base.css" />
    <link rel="stylesheet" href="bricks-css/components/button.css" />
    <link rel="stylesheet" href="bricks-css/components/panel.css" />
  </head>
  <body>
    <!-- markup rendered by bricks-html / bricks-react uses the same .bb-* classes -->
  </body>
</html>
```

### Color theme: `data-bb-mode`

`tokens/tokens.css` declares `color-scheme: light dark` and uses `light-dark()` for every color token, so without any attribute the UI follows the operating-system preference. Force a scheme on the root element:

```html
<html class="bb-base" data-bb-mode="light">
  ...
</html>
```

```html
<html class="bb-base" data-bb-mode="dark">
  ...
</html>
```

```js
document.documentElement.dataset.bbMode = "dark"; // or "light"; delete to follow the OS
```

Theme preset files never set `color-scheme` themselves, so `data-bb-mode` keeps working with every theme.

### Theme preset: `data-bb-theme`

Load `tokens/tokens.css` first, then at most one theme file from `themes/`, and select it on the root element with `data-bb-theme`:

```html
<html class="bb-base" data-bb-theme="shadcn" data-bb-mode="dark">
  <head>
    <link rel="stylesheet" href="bricks-css/tokens/tokens.css" />
    <link rel="stylesheet" href="bricks-css/themes/shadcn.css" />
    <link rel="stylesheet" href="bricks-css/base/base.css" />
    <link rel="stylesheet" href="bricks-css/components/dialog.css" />
  </head>
</html>
```

```js
document.documentElement.dataset.bbTheme = "between"; // "bricks" | "shadcn" | "material" | "bootstrap" | "between" | "botanical" | "brutalist" | "terminal" | "pastel" | "newspaper"
```

| Theme | File | Notes |
| --- | --- | --- |
| `bricks` (default) | `themes/bricks.css` | Warm paper neutrals and terracotta primary; same values as `tokens.css`, selected explicitly |
| `shadcn` | `themes/shadcn.css` | shadcn/ui default neutral zinc palette converted from HSL variables to hex (`#ffffff` / `#09090b` light, `#09090b` / `#fafafa` dark), primary `#18181b` inverted to `#fafafa` in dark, border `#e4e4e7`, muted `#f4f4f5`, radius `0.5rem`, destructive red `#ef4444` |
| `material` | `themes/material.css` | Material 3 baseline: primary `#6750a4` (dark `#d0bcff`), on-accent `#ffffff` (dark `#381e72`), surface `#fef7ff`, dark background `#141218`, M3 tonal status colors |
| `bootstrap` | `themes/bootstrap.css` | Bootstrap 5: primary `#0d6efd` (dark `#6ea8fe`), background `#ffffff`, foreground `#212529`, border `#dee2e6`, radius `0.375rem`, dark background `#212529` |
| `between` | `themes/between.css` | Editorial: paper `#f3efe6`, pine primary `#144b48`, coral focus `#d3593a`, gold accents, Fraunces/Manrope/IBM Plex Mono, radii `10/18/26px`, soft shadows, dot texture, serif titles, pill buttons |
| `botanical` | `themes/botanical.css` | Sage/moss palette, clay focus `#b0673a`, serif display, pill buttons, soft green dot texture |
| `brutalist` | `themes/brutalist.css` | Black/white + electric yellow `#ffe600`, 0px radii, 2px borders, offset 3/6/10px shadows, uppercase controls |
| `terminal` | `themes/terminal.css` | Monospace everywhere, phosphor green, dark background `#060e0a`, dashed header rules, `$` prompt on page titles |
| `pastel` | `themes/pastel.css` | Lavender `#8b5cf6` primary, pink focus `#ec4899`, rounded type, `9999px` pill radius, 24px panels, dreamy shadows |
| `newspaper` | `themes/newspaper.css` | Newsprint `#f6f1e4`, ink `#16130e`, red `#9b2226`, serif type, 2px radius, double rules on panels and intros |

Each theme file redefines the **full** 51-token set (fonts, type scale, spacing, radii, colors, shadows, transition) under `:root[data-bb-theme="<name>"]` using `light-dark()`, and may add scoped `:root[data-bb-theme="<name>"] .bb-* { … }` override rules to restyle bricks (display headings, pill buttons, hard shadows, rules). Override rules must stay scoped to the theme selector and target `.bb-*` classes only, and must remain token-driven/`light-dark()`-safe. Omitting `data-bb-theme` leaves the `tokens.css` defaults in place.

### Base reset

`base/base.css` is opt-in: nothing is styled until the `.bb-base` class is on `<html>` (or a wrapper). It sets `box-sizing`, background/foreground (plus the optional `--bb-color-bg-dot` dot-grid texture), body and heading font families and line height, removes default margins on headings and spacing elements, makes form controls inherit fonts, adds a `:focus-visible` outline using `--bb-color-focus`, exposes `.bb-visually-hidden`, and dampens animations/transitions under `prefers-reduced-motion: reduce`.

## Tokens

The full list of 51 tokens lives in `tokens/tokens.css` and in every theme file.

- **Fonts:** `--bb-font-sans`, `--bb-font-mono`, `--bb-font-display`
- **Type scale:** `--bb-text-sm`, `--bb-text-md`, `--bb-text-lg`, `--bb-text-xl`, `--bb-text-2xl`, `--bb-leading`
- **Spacing:** `--bb-space-1` … `--bb-space-6` (`0.25rem`, `0.5rem`, `0.75rem`, `1rem`, `1.5rem`, `2rem`)
- **Radii:** `--bb-radius-sm`, `--bb-radius-md`, `--bb-radius-lg`, `--bb-radius-full`
- **Surfaces and text:** `--bb-color-bg`, `--bb-color-surface`, `--bb-color-surface-muted`, `--bb-color-fg`, `--bb-color-fg-muted`, `--bb-color-border`, `--bb-color-border-strong`, `--bb-color-focus`, `--bb-color-accent`, `--bb-color-popover`, `--bb-color-input`, `--bb-color-overlay`, `--bb-color-bg-dot`
- **Brand:** `--bb-color-primary`, `--bb-color-primary-hover`, `--bb-color-on-accent`
- **Status:** `--bb-color-danger`, `--bb-color-danger-bg`, `--bb-color-danger-fg`, `--bb-color-success`, `--bb-color-success-bg`, `--bb-color-success-fg`, `--bb-color-warning`, `--bb-color-warning-bg`, `--bb-color-warning-fg`, `--bb-color-info`, `--bb-color-info-bg`, `--bb-color-info-fg`
- **Misc:** `--bb-shadow-sm`, `--bb-shadow-md`, `--bb-shadow-lg`, `--bb-transition`

Semantics of the tokens added for the interactive components:

| Token | Meaning |
| --- | --- |
| `--bb-color-accent` | Subtle hover/active surface (menu items, accordion triggers, icon buttons); shadcn `accent` |
| `--bb-color-popover` | Popover, dropdown menu, and overlay panel surface |
| `--bb-color-input` | Form-control border |
| `--bb-color-overlay` | Modal/backdrop scrim (used by `dialog` backdrops and the drawer `::backdrop`) |
| `--bb-shadow-lg` | Floating layer elevation (popover, dropdown menu, drawer, tooltip) |
| `--bb-font-display` | Heading font stack inside `.bb-base` (h1-h6); defaults to the sans stack, themes may set a serif display face |
| `--bb-color-bg-dot` | Subtle dot-grid paper texture color painted behind `.bb-base`; `transparent` by default |

Component and base CSS files never define tokens; they only reference `var(--bb-*)` from `tokens.css`. The test suite enforces this.

## Components

Every brick has a stylesheet in `components/<brick>.css` that styles exactly the `.bb-<brick>*` classes emitted by the matching brick in `bricks-html` and `bricks-react`. The 29 existing components are copied verbatim from `bricks-ui`; the 7 interactive components were written for the shared contract. Only `.bb-*` selectors are used (plus `@keyframes` and `@media`/`prefers-reduced-motion` wrappers).

| Component | Root class | Notes |
| --- | --- | --- |
| `accordion` | `.bb-accordion` | Trigger chevron drawn in CSS, rotates on `[aria-expanded="true"]`; `.bb-accordion__panel[hidden]` hidden; open/disabled modifiers |
| `avatar` | `.bb-avatar` | Sizes `--sm`/`--md`/`--lg`, `__image`, circle `__fallback`, bottom-right `__status` dot with `--online` (success), `--offline` (muted), `--busy` (danger), `--away` (warning) |
| `badge` | `.bb-badge` | Tones `--info`/`--success`/`--warning`/`--danger` |
| `breadcrumb` | `.bb-breadcrumb` | List, separator, link, current |
| `button` | `.bb-button` | Variants `--primary`/`--danger`/`--ghost`, sizes `--sm`/`--lg`, spinner |
| `checkbox` | `.bb-checkbox` | Label, input, `--invalid` |
| `description-list` | `.bb-description-list` | Term/description grid, stacks under 40rem |
| `dialog` | `.bb-dialog` | Native `<dialog>`, sizes, header/body/footer, `::backdrop` |
| `divider` | `.bb-divider` | Rule or `--labelled` |
| `drawer` | `.bb-drawer` | Native `<dialog>` fixed to the viewport, sides `--left`/`--right`/`--top`/`--bottom`, full-height/width slide panel (`__panel`, `__header`, `__title`, `__close-form`, `__close`, `__body`, `__footer`); `[open]` displays flex; `::backdrop` uses `--bb-color-overlay`; `@keyframes` slide per side |
| `dropdown-menu` | `.bb-dropdown` | `__trigger` with CSS chevron, absolutely positioned `__menu` relative to `.bb-dropdown`, align modifiers `__menu--start`/`__menu--end`, `__separator`, `__item`, `__item--danger`; `__menu[hidden]` hidden |
| `empty-state` | `.bb-empty-state` | Icon, title, description, actions |
| `field` | `.bb-field` | Label, required mark, hint, error, `--invalid` |
| `icon-button` | `.bb-icon-button` | Variants, sizes, spinner |
| `input` | `.bb-input` (also `.bb-textarea`, `.bb-select` base) | Shared control styles, `--invalid` |
| `kbd` | `.bb-kbd` (group `.bb-kbd-group`) | Key caps, `__plus` |
| `list` | `.bb-list` | Ordered variant, marker, empty state |
| `notice` | `.bb-notice` | Tones `--info`/`--success`/`--warning`/`--danger` |
| `page-intro` | `.bb-page-intro` | Text, title, description, actions |
| `pagination` | `.bb-pagination__list` | Pages, current, gap, disabled |
| `panel` | `.bb-panel` | Header, title, body, footer |
| `popover` | `.bb-popover` | `__trigger`, absolutely positioned `__content` relative to `.bb-popover` with side modifiers `--top`/`--bottom`/`--left`/`--right` and align modifiers `--start`/`--center`/`--end`; `__content[hidden]` hidden; uses `--bb-color-popover` |
| `progress` | `.bb-progress` | Header, bar, indeterminate |
| `radio` | `.bb-radio` | Label, input, `--invalid` |
| `section-heading` | `.bb-section-heading` | Eyebrow, title, description, actions |
| `select` | `.bb-select` | CSS chevron, `--invalid` |
| `skeleton` | `.bb-skeleton` (group `.bb-skeleton-group`) | Text/block/circle shimmer, reduced motion |
| `skip-link` | `.bb-skip-link` | Revealed on focus |
| `spinner` | `.bb-spinner` | Ring, `--sm`/`--lg` |
| `switch` | `.bb-switch` | Track, thumb, `--invalid` |
| `table` | `.bb-table` (wrap `.bb-table-wrap`) | Caption, head, rows, numeric cells, empty |
| `tabs` | `.bb-tabs` | `__list` (tablist), `__trigger` with `--active`/`--disabled`, `__panel` with `[hidden]`; vertical layout via `[data-bb-orientation="vertical"]` |
| `text-link` | `.bb-text-link` | Subtle variant, `aria-current="page"` |
| `textarea` | `.bb-textarea` | Resizable, `--invalid` |
| `toast` | `.bb-toast` | Tones, close button |
| `tooltip` | `.bb-tooltip` | `__content` hidden by default (`opacity: 0; visibility: hidden`), shown on `.bb-tooltip__trigger:hover`, `.bb-tooltip__trigger:focus-visible`, and `.bb-tooltip:hover`; side modifiers `--top`/`--bottom`/`--left`/`--right` |

Interactive bricks in `bricks-html` / `bricks-react` render semantic markup, ARIA attributes, and `data-bb-*` hooks (`data-bb-tabs`, `data-bb-accordion`, `data-bb-dropdown`, `data-bb-popover`, `data-bb-tooltip`, native `<dialog>` for dialog/drawer). Those repos own the behavior; this repo only ships the CSS those hooks and classes target. No JavaScript is required for styling.

## Icons

`icons/` contains 18 raw 24x24 icons and one SVG sprite. Every icon uses `fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"` and can be tinted with `currentColor`/`color`.

Icon names: `check`, `x`, `plus`, `minus`, `search`, `menu`, `chevron-down`, `chevron-right`, `chevron-left`, `chevron-up`, `info`, `alert`, `loader`, `more-horizontal`, `user`, `sun`, `moon`, `monitor`.

The 11 icons that already existed (`check`, `x`, `plus`, `minus`, `search`, `menu`, `chevron-down`, `chevron-right`, `info`, `alert`, `loader`) keep the exact path data from `bricks-ui/foundation/icons/icons.ts`. The 7 added for the shared contract are `chevron-left`, `chevron-up`, `more-horizontal`, `user`, `sun`, `moon`, `monitor`.

Use a raw file directly:

```html
<img src="bricks-css/icons/check.svg" width="16" height="16" alt="" />
```

Or reference the sprite (each `<symbol id="bb-icon-<name>" viewBox="0 0 24 24">`):

```html
<svg class="bb-icon" width="16" height="16" viewBox="0 0 24 24" fill="none"
     stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <use href="bricks-css/icons/icons.svg#bb-icon-check"></use>
</svg>
```

## Why this is not a brick

- There is intentionally **no `brick.json`** and no manifest in this repo; the test suite asserts none exists.
- There is no runtime code and no `dependencies` — only CSS, SVG, and dev tooling for tests. It is published on npm as `@brickbay/bricks-css` with subpath exports (`tokens/*`, `base/*`, `themes/*`, `components/*`, `icons/*`) so apps can install or copy it.
- `bricks-html` (`bricks/<brick>/`) and `bricks-react` (`packages/<brick>/`) copy or pin `bricks-css` and keep identical component names, `.bb-*` classes, and token names, so markup from either repo works with the same stylesheets.
- Bricks never ship CSS files themselves; apps load `tokens/tokens.css`, `base/base.css`, one optional theme from `themes/`, and the component CSS files they use.

## Site

Docs site: **https://brickbay.github.io/bricks-css/**

The static docs live in [`site/`](site/) (plain multi-page HTML, shared `site/assets/site.css` and `site/assets/site.js`, no external requests). `scripts/build-site.mjs` (Node ESM, no dependencies) builds the deployable output into `_site/`: it copies `site/`, copies `tokens/`, `base/`, `themes/`, `components/`, and `icons/` into `_site/bricks-css/` so the pages dogfood and link to the real stylesheets, copies `assets/logo.svg` to `_site/assets/logo.svg`, and generates `_site/assets/theme-data.js` from the theme files for the themes page token tables.

```sh
npm run build:site          # build _site/
node scripts/build-site.mjs --out /tmp/bricks-css-site   # build into another directory
make site-build             # same as npm run build:site
make site-serve             # build, then serve _site/ on http://localhost:8080
```

Pages: landing (`index.html`), getting started (`docs/index.html`), color swatches + live Customize panel (`docs/color/`), live theme switcher and per-theme token tables (`docs/themes/`), typography (`docs/typography/`), spacing/radii/shadows (`docs/spacing/`), the 36-component gallery with live demos (`docs/components/`), base reset (`docs/base/`), icons (`docs/icons/`), and a custom-theme guide (`docs/customize/`).

`.github/workflows/pages.yml` builds with Node 24 (`npm install`, `npm run build:site`) and deploys `_site/` to GitHub Pages on pushes to `main` touching the site, the workflow, `scripts/`, `Makefile`, or `package.json`, plus manual dispatch.

## Development

Requirements: Node 24+ (CI uses Node 24) and npm.

```sh
npm install
npm run check     # typecheck + tests
npm test          # node --test
npm run typecheck # tsc --noEmit
make check        # same as npm run check
```

Test coverage (`tests/`):

- `tests/css.test.ts` — every token from the shared contract is defined once in `tokens/tokens.css`; `color-scheme: light dark`, `light-dark()` values, and `data-bb-mode` rules exist; each theme defines the full token set under `:root[data-bb-theme="<name>"]` with `light-dark()`; the bricks theme matches `tokens.css` exactly; theme palette anchors match the contract; every `var(--bb-*)` reference resolves against `tokens.css`; only `tokens.css` and theme presets define tokens; all 36 component CSS files exist and use only `.bb-*` selectors; `base/base.css` uses only `.bb-*`; the 7 new components cover every contract class and state hook and hardcode no colors; no `brick.json` exists.
- `tests/icons.test.ts` — 18 raw SVGs plus the sprite exist, raw SVGs are 24x24 `currentColor` stroke icons, existing path data matches `bricks-ui`, and the sprite has a `bb-icon-<name>` symbol for every icon.
- `tests/site.test.ts` — runs `scripts/build-site.mjs --out <temp dir>` and checks the built pages and copied CSS/icons/assets exist, the generated theme data has all 10 themes × 51 tokens, every component has a gallery section and stylesheet, every internal link/asset/anchor resolves, `site/assets/themes-preview.css` mirrors the theme files token-for-token, the six richer themes embed their webfonts as inline woff2 data URIs (SIL Open Font License), and the docs pages make no external `http(s)` asset requests.

CI (`.github/workflows/ci.yml`) runs on Node 24: `npm install`, `npm run typecheck`, and `node --test` on Ubuntu, macOS, and Windows. The Pages workflow (`.github/workflows/pages.yml`) builds and deploys the docs site.

## Publishing

Releases use [Changesets](https://github.com/changesets/changesets). The repo publishes the single npm package `@brickbay/bricks-css` (public access).

1. Run `npx changeset` and pick the semver bump; commit the generated `.changeset/*.md` file.
2. On push to `main`, `.github/workflows/release.yml` runs `npm run check` and lets `changesets/action` open or update a release PR.
3. Merging the release PR runs `npm run release` (`changeset publish`), publishing `@brickbay/bricks-css` to GitHub Packages.

While npmjs.com publishing is pending, packages publish to GitHub Packages (`publishConfig.registry: https://npm.pkg.github.com`), authenticated with the workflow's `GITHUB_TOKEN` (`packages: write`). Consumers install with an `.npmrc`:

```text
@brickbay:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

To switch to npmjs.com later, remove `registry` from `publishConfig`, point `release.yml` back at `https://registry.npmjs.org`, restore provenance, and configure trusted publishing. `files` ships `tokens`, `base`, `themes`, `components`, `icons`, and `README.md`; `exports` exposes each folder as a subpath (`@brickbay/bricks-css/tokens/tokens.css`, `@brickbay/bricks-css/components/button.css`, and so on).

## Repository layout

```text
bricks-css/
  tokens/tokens.css
  base/base.css
  themes/{bricks,shadcn,material,bootstrap}.css
  components/<brick>.css        # 36 bricks
  icons/<name>.svg              # 18 raw icons
  icons/icons.svg               # sprite with <symbol id="bb-icon-<name>">
  assets/                       # logo and badges
  site/                         # static docs site source
  scripts/build-site.mjs        # assembles _site/ (copies site/, CSS/icons, theme data)
  tests/{css,icons,site}.test.ts, tests/helpers.ts
  .changeset/                   # Changesets config and pending release notes
  package.json, tsconfig.json, Makefile, .gitignore
  .github/workflows/{ci,pages,release}.yml
  README.md
```

No `brick.json`: this repo is not a brick.
