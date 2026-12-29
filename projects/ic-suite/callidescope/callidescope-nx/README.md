# 🔬 Callidescope Nx

[![npm](https://img.shields.io/npm/v/@callidescope/nx?logo=npm&label=npm)](https://www.npmjs.com/package/@callidescope/nx)

**An Nx plugin that traces call stacks and React trees per project, following the Nx dependency graph.**

Canonical documentation for tracing, configuration, call-stack and React metrics, and report formats is in the
[`@callidescope/cli` README](https://github.com/Organizzolini/codebase/tree/main/projects/ic-suite/callidescope/callidescope-cli#readme).
`@callidescope/cli` is Nx-free on purpose: it takes `--directories`, each one a path holding a tsconfig at the configured `projectTsconfigPath`, so it
works in any TypeScript workspace whether or not Nx is anywhere near it. This
package is the one place in the toolchain that knows Nx exists, and the only
one that depends on `@nx/devkit`.

It adds two things the core CLI cannot know about:

- **A target on every project**, so the workspace's task runner does the
  selecting — `nx affected`, `--projects=tag:…`, caching, and all.
- **Dependency-aware scope**, so a run over one project is scoped to everything
  that project depends on rather than to the project alone.

## Install

```bash
npm install --save-dev @callidescope/nx @nx/devkit@<version of nx>
```

It needs Nx 23 (23.2.0 or later) or 24, with `@nx/devkit` at the version of
your `nx`, and TypeScript 5 (5.0.2 or later) or 6 (6.0.2 or later).
Nx 24 itself needs TypeScript 5.9 or later in its newest releases.
TypeScript 7 does not work: its package has no JavaScript compiler API.

Register it in `nx.json`:

```json
{
  "plugins": [
    {
      "plugin": "@callidescope/nx",
      "options": {
        "configurationPath": "callidescope.config.ts",
        "projectConfigurationPath": "callidescope.config.ts",
        "projectTsconfigPath": "tsconfig.json"
      }
    }
  ]
}
```

The file at `configurationPath` must exist. In a new workspace this is enough:

```ts
export const projectDefaults = {
  entryPoints: {
    addresses: [],
    decorators: [],
    includeExports: true,
    includeOrphans: true,
    includeTests: false,
  },
  exclude: [],
  limits: { maximumCallableBreadth: undefined, maximumCallableDepth: 6 },
  write: { markdown: undefined, mermaid: undefined },
};

export default {
  projectConfigurationPath: "callidescope.config.ts",
  projectTsconfigPath: "tsconfig.json",
};
```

Each traced project needs a file of its own at `projectConfigurationPath`, such
as this one in `packages/foo`:

```ts
import { projectDefaults } from "../../callidescope.config.ts";

export default { ...projectDefaults };
```

| Option                     | Meaning                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `configurationPath`        | Required. Where the workspace callidescope configuration lives, relative to the workspace root (the plugin and every executor resolve it there). Nothing is searched for: a registration that omits it is refused, naming this option. The refusal is decided by `@callidescope/input`, which every surface shares                                                                                                                                                                        |
| `inputs`                   | Extra cache inputs for every inferred target, in Nx's syntax. Empty when omitted. A workspace running the plugin from source names its sources here, so a change to the tool misses the cache                                                                                                                                                                                                                                                                                             |
| `projectConfigurationPath` | Required. Where each project keeps its own callidescope configuration, relative to the project root. Nothing is searched for: a registration that omits it is refused, naming this option. It must equal the `projectConfigurationPath` the workspace configuration sets, and the plugin refuses a registration that disagrees. The plugin names it in the measure target's cache inputs, and Nx fixes `createNodes`'s glob (`**/{project.json,package.json}`) before it reads any option |
| `projectTsconfigPath`      | Required. Where each project keeps its TypeScript configuration, relative to the project root, such as `tsconfig.json` or `configuration/tsconfig.json`. Nothing is searched for: a registration that omits it is refused, naming this option. It must equal the `projectTsconfigPath` the workspace configuration sets, and the plugin refuses a registration that disagrees. A project holding no file there gets no targets                                                            |
| `sourceInput`              | Named input each target hashes for a project and, as `^`, its dependencies. `default` when omitted. Name one that holds only the files the trace reads, so a test or a document never invalidates a verdict                                                                                                                                                                                                                                                                               |
| `measureTargetName`        | Name of the inferred measure target. `callidescope-measure` when omitted                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `compareTargetName`        | Name of the inferred compare target. `callidescope-compare` when omitted                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `depthTargetName`          | Name of the inferred depth target. `callidescope-depth` when omitted                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `breadthTargetName`        | Name of the inferred breadth target. `callidescope-breadth` when omitted                                                                                                                                                                                                                                                                                                                                                                                                                  |

All inferred targets default to `callidescope-*` names to avoid generic task
labels in Nx lists. Rename any of them from the registration if a workspace
already uses one. The former `traceTargetName` and `gateTargetName` are refused,
naming `measureTargetName`.

## Usage

Targets are inferred onto every Nx project holding a tsconfig at `projectTsconfigPath`,
whether a `project.json` or a `package.json` declares it, so selection is Nx's job rather than a flag of this package's own:

```bash
nx run <project>:callidescope-measure                      # one project, with its dependencies
nx run-many -t callidescope-measure --projects=tag:<tag>   # a category
nx affected -t callidescope-measure                        # only what changed
nx run <project>:callidescope-compare                      # one project, since main
```

```bash
nx run <project>:callidescope-depth --addresses="packages/foo/src/foo.service.ts#FooService.bar"
nx run <project>:callidescope-breadth --addresses="packages/foo/src/foo.service.ts#FooService.bar"

# Several at once, which is what a rename spanning a handful of them needs
nx run <project>:callidescope-depth --addresses="packages/a/src/a.service.ts#A.b,packages/c/src/c.service.ts#C.d"
```

| Target                 | Answers                                                                                  |
| ---------------------- | ---------------------------------------------------------------------------------------- |
| `callidescope-measure` | `check`: whether the project broke its limits. `write`: its reports, written             |
| `callidescope-compare` | How the project's call stacks changed since a base ref                                   |
| `callidescope-depth`   | Every stack above and below each callable — callers up to a root, callees down to a leaf |
| `callidescope-breadth` | Each callable's direct callers and callees, side by side                                 |

`depth` and `breadth` take the same `<file>#<qualified-name>` addresses the
`callidescope` command does — the form every printed stack already uses — and
the same comma-separated `--addresses` flag it takes them through. Through the
plugin they resolve against the project and its dependencies rather than the
whole workspace, which is both faster and the set the addresses belong to.

**Every address must resolve, or the task prints nothing.** A report covering
only the addresses that were understood, under a task Nx recorded as
successful, is worse than a failed one; each unmatched address is named and
the task fails. Under `--format=json` the report is always an array, whatever
the address count, matching what the command line prints.

Unlike the command line, a missing `--addresses` is **refused rather than
prompted for**: a task runner has nobody to ask.

### `measure`

`check`, the default, is the one a pipeline is meant to read an exit code from,
and prints nothing but its findings: the stacks and callables that decided the
verdict. `nx affected -t callidescope-measure --configuration=check` therefore
judges a branch by the projects it changed, and the task that fails is named
after the project that regressed. Tasks Nx batches share one trace, and each
gets the verdict it would get alone.

`write` prints every stack of the project, writes the reports the project's own
configuration declares, which are that configuration's outputs, and fails over the same
limits. It writes no dependency's report. A `check`
declares no outputs, so a cached one restores nothing over a newer report, and
the report files are among the target's hashed inputs.

**Never make `callidescope-measure` a dependency of an aggregator** that has a
`write` configuration. Nx forwards a configuration down `dependsOn`, so
`aggregator --configuration=write` would publish reports from a branch.

**A dependency's breach is that dependency's task's business.** The trace
reaches into the projects a project depends on, because a stack that stops at a
package boundary measures the wrong thing — but the verdict covers only the
projects the task was scoped to. Nothing escapes a verdict, because
`nx affected` selects a changed dependency too and its own task names it.

### `compare`

It takes `base`, `head`, `output`, and `maximumCharacters`, as `callidescope
compare` does, and prints what that command prints for the same project. It is
never cached and passes whatever changed. `base` defaults to
`defaultBase` in `nx.json`, else origin's default branch, else `main`. A local branch of the name wins over
origin's, even one behind it: `"defaultBase": "origin/main"` or `--base` avoids
a stale one.

```bash
nx run <project>:callidescope-compare --base=origin/main --output=comparison.md
```

### The workspace's own project

The project holding the workspace configuration — the deepest one whose root
contains `configurationPath`, the workspace root's included —
stands for the whole workspace in two ways. A path that names no file fails the
graph, naming the path.

A configuration outside every project, with no `project.json` or workspace
`package.json` in its folder or above, leaves every project its own targets and
infers none for the workspace. For those, add a `project.json` beside the file,
or run `@callidescope/cli`.

| Run on that project          | Covers                                                                        |
| ---------------------------- | ----------------------------------------------------------------------------- |
| `callidescope-measure:check` | That project alone; every project where no Nx project is checked              |
| `callidescope-measure:write` | Every project's reports, and the workspace's report, diagram, and JSON        |
| `callidescope-compare`       | Every project the branch affects or deletes, in one run; says so when none is |

The workspace root is compared on each side of the branch that traces it, so code
that moves from a single root project into packages reads as moved.
A root not traced now is compared only when the branch could have changed that: it
adds or deletes a file at a `projectTsconfigPath` or at the root's own
`projectConfigurationPath`, or edits the workspace configuration or an
`excludeFrom` file. A root still excluded needs one of those edits.

Its projects come from the checked-out files, so it refuses a `--head` that is
not the checked-out commit, before measuring anything: check that commit out and
run it again. A comparison of one project takes any `--head`.

A large workspace may need a bigger heap than Node's default for a `write` or a
`check` that covers all of it: set `NODE_OPTIONS=--max-old-space-size=7168`.

To write reports, run one or the other, never both at once. The workspace's
`write` already writes every project's, so `run-many` over every project would
write each twice, side by side:

```bash
nx run <workspace project>:callidescope-measure:write                         # everything
nx run-many -t callidescope-measure -c write --exclude=<workspace project>   # projects' own alone
```

Its `measure` is never cached, since that `write` reads every project.

Naming projects narrows it back: `--projects=<name>` makes `write` write those
projects' reports alone, and `--projectDirectory=<root>` makes `compare` compare
that one, itself included. A change to `nx.json`, the workspace configuration,
or the lockfile may make Nx call every project affected.

**Depth is gated always, breadth and React metrics wherever a limit exists.**
Not two modes to be selected between: `maximumCallableDepth` has a default, so every
project has a number and is judged by it, while `maximumCallableBreadth` has none at any
level — so a project that declared no breadth limit is judged against
`Infinity` and can produce no breadth finding at all. Component and DOM depth
and breadth remain separate metrics; each configured `limits` threshold
is enforced by the same check, and no React result is produced for an
unset threshold.

**A check that opened none of the judged project's own files fails.** A project
reporting zero files of its own is not a clean project — it is a project
nothing looked at, and a green task there would say the opposite with nothing
in the output to correct it. The `callidescope` command fails the same case for
the same reason.

**`write` prints that same block and passes on it** — the one rule the two
configurations act on differently.

**Asked per judged project, not of the whole run**, because narrowing the
verdict made those two different questions. A project with dependencies has a
non-empty run whatever became of its own sources, so an `exclude` that
over-matches — which a project's own configuration may write — leaves
it owning no report content, owning no finding, and passing green over code
nothing read. A project given `{"exclude": ["**"]}` of its own traces its
dependency's callables and contributes none, which is a green check on the
run-wide question and a red one on this. The projects that went unread are named back, since `--projects` may
judge several.

**Files rather than callables**, which is the weaker question and the right
one. A project can hold files that declare no callable at all — one whose
tsconfig names only its own configuration files and its tests is the
shape — and those files were read, so a verdict
on them is a verdict on something. Asking for a callable fails it for
holding no functions, which is a finding about nothing. The cost, stated
plainly: a project whose sources are excluded while a configuration file of its
own survives counts as read.

Two adjacent cases fail alongside it, each saying what happened rather than
failing mutely: a run that read **nothing at all**, which is what an unread
leaf project looks like, and an Nx selection that resolved to **no directory**.

Its cache key names the project's own file, `{projectRoot}/<projectConfigurationPath>`, alongside the
workspace configuration, so editing one project's limits re-runs that project's
check and no other project's. A dependency's sources are covered by `^default`,
because a run measures its dependencies even though it does not judge them.

It names every file either configuration imports too, and each file the
workspace's `excludeFrom` lists, for all four targets. One the configuration of a
dependency imports from outside that dependency is not followed: name it in the
registration's `inputs`. No target is cached when a file so named is ignored by
git or a `.nxignore`, or is outside the workspace, where Nx sees no change to it;
nor outside a git repository, where nothing says what is ignored, which is
warned about.

An edited configuration, or file it imports, is read again with the Nx daemon
and without it, since Nx runs plugins in a new process for each project graph.
Only JavaScript or JSON it imports, edited within about a second of the last
graph or with `NX_ISOLATE_PLUGINS=false`, can be missed: run `nx reset`.

A project is what **Nx itself** takes for one: a folder with a `project.json`, or
with a `package.json` the workspace's package globs match. Any other manifest,
such as a fixture's, gets no targets and adds no project. At the workspace root
Nx takes a `package.json` for a project only when it has an `nx` key. A project
only another plugin infers, outside the package globs, gets no targets either.
Give such a folder a `project.json`, or the root `"nx": {}` in its `package.json`.

A project with **no tsconfig at `projectTsconfigPath`** gets no targets, unless it
holds the workspace configuration. Nor does a **workspace root above other
projects** with no callidescope configuration of its own, since no run traces it;
a single project at the root gets all four. Holding the workspace configuration,
either has a `measure:check` that says there is nothing to check, as long as
another Nx project is checked. Where none is, that check reads every project the
command would, and fails where the command fails. A project the configuration **excludes** — `exclude` or
`excludeFrom` in the workspace file — gets `depth` and `breadth` alone: its own
code is never traced, so a check there would own no finding at all and report
green for code it never read.

### Why the trace follows dependencies

`nx run <project>:callidescope-measure` traces the project **and
everything it depends on**, resolved transitively from the Nx project graph.

A call stack runs downward — a command calls into the service it was injected
with, which lives in a package it depends on — so a trace that stopped at a
project's own boundary would measure the wrong thing.

**A trace does not stop there without this plugin.**
[`@callidescope/cli`](https://github.com/Organizzolini/codebase/blob/main/projects/ic-suite/callidescope/callidescope-cli/README.md) builds a TypeScript
program for every project the directories it was given transitively import, so
a call into a dependency resolves to a real frame whether or not Nx is
involved: `npx @callidescope/cli measure --config callidescope.config.ts --directories packages/foo` and
`nx run foo:callidescope-measure:write` read the same files.

What the Nx graph decides is which projects the run is **scoped to** rather
than merely reaches. A `check` writes nothing, and a `write` writes the named
projects' reports alone, leaving a dependency's to the run that names it. The graph also names dependencies no import closure
can find — an implicit dependency, or an edge that exists only at run time.

The two sets are not the same. The import closure also reaches a project that
only a file such as a tool's configuration imports, which the manifest has no
reason to mention.

Dependencies, never dependents: a project's dependents call _into_ it and add
no frames below it.

Pass `--withDependencies=false` to scope the run to the selected projects
alone. The closure below them is built either way, so what changes is which
projects the run calls its own — not how far a stack runs.

### Executor options

```bash
nx run <project>:callidescope-measure --tags=<tag>
nx run <project>:callidescope-depth --addresses="packages/foo/src/a.ts#A.b" --projects=foo
```

`measure`, `depth`, and `breadth` take the same scoping options.

| Option             | Meaning                                                                                                                                                                   |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `addresses`        | `depth` and `breadth` only, and required: the callables to look up, comma-separated                                                                                       |
| `projects`         | Nx project names to resolve against, replacing the target's own project                                                                                                   |
| `tags`             | Nx project tags, selecting every project carrying **any** of them                                                                                                         |
| `withDependencies` | Widen along the Nx dependency graph. `true` by default                                                                                                                    |
| `format`           | `markdown`, `mermaid`, or `json`                                                                                                                                          |
| `configuration`    | Required, and written onto every inferred target from the registration's `configurationPath`. A hand-written target must name it itself, or is refused naming this option |

`--projects` and `--tags` union rather than intersect, and a project reached
both ways is still traced once. `--tags` matches **any** of the tags given,
because the tags of one family usually exclude each other on a single project,
so requiring all of them would select nothing.

Prefer Nx's own `--projects=tag:…` on `run-many` for ordinary selection; these
options exist for a target that wants to declare a fixed scope in its
`project.json`.

### Nothing resolves silently to less

A project name the workspace does not have, or a tag no project carries, fails
the task and names the workspace's actual vocabulary. Narrowing the run instead
would let it pass while measuring less than it was asked to — and a report of
what a run did cover cannot show you what it did not.

Every executor prints its report to standard output and logs to standard error.

## As a library

The Nx-graph reading is a NestJS provider, for a host that would rather import
it than run a task:

```ts
import { resolveProjectsService } from "@callidescope/nx";

const projectsService = await resolveProjectsService();
const graph = await projectsService.readProjectGraph();
const names = projectsService.resolveDependencyClosure({
  graph,
  projectNames: ["callidescope-cli"],
});
const directories = projectsService.toDirectories({
  graph,
  projectNames: names,
});
```

`readProjectGraph` is the only method that touches Nx at run time; every
resolution rule takes the graph as an argument, so it can be exercised without
a workspace to build one from.

## Packages

| Package                                                                                                                                    | Role                                                             |
| ------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| [`@callidescope/nx`](https://github.com/Organizzolini/codebase/tree/main/projects/ic-suite/callidescope/callidescope-nx)                   | Nx plugin: per-project targets, resolved through the Nx graph    |
| [`@callidescope/cli`](https://github.com/Organizzolini/codebase/blob/main/projects/ic-suite/callidescope/callidescope-cli/README.md)       | The command line over the same run; this plugin never imports it |
| [`@callidescope/input`](https://github.com/Organizzolini/codebase/blob/main/projects/ic-suite/callidescope/callidescope-input/README.md)   | Reads `callidescope.config.ts` and resolves the limits           |
| [`@callidescope/core`](https://github.com/Organizzolini/codebase/blob/main/projects/ic-suite/callidescope/callidescope-core/README.md)     | Builds the call graph, measures it, and runs the whole trace     |
| [`@callidescope/output`](https://github.com/Organizzolini/codebase/blob/main/projects/ic-suite/callidescope/callidescope-output/README.md) | Renders findings into markdown, mermaid, and JSON                |

## License

MIT, see [LICENSE](https://github.com/Organizzolini/codebase/blob/main/LICENSE).
