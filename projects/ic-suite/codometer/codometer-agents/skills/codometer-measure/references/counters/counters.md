# Codometer custom counters

See [configuration.md](../configuration.md) for the file shape.

## Custom statistics

The top-level `custom` array is what measures a counter, whether or not any
output renders it. Each entry selects what it counts with exactly one of
`patterns`, `symbols`, `comment`, or `tree`; an entry naming none is rejected.
`color` is a shields.io color code, defaulting to a stable palette color.

```ts
custom: [
  { label: "Service Files", patterns: ["**/*.service.ts"] },
  { color: "16a34a", label: "Migrations", patterns: ["**/migrations/*.sql"] },
],
outputs: [
  { custom: ["Service Files"], path: "report.json", type: "json" },
  { custom: ["Migrations"], path: "README.md", type: "markdown" },
],
```

An output's own `custom` only selects, by label, which top-level counters it
renders. A label never declared is refused at load. A counter no output selects
is still measured and still gates a limit.

### Counting declarations

`symbols` counts TypeScript and JavaScript declarations rather than files:

```ts
{ group: "typescript", label: "Static Methods", symbols: { kinds: ["method"], modifiers: ["static"] } },
```

`kinds` is one or more of `class`, `enum`, `file`, `function`, `getter`,
`interface`, `method`, `property`, `setter`, `signature`, `type`, `variable`.
`modifiers` requires every named one of `abstract`, `async`, `export`,
`override`, `private`, `protected`, `public`, `readonly`, `static`. Kinds are
read literally from syntax: a class member is a `method`, other callables
(arrows included) are `function`, and a class field holding an arrow is a
`property`. A `file` is the top-of-file JSDoc block set apart by a blank line.
`patterns` here narrows which files are searched. `group` places the badge
after a built-in language group (default `conventions`); an unknown group
fails the configuration.

Budgets on comments: [comment-budgets.md](comment-budgets.md). Directory
ceilings: [tree-ceilings.md](tree-ceilings.md).
