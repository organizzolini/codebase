---
name: callidescope-measure
description: "Run and read callidescope: measure to check call stacks against limits, fix a failed run (breach, stale report) or configure it; compare to see how a branch changed those stacks."
license: MIT
---

# Running callidescope and reading what it says

Callidescope builds one call graph for a TypeScript workspace and measures its
shape. It follows calls through **injected dependencies** (the hop from
`this.someService.load()` into `SomeService.load`), the edge no file-at-a-time
tool can see. When configured, it also measures static React trees below
explicitly addressed components.

`@callidescope/cli` provides the `callidescope` binary. Always call it through
`npx` by the package's full name, as below: `npx callidescope` would fetch an
unrelated, unclaimed name from the public registry.

Four commands answer four questions:

```bash
npx @callidescope/cli measure --config callidescope.config.ts                                         # the whole workspace
npx @callidescope/cli compare --config callidescope.config.ts --base origin/main                       # what a branch changed
npx @callidescope/cli depth --config callidescope.config.ts --addresses src/foo.service.ts#FooService.bar     # one callable, vertically
npx @callidescope/cli breadth --config callidescope.config.ts --addresses src/foo.service.ts#FooService.bar   # one callable, horizontally
```

**`measure` says where the code stands**: run it to check stacks against their
limits, or to publish reports. **`compare` says what a change did to them**: run
it before a review or a pull request. `compare` judges no limit, so it never
stands in for `measure`.

In an Nx workspace with the `@callidescope/nx` plugin, prefer its targets.
Add `--output-style=static` to see what a task printed:

```bash
nx run <project>:callidescope-measure --output-style=static
nx run <project>:callidescope-compare --base origin/main --head HEAD --output-style=static
```

In the repository that builds callidescope, prefix these with `pnpm exec`, and
run a command from source with `pnpm exec nx run callidescope-cli:start -- <command> --config configuration/ic-suite/callidescope.config.ts`.

`--config` is required on all four and is never searched for or defaulted.
Each traced project must also have its own complete configuration, or the run
is refused before tracing.

## Which file to open

| Situation                                                                         | Open                                                                                                               |
| --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Comparing a branch, or reading a comparison report                                | [references/results/comparison-reports.md](references/results/comparison-reports.md)                               |
| Reading a stack, a project's verdict, a React result, or a committed block        | [references/results/reading-results.md](references/results/reading-results.md)                                     |
| Why a scoped run shows other packages' frames, or what calls the graph follows    | [references/results/scope-and-graph.md](references/results/scope-and-graph.md)                                     |
| A run exited non-zero: which failure is it?                                       | [references/failures.md](references/failures.md)                                                                   |
| A depth, breadth, or React limit exceeded, or a gate that read nothing            | [references/failure-modes/gate-failures.md](references/failure-modes/gate-failures.md)                             |
| A report reads stale                                                              | [references/failure-modes/stale-reports.md](references/failure-modes/stale-reports.md)                             |
| A rejected command line or configuration, an unreadable project, nothing traced   | [references/failure-modes/rejected-runs.md](references/failure-modes/rejected-runs.md)                             |
| Flags, `--check`, `--write`, `--directories`, or a slow run                       | [references/configuration/flags-and-checks.md](references/configuration/flags-and-checks.md)                       |
| Setting a limit, or the workspace file's keys                                     | [references/configuration/workspace-file-and-limits.md](references/configuration/workspace-file-and-limits.md)     |
| Entry points, exclusions, or a run that measures nothing or judges the wrong code | [references/configuration/entry-points-and-exclusions.md](references/configuration/entry-points-and-exclusions.md) |
| Where reports are written                                                         | [references/results/outputs.md](references/results/outputs.md)                                                     |
| A project's own configuration file                                                | [references/configuration/per-project.md](references/configuration/per-project.md)                                 |

Judging whether a changed stack reads sensibly is the `callidescope-review`
skill.

## The guardrails

- **A failed gate is a finding about the code.** Fix the code that made the
  stack deeper or the callable wider. Never raise a limit, add an exclusion, or
  loosen a rule to make it pass.
- **A stale report is drift, not a defect.** Re-run `--write`; never hand-edit
  inside the report markers.
- **`depth` gates a pull request; `reports` belongs on the default branch.**
  A call graph moves with every change, so gating staleness fails pull
  requests for drift they did not cause.
- **Take a verdict's number, never a summary line.** A scoped run's summary
  covers the whole dependency closure, not only the judged project.

## `measure`: the whole workspace

Reports call-stack depth and callable breadth findings per project, and React
results for addressed component roots when React limits are configured.

- **Deep stacks.** The single deepest path below each entry point, when it
  exceeds `limits.maximumCallableDepth`.
- **Breadth.** How many callables one callable calls directly. Always reported;
  gated only when a project declares `limits.maximumCallableBreadth`, the one
  limit with no default. A project's breadth only descends; its depth may
  rise in the commit that lowers breadth.
- **Each finding carries the limit it was weighed against.** That limit belongs
  to the project owning the stack's root, so one report can hold several
  numbers, and identical stacks in two projects can differ in verdict.

In a workspace using the `@callidescope/nx` plugin, a project's
`callidescope-measure` target does this. Its `check` configuration, the default,
prints only the findings that project owns and exits non-zero on a breach. Its
`write` prints the project's whole report, rewrites the reports the project
declares, and fails over the same limits.

## `compare`: what a branch changed

```bash
npx @callidescope/cli compare --config callidescope.config.ts --base origin/main -d packages/foo
```

It measures where the branch left `--base` and the working tree (or `--head`),
both under the checked-out configuration, and prints only what changed, as
markdown: stacks created and deleted, and callables whose depth or breadth
moved. It exits `0` whatever changed, and fails only when it cannot compare.
Nothing changed prints `No call stacks changed.`

In a workspace using the `@callidescope/nx` plugin, run a project's
`callidescope-compare` target.

## Addressing one callable

`depth` and `breadth` take `<file>#<qualified-name>`, exactly as printed in a
stack frame. A name declared more than once in a file takes a trailing
`:<line>`; an ambiguous address prints every candidate's line to copy.

```bash
npx @callidescope/cli depth --config callidescope.config.ts --addresses src/foo.service.ts#FooService.bar:118
```

Both only print: no `--check`, `--write`, destination, or limit flags. They do
take every flag that shapes the graph, plus `--config` and `--format`, because
resolving an address still means tracing first.

## `breadth`: what it calls, and what calls it

Prints direct callees and direct callers side by side.

- **Rename.** The callers are the exhaustive list to update, found through the
  type checker, including `this.someService.load()` calls a grep for the class
  name misses.
- **Extraction.** Move the subset of callees that shares a concern.
- **Inline.** One caller and few callees makes a callable a candidate.

It needs no finding to be worth running.

## `depth`: every chain above and below

Prints every caller chain up to a root and every callee chain down to a leaf,
where the workspace report keeps one deepest path. Each direction caps at 200
paths and says so when capped.

- **Turning a depth finding into a plan.** Run it on a mid-stack frame to see
  whether collapsing a forwarding layer is safe or other callers depend on it.
- **Testing a "this looks misplaced" hunch.** The caller trees show where the
  callable is really used from.

## After a change

A refactor moves the call graph and makes committed reports stale. Lint before
regenerating, then re-run `--write`: frames carry `file:line`, so a formatter
that sorts class members moves line numbers after it.
