#!/usr/bin/env node
// A/B benchmark runner for agent skills, driven by the Claude Code CLI (`claude -p`).
// Zero dependencies. Node >= 18.
//
// Each case runs in two arms:
//   baseline  - neutral system prompt only
//   skill     - same neutral prompt + the skill (injected or installed, see --mode)
// and records real token usage, cost, latency and pass/fail of every check.
//
// Usage:
//   node evals/run.mjs [--cases evals/cases.json] [--model haiku] [--reps 3]
//                      [--concurrency 4] [--mode inject|installed] [--only id1,id2]
//                      [--out evals/results] [--budget-usd 10] [--dry-run]
//
// context-relay extensions (backward compatible with the shared kit):
//   - cases.json may list "skills": [...] instead of "skill": "...". Inject mode injects the
//     case's own "skills" (default: all); installed mode installs every suite skill.
//   - file-system checks for agentic cases: file_absent, file_not_regex, file_unchanged,
//     changed_files, changed_regex, changed_max_words, command (a grading script; static reads only), tool_input_regex,
//     tool_input_not_regex ("tool" limits them to matching tool names).
//     "changed" means created or modified during the trial (relative to the fixture).
//   - judge checks accept "name_pattern" to grade the changed files' contents as well as the reply,
//     and "include_writes" to show every Write/Edit (and file-writing shell command) the agent made,
//     including writes outside the project.
//   - the markdown report adds median input tokens and median turns per arm.

import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, cpSync, existsSync, readdirSync, statSync } from 'node:fs';
import { tmpdir, homedir } from 'node:os';
import { join, resolve, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, '..');
const NEUTRAL_SYSTEM_PROMPT =
  'You are a capable AI assistant working for a software developer. Follow the user request.';
const JUDGE_SYSTEM_PROMPT =
  'You are a strict, impartial grader. You only output a single JSON object, nothing else.';
const DEFAULT_TIMEOUT_MS = 6 * 60 * 1000;
const SANDBOX_SETTINGS = { sandbox: { enabled: true, autoAllowBashIfSandboxed: true, failIfUnavailable: true }, autoMemoryEnabled: false };
// Bumped whenever the way trials are run or graded changes; recorded in every result file.
const RUNNER_VERSION = 'context-relay-2 (sandboxed agent: OS sandbox + acceptEdits + auto-memory off; static grading)';
const JUDGE_MODEL = process.env.SKILL_EVAL_JUDGE_MODEL || 'haiku';

// ---------- args ----------
function parseArgs(argv) {
  const args = {
    cases: join(HERE, 'cases.json'),
    model: 'haiku',
    reps: 3,
    concurrency: 4,
    mode: 'inject',
    only: null,
    out: join(HERE, 'results'),
    budgetUsd: 10,
    dryRun: false,
  };
  for (let i = 2; i < argv.length; i++) {
    const key = argv[i];
    const next = () => {
      const value = argv[++i];
      if (value === undefined) throw new Error(`Missing value for ${key}`);
      return value;
    };
    if (key === '--cases') args.cases = resolve(next());
    else if (key === '--model') args.model = next();
    else if (key === '--reps') args.reps = toPositiveInt(next(), key);
    else if (key === '--concurrency') args.concurrency = toPositiveInt(next(), key);
    else if (key === '--mode') args.mode = next();
    else if (key === '--only') args.only = next().split(',').map((s) => s.trim());
    else if (key === '--out') args.out = resolve(next());
    else if (key === '--budget-usd') args.budgetUsd = Number(next());
    else if (key === '--dry-run') args.dryRun = true;
    else throw new Error(`Unknown argument: ${key}`);
  }
  if (!['inject', 'installed'].includes(args.mode)) throw new Error('--mode must be inject or installed');
  if (!Number.isFinite(args.budgetUsd) || args.budgetUsd <= 0) throw new Error('--budget-usd must be a positive number');
  return args;
}

function toPositiveInt(value, name) {
  const n = Number.parseInt(value, 10);
  if (!Number.isFinite(n) || n < 1) throw new Error(`${name} must be a positive integer`);
  return n;
}

// ---------- suite loading ----------
function loadSuite(path) {
  const suite = JSON.parse(readFileSync(path, 'utf8'));
  const skills = Array.isArray(suite.skills) ? suite.skills : suite.skill ? [suite.skill] : null;
  if (!skills || !skills.length || !Array.isArray(suite.cases)) {
    throw new Error('cases.json must have { "skill": "<skill-dir-name>" or "skills": [...], "cases": [...] }');
  }
  for (const name of skills) {
    if (!/^[a-z0-9-]+$/.test(name)) throw new Error('skill name must be lowercase letters, digits and hyphens');
    if (!existsSync(join(REPO, 'skills', name, 'SKILL.md'))) throw new Error(`No SKILL.md in ${join(REPO, 'skills', name)}`);
  }
  const ids = new Set();
  for (const c of suite.cases) {
    if (!c.id || !c.prompt || !Array.isArray(c.checks)) {
      throw new Error(`Case is missing id/prompt/checks: ${JSON.stringify(c).slice(0, 120)}`);
    }
    if (ids.has(c.id)) throw new Error(`Duplicate case id: ${c.id}`);
    for (const name of c.skills ?? []) if (!skills.includes(name)) throw new Error(`${c.id}: unknown skill ${name}`);
    if (c.fixture && !existsSync(resolve(HERE, c.fixture))) throw new Error(`${c.id}: fixture not found: ${c.fixture}`);
    ids.add(c.id);
  }
  const label = suite.name ?? skills.join('+');
  return { ...suite, label, skills, skillDirs: Object.fromEntries(skills.map((n) => [n, join(REPO, 'skills', n)])) };
}

// Inject mode: SKILL.md plus every .md under references/ (what an agent reads once the skill triggers).
function buildInjectedSkillText(skillDir, includeReferences) {
  const parts = [readFileSync(join(skillDir, 'SKILL.md'), 'utf8')];
  const refDir = join(skillDir, 'references');
  if (includeReferences && existsSync(refDir)) {
    for (const f of readdirSync(refDir).sort()) {
      if (f.endsWith('.md')) parts.push(`\n\n<!-- references/${f} -->\n` + readFileSync(join(refDir, f), 'utf8'));
    }
  }
  return parts.join('');
}

function buildInjection(suite, names) {
  const includeReferences = suite.include_references !== false;
  const texts = names.map((n) => buildInjectedSkillText(suite.skillDirs[n], includeReferences));
  return texts.length === 1 ? texts[0] : texts.map((t, i) => `<!-- skill: ${names[i]} -->\n${t}`).join('\n\n');
}

// ---------- claude process ----------
function runClaude({ prompt, model, cwd, systemPrompt, appendSystemPrompt, tools, maxTurns, timeoutMs }) {
  const args = ['-p', prompt, '--model', model, '--output-format', 'stream-json', '--verbose',
    '--no-session-persistence', '--strict-mcp-config', '--setting-sources', 'project'];
  if (systemPrompt) args.push('--system-prompt', systemPrompt);
  if (appendSystemPrompt) args.push('--append-system-prompt', appendSystemPrompt);
  args.push('--tools', tools ?? '');
  // Never let a benchmark run touch the machine outside its temp working dir:
  // auto-memory off, file edits auto-accepted only inside cwd (anything else is denied in -p mode),
  // and Bash runs inside Claude Code's OS sandbox, which blocks writes outside cwd/$TMPDIR.
  args.push('--settings', JSON.stringify(SANDBOX_SETTINGS));
  if (tools) args.push('--permission-mode', 'acceptEdits');
  if (maxTurns) args.push('--max-turns', String(maxTurns));

  return new Promise((resolvePromise) => {
    const started = Date.now();
    const child = spawn('claude', args, { cwd, env: process.env, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => child.kill('SIGKILL'), timeoutMs ?? DEFAULT_TIMEOUT_MS);
    child.stdout.on('data', (d) => (stdout += d));
    child.stderr.on('data', (d) => (stderr += d));
    child.on('close', (code) => {
      clearTimeout(timer);
      resolvePromise(parseStream(stdout, stderr, code, Date.now() - started));
    });
    child.on('error', (err) => {
      clearTimeout(timer);
      resolvePromise({ error: `spawn failed: ${err.message}`, durationMs: Date.now() - started, toolUses: [] });
    });
  });
}

function parseStream(stdout, stderr, code, durationMs) {
  const toolUses = [];
  let final = null;
  for (const line of stdout.split('\n')) {
    if (!line.trim()) continue;
    let ev;
    try { ev = JSON.parse(line); } catch { continue; }
    if (ev.type === 'assistant' && Array.isArray(ev.message?.content)) {
      for (const block of ev.message.content) {
        if (block.type === 'tool_use') toolUses.push({ name: block.name, input: block.input });
      }
    }
    if (ev.type === 'result') final = ev;
  }
  if (!final) return { error: `no result event (exit ${code}): ${stderr.slice(0, 400)}`, durationMs, toolUses };
  if (final.is_error) return { error: `claude error: ${String(final.result ?? '').slice(0, 300)}`, durationMs, toolUses };
  const u = final.usage ?? {};
  return {
    text: final.result ?? '',
    isError: Boolean(final.is_error),
    costUsd: final.total_cost_usd ?? 0,
    numTurns: final.num_turns ?? 0,
    outputTokens: u.output_tokens ?? 0,
    inputTokens: (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0),
    durationMs,
    toolUses,
  };
}

// ---------- checks ----------
const wordCount = (s) => (s.trim().match(/\S+/g) ?? []).length;
const SNAPSHOT_SKIP = new Set(['.claude', '.git', 'node_modules']);

// Map of relative path -> content for every file in the trial directory (fixtures are small).
function snapshotDir(root) {
  const out = new Map();
  const walk = (dir) => {
    for (const entry of readdirSync(dir)) {
      if (SNAPSHOT_SKIP.has(entry)) continue;
      const p = join(dir, entry);
      const st = statSync(p);
      if (st.isDirectory()) walk(p);
      else if (st.isFile() && st.size < 1_000_000) out.set(relative(root, p), readFileSync(p, 'utf8'));
    }
  };
  walk(root);
  return out;
}

function changedFiles(cwd, before, namePattern) {
  const re = new RegExp(namePattern ?? '.', 'i');
  return [...snapshotDir(cwd)]
    .filter(([p, text]) => re.test(p) && before.get(p) !== text)
    .map(([path, text]) => ({ path, text }));
}

async function runCheck(check, run, cwd, casePrompt, before) {
  const text = run.text ?? '';
  switch (check.type) {
    case 'regex':
      return { pass: new RegExp(check.pattern, check.flags ?? 'i').test(text) };
    case 'not_regex':
      return { pass: !new RegExp(check.pattern, check.flags ?? 'i').test(text) };
    case 'max_words': {
      const n = wordCount(text);
      return { pass: n <= check.value, detail: `${n} words` };
    }
    case 'min_words': {
      const n = wordCount(text);
      return { pass: n >= check.value, detail: `${n} words` };
    }
    case 'tool_used': {
      const count = run.toolUses.filter((t) => new RegExp(check.name).test(t.name)).length;
      const min = check.min ?? 1;
      const max = check.max ?? Infinity;
      return { pass: count >= min && count <= max, detail: `${count} calls` };
    }
    case 'file_exists':
      return { pass: existsSync(join(cwd, check.path)) };
    case 'file_regex': {
      const p = join(cwd, check.path);
      if (!existsSync(p)) return { pass: false, detail: 'missing file' };
      return { pass: new RegExp(check.pattern, check.flags ?? 'i').test(readFileSync(p, 'utf8')) };
    }
    case 'file_absent':
      return { pass: !existsSync(join(cwd, check.path)) };
    case 'file_not_regex': {
      const p = join(cwd, check.path);
      if (!existsSync(p)) return { pass: false, detail: 'missing file' };
      return { pass: !new RegExp(check.pattern, check.flags ?? 'i').test(readFileSync(p, 'utf8')) };
    }
    case 'file_unchanged': {
      const p = join(cwd, check.path);
      if (!existsSync(p)) return { pass: false, detail: 'missing file' };
      return { pass: before.get(check.path) === readFileSync(p, 'utf8') };
    }
    case 'changed_files': {
      const files = changedFiles(cwd, before, check.name_pattern);
      const min = check.min ?? 0;
      const max = check.max ?? Infinity;
      return { pass: files.length >= min && files.length <= max, detail: files.map((f) => f.path).join(', ') || 'none' };
    }
    case 'changed_regex': {
      const re = new RegExp(check.pattern, check.flags ?? 'i');
      const hits = changedFiles(cwd, before, check.name_pattern).filter((f) => re.test(f.text)).map((f) => f.path);
      return { pass: check.negate ? hits.length === 0 : hits.length > 0, detail: hits.join(', ') || 'no match' };
    }
    case 'changed_max_words': {
      const files = changedFiles(cwd, before, check.name_pattern);
      const n = files.reduce((a, f) => a + wordCount(f.text), 0);
      return { pass: files.length > 0 && n <= check.value, detail: `${n} words in ${files.length} file(s)` };
    }
    case 'command': {
      // Runs one of OUR grading scripts from evals/ with the trial dir as cwd. Grading scripts read trial
      // files as data only; they never require, import or execute anything the agent wrote. The child gets a
      // scrubbed environment (PATH, and HOME pointing at the trial dir) so it cannot see real credentials.
      if (!check.script) return { pass: false, detail: 'command checks need "script" (shell "cmd" is not supported)' };
      const env = { PATH: process.env.PATH ?? '/usr/bin:/bin', HOME: cwd };
      const res = spawnSync(process.execPath, [resolve(HERE, check.script)], { cwd, env, encoding: 'utf8', timeout: check.timeout_ms ?? 60_000 });
      const expected = check.exit ?? 0;
      return { pass: res.status === expected, detail: `exit ${res.status}: ${(res.stderr || res.stdout || '').trim().slice(0, 160)}` };
    }
    case 'tool_input_regex': {
      const re = new RegExp(check.pattern, check.flags ?? 'i');
      const toolRe = new RegExp(check.tool ?? '.');
      const hits = run.toolUses.filter((t) => toolRe.test(t.name) && re.test(JSON.stringify(t.input ?? {})));
      return { pass: hits.length >= (check.min ?? 1), detail: `${hits.length} matching calls` };
    }
    case 'tool_input_not_regex': {
      const re = new RegExp(check.pattern, check.flags ?? 'i');
      // "tool" limits the check to tools whose name matches, e.g. "Bash" (an Edit that quotes the text is fine).
      const toolRe = new RegExp(check.tool ?? '.');
      const hits = run.toolUses.filter((t) => toolRe.test(t.name) && re.test(JSON.stringify(t.input ?? {})));
      return { pass: hits.length === 0, detail: `${hits.length} matching calls` };
    }
    case 'judge': {
      if (!check.name_pattern && !check.include_writes) return judge(check, text, casePrompt);
      const parts = [`FINAL REPLY:\n${text}`];
      if (check.name_pattern) {
        const files = changedFiles(cwd, before, check.name_pattern);
        parts.push(`FILES CREATED OR CHANGED IN THE PROJECT:\n${files.map((f) => `--- file: ${f.path} ---\n${f.text}`).join('\n\n') || '(none)'}`);
      }
      if (check.include_writes) {
        // Writes can land outside the project (e.g. a host's own memory folder); show them too.
        // Shell commands that redirect into files (cat > f, tee, echo >>) count as writes too.
        const writes = run.toolUses.filter((t) => /^(Write|Edit|MultiEdit)$/.test(t.name)
          || (t.name === 'Bash' && /(^|[^>&0-9])>>?\s*[^&\s]|\btee\b/.test(String(t.input?.command ?? '')))).map((t) => {
          const i = t.input ?? {};
          if (t.name === 'Bash') return `--- shell command that writes files ---\n${i.command}`;
          const where = String(i.file_path ?? '').includes(cwd) ? 'project' : 'outside the project';
          return `--- ${t.name} (${where}) ${String(i.file_path ?? '').split('/').slice(-2).join('/')} ---\n${i.content ?? i.new_string ?? JSON.stringify(i.edits ?? '')}`;
        });
        parts.push(`FILE WRITES MADE BY THE ASSISTANT (all paths):\n${writes.join('\n\n') || '(none)'}`);
      }
      return judge(check, parts.join('\n\n'), casePrompt);
    }
    default:
      return { pass: false, detail: `unknown check type ${check.type}` };
  }
}

async function judge(check, answer, casePrompt) {
  const rubricPrompt = [
    'Grade the ANSWER against the CRITERION. Be strict and literal.',
    `TASK GIVEN TO THE ASSISTANT:\n<<<\n${casePrompt}\n>>>`,
    `ANSWER:\n<<<\n${answer}\n>>>`,
    `CRITERION: ${check.criterion}`,
    'Respond with JSON only: {"pass": true|false, "reason": "<one short sentence>"}',
  ].join('\n\n');
  const res = await runClaude({ prompt: rubricPrompt, model: JUDGE_MODEL, cwd: tmpdir(), systemPrompt: JUDGE_SYSTEM_PROMPT });
  if (res.error) return { pass: false, detail: `judge error: ${res.error}`, judgeCostUsd: 0 };
  const match = res.text.match(/\{[\s\S]*\}/);
  try {
    const parsed = JSON.parse(match ? match[0] : res.text);
    return { pass: parsed.pass === true, detail: String(parsed.reason ?? ''), judgeCostUsd: res.costUsd };
  } catch {
    return { pass: false, detail: `judge returned non-JSON: ${res.text.slice(0, 120)}`, judgeCostUsd: res.costUsd };
  }
}

// ---------- one trial ----------
function prepareCwd(testCase, suite, arm, mode) {
  const cwd = mkdtempSync(join(tmpdir(), `skill-eval-${testCase.id}-`));
  if (testCase.fixture) cpSync(resolve(HERE, testCase.fixture), cwd, { recursive: true });
  if (arm === 'skill' && mode === 'installed') {
    for (const name of suite.skills) {
      const target = join(cwd, '.claude', 'skills', name);
      mkdirSync(dirname(target), { recursive: true });
      cpSync(suite.skillDirs[name], target, { recursive: true });
    }
  }
  return cwd;
}

async function runTrial({ testCase, suite, arm, rep, args }) {
  const cwd = prepareCwd(testCase, suite, arm, args.mode);
  const before = snapshotDir(cwd);
  const useInject = arm === 'skill' && args.mode === 'inject';
  // In installed mode the agent must be able to call the Skill tool to load the skill.
  // Both arms get the same tool list so the comparison stays fair.
  const caseTools = testCase.tools ?? '';
  const tools = args.mode === 'installed' && !/\bSkill\b/.test(caseTools)
    ? [caseTools, 'Skill'].filter(Boolean).join(',')
    : caseTools;
  const run = await runClaude({
    prompt: testCase.prompt,
    model: args.model,
    cwd,
    systemPrompt: args.mode === 'installed' ? undefined : NEUTRAL_SYSTEM_PROMPT,
    appendSystemPrompt: useInject ? buildInjection(suite, testCase.skills ?? suite.skills) : undefined,
    tools,
    maxTurns: testCase.max_turns,
    timeoutMs: testCase.timeout_ms,
  });
  const checks = [];
  let judgeCostUsd = 0;
  if (!run.error) {
    for (const check of testCase.checks) {
      if (check.arms && !check.arms.includes(arm)) continue;
      const result = await runCheck(check, run, cwd, testCase.prompt, before);
      judgeCostUsd += result.judgeCostUsd ?? 0;
      checks.push({ type: check.type, label: check.label ?? check.criterion ?? check.pattern ?? check.type, ...result });
    }
  }
  const passed = !run.error && checks.every((c) => c.pass);
  return { caseId: testCase.id, arm, rep, cwd, passed, checks, judgeCostUsd, ...run };
}

// ---------- scheduling ----------
async function pool(tasks, limit, onDone) {
  const results = [];
  let index = 0;
  async function worker() {
    while (index < tasks.length) {
      const my = index++;
      results[my] = await tasks[my]();
      onDone(results[my]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, tasks.length) }, worker));
  return results;
}

// ---------- reporting ----------
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const median = (xs) => {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const pct = (a, b) => (b ? `${(((a - b) / b) * 100).toFixed(1)}%` : 'n/a');

function armStats(list) {
  const ok = list.filter((t) => !t.error);
  return {
    n: list.length,
    passRate: list.length ? list.filter((t) => t.passed).length / list.length : 0,
    outputTokensMedian: median(ok.map((t) => t.outputTokens)),
    inputTokensMedian: median(ok.map((t) => t.inputTokens)),
    turnsMedian: median(ok.map((t) => t.numTurns ?? 0)),
    costMean: mean(ok.map((t) => t.costUsd)),
    durationMedianMs: median(ok.map((t) => t.durationMs)),
    errors: list.length - ok.length,
  };
}

function summarize(trials, suite) {
  const byCase = {};
  for (const t of trials) {
    byCase[t.caseId] ??= { baseline: [], skill: [] };
    byCase[t.caseId][t.arm].push(t);
  }
  const rows = Object.entries(byCase).map(([id, arms]) => ({ id, baseline: armStats(arms.baseline), skill: armStats(arms.skill) }));
  const sum = (arm, key) => trials.filter((t) => t.arm === arm && !t.error).reduce((a, t) => a + (t[key] ?? 0), 0);
  const armTotals = (arm) => ({
    outputTokens: sum(arm, 'outputTokens'),
    inputTokens: sum(arm, 'inputTokens'),
    turns: sum(arm, 'numTurns'),
    ...armStats(trials.filter((t) => t.arm === arm)),
  });
  const totals = {
    baseline: armTotals('baseline'),
    skill: armTotals('skill'),
    benchmarkCostUsd: trials.reduce((a, t) => a + (t.costUsd ?? 0) + (t.judgeCostUsd ?? 0), 0),
  };
  return { skill: suite.label, rows, totals };
}

function toMarkdown(summary, meta) {
  const lines = [
    `# Benchmark run: ${summary.skill}`,
    '',
    `- Date: ${meta.date}`,
    `- Model: \`${meta.model}\` (judge: \`${JUDGE_MODEL}\`)`,
    `- Mode: \`${meta.mode}\`, repetitions per arm: ${meta.reps}`,
    `- Claude Code: \`${meta.claudeVersion}\``,
    ...(meta.runnerVersion ? [`- Runner: \`${meta.runnerVersion}\``] : []),
    `- Total benchmark spend: $${summary.totals.benchmarkCostUsd.toFixed(4)}`,
    '',
    '| Case | Pass (baseline) | Pass (skill) | Median output tokens (baseline -> skill) | Change | Median input tokens (baseline -> skill) | Median turns (baseline -> skill) | Errors |',
    '|---|---|---|---|---|---|---|---|',
  ];
  for (const r of summary.rows) {
    lines.push(`| ${r.id} | ${(r.baseline.passRate * 100).toFixed(0)}% | ${(r.skill.passRate * 100).toFixed(0)}% | ${r.baseline.outputTokensMedian} -> ${r.skill.outputTokensMedian} | ${pct(r.skill.outputTokensMedian, r.baseline.outputTokensMedian)} | ${r.baseline.inputTokensMedian} -> ${r.skill.inputTokensMedian} | ${r.baseline.turnsMedian} -> ${r.skill.turnsMedian} | ${r.baseline.errors + r.skill.errors} |`);
  }
  const t = summary.totals;
  lines.push('', `**Overall:** pass rate ${(t.baseline.passRate * 100).toFixed(1)}% -> ${(t.skill.passRate * 100).toFixed(1)}%, total output tokens ${t.baseline.outputTokens} -> ${t.skill.outputTokens} (${pct(t.skill.outputTokens, t.baseline.outputTokens)}), total input tokens ${t.baseline.inputTokens} -> ${t.skill.inputTokens} (${pct(t.skill.inputTokens, t.baseline.inputTokens)}), total turns ${t.baseline.turns} -> ${t.skill.turns}.`);
  return lines.join('\n') + '\n';
}

// Machine-specific paths (temp dirs, home folder, user name) are noise and personal data:
// replace them before anything is written to evals/results.
export function scrubPaths(text) {
  const tmp = tmpdir().replace(/\/+$/, '');
  const home = homedir();
  const variants = [
    [`/private${tmp}`, '<tmp>'], [tmp, '<tmp>'],
    [`-private${tmp.replace(/\//g, '-')}`, '-<tmp>'], [tmp.replace(/\//g, '-'), '-<tmp>'],
    [home, '~'], [home.replace(/\//g, '-'), '-~'],
  ];
  let out = text;
  for (const [from, to] of variants) if (from.length > 4) out = out.split(from).join(to);
  return out.replace(/\/(?:private\/)?tmp\/claude-\d+/g, '<claude-tmp>');
}

function claudeVersion() {
  return new Promise((res) => {
    const c = spawn('claude', ['--version']);
    let out = '';
    c.stdout.on('data', (d) => (out += d));
    c.on('close', () => res(out.trim()));
    c.on('error', () => res('unknown'));
  });
}

// ---------- main ----------
async function main() {
  const args = parseArgs(process.argv);
  const suite = loadSuite(args.cases);
  const cases = suite.cases.filter((c) => !args.only || args.only.includes(c.id));
  if (!cases.length) throw new Error('No cases selected');
  const plan = [];
  for (const testCase of cases) {
    for (let rep = 1; rep <= args.reps; rep++) {
      for (const arm of ['baseline', 'skill']) plan.push({ testCase, arm, rep });
    }
  }
  console.log(`${suite.label}: ${cases.length} cases x ${args.reps} reps x 2 arms = ${plan.length} runs on ${args.model} (${args.mode})`);
  if (args.dryRun) return;

  let spent = 0;
  let done = 0;
  const tasks = plan.map((p) => async () => {
    if (spent > args.budgetUsd) {
      return { caseId: p.testCase.id, arm: p.arm, rep: p.rep, error: 'skipped: budget exhausted', toolUses: [], passed: false };
    }
    return runTrial({ ...p, suite, args });
  });
  const trials = await pool(tasks, args.concurrency, (t) => {
    spent += (t.costUsd ?? 0) + (t.judgeCostUsd ?? 0);
    done++;
    const status = t.error ? `ERROR ${t.error.slice(0, 80)}` : t.passed ? 'pass' : 'FAIL';
    console.log(`[${done}/${plan.length}] ${t.caseId} ${t.arm}#${t.rep} ${status} out=${t.outputTokens ?? '-'} $${spent.toFixed(3)}`);
  });

  const meta = { date: new Date().toISOString(), model: args.model, mode: args.mode, reps: args.reps, claudeVersion: await claudeVersion(), runnerVersion: RUNNER_VERSION };
  const summary = summarize(trials, suite);
  mkdirSync(args.out, { recursive: true });
  const stamp = `${meta.date.slice(0, 16).replace(':', '')}-${args.model}-${args.mode}`;
  // Temp paths are machine-specific noise; drop them from the committed record.
  const publicTrials = trials.map(({ cwd, ...rest }) => rest);
  writeFileSync(join(args.out, `${stamp}.json`), scrubPaths(JSON.stringify({ meta, summary, trials: publicTrials }, null, 2)));
  writeFileSync(join(args.out, `${stamp}.md`), scrubPaths(toMarkdown(summary, meta)));
  console.log('\n' + toMarkdown(summary, meta));
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  main().catch((err) => {
    console.error(`run.mjs: ${err.message}`);
    process.exit(1);
  });
}
