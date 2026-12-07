---
name: install-skills
description: "Where agent skills and instructions live, and how skills are installed, updated, and kept out of repository tooling. Use when adding a skill, running skills update, when a skill is missing or ignored by a linter, or when editing agent instructions."
---

# Install Skills and Synchronization

This skill explains how agent skills are maintained in this repository, including how they are synchronized from external sources, checked in, and excluded from static analysis tools.

## When to Use This Skill

- When adding a new skill (vendored or native). Keep a native skill's description to about 40 words and never over 128, within a shared 12,288-character budget: `nx run integration:skill-descriptions` checks every skill this repository authors.
- When a skill goes missing and needs to be restored.
- When you need to understand the `skills update` process.
- When configuring exclusions for tools like Prettier, CSpell, Codometer, etc.
- When editing agent instructions, or a file like `.claude/CLAUDE.md` turns out to be a mirror.

## Where Agent Instructions Live

`AGENTS.md` and `.agents/skills/` are the single sources of truth. Every other entry point is a symlink to them, so edit the source, never the mirror:

| Symlink                           | Target           |
| --------------------------------- | ---------------- |
| `.claude/CLAUDE.md`               | `AGENTS.md`      |
| `.claude/skills`                  | `.agents/skills` |
| `.github/copilot-instructions.md` | `AGENTS.md`      |
| `.github/skills`                  | `.agents/skills` |

A new agent harness gets a symlink of its own to the same targets, never a copy.

## The Rule of Committing

**Every skill is committed**, vendored ones included. They are checked in rather than restored on demand for one reason: **a skill only becomes a slash command if its file is on disk when the session starts.** Nothing runs between `git worktree add` and an agent session, so a gitignored skill leaves commands reporting `Unknown command` for the whole of that first session. Committing them makes a fresh clone or worktree work with no setup step at all.

## Skills Update and Lockfile

`skills-lock.json` maps each skill to its source, and `skills update` rewrites the lockfile and the skill folders together so upstream drift arrives as a reviewable pull request rather than silently. `upgrade-dependencies.yml` runs it weekly. Upstream licenses travel with the copies in `.agents/licenses/`, as MIT and Apache-2.0 both require.

```bash
pnpm exec skills update
```

pnpm's own skill linking is disabled with `skills.dirs: []`: install dependency-provided skills with `skills` as well, so they are committed and updated through the same workflow.
The `.agents/react-router` symlink preserves the vendored `router-query` skill's upstream relative link after its folder is copied into `.agents/skills/`.

## Skills Needing Their Own Update

TanStack Table publishes same-named skills for several frameworks, so `skills update` skips the React copies as ambiguous. The weekly workflow refreshes them from the React-specific directory; run the same command after changing them:

```bash
pnpm exec skills add https://github.com/TanStack/table/tree/main/packages/react-table/skills --skill getting-started table-state --agent github-copilot --copy --yes
```

The IC-suite skills this repository authors do not ride it: `skills update` searches only five folders down from the repository root, and they sit six down, so it reported each as deleted upstream and never refreshed it. Their lock entries are `local`, pointing at the `skills/<name>` folder inside each `*-agents` package. The weekly workflow refreshes them with `skills add ./projects/ic-suite/<toolchain>/<toolchain>-agents/skills/<name> -y`, which copies the folder and re-pins its hash; run the same command after editing one of those skills.

`skills update` re-fetches each entry from its GitHub source, so a skill published any other way cannot ride it. The ReUI skill is one: reui.io serves it only as a JSON bundle. It is locked as `sourceType: "local"`, which `skills update` skips, and the `installation` project's `update-reui-skill` command is its update step. The weekly `upgrade-dependencies.yml` runs it right after `skills update`; run it sooner with `pnpm exec nx run installation:start:update-reui-skill`. It re-pins `computedHash` and also heals a folder edited by hand. Give any later skill of this kind its own command rather than hand-editing the folder.

## Restoring Missing Skills

The `installed-skills` command in the `installation` project restores folders that are genuinely absent — after `skills update` adds a lockfile entry, or when one has been deleted. Its `write` mode runs from the root `postinstall` and the `installation:installed-skills:write` target: it is idempotent, never leaves tracked files dirty, and never fails an install, because a missing skill is a broken agent workflow rather than a broken build. `SKIP_SKILLS_INSTALL=1` leaves skills alone, and `SKILLS_INSTALL_FORCE=1` (the `force` configuration) restores even when every skill is present. Its `check` mode lists the locked skills whose `SKILL.md` is absent, and is what the `validate-session-skills.sh` session hook runs:

```bash
pnpm exec nx run installation:installed-skills:write
```

## Tool Exclusions

Five things reach `.agents/` and so must skip the **vendored** skills while still covering this repository's own: `prettier` scans `.`, `codometer` measures the process's working directory by default and reads `configuration/ic-suite/.codometerignore`, GitHub Linguist reads every committed file, and `cspell` and `markdownlint` both reach `.agents/` because this repository's own skills are documentation and are held to the same standards as the rest of its prose. Correcting a vendored skill's spelling or reflowing its tables would be a change this repository has no right to make.

The exclusions are generated, not hand-maintained. Each file marks its block with `installed-skills-start` and `installed-skills-end` comments in its own syntax — `#` in `configuration/lint/.prettierignore`, `configuration/ic-suite/.codometerignore`, `configuration/lint/cspell.config.yaml`, and `.gitattributes`; `//` in `configuration/lint/markdownlint-cli2.config.jsonc` — and the `skill-exclusions` synchronizer rewrites what sits between them from the lockfile. It joins `lint-code` in the same `nx affected` invocation, so a stale list fails there rather than silently:

```bash
pnpm exec nx run integration:skill-exclusions:write
```

Two details of that machinery matter before changing it:

- **A wholesale pattern defeats the whole arrangement**, and no check catches it. Re-adding `**/.agents/skills/**` outside a managed block leaves every per-skill entry in place while quietly taking this repository's own skills back out of scope, and the `skill-exclusions` check reports nothing because its own block still matches the lockfile. **Exclude a vendored skill by name.**
- **The `configuration` project's `project.json` mirrors the exclusions as cache negations.** Its `vendored-skills` named input drops them from the `spell-check` and `markdown-lint` `inputs`, because a tool that ignores a file has no reason to rehash on it. That is a cache optimization rather than a correctness gate.

Every other tool scopes itself with explicit globs that never include `.agents/`.
