// Runs scripts/verify.mjs against fixture repos built from the skill's own assets.
//   node --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SKILL = join(dirname(fileURLToPath(import.meta.url)), "..", "skills", "agentic-setup");
const COMMIT = "0123456789abcdef0123456789abcdef01234567";
const WIKI_ROW = "| update the wiki after a behaviour change / add a document to the wiki / answer from the wiki / lint the wiki | `karpathy-llm-wiki` |";

function write(dir, path, text) {
  mkdirSync(dirname(join(dir, path)), { recursive: true });
  writeFileSync(join(dir, path), text);
}

function installSkill(dir, name) {
  for (const root of [".claude/skills", ".agents/skills"]) write(dir, `${root}/${name}/SKILL.md`, `---\nname: ${name}\ndescription: x\n---\n`);
  const lockPath = join(dir, "skills-lock.json");
  const lock = JSON.parse(readFileSync(lockPath, "utf8"));
  lock.skills[name] = { source: "owner/repo", sourceType: "github", commit: COMMIT };
  writeFileSync(lockPath, JSON.stringify(lock, null, 2));
}

// A repo set up the way SKILL.md step 4 describes, core set only.
function setUpRepo(t, { extraRows = [], workflow = false } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "agentic-setup-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  write(dir, "CLAUDE.md", [
    "# CLAUDE.md — Fixture",
    "",
    "Map: `docs/wiki/wiki/index.md` (rules: `docs/agents/wiki.md`).",
    "",
    "## Skills — load before you write code",
    "",
    "| Task | Skill |",
    "|---|---|",
    "| new feature / bug fix / tests | `tdd` |",
    "| PR body | `pr` |",
    ...extraRows,
    "",
    "## Anti-goals",
    "",
    "none",
    "",
  ].join("\n"));
  write(dir, "AGENTS.md", readFileSync(join(SKILL, "assets/AGENTS.md"), "utf8").replace("{{PROJECT_NAME}}", "Fixture").replace("{{READ_ORDER_EXTRA}}\n", ""));
  cpSync(join(SKILL, "assets/settings.json"), join(dir, ".claude/settings.json"));
  cpSync(join(SKILL, "assets/skill-reminder.mjs"), join(dir, ".claude/hooks/skill-reminder.mjs"));
  cpSync(join(SKILL, "scripts/verify.mjs"), join(dir, ".claude/agentic-setup/verify.mjs"));
  write(dir, "skills-lock.json", JSON.stringify({ version: 1, skills: {} }));
  installSkill(dir, "tdd");
  installSkill(dir, "pr");
  if (workflow) cpSync(join(SKILL, "assets/agentic-setup.yml"), join(dir, ".github/workflows/agentic-setup.yml"));
  return dir;
}

function seedWiki(dir) {
  write(dir, "docs/agents/wiki.md", readFileSync(join(SKILL, "assets/docs-agents/wiki.md"), "utf8").replaceAll("{{PROJECT_NAME}}", "Fixture"));
  installSkill(dir, "karpathy-llm-wiki");
  write(dir, "docs/wiki/raw/architecture/overview-2026-12-01.md", "# Overview\n\n> Source: package.json\n> Collected: 2026-12-01\n> Published: 2026-12-01\n\nPort 3000.\n");
  write(dir, "docs/wiki/wiki/architecture/overview.md", "# Overview\n\n> Raw: [Overview](../../raw/architecture/overview-2026-12-01.md)\n> Updated: 2026-12-01\n\nPort 3000.\n");
  write(dir, "docs/wiki/wiki/index.md", "# Knowledge Base Index\n\n## architecture\n\n| Article | Summary | Updated |\n|---|---|---|\n| [Overview](architecture/overview.md) | Stack | 2026-12-01 |\n");
  write(dir, "docs/wiki/wiki/log.md", "# Wiki Log\n\n## [2026-12-01] ingest | Overview\n- Disposition: New\n");
}

function verify(dir) {
  const run = spawnSync(process.execPath, [join(SKILL, "scripts/verify.mjs"), dir], { encoding: "utf8" });
  const failed = run.stdout.split("\n").filter((line) => line.startsWith("FAIL ")).map((line) => line.slice(5));
  return { status: run.status, failed, stdout: run.stdout };
}

test("a complete core setup passes", (t) => {
  const result = verify(setUpRepo(t));
  assert.deepEqual(result.failed, []);
  assert.equal(result.status, 0);
});

test("the workflow template's command passes on a complete setup", (t) => {
  const dir = setUpRepo(t, { workflow: true });
  const template = readFileSync(join(SKILL, "assets/agentic-setup.yml"), "utf8");
  const command = template.match(/^\s*- run: (node .+)$/m)?.[1];
  assert.ok(command, "template has a `- run: node …` step");
  const [, script, ...args] = command.trim().split(/\s+/);
  const run = spawnSync(process.execPath, [script, ...args], { cwd: dir, encoding: "utf8" });
  assert.equal(run.status, 0, run.stdout);
  assert.match(run.stdout, /a workflow in \.github\/workflows runs node/);
});

test("a GitHub repo whose workflows do not run the check fails", (t) => {
  const dir = setUpRepo(t);
  write(dir, ".github/workflows/ci.yml", "on: push\njobs: {}\n");
  assert.deepEqual(verify(dir).failed, ["a workflow in .github/workflows runs node .claude/agentic-setup/verify.mjs"]);
});

test("the check can live in an existing workflow", (t) => {
  const dir = setUpRepo(t);
  write(dir, ".github/workflows/ci.yml", "jobs:\n  agents:\n    steps:\n      - run: node .claude/agentic-setup/verify.mjs .\n");
  assert.deepEqual(verify(dir).failed, []);
});

test("a setup without the in-repo copy of verify.mjs fails", (t) => {
  const dir = setUpRepo(t);
  rmSync(join(dir, ".claude/agentic-setup"), { recursive: true });
  assert.deepEqual(verify(dir).failed, ["exists: .claude/agentic-setup/verify.mjs"]);
});

test("a placeholder left in docs/agents fails", (t) => {
  const dir = setUpRepo(t);
  cpSync(join(SKILL, "assets/docs-agents/loop.md"), join(dir, "docs/agents/loop.md"));
  const { failed } = verify(dir);
  assert.deepEqual(failed, ["no placeholders: docs/agents/loop.md"]);
});

test("a git-sourced skill with no commit fails", (t) => {
  const dir = setUpRepo(t);
  const lock = JSON.parse(readFileSync(join(dir, "skills-lock.json"), "utf8"));
  delete lock.skills.pr.commit;
  writeFileSync(join(dir, "skills-lock.json"), JSON.stringify(lock));
  assert.deepEqual(verify(dir).failed, ["skills-lock.json records a source commit for every git skill"]);
});

test("a Skills row naming a skill that is not installed fails", (t) => {
  const dir = setUpRepo(t, { extraRows: ["| review | `code-review` |"] });
  assert.ok(verify(dir).failed.includes("skill installed: code-review"));
});

test("a setup without tdd in the Skills table fails", (t) => {
  const dir = setUpRepo(t);
  write(dir, "CLAUDE.md", readFileSync(join(dir, "CLAUDE.md"), "utf8").replace("| new feature / bug fix / tests | `tdd` |\n", ""));
  assert.deepEqual(verify(dir).failed, ["Skills table has a row for tdd"]);
});

test("a seeded and wired wiki passes", (t) => {
  const dir = setUpRepo(t, { extraRows: [WIKI_ROW] });
  seedWiki(dir);
  const result = verify(dir);
  assert.deepEqual(result.failed, []);
  assert.match(result.stdout, /wiki index\.md links every article/);
});

test("adopting the wiki without seeding or wiring it fails each missing part", (t) => {
  const dir = setUpRepo(t);
  write(dir, "docs/agents/wiki.md", readFileSync(join(SKILL, "assets/docs-agents/wiki.md"), "utf8").replaceAll("{{PROJECT_NAME}}", "Fixture"));
  assert.deepEqual(verify(dir).failed, [
    "exists: docs/wiki/raw",
    "exists: docs/wiki/wiki/index.md",
    "exists: docs/wiki/wiki/log.md",
    "Skills table has a row for karpathy-llm-wiki",
    "wiki is seeded with at least one article",
  ]);
});

test("a wiki article missing from index.md fails", (t) => {
  const dir = setUpRepo(t, { extraRows: [WIKI_ROW] });
  seedWiki(dir);
  write(dir, "docs/wiki/wiki/architecture/module-map.md", "# Module map\n");
  assert.deepEqual(verify(dir).failed, ["wiki index.md links every article"]);
});

test("a Copilot pointer made from the template passes", (t) => {
  const dir = setUpRepo(t, { workflow: true });
  write(dir, ".github/copilot-instructions.md", readFileSync(join(SKILL, "assets/copilot-instructions.md"), "utf8").replace("{{PROJECT_NAME}}", "Fixture"));
  const result = verify(dir);
  assert.deepEqual(result.failed, []);
  assert.match(result.stdout, /\.github\/copilot-instructions\.md points at CLAUDE\.md/);
});

test("a Copilot file that holds its own rules instead of pointing at CLAUDE.md fails", (t) => {
  const dir = setUpRepo(t);
  write(dir, ".github/copilot-instructions.md", "# Rules\n\nUse tabs.\n");
  assert.deepEqual(verify(dir).failed, [".github/copilot-instructions.md points at CLAUDE.md"]);
});

test("an unfilled Copilot template fails", (t) => {
  const dir = setUpRepo(t);
  cpSync(join(SKILL, "assets/copilot-instructions.md"), join(dir, ".github/copilot-instructions.md"));
  assert.deepEqual(verify(dir).failed, ["no placeholders: .github/copilot-instructions.md"]);
});

test("an AGENTS.md that does not point at CLAUDE.md fails", (t) => {
  const dir = setUpRepo(t);
  write(dir, "AGENTS.md", "# AGENTS.md\n\nUse tabs.\n");
  assert.deepEqual(verify(dir).failed, ["AGENTS.md points at CLAUDE.md"]);
});
