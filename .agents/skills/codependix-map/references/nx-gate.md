# The per-project Nx gate: registration

Running the gate is in [running.md](running.md#the-per-project-gate).

The `@codependix/nx` plugin infers `codependix-measure` and `codependix-compare`
for every project with a `project.json` except the workspace root (a
`package.json`-only project gets neither). Register it once in `nx.json`:

```json
{
  "plugins": [
    {
      "plugin": "@codependix/nx",
      "options": {
        "configurationPath": "path/to/codependix.config.ts",
        "measureTargetName": "codependix-measure",
        "projectConfigurationPath": "codependix.config.ts",
        "projectTsconfigPath": "tsconfig.json"
      }
    }
  ]
}
```

`configurationPath`, `projectConfigurationPath`, and `projectTsconfigPath` are
required, and the last two must match the workspace configuration.
`measureTargetName` defaults to `codependix-measure`, `compareTargetName` to
`codependix-compare`; the retired `gateTargetName` is refused. Measure executor options are
`configuration` (a different configuration path, not Nx's own flag),
`projects`, `tags`, and `dependencies` (`false` judges the project alone). The
gate registers its own `@swc-node/register` hooks, but the workspace root needs
a `tsconfig.json` emitting decorator metadata.

The gate is cached; one selecting anything other than its own project is
refused unless the target sets `cache: false`.

`codependix-measure:write` publishes that project's graph files. The project
whose folder holds `configurationPath` stands for the workspace: its `write`
publishes every project's graphs, and its `codependix-compare` covers every
affected project. No aggregator may depend on either target.
