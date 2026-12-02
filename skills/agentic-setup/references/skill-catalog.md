# Skill catalog

Sources vetted in daily use on a production monorepo (pinned there in `skills-lock.json`). Vetted means the source was read once, not that its current commit was. Read each skill at the commit you will install:

```bash
git ls-remote https://github.com/<owner>/<repo> HEAD     # the commit to pin
gh api "repos/<owner>/<repo>/git/trees/<commit>?recursive=1" --jq '.tree[].path | select(endswith("/SKILL.md"))'   # where each skill lives
gh api "repos/<owner>/<repo>/contents/<folder>?ref=<commit>" --jq '.[].path'   # files in one skill
gh api "repos/<owner>/<repo>/contents/<folder>/SKILL.md?ref=<commit>" -H "Accept: application/vnd.github.raw"
```

Folders differ by source (`mattpocock/skills` nests them, as in `skills/engineering/tdd`), so look the folder up instead of guessing. Then install at that commit:

```bash
npx skills@1.9.0 add <owner>/<repo>@<commit> --skill <name> -a claude-code -a codex --copy
```

`--copy` writes real files into `.claude/skills/` and `.agents/skills/` (not symlinks), and the CLI records each one's source, commit and hash in `skills-lock.json`. Several `--skill` flags can share one call when they come from the same source and commit.

## Core set (every repo)

These carry the workflow. They do not depend on the stack. `tdd` is required: `verify.mjs` fails without its row in the Skills table.

| Skill | Source | Used for |
|---|---|---|
| `tdd` | `mattpocock/skills` | new feature, bug fix, integration tests |
| `diagnosing-bugs` | `mattpocock/skills` | something broken, throwing, failing or slow: find the cause first |
| `code-review` | `mattpocock/skills` | review a branch or PR on two axes (standards + spec) |
| `pr` | `mattpocock/skills` | write the PR body |
| `documentation-and-adrs` | `addyosmani/agent-skills` | update docs with a behaviour change; ADR for hard-to-reverse decisions |
| `living-docs-governance` | `affaan-m/ecc` | docs drifted from code; give each doc one role |
| `writing-for-agents` | `mattpocock/skills` | writing CLAUDE.md, skills and other agent-facing text |

## Delivery loop set (when the repo adopts the loop)

| Skill | Source | Step |
|---|---|---|
| `grill-with-docs`, `grilling`, `domain-modeling` | `mattpocock/skills` | 1 — shared understanding, glossary, ADRs |
| `to-spec` | `mattpocock/skills` | 2 — spec |
| `to-tickets` | `mattpocock/skills` | 3 — tickets |
| `implement-spec` | `mattpocock/skills` | 4 — parallel implementers in worktrees |
| `retro` | `mattpocock/skills` | 6 — improve the environment from session logs |

`grill-me` (same source) is for a human to call on purpose; install it only when asked.

## Knowledge wiki set (when the repo adopts the wiki)

| Skill | Source | Used for |
|---|---|---|
| `karpathy-llm-wiki` | `Astro-Han/karpathy-llm-wiki` | keep `docs/wiki/` current: ingest a change or a document, answer from the wiki, lint it |

The skill assumes a personal knowledge base at the repo root. `docs/agents/wiki.md` moves it to `docs/wiki/` and adds the rules a shared codebase needs, so install both or neither. Its evidence check is a Python script; the rest of the skill works without Python.

Its Ingest step fetches URLs, which the reading rule in the main skill tells you to flag. Say so in the proposal: fetching sources is what the skill is for, and `docs/agents/wiki.md` limits it to sources a human names.

## Stack sets

| Stack signal | Skill | Source |
|---|---|---|
| `@nestjs/core` | `nestjs-best-practices` | `kadajett/agent-nestjs-skills` |
| `nuxt` | `nuxt`, `vue`, `nuxt-ui` (if `@nuxt/ui`) | `onmax/nuxt-skills` |
| `nuxt` 4 | `nuxt4-patterns` | `affaan-m/ecc` |
| `vue` without Nuxt | `vue` | `onmax/nuxt-skills` |
| `redis` / `ioredis` / BullMQ | `redis-core` | `redis/agent-skills` |
| a web front end where speed matters | `performance` | `addyosmani/web-quality-skills` |
| `go.mod` | `golang-patterns`, `golang-testing` | `affaan-m/ecc` |
| `react` / `next` | `vercel-react-best-practices` | `vercel-labs/agent-skills` |

A stack skill is general advice, so some of its rules will not fit the repo (a linter the repo does not use, a testing style it does not follow). List each such rule under the Skills table in `CLAUDE.md` as an override.

Check the version a skill is written for against the version in the manifest before proposing it. For example the skills in `prisma/skills` target Prisma 7, so a repo on Prisma 6 gets none of them.

Not in the table (Python, .NET, Flutter, …): search, then show the human what you found before installing. A bare search mostly returns unknown authors, so search the owners in this catalog first:

```bash
npx skills@1.9.0 find <stack> --owner <owner>    # affaan-m, addyosmani, mattpocock, onmax, vercel-labs, the framework's own org
npx skills@1.9.0 find <stack>                    # only if the owners above have nothing
```

Prefer a skill from the framework's own organisation or a well-known author over an unknown one. Read it at a commit with the commands at the top of this file before proposing it: a skill is instructions the agent will follow, so an unknown one is untrusted input until someone has read it.

If nothing trustworthy exists, install no stack skill and say so. The core set works without one.

## Skills that should not go in a dev repo

Design and animation skills (`animate`, `apple-design`, `better-ui`, …) and `caveman` are not dev workflow. Add them only when the human asks.
