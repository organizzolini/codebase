# EnumerransDb: NestJS Database Project

## Database source

- Keep TypeORM entities in `<module>.entities.ts` files under `src/`, several per file.
- Register entities in `DATABASE_ENTITIES` in
  `src/modules/database/data-source.constants.ts`.
- Keep project migrations under `migrations/`; the runtime never runs or
  synchronizes them.
- **Exception:** `DatabaseModule` applies the pending migrations at start, under
  an advisory lock, reading the `ENUMERRANS_DATABASE_MIGRATIONS` glob, so every
  migration must stay a file an image can build and must be safe while old pods
  run beside the first new pod: add only, and drop something in a later release,
  once no running pod reads it.
- `1797200000001` is the baseline that replaced the first three migrations. It
  does nothing where `enumerrans.numbers` exists, so never add a change to it.
- `tag_trees` is a plain view, `(ancestor_id, descendant_id)` over `tag_edges`
  with each tag under itself and each pair once. `number_tags` references `tags`
  only, never `numbers`.
- `enumerrans_analytical.numbers` is the one DuckLake table: `numbers`' columns
  and a boolean per tag, true when the number carries that tag or one beneath it.
  pg_cron ingests it each minute from the view `numbers_source`, through a
  procedure frozen in `1798004906293`, after a write to `numbers`, `number_tags`,
  `tags` or `tag_edges`. `1798039131618` sets the database's DuckLake copies to
  Parquet version 2, uncompressed, which reads a whole column about twice as fast.
  It sets the whole catalog, since an application applies the pending migrations
  in one transaction and DuckLake sets nothing on a schema made in it. A migration
  that changes a `numbers` column changes the view and the copy too, and any suite
  that runs the migrations passes `analytical: true`.
- Adding, renaming or removing a tag needs a migration that recreates
  `numbers_source` and alters the lake table: the column is the slug with `-` as
  `_`, and `enumerrans-cli`'s integration test fails without it.
- The table is wide because joining a copy of `number_tags` was too slow: at
  1,000,000 numbers and 9,000,000 links under a 96 MB cap, then production's, any such
  query took 220-290 ms or ran out of memory, and a column per tag takes
  24-53 ms. The spec requires under 100 ms.
- Never edit a migration that has run; add the next one.
- The edge and root guard triggers name their tables without a schema, so the
  `sync` target, which `seed` runs, sets `PGOPTIONS="-c search_path=enumerrans"`;
  any other client writing to `tag_edges` needs it too.
- `sync --mode replace` cannot drop a table a view reads, so merge `tags` and
  `tag_edges`, which `tag_trees` reads, and `numbers` and `number_tags`, which
  `numbers_source` reads.
- Preserve project-specific entities and migrations when updating shared
  configuration.

## Infrastructure

The `enumerrans` namespace, its `ghcr-pull` image-pull Secret, and the `enumerrans_username` role's password come from [infrastructure/terraform/database](infrastructure/terraform/database/main.tf), which calls the `database` Terraform module every deployed project shares, described in [persistence](../../common/persistence/AGENTS.md#infrastructure). The one Terraform root, in [infrastructure](../../../infrastructure/README.md), calls the folder; it is never applied alone.

## Entity relationship diagram

Run `nx run enumerrans-db:erd:write` to update
`documentation/entity-relationship-diagram.md`. Run
`nx run enumerrans-db:erd:check` to verify it. Do not edit the generated
content between the PostgreSQL entity relationship diagram markers.
