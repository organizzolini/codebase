# What a run measures

What a scoped run covers and what the call graph contains.

## What a scoped run measures

`--directories` narrows a run to the named project directories, but the trace
builds a program for each of them and for every project they transitively
import, their **dependency closure**. A call into another workspace package
lands on a real frame, so a scoped run reports frames and rows for packages it
was never pointed at. That is the closure, not a leak.

- **A depth that moved without an edit** is usually an earlier
  under-measurement being corrected: unowned code used to be treated as an
  external leaf, so stacks stopped silently at a package boundary.
- **A scoped depth is a measurement, not a floor**; `≥` still means only an
  unfollowable call.
- **The closure runs downward only.** Dependents are not built, so callers
  outside the closure do not exist to the run. For a rename, trace wide enough
  to contain every consumer.
- **Publishing does not widen with measurement.** A scoped run writes
  destinations only for the projects it was scoped to.

## What the graph contains

| Written as            | Resolved to                                                |
| --------------------- | ---------------------------------------------------------- |
| `helper()`            | The symbol at the callee, unwrapped through import aliases |
| `this.service.load()` | The symbol at the member name (the injected case)          |
| `provider.ingest()`   | Every class structurally satisfying the interface, capped  |
| `super.run()`         | The base declaration the checker resolves to               |
| `new Thing()`         | The constructor, when it has a body                        |
| `list.map(callback)`  | The callback as its own frame; `map` itself is external    |
| `target[key]()`       | Nothing; recorded as unfollowable                          |

- **Only the caller's own program supplies implementations**: a port call does
  not reach an adapter the calling project never imports.
- **The workspace root and excluded projects** are not traced into from other
  projects. A project is a folder with a tsconfig at `projectTsconfigPath`,
  whatever manifest it has.
- **A root above other projects** is traced only when it has a configuration of
  its own, and for its own files alone. A single project at the root is traced
  like any other. Reports name the root `.`.
- **Structural matching is not optional**: classes satisfy interfaces without
  `implements`. A caller list may therefore include a class that never calls
  the callable at runtime. The cap is a fixed constant; an implausibly wide
  result is a fan-out to inspect, not a number to raise.
- **A computed member call resolves to nothing**, so `breadth` does not fully
  cover a rename in code that dispatches through computed names.
- **Calls into installed dependencies are leaves**, so an upgrade moves no
  number. A call into another workspace project is a real frame.
- **Cycles are collapsed before depth is measured**, so numbers do not move
  between runs. Do not "fix" recursion because callidescope mentioned it.
