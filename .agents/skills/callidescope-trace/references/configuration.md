# Telling callidescope what to do

Two surfaces are read together on every run: the flags, and the
`callidescope.config.ts` they layer over. Neither is complete alone: `--check`
names a limit the configuration must have set, and a file destination is only
written when a flag asks for it. Run `callidescope --help` for the exact flag
list.

## Two independent decisions

`--check` (a comma-separated set) decides what the run fails on; `--write`
plus the configured destinations decides what it rewrites. A run with neither
`--write` nor `--check reports` reads and rewrites no destination: it traces,
prints, and exits, so a bare run is safe in anyone's checkout.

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
matching optional limit. An empty or unrecognized value is refused.

### Why `depth` and `reports` belong on opposite sides of a pull request

**Depth is the gate.** A stack got longer in this change, and this change
fixes it. It reads source and needs no build, so it is cheap enough for every
pull request or commit hook:

```bash
npx callidescope --config callidescope.config.ts --check depth
```

**In an Nx workspace, prefer the per-project `gate` target** from the
`@callidescope/nx` plugin (it also infers `trace`, `depth`, `breadth`). A gate
traces its project with its Nx dependencies and fails only on findings that
project owns, so `nx affected --target=gate` judges what a change touched.

**Staleness is not a gate.** A report goes stale whenever the graph moves, so
gating on it fails pull requests for drift they did not cause. Publish on the
default branch:

```bash
npx callidescope --config callidescope.config.ts --write
```

`--write --check reports` is refused: a report cannot be stale in the run that
wrote it. Name the gate directly, not through an aggregate that might forward
`--configuration=write` from a branch.

### `--directories`, and why a run is slow without it

Naming directories turns a whole-workspace analysis into a seconds-long check;
programs are built for them plus every project they transitively import:

```bash
npx callidescope --config callidescope.config.ts -d packages/foo,packages/bar --check depth
```

Omitted, it walks the working directory for every tsconfig at
`projectTsconfigPath`. The same list can be `directories` in the workspace
file. Callers outside the closure do not exist to a narrowed `breadth` lookup,
so for a rename trace wide enough to contain every consumer.

Prompts need an attached terminal; in a script or CI job a missing
`--addresses` is refused (non-zero) and a missing `--format` becomes `markdown`.

## The workspace configuration file

A `.ts` (preferred), `.mts`, `.cts`, `.js`, `.mjs`, `.cjs`, `.json`, or
`.jsonc` file, pointed at by `--config`:

```ts
import { type CallidescopeConfiguration } from "@callidescope/configuration";

export default {
  limits: { maximumCallableDepth: 6 },
  projectConfigurationPath: "configuration/callidescope.config.ts",
  projectTsconfigPath: "tsconfig.json",
} satisfies CallidescopeConfiguration;
```

Top-level keys: `directories`, `entryPoints`, `exclude`, `excludeCallees`,
`excludeFrom`, `limits`, `write`, `projectConfigurationPath`, and
`projectTsconfigPath` (the last two are workspace-only and match the Nx
plugin's options). The file also exports `projectDefaults` for project files to
spread. Retired names (`ignoreCallees`, `output`) and unknown `limits` names
are refused, not ignored.

### `limits`

| Limit                    | Default  | Meaning                                             |
| ------------------------ | -------- | --------------------------------------------------- |
| `maximumCallableDepth`   | `6`      | Frames a call stack may hold, entry point inclusive |
| `maximumCallableBreadth` | **none** | Callables one callable may call directly            |

The four optional React limits (`maximumComponentDepth`,
`maximumComponentBreadth`, `maximumDomDepth`, `maximumDomBreadth`) have no
default, and command-line overrides cannot supply an unset one.

**Breadth has no default, on purpose.** Until something picks a number, breadth
is reported without being gated, and `--check breadth` is refused rather than
falling back to an unbounded limit that looks like passing. It takes a
**project's own** number; a workspace number alone gates nothing.

**Pick a first depth limit** by running once with no gate and setting it at the
shape you want, not at today's worst (that gates nothing). **Per project,
boundary-test**: write a candidate, run that project's gate, then one lower; a
scoped run's summary covers the whole closure, so only a gate's verdict knows
which findings a project owns.

### `entryPoints`

| Option                     | Default                 | Meaning                                                           |
| -------------------------- | ----------------------- | ----------------------------------------------------------------- |
| `addresses`                | none                    | Callables named outright as roots, each `<file>#<qualified-name>` |
| `decorators`               | 13 framework decorators | Decorators whose methods a framework invokes                      |
| `includeExportedFunctions` | `true`                  | Treat every `src/index.ts` export as a root                       |
| `includeOrphans`           | `true`                  | Promote callables nothing in the repository calls                 |
| `includeTests`             | `false`                 | Trace test files too                                              |

**`addresses` states the surface a package means to be measured on**, in the
form frames print (`:<line>` when a name is declared twice):

```ts
entryPoints: {
  addresses: ["packages/foo/src/modules/read/read.service.ts#ReadService.read"],
},
```

Addresses **add** roots. Use them for a package low in the graph: a stack is
filed under the project owning its root, so a package mostly called from above
roots nothing and any limit on it gates nothing. A bad address fails the run.

`decorators` **replaces** the built-in list, so restate the defaults you still
want. A report where nearly everything is an orphan root usually means the
decorators in use are missing.

### Keeping code out of a run

- **`exclude`**: globs, additive to built-in defaults (`node_modules`, `dist`,
  `coverage`, `output`, `.nx`).
- **`excludeFrom`**: gitignore-syntax files, workspace-only. The home for a
  long exclusion list and for deliberately bad fixture packages.
- **`excludeCallees`**: globs on a callable's display name (`Type.member`),
  dropping matching calls from the graph so they count toward neither depth nor
  breadth. For cross-cutting instrumentation such as a logger.

`exclude` and `excludeFrom` drop _files_; `excludeCallees` drops _edges_, and
using the first when you meant the second deletes real findings. An excluded
file is still compiled and calls into it become unfollowable. No `exclude` can
un-project a directory holding a tsconfig at `projectTsconfigPath`.

### `write`

Every destination is optional. A run naming none reports to the console and
exits non-zero on violations, so nothing it writes can go stale.

| Key              | Purpose                                                                        |
| ---------------- | ------------------------------------------------------------------------------ |
| `write.json`     | A machine-readable report at `path`, indented by `indentation`. Workspace-only |
| `write.markdown` | A marker-delimited block spliced into `path`                                   |
| `write.mermaid`  | The same block with the stacks drawn as one flowchart                          |

```ts
write: { markdown: { path: "docs/call-stacks.md" }, mermaid: { path: "docs/call-stacks-diagram.md" } },
```

Markdown and mermaid destinations also take `description`, `heading` (set it
when splicing into a file that already has a title), and `previewCount`
(stacks shown before the rest fold away, three by default). `render` and
`writeBlock` hooks exist for custom output.

## Every traced project has its own complete configuration

Each project (a directory holding a tsconfig at `projectTsconfigPath`) keeps a
file at `projectConfigurationPath`, relative to its root, with no default and
no upward walk. A missing file or a missing field is refused: an absent field
and one set to its default look identical in a diff, and only one was a
decision. The run's own `--config` file is never also read as a project's.

### What a project may set

`entryPoints`, `limits` (both call limits and the React ones), `exclude`, and
`write.markdown` / `write.mermaid`. Anything else is refused by name before
tracing, with the permitted fields listed. `write.json`, `directories`,
`excludeFrom`, and `excludeCallees` are workspace-only: they name what a run
reads or where its own report lands.

Project `exclude` globs and destinations are anchored to the project's root and
cannot reach a sibling. The run's own `exclude` stays underneath, so a project
can leave more out but never put back what the run left out.

### Spread the defaults, then override

```ts
import { projectDefaults } from "../../configuration/callidescope.config.js";

export default {
  ...projectDefaults,
  limits: { maximumCallableBreadth: undefined, maximumCallableDepth: 10 },
};
```

- **Name both limits.** `maximumCallableBreadth: undefined` states that the
  project gates depth and not breadth, which an absent field cannot say.
- **Spread `projectDefaults`, never the workspace's default export**; the
  latter carries workspace-only fields and earns a refusal.
- **Nothing is resolved across two files**; the workspace number is a default,
  not a ceiling.
- **`entryPoints` is replaced whole.** To keep the workspace's decorator list
  alongside your own `addresses`, spread `...projectDefaults.entryPoints`.

### Reading the whole set back

```bash
npx callidescope limits --config callidescope.config.ts
```

A table of `Project`, `Limit`, `Value`, `Declared in`; `none` means nothing
declares that limit. It resolves configuration without tracing, so it is fast.

## After changing any of this

A configuration change usually moves the numbers and stales every committed
report. Re-run `--write` in the same change, linting first. If a run is refused
or a report reads stale, see [failures.md](failures.md).
