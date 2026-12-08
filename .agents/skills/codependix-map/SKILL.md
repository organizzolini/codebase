---
name: codependix-map
description: "Run codependix map checks, answer what-depends-on-what questions, fix a failed run, configure boundary rules."
license: MIT
---

# Mapping a workspace with codependix

Codependix reads what each project in an Nx workspace depends on and renders it
as three graphs: the Nx project graph, a NestJS project's module graph, and a
project's file-level import graph (TypeScript, and Python for projects tagged
`language:python`). It writes each graph to the destinations the configuration
names (a JSON file, a Markdown anchor block spliced into an existing file, or
both) and judges the graphs against declared boundary rules.

One skill covers all of it, because the same graphs serve every moment: run
the map, read what it drew, answer a question from it, act on a failure.
Reviewing whether a change's new edges make sense is `codependix-review`.

## The configuration decides everything

Which graphs are written, for which projects, and where, is a function of the
configuration, not of flags. The one command is `codependix map`, and every
run names its configuration with `--config <path>`: the flag is required,
nothing is searched for, and a relative path resolves against the working
directory.

> **A configuration that selects no project, or a project with no file of its
> own, resolves every graph type to `target: "none"` and produces nothing.**
> The run exits 0 and writes no files. A `--write` that wrote nothing is a
> configuration question; see `references/failures.md`.

Writing or changing the configuration is `references/configuration.md`.

## Running it

`--check` takes a comma-separated set and names which finding fails the run:

| Mode                 | Meaning                                                               |
| -------------------- | --------------------------------------------------------------------- |
| `--check boundaries` | Fails on an edge or cycle breaking a declared rule. Writes nothing    |
| `--check reports`    | Fails on a destination no longer holding what a fresh run would write |
| `--write`            | Writes every configured export                                        |

```bash
codependix map --write --config <path>
codependix map --check boundaries --directory . --config <path>
codependix map --check reports --directory . --config <path>
```

- **Always name the mode.** Naming neither `--check` nor `--write` is asked
  about at a terminal and refused everywhere else, so an agent's run fails
  naming the flag. A bare `--check` is refused too.
- `--write --check boundaries` is legal. `--write --check reports` is refused:
  an export cannot be stale in the run that just wrote it.
- A broken boundary is caused by the branch, so it gates every branch. A stale
  export moves with the workspace, so gating it fails every branch that
  changed a project graph.
- `-d, --directory` is the workspace root every project's path resolves
  against, not a subtree to scan. Run from the root with `--directory .` and
  select projects with `include`/`exclude`, `--projects`, or `--tags`.
- `-f, --format markdown|json` picks what prints to standard output;
  `--json-output <path>` and `--markdown-output <path>` also write the combined
  output. Diagnostics go to standard error, so JSON stays parseable.
- `--no-nx-projects`, `--no-nestjs-modules`, and `--no-file-imports` skip one
  graph type. **A skipped type also skips its boundary rules**, so a green
  `--check boundaries` run with one is a weaker gate: local iteration only.
- Graphs print to standard output only for a run that touches exports
  (`--check reports` or `--write`), and only for types with a `workspace`
  destination. `--check reports --format json` prints the current
  whole-workspace graphs without changing a file; ignore its exit code then.

### Selecting projects

`--projects` (globs against a project's name or workspace-relative root) and
`--tags` (exact Nx tags) take comma-separated lists. They **widen** what is
exported (any claim by `include`, `--projects`, or `--tags` participates;
`exclude` still wins) and **narrow** what is drawn and judged: whole-workspace
graphs draw only the selection, and `--check boundaries` judges only it. Do
not `--write` with a selection when a `workspace` destination exists, or the
narrowed graph overwrites it.

`--check boundaries` builds over the selection plus its transitive
dependencies. A finding fails the run only when charged to a selected project;
one charged to a dependency is a non-failing note, "in dependency".
`--no-dependencies` judges the selection alone: faster, but a cycle closing
through a dependency goes unseen. A selection matching nothing is refused; one
matching in part is warned about on stderr.

### The per-project gate

In an Nx workspace the `@codependix/nx` plugin infers a cached
`codependix-bound` target for every project with a `project.json`:

```bash
nx run my-project:codependix-bound   # one project
nx affected -t codependix-bound      # only what a change touched
```

Each gate fails for findings charged to its own project. A dependent that
merely builds on a broken project prints a note and passes; reproduce a
failure by running the gate of the project it names.

## Reading the output

**Boundary report.** A `--check boundaries` run prints findings only when given
`--format json`, `--json-output`, or `--markdown-output`: a `boundaries` key
in JSON, a `### Boundaries` section in Markdown. `boundaries.judgedProjects`
lists the projects that can fail; each entry of `violations` and `failures`
carries the charged `projects` and a `verdict`. Read the `fail` rows and leave
`note` rows to the dependency's own gate.

**Mermaid.** A Markdown destination writes a diagram, in anchor mode between
two comment markers naming the anchor:

````markdown
<!-- codependix:start name="codependix-nx-projects" -->

```mermaid
graph LR
  widgets["widgets"]
  widgets --> logger
  class widgets subject
```

<!-- codependix:end name="codependix-nx-projects" -->
````

The highlighted `subject` node is the focal project. Node identifiers are
sanitized, so read the quoted label. A dashed edge is an implicit dependency
Nx inferred from configuration, not from code.

**JSON.** The graph's own shape: Nx Neighborhood `dependencies`, `dependents`,
`edges` (each with `implicit`), `projectName`; file imports `fileNames`,
`edges`, `isolatedFileNames`; NestJS `nodes`, `edges`, `ambientModuleNames`,
`isolatedModuleNames`; workspace graphs `edges` plus `projectNames`,
`fileNames`, or `moduleNames`, qualified `project/name`.

**Never hand-edit inside the markers.** The next `--write` replaces the block
wholesale, so an edited diagram silently disappears.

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

References: `references/failures.md` (a failed or drifting run) and
`references/configuration.md` (writing the configuration and rules).
