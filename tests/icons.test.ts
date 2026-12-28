import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { REPO_ROOT, read } from "./helpers.ts";

const ICON_NAMES = [
  "check",
  "x",
  "plus",
  "minus",
  "search",
  "menu",
  "chevron-down",
  "chevron-right",
  "chevron-left",
  "chevron-up",
  "info",
  "alert",
  "loader",
  "more-horizontal",
  "user",
  "sun",
  "moon",
  "monitor",
] as const;

// Path data for the 11 icons that already existed in bricks-ui/foundation/icons/icons.ts.
const EXISTING_PATHS: Record<string, string> = {
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  "chevron-down": '<path d="m6 9 6 6 6-6"/>',
  "chevron-right": '<path d="m9 6 6 6-6 6"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  alert: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 2.4 17a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/>',
  loader: '<path d="M12 2v4M12 18v4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M2 12h4M18 12h4M4.9 19.1l2.8-2.8M16.3 7.7l2.8-2.8"/>',
};

test("icons/ has 18 raw SVGs plus the sprite and no extras", () => {
  const files = readdirSync(path.join(REPO_ROOT, "icons"))
    .filter((entry) => entry.endsWith(".svg"))
    .sort();
  const expected = [...ICON_NAMES.map((name) => `${name}.svg`), "icons.svg"].sort();
  assert.deepEqual(files, expected);
  assert.equal(ICON_NAMES.length, 18);
});

test("every raw icon SVG is a 24x24 currentColor stroke icon", () => {
  for (const name of ICON_NAMES) {
    const svg = read("icons", `${name}.svg`);
    assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/, `${name}.svg should start with an svg root`);
    assert.ok(svg.includes('viewBox="0 0 24 24"'), `${name}.svg missing viewBox="0 0 24 24"`);
    assert.ok(svg.includes('fill="none"'), `${name}.svg missing fill="none"`);
    assert.ok(svg.includes('stroke="currentColor"'), `${name}.svg missing stroke="currentColor"`);
    assert.ok(svg.includes('stroke-width="2"'), `${name}.svg missing stroke-width="2"`);
    assert.ok(svg.includes('stroke-linecap="round"'), `${name}.svg missing stroke-linecap="round"`);
    assert.ok(svg.includes('stroke-linejoin="round"'), `${name}.svg missing stroke-linejoin="round"`);
    assert.match(svg, /<(path|circle|rect|line|polyline|polygon)\b/, `${name}.svg has no shape elements`);
  }
});

test("existing icon path data matches bricks-ui/foundation/icons/icons.ts", () => {
  for (const [name, body] of Object.entries(EXISTING_PATHS)) {
    const svg = read("icons", `${name}.svg`);
    assert.ok(svg.includes(body), `${name}.svg path data drifted from bricks-ui icons.ts`);
  }
});

test("icons/icons.svg sprite has a bb-icon-<name> symbol for every icon", () => {
  const sprite = read("icons", "icons.svg");
  const symbols = [...sprite.matchAll(/<symbol\s+id="([^"]+)"/g)].map((match) => match[1] ?? "");
  assert.equal(symbols.length, ICON_NAMES.length, "sprite symbol count");
  assert.deepEqual(
    symbols.slice().sort(),
    ICON_NAMES.map((name) => `bb-icon-${name}`).sort(),
  );
  for (const name of ICON_NAMES) {
    assert.ok(
      sprite.includes(`<symbol id="bb-icon-${name}" viewBox="0 0 24 24"`),
      `sprite missing symbol bb-icon-${name} with viewBox="0 0 24 24"`,
    );
  }
  assert.ok(sprite.includes('stroke="currentColor"'), "sprite should stroke with currentColor");
  assert.ok(sprite.includes('stroke-width="2"'), "sprite should use stroke-width 2");
});
