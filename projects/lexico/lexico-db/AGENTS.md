# LexicoDb: NestJS Database Project

## Database source

- Keep TypeORM entities in `<module>.entities.ts` files under `src/`, several per file.
- Register entities in `DATABASE_ENTITIES` in
  `src/modules/database/data-source.constants.ts`.
- Keep project migrations under `migrations/`; the runtime never runs or
  synchronizes them.
- **Exception:** `DatabaseModule` applies the pending
  `LEXICO_DATABASE_MIGRATIONS` at start, under an advisory lock, so every new
  migration joins that list, must be a file an image can build, must run inside
  one transaction, and must be safe while old pods run beside the first new pod:
  add only, and drop something in a later release, once no running pod reads it.
- Preserve project-specific entities and migrations when updating shared
  configuration.

## Natural keys

Name each table's natural key `<table>_natural_key`: the sync merges on it.
`forms` keys on `id`, deliberately: TypeORM gives every single-table-inheritance
subclass the parent's indexes, so no content key fits, and a merge duplicates
forms across databases. The `expectNaturalKeys` check reads the subclasses as
part of `forms`. `translations` keys on `(lexeme_id, data)`. The `lines`,
`tokens`, `pronunciations`, `principal_parts` and `translations` keys are
`NULLS NOT DISTINCT`, which TypeORM cannot declare, so migrations `1796500000000`
and `1796600000000` create them by SQL.

**Migration `1796600000000` deletes rows,** the one exception to the rule that
natural-key migrations delete nothing: it removes every repeat of a
`(lexeme, translation text)` pair, keeping the oldest by `created_at`, then
`id`. Nothing references `translations`, so no foreign key needs to change. Reversing
drops the new index and restores an id index; it cannot bring the rows back.
It runs at the next start of any Lexico application against a database that
lacks it, so back that database up first. The ingestion collapses repeated texts
before saving, so it no longer writes duplicates.

## Infrastructure

The `lexico` namespace, its `ghcr-pull` image-pull Secret, and the `lexico_username` role's password come from [infrastructure/terraform/database](infrastructure/terraform/database/main.tf), which calls the `database` Terraform module every deployed project shares, described in [persistence](../../common/persistence/AGENTS.md#infrastructure). The one Terraform root, in [infrastructure](../../../infrastructure/README.md), calls the folder; it is never applied alone.

## Entity relationship diagram

Run `nx run lexico-db:erd:write` to update
`documentation/entity-relationship-diagram.md`. Run
`nx run lexico-db:erd:check` to verify it. Do not edit the generated
content between the PostgreSQL entity relationship diagram markers.

## Syncing with the cluster

Run `nx run lexico-db:sync -- --source <endpoint> --target <endpoint>` to move
this project's tables between `local` and its `production` or `staging`
databases in the cluster, over a `kubectl port-forward` that closes afterwards.
Merging is the default and deletes nothing; add `--mode replace` to drop and
recreate the tables and `--dry-run` to preview. Run the dry run first, as
nothing asks for confirmation. See the
[persistence README](../../common/persistence/README.md#syncing-with-the-cluster).
