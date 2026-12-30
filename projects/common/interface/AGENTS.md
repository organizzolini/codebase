# interface

## Quick Start

**Type**: NestJS library package (`@codebase/interface`)

**Purpose**: The one place a GraphQL API and its clients keep shared symbols
and logic, as `@codebase/persistence` is for Postgres. Five modules: `api-bootstrap` starts an
API with its CORS options and health probes; `graphql-server`
holds the Relay connection, edge, and page info types, offset cursor and
relation-mapping helpers, and the type contract that ties a GraphQL object to
its TypeORM entity; `query-roots` reads a root in a grouping or sorting as its
attributes, and its `query-paths` several opened paths as one query;
`query-properties` finds the grouping facet a property acts on;
`graphql-client` holds the code generation configuration web
clients share. A sixth, `graphql-schema`, is a command line the APIs' `schema`
targets run by path to write or check each API's committed `src/schema.gql`.
See the [README](README.md) for the exports.

The `.`, `./attributes` and `./client` entries import no workspace package, so any API can
depend on them without inheriting an edge. `./testing` imports
`@codebase/testing` to register its mock server, while `./bootstrap` and the command
line (`src/interface.main.ts`, run by path) use `@codebase/observability`. It never
imports an application.

## Architecture Overview

### Tech Stack

- **GraphQL**: `@nestjs/graphql` decorators, code-first
- **Language**: Strict TypeScript

### Directory Layout

```text
src/
  index.ts                          # Public API, the server modules only
  modules/
    api-bootstrap/
      api-bootstrap.constants.ts    # corsOriginsSchema: an API's allowed origins, from its environment
      api-bootstrap.utilities.ts    # bootstrapApi, the @codebase/interface/bootstrap entry
      api-bootstrap.service.ts      # ApiBootstrapService: the CORS options it enables
    graphql-server/
      graphql-server.constants.ts   # GRAPHQL_SERVER_OPTIONS: how every API serves GraphQL
      graphql-server.entities.ts    # PageInfo
      graphql-server.types.ts       # Connection, Edge, GraphQLObjectOf, GraphQLFields
      graphql-server.utilities.ts   # Paginated, createEdgeType: run at class definition
      graphql-server.service.ts     # Cursors, connections, mapRelation* helpers, injectable
    query-inputs/                   # The QueryInput shape and its Zod schema
    query-outputs/                  # Heading, facet page and catalog object types; attributes (./attributes entry)
      modules/query-properties/     # QueryPropertiesService: the grouping facet a property acts on
    query-roots/                    # QueryRootsService: a root in a grouping or sorting as its attributes
      modules/query-paths/          # QueryPathsService: a query of several opened paths, and their rows
    graphql-client/
      graphql-client.constants.ts   # Scalar map and generated paths
      graphql-client.types.ts       # GraphqlCodegenOptions
      graphql-client.utilities.ts   # createGraphqlCodegenConfig, the @codebase/interface/client entry
      graphql-client.service.ts     # The codegen configuration, injectable
    graphql-schema/
      graphql-schema.command.ts     # Writes or checks an API's schema file
      graphql-schema.service.ts     # Finds resolvers and options, prints the schema
  interface.main.ts                 # Command line entry the APIs' schema targets run by path
testing/
  index.ts                          # The @codebase/interface/testing entry
  interface.main.unit.test.ts       # Command bootstrap unit tests
  interface.repl.unit.test.ts       # REPL bootstrap unit tests
```

## Development

### Adding Shared GraphQL Logic

Add a symbol here only when two APIs, or one API and a test harness, need it.
A factory that builds a decorated GraphQL type, such as `Numbered` or `createEdgeType`, returns a class expression and applies the decorators by hand (`Field(...)(prototype, key)`, `ObjectType(name)(Class)`), since `max-classes-per-file` ignores class expressions.
Put it in the module for the side it serves. Anything naming a specific API's entities, such as `DeletableType`, stays in
that API.

### Test Helpers

The MSW mock server and pagination oracle live in `testing/`, with their tests.
Export them from `@codebase/interface/testing`, which API tests also import in
Node, so nothing it reaches may import React. Keep these helpers here: from
`@codebase/testing` take only the test server registration.

### Code Generation

A web client's `codegen.ts` calls `createGraphqlCodegenConfig` from
`@codebase/interface/client` and passes its schema path. Keep `graphql-client.utilities.ts` and
what it imports free of Nest decorators and server imports, since the code
generator loads it directly and a client must not inherit `@nestjs/graphql`; the
module and service beside it are not part of that entry. The plugins the
configuration names are installed by the client that runs `graphql-codegen`.
The `validators` option defaults to on; a client whose nested input objects
generate Zod schemas that fail typecheck under `exactOptionalPropertyTypes`
passes `validators: false` and deletes the emitted `validation.ts`.

## Commands

```bash
nx run interface:typecheck-code,lint-code,format-code,deprecate-code,guard-code
nx run interface:vitest:unit
nx run interface:type-coverage
```

Unit tests co-locate with the source as `*.unit.test.ts` (entry bootstrap unit
tests live in `testing/`); see the
[write-tests skill](../../../.agents/skills/write-tests/SKILL.md).

## Start

```bash
nx run interface:start
```

## Test

```bash
nx run interface:vitest
```

## 👔 Conformetry

Generated from the `nestjs-command-project` template in `configuration/ic-suite/conformetry-templates/`.
