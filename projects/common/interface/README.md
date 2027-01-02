# interface

Shared GraphQL package for the workspace's APIs and their clients, as
[persistence](../persistence) is for Postgres. Modules for each side of the
wire (`api-bootstrap`, `graphql-server`, `query-properties` and `query-roots` for the API,
`graphql-client` for its client), each side behind its own entry so a client never imports the Nest
decorators a server needs, and a command line that writes each API's schema.

## api-bootstrap

From `@codebase/interface/bootstrap`: `bootstrapApi(options)` serves an API's
root module on its port with its CORS options, and tells Lightship once it
listens. An API's entry file reads its environment and calls it.

From `@codebase/interface`: `corsOriginsSchema(defaultOrigins)` reads the
comma-separated origins of an API's environment variable, and
`ApiBootstrapService.getCorsOptions(origins)`, provided by `ApiBootstrapModule`, gives the CORS
options the bootstrap enables. `*` allows every origin, an empty list allows
none, and otherwise only the listed origins are allowed. A second argument sets
`maxAge`, how many seconds a browser keeps a preflight.

## graphql-server

From `@codebase/interface`, for an API built on `@nestjs/graphql`:

| Export                                                                                                       | What it is                                                        |
| ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `GRAPHQL_SERVER_OPTIONS`                                                                                     | Options every API serves GraphQL with                             |
| `PageInfo`                                                                                                   | Relay page info object type                                       |
| `Paginated`, `createEdgeType`                                                                                | Mixins that build a node's Relay connection and edge object types |
| `NumberedPageInfo`                                                                                           | Numbered page info object type                                    |
| `Numbered`                                                                                                   | Mixin that builds a node's numbered page object type              |
| `GraphqlServerService` (`GraphqlServerModule`)                                                               | Injectable: connections, cursors, and relation mapping below      |
| `createConnection`, `createEdge`, `mapConnection`                                                            | Service methods: build and map Relay connections                  |
| `toCursor`, `fromCursor`, `fromCursorSafe`, `encodeOffsetCursor`                                             | Service methods: opaque and offset cursors                        |
| `mapRelation`, `mapRelationConnection`, `mapNullable*`                                                       | Map an entity's relations, keeping `null` and unjoined relations  |
| `Connection`, `Edge`, `NumberedPage`, `GraphQLFields`, `GraphQLObjectOf`, `MappedFields`, `RelationKey`, ... | Types, including the entity-to-GraphQL-object contract            |

## graphql-client

From `@codebase/interface/client`, for a web client of such an API:
`createGraphqlCodegenConfig`, the GraphQL Code Generator configuration every
client shares. A client's `codegen.ts` passes only the schema its API emits and
gets typed operations and Zod validators. Pass `validators: false`
to skip the validators, as a client does whose nested inputs fail typecheck.

## graphql-schema

Not exported: each API's `schema` target runs `src/interface.main.ts` by path,
like the `erd` target runs `persistence.main.ts`.

```bash
nx run <api>:graphql-schema                      # Fail when src/schema.gql is stale
nx run <api>:graphql-schema:write                # Write src/schema.gql
```

The `graphql-schema` command takes the file and class of the API's root module
and the schema file to write (`--module`, `--export`, `--output`), reads the
build options (such as orphaned types) and `sortSchema` from the `GraphQLModule.forRoot` options
that module imports, and prints the schema from its resolvers without a database
or a running API. An API builds its schema in memory at startup
(`autoSchemaFile: true`) and sorts it (`sortSchema: true`), so this command is the only thing that writes the file and its field order never follows module load order.

## query-inputs

The `QueryInput` shape every query API takes: `filtering` (a tree of `and`, `or`,
`not` and `condition` nodes), `grouping`, `sorting`, `selecting`, `pagination`,
`path`, `metrics` and `viewing`, validated with Zod. Its caps live in
`query-inputs.constants.ts`: a filter tree nests 8 levels and holds 256 nodes, each
condition value counting as one more (a `BETWEEN` counts one in all), which is also
what bounds a condition's list of values, grouping
and sorting hold 8 facets, a facet query asks
for at most 8 `metrics`, a `path` holds 8 slugs, and a page holds at most 100 rows.
A grouping names only its facets: it says how results nest, and `filtering` alone
narrows them.
`queryInputSchema(limits)` builds the schema once per application, with those caps as
defaults: an application may set its own for grouping, sorting, selecting, the path and
the page, never for the filter tree.
A `condition` compares a field with values of at most 256 characters, any of which may
match, by a `ConditionOperator`: `BETWEEN` takes a start and an end,
two numbers or two calendar days (`2026-01-31`), both included, either left open by an empty string; every other operator takes values that
are not blank. `IS` matches the exact text; on a field with options the values are the
options' slugs, and the application, not this package, refuses one it does not hold. A selection names up to 128 `attributes`, and
a `path` names headings as `group/filter`.

A query keeping the perfect numbers whose divisors sum to less than 100, opened at one
heading:

```json
{
  "filtering": {
    "root": {
      "and": [
        {
          "condition": {
            "field": "abundance",
            "operator": "IS",
            "values": ["perfect"]
          }
        },
        {
          "condition": {
            "field": "divisor-sum",
            "operator": "BETWEEN",
            "values": ["", "100"]
          }
        }
      ]
    }
  },
  "grouping": { "facets": ["primality"] },
  "path": ["primality/composite"],
  "selecting": { "attributes": ["divisor-sum", "perfect"] },
  "pagination": { "page": 1, "size": 10 }
}
```

## query-outputs

The object types every query API answers with: `Heading`, `HeadingMetric`,
`HeadingProperty`, `FacetPage` and `FacetPageInfo` for a facet of a grouping, and `CatalogAttribute`
and `CatalogLimits` for a catalog.

From `@codebase/interface/attributes`, `Attributes` answers everything a query
can name in one read: each `Attribute` (a `CatalogAttribute` that also says its
`parents` (each with its `order` there), what it `implies`, what may be done with
it, its `groupingSteps`, the defaults and whether it is disabled or required),
each `AttributeMetric` and the limits.
An `Attribute`'s `count`, `value`, `valueType`, `icon`, `link`, `section` and
`defaultFilter` are null where it has none.
`properties` lists the attributes each of its headings has one value of, and a
`Heading`'s own `properties` are the selected ones' values, written as filters
write them. Both may be left out.
These have their own entry because NestJS adds every
type a registered class refers to into the schema, used or not.

The catalog behind the query above holds, among others:

```json
{
  "attributes": [
    {
      "slug": "abundance",
      "name": "Abundance",
      "note": "Deficient, perfect, abundant and the quasi variants: the children are its filters.",
      "isFilterable": true,
      "isGroupable": true,
      "operators": ["IS", "ALL_OF", "ANY"],
      "valueType": "CATEGORY"
    }
  ],
  "limits": {
    "filterNodes": 64,
    "groupingFacets": 8,
    "selectingAttributes": 128,
    "sortingFacets": 8
  }
}
```

## query-paths

`QueryPathsService`, from `QueryPathsModule`, reads the paths a reader opened together
as one query. `queriesOf(query, paths)` gives the query once for each path, for the API to
check as it does any other: 1 to 32 paths (`PATHS_MAXIMUM_LENGTH`), all different and equally deep, and
no `path` in the query beside them. Several paths times the page's size come to at most
25,000 rows (`PATHS_MAXIMUM_ROWS`); one path keeps the API's own page limit, and an API
whose rows are heavy sets a lower limit itself. The statements of `@codebase/persistence` read every
path at once and say each row's place by `path`; `rowsOf(rows, count)` gives each path its
rows. `firstOf(parts)` is the first path's part, all there is for a query of one path, so an API's field that takes
one path and its `ByPath` sibling run the same code.

## query-properties

`QueryPropertiesService.facetOf`, from `QueryPropertiesModule`, gives the index
of the outermost grouping facet that fixes a property: the facet is the property
itself, or its attribute lists it in `properties`. Sorting and selecting a
property act on that facet's headings, or on the rows when it is undefined. Pass
it the facets after `expandRoots` below, so that a root's attributes are found and
the index is of a facet the records are grouped by.

## query-roots

`QueryRootsService.expandRoots`, from `QueryRootsModule`, replaces a root (no
parents, and named in others') in grouping or sorting facets with its attributes.
Beside it, `expandRootFilters` rewrites a filter tree so that no `ANY` names a
root: it becomes an `or` of `ANY` on each of the root's filterable attributes
that list values, and an exception is hidden with a `not` of `IS` under each
attribute listing it (one none lists stays on the first `ANY`, for the API to
refuse). Call it on the tree the input's schema has parsed, so the expanded one
is not refused for its size, and before the API checks its conditions; any other
operator on a root is left to be refused.

## Testing

From `@codebase/interface/testing`:

- For a client: `serveGraphqlApi` adds a test's handlers, built on a typed
  `graphql.link` in each app's `testing/`, to `graphqlMockServer`. Importing the
  entry registers `graphqlTestServer`, so `@codebase/testing/react/setup` starts,
  resets and stops it. A reset waits for the requests a test left in flight
  before dropping its handlers, so none answers with the next test's;
  `settleGraphqlMockServer` waits the same way while keeping the handlers.
  `startGraphqlMockServer`, `resetGraphqlMockServer` and
  `stopGraphqlMockServer` stay exported for a setup with its own hooks. A unit
  test that resets the module registry needs the entry in its own module graph:
  see [Shared Module Registry](../testing/AGENTS.md#shared-module-registry).
- For a server: `paginateArray`, `paginationMatrix`, `expectedPage`, and
  `summarize`, the oracle a SQL-backed page is checked against.
