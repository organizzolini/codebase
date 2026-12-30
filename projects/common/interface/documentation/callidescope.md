<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/common/interface`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 196 |
| Files | 38 |
| Calls traced | 94 |
| Call stacks | 10 |
| Deepest stack | 7 |
| Stacks through recursion | 1 |
| Unfollowable calls | 13 |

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

**2. `lazy(…)`** — depth 5 · orphan-root

```text
🚀 lazy(…)(…): z.ZodObject<{ and: z.ZodOptional<z.ZodNullable<z.ZodArray<z.ZodType<FilterNodeValue, unknown, z.core.$ZodTypeInternals<FilterNodeValue, unknown>>>>>; condition: z.ZodOptional<...>; not: z.ZodOptional<...>; or: z.ZodOptional<...>; }, z.core.$strip> [projects/common/interface/src/modules/query-inputs/query-inputs.constants.ts:108]
  └─> refine(…)(…): boolean [projects/common/interface/src/modules/query-inputs/query-inputs.constants.ts:116]
    └─> countSetKeys(node: FilterNodeValue): number [projects/common/interface/src/modules/query-inputs/query-inputs.utilities.ts:12]
       ↳ How many of a filter node's keys it sets.
      └─> filter(…)(…): boolean [projects/common/interface/src/modules/query-inputs/query-inputs.utilities.ts:13]
        └─> isSet<T>(value: T): value is NonNullable<T> [projects/common/interface/src/modules/query-inputs/query-inputs.utilities.ts:66]
           ↳ Whether a value is present, neither null nor undefined.
```

**3. `superRefine(…)`** — depth 4 · orphan-root

```text
🚀 superRefine(…)(…): void [projects/common/interface/src/modules/query-inputs/query-inputs.constants.ts:90]
  └─> findBetweenProblem(values: readonly string[]): string | undefined [projects/common/interface/src/modules/query-inputs/query-inputs.utilities.ts:19]
     ↳ Why a BETWEEN's start and end are refused; an empty side is open.
    └─> map(…)(side: string): number [projects/common/interface/src/modules/query-inputs/query-inputs.utilities.ts:29]
      └─> readNumber(value: string): number [projects/common/interface/src/modules/query-inputs/query-inputs.utilities.ts:135]
         ↳ A plain decimal, or the exponent form `String(number)` writes, else NaN.
```

<details>
<summary>7 more call stacks</summary>

**4. `superRefine(…)`** — depth 4 · orphan-root

```text
🚀 superRefine(…)(filtering: unknown, context: z.core.$RefinementCtx<unknown>): void [projects/common/interface/src/modules/query-inputs/query-inputs.constants.ts:126]
  └─> isWithinFilterTreeLimits(root: unknown, limits: FilterTreeLimits): boolean [projects/common/interface/src/modules/query-inputs/query-inputs.utilities.ts:73]
     ↳ Whether a raw filter tree stays within both limits, walked without recursion.
    └─> countValues(node: unknown, rangeOperator: string): number [projects/common/interface/src/modules/query-inputs/query-inputs.utilities.ts:114]
       ↳ The nodes a raw condition's values add; a range's two bounds add none.
      └─> isRecord(value: unknown): value is RawFilterNode [projects/common/interface/src/modules/query-inputs/query-inputs.utilities.ts:130]
         ↳ Whether a value is a non-null object, read as a raw filter node.
```

**5. `Paginated`** — depth ≥ 3 · orphan-root

```text
🚀 Paginated(…): ClassConstructor<Connection<T>> [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:98]
   ↳ Mixin producing a Relay Connection ObjectType, named after the node's GraphQL type, which defaults to its class name.
  └─> createEdgeType(…): ClassConstructor<Edge<T>> [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:40]
     ↳ Mixin type factory producing a Relay Edge ObjectType for GraphQL schema generation, named after the node's GraphQL type…
    └─> Field(…)(): StringConstructor [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:51]
```

**6. `main`** — depth 2 · module-bootstrap

```text
🚀 main(): Promise<void> [projects/common/interface/src/interface.main.ts:11]
   ↳ Bootstraps the interface command line, which an API's `schema` target runs by path.
  └─> createCommandFactoryOptions(…): Readonly<CommandFactoryRunOptions> [projects/common/interface/src/interface.constants.ts:12]
     ↳ Builds the options for `CommandFactory.run`, creating the logger when called.
```

**7. `createContext`** — depth 2 · orphan-root

```text
🚀 createContext(exchange: Readonly<Record<string, { body?: object | unknown[]; }>>): object [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:16]
   ↳ Makes the context a request's operations share, refusing too long a list of them.
  └─> some(…)({ body }: { body?: object | unknown[]; }): boolean [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:23]
```

**8. `Numbered`** — depth ≥ 2 · orphan-root

```text
🚀 Numbered(…): ClassConstructor<NumberedPage<T>> [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:67]
   ↳ Mixin producing a numbered-page ObjectType, the page-number counterpart of a Relay Connection, named after the node's…
  └─> Field(…)(): [ClassConstructor<T>] [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:79]
```

**9. `queryInputSchema`** — depth 2 · orphan-root

```text
🚀 queryInputSchema(…): z.ZodType<QueryInputValue, unknown, z.core.$ZodTypeInternals<QueryInputValue, unknown>> [projects/common/interface/src/modules/query-inputs/query-inputs.constants.ts:150]
   ↳ The standard query an API answers, within its limits; build it once.
  └─> superRefine(…)(…): void [projects/common/interface/src/modules/query-inputs/query-inputs.constants.ts:188]
```

**10. `GraphqlClientService.createCodegenConfig`** — depth 2 · orphan-root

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
<summary>51 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `QueryRootsService.childrenOfRoot` | 4 | `QueryRootsService.some(…)`, `QueryRootsService.map(…)`, `QueryRootsService.toSorted(…)`, `QueryRootsService.flatMap(…)` | `projects/common/interface/src/modules/query-roots/query-roots.service.ts:70` |
| `QueryRootsService.expandRootFilters` | 4 | `QueryRootsService.map(…)`, `QueryRootsService.map(…)`, `QueryRootsService.expand`, `QueryRootsService.anyOfRoot` | `projects/common/interface/src/modules/query-roots/query-roots.service.ts:92` |
| `Numbered` | 3 | `Field(…)`, `Field(…)`, `Field(…)` | `projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:67` |
| `superRefine(…)` | 3 | `findBetweenProblem`, `findNumberProblem`, `findTextProblem` | `projects/common/interface/src/modules/query-inputs/query-inputs.constants.ts:90` |
| `QueryRootsService.flatMap(…)` | 3 | `QueryRootsService.some(…)`, `QueryRootsService.map(…)`, `QueryRootsService.filter(…)` | `projects/common/interface/src/modules/query-roots/query-roots.service.ts:30` |
| `GraphqlSchemaService.collectProviders` | 3 | `GraphqlSchemaService.filter(…)`, `GraphqlSchemaService.readMetadata`, `GraphqlSchemaService.flatMap(…)` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:50` |
| `GraphqlSchemaService.findSettings` | 3 | `GraphqlSchemaService.find(…)`, `GraphqlSchemaService.collectProviders`, `GraphqlSchemaService.isOptionsProvider` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:147` |
| `createEdgeType` | 2 | `Field(…)`, `Field(…)` | `projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:40` |
| `GraphqlServerService.mapRelationConnection` | 2 | `GraphqlServerService.createConnection`, `GraphqlServerService.map(…)` | `projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:133` |
| `GraphqlServerService.map(…)` | 2 | `GraphqlServerService.createEdge`, `GraphqlServerService.encodeOffsetCursor` | `projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:142` |
| `isWithinFilterTreeLimits` | 2 | `countValues`, `childrenOf` | `projects/common/interface/src/modules/query-inputs/query-inputs.utilities.ts:73` |
| `childrenOf` | 2 | `isRecord`, `isList` | `projects/common/interface/src/modules/query-inputs/query-inputs.utilities.ts:104` |
| `countValues` | 2 | `isRecord`, `isList` | `projects/common/interface/src/modules/query-inputs/query-inputs.utilities.ts:114` |
| `superRefine(…)` | 2 | `isWithinFilterTreeLimits`, `readRoot` | `projects/common/interface/src/modules/query-inputs/query-inputs.constants.ts:126` |
| `QueryRootsService.flatMap(…)` | 2 | `QueryRootsService.map(…)`, `QueryRootsService.filter(…)` | `projects/common/interface/src/modules/query-roots/query-roots.service.ts:80` |
| `GraphqlSchemaService.findResolvers` | 2 | `GraphqlSchemaService.filter(…)`, `GraphqlSchemaService.collectProviders` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:137` |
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
| `readRoot` | 1 | `isRecord` | `projects/common/interface/src/modules/query-inputs/query-inputs.utilities.ts:97` |
| `lazy(…)` | 1 | `refine(…)` | `projects/common/interface/src/modules/query-inputs/query-inputs.constants.ts:108` |
| `refine(…)` | 1 | `countSetKeys` | `projects/common/interface/src/modules/query-inputs/query-inputs.constants.ts:116` |
| `queryInputSchema` | 1 | `superRefine(…)` | `projects/common/interface/src/modules/query-inputs/query-inputs.constants.ts:150` |
| `QueryRootsService.filter(…)` | 1 | `QueryRootsService.some(…)` | `projects/common/interface/src/modules/query-roots/query-roots.service.ts:36` |
| `QueryRootsService.filter(…)` | 1 | `QueryRootsService.some(…)` | `projects/common/interface/src/modules/query-roots/query-roots.service.ts:48` |
| `QueryRootsService.flatMap(…)` | 1 | `QueryRootsService.filter(…)` | `projects/common/interface/src/modules/query-roots/query-roots.service.ts:59` |
| `QueryRootsService.expand` | 1 | `QueryRootsService.expandRootFilters` | `projects/common/interface/src/modules/query-roots/query-roots.service.ts:96` |
| `QueryRootsService.map(…)` | 1 | `QueryRootsService.expand` | `projects/common/interface/src/modules/query-roots/query-roots.service.ts:99` |
| `QueryRootsService.map(…)` | 1 | `QueryRootsService.expand` | `projects/common/interface/src/modules/query-roots/query-roots.service.ts:100` |
| `QueryRootsService.expandRoots` | 1 | `QueryRootsService.flatMap(…)` | `projects/common/interface/src/modules/query-roots/query-roots.service.ts:111` |
| `QueryRootsService.flatMap(…)` | 1 | `QueryRootsService.childrenOfRoot` | `projects/common/interface/src/modules/query-roots/query-roots.service.ts:115` |
| `GraphqlSchemaService.filter(…)` | 1 | `GraphqlSchemaService.isModuleReference` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:62` |
| `GraphqlSchemaService.flatMap(…)` | 1 | `GraphqlSchemaService.collectProviders` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:67` |
| `GraphqlSchemaService.isResolver` | 1 | `GraphqlSchemaService.isClass` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:114` |
| `GraphqlSchemaService.filter(…)` | 1 | `GraphqlSchemaService.isResolver` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:138` |
| `GraphqlSchemaService.find(…)` | 1 | `GraphqlSchemaService.isOptionsProvider` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:148` |
| `GraphqlSchemaService.isCurrent` | 1 | `GraphqlSchemaService.catch(…)` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:159` |
| `GraphqlSchemaService.load` | 1 | `GraphqlSchemaService.isClass` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:168` |
| `GraphqlSchemaService.print` | 1 | `GraphqlSchemaService.findResolvers` | `projects/common/interface/src/modules/graphql-schema/graphql-schema.service.ts:184` |
| `GraphqlClientService.createCodegenConfig` | 1 | `createGraphqlCodegenConfig` | `projects/common/interface/src/modules/graphql-client/graphql-client.service.ts:27` |
| `main` | 1 | `createCommandFactoryOptions` | `projects/common/interface/src/interface.main.ts:11` |

</details>
<!-- callidescope:end -->
