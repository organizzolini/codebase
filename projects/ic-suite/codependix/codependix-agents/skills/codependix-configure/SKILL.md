---
name: codependix-configure
description: "Write or edit codependix configuration: graph types, destinations, boundary rules. Use when a run wrote nothing."
license: MIT
---

# Writing a codependix configuration

Codependix produces nothing until a configuration tells it what to export and
where. Two kinds of file carry it:

- **The workspace configuration**, named on every run with `--config <path>`.
  It holds `include`/`exclude`, the boundary rules, the whole-workspace
  exports, and the two required per-project path settings.
- **Each project's own file**, found at the workspace configuration's
  `projectConfigurationPath` under the project's root. It says where that one
  project's graphs are exported.

A project with no file at that path exports nothing, and a workspace
configuration that leaves out `include` selects no project. Either way the run
succeeds, exits 0, and writes nothing.

```ts
import { type CodependixConfiguration } from "@codependix/configuration";

const codependixConfiguration: CodependixConfiguration = {
  exclude: ["fixtures/**"],
  include: ["**"],
  nestjsModules: {
    rootModules: {
      "widgets-api": { export: "AppModule", file: "src/app.module.ts" },
    },
  },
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
  fileImports: {
    markdown: { anchor: "codependix-file-imports" },
    target: "markdown",
  },
  nestjsModules: {
    markdown: { anchor: "codependix-nestjs-modules" },
    target: "markdown",
  },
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
`projects` field: unknown keys are stripped rather than refused, so a
configuration still written that way loads, and does nothing. To share
settings, export one object from a shared module and spread it into each
project file.

## Where the files are found

`--config <path>` is required, with no default filename, no search, and no walk
upward. A relative path resolves against the working directory alone. Any
extension in `ts`, `mts`, `cts`, `js`, `mjs`, `cjs`, or `json` loads, and a
neighboring file is never read in its place.

- **A path given with `--config` must exist.** A typo fails the run rather than
  quietly resolving to nothing.
- **A missing `--config` fails the run too**, with an error naming the flag.
- **`projectConfigurationPath` and `projectTsconfigPath` are required** in the
  workspace file, both relative to each project's root. A configuration
  without either is rejected. Only that exact path is read per project, never a
  parent's file and never a neighbor's. A project's TypeScript import graph is
  built only for projects with a tsconfig at `projectTsconfigPath`.

## `target` is explicit

Each graph type's export target is named, never inferred from which
destinations are present:

| `target`     | Writes                                           |
| ------------ | ------------------------------------------------ |
| `"both"`     | The JSON and the Markdown destination together   |
| `"json"`     | The JSON destination only                        |
| `"markdown"` | The Markdown destination only                    |
| `"none"`     | Nothing — and the default for every unset target |

A project can keep a `json` destination it is not ready to write: leave the
destination in place and set `target: "markdown"`. Two mismatches are
rejected, not ignored: a `"both"` or `"json"` target with no `json`
destination, and a `"both"` or `"markdown"` target with no `markdown`
destination.

## Markdown has two shapes

```ts
// Anchor mode — spliced into a named block inside an existing file.
{ markdown: { anchor: "codependix-nx-projects" }, target: "markdown" }

// Anchor mode, in a file other than the default README.md.
{ markdown: { anchor: "codependix-nx-projects", path: "docs/graphs.md" }, target: "markdown" }

// Standalone mode — the export is the whole contents of the file.
{ markdown: { path: "output/graph.md" }, target: "markdown" }
```

- **Naming an `anchor`** splices the export between two comment markers inside
  the file at `path`, which **defaults to `README.md`**.
- **Leaving `anchor` unset** writes the export as the entire contents of a
  standalone file, so `path` is required.
- A `markdown` destination naming neither is rejected.

A missing anchor block, or a missing file, is created on `--write`; see the
`codependix-triage` skill for where a new block lands. Paths in a project file
resolve against **that project's root**; the `workspace` destinations resolve
against the workspace root (`--directory`).

## `include` and `exclude`

Both are lists of globs matched against **a project's Nx name and its
workspace-relative root**:

```ts
{ exclude: ["examples/**", "*-fixtures"], include: ["**"] }
```

`include` defaults to **nothing** and `exclude` to empty, so write
`include: ["**"]` to cover the whole workspace. A project is included when an
`include` glob claims its name or root and no `exclude` glob claims either. An
excluded project exports nothing, whatever its own file says.

`--include` and `--exclude` override a list for one run, and are refused when
the configuration never declared that list. `--projects` and `--tags` widen
it: a project either names participates even when no `include` glob claims it,
and `exclude` still wins. See `codependix-export`.

`include` and `exclude` never reach the boundary gate or the whole-workspace
exports, which is why a configuration naming no `include` exports nothing
while `--check boundaries` stays green. An export run warns when it happens:
`🕸️ Selected no project to export`.

## The whole-workspace graph

`workspace` is a separate block in the workspace configuration, accepting all
three graph types with the same destination shapes. Each is exported **once
for the repository**, unaffected by `include` and `exclude`. File and module
names in the workspace graphs are qualified as `project/name`, so a file name
is unique across the workspace. `--projects` and `--tags` narrow the node set
of every workspace graph: a run naming a selection draws the graph over only
the projects it named, and writes it wherever `workspace` says.

Combined output (`--json-output`, `--markdown-output`, and what `--format`
prints) holds only the graph types that have a `workspace` destination.

## NestJS containers

`nestjsModules.rootModules` maps an Nx project name to the module that
bootstraps it: `export` is the exported class and `file` its path relative to
the project root. A `framework:nestjs` project named there is explored from
that module outward, so a module nothing imports is absent. A project not
named is a library, rooted in a synthetic module built from every
`*.module.ts` under its `src/`. Only projects tagged `framework:nestjs` appear
in the NestJS pass, and only projects tagged `language:python` in the Python
pass.

## `projectGraph` — reading a graph rather than resolving one

```ts
{
  projectGraph: "artifacts/graph.json";
}
```

A path, relative to the workspace root, to the JSON `nx graph --file=graph.json`
emits. Named, it is read instead of resolving the process working directory's
own graph — the only way to graph a workspace the process is not standing in.
The file is **trusted**: only a file that is not a project graph at all is
refused. See `codependix-export`.

## Configuring a graph type a project does not have costs nothing

A project that is not a NestJS project never appears in the NestJS pass; a
project with no tsconfig at `projectTsconfigPath` and no `language:python` tag
never appears in the file-imports pass. Neither is a failure, so one project
file naming all three graph types is the normal shape.

## `boundaries` — the rules the graphs are judged against

The destinations say where an export is **written**. `boundaries` says what
the graphs must **look like**, keyed by graph level, and is gated by
`--check boundaries` rather than `--check reports`.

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
  // ...the rest of the configuration
};
```

The levels are `nxProjects`, `nestjsModules`, and `fileImports`, which nests by
language as `{ typescript, python }` because no edge crosses the two. Three
kinds of rule:

| Kind      | Reports                                                           |
| --------- | ----------------------------------------------------------------- |
| `forbid`  | An edge whose source matches `from` and whose target matches `to` |
| `allow`   | An edge leaving `from` for anywhere `to` does not claim           |
| `acyclic` | A cycle among the nodes `nodes` selects, defaulting to every node |

A selector's four fields are all lists of globs, and they **narrow** each
other — every field a selector states must match, while within one field one
glob matching is enough:

| Field     | Matches                                                                     | Carried at                                        |
| --------- | --------------------------------------------------------------------------- | ------------------------------------------------- |
| `id`      | The node's identifier — a project name, a file path, or a module class name | every level                                       |
| `path`    | A workspace-relative project root, or a project-relative file path          | `nxProjects`, `fileImports.typescript`, `.python` |
| `project` | The Nx project a node belongs to                                            | `nxProjects`, `fileImports.typescript`, `.python` |
| `tags`    | The node's Nx tags; one tag matching is enough                              | `nxProjects`                                      |

An access rule may also narrow **which edges** it judges, with `edges`:
`{ implicit: false }` sees only edges backed by an import statement — what an
`@nx/enforce-module-boundaries` constraint sees — and `{ implicit: true }` only
the ones an `implicitDependencies` entry declares. Unset judges both, the
stricter reading. Only the Nx level draws an implicit edge.

Four things to know before writing one:

- **A selector naming a field its level does not carry matches nothing**, not
  everything. A `path` rule at the `nestjsModules` level selects no module,
  because that graph has class names and no file paths.
- **A selector stating no field is refused** by the schema, since reading it as
  "every node" would silently widen a rule to the whole workspace.
- **`message` is appended to the generated sentence, not substituted for it.**
  Write it as the _why_; the rule name and both endpoints are always generated.
- **A level with no rules is never built.** Declaring `nestjsModules` rules
  means every container is booted in preview mode, and declaring
  `fileImports.typescript` rules means a `ts.Program` per project. Declare only
  the levels you gate.

**Write rules that already hold.** A rule that arrives red is a backlog rather
than a gate, and a red pipeline nobody can act on teaches people to ignore it.
Verify a candidate rule against the whole workspace before committing it.

### Which project a finding fails

| Finding                                           | Charged to                                                                                                 |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `forbid` match, or an edge no `allow` rule covers | The project owning the edge's **source**, and no other                                                     |
| `acyclic` cycle                                   | Every project owning a node on the cycle, so a cycle across A and B fails both                             |
| Container that cannot boot                        | The project whose container failed, named with the owner of the failing class when that is another project |

A project that merely depends on one with a cycle or a forbidden edge sees the
finding as a note, "in dependency", and is not failed. So a rule is written
with the source project in mind: it is the one that has to change.

## The per-project Nx gate

In an Nx workspace the `@codependix/nx` plugin infers a `codependix-bound`
target for every project described by a `project.json`, except the workspace
root. It runs `--check boundaries --projects <project>` over that project and
its dependencies. A project Nx infers from a `package.json` alone gets no gate
until it is given a `project.json`. Register the plugin once in `nx.json`:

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
required (a registration without one fails, naming the option), and the last
two must match the workspace configuration's settings of those names.
`gateTargetName` defaults to `codependix-bound`. The gate target's executor
options are `configuration` (a different configuration path; not Nx's own
`--configuration` flag), `projects`, `tags`, and `dependencies` (`false` builds
over the judged projects alone). See `codependix-export` for running a gate.

The gate runs the command line under the `@swc-node/register` hooks the plugin
registers itself. The workspace root does need a `tsconfig.json` that emits
decorator metadata, because the hooks read it from the working directory and
NestJS constructor injection depends on it. Nx may judge many gates through one
batched command-line process; each task still passes, fails, and is cached
alone.

The gate is cached. Its inputs are the project and its dependencies, the
workspace configuration, the project's own file and tsconfig, the codependix
command line itself, and the workspace root's `tsconfig.json`. A gate whose
`projects` or `tags` select anything other than its own project judges projects
those inputs do not cover, so the executor refuses it unless the target sets
`cache: false`.
