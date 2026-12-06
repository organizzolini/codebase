<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/meanderaw/meanderaw-api`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 199 |
| Files | 53 |
| Calls traced | 142 |
| Call stacks | 9 |
| Deepest stack | 11 |
| Stacks through recursion | 0 |
| Unfollowable calls | 5 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | none |

### Call stacks (depth)

**1. `MeanderGroupsResolver.meanderGroups`** — depth ≥ 11 · decorated-method

```text
🚀 MeanderGroupsResolver.meanderGroups(arguments_: MeanderGroupsArguments): Promise<MeanderGroupEntity[]> [projects/meanderaw/meanderaw-api/src/modules/meander-groups/meander-groups.resolver.ts:22]
   ↳ The groups of a filter's meanders, nested by level.
  └─> MeanderGroupsService.group(…): Promise<MeanderGroupEntity[]> [projects/meanderaw/meanderaw-api/src/modules/meander-groups/meander-groups.service.ts:212]
     ↳ The groups of a filter's meanders, nested by level, exactly: a lone level the tables cover is read from them, the rest…
    └─> MeanderGroupsService.fromTables(…): Promise<GroupCount[] | null> [projects/meanderaw/meanderaw-api/src/modules/meander-groups/meander-groups.service.ts:95]
       ↳ Counts a single level from the aggregate tables; null when they do not cover it.
      └─> MeanderAggregateService.valueCounts(…): Promise<Map<number, number> | null> [projects/meanderaw/meanderaw-api/src/modules/meanders/modules/aggregates/meander-aggregate.service.ts:308]
         ↳ Each value's count among the meanders a filter keeps, the 0 or false bucket included; null when no table covers it.
        └─> MeanderAggregateService.snapshot(…)(…): Promise<Map<number, number> | null> [projects/meanderaw/meanderaw-api/src/modules/meanders/modules/aggregates/meander-aggregate.service.ts:321]
          └─> MeanderAggregateService.shapeValues(…): Promise<ValueTotals> [projects/meanderaw/meanderaw-api/src/modules/meanders/modules/aggregates/meander-aggregate.service.ts:160]
             ↳ The stored value counts among the meanders of the shapes a scope keeps.
            └─> MeanderAggregateService.filter(…)(row: ShapeCount): boolean [projects/meanderaw/meanderaw-api/src/modules/meanders/modules/aggregates/meander-aggregate.service.ts:181]
              └─> MeanderAggregateService.shapeKept(scope: AggregateScope, shape: AggregateShape): boolean [projects/meanderaw/meanderaw-api/src/modules/meanders/modules/aggregates/meander-aggregate.service.ts:142]
                 ↳ Whether a shape satisfies a scope's shape rules; every shape does without any.
                └─> MeanderAggregateService.every(…)(rule: MeanderFilterRule): boolean [projects/meanderaw/meanderaw-api/src/modules/meanders/modules/aggregates/meander-aggregate.service.ts:145]
                  └─> MeanderAggregateService.shapeHolds(rule: MeanderFilterRule, shape: AggregateShape): boolean [projects/meanderaw/meanderaw-api/src/modules/meanders/modules/aggregates/meander-aggregate.service.ts:134]
                     ↳ Whether a shape satisfies a rule on its rows or its columns.
                    └─> MeanderFilterPlanService.holds(rule: MeanderFilterRule, value: number): boolean [projects/meanderaw/meanderaw-api/src/modules/meanders/modules/filters/meander-filter-plan.service.ts:87]
                       ↳ Whether a rule holds when its field has this value; 0 stands for a missing row.
```

**2. `MeandersResolver.meanders`** — depth ≥ 10 · decorated-method

```text
🚀 MeandersResolver.meanders(arguments_: MeandersArguments): Promise<MeanderConnection> [projects/meanderaw/meanderaw-api/src/modules/meanders/meanders.resolver.ts:33]
   ↳ A page of meanders.
  └─> MeandersService.find(arguments_: MeandersArguments): Promise<MeanderConnection> [projects/meanderaw/meanderaw-api/src/modules/meanders/meanders.service.ts:298]
     ↳ One page after a cursor, then past an offset, sorted by the sort, then Code; the total is exact.
    └─> MeandersService.count(filter: CompiledMeanderFilter | null): Promise<number> [projects/meanderaw/meanderaw-api/src/modules/meanders/meanders.service.ts:132]
       ↳ Every meander the filter keeps, counted exactly: from the aggregate tables when they cover it, else from the meanders.
      └─> MeanderAggregateService.total(filter: AggregateFilter): Promise<null | number> [projects/meanderaw/meanderaw-api/src/modules/meanders/modules/aggregates/meander-aggregate.service.ts:274]
         ↳ How many meanders a filter keeps; null when no table covers it. A 0 or false bucket is the total minus the stored rows.
        └─> MeanderAggregateService.snapshot(…)(manager: EntityManager, shapes: readonly ShapeCount[]): Promise<number | null> [projects/meanderaw/meanderaw-api/src/modules/meanders/modules/aggregates/meander-aggregate.service.ts:281]
          └─> MeanderAggregateService.filter(…)(row: ShapeCount): boolean [projects/meanderaw/meanderaw-api/src/modules/meanders/modules/aggregates/meander-aggregate.service.ts:283]
            └─> MeanderAggregateService.shapeKept(scope: AggregateScope, shape: AggregateShape): boolean [projects/meanderaw/meanderaw-api/src/modules/meanders/modules/aggregates/meander-aggregate.service.ts:142]
               ↳ Whether a shape satisfies a scope's shape rules; every shape does without any.
              └─> MeanderAggregateService.every(…)(rule: MeanderFilterRule): boolean [projects/meanderaw/meanderaw-api/src/modules/meanders/modules/aggregates/meander-aggregate.service.ts:145]
                └─> MeanderAggregateService.shapeHolds(rule: MeanderFilterRule, shape: AggregateShape): boolean [projects/meanderaw/meanderaw-api/src/modules/meanders/modules/aggregates/meander-aggregate.service.ts:134]
                   ↳ Whether a shape satisfies a rule on its rows or its columns.
                  └─> MeanderFilterPlanService.holds(rule: MeanderFilterRule, value: number): boolean [projects/meanderaw/meanderaw-api/src/modules/meanders/modules/filters/meander-filter-plan.service.ts:87]
                     ↳ Whether a rule holds when its field has this value; 0 stands for a missing row.
```

**3. `MeandersResolver.svg`** — depth ≥ 7 · decorated-method

```text
🚀 MeandersResolver.svg(meander: MeanderEntity, repeats: number): string [projects/meanderaw/meanderaw-api/src/modules/meanders/meanders.resolver.ts:56]
   ↳ The drawing, rendered only for a meander whose query selects it.
  └─> MeandersService.draw(meander: MeanderEntity, repeats?: number): string [projects/meanderaw/meanderaw-api/src/modules/meanders/meanders.service.ts:274]
     ↳ The meander's drawing, the SVG document the CLI draws for its Code, with its tile repeated `repeats` times across, from…
    └─> DrawingService.render(code: CodeObject): string [projects/meanderaw/meanderaw-core/src/modules/drawing/drawing.service.ts:120]
       ↳ Renders a Code to a complete SVG document: `rows` units tall, `columns` units wide, with no repeat since a Code names…
      └─> DrawingService.codeInk(geometry: Geometry, code: CodeObject): { dots: string[]; edges: string; } [projects/meanderaw/meanderaw-core/src/modules/drawing/drawing.service.ts:38]
         ↳ The stroked edges and the filled dot squares every point of the Code draws, in reading order.
        └─> DrawingService.dotSquare(geometry: Geometry, origin: CanvasPoint): string [projects/meanderaw/meanderaw-core/src/modules/drawing/drawing.service.ts:75]
           ↳ The path data of a filled square of the stroke width, centered on a point.
          └─> DrawingService.format(value: number): string [projects/meanderaw/meanderaw-core/src/modules/drawing/drawing.service.ts:86]
             ↳ Rounds and trims one pixel coordinate for interpolation into path data.
            └─> GeometryService.formatCoordinate(value: number): string [projects/meanderaw/meanderaw-core/src/modules/geometry/geometry.service.ts:52]
               ↳ Rounds a coordinate to five decimal places and trims any trailing zeros.
```

<details>
<summary>6 more call stacks</summary>

**4. `CharacteristicsResolver.characteristics`** — depth 4 · decorated-method

```text
🚀 CharacteristicsResolver.characteristics(): Promise<CharacteristicEntity[]> [projects/meanderaw/meanderaw-api/src/modules/characteristics/characteristics.resolver.ts:21]
   ↳ The catalog, by key.
  └─> CharacteristicsService.findAll(): Promise<CharacteristicEntity[]> [projects/meanderaw/meanderaw-api/src/modules/characteristics/characteristics.service.ts:33]
     ↳ Every catalog row by key, each with its stored value counts by value.
    └─> CharacteristicsService.map(…)(…): { category: string; description: string; documentationUrl: string | null; formula: string | null; id: number; isPattern: boolean; key: string; meanderCount: number; name: string; valueCounts: { ...; }[]; valueType: string; } [projects/meanderaw/meanderaw-api/src/modules/characteristics/characteristics.service.ts:41]
      └─> CharacteristicsService.map(…)(…): { meanderCount: number; value: number; } [projects/meanderaw/meanderaw-api/src/modules/characteristics/characteristics.service.ts:55]
```

**5. `MeanderCharacteristicsLoader.anonymous`** — depth 4 · orphan-root

```text
🚀 MeanderCharacteristicsLoader.anonymous(meanderIds: readonly string[]): Promise<MeanderCharacteristicValueEntity[][]> [projects/meanderaw/meanderaw-api/src/modules/meanders/modules/characteristics/meander-characteristics.loader.ts:29]
  └─> MeandersService.findCharacteristicsFor(meanderIds: readonly string[]): Promise<MeanderCharacteristicValueEntity[][]> [projects/meanderaw/meanderaw-api/src/modules/meanders/meanders.service.ts:372]
     ↳ The non-zero values each meander holds, in the order of the ids, in two reads however many ids: the catalog, then the…
    └─> MeandersService.map(…)(…): { isPattern: boolean; key: string; name: string; value: number; }[] [projects/meanderaw/meanderaw-api/src/modules/meanders/meanders.service.ts:391]
      └─> MeandersService.flatMap(…)(…): { isPattern: boolean; key: string; name: string; value: number; }[] [projects/meanderaw/meanderaw-api/src/modules/meanders/meanders.service.ts:392]
```

**6. `Paginated`** — depth ≥ 3 · orphan-root

```text
🚀 Paginated<T>(classReference: ClassConstructor<T>): ClassConstructor<Connection<T>> [projects/meanderaw/meanderaw-api/src/modules/meanders/modules/pagination/meanderaw-api.utilities.ts:80]
   ↳ Mixin type factory producing a Relay Connection ObjectType for GraphQL schema generation.
  └─> createEdgeType<T>(classReference: ClassConstructor<T>): ClassConstructor<Edge<T>> [projects/meanderaw/meanderaw-api/src/modules/meanders/modules/pagination/meanderaw-api.utilities.ts:41]
     ↳ Mixin type factory producing a Relay Edge ObjectType for GraphQL schema generation.
    └─> Field(…)(): StringConstructor [projects/meanderaw/meanderaw-api/src/modules/meanders/modules/pagination/meanderaw-api.utilities.ts:51]
```

**7. `transform(…)`** — depth 2 · orphan-root

```text
🚀 transform(…)(origins: string): string[] [projects/meanderaw/meanderaw-api/src/meanderaw-api.constants.ts:11]
  └─> filter(…)(origin: string): boolean [projects/meanderaw/meanderaw-api/src/meanderaw-api.constants.ts:15]
```

**8. `superRefine(…)`** — depth 2 · orphan-root

```text
🚀 superRefine(…)(…): void [projects/meanderaw/meanderaw-api/src/modules/meanders/modules/filters/meander-filter.constants.ts:107]
  └─> describeProblem(rule: MeanderFilterRule): null | string [projects/meanderaw/meanderaw-api/src/modules/meanders/modules/filters/meander-filter.constants.ts:44]
     ↳ What a rule's operator needs; null when it has it.
```

**9. `bootstrap`** — depth 2 · orphan-root

```text
🚀 bootstrap(): Promise<void> [projects/meanderaw/meanderaw-api/src/meanderaw-api.ts:16]
   ↳ Bootstraps the NestJS GraphQL API application.
  └─> CorsService.getOptions(origins: string[]): CorsOptions [projects/meanderaw/meanderaw-api/src/modules/cors/cors.service.ts:26]
     ↳ CORS options for the allowed origins: `*` allows all, an empty list none, otherwise only the listed ones.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `MeandersService.find` | 7 | `MeanderFilterService.compile`, `MeandersService.decodeCursor`, `MeandersService.resolveOrders`, `MeandersService.buildQuery`, `createConnection`, `MeandersService.map(…)`, `MeandersService.count` | `projects/meanderaw/meanderaw-api/src/modules/meanders/meanders.service.ts:298` |
| `MeanderGroupsService.group` | 7 | `MeanderGroupsService.map(…)`, `MeanderGroupsService.resolveLevels`, `MeanderFilterService.compile`, `MeanderGroupsService.fromTables`, `MeanderGroupsService.map(…)`, `MeanderGroupsService.computed`, `MeanderGroupsService.nest` | `projects/meanderaw/meanderaw-api/src/modules/meander-groups/meander-groups.service.ts:212` |
| `MeanderAggregateService.snapshot(…)` | 6 | `MeanderAggregateService.sum`, `MeanderAggregateService.filter(…)`, `MeanderAggregateService.reduce(…)`, `MeanderAggregateService.reduce(…)`, `MeanderAggregateService.filter(…)`, `MeanderFilterPlanService.holds` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/aggregates/meander-aggregate.service.ts:281` |

<details>
<summary>65 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `MeanderFilterService.compile` | 6 | `MeanderFilterService.guardSize`, `MeanderFilterService.collectFields`, `MeanderFilterService.filter(…)`, `MeanderFilterService.map(…)`, `MeanderFilterPlanService.chooseDriver`, `MeanderFilterService.compileGroup` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/filters/meander-filter.service.ts:259` |
| `MeanderAggregateService.valueCounts` | 4 | `MeanderAggregateService.classify`, `MeanderAggregateService.isPattern`, `MeanderAggregateService.snapshot(…)`, `MeanderAggregateService.snapshot` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/aggregates/meander-aggregate.service.ts:308` |
| `MeanderAggregateService.snapshot(…)` | 4 | `MeanderAggregateService.patternValues`, `MeanderAggregateService.allValues`, `MeanderAggregateService.shapeValues`, `MeanderAggregateService.withZeroBucket` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/aggregates/meander-aggregate.service.ts:321` |
| `MeanderFilterService.compileRule` | 4 | `MeanderFilterService.kindOf`, `MeanderFilterService.compileBoolean`, `MeanderFilterService.compileText`, `MeanderFilterService.compileNumber` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/filters/meander-filter.service.ts:151` |
| `MeanderGroupsService.fromTables` | 4 | `MeanderAggregateService.valueCounts`, `MeanderGroupsService.map(…)`, `MeanderAggregateService.shapeCounts`, `MeanderGroupsService.map(…)` | `projects/meanderaw/meanderaw-api/src/modules/meander-groups/meander-groups.service.ts:95` |
| `MeanderFilterPlanService.chooseDriver` | 3 | `MeanderFilterPlanService.filter(…)`, `MeanderFilterPlanService.map(…)`, `MeanderFilterPlanService.keptCount` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/filters/meander-filter-plan.service.ts:51` |
| `MeanderAggregateService.shapeValues` | 3 | `MeanderAggregateService.shapeKept`, `MeanderAggregateService.sum`, `MeanderAggregateService.filter(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/aggregates/meander-aggregate.service.ts:160` |
| `MeanderAggregateService.shapeCounts` | 3 | `MeanderAggregateService.classify`, `MeanderAggregateService.snapshot(…)`, `MeanderAggregateService.snapshot` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/aggregates/meander-aggregate.service.ts:241` |
| `MeanderAggregateService.total` | 3 | `MeanderAggregateService.classify`, `MeanderAggregateService.snapshot(…)`, `MeanderAggregateService.snapshot` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/aggregates/meander-aggregate.service.ts:274` |
| `MeanderFilterService.compileBoolean` | 3 | `MeanderFilterService.bind`, `MeanderFilterService.range`, `MeanderFilterService.probe` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/filters/meander-filter.service.ts:92` |
| `MeanderFilterService.compileNumber` | 3 | `MeanderFilterService.bind`, `MeanderFilterService.range`, `MeanderFilterService.probe` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/filters/meander-filter.service.ts:125` |
| `MeandersService.buildQuery` | 3 | `MeandersService.joinSort`, `MeandersService.applyCursor`, `MeandersService.some(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders/meanders.service.ts:94` |
| `MeandersService.map(…)` | 3 | `createEdge`, `toCursor`, `MeandersService.sortValue` | `projects/meanderaw/meanderaw-api/src/modules/meanders/meanders.service.ts:334` |
| `MeandersService.findCharacteristicsFor` | 3 | `MeandersService.map(…)`, `MeandersService.map(…)`, `MeandersService.map(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders/meanders.service.ts:372` |
| `MeanderGroupsService.resolveLevels` | 3 | `MeanderGroupsService.filter(…)`, `MeanderGroupsService.map(…)`, `MeanderGroupsService.map(…)` | `projects/meanderaw/meanderaw-api/src/modules/meander-groups/meander-groups.service.ts:169` |
| `bootstrap` | 3 | `CorsService.getOptions`, `CorsService.constructor`, `registerShutdownHandler(…)` | `projects/meanderaw/meanderaw-api/src/meanderaw-api.ts:16` |
| `transform(…)` | 2 | `filter(…)`, `map(…)` | `projects/meanderaw/meanderaw-api/src/meanderaw-api.constants.ts:11` |
| `CharacteristicsService.map(…)` | 2 | `CharacteristicsService.map(…)`, `CharacteristicsService.filter(…)` | `projects/meanderaw/meanderaw-api/src/modules/characteristics/characteristics.service.ts:41` |
| `createEdgeType` | 2 | `Field(…)`, `Field(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/pagination/meanderaw-api.utilities.ts:41` |
| `MeanderAggregateService.snapshot(…)` | 2 | `MeanderAggregateService.filter(…)`, `MeanderAggregateService.shapeKey` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/aggregates/meander-aggregate.service.ts:255` |
| `superRefine(…)` | 2 | `describeProblem`, `every(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/filters/meander-filter.constants.ts:107` |
| `MeanderFilterService.probe` | 2 | `MeanderFilterService.bridge`, `MeanderFilterService.bind` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/filters/meander-filter.service.ts:247` |
| `MeanderFilterService.range` | 2 | `MeanderFilterService.bridge`, `MeanderFilterService.bind` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/filters/meander-filter.service.ts:252` |
| `MeandersService.decodeCursor` | 2 | `MeandersService.fromCursor(…)`, `fromCursor` | `projects/meanderaw/meanderaw-api/src/modules/meanders/meanders.service.ts:153` |
| `MeandersService.draw` | 2 | `CodeService.parse`, `DrawingService.render` | `projects/meanderaw/meanderaw-api/src/modules/meanders/meanders.service.ts:274` |
| `MeanderGroupsService.ordered` | 2 | `MeanderGroupsService.map(…)`, `MeanderGroupsService.sort(…)` | `projects/meanderaw/meanderaw-api/src/modules/meander-groups/meander-groups.service.ts:157` |
| `CharacteristicsService.findAll` | 1 | `CharacteristicsService.map(…)` | `projects/meanderaw/meanderaw-api/src/modules/characteristics/characteristics.service.ts:33` |
| `CharacteristicsResolver.characteristics` | 1 | `CharacteristicsService.findAll` | `projects/meanderaw/meanderaw-api/src/modules/characteristics/characteristics.resolver.ts:21` |
| `Paginated` | 1 | `createEdgeType` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/pagination/meanderaw-api.utilities.ts:80` |
| `MeanderFilterPlanService.keptCount` | 1 | `MeanderFilterPlanService.holds` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/filters/meander-filter-plan.service.ts:29` |
| `MeanderFilterPlanService.filter(…)` | 1 | `MeanderFilterPlanService.holds` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/filters/meander-filter-plan.service.ts:60` |
| `MeanderAggregateService.allValues` | 1 | `MeanderAggregateService.sum` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/aggregates/meander-aggregate.service.ts:51` |
| `MeanderAggregateService.classify` | 1 | `MeanderAggregateService.every(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/aggregates/meander-aggregate.service.ts:68` |
| `MeanderAggregateService.isPattern` | 1 | `MeanderFilterPlanService.holds` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/aggregates/meander-aggregate.service.ts:96` |
| `MeanderAggregateService.patternValues` | 1 | `MeanderAggregateService.reduce(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/aggregates/meander-aggregate.service.ts:106` |
| `MeanderAggregateService.shapeHolds` | 1 | `MeanderFilterPlanService.holds` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/aggregates/meander-aggregate.service.ts:134` |
| `MeanderAggregateService.shapeKept` | 1 | `MeanderAggregateService.every(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/aggregates/meander-aggregate.service.ts:142` |
| `MeanderAggregateService.every(…)` | 1 | `MeanderAggregateService.shapeHolds` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/aggregates/meander-aggregate.service.ts:145` |
| `MeanderAggregateService.filter(…)` | 1 | `MeanderAggregateService.shapeKept` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/aggregates/meander-aggregate.service.ts:181` |
| `MeanderAggregateService.snapshot` | 1 | `MeanderAggregateService.transaction(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/aggregates/meander-aggregate.service.ts:186` |
| `MeanderAggregateService.transaction(…)` | 1 | `MeanderAggregateService.sum` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/aggregates/meander-aggregate.service.ts:192` |
| `MeanderAggregateService.sum` | 1 | `MeanderAggregateService.reduce(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/aggregates/meander-aggregate.service.ts:215` |
| `MeanderAggregateService.withZeroBucket` | 1 | `MeanderAggregateService.reduce(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/aggregates/meander-aggregate.service.ts:220` |
| `MeanderAggregateService.filter(…)` | 1 | `MeanderAggregateService.shapeKept` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/aggregates/meander-aggregate.service.ts:258` |
| `MeanderAggregateService.filter(…)` | 1 | `MeanderAggregateService.shapeKept` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/aggregates/meander-aggregate.service.ts:283` |
| `MeanderAggregateService.filter(…)` | 1 | `MeanderFilterPlanService.holds` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/aggregates/meander-aggregate.service.ts:292` |
| `MeanderFilterService.bridge` | 1 | `MeanderFilterService.map(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/filters/meander-filter.service.ts:55` |
| `MeanderFilterService.compileGroup` | 1 | `MeanderFilterService.compileRule` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/filters/meander-filter.service.ts:109` |
| `MeanderFilterService.compileText` | 1 | `MeanderFilterService.bind` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/filters/meander-filter.service.ts:174` |
| `MeandersService.applyCursor` | 1 | `MeandersService.isCode` | `projects/meanderaw/meanderaw-api/src/modules/meanders/meanders.service.ts:72` |
| `MeandersService.some(…)` | 1 | `MeandersService.isCode` | `projects/meanderaw/meanderaw-api/src/modules/meanders/meanders.service.ts:126` |
| `MeandersService.count` | 1 | `MeanderAggregateService.total` | `projects/meanderaw/meanderaw-api/src/modules/meanders/meanders.service.ts:132` |
| `MeandersService.resolveOrders` | 1 | `MeandersService.resolveTarget` | `projects/meanderaw/meanderaw-api/src/modules/meanders/meanders.service.ts:214` |
| `MeandersService.resolveTarget` | 1 | `MeandersService.find(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders/meanders.service.ts:237` |
| `MeandersService.map(…)` | 1 | `MeandersService.flatMap(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders/meanders.service.ts:391` |
| `MeandersResolver.meanders` | 1 | `MeandersService.find` | `projects/meanderaw/meanderaw-api/src/modules/meanders/meanders.resolver.ts:33` |
| `MeandersResolver.svg` | 1 | `MeandersService.draw` | `projects/meanderaw/meanderaw-api/src/modules/meanders/meanders.resolver.ts:56` |
| `MeanderCharacteristicsLoader.anonymous` | 1 | `MeandersService.findCharacteristicsFor` | `projects/meanderaw/meanderaw-api/src/modules/meanders/modules/characteristics/meander-characteristics.loader.ts:29` |
| `MeanderGroupsService.computed` | 1 | `MeanderGroupsService.map(…)` | `projects/meanderaw/meanderaw-api/src/modules/meander-groups/meander-groups.service.ts:53` |
| `MeanderGroupsService.map(…)` | 1 | `MeanderGroupsService.map(…)` | `projects/meanderaw/meanderaw-api/src/modules/meander-groups/meander-groups.service.ts:88` |
| `MeanderGroupsService.nest` | 1 | `MeanderGroupsService.ordered` | `projects/meanderaw/meanderaw-api/src/modules/meander-groups/meander-groups.service.ts:122` |
| `MeanderGroupsService.filter(…)` | 1 | `MeanderGroupsService.shapeField` | `projects/meanderaw/meanderaw-api/src/modules/meander-groups/meander-groups.service.ts:172` |
| `MeanderGroupsService.map(…)` | 1 | `MeanderGroupsService.shapeField` | `projects/meanderaw/meanderaw-api/src/modules/meander-groups/meander-groups.service.ts:179` |
| `MeanderGroupsService.shapeField` | 1 | `MeanderGroupsService.find(…)` | `projects/meanderaw/meanderaw-api/src/modules/meander-groups/meander-groups.service.ts:202` |
| `MeanderGroupsResolver.meanderGroups` | 1 | `MeanderGroupsService.group` | `projects/meanderaw/meanderaw-api/src/modules/meander-groups/meander-groups.resolver.ts:22` |

</details>
<!-- callidescope:end -->
