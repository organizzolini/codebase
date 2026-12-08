# Writing a codometer configuration

`codometer.config.{ts,mts,cts,js,mjs,cjs,json,jsonc}` is read from the path
`--config <path>` names. Nothing is searched for, no default exists, and the
named file is never merged with another. It is always read as a plain object
(no config-as-function). `format` is the one required field. A workspace with
many projects gives each its own file and spreads a shared object across them.

```ts
import { type CodometerConfiguration } from "@codometer/configuration";

const codometerConfiguration: CodometerConfiguration = {
  format: "markdown",
  exclude: ["notepads/**"],
  excludeFrom: [".codometerignore"],
  defaultInput: "codebase",
  limits: [{ metric: "typescript.interfaces", severity: "warn", value: 500 }],
  inputs: [
    {
      analyses: ["size"],
      include: ["dist/**/*.js", "!dist/**/*.map.js"],
      name: "compiled",
    },
  ],
  outputs: [{ path: "README.md", type: "markdown" }],
};

export default codometerConfiguration;
```

Output paths resolve against the process's working directory, not the
configuration file's location.

## Exclusions

`.gitignore` already applies through discovery, as do built-in exclusions
(`.nx`, `build`, `coverage`, `dist`, `node_modules`). Use `exclude` (globs) or
`excludeFrom` (gitignore-syntax files) only for kept files nobody wrote by
hand: lockfiles, vendored bundles, generated docs. Do not reuse another tool's
ignore file: a `.prettierignore` that skips markdown would erase every
markdown metric. A dedicated `.codometerignore` is safer.

## Inputs

An input is a named set of files matched by glob, with the analyses run over
it. The measured directory is always an input named `codebase`; `inputs`
declares others, most often build output that `.gitignore` hides.

| Field         | Required | Default | Meaning                                          |
| ------------- | -------- | ------- | ------------------------------------------------ |
| `name`        | yes      | none    | Unique name                                      |
| `include`     | yes      | none    | Globs that add files; at least one must add      |
| `exclude`     | no       | none    | Globs that remove files (no `!`)                 |
| `analyses`    | yes      | none    | `"language"`, `"size"`, or both                  |
| `compression` | no       | `gzip`  | `gzip`, `brotli`, or `none`, for `size`          |
| `directory`   | no       | `.`     | Where the globs start, relative to the run's cwd |

A `!` prefix in `include` removes files, and all negations form one set, so
order never changes the match. Ignore files are not consulted for a declared
input, which is what lets one reach compiled output. Naming an input
`codebase` replaces the built-in scan and reads only its `compression` and
`analyses`; to measure a subset of the tree, use another name.

## Limits

Any metric can carry a limit; a metric without one is measured and not gated.

```ts
limits: [
  { metric: "compiled.size", value: "8 KB" },
  { label: "Interfaces", metric: "typescript.interfaces", value: 500 },
  { metric: "linesOfCode", severity: "warn", value: 100_000 },
],
```

| Field      | Required | Default | Meaning                                 |
| ---------- | -------- | ------- | --------------------------------------- |
| `metric`   | yes      | none    | Dotted path of the metric               |
| `value`    | yes      | none    | Ceiling: a number or a string with unit |
| `severity` | no       | `fail`  | `fail` stops the run; `warn` reports    |
| `label`    | no       | path    | What the report calls the limit         |

A metric is addressed as its input's name plus its path within it.
`defaultInput` lets an unqualified path resolve to that input, but only where
no competing input name exists; write the input name in full wherever one
could be ambiguous. An ambiguous path, an unknown one, or one from an analysis
its input never ran is refused, never guessed. Units are decimal and the
trailing `b` is required: `"8 KB"` is 8000 bytes, and `"8 K"` is refused. An
input matching no files fails the run only if a limit is written against it.

**Never raise a limit's `value` to make a breach pass.** If the breach is a
real regression, reduce what is measured. If the limit was wrong as a standing
decision, change it deliberately and explain it. See
[failures.md](failures.md).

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

### Comment budgets

`comment` counts blocks that broke the selector's maxima, and a `limits[]`
entry against `custom.<label>` turns that count into a gate:

```ts
custom: [
  { comment: { language: "yaml", maximumWords: 128 }, label: "YAML Comment Budget" },
  { comment: { kind: "class", maximumLines: 24 }, label: "Class Comment Budget" },
],
limits: [{ metric: "custom.YAML Comment Budget", value: 0 }],
```

| Field               | Default               | Meaning                                                                     |
| ------------------- | --------------------- | --------------------------------------------------------------------------- |
| `language`          | every language        | One of `css`, `hcl`, `python`, `shell`, `sql`, `toml`, `typescript`, `yaml` |
| `kind`              | a plain comment block | A declaration kind's JSDoc-style comment                                    |
| `maximumCharacters` | not measured          | Characters per block, markers and newlines included                         |
| `maximumLines`      | not measured          | Lines per block                                                             |
| `maximumWords`      | not measured          | Words of prose per block, markers stripped                                  |
| `severity`          | `fail`                | `fail` stops the run; `warn` reports                                        |

`instances` names each breaching block's `file` and 1-indexed `line`. Rules:

- **No inheritance.** "Every language at 128 words except shell at 256" is one
  selector per language. A newly supported language is not gated until named.
  `CODOMETER_COMMENT_LANGUAGES` from `@codometer/configuration` lists them.
- **The three maxima are independent and never defaulted.** A block can be in
  a line budget and over a word one; an omitted field is simply not measured.
- **The budget is per block, never file-wide.** A blank line ends a block, a
  trailing comment is never part of the block above, and a `#!` shebang is not
  a comment.
- **Prefer words over characters** where a linter already enforces a column
  limit. JSDoc is ungated unless a `kind` selector is declared.
- **Parser accuracy varies.** CSS, Python (`tokenize`), YAML, and
  TypeScript/JavaScript use real parsers; shell, TOML, SQL, and HCL use a line
  scanner that reads a `#` or `--` inside a string as a comment. HCL accepts
  `#`, `//`, and `/* */`. Python's comments need a runnable interpreter, else
  they go unmeasured.

### Tree ceilings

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
excluded directory still counts as one entry in its parent. The tree is
rebuilt from discovered files, so ignored files are never entries. A depth
breach names the shallowest directory past the ceiling once. The measured root
is named `.`. Never raise the ceiling to pass.

## Output destinations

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

## Authoring says inputs, the report says targets

A configuration declares `inputs` and `defaultInput`, but the JSON report
keeps `targets`, and a metric is addressed as `codebase.typescript.interfaces`
with the input's name standing in for the target. The split is deliberate:
write `inputs`, read `targets` in a report, a `configuration --limits`
listing, or a badge group heading.
