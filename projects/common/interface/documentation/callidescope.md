<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/common/interface`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 71 |
| Files | 26 |
| Calls traced | 43 |
| Call stacks | 7 |
| Deepest stack | 7 |
| Stacks through recursion | 1 |
| Unfollowable calls | 14 |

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
  └─> GraphqlSchemaService.print(root: ModuleReference, settings?: GraphqlSchemaSettings): Promise<string> [projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:184]
     ↳ Prints the schema the root module's resolvers define, the one the API serves, in the form NestJS writes it: its header,…
    └─> GraphqlSchemaService.findResolvers(root: ModuleReference): Class[] [projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:137]
       ↳ Finds every resolver class a module provides, through the modules it imports, so a new resolver reaches the schema…
      └─> GraphqlSchemaService.collectProviders(root: ModuleReference, visited?: Set<unknown>): unknown[] (cycle) [projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:50]
         ↳ Lists the providers of a module and of every module it imports, each once, with a dynamic module's own.
        └─> GraphqlSchemaService.flatMap(…)(this: undefined, imported: ModuleReference): unknown[] (cycle) [projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:67]
          └─> GraphqlSchemaService.filter(…)(value: unknown): value is ModuleReference [projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:62]
            └─> GraphqlSchemaService.isModuleReference(value: unknown): value is ModuleReference [projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:82]
               ↳ Whether an import names a module: a class or a dynamic module.
```

**2. `GraphqlServerService.decodeOffsetCursor`** — depth ≥ 3 · orphan-root

```text
🚀 GraphqlServerService.decodeOffsetCursor(cursor?: null | string, defaultOffset?: number): number [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:58]
   ↳ Reads the offset an opaque cursor encodes, or the default for none.
  └─> GraphqlServerService.fromCursorSafe<T = unknown>(cursor?: null | string, parse?: (value: unknown) => T): null | T [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:88]
     ↳ Decodes a cursor, returning null if it is invalid, null, or undefined.
    └─> GraphqlServerService.fromCursor<T = unknown>(cursor: string, parse?: (value: unknown) => T): T [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:76]
       ↳ Decodes an opaque Base64 cursor string into structured data.
```

**3. `GraphqlServerService.mapNullableRelations`** — depth ≥ 3 · orphan-root

```text
🚀 GraphqlServerService.mapNullableRelations(…): Mapped[] | null | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:141]
   ↳ Maps a nullable to-many relation, keeping `null` and leaving one its query did not join unset.
  └─> GraphqlServerService.mapRelations(…): Mapped[] | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:176]
     ↳ Maps each row of a to-many relation, leaving unjoined ones unset.
    └─> GraphqlServerService.map(…)(relation: Entity): Mapped [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:180]
```

<details>
<summary>4 more call stacks</summary>

**4. `Paginated`** — depth ≥ 3 · orphan-root

```text
🚀 Paginated(…): ClassConstructor<Connection<T>> [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:76]
   ↳ Mixin producing a Relay Connection ObjectType, named after the node's GraphQL type, which defaults to its class name.
  └─> createEdgeType(…): ClassConstructor<Edge<T>> [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:18]
     ↳ Mixin type factory producing a Relay Edge ObjectType for GraphQL schema generation, named after the node's GraphQL type…
    └─> Field(…)(): StringConstructor [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:29]
```

**5. `main`** — depth 2 · module-bootstrap

```text
🚀 main(): Promise<void> [projects/common/interface/src/interface.main.ts:11]
   ↳ Bootstraps the interface command line, which an API's `schema` target runs by path.
  └─> createCommandFactoryOptions(…): Readonly<CommandFactoryRunOptions> [projects/common/interface/src/interface.constants.ts:12]
     ↳ Builds the options for `CommandFactory.run`, creating the logger when called.
```

**6. `Numbered`** — depth ≥ 2 · orphan-root

```text
🚀 Numbered(…): ClassConstructor<NumberedPage<T>> [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:45]
   ↳ Mixin producing a numbered-page ObjectType, the page-number counterpart of a Relay Connection, named after the node's…
  └─> Field(…)(): [ClassConstructor<T>] [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:57]
```

**7. `GraphqlClientService.createCodegenConfig`** — depth 2 · orphan-root

```text
🚀 GraphqlClientService.createCodegenConfig(options: Readonly<GraphqlCodegenOptions>): CodegenConfig [projects/common/interface/src/modules/graphql-client/graphql-client.service.ts:27]
   ↳ Builds the code generator configuration for an API's schema.
  └─> createGraphqlCodegenConfig(options: Readonly<GraphqlCodegenOptions>): CodegenConfig [projects/common/interface/src/modules/graphql-client/graphql-client.utilities.ts:16]
     ↳ Code generator configuration shared by web clients: typed operations and Zod validators.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `GraphqlSchemaCommand.run` | 5 | `GraphqlSchemaService.load`, `GraphqlSchemaService.findSettings`, `GraphqlSchemaService.print`, `GraphqlSchemaService.write`, `GraphqlSchemaService.isCurrent` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.command.ts:77` |
| `Numbered` | 3 | `Field(…)`, `Field(…)`, `Field(…)` | `projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:45` |
| `GraphqlSchemaService.collectProviders` | 3 | `GraphqlSchemaService.filter(…)`, `GraphqlSchemaService.readMetadata`, `GraphqlSchemaService.flatMap(…)` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:50` |

<details>
<summary>25 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `GraphqlSchemaService.findSettings` | 3 | `GraphqlSchemaService.find(…)`, `GraphqlSchemaService.collectProviders`, `GraphqlSchemaService.isOptionsProvider` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:147` |
| `GraphqlServerService.mapRelationConnection` | 2 | `GraphqlServerService.createConnection`, `GraphqlServerService.map(…)` | `projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:157` |
| `GraphqlServerService.map(…)` | 2 | `GraphqlServerService.createEdge`, `GraphqlServerService.encodeOffsetCursor` | `projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:166` |
| `createEdgeType` | 2 | `Field(…)`, `Field(…)` | `projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:18` |
| `GraphqlSchemaService.findResolvers` | 2 | `GraphqlSchemaService.filter(…)`, `GraphqlSchemaService.collectProviders` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:137` |
| `GraphqlServerService.decodeOffsetCursor` | 1 | `GraphqlServerService.fromCursorSafe` | `projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:58` |
| `GraphqlServerService.encodeOffsetCursor` | 1 | `GraphqlServerService.toCursor` | `projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:71` |
| `GraphqlServerService.fromCursorSafe` | 1 | `GraphqlServerService.fromCursor` | `projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:88` |
| `GraphqlServerService.mapConnection` | 1 | `GraphqlServerService.map(…)` | `projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:103` |
| `GraphqlServerService.map(…)` | 1 | `GraphqlServerService.createEdge` | `projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:108` |
| `GraphqlServerService.mapNullableRelation` | 1 | `GraphqlServerService.mapRelation` | `projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:120` |
| `GraphqlServerService.mapNullableRelationConnection` | 1 | `GraphqlServerService.mapRelationConnection` | `projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:128` |
| `GraphqlServerService.mapNullableRelations` | 1 | `GraphqlServerService.mapRelations` | `projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:141` |
| `GraphqlServerService.mapRelations` | 1 | `GraphqlServerService.map(…)` | `projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:176` |
| `Paginated` | 1 | `createEdgeType` | `projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:76` |
| `GraphqlClientService.createCodegenConfig` | 1 | `createGraphqlCodegenConfig` | `projects/common/interface/src/modules/graphql-client/graphql-client.service.ts:27` |
| `GraphqlSchemaService.filter(…)` | 1 | `GraphqlSchemaService.isModuleReference` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:62` |
| `GraphqlSchemaService.flatMap(…)` | 1 | `GraphqlSchemaService.collectProviders` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:67` |
| `GraphqlSchemaService.isResolver` | 1 | `GraphqlSchemaService.isClass` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:114` |
| `GraphqlSchemaService.filter(…)` | 1 | `GraphqlSchemaService.isResolver` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:138` |
| `GraphqlSchemaService.find(…)` | 1 | `GraphqlSchemaService.isOptionsProvider` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:148` |
| `GraphqlSchemaService.isCurrent` | 1 | `GraphqlSchemaService.catch(…)` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:159` |
| `GraphqlSchemaService.load` | 1 | `GraphqlSchemaService.isClass` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:168` |
| `GraphqlSchemaService.print` | 1 | `GraphqlSchemaService.findResolvers` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:184` |
| `main` | 1 | `createCommandFactoryOptions` | `projects/common/interface/src/interface.main.ts:11` |

</details>
<!-- callidescope:end -->
