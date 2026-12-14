# Codometer tree ceilings

`tree` holds every directory to one ceiling and counts the directories that
broke it. This workspace declares three statistics, each gated by a limit:

```ts
custom: [
  { label: "Directory Breadth", tree: { exclude: ["**/migrations"], exempt: ["."], maximumBreadth: 12 } },
  {
    label: "Broad Directories",
    tree: { exclude: ["**/migrations"], exempt: ["."], exemptHolding: ["*.resolver.ts"], maximumBreadth: 8 },
  },
  { label: "Directory Depth", tree: { exclude: ["**/migrations"], maximumDepth: 12 } },
],
limits: [
  { metric: "custom.Directory Breadth", value: 0 },
  { metric: "custom.Broad Directories", value: 3 }, // this project's own measured count
  { metric: "custom.Directory Depth", value: 0 },
],
```

- **Directory Breadth** is the hard ceiling: no folder holds more than 12
  entries, so its limit is `0`.
- **Broad Directories** is a ratchet. It counts the folders over 8 entries, and
  each project's limit is its own measured count, written in that project's
  `codometer.config.ts`. The count is judged per project and only descends:
  narrow a folder and lower the number, never raise it. A GraphQL module,
  which holds a `*.resolver.ts`, answers only to the 12 (`exemptHolding`).
  Eight is the goal for every folder; a ceiling of 6 was measured and not
  adopted.
- **Directory Depth** may rise in the commit that lowers a folder's breadth,
  because nesting a part adds a level, so its ceiling sits above the deepest
  folder.

`maximumBreadth` counts entries a directory holds directly (files and folders
alike); `maximumDepth` counts folders deep below the measured root (depth
`0`). **A selector names exactly one**; declare a second statistic for the
other. `exclude` exempts directory globs and their descendants, though an
excluded directory still counts as one entry in its parent. `exempt` skips a
directory's own entries but still judges everything beneath it (`.` names the
measured root, so the project root is never judged); it applies to breadth only,
since depth is where a folder sits. `exemptHolding` takes file globs and skips a
directory that directly holds a matching file (`*.resolver.ts` spares a GraphQL
module), likewise breadth only. The workspace also excludes `**/configuration`,
`**/assets`, `**/migrations`, and the vendored `**/components/ui` and
`**/components/reui`. The tree is rebuilt from discovered files, so ignored
files are never entries. A depth breach names the shallowest directory past the
ceiling once. The measured root is named `.`. Never raise the ceiling to pass.
