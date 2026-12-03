# {{nameKebabCase}}

## Stack

- **Schema**: code-first and sorted, and the API builds it in memory at startup without writing a file. The committed `src/schema.gql` is what `nx run {{nameKebabCase}}:graphql-schema:write` prints from the resolvers alone, with no database, so web codegen needs no running API; a pull request fails when it is stale.

## Modules
