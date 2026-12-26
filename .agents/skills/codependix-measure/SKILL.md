---
name: codependix-measure
description: "Run and read codependix: measure to check boundary rules and write dependency graphs, fix a failed run or configure it, answer what depends on what with path; compare to see how a branch changed dependencies."
license: MIT
---

# Running codependix and reading what it says

Codependix reads what each project in an Nx workspace depends on as three
graphs: the Nx project graph, a NestJS project's module graph, and a project's
file-level import graph (TypeScript, and Python for projects tagged
`language:python`). It judges them against declared boundary rules, and can
write each one as a JSON file or a Markdown anchor block.

`@codependix/cli` provides the `codependix` binary, with three commands:

```bash
codependix measure --config <path>                        # where the code stands
codependix compare --config <path> --base origin/main     # what a branch changed
codependix path project-a project-c --config <path>       # how one node reaches another
```

**`measure` says where the dependencies stand**: run it to check boundary rules
or to publish graphs. **`compare` says what a change did to them**: run it
before a review or a pull request. `compare` judges no rule, so it never stands
in for `measure`.

Judging whether a change's new edges make sense is the `codependix-review`
skill.

## The configuration decides everything

Which graphs are written, for which projects, and where, is a function of the
configuration, not of flags. All three commands name it with `--config <path>`:
the flag is required, nothing is searched for, and a relative path resolves
against the working directory.

> **A configuration that selects no project, or a project with no file of its
> own, resolves every graph type to `target: "none"` and produces nothing.**
> The run exits 0 and writes no files. A `--write` that wrote nothing is a
> configuration question; see `references/failures.md`.

## `measure`: check and write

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

- **A bare `measure` is `--check boundaries`**, and so is the Nx target's
  `check`, its default. Both judge graphs built fresh and **never judge the
  committed ones**: only `--check reports` does that. A `--check` with no value
  is refused.
- `--write --check boundaries` is legal. `--write --check reports` is refused:
  an export cannot be stale in the run that just wrote it.
- Run from the workspace root with `--directory .`, and select projects with
  `--projects` or `--tags`. Selection, `--format`, output paths, skipped graph
  types, and the per-project `codependix-measure` gate are in
  `references/running.md`.
- Graphs, boundary findings, Mermaid blocks, and JSON shapes are explained in
  `references/reading-output.md`. **Never hand-edit inside the anchor
  markers**: the next `--write` replaces the block wholesale.

## `compare`: what a branch changed

```bash
codependix compare --config <path> --base origin/main
```

It measures where the branch left `--base` and the working tree (or `--head`),
both under the after side's copy of the configuration, and prints only what
changed: cycles new, changed, or gone, then dependencies added and removed. It
exits `0` whatever changed, and fails only when it cannot compare. Nothing
changed prints `No dependencies changed.`

In a workspace using the `@codependix/nx` plugin, run a project's
`codependix-compare` target. Flags and how to read the report are in
`references/comparison-reports.md`.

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

| Need                                                         | Open                               |
| ------------------------------------------------------------ | ---------------------------------- |
| Comparing a branch, or reading a comparison report           | `references/comparison-reports.md` |
| Flags, project selection, the per-project gate command       | `references/running.md`            |
| Reading boundary reports, Mermaid, and JSON                  | `references/reading-output.md`     |
| A failed, stale, or empty run; a rejected command line       | `references/failures.md`           |
| Config files, graph types, targets, destinations, globs      | `references/configuration.md`      |
| Writing `boundaries` rules, selectors, and charging          | `references/boundary-rules.md`     |
| Registering `@codependix/nx` and the gate's executor options | `references/nx-gate.md`            |
