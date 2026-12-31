# @coinagerie/nx

[![npm](https://img.shields.io/npm/v/@coinagerie/nx?logo=npm&label=npm)](https://www.npmjs.com/package/@coinagerie/nx)

**Check a glossary per project, and compare its words between branches, as Nx targets.**

```bash
npm install --save-dev @coinagerie/nx @nx/devkit@<version of nx>
```

It needs Nx 23 (23.2.0 or later) or 24, and `@nx/devkit` at the version of
your `nx`. It brings its own TypeScript, so the one your workspace has does not
matter.

## Usage

Every project holding a coinagerie configuration gets two targets of its own, so `nx affected` measures only where something it reads has
changed. The `coinagerie` command works without it, and the plugin does not need
it: both run in-process.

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

A project gets the targets when it has a file at `projectConfigurationPath`,
relative to its root. A project is what Nx takes for one: a folder with a
`project.json`, a package the workspace's package globs match (`workspaces`,
`pnpm-workspace.yaml` or `lerna.json`), or the root when its `package.json` has
an `nx` key. Any other `package.json`, such as a fixture's, gets none, nor does a
project only another plugin infers, outside those globs. Give such a folder a
`project.json`, or the root `"nx": {}` in its `package.json`. Nothing else is
searched for, and a registration without the option fails the graph with
`projectConfigurationPath is required`.

| Target               | Configurations             | What it does                                                         |
| -------------------- | -------------------------- | -------------------------------------------------------------------- |
| `coinagerie-measure` | `check` (default), `write` | Judges the project's glossaries, or rewrites them; cached            |
| `coinagerie-compare` | none                       | Reports how the words changed since a base ref; passes, never cached |

`write` declares each glossary the project's configuration names as an output;
one kept outside the project is a cache input of the measure too. The measure
is never cached, so each run reads the glossary as it is, where:

- a `.gitignore` or `.nxignore` matches a glossary, the configuration or a file it
  imports: Nx does not hash an ignored file, so a cached run could restore an old
  glossary over a newer one, or miss an edit;
- the workspace is no git repository, or git fails, so nothing says what is
  ignored, which is warned about;
- one of those is outside the workspace, where Nx neither hashes nor restores;
- the configuration cannot be read, which is warned about.

`coinagerie-compare` takes `--base`, `--head`, `--output`, and
`--maximumCharacters`, as `coinagerie compare` does. In the project holding
`configurationPath`, it covers every project `nx affected` names, and every one
that lost its configuration; no affected project says so and passes. A head
other than the one checked out is refused there. An edit to a file its
configuration imports affects a project.

`--base` defaults to `defaultBase` in `nx.json`, else origin's default branch,
else `main`. A local branch of the name wins over
origin's, even one behind it: `"defaultBase": "origin/main"` or `--base` avoids
a stale one.

An edited configuration, or file it imports, is read again with the Nx daemon
and without it, since Nx runs plugins in a new process for each project graph.
Only an edit within about a second of the last graph, or with
`NX_ISOLATE_PLUGINS=false`, can be missed: run `nx reset`.

```bash
nx run <project>:coinagerie-measure                          # check the glossaries
nx run <project>:coinagerie-measure:write                    # rewrite them
nx run <project>:coinagerie-compare --base=origin/main       # what the branch changed
```

| Option                     | Default              | Meaning                                                    |
| -------------------------- | -------------------- | ---------------------------------------------------------- |
| `projectConfigurationPath` | required             | Each project's configuration, relative to its root         |
| `configurationPath`        | none                 | Shared configuration, whose project compares the workspace |
| `measureTargetName`        | `coinagerie-measure` | Name of the inferred measure target                        |
| `compareTargetName`        | `coinagerie-compare` | Name of the inferred compare target                        |
| `inputs`                   | none                 | Extra cache inputs added to every measure target (below)   |

The project holding `configurationPath`, the deepest if several do, needs no
configuration of its own and may be the workspace root's. A path that names no
file fails the graph, naming the path.

A configuration outside every project, with none that Nx knows in its folder or
above, leaves every project its own targets and
infers no workspace comparison: for one, add a `project.json` beside the file,
or run `coinagerie compare` from `@coinagerie/cli`.

`checkTargetName` was renamed to `measureTargetName`: setting it fails, naming
the new one.

The configuration file at that path, every file it imports and every file in the
project are cache inputs. A file
the project does not hold but its configuration reads some other way, such as a parent
glossary behind `exclude.words`, goes in `inputs`: editing it re-runs the measure,
and a path under `{workspaceRoot}` also makes `nx affected` select every project
that declares it. One project can add its own in `project.json` with the
spread entry, `"inputs": ["...", "{workspaceRoot}/other.json"]`.

A measure also depends on the analysis itself: to re-run every one when it
changes, declare it as an input, for example
`{ "externalDependencies": ["@coinagerie/core"] }`. An input may be a string or
any other Nx input object.

The `command` option, which named the binary to run, was removed in 0.1.0:
setting it, in the registration or on a target, fails with
`The "command" option was removed in 0.1.0: @coinagerie/nx now runs coinagerie in-process.`

Every executor prints its report to standard output and logs to standard error.
