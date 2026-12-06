<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/common/interface`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 64 |
| Files | 27 |
| Calls traced | 42 |
| Call stacks | 7 |
| Deepest stack | 7 |
| Stacks through recursion | 1 |
| Unfollowable calls | 10 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 7 |
| `maximumCallableBreadth` | 7 |

### Call stacks (depth)

**1. `GraphqlSchemaCommand.run`** — depth ≥ 7 · decorated-method

```text
🚀 GraphqlSchemaCommand.run(_passedParameters: string[], options?: GraphqlSchemaOptions): Promise<void> [projects/common/interface/src/modules/graphql-schema/graphql-schema.command.ts:77]
   ↳ Writes or checks the schema file, and exits with the outcome.
  └─> GraphqlSchemaService.print(root: ModuleReference, settings?: GraphqlSchemaSettings): Promise<string> [projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:180]
     ↳ Prints the schema the root module's resolvers define, the one the API serves, in the form NestJS writes it: its header,…
    └─> GraphqlSchemaService.findResolvers(root: ModuleReference): Class[] [projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:133]
       ↳ Finds every resolver class a module provides, through the modules it imports, so a new resolver reaches the schema…
      └─> GraphqlSchemaService.collectProviders(root: ModuleReference, visited?: Set<unknown>): unknown[] (cycle) [projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:47]
         ↳ Lists the providers of a module and of every module it imports, each once, with a dynamic module's own.
        └─> GraphqlSchemaService.flatMap(…)(this: undefined, imported: ModuleReference): unknown[] (cycle) [projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:64]
          └─> GraphqlSchemaService.filter(…)(value: unknown): value is ModuleReference [projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:59]
            └─> GraphqlSchemaService.isModuleReference(value: unknown): value is ModuleReference [projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:79]
               ↳ Whether an import names a module: a class or a dynamic module.
```

**2. `GraphqlServerService.decodeOffsetCursor`** — depth ≥ 4 · orphan-root

```text
🚀 GraphqlServerService.decodeOffsetCursor(cursor?: null | string, defaultOffset?: number): number [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:40]
   ↳ Reads the offset an opaque cursor encodes, or the default for none.
  └─> decodeOffsetCursor(cursor?: null | string, defaultOffset?: number): number [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:74]
     ↳ Decodes an offset-based cursor, returning the specified default offset if missing or invalid.
    └─> fromCursorSafe<T = unknown>(cursor?: null | string, parse?: (value: unknown) => T): null | T [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:116]
       ↳ Safely decodes a cursor string, returning null if invalid, null, or undefined.
      └─> fromCursor<T = unknown>(cursor: string, parse?: (value: unknown) => T): T [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:102]
         ↳ Decodes an opaque Base64 cursor string into structured data.
```

**3. `mapNullableRelations`** — depth ≥ 3 · orphan-root

```text
🚀 mapNullableRelations(…): Mapped[] | null | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:171]
   ↳ Maps a nullable to-many relation to its GraphQL types, keeping `null`, and leaving one its query did not join unset, as…
  └─> mapRelations(…): Mapped[] | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:214]
     ↳ Maps each row of a to-many relation, leaving unjoined relations unset as {@link mapRelation} does.
    └─> map(…)(relation: Entity): Mapped [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:218]
```

<details>
<summary>4 more call stacks</summary>

**4. `Paginated`** — depth ≥ 3 · orphan-root

```text
🚀 Paginated(…): ClassConstructor<Connection<T>> [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:225]
   ↳ Mixin producing a Relay Connection ObjectType, named after the node's GraphQL type, which defaults to its class name.
  └─> createEdgeType(…): ClassConstructor<Edge<T>> [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:48]
     ↳ Mixin type factory producing a Relay Edge ObjectType for GraphQL schema generation, named after the node's GraphQL type…
    └─> Field(…)(): StringConstructor [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:59]
```

**5. `GraphqlServerService.encodeOffsetCursor`** — depth 3 · orphan-root

```text
🚀 GraphqlServerService.encodeOffsetCursor(offset: number): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:48]
   ↳ Encodes an offset as an opaque cursor.
  └─> encodeOffsetCursor(offset: number): string [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:95]
     ↳ Encodes an offset-based integer cursor.
    └─> toCursor(data: unknown): string [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:254]
       ↳ Encodes structured data into an opaque Base64 cursor string.
```

**6. `GraphqlServerService.createConnection`** — depth 2 · orphan-root

```text
🚀 GraphqlServerService.createConnection(…): Connection<T> [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:30]
   ↳ Creates a Relay connection from its edges, page flags, and total count.
  └─> createConnection(…): Connection<T> [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:16]
     ↳ Creates a Relay Connection containing edges, page info, and total count.
```

**7. `GraphqlClientService.createCodegenConfig`** — depth 2 · orphan-root

```text
🚀 GraphqlClientService.createCodegenConfig(options: Readonly<GraphqlCodegenOptions>): CodegenConfig [projects/common/interface/src/modules/graphql-client/graphql-client.service.ts:27]
   ↳ Builds the code generator configuration for an API's schema.
  └─> createGraphqlCodegenConfig(options: Readonly<GraphqlCodegenOptions>): CodegenConfig [projects/common/interface/src/modules/graphql-client/graphql-client.utilities.ts:14]
     ↳ Code generator configuration shared by web clients: typed operations, Zod validators, and MSW handlers.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `GraphqlSchemaCommand.run` | 5 | `GraphqlSchemaService.load`, `GraphqlSchemaService.findSettings`, `GraphqlSchemaService.print`, `GraphqlSchemaService.write`, `GraphqlSchemaService.isCurrent` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.command.ts:77` |
| `GraphqlSchemaService.collectProviders` | 3 | `GraphqlSchemaService.filter(…)`, `GraphqlSchemaService.readMetadata`, `GraphqlSchemaService.flatMap(…)` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:47` |
| `GraphqlSchemaService.findSettings` | 3 | `GraphqlSchemaService.find(…)`, `GraphqlSchemaService.collectProviders`, `GraphqlSchemaService.isOptionsProvider` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:143` |

<details>
<summary>26 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `createEdgeType` | 2 | `Field(…)`, `Field(…)` | `projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:48` |
| `mapRelationConnection` | 2 | `createConnection`, `map(…)` | `projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:192` |
| `map(…)` | 2 | `createEdge`, `encodeOffsetCursor` | `projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:201` |
| `GraphqlSchemaService.findResolvers` | 2 | `GraphqlSchemaService.filter(…)`, `GraphqlSchemaService.collectProviders` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:133` |
| `decodeOffsetCursor` | 1 | `fromCursorSafe` | `projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:74` |
| `encodeOffsetCursor` | 1 | `toCursor` | `projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:95` |
| `fromCursorSafe` | 1 | `fromCursor` | `projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:116` |
| `mapConnection` | 1 | `map(…)` | `projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:133` |
| `map(…)` | 1 | `createEdge` | `projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:138` |
| `mapNullableRelation` | 1 | `mapRelation` | `projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:150` |
| `mapNullableRelationConnection` | 1 | `mapRelationConnection` | `projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:160` |
| `mapNullableRelations` | 1 | `mapRelations` | `projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:171` |
| `mapRelations` | 1 | `map(…)` | `projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:214` |
| `Paginated` | 1 | `createEdgeType` | `projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:225` |
| `GraphqlServerService.createConnection` | 1 | `createConnection` | `projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:30` |
| `GraphqlServerService.decodeOffsetCursor` | 1 | `decodeOffsetCursor` | `projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:40` |
| `GraphqlServerService.encodeOffsetCursor` | 1 | `encodeOffsetCursor` | `projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:48` |
| `GraphqlClientService.createCodegenConfig` | 1 | `createGraphqlCodegenConfig` | `projects/common/interface/src/modules/graphql-client/graphql-client.service.ts:27` |
| `GraphqlSchemaService.filter(…)` | 1 | `GraphqlSchemaService.isModuleReference` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:59` |
| `GraphqlSchemaService.flatMap(…)` | 1 | `GraphqlSchemaService.collectProviders` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:64` |
| `GraphqlSchemaService.isResolver` | 1 | `GraphqlSchemaService.isClass` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:111` |
| `GraphqlSchemaService.filter(…)` | 1 | `GraphqlSchemaService.isResolver` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:134` |
| `GraphqlSchemaService.find(…)` | 1 | `GraphqlSchemaService.isOptionsProvider` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:144` |
| `GraphqlSchemaService.isCurrent` | 1 | `GraphqlSchemaService.catch(…)` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:155` |
| `GraphqlSchemaService.load` | 1 | `GraphqlSchemaService.isClass` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:164` |
| `GraphqlSchemaService.print` | 1 | `GraphqlSchemaService.findResolvers` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:180` |

</details>
<!-- callidescope:end -->
