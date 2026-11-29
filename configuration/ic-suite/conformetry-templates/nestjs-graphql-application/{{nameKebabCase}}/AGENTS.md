# {{nameKebabCase}}

## Stack

- **Schema**: code-first, emitted to `src/schema.gql` beside the root module (`GRAPHQL_SCHEMA_FILE`), whatever the working directory, and the image links it to `/tmp`. The file is committed so web codegen needs no running API, and the same text the schema target writes is what the API emits at startup. `nx run {{nameKebabCase}}:schema` checks it and `nx run {{nameKebabCase}}:schema:write` writes it, from the resolvers alone with no database; a pull request fails when it is stale, and the release writes and commits it, like the entity relationship diagrams.

## Modules
