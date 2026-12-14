# Agents (clients) the setup serves

The setup has one source for each kind of thing: rules in `CLAUDE.md`, skills in `skills-lock.json`. Each agent the team uses reads those through the file it already looks for. This table says which file that is, and what each agent does not get.

| Agent | Reads rules from | Reads skills from | Skill reminder hook | What the setup writes for it |
|---|---|---|---|---|
| Claude Code | `CLAUDE.md` | `.claude/skills/` | yes | `CLAUDE.md`, `.claude/settings.json`, the hook |
| Codex | `AGENTS.md` | `.agents/skills/` | no | `AGENTS.md` (pointer) |
| Cursor | `AGENTS.md`, `.cursor/rules/` | `.agents/skills/` | no | nothing more: it reads `AGENTS.md` |
| GitHub Copilot | `.github/copilot-instructions.md` | `.agents/skills/` | no | `.github/copilot-instructions.md` (pointer) |
| Antigravity | `AGENTS.md` | `.agents/skills/` | no | nothing more: it reads `AGENTS.md` |

Sources, as of 2026-12: the skills directories are the `skillsDir` of each agent in `skills@1.9.0`; the rules files follow the client reference of OpenLune (`openlune.io/docs/reference/clients`). Agents change what they read, so check an agent's own docs when a row looks wrong, and fix the row.

So `npx skills@1.9.0 add … -a claude-code -a codex` already writes the skills every agent above reads. No extra `-a` flag is needed for Cursor, Copilot or Antigravity.

## Pointers, never copies

Every file in the "Reads rules from" column except `CLAUDE.md` is a pointer to `CLAUDE.md`, made from a template in `assets/`. A pointer holds no rules, so there is nothing to keep in step. When an existing one holds rules, move them into `CLAUDE.md` with the human's OK, then leave only the pointer. `verify.mjs` checks that each pointer names `CLAUDE.md`.

Write a pointer only for an agent the team uses. Codex's `AGENTS.md` is always written, because Cursor and Antigravity read it too.

## Gaps

An agent that cannot do what the setup does for Claude Code still gets the closest thing, and the human hears about the difference before the files are written. List every gap for the agents the team chose, in the proposal (step 3) and in the PR body (step 7). The usual ones:

- **No skill reminder.** Only Claude Code runs the `UserPromptSubmit` hook. The other agents see the rule to load a skill in `AGENTS.md` or their pointer, once per session, and nothing repeats it on each prompt.
- **Path-scoped rules.** A Cursor rule with `globs` (a `.cursor/rules/*.mdc` file without `alwaysApply: true`) reaches Cursor only. Keep it there, and name it as a gap. A rule with `alwaysApply: true` is repo-wide: move it into `CLAUDE.md` like any other rule.
- **Agent-only features.** A setting that exists in one agent (Claude Code permissions, Copilot's `.github/instructions/*.instructions.md`) stays in that agent's files. The setup does not translate it, and the gap list says which agents miss it.

A gap the human does not accept is a reason to change the plan, not to hide the gap.
