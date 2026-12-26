# Gate failures: findings about the code

A depth, breadth, or React gate that failed, and a gate that read nothing.

## A depth gate that failed

A stack ran deeper than `limits.maximumCallableDepth`. The change that made it
longer is the change that fixes it.

A gate is about **one project**: a stack is charged to the project owning its
root, and a dependency's breach belongs to that dependency's own gate. The fix
goes in that project's code, or (rarely) that project's own
`callidescope.config.ts`. `npx @callidescope/cli limits --config callidescope.config.ts`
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
and callers side by side before choosing the seam. Breadth only descends, and
narrowing a callable adds frames, so depth may rise in the same commit: raise
that project's depth number there, never its breadth.

**That allowance stops at the project itself.** A helper split out of a shared
package adds a frame to every consumer's stacks, so after
changing one, run the gates of every project that depends on it, not only the
package's own. When a consumer breaches, remove the added frame in the package; never raise the consumer's
limit.

## A React gate that failed

The static JSX tree under an `entryPoints.addresses` root exceeded
`maximumComponentDepth`, `maximumComponentBreadth`, `maximumDomDepth`, or
`maximumDomBreadth`. Read the metric and JSX frames, then refactor that tree.
`npx @callidescope/cli limits --config <path>` shows each project's effective React
limits. A printed `≥ n` is a lower bound: vendored components are opaque
leaves, and `children` that cannot be located can also truncate the measurement.

## A gate that read nothing of its own

```text
## Read nothing of its own (0 files)

This run judged a project whose own code it never read:
- `packages/thing`
```

The dependencies were read, so this is narrower than `Traced nothing`. A check
fails on it because a green verdict would only mean it never looked; the Nx
target's `write` configuration prints it and passes. Check, in order:

1. **An `exclude` that over-matched.** A project's own `exclude` globs are
   anchored to its root, so a workspace-relative glob matches nothing and a
   broad one matches everything. Check the run's `exclude` and `excludeFrom`
   for a pattern covering the whole project too.
2. **A project that no longer holds sources its tsconfig includes**, such as a
   moved or emptied source root.

Do not silence it by dropping the gate. A project the workspace configuration
excludes has no `callidescope-measure` target, deliberately, and never reaches
this message.
