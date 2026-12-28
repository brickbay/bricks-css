import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export function read(...segments: string[]): string {
  return readFileSync(path.join(REPO_ROOT, ...segments), "utf8");
}

export function walk(dir: string, files: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    // _site is the built docs site output; site/ holds docs shell assets
    // (site.css, themes-preview.css) that are not part of the bricks-css
    // contract and may mirror theme tokens for scoped previews.
    if (entry === "node_modules" || entry === ".git" || entry === "_site" || entry === "site") continue;
    const current = path.join(dir, entry);
    if (statSync(current).isDirectory()) walk(current, files);
    else files.push(current);
  }
  return files;
}

export function relative(file: string): string {
  return path.relative(REPO_ROOT, file).split(path.sep).join("/");
}

export function stripComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
}

export function definedTokens(css: string): Map<string, string> {
  const tokens = new Map<string, string>();
  for (const match of stripComments(css).matchAll(/(--bb-[\w-]+)\s*:\s*([^;]*);/g)) {
    const token = match[1];
    const value = match[2];
    if (token) tokens.set(token, (value ?? "").trim());
  }
  return tokens;
}

export function definedTokenNames(css: string): Set<string> {
  return new Set(definedTokens(css).keys());
}

export function usedTokens(css: string): Set<string> {
  const used = new Set<string>();
  for (const match of stripComments(css).matchAll(/var\(\s*(--bb-[\w-]+)/g)) {
    const token = match[1];
    if (token) used.add(token);
  }
  return used;
}

function splitTopLevel(text: string, delimiter: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = "";
  for (const ch of text) {
    if (ch === "(" || ch === "[") depth++;
    else if (ch === ")" || ch === "]") depth = Math.max(0, depth - 1);
    if (ch === delimiter && depth === 0) {
      parts.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  parts.push(current);
  return parts.map((part) => part.trim()).filter((part) => part.length > 0);
}

function collectSelectors(css: string, out: string[]): void {
  let index = 0;
  while (index < css.length) {
    while (index < css.length && /\s/.test(css[index] ?? "")) index++;
    if (index >= css.length) break;
    let prelude = "";
    while (index < css.length && css[index] !== "{" && css[index] !== ";") {
      prelude += css[index];
      index++;
    }
    if (index >= css.length) break;
    if (css[index] === ";") {
      index++;
      continue;
    }
    const blockStart = index + 1;
    let depth = 1;
    index++;
    while (index < css.length && depth > 0) {
      const ch = css[index];
      if (ch === "{") depth++;
      else if (ch === "}") depth--;
      index++;
    }
    const block = css.slice(blockStart, Math.max(blockStart, index - 1));
    const trimmed = prelude.trim();
    if (trimmed.startsWith("@")) {
      if (/^@(media|supports|layer|container|scope|document)\b/i.test(trimmed)) {
        collectSelectors(block, out);
      }
      // @keyframes and other at-rules do not contain element selectors.
    } else {
      out.push(...splitTopLevel(trimmed, ","));
    }
  }
}

export function selectors(css: string): string[] {
  const out: string[] = [];
  collectSelectors(stripComments(css), out);
  return out;
}
