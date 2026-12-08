---
name: codependix-review
description: "Review a change's new dependency edges for sense. Use when reviewing a branch, PR, or refactor."
license: MIT
---

# Reviewing a change through its dependency graph

`codependix map --check boundaries` answers "does every edge obey a declared
rule?". This skill answers a different question: **does each new dependency
between files, modules, and packages make sense?** A rule can allow an edge
that has no reason to exist, so the gate is a floor. If an edge does not read
sensibly, the fix is a rename or a refactor, never a looser rule.

Review the change, not the repository: only edges the change added or removed,
plus what they newly expose.

## 1. Start from a green floor

```bash
codependix map --check boundaries --projects <changed>,<changed2> --format json --config <path>
```

Read the `fail` rows first; fixing them is the `codependix-map` skill's job
(`references/failures.md`). `note` rows belong to a dependency's own gate. Everything below assumes
the floor is green.

## 2. Find the new edges

An edge only in the fresh graph is a **new dependency**; one only in the older
graph was **removed**. Both matter: a removal can orphan a file or module.

Print the current whole-workspace graphs without changing any file (this needs
a `workspace` destination configured for the type, and the exit code only says
whether committed exports are stale, so ignore it):

```bash
# Nx level: cheap, so leave it unscoped
codependix map --check reports --format json --no-file-imports --no-nestjs-modules --config <path> > head-nx.json

# File imports and NestJS: costly, so scope them to the changed projects
codependix map --check reports --format json --no-nx-projects --projects <changed> --config <path> > head-deep.json
```

Take the older graph from a checkout of the base ref (run the same command
there), not only from committed exports: committed exports may be stale
relative to their own commit. Compare edge lists:

```bash
edges() { jq -r '.nxProjects.edges[] | "\(.source) --> \(.target)"' "$1" | sort; }
comm -13 <(edges base-nx.json) <(edges head-nx.json)   # new
comm -23 <(edges base-nx.json) <(edges head-nx.json)   # removed
```

For `fileImports` and `nestjsModules` read `.fileImports.edges` and
`.nestjsModules.edges`; nodes are qualified `project/name`.

- A `--projects` selection draws only edges **between selected projects**, so
  to see a changed project's new edge into an unselected one, select both.
- Never `--write` with a selection when a `workspace` destination exists: the
  narrowed graph overwrites the committed one.
- Without a workspace destination, `--write` regenerates each project's
  committed exports; read `git diff` of them, then restore the files.
- A multi-hop question ("can A now reach B through the new edge?") is
  `codependix path A B --config <path>` run at both refs; see
  `codependix-map`. A new path between nodes that had none is a bigger
  event than the single edge.

## 3. Read each edge as a sentence

At every level, say "A needs B":

| Level               | Sentence                                                    |
| ------------------- | ----------------------------------------------------------- |
| Nx neighborhood     | "The `calendar-ui` package needs the `lexicon-db` package." |
| File imports        | "`formatter.ts` needs `database-client.ts`."                |
| NestJS module graph | "`ReportsModule` needs `BillingModule` in the container."   |

If the sentence sounds odd, the edge is wrong or one of the two names is.

## 4. Symptom, cause, change

| Symptom                                            | Likely cause                         | Change                                                       |
| -------------------------------------------------- | ------------------------------------ | ------------------------------------------------------------ |
| A foundation package depends on a feature package  | Layers inverted                      | Move the shared thing down, or invert the dependency         |
| Two sibling features depend on each other          | A third concept hides inside both    | Extract it                                                   |
| A package imports another to reuse one helper      | The helper is in the wrong place     | Move it to where both can depend on it                       |
| A new cross-project edge for a type only           | The type is a shared contract        | Put the contract in the lowest package that needs it         |
| A file imports a sibling's internals               | The public surface is incomplete     | Export it deliberately, or reconsider the split              |
| A cycle at any level                               | Responsibility spread over two nodes | Move one side. A cycle is never a rule to relax              |
| A module is registered but nothing new consumes it | Registration without need            | Remove it, or find its missing consumer                      |
| A name means different things at either end        | Terminology mismatch                 | Rename one end (`coinagerie-review` for the vocabulary view) |
| An isolated file or module appears                 | Entry point, export, or dead code    | Check which; isolated lists are a shortlist, not proof       |

## 5. Blast radius

For each changed project, read `dependents` in its Nx Neighborhood: that is
what must build against the new shape. A project with many dependents deserves
a higher bar for naming and API care. For a file, the edges pointing at it in
the file import graph are what a rename or move touches.

## 6. Questions to ask

1. Is the **direction** of each new edge the direction the layers say?
2. Does the **count** make sense? A project reaching further than before is a
   growing responsibility.
3. Was the edge added only because a file sits in the wrong package?
4. Do the names at each end belong to one vocabulary?
5. Is there an edge the change could delete by moving one function?

## What not to do

- **Do not add an allow rule, an exclusion, or a boundary-configuration entry**
  to make a finding go away.
- **Do not rename a project or retag it to dodge an edge.** Rules key on names
  and tags, but the dependency is still there.
- **A new dependency-injection edge is caught only by the boundary check
  booting the real container.** Unit tests with mocks pass without it, so run
  `--check boundaries` over the project for any newly injected module.
- Do not hand-edit exported graphs to make a diff look smaller.

## Report

Rank findings: seen at more than one level or by more than one toolchain
review first, then direction and cycles (hard to reverse once others import
them), then names, then everything else. Mark each a **rename**, **refactor**,
or **question** (questions go to the user), quote the edge as evidence, and
state the smallest fix. Say which graph levels you could not gather. Worked
examples and the report template are in `references/report-and-examples.md`. Sibling views on the
same change: `callidescope-review` (call stacks), `coinagerie-review` (words),
`codometer-review` (measurements).
