<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/caelundas/caelundas-api`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 599 |
| Files | 118 |
| Calls traced | 502 |
| Call stacks | 16 |
| Deepest stack | 12 |
| Stacks through recursion | 1 |
| Unfollowable calls | 2 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | none |

### Call stacks (depth)

**1. `EventMetricsResolver.eventMetrics`** — depth ≥ 12 · decorated-method

```text
🚀 EventMetricsResolver.eventMetrics(input: EventMetricsInputEntity): Promise<EventMetricsResultEntity> [projects/caelundas/caelundas-api/src/modules/events/modules/metrics/event-metrics.resolver.ts:46]
   ↳ The metrics over the whole set and each group.
  └─> EventMetricsService.findMetrics(input: EventMetricsInputEntity): Promise<EventMetricsResultEntity> [projects/caelundas/caelundas-api/src/modules/events/modules/metrics/event-metrics.service.ts:238]
     ↳ The metrics over every matching event and over each group of the tree.
    └─> EventMetricsService.measure(request: EventMetricsQueryRequest, zone: null | string): Promise<MeasuredRows> [projects/caelundas/caelundas-api/src/modules/events/modules/metrics/event-metrics.service.ts:114]
       ↳ Measures the whole set and every level: with the facts in one statement, else with a statement each over the rollups or…
      └─> EventMetricsService.map(…)(_: EventGroupLevel, level: number): Promise<EventMetricsRow[]> [projects/caelundas/caelundas-api/src/modules/events/modules/metrics/event-metrics.service.ts:141]
        └─> EventMetricsService.readRows(…): Promise<EventMetricsRow[]> [projects/caelundas/caelundas-api/src/modules/events/modules/metrics/event-metrics.service.ts:188]
           ↳ Runs one metrics statement, over the rollups where they answer it and over the events where not, and reads each row's…
          └─> EventMetricsQueryService.compile(request: EventMetricsQueryRequest): CompiledEventMetricsQuery [projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/query-building/event-metrics-query.service.ts:260]
             ↳ Compiles the statement for one level, or for the whole set when the request names none.
            └─> EventFilterService.compile(…): CompiledEventFilter | null [projects/caelundas/caelundas-api/src/modules/events/modules/filtering/event-filter.service.ts:153]
               ↳ Compiles the filter tree to boolean SQL after `offset`, reading tags from `tagsMatching` if given.
              └─> EventFilterService.compileGroup(group: EventFilterGroup, parameters: EventFilterParameters): null | string [projects/caelundas/caelundas-api/src/modules/events/modules/filtering/event-filter.service.ts:44]
                 ↳ Joins a group's compiled parts under its combinator; `null` when empty.
                └─> EventFilterService.compileRule(rule: EventFilterRule, parameters: EventFilterParameters): null | string [projects/caelundas/caelundas-api/src/modules/events/modules/filtering/event-filter.service.ts:76]
                   ↳ Compiles one rule by its field, flipping it when the rule is negated.
                  └─> EventFilterNumbersService.compileTagNumberRule(…): string | null [projects/caelundas/caelundas-api/src/modules/events/modules/filtering/modules/values/event-filter-numbers.service.ts:115]
                     ↳ Compiles a numeric rule on a number-named tag root: events with a tag beneath it meeting the comparison; `neq` and…
                    └─> EventFilterNumbersService.compileNumberCondition(…): NumberCondition | null [projects/caelundas/caelundas-api/src/modules/events/modules/filtering/modules/values/event-filter-numbers.service.ts:67]
                       ↳ Compiles a numeric comparison over a SQL expression. Answers `null` for unusable operands.
                      └─> EventFilterNumbersService.isRangeOperator(operator: string): boolean [projects/caelundas/caelundas-api/src/modules/events/modules/filtering/modules/values/event-filter-numbers.service.ts:162]
                         ↳ Whether an operator compares a number with a range of two.
```

**2. `EventMetricsResolver.eventMetricCatalog`** — depth ≥ 10 · decorated-method

```text
🚀 EventMetricsResolver.eventMetricCatalog(): Promise<EventMetricCatalogEntity> [projects/caelundas/caelundas-api/src/modules/events/modules/metrics/event-metrics.resolver.ts:34]
   ↳ The measures and the metrics a metrics query may name.
  └─> EventMetricsCatalogService.describe(): Promise<EventMetricCatalogEntity> [projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/catalog/event-metrics-catalog.service.ts:69]
     ↳ The catalog as the GraphQL query answers it.
    └─> EventMetricsCatalogService.getCatalog(): Promise<MetricCatalog> [projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/catalog/event-metrics-catalog.service.ts:77]
       ↳ The catalog, loaded on first use and kept; a load that failed is tried again on the next call.
      └─> EventMetricsCatalogService.load(): Promise<MetricCatalog> [projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/catalog/event-metrics-catalog.service.ts:49]
         ↳ Reads the measures, metrics and expression trees, and builds the catalog.
        └─> buildCatalog(rows: MetricCatalogRows): MetricCatalog [projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/catalog/event-metrics-catalog.utilities.ts:44]
           ↳ Builds the catalog from the table rows and the code registry.
          └─> buildMetrics(…): Map<string, CatalogMetric> [projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/catalog/event-metrics-catalog.utilities.ts:235]
             ↳ Every metric of the rows, each with the tree its `expression_id` roots, its derived parts not yet set.
            └─> buildNode(row: ExpressionRow, context: ExpressionContext): ExpressionNode (cycle) [projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/catalog/event-metrics-catalog.utilities.ts:270]
               ↳ One node of a tree and everything beneath it.
              └─> buildOperator(row: ExpressionRow, context: ExpressionContext): ExpressionNode (cycle) [projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/catalog/event-metrics-catalog.utilities.ts:292]
                 ↳ An operator node and its operands, checked to be as many as it takes.
                └─> map(…)(child: ExpressionRow): ExpressionNode (cycle) [projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/catalog/event-metrics-catalog.utilities.ts:300]
                  └─> lookup(slugs: ReadonlyMap<string, string>, id: null | string): string [projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/catalog/event-metrics-catalog.utilities.ts:398]
                     ↳ The slug an id stands for, or a throw when no row has the id.
```

**3. `EventsResolver.defaultPreset`** — depth 9 · decorated-method

```text
🚀 EventsResolver.defaultPreset(): Promise<null | PresetEntity> [projects/caelundas/caelundas-api/src/modules/events/events.resolver.ts:56]
   ↳ The preset the calendar opens on.
  └─> EventsService.findPresets(): Promise<ResolvedPreset[]> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:284]
     ↳ The named presets resolved against the tags the whole dataset has, in menu order.
    └─> EventsService.findFacets(…): Promise<EventFacetEntity[]> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:261]
       ↳ Every tag root and its tags, counting events in the period and filter.
      └─> EventFilterService.compile(…): CompiledEventFilter | null [projects/caelundas/caelundas-api/src/modules/events/modules/filtering/event-filter.service.ts:153]
         ↳ Compiles the filter tree to boolean SQL after `offset`, reading tags from `tagsMatching` if given.
        └─> EventFilterService.compileGroup(group: EventFilterGroup, parameters: EventFilterParameters): null | string [projects/caelundas/caelundas-api/src/modules/events/modules/filtering/event-filter.service.ts:44]
           ↳ Joins a group's compiled parts under its combinator; `null` when empty.
          └─> EventFilterService.compileRule(rule: EventFilterRule, parameters: EventFilterParameters): null | string [projects/caelundas/caelundas-api/src/modules/events/modules/filtering/event-filter.service.ts:76]
             ↳ Compiles one rule by its field, flipping it when the rule is negated.
            └─> EventFilterNumbersService.compileTagNumberRule(…): string | null [projects/caelundas/caelundas-api/src/modules/events/modules/filtering/modules/values/event-filter-numbers.service.ts:115]
               ↳ Compiles a numeric rule on a number-named tag root: events with a tag beneath it meeting the comparison; `neq` and…
              └─> EventFilterNumbersService.compileNumberCondition(…): NumberCondition | null [projects/caelundas/caelundas-api/src/modules/events/modules/filtering/modules/values/event-filter-numbers.service.ts:67]
                 ↳ Compiles a numeric comparison over a SQL expression. Answers `null` for unusable operands.
                └─> EventFilterNumbersService.isRangeOperator(operator: string): boolean [projects/caelundas/caelundas-api/src/modules/events/modules/filtering/modules/values/event-filter-numbers.service.ts:162]
                   ↳ Whether an operator compares a number with a range of two.
```

<details>
<summary>13 more call stacks</summary>

**4. `EventsResolver.presets`** — depth 9 · decorated-method

```text
🚀 EventsResolver.presets(): Promise<PresetEntity[]> [projects/caelundas/caelundas-api/src/modules/events/events.resolver.ts:139]
   ↳ The named presets.
  └─> EventsService.findPresets(): Promise<ResolvedPreset[]> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:284]
     ↳ The named presets resolved against the tags the whole dataset has, in menu order.
    └─> EventsService.findFacets(…): Promise<EventFacetEntity[]> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:261]
       ↳ Every tag root and its tags, counting events in the period and filter.
      └─> EventFilterService.compile(…): CompiledEventFilter | null [projects/caelundas/caelundas-api/src/modules/events/modules/filtering/event-filter.service.ts:153]
         ↳ Compiles the filter tree to boolean SQL after `offset`, reading tags from `tagsMatching` if given.
        └─> EventFilterService.compileGroup(group: EventFilterGroup, parameters: EventFilterParameters): null | string [projects/caelundas/caelundas-api/src/modules/events/modules/filtering/event-filter.service.ts:44]
           ↳ Joins a group's compiled parts under its combinator; `null` when empty.
          └─> EventFilterService.compileRule(rule: EventFilterRule, parameters: EventFilterParameters): null | string [projects/caelundas/caelundas-api/src/modules/events/modules/filtering/event-filter.service.ts:76]
             ↳ Compiles one rule by its field, flipping it when the rule is negated.
            └─> EventFilterNumbersService.compileTagNumberRule(…): string | null [projects/caelundas/caelundas-api/src/modules/events/modules/filtering/modules/values/event-filter-numbers.service.ts:115]
               ↳ Compiles a numeric rule on a number-named tag root: events with a tag beneath it meeting the comparison; `neq` and…
              └─> EventFilterNumbersService.compileNumberCondition(…): NumberCondition | null [projects/caelundas/caelundas-api/src/modules/events/modules/filtering/modules/values/event-filter-numbers.service.ts:67]
                 ↳ Compiles a numeric comparison over a SQL expression. Answers `null` for unusable operands.
                └─> EventFilterNumbersService.isRangeOperator(operator: string): boolean [projects/caelundas/caelundas-api/src/modules/events/modules/filtering/modules/values/event-filter-numbers.service.ts:162]
                   ↳ Whether an operator compares a number with a range of two.
```

**5. `NightSkyResolver.nightSky`** — depth 9 · decorated-method

```text
🚀 NightSkyResolver.nightSky(input: NightSkyInput): NightSkyEntity [projects/caelundas/caelundas-api/src/modules/night-sky/night-sky.resolver.ts:24]
   ↳ The night sky for a place and a window size.
  └─> NightSkyService.build(input: NightSkyInput): NightSky [projects/caelundas/caelundas-api/src/modules/night-sky/night-sky.service.ts:84]
     ↳ Builds the sky for a query from memory, caching by snapped input.
    └─> NightSkyService.draw(input: ParsedNightSkyInput): NightSky [projects/caelundas/caelundas-api/src/modules/night-sky/night-sky.service.ts:49]
       ↳ Draws the sky for a snapped input.
      └─> NightSkySvgService.build(options: NightSkyOptions): NightSky [projects/caelundas/caelundas-api/src/modules/night-sky/modules/drawing/night-sky-svg.service.ts:102]
         ↳ Builds the sky for a place and moment; the stars turn as one group about the celestial pole.
        └─> NightSkyStarsService.select(geometry: SkyGeometry, options: ResolvedNightSkyOptions): SelectedStars [projects/caelundas/caelundas-api/src/modules/night-sky/modules/drawing/night-sky-stars.service.ts:179]
           ↳ Draws the stars bright enough and on rings that cross the window.
          └─> NightSkyStarsService.map(…)(star: StarRow): RenderedStar | undefined [projects/caelundas/caelundas-api/src/modules/night-sky/modules/drawing/night-sky-stars.service.ts:187]
            └─> NightSkyStarsService.renderStar(…): RenderedStar | undefined [projects/caelundas/caelundas-api/src/modules/night-sky/modules/drawing/night-sky-stars.service.ts:94]
               ↳ Draws one star, or returns nothing when its ring never crosses the window.
              └─> NightSkyProjectionService.project(…): ProjectedPoint [projects/caelundas/caelundas-api/src/modules/night-sky/modules/astronomy/night-sky-projection.service.ts:55]
                 ↳ Projects a point of the sky about the north celestial pole with a stereographic projection.
                └─> NightSkyProjectionService.tangentOfHalfAngle(degrees: number): number [projects/caelundas/caelundas-api/src/modules/night-sky/modules/astronomy/night-sky-projection.service.ts:96]
                   ↳ The tangent of half an angle given in degrees, as the projection needs.
```

**6. `EventsResolver.events`** — depth 8 · decorated-method

```text
🚀 EventsResolver.events(…): Promise<CalendarEventEntity[]> [projects/caelundas/caelundas-api/src/modules/events/events.resolver.ts:71]
   ↳ The events that overlap a period and meet a filter.
  └─> EventsService.findEvents(…): Promise<CalendarEventEntity[]> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:216]
     ↳ Events overlapping the period and meeting the filter, earliest first, with their tags and group keys.
    └─> EventFilterService.compile(…): CompiledEventFilter | null [projects/caelundas/caelundas-api/src/modules/events/modules/filtering/event-filter.service.ts:153]
       ↳ Compiles the filter tree to boolean SQL after `offset`, reading tags from `tagsMatching` if given.
      └─> EventFilterService.compileGroup(group: EventFilterGroup, parameters: EventFilterParameters): null | string [projects/caelundas/caelundas-api/src/modules/events/modules/filtering/event-filter.service.ts:44]
         ↳ Joins a group's compiled parts under its combinator; `null` when empty.
        └─> EventFilterService.compileRule(rule: EventFilterRule, parameters: EventFilterParameters): null | string [projects/caelundas/caelundas-api/src/modules/events/modules/filtering/event-filter.service.ts:76]
           ↳ Compiles one rule by its field, flipping it when the rule is negated.
          └─> EventFilterNumbersService.compileTagNumberRule(…): string | null [projects/caelundas/caelundas-api/src/modules/events/modules/filtering/modules/values/event-filter-numbers.service.ts:115]
             ↳ Compiles a numeric rule on a number-named tag root: events with a tag beneath it meeting the comparison; `neq` and…
            └─> EventFilterNumbersService.compileNumberCondition(…): NumberCondition | null [projects/caelundas/caelundas-api/src/modules/events/modules/filtering/modules/values/event-filter-numbers.service.ts:67]
               ↳ Compiles a numeric comparison over a SQL expression. Answers `null` for unusable operands.
              └─> EventFilterNumbersService.isRangeOperator(operator: string): boolean [projects/caelundas/caelundas-api/src/modules/events/modules/filtering/modules/values/event-filter-numbers.service.ts:162]
                 ↳ Whether an operator compares a number with a range of two.
```

**7. `EventsResolver.facets`** — depth 8 · decorated-method

```text
🚀 EventsResolver.facets(…): Promise<EventFacetEntity[]> [projects/caelundas/caelundas-api/src/modules/events/events.resolver.ts:113]
   ↳ The tag facets, counted over a period.
  └─> EventsService.findFacets(…): Promise<EventFacetEntity[]> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:261]
     ↳ Every tag root and its tags, counting events in the period and filter.
    └─> EventFilterService.compile(…): CompiledEventFilter | null [projects/caelundas/caelundas-api/src/modules/events/modules/filtering/event-filter.service.ts:153]
       ↳ Compiles the filter tree to boolean SQL after `offset`, reading tags from `tagsMatching` if given.
      └─> EventFilterService.compileGroup(group: EventFilterGroup, parameters: EventFilterParameters): null | string [projects/caelundas/caelundas-api/src/modules/events/modules/filtering/event-filter.service.ts:44]
         ↳ Joins a group's compiled parts under its combinator; `null` when empty.
        └─> EventFilterService.compileRule(rule: EventFilterRule, parameters: EventFilterParameters): null | string [projects/caelundas/caelundas-api/src/modules/events/modules/filtering/event-filter.service.ts:76]
           ↳ Compiles one rule by its field, flipping it when the rule is negated.
          └─> EventFilterNumbersService.compileTagNumberRule(…): string | null [projects/caelundas/caelundas-api/src/modules/events/modules/filtering/modules/values/event-filter-numbers.service.ts:115]
             ↳ Compiles a numeric rule on a number-named tag root: events with a tag beneath it meeting the comparison; `neq` and…
            └─> EventFilterNumbersService.compileNumberCondition(…): NumberCondition | null [projects/caelundas/caelundas-api/src/modules/events/modules/filtering/modules/values/event-filter-numbers.service.ts:67]
               ↳ Compiles a numeric comparison over a SQL expression. Answers `null` for unusable operands.
              └─> EventFilterNumbersService.isRangeOperator(operator: string): boolean [projects/caelundas/caelundas-api/src/modules/events/modules/filtering/modules/values/event-filter-numbers.service.ts:162]
                 ↳ Whether an operator compares a number with a range of two.
```

**8. `EventsResolver.windows`** — depth 5 · decorated-method

```text
🚀 EventsResolver.windows(args: WindowsArguments): WindowsEntity [projects/caelundas/caelundas-api/src/modules/events/events.resolver.ts:151]
   ↳ The days a view shows and the period to read events for.
  └─> EventsService.findWindows(args: WindowsArguments): Windows [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:292]
     ↳ The days a calendar view or a timeline scale shows around a day, and the period of events to read for them.
    └─> WindowsService.getWindows(…): Windows [projects/caelundas/caelundas-api/src/modules/events/modules/windows/windows.service.ts:145]
       ↳ The days a view shows, and the period read for them, with a day's buffer either side.
      └─> WindowsService.getTimelineDays(scale: TimelineScale, anchor: Date): Period [projects/caelundas/caelundas-api/src/modules/events/modules/windows/windows.service.ts:29]
         ↳ The timeline axis span at a scale, with quarters widened to whole weeks.
        └─> WindowsService.startOfDay(anchor: Date): Date [projects/caelundas/caelundas-api/src/modules/events/modules/windows/windows.service.ts:131]
           ↳ The UTC midnight that starts the day an instant falls on.
```

**9. `EventsResolver.dataset`** — depth 4 · decorated-method

```text
🚀 EventsResolver.dataset(): Promise<EventsDatasetEntity | null> [projects/caelundas/caelundas-api/src/modules/events/events.resolver.ts:43]
   ↳ The span and zone of the whole dataset.
  └─> EventsService.describeDataset(): Promise<EventsDatasetEntity | null> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:206]
     ↳ The span and zone of the whole dataset, or null when it holds no event.
    └─> EventsService.select(…): Promise<Row[]> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:303]
       ↳ Runs one statement and parses each row with `schema`, failing on unexpected shapes.
      └─> EventsService.map(…)(row: unknown): Row [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:310]
```

**10. `NightSkyService.onModuleInit`** — depth 3 · lifecycle

```text
🚀 NightSkyService.onModuleInit(): Promise<void> [projects/caelundas/caelundas-api/src/modules/night-sky/night-sky.service.ts:111]
   ↳ Reads the stars and constellation figures from the database, and sorts the stars brightest first, which is the order…
  └─> NightSkyService.flatMap(…)(…): { from: [number, number]; name: string; to: [number, number]; zodiac: boolean; }[] [projects/caelundas/caelundas-api/src/modules/night-sky/night-sky.service.ts:120]
    └─> NightSkyService.flatMap(…)(…): { from: [number, number]; name: string; to: [number, number]; zodiac: boolean; }[] [projects/caelundas/caelundas-api/src/modules/night-sky/night-sky.service.ts:121]
```

**11. `EventMetricsQueryService.resolve`** — depth 3 · orphan-root

```text
🚀 EventMetricsQueryService.resolve(measure: CatalogMeasure): string [projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/query-building/event-metrics-query.service.ts:153]
  └─> compileEventAggregate(measure: CatalogMeasure, alias: string, tagRoot?: string): string [projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/measures/event-metrics-measures.utilities.ts:31]
     ↳ The aggregate of a measure over the event rows `alias` names; `tagRoot` limits the tags counted.
    └─> replaceAll(…)(): string [projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/measures/event-metrics-measures.utilities.ts:50]
```

**12. `HealthResolver.health`** — depth 2 · decorated-method

```text
🚀 HealthResolver.health(): boolean [projects/caelundas/caelundas-api/src/modules/health/health.resolver.ts:22]
   ↳ Health check query.
  └─> HealthService.isHealthy(): boolean [projects/caelundas/caelundas-api/src/modules/health/health.service.ts:23]
     ↳ Returns true if the service is operational.
```

**13. `transform(…)`** — depth 2 · orphan-root

```text
🚀 transform(…)(origins: string): string[] [projects/caelundas/caelundas-api/src/caelundas-api.constants.ts:11]
  └─> filter(…)(origin: string): boolean [projects/caelundas/caelundas-api/src/caelundas-api.constants.ts:15]
```

**14. `anyOf`** — depth 2 · orphan-root

```text
🚀 anyOf(root: string, paths: readonly string[]): PresetRule[] [projects/caelundas/caelundas-api/src/modules/events/modules/presets/presets.utilities.ts:10]
   ↳ The listed paths of a root as alternatives, one rule each for an "or" group to join, since the paths of one rule on…
  └─> map(…)(path: string): PresetRule [projects/caelundas/caelundas-api/src/modules/events/modules/presets/presets.utilities.ts:11]
```

**15. `compareGroups`** — depth 2 · orphan-root

```text
🚀 compareGroups(left: EventMetricGroupEntity, right: EventMetricGroupEntity): number [projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/tree/event-metrics-tree.utilities.ts:134]
   ↳ Orders two groups by their ranks, the group with no rank last.
  └─> compareRanks(left: string, right: string): number [projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/tree/event-metrics-tree.utilities.ts:151]
     ↳ Orders ranks a name at a time with digits as numbers, parents before children.
```

**16. `bootstrap`** — depth 2 · orphan-root

```text
🚀 bootstrap(): Promise<void> [projects/caelundas/caelundas-api/src/caelundas-api.ts:16]
   ↳ Bootstraps the NestJS GraphQL API application.
  └─> CorsService.getOptions(origins: string[]): CorsOptions [projects/caelundas/caelundas-api/src/modules/cors/cors.service.ts:26]
     ↳ CORS options for the allowed origins: `*` allows all, an empty list none, otherwise only the listed ones.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `EventMetricsFactsService.compile` | 20 | `EventMetricsFactsService.compileLevels`, `EventMetricsFactsService.compilePeriods`, `EventFilterService.compile`, `collectMeasures`, `EventMetricsFactsService.compileTagsWhere`, `EventMetricsFactsService.compileDimension`, `EventMetricsFactsService.some(…)`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replace(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/facts/event-metrics-facts.service.ts:378` |
| `EventMetricsQueryService.compile` | 18 | `EventMetricsQueryService.compilePeriods`, `EventFilterService.compile`, `EventMetricsQueryService.describeStatement`, `EventMetricsQueryService.compileLevels`, `EventMetricsQueryService.compileMetrics`, `EventMetricsQueryService.replace(…)`, `EventMetricsQueryService.replace(…)`, `EventMetricsQueryService.replace(…)`, `EventMetricsQueryService.replace(…)`, `EventMetricsQueryService.replaceAll(…)`, `EventMetricsQueryService.replaceAll(…)`, `EventMetricsQueryService.replace(…)`, `EventMetricsQueryService.replace(…)`, `EventMetricsQueryService.replace(…)`, `EventMetricsQueryService.replace(…)`, `EventMetricsQueryService.replace(…)`, `EventMetricsQueryService.replace(…)`, `EventMetricsQueryService.replace(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/query-building/event-metrics-query.service.ts:260` |
| `EventMetricsService.findMetrics` | 13 | `EventMetricsCatalogService.getCatalog`, `resolveMetrics`, `EventGroupingService.parse`, `EventMetricsService.toPeriods`, `EventFilterService.parse`, `EventMetricsService.findZone`, `EventMetricsService.measure`, `EventMetricsService.readNames`, `EventsService.describeDataset`, `buildMetricTree`, `toMetricValues`, `EventMetricsService.find(…)`, `EventMetricsService.find(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/event-metrics.service.ts:238` |

<details>
<summary>200 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `EventMetricsFactsService.compileAggregates` | 11 | `EventMetricsFactsService.compileMeasures`, `EventMetricsFactsService.filter(…)`, `EventMetricsFactsService.listKeys`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replaceAll(…)`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replace(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/facts/event-metrics-facts.service.ts:65` |
| `EventFilterCalendarFieldsService.compileCalendarRule` | 10 | `EventFilterCalendarFieldsService.compileDateRule`, `EventFilterValuesService.readDateRange`, `EventFilterCalendarFieldsService.compileDurationRule`, `EventFilterValuesService.readTexts`, `EventFilterCalendarFieldsService.compileHourRule`, `EventFilterValuesService.readIntegerRange`, `EventFilterCalendarFieldsService.compileTemporalityRule`, `EventFilterCalendarFieldsService.compileTextRule`, `EventFilterCalendarFieldsService.compileWeekdayRule`, `EventFilterValuesService.readIntegers` | `projects/caelundas/caelundas-api/src/modules/events/modules/filtering/modules/query-building/event-filter-calendar-fields.service.ts:200` |
| `TagFlagsService.sanitize` | 8 | `TagFlagsService.some(…)`, `TagFlagsService.findBlocked`, `sanitizeFilter`, `keepLevel`, `hasBranchRule`, `splitByBranch`, `TagFlagsService.findBranches`, `sanitizeLevels` | `projects/caelundas/caelundas-api/src/modules/events/modules/tag-flags/tag-flags.service.ts:75` |
| `buildCatalog` | 8 | `checkRegistry`, `map(…)`, `buildMetrics`, `groupChildren`, `map(…)`, `map(…)`, `checkReferences`, `deriveMetrics` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/catalog/event-metrics-catalog.utilities.ts:44` |
| `NightSkySvgService.build` | 8 | `NightSkyOptionsService.withDefaults`, `NightSkyViewService.computeGeometry`, `NightSkyStarsService.select`, `NightSkyViewService.computeMotion`, `NightSkyViewService.buildViewport`, `NightSkyLinesService.formatConstellationLines`, `NightSkySvgService.assemble`, `NightSkyEclipticService.formatEcliptic` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/drawing/night-sky-svg.service.ts:102` |
| `EventFilterService.compileRule` | 7 | `EventFilterNumbersService.isNumberOperator`, `EventFilterNumbersService.compileTagNumberRule`, `EventFilterService.compileTagRule`, `EventFilterValuesService.readTexts`, `EventFilterNumbersService.isCalendarNumberRule`, `EventFilterNumbersService.compileCalendarNumberRule`, `EventFilterCalendarFieldsService.compileCalendarRule` | `projects/caelundas/caelundas-api/src/modules/events/modules/filtering/event-filter.service.ts:76` |
| `EventsService.toFacets` | 7 | `EventsService.collectParents`, `EventsService.toSorted(…)`, `EventsService.filter(…)`, `EventsService.toFacetRoot`, `EventsService.toRankedLevels`, `EventsService.toFacetValue`, `EventsService.sort(…)` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:103` |
| `EventsService.findEvents` | 7 | `EventFilterService.compile`, `EventGroupingService.compile`, `EventsService.select`, `EventsService.replace(…)`, `EventsService.replace(…)`, `EventsService.toIsoString`, `EventsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:216` |
| `compileEventAggregate` | 7 | `replaceAll(…)`, `replaceAll(…)`, `replaceAll(…)`, `replaceAll(…)`, `replaceAll(…)`, `replaceAll(…)`, `toUnit` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/measures/event-metrics-measures.utilities.ts:31` |
| `compileRollupRead` | 7 | `findRollupTarget`, `bindPeriods`, `bind`, `collectMeasures`, `fill`, `compileColumns`, `compileMetricColumns` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/rollups/event-metrics-rollup.utilities.ts:52` |
| `EventGroupingService.compileGroupLevel` | 6 | `EventGroupingService.replace(…)`, `EventGroupingService.filter(…)`, `EventGroupingService.replace(…)`, `EventFilterParametersService.bind`, `EventGroupingService.find(…)`, `EventGroupingService.replace(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/event-grouping.service.ts:41` |
| `EventMetricsService.measure` | 6 | `EventMetricsService.compileFacts`, `EventsService.select`, `toMeasuredRows`, `EventMetricsService.some(…)`, `EventMetricsService.readRows`, `EventMetricsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/event-metrics.service.ts:114` |
| `EventsService.findFacets` | 5 | `EventFilterService.compile`, `EventsService.select`, `EventsService.replace(…)`, `EventsService.toIsoString`, `EventsService.toFacets` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:261` |
| `describeCatalog` | 5 | `orderMetrics`, `map(…)`, `collectMeasures`, `toUnit`, `map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/catalog/event-metrics-catalog.utilities.ts:99` |
| `EventFilterNumbersService.compileNumberCondition` | 4 | `EventFilterNumbersService.isRangeOperator`, `EventFilterValuesService.readNumberRange`, `EventFilterValuesService.readSingleNumber`, `EventFilterParametersService.bind` | `projects/caelundas/caelundas-api/src/modules/events/modules/filtering/modules/values/event-filter-numbers.service.ts:67` |
| `EventFilterNumbersService.compileTagNumberRule` | 4 | `EventFilterNumbersService.compileNumberCondition`, `EventFilterParametersService.bind`, `EventFilterNumbersService.replace(…)`, `EventFilterNumbersService.replace(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/filtering/modules/values/event-filter-numbers.service.ts:115` |
| `WindowsService.getWindows` | 4 | `WindowsService.joinPeriods`, `WindowsService.getTimelineDays`, `WindowsService.getVisibleDays`, `WindowsService.shiftDays` | `projects/caelundas/caelundas-api/src/modules/events/modules/windows/windows.service.ts:145` |
| `EventsResolver.events` | 4 | `TagFlagsService.sanitize`, `EventsService.findEvents`, `EventFilterService.parse`, `EventGroupingService.parse` | `projects/caelundas/caelundas-api/src/modules/events/events.resolver.ts:71` |
| `EventMetricsFactsService.compileLevel` | 4 | `EventGroupingService.compileSources`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.filter(…)`, `EventMetricsFactsService.replace(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/facts/event-metrics-facts.service.ts:161` |
| `EventMetricsQueryService.compileMetrics` | 4 | `EventMetricsQueryService.some(…)`, `collectMeasures`, `EventFilterParametersService.bind`, `compileMetricColumns` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/query-building/event-metrics-query.service.ts:132` |
| `buildMetricTree` | 4 | `collectGroups`, `collectChildren`, `toMetricValues`, `limit` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/tree/event-metrics-tree.utilities.ts:22` |
| `EventMetricsService.readRows` | 4 | `compileRollupRead`, `EventMetricsQueryService.compile`, `EventsService.select`, `EventMetricsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/event-metrics.service.ts:188` |
| `NightSkyEclipticService.formatEcliptic` | 4 | `NightSkyProjectionService.splitIntoRuns`, `NightSkyEclipticService.trace`, `NightSkyColorsService.readColor`, `NightSkyEclipticService.map(…)` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/astronomy/night-sky-ecliptic.service.ts:46` |
| `NightSkyLinesService.formatConstellationLines` | 4 | `NightSkyLinesService.filter(…)`, `NightSkyLinesService.map(…)`, `NightSkyLinesService.formatStroke`, `NightSkyLinesService.map(…)` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/drawing/night-sky-lines.service.ts:108` |
| `NightSkyStarsService.renderStar` | 4 | `NightSkyProjectionService.project`, `NightSkyProjectionService.isOnVisibleRing`, `NightSkyStarsService.starRadius`, `NightSkyStarsService.colorBucketOf` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/drawing/night-sky-stars.service.ts:94` |
| `NightSkyOptionsService.withDefaults` | 4 | `NightSkyOptionsService.fillAppearance`, `NightSkyOptionsService.fillView`, `NightSkyOptionsService.fillLineStyle`, `NightSkyOptionsService.fillEcliptic` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/options/night-sky-options.service.ts:109` |
| `NightSkySvgService.assemble` | 4 | `NightSkySvgService.formatSpin`, `NightSkyStarsService.formatGlowGroup`, `NightSkyStarsService.formatStarGroups`, `NightSkyColorsService.formatSkyDefinitions` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/drawing/night-sky-svg.service.ts:53` |
| `EventsResolver.facets` | 3 | `TagFlagsService.sanitize`, `EventsService.findFacets`, `EventFilterService.parse` | `projects/caelundas/caelundas-api/src/modules/events/events.resolver.ts:113` |
| `compileExpression` | 3 | `map(…)`, `replaceAll(…)`, `replaceAll(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/measures/event-metrics-measures.utilities.ts:58` |
| `compileRolledMeasure` | 3 | `isRolledMeasure`, `replaceAll(…)`, `replaceAll(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/measures/event-metrics-measures.utilities.ts:106` |
| `orderMetrics` | 3 | `flatMap(…)`, `toSorted(…)`, `filter(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/catalog/event-metrics-catalog.utilities.ts:154` |
| `resolveMetrics` | 3 | `map(…)`, `map(…)`, `orderMetrics` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/catalog/event-metrics-catalog.utilities.ts:168` |
| `buildMetrics` | 3 | `map(…)`, `checkSlug`, `buildNode` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/catalog/event-metrics-catalog.utilities.ts:235` |
| `EventMetricsCatalogService.load` | 3 | `EventsService.select`, `buildCatalog`, `flattenExpressionTrees` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/catalog/event-metrics-catalog.service.ts:49` |
| `EventMetricsFactsService.compileDimension` | 3 | `EventMetricsFactsService.flatMap(…)`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replace(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/facts/event-metrics-facts.service.ts:114` |
| `EventMetricsFactsService.compileSteps` | 3 | `EventMetricsFactsService.replaceAll(…)`, `EventMetricsFactsService.replaceAll(…)`, `EventMetricsFactsService.replaceAll(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/facts/event-metrics-facts.service.ts:280` |
| `EventMetricsFactsService.compileTagsWhere` | 3 | `EventMetricsFactsService.some(…)`, `EventFilterParametersService.bind`, `EventMetricsFactsService.replaceAll(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/facts/event-metrics-facts.service.ts:302` |
| `EventMetricsQueryService.compileColumns` | 3 | `collectMeasures`, `listEventColumns`, `EventMetricsQueryService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/query-building/event-metrics-query.service.ts:58` |
| `findRollupTarget` | 3 | `describeChildren`, `describeTag`, `describeCalendar` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/rollups/event-metrics-rollup.utilities.ts:100` |
| `EventMetricsService.findZone` | 3 | `isRollupRequest`, `compileRollupGuard`, `EventsService.select` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/event-metrics.service.ts:93` |
| `NightSkyProjectionService.splitIntoRuns` | 3 | `NightSkyProjectionService.project`, `NightSkyProjectionService.isOnVisibleRing`, `NightSkyProjectionService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/astronomy/night-sky-projection.service.ts:74` |
| `NightSkyStarsService.select` | 3 | `NightSkyStarsService.filter(…)`, `NightSkyStarsService.filter(…)`, `NightSkyStarsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/drawing/night-sky-stars.service.ts:179` |
| `NightSkyInputService.createInputSchema` | 3 | `NightSkyInputService.color`, `NightSkyInputService.transform(…)`, `NightSkyInputService.default(…)` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/options/night-sky-input.service.ts:49` |
| `NightSkyService.draw` | 3 | `NightSkySvgService.build`, `NightSkyInputService.selectConstellationSegments`, `NightSkySiderealTimeService.startingDegrees` | `projects/caelundas/caelundas-api/src/modules/night-sky/night-sky.service.ts:49` |
| `NightSkyService.build` | 3 | `NightSkyInputService.snap`, `NightSkyInputService.parse`, `NightSkyService.draw` | `projects/caelundas/caelundas-api/src/modules/night-sky/night-sky.service.ts:84` |
| `NightSkyService.onModuleInit` | 3 | `NightSkyService.flatMap(…)`, `NightSkyService.toSorted(…)`, `NightSkyService.map(…)` | `projects/caelundas/caelundas-api/src/modules/night-sky/night-sky.service.ts:111` |
| `transform(…)` | 2 | `filter(…)`, `map(…)` | `projects/caelundas/caelundas-api/src/caelundas-api.constants.ts:11` |
| `EventFilterCalendarFieldsService.compileDurationRule` | 2 | `EventFilterCalendarFieldsService.filter(…)`, `EventFilterParametersService.bind` | `projects/caelundas/caelundas-api/src/modules/events/modules/filtering/modules/query-building/event-filter-calendar-fields.service.ts:65` |
| `EventFilterService.compileTagRule` | 2 | `EventFilterService.replace(…)`, `EventFilterParametersService.bind` | `projects/caelundas/caelundas-api/src/modules/events/modules/filtering/event-filter.service.ts:117` |
| `EventGroupingService.compile` | 2 | `EventGroupingService.compileSources`, `EventGroupingService.replace(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/event-grouping.service.ts:87` |
| `WindowsService.getTimelineDays` | 2 | `WindowsService.startOfDay`, `WindowsService.shiftDays` | `projects/caelundas/caelundas-api/src/modules/events/modules/windows/windows.service.ts:29` |
| `WindowsService.getVisibleDays` | 2 | `WindowsService.startOfDay`, `WindowsService.shiftDays` | `projects/caelundas/caelundas-api/src/modules/events/modules/windows/windows.service.ts:71` |
| `EventsService.toFacetValue` | 2 | `EventsService.map(…)`, `EventsService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:151` |
| `EventsService.findPresets` | 2 | `PresetsService.resolve`, `EventsService.findFacets` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:284` |
| `splitByBranch` | 2 | `isBranchRule`, `groupByBranch` | `projects/caelundas/caelundas-api/src/modules/events/modules/tag-flags/tag-branches.utilities.ts:41` |
| `EventsResolver.defaultPreset` | 2 | `EventsService.findPresets`, `EventsResolver.find(…)` | `projects/caelundas/caelundas-api/src/modules/events/events.resolver.ts:56` |
| `collectMeasures` | 2 | `map(…)`, `flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/catalog/event-metrics-catalog.utilities.ts:66` |
| `buildNode` | 2 | `lookup`, `buildOperator` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/catalog/event-metrics-catalog.utilities.ts:270` |
| `buildOperator` | 2 | `isOperator`, `map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/catalog/event-metrics-catalog.utilities.ts:292` |
| `deriveMetrics` | 2 | `deriveAdditive`, `deriveEmptyValue` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/catalog/event-metrics-catalog.utilities.ts:357` |
| `EventMetricsCatalogService.describe` | 2 | `describeCatalog`, `EventMetricsCatalogService.getCatalog` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/catalog/event-metrics-catalog.service.ts:69` |
| `EventMetricsCatalogService.getCatalog` | 2 | `EventMetricsCatalogService.catch(…)`, `EventMetricsCatalogService.load` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/catalog/event-metrics-catalog.service.ts:77` |
| `EventMetricsFactsService.compileMeasures` | 2 | `isSideMeasure`, `compileEventAggregate` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/facts/event-metrics-facts.service.ts:222` |
| `EventMetricsFactsService.replace(…)` | 2 | `EventMetricsFactsService.map(…)`, `listEventColumns` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/facts/event-metrics-facts.service.ts:411` |
| `EventMetricsFactsService.replace(…)` | 2 | `EventMetricsFactsService.map(…)`, `listEventColumns` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/facts/event-metrics-facts.service.ts:416` |
| `EventMetricsFactsService.replace(…)` | 2 | `EventMetricsFactsService.listUnions`, `EventMetricsFactsService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/facts/event-metrics-facts.service.ts:446` |
| `EventMetricsFactsService.replace(…)` | 2 | `EventMetricsFactsService.replaceAll(…)`, `EventMetricsFactsService.replaceAll(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/facts/event-metrics-facts.service.ts:454` |
| `EventMetricsQueryService.compileLevel` | 2 | `EventMetricsQueryService.replace(…)`, `EventMetricsQueryService.replace(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/query-building/event-metrics-query.service.ts:79` |
| `EventMetricsQueryService.compileLevels` | 2 | `EventGroupingService.compileSources`, `EventMetricsQueryService.compileLevel` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/query-building/event-metrics-query.service.ts:109` |
| `compileRollupGuard` | 2 | `bindPeriods`, `fill` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/rollups/event-metrics-rollup.utilities.ts:36` |
| `isRollupRequest` | 2 | `every(…)`, `collectMeasures` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/rollups/event-metrics-rollup.utilities.ts:126` |
| `describeCalendar` | 2 | `replaceAll(…)`, `read` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/rollups/event-metrics-rollup.utilities.ts:189` |
| `startGroup` | 2 | `nameLevel`, `rankOf` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/tree/event-metrics-tree.utilities.ts:226` |
| `EventMetricsService.compileFacts` | 2 | `EventMetricsService.every(…)`, `EventMetricsFactsService.compile` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/event-metrics.service.ts:76` |
| `EventMetricsService.readNames` | 2 | `EventsService.select`, `EventMetricsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/event-metrics.service.ts:154` |
| `EventMetricsResolver.eventMetrics` | 2 | `TagFlagsService.sanitize`, `EventMetricsService.findMetrics` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/event-metrics.resolver.ts:46` |
| `NightSkyLinesService.interpolate` | 2 | `NightSkyLinesService.toVector`, `NightSkyLinesService.from(…)` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/drawing/night-sky-lines.service.ts:57` |
| `NightSkyLinesService.map(…)` | 2 | `NightSkyProjectionService.splitIntoRuns`, `NightSkyLinesService.interpolate` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/drawing/night-sky-lines.service.ts:114` |
| `NightSkyStarsService.colorFromIndex` | 2 | `NightSkyStarsService.find(…)`, `NightSkyStarsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/drawing/night-sky-stars.service.ts:60` |
| `NightSkyViewService.computeGeometry` | 2 | `NightSkyViewService.limitFieldOfView`, `NightSkyProjectionService.tangentOfHalfAngle` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/drawing/night-sky-view.service.ts:137` |
| `NightSkyInputService.transform(…)` | 2 | `NightSkyInputService.filter(…)`, `NightSkyInputService.map(…)` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/options/night-sky-input.service.ts:64` |
| `bootstrap` | 2 | `CorsService.getOptions`, `registerShutdownHandler(…)` | `projects/caelundas/caelundas-api/src/caelundas-api.ts:16` |
| `HealthResolver.health` | 1 | `HealthService.isHealthy` | `projects/caelundas/caelundas-api/src/modules/health/health.resolver.ts:22` |
| `EventFilterValuesService.readIntegerRange` | 1 | `EventFilterValuesService.readInteger` | `projects/caelundas/caelundas-api/src/modules/events/modules/filtering/modules/values/event-filter-values.service.ts:45` |
| `EventFilterValuesService.readIntegers` | 1 | `EventFilterValuesService.readInteger` | `projects/caelundas/caelundas-api/src/modules/events/modules/filtering/modules/values/event-filter-values.service.ts:68` |
| `EventFilterValuesService.readTexts` | 1 | `EventFilterValuesService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/filtering/modules/values/event-filter-values.service.ts:124` |
| `EventFilterCalendarFieldsService.compileDateRule` | 1 | `EventFilterParametersService.bind` | `projects/caelundas/caelundas-api/src/modules/events/modules/filtering/modules/query-building/event-filter-calendar-fields.service.ts:41` |
| `EventFilterCalendarFieldsService.compileHourRule` | 1 | `EventFilterParametersService.bind` | `projects/caelundas/caelundas-api/src/modules/events/modules/filtering/modules/query-building/event-filter-calendar-fields.service.ts:102` |
| `EventFilterCalendarFieldsService.compileTemporalityRule` | 1 | `EventFilterParametersService.bind` | `projects/caelundas/caelundas-api/src/modules/events/modules/filtering/modules/query-building/event-filter-calendar-fields.service.ts:125` |
| `EventFilterCalendarFieldsService.compileTextRule` | 1 | `EventFilterParametersService.bind` | `projects/caelundas/caelundas-api/src/modules/events/modules/filtering/modules/query-building/event-filter-calendar-fields.service.ts:148` |
| `EventFilterCalendarFieldsService.compileWeekdayRule` | 1 | `EventFilterParametersService.bind` | `projects/caelundas/caelundas-api/src/modules/events/modules/filtering/modules/query-building/event-filter-calendar-fields.service.ts:177` |
| `EventFilterNumbersService.compileCalendarNumberRule` | 1 | `EventFilterNumbersService.compileNumberCondition` | `projects/caelundas/caelundas-api/src/modules/events/modules/filtering/modules/values/event-filter-numbers.service.ts:45` |
| `EventFilterNumbersService.isCalendarNumberRule` | 1 | `EventFilterNumbersService.isNumberOperator` | `projects/caelundas/caelundas-api/src/modules/events/modules/filtering/modules/values/event-filter-numbers.service.ts:139` |
| `EventFilterNumbersService.isNumberOperator` | 1 | `EventFilterNumbersService.isRangeOperator` | `projects/caelundas/caelundas-api/src/modules/events/modules/filtering/modules/values/event-filter-numbers.service.ts:153` |
| `EventFilterService.compileGroup` | 1 | `EventFilterService.compileRule` | `projects/caelundas/caelundas-api/src/modules/events/modules/filtering/event-filter.service.ts:44` |
| `EventFilterService.replace(…)` | 1 | `EventFilterParametersService.bind` | `projects/caelundas/caelundas-api/src/modules/events/modules/filtering/event-filter.service.ts:136` |
| `EventFilterService.compile` | 1 | `EventFilterService.compileGroup` | `projects/caelundas/caelundas-api/src/modules/events/modules/filtering/event-filter.service.ts:153` |
| `EventGroupingService.replace(…)` | 1 | `EventFilterParametersService.bind` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/event-grouping.service.ts:49` |
| `EventGroupingService.replace(…)` | 1 | `EventFilterParametersService.bind` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/event-grouping.service.ts:59` |
| `EventGroupingService.compileSources` | 1 | `EventGroupingService.compileGroupLevel` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/event-grouping.service.ts:108` |
| `anyOf` | 1 | `map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/presets/presets.utilities.ts:10` |
| `PresetsService.resolveGroup` | 1 | `PresetsService.resolveRule` | `projects/caelundas/caelundas-api/src/modules/events/modules/presets/presets.service.ts:26` |
| `PresetsService.resolve` | 1 | `PresetsService.resolveGroup` | `projects/caelundas/caelundas-api/src/modules/events/modules/presets/presets.service.ts:106` |
| `EventsService.sort(…)` | 1 | `compareRankedPaths` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:137` |
| `EventsService.toRankedLevels` | 1 | `EventsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:187` |
| `EventsService.describeDataset` | 1 | `EventsService.select` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:206` |
| `EventsService.map(…)` | 1 | `EventsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:241` |
| `EventsService.findWindows` | 1 | `WindowsService.getWindows` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:292` |
| `EventsService.select` | 1 | `EventsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:303` |
| `hasBranchRule` | 1 | `isBranchRule` | `projects/caelundas/caelundas-api/src/modules/events/modules/tag-flags/tag-branches.utilities.ts:16` |
| `keepLevel` | 1 | `readRoot` | `projects/caelundas/caelundas-api/src/modules/events/modules/tag-flags/tag-flags.utilities.ts:12` |
| `sanitizeFilter` | 1 | `keepRule` | `projects/caelundas/caelundas-api/src/modules/events/modules/tag-flags/tag-flags.utilities.ts:50` |
| `sanitizeLevels` | 1 | `keepLevel` | `projects/caelundas/caelundas-api/src/modules/events/modules/tag-flags/tag-flags.utilities.ts:86` |
| `EventsResolver.dataset` | 1 | `EventsService.describeDataset` | `projects/caelundas/caelundas-api/src/modules/events/events.resolver.ts:43` |
| `EventsResolver.presets` | 1 | `EventsService.findPresets` | `projects/caelundas/caelundas-api/src/modules/events/events.resolver.ts:139` |
| `EventsResolver.windows` | 1 | `EventsService.findWindows` | `projects/caelundas/caelundas-api/src/modules/events/events.resolver.ts:151` |
| `map(…)` | 1 | `compileExpression` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/measures/event-metrics-measures.utilities.ts:76` |
| `compileMetricColumns` | 1 | `compileExpression` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/measures/event-metrics-measures.utilities.ts:89` |
| `deriveEmptyValue` | 1 | `map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/measures/event-metrics-measures.utilities.ts:153` |
| `map(…)` | 1 | `deriveEmptyValue` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/measures/event-metrics-measures.utilities.ts:171` |
| `map(…)` | 1 | `buildMeasure` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/catalog/event-metrics-catalog.utilities.ts:48` |
| `map(…)` | 1 | `toMeasureEntity` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/catalog/event-metrics-catalog.utilities.ts:117` |
| `buildMeasure` | 1 | `checkSlug` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/catalog/event-metrics-catalog.utilities.ts:199` |
| `map(…)` | 1 | `buildNode` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/catalog/event-metrics-catalog.utilities.ts:300` |
| `checkReferences` | 1 | `visit` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/catalog/event-metrics-catalog.utilities.ts:317` |
| `groupChildren` | 1 | `sort(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/catalog/event-metrics-catalog.utilities.ts:367` |
| `toMeasureEntity` | 1 | `toUnit` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/catalog/event-metrics-catalog.utilities.ts:411` |
| `toMeasuredRows` | 1 | `toRow` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/facts/event-metrics-facts.utilities.ts:24` |
| `toRow` | 1 | `readKey` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/facts/event-metrics-facts.utilities.ts:66` |
| `EventMetricsFactsService.filter(…)` | 1 | `isSideMeasure` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/facts/event-metrics-facts.service.ts:71` |
| `EventMetricsFactsService.replace(…)` | 1 | `EventMetricsFactsService.compileGroupKey` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/facts/event-metrics-facts.service.ts:81` |
| `EventMetricsFactsService.replace(…)` | 1 | `EventMetricsFactsService.compileGroupKey` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/facts/event-metrics-facts.service.ts:99` |
| `EventMetricsFactsService.replace(…)` | 1 | `EventFilterParametersService.bind` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/facts/event-metrics-facts.service.ts:122` |
| `EventMetricsFactsService.replace(…)` | 1 | `EventFilterParametersService.bind` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/facts/event-metrics-facts.service.ts:129` |
| `EventMetricsFactsService.compileKeys` | 1 | `EventMetricsFactsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/facts/event-metrics-facts.service.ts:152` |
| `EventMetricsFactsService.replace(…)` | 1 | `EventFilterParametersService.bind` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/facts/event-metrics-facts.service.ts:190` |
| `EventMetricsFactsService.compileLevels` | 1 | `EventMetricsFactsService.compileLevel` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/facts/event-metrics-facts.service.ts:200` |
| `EventMetricsFactsService.compileNames` | 1 | `EventMetricsFactsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/facts/event-metrics-facts.service.ts:238` |
| `EventMetricsFactsService.map(…)` | 1 | `EventMetricsFactsService.read` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/facts/event-metrics-facts.service.ts:246` |
| `EventMetricsFactsService.compilePeriods` | 1 | `EventFilterParametersService.bind` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/facts/event-metrics-facts.service.ts:254` |
| `EventMetricsFactsService.some(…)` | 1 | `isSideMeasure` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/facts/event-metrics-facts.service.ts:309` |
| `EventMetricsFactsService.map(…)` | 1 | `readEventColumn` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/facts/event-metrics-facts.service.ts:413` |
| `EventMetricsFactsService.replace(…)` | 1 | `EventMetricsFactsService.compileKeys` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/facts/event-metrics-facts.service.ts:422` |
| `EventMetricsFactsService.replace(…)` | 1 | `EventMetricsFactsService.compileSteps` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/facts/event-metrics-facts.service.ts:426` |
| `EventMetricsFactsService.replace(…)` | 1 | `EventMetricsFactsService.compileAggregates` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/facts/event-metrics-facts.service.ts:429` |
| `EventMetricsFactsService.replace(…)` | 1 | `EventMetricsFactsService.compileNames` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/facts/event-metrics-facts.service.ts:431` |
| `EventMetricsFactsService.replace(…)` | 1 | `EventMetricsFactsService.from(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/facts/event-metrics-facts.service.ts:434` |
| `EventMetricsFactsService.replace(…)` | 1 | `compileMetricColumns` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/facts/event-metrics-facts.service.ts:440` |
| `EventMetricsFactsService.filter(…)` | 1 | `isSideMeasure` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/facts/event-metrics-facts.service.ts:449` |
| `EventMetricsQueryService.replace(…)` | 1 | `EventFilterParametersService.bind` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/query-building/event-metrics-query.service.ts:100` |
| `EventMetricsQueryService.resolve` | 1 | `compileEventAggregate` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/query-building/event-metrics-query.service.ts:153` |
| `EventMetricsQueryService.compilePeriod` | 1 | `EventFilterParametersService.bind` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/query-building/event-metrics-query.service.ts:161` |
| `EventMetricsQueryService.compilePeriods` | 1 | `EventMetricsQueryService.compilePeriod` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/query-building/event-metrics-query.service.ts:175` |
| `EventMetricsQueryService.describeLevel` | 1 | `EventMetricsQueryService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/query-building/event-metrics-query.service.ts:196` |
| `EventMetricsQueryService.describeStatement` | 1 | `EventMetricsQueryService.describeLevel` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/query-building/event-metrics-query.service.ts:214` |
| `EventMetricsQueryService.replace(…)` | 1 | `EventMetricsQueryService.compileColumns` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/query-building/event-metrics-query.service.ts:284` |
| `EventMetricsQueryService.replace(…)` | 1 | `EventMetricsQueryService.listMetricColumns` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/query-building/event-metrics-query.service.ts:291` |
| `every(…)` | 1 | `isRolledMeasure` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/rollups/event-metrics-rollup.utilities.ts:129` |
| `bindPeriods` | 1 | `bind` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/rollups/event-metrics-rollup.utilities.ts:149` |
| `compileColumns` | 1 | `compileRolledMeasure` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/rollups/event-metrics-rollup.utilities.ts:172` |
| `read` | 1 | `replaceAll(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/rollups/event-metrics-rollup.utilities.ts:196` |
| `describeChildren` | 1 | `describeTag` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/rollups/event-metrics-rollup.utilities.ts:212` |
| `fill` | 1 | `replaceAll(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/rollups/event-metrics-rollup.utilities.ts:241` |
| `toMetricValues` | 1 | `emptyValue` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/tree/event-metrics-tree.utilities.ts:50` |
| `collectChildren` | 1 | `startGroup` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/tree/event-metrics-tree.utilities.ts:78` |
| `collectGroups` | 1 | `startGroup` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/tree/event-metrics-tree.utilities.ts:107` |
| `compareGroups` | 1 | `compareRanks` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/modules/tree/event-metrics-tree.utilities.ts:134` |
| `EventMetricsService.every(…)` | 1 | `findRollupTarget` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/event-metrics.service.ts:83` |
| `EventMetricsService.map(…)` | 1 | `EventMetricsService.readRows` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/event-metrics.service.ts:141` |
| `EventMetricsService.map(…)` | 1 | `EventMetricsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/event-metrics.service.ts:200` |
| `EventMetricsResolver.eventMetricCatalog` | 1 | `EventMetricsCatalogService.describe` | `projects/caelundas/caelundas-api/src/modules/events/modules/metrics/event-metrics.resolver.ts:34` |
| `NightSkyColorsService.formatSkyDefinitions` | 1 | `NightSkyColorsService.readColor` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/drawing/night-sky-colors.service.ts:30` |
| `NightSkyColorsService.readColor` | 1 | `NightSkyColorsService.from(…)` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/drawing/night-sky-colors.service.ts:43` |
| `NightSkyProjectionService.formatPolyline` | 1 | `NightSkyProjectionService.map(…)` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/astronomy/night-sky-projection.service.ts:35` |
| `NightSkyProjectionService.project` | 1 | `NightSkyProjectionService.tangentOfHalfAngle` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/astronomy/night-sky-projection.service.ts:55` |
| `NightSkyEclipticService.map(…)` | 1 | `NightSkyProjectionService.formatPolyline` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/astronomy/night-sky-ecliptic.service.ts:58` |
| `NightSkyEclipticService.trace` | 1 | `NightSkyEclipticService.from(…)` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/astronomy/night-sky-ecliptic.service.ts:81` |
| `NightSkyEclipticService.from(…)` | 1 | `NightSkyEclipticService.toPoint` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/astronomy/night-sky-ecliptic.service.ts:82` |
| `NightSkySiderealTimeService.localDegrees` | 1 | `NightSkySiderealTimeService.greenwichMeanHours` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/astronomy/night-sky-sidereal-time.service.ts:46` |
| `NightSkySiderealTimeService.startingDegrees` | 1 | `NightSkySiderealTimeService.localDegrees` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/astronomy/night-sky-sidereal-time.service.ts:59` |
| `NightSkyLinesService.formatStroke` | 1 | `NightSkyColorsService.readColor` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/drawing/night-sky-lines.service.ts:44` |
| `NightSkyLinesService.from(…)` | 1 | `NightSkyLinesService.toSkyPoint` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/drawing/night-sky-lines.service.ts:63` |
| `NightSkyLinesService.map(…)` | 1 | `NightSkyProjectionService.formatPolyline` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/drawing/night-sky-lines.service.ts:124` |
| `NightSkyStarsService.formatGlowGroup` | 1 | `NightSkyStarsService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/drawing/night-sky-stars.service.ts:145` |
| `NightSkyStarsService.formatStarGroups` | 1 | `NightSkyStarsService.from(…)` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/drawing/night-sky-stars.service.ts:159` |
| `NightSkyStarsService.from(…)` | 1 | `NightSkyStarsService.colorFromIndex` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/drawing/night-sky-stars.service.ts:171` |
| `NightSkyStarsService.map(…)` | 1 | `NightSkyStarsService.renderStar` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/drawing/night-sky-stars.service.ts:187` |
| `NightSkyStarsService.filter(…)` | 1 | `NightSkyStarsService.isRendered` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/drawing/night-sky-stars.service.ts:188` |
| `NightSkyViewService.debugViewport` | 1 | `NightSkyViewService.formatDebugOverlay` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/drawing/night-sky-view.service.ts:43` |
| `NightSkyViewService.formatDebugOverlay` | 1 | `NightSkyViewService.formatRing` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/drawing/night-sky-view.service.ts:63` |
| `NightSkyViewService.buildViewport` | 1 | `NightSkyViewService.debugViewport` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/drawing/night-sky-view.service.ts:118` |
| `NightSkyInputService.color` | 1 | `NightSkyInputService.transform(…)` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/options/night-sky-input.service.ts:37` |
| `NightSkyInputService.transform(…)` | 1 | `NightSkyColorsService.readColor` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/options/night-sky-input.service.ts:42` |
| `NightSkyInputService.map(…)` | 1 | `NightSkyInputService.toSlug` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/options/night-sky-input.service.ts:66` |
| `NightSkyInputService.parse` | 1 | `NightSkyInputService.createInputSchema` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/options/night-sky-input.service.ts:114` |
| `NightSkyInputService.selectConstellationSegments` | 1 | `NightSkyInputService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/options/night-sky-input.service.ts:129` |
| `NightSkyInputService.filter(…)` | 1 | `NightSkyInputService.toSlug` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/options/night-sky-input.service.ts:136` |
| `NightSkyInputService.snap` | 1 | `NightSkyInputService.bucket` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/options/night-sky-input.service.ts:146` |
| `NightSkyService.flatMap(…)` | 1 | `NightSkyService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/night-sky/night-sky.service.ts:120` |
| `NightSkyResolver.nightSky` | 1 | `NightSkyService.build` | `projects/caelundas/caelundas-api/src/modules/night-sky/night-sky.resolver.ts:24` |

</details>
<!-- callidescope:end -->
