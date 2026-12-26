# Per-project configuration

## Every traced project has its own complete configuration

Each project (a directory holding a tsconfig at `projectTsconfigPath`) keeps a
file at `projectConfigurationPath`, relative to its root, with no default and
no upward walk. A missing file or a missing field is refused: an absent field
and one set to its default look identical in a diff, and only one was a
decision. The run's own `--config` file is never also read as a project's.

### What a project may set

`entryPoints`, `limits` (both call limits and the React ones), `exclude`, and
`write.markdown` / `write.mermaid`. Anything else is refused by name before
tracing, with the permitted fields listed. `write.json`, `directories`,
`excludeFrom`, and `excludeCallees` are workspace-only: they name what a run
reads or where its own report lands.

Project `exclude` globs and destinations are anchored to the project's root and
cannot reach a sibling. The run's own `exclude` stays underneath, so a project
can leave more out but never put back what the run left out.

### Spread the defaults, then override

```ts
import { projectDefaults } from "../../configuration/callidescope.config.js";

export default {
  ...projectDefaults,
  limits: { ...projectDefaults.limits, maximumCallableDepth: 10 },
};
```

- **`limits` is replaced whole**, so spread `projectDefaults.limits` too, or
  an inherited limit is dropped.
- **Name both call limits.** `maximumCallableBreadth: undefined` states that
  the project gates depth and not breadth, which an absent field cannot say.
- **No limit covers a single function.** A limit applies to a project, and
  `--maximum-callable-depth` overrides it for every project in the run.
- **Spread `projectDefaults`, never the workspace's default export**; the
  latter carries workspace-only fields and earns a refusal.
- **Nothing is resolved across two files**; the workspace number is a default,
  not a ceiling.
- **`entryPoints` is replaced whole.** To keep the workspace's decorator list
  alongside your own `addresses`, spread `...projectDefaults.entryPoints`.

### Reading the whole set back

```bash
npx @callidescope/cli limits --config callidescope.config.ts
```

A table of `Project`, `Limit`, `Value`, `Declared in`; `none` means nothing
declares that limit. It resolves configuration without tracing, so it is fast.
