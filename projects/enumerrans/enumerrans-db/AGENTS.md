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
- `1797988000000` sets the role's default `search_path`, which PgBouncer drops
  from the startup parameters, so SQL that names no schema works in production.
- Preserve project-specific entities and migrations when updating shared
  configuration.

## Entity relationship diagram

Run `nx run enumerrans-db:erd:write` to update
`documentation/entity-relationship-diagram.md`. Run
`nx run enumerrans-db:erd:check` to verify it. Do not edit the generated
content between the PostgreSQL entity relationship diagram markers.
