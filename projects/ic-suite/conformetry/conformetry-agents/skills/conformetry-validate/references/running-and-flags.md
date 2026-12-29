# Running a conformance check and narrowing it

Per project, or across the workspace:

```bash
nx run <project>:conformetry-validate
nx run-many --targets=conformetry-validate
```

Without Nx, the command-line host does the same, given `--config <path>` — the
flag is required and no default file is assumed:

```bash
conformetry validate --config configuration/ic-suite/conformetry.config.ts
```

In Nx the path comes from the `configurationPath` option of the `@conformetry/nx`
plugin in `nx.json`. A run with no path is refused with a
`ConfigurationPathRequiredError`.

Under Nx, a run also refuses while the emitted plugin is stale (fix: `nx sync`)
or a generator's template folder does not exist. A warning that an instance is
left unchecked means no target checks it: declare a project around it, or stop
the plugin's registration in `nx.json` from excluding the project it is in.
While the Nx daemon runs, that warning is in the daemon's log only.

Each target checks against the `configurationPath` of its own registration, and
refuses a run that names another. For a second configuration, register the
plugin again with its own `configurationPath` and `validateTargetName`.

A cached pass depends on every file it read, ignored ones included. While the Nx
daemon runs, a new file it does not watch, one that git or Nx ignores or one
outside the workspace that a link leads to, goes unseen until `nx reset` or a
change to a tracked file.

A cached target without the inferred `inputs` is refused. Where they are
overridden, add `"..."` to keep them. A target written by hand must not be
cached: use the inferred one.

## Narrowing

Both accept a language filter, and the command-line host also accepts a one-off
glob override in place of the configured instances and a `--templates` filter
naming which templates to measure against. The language names are `typescript`,
`markdown`, `python`, `json`, `jupyter`, and `text`; the Nx executor takes them
as `languages`. Narrowing is for iterating; let the full run be the gate.

```bash
conformetry validate --config configuration/ic-suite/conformetry.config.ts --templates nestjs-service-module
conformetry validate --config configuration/ic-suite/conformetry.config.ts --templates nestjs-service-module --languages typescript
```

`--templates` and `--instances` narrow opposite halves of the pairing and the
run is their intersection — neither overrides the other. Naming a template
or a language that does not exist is refused with the real names listed, and so
is a flag with no value or a blank one. A run that finds no instance, or whose
`--languages` fit no file, ends with _"so nothing was checked"_ rather than as a
clean report. It exits 0, so read the line.

**A template whose instance groups carry `tags` cannot be located by the
command-line host**, so it can report nothing to check while
`nx run <project>:conformetry-validate` checks plenty. Use the Nx targets, or
pass `--instances` with the paths (see [instances.md](instances.md)).

**An agent shell is not a terminal**, so omitting `--templates` validates every
template and never waits on a picker; `--templates all` says the same, and `all`
cannot name a template.
