# LexicoDb: NestJS Database Project

## Database source

- Keep TypeORM entities in `<module>.entities.ts` files under `src/`, several per file.
- Register entities in `DATABASE_ENTITIES` in
  `src/modules/database/data-source.constants.ts`.
- Keep project migrations under `migrations/`; the runtime never runs or
  synchronizes them.
- Preserve project-specific entities and migrations when updating shared
  configuration.

## Natural keys

Name each table's natural key `<table>_natural_key`: the sync merges on it.
`translations` and `forms` key on `id` (no usable column set: translation text
repeats per lexeme, and TypeORM gives every `forms` subclass the parent's
indexes), so those rows match only by id. The `lines`, `tokens`, `pronunciations`
and `principal_parts` keys are `NULLS NOT DISTINCT`, which TypeORM cannot
declare, so migration `1796500000000` creates them by SQL.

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
