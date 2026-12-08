# Acting on a callidescope failure

Read which failure occurred first; most of the work is that.

| The run said                              | It is                                                                                |
| ----------------------------------------- | ------------------------------------------------------------------------------------ |
| `🚨 [DEPTH n > limit]`                    | A **finding** about the code. Fix the layering                                       |
| A breadth row over the limit              | A **finding**. Split the callable                                                    |
| A React metric over its limit             | A **finding**. Refactor that tree                                                    |
| `🔬 Found stale reports`                  | **Drift**. Re-run `--write`                                                          |
| `## Read nothing of its own (0 files)`    | A gate judged a project whose files it never read; its verdict means nothing         |
| `🔬 Rejected a project it could not read` | A project's tsconfig is missing at `projectTsconfigPath` or did not parse            |
| `🔬 Traced nothing`                       | The run saw no code at all                                                           |
| `🔬 Rejected the command line`            | A mistake in the flags                                                               |
| `🔬 Rejected a project configuration`     | A project's own configuration is missing, incomplete, or sets a workspace-only field |

The bottom five mean the run never produced a verdict on the code. None writes
a destination, so the checkout is unchanged, and no finding (or absence of
one) from such a run should be believed.

**Never raise a limit, add an exclusion, or relax a rule to make a failure
go away.** A failed gate is a finding.

## A depth gate that failed

A stack ran deeper than `limits.maximumCallableDepth`. The change that made it
longer is the change that fixes it.

A gate is about **one project**: a stack is charged to the project owning its
root, and a dependency's breach belongs to that dependency's own gate. The fix
goes in that project's code, or (rarely) that project's own
`callidescope.config.ts`. `callidescope limits --config callidescope.config.ts`
says which file a number is written in.

Read the printed stack, especially the one-line summaries:

- **Every frame says something different.** The layering is real. Question
  whether every stage is needed, but expect a design decision, not a trim.
- **Several frames say roughly the same thing.** They are forwarding layers
  that only pass arguments along. **Collapse them.** This is the common case,
  and exactly what the tool surfaces.

**Raising `maximumCallableDepth` is not a fix.** The gate stops gating and every
later stack gets a free pass to the new number. If a limit is genuinely wrong,
change it as its own decision with the reasoning written down, never as what
unblocks a pull request. Raising one project's limit is the same mistake in
miniature.

### The summary's depth is not the project's depth

A `🔬 Finished an analysis` line reports `maximumDepthTraced` over the whole
dependency-widened trace, often several frames deeper than anything the judged
project owns. Do not set a limit from it. **Boundary-test instead**: write a
candidate, run the gate, run it one lower, and let the failure name the real
number. A limit worth having passes at the number written and fails one below.

### `≥ n` rather than `n`

A floor, not a measurement: something on the path could not be followed (a
callback through a parameter, `target[key]()`, a structural expansion dropped
for exceeding the candidate cap). It is not a defect, and `≥ 10` against a
limit of 6 is a genuine failure.

### A stack headed `orphan-root`

Nothing in the repository calls the root. Decide whether it is dead code
(delete it) or a missing entry-point rule, most often a framework decorator
absent from `entryPoints.decorators`. A stack under a root a framework really
invokes is a finding.

### `Stacks through recursion` above zero

A cycle, collapsed before measuring. The depth is a floor, and the collapsing
is what keeps numbers stable. Do not "fix" the recursion because callidescope
mentioned it.

## A breadth gate that failed

A callable calls more callables directly than `limits.maximumCallableBreadth`.
Breadth has no default, so this only happens in a project whose own file chose
a number. **Split the callable along the responsibilities its callees already
group into**; do not inline. Run `breadth` against its address to see callees
and callers side by side before choosing the seam.

## A React gate that failed

The static JSX tree under an `entryPoints.addresses` root exceeded
`maximumComponentDepth`, `maximumComponentBreadth`, `maximumDomDepth`, or
`maximumDomBreadth`. Read the metric and JSX frames, then refactor that tree.
`callidescope limits --config <path>` shows each project's effective React
limits. A printed `≥ n` is a lower bound: vendored components are opaque
leaves, and `children` that cannot be located can also truncate the measurement.

## A gate that read nothing of its own

```text
## Read nothing of its own (0 files)

This run judged a project whose own code it never read:
- `packages/thing`
```

The dependencies were read, so this is narrower than `Traced nothing`. A gate
fails on it because a green verdict would only mean it never looked; a `trace`
prints it and passes. Check, in order:

1. **An `exclude` that over-matched.** A project's own `exclude` globs are
   anchored to its root, so a workspace-relative glob matches nothing and a
   broad one matches everything. Check the run's `exclude` and `excludeFrom`
   for a pattern covering the whole project too.
2. **A project that no longer holds sources its tsconfig includes**, such as a
   moved or emptied source root.

Do not silence it by dropping the gate. A project the workspace configuration
excludes is denied a gate deliberately and never reaches this message.

## A stale report

A configured destination no longer holds what a fresh run would write. The run
names every drifted file.

**Re-run `--write`. That is the entire fix.**

```bash
npx callidescope --config callidescope.config.ts --write
```

- It is not a defect: the graph moves with the code.
- It is not something to hand-edit: the next `--write` replaces the block
  between its markers wholesale.
- It is not a reason to add `--check reports` to the pull request gate.

**Lint before regenerating, never after.** Frames carry `file:line`, and a
formatter that sorts members moves every line after it.

## A rejected command line

Nothing was traced. The message lists every reason; the usual ones:

- **`--config` is missing.** Every command that loads a configuration needs it.
- **`--check` has no value, or an unrecognized one.** An empty set is refused
  because `--check "$GATES"` with the variable unset would otherwise pass
  forever. Accepted values are listed in the message.
- **`--write` combined with `--check reports`.** A report cannot be stale in
  the run that wrote it. Run them separately.
- **A destination flag with no verb.** `--json`, `--markdown`, and `--mermaid`
  say where a report goes; add `--write` or `--check reports`.
- **A flag overriding something nobody declared.** Destination and limit flags
  only change a declared value. Declare the `write.*` or limit in the
  configuration first, then override it.
- **`--format` with an unknown value.** It takes `markdown`, `mermaid`, or
  `json`.
- **`depth` or `breadth` with no address.** At a terminal outside CI they
  prompt; in a script or CI job a missing address is a rejection.

## A refused project configuration

The file at `projectConfigurationPath` under a traced project's root was
missing or refused. Nothing was printed or written. `limits` prints the same
failures under the same headline.

**No file at all.** Every traced project needs one. Add it at the configured
path, spreading `projectDefaults` and overriding what it means to:

```ts
import { projectDefaults } from "../../configuration/callidescope.config.js";

export default { ...projectDefaults };
```

The import path is illustrative; write it relative to the project. A file
overriding nothing still states that the project takes every default.

**Unreadable or incomplete.** `Failed to read the callidescope configuration
for <project> at <path>: <reason>`. The schema names the field: a missing
`entryPoints`, `exclude`, `limits`, or `write` member, a limit that is not a
positive integer, a non-string address. Every field is required, so spread
`projectDefaults` first.

**A field only the workspace may set.** `<project> sets <field>, which only the
workspace configuration may set.` Either the project spread the workspace's
default export (spread `projectDefaults` instead), or the field is genuinely
workspace-level (`directories`, `excludeFrom`, `excludeCallees`, `write.json`)
and has no per-project form.

**A declared address that is unresolved, ambiguous, or malformed.**

- _Resolves to nothing_: the callable was renamed, moved, or excluded. Correct
  or delete the address. **Do not silence it**: a rename that silently dropped
  a declared root would loosen a gate in a commit nobody checks. If the address
  is right but outside what the run traced, the scope is the problem.
- _Matches more than one declaration_: the message lists candidates as
  addresses; copy one (`<address>:<line>`). Two declarations on one line
  cannot be told apart that way; rename one or name another callable.
- _Malformed_: usually a bare path, a bare name, or a path separator where
  `#` belongs. The form is `src/foo.service.ts#FooService.bar`, optionally
  `:<line>`.

All unresolved addresses are collected before refusing, so fix them as a set.

**A misspelled key** fails as unrecognized rather than being kept. If a limit
still seems ignored after the schema passed, ask what it resolved to:

```bash
npx callidescope limits --config callidescope.config.ts
```

A project's `exclude` goes quiet when written workspace-relative: globs are
anchored to the project root, so write `src/generated/**`, not
`packages/thing/src/generated/**`. Noise spanning projects belongs in the
run's own `exclude`.

## A project it could not read

A project's tsconfig is missing or did not parse, and the run stopped, so a
partial graph never publishes depths measured through a workspace missing a
project. The message carries the path and the compiler's diagnostic.

- **Broken by accident**: fix it.
- **Broken on purpose** (a committed fixture): exclude the project by adding
  its directory to an `excludeFrom` file or an `exclude` glob. Exclusions apply
  before the tsconfig is opened; excluding the project's files does not.

## A run that traced nothing

The run failed on its own emptiness; it is never a clean result.

1. **Is the code excluded?** `exclude` is additive to built-in defaults, and
   `excludeFrom` files are easy to forget.
2. **Is `--directories` pointed correctly?** It takes paths holding a tsconfig
   at `projectTsconfigPath`, not project names.

A run that traced real code and found no stacks is the normal clean outcome.

## Whose problem a finding is

A depth or breadth row is about the code, so the fix belongs in the code. Turn
to configuration only when the measurement itself is wrong (a missing
entry-point rule, a cross-cutting logger inflating numbers); see
[configuration.md](configuration.md).
