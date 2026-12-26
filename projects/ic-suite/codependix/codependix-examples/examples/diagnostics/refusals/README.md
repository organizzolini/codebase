# 🚫 Every refusal, with its reproduction

Every way codependix refuses a configuration or a command line, each with the reproduction that produces it — because a refusal is where a reader gets stuck.

## Run it

```bash
nx run codependix-examples:examples
```

Everything below is rendered from the subject in this directory by the real
graph builders, so a claim that stops being true fails a check rather than
misleading anybody. The command above fails if what is committed here has
drifted; `:write` regenerates it.

## A `both` target with no `json` destination

Reproduced by `codependixConfigurationSchema.parse({"projectConfigurationPath":"codependix.config.ts","projectTsconfigPath":"tsconfig.json","workspace":{"nxProjects":{"target":"both"}}})`.

```text
A "both" export target needs a json destination.
A "both" export target needs a markdown destination.
```

## A `json` target with no `json` destination

Reproduced by `codependixConfigurationSchema.parse({"projectConfigurationPath":"codependix.config.ts","projectTsconfigPath":"tsconfig.json","workspace":{"nxProjects":{"target":"json"}}})`.

```text
A "json" export target needs a json destination.
```

## A `both` target with no `markdown` destination

Reproduced by `codependixConfigurationSchema.parse({"projectConfigurationPath":"codependix.config.ts","projectTsconfigPath":"tsconfig.json","workspace":{"nxProjects":{"json":{"path":"graph.json"},"target":"both"}}})`.

```text
A "both" export target needs a markdown destination.
```

## A `markdown` target with no `markdown` destination

Reproduced by `codependixConfigurationSchema.parse({"projectConfigurationPath":"codependix.config.ts","projectTsconfigPath":"tsconfig.json","workspace":{"nxProjects":{"target":"markdown"}}})`.

```text
A "markdown" export target needs a markdown destination.
```

## A `markdown` destination naming neither an anchor nor a path

Reproduced by `codependixConfigurationSchema.parse({"projectConfigurationPath":"codependix.config.ts","projectTsconfigPath":"tsconfig.json","workspace":{"nxProjects":{"markdown":{},"target":"markdown"}}})`.

```text
A markdown destination needs an anchor, a path, or both — otherwise nothing names where the export goes.
```

## No `projectConfigurationPath`, so nothing says where a project's own file sits

Reproduced by `codependixConfigurationSchema.parse({"projectTsconfigPath":"tsconfig.json"})`.

```text
Invalid input: expected string, received undefined
```

## No `projectTsconfigPath`, so nothing says where a project's TypeScript configuration sits

Reproduced by `codependixConfigurationSchema.parse({"projectConfigurationPath":"codependix.config.ts"})`.

```text
Invalid input: expected string, received undefined
```

## A run naming no configuration path

Reproduced by running `codependix measure` or `codependix path` without `--config`: the flag is required, and nothing falls back to a default filename or searches for one. The same refusal names the `configuration` executor option of the Nx gate, or the `configurationPath` option of the `@codependix/nx` registration, when one of those is the setting left out.

```text
ConfigurationPathRequiredError: A configuration path is required, but the `--config` flag named none: give it the path of the codependix configuration file.
```

## An explicitly named configuration file that does not exist

`--config` is required and the file it names must exist: a typo in a task runner's arguments should fail rather than quietly resolving every graph to `none`. A run naming no path is refused outright — see [configuration-resolution](../../exports/configuration-resolution).

```text
ConfigurationFileNotFoundError: Configuration file not found: <examples>/refusals/codependix.config.missing.ts
```

## A configuration file the loader cannot read

`SUPPORTED_CONFIGURATION_EXTENSIONS` covers `.cjs`, `.cts`, `.js`, `.json`, `.mjs`, `.mts`, and `.ts`. Anything else raises `UnknownConfigurationFileTypeError`.

```text
UnknownConfigurationFileTypeError: Unsupported configuration file type: <examples>/refusals/unsupported-type/codependix.config.yaml
```

## Next

[path-queries](../../diagnostics/path-queries/README.md).
