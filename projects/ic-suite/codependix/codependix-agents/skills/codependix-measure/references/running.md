# Running codependix measure in detail

## Flags

- `-d, --directory` is the workspace root every project's path resolves
  against, not a subtree to scan. Run from the root with `--directory .` and
  select projects with `include`/`exclude`, `--projects`, or `--tags`.
- `-f, --format markdown|json` picks what prints to standard output;
  `--json-output <path>` and `--markdown-output <path>` also write the combined
  output. Diagnostics go to standard error, so JSON stays parseable, unless a
  NestJS project's own file prints when imported: `--json-output` avoids that.
- `--no-nx-projects`, `--no-nestjs-modules`, and `--no-file-imports` skip one
  graph type. **A skipped type also skips its boundary rules**, so a green
  `--check boundaries` run with one is a weaker gate: local iteration only.
- Graphs print to standard output only for a run that touches exports
  (`--check reports` or `--write`), and only for types with a `workspace`
  destination. `--check reports --format json` prints the current
  whole-workspace graphs without changing a file; ignore its exit code then.
- A broken boundary is caused by the branch, so it gates every branch. A stale
  export moves with the workspace, so gating it fails every branch that
  changed a project graph.

## Selecting projects

`--projects` (globs against a project's name or workspace-relative root) and
`--tags` (exact Nx tags) take comma-separated lists. With either, only the
matching projects get per-project graphs, whether or not `include` names them
(`exclude` still wins), so other projects' files are neither written nor
checked. The `workspace` destinations are left alone too: a partial graph is
never compared with, or written over, the committed whole one. Whole-workspace
graphs that print or go to `--json-output`/`--markdown-output` draw only the
selection, and `--check boundaries` judges only it.

`--check boundaries` builds over the selection plus its transitive
dependencies. A finding fails the run only when charged to a selected project;
one charged to a dependency is a non-failing note, "in dependency".
`--no-dependencies` judges the selection alone: faster, but a cycle closing
through a dependency goes unseen. A selection matching nothing is refused; one
matching in part is warned about on stderr.

## The per-project gate

In an Nx workspace the `@codependix/nx` plugin infers a cached
`codependix-measure` target, and a `codependix-compare`, for every project
except the workspace root, declared by a `project.json` or a `package.json`:

```bash
nx run my-project:codependix-measure   # one project
nx affected -t codependix-measure      # only what a change touched
nx run my-project:codependix-compare   # what the branch changed in it
```

Each gate fails for findings charged to its own project. A dependent that
merely builds on a broken project prints a note and passes; reproduce a
failure by running the gate of the project it names. Registering the plugin is
in [nx-gate.md](nx-gate.md).
