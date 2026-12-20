<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/caelundas/caelundas-api`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 705 |
| Files | 129 |
| Calls traced | 599 |
| Call stacks | 42 |
| Deepest stack | 14 |
| Stacks through recursion | 2 |
| Unfollowable calls | 22 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `CalendarEventsResolver.calendarEvents`** — depth ≥ 14 · decorated-method

```text
🚀 CalendarEventsResolver.calendarEvents(input: CalendarEventsInput): Promise<CalendarEventsAnswer> [projects/caelundas/caelundas-api/src/modules/calendar-events/calendar-events.resolver.ts:26]
   ↳ Filters, groups, sorts, selects and pages calendar events in one query.
  └─> CalendarEventsService.read(input: CalendarEventsInput): Promise<CalendarEventsAnswer> [projects/caelundas/caelundas-api/src/modules/calendar-events/calendar-events.service.ts:329]
     ↳ Evaluates one calendarEvents query and returns its paged groups or events.
    └─> CalendarEventsService.readEvents(…): Promise<{ eventPage?: { nodes: { durationMinutes: null | number; end: Date | string; id: string; name: null | string; note: string; start: Date | string; startLocalDay: string; startLocalHour: number; tags: { ...; }[]; timezone: string; }[]; pageInfo: { ...; }; totalCount: number; } | null; groupPage?: { ...; } | nu... [projects/caelundas/caelundas-api/src/modules/calendar-events/calendar-events.service.ts:235]
       ↳ Evaluates a full calendarEvents query by loading matching events.
      └─> CalendarEventsService.loadEvents(parsed: ParsedCalendarEventsInput, index: TagIndex): Promise<EventRecord[]> [projects/caelundas/caelundas-api/src/modules/calendar-events/calendar-events.service.ts:171]
         ↳ Loads filtered events and applies event-level sorting for ungrouped queries.
        └─> EventsService.findEvents(…): Promise<EventRecord[]> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:223]
           ↳ Events in the range and meeting the filter, earliest first, with their tags and group keys.
          └─> FilteringService.compile(…): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:171]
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
                      └─> EventFilterTimeKeysService.parseTimeKey(key: string): null | ParsedTimeKey [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:307]
                         ↳ Parses a time key (`<period>_<value>`, `end_<period>_<value>`, `during_<period>_<value>`), or null.
                        └─> EventFilterTimeKeysService.parsePeriodRange(period: "day" | "month" | "week" | "year", raw: string): DateRange | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:69]
                           ↳ Reads a `year`, `month`, `week`, or `day` value into its first and last local day.
                          └─> EventFilterTimeKeysService.readValidDay(raw: string): null | string [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:180]
                             ↳ Validates a `YYYY_MM_DD` string as a real calendar day in `YYYY-MM-DD` form.
```

**2. `CalendarTagsResolver.tags`** — depth ≥ 13 · decorated-method

```text
🚀 CalendarTagsResolver.tags(input: CalendarEventsInput): Promise<GraphQLData<EventTagRootEntity>[]> [projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-tags/calendar-tags.resolver.ts:25]
   ↳ Every tag root and its tags, counting the events that meet filtering, then derived roots.
  └─> CalendarTagsService.read(input: CalendarEventsInput): Promise<GraphQLData<EventTagRootEntity>[]> [projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-tags/calendar-tags.service.ts:38]
     ↳ Validates inputs, counts tag facets over matching events, and appends derived roots.
    └─> EventsService.findFacets(…): Promise<{ values: { alsoUnder: string[]; count: number; depth: number; path: string; icon: null | string; id: string; isDefaultGroup: boolean; isFilterable: boolean; isGroupable: boolean; isSelectable: boolean; isSortable: boolean; name: string; note: null | string; slug: string; }[]; ... 9 more ...; slug: string; }... [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:257]
       ↳ Every tag root and its tags, counting events in the range and filter.
      └─> EventsService.findEvents(…): Promise<EventRecord[]> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:223]
         ↳ Events in the range and meeting the filter, earliest first, with their tags and group keys.
        └─> FilteringService.compile(…): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:171]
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
                    └─> EventFilterTimeKeysService.parseTimeKey(key: string): null | ParsedTimeKey [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:307]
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
<summary>39 more call stacks</summary>

**4. `SkyfieldResolver.skyfield`** — depth 9 · decorated-method

```text
🚀 SkyfieldResolver.skyfield(input: GraphQLData<SkyfieldInput>): GraphQLData<SkyfieldEntity> [projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.resolver.ts:23]
   ↳ The skyfield for a place and a window size.
  └─> SkyfieldService.build(input: GraphQLData<SkyfieldInput>): Skyfield [projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.service.ts:87]
     ↳ Builds the sky for a query from memory, caching by snapped input.
    └─> SkyfieldService.draw(input: ParsedSkyfieldInput): Skyfield [projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.service.ts:52]
       ↳ Draws the sky for a snapped input.
      └─> SkyfieldSvgService.build(options: SkyfieldOptions): Skyfield [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/skyfield-svg.service.ts:102]
         ↳ Builds the sky for a place and moment; the stars turn as one group about the celestial pole.
        └─> SkyfieldStarsService.select(geometry: SkyGeometry, options: ResolvedSkyfieldOptions): SelectedStars [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-stars/skyfield-stars.service.ts:179]
           ↳ Draws the stars bright enough and on rings that cross the window.
          └─> SkyfieldStarsService.map(…)(star: StarRow): RenderedStar | undefined [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-stars/skyfield-stars.service.ts:187]
            └─> SkyfieldStarsService.renderStar(…): RenderedStar | undefined [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-stars/skyfield-stars.service.ts:94]
               ↳ Draws one star, or returns nothing when its ring never crosses the window.
              └─> SkyfieldProjectionService.project(…): ProjectedPoint [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-projection/skyfield-projection.service.ts:55]
                 ↳ Projects a point of the sky about the north celestial pole with a stereographic projection.
                └─> SkyfieldProjectionService.tangentOfHalfAngle(degrees: number): number [projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-projection/skyfield-projection.service.ts:96]
                   ↳ The tangent of half an angle given in degrees, as the projection needs.
```

**5. `CalendarEventsInputService.toFilterGroup`** — depth 9 · orphan-root

```text
🚀 CalendarEventsInputService.toFilterGroup(…): EventFilterGroupInput | null [projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:332]
   ↳ Converts top-level FilterItemInput entries into an AND-ed EventFilterGroupInput.
  └─> CalendarEventsFilterService.toFilterGroup(…): EventFilterGroupInput | null [projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:276]
     ↳ Converts top-level FilterItemInput entries into an AND-ed EventFilterGroupInput.
    └─> CalendarEventsFilterService.appendFilterItem(…): void (cycle) [projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:47]
       ↳ Appends one FilterItemInput as a rule or nested group, pushing negation down via De Morgan.
      └─> CalendarEventsFilterService.toNestedGroup(…): EventFilterGroupInput (cycle) [projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:241]
         ↳ Converts one nested group FilterItemInput into an EventFilterGroupInput.
        └─> CalendarEventsFilterService.toFilterRule(…): EventFilterRuleInput [projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:212]
           ↳ Converts one rule FilterItemInput into an EventFilterRuleInput.
          └─> CalendarEventsFilterService.toFilterPath(…): string[] [projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:175]
             ↳ Converts an optional rule field into a FilteringService path array, rejecting tag: prefixes and blocked fields.
            └─> CalendarEventsFilterService.assertTagFieldAllowed(…): void [projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:86]
               ↳ Validates that a tag rule field names a known, allowed tag or a structural ancestor of permitted descendants.
              └─> CalendarEventsFilterService.every(…)(value: string): boolean [projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:110]
                └─> CalendarEventsFilterService.isPermittedDescendant(value: string, ancestorId: string, index: TagIndex): boolean [projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:152]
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
🚀 GroupingService.week(): string [projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:126]
  └─> GroupingPeriodsService.listKeys(period: CoveredPeriod, days: DateRange, prefix?: string): string[] [projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-periods/grouping-periods.service.ts:156]
     ↳ The time keys of every period the local days touch, earliest first.
    └─> GroupingPeriodsService.startOf(period: CoveredPeriod, day: string): string [projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-periods/grouping-periods.service.ts:114]
       ↳ The first day of the period a day falls in.
      └─> GroupingPeriodsService.readDay(day: string): number [projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-periods/grouping-periods.service.ts:107]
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

**11. `SkyfieldService.onModuleInit`** — depth 3 · lifecycle

```text
🚀 SkyfieldService.onModuleInit(): Promise<void> [projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.service.ts:114]
   ↳ Reads the stars and constellation figures from the database, and sorts the stars brightest first, which is the order…
  └─> SkyfieldService.flatMap(…)(…): { from: [number, number]; name: string; to: [number, number]; zodiac: boolean; }[] [projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.service.ts:123]
    └─> SkyfieldService.flatMap(…)(…): { from: [number, number]; name: string; to: [number, number]; zodiac: boolean; }[] [projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.service.ts:124]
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
  └─> EventFilterTimeKeysService.every(…)(test: EventPredicate): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:292]
```

**29. `EventFilterTimeKeysService.anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 EventFilterTimeKeysService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:297]
  └─> EventFilterTimeKeysService.some(…)(test: EventPredicate): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:297]
```

**30. `EventFilterTimeKeysService.anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 EventFilterTimeKeysService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:298]
  └─> EventFilterTimeKeysService.some(…)(test: EventPredicate): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:298]
```

**31. `EventFilterNumbersService.anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 EventFilterNumbersService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-numbers/event-filter-numbers.service.ts:63]
  └─> EventFilterNumbersService.read(event: EventRecord): number [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-numbers/event-filter-numbers.service.ts:58]
```

**32. `EventFilterNumbersService.anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 EventFilterNumbersService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-numbers/event-filter-numbers.service.ts:116]
  └─> EventFilterNumbersService.readTagNumber(name: string | undefined): null | number [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-numbers/event-filter-numbers.service.ts:37]
     ↳ The number a tag's name ends in, such as 6 for Harmonic 6, or none.
```

**33. `FilteringService.anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 FilteringService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:78]
  └─> FilteringService.every(…)(part: EventPredicate): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:78]
```

**34. `FilteringService.anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 FilteringService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:79]
  └─> FilteringService.some(…)(part: EventPredicate): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:79]
```

**35. `FilteringService.anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 FilteringService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:157]
  └─> FilteringService.every(…)(test: EventPredicate): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:157]
```

**36. `FilteringService.anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 FilteringService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:162]
  └─> FilteringService.some(…)(test: EventPredicate): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:162]
```

**37. `FilteringService.anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 FilteringService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:163]
  └─> FilteringService.some(…)(test: EventPredicate): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:163]
```

**38. `GroupingService.duration`** — depth 2 · orphan-root

```text
🚀 GroupingService.duration(): string [projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:115]
  └─> GroupingService.find(…)(candidate: { maximum: number; minimum: number; value: string; }): boolean [projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:117]
```

**39. `SortingService.duration`** — depth 2 · orphan-root

```text
🚀 SortingService.duration(): number [projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:90]
  └─> SortingService.reduce(…)(sum: number, event: EventRecord): number [projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:91]
```

**40. `SortingService.end`** — depth 2 · orphan-root

```text
🚀 SortingService.end(): number [projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:92]
  └─> SortingService.reduce(…)(least: number, event: EventRecord): number [projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:94]
```

**41. `MeasuresService.anonymous`** — depth 2 · orphan-root

```text
🚀 MeasuresService.anonymous(events: readonly EventRecord[]): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:128]
  └─> MeasuresService.map(…)(event: EventRecord): string [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:129]
```

**42. `bootstrap`** — depth 2 · orphan-root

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
| `GroupingPeriodsService.toDays` | 8 | `GroupingPeriodsService.periodOf`, `GroupingPeriodsService.periodOfKey`, `GroupingPeriodsService.dayOfValue`, `GroupingPeriodsService.readDay`, `GroupingPeriodsService.writeDay`, `GroupingPeriodsService.startOf`, `GroupingPeriodsService.keyOf`, `GroupingPeriodsService.nextStart` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-periods/grouping-periods.service.ts:209` |
| `GroupingService.tagKeys` | 8 | `GroupingService.pickBeneath`, `GroupingService.pickTimeEntries`, `GroupingService.pickNamed`, `GroupingService.map(…)`, `GroupingService.toSorted(…)`, `GroupingService.pickByDepth`, `GroupingService.map(…)`, `GroupingService.toSorted(…)` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:314` |
| `EventsService.findEvents` | 8 | `EventsService.restrict`, `EventsService.groupTagLinks`, `FilteringService.compile`, `EventsService.toSorted(…)`, `EventsService.filter(…)`, `EventsService.map(…)`, `GroupingService.annotate`, `EventsService.resolveDates` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:223` |

<details>
<summary>292 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `SkyfieldSvgService.build` | 8 | `SkyfieldOptionsService.withDefaults`, `SkyfieldViewService.computeGeometry`, `SkyfieldStarsService.select`, `SkyfieldViewService.computeMotion`, `SkyfieldViewService.buildViewport`, `SkyfieldLinesService.formatConstellationLines`, `SkyfieldSvgService.assemble`, `SkyfieldEclipticService.formatEcliptic` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/skyfield-svg.service.ts:102` |
| `TagsService.toFacets` | 7 | `TagsService.collectParents`, `FacetsService.rankRoots`, `TagsService.filter(…)`, `FacetsService.toFacetRoot`, `NaturalOrderService.toRankedLevels`, `FacetsService.toFacetValue`, `TagsService.sort(…)` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:379` |
| `FilteringService.compileRule` | 7 | `EventFilterNumbersService.isNumberOperator`, `EventFilterNumbersService.compileTagNumberRule`, `FilteringService.compileTagRule`, `EventFilterValuesService.readTexts`, `EventFilterNumbersService.isCalendarNumberRule`, `EventFilterNumbersService.compileCalendarNumberRule`, `EventFilterCalendarFieldsService.compileCalendarRule` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:85` |
| `GroupingService.deriveKeys` | 6 | `GroupingPeriodsService.normalizeField`, `GroupingService.find(…)`, `GroupingPeriodsService.periodOf`, `GroupingService.map(…)`, `GroupingPeriodsService.listKeys`, `GroupingService.coveredDays` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:87` |
| `CatalogBuilderService.buildCatalog` | 6 | `CatalogBuilderService.map(…)`, `CatalogBuilderService.buildMetrics`, `CatalogBuilderService.groupChildren`, `CatalogBuilderService.map(…)`, `CatalogBuilderService.map(…)`, `CatalogBuilderService.checkReferences` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:303` |
| `CalendarEventsInputService.parse` | 6 | `CalendarEventsFilterService.toFilterGroup`, `FilteringService.read`, `CalendarEventsInputService.toGrouping`, `CalendarEventsInputService.toSelection`, `CalendarEventsInputService.toSort`, `PaginationService.sanitize` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:298` |
| `CalendarEventsService.buildGroupPage` | 6 | `GroupingService.tree`, `SortingService.rank`, `EventsService.rankFacets`, `CalendarEventsMeasureService.orderGroups`, `PaginationService.cut`, `CalendarEventsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/calendar-events/calendar-events.service.ts:83` |
| `CalendarEventsService.readEvents` | 6 | `CalendarEventsService.loadEvents`, `CalendarEventsService.resolveTimezone`, `CalendarEventsMeasureService.resolveSpan`, `CalendarEventsMeasureService.measureEvents`, `CalendarEventsService.buildGroupPage`, `CalendarEventsService.buildEventPage` | `projects/caelundas/caelundas-api/src/modules/calendar-events/calendar-events.service.ts:235` |
| `TagsService.index` | 5 | `TagsService.recordTree`, `TagsService.toSorted(…)`, `TagsService.labelDuplicates`, `TagsService.map(…)`, `TagsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:270` |
| `FilterableService.sanitize` | 5 | `FilterableService.assertAllowed`, `FilterableService.findBlocked`, `FilterableService.hasBranchRule`, `FilterableService.splitByBranch`, `FilterableService.findBranches` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:321` |
| `EventsService.toRecord` | 5 | `EventsService.map(…)`, `EventsService.toSorted(…)`, `EventsService.flatMap(…)`, `TagsService.closeIds`, `EventsService.readHour` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:149` |
| `CalendarEventsService.read` | 5 | `CalendarEventsService.loadContext`, `CalendarEventsInputService.parse`, `CalendarEventsService.canSummarizeDataset`, `CalendarEventsService.readDatasetSummary`, `CalendarEventsService.readEvents` | `projects/caelundas/caelundas-api/src/modules/calendar-events/calendar-events.service.ts:329` |
| `CalendarTagsService.read` | 5 | `TagsService.index`, `MeasuresService.getCatalog`, `CalendarEventsInputService.parse`, `EventsService.findFacets`, `CalendarTagsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-tags/calendar-tags.service.ts:38` |
| `EventFilterTimeKeysService.compileTimeKey` | 4 | `EventFilterTimeKeysService.isTimePeriod`, `EventFilterTimeKeysService.parseTimeKey`, `EventFilterTimeKeysService.find(…)`, `EventFilterTimeKeysService.compileRangeKey` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:228` |
| `EventFilterTimeKeysService.readTimeKeyDateRange` | 4 | `EventFilterTimeKeysService.isTimePeriod`, `EventFilterValuesService.readTexts`, `EventFilterTimeKeysService.parseTimeKey`, `EventFilterTimeKeysService.readAnyOfDateRange` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:331` |
| `EventFilterCalendarFieldsService.compileDurationRule` | 4 | `EventFilterValuesService.readTexts`, `EventFilterCalendarFieldsService.filter(…)`, `EventFilterCalendarFieldsService.choose(…)`, `EventFilterCalendarFieldsService.choose` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:74` |
| `FilteringService.read` | 4 | `FilteringService.parse`, `FilterableService.sanitize`, `FilteringService.readBoundingDateRange`, `FilteringService.readOverlapDateRange` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:193` |
| `EventsService.findFacets` | 4 | `EventsService.findEvents`, `TagsService.toFacets`, `TagsService.toFacetRows`, `TagsService.countEvents` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:257` |
| `CatalogBuilderService.buildMetrics` | 4 | `CatalogBuilderService.map(…)`, `CatalogBuilderService.checkSlug`, `CatalogBuilderService.buildNode`, `CatalogBuilderService.toUnit` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:80` |
| `MeasuresService.describeCatalog` | 4 | `MeasuresService.orderMetrics`, `MeasuresService.map(…)`, `MeasuresService.collectMeasures`, `MeasuresService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:350` |
| `CalendarEventsInputService.parseSortLevel` | 4 | `CalendarEventsInputService.isCatalogMetricSort`, `MeasuresService.resolveMetrics`, `CalendarEventsInputService.validateSortTag`, `SortingService.sanitize` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:169` |
| `CalendarEventsService.readDatasetSummary` | 4 | `EventsService.summarizeDataset`, `CalendarEventsService.summarizeMetricValues`, `EventsService.findFirstEvents`, `SelectionService.apply` | `projects/caelundas/caelundas-api/src/modules/calendar-events/calendar-events.service.ts:189` |
| `SkyfieldEclipticService.formatEcliptic` | 4 | `SkyfieldProjectionService.splitIntoRuns`, `SkyfieldEclipticService.trace`, `SkyfieldColorsService.readColor`, `SkyfieldEclipticService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:45` |
| `SkyfieldLinesService.formatConstellationLines` | 4 | `SkyfieldLinesService.filter(…)`, `SkyfieldLinesService.map(…)`, `SkyfieldLinesService.formatStroke`, `SkyfieldLinesService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-lines/skyfield-lines.service.ts:107` |
| `SkyfieldOptionsService.withDefaults` | 4 | `SkyfieldOptionsService.fillAppearance`, `SkyfieldOptionsService.fillView`, `SkyfieldOptionsService.fillLineStyle`, `SkyfieldOptionsService.fillEcliptic` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-options/skyfield-options.service.ts:109` |
| `SkyfieldStarsService.renderStar` | 4 | `SkyfieldProjectionService.project`, `SkyfieldProjectionService.isOnVisibleRing`, `SkyfieldStarsService.starRadius`, `SkyfieldStarsService.colorBucketOf` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-stars/skyfield-stars.service.ts:94` |
| `SkyfieldSvgService.assemble` | 4 | `SkyfieldSvgService.formatSpin`, `SkyfieldStarsService.formatGlowGroup`, `SkyfieldStarsService.formatStarGroups`, `SkyfieldColorsService.formatSkyDefinitions` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/skyfield-svg.service.ts:53` |
| `EventFilterTimeKeysService.parseTimeKey` | 3 | `EventFilterTimeKeysService.splitTimeKey`, `EventFilterTimeKeysService.parsePeriodRange`, `EventFilterTimeKeysService.parseScalarTimeKey` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:307` |
| `EventFilterCalendarFieldsService.compileDateRule` | 3 | `EventFilterValuesService.readDateRange`, `EventFilterCalendarFieldsService.choose(…)`, `EventFilterCalendarFieldsService.choose` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:54` |
| `EventFilterCalendarFieldsService.compileHourRule` | 3 | `EventFilterValuesService.readIntegerRange`, `EventFilterCalendarFieldsService.choose(…)`, `EventFilterCalendarFieldsService.choose` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:101` |
| `EventFilterCalendarFieldsService.compileWeekdayRule` | 3 | `EventFilterValuesService.readIntegers`, `EventFilterCalendarFieldsService.choose(…)`, `EventFilterCalendarFieldsService.choose` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:147` |
| `EventFilterNumbersService.compileNumberCondition` | 3 | `EventFilterNumbersService.isRangeOperator`, `EventFilterValuesService.readNumberRange`, `EventFilterValuesService.readSingleNumber` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-numbers/event-filter-numbers.service.ts:69` |
| `FilterableService.findBranches` | 3 | `FilterableService.findNestedBranches`, `FilterableService.toSorted(…)`, `FilterableService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:156` |
| `FilterableService.splitByBranch` | 3 | `FilterableService.isBranchRule`, `FilterableService.groupByBranch`, `FilterableService.map(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:268` |
| `GroupingPeriodsService.listKeys` | 3 | `GroupingPeriodsService.startOf`, `GroupingPeriodsService.nextStart`, `GroupingPeriodsService.keyOf` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-periods/grouping-periods.service.ts:156` |
| `GroupingTreeService.splitParent` | 3 | `GroupingTreeService.collect`, `GroupingTreeService.toSorted(…)`, `GroupingTreeService.map(…)` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-tree/grouping-tree.service.ts:215` |
| `GroupingTreeService.formatDerivedKey` | 3 | `GroupingTreeService.splitKey`, `GroupingTreeService.formatDatePeriod`, `GroupingTreeService.formatHour` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-tree/grouping-tree.service.ts:342` |
| `GroupingService.pickByDepth` | 3 | `GroupingService.filter(…)`, `GroupingService.byRank`, `GroupingService.find(…)` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:190` |
| `GroupingService.pickTimeEntries` | 3 | `GroupingPeriodsService.normalizeField`, `GroupingService.deriveKeys`, `GroupingService.fieldOfTimeKey` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:238` |
| `GroupingService.map(…)` | 3 | `GroupingService.tagKeys`, `GroupingService.pickTimeEntries`, `GroupingService.deriveKeys` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:367` |
| `GroupingService.sanitize` | 3 | `TagsService.findBlocked`, `GroupingService.map(…)`, `GroupingService.sanitizeLevels` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:418` |
| `SortingService.compareGroup` | 3 | `NaturalOrderService.compareNaturalPaths`, `SortingService.placeGroup`, `SortingService.measureGroup` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:143` |
| `SortingService.sanitize` | 3 | `SortingService.map(…)`, `SortingService.some(…)`, `TagsService.findBlocked` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:277` |
| `EventsService.findFirstEvents` | 3 | `EventsService.map(…)`, `EventsService.groupTagLinks`, `EventsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:272` |
| `EventsService.orderEvents` | 3 | `SortingService.orderEvents`, `SortingService.rank`, `EventsService.rankFacets` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:301` |
| `CatalogBuilderService.buildMeasure` | 3 | `CatalogBuilderService.checkSlug`, `CatalogBuilderService.toUnit`, `CatalogBuilderService.toStored` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:42` |
| `MeasuresService.anonymous` | 3 | `MeasuresService.sum`, `MeasuresService.map(…)`, `MeasuresService.clip` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:117` |
| `MeasuresService.listDurations` | 3 | `MeasuresService.toSorted(…)`, `MeasuresService.map(…)`, `MeasuresService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:186` |
| `MeasuresService.orderMetrics` | 3 | `MeasuresService.flatMap(…)`, `MeasuresService.toSorted(…)`, `MeasuresService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:416` |
| `MeasuresService.resolveMetrics` | 3 | `MeasuresService.map(…)`, `MeasuresService.map(…)`, `MeasuresService.orderMetrics` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:433` |
| `CalendarEventsFilterService.appendFilterItem` | 3 | `CalendarEventsFilterService.classifyFilterItem`, `CalendarEventsFilterService.toFilterRule`, `CalendarEventsFilterService.toNestedGroup` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:47` |
| `CalendarEventsInputService.toGroupLevel` | 3 | `CalendarEventsInputService.toSingleEntryLevel`, `CalendarEventsInputService.assertBareTagKey`, `CalendarEventsInputService.isValidGroupEntry` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:206` |
| `CalendarEventsInputService.toSingleEntryLevel` | 3 | `CalendarEventsInputService.assertBareTagKey`, `GroupingPeriodsService.normalizeField`, `EventFilterCalendarFieldsService.parseTimeKey` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:242` |
| `CalendarEventsInputService.toGrouping` | 3 | `CalendarEventsInputService.map(…)`, `GroupingService.sanitize`, `GroupingService.parse` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:342` |
| `CalendarEventsInputService.toSelection` | 3 | `CalendarEventsInputService.collectSelectionItem`, `SelectionService.sanitize`, `MeasuresService.resolveMetrics` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:367` |
| `CalendarEventsMeasureService.orderGroups` | 3 | `SortingService.orderGroups`, `CalendarEventsMeasureService.measureSortMetrics`, `CalendarEventsMeasureService.toSorted(…)` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:389` |
| `SkyfieldInputService.createInputSchema` | 3 | `SkyfieldInputService.color`, `SkyfieldInputService.transform(…)`, `SkyfieldInputService.default(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:49` |
| `SkyfieldProjectionService.splitIntoRuns` | 3 | `SkyfieldProjectionService.project`, `SkyfieldProjectionService.isOnVisibleRing`, `SkyfieldProjectionService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-projection/skyfield-projection.service.ts:74` |
| `SkyfieldStarsService.select` | 3 | `SkyfieldStarsService.filter(…)`, `SkyfieldStarsService.filter(…)`, `SkyfieldStarsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-stars/skyfield-stars.service.ts:179` |
| `SkyfieldService.draw` | 3 | `SkyfieldSvgService.build`, `SkyfieldInputService.selectConstellationSegments`, `SkyfieldSiderealTimeService.startingDegrees` | `projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.service.ts:52` |
| `SkyfieldService.build` | 3 | `SkyfieldInputService.snap`, `SkyfieldInputService.parse`, `SkyfieldService.draw` | `projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.service.ts:87` |
| `SkyfieldService.onModuleInit` | 3 | `SkyfieldService.flatMap(…)`, `SkyfieldService.toSorted(…)`, `SkyfieldService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.service.ts:114` |
| `transform(…)` | 2 | `filter(…)`, `map(…)` | `projects/caelundas/caelundas-api/src/caelundas-api.constants.ts:11` |
| `FacetsService.toFacetValue` | 2 | `FacetsService.map(…)`, `FacetsService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/tags/modules/facets/facets.service.ts:61` |
| `TagsService.pickLabel` | 2 | `TagsService.filter(…)`, `TagsService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:103` |
| `EventFilterTimeKeysService.parsePeriodRange` | 2 | `EventFilterTimeKeysService.readValidDay`, `EventFilterTimeKeysService.readWeekday` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:69` |
| `EventFilterTimeKeysService.compileTimeRule` | 2 | `EventFilterValuesService.readTexts`, `EventFilterTimeKeysService.compileTimeKey` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:267` |
| `EventFilterCalendarFieldsService.compileTextRule` | 2 | `EventFilterCalendarFieldsService.choose(…)`, `EventFilterCalendarFieldsService.choose` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:122` |
| `EventFilterCalendarFieldsService.compileCalendarRule` | 2 | `EventFilterTimeKeysService.isTimePeriod`, `EventFilterTimeKeysService.compileTimeRule` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:171` |
| `FilterableService.hasBranchRule` | 2 | `FilterableService.some(…)`, `FilterableService.some(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:244` |
| `FilteringService.readBoundingDateRange` | 2 | `FilteringService.readDateRange`, `EventFilterCalendarFieldsService.readTimeKeyDateRange` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:216` |
| `FilteringService.readOverlapDateRange` | 2 | `FilteringService.readDateRange`, `EventFilterCalendarFieldsService.readTimeKeyDateRange` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:266` |
| `GroupingPeriodsService.nextStart` | 2 | `GroupingPeriodsService.writeDay`, `GroupingPeriodsService.readDay` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-periods/grouping-periods.service.ts:68` |
| `GroupingPeriodsService.startOf` | 2 | `GroupingPeriodsService.readDay`, `GroupingPeriodsService.writeDay` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-periods/grouping-periods.service.ts:114` |
| `GroupingPeriodsService.periodOf` | 2 | `GroupingPeriodsService.normalizeField`, `GroupingPeriodsService.find(…)` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-periods/grouping-periods.service.ts:193` |
| `GroupingTreeService.daysOf` | 2 | `GroupingPeriodsService.toDays`, `GroupingPeriodsService.intersect` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-tree/grouping-tree.service.ts:78` |
| `GroupingTreeService.toNode` | 2 | `GroupingTreeService.daysOf`, `GroupingTreeService.labelGroup` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-tree/grouping-tree.service.ts:253` |
| `GroupingService.isTimeEntry` | 2 | `GroupingPeriodsService.normalizeField`, `GroupingService.some(…)` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:160` |
| `GroupingService.pickBeneath` | 2 | `GroupingService.find(…)`, `GroupingService.byRank` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:169` |
| `GroupingService.keepLevel` | 2 | `GroupingService.rejectBlocked`, `GroupingService.assertTagsAllowed` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:380` |
| `SortingService.placeGroup` | 2 | `SortingService.placeTags`, `SortingService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:104` |
| `SortingService.orderEvents` | 2 | `SortingService.filter(…)`, `SortingService.toSorted(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:183` |
| `SortingService.orderGroups` | 2 | `SortingService.map(…)`, `SortingService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:213` |
| `SortingService.map(…)` | 2 | `SortingService.readTagKey`, `SortingService.find(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:281` |
| `EventsService.resolveDates` | 2 | `FilteringService.readOverlapDateRange`, `FilteringService.readBoundingDateRange` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:116` |
| `EventsService.rankFacets` | 2 | `TagsService.toFacets`, `TagsService.toFacetRows` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:316` |
| `SelectionService.resolveTagPaths` | 2 | `TagsService.findBlocked`, `SelectionService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/selection/selection.service.ts:53` |
| `SelectionService.sanitize` | 2 | `SelectionService.parseColumns`, `SelectionService.resolveTagPaths` | `projects/caelundas/caelundas-api/src/modules/events/modules/selection/selection.service.ts:126` |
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
| `CalendarEventsFilterService.classifyFilterItem` | 2 | `CalendarEventsFilterService.some(…)`, `CalendarEventsFilterService.some(…)` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:124` |
| `CalendarEventsFilterService.toFilterPath` | 2 | `GroupingPeriodsService.normalizeField`, `CalendarEventsFilterService.assertTagFieldAllowed` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:175` |
| `CalendarEventsFilterService.toFilterRule` | 2 | `CalendarEventsFilterService.assertBareTagValues`, `CalendarEventsFilterService.toFilterPath` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:212` |
| `CalendarEventsInputService.collectSelectionItem` | 2 | `CalendarEventsInputService.filter(…)`, `CalendarEventsInputService.assertBareTagKey` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:95` |
| `CalendarEventsInputService.isValidGroupEntry` | 2 | `GroupingPeriodsService.normalizeField`, `EventFilterCalendarFieldsService.parseTimeKey` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:158` |
| `CalendarEventsMeasureService.clipDays` | 2 | `ZonedDaysService.readZonedStart`, `ZonedDaysService.shiftDay` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:61` |
| `CalendarEventsMeasureService.compareGroupNodes` | 2 | `CalendarEventsMeasureService.compareMetricValues`, `SortingService.compareGroup` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:91` |
| `CalendarEventsMeasureService.countDistinctValues` | 2 | `CalendarEventsMeasureService.countColumn`, `CalendarEventsMeasureService.countTag` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:175` |
| `CalendarEventsMeasureService.evaluateMetrics` | 2 | `CalendarEventsMeasureService.clipDays`, `CalendarEventsMeasureService.map(…)` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:243` |
| `CalendarEventsMeasureService.map(…)` | 2 | `CalendarEventsMeasureService.evaluate(…)`, `MeasuresService.evaluate` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:268` |
| `CalendarEventsMeasureService.toSpan` | 2 | `ZonedDaysService.readZonedStart`, `ZonedDaysService.shiftDay` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:343` |
| `CalendarEventsMeasureService.measureGroup` | 2 | `CalendarEventsMeasureService.evaluateMetrics`, `CalendarEventsMeasureService.countDistinctValues` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:372` |
| `CalendarEventsMeasureService.resolveSpan` | 2 | `CalendarEventsMeasureService.toSpan`, `CalendarEventsMeasureService.readEventDayBounds` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:418` |
| `CalendarEventsService.buildEventPage` | 2 | `PaginationService.cut`, `SelectionService.apply` | `projects/caelundas/caelundas-api/src/modules/calendar-events/calendar-events.service.ts:64` |
| `CalendarEventsService.loadContext` | 2 | `TagsService.index`, `MeasuresService.getCatalog` | `projects/caelundas/caelundas-api/src/modules/calendar-events/calendar-events.service.ts:156` |
| `CalendarEventsService.loadEvents` | 2 | `EventsService.findEvents`, `EventsService.orderEvents` | `projects/caelundas/caelundas-api/src/modules/calendar-events/calendar-events.service.ts:171` |
| `SkyfieldInputService.transform(…)` | 2 | `SkyfieldInputService.filter(…)`, `SkyfieldInputService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:64` |
| `SkyfieldLinesService.interpolate` | 2 | `SkyfieldLinesService.toVector`, `SkyfieldLinesService.from(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-lines/skyfield-lines.service.ts:56` |
| `SkyfieldLinesService.map(…)` | 2 | `SkyfieldProjectionService.splitIntoRuns`, `SkyfieldLinesService.interpolate` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-lines/skyfield-lines.service.ts:113` |
| `SkyfieldStarsService.colorFromIndex` | 2 | `SkyfieldStarsService.find(…)`, `SkyfieldStarsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-stars/skyfield-stars.service.ts:60` |
| `SkyfieldViewService.computeGeometry` | 2 | `SkyfieldViewService.limitFieldOfView`, `SkyfieldProjectionService.tangentOfHalfAngle` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-view/skyfield-view.service.ts:137` |
| `bootstrap` | 2 | `CorsService.getOptions`, `registerShutdownHandler(…)` | `projects/caelundas/caelundas-api/src/caelundas-api.ts:16` |
| `FacetsService.rankRoots` | 1 | `FacetsService.toSorted(…)` | `projects/caelundas/caelundas-api/src/modules/tags/modules/facets/facets.service.ts:30` |
| `NaturalOrderService.toRankedLevels` | 1 | `NaturalOrderService.map(…)` | `projects/caelundas/caelundas-api/src/modules/tags/modules/natural-order/natural-order.service.ts:83` |
| `TagsService.labelDuplicates` | 1 | `TagsService.pickLabel` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:68` |
| `TagsService.recordTree` | 1 | `TagsService.walk` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:125` |
| `TagsService.toSorted(…)` | 1 | `NaturalOrderService.compareText` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:289` |
| `TagsService.toFacetRows` | 1 | `TagsService.toSorted(…)` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:320` |
| `TagsService.toSorted(…)` | 1 | `NaturalOrderService.compareText` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:368` |
| `TagsService.sort(…)` | 1 | `NaturalOrderService.compareRankedPaths` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:402` |
| `EventFilterValuesService.readIntegerRange` | 1 | `EventFilterValuesService.readInteger` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-values/event-filter-values.service.ts:57` |
| `EventFilterValuesService.readIntegers` | 1 | `EventFilterValuesService.readInteger` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-values/event-filter-values.service.ts:80` |
| `EventFilterValuesService.readTexts` | 1 | `EventFilterValuesService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-values/event-filter-values.service.ts:136` |
| `EventFilterTimeKeysService.parseScalarTimeKey` | 1 | `EventFilterTimeKeysService.some(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:120` |
| `EventFilterTimeKeysService.readAnyOfDateRange` | 1 | `EventFilterTimeKeysService.parseTimeKey` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:150` |
| `EventFilterTimeKeysService.anonymous` | 1 | `EventFilterTimeKeysService.readWeekday` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:259` |
| `EventFilterTimeKeysService.anonymous` | 1 | `EventFilterTimeKeysService.readWeekday` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:260` |
| `EventFilterTimeKeysService.anonymous` | 1 | `EventFilterTimeKeysService.every(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:292` |
| `EventFilterTimeKeysService.anonymous` | 1 | `EventFilterTimeKeysService.some(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:297` |
| `EventFilterTimeKeysService.anonymous` | 1 | `EventFilterTimeKeysService.some(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:298` |
| `EventFilterTimeKeysService.isTimePeriod` | 1 | `EventFilterTimeKeysService.normalizeTimeField` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service.ts:302` |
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
| `FilterableService.assertAllowed` | 1 | `FilterableService.assertRuleAllowed` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:53` |
| `FilterableService.assertRuleAllowed` | 1 | `FilterableService.assertNumberRuleAllowed` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:103` |
| `FilterableService.findBlocked` | 1 | `TagsService.findBlocked` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:139` |
| `FilterableService.toSorted(…)` | 1 | `NaturalOrderService.compareText` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:164` |
| `FilterableService.findNestedBranches` | 1 | `FilterableService.some(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:189` |
| `FilterableService.some(…)` | 1 | `FilterableService.isBranchRule` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:246` |
| `FilterableService.some(…)` | 1 | `FilterableService.hasBranchRule` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:247` |
| `FilterableService.map(…)` | 1 | `FilterableService.withValues` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:289` |
| `FilteringService.compileGroup` | 1 | `FilteringService.compileRule` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:49` |
| `FilteringService.anonymous` | 1 | `FilteringService.every(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:78` |
| `FilteringService.anonymous` | 1 | `FilteringService.some(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:79` |
| `FilteringService.compileTagRule` | 1 | `EventFilterCalendarFieldsService.compileTimeKey` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:130` |
| `FilteringService.anonymous` | 1 | `FilteringService.every(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:157` |
| `FilteringService.anonymous` | 1 | `FilteringService.some(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:162` |
| `FilteringService.anonymous` | 1 | `FilteringService.some(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:163` |
| `FilteringService.compile` | 1 | `FilteringService.compileGroup` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:171` |
| `FilteringService.readDateRange` | 1 | `EventFilterValuesService.readDateRange` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:240` |
| `GroupingPeriodsService.periodOfKey` | 1 | `GroupingPeriodsService.find(…)` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-periods/grouping-periods.service.ts:87` |
| `GroupingTreeService.collect` | 1 | `GroupingTreeService.listKeys` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-tree/grouping-tree.service.ts:46` |
| `GroupingTreeService.formatDatePeriod` | 1 | `GroupingTreeService.writeDay` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-tree/grouping-tree.service.ts:97` |
| `GroupingTreeService.labelGroup` | 1 | `GroupingTreeService.formatDerivedKey` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-tree/grouping-tree.service.ts:143` |
| `GroupingTreeService.listKeys` | 1 | `GroupingTreeService.reaches` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-tree/grouping-tree.service.ts:157` |
| `GroupingTreeService.reaches` | 1 | `GroupingPeriodsService.toDays` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-tree/grouping-tree.service.ts:178` |
| `GroupingTreeService.splitKey` | 1 | `GroupingTreeService.find(…)` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-tree/grouping-tree.service.ts:195` |
| `GroupingTreeService.map(…)` | 1 | `GroupingTreeService.toNode` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-tree/grouping-tree.service.ts:241` |
| `GroupingTreeService.toSorted(…)` | 1 | `NaturalOrderService.compareNaturalPaths` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-tree/grouping-tree.service.ts:242` |
| `GroupingTreeService.buildGroupTree` | 1 | `GroupingTreeService.splitParent` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-tree/grouping-tree.service.ts:294` |
| `GroupingService.assertTagsAllowed` | 1 | `GroupingService.rejectBlocked` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:55` |
| `GroupingService.byRank` | 1 | `GroupingService.toSorted(…)` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:68` |
| `GroupingService.toSorted(…)` | 1 | `NaturalOrderService.compareText` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:69` |
| `GroupingService.coveredDays` | 1 | `GroupingPeriodsService.intersect` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:75` |
| `GroupingService.duration` | 1 | `GroupingService.find(…)` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:115` |
| `GroupingService.week` | 1 | `GroupingPeriodsService.listKeys` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:126` |
| `GroupingService.isLeaf` | 1 | `GroupingService.some(…)` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:153` |
| `GroupingService.filter(…)` | 1 | `GroupingService.isLeaf` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:201` |
| `GroupingService.resolveLevel` | 1 | `GroupingService.map(…)` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:285` |
| `GroupingService.map(…)` | 1 | `GroupingService.isTimeEntry` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:301` |
| `GroupingService.toSorted(…)` | 1 | `NaturalOrderService.compareText` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:331` |
| `GroupingService.map(…)` | 1 | `GroupingService.toKey` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:334` |
| `GroupingService.toSorted(…)` | 1 | `NaturalOrderService.compareText` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:342` |
| `GroupingService.map(…)` | 1 | `GroupingService.toKey` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:345` |
| `GroupingService.annotate` | 1 | `GroupingService.map(…)` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:361` |
| `GroupingService.map(…)` | 1 | `GroupingService.resolveLevel` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:427` |
| `GroupingService.sanitizeLevels` | 1 | `GroupingService.keepLevel` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:437` |
| `GroupingService.tree` | 1 | `GroupingTreeService.buildGroupTree` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:460` |
| `SortingService.compareEvents` | 1 | `SortingService.placeTags` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:51` |
| `SortingService.duration` | 1 | `SortingService.reduce(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:90` |
| `SortingService.end` | 1 | `SortingService.reduce(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:92` |
| `SortingService.toSorted(…)` | 1 | `SortingService.compareEvents` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:194` |
| `SortingService.compare` | 1 | `SortingService.compareGroup` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:222` |
| `EventsService.toSorted(…)` | 1 | `NaturalOrderService.compareText` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:158` |
| `EventsService.describeDataset` | 1 | `EventsService.findPrimaryTimezone` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:195` |
| `EventsService.map(…)` | 1 | `EventsService.toRecord` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:237` |
| `EventsService.toSorted(…)` | 1 | `NaturalOrderService.compareText` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:240` |
| `EventsService.map(…)` | 1 | `EventsService.toRecord` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:293` |
| `EventsService.summarizeDataset` | 1 | `EventsService.findPrimaryTimezone` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:323` |
| `SelectionService.apply` | 1 | `SelectionService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/selection/selection.service.ts:90` |
| `SelectionService.map(…)` | 1 | `SelectionService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/selection/selection.service.ts:100` |
| `SelectionService.filter(…)` | 1 | `SelectionService.some(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/selection/selection.service.ts:115` |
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
| `CalendarEventsFilterService.assertTagFieldAllowed` | 1 | `CalendarEventsFilterService.every(…)` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:86` |
| `CalendarEventsFilterService.every(…)` | 1 | `CalendarEventsFilterService.isPermittedDescendant` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:110` |
| `CalendarEventsFilterService.toNestedGroup` | 1 | `CalendarEventsFilterService.appendFilterItem` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:241` |
| `CalendarEventsFilterService.toFilterGroup` | 1 | `CalendarEventsFilterService.appendFilterItem` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:276` |
| `CalendarEventsInputService.validateSortTag` | 1 | `CalendarEventsInputService.assertBareTagKey` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:272` |
| `CalendarEventsInputService.toFilterGroup` | 1 | `CalendarEventsFilterService.toFilterGroup` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:332` |
| `CalendarEventsInputService.map(…)` | 1 | `CalendarEventsInputService.toGroupLevel` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:356` |
| `CalendarEventsInputService.toSort` | 1 | `CalendarEventsInputService.parseSortLevel` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:405` |
| `ZonedDaysService.readZonedStart` | 1 | `ZonedDaysService.offsetAt` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-measure/modules/zoned-days/zoned-days.service.ts:25` |
| `ZonedDaysService.offsetAt` | 1 | `ZonedDaysService.read` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-measure/modules/zoned-days/zoned-days.service.ts:36` |
| `ZonedDaysService.read` | 1 | `ZonedDaysService.find(…)` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-measure/modules/zoned-days/zoned-days.service.ts:38` |
| `CalendarEventsMeasureService.countTag` | 1 | `CalendarEventsMeasureService.map(…)` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:216` |
| `CalendarEventsMeasureService.evaluate(…)` | 1 | `MeasuresService.aggregate` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:274` |
| `CalendarEventsMeasureService.measureSortMetrics` | 1 | `CalendarEventsMeasureService.evaluateMetrics` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:283` |
| `CalendarEventsMeasureService.measureEvents` | 1 | `CalendarEventsMeasureService.evaluateMetrics` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:358` |
| `CalendarEventsMeasureService.toSorted(…)` | 1 | `CalendarEventsMeasureService.compareGroupNodes` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:407` |
| `CalendarEventsService.map(…)` | 1 | `CalendarEventsMeasureService.measureGroup` | `projects/caelundas/caelundas-api/src/modules/calendar-events/calendar-events.service.ts:114` |
| `CalendarEventsService.canSummarizeDataset` | 1 | `CalendarEventsService.every(…)` | `projects/caelundas/caelundas-api/src/modules/calendar-events/calendar-events.service.ts:136` |
| `CalendarEventsService.resolveTimezone` | 1 | `EventsService.describeDataset` | `projects/caelundas/caelundas-api/src/modules/calendar-events/calendar-events.service.ts:278` |
| `CalendarEventsService.summarizeMetricValues` | 1 | `CalendarEventsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/calendar-events/calendar-events.service.ts:295` |
| `CalendarEventsResolver.calendarEvents` | 1 | `CalendarEventsService.read` | `projects/caelundas/caelundas-api/src/modules/calendar-events/calendar-events.resolver.ts:26` |
| `CalendarTagsResolver.tags` | 1 | `CalendarTagsService.read` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-tags/calendar-tags.resolver.ts:25` |
| `HealthResolver.health` | 1 | `HealthService.isHealthy` | `projects/caelundas/caelundas-api/src/modules/health/health.resolver.ts:19` |
| `MetricsResolver.metrics` | 1 | `MeasuresService.describe` | `projects/caelundas/caelundas-api/src/modules/metrics/metrics.resolver.ts:22` |
| `SkyfieldColorsService.formatSkyDefinitions` | 1 | `SkyfieldColorsService.readColor` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-colors/skyfield-colors.service.ts:30` |
| `SkyfieldColorsService.readColor` | 1 | `SkyfieldColorsService.from(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-colors/skyfield-colors.service.ts:43` |
| `SkyfieldInputService.color` | 1 | `SkyfieldInputService.transform(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:37` |
| `SkyfieldInputService.transform(…)` | 1 | `SkyfieldColorsService.readColor` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:42` |
| `SkyfieldInputService.map(…)` | 1 | `SkyfieldInputService.toSlug` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:66` |
| `SkyfieldInputService.parse` | 1 | `SkyfieldInputService.createInputSchema` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:114` |
| `SkyfieldInputService.selectConstellationSegments` | 1 | `SkyfieldInputService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:129` |
| `SkyfieldInputService.filter(…)` | 1 | `SkyfieldInputService.toSlug` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:136` |
| `SkyfieldInputService.snap` | 1 | `SkyfieldInputService.bucket` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:146` |
| `SkyfieldSiderealTimeService.localDegrees` | 1 | `SkyfieldSiderealTimeService.greenwichMeanHours` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sidereal-time/skyfield-sidereal-time.service.ts:46` |
| `SkyfieldSiderealTimeService.startingDegrees` | 1 | `SkyfieldSiderealTimeService.localDegrees` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-sidereal-time/skyfield-sidereal-time.service.ts:59` |
| `SkyfieldProjectionService.formatPolyline` | 1 | `SkyfieldProjectionService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-projection/skyfield-projection.service.ts:35` |
| `SkyfieldProjectionService.project` | 1 | `SkyfieldProjectionService.tangentOfHalfAngle` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-projection/skyfield-projection.service.ts:55` |
| `SkyfieldEclipticService.map(…)` | 1 | `SkyfieldProjectionService.formatPolyline` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:57` |
| `SkyfieldEclipticService.trace` | 1 | `SkyfieldEclipticService.from(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:80` |
| `SkyfieldEclipticService.from(…)` | 1 | `SkyfieldEclipticService.toPoint` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:81` |
| `SkyfieldLinesService.formatStroke` | 1 | `SkyfieldColorsService.readColor` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-lines/skyfield-lines.service.ts:43` |
| `SkyfieldLinesService.from(…)` | 1 | `SkyfieldLinesService.toSkyPoint` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-lines/skyfield-lines.service.ts:62` |
| `SkyfieldLinesService.map(…)` | 1 | `SkyfieldProjectionService.formatPolyline` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-lines/skyfield-lines.service.ts:123` |
| `SkyfieldStarsService.formatGlowGroup` | 1 | `SkyfieldStarsService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-stars/skyfield-stars.service.ts:145` |
| `SkyfieldStarsService.formatStarGroups` | 1 | `SkyfieldStarsService.from(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-stars/skyfield-stars.service.ts:159` |
| `SkyfieldStarsService.from(…)` | 1 | `SkyfieldStarsService.colorFromIndex` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-stars/skyfield-stars.service.ts:171` |
| `SkyfieldStarsService.map(…)` | 1 | `SkyfieldStarsService.renderStar` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-stars/skyfield-stars.service.ts:187` |
| `SkyfieldStarsService.filter(…)` | 1 | `SkyfieldStarsService.isRendered` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-stars/skyfield-stars.service.ts:188` |
| `SkyfieldViewService.debugViewport` | 1 | `SkyfieldViewService.formatDebugOverlay` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-view/skyfield-view.service.ts:43` |
| `SkyfieldViewService.formatDebugOverlay` | 1 | `SkyfieldViewService.formatRing` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-view/skyfield-view.service.ts:63` |
| `SkyfieldViewService.buildViewport` | 1 | `SkyfieldViewService.debugViewport` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-view/skyfield-view.service.ts:118` |
| `SkyfieldService.flatMap(…)` | 1 | `SkyfieldService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.service.ts:123` |
| `SkyfieldResolver.skyfield` | 1 | `SkyfieldService.build` | `projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.resolver.ts:23` |

</details>
<!-- callidescope:end -->
