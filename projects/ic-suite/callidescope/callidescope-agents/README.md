# @callidescope/agents

Agent skills for the [callidescope](../callidescope-cli) toolchain.

Callidescope traces call stacks across a TypeScript workspace — following calls
through injected dependencies — and flags the ones that got too deep. This
package documents that for coding agents, so an agent facing a failed depth
gate collapses the forwarding layer the report is pointing at instead of
raising the limit, and an agent scoping a rename asks the call graph who the
callers are instead of grepping for a class name.

## Installing

The skills describe the toolchain rather than any one workspace, so they work
in any repository that uses callidescope. Install them with the
[skills](https://github.com/vercel-labs/skills) CLI, naming the skills
directory explicitly:

```bash
npx skills add Organizzolini/codebase/projects/ic-suite/callidescope/callidescope-agents/skills --skill '*'
```

Naming the directory matters. A bare repository reference searches this
repository's own agent skills directory first and would offer every skill it
holds, most of which are specific to this workspace.

## The skills

| Skill                                                        | Reach for it when                                                                                                                                                     |
| ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [callidescope-measure](skills/callidescope-measure/SKILL.md) | Running `measure` or `compare` (or `depth` or `breadth`) and reading the output; a run failed or a report went stale; or setting limits, entry points, and exclusions |
| [callidescope-review](skills/callidescope-review/SKILL.md)   | Reviewing a change: reading its call stacks as sentences to catch bad names, forwarding layers, and misplaced domains                                                 |

`callidescope-measure` keeps its reading, failure, and configuration guidance in
small references it opens on demand, so one description covers every moment of
using the tool without three skills competing for the listing budget:

- [`references/failures.md`](skills/callidescope-measure/references/failures.md):
  routes a non-zero exit to gate failures, stale reports, or rejected runs.
- [`references/configuration/flags-and-checks.md`](skills/callidescope-measure/references/configuration/flags-and-checks.md):
  the flags, and the `callidescope.config.ts` files they read alongside.
- [`references/results/reading-results.md`](skills/callidescope-measure/references/results/reading-results.md):
  how to read a stack, a verdict, and a React result.
- [`references/results/comparison-reports.md`](skills/callidescope-measure/references/results/comparison-reports.md):
  how to compare a branch and read the report.

`callidescope-measure` was called `callidescope-trace`. An install under the old
name is not updated, so remove it and add the skill again.

`callidescope-review` is the judgment-based counterpart to the gate: it reads
the stacks a change touched as sentences, as the sibling toolchains' review
skills do for their own output.

`compare`, `depth <address>`, and `breadth <address>` sit with `measure` rather than on
their own, because reading one callable's callers and reading a whole
workspace's stacks are the same act of reading a call graph.

## Why there are no bundled scripts

An installed skill is a copied directory with no manifest and no dependencies
beside it, so a script shipped inside one can import nothing but Node built-ins.
Capability an agent needs lives in `@callidescope/cli` instead, where it is
versioned and tested, and the skills name the command.

## Editing

The skills here are the source of truth. This repository consumes them the same
way it consumes any installed skill, through `skills-lock.json`, so a copy also
appears under the repository's agent skills directory — edit the copy in this
package, never that one.

## Validating

```bash
pnpm exec nx run callidescope-agents:lint-code --configuration=write
pnpm exec nx run callidescope-agents:lint-code --configuration=check
pnpm exec nx run callidescope-agents:test-code
```

Coverage is empty by nature here — there is no source to instrument — so the
corpus test in `testing/skills.unit.test.ts` is what protects the shipped
output.

## License

MIT — see [LICENSE](../../../../LICENSE).
