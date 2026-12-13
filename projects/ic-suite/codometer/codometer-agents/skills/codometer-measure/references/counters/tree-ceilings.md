# Codometer tree ceilings

`tree` holds every directory to one ceiling and counts the directories that
broke it:

```ts
custom: [
  { label: "Directory Breadth", tree: { exclude: ["**/migrations"], maximumBreadth: 12 } },
  { label: "Directory Depth", tree: { maximumDepth: 8 } },
],
limits: [
  { metric: "custom.Directory Breadth", value: 0 },
  { metric: "custom.Directory Depth", value: 0 },
],
```

`maximumBreadth` counts entries a directory holds directly (files and folders
alike); `maximumDepth` counts folders deep below the measured root (depth
`0`). **A selector names exactly one**; declare a second statistic for the
other. `exclude` exempts directory globs and their descendants, though an
excluded directory still counts as one entry in its parent. `exempt` skips a
directory's own entries but still judges everything beneath it (`.` names the
measured root); it applies to breadth only, since depth is where a folder sits.
`exemptHolding` takes file globs and skips a directory that directly holds a
matching file (`*.resolver.ts` spares a GraphQL module), likewise breadth only. The tree is
rebuilt from discovered files, so ignored files are never entries. A depth
breach names the shallowest directory past the ceiling once. The measured root
is named `.`. Never raise the ceiling to pass.
