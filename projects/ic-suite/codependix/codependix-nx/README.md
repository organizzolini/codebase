# 🕸️🧬 Codependix Nx

[![npm](https://img.shields.io/npm/v/@codependix/nx?logo=npm&label=npm)](https://www.npmjs.com/package/@codependix/nx)

**An Nx plugin that checks codependix boundaries per project, writes its graphs, and compares dependencies between refs.**

Canonical documentation for graph exports, configuration, boundary rules, and
how a finding is charged to a project is in the
[`@codependix/cli` README](https://github.com/Organizzolini/codebase/tree/main/projects/ic-suite/codependix/codependix-cli#readme).
`@codependix/cli` needs no Nx plugin: `--projects` and `--tags` already
narrow a `--check boundaries` run to the projects it judges, from a plain
shell. This package is the one place in the toolchain that depends on
`@nx/devkit`, and it adds what only a task runner can:

- **A gate on every project**, so `nx affected`, `--projects=tag:…`, and the
  task cache do the selecting.
- **A failure named after the project whose boundary broke**, rather than one
  workspace-wide task that fails for all of them.

## Install

```bash
npm install --save-dev @codependix/nx @nx/devkit@<version of nx>
```

It needs Nx 23 (23.2.0 or later) or 24, with `@nx/devkit` at the version of
your `nx`, and TypeScript 5 (5.0.2 or later) or 6 (6.0.2 or later).
Nx 24 itself needs TypeScript 5.9 or later in its newest releases.
TypeScript 7 does not work: its package has no JavaScript compiler API.

It needs Node.js 22.15 or newer in the 22 line, or 24 or newer.

Register it in `nx.json`:

```json
{
  "plugins": [
    {
      "plugin": "@codependix/nx",
      "options": {
        "configurationPath": "codependix.config.ts",
        "measureTargetName": "codependix-measure",
        "projectConfigurationPath": "codependix.config.ts",
        "projectTsconfigPath": "tsconfig.json"
      }
    }
  ]
}
```

The file at `configurationPath` must exist. In a new workspace this is enough:

```ts
export default {
  projectConfigurationPath: "codependix.config.ts",
  projectTsconfigPath: "tsconfig.json",
};
```

| Option                     | Meaning                                                                                                                                                                                                                         |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `configurationPath`        | **Required.** Where the codependix configuration lives. Registering the plugin without it fails inference, naming the option; there is no default path                                                                          |
| `projectConfigurationPath` | **Required.** Where each project's own configuration file sits, relative to its root. Must match the workspace configuration's setting of that name. Omitting it fails inference, naming the option; there is no default path   |
| `projectTsconfigPath`      | **Required.** Where each project's TypeScript configuration sits, relative to its root. Must match the workspace configuration's setting of that name. Omitting it fails inference, naming the option; there is no default path |
| `measureTargetName`        | Name of the inferred measure target. `codependix-measure` when omitted                                                                                                                                                          |
| `compareTargetName`        | Name of the inferred compare target. `codependix-compare` when omitted                                                                                                                                                          |

The executors run `@codependix/core`'s run in the Nx process, so the workspace
installs nothing but this plugin. The run imports each NestJS project's
TypeScript sources itself, decorators and their metadata included, under the
tsconfig at `projectTsconfigPath`, and compiles nothing else in the process.
The batch executor runs its configuration groups sequentially.

## Usage

Two targets are inferred onto every project of the workspace, whether a
`project.json` or a `package.json` declares it, except the workspace root. Any
other `package.json`, such as a fixture's, gets none. The
[workspace's own project](#the-workspaces-own-project) gets both even at the root.

So a project at the root has no target when the workspace configuration sits in
another project, and `nx run-many` does not judge it. The `codependix` command
line does.

| Target               | What it does                                                                                                                                        |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `codependix-measure` | `check`, the default, judges the boundaries (the gate below). `write` publishes the project's own graph files, which the target declares as outputs |
| `codependix-compare` | How the project's dependencies changed since a base ref. Never cached, and passes whatever changed                                                  |

```bash
nx run <project>:codependix-measure                      # one project
nx affected -t codependix-measure                        # only what changed
nx run <project>:codependix-measure:write                # its graph files
nx run <project>:codependix-compare --base=origin/main   # what the branch changed
```

`codependix-measure` holds a `write`, which Nx forwards down `dependsOn`, so
no aggregator may depend on it: run its `check` by name.

### The workspace's own project

The deepest project whose folder holds `configurationPath`, the root's
`project.json` included, stands for the workspace. A path that names no file
fails the graph, naming the path. Its `codependix-measure:write` publishes every
project's graphs and the workspace's, and is never cached; its `check` judges
that project alone. Its `codependix-compare` covers every project the branch
affects, and every one it deleted, moved or renamed, in one run, and says so
when there is none. Affected, not only changed, because a dependent's module
graph can move when a dependency's file does. It refuses a `--head` that is not
checked out, since Nx reads the projects from the checked-out files.

A configuration outside every project, with none that Nx knows in its folder or
above, leaves every project its own targets and
infers none for the workspace: for those, add a `project.json` beside the file,
or run `@codependix/cli`.

### `compare`

The executor runs what `codependix compare --projects <project>` runs and
prints the same report. `--base`, `--head`, `--maximumCharacters`, `--output`
and `--configuration` are the command's options, but `--base` defaults to
`defaultBase` in `nx.json` before the command's own default. A local branch of the name wins over
origin's, even one behind it: `"defaultBase": "origin/main"` or `--base` avoids
a stale one.

### Cached writes

A project's `write` is cached with the same inputs as its `check`, because Nx
caches a target, not one of its configurations. Those inputs cover the project
and its dependencies. A graph that also lists dependents, such as the Nx
neighborhood, can change without them: publish from the workspace's project,
which is never cached.

Neither is cached when a configuration the project's targets read, or a file it
imports, is ignored by git or a `.nxignore`, or is outside the workspace, where
Nx sees no change to it; nor outside a git repository, where nothing says what
is ignored, which is warned about.

An edited configuration, or file it imports, is read again with the Nx daemon
and without it, since Nx runs plugins in a new process for each project graph.
Only JavaScript or JSON it imports, edited within about a second of the last
graph or with `NX_ISOLATE_PLUGINS=false`, can be missed: run `nx reset`.

### The gate

Each gate opens a NestJS application context over `@codependix/core`'s run
module, runs the equivalent of `codependix measure --check boundaries --projects
<project> --config <configuration>` from the workspace root, and closes the
context afterwards, a failed run included. No child process is spawned and
`@codependix/cli` is never loaded. The run's findings come back as values, not
parsed output, and the task passes only when none is charged to its project.

A project with no graph at a level passes that level's rules, and its gate says
so: `Judged nothing at python, where there is no graph for orders.` When no
project of the workspace has one, every gate fails, since the rules would
otherwise never be judged. That looks beyond a gate's own cache inputs, so a
cached pass can outlive the last project that had such a graph: `nx reset`, or
an edit to the project or the configuration, judges it again.

**A dependency's broken boundary is that dependency's gate's business.** The
graphs are built over the project and everything it depends on, so a cycle
reaching into a dependency is still seen — but only a finding charged to the
project fails its gate. One charged to a dependency is printed as a note, and
fails the dependency's own gate instead.

The target is cached. Its inputs are the project's own sources and its
dependencies' (`default`, `^default`), the workspace configuration the rules
live in, the project's own configuration file at `projectConfigurationPath`,
every file either imports, its tsconfig at `projectTsconfigPath`, and the codependix run
itself — because no judged project depends on the code that decides its
verdict, a change to that code would otherwise replay every cached pass:

- When `@codependix/core` is a package of the same workspace, two
  `{workspaceRoot}` inputs for it and for every workspace package it reaches
  through `workspace:` dependencies: `<package>/package.json` and
  `<package>/src/**/!(*.test.*|*.spec.*)` — the sources without their tests,
  so a test-only edit to the run invalidates no gate beyond that
  package's own and its dependents'. File globs
  rather than `{ "input", "projects" }` inputs, because Nx's affected
  computation follows `{workspaceRoot}` globs and ignores the latter — so a
  branch that changes the run's sources selects every gate, and one
  that changes only its tests does not. The tests are excluded inside the
  glob rather than by a `!`-prefixed input, which the affected computation
  ignores.
- When it is installed from a registry, an `externalDependencies` input naming
  it and the `@codependix/*` packages it depends on, so a version bump
  invalidates the cache. Nx hashes an external dependency together with
  everything it depends on, so the `@codependix/*` packages beneath those are
  covered too.
- In either case, `{workspaceRoot}/tsconfig.json` and every tsconfig it
  `extends`. A project's own tsconfig, which decides how its imports resolve
  and how its NestJS modules compile, usually shares those bases and is
  hashed with the project. Inference follows the chain much as TypeScript resolves it — a string
  or an array, through every level, comments and trailing commas allowed,
  `.json` appended to a path naming no file, and a bare package name taken
  to its `tsconfig.json` or its `exports` (not to a `tsconfig` field in its
  manifest, which is rare):
  - A base in the workspace, by relative path or through a package of the
    same workspace, is another `{workspaceRoot}` input. So is one that is
    missing or cannot be parsed — the edit that fixes it invalidates the
    gate — though what it would extend cannot be followed, and Nx's logger
    warns naming it.
  - A base an installed package provides, such as `@tsconfig/node24` —
    named by package or by a path into `node_modules` — is named in an
    `externalDependencies` input, so a version bump invalidates the cache,
    but only when the root `package.json` declares the package from a
    registry. Nx fails every task whose `externalDependencies` names a
    package missing from its graph, so one declared only by another package,
    or through `workspace:`, `file:`, `link:`, or `portal:`, is skipped with
    a warning instead: declare it in the root `package.json` to have it
    hashed.
  - A base outside the workspace, or a package base that resolves to no file,
    cannot be named by any input, and is skipped with a warning.

  A base that only projects' own tsconfigs extend is not followed: add that
  file to the target's inputs yourself. Nor does a gitignored base, such as a generated framework tsconfig, invalidate
  anything: it is named, but Nx's file map leaves ignored files out.

Each workspace package is resolved on its own, through its entry rather than
its manifest, so one that cannot be resolved costs only its own inputs: Nx's
logger warns naming it, and every other package keeps its inputs. If the
run itself cannot be resolved while the graph is built, the tool
inputs are left out and the warning names it — never failing the graph. The
tsconfig chain is resolved apart from the run, so either failing
keeps the other's inputs.

**A cached gate whose `projects` or `tags` select anything other than its own
project is refused.** Its inputs cover its own project and that project's
dependencies, not the projects such a run judges, so Nx could replay a pass
after an edit to the very project that now fails. Nx fixes `cache` per target,
so a target that sets `projects` or `tags` must also set `cache: false`; the
executor throws a message saying so, whether the selection came from the
command line, the target's options, or a configuration. A gate judging only
its own project — including one whose `projects` names exactly that project —
stays cached.

### Executor options

A selection other than the target's own project needs a `cache: false` target,
such as the one of the workspace's own project:

```bash
nx run <workspace project>:codependix-measure --projects=orders,billing
nx run <workspace project>:codependix-measure --tags=<tag> --dependencies=false
```

| Option          | Meaning                                                                                                                 |
| --------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `projects`      | Nx project names to judge, replacing the target's own project                                                           |
| `tags`          | Nx project tags, judging every project carrying **any** of them                                                         |
| `dependencies`  | Build over the judged projects' Nx dependency closure. `true` by default; `false` builds over the judged projects alone |
| `write`         | Publish the graph files in place of judging. Set by the `write` configuration                                           |
| `configuration` | Required. The workspace configuration file, which the plugin sets                                                       |

The plugin sets `configuration` to the `configurationPath` its registration
gives, so a workspace may register it more than once, each with target names and
rules of its own. A target written by hand must set it: none is assumed. It is
not Nx's own `--configuration` flag, which selects a target configuration such
as `check` or `write`.

Every executor prints its report to standard output and logs to standard error.

## Packages

| Package                                                                                                                                    | Role                                                                                                                      |
| ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| [`@codependix/nx`](https://github.com/Organizzolini/codebase/tree/main/projects/ic-suite/codependix/codependix-nx)                         | Nx plugin: per-project `measure` and `compare` targets                                                                    |
| [`@codependix/core`](https://github.com/Organizzolini/codebase/blob/main/projects/ic-suite/codependix/codependix-core/README.md)           | Runs the analysis: builds each level's graph, judges it against the declared rules, and charges each finding to a project |
| [`@codependix/input`](https://github.com/Organizzolini/codebase/blob/main/projects/ic-suite/codependix/codependix-input/README.md)         | Reads `codependix.config.ts` and resolves per-project export destinations and boundary rules                              |
| [`@codependix/interface`](https://github.com/Organizzolini/codebase/blob/main/projects/ic-suite/codependix/codependix-interface/README.md) | The command-line options the run takes                                                                                    |
| [`@codependix/output`](https://github.com/Organizzolini/codebase/blob/main/projects/ic-suite/codependix/codependix-output/README.md)       | Renders findings and reports the boundary outcome                                                                         |

## License

MIT, see [LICENSE](https://github.com/Organizzolini/codebase/blob/main/LICENSE).
