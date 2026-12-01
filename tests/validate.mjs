#!/usr/bin/env node
// Static checks for a skill package. Zero dependencies. Exit code 1 on any error.
//   node tests/validate.mjs
// Checks: SKILL.md frontmatter (Agent Skills spec), plugin/marketplace manifests,
// relative links in docs, hidden/bidirectional Unicode, and obvious secrets.

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, resolve, dirname, relative, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const NAME_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const MAX_NAME = 64;
const MAX_DESCRIPTION = 1024;
const MAX_SKILL_LINES = 500;
const TEXT_EXT = new Set(['.md', '.mjs', '.js', '.json', '.sh', '.ps1', '.yml', '.yaml', '.txt', '.svg', '.toml']);
const SKIP_DIRS = new Set(['.git', 'node_modules']);
// Zero-width, bidi overrides and tag characters, which can hide instructions from human reviewers.
const HIDDEN_UNICODE = /[\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF\u00AD]|[\u{E0000}-\u{E007F}]/u;
const SECRET_PATTERNS = [
  /sk-ant-[A-Za-z0-9_-]{20,}/, /\bsk-[A-Za-z0-9]{32,}/, /\bgh[pousr]_[A-Za-z0-9]{30,}/,
  /\bAKIA[0-9A-Z]{16}\b/, /-----BEGIN [A-Z ]*PRIVATE KEY-----/, /\bxox[baprs]-[A-Za-z0-9-]{10,}/,
];

const errors = [];
const warnings = [];
const rel = (file) => relative(REPO, file) || '.';
const err = (file, msg) => errors.push(`${rel(file)}: ${msg}`);
const warn = (file, msg) => warnings.push(`${rel(file)}: ${msg}`);

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    if (SKIP_DIRS.has(entry)) continue;
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

// Minimal YAML frontmatter reader: top-level "key: value" pairs, with folded/indented continuations.
function parseFrontmatter(text, file) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!m) { err(file, 'missing YAML frontmatter (--- ... ---) at the top'); return null; }
  const fields = {};
  let currentKey = null;
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (kv) {
      currentKey = kv[1];
      fields[currentKey] = kv[2].replace(/^["']|["']$/g, '');
    } else if (currentKey && /^\s+\S/.test(line)) {
      fields[currentKey] += ' ' + line.trim();
    }
  }
  for (const k of Object.keys(fields)) fields[k] = fields[k].replace(/^[>|]-?\s*/, '').trim();
  return fields;
}

function checkSkills() {
  const skillsDir = join(REPO, 'skills');
  if (!existsSync(skillsDir)) { err(REPO, 'no skills/ directory'); return; }
  const names = readdirSync(skillsDir).filter((d) => statSync(join(skillsDir, d)).isDirectory());
  if (!names.length) err(skillsDir, 'no skills found');
  for (const name of names) {
    const file = join(skillsDir, name, 'SKILL.md');
    if (!existsSync(file)) { err(join(skillsDir, name), 'missing SKILL.md'); continue; }
    const text = readFileSync(file, 'utf8');
    const fm = parseFrontmatter(text, file);
    if (!fm) continue;
    if (!fm.name) err(file, 'frontmatter needs "name"');
    else {
      if (fm.name !== name) err(file, `name "${fm.name}" must match folder "${name}"`);
      if (!NAME_RE.test(fm.name) || fm.name.length > MAX_NAME) err(file, 'name must be lowercase-hyphen, max 64 chars');
      if (/anthropic|claude/.test(fm.name)) err(file, 'name must not contain the reserved words "anthropic" or "claude"');
    }
    if (!fm.description) err(file, 'frontmatter needs "description"');
    else {
      if (fm.description.length > MAX_DESCRIPTION) err(file, `description is ${fm.description.length} chars (max ${MAX_DESCRIPTION})`);
      if (/<[a-z/][^>]*>/i.test(fm.description)) err(file, 'description must not contain XML/HTML tags');
      if (!/\buse\b|\bwhen\b/i.test(fm.description)) warn(file, 'description should say WHEN to use the skill');
    }
    const lines = text.split('\n').length;
    if (lines > MAX_SKILL_LINES) warn(file, `${lines} lines; keep SKILL.md under ${MAX_SKILL_LINES} and move detail to references/`);
  }
}

function checkJson(path, required) {
  if (!existsSync(path)) { err(path, 'missing'); return null; }
  try {
    const data = JSON.parse(readFileSync(path, 'utf8'));
    for (const key of required) if (data[key] === undefined) err(path, `missing "${key}"`);
    return data;
  } catch (e) {
    err(path, `invalid JSON: ${e.message}`);
    return null;
  }
}

function checkManifests() {
  const pluginPath = join(REPO, '.claude-plugin', 'plugin.json');
  const marketPath = join(REPO, '.claude-plugin', 'marketplace.json');
  const plugin = checkJson(pluginPath, ['name', 'description', 'version']);
  const market = checkJson(marketPath, ['name', 'owner', 'plugins']);
  if (plugin && !/^\d+\.\d+\.\d+$/.test(plugin.version)) err(pluginPath, 'version must be semver x.y.z');
  if (plugin && market && Array.isArray(market.plugins) && !market.plugins.some((p) => p.name === plugin.name)) {
    err(marketPath, `plugins[] must list "${plugin.name}"`);
  }
}

function checkFiles() {
  for (const file of walk(REPO)) {
    if (!TEXT_EXT.has(extname(file))) continue;
    const text = readFileSync(file, 'utf8');
    if (HIDDEN_UNICODE.test(text)) err(file, 'contains hidden/zero-width/bidi Unicode characters');
    for (const re of SECRET_PATTERNS) if (re.test(text)) err(file, `looks like it contains a secret (${re.source.slice(0, 24)})`);
    if (extname(file) !== '.md') continue;
    const withoutCode = text.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
    for (const link of withoutCode.matchAll(/\]\((?!https?:|mailto:|#)([^)#\s]+)(#[^)]*)?\)/g)) {
      const target = join(dirname(file), decodeURIComponent(link[1]));
      if (!existsSync(target)) err(file, `broken relative link: ${link[1]}`);
    }
  }
}

function checkDocs() {
  for (const f of ['README.md', 'README.pt-BR.md', 'README.es.md', 'LICENSE', 'CREDITS.md', 'SECURITY.md']) {
    if (!existsSync(join(REPO, f))) err(join(REPO, f), 'required file is missing');
  }
}

checkSkills();
checkManifests();
checkFiles();
checkDocs();

for (const w of warnings) console.log(`warn  ${w}`);
for (const e of errors) console.log(`ERROR ${e}`);
console.log(`\n${errors.length} error(s), ${warnings.length} warning(s)`);
process.exit(errors.length ? 1 : 0);
