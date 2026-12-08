---
name: callidescope-trace
description: "Run and read callidescope call-stack traces, fix a failed run (limit breach, stale report), configure limits and entry points."
license: MIT
---

# Running callidescope and reading what it says

Callidescope builds one call graph for a TypeScript workspace and measures its
shape. It follows calls through **injected dependencies** (the hop from
`this.someService.load()` into `SomeService.load`), the edge no file-at-a-time
tool can see. When configured, it also measures static React trees below
explicitly addressed components.

Three commands answer three questions:

```bash
npx callidescope --config callidescope.config.ts                                         # the whole workspace
npx callidescope depth --config callidescope.config.ts --addresses src/foo.service.ts#FooService.bar     # one callable, vertically
npx callidescope breadth --config callidescope.config.ts --addresses src/foo.service.ts#FooService.bar   # one callable, horizontally
```

`--config` is required on all three and is never searched for or defaulted.
Each traced project must also have its own complete configuration, or the run
is refused before tracing.

## Which file to open

- **A run exited non-zero**, a stack or breadth is over its limit, a report is
  stale, a gate read nothing, or a configuration was rejected: read
  [references/failures.md](references/failures.md) before touching a limit.
- **Setting up or changing** limits, entry points, exclusions, report
  destinations, flags, or per-project files, or a run is slow, measures
  nothing, or judges code it should not: read
  [references/configuration.md](references/configuration.md).
- **Judging whether a changed stack reads sensibly**: that is the
  `callidescope-review` skill.

## The guardrails

- **A failed gate is a finding about the code.** Fix the code that made the
  stack deeper or the callable wider. Never raise a limit, add an exclusion, or
  loosen a rule to make it pass.
- **A stale report is drift, not a defect.** Re-run `--write`; never hand-edit
  inside the report markers.
- **`depth` gates a pull request; `reports` belongs on the default branch.**
  A call graph moves with every change, so gating staleness fails pull
  requests for drift they did not cause.

## `callidescope`: the whole workspace

Reports call-stack depth and callable breadth findings per project, and React
results for addressed component roots when React limits are configured.

- **Deep stacks.** The single deepest path below each entry point, when it
  exceeds `limits.maximumCallableDepth`.
- **Breadth.** How many callables one callable calls directly. Always reported;
  gated only when a project declares `limits.maximumCallableBreadth`, the one
  limit with no default.
- **Each finding carries the limit it was weighed against.** That limit belongs
  to the project owning the stack's root, so one report can hold several
  numbers, and identical stacks in two projects can differ in verdict.

## Reading a stack

```text
Stack #1 | 🚨 [DEPTH ≥ 10 > 6] (decorated-method)
🚀 SomeCommand.run(options: SomeOptions): Promise<void> [.../some.command.ts:220]
   ↳ Measure the repository and write every configured output.
  └─> SomeService.measure(args: MeasureArguments): Result [.../some.service.ts:115]
     ↳ Measure aggregated statistics for the provided directory.
```

- **`≥ 10` is a floor, not a measurement.** Something on the path could not be
  followed (a callback invoked through a parameter, a computed member name), so
  the real depth is at least ten. It is not a defect: `≥ 10` against a limit of
  6 is a genuine failure. `Unfollowable calls` in the summary counts them.
- **The parenthesized kind is the entry-point rule that claimed the root**:
  `declared`, `decorated-method`, `exported-function`, `lifecycle`,
  `module-bootstrap`, or `orphan-root`. An `orphan-root` has no caller in the
  repository: dead code, or an entry-point rule the configuration lacks.
- **Every frame carries `file:line`** and a type-checker signature plus its
  JSDoc summary on one line. A signature printed `(…): ReturnType` was over 80
  characters, usually a constructor with many injected services.
- **Shortening applies to the printed tree only**; JSON keeps full comments.
- **The mermaid rendering draws all stacks as one flowchart** so shared tails
  converge; it stops at 300 callables and says how many stacks it left out.

## Reading a per-project verdict

In a workspace using the `@callidescope/nx` plugin, a project's `gate` target
prints only the two findings it weighed:

```text
## Call stacks over the depth limit (1)
...the stack, as a tree...

## Callables over the breadth limit (1)
- `GatedLeafService.read` — 3 direct callees, limit 2 (…/gated-leaf.ts)
```

- **The findings are the judged project's own.** A gate traces its project with
  its Nx dependencies but judges only what that project owns. A dependency's
  breach is that dependency's own gate's business.
- **The exit code is the verdict and nothing else.** A gate reads and writes
  no destination.
- **The summary's `Deepest stack` is not the number the verdict used.** A
  scoped run's counts cover the whole trace, dependency closure included. Take
  the number a verdict gives, never a summary line or a `🔬 Finished an
analysis` log line.
- **`## Read nothing of its own (0 files)` is a failure about the run**, not
  the code. See the failures reference.

The sibling `trace` target prints the whole report (summary, per-project
`Projects` index, `Depth headroom`): use it to understand a project.

## Reading a React result

React results cover static JSX beneath callables named in
`entryPoints.addresses`; decorator, export, and orphan rules add no React
roots. A result appears only past its threshold and prints the JSX frames.

Metrics: `component-depth` and `component-breadth` (rendered components, root
included), `dom-depth` and `dom-breadth` (rendered DOM elements).

Fragments count as neither. `≥ n` is a floor. A `vendored-component` frame is an opaque leaf
(counted once, not expanded), and passed `children` that cannot be located can also make
a value a lower bound.

## Reading a committed project block

Each traced project's readme carries a `## 🔬 Callidescope` section whose
`### Limits` table says what it is held to; `none` for
`maximumCallableBreadth` is a deliberate "no breadth gate". Read the summary's
`Deepest stack` against the depth limit: together they are what its gate decides.

## Addressing one callable

`depth` and `breadth` take `<file>#<qualified-name>`, exactly as printed in a
stack frame. A name declared more than once in a file takes a trailing
`:<line>`; an ambiguous address prints every candidate's line to copy.

```bash
npx callidescope depth --config callidescope.config.ts --addresses src/foo.service.ts#FooService.bar:118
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

## What a scoped run measures

`--directories` narrows a run to the named project directories, but the trace
builds a program for each of them and for every project they transitively
import, their **dependency closure**. A call into another workspace package
lands on a real frame, so a scoped run reports frames and rows for packages it
was never pointed at. That is the closure, not a leak.

- **A depth that moved without an edit** is usually an earlier
  under-measurement being corrected: unowned code used to be treated as an
  external leaf, so stacks stopped silently at a package boundary.
- **A scoped depth is a measurement, not a floor**; `≥` still means only an
  unfollowable call.
- **The closure runs downward only.** Dependents are not built, so callers
  outside the closure do not exist to the run. For a rename, trace wide enough
  to contain every consumer.
- **Publishing does not widen with measurement.** A scoped run writes
  destinations only for the projects it was scoped to.

## What the graph contains

| Written as            | Resolved to                                                |
| --------------------- | ---------------------------------------------------------- |
| `helper()`            | The symbol at the callee, unwrapped through import aliases |
| `this.service.load()` | The symbol at the member name (the injected case)          |
| `provider.ingest()`   | Every class structurally satisfying the interface, capped  |
| `super.run()`         | The base declaration the checker resolves to               |
| `new Thing()`         | The constructor, when it has a body                        |
| `list.map(callback)`  | The callback as its own frame; `map` itself is external    |
| `target[key]()`       | Nothing; recorded as unfollowable                          |

- **Structural matching is not optional**: classes satisfy interfaces without
  `implements`. A caller list may therefore include a class that never calls
  the callable at runtime. The cap is a fixed constant; an implausibly wide
  result is a fan-out to inspect, not a number to raise.
- **A computed member call resolves to nothing**, so `breadth` does not fully
  cover a rename in code that dispatches through computed names.
- **Calls into installed dependencies are leaves**, so an upgrade moves no
  number. A call into another workspace project is a real frame.
- **Cycles are collapsed before depth is measured**, so numbers do not move
  between runs. Do not "fix" recursion because callidescope mentioned it.

## After a change

A refactor moves the call graph and makes committed reports stale. Lint before
regenerating, then re-run `--write`: frames carry `file:line`, so a formatter
that sorts class members moves line numbers after it.
