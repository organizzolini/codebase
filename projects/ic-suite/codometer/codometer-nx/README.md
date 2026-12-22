# @codometer/nx

[![npm](https://img.shields.io/npm/v/@codometer/nx?logo=npm&label=npm)](https://www.npmjs.com/package/@codometer/nx)

An Nx plugin that infers a source-only limit target and a packaged-size target for every project with a codometer configuration, its own or a shared default.

```bash
npm install --save-dev @codometer/nx
```

## Usage

An Nx plugin that gives every project with a codometer configuration two
targets, so `nx affected` measures only where something it reads has changed.
The `codometer` command works without it, and the plugin does not
need it: the measurement runs in-process.

Register it in `nx.json`:

```json
{
  "plugins": [
    {
      "plugin": "@codometer/nx",
      "options": {
        "defaultConfigurationPath": "configuration/codometer.project.config.ts",
        "projectConfigurationPath": "codometer.config.ts"
      }
    }
  ]
}
```

A project has a `project.json` or a named `package.json`. It is measured with the
file at `projectConfigurationPath`, relative to its root, when it holds one, and
otherwise with the one shared file at `defaultConfigurationPath`, relative to the
workspace root. The two are never merged: a project that needs its own limits
spreads the shared object in its own file. Without `defaultConfigurationPath`, a
project holding no configuration gets no targets.

Nothing else is searched for, and a registration without
`projectConfigurationPath` fails the graph with
`projectConfigurationPath is required`.

With a default, every manifest Nx matches gets the targets, including a named
`package.json` outside your package manager's workspaces, such as a fixture,
which then becomes a project. Name those, and any project to leave unmeasured, in
the registration's `exclude`, Nx's own list of globs.

| Target            | Runs             | Needs   | Writes                                                  |
| ----------------- | ---------------- | ------- | ------------------------------------------------------- |
| `codometer-limit` | `--check limits` | nothing | nothing                                                 |
| `codometer-weigh` | `--check weigh`  | `build` | `codometer-report.json`, and with `-c write` the badges |

`codometer-limit` gates the limits written against the source tree, such as
comment budgets and folder ceilings. It measures only the built-in `codebase`
input, so it runs first and fast, with no build behind it. `codometer-weigh`
waits for the project's `build`, then gates the limits written against the other
declared inputs, such as a build's compressed size, and leaves the report a pull
request reads. Both read the project's one configuration.

| Option                     | Default           | Meaning                                                   |
| -------------------------- | ----------------- | --------------------------------------------------------- |
| `projectConfigurationPath` | required          | Each project's configuration, relative to its root        |
| `defaultConfigurationPath` | none              | Workspace-relative file for a project without its own     |
| `limitTargetName`          | `codometer-limit` | Name of the source-only target                            |
| `weighTargetName`          | `codometer-weigh` | Name of the packaged-size target                          |
| `inputs`                   | none              | Extra cache inputs added to every inferred target (below) |

Every project file is a cache input of `codometer-limit`, and `production` plus
its dependencies' of `codometer-weigh`. A file the project does not hold but its
configuration reads, such as a shared object or an ignore file, goes in
`inputs`. The file at `defaultConfigurationPath` is added for you, but not what
it imports. Editing an input re-runs the measurement, and a path under
`{workspaceRoot}` also makes `nx affected` select every project that declares it.

The targets run codometer in this process, as `codometer measure` does. The
measurement also depends on the analysis itself: to re-run every measurement
when it changes, declare it as an input, for example
`{ "externalDependencies": ["@codometer/core"] }`. This workspace links
`@codometer/core` rather than installing it, which Nx refuses as an external
dependency, so its registration lists core's source files instead.

The executor, `@codometer/nx:measure`, is batched: Nx hands it every project of a
run, and it measures them in one process and one context, judging each project
by its own verdict and the failing lines it reports. A breach fails only its own
project, and nothing is measured twice.

The `command` option, which named the binary to run, was removed in 0.1.0:
setting it, in the registration or on a target (the executor schema still
declares it so this message, not Nx's schema error, is what you see), fails with
`The "command" option was removed in 0.1.0: @codometer/nx now runs codometer in-process.`

## Test

```bash
nx run codometer-nx:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../configuration/conformetry-templates/nestjs-service-project) conformetry template.
