<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/common/interface`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 217 |
| Files | 44 |
| Calls traced | 107 |
| Call stacks | 24 |
| Deepest stack | 7 |
| Stacks through recursion | 2 |
| Unfollowable calls | 13 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 7 |
| `maximumCallableBreadth` | 7 |

### Call stacks (depth)

**1. `QueryRootsService.expandRootFilters`** — depth 7 · exported

```text
🚀 QueryRootsService.expandRootFilters(node: FilterNodeValue, attributes: readonly FilterRow[]): FilterNodeValue (cycle) [projects/common/interface/src/modules/query-roots/query-roots.service.ts:92]
   ↳ Rewrites each `ANY` on a root in a filter tree as its attributes.
  └─> QueryRootsService.map(…)(child: FilterNodeValue): FilterNodeValue (cycle) [projects/common/interface/src/modules/query-roots/query-roots.service.ts:98]
    └─> QueryRootsService.map(…)(child: FilterNodeValue): FilterNodeValue (cycle) [projects/common/interface/src/modules/query-roots/query-roots.service.ts:103]
      └─> QueryRootsService.anyOfRoot(…): FilterNodeValue | undefined [projects/common/interface/src/modules/query-roots/query-roots.service.ts:26]
         ↳ `ANY` on a root; an exception none lists stays on the first, to be refused.
        └─> QueryRootsService.flatMap(…)(this: undefined, slug: string): { listed: Set<string>; slug: string; }[] [projects/common/interface/src/modules/query-roots/query-roots.service.ts:30]
          └─> QueryRootsService.filter(…)({ parents }: FilterRow): boolean [projects/common/interface/src/modules/query-roots/query-roots.service.ts:36]
            └─> QueryRootsService.some(…)(parent: { order: number; slug: string; }): boolean [projects/common/interface/src/modules/query-roots/query-roots.service.ts:37]
```

**2. `GraphqlSchemaCommand.run`** — depth ≥ 7 · decorated-method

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

**3. `GraphqlServerService.mapNullableRelationConnection`** — depth ≥ 5 · exported

```text
🚀 GraphqlServerService.mapNullableRelationConnection(…): Connection<Mapped> | null | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:115]
   ↳ Maps a nullable to-many relation to a Relay connection, keeping `null`.
  └─> GraphqlServerService.mapRelationConnection(…): Connection<Mapped> | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:133]
     ↳ Maps a to-many relation to a Relay connection with offset cursors.
    └─> GraphqlServerService.map(…)(relation: Entity, index: number): Edge<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:142]
      └─> GraphqlServerService.encodeOffsetCursor(offset: number): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:58]
         ↳ Encodes an offset as an opaque cursor, clamping it at zero.
        └─> GraphqlServerService.toCursor(data: unknown): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:152]
           ↳ Encodes structured data into an opaque Base64 cursor string.
```

<details>
<summary>21 more call stacks</summary>

**4. `QueryRootsService.expandRoots`** — depth 5 · exported

```text
🚀 QueryRootsService.expandRoots(…): string[] [projects/common/interface/src/modules/query-roots/query-roots.service.ts:116]
   ↳ Replaces each root in the facets with its attributes, once each. A root has no parents and is named in others'.
  └─> QueryRootsService.flatMap(…)(this: undefined, facet: string): string[] [projects/common/interface/src/modules/query-roots/query-roots.service.ts:120]
    └─> QueryRootsService.childrenOfRoot(…): string[] [projects/common/interface/src/modules/query-roots/query-roots.service.ts:70]
       ↳ The attributes of a root, in its order; none for anything else.
      └─> QueryRootsService.flatMap(…)(…): { order: number; slug: string; }[] [projects/common/interface/src/modules/query-roots/query-roots.service.ts:80]
        └─> QueryRootsService.map(…)({ order }: { order: number; slug: string; }): { order: number; slug: string; } [projects/common/interface/src/modules/query-roots/query-roots.service.ts:83]
```

**5. `lazy(…)`** — depth 5 · orphan-root

```text
🚀 lazy(…)(…): z.ZodObject<{ and: z.ZodOptional<z.ZodNullable<z.ZodArray<z.ZodType<FilterNodeValue, unknown, z.core.$ZodTypeInternals<FilterNodeValue, unknown>>>>>; condition: z.ZodOptional<...>; not: z.ZodOptional<...>; or: z.ZodOptional<...>; }, z.core.$strip> [projects/common/interface/src/modules/query-inputs/query-inputs.constants.ts:114]
  └─> refine(…)(…): boolean [projects/common/interface/src/modules/query-inputs/query-inputs.constants.ts:122]
    └─> countSetKeys(node: FilterNodeValue): number [projects/common/interface/src/modules/query-inputs/query-inputs.utilities.ts:12]
       ↳ How many of a filter node's keys it sets.
      └─> filter(…)(…): boolean [projects/common/interface/src/modules/query-inputs/query-inputs.utilities.ts:13]
        └─> isSet<T>(value: T): value is NonNullable<T> [projects/common/interface/src/modules/query-inputs/query-inputs.utilities.ts:66]
           ↳ Whether a value is present, neither null nor undefined.
```

**6. `GraphqlServerService.mapRelationConnection`** — depth ≥ 4 · exported

```text
🚀 GraphqlServerService.mapRelationConnection(…): Connection<Mapped> | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:133]
   ↳ Maps a to-many relation to a Relay connection with offset cursors.
  └─> GraphqlServerService.map(…)(relation: Entity, index: number): Edge<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:142]
    └─> GraphqlServerService.encodeOffsetCursor(offset: number): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:58]
       ↳ Encodes an offset as an opaque cursor, clamping it at zero.
      └─> GraphqlServerService.toCursor(data: unknown): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:152]
         ↳ Encodes structured data into an opaque Base64 cursor string.
```

**7. `superRefine(…)`** — depth 4 · orphan-root

```text
🚀 superRefine(…)(…): void [projects/common/interface/src/modules/query-inputs/query-inputs.constants.ts:96]
  └─> findBetweenProblem(values: readonly string[]): string | undefined [projects/common/interface/src/modules/query-inputs/query-inputs.utilities.ts:19]
     ↳ Why a BETWEEN's start and end are refused; an empty side is open.
    └─> map(…)(side: string): number [projects/common/interface/src/modules/query-inputs/query-inputs.utilities.ts:29]
      └─> readNumber(value: string): number [projects/common/interface/src/modules/query-inputs/query-inputs.utilities.ts:97]
         ↳ A plain decimal, or the exponent form `String(number)` writes, else NaN.
```

**8. `superRefine(…)`** — depth 4 · orphan-root

```text
🚀 superRefine(…)(filtering: unknown, context: z.core.$RefinementCtx<unknown>): void [projects/common/interface/src/modules/query-inputs/query-inputs.constants.ts:132]
  └─> isWithinFilterTreeLimits(root: unknown, limits: FilterTreeLimits): boolean [projects/common/interface/src/modules/query-inputs/query-inputs.utilities.ts:73]
     ↳ Whether a raw filter tree stays within both limits, walked without recursion.
    └─> countValues(node: unknown, rangeOperator: string): number [projects/common/interface/src/modules/query-inputs/query-inputs.utilities.ts:121]
       ↳ The nodes a raw condition's values add; a range's two bounds add none.
      └─> isRecord(value: unknown): value is RawFilterNode [projects/common/interface/src/modules/query-inputs/query-inputs.utilities.ts:137]
         ↳ Whether a value is a non-null object, read as a raw filter node.
```

**9. `corsOriginsSchema`** — depth 3 · exported

```text
🚀 corsOriginsSchema(defaultOrigins?: string): z.ZodType<string[], string | undefined> [projects/common/interface/src/modules/api-bootstrap/api-bootstrap.constants.ts:8]
   ↳ Reads comma-separated origins from the environment, which may omit them.
  └─> transform(…)(origins: string): string[] [projects/common/interface/src/modules/api-bootstrap/api-bootstrap.constants.ts:14]
    └─> filter(…)(origin: string): boolean [projects/common/interface/src/modules/api-bootstrap/api-bootstrap.constants.ts:18]
```

**10. `Paginated`** — depth ≥ 3 · exported

```text
🚀 Paginated(…): ClassConstructor<Connection<T>> [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:98]
   ↳ Mixin producing a Relay Connection ObjectType, named after the node's GraphQL type, which defaults to its class name.
  └─> createEdgeType(…): ClassConstructor<Edge<T>> [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:40]
     ↳ Mixin type factory producing a Relay Edge ObjectType for GraphQL schema generation, named after the node's GraphQL type…
    └─> Field(…)(): StringConstructor [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:51]
```

**11. `GraphqlServerService.mapConnection`** — depth ≥ 3 · exported

```text
🚀 GraphqlServerService.mapConnection(…): Connection<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:90]
   ↳ Maps each node of a connection, keeping its cursors and page info.
  └─> GraphqlServerService.map(…)(edge: Edge<Node>): Edge<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:95]
    └─> GraphqlServerService.createEdge<T>(node: T, cursor: string): Edge<T> [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:53]
       ↳ Creates a Relay edge from a node and an encoded cursor string.
```

**12. `QueryPathsService.queriesOf`** — depth 3 · exported

```text
🚀 QueryPathsService.queriesOf(…): { filtering?: { root: { and?: ...[] | null; condition?: { field: string; operator: ConditionOperator; values: string[]; } | null; not?: ... | null; or?: ...[] | null; }; } | null; ... 5 more ...; viewing?: { ...; } | null; }[] [projects/common/interface/src/modules/query-roots/modules/query-paths/query-paths.service.ts:68]
   ↳ The query once for each path, alike in all else.
  └─> QueryPathsService.findProblem(…): string | undefined [projects/common/interface/src/modules/query-roots/modules/query-paths/query-paths.service.ts:29]
     ↳ Why the paths are refused, or undefined.
    └─> QueryPathsService.map(…)({ length }: readonly string[]): number [projects/common/interface/src/modules/query-roots/modules/query-paths/query-paths.service.ts:38]
```

**13. `QueryPathsService.rowsOf`** — depth 3 · exported

```text
🚀 QueryPathsService.rowsOf(…): Row[][] [projects/common/interface/src/modules/query-roots/modules/query-paths/query-paths.service.ts:84]
   ↳ Each path's rows, in order, by the place every row says.
  └─> QueryPathsService.from(…)(_: unknown, at: number): Row[] [projects/common/interface/src/modules/query-roots/modules/query-paths/query-paths.service.ts:88]
    └─> QueryPathsService.filter(…)({ path }: Row): boolean [projects/common/interface/src/modules/query-roots/modules/query-paths/query-paths.service.ts:89]
```

**14. `createContext`** — depth 2 · exported

```text
🚀 createContext(exchange: Readonly<Record<string, { body?: object | unknown[]; }>>): object [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:16]
   ↳ Makes the context a request's operations share, refusing too long a list of them.
  └─> some(…)({ body }: { body?: object | unknown[]; }): boolean [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:23]
```

**15. `createEdgeType`** — depth ≥ 2 · exported

```text
🚀 createEdgeType(…): ClassConstructor<Edge<T>> [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:40]
   ↳ Mixin type factory producing a Relay Edge ObjectType for GraphQL schema generation, named after the node's GraphQL type…
  └─> Field(…)(): StringConstructor [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:51]
```

**16. `Numbered`** — depth ≥ 2 · exported

```text
🚀 Numbered(…): ClassConstructor<NumberedPage<T>> [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:67]
   ↳ Mixin producing a numbered-page ObjectType, the page-number counterpart of a Relay Connection, named after the node's…
  └─> Field(…)(): [ClassConstructor<T>] [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:79]
```

**17. `GraphqlServerService.encodeOffsetCursor`** — depth 2 · exported

```text
🚀 GraphqlServerService.encodeOffsetCursor(offset: number): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:58]
   ↳ Encodes an offset as an opaque cursor, clamping it at zero.
  └─> GraphqlServerService.toCursor(data: unknown): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:152]
     ↳ Encodes structured data into an opaque Base64 cursor string.
```

**18. `GraphqlServerService.fromCursorSafe`** — depth ≥ 2 · exported

```text
🚀 GraphqlServerService.fromCursorSafe<T = unknown>(cursor?: null | string, parse?: (value: unknown) => T): null | T [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:75]
   ↳ Decodes a cursor, returning null if it is invalid, null, or undefined.
  └─> GraphqlServerService.fromCursor<T = unknown>(cursor: string, parse?: (value: unknown) => T): T [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:63]
     ↳ Decodes an opaque Base64 cursor string into structured data.
```

**19. `GraphqlServerService.mapNullableRelation`** — depth ≥ 2 · exported

```text
🚀 GraphqlServerService.mapNullableRelation(…): Mapped | null | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:107]
   ↳ Maps a nullable to-one relation, keeping `null` and leaving one its query did not join unset.
  └─> GraphqlServerService.mapRelation(…): Mapped | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:125]
     ↳ Maps a to-one relation, leaving one its query did not join `undefined`.
```

**20. `queryInputSchema`** — depth 2 · exported

```text
🚀 queryInputSchema(…): z.ZodType<QueryInputValue, unknown, z.core.$ZodTypeInternals<QueryInputValue, unknown>> [projects/common/interface/src/modules/query-inputs/query-inputs.constants.ts:156]
   ↳ The standard query an API answers, within its limits; build it once.
  └─> superRefine(…)(…): void [projects/common/interface/src/modules/query-inputs/query-inputs.constants.ts:194]
```

**21. `QueryPropertiesService.facetOf`** — depth 2 · exported

```text
🚀 QueryPropertiesService.facetOf(…): number | undefined [projects/common/interface/src/modules/query-outputs/modules/query-properties/query-properties.service.ts:27]
   ↳ The index of the outermost facet fixing a slug: the slug itself, or an attribute listing it. Undefined when none does.
  └─> QueryPropertiesService.map(…)(attribute: { slug: string; properties?: string[] | null | undefined; }): string [projects/common/interface/src/modules/query-outputs/modules/query-properties/query-properties.service.ts:36]
```

**22. `main`** — depth 2 · module-bootstrap

```text
🚀 main(): Promise<void> [projects/common/interface/src/interface.main.ts:12]
   ↳ Bootstraps the interface command line, which an API's `schema` target runs by path.
  └─> createCommandFactoryOptions(options?: CommandLoggingOptions): CommandFactoryOptions [projects/common/observability/src/modules/logger/logger.utilities.ts:15]
     ↳ Builds the options a command line's main file gives `CommandFactory.run`.
```

**23. `bootstrapApi`** — depth 2 · exported

```text
🚀 bootstrapApi(options: ApiBootstrapOptions): Promise<void> [projects/common/interface/src/modules/api-bootstrap/api-bootstrap.utilities.ts:18]
   ↳ Serves a GraphQL API with its CORS options and health probes, which report ready once it listens and close it on…
  └─> ApiBootstrapService.getCorsOptions(origins: string[], options?: Pick<CorsOptions, "maxAge">): CorsOptions [projects/common/interface/src/modules/api-bootstrap/api-bootstrap.service.ts:26]
     ↳ CORS options for the allowed origins: `*` allows all, an empty list none. `maxAge` is a preflight's lifetime in seconds.
```

**24. `GraphqlClientService.createCodegenConfig`** — depth 2 · orphan-root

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
| `QueryRootsService.anyOfRoot` | 5 | `QueryRootsService.flatMap(…)`, `QueryRootsService.childrenOfRoot`, `QueryRootsService.filter(…)`, `QueryRootsService.map(…)`, `QueryRootsService.flatMap(…)` | `projects/common/interface/src/modules/query-roots/query-roots.service.ts:26` |
| `GraphqlSchemaCommand.run` | 5 | `GraphqlSchemaService.load`, `GraphqlSchemaService.findSettings`, `GraphqlSchemaService.print`, `GraphqlSchemaService.write`, `GraphqlSchemaService.isCurrent` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.command.ts:77` |
| `findBetweenProblem` | 4 | `filter(…)`, `every(…)`, `map(…)`, `every(…)` | `projects/common/interface/src/modules/query-inputs/query-inputs.utilities.ts:19` |

<details>
<summary>58 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `QueryRootsService.childrenOfRoot` | 4 | `QueryRootsService.some(…)`, `QueryRootsService.map(…)`, `QueryRootsService.toSorted(…)`, `QueryRootsService.flatMap(…)` | `projects/common/interface/src/modules/query-roots/query-roots.service.ts:70` |
| `Numbered` | 3 | `Field(…)`, `Field(…)`, `Field(…)` | `projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:67` |
| `superRefine(…)` | 3 | `findBetweenProblem`, `findNumberProblem`, `findTextProblem` | `projects/common/interface/src/modules/query-inputs/query-inputs.constants.ts:96` |
| `QueryPropertiesService.facetOf` | 3 | `QueryPropertiesService.map(…)`, `QueryPropertiesService.filter(…)`, `QueryPropertiesService.findIndex(…)` | `projects/common/interface/src/modules/query-outputs/modules/query-properties/query-properties.service.ts:27` |
| `QueryRootsService.flatMap(…)` | 3 | `QueryRootsService.some(…)`, `QueryRootsService.map(…)`, `QueryRootsService.filter(…)` | `projects/common/interface/src/modules/query-roots/query-roots.service.ts:30` |
| `QueryRootsService.expandRootFilters` | 3 | `QueryRootsService.map(…)`, `QueryRootsService.map(…)`, `QueryRootsService.anyOfRoot` | `projects/common/interface/src/modules/query-roots/query-roots.service.ts:92` |
| `GraphqlSchemaService.collectProviders` | 3 | `GraphqlSchemaService.filter(…)`, `GraphqlSchemaService.readMetadata`, `GraphqlSchemaService.flatMap(…)` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:50` |
| `GraphqlSchemaService.findSettings` | 3 | `GraphqlSchemaService.find(…)`, `GraphqlSchemaService.collectProviders`, `GraphqlSchemaService.isOptionsProvider` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:147` |
| `transform(…)` | 2 | `filter(…)`, `map(…)` | `projects/common/interface/src/modules/api-bootstrap/api-bootstrap.constants.ts:14` |
| `createEdgeType` | 2 | `Field(…)`, `Field(…)` | `projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:40` |
| `GraphqlServerService.mapRelationConnection` | 2 | `GraphqlServerService.createConnection`, `GraphqlServerService.map(…)` | `projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:133` |
| `GraphqlServerService.map(…)` | 2 | `GraphqlServerService.createEdge`, `GraphqlServerService.encodeOffsetCursor` | `projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:142` |
| `isWithinFilterTreeLimits` | 2 | `countValues`, `childrenOf` | `projects/common/interface/src/modules/query-inputs/query-inputs.utilities.ts:73` |
| `childrenOf` | 2 | `isRecord`, `isList` | `projects/common/interface/src/modules/query-inputs/query-inputs.utilities.ts:111` |
| `countValues` | 2 | `isRecord`, `isList` | `projects/common/interface/src/modules/query-inputs/query-inputs.utilities.ts:121` |
| `superRefine(…)` | 2 | `isWithinFilterTreeLimits`, `readRoot` | `projects/common/interface/src/modules/query-inputs/query-inputs.constants.ts:132` |
| `QueryPathsService.findProblem` | 2 | `QueryPathsService.map(…)`, `QueryPathsService.map(…)` | `projects/common/interface/src/modules/query-roots/modules/query-paths/query-paths.service.ts:29` |
| `QueryPathsService.queriesOf` | 2 | `QueryPathsService.findProblem`, `QueryPathsService.map(…)` | `projects/common/interface/src/modules/query-roots/modules/query-paths/query-paths.service.ts:68` |
| `QueryRootsService.flatMap(…)` | 2 | `QueryRootsService.map(…)`, `QueryRootsService.filter(…)` | `projects/common/interface/src/modules/query-roots/query-roots.service.ts:80` |
| `GraphqlSchemaService.findResolvers` | 2 | `GraphqlSchemaService.filter(…)`, `GraphqlSchemaService.collectProviders` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:137` |
| `bootstrapApi` | 2 | `ApiBootstrapService.getCorsOptions`, `registerShutdownHandler(…)` | `projects/common/interface/src/modules/api-bootstrap/api-bootstrap.utilities.ts:18` |
| `corsOriginsSchema` | 1 | `transform(…)` | `projects/common/interface/src/modules/api-bootstrap/api-bootstrap.constants.ts:8` |
| `createContext` | 1 | `some(…)` | `projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:16` |
| `Paginated` | 1 | `createEdgeType` | `projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:98` |
| `GraphqlServerService.encodeOffsetCursor` | 1 | `GraphqlServerService.toCursor` | `projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:58` |
| `GraphqlServerService.fromCursorSafe` | 1 | `GraphqlServerService.fromCursor` | `projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:75` |
| `GraphqlServerService.mapConnection` | 1 | `GraphqlServerService.map(…)` | `projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:90` |
| `GraphqlServerService.map(…)` | 1 | `GraphqlServerService.createEdge` | `projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:95` |
| `GraphqlServerService.mapNullableRelation` | 1 | `GraphqlServerService.mapRelation` | `projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:107` |
| `GraphqlServerService.mapNullableRelationConnection` | 1 | `GraphqlServerService.mapRelationConnection` | `projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:115` |
| `countSetKeys` | 1 | `filter(…)` | `projects/common/interface/src/modules/query-inputs/query-inputs.utilities.ts:12` |
| `filter(…)` | 1 | `isSet` | `projects/common/interface/src/modules/query-inputs/query-inputs.utilities.ts:13` |
| `map(…)` | 1 | `readNumber` | `projects/common/interface/src/modules/query-inputs/query-inputs.utilities.ts:29` |
| `findNumberProblem` | 1 | `readNumber` | `projects/common/interface/src/modules/query-inputs/query-inputs.utilities.ts:43` |
| `findTextProblem` | 1 | `some(…)` | `projects/common/interface/src/modules/query-inputs/query-inputs.utilities.ts:54` |
| `readRoot` | 1 | `isRecord` | `projects/common/interface/src/modules/query-inputs/query-inputs.utilities.ts:104` |
| `lazy(…)` | 1 | `refine(…)` | `projects/common/interface/src/modules/query-inputs/query-inputs.constants.ts:114` |
| `refine(…)` | 1 | `countSetKeys` | `projects/common/interface/src/modules/query-inputs/query-inputs.constants.ts:122` |
| `queryInputSchema` | 1 | `superRefine(…)` | `projects/common/interface/src/modules/query-inputs/query-inputs.constants.ts:156` |
| `QueryPathsService.rowsOf` | 1 | `QueryPathsService.from(…)` | `projects/common/interface/src/modules/query-roots/modules/query-paths/query-paths.service.ts:84` |
| `QueryPathsService.from(…)` | 1 | `QueryPathsService.filter(…)` | `projects/common/interface/src/modules/query-roots/modules/query-paths/query-paths.service.ts:88` |
| `QueryRootsService.filter(…)` | 1 | `QueryRootsService.some(…)` | `projects/common/interface/src/modules/query-roots/query-roots.service.ts:36` |
| `QueryRootsService.filter(…)` | 1 | `QueryRootsService.some(…)` | `projects/common/interface/src/modules/query-roots/query-roots.service.ts:48` |
| `QueryRootsService.flatMap(…)` | 1 | `QueryRootsService.filter(…)` | `projects/common/interface/src/modules/query-roots/query-roots.service.ts:59` |
| `QueryRootsService.map(…)` | 1 | `QueryRootsService.expandRootFilters` | `projects/common/interface/src/modules/query-roots/query-roots.service.ts:98` |
| `QueryRootsService.map(…)` | 1 | `QueryRootsService.expandRootFilters` | `projects/common/interface/src/modules/query-roots/query-roots.service.ts:103` |
| `QueryRootsService.expandRoots` | 1 | `QueryRootsService.flatMap(…)` | `projects/common/interface/src/modules/query-roots/query-roots.service.ts:116` |
| `QueryRootsService.flatMap(…)` | 1 | `QueryRootsService.childrenOfRoot` | `projects/common/interface/src/modules/query-roots/query-roots.service.ts:120` |
| `GraphqlSchemaService.filter(…)` | 1 | `GraphqlSchemaService.isModuleReference` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:62` |
| `GraphqlSchemaService.flatMap(…)` | 1 | `GraphqlSchemaService.collectProviders` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:67` |
| `GraphqlSchemaService.isResolver` | 1 | `GraphqlSchemaService.isClass` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:114` |
| `GraphqlSchemaService.filter(…)` | 1 | `GraphqlSchemaService.isResolver` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:138` |
| `GraphqlSchemaService.find(…)` | 1 | `GraphqlSchemaService.isOptionsProvider` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:148` |
| `GraphqlSchemaService.isCurrent` | 1 | `GraphqlSchemaService.catch(…)` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:159` |
| `GraphqlSchemaService.load` | 1 | `GraphqlSchemaService.isClass` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:168` |
| `GraphqlSchemaService.print` | 1 | `GraphqlSchemaService.findResolvers` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:184` |
| `GraphqlClientService.createCodegenConfig` | 1 | `createGraphqlCodegenConfig` | `projects/common/interface/src/modules/graphql-client/graphql-client.service.ts:27` |
| `main` | 1 | `createCommandFactoryOptions` | `projects/common/interface/src/interface.main.ts:12` |

</details>
<!-- callidescope:end -->
