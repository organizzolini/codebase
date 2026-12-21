# @coinagerie/nx

[![npm](https://img.shields.io/npm/v/@coinagerie/nx?logo=npm&label=npm)](https://www.npmjs.com/package/@coinagerie/nx)

An Nx plugin that infers a coinagerie check target for every project that holds a coinagerie configuration at a configured path.

```bash
npm install --save-dev @coinagerie/nx
```

## Usage

An Nx plugin that gives every project holding a coinagerie configuration its
own check target, so `nx affected` runs the check only where something it reads
has changed. The `coinagerie` command works without it, and the plugin does not
need it: the check runs in-process.

Register it in `nx.json`:

```json
{
  "plugins": [
    {
      "plugin": "@coinagerie/nx",
      "options": {
        "inputs": ["{workspaceRoot}/GLOSSARY.md"],
        "projectConfigurationPath": "coinagerie.config.ts"
      }
    }
  ]
}
```

A project gets the target when it has a `project.json` or named `package.json`
and a file at `projectConfigurationPath`, relative to its root. Nothing else is
searched for, and a registration without the option fails the graph with
`projectConfigurationPath is required`. The target runs coinagerie in this
process, as `coinagerie batch` does, and is cached.

| Option                     | Default            | Meaning                                                   |
| -------------------------- | ------------------ | --------------------------------------------------------- |
| `projectConfigurationPath` | required           | Each project's configuration, relative to its root        |
| `checkTargetName`          | `coinagerie-check` | Name of the inferred target                               |
| `inputs`                   | none               | Extra cache inputs added to every inferred target (below) |

The configuration file at that path and every file in the project are cache inputs. A file
the project does not hold but its configuration reads, such as a parent
glossary behind `exclude.words`, goes in `inputs`: editing it re-runs the check,
and a path under `{workspaceRoot}` also makes `nx affected` select every project
that declares it. One project can add its own in `project.json` with the
spread entry, `"inputs": ["...", "{workspaceRoot}/other.json"]`.

The check also depends on the analysis itself: to re-run every check when it
changes, declare it as an input, for example
`{ "externalDependencies": ["@coinagerie/core"] }`. An input may be a string or
any other Nx input object.

The `command` option, which named the binary to run, was removed in 0.1.0:
setting it, in the registration or on a target, fails with
`The "command" option was removed in 0.1.0: @coinagerie/nx now runs coinagerie in-process.`

## Test

```bash
nx run coinagerie-nx:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../configuration/conformetry-templates/nestjs-service-project) conformetry template.
