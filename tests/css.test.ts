import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import {
  REPO_ROOT,
  definedTokenNames,
  definedTokens,
  read,
  relative,
  selectors,
  usedTokens,
  walk,
} from "./helpers.ts";

const FONT_TOKENS = ["--bb-font-sans", "--bb-font-mono"] as const;

const SIZE_TOKENS = [
  "--bb-text-sm",
  "--bb-text-md",
  "--bb-text-lg",
  "--bb-text-xl",
  "--bb-text-2xl",
  "--bb-leading",
] as const;

const SPACE_TOKENS = [
  "--bb-space-1",
  "--bb-space-2",
  "--bb-space-3",
  "--bb-space-4",
  "--bb-space-5",
  "--bb-space-6",
] as const;

const RADIUS_TOKENS = [
  "--bb-radius-sm",
  "--bb-radius-md",
  "--bb-radius-lg",
  "--bb-radius-full",
] as const;

const COLOR_TOKENS = [
  "--bb-color-bg",
  "--bb-color-surface",
  "--bb-color-surface-muted",
  "--bb-color-fg",
  "--bb-color-fg-muted",
  "--bb-color-border",
  "--bb-color-border-strong",
  "--bb-color-focus",
  "--bb-color-primary",
  "--bb-color-primary-hover",
  "--bb-color-on-accent",
  "--bb-color-danger",
  "--bb-color-danger-bg",
  "--bb-color-danger-fg",
  "--bb-color-success",
  "--bb-color-success-bg",
  "--bb-color-success-fg",
  "--bb-color-warning",
  "--bb-color-warning-bg",
  "--bb-color-warning-fg",
  "--bb-color-info",
  "--bb-color-info-bg",
  "--bb-color-info-fg",
  "--bb-color-accent",
  "--bb-color-popover",
  "--bb-color-input",
  "--bb-color-overlay",
] as const;

const MISC_TOKENS = [
  "--bb-shadow-sm",
  "--bb-shadow-md",
  "--bb-shadow-lg",
  "--bb-transition",
] as const;

const CORE_TOKENS: readonly string[] = [
  ...FONT_TOKENS,
  ...SIZE_TOKENS,
  ...SPACE_TOKENS,
  ...RADIUS_TOKENS,
  ...COLOR_TOKENS,
  ...MISC_TOKENS,
];

const THEMES = ["shadcn", "bricks", "material", "bootstrap"] as const;

const COMPONENTS = [
  "accordion",
  "avatar",
  "badge",
  "breadcrumb",
  "button",
  "checkbox",
  "description-list",
  "dialog",
  "divider",
  "drawer",
  "dropdown-menu",
  "empty-state",
  "field",
  "icon-button",
  "input",
  "kbd",
  "list",
  "notice",
  "page-intro",
  "pagination",
  "panel",
  "popover",
  "progress",
  "radio",
  "section-heading",
  "select",
  "skeleton",
  "skip-link",
  "spinner",
  "switch",
  "table",
  "tabs",
  "text-link",
  "textarea",
  "toast",
  "tooltip",
] as const;

function tokensCss(): string {
  return read("tokens", "tokens.css");
}

test("tokens.css defines every token from UI contract section 2", () => {
  const css = tokensCss();
  const defined = definedTokenNames(css);
  for (const token of CORE_TOKENS) {
    assert.ok(defined.has(token), `tokens.css is missing ${token}`);
  }
  // Each token is declared exactly once.
  for (const token of CORE_TOKENS) {
    const declarations = css.match(new RegExp(`${token}\\s*:`, "g")) ?? [];
    assert.equal(declarations.length, 1, `tokens.css declares ${token} ${declarations.length} times`);
  }
});

test("tokens.css uses color-scheme light dark with light-dark() values and data-bb-theme overrides", () => {
  const css = tokensCss();
  assert.match(css, /color-scheme:\s*light dark;/);
  assert.match(css, /:root\[data-bb-theme="light"\]\s*\{\s*color-scheme:\s*light;\s*\}/);
  assert.match(css, /:root\[data-bb-theme="dark"\]\s*\{\s*color-scheme:\s*dark;\s*\}/);

  const tokens = definedTokens(css);
  for (const token of COLOR_TOKENS) {
    if (token === "--bb-color-on-accent" || token === "--bb-color-overlay") continue;
    const value = tokens.get(token) ?? "";
    assert.ok(value.includes("light-dark("), `${token} should use light-dark(), got "${value}"`);
  }
  assert.equal(tokens.get("--bb-color-on-accent"), "#ffffff");
  assert.match(tokens.get("--bb-color-overlay") ?? "", /^rgb\(0 0 0 \/ 0\.\d+\)$/);
});

test("every theme file defines the full token set under its data-bb-skin selector", () => {
  const baseTokens = definedTokens(tokensCss());
  for (const theme of THEMES) {
    const file = path.join("themes", `${theme}.css`);
    assert.ok(existsSync(path.join(REPO_ROOT, file)), `missing theme file ${file}`);
    const css = read("themes", `${theme}.css`);
    assert.ok(
      css.includes(`:root[data-bb-skin="${theme}"]`),
      `${file} must scope tokens to :root[data-bb-skin="${theme}"]`,
    );

    const themeTokens = definedTokens(css);
    for (const token of baseTokens.keys()) {
      assert.ok(themeTokens.has(token), `${file} is missing ${token}`);
    }
    for (const token of themeTokens.keys()) {
      assert.ok(baseTokens.has(token), `${file} defines unknown token ${token}`);
    }
    for (const token of RADIUS_TOKENS) {
      assert.ok(themeTokens.has(token), `${file} is missing radius token ${token}`);
    }
    for (const token of FONT_TOKENS) {
      assert.ok(themeTokens.has(token), `${file} is missing font token ${token}`);
    }
    for (const token of COLOR_TOKENS) {
      if (token === "--bb-color-on-accent" || token === "--bb-color-overlay") continue;
      assert.ok(/light-dark\(/.test(themeTokens.get(token) ?? ""), `${file} ${token} must use light-dark()`);
    }
    // data-bb-theme must keep working: theme files never set color-scheme themselves.
    assert.ok(!/color-scheme\s*:/.test(css), `${file} must not set color-scheme (data-bb-theme owns it)`);
  }
});

test("theme files carry the contract palette anchors", () => {
  const expectations: Record<(typeof THEMES)[number], string[]> = {
    shadcn: ["#ffffff", "#09090b", "#18181b", "#fafafa", "#e4e4e7", "#f4f4f5", "#ef4444", "0.5rem"],
    bricks: ["#f8f5f2", "#14181c", "#b4532a", "#e8855f", "0.5rem"],
    material: ["#6750a4", "#d0bcff", "#fef7ff", "#141218", "#ffffff"],
    bootstrap: ["#0d6efd", "#ffffff", "#212529", "#dee2e6", "0.375rem", "#212529"],
  };
  for (const theme of THEMES) {
    const css = read("themes", `${theme}.css`);
    for (const needle of expectations[theme]) {
      assert.ok(css.includes(needle), `themes/${theme}.css should contain ${needle}`);
    }
  }
  const shadcn = definedTokens(read("themes", "shadcn.css"));
  assert.equal(shadcn.get("--bb-radius-md"), "0.5rem");
  assert.equal(shadcn.get("--bb-color-bg"), "light-dark(#ffffff, #09090b)");
  assert.equal(shadcn.get("--bb-color-primary"), "light-dark(#18181b, #fafafa)");
  assert.equal(shadcn.get("--bb-color-on-accent"), "light-dark(#fafafa, #18181b)");

  const bootstrap = definedTokens(read("themes", "bootstrap.css"));
  assert.equal(bootstrap.get("--bb-radius-md"), "0.375rem");
  assert.equal(bootstrap.get("--bb-color-primary"), "light-dark(#0d6efd, #0d6efd)");
  assert.equal(bootstrap.get("--bb-color-bg"), "light-dark(#ffffff, #212529)");
  assert.equal(bootstrap.get("--bb-color-border"), "light-dark(#dee2e6, #495057)");

  const material = definedTokens(read("themes", "material.css"));
  assert.equal(material.get("--bb-color-primary"), "light-dark(#6750a4, #d0bcff)");
  assert.equal(material.get("--bb-color-on-accent"), "light-dark(#ffffff, #381e72)");
  assert.equal(material.get("--bb-color-surface"), "light-dark(#fef7ff, #1d1b20)");
  assert.equal(material.get("--bb-color-bg"), "light-dark(#fef7ff, #141218)");
});

test("the bricks theme is the tokens.css default set, explicitly selected", () => {
  const baseTokens = definedTokens(tokensCss());
  const bricksTokens = definedTokens(read("themes", "bricks.css"));
  assert.deepEqual([...bricksTokens.keys()].sort(), [...baseTokens.keys()].sort());
  for (const [token, value] of baseTokens) {
    assert.equal(bricksTokens.get(token), value, `themes/bricks.css ${token} differs from tokens.css`);
  }
  const bricksCss = read("themes", "bricks.css");
  assert.ok(bricksCss.includes('#f8f5f2'));
  assert.ok(bricksCss.includes('#b4532a'));
});

test("every CSS file resolves its var(--bb-*) references against tokens.css", () => {
  const tokens = definedTokenNames(tokensCss());
  const files = walk(REPO_ROOT).filter((file) => file.endsWith(".css"));
  assert.ok(files.length >= 36 + 4 + 2, `expected tokens, base, 4 themes, and 36 components, found ${files.length}`);
  for (const file of files) {
    const css = read(relative(file));
    for (const token of usedTokens(css)) {
      assert.ok(tokens.has(token), `${relative(file)} uses undefined ${token}`);
    }
  }
});

test("only tokens.css and theme presets define --bb-* tokens", () => {
  const tokens = definedTokenNames(tokensCss());
  const files = walk(REPO_ROOT).filter((file) => file.endsWith(".css"));
  for (const file of files) {
    const rel = relative(file);
    if (rel === "tokens/tokens.css") continue;
    const defined = definedTokenNames(read(rel));
    if (rel.startsWith("themes/")) {
      for (const token of defined) {
        assert.ok(tokens.has(token), `${rel} defines unknown token ${token}`);
      }
      continue;
    }
    assert.equal(defined.size, 0, `${rel} must not define tokens, found ${[...defined].join(", ")}`);
  }
});

function assertBbSelectors(css: string, file: string): string[] {
  const found = selectors(css);
  assert.ok(found.length > 0, `${file} has no selectors`);
  for (const selector of found) {
    assert.match(selector, /\.bb-[a-z0-9]/, `${file} has non-.bb-* selector "${selector}"`);
  }
  return found;
}

test("all 36 component CSS files exist and only use .bb-* selectors", () => {
  const dir = path.join(REPO_ROOT, "components");
  const actual = readdirSync(dir)
    .filter((entry) => entry.endsWith(".css"))
    .map((entry) => entry.replace(/\.css$/, ""))
    .sort();
  assert.deepEqual(actual, [...COMPONENTS].sort(), "components/*.css must match the 36 contract components");

  for (const name of COMPONENTS) {
    const rel = `components/${name}.css`;
    const css = read("components", `${name}.css`);
    const found = assertBbSelectors(css, rel);
    const rootClass = name === "dropdown-menu" ? "bb-dropdown" : `bb-${name}`;
    assert.ok(
      found.some((selector) => selector.includes(`.${rootClass}`)),
      `${rel} must style .${rootClass}* classes`,
    );
  }
});

test("base.css only uses .bb-* selectors and provides the .bb-base reset", () => {
  const css = read("base", "base.css");
  const found = assertBbSelectors(css, "base/base.css");
  assert.ok(found.includes(".bb-base"));
  assert.match(css, /box-sizing:\s*border-box/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
});

test("new component CSS covers every contract class and state hook", () => {
  const expected: Record<string, string[]> = {
    accordion: [
      ".bb-accordion",
      ".bb-accordion__item--open",
      ".bb-accordion__item--disabled",
      ".bb-accordion__heading",
      ".bb-accordion__trigger",
      '[aria-expanded="true"]',
      ".bb-accordion__panel",
      ".bb-accordion__panel[hidden]",
    ],
    avatar: [
      ".bb-avatar--sm",
      ".bb-avatar--md",
      ".bb-avatar--lg",
      ".bb-avatar__image",
      ".bb-avatar__fallback",
      ".bb-avatar__status",
      ".bb-avatar__status--online",
      ".bb-avatar__status--offline",
      ".bb-avatar__status--busy",
      ".bb-avatar__status--away",
      "--bb-color-success",
      "--bb-color-fg-muted",
      "--bb-color-warning",
      "--bb-color-danger",
    ],
    drawer: [
      ".bb-drawer--left",
      ".bb-drawer--right",
      ".bb-drawer--top",
      ".bb-drawer--bottom",
      ".bb-drawer__panel",
      ".bb-drawer__header",
      ".bb-drawer__title",
      ".bb-drawer__close-form",
      ".bb-drawer__close",
      ".bb-drawer__body",
      ".bb-drawer__footer",
      ".bb-drawer::backdrop",
      "var(--bb-color-overlay)",
      "position: fixed",
    ],
    "dropdown-menu": [
      ".bb-dropdown__trigger",
      ".bb-dropdown__menu",
      ".bb-dropdown__menu--start",
      ".bb-dropdown__menu--end",
      ".bb-dropdown__menu[hidden]",
      ".bb-dropdown__separator",
      ".bb-dropdown__item",
      ".bb-dropdown__item--danger",
      "var(--bb-color-popover)",
    ],
    popover: [
      ".bb-popover__trigger",
      ".bb-popover__content",
      ".bb-popover__content--top",
      ".bb-popover__content--bottom",
      ".bb-popover__content--left",
      ".bb-popover__content--right",
      ".bb-popover__content--start",
      ".bb-popover__content--center",
      ".bb-popover__content--end",
      ".bb-popover__content[hidden]",
      "var(--bb-color-popover)",
    ],
    tabs: [
      ".bb-tabs__list",
      ".bb-tabs__trigger",
      ".bb-tabs__trigger--active",
      ".bb-tabs__trigger--disabled",
      ".bb-tabs__panel",
      ".bb-tabs__panel[hidden]",
      'data-bb-orientation="vertical"',
    ],
    tooltip: [
      ".bb-tooltip__trigger",
      ".bb-tooltip__content",
      ".bb-tooltip__content--top",
      ".bb-tooltip__content--bottom",
      ".bb-tooltip__content--left",
      ".bb-tooltip__content--right",
      ".bb-tooltip__trigger:hover + .bb-tooltip__content",
      ".bb-tooltip__trigger:focus-visible + .bb-tooltip__content",
      ".bb-tooltip:hover .bb-tooltip__content",
      "visibility: hidden",
      "opacity: 0",
      "opacity: 1",
      "visibility: visible",
    ],
  };
  for (const [name, needles] of Object.entries(expected)) {
    const css = read("components", `${name}.css`);
    for (const needle of needles) {
      assert.ok(css.includes(needle), `components/${name}.css should contain ${needle}`);
    }
  }
});

test("new components do not hardcode colors outside transparent/currentColor/token values", () => {
  for (const name of ["accordion", "avatar", "drawer", "dropdown-menu", "popover", "tabs", "tooltip"]) {
    const css = read("components", `${name}.css`);
    // Strip var() references, then look for hex/rgb/hsl color literals.
    const withoutVars = css.replace(/var\([^)]*\)/g, "");
    const hardcoded = withoutVars.match(/#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/g) ?? [];
    assert.deepEqual(hardcoded, [], `components/${name}.css hardcodes colors: ${hardcoded.join(", ")}`);
  }
});

test("brick.json does not exist anywhere in bricks-css (this repo is not a brick)", () => {
  const manifests = walk(REPO_ROOT).filter((file) => path.basename(file) === "brick.json");
  assert.deepEqual(manifests, []);
  assert.ok(existsSync(path.join(REPO_ROOT, "package.json")));
  const pkg = JSON.parse(read("package.json")) as {
    name?: string;
    private?: boolean;
    type?: string;
    publishConfig?: { access?: string };
    scripts?: Record<string, string>;
  };
  assert.equal(pkg.name, "@brickbay/bricks-css");
  assert.equal(pkg.private, undefined, "bricks-css must be publishable");
  assert.deepEqual(pkg.publishConfig, {
    access: "public",
    registry: "https://npm.pkg.github.com",
  });
  assert.equal(pkg.type, "module");
  assert.deepEqual(Object.keys(pkg.scripts ?? {}).sort(), [
    "build:site",
    "changeset",
    "check",
    "release",
    "test",
    "typecheck",
    "version",
  ]);
});
