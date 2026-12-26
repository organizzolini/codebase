# @codependix/agents

Agent skills for the [codependix](../codependix-cli) toolchain.

Codependix reads what each project in an Nx workspace depends on and exports it
as JSON and Mermaid diagrams. This package documents that for coding agents, so
an agent asked to measure a dependency graph reaches for the configuration
rather than for a flag that does not exist — and an agent scoping a refactor
reads a graph the repository already committed instead of re-deriving it.

## Installing

The skills describe the toolchain rather than any one workspace, so they work in
any repository that uses codependix. Install them with the
[skills](https://github.com/vercel-labs/skills) CLI, naming the skills directory
explicitly:

```bash
npx skills add Organizzolini/codebase/projects/ic-suite/codependix/codependix-agents/skills --skill '*'
```

Naming the directory matters. A bare repository reference searches this
repository's own agent skills directory first and would offer every skill it
holds, most of which are specific to this workspace.

## The skills

| Skill                                                    | Reach for it when                                                                                                                                                                                                                                                                                                                                                                           |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [codependix-measure](skills/codependix-measure/SKILL.md) | Running `codependix measure` (`--check boundaries`, `--check reports`, `--write`) to judge where the code stands, or `codependix compare` to see what a branch changed; reading a report, an exported Mermaid block, or a JSON graph; answering what depends on what with `codependix path`; acting on a failed or drifting run; or writing a `codependix.config.ts` and its boundary rules |
| [codependix-review](skills/codependix-review/SKILL.md)   | Reviewing a change's new dependency edges for sense — inverted layers, siblings reaching each other, internals imported, cycles — beyond what the boundary rules allow                                                                                                                                                                                                                      |

`codependix-measure` was called `codependix-map`. An install under the old name
is not updated, so remove it and add the skill again.

`codependix-measure` is the single main skill. Its
`references/comparison-reports.md` covers comparing a branch and reading the
report; its `references/failures.md` covers
a stale check, a failed project, a missing anchor, a NestJS container that
failed to boot, or a `--write` that produced nothing; its
`references/configuration.md` covers which graph types run, include/exclude
globs, the workspace graph, and destinations; `references/boundary-rules.md`
and `references/nx-gate.md` cover boundary rules and the per-project gate.

Exporting and navigating were once separate skills. They are merged because
both read the same graphs through one command, and the two names suggested two
tools where there is one. Triage and configure became references of the same
skill, so they load only when needed.

`codependix-review` uses the same graphs to review a change for sense: the
semantic counterpart to the deterministic `--check boundaries` gate.

## Why there are no bundled scripts

An installed skill is a copied directory with no manifest and no dependencies
beside it, so a script shipped inside one can import nothing but Node built-ins.
Capability an agent needs lives in `@codependix/cli` instead, where it is
versioned and tested, and the skills name the command.

## Editing

The skills here are the source of truth. This repository consumes them the same
way it consumes any installed skill, through `skills-lock.json`, so a copy also
appears under the repository's agent skills directory — edit the copy in this
package, never that one.

## Validating

```bash
pnpm exec nx run codependix-agents:lint-code --configuration=write
pnpm exec nx run codependix-agents:lint-code --configuration=check
pnpm exec nx run codependix-agents:test-code
```

Coverage is empty by nature here — there is no source to instrument — so the
corpus test in `testing/skills.unit.test.ts` is what protects the shipped
output.

## License

MIT — see [LICENSE](../../../../LICENSE).
