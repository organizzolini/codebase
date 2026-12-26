# Reading what callidescope prints

How to read a stack, a per-project verdict, a React result, and a committed
project block.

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
  `declared`, `decorated-method`, `exported`, `lifecycle`,
  `module-bootstrap`, or `orphan-root`. An `orphan-root` has no caller in the
  repository: dead code, or an entry-point rule the configuration lacks.
- **Every frame carries `file:line`** and a type-checker signature plus its
  JSDoc summary on one line. A signature printed `(…): ReturnType` was over 80
  characters, usually a constructor with many injected services.
- **Shortening applies to the printed tree only**; JSON keeps full comments.
- **The mermaid rendering draws all stacks as one flowchart** so shared tails
  converge; it stops at 300 callables and says how many stacks it left out.

## Reading a per-project verdict

In a workspace using the `@callidescope/nx` plugin, a project's
`callidescope-measure` check prints only the findings it weighed:

```text
## Call stacks over the depth limit (1)
...the stack, as a tree...

## Callables over the breadth limit (1)
- `GatedLeafService.read` — 3 direct callees, limit 2 (…/gated-leaf.ts)
```

- **The findings are the judged project's own.** A check traces its project with
  its Nx dependencies but judges only what that project owns. A dependency's
  breach is that dependency's own check's business.
- **The exit code is the verdict and nothing else.** A check writes no
  destination.
- **The summary's `Deepest stack` is not the number the verdict used.** A
  scoped run's counts cover the whole trace, dependency closure included. Take
  the number a verdict gives, never a summary line or a `🔬 Finished an
analysis` log line.
- **`## Read nothing of its own (0 files)` is a failure about the run**, not
  the code. See [gate-failures.md](../failure-modes/gate-failures.md).

To understand a project, read its whole report (summary, per-project `Projects`
index, `Depth headroom`). `--configuration=write` prints it and also rewrites
the committed reports; `npx @callidescope/cli measure --config callidescope.config.ts
-d <project directory>` without `--write` prints it and changes nothing.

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
