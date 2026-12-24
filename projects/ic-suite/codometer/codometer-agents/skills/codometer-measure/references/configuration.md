# Writing a codometer configuration

`codometer.config.{ts,mts,cts,js,mjs,cjs,json,jsonc}` is read from the path
`--config <path>` names. Nothing is searched for, no default exists, and the
named file is never merged with another. It is always read as a plain object
(no config-as-function). `format` is the one required field. A workspace with
many projects gives each its own file and spreads a shared object across them.

```ts
import { type CodometerConfiguration } from "@codometer/interface";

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

## Authoring says inputs, the report says targets

A configuration declares `inputs` and `defaultInput`, but the JSON report
keeps `targets`, and a metric is addressed as `codebase.typescript.interfaces`
with the input's name standing in for the target. The split is deliberate:
write `inputs`, read `targets` in a report, a `configuration --limits`
listing, or a badge group heading.

Other topics: [limits](limits.md), [counters](counters/counters.md),
[comment budgets](counters/comment-budgets.md), [tree ceilings](counters/tree-ceilings.md),
[outputs](outputs.md), and [change types](changes.md).
