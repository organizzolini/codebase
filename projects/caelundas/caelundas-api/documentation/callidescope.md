<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/caelundas/caelundas-api`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 831 |
| Files | 141 |
| Calls traced | 784 |
| Call stacks | 41 |
| Deepest stack | 14 |
| Stacks through recursion | 3 |
| Unfollowable calls | 21 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `CalendarEventsResolver.calendarEvents`** — depth ≥ 14 · decorated-method

```text
🚀 CalendarEventsResolver.calendarEvents(input: CalendarEventsInput): Promise<CalendarEventsAnswer> [projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/calendar-events.resolver.ts:30]
   ↳ Filters, groups, sorts, selects and pages calendar events in one query.
  └─> CalendarEventsReadService.read(input: CalendarEventsInput): Promise<CalendarEventsAnswer> [projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:328]
     ↳ Evaluates one calendarEvents query and returns its paged groups or events.
    └─> CalendarEventsReadService.readEvents(…): Promise<{ eventPage?: { nodes: { durationMinutes: null | number; end: Date | string; id: string; name: null | string; note: string; start: Date | string; startLocalDay: string; startLocalHour: number; tags: { ...; }[]; timezone: string; }[]; pageInfo: { ...; }; totalCount: number; } | null; groupPage?: { ...; } | nu... [projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:234]
       ↳ Evaluates a full calendarEvents query by loading matching events.
      └─> CalendarEventsReadService.loadEvents(parsed: ParsedCalendarEventsInput, index: TagIndex): Promise<EventRecord[]> [projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:170]
         ↳ Loads filtered events and applies event-level sorting for ungrouped queries.
        └─> EventsService.findEvents(…): Promise<EventRecord[]> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:294]
           ↳ Events in the range and meeting the filter, earliest first, with their tags and group keys.
          └─> FilteringService.compile(…): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:166]
             ↳ The filter as a test of an event. Unfinished rules drop; an empty tree is `null`.
            └─> FilteringService.compileGroup(group: EventFilterGroup, index: TagIndex): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:49]
               ↳ Joins a group's tests under its combinator; none when it holds none.
              └─> FilteringService.compileRule(rule: EventFilterRule, index: TagIndex): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:85]
                 ↳ Compiles one rule by its field, flipping it when the rule is negated.
                └─> FilteringService.compileTagRule(…): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:130]
                   ↳ Compiles a tag rule. Time keys test their edge; picked tags match their descendants; unknown keys match nothing.
                  └─> EventFilterCalendarFieldsService.compileTimeKey(key: string): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:202]
                     ↳ Turns one time key or bare time period id into a test of an event, or null.
                    └─> EventFilterTimeKeysService.compileTimeKey(key: string): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:228]
                       ↳ Turns one time key or bare time period id into a test of an event, or null.
                      └─> EventFilterTimeKeysService.parseTimeKey(key: string): null | ParsedTimeKey [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:302]
                         ↳ Parses a time key (`<period>_<value>`, `end_<period>_<value>`, `during_<period>_<value>`), or null.
                        └─> EventFilterTimeKeysService.parsePeriodRange(period: "day" | "month" | "week" | "year", raw: string): DateRange | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:69]
                           ↳ Reads a `year`, `month`, `week`, or `day` value into its first and last local day.
                          └─> EventFilterTimeKeysService.readValidDay(raw: string): null | string [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:180]
                             ↳ Validates a `YYYY_MM_DD` string as a real calendar day in `YYYY-MM-DD` form.
```

**2. `CalendarTagsResolver.tags`** — depth ≥ 13 · decorated-method

```text
🚀 CalendarTagsResolver.tags(input: CalendarEventsInput): Promise<GraphQLData<EventTagRootEntity>[]> [projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-tags/calendar-tags.resolver.ts:25]
   ↳ Every tag root and its tags, counting the events that meet filtering, then derived roots.
  └─> CalendarTagsService.read(input: CalendarEventsInput): Promise<GraphQLData<EventTagRootEntity>[]> [projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-tags/calendar-tags.service.ts:38]
     ↳ Validates inputs, counts tag facets over matching events, and appends derived roots.
    └─> EventsService.findFacets(…): Promise<{ values: { alsoUnder: string[]; count: number; depth: number; path: string; icon: null | string; id: string; isDefaultGroup: boolean; isFilterable: boolean; isGroupable: boolean; isSelectable: boolean; isSortable: boolean; name: string; note: null | string; slug: string; }[]; ... 9 more ...; slug: string; }... [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:328]
       ↳ Every tag root and its tags, counting events in the range and filter.
      └─> EventsService.findEvents(…): Promise<EventRecord[]> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:294]
         ↳ Events in the range and meeting the filter, earliest first, with their tags and group keys.
        └─> FilteringService.compile(…): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:166]
           ↳ The filter as a test of an event. Unfinished rules drop; an empty tree is `null`.
          └─> FilteringService.compileGroup(group: EventFilterGroup, index: TagIndex): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:49]
             ↳ Joins a group's tests under its combinator; none when it holds none.
            └─> FilteringService.compileRule(rule: EventFilterRule, index: TagIndex): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:85]
               ↳ Compiles one rule by its field, flipping it when the rule is negated.
              └─> FilteringService.compileTagRule(…): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:130]
                 ↳ Compiles a tag rule. Time keys test their edge; picked tags match their descendants; unknown keys match nothing.
                └─> EventFilterCalendarFieldsService.compileTimeKey(key: string): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:202]
                   ↳ Turns one time key or bare time period id into a test of an event, or null.
                  └─> EventFilterTimeKeysService.compileTimeKey(key: string): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:228]
                     ↳ Turns one time key or bare time period id into a test of an event, or null.
                    └─> EventFilterTimeKeysService.parseTimeKey(key: string): null | ParsedTimeKey [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:302]
                       ↳ Parses a time key (`<period>_<value>`, `end_<period>_<value>`, `during_<period>_<value>`), or null.
                      └─> EventFilterTimeKeysService.parsePeriodRange(period: "day" | "month" | "week" | "year", raw: string): DateRange | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:69]
                         ↳ Reads a `year`, `month`, `week`, or `day` value into its first and last local day.
                        └─> EventFilterTimeKeysService.readValidDay(raw: string): null | string [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:180]
                           ↳ Validates a `YYYY_MM_DD` string as a real calendar day in `YYYY-MM-DD` form.
```

**3. `MetricsResolver.metrics`** — depth ≥ 11 · decorated-method

```text
🚀 MetricsResolver.metrics(): Promise<GraphQLData<MetricCatalogEntity>> [projects/caelundas/caelundas-api/src/modules/metrics/metrics.resolver.ts:22]
   ↳ The measures and the metrics a calendarEvents query may name.
  └─> MeasuresService.describe(): Promise<GraphQLData<MetricCatalogEntity>> [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:345]
     ↳ The catalog as the GraphQL query answers it.
    └─> MeasuresService.getCatalog(): Promise<MetricCatalog> [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:405]
       ↳ The catalog, loaded on first use and kept; a failed load retries next call.
      └─> MeasuresService.load(): Promise<MetricCatalog> [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:194]
         ↳ Reads the measures, metrics and expression trees, and builds the catalog.
        └─> MeasuresService.buildCatalog(rows: MetricCatalogRows): MetricCatalog [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:269]
           ↳ Builds the catalog from table rows and populates derived metric flags.
          └─> CatalogBuilderService.buildCatalog(rows: MetricCatalogRows): MetricCatalog [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:303]
             ↳ Builds the catalog from the table rows and the code registry.
            └─> CatalogBuilderService.buildMetrics(…): Map<string, CatalogMetric> [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:80]
               ↳ Every metric of the rows, each with the tree its `expression_id` roots, its derived parts not yet set.
              └─> CatalogBuilderService.buildNode(row: MetricExpression, context: ExpressionContext): ExpressionNode (cycle) [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:115]
                 ↳ One node of a tree and everything beneath it.
                └─> CatalogBuilderService.buildOperator(row: MetricExpression, context: ExpressionContext): ExpressionNode (cycle) [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:143]
                   ↳ An operator node and its operands, checked to be as many as it takes.
                  └─> CatalogBuilderService.map(…)(child: MetricExpression): ExpressionNode (cycle) [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:151]
                    └─> CatalogBuilderService.lookup(slugs: ReadonlyMap<string, string>, id: null | string | undefined): string [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:225]
                       ↳ The slug an id stands for, or a throw when no row has the id.
```

<details>
<summary>38 more call stacks</summary>

**4. `SkyfieldResolver.skyfield`** — depth ≥ 10 · decorated-method

```text
🚀 SkyfieldResolver.skyfield(input: GraphQLData<SkyfieldInput>): GraphQLData<SkyfieldEntity> [projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.resolver.ts:23]
   ↳ The skyfield for a place and a window size.
  └─> SkyfieldCatalogService.build(input: GraphQLData<SkyfieldInput>): Skyfield [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/skyfield-catalog.service.ts:149]
     ↳ Builds the sky for a query from memory, caching by snapped input.
    └─> SkyfieldCatalogService.draw(input: ParsedSkyfieldInput): Skyfield [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/skyfield-catalog.service.ts:62]
       ↳ Draws the sky for a snapped input using pure astronomical coordinates and geometric ecliptic divisions.
      └─> SkyfieldBodiesService.compute(time: Date, requested: readonly string[]): SkyfieldBodyPlacement[] [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-bodies/skyfield-bodies.service.ts:255]
         ↳ Computes geocentric sky positions for the requested body slugs (`all` for all twenty bodies) at `time`.
        └─> SkyfieldBodiesService.toPlacement(…): SkyfieldBodyPlacement | undefined [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-bodies/skyfield-bodies.service.ts:222]
           ↳ Builds a `SkyfieldBodyPlacement` for one body definition when coordinates succeed.
          └─> SkyfieldBodiesService.computeCoordinates(…): { declinationDegrees: number; eclipticLongitudeDegrees: number; rightAscensionHours: number; } | undefined (cycle) [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-bodies/skyfield-bodies.service.ts:63]
             ↳ Computes equatorial and ecliptic coordinates for a single body at Julian day `jd`.
            └─> SkyfieldBodiesService.computeOpposite(…): { declinationDegrees: number; eclipticLongitudeDegrees: number; rightAscensionHours: number; } | undefined (cycle) [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-bodies/skyfield-bodies.service.ts:140]
               ↳ Computes coordinates antipodal to another body (used for the South Lunar Node).
              └─> SkyfieldBodiesService.computeLunarApsis(…): { declinationDegrees: number; eclipticLongitudeDegrees: number; rightAscensionHours: number; } | undefined [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-bodies/skyfield-bodies.service.ts:107]
                 ↳ Computes lunar apogee or perigee from osculating Moon orbital elements.
                └─> SkyfieldBodiesService.eclipticToEquatorial(…): { declinationDegrees: number; rightAscensionHours: number; } [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-bodies/skyfield-bodies.service.ts:166]
                   ↳ Converts ecliptic longitude and latitude (degrees) into equatorial RA hours and Dec degrees.
                  └─> SkyfieldBodiesService.normalizeDegrees(degrees: number): number [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-bodies/skyfield-bodies.service.ts:212]
                     ↳ Wraps an angle in degrees into `[0, 360)`.
```

**5. `CalendarEventsInputService.toFilterGroup`** — depth 9 · orphan-root

```text
🚀 CalendarEventsInputService.toFilterGroup(…): EventFilterGroupInput | null [projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:332]
   ↳ Converts top-level FilterItemInput entries into an AND-ed EventFilterGroupInput.
  └─> CalendarEventsFilterService.toFilterGroup(…): EventFilterGroupInput | null [projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:276]
     ↳ Converts top-level FilterItemInput entries into an AND-ed EventFilterGroupInput.
    └─> CalendarEventsFilterService.appendFilterItem(…): void (cycle) [projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:47]
       ↳ Appends one FilterItemInput as a rule or nested group, pushing negation down via De Morgan.
      └─> CalendarEventsFilterService.toNestedGroup(…): EventFilterGroupInput (cycle) [projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:241]
         ↳ Converts one nested group FilterItemInput into an EventFilterGroupInput.
        └─> CalendarEventsFilterService.toFilterRule(…): EventFilterRuleInput [projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:212]
           ↳ Converts one rule FilterItemInput into an EventFilterRuleInput.
          └─> CalendarEventsFilterService.toFilterPath(…): string[] [projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:175]
             ↳ Converts an optional rule field into a FilteringService path array, rejecting tag: prefixes and blocked fields.
            └─> CalendarEventsFilterService.assertTagFieldAllowed(…): void [projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:86]
               ↳ Validates that a tag rule field names a known, allowed tag or a structural ancestor of permitted descendants.
              └─> CalendarEventsFilterService.every(…)(value: string): boolean [projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:110]
                └─> CalendarEventsFilterService.isPermittedDescendant(value: string, ancestorId: string, index: TagIndex): boolean [projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:152]
                   ↳ Whether a tag key names a permitted filterable or groupable descendant of an ancestor tag.
```

**6. `EventFilterCalendarFieldsService.anonymous`** — depth 4 · orphan-root

```text
🚀 EventFilterCalendarFieldsService.anonymous(op: string, list: readonly string[]): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:190]
  └─> EventFilterCalendarFieldsService.compileDurationRule(operator: string, values: readonly string[]): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:74]
     ↳ The picked duration buckets, as a test of an event's whole minutes.
    └─> EventFilterValuesService.readTexts(values: readonly string[]): string[] [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-values/event-filter-values.service.ts:136]
       ↳ Reads a list of distinct non-empty strings, dropping anything else.
      └─> EventFilterValuesService.filter(…)(value: string): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-values/event-filter-values.service.ts:137]
```

**7. `EventFilterCalendarFieldsService.anonymous`** — depth 4 · orphan-root

```text
🚀 EventFilterCalendarFieldsService.anonymous(op: string, list: readonly string[]): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:192]
  └─> EventFilterCalendarFieldsService.compileHourRule(operator: string, values: readonly string[]): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:101]
     ↳ A range of hours the event starts in, as a test of an event.
    └─> EventFilterValuesService.readIntegerRange(…): [number, number] | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-values/event-filter-values.service.ts:57]
       ↳ Reads a pair of whole numbers from `minimum` to `maximum` in order, or `null`.
      └─> EventFilterValuesService.readInteger(value: string): number [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-values/event-filter-values.service.ts:27]
         ↳ Reads a whole number written as digits with an optional sign, or `NaN`.
```

**8. `EventFilterCalendarFieldsService.anonymous`** — depth 4 · orphan-root

```text
🚀 EventFilterCalendarFieldsService.anonymous(op: string, list: readonly string[]): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:194]
  └─> EventFilterCalendarFieldsService.compileWeekdayRule(operator: string, values: readonly string[]): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:147]
     ↳ The picked weekdays, from Sunday as 0, as a test of an event's start day.
    └─> EventFilterValuesService.readIntegers(…): number[] [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-values/event-filter-values.service.ts:80]
       ↳ Reads distinct whole numbers in bounds, in first-appearance order.
      └─> EventFilterValuesService.readInteger(value: string): number [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-values/event-filter-values.service.ts:27]
         ↳ Reads a whole number written as digits with an optional sign, or `NaN`.
```

**9. `GroupingService.week`** — depth 4 · orphan-root

```text
🚀 GroupingService.week(): string [projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:126]
  └─> GroupingPeriodsService.listKeys(period: CoveredPeriod, days: DateRange, prefix?: string): string[] [projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-periods/grouping-periods.service.ts:156]
     ↳ The time keys of every period the local days touch, earliest first.
    └─> GroupingPeriodsService.startOf(period: CoveredPeriod, day: string): string [projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-periods/grouping-periods.service.ts:114]
       ↳ The first day of the period a day falls in.
      └─> GroupingPeriodsService.readDay(day: string): number [projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-periods/grouping-periods.service.ts:107]
         ↳ The UTC midnight a YYYY-MM-DD day begins at, or NaN for a malformed day.
```

**10. `SortingService.compare`** — depth ≥ 4 · orphan-root

```text
🚀 SortingService.compare(left: GroupNode, right: GroupNode): number [projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:222]
  └─> SortingService.compareGroup(…): number [projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:143]
     ↳ How two groups order under one sort level.
    └─> SortingService.placeGroup(node: GroupNode, prefix: string | undefined, ranks: TagRanks): number [projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:104]
       ↳ Where a group falls by a tag: the lowest place of any tag its events carry beneath it.
      └─> SortingService.placeTags(…): number [projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:117]
         ↳ Where tags fall by a sort's tag: the lowest place of any beneath it, or past every one, so untagged ones come last…
```

**11. `SkyfieldCatalogService.onModuleInit`** — depth 3 · lifecycle

```text
🚀 SkyfieldCatalogService.onModuleInit(): Promise<void> [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/skyfield-catalog.service.ts:176]
   ↳ Reads the stars and constellation figures from the database, and sorts the stars brightest first, which is the order…
  └─> SkyfieldCatalogService.map(…)(…): { brightestMagnitude: number | undefined; designation: string; edgeCount: number; faintestMagnitude: number | undefined; isZodiac: boolean; name: string; starCount: number; stars: SkyfieldConstellationStar[]; } [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/skyfield-catalog.service.ts:185]
    └─> SkyfieldCatalogService.toSorted(…)(a: SkyfieldConstellationStar, b: SkyfieldConstellationStar): number [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/skyfield-catalog.service.ts:203]
```

**12. `EventFilterCalendarFieldsService.anonymous`** — depth 3 · orphan-root

```text
🚀 EventFilterCalendarFieldsService.anonymous(op: string, list: readonly string[]): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:189]
  └─> EventFilterCalendarFieldsService.compileDateRule(operator: string, values: readonly string[]): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:54]
     ↳ A range of local days the event overlaps, as a test of an event.
    └─> EventFilterValuesService.readDateRange(values: readonly string[]): [string, string] | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-values/event-filter-values.service.ts:36]
       ↳ Reads a pair of `YYYY-MM-DD` days in order, or `null`.
```

**13. `EventFilterCalendarFieldsService.anonymous`** — depth 3 · orphan-root

```text
🚀 EventFilterCalendarFieldsService.anonymous(op: string, list: readonly string[]): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:193]
  └─> EventFilterCalendarFieldsService.compileTextRule(operator: string, values: readonly string[]): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:122]
     ↳ Text found in an event's name or note, whatever its case.
    └─> EventFilterCalendarFieldsService.choose(…)(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:140]
```

**14. `MeasuresService.anonymous`** — depth 3 · orphan-root

```text
🚀 MeasuresService.anonymous(…): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:117]
  └─> MeasuresService.sum(values: readonly number[]): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:218]
     ↳ The sum of numbers; 0 for none.
    └─> MeasuresService.reduce(…)(total: number, value: number): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:219]
```

**15. `MeasuresService.anonymous`** — depth 3 · orphan-root

```text
🚀 MeasuresService.anonymous(…): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:124]
  └─> MeasuresService.unionMinutes(spans: readonly (readonly [number, number])[]): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:234]
     ↳ The minutes the spans cover, the overlaps counted once.
    └─> MeasuresService.toSorted(…)(left: readonly [number, number], right: readonly [number, number]): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:239]
```

**16. `MeasuresService.anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 MeasuresService.anonymous(…): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:126]
  └─> MeasuresService.map(…)(event: EventRecord): string | number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:127]
    └─> MeasuresService.readerOf(read: EventReader | null): EventReader [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:209]
       ↳ The reader of a measure that reads each event's value, else a throw.
```

**17. `MeasuresService.maximum`** — depth ≥ 3 · orphan-root

```text
🚀 MeasuresService.maximum(…): number | null [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:146]
  └─> MeasuresService.extreme(…): number | null [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:85]
     ↳ The extreme value read from `events`, chosen by `pick`; none for no events.
    └─> MeasuresService.readerOf(read: EventReader | null): EventReader [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:209]
       ↳ The reader of a measure that reads each event's value, else a throw.
```

**18. `MeasuresService.minimum`** — depth ≥ 3 · orphan-root

```text
🚀 MeasuresService.minimum(…): number | null [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:150]
  └─> MeasuresService.extreme(…): number | null [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:85]
     ↳ The extreme value read from `events`, chosen by `pick`; none for no events.
    └─> MeasuresService.readerOf(read: EventReader | null): EventReader [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:209]
       ↳ The reader of a measure that reads each event's value, else a throw.
```

**19. `MeasuresService.anonymous`** — depth 3 · orphan-root

```text
🚀 MeasuresService.anonymous(events: readonly EventRecord[]): number | null [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:156]
  └─> MeasuresService.listDurations(events: readonly EventRecord[]): number[] [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:186]
     ↳ The durations of the events that last, ascending, in minutes.
    └─> MeasuresService.toSorted(…)(left: number, right: number): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:190]
```

**20. `MeasuresService.anonymous`** — depth 3 · orphan-root

```text
🚀 MeasuresService.anonymous(events: readonly EventRecord[]): number | null [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:157]
  └─> MeasuresService.listDurations(events: readonly EventRecord[]): number[] [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:186]
     ↳ The durations of the events that last, ascending, in minutes.
    └─> MeasuresService.toSorted(…)(left: number, right: number): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:190]
```

**21. `MeasuresService.anonymous`** — depth 3 · orphan-root

```text
🚀 MeasuresService.anonymous(…): number | null [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:158]
  └─> MeasuresService.listDurations(events: readonly EventRecord[]): number[] [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:186]
     ↳ The durations of the events that last, ascending, in minutes.
    └─> MeasuresService.toSorted(…)(left: number, right: number): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:190]
```

**22. `MeasuresService.sum`** — depth ≥ 3 · orphan-root

```text
🚀 MeasuresService.sum(…): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:174]
  └─> MeasuresService.sum(values: readonly number[]): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:218]
     ↳ The sum of numbers; 0 for none.
    └─> MeasuresService.reduce(…)(total: number, value: number): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:219]
```

**23. `MeasuresService.union`** — depth 3 · orphan-root

```text
🚀 MeasuresService.union(events: readonly EventRecord[]): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:178]
  └─> MeasuresService.unionMinutes(spans: readonly (readonly [number, number])[]): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:234]
     ↳ The minutes the spans cover, the overlaps counted once.
    └─> MeasuresService.toSorted(…)(left: readonly [number, number], right: readonly [number, number]): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:239]
```

**24. `HealthResolver.health`** — depth 2 · decorated-method

```text
🚀 HealthResolver.health(): boolean [projects/caelundas/caelundas-api/src/modules/health/health.resolver.ts:19]
   ↳ Health check query.
  └─> HealthService.isHealthy(): boolean [projects/caelundas/caelundas-api/src/modules/health/health.service.ts:23]
     ↳ Returns true if the service is operational.
```

**25. `transform(…)`** — depth 2 · orphan-root

```text
🚀 transform(…)(origins: string): string[] [projects/caelundas/caelundas-api/src/caelundas-api.constants.ts:11]
  └─> filter(…)(origin: string): boolean [projects/caelundas/caelundas-api/src/caelundas-api.constants.ts:15]
```

**26. `EventFilterTimeKeysService.anonymous`** — depth 2 · orphan-root

```text
🚀 EventFilterTimeKeysService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:259]
  └─> EventFilterTimeKeysService.readWeekday(day: string): number [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:195]
     ↳ The weekday of a YYYY-MM-DD day, Sunday being 0.
```

**27. `EventFilterTimeKeysService.anonymous`** — depth 2 · orphan-root

```text
🚀 EventFilterTimeKeysService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:260]
  └─> EventFilterTimeKeysService.readWeekday(day: string): number [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:195]
     ↳ The weekday of a YYYY-MM-DD day, Sunday being 0.
```

**28. `EventFilterTimeKeysService.anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 EventFilterTimeKeysService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:292]
  └─> EventFilterTimeKeysService.some(…)(test: EventPredicate): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:292]
```

**29. `EventFilterTimeKeysService.anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 EventFilterTimeKeysService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:293]
  └─> EventFilterTimeKeysService.some(…)(test: EventPredicate): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:293]
```

**30. `EventFilterNumbersService.anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 EventFilterNumbersService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-numbers/event-filter-numbers.service.ts:63]
  └─> EventFilterNumbersService.read(event: EventRecord): number [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-numbers/event-filter-numbers.service.ts:58]
```

**31. `EventFilterNumbersService.anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 EventFilterNumbersService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-numbers/event-filter-numbers.service.ts:116]
  └─> EventFilterNumbersService.readTagNumber(name: string | undefined): null | number [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-numbers/event-filter-numbers.service.ts:37]
     ↳ The number a tag's name ends in, such as 6 for Harmonic 6, or none.
```

**32. `FilteringService.anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 FilteringService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:78]
  └─> FilteringService.every(…)(part: EventPredicate): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:78]
```

**33. `FilteringService.anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 FilteringService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:79]
  └─> FilteringService.some(…)(part: EventPredicate): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:79]
```

**34. `FilteringService.anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 FilteringService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:157]
  └─> FilteringService.some(…)(test: EventPredicate): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:157]
```

**35. `FilteringService.anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 FilteringService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:158]
  └─> FilteringService.some(…)(test: EventPredicate): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:158]
```

**36. `GroupingService.duration`** — depth 2 · orphan-root

```text
🚀 GroupingService.duration(): string [projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:115]
  └─> GroupingService.find(…)(candidate: { maximum: number; minimum: number; value: string; }): boolean [projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:117]
```

**37. `SortingService.duration`** — depth 2 · orphan-root

```text
🚀 SortingService.duration(): number [projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:90]
  └─> SortingService.reduce(…)(sum: number, event: EventRecord): number [projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:91]
```

**38. `SortingService.end`** — depth 2 · orphan-root

```text
🚀 SortingService.end(): number [projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:92]
  └─> SortingService.reduce(…)(least: number, event: EventRecord): number [projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:94]
```

**39. `MeasuresService.anonymous`** — depth 2 · orphan-root

```text
🚀 MeasuresService.anonymous(events: readonly EventRecord[]): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:128]
  └─> MeasuresService.map(…)(event: EventRecord): string [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:129]
```

**40. `SkyfieldBodiesService.constructor`** — depth 2 · orphan-root

```text
🚀 SkyfieldBodiesService.constructor(): SkyfieldBodiesService [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-bodies/skyfield-bodies.service.ts:30]
  └─> SkyfieldBodiesService.initializeEphemeris(): number [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-bodies/skyfield-bodies.service.ts:190]
     ↳ Configures Swiss Ephemeris path when `.se1` files exist, falling back to Moshier built-in.
```

**41. `bootstrap`** — depth 2 · orphan-root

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
| `GroupingPeriodsService.toDays` | 8 | `GroupingPeriodsService.periodOf`, `GroupingPeriodsService.periodOfKey`, `GroupingPeriodsService.dayOfValue`, `GroupingPeriodsService.readDay`, `GroupingPeriodsService.writeDay`, `GroupingPeriodsService.startOf`, `GroupingPeriodsService.keyOf`, `GroupingPeriodsService.nextStart` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-periods/grouping-periods.service.ts:209` |
| `GroupingService.tagKeys` | 8 | `GroupingService.pickBeneath`, `GroupingService.pickTimeEntries`, `GroupingService.pickNamed`, `GroupingService.map(…)`, `GroupingService.toSorted(…)`, `GroupingService.pickByDepth`, `GroupingService.map(…)`, `GroupingService.toSorted(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:314` |
| `EventsService.findEvents` | 8 | `EventsService.restrict`, `EventsService.groupTagLinks`, `FilteringService.compile`, `EventsService.toSorted(…)`, `EventsService.filter(…)`, `EventsService.map(…)`, `GroupingService.annotate`, `EventsService.resolveDates` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:294` |

<details>
<summary>350 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `SkyfieldSvgService.build` | 8 | `SkyfieldOptionsService.withDefaults`, `SkyfieldViewService.computeGeometry`, `SkyfieldStarsService.select`, `SkyfieldViewService.computeMotion`, `SkyfieldViewService.buildViewport`, `SkyfieldSvgService.formatBackgroundLayers`, `SkyfieldSvgService.formatForegroundLayers`, `SkyfieldSvgService.assemble` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/skyfield-svg.service.ts:168` |
| `TagsService.toFacets` | 7 | `TagsService.collectParents`, `FacetsService.rankRoots`, `TagsService.filter(…)`, `FacetsService.toFacetRoot`, `NaturalOrderService.toRankedLevels`, `FacetsService.toFacetValue`, `TagsService.sort(…)` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:378` |
| `FilteringService.compileRule` | 7 | `EventFilterNumbersService.isNumberOperator`, `EventFilterNumbersService.compileTagNumberRule`, `FilteringService.compileTagRule`, `EventFilterValuesService.readTexts`, `EventFilterNumbersService.isCalendarNumberRule`, `EventFilterNumbersService.compileCalendarNumberRule`, `EventFilterCalendarFieldsService.compileCalendarRule` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:85` |
| `SkyfieldLinesService.formatConstellationLines` | 7 | `SkyfieldLinesService.filter(…)`, `SkyfieldLinesService.map(…)`, `SkyfieldLinesService.formatStroke`, `SkyfieldLinesService.map(…)`, `SkyfieldLinesService.flatMap(…)`, `SkyfieldProjectionService.formatPolyline`, `SkyfieldLinesService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-lines/skyfield-lines.service.ts:106` |
| `SkyfieldCatalogService.draw` | 7 | `SkyfieldBodiesService.compute`, `SkyfieldAspectsService.compute`, `SkyfieldSvgService.build`, `SkyfieldInputService.selectConstellationSegments`, `SkyfieldSiderealTimeService.startingDegrees`, `SkyfieldCatalogService.parseSignSubdivisions`, `SkyfieldCatalogService.parseWheel` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/skyfield-catalog.service.ts:62` |
| `GroupingService.deriveKeys` | 6 | `GroupingPeriodsService.normalizeField`, `GroupingService.find(…)`, `GroupingPeriodsService.periodOf`, `GroupingService.map(…)`, `GroupingPeriodsService.listKeys`, `GroupingService.coveredDays` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:87` |
| `EventsService.findFacets` | 6 | `EventsService.isDateOnlyFilter`, `EventsService.countTagFacets`, `TagsService.countEvents`, `EventsService.findEvents`, `TagsService.toFacets`, `TagsService.toFacetRows` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:328` |
| `CatalogBuilderService.buildCatalog` | 6 | `CatalogBuilderService.map(…)`, `CatalogBuilderService.buildMetrics`, `CatalogBuilderService.groupChildren`, `CatalogBuilderService.map(…)`, `CatalogBuilderService.map(…)`, `CatalogBuilderService.checkReferences` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:303` |
| `CalendarEventsInputService.parse` | 6 | `CalendarEventsFilterService.toFilterGroup`, `FilteringService.read`, `CalendarEventsInputService.toGrouping`, `CalendarEventsInputService.toSelection`, `CalendarEventsInputService.toSort`, `PaginationService.sanitize` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:298` |
| `CalendarEventsReadService.buildGroupPage` | 6 | `GroupingService.tree`, `SortingService.rank`, `EventsService.rankFacets`, `CalendarEventsMeasureService.orderGroups`, `PaginationService.cut`, `CalendarEventsReadService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:82` |
| `CalendarEventsReadService.readEvents` | 6 | `CalendarEventsReadService.loadEvents`, `CalendarEventsReadService.resolveTimezone`, `CalendarEventsMeasureService.resolveSpan`, `CalendarEventsMeasureService.measureEvents`, `CalendarEventsReadService.buildGroupPage`, `CalendarEventsReadService.buildEventPage` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:234` |
| `SkyfieldCompoundAspectsService.collectQuadruples` | 6 | `SkyfieldCompoundAspectsService.isFocalOnlyRequest`, `SkyfieldCompoundAspectsService.wants`, `combinations`, `SkyfieldCompoundAspectsService.addEdges`, `SkyfieldCompoundAspectsService.matchGrandCross`, `SkyfieldCompoundAspectsService.matchKite` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/modules/skyfield-compound-aspects/skyfield-compound-aspects.service.ts:125` |
| `SkyfieldCompoundAspectsService.collectTriples` | 6 | `SkyfieldCompoundAspectsService.isFocalOnlyRequest`, `SkyfieldCompoundAspectsService.wants`, `combinations`, `SkyfieldCompoundAspectsService.addEdges`, `SkyfieldCompoundAspectsService.matchTriangle`, `SkyfieldCompoundAspectsService.matchApexTriple` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/modules/skyfield-compound-aspects/skyfield-compound-aspects.service.ts:187` |
| `SkyfieldAspectsService.compute` | 6 | `SkyfieldAspectsService.resolveSimpleDefinitions`, `SkyfieldAspectsService.matchBestSimple`, `SkyfieldAspectsService.pairKey`, `SkyfieldAspectsService.wantsCompound`, `SkyfieldCompoundAspectsService.detect`, `SkyfieldAspectsService.buildEdgeIndex` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/skyfield-aspects.service.ts:151` |
| `SkyfieldSvgService.formatBackgroundLayers` | 6 | `SkyfieldLinesService.formatConstellationLines`, `SkyfieldEclipticService.formatMapBoundary`, `SkyfieldEclipticService.formatEcliptic`, `SkyfieldEclipticService.formatSignBoundaries`, `SkyfieldAlmanacService.formatSignSubdivisions`, `SkyfieldAlmanacService.formatWheelOfTheYear` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/skyfield-svg.service.ts:98` |
| `TagsService.index` | 5 | `TagsService.recordTree`, `TagsService.toSorted(…)`, `TagsService.labelDuplicates`, `TagsService.map(…)`, `TagsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:269` |
| `EventsService.toRecord` | 5 | `EventsService.map(…)`, `EventsService.toSorted(…)`, `EventsService.flatMap(…)`, `TagsService.closeIds`, `EventsService.readHour` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:220` |
| `CalendarEventsReadService.read` | 5 | `CalendarEventsReadService.loadContext`, `CalendarEventsInputService.parse`, `CalendarEventsReadService.canSummarizeDataset`, `CalendarEventsReadService.readDatasetSummary`, `CalendarEventsReadService.readEvents` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:328` |
| `CalendarTagsService.read` | 5 | `TagsService.index`, `MeasuresService.getCatalog`, `CalendarEventsInputService.parse`, `EventsService.findFacets`, `CalendarTagsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-tags/calendar-tags.service.ts:38` |
| `SkyfieldCompoundAspectsService.collectHexagrams` | 5 | `combinations`, `SkyfieldCompoundAspectsService.matchTriangle`, `SkyfieldCompoundAspectsService.map(…)`, `SkyfieldCompoundAspectsService.every(…)`, `SkyfieldCompoundAspectsService.addEdges` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/modules/skyfield-compound-aspects/skyfield-compound-aspects.service.ts:52` |
| `SkyfieldAlmanacService.formatWheelDivision` | 5 | `SkyfieldAlmanacService.formatVisiblePolyline`, `SkyfieldAlmanacService.buildBoundaryLine`, `SkyfieldProjectionService.project`, `SkyfieldAlmanacService.toEclipticPoint`, `SkyfieldProjectionService.isOnVisibleRing` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-almanac/skyfield-almanac.service.ts:213` |
| `SkyfieldAlmanacService.formatWheelOfTheYear` | 5 | `SkyfieldAlmanacService.formatSeasonArc`, `SkyfieldAlmanacService.formatWheelDivision`, `SkyfieldAlmanacService.formatSeasonLabels`, `SkyfieldAlmanacService.formatHexadecanTicks`, `SkyfieldAlmanacService.formatHeliosPoints` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-almanac/skyfield-almanac.service.ts:320` |
| `SkyfieldEclipticService.formatSignBoundaries` | 5 | `SkyfieldEclipticService.resolveSigns`, `SkyfieldColorsService.readColor`, `SkyfieldEclipticService.map(…)`, `SkyfieldEclipticService.flatMap(…)`, `SkyfieldEclipticService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:272` |
| `EventFilterTimeKeysService.compileTimeKey` | 4 | `EventFilterTimeKeysService.isTimePeriod`, `EventFilterTimeKeysService.parseTimeKey`, `EventFilterTimeKeysService.find(…)`, `EventFilterTimeKeysService.compileRangeKey` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:228` |
| `EventFilterCalendarFieldsService.compileDurationRule` | 4 | `EventFilterValuesService.readTexts`, `EventFilterCalendarFieldsService.filter(…)`, `EventFilterCalendarFieldsService.choose(…)`, `EventFilterCalendarFieldsService.choose` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:74` |
| `FilteringService.read` | 4 | `FilteringService.parse`, `FilterableService.sanitize`, `FilteringService.readBoundingDateRange`, `FilteringService.readOverlapDateRange` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:188` |
| `CatalogBuilderService.buildMetrics` | 4 | `CatalogBuilderService.map(…)`, `CatalogBuilderService.checkSlug`, `CatalogBuilderService.buildNode`, `CatalogBuilderService.toUnit` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:80` |
| `MeasuresService.describeCatalog` | 4 | `MeasuresService.orderMetrics`, `MeasuresService.map(…)`, `MeasuresService.collectMeasures`, `MeasuresService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:350` |
| `CalendarEventsInputService.parseSortLevel` | 4 | `CalendarEventsInputService.isCatalogMetricSort`, `MeasuresService.resolveMetrics`, `CalendarEventsInputService.validateSortTag`, `SortingService.sanitize` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:169` |
| `CalendarEventsReadService.readDatasetSummary` | 4 | `EventsService.summarizeDataset`, `CalendarEventsReadService.summarizeMetricValues`, `EventsService.findFirstEvents`, `SelectionService.apply` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:188` |
| `SkyfieldCompoundAspectsService.collectHigher` | 4 | `SkyfieldCompoundAspectsService.wants`, `SkyfieldCompoundAspectsService.collectPentagrams`, `SkyfieldCompoundAspectsService.collectHexagrams`, `SkyfieldCompoundAspectsService.collectStelliums` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/modules/skyfield-compound-aspects/skyfield-compound-aspects.service.ts:80` |
| `SkyfieldCompoundAspectsService.collectPentagrams` | 4 | `combinations`, `collectSubsetEdges`, `minimumVertexDegree`, `SkyfieldCompoundAspectsService.addEdges` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/modules/skyfield-compound-aspects/skyfield-compound-aspects.service.ts:108` |
| `SkyfieldCompoundAspectsService.collectStelliums` | 4 | `SkyfieldCompoundAspectsService.wants`, `combinations`, `collectSubsetEdges`, `SkyfieldCompoundAspectsService.addEdges` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/modules/skyfield-compound-aspects/skyfield-compound-aspects.service.ts:163` |
| `SkyfieldCompoundAspectsService.matchKiteTail` | 4 | `SkyfieldCompoundAspectsService.map(…)`, `SkyfieldCompoundAspectsService.filter(…)`, `SkyfieldCompoundAspectsService.filter(…)`, `getIndexedEdge` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/modules/skyfield-compound-aspects/skyfield-compound-aspects.service.ts:363` |
| `SkyfieldCompoundAspectsService.detect` | 4 | `SkyfieldCompoundAspectsService.readFocalBodies`, `SkyfieldCompoundAspectsService.collectTriples`, `SkyfieldCompoundAspectsService.collectQuadruples`, `SkyfieldCompoundAspectsService.collectHigher` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/modules/skyfield-compound-aspects/skyfield-compound-aspects.service.ts:432` |
| `SkyfieldAlmanacService.formatVisiblePolyline` | 4 | `SkyfieldProjectionService.project`, `SkyfieldProjectionService.isOnVisibleRing`, `SkyfieldAlmanacService.map(…)`, `SkyfieldAlmanacService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-almanac/skyfield-almanac.service.ts:180` |
| `SkyfieldEclipticService.formatAspects` | 4 | `SkyfieldEclipticService.filter(…)`, `SkyfieldEclipticService.map(…)`, `SkyfieldEclipticService.map(…)`, `SkyfieldEclipticService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:162` |
| `SkyfieldEclipticService.formatEcliptic` | 4 | `SkyfieldProjectionService.splitIntoRuns`, `SkyfieldEclipticService.trace`, `SkyfieldColorsService.readColor`, `SkyfieldEclipticService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:229` |
| `SkyfieldOptionsService.withDefaults` | 4 | `SkyfieldOptionsService.fillAppearance`, `SkyfieldOptionsService.fillView`, `SkyfieldOptionsService.fillLineStyle`, `SkyfieldOptionsService.fillEcliptic` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-options/skyfield-options.service.ts:111` |
| `SkyfieldStarsService.renderStar` | 4 | `SkyfieldProjectionService.project`, `SkyfieldProjectionService.isOnVisibleRing`, `SkyfieldStarsService.starRadius`, `SkyfieldStarsService.colorBucketOf` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-stars/skyfield-stars.service.ts:94` |
| `SkyfieldSvgService.assemble` | 4 | `SkyfieldSvgService.formatSpin`, `SkyfieldStarsService.formatGlowGroup`, `SkyfieldStarsService.formatStarGroups`, `SkyfieldColorsService.formatSkyDefinitions` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/skyfield-svg.service.ts:55` |
| `SkyfieldCatalogService.onModuleInit` | 4 | `SkyfieldCatalogService.map(…)`, `SkyfieldCatalogService.flatMap(…)`, `SkyfieldCatalogService.toSorted(…)`, `SkyfieldCatalogService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/skyfield-catalog.service.ts:176` |
| `EventFilterTimeKeysService.parseTimeKey` | 3 | `EventFilterTimeKeysService.splitTimeKey`, `EventFilterTimeKeysService.parsePeriodRange`, `EventFilterTimeKeysService.parseScalarTimeKey` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:302` |
| `EventFilterTimeKeysService.readTimeKeyDateRange` | 3 | `EventFilterTimeKeysService.isTimePeriod`, `EventFilterValuesService.readTexts`, `EventFilterTimeKeysService.readAnyOfDateRange` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:326` |
| `EventFilterCalendarFieldsService.compileDateRule` | 3 | `EventFilterValuesService.readDateRange`, `EventFilterCalendarFieldsService.choose(…)`, `EventFilterCalendarFieldsService.choose` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:54` |
| `EventFilterCalendarFieldsService.compileHourRule` | 3 | `EventFilterValuesService.readIntegerRange`, `EventFilterCalendarFieldsService.choose(…)`, `EventFilterCalendarFieldsService.choose` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:101` |
| `EventFilterCalendarFieldsService.compileWeekdayRule` | 3 | `EventFilterValuesService.readIntegers`, `EventFilterCalendarFieldsService.choose(…)`, `EventFilterCalendarFieldsService.choose` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:147` |
| `EventFilterNumbersService.compileNumberCondition` | 3 | `EventFilterNumbersService.isRangeOperator`, `EventFilterValuesService.readNumberRange`, `EventFilterValuesService.readSingleNumber` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-numbers/event-filter-numbers.service.ts:69` |
| `GroupingPeriodsService.listKeys` | 3 | `GroupingPeriodsService.startOf`, `GroupingPeriodsService.nextStart`, `GroupingPeriodsService.keyOf` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-periods/grouping-periods.service.ts:156` |
| `GroupingTreeService.splitParent` | 3 | `GroupingTreeService.collect`, `GroupingTreeService.toSorted(…)`, `GroupingTreeService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-tree/grouping-tree.service.ts:215` |
| `GroupingTreeService.formatDerivedKey` | 3 | `GroupingTreeService.splitKey`, `GroupingTreeService.formatDatePeriod`, `GroupingTreeService.formatHour` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-tree/grouping-tree.service.ts:342` |
| `GroupingService.pickByDepth` | 3 | `GroupingService.filter(…)`, `GroupingService.byRank`, `GroupingService.find(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:190` |
| `GroupingService.pickTimeEntries` | 3 | `GroupingPeriodsService.normalizeField`, `GroupingService.deriveKeys`, `GroupingService.fieldOfTimeKey` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:238` |
| `GroupingService.map(…)` | 3 | `GroupingService.tagKeys`, `GroupingService.pickTimeEntries`, `GroupingService.deriveKeys` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:367` |
| `GroupingService.sanitize` | 3 | `TagsService.findBlocked`, `GroupingService.map(…)`, `GroupingService.sanitizeLevels` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:418` |
| `SortingService.compareGroup` | 3 | `NaturalOrderService.compareNaturalPaths`, `SortingService.placeGroup`, `SortingService.measureGroup` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:143` |
| `SortingService.sanitize` | 3 | `SortingService.map(…)`, `SortingService.some(…)`, `TagsService.findBlocked` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:277` |
| `EventsService.findFirstEvents` | 3 | `EventsService.map(…)`, `EventsService.groupTagLinks`, `EventsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:347` |
| `EventsService.orderEvents` | 3 | `SortingService.orderEvents`, `SortingService.rank`, `EventsService.rankFacets` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:376` |
| `CatalogBuilderService.buildMeasure` | 3 | `CatalogBuilderService.checkSlug`, `CatalogBuilderService.toUnit`, `CatalogBuilderService.toStored` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:42` |
| `MeasuresService.anonymous` | 3 | `MeasuresService.sum`, `MeasuresService.map(…)`, `MeasuresService.clip` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:117` |
| `MeasuresService.listDurations` | 3 | `MeasuresService.toSorted(…)`, `MeasuresService.map(…)`, `MeasuresService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:186` |
| `MeasuresService.orderMetrics` | 3 | `MeasuresService.flatMap(…)`, `MeasuresService.toSorted(…)`, `MeasuresService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:416` |
| `MeasuresService.resolveMetrics` | 3 | `MeasuresService.map(…)`, `MeasuresService.map(…)`, `MeasuresService.orderMetrics` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:433` |
| `CalendarEventsFilterService.appendFilterItem` | 3 | `CalendarEventsFilterService.classifyFilterItem`, `CalendarEventsFilterService.toFilterRule`, `CalendarEventsFilterService.toNestedGroup` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:47` |
| `CalendarEventsInputService.toGroupLevel` | 3 | `CalendarEventsInputService.toSingleEntryLevel`, `CalendarEventsInputService.assertBareTagKey`, `CalendarEventsInputService.isValidGroupEntry` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:206` |
| `CalendarEventsInputService.toSingleEntryLevel` | 3 | `CalendarEventsInputService.assertBareTagKey`, `GroupingPeriodsService.normalizeField`, `EventFilterCalendarFieldsService.parseTimeKey` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:242` |
| `CalendarEventsInputService.toGrouping` | 3 | `CalendarEventsInputService.map(…)`, `GroupingService.sanitize`, `GroupingService.parse` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:342` |
| `CalendarEventsInputService.toSelection` | 3 | `CalendarEventsInputService.collectSelectionItem`, `SelectionService.sanitize`, `MeasuresService.resolveMetrics` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:367` |
| `CalendarEventsMeasureService.orderGroups` | 3 | `SortingService.orderGroups`, `CalendarEventsMeasureService.measureSortMetrics`, `CalendarEventsMeasureService.toSorted(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:389` |
| `SkyfieldCompoundAspectsService.matchApexTriple` | 3 | `SkyfieldCompoundAspectsService.map(…)`, `SkyfieldCompoundAspectsService.filter(…)`, `getIndexedEdge` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/modules/skyfield-compound-aspects/skyfield-compound-aspects.service.ts:261` |
| `SkyfieldCompoundAspectsService.matchGrandCross` | 3 | `SkyfieldCompoundAspectsService.map(…)`, `SkyfieldCompoundAspectsService.filter(…)`, `getIndexedEdge` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/modules/skyfield-compound-aspects/skyfield-compound-aspects.service.ts:300` |
| `SkyfieldCompoundAspectsService.matchKite` | 3 | `SkyfieldCompoundAspectsService.filter(…)`, `SkyfieldCompoundAspectsService.matchTriangle`, `SkyfieldCompoundAspectsService.matchKiteTail` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/modules/skyfield-compound-aspects/skyfield-compound-aspects.service.ts:335` |
| `SkyfieldCompoundAspectsService.matchTriangle` | 3 | `SkyfieldCompoundAspectsService.map(…)`, `SkyfieldCompoundAspectsService.filter(…)`, `getIndexedEdge` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/modules/skyfield-compound-aspects/skyfield-compound-aspects.service.ts:389` |
| `SkyfieldBodiesService.computeCoordinates` | 3 | `SkyfieldBodiesService.computeOpposite`, `SkyfieldBodiesService.computeLunarApsis`, `SkyfieldBodiesService.normalizeDegrees` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-bodies/skyfield-bodies.service.ts:63` |
| `SkyfieldBodiesService.compute` | 3 | `SkyfieldBodiesService.filter(…)`, `SkyfieldBodiesService.toJulianDay`, `SkyfieldBodiesService.toPlacement` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-bodies/skyfield-bodies.service.ts:255` |
| `SkyfieldInputService.createInputSchema` | 3 | `SkyfieldInputService.slugList`, `SkyfieldInputService.color`, `SkyfieldInputService.default(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:49` |
| `SkyfieldProjectionService.splitIntoRuns` | 3 | `SkyfieldProjectionService.project`, `SkyfieldProjectionService.isOnVisibleRing`, `SkyfieldProjectionService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-projection/skyfield-projection.service.ts:74` |
| `SkyfieldAlmanacService.flatMap(…)` | 3 | `SkyfieldProjectionService.project`, `SkyfieldAlmanacService.toEclipticPoint`, `SkyfieldProjectionService.isOnVisibleRing` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-almanac/skyfield-almanac.service.ts:85` |
| `SkyfieldAlmanacService.formatSeasonArc` | 3 | `SkyfieldAlmanacService.find(…)`, `SkyfieldAlmanacService.from(…)`, `SkyfieldAlmanacService.formatVisiblePolyline` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-almanac/skyfield-almanac.service.ts:126` |
| `SkyfieldAlmanacService.flatMap(…)` | 3 | `SkyfieldProjectionService.project`, `SkyfieldAlmanacService.toEclipticPoint`, `SkyfieldProjectionService.isOnVisibleRing` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-almanac/skyfield-almanac.service.ts:151` |
| `SkyfieldEclipticService.flatMap(…)` | 3 | `SkyfieldProjectionService.project`, `SkyfieldEclipticService.toEclipticPoint`, `SkyfieldProjectionService.isOnVisibleRing` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:314` |
| `SkyfieldStarsService.select` | 3 | `SkyfieldStarsService.filter(…)`, `SkyfieldStarsService.filter(…)`, `SkyfieldStarsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-stars/skyfield-stars.service.ts:187` |
| `SkyfieldCatalogService.build` | 3 | `SkyfieldInputService.snap`, `SkyfieldInputService.parse`, `SkyfieldCatalogService.draw` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/skyfield-catalog.service.ts:149` |
| `transform(…)` | 2 | `filter(…)`, `map(…)` | `projects/caelundas/caelundas-api/src/caelundas-api.constants.ts:11` |
| `FacetsService.toFacetValue` | 2 | `FacetsService.map(…)`, `FacetsService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/tags/modules/facets/facets.service.ts:61` |
| `TagsService.pickLabel` | 2 | `TagsService.filter(…)`, `TagsService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:103` |
| `EventFilterTimeKeysService.parsePeriodRange` | 2 | `EventFilterTimeKeysService.readValidDay`, `EventFilterTimeKeysService.readWeekday` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:69` |
| `EventFilterTimeKeysService.compileTimeRule` | 2 | `EventFilterValuesService.readTexts`, `EventFilterTimeKeysService.compileTimeKey` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:267` |
| `EventFilterCalendarFieldsService.compileTextRule` | 2 | `EventFilterCalendarFieldsService.choose(…)`, `EventFilterCalendarFieldsService.choose` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:122` |
| `EventFilterCalendarFieldsService.compileCalendarRule` | 2 | `EventFilterTimeKeysService.isTimePeriod`, `EventFilterTimeKeysService.compileTimeRule` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:171` |
| `FilterableService.sanitize` | 2 | `FilterableService.assertAllowed`, `FilterableService.findBlocked` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:149` |
| `FilteringService.readBoundingDateRange` | 2 | `FilteringService.readDateRange`, `EventFilterCalendarFieldsService.readTimeKeyDateRange` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:211` |
| `FilteringService.readOverlapDateRange` | 2 | `FilteringService.readDateRange`, `EventFilterCalendarFieldsService.readTimeKeyDateRange` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:261` |
| `GroupingPeriodsService.nextStart` | 2 | `GroupingPeriodsService.writeDay`, `GroupingPeriodsService.readDay` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-periods/grouping-periods.service.ts:68` |
| `GroupingPeriodsService.startOf` | 2 | `GroupingPeriodsService.readDay`, `GroupingPeriodsService.writeDay` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-periods/grouping-periods.service.ts:114` |
| `GroupingPeriodsService.periodOf` | 2 | `GroupingPeriodsService.normalizeField`, `GroupingPeriodsService.find(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-periods/grouping-periods.service.ts:193` |
| `GroupingTreeService.daysOf` | 2 | `GroupingPeriodsService.toDays`, `GroupingPeriodsService.intersect` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-tree/grouping-tree.service.ts:78` |
| `GroupingTreeService.toNode` | 2 | `GroupingTreeService.daysOf`, `GroupingTreeService.labelGroup` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-tree/grouping-tree.service.ts:253` |
| `GroupingService.isTimeEntry` | 2 | `GroupingPeriodsService.normalizeField`, `GroupingService.some(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:160` |
| `GroupingService.pickBeneath` | 2 | `GroupingService.find(…)`, `GroupingService.byRank` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:169` |
| `GroupingService.keepLevel` | 2 | `GroupingService.rejectBlocked`, `GroupingService.assertTagsAllowed` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:380` |
| `SortingService.placeGroup` | 2 | `SortingService.placeTags`, `SortingService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:104` |
| `SortingService.orderEvents` | 2 | `SortingService.filter(…)`, `SortingService.toSorted(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:183` |
| `SortingService.orderGroups` | 2 | `SortingService.map(…)`, `SortingService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:213` |
| `SortingService.map(…)` | 2 | `SortingService.readTagKey`, `SortingService.find(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:281` |
| `EventsService.countTagFacets` | 2 | `EventsService.table`, `EventsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:62` |
| `EventsService.resolveDates` | 2 | `FilteringService.readOverlapDateRange`, `FilteringService.readBoundingDateRange` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:187` |
| `EventsService.rankFacets` | 2 | `TagsService.toFacets`, `TagsService.toFacetRows` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:391` |
| `CatalogBuilderService.buildNode` | 2 | `CatalogBuilderService.lookup`, `CatalogBuilderService.buildOperator` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:115` |
| `CatalogBuilderService.buildOperator` | 2 | `CatalogBuilderService.isOperator`, `CatalogBuilderService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:143` |
| `MeasuresService.deriveMetrics` | 2 | `MeasuresService.deriveAdditive`, `MeasuresService.deriveEmptyValue` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:76` |
| `MeasuresService.anonymous` | 2 | `MeasuresService.unionMinutes`, `MeasuresService.clip` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:124` |
| `MeasuresService.maximum` | 2 | `MeasuresService.extreme(…)`, `MeasuresService.extreme` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:146` |
| `MeasuresService.minimum` | 2 | `MeasuresService.extreme(…)`, `MeasuresService.extreme` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:150` |
| `MeasuresService.sum` | 2 | `MeasuresService.sum`, `MeasuresService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:174` |
| `MeasuresService.union` | 2 | `MeasuresService.unionMinutes`, `MeasuresService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:178` |
| `MeasuresService.load` | 2 | `MeasuresService.buildCatalog`, `CatalogBuilderService.flattenExpressionTrees` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:194` |
| `MeasuresService.aggregate` | 2 | `MeasuresService.filter(…)`, `MeasuresService.listAggregators` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:253` |
| `MeasuresService.buildCatalog` | 2 | `CatalogBuilderService.buildCatalog`, `MeasuresService.deriveMetrics` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:269` |
| `MeasuresService.collectMeasures` | 2 | `MeasuresService.map(…)`, `MeasuresService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:278` |
| `MeasuresService.deriveEmptyValue` | 2 | `MeasuresService.evaluate(…)`, `MeasuresService.evaluate` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:333` |
| `MeasuresService.describe` | 2 | `MeasuresService.describeCatalog`, `MeasuresService.getCatalog` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:345` |
| `MeasuresService.getCatalog` | 2 | `MeasuresService.catch(…)`, `MeasuresService.load` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:405` |
| `SelectionService.resolveTagPaths` | 2 | `TagsService.findBlocked`, `SelectionService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/selection/selection.service.ts:53` |
| `SelectionService.sanitize` | 2 | `SelectionService.parseColumns`, `SelectionService.resolveTagPaths` | `projects/caelundas/caelundas-api/src/modules/events/modules/selection/selection.service.ts:126` |
| `CalendarEventsFilterService.classifyFilterItem` | 2 | `CalendarEventsFilterService.some(…)`, `CalendarEventsFilterService.some(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:124` |
| `CalendarEventsFilterService.toFilterPath` | 2 | `GroupingPeriodsService.normalizeField`, `CalendarEventsFilterService.assertTagFieldAllowed` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:175` |
| `CalendarEventsFilterService.toFilterRule` | 2 | `CalendarEventsFilterService.assertBareTagValues`, `CalendarEventsFilterService.toFilterPath` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:212` |
| `CalendarEventsInputService.collectSelectionItem` | 2 | `CalendarEventsInputService.filter(…)`, `CalendarEventsInputService.assertBareTagKey` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:95` |
| `CalendarEventsInputService.isValidGroupEntry` | 2 | `GroupingPeriodsService.normalizeField`, `EventFilterCalendarFieldsService.parseTimeKey` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:158` |
| `CalendarEventsMeasureService.clipDays` | 2 | `ZonedDaysService.readZonedStart`, `ZonedDaysService.shiftDay` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:61` |
| `CalendarEventsMeasureService.compareGroupNodes` | 2 | `CalendarEventsMeasureService.compareMetricValues`, `SortingService.compareGroup` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:91` |
| `CalendarEventsMeasureService.countDistinctValues` | 2 | `CalendarEventsMeasureService.countColumn`, `CalendarEventsMeasureService.countTag` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:175` |
| `CalendarEventsMeasureService.evaluateMetrics` | 2 | `CalendarEventsMeasureService.clipDays`, `CalendarEventsMeasureService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:243` |
| `CalendarEventsMeasureService.map(…)` | 2 | `CalendarEventsMeasureService.evaluate(…)`, `MeasuresService.evaluate` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:268` |
| `CalendarEventsMeasureService.toSpan` | 2 | `ZonedDaysService.readZonedStart`, `ZonedDaysService.shiftDay` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:343` |
| `CalendarEventsMeasureService.measureGroup` | 2 | `CalendarEventsMeasureService.evaluateMetrics`, `CalendarEventsMeasureService.countDistinctValues` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:372` |
| `CalendarEventsMeasureService.resolveSpan` | 2 | `CalendarEventsMeasureService.toSpan`, `CalendarEventsMeasureService.readEventDayBounds` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:418` |
| `CalendarEventsReadService.buildEventPage` | 2 | `PaginationService.cut`, `SelectionService.apply` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:63` |
| `CalendarEventsReadService.loadContext` | 2 | `TagsService.index`, `MeasuresService.getCatalog` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:155` |
| `CalendarEventsReadService.loadEvents` | 2 | `EventsService.findEvents`, `EventsService.orderEvents` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:170` |
| `SkyfieldAspectsService.buildEdgeIndex` | 2 | `SkyfieldAspectsService.evaluateDefinition`, `SkyfieldAspectsService.pairKey` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/skyfield-aspects.service.ts:32` |
| `SkyfieldBodiesService.computeLunarApsis` | 2 | `SkyfieldBodiesService.normalizeDegrees`, `SkyfieldBodiesService.eclipticToEquatorial` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-bodies/skyfield-bodies.service.ts:107` |
| `SkyfieldBodiesService.computeOpposite` | 2 | `SkyfieldBodiesService.computeCoordinates`, `SkyfieldBodiesService.normalizeDegrees` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-bodies/skyfield-bodies.service.ts:140` |
| `SkyfieldInputService.transform(…)` | 2 | `SkyfieldInputService.filter(…)`, `SkyfieldInputService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:115` |
| `SkyfieldAlmanacService.buildBoundaryLine` | 2 | `SkyfieldAlmanacService.from(…)`, `SkyfieldAlmanacService.from(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-almanac/skyfield-almanac.service.ts:46` |
| `SkyfieldAlmanacService.formatHexadecanTicks` | 2 | `SkyfieldAlmanacService.formatVisiblePolyline`, `SkyfieldAlmanacService.buildBoundaryLine` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-almanac/skyfield-almanac.service.ts:109` |
| `SkyfieldAlmanacService.map(…)` | 2 | `SkyfieldAlmanacService.formatVisiblePolyline`, `SkyfieldAlmanacService.buildBoundaryLine` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-almanac/skyfield-almanac.service.ts:303` |
| `SkyfieldEclipticService.buildBoundaryLine` | 2 | `SkyfieldEclipticService.from(…)`, `SkyfieldEclipticService.from(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:51` |
| `SkyfieldEclipticService.formatAspectEntry` | 2 | `SkyfieldProjectionService.project`, `SkyfieldProjectionService.isOnVisibleRing` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:75` |
| `SkyfieldEclipticService.flatMap(…)` | 2 | `SkyfieldProjectionService.project`, `SkyfieldProjectionService.isOnVisibleRing` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:192` |
| `SkyfieldEclipticService.formatMapBoundary` | 2 | `SkyfieldColorsService.readColor`, `SkyfieldProjectionService.tangentOfHalfAngle` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:247` |
| `SkyfieldEclipticService.flatMap(…)` | 2 | `SkyfieldProjectionService.splitIntoRuns`, `SkyfieldEclipticService.buildBoundaryLine` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:295` |
| `SkyfieldLinesService.interpolate` | 2 | `SkyfieldLinesService.toVector`, `SkyfieldLinesService.from(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-lines/skyfield-lines.service.ts:56` |
| `SkyfieldLinesService.map(…)` | 2 | `SkyfieldProjectionService.splitIntoRuns`, `SkyfieldLinesService.interpolate` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-lines/skyfield-lines.service.ts:113` |
| `SkyfieldStarsService.colorFromIndex` | 2 | `SkyfieldStarsService.find(…)`, `SkyfieldStarsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-stars/skyfield-stars.service.ts:60` |
| `SkyfieldViewService.computeGeometry` | 2 | `SkyfieldProjectionService.tangentOfHalfAngle`, `SkyfieldViewService.limitFieldOfView` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-view/skyfield-view.service.ts:138` |
| `SkyfieldSvgService.formatForegroundLayers` | 2 | `SkyfieldEclipticService.formatAspects`, `SkyfieldEclipticService.formatBodies` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/skyfield-svg.service.ts:136` |
| `bootstrap` | 2 | `CorsService.getOptions`, `registerShutdownHandler(…)` | `projects/caelundas/caelundas-api/src/caelundas-api.ts:16` |
| `FacetsService.rankRoots` | 1 | `FacetsService.toSorted(…)` | `projects/caelundas/caelundas-api/src/modules/tags/modules/facets/facets.service.ts:30` |
| `NaturalOrderService.toRankedLevels` | 1 | `NaturalOrderService.map(…)` | `projects/caelundas/caelundas-api/src/modules/tags/modules/natural-order/natural-order.service.ts:83` |
| `TagsService.labelDuplicates` | 1 | `TagsService.pickLabel` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:68` |
| `TagsService.recordTree` | 1 | `TagsService.walk` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:125` |
| `TagsService.toSorted(…)` | 1 | `NaturalOrderService.compareText` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:288` |
| `TagsService.toFacetRows` | 1 | `TagsService.toSorted(…)` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:319` |
| `TagsService.toSorted(…)` | 1 | `NaturalOrderService.compareText` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:367` |
| `TagsService.sort(…)` | 1 | `NaturalOrderService.compareRankedPaths` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:401` |
| `EventFilterValuesService.readIntegerRange` | 1 | `EventFilterValuesService.readInteger` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-values/event-filter-values.service.ts:57` |
| `EventFilterValuesService.readIntegers` | 1 | `EventFilterValuesService.readInteger` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-values/event-filter-values.service.ts:80` |
| `EventFilterValuesService.readTexts` | 1 | `EventFilterValuesService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-values/event-filter-values.service.ts:136` |
| `EventFilterTimeKeysService.parseScalarTimeKey` | 1 | `EventFilterTimeKeysService.some(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:120` |
| `EventFilterTimeKeysService.readAnyOfDateRange` | 1 | `EventFilterTimeKeysService.parseTimeKey` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:150` |
| `EventFilterTimeKeysService.anonymous` | 1 | `EventFilterTimeKeysService.readWeekday` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:259` |
| `EventFilterTimeKeysService.anonymous` | 1 | `EventFilterTimeKeysService.readWeekday` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:260` |
| `EventFilterTimeKeysService.anonymous` | 1 | `EventFilterTimeKeysService.some(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:292` |
| `EventFilterTimeKeysService.anonymous` | 1 | `EventFilterTimeKeysService.some(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:293` |
| `EventFilterTimeKeysService.isTimePeriod` | 1 | `EventFilterTimeKeysService.normalizeTimeField` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:297` |
| `EventFilterCalendarFieldsService.choose(…)` | 1 | `EventFilterCalendarFieldsService.some(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:91` |
| `EventFilterCalendarFieldsService.anonymous` | 1 | `EventFilterCalendarFieldsService.compileDateRule` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:189` |
| `EventFilterCalendarFieldsService.anonymous` | 1 | `EventFilterCalendarFieldsService.compileDurationRule` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:190` |
| `EventFilterCalendarFieldsService.anonymous` | 1 | `EventFilterCalendarFieldsService.compileHourRule` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:192` |
| `EventFilterCalendarFieldsService.anonymous` | 1 | `EventFilterCalendarFieldsService.compileTextRule` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:193` |
| `EventFilterCalendarFieldsService.anonymous` | 1 | `EventFilterCalendarFieldsService.compileWeekdayRule` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:194` |
| `EventFilterCalendarFieldsService.compileTimeKey` | 1 | `EventFilterTimeKeysService.compileTimeKey` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:202` |
| `EventFilterCalendarFieldsService.parseTimeKey` | 1 | `EventFilterTimeKeysService.parseTimeKey` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:207` |
| `EventFilterCalendarFieldsService.readTimeKeyDateRange` | 1 | `EventFilterTimeKeysService.readTimeKeyDateRange` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:212` |
| `EventFilterNumbersService.compileCalendarNumberRule` | 1 | `EventFilterNumbersService.compileNumberCondition` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-numbers/event-filter-numbers.service.ts:48` |
| `EventFilterNumbersService.anonymous` | 1 | `EventFilterNumbersService.read` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-numbers/event-filter-numbers.service.ts:63` |
| `EventFilterNumbersService.compileTagNumberRule` | 1 | `EventFilterNumbersService.compileNumberCondition` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-numbers/event-filter-numbers.service.ts:103` |
| `EventFilterNumbersService.anonymous` | 1 | `EventFilterNumbersService.readTagNumber` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-numbers/event-filter-numbers.service.ts:116` |
| `EventFilterNumbersService.isCalendarNumberRule` | 1 | `EventFilterNumbersService.isNumberOperator` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-numbers/event-filter-numbers.service.ts:141` |
| `EventFilterNumbersService.isNumberOperator` | 1 | `EventFilterNumbersService.isRangeOperator` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-numbers/event-filter-numbers.service.ts:155` |
| `FilterableService.assertAllowed` | 1 | `FilterableService.assertRuleAllowed` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:44` |
| `FilterableService.assertRuleAllowed` | 1 | `FilterableService.assertNumberRuleAllowed` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:94` |
| `FilterableService.findBlocked` | 1 | `TagsService.findBlocked` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:130` |
| `FilteringService.compileGroup` | 1 | `FilteringService.compileRule` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:49` |
| `FilteringService.anonymous` | 1 | `FilteringService.every(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:78` |
| `FilteringService.anonymous` | 1 | `FilteringService.some(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:79` |
| `FilteringService.compileTagRule` | 1 | `EventFilterCalendarFieldsService.compileTimeKey` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:130` |
| `FilteringService.anonymous` | 1 | `FilteringService.some(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:157` |
| `FilteringService.anonymous` | 1 | `FilteringService.some(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:158` |
| `FilteringService.compile` | 1 | `FilteringService.compileGroup` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:166` |
| `FilteringService.readDateRange` | 1 | `EventFilterValuesService.readDateRange` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:235` |
| `GroupingPeriodsService.periodOfKey` | 1 | `GroupingPeriodsService.find(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-periods/grouping-periods.service.ts:87` |
| `GroupingTreeService.collect` | 1 | `GroupingTreeService.listKeys` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-tree/grouping-tree.service.ts:46` |
| `GroupingTreeService.formatDatePeriod` | 1 | `GroupingTreeService.writeDay` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-tree/grouping-tree.service.ts:97` |
| `GroupingTreeService.labelGroup` | 1 | `GroupingTreeService.formatDerivedKey` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-tree/grouping-tree.service.ts:143` |
| `GroupingTreeService.listKeys` | 1 | `GroupingTreeService.reaches` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-tree/grouping-tree.service.ts:157` |
| `GroupingTreeService.reaches` | 1 | `GroupingPeriodsService.toDays` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-tree/grouping-tree.service.ts:178` |
| `GroupingTreeService.splitKey` | 1 | `GroupingTreeService.find(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-tree/grouping-tree.service.ts:195` |
| `GroupingTreeService.map(…)` | 1 | `GroupingTreeService.toNode` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-tree/grouping-tree.service.ts:241` |
| `GroupingTreeService.toSorted(…)` | 1 | `NaturalOrderService.compareNaturalPaths` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-tree/grouping-tree.service.ts:242` |
| `GroupingTreeService.buildGroupTree` | 1 | `GroupingTreeService.splitParent` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/modules/grouping-tree/grouping-tree.service.ts:294` |
| `GroupingService.assertTagsAllowed` | 1 | `GroupingService.rejectBlocked` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:55` |
| `GroupingService.byRank` | 1 | `GroupingService.toSorted(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:68` |
| `GroupingService.toSorted(…)` | 1 | `NaturalOrderService.compareText` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:69` |
| `GroupingService.coveredDays` | 1 | `GroupingPeriodsService.intersect` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:75` |
| `GroupingService.duration` | 1 | `GroupingService.find(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:115` |
| `GroupingService.week` | 1 | `GroupingPeriodsService.listKeys` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:126` |
| `GroupingService.isLeaf` | 1 | `GroupingService.some(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:153` |
| `GroupingService.filter(…)` | 1 | `GroupingService.isLeaf` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:201` |
| `GroupingService.resolveLevel` | 1 | `GroupingService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:285` |
| `GroupingService.map(…)` | 1 | `GroupingService.isTimeEntry` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:301` |
| `GroupingService.toSorted(…)` | 1 | `NaturalOrderService.compareText` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:331` |
| `GroupingService.map(…)` | 1 | `GroupingService.toKey` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:334` |
| `GroupingService.toSorted(…)` | 1 | `NaturalOrderService.compareText` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:342` |
| `GroupingService.map(…)` | 1 | `GroupingService.toKey` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:345` |
| `GroupingService.annotate` | 1 | `GroupingService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:361` |
| `GroupingService.map(…)` | 1 | `GroupingService.resolveLevel` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:427` |
| `GroupingService.sanitizeLevels` | 1 | `GroupingService.keepLevel` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:437` |
| `GroupingService.tree` | 1 | `GroupingTreeService.buildGroupTree` | `projects/caelundas/caelundas-api/src/modules/events/modules/grouping/grouping.service.ts:460` |
| `SortingService.compareEvents` | 1 | `SortingService.placeTags` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:51` |
| `SortingService.duration` | 1 | `SortingService.reduce(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:90` |
| `SortingService.end` | 1 | `SortingService.reduce(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:92` |
| `SortingService.toSorted(…)` | 1 | `SortingService.compareEvents` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:194` |
| `SortingService.compare` | 1 | `SortingService.compareGroup` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:222` |
| `EventsService.isDateOnlyFilter` | 1 | `FilteringService.readDateRange` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:138` |
| `EventsService.toSorted(…)` | 1 | `NaturalOrderService.compareText` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:229` |
| `EventsService.describeDataset` | 1 | `EventsService.findPrimaryTimezone` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:266` |
| `EventsService.map(…)` | 1 | `EventsService.toRecord` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:308` |
| `EventsService.toSorted(…)` | 1 | `NaturalOrderService.compareText` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:311` |
| `EventsService.map(…)` | 1 | `EventsService.toRecord` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:368` |
| `EventsService.summarizeDataset` | 1 | `EventsService.findPrimaryTimezone` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:398` |
| `CatalogBuilderService.map(…)` | 1 | `CatalogBuilderService.buildNode` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:151` |
| `CatalogBuilderService.checkReferences` | 1 | `CatalogBuilderService.visit` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:168` |
| `CatalogBuilderService.groupChildren` | 1 | `CatalogBuilderService.sort(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:188` |
| `CatalogBuilderService.toUnit` | 1 | `CatalogBuilderService.find(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:258` |
| `CatalogBuilderService.map(…)` | 1 | `CatalogBuilderService.buildMeasure` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:305` |
| `MeasuresService.clip` | 1 | `MeasuresService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:65` |
| `MeasuresService.extreme` | 1 | `MeasuresService.readerOf` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:85` |
| `MeasuresService.isProgressive` | 1 | `MeasuresService.some(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:106` |
| `MeasuresService.anonymous` | 1 | `MeasuresService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:126` |
| `MeasuresService.map(…)` | 1 | `MeasuresService.readerOf` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:127` |
| `MeasuresService.anonymous` | 1 | `MeasuresService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:128` |
| `MeasuresService.anonymous` | 1 | `MeasuresService.listDurations` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:156` |
| `MeasuresService.anonymous` | 1 | `MeasuresService.listDurations` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:157` |
| `MeasuresService.anonymous` | 1 | `MeasuresService.listDurations` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:158` |
| `MeasuresService.map(…)` | 1 | `MeasuresService.readerOf` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:176` |
| `MeasuresService.sum` | 1 | `MeasuresService.reduce(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:218` |
| `MeasuresService.unionMinutes` | 1 | `MeasuresService.toSorted(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:234` |
| `MeasuresService.filter(…)` | 1 | `MeasuresService.isProgressive` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:259` |
| `MeasuresService.map(…)` | 1 | `MeasuresService.toMeasureEntity` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:370` |
| `MeasuresService.evaluate` | 1 | `MeasuresService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:378` |
| `MeasuresService.map(…)` | 1 | `MeasuresService.evaluate` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:397` |
| `SelectionService.apply` | 1 | `SelectionService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/selection/selection.service.ts:90` |
| `SelectionService.map(…)` | 1 | `SelectionService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/selection/selection.service.ts:100` |
| `SelectionService.filter(…)` | 1 | `SelectionService.some(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/selection/selection.service.ts:115` |
| `CalendarEventsFilterService.assertTagFieldAllowed` | 1 | `CalendarEventsFilterService.every(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:86` |
| `CalendarEventsFilterService.every(…)` | 1 | `CalendarEventsFilterService.isPermittedDescendant` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:110` |
| `CalendarEventsFilterService.toNestedGroup` | 1 | `CalendarEventsFilterService.appendFilterItem` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:241` |
| `CalendarEventsFilterService.toFilterGroup` | 1 | `CalendarEventsFilterService.appendFilterItem` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:276` |
| `CalendarEventsInputService.validateSortTag` | 1 | `CalendarEventsInputService.assertBareTagKey` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:272` |
| `CalendarEventsInputService.toFilterGroup` | 1 | `CalendarEventsFilterService.toFilterGroup` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:332` |
| `CalendarEventsInputService.map(…)` | 1 | `CalendarEventsInputService.toGroupLevel` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:356` |
| `CalendarEventsInputService.toSort` | 1 | `CalendarEventsInputService.parseSortLevel` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:405` |
| `ZonedDaysService.readZonedStart` | 1 | `ZonedDaysService.offsetAt` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/modules/zoned-days/zoned-days.service.ts:25` |
| `ZonedDaysService.offsetAt` | 1 | `ZonedDaysService.read` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/modules/zoned-days/zoned-days.service.ts:36` |
| `ZonedDaysService.read` | 1 | `ZonedDaysService.find(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/modules/zoned-days/zoned-days.service.ts:38` |
| `CalendarEventsMeasureService.countTag` | 1 | `CalendarEventsMeasureService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:216` |
| `CalendarEventsMeasureService.evaluate(…)` | 1 | `MeasuresService.aggregate` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:274` |
| `CalendarEventsMeasureService.measureSortMetrics` | 1 | `CalendarEventsMeasureService.evaluateMetrics` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:283` |
| `CalendarEventsMeasureService.measureEvents` | 1 | `CalendarEventsMeasureService.evaluateMetrics` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:358` |
| `CalendarEventsMeasureService.toSorted(…)` | 1 | `CalendarEventsMeasureService.compareGroupNodes` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:407` |
| `CalendarEventsReadService.map(…)` | 1 | `CalendarEventsMeasureService.measureGroup` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:113` |
| `CalendarEventsReadService.canSummarizeDataset` | 1 | `CalendarEventsReadService.every(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:135` |
| `CalendarEventsReadService.resolveTimezone` | 1 | `EventsService.describeDataset` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:277` |
| `CalendarEventsReadService.summarizeMetricValues` | 1 | `CalendarEventsReadService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/calendar-events/modules/calendar-events-read/calendar-events-read.service.ts:294` |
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
| `SkyfieldAspectsService.matchBestSimple` | 1 | `SkyfieldAspectsService.evaluateDefinition` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/skyfield-aspects.service.ts:91` |
| `SkyfieldAspectsService.resolveSimpleDefinitions` | 1 | `SkyfieldAspectsService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-aspects/skyfield-aspects.service.ts:118` |
| `SkyfieldBodiesService.constructor` | 1 | `SkyfieldBodiesService.initializeEphemeris` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-bodies/skyfield-bodies.service.ts:30` |
| `SkyfieldBodiesService.eclipticToEquatorial` | 1 | `SkyfieldBodiesService.normalizeDegrees` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-bodies/skyfield-bodies.service.ts:166` |
| `SkyfieldBodiesService.toPlacement` | 1 | `SkyfieldBodiesService.computeCoordinates` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-bodies/skyfield-bodies.service.ts:222` |
| `SkyfieldColorsService.formatSkyDefinitions` | 1 | `SkyfieldColorsService.readColor` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-colors/skyfield-colors.service.ts:30` |
| `SkyfieldColorsService.readColor` | 1 | `SkyfieldColorsService.from(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-colors/skyfield-colors.service.ts:43` |
| `SkyfieldInputService.color` | 1 | `SkyfieldInputService.transform(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:37` |
| `SkyfieldInputService.transform(…)` | 1 | `SkyfieldColorsService.readColor` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:42` |
| `SkyfieldInputService.slugList` | 1 | `SkyfieldInputService.transform(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:109` |
| `SkyfieldInputService.map(…)` | 1 | `SkyfieldInputService.toSlug` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:117` |
| `SkyfieldInputService.parse` | 1 | `SkyfieldInputService.createInputSchema` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:130` |
| `SkyfieldInputService.selectConstellationSegments` | 1 | `SkyfieldInputService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:145` |
| `SkyfieldInputService.filter(…)` | 1 | `SkyfieldInputService.toSlug` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:152` |
| `SkyfieldInputService.snap` | 1 | `SkyfieldInputService.bucket` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:162` |
| `SkyfieldSiderealTimeService.localDegrees` | 1 | `SkyfieldSiderealTimeService.greenwichMeanHours` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sidereal-time/skyfield-sidereal-time.service.ts:46` |
| `SkyfieldSiderealTimeService.startingDegrees` | 1 | `SkyfieldSiderealTimeService.localDegrees` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sidereal-time/skyfield-sidereal-time.service.ts:59` |
| `SkyfieldProjectionService.formatPolyline` | 1 | `SkyfieldProjectionService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-projection/skyfield-projection.service.ts:35` |
| `SkyfieldProjectionService.project` | 1 | `SkyfieldProjectionService.tangentOfHalfAngle` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-projection/skyfield-projection.service.ts:55` |
| `SkyfieldAlmanacService.from(…)` | 1 | `SkyfieldAlmanacService.toEclipticPoint` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-almanac/skyfield-almanac.service.ts:52` |
| `SkyfieldAlmanacService.from(…)` | 1 | `SkyfieldAlmanacService.toEclipticPoint` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-almanac/skyfield-almanac.service.ts:60` |
| `SkyfieldAlmanacService.formatHeliosPoints` | 1 | `SkyfieldAlmanacService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-almanac/skyfield-almanac.service.ts:70` |
| `SkyfieldAlmanacService.from(…)` | 1 | `SkyfieldAlmanacService.toEclipticPoint` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-almanac/skyfield-almanac.service.ts:135` |
| `SkyfieldAlmanacService.formatSeasonLabels` | 1 | `SkyfieldAlmanacService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-almanac/skyfield-almanac.service.ts:147` |
| `SkyfieldAlmanacService.formatSignSubdivisions` | 1 | `SkyfieldAlmanacService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-almanac/skyfield-almanac.service.ts:278` |
| `SkyfieldEclipticService.from(…)` | 1 | `SkyfieldEclipticService.toEclipticPoint` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:56` |
| `SkyfieldEclipticService.from(…)` | 1 | `SkyfieldEclipticService.toEclipticPoint` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:63` |
| `SkyfieldEclipticService.resolveSigns` | 1 | `SkyfieldEclipticService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:141` |
| `SkyfieldEclipticService.map(…)` | 1 | `SkyfieldEclipticService.formatAspectEntry` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:167` |
| `SkyfieldEclipticService.formatBodies` | 1 | `SkyfieldEclipticService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:183` |
| `SkyfieldEclipticService.map(…)` | 1 | `SkyfieldProjectionService.formatPolyline` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:241` |
| `SkyfieldEclipticService.map(…)` | 1 | `SkyfieldProjectionService.formatPolyline` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:301` |
| `SkyfieldEclipticService.flatMap(…)` | 1 | `SkyfieldEclipticService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:303` |
| `SkyfieldEclipticService.toPoint` | 1 | `SkyfieldEclipticService.toEclipticPoint` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:382` |
| `SkyfieldEclipticService.trace` | 1 | `SkyfieldEclipticService.from(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:389` |
| `SkyfieldEclipticService.from(…)` | 1 | `SkyfieldEclipticService.toPoint` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:390` |
| `SkyfieldLinesService.formatStroke` | 1 | `SkyfieldColorsService.readColor` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-lines/skyfield-lines.service.ts:43` |
| `SkyfieldLinesService.from(…)` | 1 | `SkyfieldLinesService.toSkyPoint` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-lines/skyfield-lines.service.ts:62` |
| `SkyfieldLinesService.map(…)` | 1 | `SkyfieldProjectionService.formatPolyline` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-lines/skyfield-lines.service.ts:130` |
| `SkyfieldStarsService.formatGlowGroup` | 1 | `SkyfieldStarsService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-stars/skyfield-stars.service.ts:153` |
| `SkyfieldStarsService.formatStarGroups` | 1 | `SkyfieldStarsService.from(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-stars/skyfield-stars.service.ts:167` |
| `SkyfieldStarsService.from(…)` | 1 | `SkyfieldStarsService.colorFromIndex` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-stars/skyfield-stars.service.ts:179` |
| `SkyfieldStarsService.map(…)` | 1 | `SkyfieldStarsService.renderStar` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-stars/skyfield-stars.service.ts:195` |
| `SkyfieldStarsService.filter(…)` | 1 | `SkyfieldStarsService.isRendered` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-stars/skyfield-stars.service.ts:196` |
| `SkyfieldViewService.debugViewport` | 1 | `SkyfieldViewService.formatDebugOverlay` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-view/skyfield-view.service.ts:44` |
| `SkyfieldViewService.formatDebugOverlay` | 1 | `SkyfieldViewService.formatRing` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-view/skyfield-view.service.ts:64` |
| `SkyfieldViewService.buildViewport` | 1 | `SkyfieldViewService.debugViewport` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-view/skyfield-view.service.ts:119` |
| `SkyfieldCatalogService.parseWheel` | 1 | `SkyfieldCatalogService.find(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/skyfield-catalog.service.ts:116` |
| `SkyfieldCatalogService.map(…)` | 1 | `SkyfieldCatalogService.toSorted(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/skyfield-catalog.service.ts:185` |
| `SkyfieldCatalogService.flatMap(…)` | 1 | `SkyfieldCatalogService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-catalog/skyfield-catalog.service.ts:222` |
| `SkyfieldResolver.skyfield` | 1 | `SkyfieldCatalogService.build` | `projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.resolver.ts:23` |

</details>
<!-- callidescope:end -->
