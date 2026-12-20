#!/usr/bin/env node
// map-check: checks a project's repo map (written by /groundwork-map) from the project root.
// Zero dependencies. Node 20 or newer. Usage: node map-check.mjs [project-root]
// Exit codes: 0 no errors, 1 errors found, 2 could not run.

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";

const root = resolve(process.argv[2] ?? ".");
const SKIP = new Set([
  "node_modules", ".git", "dist", "build", "out", ".next", ".nuxt", ".svelte-kit", ".vercel", ".turbo",
  "coverage", "vendor", ".venv", "venv", "__pycache__", "target", ".cache",
]);
const MAX_CARD_LINES = 60;
const BIG_FOLDER_FILES = 12;

const useColour = process.stdout.isTTY && !process.env.NO_COLOR;
const paint = (code, text) => (useColour ? `\x1b[${code}m${text}\x1b[0m` : text);
const red = (t) => paint("31", t);
const yellow = (t) => paint("33", t);
const green = (t) => paint("32", t);
const dim = (t) => paint("2", t);

const errors = [];
const warnings = [];
const rel = (p) => relative(root, p).split(sep).join("/") || ".";

if (!existsSync(root) || !statSync(root).isDirectory()) {
  console.error(`map-check: ${root} is not a folder`);
  process.exit(2);
}

// Strip fenced code blocks and inline code so example links aren't checked.
function stripCode(text) {
  return text.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");
}

function checkLinks(file) {
  const text = stripCode(readFileSync(file, "utf8"));
  for (const match of text.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)) {
    const target = match[1].split("#")[0];
    if (!target || /^[a-z]+:/i.test(target) || target.includes("{{")) continue;
    let path = target;
    try {
      path = decodeURI(target);
    } catch {
      // A literal % that is not an escape: use the link as written.
    }
    // A leading / means the project root, not the filesystem root.
    const base = path.startsWith("/") ? root : dirname(file);
    if (!existsSync(resolve(base, path.replace(/^\/+/, "")))) {
      errors.push(`${rel(file)}: link to ${match[1]} does not resolve`);
    }
  }
}

// 1. Root AGENTS.md and its Map.
const rootCard = join(root, "AGENTS.md");
if (!existsSync(rootCard)) {
  errors.push("AGENTS.md is missing at the project root (the entry point every agent reads first)");
}
const mapped = new Set();
if (existsSync(rootCard)) {
  const text = readFileSync(rootCard, "utf8");
  const mapMatch = text.match(/^##\s+(?:Repo\s+)?Map\s*$([\s\S]*?)(?=^##\s|(?![\s\S]))/mi);
  if (!mapMatch) {
    errors.push("AGENTS.md has no '## Map' section pointing to the folder cards");
  } else {
    for (const row of mapMatch[1].split("\n")) {
      const cell = row.match(/^\|\s*`([^`]+)`\s*\|/);
      if (cell) mapped.add(cell[1].replace(/\/+$/, ""));
    }
    if (mapped.size === 0) warnings.push("the Map in AGENTS.md lists no folders yet");
  }
  if (!/update its card and this Map/i.test(text)) {
    warnings.push("AGENTS.md is missing the keep-it-true rule (update the card and the Map in the same change)");
  }
  checkLinks(rootCard);
}

// 2. Every mapped folder exists and has a short card.
for (const folder of mapped) {
  const dir = join(root, folder);
  const card = join(dir, "AGENTS.md");
  if (!existsSync(dir)) {
    errors.push(`Map lists ${folder}/ but that folder does not exist`);
    continue;
  }
  if (!existsSync(card)) {
    errors.push(`${folder}/ is in the Map but has no AGENTS.md card`);
    continue;
  }
  const text = readFileSync(card, "utf8");
  const lines = text.trimEnd().split("\n").length;
  if (lines > MAX_CARD_LINES) {
    warnings.push(`${folder}/AGENTS.md is ${lines} lines; cards work best under ${MAX_CARD_LINES} (link to docs instead)`);
  }
  if (/\{\{[^}]+\}\}/.test(text)) errors.push(`${folder}/AGENTS.md still has {{placeholders}}`);
  checkLinks(card);
}

// 3. Cards that exist but aren't in the Map, and big folders with no card.
function walk(dir, depth) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  const files = entries.filter((e) => e.isFile()).length;
  const here = rel(dir);
  if (here !== "." && entries.some((e) => e.isFile() && e.name === "AGENTS.md") && !mapped.has(here)) {
    warnings.push(`${here}/AGENTS.md exists but ${here}/ is not in the Map, so agents may never find it`);
  }
  if (here !== "." && files >= BIG_FOLDER_FILES && !existsSync(join(dir, "AGENTS.md")) && !here.startsWith("docs")) {
    warnings.push(`${here}/ has ${files} files and no card; add one if it has rules of its own`);
  }
  if (depth >= 4) return;
  for (const e of entries) {
    if (e.isDirectory() && !SKIP.has(e.name) && !e.name.startsWith(".")) walk(join(dir, e.name), depth + 1);
  }
}
walk(root, 0);

// 4. Playbooks: every step has a check.
const playbooks = join(root, "docs", "playbooks");
if (existsSync(playbooks)) {
  for (const name of readdirSync(playbooks).filter((n) => n.endsWith(".md")).sort()) {
    const file = join(playbooks, name);
    const text = readFileSync(file, "utf8");
    if (!/^\d{2}-/.test(name) && name.toLowerCase() !== "readme.md") {
      warnings.push(`docs/playbooks/${name}: name it NN-<job>.md so the order is clear`);
    }
    const steps = text.split(/^###\s+/m).slice(1);
    steps.forEach((step, i) => {
      if (!/\*\*Check:\*\*/.test(step)) {
        errors.push(`docs/playbooks/${name}: step ${i + 1} has no **Check:** line`);
      }
    });
    if (/\{\{[^}]+\}\}/.test(text)) errors.push(`docs/playbooks/${name} still has {{placeholders}}`);
    checkLinks(file);
  }
} else if (mapped.size > 0) {
  warnings.push("no docs/playbooks/ folder yet; write 2 to 4 playbooks for jobs that repeat");
}

// Report.
console.log(`\n  map-check  ${dim(root)}\n`);
console.log(`  ${mapped.size} folder card${mapped.size === 1 ? "" : "s"} in the Map\n`);
for (const e of errors) console.log(`  ${red("x")} ${e}`);
for (const w of warnings) console.log(`  ${yellow("!")} ${w}`);
if (errors.length === 0 && warnings.length === 0) console.log(`  ${green("ok")} The map is complete and every link resolves.`);
console.log(
  `\n  ${errors.length} error${errors.length === 1 ? "" : "s"}, ${warnings.length} warning${warnings.length === 1 ? "" : "s"}\n`,
);
process.exit(errors.length > 0 ? 1 : 0);
