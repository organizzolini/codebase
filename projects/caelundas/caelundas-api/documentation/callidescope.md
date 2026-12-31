<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/caelundas/caelundas-api`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 651 |
| Files | 138 |
| Calls traced | 614 |
| Call stacks | 17 |
| Deepest stack | 17 |
| Stacks through recursion | 1 |
| Unfollowable calls | 7 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `CalendarEventsResolver.calendarEvents`** — depth ≥ 17 · decorated-method

```text
🚀 CalendarEventsResolver.calendarEvents(…): Promise<{ eventPage?: { nodes: { attributes: { depth: number; id: string; name: string; names: string[]; path: string; slug: string; }[]; durationMinutes: null | number; end: Date | null | string; id: string; ... 5 more ...; timezone: string; }[]; pageInfo: { ...; }; totalCount: number; } | null; groupPage?: { ...; ... [projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/calendar-events.resolver.ts:32]
   ↳ Filters, groups, sorts, selects and pages calendar events in one query.
  └─> CalendarEventsReadService.read(input: CalendarEventsInputs): Promise<CalendarEventsAnswer[]> [projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:199]
     ↳ An answer for each query, alike but for their paths, from one statement.
    └─> EventsQueryService.compile(query: EventsQuery): Promise<EventsStatement> [projects/caelundas/caelundas-api/src/modules/events/modules/events-query/events-query.service.ts:354]
       ↳ One statement, each path's rows by its `path`: a row a group of the page, one row for the whole set when only metrics…
      └─> EventPageService.compile(query: EventsQuery): Promise<EventsStatement> [projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/event-page/event-page.service.ts:67]
         ↳ One statement: each path's `total`, and the `id` of each event of its page.
        └─> EventPageService.build(…)(map: QuerySqlMap): Promise<AnalyticalStatement> [projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/event-page/event-page.service.ts:90]
          └─> QuerySqlPaginationService.compilePage(…): Promise<AnalyticalStatement> [projects/common/persistence/src/modules/query-sql/modules/query-sql-pagination/query-sql-pagination.service.ts:64]
             ↳ A page of the records kept under each `path`: `total`, `id` and `columns`.
            └─> QuerySqlSortingService.compileSorting(…): QuerySqlSortTerm[] [projects/common/persistence/src/modules/query-sql/modules/query-sql-sorting/query-sql-sorting.service.ts:87]
               ↳ Each sorting facet's term, then the map's ties.
              └─> QuerySqlSortingService.map(…)(…): { direction: "asc" | "desc"; field: string; term: string; } [projects/common/persistence/src/modules/query-sql/modules/query-sql-sorting/query-sql-sorting.service.ts:93]
                └─> QuerySqlSortingService.sortTerm(field: string, map: QuerySqlMap, binder: QuerySqlBinder): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-sorting/query-sql-sorting.service.ts:57]
                   ↳ The term records are sorted by, null for a record with no value.
                  └─> QuerySqlSortingService.placeTerm(…): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-sorting/query-sql-sorting.service.ts:31]
                     ↳ The place of the first value a record holds, in menu order.
                    └─> QuerySqlSortingService.map(…)(slug: string, place: number): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-sorting/query-sql-sorting.service.ts:44]
                      └─> QuerySqlFilteringService.compileValueHeading(slug: string, context: ValuesContext): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:439]
                         ↳ The condition `IS slug` puts on flags or links, built in place for a facet.
                        └─> QuerySqlFilteringService.valuesSql(…): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:295]
                           ↳ Flags or links compared, one function deep to spare the call stack.
                          └─> QuerySqlFilteringService.map(…)({ isNegated, slugs }: ValuesPart): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:300]
                            └─> QuerySqlBinder.holds(table: QuerySqlLinkTable, ids: readonly string[]): string [projects/common/persistence/src/modules/query-sql/query-sql.entities.ts:149]
                               ↳ Whether a record holds any of the ids in a link table, null for one holding nothing read; read by `joins`.
                              └─> QuerySqlLinks.holds(ids: readonly string[]): string [projects/common/persistence/src/modules/query-sql/query-sql.entities.ts:61]
                                 ↳ Whether a record holds any of the ids, null for one with no links read.
                                └─> QuerySqlLinks.placeOf<Asked>(questions: Map<string, Asked>, asked: Asked, key: string): number [projects/common/persistence/src/modules/query-sql/query-sql.entities.ts:26]
                                   ↳ The place of a question among those asked, once each.
```

**2. `CalendarEventsResolver.calendarEventsByPath`** — depth ≥ 17 · decorated-method

```text
🚀 CalendarEventsResolver.calendarEventsByPath(…): Promise<{ eventPage?: { nodes: { attributes: { depth: number; id: string; name: string; names: string[]; path: string; slug: string; }[]; durationMinutes: null | number; end: Date | null | string; id: string; ... 5 more ...; timezone: string; }[]; pageInfo: { ...; }; totalCount: number; } | null; groupPage?: { ...; ... [projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/calendar-events.resolver.ts:56]
   ↳ The same answer for each of several opened paths.
  └─> CalendarEventsReadService.read(input: CalendarEventsInputs): Promise<CalendarEventsAnswer[]> [projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:199]
     ↳ An answer for each query, alike but for their paths, from one statement.
    └─> EventsQueryService.compile(query: EventsQuery): Promise<EventsStatement> [projects/caelundas/caelundas-api/src/modules/events/modules/events-query/events-query.service.ts:354]
       ↳ One statement, each path's rows by its `path`: a row a group of the page, one row for the whole set when only metrics…
      └─> EventPageService.compile(query: EventsQuery): Promise<EventsStatement> [projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/event-page/event-page.service.ts:67]
         ↳ One statement: each path's `total`, and the `id` of each event of its page.
        └─> EventPageService.build(…)(map: QuerySqlMap): Promise<AnalyticalStatement> [projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/event-page/event-page.service.ts:90]
          └─> QuerySqlPaginationService.compilePage(…): Promise<AnalyticalStatement> [projects/common/persistence/src/modules/query-sql/modules/query-sql-pagination/query-sql-pagination.service.ts:64]
             ↳ A page of the records kept under each `path`: `total`, `id` and `columns`.
            └─> QuerySqlSortingService.compileSorting(…): QuerySqlSortTerm[] [projects/common/persistence/src/modules/query-sql/modules/query-sql-sorting/query-sql-sorting.service.ts:87]
               ↳ Each sorting facet's term, then the map's ties.
              └─> QuerySqlSortingService.map(…)(…): { direction: "asc" | "desc"; field: string; term: string; } [projects/common/persistence/src/modules/query-sql/modules/query-sql-sorting/query-sql-sorting.service.ts:93]
                └─> QuerySqlSortingService.sortTerm(field: string, map: QuerySqlMap, binder: QuerySqlBinder): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-sorting/query-sql-sorting.service.ts:57]
                   ↳ The term records are sorted by, null for a record with no value.
                  └─> QuerySqlSortingService.placeTerm(…): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-sorting/query-sql-sorting.service.ts:31]
                     ↳ The place of the first value a record holds, in menu order.
                    └─> QuerySqlSortingService.map(…)(slug: string, place: number): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-sorting/query-sql-sorting.service.ts:44]
                      └─> QuerySqlFilteringService.compileValueHeading(slug: string, context: ValuesContext): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:439]
                         ↳ The condition `IS slug` puts on flags or links, built in place for a facet.
                        └─> QuerySqlFilteringService.valuesSql(…): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:295]
                           ↳ Flags or links compared, one function deep to spare the call stack.
                          └─> QuerySqlFilteringService.map(…)({ isNegated, slugs }: ValuesPart): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:300]
                            └─> QuerySqlBinder.holds(table: QuerySqlLinkTable, ids: readonly string[]): string [projects/common/persistence/src/modules/query-sql/query-sql.entities.ts:149]
                               ↳ Whether a record holds any of the ids in a link table, null for one holding nothing read; read by `joins`.
                              └─> QuerySqlLinks.holds(ids: readonly string[]): string [projects/common/persistence/src/modules/query-sql/query-sql.entities.ts:61]
                                 ↳ Whether a record holds any of the ids, null for one with no links read.
                                └─> QuerySqlLinks.placeOf<Asked>(questions: Map<string, Asked>, asked: Asked, key: string): number [projects/common/persistence/src/modules/query-sql/query-sql.entities.ts:26]
                                   ↳ The place of a question among those asked, once each.
```

**3. `CalendarAttributesResolver.attributes`** — depth ≥ 17 · decorated-method

```text
🚀 CalendarAttributesResolver.attributes(…): Promise<{ attributes: { name: string; note: string; operators: ConditionOperator[]; slug: string; count?: null | number | undefined | undefined; defaultFilter?: { operator: ConditionOperator; values: string[]; } | null | undefined; ... 18 more ...; valueType?: AttributeValueType | ... 1 more ... | undefined; }[]; li... [projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-attributes/calendar-attributes.resolver.ts:26]
   ↳ Everything a query can name.
  └─> CalendarAttributesService.read(…): Promise<{ attributes: { name: string; note: string; operators: ConditionOperator[]; slug: string; count?: null | number | undefined | undefined; defaultFilter?: { operator: ConditionOperator; values: string[]; } | null | undefined; ... 18 more ...; valueType?: AttributeValueType | ... 1 more ... | undefined; }[]; li... [projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-attributes/calendar-attributes.service.ts:38]
     ↳ Validates the filter, then answers the rows, limits, metrics and zone.
    └─> EventsService.countAttributes(…): Promise<Map<string, number>> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:128]
       ↳ The events meeting the filter that hold each attribute, by its id.
      └─> EventsQueryService.compileAttributeCounts(…): Promise<EventsStatement> [projects/caelundas/caelundas-api/src/modules/events/modules/events-query/events-query.service.ts:391]
         ↳ The events meeting the filter that hold each attribute, by its id.
        └─> EventsQueryService.compileFiltering(…): Promise<string> [projects/caelundas/caelundas-api/src/modules/events/modules/events-query/events-query.service.ts:65]
           ↳ `filtering`: the events kept under each path, each with the columns.
          └─> FilteringService.compile(…): Promise<QuerySqlKept> [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:120]
             ↳ The events `e` a filter keeps, once for each opened path they are under.
            └─> FilteringService.build(…)(map: QuerySqlMap): Promise<QuerySqlKept> [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:125]
              └─> QuerySqlFilteringService.compileKept(…): Promise<QuerySqlKept> [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:392]
                 ↳ The records a filter keeps, once for each opened path they are under.
                └─> QuerySqlFilteringService.compileFilter(…): Promise<string> [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:343]
                   ↳ A filter tree's condition, never null. The binder's `joins` answers its links.
                  └─> QuerySqlFilteringService.map(…)(condition: QuerySqlCondition): Promise<readonly [QuerySqlCondition, string]> [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:354]
                    └─> QuerySqlFilteringService.compileCondition(…): Promise<string> [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:72]
                       ↳ One condition, true or false and never null.
                      └─> QuerySqlFilteringService.heldSql(…): string | undefined [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:127]
                         ↳ A condition on flags or links, or undefined when they do not take it.
                        └─> QuerySqlFilteringService.valuesSql(…): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:295]
                           ↳ Flags or links compared, one function deep to spare the call stack.
                          └─> QuerySqlFilteringService.map(…)({ isNegated, slugs }: ValuesPart): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:300]
                            └─> QuerySqlBinder.holds(table: QuerySqlLinkTable, ids: readonly string[]): string [projects/common/persistence/src/modules/query-sql/query-sql.entities.ts:149]
                               ↳ Whether a record holds any of the ids in a link table, null for one holding nothing read; read by `joins`.
                              └─> QuerySqlLinks.holds(ids: readonly string[]): string [projects/common/persistence/src/modules/query-sql/query-sql.entities.ts:61]
                                 ↳ Whether a record holds any of the ids, null for one with no links read.
                                └─> QuerySqlLinks.placeOf<Asked>(questions: Map<string, Asked>, asked: Asked, key: string): number [projects/common/persistence/src/modules/query-sql/query-sql.entities.ts:26]
                                   ↳ The place of a question among those asked, once each.
```

<details>
<summary>14 more call stacks</summary>

**4. `EventFilterMapService.filter`** — depth ≥ 14 · orphan-root

```text
🚀 EventFilterMapService.filter(condition: QuerySqlCondition): Promise<string> [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-map/event-filter-map.service.ts:357]
  └─> EventFilterMapService.compileOpenEdge(…): Promise<string> [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-map/event-filter-map.service.ts:192]
     ↳ A condition, `other` among a time facet's values being an open edge, which is in no period.
    └─> EventFilterMapService.compileField(…): Promise<string> [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-map/event-filter-map.service.ts:117]
       ↳ The SQL of a condition on what an event's columns say.
      └─> EventFilterMapService.compileHour(condition: QuerySqlCondition, binder: EventsBinder): Promise<string> [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-map/event-filter-map.service.ts:158]
         ↳ The hour an event starts in, as numbers, a range of them, or time keys.
        └─> EventFilterMapService.compileStored(…): Promise<string> [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-map/event-filter-map.service.ts:217]
           ↳ One condition on a field, through the shared builder.
          └─> QuerySqlFilteringService.compileFilter(…): Promise<string> [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:343]
             ↳ A filter tree's condition, never null. The binder's `joins` answers its links.
            └─> QuerySqlFilteringService.map(…)(condition: QuerySqlCondition): Promise<readonly [QuerySqlCondition, string]> [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:354]
              └─> QuerySqlFilteringService.compileCondition(…): Promise<string> [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:72]
                 ↳ One condition, true or false and never null.
                └─> QuerySqlFilteringService.heldSql(…): string | undefined [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:127]
                   ↳ A condition on flags or links, or undefined when they do not take it.
                  └─> QuerySqlFilteringService.valuesSql(…): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:295]
                     ↳ Flags or links compared, one function deep to spare the call stack.
                    └─> QuerySqlFilteringService.map(…)({ isNegated, slugs }: ValuesPart): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:300]
                      └─> QuerySqlBinder.holds(table: QuerySqlLinkTable, ids: readonly string[]): string [projects/common/persistence/src/modules/query-sql/query-sql.entities.ts:149]
                         ↳ Whether a record holds any of the ids in a link table, null for one holding nothing read; read by `joins`.
                        └─> QuerySqlLinks.holds(ids: readonly string[]): string [projects/common/persistence/src/modules/query-sql/query-sql.entities.ts:61]
                           ↳ Whether a record holds any of the ids, null for one with no links read.
                          └─> QuerySqlLinks.placeOf<Asked>(questions: Map<string, Asked>, asked: Asked, key: string): number [projects/common/persistence/src/modules/query-sql/query-sql.entities.ts:26]
                             ↳ The place of a question among those asked, once each.
```

**5. `SkyfieldResolver.skyfield`** — depth 12 · decorated-method

```text
🚀 SkyfieldResolver.skyfield(input: GraphQLData<SkyfieldInput>): GraphQLData<SkyfieldEntity> [projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.resolver.ts:23]
   ↳ The sky for a place and a moment.
  └─> SkyfieldSkyService.findSkyfield(input: GraphQLData<SkyfieldInput>): GraphQLData<SkyfieldEntity> [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sky/skyfield-sky.service.ts:92]
     ↳ The sky a query asks for, from the cache when it was asked for before.
    └─> SkyfieldSkyService.build(…): { bodies: { color: string; declinationDegrees: number; eclipticLongitudeDegrees: number; glyph: string; name: string; radius: number; rightAscensionHours: number; signDegrees: number; signName: string; slug: string; }[]; constellations: { ...; }[]; namedStars: { ...; }[]; sky: { ...; }; } [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sky/skyfield-sky.service.ts:43]
       ↳ Builds the sky of a parsed input.
      └─> SkyfieldEclipticService.build(…): Pick<{ activeSeasonArc?: { color: string; points: (readonly number[])[]; } | undefined; constellationBoundaries: { firstConstellationId: string; points: (readonly number[])[]; secondConstellationId: string; }[]; constellationSegments: { ...; }[]; ... 11 more ...; wheelDivisions: { ...; }[]; }, "ecliptic" | ... 3 mor... [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sky/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:82]
         ↳ The ecliptic, and the boundaries, glyph places and ticks of the signs asked for.
        └─> SkyfieldEclipticService.buildSubdivisions(…): (readonly number[])[][] [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sky/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:57]
           ↳ The decan and half-sign ticks asked for: in every sign for a kind, and in those selected for a portion of it.
          └─> SkyfieldEclipticService.flatMap(…)(this: undefined, sign: ZodiacSignDefinition): SkyPoint[][] [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sky/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:63]
            └─> SkyfieldEclipticService.map(…)(…): SkyPoint[] [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sky/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:68]
              └─> SkyfieldEclipticService.buildTick(longitudeDegrees: number, halfLatitudeDegrees: number): SkyPoint[] [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sky/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:158]
                 ↳ A tick reaching the same latitude either side of the ecliptic.
                └─> SkyfieldEclipticService.buildMeridian(…): SkyPoint[] [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sky/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:44]
                   ↳ The points across the ecliptic at one longitude, between two latitudes.
                  └─> SkyfieldEclipticService.from(…)(_: unknown, step: number): SkyPoint [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sky/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:51]
                    └─> SkyfieldEclipticService.toPoint(longitudeDegrees: number, latitudeDegrees: number): SkyPoint [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sky/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:171]
                       ↳ Converts ecliptic longitude and latitude to right ascension hours and declination degrees.
                      └─> SkyfieldLinesService.roundSkyPoint([hours, degrees]: SkyPoint): SkyPoint [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/modules/skyfield-lines/skyfield-lines.service.ts:101]
                         ↳ Rounds a sampled point, so the payload stays small.
```

**6. `MetricsResolver.metrics`** — depth 11 · decorated-method

```text
🚀 MetricsResolver.metrics(): Promise<GraphQLData<MetricCatalogEntity>> [projects/caelundas/caelundas-api/src/modules/metrics/metrics.resolver.ts:22]
   ↳ The measures and the metrics a calendarEvents query may name.
  └─> MeasuresService.describe(): Promise<GraphQLData<MetricCatalogEntity>> [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:181]
     ↳ The catalog as the GraphQL query answers it.
    └─> MeasuresService.getCatalog(): Promise<MetricCatalog> [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:214]
       ↳ The catalog, loaded on first use and kept; a failed load retries next call.
      └─> MeasuresService.load(): Promise<MetricCatalog> [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:60]
         ↳ Reads the measures, metrics and expression trees, and builds the catalog.
        └─> MeasuresService.buildCatalog(rows: MetricCatalogRows): MetricCatalog [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:88]
           ↳ Builds the catalog from table rows and populates derived metric flags.
          └─> CatalogBuilderService.buildCatalog(rows: MetricCatalogRows): MetricCatalog [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:283]
             ↳ Builds the catalog from the table rows and the code registry.
            └─> CatalogBuilderService.buildMetrics(…): Map<string, CatalogMetric> [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:78]
               ↳ Every metric of the rows, each with the tree its `expression_id` roots, its derived parts not yet set.
              └─> CatalogBuilderService.buildNode(row: MetricExpression, context: ExpressionContext): ExpressionNode (cycle) [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:112]
                 ↳ One node of a tree and everything beneath it.
                └─> CatalogBuilderService.buildOperator(row: MetricExpression, context: ExpressionContext): ExpressionNode (cycle) [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:140]
                   ↳ An operator node and its operands, checked to be as many as it takes.
                  └─> CatalogBuilderService.map(…)(child: MetricExpression): ExpressionNode (cycle) [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:148]
                    └─> CatalogBuilderService.lookup(slugs: ReadonlyMap<string, string>, id: null | string | undefined): string [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:222]
                       ↳ The slug an id stands for, or a throw when no row has the id.
```

**7. `AttributesService.constructor`** — depth ≥ 10 · orphan-root

```text
🚀 AttributesService.constructor(…): AttributesService [projects/caelundas/caelundas-api/src/modules/attributes/attributes.service.ts:36]
  └─> AttributesService.keep(…)(): Promise<AttributeIndex> [projects/caelundas/caelundas-api/src/modules/attributes/attributes.service.ts:45]
    └─> AttributesService.build(): Promise<AttributeIndex> [projects/caelundas/caelundas-api/src/modules/attributes/attributes.service.ts:61]
       ↳ Reads every field with its values, the values in their rank. A root only heads its fields, so it is indexed as neither.
      └─> AttributesService.readAttributes(): Promise<{ attributes: Attribute[]; parentIds: Map<string, string>; }> [projects/caelundas/caelundas-api/src/modules/attributes/attributes.service.ts:162]
         ↳ Every attribute in rank order, and the parent of each but the roots.
        └─> GraphRepository.findConnectedComponents(options?: GraphFindOptions<Node>): Promise<GraphSubgraph<Node>[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:425]
           ↳ The parts of the graph no edge joins, whichever way edges run: every node once, in two queries.
          └─> GraphRepository.findStored(options: GraphFindOptions<Node>): Promise<GraphSubgraph<Node>> [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:187]
             ↳ Every node, and every edge joining two of them.
            └─> GraphRepository.describeEdges(): GraphEdges [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:92]
               ↳ The edges walked: their repository, and the quoted names a walk needs.
              └─> GraphRepository.nameOf(property: string): string [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:103]
                └─> GraphRepository.quote(path: string): string [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:300]
                   ↳ Quotes a dotted path the way the connection's driver does.
                  └─> GraphRepository.map(…)(part: string): string [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:303]
```

**8. `SkyfieldCatalogService.onModuleInit`** — depth 8 · lifecycle

```text
🚀 SkyfieldCatalogService.onModuleInit(): Promise<void> [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/skyfield-catalog.service.ts:127]
   ↳ Reads the database and computes everything no query changes.
  └─> SkyfieldCatalogService.flatMap(…)(…): { designation: string; points: (readonly number[])[]; }[] [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/skyfield-catalog.service.ts:147]
    └─> SkyfieldCatalogService.traceFigure({ designation, edges, }: Constellation): SkyfieldCatalog["segments"] [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/skyfield-catalog.service.ts:92]
       ↳ A constellation's figure, one line per edge with both its stars.
      └─> SkyfieldCatalogService.flatMap(…)(…): { designation: string; points: SkyPoint[]; }[] [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/skyfield-catalog.service.ts:96]
        └─> SkyfieldLinesService.traceSegment(from: SkyPoint, to: SkyPoint): SkyPoint[] [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/modules/skyfield-lines/skyfield-lines.service.ts:126]
           ↳ The great circle from one star to another, both included.
          └─> SkyfieldLinesService.from(…)(_: unknown, step: number): SkyPoint [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/modules/skyfield-lines/skyfield-lines.service.ts:131]
            └─> SkyfieldLinesService.toSkyPoint([x, y, z]: SkyVector): SkyPoint [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/modules/skyfield-lines/skyfield-lines.service.ts:71]
               ↳ The point of the sky a vector of any length points at.
              └─> SkyfieldLinesService.roundSkyPoint([hours, degrees]: SkyPoint): SkyPoint [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/modules/skyfield-lines/skyfield-lines.service.ts:101]
                 ↳ Rounds a sampled point, so the payload stays small.
```

**9. `EventFilterMapService.read`** — depth 3 · orphan-root

```text
🚀 EventFilterMapService.read(slug: string): QuerySqlStorage [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-map/event-filter-map.service.ts:354]
  └─> EventFilterMapService.attributeOf(slug: string, index: AttributeIndex, binder: EventsBinder): QuerySqlStorage [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-map/event-filter-map.service.ts:63]
     ↳ An attribute, by the events' links to it and to its values.
    └─> EventFilterMapService.flatMap(…)(this: undefined, nodeId: string): never[] | AttributeNode [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-map/event-filter-map.service.ts:74]
```

**10. `GroupingMapService.read`** — depth 3 · orphan-root

```text
🚀 GroupingMapService.read(field: string): QuerySqlStorage | undefined [projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-map/grouping-map.service.ts:104]
  └─> GroupingMapService.toTimeKey(field: string): QuerySqlStorage | undefined [projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-map/grouping-map.service.ts:70]
     ↳ The one time key an event's start or end gives; none for an open edge.
    └─> GroupingMapService.find(…)(…): boolean [projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-map/grouping-map.service.ts:71]
```

**11. `bootstrap`** — depth 3 · orphan-root

```text
🚀 bootstrap(): Promise<void> [projects/caelundas/caelundas-api/src/caelundas-api.ts:11]
   ↳ Bootstraps the NestJS GraphQL API application.
  └─> bootstrapApi(options: ApiBootstrapOptions): Promise<void> [projects/common/interface/src/modules/api-bootstrap/api-bootstrap.utilities.ts:18]
     ↳ Serves a GraphQL API with its CORS options and health probes, which report ready once it listens and close it on…
    └─> ApiBootstrapService.getCorsOptions(origins: string[], options?: Pick<CorsOptions, "maxAge">): CorsOptions [projects/common/interface/src/modules/api-bootstrap/api-bootstrap.service.ts:26]
       ↳ CORS options for the allowed origins: `*` allows all, an empty list none. `maxAge` is a preflight's lifetime in seconds.
```

**12. `HealthResolver.health`** — depth 2 · decorated-method

```text
🚀 HealthResolver.health(): boolean [projects/caelundas/caelundas-api/src/modules/health/health.resolver.ts:19]
   ↳ Health check query.
  └─> HealthService.isHealthy(): boolean [projects/caelundas/caelundas-api/src/modules/health/health.service.ts:23]
     ↳ Returns true if the service is operational.
```

**13. `toTimeRow`** — depth 2 · orphan-root

```text
🚀 toTimeRow(…): EventTimeRow [projects/caelundas/caelundas-api/src/modules/attributes/modules/attribute-rows/attribute-rows.utilities.ts:9]
   ↳ One edge of each event, a column of it rather than a stored attribute, which the constants build at module load.
  └─> map(…)(…): { name: string; slug: string; } [projects/caelundas/caelundas-api/src/modules/attributes/modules/attribute-rows/attribute-rows.utilities.ts:24]
```

**14. `toDurationSql`** — depth 2 · orphan-root

```text
🚀 toDurationSql(alias: string): string [projects/caelundas/caelundas-api/src/modules/filtering/filtering.constants.ts:79]
   ↳ An event's duration to compare: its minutes, infinite with an open edge.
  └─> toMinutesSql(alias: string): string [projects/caelundas/caelundas-api/src/modules/filtering/filtering.constants.ts:75]
     ↳ An event's whole minutes; none with an open edge, whose epoch is null.
```

**15. `map(…)`** — depth 2 · orphan-root

```text
🚀 map(…)([edge, prefix]: string[]): [string, string] [projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.constants.ts:80]
  └─> filter(…)(…): boolean [projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.constants.ts:83]
```

**16. `toEventPaging`** — depth 2 · orphan-root

```text
🚀 toEventPaging(…): { clauses: string[]; total: string; } [projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/event-page/event-page.constants.ts:39]
   ↳ The builder's paging, but that a page past the last reads as the last.
  └─> map(…)({ direction, name }: QuerySqlSortKey): string [projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/event-page/event-page.constants.ts:47]
```

**17. `SkyfieldBodiesService.constructor`** — depth 2 · orphan-root

```text
🚀 SkyfieldBodiesService.constructor(): SkyfieldBodiesService [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-bodies/skyfield-bodies.service.ts:29]
  └─> SkyfieldBodiesService.initializeEphemeris(): number [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-bodies/skyfield-bodies.service.ts:189]
     ↳ Configures Swiss Ephemeris path when `.se1` files exist, falling back to Moshier built-in.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `EventFilterMapService.compileField` | 8 | `EventFilterMapService.compileDate`, `EventFilterMapService.areNumbers`, `EventFilterMapService.compileStored`, `EventFilterMapService.attributeOf`, `EventFilterMapService.compileHour`, `EventFilterMapService.compileText`, `EventFilterMapService.compileWeekday`, `EventFilterMapService.compileTimeKeys` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-map/event-filter-map.service.ts:117` |
| `EventsQueryService.compile` | 8 | `EventPageService.compile`, `EventsBinder.constructor`, `EventsQueryService.listMetrics`, `MeasuresService.collectMeasures`, `EventsQueryService.compileLinkColumns`, `EventsQueryService.compileFiltering`, `EventsQueryService.compileWholes`, `EventsQueryService.compileGroups` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/events-query.service.ts:354` |
| `SkyfieldEclipticService.build` | 8 | `SkyfieldEclipticService.filter(…)`, `SkyfieldEclipticService.filter(…)`, `SkyfieldEclipticService.flatMap(…)`, `SkyfieldEclipticService.buildArc`, `SkyfieldEclipticService.from(…)`, `SkyfieldEclipticService.flatMap(…)`, `SkyfieldEclipticService.flatMap(…)`, `SkyfieldEclipticService.buildSubdivisions` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sky/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:82` |

<details>
<summary>269 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `AttributesService.build` | 7 | `AttributesService.readAttributes`, `AttributesService.indexFields`, `AttributesService.toNode`, `AttributesService.toPath`, `AttributesService.labelRepeats`, `AttributesService.map(…)`, `AttributesService.map(…)` | `projects/caelundas/caelundas-api/src/modules/attributes/attributes.service.ts:61` |
| `GroupOrderService.compileLabel` | 7 | `GroupOrderService.names`, `toNumberSql`, `toPartSql`, `toCaseSql`, `GroupOrderService.place`, `GroupOrderService.toHeading`, `GroupOrderService.numbered` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/group-order/group-order.service.ts:97` |
| `GroupOrderService.placeHeadings` | 7 | `GroupOrderService.listHeadings`, `GroupOrderService.toPlaces`, `GroupOrderService.map(…)`, `GroupOrderService.listMonths`, `GroupOrderService.map(…)`, `GroupOrderService.map(…)`, `GroupOrderService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/group-order/group-order.service.ts:174` |
| `CalendarEventsInputService.parse` | 7 | `CalendarEventsInputService.readPaths`, `FilteringService.readDates`, `CalendarEventsInputService.toOpenGrouping`, `CalendarEventsInputService.toSelection`, `CalendarEventsInputService.refuseMixed`, `SortingService.sanitize`, `PaginationService.sanitize` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:214` |
| `CalendarEventsReadService.read` | 7 | `CalendarEventsReadService.prepare`, `EventsService.query`, `EventsQueryService.compile`, `QueryPathsService.rowsOf`, `CalendarEventsReadService.buildEventPages`, `CalendarEventsReadService.map(…)`, `CalendarEventsReadService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:199` |
| `SkyfieldSkyService.build` | 7 | `SkyfieldInputService.selectConstellations`, `SkyfieldBodiesService.compute`, `SkyfieldEclipticService.build`, `SkyfieldWheelService.build`, `SkyfieldSkyService.filter(…)`, `SkyfieldSiderealTimeService.localDegrees`, `SkyfieldSkyService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sky/skyfield-sky.service.ts:43` |
| `AttributeRowsService.toRows` | 6 | `AttributeRowsService.listFields`, `AttributeRowsService.toDerivedRows`, `AttributeRowsService.map(…)`, `AttributeRowsService.rank`, `AttributeRowsService.toFieldRows`, `AttributeRowsService.toValueRows` | `projects/caelundas/caelundas-api/src/modules/attributes/modules/attribute-rows/attribute-rows.service.ts:248` |
| `EventFilterMapService.compileWeekday` | 6 | `EventFilterMapService.refuseOperator`, `EventFilterMapService.some(…)`, `EventFilterMapService.compileTimeKeys`, `EventFilterValuesService.readIntegers`, `EventFilterMapService.refuse`, `EventFilterMapService.map(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-map/event-filter-map.service.ts:284` |
| `CatalogBuilderService.buildCatalog` | 6 | `CatalogBuilderService.map(…)`, `CatalogBuilderService.buildMetrics`, `CatalogBuilderService.groupChildren`, `CatalogBuilderService.map(…)`, `CatalogBuilderService.map(…)`, `CatalogBuilderService.checkReferences` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:283` |
| `EventsQueryService.compileLinkColumns` | 6 | `EventsQueryService.map(…)`, `SortingService.placesOf`, `EventsQueryService.some(…)`, `MeasureSqlService.compileProgressive`, `EventsQueryService.map(…)`, `EventsQueryService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/events-query.service.ts:135` |
| `EventsQueryService.compileMeasured` | 6 | `EventsQueryService.compileSpanned`, `EventsQueryService.compileGrouping`, `EventsQueryService.map(…)`, `MeasureSqlService.compile`, `EventsQueryService.map(…)`, `EventsQueryService.compileMetrics` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/events-query.service.ts:166` |
| `CalendarAttributesService.read` | 6 | `MeasuresService.getCatalog`, `CalendarEventsInputService.readFiltering`, `EventsService.countAttributes`, `AttributesService.toRows`, `CalendarAttributesService.map(…)`, `MeasuresService.describeCatalog` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-attributes/calendar-attributes.service.ts:38` |
| `SkyfieldWheelService.build` | 6 | `SkyfieldWheelService.find(…)`, `SkyfieldEclipticService.buildArc`, `SkyfieldWheelService.from(…)`, `SkyfieldWheelService.buildSeasonLabels`, `SkyfieldWheelService.map(…)`, `SkyfieldWheelService.buildDivisions` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sky/modules/skyfield-wheel/skyfield-wheel.service.ts:83` |
| `AttributesService.indexFields` | 5 | `AttributesService.map(…)`, `AttributesService.toNode`, `AttributesService.toPath`, `AttributesService.map(…)`, `AttributesService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/attributes/attributes.service.ts:98` |
| `AttributesService.readAttributes` | 5 | `GraphRepository.findConnectedComponents`, `AttributesService.flatMap(…)`, `AttributesService.flatMap(…)`, `AttributesService.toSorted(…)`, `AttributesService.map(…)` | `projects/caelundas/caelundas-api/src/modules/attributes/attributes.service.ts:162` |
| `EventFilterMapService.compileHour` | 5 | `EventFilterMapService.areNumbers`, `EventFilterMapService.compileTimeKeys`, `EventFilterMapService.refuseOperator`, `EventFilterMapService.refuse`, `EventFilterMapService.compileStored` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-map/event-filter-map.service.ts:158` |
| `FilteringService.readDates` | 5 | `FilteringService.listTopConditions`, `FilteringService.readDays`, `FilteringService.flatMap(…)`, `FilteringService.map(…)`, `FilteringService.coverDays` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:134` |
| `MeasureSqlService.compile` | 5 | `MeasureSqlService.compileCarried`, `MeasureSqlService.compileMeasures`, `MeasureSqlService.compileValues`, `MeasureSqlService.map(…)`, `MeasureSqlService.toSelect` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-sql/measure-sql.service.ts:232` |
| `EventPageService.compile` | 5 | `EventsBinder.constructor`, `EventPageService.sortedBy`, `EventPageService.flatMap(…)`, `EventPageService.build(…)`, `FilteringService.build` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/event-page/event-page.service.ts:67` |
| `EventsQueryService.compileGrouping` | 5 | `GroupingMapService.mapOf`, `EventsQueryService.map(…)`, `EventsSpanService.compileInstants`, `EventsQueryService.map(…)`, `EventsQueryService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/events-query.service.ts:84` |
| `CalendarEventsReadService.buildEventPages` | 5 | `CalendarEventsReadService.map(…)`, `EventsService.findRecords`, `CalendarEventsReadService.flatMap(…)`, `CalendarEventsReadService.map(…)`, `CalendarEventsReadService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:61` |
| `SkyfieldCatalogService.onModuleInit` | 5 | `SkyfieldCatalogService.serveStars`, `SkyfieldCatalogService.map(…)`, `SkyfieldCatalogService.map(…)`, `SkyfieldCatalogService.filter(…)`, `SkyfieldCatalogService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/skyfield-catalog.service.ts:127` |
| `AttributeRowsService.listFields` | 4 | `AttributeRowsService.map(…)`, `AttributeRowsService.rank`, `AttributeRowsService.toNodes`, `AttributeRowsService.findIndex(…)` | `projects/caelundas/caelundas-api/src/modules/attributes/modules/attribute-rows/attribute-rows.service.ts:50` |
| `AttributeRowsService.map(…)` | 4 | `AttributeRowsService.some(…)`, `AttributeRowsService.toRow`, `AttributeRowsService.toOperators`, `AttributeRowsService.toRequiredFacts` | `projects/caelundas/caelundas-api/src/modules/attributes/modules/attribute-rows/attribute-rows.service.ts:100` |
| `EventFilterTimeKeysService.parsePeriodRange` | 4 | `EventFilterTimeKeysService.parseYearsRange`, `EventFilterTimeKeysService.parseMonthRange`, `EventFilterTimeKeysService.readValidDay`, `EventFilterTimeKeysService.parseWeekRange` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-time-keys/event-filter-time-keys.service.ts:71` |
| `EventFilterTimeKeysService.parseTimeKey` | 4 | `EventFilterTimeKeysService.splitTimeKey`, `EventFilterTimeKeysService.find(…)`, `EventFilterTimeKeysService.parsePeriodRange`, `EventFilterTimeKeysService.parseScalarTimeKey` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-time-keys/event-filter-time-keys.service.ts:172` |
| `EventFilterMapService.compileDate` | 4 | `EventFilterMapService.refuseOperator`, `EventFilterValuesService.areCalendarDays`, `EventFilterMapService.refuse`, `EventsBinder.bind` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-map/event-filter-map.service.ts:99` |
| `EventFilterMapService.map(…)` | 4 | `EventFilterTimeKeysService.isTimePeriod`, `EventFilterTimeKeysService.parseTimeKey`, `EventFilterMapService.refuse`, `EventsBinder.bind` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-map/event-filter-map.service.ts:257` |
| `CatalogBuilderService.buildMetrics` | 4 | `CatalogBuilderService.map(…)`, `CatalogBuilderService.checkSlug`, `CatalogBuilderService.buildNode`, `CatalogBuilderService.toUnit` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:78` |
| `MeasuresService.describeCatalog` | 4 | `MeasuresService.orderMetrics`, `MeasuresService.map(…)`, `MeasuresService.collectMeasures`, `MeasuresService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:186` |
| `MeasureSqlService.compileMeasures` | 4 | `MeasureSqlService.compileCovered`, `MeasureSqlService.toJoined`, `MeasureSqlService.compileAggregate`, `MeasureSqlService.toEmptied` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-sql/measure-sql.service.ts:126` |
| `SortingService.resolve` | 4 | `SortingService.find(…)`, `SortingService.map(…)`, `MeasuresService.resolveMetrics`, `SortingService.refuse` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:45` |
| `GroupOrderService.compile` | 4 | `GroupOrderService.map(…)`, `GroupOrderService.flatMap(…)`, `GroupOrderService.some(…)`, `GroupOrderService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/group-order/group-order.service.ts:247` |
| `EventsQueryService.compileSorting` | 4 | `GroupOrderService.compile`, `EventsQueryService.map(…)`, `EventsQueryService.map(…)`, `EventsQueryService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/events-query.service.ts:245` |
| `EventsService.toRecord` | 4 | `EventsService.toDate`, `EventsService.map(…)`, `EventsService.toSorted(…)`, `EventsService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:79` |
| `CalendarEventsInputService.toSelection` | 4 | `CalendarEventsInputService.splitNames`, `SelectionService.sanitize`, `CalendarEventsInputService.find(…)`, `MeasuresService.resolveMetrics` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:287` |
| `SkyfieldCatalogService.summarize` | 4 | `SkyfieldCatalogService.map(…)`, `SkyfieldCatalogService.filter(…)`, `SkyfieldCatalogService.flatMap(…)`, `SkyfieldCatalogService.serveStars` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/skyfield-catalog.service.ts:65` |
| `AttributeRowsService.toRequiredFacts` | 3 | `AttributeRowsService.filter(…)`, `AttributeRowsService.map(…)`, `AttributeRowsService.toValues` | `projects/caelundas/caelundas-api/src/modules/attributes/modules/attribute-rows/attribute-rows.service.ts:164` |
| `EventFilterMapService.attributeOf` | 3 | `EventFilterMapService.flatMap(…)`, `EventFilterMapService.flatMap(…)`, `EventFilterMapService.map(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-map/event-filter-map.service.ts:63` |
| `EventFilterMapService.compileOpenEdge` | 3 | `EventFilterMapService.filter(…)`, `EventFilterTimeKeysService.isTimePeriod`, `EventFilterMapService.compileField` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-map/event-filter-map.service.ts:192` |
| `EventFilterMapService.compileText` | 3 | `EventFilterMapService.refuseOperator`, `EventFilterMapService.refuse`, `EventsBinder.bind` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-map/event-filter-map.service.ts:230` |
| `FilteringService.coverDays` | 3 | `FilteringService.filter(…)`, `FilteringService.map(…)`, `FilteringService.map(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:43` |
| `MeasuresService.orderMetrics` | 3 | `MeasuresService.flatMap(…)`, `MeasuresService.toSorted(…)`, `MeasuresService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:225` |
| `MeasuresService.resolveMetrics` | 3 | `MeasuresService.map(…)`, `MeasuresService.map(…)`, `MeasuresService.orderMetrics` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:237` |
| `MeasureSqlService.compileCarried` | 3 | `MeasureSqlService.compileColumns`, `MeasureSqlService.map(…)`, `MeasureSqlService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-sql/measure-sql.service.ts:67` |
| `MeasureSqlService.compileCovered` | 3 | `MeasureSqlService.map(…)`, `toNamedSql`, `MeasureSqlService.toJoined` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-sql/measure-sql.service.ts:102` |
| `MeasureSqlService.toSelect` | 3 | `MeasureSqlService.map(…)`, `MeasureSqlService.map(…)`, `MeasureSqlService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-sql/measure-sql.service.ts:200` |
| `GroupingMapService.toTimeKey` | 3 | `GroupingMapService.find(…)`, `GroupingMapService.find(…)`, `GroupingMapService.keyOf` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-map/grouping-map.service.ts:70` |
| `GroupingMapService.read` | 3 | `GroupingMapService.find(…)`, `GroupingMapService.toTimeKey`, `GroupingMapService.toLinked` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-map/grouping-map.service.ts:104` |
| `SortingService.sanitize` | 3 | `SortingService.flatMap(…)`, `SortingService.some(…)`, `AttributesService.findBlocked` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:106` |
| `toEventPaging` | 3 | `map(…)`, `QuerySqlBinder.bind`, `toClampedOffsetSql` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/event-page/event-page.constants.ts:39` |
| `GroupingService.formatDerivedKey` | 3 | `GroupingService.splitKey`, `GroupingService.formatDatePeriod`, `GroupingService.formatHour` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:170` |
| `GroupingService.sanitize` | 3 | `AttributesService.findBlocked`, `GroupingService.map(…)`, `GroupingService.sanitizeFacets` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:225` |
| `EventsQueryService.compileGroups` | 3 | `EventsQueryService.compileMeasured`, `EventsQueryService.compileSorting`, `EventsQueryService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/events-query.service.ts:115` |
| `EventsQueryService.compileSpanned` | 3 | `EventsQueryService.some(…)`, `EventsSpanService.compileDays`, `EventsSpanService.compileSpan` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/events-query.service.ts:285` |
| `EventsService.countAttributes` | 3 | `EventsService.query`, `EventsQueryService.compileAttributeCounts`, `EventsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:128` |
| `EventsService.findRecords` | 3 | `EventsService.groupAttributeLinks`, `EventsService.map(…)`, `EventsService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:150` |
| `CalendarEventsRootsService.expandFiltering` | 3 | `CalendarEventsRootsService.flatMap(…)`, `CalendarEventsRootsService.map(…)`, `QueryRootsService.expandRootFilters` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-roots/calendar-events-roots.service.ts:35` |
| `CalendarEventsRootsService.expandGrouping` | 3 | `CalendarEventsRootsService.filter(…)`, `CalendarEventsRootsService.map(…)`, `CalendarEventsRootsService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-roots/calendar-events-roots.service.ts:59` |
| `CalendarEventsRootsService.expandQuery` | 3 | `CalendarEventsRootsService.expandFiltering`, `CalendarEventsRootsService.expandGrouping`, `CalendarEventsRootsService.expandSorting` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-roots/calendar-events-roots.service.ts:96` |
| `CalendarEventsInputService.readPaths` | 3 | `CalendarEventsInputService.map(…)`, `CalendarEventsInputService.map(…)`, `QueryPathsService.firstOf` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:77` |
| `CalendarEventsInputService.readQuery` | 3 | `AttributesService.toRows`, `CalendarEventsRootsService.expandQuery`, `CalendarEventsInputService.validate` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:90` |
| `CalendarEventsInputService.toGrouping` | 3 | `CalendarEventsInputService.map(…)`, `GroupingService.parse`, `GroupingService.sanitize` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:273` |
| `CalendarEventsReadService.map(…)` | 3 | `SelectionService.apply`, `CalendarEventsReadService.flatMap(…)`, `PaginationService.place` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:80` |
| `CalendarEventsReadService.prepare` | 3 | `CalendarEventsReadService.loadContext`, `CalendarEventsInputService.parse`, `CalendarEventsReadService.toQuery` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:136` |
| `SkyfieldBodiesService.computeCoordinates` | 3 | `SkyfieldBodiesService.computeOpposite`, `SkyfieldBodiesService.computeLunarApsis`, `SkyfieldBodiesService.normalizeDegrees` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-bodies/skyfield-bodies.service.ts:62` |
| `SkyfieldBodiesService.compute` | 3 | `SkyfieldBodiesService.filter(…)`, `SkyfieldBodiesService.toJulianDay`, `SkyfieldBodiesService.toPlacement` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-bodies/skyfield-bodies.service.ts:254` |
| `SkyfieldLinesService.traceSegment` | 3 | `SkyfieldLinesService.toVector`, `SkyfieldLinesService.countSteps`, `SkyfieldLinesService.from(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/modules/skyfield-lines/skyfield-lines.service.ts:126` |
| `SkyfieldInputService.createInputSchema` | 3 | `SkyfieldInputService.slugList`, `SkyfieldInputService.transform(…)`, `SkyfieldInputService.default(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:27` |
| `AttributeRowsService.toDerivedRows` | 2 | `AttributeRowsService.map(…)`, `AttributeRowsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/attributes/modules/attribute-rows/attribute-rows.service.ts:64` |
| `AttributeRowsService.toOperators` | 2 | `AttributeRowsService.toValues`, `AttributeRowsService.some(…)` | `projects/caelundas/caelundas-api/src/modules/attributes/modules/attribute-rows/attribute-rows.service.ts:146` |
| `AttributeRowsService.flatMap(…)` | 2 | `AttributeRowsService.map(…)`, `AttributeRowsService.toValues` | `projects/caelundas/caelundas-api/src/modules/attributes/modules/attribute-rows/attribute-rows.service.ts:207` |
| `AttributesService.constructor` | 2 | `AttributesService.keep(…)`, `AnalyticalAnswersService.keep` | `projects/caelundas/caelundas-api/src/modules/attributes/attributes.service.ts:36` |
| `EventFilterMapService.compileTimeKeys` | 2 | `EventFilterMapService.refuseOperator`, `EventFilterMapService.map(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-map/event-filter-map.service.ts:249` |
| `EventFilterMapService.isTimeKey` | 2 | `EventFilterTimeKeysService.isTimePeriod`, `EventFilterTimeKeysService.parseTimeKey` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-map/event-filter-map.service.ts:321` |
| `FilteringService.compile` | 2 | `FilteringService.build(…)`, `FilteringService.build` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:120` |
| `FilteringService.map(…)` | 2 | `FilteringService.readKeys`, `FilteringService.map(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:149` |
| `CatalogBuilderService.buildMeasure` | 2 | `CatalogBuilderService.checkSlug`, `CatalogBuilderService.toUnit` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:41` |
| `CatalogBuilderService.buildNode` | 2 | `CatalogBuilderService.lookup`, `CatalogBuilderService.buildOperator` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:112` |
| `CatalogBuilderService.buildOperator` | 2 | `CatalogBuilderService.isOperator`, `CatalogBuilderService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:140` |
| `MeasuresService.load` | 2 | `MeasuresService.buildCatalog`, `CatalogBuilderService.flattenExpressionTrees` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:60` |
| `MeasuresService.buildCatalog` | 2 | `CatalogBuilderService.buildCatalog`, `MeasuresService.deriveMetrics` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:88` |
| `MeasuresService.collectMeasures` | 2 | `MeasuresService.map(…)`, `MeasuresService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:97` |
| `MeasuresService.describe` | 2 | `MeasuresService.describeCatalog`, `MeasuresService.getCatalog` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:181` |
| `MeasuresService.getCatalog` | 2 | `MeasuresService.catch(…)`, `MeasuresService.load` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:214` |
| `MeasureSqlService.flatMap(…)` | 2 | `MeasureSqlService.toJoined`, `MeasureSqlService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-sql/measure-sql.service.ts:158` |
| `GroupingMapService.toLinked` | 2 | `GroupingMapService.filter(…)`, `GroupingMapService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-map/grouping-map.service.ts:50` |
| `EventPageService.sortedBy` | 2 | `SortingService.placesOf`, `EventPageService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/event-page/event-page.service.ts:44` |
| `EventsSpanService.compileInstants` | 2 | `EventsSpanService.toEpoch`, `toMinutesSql` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/events-span/events-span.service.ts:60` |
| `GroupOrderService.compileFacet` | 2 | `GroupOrderService.flatMap(…)`, `GroupOrderService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/group-order/group-order.service.ts:52` |
| `GroupOrderService.names` | 2 | `toCaseSql`, `GroupOrderService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/group-order/group-order.service.ts:102` |
| `GroupOrderService.numbered` | 2 | `toCaseSql`, `toPartSql` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/group-order/group-order.service.ts:123` |
| `GroupOrderService.toHeading` | 2 | `toCaseSql`, `GroupOrderService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/group-order/group-order.service.ts:202` |
| `GroupOrderService.toPlaces` | 2 | `GroupOrderService.toSorted(…)`, `NaturalOrderService.compareNaturalPaths` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/group-order/group-order.service.ts:222` |
| `GroupOrderService.flatMap(…)` | 2 | `GroupOrderService.map(…)`, `GroupOrderService.compileFacet` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/group-order/group-order.service.ts:251` |
| `EventsQueryService.compileFiltering` | 2 | `FilteringService.compile`, `QuerySqlBinder.joins` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/events-query.service.ts:65` |
| `EventsQueryService.map(…)` | 2 | `EventsQueryService.compileExpression(…)`, `MeasuresService.compileExpression` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/events-query.service.ts:215` |
| `EventsQueryService.listMetrics` | 2 | `EventsQueryService.flatMap(…)`, `EventsQueryService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/events-query.service.ts:336` |
| `EventsQueryService.compileAttributeCounts` | 2 | `EventsBinder.constructor`, `EventsQueryService.compileFiltering` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/events-query.service.ts:391` |
| `SelectionService.resolveAttributePaths` | 2 | `AttributesService.findBlocked`, `SelectionService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/selection/selection.service.ts:56` |
| `SelectionService.sanitize` | 2 | `SelectionService.parseColumns`, `SelectionService.resolveAttributePaths` | `projects/caelundas/caelundas-api/src/modules/events/modules/selection/selection.service.ts:130` |
| `CalendarEventsRootsService.flatMap(…)` | 2 | `QueryRootsService.expandRoots`, `CalendarEventsRootsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-roots/calendar-events-roots.service.ts:73` |
| `CalendarEventsRootsService.expandSorting` | 2 | `CalendarEventsRootsService.filter(…)`, `QueryRootsService.expandRoots` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-roots/calendar-events-roots.service.ts:111` |
| `CalendarEventsInputService.readFiltering` | 2 | `CalendarEventsInputService.readQuery`, `FilteringService.readDates` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:259` |
| `CalendarEventsReadService.buildGroupPage` | 2 | `CalendarEventsReadService.map(…)`, `PaginationService.place` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:91` |
| `CalendarEventsReadService.map(…)` | 2 | `CalendarEventsReadService.map(…)`, `CalendarEventsReadService.toValues` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:103` |
| `CalendarEventsResolver.calendarEvents` | 2 | `QueryPathsService.firstOf`, `CalendarEventsReadService.read` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/calendar-events.resolver.ts:32` |
| `CalendarEventsResolver.calendarEventsByPath` | 2 | `CalendarEventsReadService.read`, `QueryPathsService.queriesOf` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/calendar-events.resolver.ts:56` |
| `SkyfieldBodiesService.computeLunarApsis` | 2 | `SkyfieldBodiesService.normalizeDegrees`, `SkyfieldBodiesService.eclipticToEquatorial` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-bodies/skyfield-bodies.service.ts:106` |
| `SkyfieldBodiesService.computeOpposite` | 2 | `SkyfieldBodiesService.computeCoordinates`, `SkyfieldBodiesService.normalizeDegrees` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-bodies/skyfield-bodies.service.ts:139` |
| `SkyfieldColorsService.colorFromIndex` | 2 | `SkyfieldColorsService.find(…)`, `SkyfieldColorsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/modules/skyfield-colors/skyfield-colors.service.ts:30` |
| `SkyfieldLinesService.flatMap(…)` | 2 | `SkyfieldLinesService.roundSkyPoint`, `SkyfieldLinesService.stepEdge` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/modules/skyfield-lines/skyfield-lines.service.ts:114` |
| `SkyfieldCatalogService.serveStars` | 2 | `SkyfieldCatalogService.toSorted(…)`, `SkyfieldCatalogService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/skyfield-catalog.service.ts:48` |
| `SkyfieldInputService.selectConstellations` | 2 | `SkyfieldInputService.map(…)`, `SkyfieldInputService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:87` |
| `SkyfieldEclipticService.buildSubdivisions` | 2 | `SkyfieldEclipticService.map(…)`, `SkyfieldEclipticService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sky/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:57` |
| `SkyfieldEclipticService.flatMap(…)` | 2 | `SkyfieldEclipticService.map(…)`, `SkyfieldEclipticService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sky/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:63` |
| `SkyfieldEclipticService.buildDivision` | 2 | `SkyfieldEclipticService.buildMeridian`, `SkyfieldEclipticService.buildTick` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sky/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:149` |
| `SkyfieldWheelService.buildDivisions` | 2 | `SkyfieldWheelService.map(…)`, `SkyfieldWheelService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sky/modules/skyfield-wheel/skyfield-wheel.service.ts:36` |
| `SkyfieldWheelService.map(…)` | 2 | `SkyfieldEclipticService.toPoint`, `SkyfieldEclipticService.buildDivision` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sky/modules/skyfield-wheel/skyfield-wheel.service.ts:42` |
| `SkyfieldSkyService.findSkyfield` | 2 | `SkyfieldInputService.parse`, `SkyfieldSkyService.build` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sky/skyfield-sky.service.ts:92` |
| `toTimeRow` | 1 | `map(…)` | `projects/caelundas/caelundas-api/src/modules/attributes/modules/attribute-rows/attribute-rows.utilities.ts:9` |
| `AttributeRowsService.map(…)` | 1 | `AttributeRowsService.toDerived` | `projects/caelundas/caelundas-api/src/modules/attributes/modules/attribute-rows/attribute-rows.service.ts:84` |
| `AttributeRowsService.map(…)` | 1 | `AttributeRowsService.toDerived` | `projects/caelundas/caelundas-api/src/modules/attributes/modules/attribute-rows/attribute-rows.service.ts:87` |
| `AttributeRowsService.toFieldRows` | 1 | `AttributeRowsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/attributes/modules/attribute-rows/attribute-rows.service.ts:94` |
| `AttributeRowsService.toNodes` | 1 | `AttributeRowsService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/attributes/modules/attribute-rows/attribute-rows.service.ts:135` |
| `AttributeRowsService.toValueRows` | 1 | `AttributeRowsService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/attributes/modules/attribute-rows/attribute-rows.service.ts:203` |
| `AttributeRowsService.map(…)` | 1 | `AttributeRowsService.toRow` | `projects/caelundas/caelundas-api/src/modules/attributes/modules/attribute-rows/attribute-rows.service.ts:208` |
| `AttributeRowsService.toValues` | 1 | `AttributeRowsService.toNodes` | `projects/caelundas/caelundas-api/src/modules/attributes/modules/attribute-rows/attribute-rows.service.ts:227` |
| `AttributeRowsService.rank` | 1 | `AttributeRowsService.toSorted(…)` | `projects/caelundas/caelundas-api/src/modules/attributes/modules/attribute-rows/attribute-rows.service.ts:235` |
| `AttributeRowsService.map(…)` | 1 | `AttributeRowsService.toRow` | `projects/caelundas/caelundas-api/src/modules/attributes/modules/attribute-rows/attribute-rows.service.ts:253` |
| `AttributesService.keep(…)` | 1 | `AttributesService.build` | `projects/caelundas/caelundas-api/src/modules/attributes/attributes.service.ts:45` |
| `AttributesService.map(…)` | 1 | `AttributesService.toNode` | `projects/caelundas/caelundas-api/src/modules/attributes/attributes.service.ts:126` |
| `AttributesService.labelRepeats` | 1 | `AttributesService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/attributes/attributes.service.ts:134` |
| `AttributesService.toSorted(…)` | 1 | `NaturalOrderService.compareRanked` | `projects/caelundas/caelundas-api/src/modules/attributes/attributes.service.ts:171` |
| `AttributesService.toNode` | 1 | `toExternalKey` | `projects/caelundas/caelundas-api/src/modules/attributes/attributes.service.ts:183` |
| `AttributesService.toPath` | 1 | `toExternalKey` | `projects/caelundas/caelundas-api/src/modules/attributes/attributes.service.ts:206` |
| `AttributesService.toRows` | 1 | `AttributeRowsService.toRows` | `projects/caelundas/caelundas-api/src/modules/attributes/attributes.service.ts:247` |
| `toDurationSql` | 1 | `toMinutesSql` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.constants.ts:79` |
| `EventFilterValuesService.areCalendarDays` | 1 | `EventFilterValuesService.every(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-values/event-filter-values.service.ts:33` |
| `EventFilterValuesService.every(…)` | 1 | `EventFilterValuesService.readDay` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-values/event-filter-values.service.ts:34` |
| `EventFilterValuesService.readIntegers` | 1 | `EventFilterValuesService.readInteger` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-values/event-filter-values.service.ts:54` |
| `EventFilterTimeKeysService.parseMonthRange` | 1 | `EventFilterTimeKeysService.readValidDay` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-time-keys/event-filter-time-keys.service.ts:53` |
| `EventFilterTimeKeysService.parseScalarTimeKey` | 1 | `EventFilterTimeKeysService.parseHourKey` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-time-keys/event-filter-time-keys.service.ts:94` |
| `EventFilterTimeKeysService.parseWeekRange` | 1 | `EventFilterTimeKeysService.readWeekday` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-time-keys/event-filter-time-keys.service.ts:109` |
| `EventFilterTimeKeysService.parseYearsRange` | 1 | `EventFilterTimeKeysService.readValidDay` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-time-keys/event-filter-time-keys.service.ts:124` |
| `EventFilterTimeKeysService.readValidDay` | 1 | `EventFilterValuesService.readDay` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-time-keys/event-filter-time-keys.service.ts:136` |
| `EventFilterTimeKeysService.readDateRange` | 1 | `EventFilterTimeKeysService.parseTimeKey` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-time-keys/event-filter-time-keys.service.ts:193` |
| `EventsBinder.bind` | 1 | `QuerySqlBinder.bind` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/events-binder/events-binder.entities.ts:55` |
| `EventFilterMapService.areNumbers` | 1 | `EventFilterMapService.every(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-map/event-filter-map.service.ts:58` |
| `EventFilterMapService.compileStored` | 1 | `QuerySqlFilteringService.compileFilter` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-map/event-filter-map.service.ts:217` |
| `EventFilterMapService.some(…)` | 1 | `EventFilterMapService.isTimeKey` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-map/event-filter-map.service.ts:299` |
| `EventFilterMapService.map(…)` | 1 | `EventsBinder.bind` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-map/event-filter-map.service.ts:313` |
| `EventFilterMapService.read` | 1 | `EventFilterMapService.attributeOf` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-map/event-filter-map.service.ts:354` |
| `EventFilterMapService.filter` | 1 | `EventFilterMapService.compileOpenEdge` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-map/event-filter-map.service.ts:357` |
| `FilteringService.listTopConditions` | 1 | `FilteringService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:58` |
| `FilteringService.readDays` | 1 | `EventFilterValuesService.areCalendarDays` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:71` |
| `FilteringService.readKeys` | 1 | `EventFilterTimeKeysService.readDateRange` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:87` |
| `FilteringService.build` | 1 | `EventFilterMapService.mapOf` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:102` |
| `FilteringService.build(…)` | 1 | `QuerySqlFilteringService.compileKept` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:125` |
| `CatalogBuilderService.map(…)` | 1 | `CatalogBuilderService.buildNode` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:148` |
| `CatalogBuilderService.checkReferences` | 1 | `CatalogBuilderService.visit` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:165` |
| `CatalogBuilderService.groupChildren` | 1 | `CatalogBuilderService.sort(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:185` |
| `CatalogBuilderService.toUnit` | 1 | `CatalogBuilderService.find(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:238` |
| `CatalogBuilderService.map(…)` | 1 | `CatalogBuilderService.buildMeasure` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:285` |
| `MeasuresService.deriveMetrics` | 1 | `MeasuresService.deriveAdditive` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:53` |
| `MeasuresService.compileExpression` | 1 | `MeasuresService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:129` |
| `MeasuresService.map(…)` | 1 | `MeasuresService.compileExpression` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:150` |
| `MeasuresService.map(…)` | 1 | `MeasuresService.toMeasureEntity` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:206` |
| `map(…)` | 1 | `filter(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.constants.ts:80` |
| `MeasureSqlService.compileAggregate` | 1 | `MeasureSqlService.only` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-sql/measure-sql.service.ts:36` |
| `MeasureSqlService.compileColumns` | 1 | `MeasureSqlService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-sql/measure-sql.service.ts:84` |
| `MeasureSqlService.map(…)` | 1 | `MeasureSqlService.value` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-sql/measure-sql.service.ts:85` |
| `MeasureSqlService.compileValues` | 1 | `MeasureSqlService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-sql/measure-sql.service.ts:157` |
| `MeasureSqlService.map(…)` | 1 | `EventsBinder.bind` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-sql/measure-sql.service.ts:171` |
| `MeasureSqlService.compileProgressive` | 1 | `QuerySqlBinder.holds` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-sql/measure-sql.service.ts:248` |
| `SortingService.placesOf` | 1 | `SortingService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:84` |
| `SortingService.flatMap(…)` | 1 | `SortingService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:89` |
| `SortingService.flatMap(…)` | 1 | `SortingService.resolve` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:115` |
| `EventPageService.build(…)` | 1 | `QuerySqlPaginationService.compilePage` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/event-page/event-page.service.ts:90` |
| `EventsSpanService.toZonedStart` | 1 | `EventsSpanService.toEpoch` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/events-span/events-span.service.ts:31` |
| `EventsSpanService.compileDays` | 1 | `EventsSpanService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/events-span/events-span.service.ts:41` |
| `EventsSpanService.map(…)` | 1 | `EventsBinder.bind` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/events-span/events-span.service.ts:54` |
| `EventsSpanService.compileSpan` | 1 | `EventsSpanService.toZonedStart` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/events-span/events-span.service.ts:65` |
| `GroupingService.formatDatePeriod` | 1 | `GroupingService.writeDay` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:40` |
| `GroupingService.resolveFacet` | 1 | `GroupingService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:98` |
| `GroupingService.describe` | 1 | `GroupingService.formatDerivedKey` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:144` |
| `GroupingService.keepFacet` | 1 | `GroupingService.rejectBlocked` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:196` |
| `GroupingService.map(…)` | 1 | `GroupingService.resolveFacet` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:234` |
| `GroupingService.sanitizeFacets` | 1 | `GroupingService.keepFacet` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:244` |
| `toBodySql` | 1 | `toEdgelessSql` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/group-order/group-order.constants.ts:22` |
| `toNumberSql` | 1 | `toPartSql` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/group-order/group-order.constants.ts:33` |
| `toCaseSql` | 1 | `map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/group-order/group-order.constants.ts:37` |
| `GroupOrderService.flatMap(…)` | 1 | `GroupOrderService.compileLabel` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/group-order/group-order.service.ts:62` |
| `GroupOrderService.flatMap(…)` | 1 | `GroupOrderService.toHeading` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/group-order/group-order.service.ts:66` |
| `GroupOrderService.map(…)` | 1 | `GroupOrderService.place` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/group-order/group-order.service.ts:108` |
| `GroupOrderService.listHeadings` | 1 | `GroupOrderService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/group-order/group-order.service.ts:150` |
| `GroupOrderService.flatMap(…)` | 1 | `GroupingService.describe` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/group-order/group-order.service.ts:154` |
| `GroupOrderService.listMonths` | 1 | `GroupOrderService.from(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/group-order/group-order.service.ts:164` |
| `GroupOrderService.from(…)` | 1 | `GroupingService.formatDerivedKey` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/group-order/group-order.service.ts:165` |
| `GroupOrderService.toSorted(…)` | 1 | `NaturalOrderService.compareNaturalPaths` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/group-order/group-order.service.ts:227` |
| `GroupOrderService.map(…)` | 1 | `GroupOrderService.placeHeadings` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/group-order/group-order.service.ts:249` |
| `GroupOrderService.map(…)` | 1 | `toBodySql` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/modules/group-order/group-order.service.ts:260` |
| `EventsQueryService.map(…)` | 1 | `QuerySqlGroupingService.compileHeadingJoin` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/events-query.service.ts:91` |
| `EventsQueryService.map(…)` | 1 | `EventsQueryService.compilePagination` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/events-query.service.ts:124` |
| `EventsQueryService.map(…)` | 1 | `QuerySqlBinder.least` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/events-query.service.ts:154` |
| `EventsQueryService.compileMetrics` | 1 | `EventsQueryService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/events-query.service.ts:210` |
| `EventsQueryService.compilePagination` | 1 | `toClampedOffsetSql` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/events-query.service.ts:230` |
| `EventsQueryService.compileWholes` | 1 | `EventsQueryService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/events-query.service.ts:319` |
| `EventsQueryService.map(…)` | 1 | `EventsQueryService.compileMeasured` | `projects/caelundas/caelundas-api/src/modules/events/modules/events-query/events-query.service.ts:323` |
| `EventsService.toSorted(…)` | 1 | `NaturalOrderService.compareText` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:94` |
| `EventsService.flatMap(…)` | 1 | `EventsService.toRecord` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:167` |
| `EventsService.query` | 1 | `AnalyticalIngestService.query` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:179` |
| `SelectionService.apply` | 1 | `SelectionService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/selection/selection.service.ts:92` |
| `SelectionService.map(…)` | 1 | `SelectionService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/selection/selection.service.ts:102` |
| `SelectionService.filter(…)` | 1 | `SelectionService.some(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/selection/selection.service.ts:106` |
| `CalendarEventsRootsService.flatMap(…)` | 1 | `CalendarEventsRootsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-roots/calendar-events-roots.service.ts:42` |
| `CalendarEventsInputService.map(…)` | 1 | `CalendarEventsInputService.readQuery` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:81` |
| `CalendarEventsInputService.map(…)` | 1 | `CalendarEventsInputService.toPath` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:84` |
| `CalendarEventsInputService.toFieldFacet` | 1 | `CalendarEventsInputService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:132` |
| `CalendarEventsInputService.toGroupFacet` | 1 | `CalendarEventsInputService.toFieldFacet` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:156` |
| `CalendarEventsInputService.toOpenGrouping` | 1 | `CalendarEventsInputService.toGrouping` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:174` |
| `CalendarEventsInputService.toPath` | 1 | `CalendarEventsInputService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:184` |
| `CalendarEventsInputService.validate` | 1 | `CalendarEventsInputService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:199` |
| `CalendarEventsInputService.map(…)` | 1 | `CalendarEventsInputService.toGroupFacet` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:279` |
| `CalendarEventsReadService.map(…)` | 1 | `CalendarEventsReadService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:70` |
| `CalendarEventsReadService.map(…)` | 1 | `GroupingService.describe` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:104` |
| `CalendarEventsReadService.loadContext` | 1 | `MeasuresService.getCatalog` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:123` |
| `CalendarEventsReadService.toValues` | 1 | `CalendarEventsReadService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:175` |
| `CalendarEventsReadService.map(…)` | 1 | `CalendarEventsReadService.buildGroupPage` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:220` |
| `CalendarAttributesResolver.attributes` | 1 | `CalendarAttributesService.read` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-attributes/calendar-attributes.resolver.ts:26` |
| `HealthResolver.health` | 1 | `HealthService.isHealthy` | `projects/caelundas/caelundas-api/src/modules/health/health.resolver.ts:19` |
| `MetricsResolver.metrics` | 1 | `MeasuresService.describe` | `projects/caelundas/caelundas-api/src/modules/metrics/metrics.resolver.ts:22` |
| `SkyfieldBodiesService.constructor` | 1 | `SkyfieldBodiesService.initializeEphemeris` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-bodies/skyfield-bodies.service.ts:29` |
| `SkyfieldBodiesService.eclipticToEquatorial` | 1 | `SkyfieldBodiesService.normalizeDegrees` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-bodies/skyfield-bodies.service.ts:165` |
| `SkyfieldBodiesService.toPlacement` | 1 | `SkyfieldBodiesService.computeCoordinates` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-bodies/skyfield-bodies.service.ts:221` |
| `SkyfieldLinesService.stepEdge` | 1 | `SkyfieldLinesService.from(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/modules/skyfield-lines/skyfield-lines.service.ts:48` |
| `SkyfieldLinesService.from(…)` | 1 | `SkyfieldLinesService.roundSkyPoint` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/modules/skyfield-lines/skyfield-lines.service.ts:58` |
| `SkyfieldLinesService.toSkyPoint` | 1 | `SkyfieldLinesService.roundSkyPoint` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/modules/skyfield-lines/skyfield-lines.service.ts:71` |
| `SkyfieldLinesService.traceBorder` | 1 | `SkyfieldLinesService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/modules/skyfield-lines/skyfield-lines.service.ts:113` |
| `SkyfieldLinesService.from(…)` | 1 | `SkyfieldLinesService.toSkyPoint` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/modules/skyfield-lines/skyfield-lines.service.ts:131` |
| `SkyfieldCatalogService.map(…)` | 1 | `SkyfieldColorsService.colorFromIndex` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/skyfield-catalog.service.ts:52` |
| `SkyfieldCatalogService.traceFigure` | 1 | `SkyfieldCatalogService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/skyfield-catalog.service.ts:92` |
| `SkyfieldCatalogService.flatMap(…)` | 1 | `SkyfieldLinesService.traceSegment` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/skyfield-catalog.service.ts:96` |
| `SkyfieldCatalogService.map(…)` | 1 | `SkyfieldLinesService.traceBorder` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/skyfield-catalog.service.ts:139` |
| `SkyfieldCatalogService.map(…)` | 1 | `SkyfieldCatalogService.summarize` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/skyfield-catalog.service.ts:145` |
| `SkyfieldCatalogService.flatMap(…)` | 1 | `SkyfieldCatalogService.traceFigure` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/skyfield-catalog.service.ts:147` |
| `SkyfieldInputService.slugList` | 1 | `SkyfieldInputService.transform(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:53` |
| `SkyfieldInputService.transform(…)` | 1 | `SkyfieldInputService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:59` |
| `SkyfieldInputService.map(…)` | 1 | `SkyfieldInputService.toSlug` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:60` |
| `SkyfieldInputService.parse` | 1 | `SkyfieldInputService.createInputSchema` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:74` |
| `SkyfieldInputService.filter(…)` | 1 | `SkyfieldInputService.toSlug` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:99` |
| `SkyfieldEclipticService.buildMeridian` | 1 | `SkyfieldEclipticService.from(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sky/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:44` |
| `SkyfieldEclipticService.from(…)` | 1 | `SkyfieldEclipticService.toPoint` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sky/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:51` |
| `SkyfieldEclipticService.map(…)` | 1 | `SkyfieldEclipticService.buildTick` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sky/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:68` |
| `SkyfieldEclipticService.from(…)` | 1 | `SkyfieldEclipticService.buildDivision` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sky/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:106` |
| `SkyfieldEclipticService.flatMap(…)` | 1 | `SkyfieldEclipticService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sky/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:109` |
| `SkyfieldEclipticService.map(…)` | 1 | `SkyfieldEclipticService.toPoint` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sky/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:113` |
| `SkyfieldEclipticService.flatMap(…)` | 1 | `SkyfieldEclipticService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sky/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:119` |
| `SkyfieldEclipticService.map(…)` | 1 | `SkyfieldEclipticService.toPoint` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sky/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:120` |
| `SkyfieldEclipticService.buildArc` | 1 | `SkyfieldEclipticService.from(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sky/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:135` |
| `SkyfieldEclipticService.from(…)` | 1 | `SkyfieldEclipticService.toPoint` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sky/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:141` |
| `SkyfieldEclipticService.buildTick` | 1 | `SkyfieldEclipticService.buildMeridian` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sky/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:158` |
| `SkyfieldEclipticService.toPoint` | 1 | `SkyfieldLinesService.roundSkyPoint` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sky/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:171` |
| `SkyfieldWheelService.buildSeasonLabels` | 1 | `SkyfieldWheelService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sky/modules/skyfield-wheel/skyfield-wheel.service.ts:56` |
| `SkyfieldWheelService.flatMap(…)` | 1 | `SkyfieldEclipticService.toPoint` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sky/modules/skyfield-wheel/skyfield-wheel.service.ts:60` |
| `SkyfieldWheelService.from(…)` | 1 | `SkyfieldEclipticService.buildTick` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sky/modules/skyfield-wheel/skyfield-wheel.service.ts:112` |
| `SkyfieldWheelService.map(…)` | 1 | `SkyfieldEclipticService.toPoint` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sky/modules/skyfield-wheel/skyfield-wheel.service.ts:123` |
| `SkyfieldResolver.skyfield` | 1 | `SkyfieldSkyService.findSkyfield` | `projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.resolver.ts:23` |
| `bootstrap` | 1 | `bootstrapApi` | `projects/caelundas/caelundas-api/src/caelundas-api.ts:11` |

</details>
<!-- callidescope:end -->
