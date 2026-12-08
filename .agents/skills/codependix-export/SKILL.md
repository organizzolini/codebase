---
name: codependix-export
description: "Run codependix map: --check boundaries, --check reports, or --write. Use when wiring it into CI or a run wrote nothing."
license: MIT
---

# Running a codependix export

Codependix reads what each project in an Nx workspace depends on and renders it
three ways: the Nx project graph, a NestJS project's module graph, and a
project's file-level import graph (TypeScript, and Python for projects tagged
`language:python`). It delivers each graph to whichever destinations the
configuration names: a JSON file, a Markdown anchor block spliced into an
existing file, or both. The same graphs are judged against declared boundary
rules.

## The configuration decides everything

Which graphs are **written**, for which projects, and where, is a function of
the configuration files (see `codependix-configure`), not of flags. There is no
per-graph-type subcommand; the one command is `codependix map`. A few flags
adjust a single run: `--no-nx-projects`, `--no-nestjs-modules`, and
`--no-file-imports` skip one graph type (`--nx-projects` and the like exist but
are no-ops, since every type is enabled unless skipped). **A skipped type also
skips its boundary rules**, so a green `--check boundaries` run with one is a
weaker gate; keep them for local iteration.

> **A configuration that selects no project, or a project with no file of its
> own, resolves every graph type to `target: "none"` and produces nothing.**
> The run succeeds, exits 0, and writes no files. That is correct behavior,
> not a bug.

So a `--write` that wrote nothing is a configuration question. Confirm, in
order:

1. The `--config` file is the one you meant. The flag is required and its file
   must exist, but the wrong file reads exactly like an empty one.
2. The graph types you expected carry a `target` other than `"none"`, the
   default for every unset target.
3. The projects match the configured `include` globs and no `exclude` glob.
   `include` defaults to nothing, so a configuration that never names one
   selects no project; the run warns and still exits zero.
4. Each project has a file at the `projectConfigurationPath` the workspace
   configuration names.

## One `--write`, and two things `--check` can gate

`--check` takes a **comma-separated set**; naming it selects which finding
fails the run.

| Mode                 | Meaning                                                                                       |
| -------------------- | --------------------------------------------------------------------------------------------- |
| `--check boundaries` | Fails on an edge or a cycle breaking a declared rule. Reads no destination and writes nothing |
| `--check reports`    | Fails on a configured destination no longer holding what a fresh run would write              |
| `--write`            | Writes every configured export                                                                |

A broken boundary is caused by the branch and fixed by the branch, so it gates
every branch. A stale export moves with the workspace it describes, so gating
it on a branch fails every branch that changed a project graph. `reports` is
spelled the same as callidescope's and codometer's because it is the same
finding.

- `--write --check boundaries` is legal; a boundary has no destination to be
  stale.
- `--write --check reports` is refused: an export cannot be stale in the run
  that just wrote it.
- **A bare `--check`, or one whose value is only commas, is refused.** Name the
  set; do not drop the flag.
- Naming neither `--check` nor `--write` is _asked_ which was meant, as a
  three-item menu. No mode is inferred and no default write happens.

**An agent should always name the mode explicitly.** An agent's run has no
terminal to draw the menu on, so it fails immediately, naming the flag it
wanted. That is a missing flag, not a broken tool.

Common options, the first mandatory:

| Option                        | Meaning                                                                                                                                                   |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--config <config>`           | **Required.** Path to the codependix configuration file, resolved against the working directory alone. Omitting it fails the run; nothing is searched for |
| `-d, --directory [directory]` | Workspace root every project's path resolves against. Defaults to the working directory                                                                   |
| `-f, --format [format]`       | What to print to standard output: `markdown` (default) or `json`. Diagnostics go to standard error, so JSON stays parseable                               |
| `--json-output [path]`        | Also write the combined JSON of every active graph type to this path                                                                                      |
| `--markdown-output [path]`    | Also write the combined Markdown diagrams to this path                                                                                                    |

```bash
codependix map --write --config <path>
codependix map --check boundaries --directory . --config <path>
codependix map --check reports --directory . --config <path>
```

## Codependix reads the Nx project graph

Nx resolves the project graph itself, from the process working directory. What
`--directory` names is the **workspace root every project's path is resolved
against**; it has no bearing on where the configuration is.

So `--directory` is not a subtree to scan, and pointing it at one project's
folder does not export that project alone: every project's root resolves under
that folder and exports land in the wrong place. Run from the workspace root,
pass `--directory .`, and select projects through `include`/`exclude`, or
`--projects`/`--tags`.

### Graphing a workspace the process is not standing in

A configuration may name a **`projectGraph`** file, relative to the workspace
root: the JSON `nx graph --file=graph.json` emits, read instead of resolving
one. It is a configuration field rather than a flag because what graph a run
reads is a property of the workspace being described.

**A supplied graph is trusted, not validated.** Only a file that is not a
project graph at all is refused, by name. A stale or hand-edited graph produces
a diagram that is wrong rather than one that fails. The `nestjsModules` level
still boots each container and the `fileImports` level still builds a real
`ts.Program`, so those need real files on disk.

## Three graph types, plus the workspace

Each is keyed by name in a project's own file:

| Key             | What it exports                                                               | Which projects appear                                                                              |
| --------------- | ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `nxProjects`    | A project's one-hop Neighborhood — what it depends on, and what depends on it | Every project the Nx graph knows, except the workspace root itself                                 |
| `nestjsModules` | A project's NestJS module import graph                                        | Only projects tagged `framework:nestjs`                                                            |
| `fileImports`   | A project's own file-level import graph, per language                         | TypeScript: any project with a tsconfig at `projectTsconfigPath`; Python: tagged `language:python` |

Each type also has a whole-workspace graph, configured under `workspace` in
the workspace configuration. It is exported **once for the repository**, has no
per-project override, and is unaffected by `include`/`exclude`; its node set is
what `--projects`/`--tags` narrow. A project a graph type does not apply to
never appears in that type's results, so configuring a type for every project
costs nothing.

## `--projects` and `--tags` select projects from the command line

Both take a **comma-separated** list and do two things:

```bash
codependix map --write --projects widgets,tools/reporting --config <path>
codependix map --write --tags framework:nestjs,language:python --config <path>
```

**They widen what gets exported.** A project participates when _anything_
claims it: an `include` glob, a `--projects` glob, or a `--tags` tag.
`exclude` still wins over all three. `--projects` matches as a glob against a
project's **name or workspace-relative root**; `--tags` matches Nx tags
exactly.

**They narrow what gets drawn and judged.** A selection narrows every
whole-workspace graph to the selected projects (so an edge to an unselected
project is not drawn) and makes them the only projects `--check boundaries`
judges. Do not `--write` with a selection when a `workspace` destination is
configured, or the narrowed graph is written into it.

**The gate builds over their dependencies.** `--check boundaries` builds every
level over the selected projects plus everything they transitively depend on,
and charges each finding to projects. A finding fails the run only when charged
to a selected project; one charged only to a dependency is logged as a
non-failing note "in dependency". `--no-dependencies` builds over the selection
alone: faster, but a cycle closing through a dependency goes unseen, so keep it
for local iteration. `--dependencies` is the default.

**A selection that matches nothing is refused**, in every mode. **One that
matches in part is warned about**: `--projects widgets,typo` judges `widgets`
and logs `🕸️ Ignored selection entries that matched no project` on stderr,
exit code unchanged.

## Gating one project at a time

`--check boundaries --projects <name>` is a per-project gate from a plain
shell, and an Nx workspace gets it inferred. The `@codependix/nx` plugin adds a
cached `codependix-bound` target to every project described by a
`project.json`, except the workspace root, running exactly that command from
the workspace root under the loader NestJS needs:

```bash
nx run my-project:codependix-bound   # one project
nx affected -t codependix-bound      # only what a change touched
```

Each project's gate fails for findings charged to that project: the project
owning a forbidden edge, and every project on a cycle. A dependent that merely
builds on a broken project prints the finding as a note and passes; reproduce a
failure by running the gate of the project it names.

The cache keys on the project, its dependencies, the configuration, and the
codependix command line. A cached gate selecting projects other than its own is
refused unless the target sets `cache: false`. The target declares no
configurations, so an aggregator run with `--configuration=check` falls through
to its defaults.

## What the run reports

Every graph-type pass is attempted regardless of whether an earlier one
failed, and one project's failure is isolated to that project: a missing
README under `--check reports`, or a NestJS project that fails to boot its
container, is collected while every other project still runs.

Three findings fail the run:

- **Failures** — projects that raised before their exports could be resolved,
  or whose graph could not be built to judge.
- **Stale exports** — under `--check reports`, destinations that disagree with
  a freshly built graph.
- **Boundary violations** — under `--check boundaries`, edges and cycles
  breaking a declared rule. Each names its level, scope, rule, both endpoints,
  the charged project or projects, and the rule's reason. They go to the
  console and the exit code, and into a report only when `--format`,
  `--json-output`, or `--markdown-output` asks. Exports spliced into READMEs
  never hold them.

A project resolving to `target: "none"` is left out of the results entirely, so
a `--check reports` run reporting `0` projects was configured to produce
nothing.

## The boundary report

Give a `--check boundaries` run `--format json`, `--json-output`, or
`--markdown-output` and it prints its findings: a `boundaries` key in JSON, a
`### Boundaries` section in Markdown. Without one of those flags a
boundaries-only run prints nothing on standard output.

```bash
codependix map --check boundaries --projects my-project --format json --config <path>
```

`boundaries.judgedProjects` lists the projects whose findings fail the run.
Each entry of `violations` and `failures` carries the charged `projects` and a
`verdict`: `fail` fails the run, `note` is a finding in a dependency and does
not. A `failures` entry also names `ownerProject` when the failing class
belongs to a different project than the container that failed. Read the `fail`
rows and leave `note` rows to the dependency's own gate.

A failure at the `nxProjects` level (the project graph could not be built) is
charged to every judged project; with more than one it prints as `all N judged
projects`, and the Markdown report lists it once under `#### All judged
projects`. Every other level builds per project, so its failure is charged to
that one project.

## Printing a fresh graph

Graphs print to standard output (or `--json-output`) only for a run that
touches exports (`--check reports` or `--write`), and only for graph types with
a `workspace` destination configured. `--check reports --format json` therefore
prints the current whole-workspace graphs without changing any file; its exit
code says whether committed exports are stale, which you can ignore when
reading the output.

## Reading an export

A Markdown destination writes a Mermaid diagram. In anchor mode it is spliced
between two HTML comment markers naming the anchor:

````markdown
<!-- codependix:start name="codependix-nx-projects" -->

```mermaid
graph LR
  widgets["widgets"]
  logger["logger"]
  widgets --> logger
  classDef subject fill:#7c3aed,color:#fff,stroke:#4c1d95,stroke-width:2px
  class widgets subject
```

<!-- codependix:end name="codependix-nx-projects" -->
````

The highlighted `subject` node is the project the Neighborhood is centered on.
Node identifiers are sanitized, so read the quoted label. A dashed edge is an
implicit dependency Nx inferred from configuration, not from code.

A JSON destination writes the graph's own shape:

- Nx Neighborhood: `dependencies`, `dependents`, `edges` (each with `implicit`),
  `projectName`.
- File imports: `fileNames`, `edges`, `isolatedFileNames`, `projectName`.
- NestJS modules: `nodes`, `edges`, `ambientModuleNames`,
  `isolatedModuleNames`, `projectName`.
- Workspace graphs: `edges` plus `projectNames`, `fileNames`, or `moduleNames`;
  files and modules are qualified `project/name`.

To use a committed graph to answer a question, reach for `codependix-navigate`;
to review a change's new edges, `codependix-review`.

## Never hand-edit inside the markers

The next `--write` replaces an anchor block wholesale, so a diagram edited by
hand is a diff that silently disappears on the following run.

**Re-running `--write` is the entire fix for a stale `--check reports`.** It is
never the fix for a `--check boundaries` failure: that is a real edge in real
code. Reach for `codependix-triage` for either, and `codependix-configure` to
read or change the rules.
