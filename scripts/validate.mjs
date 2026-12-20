#!/usr/bin/env node
// groundwork repo checks.
//
// Zero dependencies, Node 20 or newer. Run it from anywhere:
//
//   npm run validate        (or: node scripts/validate.mjs)
//
// It checks five things and exits with code 1 if any of them fail:
//   1. Plugin manifests: plugin.json, marketplace.json and package.json parse,
//      have the fields Claude Code needs, and agree on name and version.
//   2. Skills: every skills/<folder>/SKILL.md has frontmatter whose `name`
//      matches the folder and whose `description` says when to use it
//      (1024 characters at most).
//   3. Paths: every templates/... or reference/... path a skill or doc
//      mentions really exists.
//   4. Writing style: no em dashes in any text file (house rule).
//   5. Links: every relative link and image in a Markdown file resolves,
//      including #heading anchors.

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const EM_DASH = '\u2014';
const MAX_DESCRIPTION = 1024;
const MAX_NAME = 64;
const SKILL_LINE_WARNING = 500;

// Folders whose Markdown links point into the user's future project, not this
// repo, so their links can't be checked here.
const LINK_CHECK_SKIPPED_DIRS = ['templates'];
// A file can opt out of the link check with this comment anywhere in it.
const LINK_IGNORE_MARKER = '<!-- validate:ignore-links -->';

// ---------------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------------

const inActions = process.env.GITHUB_ACTIONS === 'true';
const useColour =
  !('NO_COLOR' in process.env) && (Boolean(process.env.FORCE_COLOR) || process.stdout.isTTY || inActions);
const paint = (code) => (text) => (useColour ? `\x1b[${code}m${text}\x1b[0m` : String(text));
const colour = {
  bold: paint('1'),
  dim: paint('2'),
  red: paint('31'),
  green: paint('32'),
  yellow: paint('33'),
  cyan: paint('36'),
};

/** One section of the report, collecting problems and warnings. */
class Section {
  constructor(title) {
    this.title = title;
    this.errors = [];
    this.warnings = [];
    this.summary = '';
  }

  error(file, line, message) {
    this.errors.push({ file, line, message });
  }

  warn(file, line, message) {
    this.warnings.push({ file, line, message });
  }
}

function location(file, line) {
  if (!file) return '';
  return line ? `${file}:${line}` : file;
}

function annotate(kind, { file, line, message }) {
  if (!inActions || !file) return;
  const props = [`file=${file}`];
  if (line) props.push(`line=${line}`);
  // Escape per the workflow command spec so messages with % or newlines survive.
  const safe = message.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');
  console.log(`::${kind} ${props.join(',')}::${safe}`);
}

function printSection(section) {
  const ok = section.errors.length === 0;
  const mark = ok ? colour.green('\u2714') : colour.red('\u2716');
  const title = section.title.padEnd(18);
  console.log(`  ${mark} ${colour.bold(title)} ${colour.dim(section.summary)}`);
  for (const problem of section.errors) {
    const where = location(problem.file, problem.line);
    console.log(`      ${colour.red('\u25cf')} ${where ? colour.cyan(where) + '  ' : ''}${problem.message}`);
    annotate('error', problem);
  }
  for (const warning of section.warnings) {
    const where = location(warning.file, warning.line);
    console.log(`      ${colour.yellow('\u25b2')} ${where ? colour.cyan(where) + '  ' : ''}${warning.message}`);
    annotate('warning', warning);
  }
}

// ---------------------------------------------------------------------------
// Files
// ---------------------------------------------------------------------------

const IGNORED_DIRS = new Set(['.git', 'node_modules']);

/** Every file in the repo as a POSIX-style path relative to ROOT. */
function listFiles(dir = ROOT) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listFiles(full));
    else if (entry.isFile()) out.push(toPosix(relative(ROOT, full)));
  }
  return out.sort();
}

function toPosix(path) {
  return path.split(sep).join('/');
}

function read(relPath) {
  return readFileSync(join(ROOT, relPath), 'utf8');
}

function isTextFile(relPath) {
  const buffer = readFileSync(join(ROOT, relPath));
  return !buffer.includes(0);
}

function isDirectory(absPath) {
  try {
    return statSync(absPath).isDirectory();
  } catch {
    return false;
  }
}

/**
 * Blank out fenced code blocks (``` and ~~~) so line numbers stay correct but
 * code examples are not treated as prose, headings or links.
 */
function blankCodeFences(text) {
  const lines = text.split(/\r?\n/);
  let fence = null;
  return lines.map((line) => {
    const match = /^\s{0,3}(`{3,}|~{3,})/.exec(line);
    if (fence) {
      if (match && match[1][0] === fence[0] && match[1].length >= fence.length) fence = null;
      return '';
    }
    if (match) {
      fence = match[1];
      return '';
    }
    return line;
  });
}

function stripInlineCode(line) {
  return line.replace(/(`+)[^`]*?\1/g, (code) => ' '.repeat(code.length));
}

// ---------------------------------------------------------------------------
// Frontmatter (the small YAML subset SKILL.md files use)
// ---------------------------------------------------------------------------

function unquote(value) {
  const trimmed = value.trim();
  if (trimmed.length >= 2 && trimmed.startsWith('"') && trimmed.endsWith('"')) {
    return trimmed.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, '\\');
  }
  if (trimmed.length >= 2 && trimmed.startsWith("'") && trimmed.endsWith("'")) {
    return trimmed.slice(1, -1).replace(/''/g, "'");
  }
  return trimmed;
}

/**
 * Parse `---` frontmatter with top-level `key: value` pairs, quoted values,
 * plain values that wrap onto indented lines, and `|` / `>` block scalars.
 * Returns null when the file has no frontmatter.
 */
function parseFrontmatter(text) {
  const lines = text.split(/\r?\n/);
  if (lines[0]?.trim() !== '---') return null;
  const end = lines.findIndex((line, i) => i > 0 && line.trim() === '---');
  if (end === -1) return { error: 'frontmatter starts with --- but never closes' };

  const data = {};
  const problems = [];
  let i = 1;
  while (i < end) {
    const match = /^([A-Za-z0-9_-]+):(.*)$/.exec(lines[i]);
    if (!match) {
      i += 1;
      continue;
    }
    const key = match[1];
    const keyLine = i + 1;
    const raw = match[2].trim();
    i += 1;

    const continuation = [];
    while (i < end && (lines[i].trim() === '' || /^\s/.test(lines[i]))) {
      continuation.push(lines[i]);
      i += 1;
    }

    const block = /^([|>])[+-]?$/.exec(raw);
    if (block) {
      const body = continuation.map((line) => line.trim());
      while (body.length && body[body.length - 1] === '') body.pop();
      data[key] = block[1] === '|' ? body.join('\n') : body.join(' ').replace(/\s+/g, ' ').trim();
    } else {
      const extra = continuation.map((line) => line.trim()).filter(Boolean);
      const value = [raw, ...extra].join(' ');
      const quoted = /^["']/.test(raw);
      // Strict YAML parsers (and some agents) reject plain values like these,
      // so catch them here instead of at install time.
      if (!quoted && /:\s|\s#|:$/.test(value)) {
        problems.push({
          line: keyLine,
          message: `"${key}" contains ": " or " #", which breaks strict YAML. Reword it or wrap the value in double quotes`,
        });
      } else if (!quoted && /^[[\]{}&*!%@`|>]/.test(value) && !/^([|>])[+-]?$/.test(raw)) {
        problems.push({ line: keyLine, message: `"${key}" starts with a YAML special character. Wrap the value in quotes` });
      }
      data[key] = unquote(value);
    }
  }
  return { data, problems, bodyStartLine: end + 2 };
}

// ---------------------------------------------------------------------------
// GitHub heading anchors
// ---------------------------------------------------------------------------

function slugify(heading) {
  const text = heading
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1') // links and images keep their text
    .replace(/<[^>]+>/g, '') // inline HTML tags
    .replace(/[`*]/g, '') // code and emphasis markers
    .trim()
    .toLowerCase();
  return text.replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, '').replace(/ /g, '-');
}

const anchorCache = new Map();

function anchorsFor(relPath) {
  if (anchorCache.has(relPath)) return anchorCache.get(relPath);
  const anchors = new Set();
  const seen = new Map();
  const lines = blankCodeFences(read(relPath));
  for (const line of lines) {
    const heading = /^\s{0,3}#{1,6}\s+(.*?)\s*#*\s*$/.exec(line);
    if (heading) {
      const base = slugify(heading[1]);
      const count = seen.get(base) ?? 0;
      anchors.add(count === 0 ? base : `${base}-${count}`);
      seen.set(base, count + 1);
    }
    for (const id of line.matchAll(/\b(?:id|name)\s*=\s*"([^"]+)"/g)) anchors.add(id[1].toLowerCase());
  }
  anchorCache.set(relPath, anchors);
  return anchors;
}

// ---------------------------------------------------------------------------
// Check 1: plugin manifests
// ---------------------------------------------------------------------------

const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

function loadJson(section, relPath) {
  if (!existsSync(join(ROOT, relPath))) {
    section.error(relPath, null, 'file is missing');
    return null;
  }
  try {
    return JSON.parse(read(relPath));
  } catch (error) {
    section.error(relPath, null, `is not valid JSON: ${error.message}`);
    return null;
  }
}

function checkManifests() {
  const section = new Section('Plugin manifests');
  const pluginPath = '.claude-plugin/plugin.json';
  const marketPath = '.claude-plugin/marketplace.json';
  const plugin = loadJson(section, pluginPath);
  const market = loadJson(section, marketPath);
  const pkg = loadJson(section, 'package.json');

  if (plugin) {
    for (const field of ['name', 'version', 'description', 'license']) {
      if (typeof plugin[field] !== 'string' || !plugin[field].trim()) {
        section.error(pluginPath, null, `needs a "${field}" string`);
      }
    }
    if (!plugin.author?.name) section.error(pluginPath, null, 'needs "author.name"');
    if (plugin.version && !SEMVER.test(plugin.version)) {
      section.error(pluginPath, null, `version "${plugin.version}" is not semver (like 0.1.0)`);
    }
    if (plugin.name && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(plugin.name)) {
      section.error(pluginPath, null, `name "${plugin.name}" should be lowercase words joined by hyphens`);
    }
  }

  if (market) {
    if (!market.name) section.error(marketPath, null, 'needs a "name"');
    if (!market.owner?.name) section.error(marketPath, null, 'needs "owner.name"');
    if (!Array.isArray(market.plugins) || market.plugins.length === 0) {
      section.error(marketPath, null, 'needs a non-empty "plugins" list');
    } else {
      for (const [index, entry] of market.plugins.entries()) {
        const label = `plugins[${index}]`;
        if (!entry.name) section.error(marketPath, null, `${label} needs a "name"`);
        if (typeof entry.source !== 'string') {
          section.error(marketPath, null, `${label} needs a "source" path`);
        } else if (entry.source.startsWith('.')) {
          const target = join(ROOT, entry.source, '.claude-plugin', 'plugin.json');
          if (!existsSync(target)) {
            section.error(marketPath, null, `${label} source "${entry.source}" has no .claude-plugin/plugin.json`);
          }
        }
      }
      if (plugin?.name) {
        const entry = market.plugins.find((p) => p.name === plugin.name);
        if (!entry) {
          section.error(marketPath, null, `no plugin entry named "${plugin.name}" (the name in plugin.json)`);
        } else if (entry.version && entry.version !== plugin.version) {
          section.error(marketPath, null, `entry version ${entry.version} does not match plugin.json ${plugin.version}`);
        }
      }
    }
  }

  if (pkg && plugin?.version && pkg.version !== plugin.version) {
    section.error('package.json', null, `version ${pkg.version} does not match plugin.json ${plugin.version}`);
  }

  if (plugin?.version && existsSync(join(ROOT, 'CHANGELOG.md'))) {
    const released = /^##\s+\[(\d+\.\d+\.\d+[^\]]*)\]/m.exec(read('CHANGELOG.md'));
    if (!released) {
      section.error('CHANGELOG.md', null, 'has no released version heading like "## [0.1.0] - 2026-12-20"');
    } else if (released[1] !== plugin.version) {
      section.error('CHANGELOG.md', null, `latest entry is ${released[1]} but plugin.json says ${plugin.version}`);
    }
  }

  section.summary = plugin?.name && plugin?.version ? `${plugin.name} ${plugin.version}` : '';
  return section;
}

// ---------------------------------------------------------------------------
// Check 2: skills
// ---------------------------------------------------------------------------

function checkSkills() {
  const section = new Section('Skills');
  const skillsDir = join(ROOT, 'skills');
  if (!isDirectory(skillsDir)) {
    section.error('skills/', null, 'folder is missing');
    return { section, names: [] };
  }

  const folders = readdirSync(skillsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  const names = [];

  for (const folder of folders) {
    const relPath = `skills/${folder}/SKILL.md`;
    if (!existsSync(join(ROOT, relPath))) {
      section.error(`skills/${folder}/`, null, 'has no SKILL.md');
      continue;
    }
    names.push(folder);
    const text = read(relPath);
    const parsed = parseFrontmatter(text);
    if (!parsed) {
      section.error(relPath, 1, 'must start with YAML frontmatter (--- name / description ---)');
      continue;
    }
    if (parsed.error) {
      section.error(relPath, 1, parsed.error);
      continue;
    }

    for (const problem of parsed.problems) section.error(relPath, problem.line, problem.message);

    const { name, description } = parsed.data;
    if (!name) {
      section.error(relPath, 1, 'frontmatter needs a "name"');
    } else {
      if (name !== folder) section.error(relPath, 1, `name "${name}" must match its folder "${folder}"`);
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) {
        section.error(relPath, 1, `name "${name}" should be lowercase letters, numbers and single hyphens`);
      }
      if (name.length > MAX_NAME) section.error(relPath, 1, `name is ${name.length} characters (max ${MAX_NAME})`);
    }

    if (!description) {
      section.error(relPath, 1, 'frontmatter needs a "description"');
    } else {
      if (description.length > MAX_DESCRIPTION) {
        section.error(relPath, 1, `description is ${description.length} characters (max ${MAX_DESCRIPTION})`);
      }
      if (!/\bwhen\b/i.test(description)) {
        section.error(relPath, 1, 'description should say when to use the skill (for example "Use when ...")');
      }
    }

    const lineCount = text.split(/\r?\n/).length;
    if (lineCount > SKILL_LINE_WARNING) {
      section.warn(relPath, null, `is ${lineCount} lines; skills read best under ${SKILL_LINE_WARNING}`);
    }
  }

  if (names.length === 0) section.error('skills/', null, 'contains no skills');

  // The docs must describe the skills that actually ship.
  if (existsSync(join(ROOT, 'README.md'))) {
    const readme = read('README.md');
    const badge = /img\.shields\.io\/badge\/skills-(\d+)-/.exec(readme);
    if (badge && Number(badge[1]) !== names.length) {
      section.error('README.md', null, `skills badge says ${badge[1]} but skills/ has ${names.length}`);
    }
    for (const name of names) {
      if (!readme.includes(`/${name}`)) section.error('README.md', null, `skills table does not mention /${name}`);
    }
  }
  if (existsSync(join(ROOT, 'docs/SKILLS.md'))) {
    const reference = read('docs/SKILLS.md');
    for (const name of names) {
      if (!reference.includes(name)) section.error('docs/SKILLS.md', null, `does not describe ${name}`);
    }
  }

  section.summary = `${names.length} skill${names.length === 1 ? '' : 's'}`;
  return { section, names };
}

// ---------------------------------------------------------------------------
// Check 3: templates/ and reference/ paths mentioned in skills and docs
// ---------------------------------------------------------------------------

function checkReferencedPaths(files) {
  const section = new Section('Template paths');
  const sources = files.filter(
    (file) => file.endsWith('.md') && (file.startsWith('skills/') || file.startsWith('docs/') || file === 'README.md' || file === 'CONTRIBUTING.md'),
  );
  const pattern = /(?<![A-Za-z0-9_.-])((?:templates|reference)\/[A-Za-z0-9_./-]*)/g;
  const checked = new Set();

  for (const file of sources) {
    const lines = read(file).split(/\r?\n/);
    lines.forEach((line, index) => {
      for (const match of line.matchAll(pattern)) {
        const next = line[match.index + match[0].length] ?? '';
        // `templates/<name>.md`, `templates/{{x}}`, `templates/*` are placeholders, not paths.
        if ('<{*$['.includes(next) && next !== '') continue;
        let path = match[1].replace(/[.]+$/, '');
        if (/[-_]$/.test(path)) continue; // a prefix like templates/repo/gitignore-<stack>
        const wantsDir = path.endsWith('/');
        path = path.replace(/\/+$/, '');
        if (!path.includes('/')) {
          // Just "templates/" or "reference/": the folder itself must exist.
          if (!isDirectory(join(ROOT, path))) section.error(file, index + 1, `${path}/ does not exist`);
          continue;
        }
        checked.add(path);
        const abs = join(ROOT, path);
        if (!existsSync(abs)) {
          section.error(file, index + 1, `mentions ${path}${wantsDir ? '/' : ''}, which does not exist`);
        } else if (wantsDir && !isDirectory(abs)) {
          section.error(file, index + 1, `mentions ${path}/ as a folder, but it is a file`);
        }
      }
    });
  }

  section.summary = `${checked.size} path${checked.size === 1 ? '' : 's'} checked`;
  return section;
}

// ---------------------------------------------------------------------------
// Check 4: writing style (no em dashes)
// ---------------------------------------------------------------------------

function checkStyle(files) {
  const section = new Section('Writing style');
  let scanned = 0;
  for (const file of files) {
    if (!isTextFile(file)) continue;
    scanned += 1;
    const lines = read(file).split(/\r?\n/);
    lines.forEach((line, index) => {
      const column = line.indexOf(EM_DASH);
      if (column !== -1) {
        section.error(file, index + 1, `em dash at column ${column + 1}: use a colon, comma, full stop or brackets`);
      }
    });
  }
  section.summary = `no em dashes in ${scanned} file${scanned === 1 ? '' : 's'}`;
  if (section.errors.length) section.summary = `${scanned} files scanned`;
  return section;
}

// ---------------------------------------------------------------------------
// Check 5: relative links in Markdown
// ---------------------------------------------------------------------------

function extractLinks(lines) {
  const links = [];
  lines.forEach((rawLine, index) => {
    const line = stripInlineCode(rawLine);
    const add = (target) => links.push({ target: target.trim(), line: index + 1 });
    // Inline links and images, including nested ones like [![badge](img)](url).
    for (const m of line.matchAll(/\]\(\s*<?([^()\s<>]+)>?(?:\s+(?:"[^"]*"|'[^']*'))?\s*\)/g)) add(m[1]);
    // Reference definitions: [label]: target
    for (const m of line.matchAll(/^\s{0,3}\[[^\]]+\]:\s*<?([^\s>]+)>?/g)) add(m[1]);
    // HTML attributes: <img src="..."> and <a href="...">
    for (const m of line.matchAll(/\b(?:src|href)\s*=\s*"([^"]+)"/g)) add(m[1]);
  });
  return links;
}

function checkLinks(files) {
  const section = new Section('Links');
  let count = 0;
  const markdown = files.filter(
    (file) => file.endsWith('.md') && !LINK_CHECK_SKIPPED_DIRS.some((dir) => file.startsWith(`${dir}/`)),
  );

  for (const file of markdown) {
    const text = read(file);
    if (text.includes(LINK_IGNORE_MARKER)) continue;
    const lines = blankCodeFences(text);

    for (const { target, line } of extractLinks(lines)) {
      // External links, mail links and template placeholders are out of scope.
      if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith('//')) continue;
      if (target.includes('{{') || target.includes('<')) continue;
      count += 1;

      const hashAt = target.indexOf('#');
      const pathPart = hashAt === -1 ? target : target.slice(0, hashAt);
      const anchor = hashAt === -1 ? '' : decodeURIComponent(target.slice(hashAt + 1)).toLowerCase();
      const cleanPath = decodeURIComponent(pathPart.split('?')[0]);

      let targetFile = file;
      if (cleanPath) {
        const abs = cleanPath.startsWith('/') ? join(ROOT, cleanPath) : resolve(ROOT, dirname(file), cleanPath);
        const rel = toPosix(relative(ROOT, abs));
        if (rel.startsWith('..')) {
          section.error(file, line, `${target} points outside the repo`);
          continue;
        }
        if (!existsSync(abs)) {
          section.error(file, line, `${target} does not exist`);
          continue;
        }
        targetFile = rel;
      }

      if (anchor && extname(targetFile) === '.md' && !isDirectory(join(ROOT, targetFile))) {
        if (!anchorsFor(targetFile).has(anchor)) {
          section.error(file, line, `${target}: no heading with the anchor #${anchor}`);
        }
      }
    }
  }

  section.summary = `${count} relative link${count === 1 ? '' : 's'} in ${markdown.length} Markdown files`;
  return section;
}

// ---------------------------------------------------------------------------
// Run
// ---------------------------------------------------------------------------

function main() {
  const started = performance.now();
  const files = listFiles();

  console.log('');
  console.log(`  ${colour.bold('groundwork')} ${colour.dim('repo checks')}`);
  console.log('');

  const sections = [
    checkManifests(),
    checkSkills().section,
    checkReferencedPaths(files),
    checkStyle(files),
    checkLinks(files),
  ];
  sections.forEach(printSection);

  const errors = sections.reduce((sum, s) => sum + s.errors.length, 0);
  const warnings = sections.reduce((sum, s) => sum + s.warnings.length, 0);
  const seconds = ((performance.now() - started) / 1000).toFixed(2);

  console.log('');
  if (errors === 0) {
    const note = warnings ? `, ${warnings} warning${warnings === 1 ? '' : 's'}` : '';
    console.log(`  ${colour.green('All checks passed')}${note} ${colour.dim(`in ${seconds}s`)}`);
    console.log('');
    return 0;
  }
  console.log(
    `  ${colour.red(`${errors} problem${errors === 1 ? '' : 's'} found`)}. Fix ${errors === 1 ? 'it' : 'them'} and run ${colour.bold('npm run validate')} again.`,
  );
  console.log('');
  return 1;
}

process.exitCode = main();
