# Codometer output destinations

`outputs` holds at most one entry per type, since nothing on the command line
could address a second. A JSON entry needs `path` (`indentation` defaults to
`2`). A markdown entry needs a `path`, a `write` function, or both.

```ts
outputs: [
  { indentation: 2, path: "output/codometer.json", type: "json" },
  { description: "Measured on every push.", path: "README.md", type: "markdown" },
],
```

`write` customizes what the markdown report says and where it lands:

```ts
write: ({ anchors, renderBadges, statistics }) =>
  anchors.syncAnchoredBlock({
    content: `Lines of code: ${statistics.linesOfCode}\n\n${renderBadges()}`,
  }),
```

Its arguments are `description`, `renderBadges()` (the built-in badges, to use
or extend), `statistics`, `check` (true when only inspecting), `path`
(resolved against the measured directory), and `anchors` (`syncAnchoredBlock`,
`wrapInAnchors`, `startMarker`, `endMarker`). Returning `false` reports the
destination stale and fails `--check reports`; anything else counts as current.
