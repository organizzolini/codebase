# {{namePascalCase}}: NestJS Database Project

## Database source

- Keep each TypeORM entity in its own `<entity>.entities.ts` file under `src/`, with a
  table name, a table comment and a `<table>_natural_key` unique constraint.
- Register entities in `DATABASE_ENTITIES` in
  `src/modules/database/data-source.constants.ts`.
- Keep project migrations under `migrations/`; the runtime never runs or
  synchronizes them.
- Preserve project-specific entities and migrations when updating shared
  configuration.

## Entity relationship diagram

Run `nx run {{nameKebabCase}}:erd:write` to update
`documentation/entity-relationship-diagram.md`. Run
`nx run {{nameKebabCase}}:erd:check` to verify it. Do not edit the generated
content between the PostgreSQL entity relationship diagram markers.
