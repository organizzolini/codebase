# The per-project Nx gate: registration

Running the gate is in [running.md](running.md#the-per-project-gate).

The `@codependix/nx` plugin infers `codependix-measure` and `codependix-compare`
for every project except the workspace root, declared by a `project.json` or a
`package.json`. Register it once in `nx.json`:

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
`configuration` (required on a target written by hand; the workspace
configuration's path, not Nx's own flag), `projects`, `tags`, and
`dependencies` (`false` judges the project alone). NestJS modules are imported
with no loader of yours: see [failures.md](failures.md).

A gate says what the command line does: `Judged nothing at <levels>` for a level
at which its project has no graph, and a failure when no project of the workspace
has one. The latter looks beyond the gate's cache inputs, so a cached pass can
outlive the last such project of another folder: `nx reset` judges again.

The gate is cached; one selecting anything other than its own project is
refused unless the target sets `cache: false`.

`codependix-measure:write` publishes that project's graph files. The project
whose folder holds `configurationPath` stands for the workspace: its `write`
publishes every project's graphs, and its `codependix-compare` covers every
affected project. No aggregator may depend on either target.
