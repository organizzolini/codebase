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
import { type CodependixConfiguration } from "@codependix/interface";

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
import { type CodependixProjectConfiguration } from "@codependix/interface";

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
(TypeScript and Python share the last: a project with both draws a diagram of
each, and its JSON holds a `python` and a `typescript` graph). There is no `defaults` and no
`projects` field. To share settings, export one object from a shared module and
spread it into each project file. A graph type a project does not have costs
nothing: a non-NestJS project never appears in the NestJS pass, and a project
that is not a Python one, with no tsconfig at `projectTsconfigPath`, never
appears in file imports.

## Which projects are NestJS or Python

`projectDetection` says what counts:

| Value | NestJS project | Python project |
| ----- | -------------- | -------------- |
| `"contents"` (default) | It lists NestJS (below), or it is tagged `framework:nestjs` | It holds a `pyproject.toml`, or `.py` files and no TypeScript source; or it is tagged `language:python` |
| `"tags"` | It is tagged `framework:nestjs` | It is tagged `language:python` |

A project lists NestJS when its `package.json` names `@nestjs/core` or
`@nestjs/common` under `dependencies`, `peerDependencies` or
`optionalDependencies`. Named only under `devDependencies`, or only in a
`package.json` above it in the workspace, it counts when the project's source
imports either package.

The tags are Nx tags, in a project's `project.json`. Set `"tags"` when files say
too much. Python files in `.venv`, `venv`, `build`, `dist` and `node_modules`
are never read.

## The line under the heading

codependix adds a `## 🕸️ Codependix` heading to a file that has none, and under
it one line saying what regenerates the graphs: `codependix measure --write`.
Set the workspace configuration's `description` to say something else, such as
the Nx target that runs it. A line already in a file is left as it is.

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
`--tags` replace `include` for the run, and `exclude` still wins.

`include` never reaches the boundary gate or the whole-workspace exports, which
is why a configuration without it exports no project while `--check boundaries`
stays green. `exclude` does: an excluded project's NestJS modules and files are
in no graph and never imported, by any command, on either side of `compare`.
That is the way out for a project that cannot be loaded. No NestJS or file rule
judges it any more, so `measure` names, in one line, each project that a level
with rules would otherwise have judged. It stays in the Nx project graph, whose
rules still judge it.

## The whole-workspace graph

`workspace` takes all three graph types with the same destination shapes, each
exported **once for the repository**, unaffected by `include`, with files
and modules qualified `project/name`.

## NestJS containers

`nestjsModules.rootModules` maps an Nx project name to the module that
bootstraps it: `export` is the class, `file` its path relative to the project
root. A NestJS project named there is explored outward from it, so a module
nothing imports is absent. A project not named is a library, rooted in a
synthetic module built from every module it defines.

A module is an exported class decorated with NestJS's `@Module`, whatever it and
its file are named, or an exported `…Module` class of a `*.module.ts` or
`*.module.js` file. A decorator of the project's own that calls `@Module` counts,
through re-exports and imports of its files. One that an installed package
provides is not followed: put such a class in a `*.module.ts` file under a name
ending in `Module`.

`nestjsModules.sourceFolder` is the folder of each project they are read from:
`src` by default, or the whole project where it has no `src`. Tests,
declarations, `dist`, `node_modules`, and JavaScript beside the TypeScript it was
compiled from are never read.

## TypeScript configurations

The file at `projectTsconfigPath` decides which files are read and how imports
resolve. One that names no files but has `references`, as Nx writes it, stands
for the configurations it references inside the project's folder.

## `projectGraph`

`projectGraph: "artifacts/graph.json"` is a path, relative to the workspace
root, to the JSON `nx graph --file=graph.json` emits, read instead of resolving
the working directory's own graph. It is **trusted**: a stale or edited file
yields a wrong diagram, not a failure. NestJS and file-import levels still need
real files on disk. `compare` ignores it and reads each side's own Nx graph.

Rules the graphs are judged against: [boundary-rules.md](boundary-rules.md).
The per-project gate's registration: [nx-gate.md](nx-gate.md).
