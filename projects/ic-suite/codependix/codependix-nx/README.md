# 🕸️🧬 Codependix Nx

[![npm](https://img.shields.io/npm/v/@codependix/nx?logo=npm&label=npm)](https://www.npmjs.com/package/@codependix/nx)

**An Nx plugin that checks codependix boundaries per project, built over each project's Nx dependency closure.**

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
npm install --save-dev @codependix/nx
```

Register it in `nx.json`:

```json
{
  "plugins": [
    {
      "plugin": "@codependix/nx",
      "options": {
        "configurationPath": "configuration/ic-suite/codependix.config.ts",
        "gateTargetName": "codependix-bound",
        "projectConfigurationPath": "codependix.config.ts",
        "projectTsconfigPath": "tsconfig.json"
      }
    }
  ]
}
```

| Option                     | Meaning                                                                                                                                                                                                                         |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `configurationPath`        | **Required.** Where the codependix configuration lives. Registering the plugin without it fails inference, naming the option; there is no default path                                                                          |
| `projectConfigurationPath` | **Required.** Where each project's own configuration file sits, relative to its root. Must match the workspace configuration's setting of that name. Omitting it fails inference, naming the option; there is no default path   |
| `projectTsconfigPath`      | **Required.** Where each project's TypeScript configuration sits, relative to its root. Must match the workspace configuration's setting of that name. Omitting it fails inference, naming the option; there is no default path |
| `gateTargetName`           | Name of the inferred gate target. `codependix-bound` when omitted                                                                                                                                                               |

The gate runs `@codependix/core`'s run in the Nx process, so the workspace
installs nothing but this plugin. The run imports each NestJS project's
TypeScript sources and constructor injection there reads decorator metadata,
so this plugin registers swc's ESM loader (`@swc-node/register/esm`) once per
process to load the analyzed NestJS modules with decorator metadata. That loader
stays for the rest of the Nx process and also applies to other `.ts` imports in
it, and Node prints one DEP0205 deprecation warning per process. The CommonJS
hook is registered for each run and unregistered when the last overlapping run
ends. The batch executor runs its configuration groups sequentially. The workspace
root does need a `tsconfig.json` that emits decorator metadata: the hooks read
it from the working directory.

## Usage

The gate is inferred onto every project described by a `project.json`,
except the workspace root, whose dependency closure is the whole workspace. A
project Nx infers from a `package.json` alone gets no gate until it is given
a `project.json` as well.

```bash
nx run lexico-db:codependix-bound          # one project
nx run-many -t codependix-bound                  # every project
nx affected -t codependix-bound                  # only what changed
```

### The gate

Each gate opens a NestJS application context over `@codependix/core`'s run
module, runs the equivalent of `codependix measure --check boundaries --projects
<project> --config <configuration>` from the workspace root, and closes the
context afterwards, a failed run included. No child process is spawned and
`@codependix/cli` is never loaded. The run's findings come back as values, not
parsed output, and the task passes only when none is charged to its project.

**A dependency's broken boundary is that dependency's gate's business.** The
graphs are built over the project and everything it depends on, so a cycle
reaching into a dependency is still seen — but only a finding charged to the
project fails its gate. One charged to a dependency is printed as a note, and
fails the dependency's own gate instead.

The target is cached. Its inputs are the project's own sources and its
dependencies' (`default`, `^default`), the workspace configuration the rules
live in, the project's own configuration file at `projectConfigurationPath`, its tsconfig at `projectTsconfigPath`, and the codependix run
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
  `extends`. The hooks (`@swc-node/register`) take its compiler options —
  `emitDecoratorMetadata` among them, which decides how NestJS sources
  compile — from `SWC_NODE_PROJECT` or `TS_NODE_PROJECT`, else from the
  `tsconfig.json` in the gate's working directory, the workspace root, and
  never from a package's own. That file reaches its bases through `extends`,
  so inference follows the chain much as TypeScript resolves it — a string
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

  A `SWC_NODE_PROJECT` or `TS_NODE_PROJECT` pointing elsewhere is not
  followed: add that file to the target's inputs yourself. Nor does a
  gitignored base, such as a generated framework tsconfig, invalidate
  anything: it is named, but Nx's file map leaves ignored files out.

Each workspace package is resolved on its own, through its entry rather than
its manifest, so one that cannot be resolved costs only its own inputs: Nx's
logger warns naming it, and every other package keeps its inputs. If the
run itself cannot be resolved while the graph is built, the tool
inputs are left out and the warning names it — never failing the graph. The
tsconfig chain is resolved apart from the run, so either failing
keeps the other's inputs. The
target declares no `configurations`, so an aggregator run with
`--configuration=check` falls through to the defaults.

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

```bash
nx run lexico-api:codependix-bound --projects=lexico-db,lexico-api
nx run logging:codependix-bound --tags=type:package --dependencies=false
```

| Option          | Meaning                                                                                                                 |
| --------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `projects`      | Nx project names to judge, replacing the target's own project                                                           |
| `tags`          | Nx project tags, judging every project carrying **any** of them                                                         |
| `dependencies`  | Build over the judged projects' Nx dependency closure. `true` by default; `false` builds over the judged projects alone |
| `configuration` | Overrides the registered configuration path. Required if the registration names none; a blank value is refused          |

Nx hands plugin options to inference and to nothing else, so a gate given no
`configuration` reads this plugin's `configurationPath` registration back out of
`nx.json`, so the file a gate reads is the file its cache inputs named. A gate
with neither fails, naming the option: no path is assumed. The executor option
is not Nx's own `--configuration` flag, which selects a target configuration
such as `check` or `write`.

## Packages

| Package                                                      | Role                                                                                                                      |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| [`@codependix/nx`](.)                                        | Nx plugin: a per-project boundary gate, built over the Nx dependency closure                                              |
| [`@codependix/core`](../codependix-core/README.md)           | Runs the analysis: builds each level's graph, judges it against the declared rules, and charges each finding to a project |
| [`@codependix/input`](../codependix-input/README.md)         | Reads `codependix.config.ts` and resolves per-project export destinations and boundary rules                              |
| [`@codependix/interface`](../codependix-interface/README.md) | The command-line options the run takes                                                                                    |
| [`@codependix/output`](../codependix-output/README.md)       | Renders findings and reports the boundary outcome                                                                         |

## Test

```bash
nx run codependix-nx:vitest
```

## Contributing

```bash
nx run codependix-nx:lint-code --configuration=check
```

## License

MIT — see [LICENSE](../../../../LICENSE).

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../../configuration/conformetry-templates/nestjs-service-project) conformetry template.
