#!/usr/bin/env node
/**
 * Scans product copy for L4 casino-register terms.
 * Exit 1 on match. Escape a line with: // register-ok: <reason>
 *
 * Usage: node scripts/check-copy-register.mjs
 */

import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const SCAN_ROOTS = [
  path.join(ROOT, "src"),
  path.join(ROOT, "content"),
].filter((p) => fs.existsSync(p));

const EXT = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".mdx"]);

const SKIP_DIRS = new Set([
  "node_modules",
  ".next",
  "dist",
  "coverage",
  "investors", // investor dataroom: legal / market prose; exempt unless moved into buyer loop
]);

const SKIP_FILES = new Set([
  path.join(ROOT, "src/lib/copy/register.ts"),
  path.join(ROOT, "scripts/check-copy-register.mjs"),
]);

/** Phrases first (longest), then single tokens — from L4 + inflections. */
const BANNED = [
  "odds of winning",
  "try your luck",
  "cashed out",
  "cash out",
  "cash-out",
  "cashout",
  "jackpots",
  "jackpot",
  "payouts",
  "payout",
  "prizes",
  "prize",
  "winners",
  "winner",
  "winning",
  "wagers",
  "wagering",
  "wager",
  "gambling",
  "gambles",
  "gamble",
  "betting",
  "stakes",
  "staked",
  "stake",
  "buy signal",
  "undervalued",
  "bullish",
  "bearish",
  "gains",
  "roi",
  "invest",
  "spinning",
  "spins",
  "spun",
  "spin",
  "bets",
  "bet",
  "lucky",
  "luck",
  "wins",
  "won",
  "win",
];

const ESCAPE_RE = /register-ok:\s*.+/i;

function walk(dir, out = []) {
  for (const name of fs.readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const full = path.join(dir, name);
    const st = fs.statSync(full);
    if (st.isDirectory()) walk(full, out);
    else if (EXT.has(path.extname(name))) out.push(full);
  }
  return out;
}

/** Extract double/single-quoted and template-literal string chunks (no nested ${}). */
function extractStrings(source) {
  const hits = [];
  const re =
    /(["'])(?:(?!\1|\\).|\\.)*?\1|`(?:(?!`|\\).|\\.|\$\{[^}]*\})*?`/gs;
  let m;
  while ((m = re.exec(source))) {
    const raw = m[0];
    const body = raw.slice(1, -1);
    const start = m.index;
    const line = source.slice(0, start).split("\n").length;
    hits.push({ body, line, start });
  }
  return hits;
}

function lineAt(source, lineNum) {
  return source.split("\n")[lineNum - 1] ?? "";
}

function isEscaped(source, lineNum) {
  const cur = lineAt(source, lineNum);
  const prev = lineAt(source, lineNum - 1);
  return ESCAPE_RE.test(cur) || ESCAPE_RE.test(prev);
}

function findBanned(text) {
  const lower = text.toLowerCase();
  for (const term of BANNED) {
    if (term.includes(" ")) {
      if (lower.includes(term)) return term;
      continue;
    }
    // Hyphen keeps CSS utilities like animate-spin from matching "spin".
    const re = new RegExp(`(?:^|[^a-z0-9-])${term}(?:[^a-z0-9-]|$)`, "i");
    if (re.test(text)) return term;
  }
  return null;
}

const files = SCAN_ROOTS.flatMap((r) => walk(r));
const violations = [];

for (const file of files) {
  if (SKIP_FILES.has(file)) continue;
  // Always skip register definition + this script even if paths differ
  if (file.endsWith(`${path.sep}copy${path.sep}register.ts`)) continue;
  if (file.endsWith("check-copy-register.mjs")) continue;

  const source = fs.readFileSync(file, "utf8");
  for (const { body, line } of extractStrings(source)) {
    if (isEscaped(source, line)) continue;
    const term = findBanned(body);
    if (term) {
      violations.push({
        file: path.relative(ROOT, file),
        line,
        term,
        snippet: body.slice(0, 80).replace(/\s+/g, " "),
      });
    }
  }
}

if (violations.length) {
  console.error(`lint:copy — ${violations.length} casino-register hit(s):\n`);
  for (const v of violations) {
    console.error(`  ${v.file}:${v.line}  [${v.term}]  "${v.snippet}"`);
  }
  console.error(
    `\nEscape a genuine false positive with // register-ok: <reason> on the same or previous line.`,
  );
  process.exit(1);
}

console.log("lint:copy — clean");
