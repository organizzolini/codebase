# LexicoDb: NestJS Database Project

## Database source

- Keep one TypeORM entity per `*.entity.ts` file under `src/`.
- Register entities in `DATABASE_ENTITIES` in
  `src/modules/database/data-source.constants.ts`.
- Keep project migrations under `migrations/`; the runtime never runs or
  synchronizes them.
- Preserve project-specific entities and migrations when updating shared
  configuration.

## Entity relationship diagram

Run `nx run lexico-db:erd:write` to update
`documentation/entity-relationship-diagram.md`. Run
`nx run lexico-db:erd:check` to verify it. Do not edit the generated
content between the PostgreSQL entity relationship diagram markers.

## Syncing with the cluster

Run `nx run lexico-db:pull` or `nx run lexico-db:push` (`production` by
default, or the `staging` configuration) to move this project's tables between
the local database and the cluster over a `kubectl port-forward` that closes
afterwards. They merge by default, deleting nothing; add `-- --mode replace` to
drop and recreate the tables and `-- --dry-run` to preview. Run the dry run
first, as neither asks for confirmation. See the
[persistence README](../../common/persistence/README.md#syncing-with-the-cluster).
