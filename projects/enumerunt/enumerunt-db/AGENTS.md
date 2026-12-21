# EnumeruntDb: NestJS Database Project

## Database source

- Keep TypeORM entities in `<module>.entities.ts` files under `src/`, several per file.
- Register entities in `DATABASE_ENTITIES` in
  `src/modules/database/data-source.constants.ts`.
- Keep project migrations under `migrations/`; an application applies pending
  ones at start under an advisory lock and never synchronizes.
- Preserve project-specific entities and migrations when updating shared
  configuration.

## Entity relationship diagram

Run `nx run enumerunt-db:erd:write` to update
`documentation/entity-relationship-diagram.md`. Run
`nx run enumerunt-db:erd:check` to verify it. Do not edit the generated
content between the PostgreSQL entity relationship diagram markers.
