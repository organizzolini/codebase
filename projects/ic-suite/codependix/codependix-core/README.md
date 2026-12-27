# 🕸️ Codependix Core

[![npm](https://img.shields.io/npm/v/@codependix/core?logo=npm&label=npm)](https://www.npmjs.com/package/@codependix/core)

**Builds codependix's three graphs and judges them against declared boundary rules, reporting the edges and cycles that break them.**

One package holds all of codependix's analysis, in four parts that were once packages of their own, each a few modules under `src/modules/`, and the run that drives them:

- Boundaries: `boundaries/`, with `boundaries/modules/boundary-check/`, evaluate rules against a graph and check every level of a workspace.
- File imports: `@codependix/input` builds the file-level import graphs this package judges.
- NestJS modules: `module-graph/` and `nestjs-project/` explore containers and build module graphs.
- Nx projects: `neighborhood/` reads the Nx project graph, and `run/modules/measurement/modules/workspace-graph/` draws it whole.
- The run: `run/` resolves the configuration, drives every graph export and the boundary check through the output package, and answers path queries. It takes the working directory as an argument and returns what its host should log rather than logging it; `@codependix/cli` logs that and sets the exit code. A refusal raised while resolving the mode or format or building the context is returned as a `rejection`, never thrown; `failure` is only a fault in the tool. A refusal raised before any run starts, such as the commander `--config` parser's, stays the host's. The analysis services beneath it still log the inputs they skip through `LoggerService`.

Codependix draws graphs at three levels and says nothing about whether their
shape is allowed. This turns it from a documentation tool into a gate, at all
three levels — Nx project edges, NestJS module edges, and file-level import
edges, judged separately per language even though TypeScript and Python are
exported together as one `fileImports` graph type.

```bash
codependix measure --check boundaries --config configuration/ic-suite/codependix.config.ts
```

## Why not an ESLint rule

`@nx/enforce-module-boundaries` reads import statements, one file at a time.
Three facts it structurally cannot see:

1. **Implicit edges.** An Nx `implicitDependencies` entry creates a
   project-graph edge with no import statement to flag. `NeighborhoodEdge`
   already carries `implicit`, so codependix holds a fact the lint rule has no
   way to reach.
2. **A NestJS module edge is a container fact, not a source fact.**
   `NestjsProjectService.exploreProject` reports what the container resolved,
   so a dynamic module, a `forRootAsync`, or a conditionally composed import
   produces an edge no `import` statement expresses.
3. **A rule can be about the graph rather than the edge.** A cycle, or a
   project's dependents, is a statement about a shape, and a rule that sees
   one file at a time cannot make one.

What this deliberately does **not** replace: the layered `depConstraints`
graph in
[`configuration/eslint.config.ts`](../../../configuration/eslint.config.ts), which
reports at the import site with a line number, and `dependency-cruiser`'s
`no-circular`, which is already this repository's file-cycle gate.

The two were checked against each other rather than assumed equivalent. All 32
of this repository's `depConstraints` translate mechanically —
`onlyDependOnLibsWithTags` is an `allow` rule, `notDependOnLibsWithTags` is a
`forbid` rule, and an empty `onlyDependOnLibsWithTags` is a `forbid` reaching
everything — and with `edges: { implicit: false }` all 32 pass, exactly as
ESLint reports them. Without that narrowing one more edge is reported:
`conformetry-examples → conformetry-cli`, declared by an `implicitDependencies`
entry with no import statement behind it. Its own `depConstraint` comment says
that dependency should not exist, and ESLint has nothing to flag. Whether that
is a finding or a false positive is the question `edges` exists to let a rule
answer.

## The rule model

Rules are declared in `codependix.config.ts`, keyed by the graph level that
judges them — `nestjsModules`, `nxProjects`, and `fileImports`, which nests by
language as `{ typescript, python }` since no edge ever crosses the two. A
level declaring no rule is never built at all, which is what keeps the gate
affordable: judging the NestJS level means booting every container in
preview mode.

Two shapes and three kinds — an access rule, written as `from`/`to` with the
verdict running one way or the other, and an `acyclic` rule scoped by `nodes`:

| Kind      | Reports                                                           |
| --------- | ----------------------------------------------------------------- |
| `forbid`  | An edge whose source matches `from` and whose target matches `to` |
| `allow`   | An edge leaving `from` for anywhere `to` does not claim           |
| `acyclic` | A cycle among the nodes `nodes` selects, defaulting to every node |

An access rule may also narrow **which edges** it judges, rather than which
nodes it selects:

| `edges`               | Judges                                                                                                          |
| --------------------- | --------------------------------------------------------------------------------------------------------------- |
| unset                 | every edge — the stricter reading, and the right default for a rule about what a project may _depend on_        |
| `{ implicit: false }` | only edges backed by an import statement — exactly what an `@nx/enforce-module-boundaries` `depConstraint` sees |
| `{ implicit: true }`  | only edges an `implicitDependencies` entry declares and no import backs                                         |

Only the Nx level draws an implicit edge; every other level's edges are read as
explicit.

Each rule carries a `name` and, optionally, a `message` saying why it exists.
The message is **appended** to the generated sentence rather than replacing
it, so no wording a configuration chooses can cost a report the rule that
fired and both ends of what it fired on.

## Selectors

One node shape covers three vocabularies, and every field is a list of globs
matched with `path.matchesGlob`:

| Field     | Matches                                                                     | Available at                                                 |
| --------- | --------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `id`      | The node's identifier — a project name, a file path, or a module class name | every level                                                  |
| `path`    | A workspace-relative project root, or a project-relative file path          | `nxProjects`, `fileImports.typescript`, `fileImports.python` |
| `project` | The Nx project a node belongs to                                            | `nxProjects`, `fileImports.typescript`, `fileImports.python` |
| `tags`    | The node's Nx tags; one tag matching is enough                              | `nxProjects`                                                 |

Every field a selector states must match — the fields narrow each other.
Within one field, one glob matching is enough. A selector naming a field its
level does not carry matches **nothing** rather than everything: a `path` rule
evaluated against a NestJS module graph, which carries no file paths, selects
no module instead of silently selecting all of them. A selector stating no
field at all is refused by the configuration schema, since it reads exactly
like a typo.

A project at the workspace root has the path `.`: `**` and `.` match it, while
`*`, `**/*`, and `packages/**` do not. As globs normally work, `*` and `**` skip
every name that starts with a dot, so a rule for files in `.github/` names that
folder.

## The two halves, and the one seam between them

`src/modules/run/modules/boundaries/` evaluates rules and knows nothing about workspaces: a
`BoundaryGraph` and a list of rules go in, and violations come out.
`src/modules/run/modules/boundaries/modules/boundary-check/` is what turns a real workspace into those graphs
— one adapter per level, plus the orchestration around them.

`BoundaryGraph` is the seam, and it is deliberately not any of the four real
graph types. Each adapter flattens a `Neighborhood`, a `NestjsModuleGraph`, or
an import graph into it, so rule evaluation never sees `@nx/devkit`,
`@nestjs/core`, or `typescript` and could be lifted out again without
touching a rule.

`BoundaryCheckService.judgeBoundaries` walks the four levels in `BOUNDARY_LEVEL_ORDER` —
cheapest first — and **skips any level with no declared rules before building
anything**. That is what keeps the gate affordable: judging the NestJS level
means booting every container in preview mode, and judging the TypeScript level
means building a `ts.Program` per project. A workspace declaring only Nx rules
pays for neither. Each level also isolates one project's failure to that
project, so a container that will not boot is collected as a
`BoundaryCheckFailure` while every other project is still judged.

A project at the workspace root leaves out the files of every project beneath
it, whatever its tsconfig includes. A project beneath it with no tsconfig at
`projectTsconfigPath` is then not judged at the TypeScript level at all. Any
other project keeps every file its own tsconfig includes, those of a project
nested in it too.

The root is one more project in the Nx graph. When it depends on another
project, that one's Neighborhood lists it as a dependent.

Nothing here depends on `@codependix/cli` — the host calls in, never the
reverse — and a rule in `configuration/ic-suite/codependix.config.ts` says so, so the
two cannot close a cycle.

## One measurement

`MeasurementService`, in `src/modules/run/modules/measurement/`, is the only caller of the graph builders.
Graph files, boundary checks, path queries and each side of a comparison ask it for
the graphs of the projects they selected. It builds a graph when one is first read,
and keeps it for the rest of the run, so nothing is built that no reader asked for.

## Comparing two refs

`BranchComparisonService.compareReferences` writes out the merge base and the
head (the working tree by default), measures each in its own process (`./side`),
and compares the two: the Nx, NestJS module and file import edges each gained and
lost, and the cycles of each graph. `SideGraphsService.measure` tells one
side's graphs in names both share, and `ComparisonService.compare` is the pure part. `codependix-output` renders the
result as markdown.

- A cycle is a set of nodes that all reach one another. Sets sharing two or more
  members count as one cycle that changed.
- Files are followed through git's renames, so a moved file or project folder
  shows none of its imports.
- A project is followed to another folder when its name stayed, or when over half
  of its files moved there. Any other is one project deleted and one created,
  though git may see its manifest as renamed.
- Both sides are measured under the after side's configuration, and each builds
  its own Nx project graph. A configured `projectGraph` file is not read.
- `projects` and `tags` select as `measure`'s do, on each side, and a project
  either side selects is compared on both. They limit what is compared to the Nx
  edges touching those projects, their own containers' module edges, and their
  own file imports. An entry neither side matches is refused, and so is a
  comparison in which neither side holds a project.
- A NestJS or file import from a project that was not selected into one that was is
  not listed, since only a changed source file changes an import.
- A project without the after side's `projectTsconfigPath` file shows no file
  imports on that side.
- Each snapshot is made a git repository before it is linked, so tools that ask
  git find one.
- **Both sides use the packages installed now**: a dependency the branch upgraded
  is read at its new version on both sides.

## Test

```bash
nx run codependix-core:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../../configuration/conformetry-templates/nestjs-service-project) conformetry template.
