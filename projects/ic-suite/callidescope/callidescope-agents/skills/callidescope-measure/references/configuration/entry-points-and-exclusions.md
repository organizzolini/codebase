# Entry points and exclusions

## `entryPoints`

| Option           | Default                 | Meaning                                                           |
| ---------------- | ----------------------- | ----------------------------------------------------------------- |
| `addresses`      | none                    | Callables named outright as roots, each `<file>#<qualified-name>` |
| `decorators`     | 13 framework decorators | Decorators whose methods a framework invokes                      |
| `includeExports` | `true`                  | Treat every callable the package exports as a root                |
| `includeOrphans` | `true`                  | Promote callables nothing in the repository calls                 |
| `includeTests`   | `false`                 | Trace test files too                                              |

**`includeExports` reads each project's own `package.json` `exports`**: every
source file it names, under any subpath or condition, patterns expanded. Each
exported function, and each public method of an exported class or function held
by an exported object, is a root even when something calls it. Re-exports are
followed, but only to callables of the same project. A project without
`exports` exports nothing; `main`, `types`, and `publishConfig` are not read.
Files the project's tsconfig leaves out, and test files (those in `testFolders`
included) unless `includeTests`, are never traced.

**`addresses` states the surface a package means to be measured on**, in the
form frames print (`:<line>` when a name is declared twice):

```ts
entryPoints: {
  addresses: ["packages/foo/src/modules/read/read.service.ts#ReadService.read"],
},
```

Addresses **add** roots. Use them for a package low in the graph: a stack is
filed under the project owning its root, so a package mostly called from above
roots nothing and any limit on it gates nothing. A bad address fails the run.

`decorators` **replaces** the built-in list, so restate the defaults you still
want. A report where nearly everything is an orphan root usually means the
decorators in use are missing.

## Keeping code out of a run

- **`exclude`**: globs, additive to `node_modules` and `defaultExclude`.
- **`defaultExclude`**: workspace-only; `.nx`, `coverage`, `dist`, and projects
  in folders whose name starts with a dot (`**/.*/**`) when omitted. `[]` turns
  them off. Files a project's own tsconfig includes from such a folder are
  traced either way.
- **`testFolders`**: workspace-only; folder names whose files are tests,
  `["testing"]` when omitted.
- **`excludeFrom`**: gitignore-syntax files, workspace-only. The home for a
  long exclusion list and for deliberately bad fixture packages.
- **`excludeCallees`**: globs on a callable's display name (`Type.member`),
  dropping matching calls from the graph so they count toward neither depth nor
  breadth. For cross-cutting instrumentation such as a logger.

`exclude` and `excludeFrom` drop _files_; `excludeCallees` drops _edges_, and
using the first when you meant the second deletes real findings. An excluded
file is still compiled and calls into it become unfollowable. No `exclude` can
un-project a directory holding a tsconfig at `projectTsconfigPath`.
