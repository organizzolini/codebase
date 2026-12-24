# @codometer/agents

Agent skills for the [codometer](../codometer-cli) toolchain.

Codometer measures a directory and reports what it counted, gated by whatever
limits a configuration declares. This package documents that for coding
agents, so an agent facing a breached limit or a stale report knows what
question to ask before reaching for the configuration file.

## Installing

The skills describe the toolchain rather than any one workspace, so they work
in any repository that uses codometer. Install them with the
[skills](https://github.com/vercel-labs/skills) CLI, naming the skills
directory explicitly:

```bash
npx skills add Organizzolini/codebase/projects/ic-suite/codometer/codometer-agents/skills --skill '*'
```

Naming the directory matters. A bare repository reference searches this
repository's own agent skills directory first and would offer every skill it
holds, most of which are specific to this workspace.

## The skills

| Skill                                                  | Reach for it when                                                                                                                                                |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [codometer-measure](skills/codometer-measure/SKILL.md) | Running a measurement and reading its report, acting on a failed check (breach, stale report), writing a `codometer.config.ts`, or listing what a branch changed |
| [codometer-review](skills/codometer-review/SKILL.md)   | Reviewing a change by what it added, by kind, beyond whether a limit held                                                                                        |

The split mirrors two moments: working with the tool, and judging what a change
added. Acting on a failure and writing a configuration are part of working with
the tool, but only needed some of the time, so they are
[`references/failures.md`](skills/codometer-measure/references/failures.md) and
[`references/configuration.md`](skills/codometer-measure/references/configuration.md)
inside `codometer-measure`, with topic files beside them, loaded on demand to keep the skill itself short.

## Why there are no bundled scripts

An installed skill is a copied directory with no manifest and no dependencies
beside it, so a script shipped inside one can import nothing but Node
built-ins. Capability an agent needs lives in `@codometer/cli` instead, where
it is versioned and tested, and the skills name the command.

## Editing

The skills here are the source of truth. This repository consumes them the
same way it consumes any installed skill, through `skills-lock.json`, so a copy
also appears under the repository's agent skills directory — edit the copy in
this package, never that one.

## Validating

```bash
pnpm exec nx run codometer-agents:lint-code --configuration=write
pnpm exec nx run codometer-agents:lint-code --configuration=check
pnpm exec nx run codometer-agents:test-code
```

Coverage is empty by nature here — there is no source to instrument — so the
corpus test in `testing/skills.unit.test.ts` is what protects the shipped
output.

## License

MIT — see [LICENSE](../../../../LICENSE).
