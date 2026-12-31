Commands that run in CI: the release steps `version-packages`, `tag-codebase`, `tag-packages`,
`publish-packages`, and `link-packages`; `ingest-data` and `copy-data`, which
[ingest and copy data in the cluster](../infrastructure/README.md#ingest-and-copy-data-in-the-cluster); and `grow-volume`,
which [grows its Postgres volume](../infrastructure/AGENTS.md#postgres-runbooks). See
[AGENTS.md](AGENTS.md) and the [release process](documentation/release-process.md).

## Start

```bash
nx run deployment:start
```

## Test

```bash
nx run deployment:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-command-project](../../configuration/conformetry-templates/nestjs-command-project) conformetry template.
