---
name: codependix-navigate
description: "Answer dependency questions from codependix: paths, blast radius, what imports a file. Use when tracing what a change touches."
license: MIT
---

# Navigating a codebase with codependix

Codependix builds and queries dependency graphs across Nx workspaces, NestJS
containers, and file-level TypeScript and Python imports. When asking "how does
X reach Y?", "what breaks if I change Z?", or "what does this package depend
on?", use codependix commands to query relationships directly, or read graphs
already committed to disk. To judge whether a change's new dependencies make
sense, use the `codependix-review` skill.

## Command first: querying dependency paths

Reach for `codependix path` to trace the shortest directed path between two
nodes without parsing diagrams or grepping source by hand. Every invocation
names the configuration with `--config <path>`, because nothing is searched for
and there is no default.

```bash
# How does project-a reach project-c?
codependix path project-a project-c --config <path>

# How does one file import another? Files are qualified with their project.
codependix path my-app/src/auth/auth.service.ts my-app/src/users/user.entities.ts --config <path>

# What NestJS modules connect two modules? Modules are qualified with their project.
codependix path my-app/AuthModule my-app/DatabaseModule --config <path>
```

Nodes are named per graph level: an Nx project name, `project/relative/file.ts`,
or `project/ModuleClassName`. The query runs against every enabled level and
prints one section per level (Nx Neighborhood, File Imports, NestJS Module
Graph); a level that does not know a node reports no path, so read the section
that fits the node.

### Path query flags and narrowing

A full-workspace query parses Nx projects, TypeScript programs, and container
registrations, so narrow it:

| Flag                    | Purpose                                                            |
| ----------------------- | ------------------------------------------------------------------ |
| `-f, --format <format>` | Output format: `markdown` (default), `json`, or `mermaid`          |
| `--no-nx-projects`      | Skip the Nx project graph level                                    |
| `--no-file-imports`     | Skip the file-level import level                                   |
| `--no-nestjs-modules`   | Skip the NestJS container level (the slowest: it boots containers) |
| `--projects <names>`    | Comma-separated project names or globs to search across            |
| `--tags <tags>`         | Comma-separated Nx project tags to search across                   |
| `-d, --directory <dir>` | Workspace root whose Nx project graph to read                      |
| `--config <path>`       | **Required.** Path to the codependix configuration file            |

Without `--projects` or `--tags` every project is searched, whatever `include`
says. A selection narrows the graphs to those projects, so a path through an
unselected project is not found.

### Path results

- **Path found**: the shortest directed path, for example
  `` `project-a` → `project-b` → `project-c` ``.
- **No path**: `_No path connects "<from>" to "<to>"._` (a `null` path in
  JSON), exit 0. A missing path is an answer, not an error.

## When to read a committed diagram instead of running the CLI

Before running a command, check whether the question is already answered by
exports committed in the repository:

1. **A project's own exports.** Wherever the workspace's configuration points
   them (often a `README.md` section headed `## 🕸️ Codependix`, between
   `<!-- codependix:start name="..." -->` markers, or a JSON file).
2. **Immediate blast radius (1 hop):** the **Nx Neighborhood** lists a
   project's `dependencies` and its `dependents`.
3. **Internal file structure:** the **File Imports** graph lists file-to-file
   imports and isolated files within a project.
4. **Container structure:** the **NestJS Module Graph** lists wired modules.
5. **Whole-workspace structure:** a configured workspace graph, if any.

A committed graph reflects the repository at the last `codependix map --write`,
which on some workspaces runs only on the default branch, so check freshness
(below) before trusting it for a branch.

**Cost rule of thumb:** read committed diagrams for single-hop dependencies and
local file layout (instant). Run `codependix path` for multi-hop paths,
cross-project reachability, or uncommitted changes.

## The graph types and their questions

| Graph                   | Scope                         | Answers                                                                           |
| ----------------------- | ----------------------------- | --------------------------------------------------------------------------------- |
| **Nx Neighborhood**     | Project (and the workspace)   | What one project reaches (dependencies) and who breaks if it changes (dependents) |
| **NestJS module graph** | Container (and workspace)     | What modules the DI container wires together at runtime                           |
| **File import graph**   | Project files (and workspace) | File-to-file imports, cycles, and local refactoring fan-out                       |

Each also exists as a whole-workspace graph when the configuration exports one.

## Interpreting graph artifacts

### Nx Neighborhood: blast radius

A Neighborhood covers **one hop in each direction** from the focal project
(highlighted in diagrams):

- **`dependents` is the blast radius** of a breaking change: every listed
  project must build against the new shape. For deeper layers, walk outward
  neighborhood by neighborhood or run `codependix path`.
- **`dependencies` is what the project needs.**
- Dashed edges (`implicit: true` in JSON) are dependencies Nx inferred from
  configuration rather than from code.

### File import graph: refactoring and moves

Edges are strictly **between files inside the same project**; external
packages and cross-project imports are excluded by design (they live in the Nx
Neighborhood).

- **`isolatedFileNames` is a shortlist to investigate, not dead code.** An
  isolated file may be an entry point, an export, or configuration.
- **Cycles are real:** an import cycle within a project produces `undefined`
  bindings or initialization-order bugs. Walk its edges to find where to
  decouple.
- Renaming a file? Edges pointing at the old path show the exact blast radius.

### NestJS module graph: DI container wiring

Built by exploring the container in preview mode:

- **Ambient modules:** a module imported by all the others (in a container of
  at least four) has its edges omitted to cut noise. It is listed under
  `ambientModuleNames` and drawn with rounded corners.
- A module an application's root never reaches is absent; a library with no
  configured root is explored from every `*.module.ts` it defines.
- `isolatedModuleNames` lists modules with no drawn edge.

## Confirming freshness before trusting committed graphs

```bash
# Is any committed export stale? Changes no file.
codependix map --check reports --config <path>

# Refresh every committed export
codependix map --write --config <path>
```

If committed graphs are stale with respect to local edits, re-run
`codependix map --write` or use `codependix path`, which always reads source.
