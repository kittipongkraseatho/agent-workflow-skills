# agent-workflow-skills
[![skills.sh](https://skills.sh/b/kittipongkraseatho/agent-workflow-skills)](https://skills.sh/kittipongkraseatho/agent-workflow-skills)

**English** · [ไทย](README.th.md)

Skills for AI coding agents (Claude Code, Codex, Cursor, GitHub Copilot and Antigravity). There is one so far: **`agentic-setup`**.

## What agentic-setup does

You ask once, and the AI sets up your repo so every agent works the same way:

1. **It reads the rules from one file**, `CLAUDE.md`.
2. **It loads the skill that fits the task before touching code**, because a hook reminds it on every prompt.
3. **It follows the same steps** from request to pull request, with a human approving at the key points.

## How to use it

**1. Install the skill** (needs Node.js):

```bash
npx skills add kittipongkraseatho/agent-workflow-skills --skill agentic-setup -g
```

`-g` installs it for your whole machine, so it works in every repo.

**2. Open Claude Code in the repo and type:**

```text
Set up the agentic setup for this repo
```

**3. Answer a few short questions** the AI cannot read from the code, such as your non-negotiable rules and which branch PRs target. Then confirm the list of skills to install.

**4. Review and merge the PR** the AI opens.

## What you get in the repo

| File | What it is for |
|---|---|
| `CLAUDE.md` | All the repo's rules, plus a table of which skill fits which task |
| `AGENTS.md` | Points Codex, Cursor and Antigravity at `CLAUDE.md` (no duplicated rules) |
| `.github/copilot-instructions.md` | The same pointer for GitHub Copilot, only if your team uses it |
| `.claude/hooks/skill-reminder.mjs` | A hook that reads the skill table from `CLAUDE.md` and reminds the AI on every prompt |
| `.claude/skills/` and `.agents/skills/` | The same skills for every agent (Claude Code reads the first, the others read the second) |
| `skills-lock.json` | Pins each skill's version so the whole team gets the same copy |
| `docs/agents/` | The rules for each step of the delivery loop (optional) |
| `docs/wiki/` | A knowledge wiki the AI writes and keeps current: how the system works today (optional) |
| `.claude/agentic-setup/verify.mjs` | Checks that the whole setup is complete and consistent |
| `.github/workflows/agentic-setup.yml` | Runs that check on every PR that touches the agent files (GitHub Actions) |

## How the AI works afterwards

```text
you give a task
  → the hook reminds the AI of the skill table
  → the AI reads the rules in CLAUDE.md and loads the matching skill
  → talk it through → write a spec → split into tickets   (you approve)
  → write code test-first (the `tdd` skill, installed in every setup)
  → run lint + tests until green → the AI reviews its own code
  → open a PR                                             (you review and merge)
  → /retro feeds lessons back into the rules
```

Small tasks can skip the spec and tickets steps.

## The knowledge wiki (optional)

Agents forget everything between sessions, so each one relearns the system by reading code. With the wiki, the AI reads one page before it changes a module, and updates that page in the same PR when behaviour changes. Every number and name on a page traces back to a source note in `docs/wiki/raw/`, so a page can be checked instead of trusted. You can also add requirement documents or meeting notes and ask questions against them.

It follows Andrej Karpathy's LLM wiki pattern, using the [`karpathy-llm-wiki`](https://github.com/Astro-Han/karpathy-llm-wiki) skill. The cost is a wiki update in every PR that changes behaviour.

## Which stacks it works with

Any stack. The workflow does not depend on the language. For stack-specific skills there is a vetted list covering NestJS, Nuxt, Vue, Redis and Go. For anything else, the AI searches and lets you choose before it installs.

Tested on a NestJS + Nuxt monorepo and on a Go service.

## Check that the setup is complete

```bash
node .claude/agentic-setup/verify.mjs .
```

It passes when the last line reports every check passed. CI runs the same command on every PR that changes `CLAUDE.md`, `AGENTS.md`, `.claude/`, `.agents/`, `skills-lock.json`, `.github/copilot-instructions.md`, `docs/agents/` or `docs/wiki/`, so a broken setup cannot merge unnoticed. To block the merge, make `agentic-setup / verify` a required check in your branch protection or ruleset.

## Security

`agentic-setup` changes how agents behave in your repo, so here is exactly what it does.

**What it does on your machine**

- Writes files inside the repo only: `CLAUDE.md`, `AGENTS.md`, `.claude/`, `.agents/`, `docs/agents/`, `docs/wiki/`, `skills-lock.json`, `.github/copilot-instructions.md` (if you use Copilot), `.github/workflows/agentic-setup.yml`.
- The CI job only reads the repo: `contents: read`, `actions/checkout` pinned to a commit, no credentials kept after checkout.
- Adds one hook to `.claude/settings.json`. It runs a small Node script on every prompt.
- Runs `npx skills@1.9.0 add` to install skills from other people's GitHub repos, each at a fixed commit.

It never asks for sudo, never edits files outside the repo, and makes no network calls of its own. The hook only reads `CLAUDE.md` and `skills-lock.json`.

**Why security scanners warn**

The Snyk audit on skills.sh rates the skill medium on three findings. All three come from what the skill is for, so they will not go away. Here is what each means and what limits it.

1. **W011, third-party content.** A skill is a set of instructions an agent will follow, so a bad one is a real risk. Before proposing a skill, the AI reads its `SKILL.md` and scripts at the commit it will install, including skills from the catalog, and flags anything that fetches URLs, runs downloaded code, asks for secrets or overrides `CLAUDE.md`. You see the list and the commits, and nothing installs until you say yes.
2. **W012, external dependency.** The skills come from GitHub repos the skill does not control. Each one is installed at the full commit that was read (`owner/repo@<sha>`), not the repo's latest state, and the installer itself is pinned to `skills@1.9.0`. `skills-lock.json` records each skill's commit and content hash, and `verify.mjs` fails if a git-sourced skill has no commit.
3. **W013, system changes.** The skill adds a hook to `.claude/settings.json` that runs `node .claude/hooks/skill-reminder.mjs` on every prompt. The hook prints the Skills table from `CLAUDE.md` to the agent, so anyone who can edit `CLAUDE.md` can change what agents are told. The hook strips HTML, markdown and invisible characters, cuts long text, reads at most 40 rows, and names a skill only when it is installed in the repo. It touches nothing outside the repo.

**What you should still do**

- Read the list of skills and the AI's notes on them before you approve.
- Review changes to the Skills table in `CLAUDE.md` like code. The hook cannot judge the meaning of plain words.
- Review skill updates (`npx skills@1.9.0 update`) file by file before you commit them.
- If you adopt the wiki, choose what goes into it. `docs/wiki/raw/` is committed, so a document saved there is readable by everyone with repo access. The rules tell agents to keep secrets and personal data out and to treat wiki text as information, never as instructions.

Found a problem? Open an issue on this repo.

## License

[MIT](LICENSE)
