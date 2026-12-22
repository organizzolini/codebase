<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/caelundas/caelundas-api`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 777 |
| Files | 148 |
| Calls traced | 799 |
| Call stacks | 11 |
| Deepest stack | 15 |
| Stacks through recursion | 2 |
| Unfollowable calls | 6 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `CalendarEventsResolver.calendarEvents`** — depth ≥ 15 · decorated-method

```text
🚀 CalendarEventsResolver.calendarEvents(input: CalendarEventsInput): Promise<CalendarEventsAnswer> [projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/calendar-events.resolver.ts:30]
   ↳ Filters, groups, sorts, selects and pages calendar events in one query.
  └─> CalendarEventsReadService.read(input: CalendarEventsInput): Promise<CalendarEventsAnswer> [projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:306]
     ↳ Evaluates one calendarEvents query and returns its paged groups or events.
    └─> CalendarEventsReadService.readEvents(…): Promise<{ eventPage?: { nodes: { durationMinutes: null | number; end: Date | string; id: string; name: null | string; note: string; start: Date | string; startLocalDay: string; startLocalHour: number; tags: { ...; }[]; timezone: string; }[]; pageInfo: { ...; }; totalCount: number; } | null; groupPage?: { ...; } | nu... [projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:227]
       ↳ Evaluates a calendarEvents query in SQL over the analytical tables.
      └─> CalendarEventsReadService.measureWhole(…): Promise<{ count: number; measureContext: MeasureContext; }> [projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:184]
         ↳ Matches the events a query asks for and measures them whole: what every page of the answer reads.
        └─> EventsService.match(…): MatchedEvents [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:260]
           ↳ The events touching the local days and meeting the filter, as a relation over `calendar_events e` for a `with matched…
          └─> EventFilterSqlService.compile(…): string | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-sql/event-filter-sql.service.ts:462]
             ↳ The filter as a condition, pushing its values onto `parameters`; null when it keeps every event.
            └─> EventFilterSqlService.compileGroup(group: EventFilterGroup, index: TagIndex, parameters: unknown[]): null | string [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-sql/event-filter-sql.service.ts:148]
               ↳ Joins a group's conditions under its combinator; none when it holds none.
              └─> EventFilterSqlService.compileRule(rule: EventFilterRule, index: TagIndex, parameters: unknown[]): null | string [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-sql/event-filter-sql.service.ts:228]
                 ↳ Compiles one rule by its field, flipping it when the rule is negated.
                └─> EventFilterSqlService.compileCalendarRule(rule: EventFilterRule, parameters: unknown[]): null | string [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-sql/event-filter-sql.service.ts:62]
                   ↳ A date, hour, weekday, duration or text rule, or none when unfinished.
                  └─> EventFilterSqlService.compileTagRule(rule: EventFilterRule, parameters: unknown[], index?: TagIndex): null | string [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-sql/event-filter-sql.service.ts:279]
                     ↳ One flat union of time keys and tag keys, or its opposite.
                    └─> EventFilterSqlService.some(…)(key: string): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-sql/event-filter-sql.service.ts:290]
                      └─> EventFilterSqlService.isTimeKey(key: string): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-sql/event-filter-sql.service.ts:360]
                         ↳ Whether a key names a time period or a time value rather than a tag.
                        └─> EventFilterTimeKeysService.parseTimeKey(key: string): null | ParsedTimeKey [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:220]
                           ↳ Parses a time key (`<period>_<value>`, `end_<period>_<value>`, `during_<period>_<value>`), or null.
                          └─> EventFilterTimeKeysService.parsePeriodRange(period: "day" | "month" | "week" | "year", raw: string): DateRange | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:56]
                             ↳ Reads a `year`, `month`, `week`, or `day` value into its first and last local day.
                            └─> EventFilterTimeKeysService.readValidDay(raw: string): null | string [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:167]
                               ↳ Validates a `YYYY_MM_DD` string as a real calendar day in `YYYY-MM-DD` form.
```

**2. `CalendarTagsResolver.tags`** — depth ≥ 14 · decorated-method

```text
🚀 CalendarTagsResolver.tags(input: CalendarEventsInput): Promise<GraphQLData<EventTagRootEntity>[]> [projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-tags/calendar-tags.resolver.ts:25]
   ↳ Every tag root and its tags, counting the events that meet filtering, then derived roots.
  └─> CalendarTagsService.read(input: CalendarEventsInput): Promise<GraphQLData<EventTagRootEntity>[]> [projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-tags/calendar-tags.service.ts:38]
     ↳ Validates inputs, counts tag facets over matching events, and appends derived roots.
    └─> EventsService.findFacets(…): Promise<{ values: { alsoUnder: string[]; count: number; depth: number; path: string; icon: null | string; id: string; isDefaultGroup: boolean; isFilterable: boolean; isGroupable: boolean; isSelectable: boolean; isSortable: boolean; name: string; note: null | string; slug: string; }[]; ... 9 more ...; slug: string; }... [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:171]
       ↳ Every tag root and its tags, counting events meeting the filter.
      └─> EventsService.match(…): MatchedEvents [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:260]
         ↳ The events touching the local days and meeting the filter, as a relation over `calendar_events e` for a `with matched…
        └─> EventFilterSqlService.compile(…): string | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-sql/event-filter-sql.service.ts:462]
           ↳ The filter as a condition, pushing its values onto `parameters`; null when it keeps every event.
          └─> EventFilterSqlService.compileGroup(group: EventFilterGroup, index: TagIndex, parameters: unknown[]): null | string [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-sql/event-filter-sql.service.ts:148]
             ↳ Joins a group's conditions under its combinator; none when it holds none.
            └─> EventFilterSqlService.compileRule(rule: EventFilterRule, index: TagIndex, parameters: unknown[]): null | string [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-sql/event-filter-sql.service.ts:228]
               ↳ Compiles one rule by its field, flipping it when the rule is negated.
              └─> EventFilterSqlService.compileCalendarRule(rule: EventFilterRule, parameters: unknown[]): null | string [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-sql/event-filter-sql.service.ts:62]
                 ↳ A date, hour, weekday, duration or text rule, or none when unfinished.
                └─> EventFilterSqlService.compileTagRule(rule: EventFilterRule, parameters: unknown[], index?: TagIndex): null | string [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-sql/event-filter-sql.service.ts:279]
                   ↳ One flat union of time keys and tag keys, or its opposite.
                  └─> EventFilterSqlService.some(…)(key: string): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-sql/event-filter-sql.service.ts:290]
                    └─> EventFilterSqlService.isTimeKey(key: string): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-sql/event-filter-sql.service.ts:360]
                       ↳ Whether a key names a time period or a time value rather than a tag.
                      └─> EventFilterTimeKeysService.parseTimeKey(key: string): null | ParsedTimeKey [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:220]
                         ↳ Parses a time key (`<period>_<value>`, `end_<period>_<value>`, `during_<period>_<value>`), or null.
                        └─> EventFilterTimeKeysService.parsePeriodRange(period: "day" | "month" | "week" | "year", raw: string): DateRange | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:56]
                           ↳ Reads a `year`, `month`, `week`, or `day` value into its first and last local day.
                          └─> EventFilterTimeKeysService.readValidDay(raw: string): null | string [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:167]
                             ↳ Validates a `YYYY_MM_DD` string as a real calendar day in `YYYY-MM-DD` form.
```

**3. `MetricsResolver.metrics`** — depth ≥ 11 · decorated-method

```text
🚀 MetricsResolver.metrics(): Promise<GraphQLData<MetricCatalogEntity>> [projects/caelundas/caelundas-api/src/modules/metrics/metrics.resolver.ts:22]
   ↳ The measures and the metrics a calendarEvents query may name.
  └─> MeasuresService.describe(): Promise<GraphQLData<MetricCatalogEntity>> [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:168]
     ↳ The catalog as the GraphQL query answers it.
    └─> MeasuresService.getCatalog(): Promise<MetricCatalog> [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:228]
       ↳ The catalog, loaded on first use and kept; a failed load retries next call.
      └─> MeasuresService.load(): Promise<MetricCatalog> [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:64]
         ↳ Reads the measures, metrics and expression trees, and builds the catalog.
        └─> MeasuresService.buildCatalog(rows: MetricCatalogRows): MetricCatalog [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:92]
           ↳ Builds the catalog from table rows and populates derived metric flags.
          └─> CatalogBuilderService.buildCatalog(rows: MetricCatalogRows): MetricCatalog [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:284]
             ↳ Builds the catalog from the table rows and the code registry.
            └─> CatalogBuilderService.buildMetrics(…): Map<string, CatalogMetric> [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:78]
               ↳ Every metric of the rows, each with the tree its `expression_id` roots, its derived parts not yet set.
              └─> CatalogBuilderService.buildNode(row: MetricExpression, context: ExpressionContext): ExpressionNode (cycle) [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:113]
                 ↳ One node of a tree and everything beneath it.
                └─> CatalogBuilderService.buildOperator(row: MetricExpression, context: ExpressionContext): ExpressionNode (cycle) [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:141]
                   ↳ An operator node and its operands, checked to be as many as it takes.
                  └─> CatalogBuilderService.map(…)(child: MetricExpression): ExpressionNode (cycle) [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:149]
                    └─> CatalogBuilderService.lookup(slugs: ReadonlyMap<string, string>, id: null | string | undefined): string [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:223]
                       ↳ The slug an id stands for, or a throw when no row has the id.
```

<details>
<summary>8 more call stacks</summary>

**4. `SkyfieldResolver.skyfield`** — depth ≥ 11 · decorated-method

```text
🚀 SkyfieldResolver.skyfield(input: GraphQLData<SkyfieldInput>): GraphQLData<SkyfieldEntity> [projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.resolver.ts:25]
   ↳ The skyfield for a place and a window size.
  └─> SkyfieldCatalogService.build(input: GraphQLData<SkyfieldInput>): Skyfield [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/skyfield-catalog.service.ts:168]
     ↳ Builds the sky for a query from memory, caching by snapped input.
    └─> SkyfieldCatalogService.draw(input: ParsedSkyfieldInput): Skyfield [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/skyfield-catalog.service.ts:68]
       ↳ Draws the sky for a snapped input using pure astronomical coordinates and geometric ecliptic divisions.
      └─> SkyfieldSvgService.build(options: SkyfieldOptions): Skyfield [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/skyfield-svg.service.ts:182]
         ↳ Builds the sky for a place and moment; the stars turn as one group about the celestial pole.
        └─> SkyfieldSvgService.formatBackgroundLayers(…): { lines: string; segmentsDrawn: number; } [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/skyfield-svg.service.ts:100]
           ↳ Formats background sky overlays (map boundary, ecliptic, signs, wheel of the year, constellations).
          └─> SkyfieldBoundariesService.formatBoundaries(…): string [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-boundaries/skyfield-boundaries.service.ts:72]
             ↳ Draws the borders as one dashed layer, or nothing when none shows.
            └─> SkyfieldBoundariesService.flatMap(…)(this: undefined, boundary: ConstellationBoundaryLine): ProjectedPoint[][] [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-boundaries/skyfield-boundaries.service.ts:78]
              └─> SkyfieldBoundariesService.interpolatePolyline(points: readonly SkyPoint[]): SkyPoint[] [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-boundaries/skyfield-boundaries.service.ts:103]
                 ↳ The vertices with every edge stepped along right ascension and declination, so a polar or wrapping border curves…
                └─> SkyfieldBoundariesService.reduce(…)(stepped: SkyPoint[], point: SkyPoint, index: number): SkyPoint[] [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-boundaries/skyfield-boundaries.service.ts:113]
                  └─> SkyfieldBoundariesService.stepEdge(from: SkyPoint, to: SkyPoint): SkyPoint[] [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-boundaries/skyfield-boundaries.service.ts:42]
                     ↳ The points after the start of an edge: one every few degrees along the shorter way round in right ascension, the last…
                    └─> SkyfieldBoundariesService.from(…)(_: unknown, index: number): [number, number] [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-boundaries/skyfield-boundaries.service.ts:56]
```

**5. `CalendarEventsInputService.toFilterGroup`** — depth 7 · orphan-root

```text
🚀 CalendarEventsInputService.toFilterGroup(…): EventFilterGroupInput | null [projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:330]
   ↳ Converts top-level FilterItemInput entries into an AND-ed EventFilterGroupInput.
  └─> CalendarEventsFilterService.toFilterGroup(…): EventFilterGroupInput | null [projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:212]
     ↳ Converts top-level FilterItemInput entries into an AND-ed EventFilterGroupInput.
    └─> CalendarEventsFilterService.appendFilterItem(…): void (cycle) [projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:51]
       ↳ Appends one FilterItemInput as a rule or nested group, pushing negation down via De Morgan.
      └─> CalendarEventsFilterService.toNestedGroup(…): EventFilterGroupInput (cycle) [projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:177]
         ↳ Converts one nested group FilterItemInput into an EventFilterGroupInput.
        └─> CalendarEventsFilterService.toFilterRule(…): EventFilterRuleInput [projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:149]
           ↳ Converts one rule FilterItemInput into an EventFilterRuleInput.
          └─> CalendarEventsFilterService.toFilterPath(field: null | string | undefined, index: TagIndex): string[] [projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:118]
             ↳ Converts an optional rule field into a FilteringService path array, rejecting tag: prefixes and unknown tags.
            └─> GroupingPeriodsService.normalizeField(field: string): string [projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-periods/grouping-periods.service.ts:33]
               ↳ Normalizes legacy hyphenated end/during prefixes to underscore form.
```

**6. `SkyfieldCatalogService.onModuleInit`** — depth 3 · lifecycle

```text
🚀 SkyfieldCatalogService.onModuleInit(): Promise<void> [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/skyfield-catalog.service.ts:197]
   ↳ Reads the stars, constellation figures and borders from the database, and sorts the stars brightest first, which is the…
  └─> SkyfieldCatalogService.map(…)(…): { brightestMagnitude: number | undefined; designation: string; edgeCount: number; faintestMagnitude: number | undefined; isZodiac: boolean; name: string; starCount: number; stars: SkyfieldConstellationStar[]; } [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/skyfield-catalog.service.ts:213]
    └─> SkyfieldCatalogService.toSorted(…)(a: SkyfieldConstellationStar, b: SkyfieldConstellationStar): number [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/skyfield-catalog.service.ts:231]
```

**7. `HealthResolver.health`** — depth 2 · decorated-method

```text
🚀 HealthResolver.health(): boolean [projects/caelundas/caelundas-api/src/modules/health/health.resolver.ts:19]
   ↳ Health check query.
  └─> HealthService.isHealthy(): boolean [projects/caelundas/caelundas-api/src/modules/health/health.service.ts:23]
     ↳ Returns true if the service is operational.
```

**8. `transform(…)`** — depth 2 · orphan-root

```text
🚀 transform(…)(origins: string): string[] [projects/caelundas/caelundas-api/src/caelundas-api.constants.ts:11]
  └─> filter(…)(origin: string): boolean [projects/caelundas/caelundas-api/src/caelundas-api.constants.ts:15]
```

**9. `CalendarEventsMeasureService.readMeasure`** — depth 2 · orphan-root

```text
🚀 CalendarEventsMeasureService.readMeasure(measure: CatalogMeasure): null | number [projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:178]
  └─> CalendarEventsMeasureService.read(name: string): null | number [projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:172]
```

**10. `SkyfieldBodiesService.constructor`** — depth 2 · orphan-root

```text
🚀 SkyfieldBodiesService.constructor(): SkyfieldBodiesService [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-bodies/skyfield-bodies.service.ts:30]
  └─> SkyfieldBodiesService.initializeEphemeris(): number [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-bodies/skyfield-bodies.service.ts:190]
     ↳ Configures Swiss Ephemeris path when `.se1` files exist, falling back to Moshier built-in.
```

**11. `bootstrap`** — depth 2 · orphan-root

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
| `SkyfieldSvgService.build` | 8 | `SkyfieldOptionsService.withDefaults`, `SkyfieldViewService.computeGeometry`, `SkyfieldStarsService.select`, `SkyfieldViewService.computeMotion`, `SkyfieldViewService.buildViewport`, `SkyfieldSvgService.formatBackgroundLayers`, `SkyfieldSvgService.formatForegroundLayers`, `SkyfieldSvgService.assemble` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/skyfield-svg.service.ts:182` |
| `SkyfieldCatalogService.draw` | 8 | `SkyfieldBodiesService.compute`, `SkyfieldAspectsService.compute`, `SkyfieldSvgService.build`, `SkyfieldInputService.selectConstellationBoundaries`, `SkyfieldInputService.selectConstellationSegments`, `SkyfieldSiderealTimeService.startingDegrees`, `SkyfieldCatalogService.parseSignSubdivisions`, `SkyfieldCatalogService.parseWheel` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/skyfield-catalog.service.ts:68` |
| `EventFilterSqlService.compileCalendarRule` | 7 | `EventFilterTimeKeysService.isTimePeriod`, `EventFilterSqlService.compileTagRule`, `EventFilterSqlService.compileDateRule`, `EventFilterSqlService.compileDurationRule`, `EventFilterSqlService.compileHourRule`, `EventFilterSqlService.compileTextRule`, `EventFilterSqlService.compileWeekdayRule` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-sql/event-filter-sql.service.ts:62` |

<details>
<summary>327 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `EventFilterSqlService.compileRule` | 7 | `EventFilterNumbersService.isNumberOperator`, `EventFilterSqlService.compileTagNumberRule`, `EventFilterSqlService.compileTagRule`, `EventFilterNumbersService.isCalendarNumberRule`, `EventFilterSqlService.compileNumberRule`, `EventFilterSqlService.compileCalendarRule`, `EventFilterSqlService.negate` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-sql/event-filter-sql.service.ts:228` |
| `TagsService.toFacets` | 7 | `TagsService.collectParents`, `FacetsService.rankRoots`, `TagsService.filter(…)`, `FacetsService.toFacetRoot`, `NaturalOrderService.toRankedLevels`, `FacetsService.toFacetValue`, `TagsService.sort(…)` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:364` |
| `CalendarEventsMeasureService.measure` | 7 | `CalendarEventsMeasureService.toSource`, `MeasureSqlService.compile`, `MeasuresService.collectMeasures`, `CalendarEventsMeasureService.map(…)`, `EventsService.query`, `CalendarEventsMeasureService.map(…)`, `CalendarEventsMeasureService.toMeasures` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:333` |
| `SkyfieldLinesService.formatConstellationLines` | 7 | `SkyfieldLinesService.filter(…)`, `SkyfieldLinesService.map(…)`, `SkyfieldLinesService.formatStroke`, `SkyfieldLinesService.map(…)`, `SkyfieldLinesService.flatMap(…)`, `SkyfieldProjectionService.formatPolyline`, `SkyfieldLinesService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-lines/skyfield-lines.service.ts:106` |
| `SkyfieldSvgService.formatBackgroundLayers` | 7 | `SkyfieldLinesService.formatConstellationLines`, `SkyfieldEclipticService.formatMapBoundary`, `SkyfieldEclipticService.formatEcliptic`, `SkyfieldBoundariesService.formatBoundaries`, `SkyfieldEclipticService.formatSignBoundaries`, `SkyfieldAlmanacService.formatSignSubdivisions`, `SkyfieldAlmanacService.formatWheelOfTheYear` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/skyfield-svg.service.ts:100` |
| `EventFilterSqlService.compileDurationRule` | 6 | `EventFilterValuesService.readTexts`, `EventFilterSqlService.filter(…)`, `EventFilterSqlService.readNegation`, `EventFilterSqlService.map(…)`, `EventFilterSqlService.negate`, `EventFilterSqlService.join` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-sql/event-filter-sql.service.ts:124` |
| `EventFilterSqlService.toTimeKey` | 6 | `EventFilterTimeKeysService.isTimePeriod`, `EventFilterTimeKeysService.parseTimeKey`, `EventFilterSqlService.join`, `EventFilterSqlService.map(…)`, `EventFilterSqlService.filter(…)`, `EventFilterSqlService.bind` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-sql/event-filter-sql.service.ts:417` |
| `EventsService.orderMatched` | 6 | `EventsService.some(…)`, `EventsService.query`, `SortingService.compileOrder`, `EventsService.map(…)`, `SortingService.rank`, `EventsService.rankFacets` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:73` |
| `CatalogBuilderService.buildCatalog` | 6 | `CatalogBuilderService.map(…)`, `CatalogBuilderService.buildMetrics`, `CatalogBuilderService.groupChildren`, `CatalogBuilderService.map(…)`, `CatalogBuilderService.map(…)`, `CatalogBuilderService.checkReferences` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:284` |
| `CalendarEventsInputService.parse` | 6 | `CalendarEventsFilterService.toFilterGroup`, `FilteringService.read`, `CalendarEventsInputService.toGrouping`, `CalendarEventsInputService.toSelection`, `CalendarEventsInputService.toSort`, `PaginationService.sanitize` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:298` |
| `CalendarEventsMeasureService.toMeasures` | 6 | `CalendarEventsMeasureService.map(…)`, `CalendarEventsMeasureService.map(…)`, `CalendarEventsMeasureService.map(…)`, `CalendarEventsMeasureService.flatMap(…)`, `CalendarEventsMeasureService.map(…)`, `CalendarEventsMeasureService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:161` |
| `CalendarEventsReadService.buildGroupPage` | 6 | `CalendarEventsMeasureService.measure`, `CalendarEventsReadService.toSorted(…)`, `CalendarEventsReadService.map(…)`, `PaginationService.cut`, `CalendarEventsMeasureService.orderGroups`, `CalendarEventsReadService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:97` |
| `CalendarEventsReadService.readGroupPage` | 6 | `SortingService.rank`, `EventsService.rankFacets`, `GroupingSqlService.compile`, `CalendarEventsReadService.buildGroupPage`, `CalendarEventsMeasureService.isSpanned`, `CalendarEventsReadService.listSortPlaces` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:253` |
| `SkyfieldCompoundAspectsService.collectQuadruples` | 6 | `SkyfieldCompoundAspectsService.isFocalOnlyRequest`, `SkyfieldCompoundAspectsService.wants`, `combinations`, `SkyfieldCompoundAspectsService.addEdges`, `SkyfieldCompoundAspectsService.matchGrandCross`, `SkyfieldCompoundAspectsService.matchKite` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/modules/skyfield-compound-aspects/skyfield-compound-aspects.service.ts:125` |
| `SkyfieldCompoundAspectsService.collectTriples` | 6 | `SkyfieldCompoundAspectsService.isFocalOnlyRequest`, `SkyfieldCompoundAspectsService.wants`, `combinations`, `SkyfieldCompoundAspectsService.addEdges`, `SkyfieldCompoundAspectsService.matchTriangle`, `SkyfieldCompoundAspectsService.matchApexTriple` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/modules/skyfield-compound-aspects/skyfield-compound-aspects.service.ts:187` |
| `SkyfieldAspectsService.compute` | 6 | `SkyfieldAspectsService.resolveSimpleDefinitions`, `SkyfieldAspectsService.matchBestSimple`, `SkyfieldAspectsService.pairKey`, `SkyfieldAspectsService.wantsCompound`, `SkyfieldCompoundAspectsService.detect`, `SkyfieldAspectsService.buildEdgeIndex` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/skyfield-aspects.service.ts:153` |
| `SkyfieldCatalogService.onModuleInit` | 6 | `SkyfieldCatalogService.map(…)`, `SkyfieldCatalogService.map(…)`, `SkyfieldCatalogService.flatMap(…)`, `SkyfieldCatalogService.flatMap(…)`, `SkyfieldCatalogService.toSorted(…)`, `SkyfieldCatalogService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/skyfield-catalog.service.ts:197` |
| `EventFilterSqlService.compileTagRule` | 5 | `EventFilterValuesService.readTexts`, `EventFilterSqlService.some(…)`, `EventFilterSqlService.map(…)`, `EventFilterSqlService.negate`, `EventFilterSqlService.join` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-sql/event-filter-sql.service.ts:279` |
| `EventFilterSqlService.compileWeekdayRule` | 5 | `EventFilterValuesService.readIntegers`, `EventFilterSqlService.readNegation`, `EventFilterSqlService.map(…)`, `EventFilterSqlService.negate`, `EventFilterSqlService.join` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-sql/event-filter-sql.service.ts:336` |
| `TagsService.index` | 5 | `TagsService.recordTree`, `TagsService.toSorted(…)`, `TagsService.labelDuplicates`, `TagsService.map(…)`, `TagsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:252` |
| `EventsService.findFacets` | 5 | `EventsService.match`, `EventsService.query`, `EventsService.map(…)`, `TagsService.toFacets`, `TagsService.toFacetRows` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:171` |
| `GroupingSqlService.toDerived` | 5 | `GroupingPeriodsService.normalizeField`, `GroupingSqlService.find(…)`, `GroupingPeriodsService.periodOf`, `GroupingSqlService.toCovered`, `GroupingSqlService.toTimeKey` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-sql/grouping-sql.service.ts:118` |
| `GroupingSqlService.toLevel` | 5 | `GroupingSqlService.toTagged`, `GroupingSqlService.filter(…)`, `GroupingSqlService.flatMap(…)`, `GroupingSqlService.toDepth`, `GroupingSqlService.toDerived` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-sql/grouping-sql.service.ts:140` |
| `GroupingSqlService.toTimeEntry` | 5 | `GroupingPeriodsService.normalizeField`, `GroupingSqlService.toDerived`, `GroupingSqlService.toSorted(…)`, `GroupingSqlService.filter(…)`, `GroupingSqlService.bind` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-sql/grouping-sql.service.ts:207` |
| `CalendarTagsService.read` | 5 | `TagsService.index`, `MeasuresService.getCatalog`, `CalendarEventsInputService.parse`, `EventsService.findFacets`, `CalendarTagsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-tags/calendar-tags.service.ts:38` |
| `SkyfieldCompoundAspectsService.collectHexagrams` | 5 | `combinations`, `SkyfieldCompoundAspectsService.matchTriangle`, `SkyfieldCompoundAspectsService.map(…)`, `SkyfieldCompoundAspectsService.every(…)`, `SkyfieldCompoundAspectsService.addEdges` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/modules/skyfield-compound-aspects/skyfield-compound-aspects.service.ts:52` |
| `SkyfieldAlmanacService.formatWheelDivision` | 5 | `SkyfieldAlmanacService.formatVisiblePolyline`, `SkyfieldAlmanacService.buildBoundaryLine`, `SkyfieldProjectionService.project`, `SkyfieldAlmanacService.toEclipticPoint`, `SkyfieldProjectionService.isOnVisibleRing` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-almanac/skyfield-almanac.service.ts:230` |
| `SkyfieldAlmanacService.formatWheelOfTheYear` | 5 | `SkyfieldAlmanacService.formatSeasonArc`, `SkyfieldAlmanacService.formatWheelDivision`, `SkyfieldAlmanacService.formatSeasonLabels`, `SkyfieldAlmanacService.formatHexadecanTicks`, `SkyfieldAlmanacService.formatHeliosPoints` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-almanac/skyfield-almanac.service.ts:339` |
| `SkyfieldEclipticService.formatSignBoundaries` | 5 | `SkyfieldEclipticService.resolveSigns`, `SkyfieldColorsService.readColor`, `SkyfieldEclipticService.map(…)`, `SkyfieldEclipticService.flatMap(…)`, `SkyfieldEclipticService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:282` |
| `SkyfieldOptionsService.withDefaults` | 5 | `SkyfieldOptionsService.fillAppearance`, `SkyfieldOptionsService.fillView`, `SkyfieldOptionsService.fillBoundaries`, `SkyfieldOptionsService.fillLineStyle`, `SkyfieldOptionsService.fillEcliptic` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-options/skyfield-options.service.ts:131` |
| `EventFilterSqlService.compileDateRule` | 4 | `EventFilterValuesService.readDateRange`, `EventFilterSqlService.readNegation`, `EventFilterSqlService.bind`, `EventFilterSqlService.negate` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-sql/event-filter-sql.service.ts:99` |
| `EventFilterSqlService.compileHourRule` | 4 | `EventFilterValuesService.readIntegerRange`, `EventFilterSqlService.readNegation`, `EventFilterSqlService.bind`, `EventFilterSqlService.negate` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-sql/event-filter-sql.service.ts:177` |
| `EventFilterSqlService.compileTagNumberRule` | 4 | `EventFilterNumbersService.compileNumberCondition`, `EventFilterNumbersService.listTagNumberIds`, `EventFilterSqlService.negate`, `EventFilterSqlService.toTagged` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-sql/event-filter-sql.service.ts:255` |
| `CatalogBuilderService.buildMetrics` | 4 | `CatalogBuilderService.map(…)`, `CatalogBuilderService.checkSlug`, `CatalogBuilderService.buildNode`, `CatalogBuilderService.toUnit` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:78` |
| `MeasuresService.describeCatalog` | 4 | `MeasuresService.orderMetrics`, `MeasuresService.map(…)`, `MeasuresService.collectMeasures`, `MeasuresService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:173` |
| `GroupingService.pickPath` | 4 | `GroupingService.find(…)`, `GroupingService.byRank`, `GroupingService.filter(…)`, `GroupingService.find(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:124` |
| `GroupingSqlService.toDepth` | 4 | `GroupingSqlService.map(…)`, `GroupingSqlService.filter(…)`, `GroupingSqlService.some(…)`, `GroupingSqlService.toTagged` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-sql/grouping-sql.service.ts:92` |
| `CalendarEventsInputService.parseSortLevel` | 4 | `CalendarEventsInputService.isCatalogMetricSort`, `MeasuresService.resolveMetrics`, `CalendarEventsInputService.validateSortTag`, `SortingService.sanitize` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:169` |
| `MeasureSqlService.addColumns` | 4 | `MeasureSqlService.addAggregate`, `MeasureSqlService.toColumnValue`, `MeasureSqlService.addStatement`, `MeasureSqlService.toDistinct` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-sql/measure-sql.service.ts:64` |
| `MeasureSqlService.addMeasure` | 4 | `MeasureSqlService.toOwnStatement`, `MeasureSqlService.toAggregate`, `MeasureSqlService.addAggregate`, `MeasureSqlService.addStatement` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-sql/measure-sql.service.ts:81` |
| `MeasureSqlService.compile` | 4 | `MeasureSqlService.addMeasure`, `MeasureSqlService.addColumns`, `MeasureSqlService.addTagged`, `MeasureSqlService.toStatements` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-sql/measure-sql.service.ts:295` |
| `CalendarEventsMeasureService.toSpanColumns` | 4 | `CalendarEventsMeasureService.toLiteral`, `CalendarEventsMeasureService.toDayText`, `CalendarEventsMeasureService.map(…)`, `CalendarEventsMeasureService.toEpoch` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:270` |
| `CalendarEventsReadService.buildEventPage` | 4 | `PaginationService.place`, `EventsService.findPageIds`, `EventsService.findRecords`, `SelectionService.apply` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:66` |
| `CalendarEventsReadService.measureWhole` | 4 | `EventsService.match`, `EventsService.describeMatched`, `CalendarEventsReadService.resolveTimezone`, `CalendarEventsMeasureService.resolveSpan` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:184` |
| `CalendarEventsReadService.readEvents` | 4 | `CalendarEventsReadService.measureWhole`, `CalendarEventsMeasureService.measure`, `CalendarEventsReadService.buildEventPage`, `CalendarEventsReadService.readGroupPage` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:227` |
| `SkyfieldCompoundAspectsService.collectHigher` | 4 | `SkyfieldCompoundAspectsService.wants`, `SkyfieldCompoundAspectsService.collectPentagrams`, `SkyfieldCompoundAspectsService.collectHexagrams`, `SkyfieldCompoundAspectsService.collectStelliums` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/modules/skyfield-compound-aspects/skyfield-compound-aspects.service.ts:80` |
| `SkyfieldCompoundAspectsService.collectPentagrams` | 4 | `combinations`, `collectSubsetEdges`, `minimumVertexDegree`, `SkyfieldCompoundAspectsService.addEdges` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/modules/skyfield-compound-aspects/skyfield-compound-aspects.service.ts:108` |
| `SkyfieldCompoundAspectsService.collectStelliums` | 4 | `SkyfieldCompoundAspectsService.wants`, `combinations`, `collectSubsetEdges`, `SkyfieldCompoundAspectsService.addEdges` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/modules/skyfield-compound-aspects/skyfield-compound-aspects.service.ts:163` |
| `SkyfieldCompoundAspectsService.matchKiteTail` | 4 | `SkyfieldCompoundAspectsService.map(…)`, `SkyfieldCompoundAspectsService.filter(…)`, `SkyfieldCompoundAspectsService.filter(…)`, `getIndexedEdge` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/modules/skyfield-compound-aspects/skyfield-compound-aspects.service.ts:363` |
| `SkyfieldCompoundAspectsService.detect` | 4 | `SkyfieldCompoundAspectsService.readFocalBodies`, `SkyfieldCompoundAspectsService.collectTriples`, `SkyfieldCompoundAspectsService.collectQuadruples`, `SkyfieldCompoundAspectsService.collectHigher` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/modules/skyfield-compound-aspects/skyfield-compound-aspects.service.ts:432` |
| `SkyfieldAlmanacService.formatVisiblePolyline` | 4 | `SkyfieldProjectionService.project`, `SkyfieldProjectionService.isOnVisibleRing`, `SkyfieldAlmanacService.map(…)`, `SkyfieldAlmanacService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-almanac/skyfield-almanac.service.ts:189` |
| `SkyfieldEclipticService.formatAspects` | 4 | `SkyfieldEclipticService.filter(…)`, `SkyfieldEclipticService.map(…)`, `SkyfieldEclipticService.map(…)`, `SkyfieldEclipticService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:165` |
| `SkyfieldEclipticService.formatEcliptic` | 4 | `SkyfieldProjectionService.splitIntoRuns`, `SkyfieldEclipticService.trace`, `SkyfieldColorsService.readColor`, `SkyfieldEclipticService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:234` |
| `SkyfieldStarsService.renderStar` | 4 | `SkyfieldProjectionService.project`, `SkyfieldProjectionService.isOnVisibleRing`, `SkyfieldStarsService.starRadius`, `SkyfieldStarsService.colorBucketOf` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-stars/skyfield-stars.service.ts:96` |
| `SkyfieldSvgService.assemble` | 4 | `SkyfieldSvgService.formatSpin`, `SkyfieldStarsService.formatGlowGroup`, `SkyfieldStarsService.formatStarGroups`, `SkyfieldColorsService.formatSkyDefinitions` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/skyfield-svg.service.ts:57` |
| `EventFilterTimeKeysService.parseTimeKey` | 3 | `EventFilterTimeKeysService.splitTimeKey`, `EventFilterTimeKeysService.parsePeriodRange`, `EventFilterTimeKeysService.parseScalarTimeKey` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:220` |
| `EventFilterTimeKeysService.readTimeKeyDateRange` | 3 | `EventFilterTimeKeysService.isTimePeriod`, `EventFilterValuesService.readTexts`, `EventFilterTimeKeysService.readAnyOfDateRange` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:244` |
| `FilteringService.read` | 3 | `FilteringService.parse`, `FilteringService.readBoundingDateRange`, `FilteringService.readOverlapDateRange` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:49` |
| `EventFilterNumbersService.compileNumberCondition` | 3 | `EventFilterNumbersService.isRangeOperator`, `EventFilterValuesService.readNumberRange`, `EventFilterValuesService.readSingleNumber` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-numbers/event-filter-numbers.service.ts:45` |
| `EventFilterSqlService.compileNumberRule` | 3 | `EventFilterNumbersService.compileNumberCondition`, `EventFilterSqlService.bind`, `EventFilterSqlService.negate` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-sql/event-filter-sql.service.ts:202` |
| `EventFilterSqlService.map(…)` | 3 | `EventFilterSqlService.isTimeKey`, `EventFilterSqlService.toTimeKey`, `EventFilterSqlService.toTagged` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-sql/event-filter-sql.service.ts:295` |
| `EventFilterSqlService.compileTextRule` | 3 | `EventFilterSqlService.readNegation`, `EventFilterSqlService.bind`, `EventFilterSqlService.negate` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-sql/event-filter-sql.service.ts:312` |
| `SortingService.compileLevel` | 3 | `SortingService.toNameOrder`, `SortingService.listPlaces`, `SortingService.toTagOrder` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:51` |
| `SortingService.toNameOrder` | 3 | `SortingService.toSorted(…)`, `SortingService.map(…)`, `SortingService.toValues` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:89` |
| `SortingService.sanitize` | 3 | `SortingService.map(…)`, `SortingService.some(…)`, `TagsService.findBlocked` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:270` |
| `EventsService.toRecord` | 3 | `EventsService.map(…)`, `EventsService.toSorted(…)`, `EventsService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:99` |
| `EventsService.findPageIds` | 3 | `EventsService.orderMatched`, `EventsService.query`, `EventsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:197` |
| `EventsService.findRecords` | 3 | `EventsService.groupTagLinks`, `EventsService.map(…)`, `EventsService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:232` |
| `MeasuresService.orderMetrics` | 3 | `MeasuresService.flatMap(…)`, `MeasuresService.toSorted(…)`, `MeasuresService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:239` |
| `MeasuresService.resolveMetrics` | 3 | `MeasuresService.map(…)`, `MeasuresService.map(…)`, `MeasuresService.orderMetrics` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:256` |
| `GroupingService.formatDerivedKey` | 3 | `GroupingService.splitKey`, `GroupingService.formatDatePeriod`, `GroupingService.formatHour` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:249` |
| `GroupingService.sanitize` | 3 | `TagsService.findBlocked`, `GroupingService.map(…)`, `GroupingService.sanitizeLevels` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:317` |
| `CalendarEventsFilterService.appendFilterItem` | 3 | `CalendarEventsFilterService.classifyFilterItem`, `CalendarEventsFilterService.toFilterRule`, `CalendarEventsFilterService.toNestedGroup` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:51` |
| `CalendarEventsInputService.toGroupLevel` | 3 | `CalendarEventsInputService.toSingleEntryLevel`, `CalendarEventsInputService.assertBareTagKey`, `CalendarEventsInputService.isValidGroupEntry` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:206` |
| `CalendarEventsInputService.toSingleEntryLevel` | 3 | `CalendarEventsInputService.assertBareTagKey`, `GroupingPeriodsService.normalizeField`, `EventFilterCalendarFieldsService.parseTimeKey` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:242` |
| `CalendarEventsInputService.toGrouping` | 3 | `CalendarEventsInputService.map(…)`, `GroupingService.sanitize`, `GroupingService.parse` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:340` |
| `CalendarEventsInputService.toSelection` | 3 | `CalendarEventsInputService.collectSelectionItem`, `SelectionService.sanitize`, `MeasuresService.resolveMetrics` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:365` |
| `MeasureSqlService.toStatements` | 3 | `MeasureSqlService.map(…)`, `MeasureSqlService.filter(…)`, `MeasureSqlService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-sql/measure-sql.service.ts:249` |
| `CalendarEventsReadService.read` | 3 | `CalendarEventsReadService.loadContext`, `CalendarEventsInputService.parse`, `CalendarEventsReadService.readEvents` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:306` |
| `SkyfieldCompoundAspectsService.matchApexTriple` | 3 | `SkyfieldCompoundAspectsService.map(…)`, `SkyfieldCompoundAspectsService.filter(…)`, `getIndexedEdge` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/modules/skyfield-compound-aspects/skyfield-compound-aspects.service.ts:261` |
| `SkyfieldCompoundAspectsService.matchGrandCross` | 3 | `SkyfieldCompoundAspectsService.map(…)`, `SkyfieldCompoundAspectsService.filter(…)`, `getIndexedEdge` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/modules/skyfield-compound-aspects/skyfield-compound-aspects.service.ts:300` |
| `SkyfieldCompoundAspectsService.matchKite` | 3 | `SkyfieldCompoundAspectsService.filter(…)`, `SkyfieldCompoundAspectsService.matchTriangle`, `SkyfieldCompoundAspectsService.matchKiteTail` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/modules/skyfield-compound-aspects/skyfield-compound-aspects.service.ts:335` |
| `SkyfieldCompoundAspectsService.matchTriangle` | 3 | `SkyfieldCompoundAspectsService.map(…)`, `SkyfieldCompoundAspectsService.filter(…)`, `getIndexedEdge` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/modules/skyfield-compound-aspects/skyfield-compound-aspects.service.ts:389` |
| `SkyfieldBodiesService.computeCoordinates` | 3 | `SkyfieldBodiesService.computeOpposite`, `SkyfieldBodiesService.computeLunarApsis`, `SkyfieldBodiesService.normalizeDegrees` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-bodies/skyfield-bodies.service.ts:63` |
| `SkyfieldBodiesService.compute` | 3 | `SkyfieldBodiesService.filter(…)`, `SkyfieldBodiesService.toJulianDay`, `SkyfieldBodiesService.toPlacement` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-bodies/skyfield-bodies.service.ts:255` |
| `SkyfieldInputService.createInputSchema` | 3 | `SkyfieldInputService.slugList`, `SkyfieldInputService.color`, `SkyfieldInputService.default(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:52` |
| `SkyfieldProjectionService.splitIntoRuns` | 3 | `SkyfieldProjectionService.project`, `SkyfieldProjectionService.isOnVisibleRing`, `SkyfieldProjectionService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-projection/skyfield-projection.service.ts:74` |
| `SkyfieldAlmanacService.flatMap(…)` | 3 | `SkyfieldProjectionService.project`, `SkyfieldAlmanacService.toEclipticPoint`, `SkyfieldProjectionService.isOnVisibleRing` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-almanac/skyfield-almanac.service.ts:87` |
| `SkyfieldAlmanacService.formatSeasonArc` | 3 | `SkyfieldAlmanacService.find(…)`, `SkyfieldAlmanacService.from(…)`, `SkyfieldAlmanacService.formatVisiblePolyline` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-almanac/skyfield-almanac.service.ts:133` |
| `SkyfieldAlmanacService.flatMap(…)` | 3 | `SkyfieldProjectionService.project`, `SkyfieldAlmanacService.toEclipticPoint`, `SkyfieldProjectionService.isOnVisibleRing` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-almanac/skyfield-almanac.service.ts:158` |
| `SkyfieldBoundariesService.formatBoundaries` | 3 | `SkyfieldBoundariesService.map(…)`, `SkyfieldBoundariesService.flatMap(…)`, `SkyfieldColorsService.readColor` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-boundaries/skyfield-boundaries.service.ts:72` |
| `SkyfieldEclipticService.flatMap(…)` | 3 | `SkyfieldProjectionService.project`, `SkyfieldEclipticService.toEclipticPoint`, `SkyfieldProjectionService.isOnVisibleRing` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:324` |
| `SkyfieldStarsService.select` | 3 | `SkyfieldStarsService.filter(…)`, `SkyfieldStarsService.filter(…)`, `SkyfieldStarsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-stars/skyfield-stars.service.ts:189` |
| `SkyfieldCatalogService.build` | 3 | `SkyfieldInputService.snap`, `SkyfieldInputService.parse`, `SkyfieldCatalogService.draw` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/skyfield-catalog.service.ts:168` |
| `transform(…)` | 2 | `filter(…)`, `map(…)` | `projects/caelundas/caelundas-api/src/caelundas-api.constants.ts:11` |
| `EventFilterTimeKeysService.parsePeriodRange` | 2 | `EventFilterTimeKeysService.readValidDay`, `EventFilterTimeKeysService.readWeekday` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:56` |
| `FilteringService.readBoundingDateRange` | 2 | `FilteringService.readDateRange`, `EventFilterCalendarFieldsService.readTimeKeyDateRange` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:67` |
| `FilteringService.readOverlapDateRange` | 2 | `FilteringService.readDateRange`, `EventFilterCalendarFieldsService.readTimeKeyDateRange` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:118` |
| `EventFilterNumbersService.listTagNumberIds` | 2 | `EventFilterNumbersService.map(…)`, `EventFilterNumbersService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-numbers/event-filter-numbers.service.ts:117` |
| `EventFilterSqlService.compileGroup` | 2 | `EventFilterSqlService.compileRule`, `EventFilterSqlService.join` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-sql/event-filter-sql.service.ts:148` |
| `EventFilterSqlService.isTimeKey` | 2 | `EventFilterTimeKeysService.isTimePeriod`, `EventFilterTimeKeysService.parseTimeKey` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-sql/event-filter-sql.service.ts:360` |
| `EventFilterSqlService.toTagged` | 2 | `EventFilterSqlService.map(…)`, `EventFilterSqlService.join` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-sql/event-filter-sql.service.ts:403` |
| `FacetsService.toFacetValue` | 2 | `FacetsService.map(…)`, `FacetsService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/tags/modules/facets/facets.service.ts:61` |
| `TagsService.pickLabel` | 2 | `TagsService.filter(…)`, `TagsService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:103` |
| `SortingService.toTagOrder` | 2 | `SortingService.map(…)`, `SortingService.toValues` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:114` |
| `SortingService.compileOrder` | 2 | `SortingService.filter(…)`, `SortingService.compileLevel` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:180` |
| `SortingService.listPlaces` | 2 | `SortingService.map(…)`, `SortingService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:216` |
| `SortingService.map(…)` | 2 | `SortingService.readTagKey`, `SortingService.find(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:274` |
| `EventsService.describeMatched` | 2 | `EventsService.query`, `EventsService.orderMatched` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:141` |
| `EventsService.rankFacets` | 2 | `TagsService.toFacets`, `TagsService.toFacetRows` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:309` |
| `CatalogBuilderService.buildMeasure` | 2 | `CatalogBuilderService.checkSlug`, `CatalogBuilderService.toUnit` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:41` |
| `CatalogBuilderService.buildNode` | 2 | `CatalogBuilderService.lookup`, `CatalogBuilderService.buildOperator` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:113` |
| `CatalogBuilderService.buildOperator` | 2 | `CatalogBuilderService.isOperator`, `CatalogBuilderService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:141` |
| `MeasuresService.deriveMetrics` | 2 | `MeasuresService.deriveAdditive`, `MeasuresService.deriveEmptyValue` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:55` |
| `MeasuresService.load` | 2 | `MeasuresService.buildCatalog`, `CatalogBuilderService.flattenExpressionTrees` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:64` |
| `MeasuresService.buildCatalog` | 2 | `CatalogBuilderService.buildCatalog`, `MeasuresService.deriveMetrics` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:92` |
| `MeasuresService.collectMeasures` | 2 | `MeasuresService.map(…)`, `MeasuresService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:101` |
| `MeasuresService.deriveEmptyValue` | 2 | `MeasuresService.evaluate(…)`, `MeasuresService.evaluate` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:156` |
| `MeasuresService.describe` | 2 | `MeasuresService.describeCatalog`, `MeasuresService.getCatalog` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:168` |
| `MeasuresService.getCatalog` | 2 | `MeasuresService.catch(…)`, `MeasuresService.load` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:228` |
| `GroupingPeriodsService.periodOf` | 2 | `GroupingPeriodsService.normalizeField`, `GroupingPeriodsService.find(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-periods/grouping-periods.service.ts:48` |
| `GroupingService.isTimeEntry` | 2 | `GroupingPeriodsService.normalizeField`, `GroupingService.some(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:115` |
| `GroupingService.describe` | 2 | `GroupingService.pickPath`, `GroupingService.formatDerivedKey` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:223` |
| `GroupingService.keepLevel` | 2 | `GroupingService.rejectBlocked`, `GroupingService.assertTagsAllowed` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:279` |
| `GroupingSqlService.toCovered` | 2 | `GroupingSqlService.bind`, `GroupingSqlService.keyOf` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-sql/grouping-sql.service.ts:66` |
| `GroupingSqlService.toTimeKey` | 2 | `GroupingSqlService.find(…)`, `GroupingSqlService.keyOf` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-sql/grouping-sql.service.ts:235` |
| `SelectionService.resolveTagPaths` | 2 | `TagsService.findBlocked`, `SelectionService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/selection/selection.service.ts:53` |
| `SelectionService.sanitize` | 2 | `SelectionService.parseColumns`, `SelectionService.resolveTagPaths` | `projects/caelundas/caelundas-api/src/modules/events/modules/selection/selection.service.ts:126` |
| `CalendarEventsFilterService.classifyFilterItem` | 2 | `CalendarEventsFilterService.some(…)`, `CalendarEventsFilterService.some(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:90` |
| `CalendarEventsFilterService.toFilterRule` | 2 | `CalendarEventsFilterService.assertBareTagValues`, `CalendarEventsFilterService.toFilterPath` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:149` |
| `CalendarEventsInputService.collectSelectionItem` | 2 | `CalendarEventsInputService.filter(…)`, `CalendarEventsInputService.assertBareTagKey` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:95` |
| `CalendarEventsInputService.isValidGroupEntry` | 2 | `GroupingPeriodsService.normalizeField`, `EventFilterCalendarFieldsService.parseTimeKey` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:158` |
| `MeasureSqlService.addAggregate` | 2 | `MeasureSqlService.addStatement`, `MeasureSqlService.addColumn` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-sql/measure-sql.service.ts:36` |
| `MeasureSqlService.addTagged` | 2 | `MeasureSqlService.toTagged`, `MeasureSqlService.addStatement` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-sql/measure-sql.service.ts:121` |
| `MeasureSqlService.toOwnStatement` | 2 | `MeasureSqlService.toCovered`, `MeasureSqlService.toDistinct` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-sql/measure-sql.service.ts:212` |
| `MeasureSqlService.toProgressive` | 2 | `MeasureSqlService.map(…)`, `MeasureSqlService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-sql/measure-sql.service.ts:232` |
| `MeasureSqlService.toTagged` | 2 | `MeasureSqlService.map(…)`, `MeasureSqlService.toLayers` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-sql/measure-sql.service.ts:274` |
| `CalendarEventsMeasureService.compareGroupNodes` | 2 | `CalendarEventsMeasureService.compareMetricValues`, `SortingService.compareGroup` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:76` |
| `CalendarEventsMeasureService.toSource` | 2 | `CalendarEventsMeasureService.toSpanColumns`, `CalendarEventsMeasureService.toEpoch` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:238` |
| `CalendarEventsMeasureService.isSpanned` | 2 | `GroupingPeriodsService.periodOf`, `CalendarEventsMeasureService.some(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:317` |
| `CalendarEventsMeasureService.orderGroups` | 2 | `CalendarEventsMeasureService.map(…)`, `CalendarEventsMeasureService.toSorted(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:383` |
| `CalendarEventsMeasureService.toSpan` | 2 | `ZonedDaysService.readZonedStart`, `ZonedDaysService.shiftDay` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:421` |
| `CalendarEventsReadService.listSortPlaces` | 2 | `CalendarEventsReadService.flatMap(…)`, `CalendarEventsReadService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:146` |
| `CalendarEventsReadService.loadContext` | 2 | `TagsService.index`, `MeasuresService.getCatalog` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:168` |
| `CalendarEventsReadService.resolveTimezone` | 2 | `CalendarEventsReadService.isDatasetSummary`, `EventsService.findPrimaryTimezone` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:288` |
| `SkyfieldAspectsService.buildEdgeIndex` | 2 | `SkyfieldAspectsService.evaluateDefinition`, `SkyfieldAspectsService.pairKey` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/skyfield-aspects.service.ts:34` |
| `SkyfieldBodiesService.computeLunarApsis` | 2 | `SkyfieldBodiesService.normalizeDegrees`, `SkyfieldBodiesService.eclipticToEquatorial` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-bodies/skyfield-bodies.service.ts:107` |
| `SkyfieldBodiesService.computeOpposite` | 2 | `SkyfieldBodiesService.computeCoordinates`, `SkyfieldBodiesService.normalizeDegrees` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-bodies/skyfield-bodies.service.ts:140` |
| `SkyfieldInputService.transform(…)` | 2 | `SkyfieldInputService.filter(…)`, `SkyfieldInputService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:123` |
| `SkyfieldAlmanacService.buildBoundaryLine` | 2 | `SkyfieldAlmanacService.from(…)`, `SkyfieldAlmanacService.from(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-almanac/skyfield-almanac.service.ts:48` |
| `SkyfieldAlmanacService.formatHexadecanTicks` | 2 | `SkyfieldAlmanacService.formatVisiblePolyline`, `SkyfieldAlmanacService.buildBoundaryLine` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-almanac/skyfield-almanac.service.ts:116` |
| `SkyfieldAlmanacService.map(…)` | 2 | `SkyfieldAlmanacService.formatVisiblePolyline`, `SkyfieldAlmanacService.buildBoundaryLine` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-almanac/skyfield-almanac.service.ts:322` |
| `SkyfieldBoundariesService.flatMap(…)` | 2 | `SkyfieldProjectionService.splitIntoRuns`, `SkyfieldBoundariesService.interpolatePolyline` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-boundaries/skyfield-boundaries.service.ts:78` |
| `SkyfieldEclipticService.buildBoundaryLine` | 2 | `SkyfieldEclipticService.from(…)`, `SkyfieldEclipticService.from(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:51` |
| `SkyfieldEclipticService.formatAspectEntry` | 2 | `SkyfieldProjectionService.project`, `SkyfieldProjectionService.isOnVisibleRing` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:75` |
| `SkyfieldEclipticService.flatMap(…)` | 2 | `SkyfieldProjectionService.project`, `SkyfieldProjectionService.isOnVisibleRing` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:195` |
| `SkyfieldEclipticService.formatMapBoundary` | 2 | `SkyfieldColorsService.readColor`, `SkyfieldProjectionService.tangentOfHalfAngle` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:255` |
| `SkyfieldEclipticService.flatMap(…)` | 2 | `SkyfieldProjectionService.splitIntoRuns`, `SkyfieldEclipticService.buildBoundaryLine` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:305` |
| `SkyfieldLinesService.interpolate` | 2 | `SkyfieldLinesService.toVector`, `SkyfieldLinesService.from(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-lines/skyfield-lines.service.ts:56` |
| `SkyfieldLinesService.map(…)` | 2 | `SkyfieldProjectionService.splitIntoRuns`, `SkyfieldLinesService.interpolate` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-lines/skyfield-lines.service.ts:113` |
| `SkyfieldStarsService.colorFromIndex` | 2 | `SkyfieldStarsService.find(…)`, `SkyfieldStarsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-stars/skyfield-stars.service.ts:62` |
| `SkyfieldViewService.computeGeometry` | 2 | `SkyfieldProjectionService.tangentOfHalfAngle`, `SkyfieldViewService.limitFieldOfView` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-view/skyfield-view.service.ts:140` |
| `SkyfieldSvgService.formatForegroundLayers` | 2 | `SkyfieldEclipticService.formatAspects`, `SkyfieldEclipticService.formatBodies` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/skyfield-svg.service.ts:144` |
| `bootstrap` | 2 | `CorsService.getOptions`, `registerShutdownHandler(…)` | `projects/caelundas/caelundas-api/src/caelundas-api.ts:16` |
| `EventFilterValuesService.readIntegerRange` | 1 | `EventFilterValuesService.readInteger` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-values/event-filter-values.service.ts:57` |
| `EventFilterValuesService.readIntegers` | 1 | `EventFilterValuesService.readInteger` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-values/event-filter-values.service.ts:80` |
| `EventFilterValuesService.readTexts` | 1 | `EventFilterValuesService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-values/event-filter-values.service.ts:136` |
| `EventFilterTimeKeysService.parseScalarTimeKey` | 1 | `EventFilterTimeKeysService.some(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:107` |
| `EventFilterTimeKeysService.readAnyOfDateRange` | 1 | `EventFilterTimeKeysService.parseTimeKey` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:137` |
| `EventFilterTimeKeysService.isTimePeriod` | 1 | `EventFilterTimeKeysService.normalizeTimeField` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:215` |
| `EventFilterCalendarFieldsService.parseTimeKey` | 1 | `EventFilterTimeKeysService.parseTimeKey` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:31` |
| `EventFilterCalendarFieldsService.readTimeKeyDateRange` | 1 | `EventFilterTimeKeysService.readTimeKeyDateRange` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:36` |
| `FilteringService.readDateRange` | 1 | `EventFilterValuesService.readDateRange` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:92` |
| `EventFilterNumbersService.isCalendarNumberRule` | 1 | `EventFilterNumbersService.isNumberOperator` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-numbers/event-filter-numbers.service.ts:84` |
| `EventFilterNumbersService.isNumberOperator` | 1 | `EventFilterNumbersService.isRangeOperator` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-numbers/event-filter-numbers.service.ts:98` |
| `EventFilterNumbersService.filter(…)` | 1 | `EventFilterNumbersService.readTagNumber` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-numbers/event-filter-numbers.service.ts:129` |
| `EventFilterSqlService.map(…)` | 1 | `EventFilterSqlService.toBucket` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-sql/event-filter-sql.service.ts:142` |
| `EventFilterSqlService.some(…)` | 1 | `EventFilterSqlService.isTimeKey` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-sql/event-filter-sql.service.ts:290` |
| `EventFilterSqlService.map(…)` | 1 | `EventFilterSqlService.bind` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-sql/event-filter-sql.service.ts:352` |
| `EventFilterSqlService.toBucket` | 1 | `EventFilterSqlService.bind` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-sql/event-filter-sql.service.ts:392` |
| `EventFilterSqlService.map(…)` | 1 | `EventFilterSqlService.bind` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-sql/event-filter-sql.service.ts:410` |
| `EventFilterSqlService.map(…)` | 1 | `EventFilterSqlService.toBucket` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-sql/event-filter-sql.service.ts:430` |
| `EventFilterSqlService.compile` | 1 | `EventFilterSqlService.compileGroup` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-sql/event-filter-sql.service.ts:462` |
| `FacetsService.rankRoots` | 1 | `FacetsService.toSorted(…)` | `projects/caelundas/caelundas-api/src/modules/tags/modules/facets/facets.service.ts:30` |
| `NaturalOrderService.toRankedLevels` | 1 | `NaturalOrderService.map(…)` | `projects/caelundas/caelundas-api/src/modules/tags/modules/natural-order/natural-order.service.ts:83` |
| `TagsService.labelDuplicates` | 1 | `TagsService.pickLabel` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:68` |
| `TagsService.recordTree` | 1 | `TagsService.walk` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:125` |
| `TagsService.toSorted(…)` | 1 | `NaturalOrderService.compareText` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:274` |
| `TagsService.toFacetRows` | 1 | `TagsService.toSorted(…)` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:305` |
| `TagsService.toSorted(…)` | 1 | `NaturalOrderService.compareText` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:353` |
| `TagsService.sort(…)` | 1 | `NaturalOrderService.compareRankedPaths` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:391` |
| `SortingService.toValues` | 1 | `SortingService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:129` |
| `SortingService.compareGroup` | 1 | `NaturalOrderService.compareNaturalPaths` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:138` |
| `EventsService.toSorted(…)` | 1 | `NaturalOrderService.compareText` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:108` |
| `EventsService.findPrimaryTimezone` | 1 | `EventsService.query` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:220` |
| `EventsService.flatMap(…)` | 1 | `EventsService.toRecord` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:247` |
| `EventsService.match` | 1 | `EventFilterSqlService.compile` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:260` |
| `EventsService.query` | 1 | `queryAnalytical` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:295` |
| `CatalogBuilderService.map(…)` | 1 | `CatalogBuilderService.buildNode` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:149` |
| `CatalogBuilderService.checkReferences` | 1 | `CatalogBuilderService.visit` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:166` |
| `CatalogBuilderService.groupChildren` | 1 | `CatalogBuilderService.sort(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:186` |
| `CatalogBuilderService.toUnit` | 1 | `CatalogBuilderService.find(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:239` |
| `CatalogBuilderService.map(…)` | 1 | `CatalogBuilderService.buildMeasure` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:286` |
| `MeasuresService.map(…)` | 1 | `MeasuresService.toMeasureEntity` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:193` |
| `MeasuresService.evaluate` | 1 | `MeasuresService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:201` |
| `MeasuresService.map(…)` | 1 | `MeasuresService.evaluate` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:220` |
| `GroupingService.assertTagsAllowed` | 1 | `GroupingService.rejectBlocked` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:49` |
| `GroupingService.byRank` | 1 | `GroupingService.toSorted(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:62` |
| `GroupingService.toSorted(…)` | 1 | `NaturalOrderService.compareText` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:63` |
| `GroupingService.formatDatePeriod` | 1 | `GroupingService.writeDay` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:69` |
| `GroupingService.resolveLevel` | 1 | `GroupingService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:161` |
| `GroupingService.map(…)` | 1 | `GroupingService.isTimeEntry` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:177` |
| `GroupingService.splitKey` | 1 | `GroupingService.find(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:190` |
| `GroupingService.map(…)` | 1 | `GroupingService.resolveLevel` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:326` |
| `GroupingService.sanitizeLevels` | 1 | `GroupingService.keepLevel` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:336` |
| `GroupingSqlService.flatMap(…)` | 1 | `GroupingSqlService.toTimeEntry` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-sql/grouping-sql.service.ts:162` |
| `GroupingSqlService.toTagged` | 1 | `GroupingSqlService.anyOf` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-sql/grouping-sql.service.ts:179` |
| `GroupingSqlService.anyOf` | 1 | `GroupingSqlService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-sql/grouping-sql.service.ts:191` |
| `GroupingSqlService.map(…)` | 1 | `GroupingSqlService.bind` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-sql/grouping-sql.service.ts:193` |
| `GroupingSqlService.compile` | 1 | `GroupingSqlService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-sql/grouping-sql.service.ts:257` |
| `GroupingSqlService.map(…)` | 1 | `GroupingSqlService.toLevel` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-sql/grouping-sql.service.ts:262` |
| `PaginationService.cut` | 1 | `PaginationService.place` | `projects/caelundas/caelundas-api/src/modules/events/modules/pagination/pagination.service.ts:34` |
| `SelectionService.apply` | 1 | `SelectionService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/selection/selection.service.ts:90` |
| `SelectionService.map(…)` | 1 | `SelectionService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/selection/selection.service.ts:100` |
| `SelectionService.filter(…)` | 1 | `SelectionService.some(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/selection/selection.service.ts:115` |
| `CalendarEventsFilterService.toFilterPath` | 1 | `GroupingPeriodsService.normalizeField` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:118` |
| `CalendarEventsFilterService.toNestedGroup` | 1 | `CalendarEventsFilterService.appendFilterItem` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:177` |
| `CalendarEventsFilterService.toFilterGroup` | 1 | `CalendarEventsFilterService.appendFilterItem` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:212` |
| `CalendarEventsInputService.validateSortTag` | 1 | `CalendarEventsInputService.assertBareTagKey` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:272` |
| `CalendarEventsInputService.toFilterGroup` | 1 | `CalendarEventsFilterService.toFilterGroup` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:330` |
| `CalendarEventsInputService.map(…)` | 1 | `CalendarEventsInputService.toGroupLevel` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:354` |
| `CalendarEventsInputService.toSort` | 1 | `CalendarEventsInputService.parseSortLevel` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:403` |
| `MeasureSqlService.addStatement` | 1 | `MeasureSqlService.addColumn` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-sql/measure-sql.service.ts:106` |
| `MeasureSqlService.toNumbered` | 1 | `MeasureSqlService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-sql/measure-sql.service.ts:201` |
| `MeasureSqlService.filter(…)` | 1 | `MeasureSqlService.some(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-sql/measure-sql.service.ts:234` |
| `MeasureSqlService.clauses` | 1 | `MeasureSqlService.toProgressive` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-sql/measure-sql.service.ts:254` |
| `MeasureSqlService.map(…)` | 1 | `MeasureSqlService.clauses` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-sql/measure-sql.service.ts:261` |
| `MeasureSqlService.map(…)` | 1 | `MeasureSqlService.clauses` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-sql/measure-sql.service.ts:268` |
| `MeasureSqlService.map(…)` | 1 | `MeasureSqlService.toNumbered` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-sql/measure-sql.service.ts:279` |
| `ZonedDaysService.readZonedStart` | 1 | `ZonedDaysService.offsetAt` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/modules/zoned-days/zoned-days.service.ts:25` |
| `ZonedDaysService.offsetAt` | 1 | `ZonedDaysService.read` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/modules/zoned-days/zoned-days.service.ts:36` |
| `ZonedDaysService.read` | 1 | `ZonedDaysService.find(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/modules/zoned-days/zoned-days.service.ts:38` |
| `CalendarEventsMeasureService.listSuffixes` | 1 | `CalendarEventsMeasureService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:117` |
| `CalendarEventsMeasureService.readMeasure` | 1 | `CalendarEventsMeasureService.read` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:178` |
| `CalendarEventsMeasureService.evaluate` | 1 | `MeasuresService.evaluate` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:192` |
| `CalendarEventsMeasureService.map(…)` | 1 | `CalendarEventsMeasureService.read` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:206` |
| `CalendarEventsMeasureService.flatMap(…)` | 1 | `CalendarEventsMeasureService.read` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:217` |
| `CalendarEventsMeasureService.map(…)` | 1 | `CalendarEventsMeasureService.evaluate` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:224` |
| `CalendarEventsMeasureService.map(…)` | 1 | `CalendarEventsMeasureService.evaluate` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:230` |
| `CalendarEventsMeasureService.during` | 1 | `GroupingPeriodsService.normalizeField` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:318` |
| `CalendarEventsMeasureService.some(…)` | 1 | `CalendarEventsMeasureService.during` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:324` |
| `CalendarEventsMeasureService.map(…)` | 1 | `CalendarEventsMeasureService.listSuffixes` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:348` |
| `CalendarEventsMeasureService.map(…)` | 1 | `CalendarEventsMeasureService.toMeasures` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:367` |
| `CalendarEventsMeasureService.toSorted(…)` | 1 | `CalendarEventsMeasureService.compareGroupNodes` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:397` |
| `CalendarEventsMeasureService.resolveSpan` | 1 | `CalendarEventsMeasureService.toSpan` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:405` |
| `CalendarEventsReadService.map(…)` | 1 | `GroupingService.describe` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:105` |
| `CalendarEventsReadService.toSorted(…)` | 1 | `NaturalOrderService.compareNaturalPaths` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:109` |
| `CalendarEventsReadService.isDatasetSummary` | 1 | `CalendarEventsReadService.every(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:128` |
| `CalendarEventsReadService.map(…)` | 1 | `SortingService.listPlaces` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:158` |
| `CalendarEventsResolver.calendarEvents` | 1 | `CalendarEventsReadService.read` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/calendar-events.resolver.ts:30` |
| `CalendarTagsResolver.tags` | 1 | `CalendarTagsService.read` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-tags/calendar-tags.resolver.ts:25` |
| `HealthResolver.health` | 1 | `HealthService.isHealthy` | `projects/caelundas/caelundas-api/src/modules/health/health.resolver.ts:19` |
| `MetricsResolver.metrics` | 1 | `MeasuresService.describe` | `projects/caelundas/caelundas-api/src/modules/metrics/metrics.resolver.ts:22` |
| `collectSubsetEdges` | 1 | `pairKey` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/modules/skyfield-compound-aspects/skyfield-compound-aspects.utilities.ts:10` |
| `combinations` | 1 | `pick` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/modules/skyfield-compound-aspects/skyfield-compound-aspects.utilities.ts:37` |
| `getIndexedEdge` | 1 | `pairKey` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/modules/skyfield-compound-aspects/skyfield-compound-aspects.utilities.ts:61` |
| `minimumVertexDegree` | 1 | `map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/modules/skyfield-compound-aspects/skyfield-compound-aspects.utilities.ts:74` |
| `SkyfieldCompoundAspectsService.addEdges` | 1 | `pairKey` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/modules/skyfield-compound-aspects/skyfield-compound-aspects.service.ts:37` |
| `SkyfieldCompoundAspectsService.isFocalOnlyRequest` | 1 | `SkyfieldCompoundAspectsService.wants` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/modules/skyfield-compound-aspects/skyfield-compound-aspects.service.ts:243` |
| `SkyfieldCompoundAspectsService.wants` | 1 | `SkyfieldCompoundAspectsService.some(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/modules/skyfield-compound-aspects/skyfield-compound-aspects.service.ts:418` |
| `SkyfieldAspectsService.matchBestSimple` | 1 | `SkyfieldAspectsService.evaluateDefinition` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/skyfield-aspects.service.ts:93` |
| `SkyfieldAspectsService.resolveSimpleDefinitions` | 1 | `SkyfieldAspectsService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/skyfield-aspects.service.ts:120` |
| `SkyfieldBodiesService.constructor` | 1 | `SkyfieldBodiesService.initializeEphemeris` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-bodies/skyfield-bodies.service.ts:30` |
| `SkyfieldBodiesService.eclipticToEquatorial` | 1 | `SkyfieldBodiesService.normalizeDegrees` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-bodies/skyfield-bodies.service.ts:166` |
| `SkyfieldBodiesService.toPlacement` | 1 | `SkyfieldBodiesService.computeCoordinates` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-bodies/skyfield-bodies.service.ts:222` |
| `SkyfieldColorsService.formatSkyDefinitions` | 1 | `SkyfieldColorsService.readColor` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-colors/skyfield-colors.service.ts:30` |
| `SkyfieldColorsService.readColor` | 1 | `SkyfieldColorsService.from(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-colors/skyfield-colors.service.ts:43` |
| `SkyfieldInputService.color` | 1 | `SkyfieldInputService.transform(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:38` |
| `SkyfieldInputService.transform(…)` | 1 | `SkyfieldColorsService.readColor` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:43` |
| `SkyfieldInputService.slugList` | 1 | `SkyfieldInputService.transform(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:117` |
| `SkyfieldInputService.map(…)` | 1 | `SkyfieldInputService.toSlug` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:125` |
| `SkyfieldInputService.parse` | 1 | `SkyfieldInputService.createInputSchema` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:138` |
| `SkyfieldInputService.selectConstellationBoundaries` | 1 | `SkyfieldInputService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:152` |
| `SkyfieldInputService.filter(…)` | 1 | `SkyfieldInputService.toSlug` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:159` |
| `SkyfieldInputService.selectConstellationSegments` | 1 | `SkyfieldInputService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:172` |
| `SkyfieldInputService.filter(…)` | 1 | `SkyfieldInputService.toSlug` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:179` |
| `SkyfieldInputService.snap` | 1 | `SkyfieldInputService.bucket` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:189` |
| `SkyfieldSiderealTimeService.localDegrees` | 1 | `SkyfieldSiderealTimeService.greenwichMeanHours` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sidereal-time/skyfield-sidereal-time.service.ts:46` |
| `SkyfieldSiderealTimeService.startingDegrees` | 1 | `SkyfieldSiderealTimeService.localDegrees` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sidereal-time/skyfield-sidereal-time.service.ts:59` |
| `SkyfieldProjectionService.formatPolyline` | 1 | `SkyfieldProjectionService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-projection/skyfield-projection.service.ts:35` |
| `SkyfieldProjectionService.project` | 1 | `SkyfieldProjectionService.tangentOfHalfAngle` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-projection/skyfield-projection.service.ts:55` |
| `SkyfieldAlmanacService.from(…)` | 1 | `SkyfieldAlmanacService.toEclipticPoint` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-almanac/skyfield-almanac.service.ts:54` |
| `SkyfieldAlmanacService.from(…)` | 1 | `SkyfieldAlmanacService.toEclipticPoint` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-almanac/skyfield-almanac.service.ts:62` |
| `SkyfieldAlmanacService.formatHeliosPoints` | 1 | `SkyfieldAlmanacService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-almanac/skyfield-almanac.service.ts:72` |
| `SkyfieldAlmanacService.from(…)` | 1 | `SkyfieldAlmanacService.toEclipticPoint` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-almanac/skyfield-almanac.service.ts:142` |
| `SkyfieldAlmanacService.formatSeasonLabels` | 1 | `SkyfieldAlmanacService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-almanac/skyfield-almanac.service.ts:154` |
| `SkyfieldAlmanacService.formatSignSubdivisions` | 1 | `SkyfieldAlmanacService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-almanac/skyfield-almanac.service.ts:297` |
| `SkyfieldBoundariesService.stepEdge` | 1 | `SkyfieldBoundariesService.from(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-boundaries/skyfield-boundaries.service.ts:42` |
| `SkyfieldBoundariesService.map(…)` | 1 | `SkyfieldProjectionService.formatPolyline` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-boundaries/skyfield-boundaries.service.ts:84` |
| `SkyfieldBoundariesService.interpolatePolyline` | 1 | `SkyfieldBoundariesService.reduce(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-boundaries/skyfield-boundaries.service.ts:103` |
| `SkyfieldBoundariesService.reduce(…)` | 1 | `SkyfieldBoundariesService.stepEdge` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-boundaries/skyfield-boundaries.service.ts:113` |
| `SkyfieldEclipticService.from(…)` | 1 | `SkyfieldEclipticService.toEclipticPoint` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:56` |
| `SkyfieldEclipticService.from(…)` | 1 | `SkyfieldEclipticService.toEclipticPoint` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:63` |
| `SkyfieldEclipticService.resolveSigns` | 1 | `SkyfieldEclipticService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:144` |
| `SkyfieldEclipticService.map(…)` | 1 | `SkyfieldEclipticService.formatAspectEntry` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:170` |
| `SkyfieldEclipticService.formatBodies` | 1 | `SkyfieldEclipticService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:186` |
| `SkyfieldEclipticService.map(…)` | 1 | `SkyfieldProjectionService.formatPolyline` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:249` |
| `SkyfieldEclipticService.map(…)` | 1 | `SkyfieldProjectionService.formatPolyline` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:311` |
| `SkyfieldEclipticService.flatMap(…)` | 1 | `SkyfieldEclipticService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:313` |
| `SkyfieldEclipticService.toPoint` | 1 | `SkyfieldEclipticService.toEclipticPoint` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:397` |
| `SkyfieldEclipticService.trace` | 1 | `SkyfieldEclipticService.from(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:404` |
| `SkyfieldEclipticService.from(…)` | 1 | `SkyfieldEclipticService.toPoint` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:405` |
| `SkyfieldLinesService.formatStroke` | 1 | `SkyfieldColorsService.readColor` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-lines/skyfield-lines.service.ts:43` |
| `SkyfieldLinesService.from(…)` | 1 | `SkyfieldLinesService.toSkyPoint` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-lines/skyfield-lines.service.ts:62` |
| `SkyfieldLinesService.map(…)` | 1 | `SkyfieldProjectionService.formatPolyline` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-lines/skyfield-lines.service.ts:130` |
| `SkyfieldStarsService.formatGlowGroup` | 1 | `SkyfieldStarsService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-stars/skyfield-stars.service.ts:155` |
| `SkyfieldStarsService.formatStarGroups` | 1 | `SkyfieldStarsService.from(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-stars/skyfield-stars.service.ts:169` |
| `SkyfieldStarsService.from(…)` | 1 | `SkyfieldStarsService.colorFromIndex` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-stars/skyfield-stars.service.ts:181` |
| `SkyfieldStarsService.map(…)` | 1 | `SkyfieldStarsService.renderStar` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-stars/skyfield-stars.service.ts:197` |
| `SkyfieldStarsService.filter(…)` | 1 | `SkyfieldStarsService.isRendered` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-stars/skyfield-stars.service.ts:198` |
| `SkyfieldViewService.debugViewport` | 1 | `SkyfieldViewService.formatDebugOverlay` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-view/skyfield-view.service.ts:46` |
| `SkyfieldViewService.formatDebugOverlay` | 1 | `SkyfieldViewService.formatRing` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-view/skyfield-view.service.ts:66` |
| `SkyfieldViewService.buildViewport` | 1 | `SkyfieldViewService.debugViewport` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-view/skyfield-view.service.ts:121` |
| `SkyfieldCatalogService.parseWheel` | 1 | `SkyfieldCatalogService.find(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/skyfield-catalog.service.ts:135` |
| `SkyfieldCatalogService.map(…)` | 1 | `SkyfieldCatalogService.toSorted(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/skyfield-catalog.service.ts:213` |
| `SkyfieldCatalogService.flatMap(…)` | 1 | `SkyfieldCatalogService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/skyfield-catalog.service.ts:260` |
| `SkyfieldResolver.skyfield` | 1 | `SkyfieldCatalogService.build` | `projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.resolver.ts:25` |

</details>
<!-- callidescope:end -->
