#!/usr/bin/env node
// Copies the shared files into each skill so every skill folder is self-contained.
//
//   node scripts/sync-skills.mjs           copy shared files into skills/<name>/ (writes only what changed)
//   node scripts/sync-skills.mjs --check   change nothing; exit 1 if any copy is missing or out of date
//
// Zero dependencies, Node 20 or newer. The single source of truth for shared files is
// shared/templates/ and shared/reference/ (and scripts/map-check.mjs). Edit those, never the copies.

import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// ---------------------------------------------------------------------------
// The mapping. Edit this to change which skill gets which shared file.
//   templates: files from shared/templates/  -> skills/<name>/assets/
//   reference: files from shared/reference/  -> skills/<name>/references/
//   scripts:   files from scripts/           -> skills/<name>/scripts/
// A name that ends in "/" is a folder and is copied whole.
// ---------------------------------------------------------------------------
const MAPPING = {
  groundwork: {
    templates: ['HANDBOOK.md'],
    reference: ['interview-guide.md', 'glossary.md'],
  },
  'groundwork-brief': {
    templates: ['PRD.md'],
    reference: ['interview-guide.md'],
  },
  'groundwork-design': {
    templates: ['DESIGN.md'],
    reference: ['interview-guide.md'],
  },
  'groundwork-stack': {
    templates: ['ARCHITECTURE.md', 'ADR.md', '0001-record-architecture-decisions.md'],
    reference: ['interview-guide.md', 'stack-defaults.md'],
  },
  'groundwork-security': {
    templates: ['THREAT-MODEL.md', 'ADR.md'],
    reference: ['interview-guide.md', 'security-baseline.md'],
  },
  'groundwork-infra': {
    templates: ['INFRA.md', 'ADR.md'],
    reference: ['interview-guide.md', 'stack-defaults.md'],
  },
  'groundwork-scaffold': {
    templates: ['AGENTS.md', 'repo/'],
    reference: ['interview-guide.md', 'stack-defaults.md'],
  },
  'groundwork-plan': {
    templates: ['ROADMAP.md'],
    reference: ['interview-guide.md'],
  },
  'groundwork-map': {
    templates: ['FOLDER-AGENTS.md', 'PLAYBOOK.md'],
    scripts: ['map-check.mjs'],
  },
  'groundwork-review': {
    reference: ['security-baseline.md'],
  },
};

const KINDS = {
  templates: { from: 'shared/templates', to: 'assets' },
  reference: { from: 'shared/reference', to: 'references' },
  scripts: { from: 'scripts', to: 'scripts' },
};

const toPosix = (path) => path.split(sep).join('/');

function listFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listFiles(full));
    else if (entry.isFile()) out.push(full);
  }
  return out.sort();
}

/** Every planned copy as { skill, source, dest } with paths relative to the repo root, plus folder copies. */
export function plan() {
  const files = [];
  const folders = [];
  for (const [skill, kinds] of Object.entries(MAPPING)) {
    for (const [kind, names] of Object.entries(kinds)) {
      const { from, to } = KINDS[kind];
      for (const name of names) {
        if (name.endsWith('/')) {
          const sourceDir = join(ROOT, from, name);
          const destDir = join('skills', skill, to, name);
          folders.push({ skill, source: toPosix(join(from, name)), dest: toPosix(destDir) });
          if (!existsSync(sourceDir)) {
            files.push({ skill, source: toPosix(join(from, name)), dest: toPosix(destDir), missingSource: true });
            continue;
          }
          for (const file of listFiles(sourceDir)) {
            const rel = relative(sourceDir, file);
            files.push({ skill, source: toPosix(join(from, name, rel)), dest: toPosix(join(destDir, rel)) });
          }
        } else {
          files.push({ skill, source: toPosix(join(from, name)), dest: toPosix(join('skills', skill, to, name)) });
        }
      }
    }
  }
  return { files, folders };
}

/** Compare the repo to the plan. Returns problems: missing, stale, extra and unreadable sources. */
export function checkSync() {
  const { files, folders } = plan();
  const problems = [];
  for (const file of files) {
    if (file.missingSource || !existsSync(join(ROOT, file.source))) {
      problems.push({ dest: file.dest, message: `source ${file.source} does not exist` });
      continue;
    }
    if (!existsSync(join(ROOT, file.dest))) {
      problems.push({ dest: file.dest, message: `missing copy of ${file.source}` });
    } else if (!readFileSync(join(ROOT, file.source)).equals(readFileSync(join(ROOT, file.dest)))) {
      problems.push({ dest: file.dest, message: `out of date: differs from ${file.source}` });
    }
  }
  // Files left in a copied folder after their source was removed.
  const expected = new Set(files.map((file) => file.dest));
  for (const folder of folders) {
    const destDir = join(ROOT, folder.dest);
    if (!existsSync(destDir)) continue;
    for (const file of listFiles(destDir)) {
      const rel = toPosix(relative(ROOT, file));
      if (!expected.has(rel)) problems.push({ dest: rel, message: `extra file, not in ${folder.source}` });
    }
  }
  return { problems, copies: files.length };
}

function sync() {
  const { files, folders } = plan();
  let written = 0;
  for (const file of files) {
    if (file.missingSource || !existsSync(join(ROOT, file.source))) {
      console.error(`sync-skills: source ${file.source} does not exist`);
      process.exitCode = 1;
      continue;
    }
    const source = readFileSync(join(ROOT, file.source));
    const dest = join(ROOT, file.dest);
    if (existsSync(dest) && source.equals(readFileSync(dest))) continue;
    mkdirSync(dirname(dest), { recursive: true });
    writeFileSync(dest, source);
    written += 1;
    console.log(`  copied ${file.source} -> ${file.dest}`);
  }
  // Remove stale files from copied folders.
  const expected = new Set(files.map((file) => file.dest));
  for (const folder of folders) {
    const destDir = join(ROOT, folder.dest);
    if (!existsSync(destDir)) continue;
    for (const file of listFiles(destDir)) {
      const rel = toPosix(relative(ROOT, file));
      if (!expected.has(rel)) {
        rmSync(file);
        written += 1;
        console.log(`  removed ${rel}`);
      }
    }
  }
  console.log(written === 0 ? 'Skills are already in sync.' : `Synced ${written} file${written === 1 ? '' : 's'}.`);
}

function main() {
  if (process.argv.includes('--check')) {
    const { problems, copies } = checkSync();
    if (problems.length === 0) {
      console.log(`Skills are in sync (${copies} shared copies).`);
      return 0;
    }
    for (const problem of problems) console.error(`  ${problem.dest}: ${problem.message}`);
    console.error(`\n${problems.length} problem${problems.length === 1 ? '' : 's'}. Run: node scripts/sync-skills.mjs`);
    return 1;
  }
  sync();
  return process.exitCode ?? 0;
}

// Run only when executed directly, so validate.mjs can import checkSync.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main();
}
