# EnumerransDb: NestJS Database Project

## Database source

- Keep TypeORM entities in `<module>.entities.ts` files under `src/`, several per file.
- Register entities in `DATABASE_ENTITIES` in
  `src/modules/database/data-source.constants.ts`.
- Keep project migrations under `migrations/`; the runtime never runs or
  synchronizes them.
- **Exception:** `DatabaseModule` applies the pending migrations at start, under
  an advisory lock, reading the `ENUMERRANS_DATABASE_MIGRATIONS` glob, so every
  migration must stay a file an image can build and must stay expand-only, since
  old pods run while the first new pod migrates.
- `tag_trees` is a plain view, `(ancestor_id, descendant_id)` over `tag_edges`
  with each tag under itself and each pair once. `number_tags` references `tags`
  only, never `numbers`.
- `enumerrans_analytical` holds DuckLake copies of `numbers`, `number_tags`,
  `tags`, `tag_edges` and `tag_trees`, which pg_cron ingests each minute through a
  procedure frozen in `1798004906293`. A migration that changes one of their
  columns changes the copy too, and any suite that runs the migrations passes
  `analytical: true`.
- Never edit a migration that has run; add the next one.
- The edge and root guard triggers name their tables without a schema, so
  `nx run enumerrans-db:sync` fails on `group_edges` unless run with
  `PGOPTIONS="-c search_path=enumerrans"`.
- `sync --mode replace` cannot drop a table a view reads, so merge `tags` and
  `tag_edges`, which `tag_trees` reads.
- Preserve project-specific entities and migrations when updating shared
  configuration.

## Entity relationship diagram

Run `nx run enumerrans-db:erd:write` to update
`documentation/entity-relationship-diagram.md`. Run
`nx run enumerrans-db:erd:check` to verify it. Do not edit the generated
content between the PostgreSQL entity relationship diagram markers.
