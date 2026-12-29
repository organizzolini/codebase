# 👔 Conformetry Nx

[![npm](https://img.shields.io/npm/v/@conformetry/nx?logo=npm&label=npm)](https://www.npmjs.com/package/@conformetry/nx)

The Nx host for [Conformetry](https://github.com/Organizzolini/codebase/tree/main/projects/ic-suite/conformetry/conformetry-cli#readme).
Canonical documentation for command behavior, configuration, template syntax, scoring, and validators is in the
[@conformetry/cli README](https://github.com/Organizzolini/codebase/tree/main/projects/ic-suite/conformetry/conformetry-cli#readme).
This package adds two things the standalone CLI cannot offer: generators addressed by name through `nx g`,
and a cached validation target inferred onto every project that holds
instances.

```bash
npm install --save-dev @conformetry/nx
```

## Setup

Register the plugin in `nx.json` and wire the bootstrap into `postinstall`:

```json
{
  "plugins": [
    {
      "plugin": "@conformetry/nx",
      "options": {
        "configurationPath": "configuration/ic-suite/conformetry.config.ts",
        "validateTargetName": "conformetry-validate"
      }
    }
  ],
  "sync": { "globalGenerators": ["@conformetry/nx:sync"] }
}
```

```json
{ "scripts": { "postinstall": "conformetry-nx-bootstrap-generators" } }
```

The `configurationPath` option is **required**: no default file is assumed and
no filename is searched for. A plugin entry without it fails with a
`ConfigurationPathRequiredError` from `@conformetry/interface` naming the
option, and so does the bootstrap, which reads it from `nx.json`. The executor
and the `sync` generator take the same path as a `configuration` option, which
wins over the registration when both are set. The path is relative to the
workspace root, whatever directory a command runs from.

An edited configuration, or file it imports, is read again with the Nx daemon
and without it, since Nx runs plugins in a new process for each project graph.
Only JavaScript or JSON it imports, edited within about a second of the last
graph or with `NX_ISOLATE_PLUGINS=false`, can be missed: run `nx reset`.

Then type your configuration as `ConformetryNxConfiguration` rather than
`ConformetryConfiguration`, so instance groups are checked against what Nx can
actually resolve:

```ts
import { type ConformetryNxConfiguration } from "@conformetry/nx";
```

## The emitted plugin

Which generators a workspace has is a property of its conformetry
configuration, so the plugin exposing them is **emitted rather than written**.
`conformetry-nx-bootstrap-generators` derives it from your configuration,
writes it to `.conformetry/nx-generators` (gitignore that directory — it is a
build artifact), and links it into the root `node_modules` so
`nx g conformetry:<generator>` resolves. The link is what makes the plugin
addressable, since Nx resolves a generator's package prefix by requiring it by
name rather than by matching an Nx project.

| Default      | Value                                                       |
| ------------ | ----------------------------------------------------------- |
| Output path  | `.conformetry/nx-generators`                                |
| Package name | `conformetry` — so generators are `nx g conformetry:<name>` |

The bootstrap warns rather than exiting non-zero when the configuration cannot
be read, so a configuration mid-edit never blocks an unrelated install. Drift
is caught where it matters instead: every conformetry command compares the
emitted plugin against the configuration and refuses to run against a stale
one.

`@conformetry/nx` deliberately declares no generators of its own beyond `sync`.
`nx g @conformetry/nx:anything` resolves nothing by design — which generators
exist is a property of your configuration, not of this package.

`sync` runs both ways: `nx sync` and `nx sync:check` use it as the global sync
generator, and `nx g @conformetry/nx:sync` runs it directly, writing the
emitted plugin.

## Generating

```bash
nx g conformetry:nestjs-service-module --name=billing --project=lexico
```

Nx prompts for missing inputs from the generator's own schema and writes
through its virtual `Tree`, so `--dry-run` works and the workspace formatter
runs over the result.

## Validating

The plugin infers a `conformetry-validate` target onto every project holding
instances, so validation is cached and participates in `nx affected`:

```bash
nx run <project>:conformetry-validate
nx run-many --target=conformetry-validate --all
nx affected --target=conformetry-validate --base=main
```

Projects are found the way Nx finds them: by a `project.json`, comments
included, or by a `package.json` the workspace lists. Names and tags are those
Nx merges from both files, so `--project=<name>` takes a name only the
`package.json` holds. A single project at the root is validated like any other.
An instance belongs to the deepest project holding it, so a root with projects
beneath it gets the target only for files of its own.

A project whose instance groups locate nothing gets no target. Running the
executor on it says that nothing was checked, as it does when `languages` fits
none of the project's files.

An instance no project holds is checked by no target, and a warning names it
while Nx builds its graph. A project Nx leaves out, such as one in `.nxignore`,
holds nothing: its instances belong to the project above it. One that the
plugin's `exclude` in `nx.json` matches still holds its instances, so no target
checks them, the root's included, and the same warning names them.

While the Nx daemon runs, that warning goes to the daemon's log rather than the
terminal. With `NX_DAEMON=false` the terminal shows it.

A cached result is reused only while everything the validation reads stays as it
was: the project's files, its instances, the configuration, all it imports, the
template folders, the emitted plugin, and the projects that shape it. The
contents of each count even where git or Nx ignores the file, a link leads to
it, another project holds it, it is outside the workspace, or the `default`
input leaves it out. Two things do not:

- A new file the Nx daemon does not watch, while it runs: one that git or Nx
  ignores, or one outside the workspace that a link leads to. It goes unseen
  until `nx reset` or a change to a tracked file. An edit to a file already
  seen, or its removal, always counts.
- The Python interpreter, for which `--skip-nx-cache` checks again.

The inferred `inputs` are what makes this true, so a cached target without them
is refused rather than checked:

- **`inputs` overridden**, in `targetDefaults` or by the project: add `"..."`,
  which keeps the inferred ones, as in
  `"inputs": ["...", "{workspaceRoot}/extra.txt"]`.
- **A target written by hand** with `"executor": "@conformetry/nx:validate"` must
  not be cached. Use the inferred one, or leave out `cache`, which runs the
  check every time.

Nx starts the hashing commands through `cmd.exe` on Windows. Before Nx 23.2 it
passes them on with their quotes broken, so there a cached pass can outlive a
change: use Nx 23.2 or later, or set `"cache": false` on the target.

The report goes to standard output and log lines go to standard error.

| Executor option     | Purpose                                                                                                                                                                         |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `configurationPath` | The configuration to check against. Each target has the one of its registration in `nx.json`; a cached run that names another is refused, as its result depends on the target's |
| `languages`         | Restrict the run to named validators; all run when omitted                                                                                                                      |
| `threshold`         | Lowest score an instance may have, from 0 to 1, where neither its group nor its generator sets one; `1` when omitted. A blank value is refused                                  |

An option the executor does not have is refused.

To check against a second configuration, register the plugin again in `nx.json`,
with its own `configurationPath` and `validateTargetName`. Generators are emitted
from the first registration alone.

## Tag-scoped instances

The Nx host reads an instance group's `tags` as project tags, and resolves that
group's globs _inside_ each matching project — so where a generator belongs is
stated exactly once:

```ts
instances: [{ patterns: ["src/modules/*"], tags: ["framework:nestjs"] }];
```

A project must carry **every** tag a group names, so a second tag narrows the
group further — `tags: ["framework:nestjs", "language:graphql"]` reaches only
NestJS projects that are also GraphQL.

The two group forms are told apart by `tags` alone. There is no second field
that could disagree with it: a separate scope that excluded a project the globs
reached narrowed validation silently, and validation cannot notice instances
it was never offered.

Omitting `patterns` selects the projects without locating anything in them,
which is what a template with no instances yet wants — `nx g` is still confined
to the projects the template suits.

## Exports

`runConformetryGenerator` for generator wrappers, `bootstrapPlugin` and
`runBootstrapCli` for the bootstrap, the `ConformetryNxConfiguration` and
instance-group types, and the NestJS services behind them (`PluginService`,
`AdapterService`, `InstancesService`, `ScopeService`, `OptionsService`).

## Test

```bash
nx run conformetry-nx:vitest
```

## License

MIT — see [LICENSE](../../../../LICENSE).

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../../configuration/conformetry-templates/nestjs-service-project) conformetry template.
