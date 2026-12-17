# Codometer tree ceilings

`tree` holds every directory to one ceiling and counts the directories that
broke it. This workspace declares two statistics, each gated by a limit of `0`:

```ts
custom: [
  { label: "Directory Breadth", tree: { exclude: ["**/migrations"], exempt: ["."], maximumBreadth: 8 } },
  { label: "Directory Depth", tree: { exclude: ["**/migrations"], maximumDepth: 12 } },
],
limits: [
  { metric: "custom.Directory Breadth", value: 0 },
  { metric: "custom.Directory Depth", value: 0 },
],
```

- **Directory Breadth** is the ceiling: no folder holds more than 8 entries by
  default. A project that cannot meet 8 yet declares its own higher number in
  its `codometer.config.ts` with `customStatisticsFor({ maximumBreadth: N })`,
  set to its broadest folder's current entry count and never above 12. That
  number is judged per project and only descends: narrow the folder and lower
  it, never raise it. A project at 8 declares nothing.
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
since depth is where a folder sits. The workspace also excludes the project root's own
`configuration` (a nested `configuration` module is still judged),
`**/assets`, `**/migrations`, and the vendored `**/components/ui` and
`**/components/reui`. The tree is rebuilt from discovered files, so ignored
files are never entries. A depth breach names the shallowest directory past the
ceiling once. The measured root is named `.`. Never raise the ceiling to pass.

**A folder that cannot reach the ceiling needs a named blocker for each move
left**: a module cycle, a plain function exported from a published `src/index.ts`,
the file line limit, or the depth ceiling. Extra dependency injection wiring and
tests that need porting are work, not blockers. Report what remains to the user.
