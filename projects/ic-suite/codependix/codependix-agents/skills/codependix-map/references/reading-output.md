# Reading what codependix produced

## Boundary report

A `--check boundaries` run prints findings only when given `--format json`,
`--json-output`, or `--markdown-output`: a `boundaries` key in JSON, a
`### Boundaries` section in Markdown. `boundaries.judgedProjects` lists the
projects that can fail; each entry of `violations` and `failures` carries the
charged `projects` and a `verdict`. Read the `fail` rows and leave `note` rows
to the dependency's own gate.

## Mermaid

A Markdown destination writes a diagram, in anchor mode between two comment
markers naming the anchor:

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

## JSON

The graph's own shape: Nx Neighborhood `dependencies`, `dependents`, `edges`
(each with `implicit`), `projectName`; file imports `fileNames`, `edges`,
`isolatedFileNames`; NestJS `nodes`, `edges`, `ambientModuleNames`,
`isolatedModuleNames`; workspace graphs `edges` plus `projectNames`,
`fileNames`, or `moduleNames`, qualified `project/name`.

**Never hand-edit inside the markers.** The next `--write` replaces the block
wholesale, so an edited diagram silently disappears.
