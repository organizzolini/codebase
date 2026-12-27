# Boundary rules

Destinations say where an export is written; `boundaries` says what the graphs
must look like, keyed by level, gated by `--check boundaries`.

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
};
```

Levels are `nxProjects`, `nestjsModules`, and `fileImports` (nested by language
as `{ typescript, python }`). Rule kinds:

| Kind      | Reports                                                           |
| --------- | ----------------------------------------------------------------- |
| `forbid`  | An edge whose source matches `from` and whose target matches `to` |
| `allow`   | An edge leaving `from` for anywhere `to` does not claim           |
| `acyclic` | A cycle among the nodes `nodes` selects, defaulting to every node |

A selector's fields are glob lists that **narrow** each other: every stated
field must match; within one field one glob is enough.

| Field     | Matches                                                     | Carried at                                        |
| --------- | ----------------------------------------------------------- | ------------------------------------------------- |
| `id`      | A project name, file path, or module class name             | every level                                       |
| `path`    | A workspace-relative project root, or project-relative file | every level; a module's is the file declaring it  |
| `project` | The Nx project a node belongs to                            | every level                                       |
| `tags`    | The node's Nx tags                                          | `nxProjects`                                      |

An access rule may narrow **which edges** it judges with `edges`:
`{ implicit: false }` sees only import-backed edges (what
`@nx/enforce-module-boundaries` sees), `{ implicit: true }` only
`implicitDependencies` ones; unset judges both. Only the Nx level draws an
implicit edge.

- **A selector naming a field its level lacks matches nothing**, not
  everything: `tags` at `nestjsModules` selects no module. Neither does `path`
  a module of another package, whose file is unknown.
- **A selector stating no field is refused** by the schema.
- **`message` is appended to the generated sentence.** Write it as the _why_.
- **A level with no rules is never built.** `nestjsModules` rules boot every
  container; `fileImports.typescript` rules build a `ts.Program` per project.
  Declare only the levels you gate.
- **A level with rules needs a project to judge.** When no project of the
  workspace has a graph with a node at that level, every judged project fails.
  When only the selection lacks one, the run passes and warns, naming the level.

**Write rules that already hold.** A rule that arrives red is a backlog, not a
gate. Verify a candidate against the whole workspace before committing it.

| Finding                                           | Charged to                                                           |
| ------------------------------------------------- | -------------------------------------------------------------------- |
| `forbid` match, or an edge no `allow` rule covers | The project owning the edge's **source**, and no other               |
| `acyclic` cycle                                   | Every project owning a node on the cycle                             |
| Container that cannot boot                        | The project whose container failed, naming the failing class's owner |

A project that merely depends on a broken one sees a note and passes, so write
a rule with the source project in mind.
