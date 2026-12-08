# Writing a codependix configuration

Two kinds of file carry it:

- **The workspace configuration**, named with `--config <path>`: `include` and
  `exclude`, the boundary rules, the whole-workspace exports, and the two
  required per-project path settings.
- **Each project's own file**, found at `projectConfigurationPath` under the
  project's root: where that one project's graphs are exported.

A project with no such file exports nothing, and a workspace configuration
without `include` selects no project. Either way the run exits 0 and writes
nothing.

```ts
import { type CodependixConfiguration } from "@codependix/configuration";

const codependixConfiguration: CodependixConfiguration = {
  exclude: ["fixtures/**"],
  include: ["**"],
  projectConfigurationPath: "codependix.config.ts",
  projectTsconfigPath: "tsconfig.json",
  workspace: {
    nxProjects: {
      markdown: { anchor: "codependix-workspace" },
      target: "markdown",
    },
  },
};

export default codependixConfiguration;
```

```ts
// <project root>/codependix.config.ts, at projectConfigurationPath
import { type CodependixProjectConfiguration } from "@codependix/configuration";

const projectConfiguration: CodependixProjectConfiguration = {
  nxProjects: {
    json: { path: "output/nx-graph.json" },
    markdown: { anchor: "codependix-nx-projects" },
    target: "both",
  },
};

export default projectConfiguration;
```

The graph types are `nxProjects`, `nestjsModules`, and `fileImports`
(TypeScript and Python share the last). There is no `defaults` and no
`projects` field. To share settings, export one object from a shared module and
spread it into each project file. A graph type a project does not have costs
nothing: a non-NestJS project never appears in the NestJS pass, and a project
with no tsconfig at `projectTsconfigPath` and no `language:python` tag never
appears in file imports.

## Where files are found

`--config` has no default filename and no search; `ts`, `mts`, `cts`, `js`,
`mjs`, `cjs`, and `json` load, and a missing path fails the run.
`projectConfigurationPath` and `projectTsconfigPath` are required in the
workspace file, relative to each project's root; only that exact path is read.

## `target` is explicit

`"both"` writes the JSON and Markdown destinations, `"json"` or `"markdown"`
only that one, and `"none"` nothing: the default for every unset target. A
`"both"` or `"json"` target with no `json` destination, or a `"both"` or
`"markdown"` target with no `markdown` destination, is rejected.

## Markdown has two shapes

```ts
// Anchor mode: spliced into a named block inside an existing file.
{ markdown: { anchor: "codependix-nx-projects" }, target: "markdown" }
{ markdown: { anchor: "codependix-nx-projects", path: "docs/graphs.md" }, target: "markdown" }

// Standalone mode: the export is the whole contents of the file.
{ markdown: { path: "output/graph.md" }, target: "markdown" }
```

An `anchor` splices between two comment markers in the file at `path`
(default `README.md`). With no `anchor`, `path` is required and the file is
wholly codependix's. A destination naming neither is rejected. A missing block
or file is created on `--write`. Paths in a project file resolve against that
project's root; `workspace` destinations resolve against the workspace root.

## `include` and `exclude`

Globs matched against a project's Nx name and its workspace-relative root.
`include` defaults to **nothing**, `exclude` to empty: write
`include: ["**"]` for the whole workspace. An excluded project exports nothing,
whatever its own file says. `--include` and `--exclude` override a list for one
run and are refused when the configuration never declared it; `--projects` and
`--tags` widen it, and `exclude` still wins. Neither list reaches the boundary
gate or the whole-workspace exports, which is why a configuration without
`include` exports nothing while `--check boundaries` stays green.

## The whole-workspace graph

`workspace` takes all three graph types with the same destination shapes, each
exported **once for the repository**, unaffected by `include`/`exclude`, with
files and modules qualified `project/name`.

## NestJS containers

`nestjsModules.rootModules` maps an Nx project name to the module that
bootstraps it: `export` is the class, `file` its path relative to the project
root. A `framework:nestjs` project named there is explored outward from it, so
a module nothing imports is absent. A project not named is a library, rooted in
a synthetic module built from every `*.module.ts` under `src/`.

## `projectGraph`

`projectGraph: "artifacts/graph.json"` is a path, relative to the workspace
root, to the JSON `nx graph --file=graph.json` emits, read instead of resolving
the working directory's own graph. It is **trusted**: a stale or edited file
yields a wrong diagram, not a failure. NestJS and file-import levels still need
real files on disk.

## `boundaries`: the rules graphs are judged against

Destinations say where an export is written; `boundaries` says what the graphs
must look like, keyed by level, gated by `--check boundaries`.

```ts
const codependixConfiguration: CodependixConfiguration = {
  boundaries: {
    fileImports: {
      typescript: [
        {
          from: { path: ["**/*.types.ts"] },
          kind: "forbid",
          message: "Types are the leaf of a module.",
          name: "types-files-do-not-reach-services",
          to: { path: ["**/*.service.ts"] },
        },
      ],
    },
    nxProjects: [
      {
        from: { tags: ["type:application"] },
        kind: "forbid",
        name: "applications-are-leaves",
        to: { tags: ["type:application"] },
      },
      { kind: "acyclic", name: "no-project-cycles" },
    ],
  },
};
```

Levels are `nxProjects`, `nestjsModules`, and `fileImports` (nested by language
as `{ typescript, python }`). Rule kinds:

| Kind      | Reports                                                           |
| --------- | ----------------------------------------------------------------- |
| `forbid`  | An edge whose source matches `from` and whose target matches `to` |
| `allow`   | An edge leaving `from` for anywhere `to` does not claim           |
| `acyclic` | A cycle among the nodes `nodes` selects, defaulting to every node |

A selector's fields are glob lists that **narrow** each other: every stated
field must match; within one field one glob is enough.

| Field     | Matches                                                     | Carried at                                        |
| --------- | ----------------------------------------------------------- | ------------------------------------------------- |
| `id`      | A project name, file path, or module class name             | every level                                       |
| `path`    | A workspace-relative project root, or project-relative file | `nxProjects`, `fileImports.typescript`, `.python` |
| `project` | The Nx project a node belongs to                            | `nxProjects`, `fileImports.typescript`, `.python` |
| `tags`    | The node's Nx tags                                          | `nxProjects`                                      |

An access rule may narrow **which edges** it judges with `edges`:
`{ implicit: false }` sees only import-backed edges (what
`@nx/enforce-module-boundaries` sees), `{ implicit: true }` only
`implicitDependencies` ones; unset judges both. Only the Nx level draws an
implicit edge.

- **A selector naming a field its level lacks matches nothing**, not
  everything: `path` at `nestjsModules` selects no module.
- **A selector stating no field is refused** by the schema.
- **`message` is appended to the generated sentence.** Write it as the _why_.
- **A level with no rules is never built.** `nestjsModules` rules boot every
  container; `fileImports.typescript` rules build a `ts.Program` per project.
  Declare only the levels you gate.

**Write rules that already hold.** A rule that arrives red is a backlog, not a
gate. Verify a candidate against the whole workspace before committing it.

| Finding                                           | Charged to                                                           |
| ------------------------------------------------- | -------------------------------------------------------------------- |
| `forbid` match, or an edge no `allow` rule covers | The project owning the edge's **source**, and no other               |
| `acyclic` cycle                                   | Every project owning a node on the cycle                             |
| Container that cannot boot                        | The project whose container failed, naming the failing class's owner |

A project that merely depends on a broken one sees a note and passes, so write
a rule with the source project in mind.

## The per-project Nx gate

The `@codependix/nx` plugin infers `codependix-bound` for every project with a
`project.json` except the workspace root (a `package.json`-only project gets no
gate). Register it once in `nx.json`:

```json
{
  "plugins": [
    {
      "plugin": "@codependix/nx",
      "options": {
        "configurationPath": "path/to/codependix.config.ts",
        "gateTargetName": "codependix-bound",
        "projectConfigurationPath": "codependix.config.ts",
        "projectTsconfigPath": "tsconfig.json"
      }
    }
  ]
}
```

`configurationPath`, `projectConfigurationPath`, and `projectTsconfigPath` are
required, and the last two must match the workspace configuration.
`gateTargetName` defaults to `codependix-bound`. Executor options are
`configuration` (a different configuration path, not Nx's own flag),
`projects`, `tags`, and `dependencies` (`false` judges the project alone). The
gate registers its own `@swc-node/register` hooks, but the workspace root needs
a `tsconfig.json` emitting decorator metadata.

The gate is cached; one selecting anything other than its own project is
refused unless the target sets `cache: false`.
