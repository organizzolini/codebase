# The per-project Nx gate: registration

Running the gate is in [running.md](running.md#the-per-project-gate).

The `@codependix/nx` plugin infers `codependix-bound` for every project with a
`project.json` except the workspace root (a `package.json`-only project gets no
gate). Register it once in `nx.json`:

```json
{
  "plugins": [
    {
      "plugin": "@codependix/nx",
      "options": {
        "configurationPath": "path/to/codependix.config.ts",
        "gateTargetName": "codependix-bound",
        "projectConfigurationPath": "codependix.config.ts",
        "projectTsconfigPath": "tsconfig.json"
      }
    }
  ]
}
```

`configurationPath`, `projectConfigurationPath`, and `projectTsconfigPath` are
required, and the last two must match the workspace configuration.
`gateTargetName` defaults to `codependix-bound`. Executor options are
`configuration` (a different configuration path, not Nx's own flag),
`projects`, `tags`, and `dependencies` (`false` judges the project alone). The
gate registers its own `@swc-node/register` hooks, but the workspace root needs
a `tsconfig.json` emitting decorator metadata.

The gate is cached; one selecting anything other than its own project is
refused unless the target sets `cache: false`.
