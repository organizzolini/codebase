# @codometer/nx

[![npm](https://img.shields.io/npm/v/@codometer/nx?logo=npm&label=npm)](https://www.npmjs.com/package/@codometer/nx)

An Nx plugin that infers two measurement targets for every project that holds a codometer configuration at a configured path, and a change report target once a workspace configuration is named.

```bash
npm install --save-dev @codometer/nx
```

## Usage

It gives every project holding a codometer configuration two measure targets, and
with `configurationPath` set a compare target, so `nx affected` measures only
where something it reads has changed. The
`codometer` command works without it, and the plugin does not need it: the
measurement runs in-process.

Register it in `nx.json`:

```json
{
  "plugins": [
    {
      "plugin": "@codometer/nx",
      "options": {
        "configurationPath": "codometer.workspace.config.ts",
        "inputs": ["{workspaceRoot}/codometer.config.ts"],
        "projectConfigurationPath": "codometer.config.ts"
      }
    }
  ]
}
```

The file at `configurationPath` must exist. In a new workspace this is enough:

```ts
export default {
  format: "json",
  changes: {
    projects: {
      marker: "**/package.json",
      configuration: "codometer.config.ts",
    },
    types: [
      { label: "Module", plural: "Modules", emoji: "📦", files: "**/*.ts" },
    ],
  },
};
```

A project gets the targets when it has a file at `projectConfigurationPath`,
relative to its root. A project is what Nx takes for one: a folder with a
`project.json`, a package the workspace's package globs match (`workspaces`,
`pnpm-workspace.yaml` or `lerna.json`), or the root when its `package.json` has
an `nx` key. Any other `package.json`, such as a fixture's, gets none, nor does a
project only another plugin infers, outside those globs. Give such a folder a
`project.json`, or the root `"nx": {}` in its `package.json`. Nothing else is
searched for, and a registration without the option fails the graph with
`projectConfigurationPath is required`.

| Target                    | Runs             | Needs   | Writes                                                |
| ------------------------- | ---------------- | ------- | ----------------------------------------------------- |
| `codometer-measure`       | `--check limits` | nothing | nothing                                               |
| `codometer-measure-build` | `--check weigh`  | `build` | the configured JSON, and with `-c write` the markdown |
| `codometer-compare`       | `compare`        | nothing | what `--output` or `--markdown` name                  |

`codometer-measure` gates the limits written against the source tree, such as
comment budgets and folder ceilings. It measures only the built-in `codebase`
input, so it runs first and fast, with no build behind it.
`codometer-measure-build` waits for the project's `build`, then gates the limits
written against the other declared inputs, such as a build's compressed size,
and leaves the report a pull request reads. Both read the project's one
configuration.

`codometer-measure` has only `check`, no `write`. A project has one markdown
report, and it holds the build sizes: writing it from a source-only run would
drop them. `codometer-measure-build:write` alone writes it. A project whose
configuration has no markdown output writes its JSON there, and one with no
output at all has no `write`.

A project whose configuration weighs a build must have that build run first. The
executor looks at every task `codometer-measure-build` waits for, `build` and
any other its `dependsOn` adds, and fails when a file any input measures is in
none of their declared `outputs`, since such a file may be old. An input that
matches no file fails there only when it has the `size` analysis. Name the
target that builds it in `buildTargetName`, and declare the `outputs` of one that has none,
such as a `package.json` script. Where an input reaches a file it should not
hold, such as an installed package, narrow its `include` or add an `exclude`.
Files that git holds need no build, nor does a
project that measures only its source; outside a git repository, where nothing
says which files those are, every measured file does, and the failure gives
git's reason. To weigh what Nx does not build, set
`"buildTargetName": false`: `codometer-measure-build` then waits for nothing,
weighs whatever is there, and is never cached.

Nx caches both measure targets. The files `codometer-measure-build` writes are
read from the `outputs` of each project's configuration, so a cached run
restores them wherever they are in the workspace. Neither target is cached when
its configuration cannot be read, which is warned about, or when that or a file
it imports is ignored by git or a `.nxignore`, or is outside the workspace,
where Nx sees no change to it. Nor is either outside a git repository, where
nothing says what is ignored, which is warned about. `codometer-measure-build` is left uncached also
where:

- what it weighs is outside the workspace;
- an output is outside the workspace, where Nx restores nothing;
- the markdown is ignored by git or a `.nxignore`, or placed by a `write`
  function with no `path`, so Nx would restore an old copy over edits it never
  saw.

An edited configuration, or file it imports, is read again with the Nx daemon
and without it, since Nx runs plugins in a new process for each project graph.
Only JavaScript or JSON it imports, edited within about a second of the last
graph or with `NX_ISOLATE_PLUGINS=false`, can be missed: run `nx reset`.

`codometer-compare` reports what the branch changed, as `codometer compare`
does, and is never cached, since it reads git history. It takes the command
line's `--base`, `--head`, `--output`, `--markdown`, `--baseline`,
`--baselineUrl`, `--pullRequestUrl` and `--maximumCharacters`. On a project it
reports only that project, with the files and declarations that moved into or out
of it. Only a project that `changes.projects.marker` matches gets one, since a
report on any other would fail; a warning names those left out, and says so when
the configuration declares no `changes`. The project holding `configurationPath`, the deepest if several do,
reports the whole repository, deleted projects included, and needs no
configuration of its own. A path that names no file fails the graph, naming the
path. Without `configurationPath`, there is no compare target.

A configuration outside every project, with none that Nx knows in its folder or
above, leaves every project its own targets and
infers none for the whole repository. For that one, add a `project.json` beside
the file, or run `codometer compare` from `@codometer/cli`.

`--base` defaults to `defaultBase` in `nx.json`, else origin's default branch,
else `main`. A local branch of the name wins over
origin's, even one behind it: `"defaultBase": "origin/main"` or `--base` avoids
a stale one. Without `--head` the working
tree is compared. The two sides are measured at once, each in its own process,
and both use the packages installed in the checkout now, so a branch that changes
dependencies has its base measured against the new versions. When nothing
changed, `--output` writes an empty file.

| Option                     | Default                   | Meaning                                                        |
| -------------------------- | ------------------------- | -------------------------------------------------------------- |
| `projectConfigurationPath` | required                  | Each project's configuration, relative to its root             |
| `configurationPath`        | none                      | The configuration declaring `changes`, from the workspace root |
| `buildTargetName`          | `build`                   | Target that `codometer-measure-build` waits for, or `false`    |
| `sourceInput`              | `production` or `default` | Source that `codometer-measure-build` hashes (below)           |
| `measureTargetName`        | `codometer-measure`       | Name of the source-only target                                 |
| `measureBuildTargetName`   | `codometer-measure-build` | Name of the build measure target                               |
| `compareTargetName`        | `codometer-compare`       | Name of the change report target                               |
| `inputs`                   | none                      | Extra cache inputs added to both measure targets (below)       |

A `buildTargetName` of `true` names no target, and fails.

The `limitTargetName` and `weighTargetName` options were renamed to
`measureTargetName` and `measureBuildTargetName`; setting an old one fails,
naming the new one.

Every project file is a cache input of `codometer-measure`, those of the projects
inside its folder included. For
`codometer-measure-build` it is `sourceInput`, a named input or a fileset, of
the project and of its dependencies. Without the option that is `production`
where `nx.json` defines it, else Nx's own `default`, every file. The markdown it
writes is always an input too, as are the output it weighs and every file of the
projects inside its folder, whose source its report counts. Its JSON is not one,
even in a folder it weighs, but for one case. Nx hashes what a build writes by
globs that cannot leave out any one file: where a build declares a folder as its
output, and the JSON is weighed there other than directly in a folder weighed
whole, such as `out/reports/sizes.json` by `out/**`, a changed JSON re-runs the
measurement once more. The result is the same, never an old one. Both targets hash the configuration and every file it imports, wherever in
the workspace those are, except what an installed package holds. Any other file a configuration reads, such as an ignore file, goes in
`inputs`: editing it re-runs the measurement, and a path under `{workspaceRoot}`
also makes `nx affected` select every project that declares it.

The measure targets run codometer in this process, as `codometer measure` does. The
measurement also depends on the analysis itself: to re-run every measurement
when it changes, declare it as an input, for example
`{ "externalDependencies": ["@codometer/core"] }`. This workspace links
`@codometer/core` rather than installing it, which Nx refuses as an external
dependency, so its registration lists core's source files instead.

The measure executor, `@codometer/nx:measure`, is batched: Nx hands it every project of a
run, and it measures them in one process and one context, judging each project
by its own verdict and the failing lines it reports. A breach fails only its own
project, and nothing is measured twice.

The `command` option, which named the binary to run, was removed in 0.1.0:
setting it, in the registration or on a target (the executor schema still
declares it so this message, not Nx's schema error, is what you see), fails with
`The "command" option was removed in 0.1.0: @codometer/nx now runs codometer in-process.`

Every executor prints its report to standard output and logs to standard error.

## Test

```bash
nx run codometer-nx:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../configuration/conformetry-templates/nestjs-service-project) conformetry template.
