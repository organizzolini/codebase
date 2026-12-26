---
name: codependix-map
description: "Run codependix measure checks, answer what-depends-on-what questions, fix a failed run, configure boundary rules."
license: MIT
---

# Mapping a workspace with codependix

Codependix reads what each project in an Nx workspace depends on and renders it
as three graphs: the Nx project graph, a NestJS project's module graph, and a
project's file-level import graph (TypeScript, and Python for projects tagged
`language:python`). It writes each graph to the destinations the configuration
names (a JSON file, a Markdown anchor block spliced into an existing file, or
both) and judges the graphs against declared boundary rules.

One skill covers all of it: measure the graphs, read what was drawn, answer a question
from it, act on a failure. Reviewing whether a change's new edges make sense is
`codependix-review`.

## The configuration decides everything

Which graphs are written, for which projects, and where, is a function of the
configuration, not of flags. The one command is `codependix measure`, and every
run names its configuration with `--config <path>`: the flag is required,
nothing is searched for, and a relative path resolves against the working
directory.

> **A configuration that selects no project, or a project with no file of its
> own, resolves every graph type to `target: "none"` and produces nothing.**
> The run exits 0 and writes no files. A `--write` that wrote nothing is a
> configuration question; see `references/failures.md`.

## Running it

`--check` takes a comma-separated set and names which finding fails the run:

| Mode                 | Meaning                                                               |
| -------------------- | --------------------------------------------------------------------- |
| `--check boundaries` | Fails on an edge or cycle breaking a declared rule. Writes nothing    |
| `--check reports`    | Fails on a destination no longer holding what a fresh run would write |
| `--write`            | Writes every configured export                                        |

```bash
codependix measure --write --config <path>
codependix measure --check boundaries --directory . --config <path>
codependix measure --check reports --directory . --config <path>
```

- **A bare `measure` is `--check boundaries`.** It never checks `reports`,
  which only `--check reports` does. A `--check` with no value is refused.
- `--write --check boundaries` is legal. `--write --check reports` is refused:
  an export cannot be stale in the run that just wrote it.
- Run from the workspace root with `--directory .`, and select projects with
  `--projects` or `--tags`. Selection, `--format`, output paths, skipped graph
  types, and the per-project `codependix-measure` gate are in
  `references/running.md`.
- Graphs, boundary findings, Mermaid blocks, and JSON shapes are explained in
  `references/reading-output.md`. **Never hand-edit inside the anchor
  markers**: the next `--write` replaces the block wholesale.

## Comparing a branch

```bash
codependix compare --base origin/main --config <path>
```

It prints the dependencies and cycles added, changed, and removed since the
branch left `--base`, or one sentence when nothing changed, and exits 0 either
way. `--head`, `--projects`, `--tags`, `--maximum-characters`, and `--output`
narrow or redirect it.

## Answering dependency questions

Reach for `codependix path` to trace the shortest directed path between two
nodes, without grepping source or parsing diagrams:

```bash
codependix path project-a project-c --config <path>
codependix path my-app/src/auth/auth.service.ts my-app/src/users/user.entities.ts --config <path>
codependix path my-app/AuthModule my-app/DatabaseModule --config <path>
```

Nodes are an Nx project name, `project/relative/file.ts`, or
`project/ModuleClassName`. The query runs against every enabled level and
prints one section per level; a level that does not know a node reports no
path, so read the section that fits. **No path is an answer, not an error**
(exit 0, `null` in JSON). Accepts `-f markdown|json|mermaid`, the
`--no-*` level skips, `--projects`, `--tags`, and `-d`. Narrow it: the NestJS
level boots containers and is slowest. Without a selection every project is
searched, whatever `include` says, and a selection hides paths through
unselected projects.

**Cost rule:** read committed diagrams for single-hop dependencies and local
file layout (instant); run `codependix path` for multi-hop paths,
cross-project reachability, or uncommitted changes. Committed graphs reflect
the last `--write`, so confirm freshness first with `--check reports`.

| Question                         | Read                                                                                   |
| -------------------------------- | -------------------------------------------------------------------------------------- |
| What breaks if I change project? | Its Nx Neighborhood `dependents`: one hop. Go deeper with `codependix path`            |
| What does it need?               | `dependencies`; dashed or `implicit: true` edges come from configuration               |
| What imports this file?          | Edges pointing at it in the file import graph: the exact blast radius of a rename      |
| How are modules wired?           | The NestJS module graph; an ambient module (imported by all) has its edges omitted     |
| Is this file dead?               | `isolatedFileNames` is a shortlist (entry points and exports look isolated), not proof |

File import edges stay inside one project; cross-project and external
imports live in the Neighborhood. An import cycle within a project causes
`undefined` bindings or initialization-order bugs: walk its edges to find the
side to decouple.

## Guardrails

- **A boundary violation or cycle is a finding, never a rule to loosen.** It
  is a real edge in real code, so a re-run never fixes it. Never narrow a
  selector, add an exclusion, or delete a rule to go green.
- **A stale `--check reports` means `--write`.** That is the entire fix.
- **A `--write` that produced nothing means check the configuration and
  anchors**, not the tool: `references/failures.md` lists the order.
- A diagram showing something alarming is a real finding about the code even
  when no rule condemns it; the fix belongs in the code.
- A stale export is not a conformetry difference, and the anchor markers are
  codependix's own syntax: no generator or conformance check fixes them.

## Which reference to open

| Need                                                         | Open                           |
| ------------------------------------------------------------ | ------------------------------ |
| Flags, project selection, the per-project gate command       | `references/running.md`        |
| Reading boundary reports, Mermaid, and JSON                  | `references/reading-output.md` |
| A failed, stale, or empty run; a rejected command line       | `references/failures.md`       |
| Config files, graph types, targets, destinations, globs      | `references/configuration.md`  |
| Writing `boundaries` rules, selectors, and charging          | `references/boundary-rules.md` |
| Registering `@codependix/nx` and the gate's executor options | `references/nx-gate.md`        |
