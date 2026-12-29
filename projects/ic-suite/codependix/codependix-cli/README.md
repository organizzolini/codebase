# 🕸️ Codependix CLI

[![npm](https://img.shields.io/npm/v/@codependix/cli?logo=npm&label=npm)](https://www.npmjs.com/package/@codependix/cli)

**Exports a project's dependency graphs — Nx, NestJS, and file-level imports — as JSON and Markdown diagrams, and gates the rules those graphs are judged against.**

Codependix reads what each project depends on and renders it four ways: the
Nx project graph, a NestJS project's module graph, a TypeScript project's own
file-level import graph, and a Python project's own file-level import graph.
Each graph is delivered to whichever destinations
`codependix.config.ts` names for that project — a JSON file, a Markdown anchor
block spliced into an existing file such as a `README.md`, or both. The same
built graphs are then judged against whatever rules the configuration
declares — see [`@codependix/core`](https://github.com/Organizzolini/codebase/blob/main/projects/ic-suite/codependix/codependix-core/README.md).

```bash
npm install --save-dev @codependix/cli
```

It needs Node.js 22.15 or newer in the 22 line, or 24 or newer, and TypeScript 5
(5.0.2 or later) or 6 (6.0.2 or later). TypeScript 7 does not work: its package
has no JavaScript compiler API. An Nx workspace needs Nx 23 (23.2.0 or later) or
24, with `@nx/devkit` at the version of your `nx`, and Nx 24 itself needs
TypeScript 5.9 or later in its newest releases.

NestJS modules written in TypeScript are imported as they are, decorators included, under the
project's own tsconfig, in CommonJS and ES module projects alike: no build,
loader, or `NODE_OPTIONS` is needed.

Importing a module file runs it. `NestFactory` and `CommandFactory` start
nothing meanwhile, so a file that starts an application is safe to read.
Anything else a file does at its top level, or in a function it calls there,
happens: a plain server started there starts, though the command still finishes
and exits, and a `console.log` there prints to standard output. A rejection
that nothing there handles is logged as a warning. Name a project in `exclude`
to leave its files alone: no rule but those of `nxProjects` judges it then, and
`measure` logs its name.

NestJS and Python projects are found by what they contain: a dependency on
NestJS, or a `pyproject.toml`, or `.py` files without TypeScript. An Nx tag,
`framework:nestjs` or `language:python`, marks one too, and is the only mark
with `projectDetection: "tags"`. Modules are read from each project's `src`, or
from all of it where it has none; `nestjsModules.sourceFolder` names another
folder.

```bash
codependix measure --config codependix.config.ts
```

## Usage

Three commands, and no per-graph-type subcommand: `measure` measures and judges the
graphs, [`compare`](#compare-two-refs) reports what a branch changed in them,
and [`path`](#find-a-path) traces between two nodes. Naming none, or one there
is none of, prints the help to standard error and fails. Which graphs run for a
project, where its export lands, and which rules judge it is entirely a
function of the configuration file, which every command names with `--config`
because nothing searches for it and there is no default.

`measure` takes no positional arguments, and these flags.

| Flag                                 | Meaning                                                                                                                                                                                                                                                                                                                                       |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--check [check]`                    | Fail on a comma-separated set drawn from `boundaries` and `reports`                                                                                                                                                                                                                                                                           |
| `--config <config>`                  | **Required.** Path to the codependix configuration file. Omitting it fails the run, naming the flag; nothing is searched for                                                                                                                                                                                                                  |
| `--dependencies`                     | Build `--check boundaries` over the dependencies of the projects `--projects` or `--tags` named, reporting their findings as notes (default). No effect without `--projects` or `--tags`                                                                                                                                                      |
| `--no-dependencies`                  | Build `--check boundaries` over only the projects `--projects` or `--tags` named, not their dependencies. No effect without `--projects` or `--tags`                                                                                                                                                                                          |
| `-d, --directory [directory]`        | Workspace root whose Nx project graph this run reads. Defaults to the working directory                                                                                                                                                                                                                                                       |
| `--exclude [exclude]`                | Comma-separated globs overriding the configured `exclude`. Refused when `exclude` was never configured                                                                                                                                                                                                                                        |
| `--file-imports`                     | Build, check, and write the `fileImports` graph type for this run                                                                                                                                                                                                                                                                             |
| `--no-file-imports`                  | Skip the `fileImports` graph type for this run                                                                                                                                                                                                                                                                                                |
| `-f, --format [format]`              | What to print to standard output, one of `json` and `markdown` (default: `markdown`). A graph type prints only when the run also configured a workspace destination for it, even if its own toggle flag enabled it. A `--check boundaries` run adds its findings, under a `boundaries` key in `json` and a `Boundaries` section in `markdown` |
| `--include [include]`                | Comma-separated globs overriding the configured `include`. Refused when `include` was never configured                                                                                                                                                                                                                                        |
| `--json-output [jsonOutput]`         | Write every active graph type's data, combined into one JSON file at this path, keyed by graph type name. A type appears only when the run also configured a workspace destination for it. A `--check boundaries` run adds its findings under a `boundaries` key                                                                              |
| `--markdown-output [markdownOutput]` | Write every active graph type's rendered diagram, combined into one Markdown file at this path. A type appears only when the run also configured a workspace destination for it. A `--check boundaries` run adds its findings as a `Boundaries` section                                                                                       |
| `--nestjs-modules`                   | Build, check, and write the `nestjsModules` graph type for this run                                                                                                                                                                                                                                                                           |
| `--no-nestjs-modules`                | Skip the `nestjsModules` graph type for this run                                                                                                                                                                                                                                                                                              |
| `--nx-projects`                      | Build, check, and write the `nxProjects` graph type for this run                                                                                                                                                                                                                                                                              |
| `--no-nx-projects`                   | Skip the `nxProjects` graph type for this run                                                                                                                                                                                                                                                                                                 |
| `--projects [projects]`              | Comma-separated project names or roots, as globs: only these get per-project graphs, instead of those `include` selects. The `workspace` destinations are neither written nor checked; a printed Workspace Graph is narrowed to them, and `--check boundaries` fails only on findings charged to them                                         |
| `--tags [tags]`                      | Comma-separated Nx tags: only the tagged projects get per-project graphs, instead of those `include` selects. Leaves the `workspace` destinations alone and narrows the run to them, as `--projects` does                                                                                                                                     |
| `--write`                            | Writes every configured export                                                                                                                                                                                                                                                                                                                |

### The two `--check` names

`--check` names which finding fails the run, because the two findings belong
on opposite sides of a pull request.

| `--check` value | What fails the run                                                      |
| --------------- | ----------------------------------------------------------------------- |
| `boundaries`    | An edge, or a cycle, breaking a declared rule                           |
| `reports`       | A configured destination no longer holding what a fresh run would write |

A boundary violation is caused by the branch and fixed by the branch, so it
gates every pull request, one project at a time — see
[The per-project gate](#the-per-project-gate). A stale export moves with the
workspace it describes and would fail every branch that changed a project
graph rather than anything the branch itself did, so it is published on the
default branch and gated nowhere. That is the same split
[`callidescope`](https://github.com/Organizzolini/codebase/blob/main/projects/ic-suite/callidescope/callidescope-cli/README.md) makes between `--check depth`
and `--check reports`, and `reports` is deliberately spelled the same in both:
it is the same finding, and two names for it would make the two reports
unreadable together.

- `--check boundaries` reads no destination and writes nothing, so it leaves
  every committed export exactly as it found it.
- `--write --check boundaries` is legal — a boundary has no destination to be
  stale.
- `--write --check reports` is refused: an export cannot be stale in the run
  that just wrote it.
- A bare `--check`, or one whose value is only separators, is refused. Read as
  "gate nothing" it would be a gate that cannot fail, which is worse than no
  gate at all because it looks like protection.

### Which project a boundary finding fails

Every finding is charged to the project or projects it belongs to: a cycle to
every project owning a node on it, a forbidden edge to the project owning its
source, a file- or NestJS-level finding to the project whose graph it was
found in, and a container that cannot boot to that container's project — its
message naming the project that owns the class it failed on, when the stack
shows another one.

`--projects` and `--tags` name the projects a run judges. Graphs are built
over those projects and everything they transitively depend on, and a finding
fails the run only when it is charged to a named project. One charged only to
a dependency is logged as a note, "in dependency", without failing:
the named project is built on it, but it is not that project's to fix.
`--no-dependencies` builds over the named projects alone. With neither flag
every project is judged. A `--projects`/`--tags` selection that matches no
project at all — a misspelled name, a tag nobody carries, or the workspace
root — is refused as a rejected command line rather than run as a gate that
judges nothing.

### When no mode is named

A bare `measure` is `--check boundaries`. It never checks `reports`: a
committed graph is written on the default branch, so it is always stale on a
branch. `--write` alone writes and judges nothing.

## Compare two refs

```bash
codependix compare --config codependix.config.ts --base origin/main
```

Both refs are written out and measured, each with the after side's copy of the
configuration (the working tree's unless `--head` is given), and only what changed is printed as markdown: the Nx, NestJS module, and file
import dependencies added and removed, and the cycles that are new, changed, or
gone. Nothing changed prints one sentence. It exits `0` whatever changed, and
fails only when it cannot compare. The workspace must be in a git repository
with its packages installed. A positional argument, and an `--output` in a
folder that does not exist, are refused before anything is compared.

| Flag                   | Meaning                                                                           |
| ---------------------- | --------------------------------------------------------------------------------- |
| `--config <config>`    | **Required**, as for `measure`. The after side's copy configures both refs        |
| `--base <ref>`         | Compares with where the branch left this ref. Its default is below                |
| `--head <ref>`         | Compared instead of the working tree                                              |
| `--projects <names>`   | Comma-separated project names or roots, as globs. Every project when omitted      |
| `--tags <tags>`        | Comma-separated Nx tags whose projects to compare                                 |
| `--maximum-characters` | The most the markdown may hold, reached by leaving rows out                       |
| `--output [file]`      | Writes the markdown to a file, empty when nothing changed, instead of printing it |

`--projects` and `--tags` select as `measure`'s do, on each side: a project
either ref selects is compared on both, and one only the base has can be named.
An entry neither ref matches is refused.

Without `--base`, the comparison starts where the branch left origin's default
branch (`origin/HEAD`, which `git remote set-head origin --auto` records), else
`main`. A branch that only origin has can be named without `origin/`. A local
branch of that name wins, even one behind origin's: name `origin/main` to avoid
a stale `main`.

Packages come from the nearest `node_modules` at or above the folder the command
runs in that holds any. Yarn Plug'n'Play fills none, so it is not supported. A
dependency on a package of the repository uses that ref's own copy, the first of
these that applies:

- `file:`, `link:` and `portal:` mean the folder they name.
- A link from the dependent's own `node_modules` to a folder of the repository
  means that folder, whatever the range.
- Otherwise `workspace:` always means the repository's package of that name.
- A version range means the package installed from outside the repository when it
  satisfies the range, else the repository's package of that name whose version
  does. As in npm, `^1.0.0` is not satisfied by a prerelease such as
  `1.2.0-beta.1`, so a package renamed at one is not followed.
- `npm:` and `catalog:` are followed only through what is installed.

Both refs are measured at once, each with a heap of 30% of the memory there is,
a container's limit included. What other programs already use is not counted, so
on a busy machine set a smaller one, which each gets:
`NODE_OPTIONS=--max-old-space-size=<megabytes>`.

## Find a path

`codependix path <from> <to> --config <config>` prints the shortest directed
path between two nodes at each graph level.

## In an Nx workspace

In an Nx workspace the gate is a per-project `codependix-measure` target, and
publishing is the one workspace-wide `write` run. Run the first on every pull
request, and the second on the default branch:

```bash
nx affected -t codependix-measure
nx run <workspace project>:codependix-measure:write
```

One project failing — a missing anchor, or a NestJS project that fails to
boot its container — is reported and does not stop the rest: `--write` either
fully succeeds or names exactly which projects failed while still completing
every other one.

### The per-project gate

`--check boundaries --projects <name>` is a gate for one project, and needs no
task runner. [`@codependix/nx`](https://github.com/Organizzolini/codebase/blob/main/projects/ic-suite/codependix/codependix-nx/README.md) infers it for an
Nx workspace as a cached `codependix-measure` target on every project but the
workspace root, so `nx affected -t codependix-measure` selects the projects a
change touched and a failure names the project it is charged to rather than
one workspace-wide task. Its `check` configuration is the default, and its
`write` publishes that project's own graph files, so no aggregator may depend on
it.

Publishing stays workspace-wide: one `--write` run produces every project's
anchor blocks, which must reflect one commit, so it is the `write` of the
project holding the workspace configuration.

### Where the output goes

Printing and delivering are separate. `--format` decides what reaches standard
output; the destinations under `workspace` in the configuration and
`--json-output`/`--markdown-output` decide what reaches a file.

Markdown is the console default because it is the one rendering that reads in a
terminal and pastes into an issue. `--format json` is for a machine reading
standard output, so every diagnostic goes to standard error — keeping standard
output clean and parseable as data.

### The boundary report

`--check boundaries` logs its findings to standard error and, given
`--format`, `--json-output`, or `--markdown-output`, also prints them as a
report: under a `boundaries` key in JSON, and as a `### Boundaries` section in
Markdown. A `--check boundaries`-only run, which exports nothing, prints just
that report; a run that also exports carries both in one document. Without one
of those flags a boundaries-only run prints nothing, and a run that also
exports prints its graphs exactly as it did before.

The JSON holds `judgedProjects` (the projects whose findings fail the run),
`violations` (`level`, `rule`, `message`, `source`, `target`, `cycle`, the
charged `projects`, and a `verdict` of `fail` or `note`) and `failures`
(`level`, `error`, the charged `projects`, an `ownerProject` when the failing
code belongs to another project, and a `verdict`). A `note` is a finding that
lives in a dependency of a judged project and does not fail the run. The
Markdown lists the same findings under each project they are charged to, a
note marked as not failing. `unjudgedLevels` is there only when a level has
rules but none of the covered projects has a graph at it.

A run that judged nothing never says that every boundary holds:

| What is missing                                     | What happens                                               |
| --------------------------------------------------- | ---------------------------------------------------------- |
| Any project: Nx finds none                          | `measure`, `path` and `compare` fail                       |
| A graph at a level with rules, in all the workspace | `measure` fails, naming the level                          |
| Such a graph among those of the selected projects   | `measure` passes with a warning naming the unjudged levels |
| Rules: none is declared                             | `measure` passes with a warning that it judged no boundary |

A graph counts when it holds at least one file, module or project. A log line
names each project whose graph is empty, with the reason.

Who a finding is charged to is worked through, with the report each case
prints, in four examples:
[a cycle](https://github.com/Organizzolini/codebase/blob/main/projects/ic-suite/codependix/codependix-examples/examples/boundaries/boundary-cycles/README.md),
[a forbidden edge](https://github.com/Organizzolini/codebase/blob/main/projects/ic-suite/codependix/codependix-examples/examples/boundaries/boundary-forbidden-edges/README.md),
[a dependent of either](https://github.com/Organizzolini/codebase/blob/main/projects/ic-suite/codependix/codependix-examples/examples/boundaries/boundary-dependency-notes/README.md),
and [a container that cannot boot](https://github.com/Organizzolini/codebase/blob/main/projects/ic-suite/codependix/codependix-examples/examples/boundaries/boundary-boot-failures/README.md).

## Packages

| Package                                                                                                                                  | Role                                                                                                                                                                                                          |
| ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`@codependix/cli`](https://github.com/Organizzolini/codebase/tree/main/projects/ic-suite/codependix/codependix-cli)                     | Parses the command line, prints, logs, and sets the exit code; the run itself is `@codependix/core`'s                                                                                                         |
| [`@codependix/core`](https://github.com/Organizzolini/codebase/blob/main/projects/ic-suite/codependix/codependix-core/README.md)         | Builds each level's graph for a workspace (file imports, NestJS modules, and Nx projects), judges it against the declared rules, and reports what breaks them. `--check boundaries` delegates to it wholesale |
| [`@codependix/input`](https://github.com/Organizzolini/codebase/blob/main/projects/ic-suite/codependix/codependix-input/README.md)       | Reads `codependix.config.ts` and resolves per-project export destinations and boundary rules                                                                                                                  |
| [`@codependix/examples`](https://github.com/Organizzolini/codebase/blob/main/projects/ic-suite/codependix/codependix-examples/README.md) | Twenty-one subjects built to be graphed, each with the guide codependix renders from it                                                                                                                       |
| [`@codependix/nx`](https://github.com/Organizzolini/codebase/blob/main/projects/ic-suite/codependix/codependix-nx/README.md)             | Nx plugin: infers per-project `codependix-measure` and `codependix-compare` targets                                                                                                                           |

## Agent skills

Agent skills for coding agents working with codependix are published in
[`@codependix/agents`](https://github.com/Organizzolini/codebase/tree/main/projects/ic-suite/codependix/codependix-agents):

| Skill                                                                                                                                                | Description                                                                                    |
| ---------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| [`codependix-measure`](https://github.com/Organizzolini/codebase/tree/main/projects/ic-suite/codependix/codependix-agents/skills/codependix-measure) | Run the measure and its checks, compare a branch, answer what-depends-on-what, configure rules |
| [`codependix-review`](https://github.com/Organizzolini/codebase/tree/main/projects/ic-suite/codependix/codependix-agents/skills/codependix-review)   | Review a change's new dependency edges for sense                                               |

## Examples

Every behavior described above — and every one that is not, because it lived
only in a JSDoc comment until now — has a worked example rendered by the real
tool in
[`@codependix/examples`](https://github.com/Organizzolini/codebase/tree/main/projects/ic-suite/codependix/codependix-examples):

- [README](https://github.com/Organizzolini/codebase/tree/main/projects/ic-suite/codependix/codependix-examples) — one directory per example, each
  readable on its own, plus configuring a first export destination and adopting
  codependix in a workspace with no anchor blocks anywhere yet
- [AGENTS.md](https://github.com/Organizzolini/codebase/tree/main/projects/ic-suite/codependix/codependix-examples/AGENTS.md) — a "codependix said X → open
  this example" table, weighted toward the refusals and toward `--check`
  staleness
