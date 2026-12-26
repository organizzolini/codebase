# Flags, checks, and where each belongs

Two surfaces are read together on every run: the flags, and the
`callidescope.config.ts` they layer over. Neither is complete alone: `--check`
names a limit the configuration must have set, and a file destination is only
written when a flag asks for it. Run `npx @callidescope/cli measure --help` for the exact flag
list.

## Two independent decisions

`--check` (a comma-separated set) decides what the run fails on; `--write`
plus the configured destinations decides what it rewrites. A run with neither
`--write` nor `--check reports` reads and rewrites no destination, so a bare
`measure` is safe in anyone's checkout.

**Checking is the default.** A bare `measure` runs every limit check (all but
`reports`), each judging only what has a limit, and exits non-zero on a breach.
`--write` alone judges nothing.

## The flags

`--config` is **required**, never searched for. `-d, --directories` narrows
the run (paths holding a tsconfig at `projectTsconfigPath`). `-a, --addresses`
is `depth`/`breadth` only. `-f, --format` (`markdown`, `mermaid`, `json`)
chooses what prints. `--json`, `-m, --markdown`, `--mermaid` re-path a
**declared** destination and need `--write` or `--check reports`. Every other
configured field has an overriding flag (entry points, `exclude`,
`excludeCallees`, each limit) except `excludeFrom`.

**One precedence rule.** A flag that changes what a run judges or writes may
only **override** a declared value, never supply one; `--check`, `--write`, and
`--format` are command-line only. So `--maximum-callable-breadth` cannot
conjure a limit and `--json` cannot conjure a `write.json`. Complaints are
collected, so two mistakes arrive in one run.

### `--check` takes a set

`depth` fails on a stack deeper than `limits.maximumCallableDepth`; `breadth`
on a callable over `limits.maximumCallableBreadth` direct callees; `reports`
on a destination no longer matching a fresh run; and `component-depth`,
`component-breadth`, `dom-depth`, `dom-breadth` on a rendered tree past the
matching optional limit. A missing, empty, or unrecognized value is refused.

### Why `depth` and `reports` belong on opposite sides of a pull request

**Depth is the gate.** A stack got longer in this change, and this change
fixes it. It reads source and needs no build, so it is cheap enough for every
pull request or commit hook:

```bash
npx @callidescope/cli measure --config callidescope.config.ts --check depth
```

**In an Nx workspace, prefer the per-project `callidescope-measure` target**
from the `@callidescope/nx` plugin (it also infers `callidescope-compare`,
`callidescope-depth`, and `callidescope-breadth`). Its `check` traces its
project with its Nx dependencies and fails only on findings that project owns,
so `nx affected --target=callidescope-measure --configuration=check` judges what
a change touched.

**Staleness is not a gate.** A report goes stale whenever the graph moves, so
gating on it fails pull requests for drift they did not cause. Publish on the
default branch:

```bash
npx @callidescope/cli measure --config callidescope.config.ts --write
```

`--write --check reports` is refused: a report cannot be stale in the run that
wrote it. In Nx, name `callidescope-measure` directly: never make it a
dependency of an aggregate, which would forward `--configuration=write` to it
and publish reports from a branch.

### `--directories`, and why a run is slow without it

Naming directories turns a whole-workspace analysis into a seconds-long check;
programs are built for them plus every project they transitively import:

```bash
npx @callidescope/cli measure --config callidescope.config.ts -d packages/foo,packages/bar --check depth
```

Omitted, it walks the working directory for every tsconfig at
`projectTsconfigPath`. The same list can be `directories` in the workspace
file. Callers outside the closure do not exist to a narrowed `breadth` lookup,
so for a rename trace wide enough to contain every consumer.

Prompts need an attached terminal; in a script or CI job a missing
`--addresses` is refused (non-zero) and a missing `--format` becomes `markdown`.
