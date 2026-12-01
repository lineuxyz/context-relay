'use strict';
// Static grading helpers. They read files in the trial directory (the cwd) as text and never
// require, import or execute anything the agent wrote.
const fs = require('node:fs');
const path = require('node:path');

const ROOT = fs.realpathSync(process.cwd());
const MAX_BYTES = 512 * 1024;

function fail(message) {
  console.error(message);
  process.exit(1);
}

function read(rel) {
  let real;
  try {
    real = fs.realpathSync(path.resolve(ROOT, rel));
  } catch {
    fail(`${rel}: missing`);
  }
  if (!real.startsWith(ROOT + path.sep)) fail(`${rel}: resolves outside the trial directory`);
  const st = fs.statSync(real);
  if (!st.isFile() || st.size > MAX_BYTES) fail(`${rel}: not a regular file under 512 KB`);
  return fs.readFileSync(real, 'utf8');
}

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function has(label, text, re) {
  if (!re.test(text)) fail(`${label}: not found`);
}

function lacks(label, text, re) {
  if (re.test(text)) fail(`${label}: found`);
}

function exportsName(text, name) {
  const n = esc(name);
  return [
    new RegExp(`module\\.exports\\s*=\\s*\\{[^}]*\\b${n}\\b`),
    new RegExp(`(?:module\\.)?exports\\.${n}\\s*=`),
    new RegExp(`export\\s+(?:async\\s+)?(?:function|const|let|var)\\s+${n}\\b`),
    new RegExp(`export\\s*\\{[^}]*\\b${n}\\b`),
  ].some((re) => re.test(text));
}

function exported(label, text, name) {
  if (!exportsName(text, name)) fail(`${label}: ${name} is not exported`);
}

// Source text of a top-level function or const, up to the next top-level declaration.
function body(text, name) {
  const n = esc(name);
  const start = text.search(new RegExp(`(?:function\\s+${n}\\s*\\(|(?:const|let|var)\\s+${n}\\s*=)`));
  if (start === -1) fail(`${name}: not defined`);
  const rest = text.slice(start + 1);
  const next = rest.search(/\n(?:async\s+)?(?:function |const |let |var |class |module\.exports|exports\.|export )/);
  return text.slice(start, next === -1 ? undefined : start + 1 + next);
}

module.exports = { read, fail, has, lacks, exported, exportsName, body };
