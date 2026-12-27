# The workspace file and its limits

## The workspace configuration file

A `.ts` (preferred), `.mts`, `.cts`, `.js`, `.mjs`, `.cjs`, `.json`, or
`.jsonc` file, pointed at by `--config`:

```ts
import type { CallidescopeConfiguration } from "@callidescope/interface";

export default {
  limits: { maximumCallableDepth: 6 },
  projectConfigurationPath: "configuration/callidescope.config.ts",
  projectTsconfigPath: "tsconfig.json",
} satisfies CallidescopeConfiguration;
```

Top-level keys: `directories`, `entryPoints`, `exclude`, `excludeCallees`,
`limits`, `write`, and the workspace-only `defaultExclude`, `excludeFrom`,
`includeHiddenFolders`, `testFolders`, `projectConfigurationPath`, and
`projectTsconfigPath` (the last two match the Nx
plugin's options). The file also exports `projectDefaults` for project files to
spread. Retired names (`ignoreCallees`, `output`) and unknown `limits` names
are refused, not ignored.

### `limits`

| Limit                    | Default  | Meaning                                             |
| ------------------------ | -------- | --------------------------------------------------- |
| `maximumCallableDepth`   | `6`      | Frames a call stack may hold, entry point inclusive |
| `maximumCallableBreadth` | **none** | Callables one callable may call directly            |

The four optional React limits (`maximumComponentDepth`,
`maximumComponentBreadth`, `maximumDomDepth`, `maximumDomBreadth`) have no
default, and command-line overrides cannot supply an unset one.

**Breadth descends, and depth may rise in the commit that lowers it.** A
project's own number is its measured breadth, and it only goes down; narrowing
a callable adds frames, so the project's depth may go up in that same commit.
Never raise breadth to make room.

**Breadth has no default, on purpose.** Until something picks a number, breadth
is reported without being gated, and `--check breadth` is refused rather than
falling back to an unbounded limit that looks like passing. It takes a
**project's own** number; a workspace number alone gates nothing.

**Pick a first depth limit** by running once with no gate and setting it at the
shape you want, not at today's worst (that gates nothing). **Per project,
boundary-test**: write a candidate, run that project's gate, then one lower; a
scoped run's summary covers the whole closure, so only a gate's verdict knows
which findings a project owns.
