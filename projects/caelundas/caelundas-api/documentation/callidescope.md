<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/caelundas/caelundas-api`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 705 |
| Files | 138 |
| Calls traced | 583 |
| Call stacks | 45 |
| Deepest stack | 13 |
| Stacks through recursion | 2 |
| Unfollowable calls | 23 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `CalendarEventsResolver.calendarEvents`** — depth ≥ 13 · decorated-method

```text
🚀 CalendarEventsResolver.calendarEvents(input: CalendarEventsInput): Promise<CalendarEventsAnswer> [projects/caelundas/caelundas-api/src/modules/calendar-events/calendar-events.resolver.ts:26]
   ↳ Filters, groups, sorts, selects and pages calendar events in one query.
  └─> CalendarEventsService.read(input: CalendarEventsInput): Promise<CalendarEventsAnswer> [projects/caelundas/caelundas-api/src/modules/calendar-events/calendar-events.service.ts:167]
     ↳ Evaluates one calendarEvents query and returns its paged groups or events.
    └─> CalendarEventsService.loadEvents(parsed: ParsedCalendarEventsInput, index: TagIndex): Promise<EventRecord[]> [projects/caelundas/caelundas-api/src/modules/calendar-events/calendar-events.service.ts:147]
       ↳ Loads filtered events and applies event-level sorting for ungrouped queries.
      └─> EventsService.findEvents(…): Promise<EventRecord[]> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:174]
         ↳ Events in the range and meeting the filter, earliest first, with their tags and group keys.
        └─> FilteringService.compile(…): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:168]
           ↳ The filter as a test of an event. Unfinished rules drop; an empty tree is `null`.
          └─> FilteringService.compileGroup(group: EventFilterGroup, index: TagIndex): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:46]
             ↳ Joins a group's tests under its combinator; none when it holds none.
            └─> FilteringService.compileRule(rule: EventFilterRule, index: TagIndex): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:82]
               ↳ Compiles one rule by its field, flipping it when the rule is negated.
              └─> EventFilterCalendarFieldsService.compileCalendarRule(rule: EventFilterRule): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:374]
                 ↳ A rule on a derived field as a test of an event, or none when the rule is unfinished.
                └─> EventFilterCalendarFieldsService.compileTimeRule(operator: string, values: readonly string[]): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:161]
                   ↳ A tag-operator rule on a time period whose values are valid time keys.
                  └─> EventFilterCalendarFieldsService.compileTimeKey(key: string): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:405]
                     ↳ Turns one time key or bare time period id into a test of an event, or null.
                    └─> EventFilterCalendarFieldsService.parseTimeKey(key: string): null | ParsedTimeKey [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:444]
                       ↳ Parses a time key (`<period>_<value>`, `end_<period>_<value>`, `during_<period>_<value>`), or null.
                      └─> EventFilterCalendarFieldsService.parsePeriodRange(period: "day" | "month" | "week" | "year", raw: string): DateRange | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:215]
                         ↳ Reads a `year`, `month`, `week`, or `day` value into its first and last local day.
                        └─> EventFilterCalendarFieldsService.readValidDay(raw: string): null | string [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:326]
                           ↳ Validates a `YYYY_MM_DD` string as a real calendar day in `YYYY-MM-DD` form.
```

**2. `TagsResolver.tags`** — depth ≥ 12 · decorated-method

```text
🚀 TagsResolver.tags(input: CalendarEventsInput): Promise<GraphQLData<EventTagRootEntity>[]> [projects/caelundas/caelundas-api/src/modules/tags/tags.resolver.ts:34]
   ↳ Every tag root and its tags, counting the events that meet filtering, then derived roots.
  └─> EventsService.findFacets(…): Promise<{ icon: null | string; id: string; isDefaultGroup: boolean; isFilterable: boolean; isGroupable: boolean; isSelectable: boolean; isSortable: boolean; name: string; note: null | string; slug: string; values: { ...; }[]; }[]> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:223]
     ↳ Every tag root and its tags, counting events in the range and filter.
    └─> EventsService.findEvents(…): Promise<EventRecord[]> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:174]
       ↳ Events in the range and meeting the filter, earliest first, with their tags and group keys.
      └─> FilteringService.compile(…): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:168]
         ↳ The filter as a test of an event. Unfinished rules drop; an empty tree is `null`.
        └─> FilteringService.compileGroup(group: EventFilterGroup, index: TagIndex): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:46]
           ↳ Joins a group's tests under its combinator; none when it holds none.
          └─> FilteringService.compileRule(rule: EventFilterRule, index: TagIndex): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:82]
             ↳ Compiles one rule by its field, flipping it when the rule is negated.
            └─> EventFilterCalendarFieldsService.compileCalendarRule(rule: EventFilterRule): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:374]
               ↳ A rule on a derived field as a test of an event, or none when the rule is unfinished.
              └─> EventFilterCalendarFieldsService.compileTimeRule(operator: string, values: readonly string[]): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:161]
                 ↳ A tag-operator rule on a time period whose values are valid time keys.
                └─> EventFilterCalendarFieldsService.compileTimeKey(key: string): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:405]
                   ↳ Turns one time key or bare time period id into a test of an event, or null.
                  └─> EventFilterCalendarFieldsService.parseTimeKey(key: string): null | ParsedTimeKey [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:444]
                     ↳ Parses a time key (`<period>_<value>`, `end_<period>_<value>`, `during_<period>_<value>`), or null.
                    └─> EventFilterCalendarFieldsService.parsePeriodRange(period: "day" | "month" | "week" | "year", raw: string): DateRange | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:215]
                       ↳ Reads a `year`, `month`, `week`, or `day` value into its first and last local day.
                      └─> EventFilterCalendarFieldsService.readValidDay(raw: string): null | string [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:326]
                         ↳ Validates a `YYYY_MM_DD` string as a real calendar day in `YYYY-MM-DD` form.
```

**3. `MetricsResolver.metrics`** — depth ≥ 10 · decorated-method

```text
🚀 MetricsResolver.metrics(): Promise<GraphQLData<MetricCatalogEntity>> [projects/caelundas/caelundas-api/src/modules/metrics/metrics.resolver.ts:22]
   ↳ The measures and the metrics a calendarEvents query may name.
  └─> MeasuresService.describe(): Promise<GraphQLData<MetricCatalogEntity>> [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:119]
     ↳ The catalog as the GraphQL query answers it.
    └─> MeasuresService.getCatalog(): Promise<MetricCatalog> [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:158]
       ↳ The catalog, loaded on first use and kept; a load that failed is tried again on the next call.
      └─> MeasuresService.load(): Promise<MetricCatalog> [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:53]
         ↳ Reads the measures, metrics and expression trees, and builds the catalog.
        └─> CatalogBuilderService.buildCatalog(rows: MetricCatalogRows): MetricCatalog [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:315]
           ↳ Builds the catalog from the table rows and the code registry.
          └─> CatalogBuilderService.buildMetrics(…): Map<string, CatalogMetric> [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:78]
             ↳ Every metric of the rows, each with the tree its `expression_id` roots, its derived parts not yet set.
            └─> CatalogBuilderService.buildNode(row: MetricExpression, context: ExpressionContext): ExpressionNode (cycle) [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:113]
               ↳ One node of a tree and everything beneath it.
              └─> CatalogBuilderService.buildOperator(row: MetricExpression, context: ExpressionContext): ExpressionNode (cycle) [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:141]
                 ↳ An operator node and its operands, checked to be as many as it takes.
                └─> CatalogBuilderService.map(…)(child: MetricExpression): ExpressionNode (cycle) [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:149]
                  └─> CatalogBuilderService.lookup(slugs: ReadonlyMap<string, string>, id: null | string | undefined): string [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:237]
                     ↳ The slug an id stands for, or a throw when no row has the id.
```

<details>
<summary>42 more call stacks</summary>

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
🚀 CalendarEventsInputService.toFilterGroup(…): EventFilterGroupInput | null [projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:338]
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
🚀 EventFilterCalendarFieldsService.anonymous(op: string, list: readonly string[]): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:393]
  └─> EventFilterCalendarFieldsService.compileDurationRule(operator: string, values: readonly string[]): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:82]
     ↳ The picked duration buckets, as a test of an event's whole minutes.
    └─> EventFilterValuesService.readTexts(values: readonly string[]): string[] [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-values/event-filter-values.service.ts:136]
       ↳ Reads a list of distinct non-empty strings, dropping anything else.
      └─> EventFilterValuesService.filter(…)(value: string): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-values/event-filter-values.service.ts:137]
```

**7. `EventFilterCalendarFieldsService.anonymous`** — depth 4 · orphan-root

```text
🚀 EventFilterCalendarFieldsService.anonymous(op: string, list: readonly string[]): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:395]
  └─> EventFilterCalendarFieldsService.compileHourRule(operator: string, values: readonly string[]): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:108]
     ↳ A range of hours the event starts in, as a test of an event.
    └─> EventFilterValuesService.readIntegerRange(…): [number, number] | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-values/event-filter-values.service.ts:57]
       ↳ Reads a pair of whole numbers from `minimum` to `maximum` in order, or `null`.
      └─> EventFilterValuesService.readInteger(value: string): number [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-values/event-filter-values.service.ts:27]
         ↳ Reads a whole number written as digits with an optional sign, or `NaN`.
```

**8. `EventFilterCalendarFieldsService.anonymous`** — depth 4 · orphan-root

```text
🚀 EventFilterCalendarFieldsService.anonymous(op: string, list: readonly string[]): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:397]
  └─> EventFilterCalendarFieldsService.compileWeekdayRule(operator: string, values: readonly string[]): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:187]
     ↳ The picked weekdays, from Sunday as 0, as a test of an event's start day.
    └─> EventFilterValuesService.readIntegers(…): number[] [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-values/event-filter-values.service.ts:80]
       ↳ Reads distinct whole numbers in bounds, in first-appearance order.
      └─> EventFilterValuesService.readInteger(value: string): number [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-values/event-filter-values.service.ts:27]
         ↳ Reads a whole number written as digits with an optional sign, or `NaN`.
```

**9. `GroupingService.week`** — depth 4 · orphan-root

```text
🚀 GroupingService.week(): string [projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:115]
  └─> GroupingPeriodsService.listKeys(period: CoveredPeriod, days: DateRange, prefix?: string): string[] [projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-periods/grouping-periods.service.ts:174]
     ↳ The time keys of every period the local days touch, earliest first.
    └─> GroupingPeriodsService.startOf(period: CoveredPeriod, day: string): string [projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-periods/grouping-periods.service.ts:114]
       ↳ The first day of the period a day falls in.
      └─> GroupingPeriodsService.readDay(day: string): number [projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-periods/grouping-periods.service.ts:107]
         ↳ The UTC midnight a YYYY-MM-DD day begins at, or NaN for a malformed day.
```

**10. `GroupingService.format`** — depth 4 · orphan-root

```text
🚀 GroupingService.format(field: string, key: string): string [projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:355]
  └─> GroupingLabelsService.formatDerivedKey(_field: string, key: string): string [projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-labels/grouping-labels.service.ts:112]
     ↳ Writes a derived time key as its heading, such as "March 2026" or "3 PM"; other keys as they are.
    └─> GroupingLabelsService.splitKey(key: string): null | { edge: string; period: string; raw: string; } [projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-labels/grouping-labels.service.ts:78]
       ↳ Splits a time key into its optional edge prefix, period name and raw value.
      └─> GroupingLabelsService.find(…)(candidate: string): boolean [projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-labels/grouping-labels.service.ts:82]
```

**11. `SortingOrderService.compare`** — depth ≥ 4 · orphan-root

```text
🚀 SortingOrderService.compare(left: GroupNode, right: GroupNode): number [projects/caelundas/caelundas-api/src/modules/events/modules/sorting/modules/sorting-order/sorting-order.service.ts:219]
  └─> SortingOrderService.compareGroups(…): number [projects/caelundas/caelundas-api/src/modules/events/modules/sorting/modules/sorting-order/sorting-order.service.ts:116]
     ↳ How two groups order under one sort level.
    └─> SortingOrderService.placeGroup(node: GroupNode, prefix: string | undefined, ranks: TagRanks): number [projects/caelundas/caelundas-api/src/modules/events/modules/sorting/modules/sorting-order/sorting-order.service.ts:82]
       ↳ Where a group falls by a tag: the lowest place of any tag its events carry beneath it.
      └─> SortingOrderService.placeTags(…): number [projects/caelundas/caelundas-api/src/modules/events/modules/sorting/modules/sorting-order/sorting-order.service.ts:95]
         ↳ Where tags fall by a sort's tag: the lowest place of any beneath it, or past every one, so untagged ones come last…
```

**12. `SkyfieldService.onModuleInit`** — depth 3 · lifecycle

```text
🚀 SkyfieldService.onModuleInit(): Promise<void> [projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.service.ts:114]
   ↳ Reads the stars and constellation figures from the database, and sorts the stars brightest first, which is the order…
  └─> SkyfieldService.flatMap(…)(…): { from: [number, number]; name: string; to: [number, number]; zodiac: boolean; }[] [projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.service.ts:123]
    └─> SkyfieldService.flatMap(…)(…): { from: [number, number]; name: string; to: [number, number]; zodiac: boolean; }[] [projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.service.ts:124]
```

**13. `EventFilterCalendarFieldsService.anonymous`** — depth 3 · orphan-root

```text
🚀 EventFilterCalendarFieldsService.anonymous(op: string, list: readonly string[]): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:392]
  └─> EventFilterCalendarFieldsService.compileDateRule(operator: string, values: readonly string[]): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:63]
     ↳ A range of local days the event overlaps, as a test of an event.
    └─> EventFilterValuesService.readDateRange(values: readonly string[]): [string, string] | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-values/event-filter-values.service.ts:36]
       ↳ Reads a pair of `YYYY-MM-DD` days in order, or `null`.
```

**14. `EventFilterCalendarFieldsService.anonymous`** — depth 3 · orphan-root

```text
🚀 EventFilterCalendarFieldsService.anonymous(op: string, list: readonly string[]): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:396]
  └─> EventFilterCalendarFieldsService.compileTextRule(operator: string, values: readonly string[]): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:139]
     ↳ Text found in an event's name or note, whatever its case.
    └─> EventFilterCalendarFieldsService.choose(…)(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:154]
```

**15. `FilteringService.moveDateRange`** — depth 3 · orphan-root

```text
🚀 FilteringService.moveDateRange(filter: EventFilterGroup | null, range: DateRange): EventFilterGroup | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:180]
   ↳ The filter with its date facet moved to other days; unchanged when it has none.
  └─> FilteringService.readDateRange(filter: EventFilterGroup | null): DateRange | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:243]
     ↳ The days of the filter's date facet: the first finished `between` rule of its top level; none when it has none.
    └─> EventFilterValuesService.readDateRange(values: readonly string[]): [string, string] | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-values/event-filter-values.service.ts:36]
       ↳ Reads a pair of `YYYY-MM-DD` days in order, or `null`.
```

**16. `GroupingPeriodsService.listDays`** — depth 3 · orphan-root

```text
🚀 GroupingPeriodsService.listDays(days: DateRange): string[] [projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-periods/grouping-periods.service.ts:156]
   ↳ Every local day in the range as `YYYY-MM-DD`, earliest first.
  └─> GroupingPeriodsService.nextStart(period: CoveredPeriod, start: string): string [projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-periods/grouping-periods.service.ts:68]
     ↳ The first day of the period after the one beginning on a day.
    └─> GroupingPeriodsService.writeDay(instant: number): string [projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-periods/grouping-periods.service.ts:137]
       ↳ The YYYY-MM-DD day a UTC midnight begins.
```

**17. `MeasureRegistryService.anonymous`** — depth 3 · orphan-root

```text
🚀 MeasureRegistryService.anonymous(…): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:94]
  └─> MeasureRegistryService.sum(values: readonly number[]): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:186]
     ↳ The sum of numbers; 0 for none.
    └─> MeasureRegistryService.reduce(…)(total: number, value: number): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:187]
```

**18. `MeasureRegistryService.anonymous`** — depth 3 · orphan-root

```text
🚀 MeasureRegistryService.anonymous(…): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:101]
  └─> MeasureRegistryService.unionMinutes(spans: readonly (readonly [number, number])[]): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:193]
     ↳ The minutes the spans cover, the overlaps counted once.
    └─> MeasureRegistryService.toSorted(…)(left: readonly [number, number], right: readonly [number, number]): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:198]
```

**19. `MeasureRegistryService.anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 MeasureRegistryService.anonymous(…): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:103]
  └─> MeasureRegistryService.map(…)(event: EventRecord): string | number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:104]
    └─> MeasureRegistryService.readerOf(read: EventReader | null): EventReader [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:175]
       ↳ The reader of a measure that reads each event's value, else a throw.
```

**20. `MeasureRegistryService.maximum`** — depth ≥ 3 · orphan-root

```text
🚀 MeasureRegistryService.maximum(…): number | null [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:123]
  └─> MeasureRegistryService.extreme(…): number | null [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:58]
     ↳ The extreme value read from `events`, chosen by `pick`; none for no events.
    └─> MeasureRegistryService.readerOf(read: EventReader | null): EventReader [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:175]
       ↳ The reader of a measure that reads each event's value, else a throw.
```

**21. `MeasureRegistryService.minimum`** — depth ≥ 3 · orphan-root

```text
🚀 MeasureRegistryService.minimum(…): number | null [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:127]
  └─> MeasureRegistryService.extreme(…): number | null [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:58]
     ↳ The extreme value read from `events`, chosen by `pick`; none for no events.
    └─> MeasureRegistryService.readerOf(read: EventReader | null): EventReader [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:175]
       ↳ The reader of a measure that reads each event's value, else a throw.
```

**22. `MeasureRegistryService.anonymous`** — depth 3 · orphan-root

```text
🚀 MeasureRegistryService.anonymous(events: readonly EventRecord[]): number | null [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:133]
  └─> MeasureRegistryService.listDurations(events: readonly EventRecord[]): number[] [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:165]
     ↳ The durations of the events that last, ascending, in minutes.
    └─> MeasureRegistryService.toSorted(…)(left: number, right: number): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:169]
```

**23. `MeasureRegistryService.anonymous`** — depth 3 · orphan-root

```text
🚀 MeasureRegistryService.anonymous(events: readonly EventRecord[]): number | null [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:134]
  └─> MeasureRegistryService.listDurations(events: readonly EventRecord[]): number[] [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:165]
     ↳ The durations of the events that last, ascending, in minutes.
    └─> MeasureRegistryService.toSorted(…)(left: number, right: number): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:169]
```

**24. `MeasureRegistryService.anonymous`** — depth 3 · orphan-root

```text
🚀 MeasureRegistryService.anonymous(…): number | null [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:135]
  └─> MeasureRegistryService.listDurations(events: readonly EventRecord[]): number[] [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:165]
     ↳ The durations of the events that last, ascending, in minutes.
    └─> MeasureRegistryService.toSorted(…)(left: number, right: number): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:169]
```

**25. `MeasureRegistryService.sum`** — depth ≥ 3 · orphan-root

```text
🚀 MeasureRegistryService.sum(…): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:151]
  └─> MeasureRegistryService.sum(values: readonly number[]): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:186]
     ↳ The sum of numbers; 0 for none.
    └─> MeasureRegistryService.reduce(…)(total: number, value: number): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:187]
```

**26. `MeasureRegistryService.union`** — depth 3 · orphan-root

```text
🚀 MeasureRegistryService.union(events: readonly EventRecord[]): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:155]
  └─> MeasureRegistryService.unionMinutes(spans: readonly (readonly [number, number])[]): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:193]
     ↳ The minutes the spans cover, the overlaps counted once.
    └─> MeasureRegistryService.toSorted(…)(left: readonly [number, number], right: readonly [number, number]): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:198]
```

**27. `HealthResolver.health`** — depth 2 · decorated-method

```text
🚀 HealthResolver.health(): boolean [projects/caelundas/caelundas-api/src/modules/health/health.resolver.ts:19]
   ↳ Health check query.
  └─> HealthService.isHealthy(): boolean [projects/caelundas/caelundas-api/src/modules/health/health.service.ts:23]
     ↳ Returns true if the service is operational.
```

**28. `transform(…)`** — depth 2 · orphan-root

```text
🚀 transform(…)(origins: string): string[] [projects/caelundas/caelundas-api/src/caelundas-api.constants.ts:11]
  └─> filter(…)(origin: string): boolean [projects/caelundas/caelundas-api/src/caelundas-api.constants.ts:15]
```

**29. `EventFilterCalendarFieldsService.anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 EventFilterCalendarFieldsService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:178]
  └─> EventFilterCalendarFieldsService.every(…)(test: EventPredicate): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:178]
```

**30. `EventFilterCalendarFieldsService.anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 EventFilterCalendarFieldsService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:182]
  └─> EventFilterCalendarFieldsService.some(…)(test: EventPredicate): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:182]
```

**31. `EventFilterCalendarFieldsService.anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 EventFilterCalendarFieldsService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:183]
  └─> EventFilterCalendarFieldsService.some(…)(test: EventPredicate): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:183]
```

**32. `EventFilterCalendarFieldsService.anonymous`** — depth 2 · orphan-root

```text
🚀 EventFilterCalendarFieldsService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:436]
  └─> EventFilterCalendarFieldsService.readWeekday(day: string): number [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:341]
     ↳ The weekday of a YYYY-MM-DD day, Sunday being 0.
```

**33. `EventFilterCalendarFieldsService.anonymous`** — depth 2 · orphan-root

```text
🚀 EventFilterCalendarFieldsService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:437]
  └─> EventFilterCalendarFieldsService.readWeekday(day: string): number [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:341]
     ↳ The weekday of a YYYY-MM-DD day, Sunday being 0.
```

**34. `EventFilterNumbersService.anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 EventFilterNumbersService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-numbers/event-filter-numbers.service.ts:63]
  └─> EventFilterNumbersService.read(event: EventRecord): number [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-numbers/event-filter-numbers.service.ts:58]
```

**35. `EventFilterNumbersService.anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 EventFilterNumbersService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-numbers/event-filter-numbers.service.ts:116]
  └─> EventFilterNumbersService.readTagNumber(name: string | undefined): null | number [projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-numbers/event-filter-numbers.service.ts:37]
     ↳ The number a tag's name ends in, such as 6 for Harmonic 6, or none.
```

**36. `FilteringService.anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 FilteringService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:75]
  └─> FilteringService.every(…)(part: EventPredicate): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:75]
```

**37. `FilteringService.anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 FilteringService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:76]
  └─> FilteringService.some(…)(part: EventPredicate): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:76]
```

**38. `FilteringService.anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 FilteringService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:154]
  └─> FilteringService.every(…)(test: EventPredicate): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:154]
```

**39. `FilteringService.anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 FilteringService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:159]
  └─> FilteringService.some(…)(test: EventPredicate): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:159]
```

**40. `FilteringService.anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 FilteringService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:160]
  └─> FilteringService.some(…)(test: EventPredicate): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:160]
```

**41. `GroupingService.duration`** — depth 2 · orphan-root

```text
🚀 GroupingService.duration(): string [projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:104]
  └─> GroupingService.find(…)(candidate: { maximum: number; minimum: number; value: string; }): boolean [projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:106]
```

**42. `SortingOrderService.duration`** — depth 2 · orphan-root

```text
🚀 SortingOrderService.duration(): number [projects/caelundas/caelundas-api/src/modules/events/modules/sorting/modules/sorting-order/sorting-order.service.ts:68]
  └─> SortingOrderService.reduce(…)(sum: number, event: EventRecord): number [projects/caelundas/caelundas-api/src/modules/events/modules/sorting/modules/sorting-order/sorting-order.service.ts:69]
```

**43. `SortingOrderService.end`** — depth 2 · orphan-root

```text
🚀 SortingOrderService.end(): number [projects/caelundas/caelundas-api/src/modules/events/modules/sorting/modules/sorting-order/sorting-order.service.ts:70]
  └─> SortingOrderService.reduce(…)(least: number, event: EventRecord): number [projects/caelundas/caelundas-api/src/modules/events/modules/sorting/modules/sorting-order/sorting-order.service.ts:72]
```

**44. `MeasureRegistryService.anonymous`** — depth 2 · orphan-root

```text
🚀 MeasureRegistryService.anonymous(events: readonly EventRecord[]): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:105]
  └─> MeasureRegistryService.map(…)(event: EventRecord): string [projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:106]
```

**45. `bootstrap`** — depth 2 · orphan-root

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
| `GroupingPeriodsService.toDays` | 8 | `GroupingPeriodsService.periodOf`, `GroupingPeriodsService.periodOfKey`, `GroupingPeriodsService.dayOfValue`, `GroupingPeriodsService.readDay`, `GroupingPeriodsService.writeDay`, `GroupingPeriodsService.startOf`, `GroupingPeriodsService.keyOf`, `GroupingPeriodsService.nextStart` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-periods/grouping-periods.service.ts:227` |
| `GroupingService.tagKeys` | 8 | `GroupingService.pickBeneath`, `GroupingService.pickTimeEntries`, `GroupingService.pickNamed`, `GroupingService.map(…)`, `GroupingService.toSorted(…)`, `GroupingService.pickByDepth`, `GroupingService.map(…)`, `GroupingService.toSorted(…)` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:267` |
| `EventsService.findEvents` | 8 | `EventsService.restrict`, `FilteringService.compile`, `EventsService.toSorted(…)`, `EventsService.filter(…)`, `EventsService.map(…)`, `FilteringService.readOverlapDateRange`, `FilteringService.readBoundingDateRange`, `GroupingService.annotate` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:174` |

<details>
<summary>282 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `SkyfieldSvgService.build` | 8 | `SkyfieldOptionsService.withDefaults`, `SkyfieldViewService.computeGeometry`, `SkyfieldStarsService.select`, `SkyfieldViewService.computeMotion`, `SkyfieldViewService.buildViewport`, `SkyfieldLinesService.formatConstellationLines`, `SkyfieldSvgService.assemble`, `SkyfieldEclipticService.formatEcliptic` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/skyfield-svg.service.ts:102` |
| `TagsService.toFacets` | 7 | `TagsService.collectParents`, `FacetsService.rankRoots`, `TagsService.filter(…)`, `FacetsService.toFacetRoot`, `NaturalOrderService.toRankedLevels`, `FacetsService.toFacetValue`, `TagsService.sort(…)` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:379` |
| `FilteringService.compileRule` | 7 | `EventFilterNumbersService.isNumberOperator`, `EventFilterNumbersService.compileTagNumberRule`, `FilteringService.compileTagRule`, `EventFilterValuesService.readTexts`, `EventFilterNumbersService.isCalendarNumberRule`, `EventFilterNumbersService.compileCalendarNumberRule`, `EventFilterCalendarFieldsService.compileCalendarRule` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:82` |
| `CatalogBuilderService.buildCatalog` | 7 | `CatalogBuilderService.map(…)`, `CatalogBuilderService.buildMetrics`, `CatalogBuilderService.groupChildren`, `CatalogBuilderService.map(…)`, `CatalogBuilderService.map(…)`, `CatalogBuilderService.checkReferences`, `CatalogBuilderService.deriveMetrics` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:315` |
| `CalendarEventsInputService.parse` | 7 | `CalendarEventsFilterService.toFilterGroup`, `FilteringReadService.read`, `FilteringService.readOverlapDateRange`, `CalendarEventsInputService.toGrouping`, `CalendarEventsInputService.toSelection`, `CalendarEventsInputService.toSort`, `PaginationService.sanitize` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:302` |
| `CalendarEventsService.read` | 7 | `CalendarEventsService.loadContext`, `CalendarEventsInputService.parse`, `CalendarEventsService.loadEvents`, `CalendarEventsMeasureService.resolveSpan`, `CalendarEventsMeasureService.measureEvents`, `CalendarEventsService.buildGroupPage`, `CalendarEventsService.buildEventPage` | `projects/caelundas/caelundas-api/src/modules/calendar-events/calendar-events.service.ts:167` |
| `GroupingService.deriveKeys` | 6 | `GroupingPeriodsService.normalizeField`, `GroupingService.find(…)`, `GroupingPeriodsService.periodOf`, `GroupingService.map(…)`, `GroupingPeriodsService.listKeys`, `GroupingService.coveredDays` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:76` |
| `CalendarEventsService.buildGroupPage` | 6 | `GroupingService.tree`, `SortingService.rank`, `EventsService.rankFacets`, `CalendarEventsMeasureService.orderGroups`, `PaginationService.cut`, `CalendarEventsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/calendar-events/calendar-events.service.ts:73` |
| `TagsService.index` | 5 | `TagsService.recordTree`, `TagsService.toSorted(…)`, `TagsService.labelDuplicates`, `TagsService.map(…)`, `TagsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:270` |
| `FilterableService.sanitize` | 5 | `FilterableService.assertAllowed`, `FilterableService.findBlocked`, `FilterableService.hasBranchRule`, `FilterableService.splitByBranch`, `FilterableService.findBranches` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:321` |
| `EventsService.toRecord` | 5 | `EventsService.map(…)`, `EventsService.toSorted(…)`, `EventsService.flatMap(…)`, `TagsService.closeIds`, `EventsService.readHour` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:92` |
| `TagsResolver.tags` | 5 | `TagsService.index`, `MeasuresService.getCatalog`, `CalendarEventsInputService.parse`, `EventsService.findFacets`, `TagsResolver.map(…)` | `projects/caelundas/caelundas-api/src/modules/tags/tags.resolver.ts:34` |
| `EventFilterCalendarFieldsService.compileDurationRule` | 4 | `EventFilterValuesService.readTexts`, `EventFilterCalendarFieldsService.filter(…)`, `EventFilterCalendarFieldsService.choose(…)`, `EventFilterCalendarFieldsService.choose` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:82` |
| `EventFilterCalendarFieldsService.compileTimeKey` | 4 | `EventFilterCalendarFieldsService.normalizeTimeField`, `EventFilterCalendarFieldsService.parseTimeKey`, `EventFilterCalendarFieldsService.find(…)`, `EventFilterCalendarFieldsService.compileRangeKey` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:405` |
| `EventFilterCalendarFieldsService.readTimeKeyDateRange` | 4 | `EventFilterCalendarFieldsService.normalizeTimeField`, `EventFilterValuesService.readTexts`, `EventFilterCalendarFieldsService.parseTimeKey`, `EventFilterCalendarFieldsService.readAnyOfDateRange` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:468` |
| `GroupableService.sanitize` | 4 | `TagsService.findBlocked`, `GroupableService.resolveLevel`, `GroupableService.keepLevel`, `GroupableService.sanitizeLevels` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/groupable/groupable.service.ts:156` |
| `EventsService.findFacets` | 4 | `EventsService.findEvents`, `TagsService.toFacets`, `TagsService.toFacetRows`, `TagsService.countEvents` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:223` |
| `CatalogBuilderService.buildMetrics` | 4 | `CatalogBuilderService.map(…)`, `CatalogBuilderService.checkSlug`, `CatalogBuilderService.buildNode`, `CatalogBuilderService.toUnit` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:78` |
| `MeasuresService.describeCatalog` | 4 | `MeasuresService.orderMetrics`, `MeasuresService.map(…)`, `MeasuresService.collectMeasures`, `MeasuresService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:127` |
| `CalendarEventsInputService.parseSortLevel` | 4 | `CalendarEventsInputService.isCatalogMetricSort`, `MeasuresService.resolveMetrics`, `CalendarEventsInputService.validateSortTag`, `SortingService.sanitize` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:173` |
| `SkyfieldEclipticService.formatEcliptic` | 4 | `SkyfieldProjectionService.splitIntoRuns`, `SkyfieldEclipticService.trace`, `SkyfieldColorsService.readColor`, `SkyfieldEclipticService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service.ts:45` |
| `SkyfieldLinesService.formatConstellationLines` | 4 | `SkyfieldLinesService.filter(…)`, `SkyfieldLinesService.map(…)`, `SkyfieldLinesService.formatStroke`, `SkyfieldLinesService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-lines/skyfield-lines.service.ts:107` |
| `SkyfieldOptionsService.withDefaults` | 4 | `SkyfieldOptionsService.fillAppearance`, `SkyfieldOptionsService.fillView`, `SkyfieldOptionsService.fillLineStyle`, `SkyfieldOptionsService.fillEcliptic` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-options/skyfield-options.service.ts:109` |
| `SkyfieldStarsService.renderStar` | 4 | `SkyfieldProjectionService.project`, `SkyfieldProjectionService.isOnVisibleRing`, `SkyfieldStarsService.starRadius`, `SkyfieldStarsService.colorBucketOf` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-stars/skyfield-stars.service.ts:94` |
| `SkyfieldSvgService.assemble` | 4 | `SkyfieldSvgService.formatSpin`, `SkyfieldStarsService.formatGlowGroup`, `SkyfieldStarsService.formatStarGroups`, `SkyfieldColorsService.formatSkyDefinitions` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/skyfield-svg.service.ts:53` |
| `EventFilterCalendarFieldsService.compileDateRule` | 3 | `EventFilterValuesService.readDateRange`, `EventFilterCalendarFieldsService.choose(…)`, `EventFilterCalendarFieldsService.choose` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:63` |
| `EventFilterCalendarFieldsService.compileHourRule` | 3 | `EventFilterValuesService.readIntegerRange`, `EventFilterCalendarFieldsService.choose(…)`, `EventFilterCalendarFieldsService.choose` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:108` |
| `EventFilterCalendarFieldsService.compileWeekdayRule` | 3 | `EventFilterValuesService.readIntegers`, `EventFilterCalendarFieldsService.choose(…)`, `EventFilterCalendarFieldsService.choose` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:187` |
| `EventFilterCalendarFieldsService.parseTimeKey` | 3 | `EventFilterCalendarFieldsService.splitTimeKey`, `EventFilterCalendarFieldsService.parsePeriodRange`, `EventFilterCalendarFieldsService.parseScalarTimeKey` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:444` |
| `EventFilterNumbersService.compileNumberCondition` | 3 | `EventFilterNumbersService.isRangeOperator`, `EventFilterValuesService.readNumberRange`, `EventFilterValuesService.readSingleNumber` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-numbers/event-filter-numbers.service.ts:69` |
| `FilterableService.findBranches` | 3 | `FilterableService.findNestedBranches`, `FilterableService.toSorted(…)`, `FilterableService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:156` |
| `FilterableService.splitByBranch` | 3 | `FilterableService.isBranchRule`, `FilterableService.groupByBranch`, `FilterableService.map(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:268` |
| `GroupingLabelsService.formatDerivedKey` | 3 | `GroupingLabelsService.splitKey`, `GroupingLabelsService.formatDatePeriod`, `GroupingLabelsService.formatHour` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-labels/grouping-labels.service.ts:112` |
| `GroupingPeriodsService.listKeys` | 3 | `GroupingPeriodsService.startOf`, `GroupingPeriodsService.nextStart`, `GroupingPeriodsService.keyOf` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-periods/grouping-periods.service.ts:174` |
| `GroupingTreeService.splitParent` | 3 | `GroupingTreeService.collect`, `GroupingTreeService.toSorted(…)`, `GroupingTreeService.map(…)` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-tree/grouping-tree.service.ts:145` |
| `GroupingService.pickByDepth` | 3 | `GroupingService.filter(…)`, `GroupingService.byRank`, `GroupingService.find(…)` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:178` |
| `GroupingService.pickTimeEntries` | 3 | `GroupingPeriodsService.normalizeField`, `GroupingService.deriveKeys`, `GroupingService.fieldOfTimeKey` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:230` |
| `GroupingService.map(…)` | 3 | `GroupingService.tagKeys`, `GroupingService.pickTimeEntries`, `GroupingService.deriveKeys` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:324` |
| `GroupableService.keepLevel` | 3 | `GroupableService.rejectBlocked`, `GroupableService.assertTagsAllowed`, `GroupableService.readRoot` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/groupable/groupable.service.ts:125` |
| `SortingOrderService.compareGroups` | 3 | `NaturalOrderService.compareNaturalPaths`, `SortingOrderService.placeGroup`, `SortingOrderService.measureGroup` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/modules/sorting-order/sorting-order.service.ts:116` |
| `SortingService.sanitize` | 3 | `SortingService.map(…)`, `SortingService.some(…)`, `TagsService.findBlocked` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:96` |
| `EventsService.orderEvents` | 3 | `SortingService.orderEvents`, `SortingService.rank`, `EventsService.rankFacets` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:238` |
| `MeasureRegistryService.anonymous` | 3 | `MeasureRegistryService.sum`, `MeasureRegistryService.map(…)`, `MeasureRegistryService.clip` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:94` |
| `MeasureRegistryService.listDurations` | 3 | `MeasureRegistryService.toSorted(…)`, `MeasureRegistryService.map(…)`, `MeasureRegistryService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:165` |
| `CatalogBuilderService.buildMeasure` | 3 | `CatalogBuilderService.checkSlug`, `CatalogBuilderService.toUnit`, `CatalogBuilderService.toStored` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:40` |
| `MeasuresService.orderMetrics` | 3 | `MeasuresService.flatMap(…)`, `MeasuresService.toSorted(…)`, `MeasuresService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:172` |
| `MeasuresService.resolveMetrics` | 3 | `MeasuresService.map(…)`, `MeasuresService.map(…)`, `MeasuresService.orderMetrics` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:193` |
| `FilteringReadService.read` | 3 | `FilteringService.parse`, `FilterableService.sanitize`, `FilteringService.readBoundingDateRange` | `projects/caelundas/caelundas-api/src/modules/events/modules/filtering-read/filtering-read.service.ts:38` |
| `CalendarEventsFilterService.appendFilterItem` | 3 | `CalendarEventsFilterService.classifyFilterItem`, `CalendarEventsFilterService.toFilterRule`, `CalendarEventsFilterService.toNestedGroup` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:47` |
| `CalendarEventsInputService.toGroupLevel` | 3 | `CalendarEventsInputService.toSingleEntryLevel`, `CalendarEventsInputService.assertBareTagKey`, `CalendarEventsInputService.isValidGroupEntry` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:210` |
| `CalendarEventsInputService.toSingleEntryLevel` | 3 | `CalendarEventsInputService.assertBareTagKey`, `GroupingPeriodsService.normalizeField`, `EventFilterCalendarFieldsService.parseTimeKey` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:246` |
| `CalendarEventsInputService.toGrouping` | 3 | `CalendarEventsInputService.map(…)`, `GroupableService.sanitize`, `GroupingService.parse` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:348` |
| `CalendarEventsInputService.toSelection` | 3 | `CalendarEventsInputService.collectSelectionItem`, `SelectionService.sanitize`, `MeasuresService.resolveMetrics` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:373` |
| `CalendarEventsMeasureService.orderGroups` | 3 | `SortingService.orderGroups`, `CalendarEventsMeasureService.measureSortMetrics`, `CalendarEventsMeasureService.toSorted(…)` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:384` |
| `CalendarEventsService.loadContext` | 3 | `TagsService.index`, `MeasuresService.getCatalog`, `EventsService.describeDataset` | `projects/caelundas/caelundas-api/src/modules/calendar-events/calendar-events.service.ts:126` |
| `SkyfieldInputService.createInputSchema` | 3 | `SkyfieldInputService.color`, `SkyfieldInputService.transform(…)`, `SkyfieldInputService.default(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:49` |
| `SkyfieldProjectionService.splitIntoRuns` | 3 | `SkyfieldProjectionService.project`, `SkyfieldProjectionService.isOnVisibleRing`, `SkyfieldProjectionService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-projection/skyfield-projection.service.ts:74` |
| `SkyfieldStarsService.select` | 3 | `SkyfieldStarsService.filter(…)`, `SkyfieldStarsService.filter(…)`, `SkyfieldStarsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-stars/skyfield-stars.service.ts:179` |
| `SkyfieldService.draw` | 3 | `SkyfieldSvgService.build`, `SkyfieldInputService.selectConstellationSegments`, `SkyfieldSiderealTimeService.startingDegrees` | `projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.service.ts:52` |
| `SkyfieldService.build` | 3 | `SkyfieldInputService.snap`, `SkyfieldInputService.parse`, `SkyfieldService.draw` | `projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.service.ts:87` |
| `SkyfieldService.onModuleInit` | 3 | `SkyfieldService.flatMap(…)`, `SkyfieldService.toSorted(…)`, `SkyfieldService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.service.ts:114` |
| `transform(…)` | 2 | `filter(…)`, `map(…)` | `projects/caelundas/caelundas-api/src/caelundas-api.constants.ts:11` |
| `FacetsService.toFacetValue` | 2 | `FacetsService.map(…)`, `FacetsService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/tags/modules/facets/facets.service.ts:59` |
| `TagsService.pickLabel` | 2 | `TagsService.filter(…)`, `TagsService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:103` |
| `EventFilterCalendarFieldsService.compileTextRule` | 2 | `EventFilterCalendarFieldsService.choose(…)`, `EventFilterCalendarFieldsService.choose` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:139` |
| `EventFilterCalendarFieldsService.compileTimeRule` | 2 | `EventFilterValuesService.readTexts`, `EventFilterCalendarFieldsService.compileTimeKey` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:161` |
| `EventFilterCalendarFieldsService.parsePeriodRange` | 2 | `EventFilterCalendarFieldsService.readValidDay`, `EventFilterCalendarFieldsService.readWeekday` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:215` |
| `EventFilterCalendarFieldsService.compileCalendarRule` | 2 | `EventFilterCalendarFieldsService.normalizeTimeField`, `EventFilterCalendarFieldsService.compileTimeRule` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:374` |
| `FilteringService.moveDateRange` | 2 | `FilteringService.readDateRange`, `FilteringService.map(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:180` |
| `FilteringService.readBoundingDateRange` | 2 | `FilteringService.readDateRange`, `EventFilterCalendarFieldsService.readTimeKeyDateRange` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:219` |
| `FilteringService.readOverlapDateRange` | 2 | `FilteringService.readDateRange`, `EventFilterCalendarFieldsService.readTimeKeyDateRange` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:269` |
| `FilterableService.hasBranchRule` | 2 | `FilterableService.some(…)`, `FilterableService.some(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:244` |
| `GroupingPeriodsService.nextStart` | 2 | `GroupingPeriodsService.writeDay`, `GroupingPeriodsService.readDay` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-periods/grouping-periods.service.ts:68` |
| `GroupingPeriodsService.startOf` | 2 | `GroupingPeriodsService.readDay`, `GroupingPeriodsService.writeDay` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-periods/grouping-periods.service.ts:114` |
| `GroupingPeriodsService.periodOf` | 2 | `GroupingPeriodsService.normalizeField`, `GroupingPeriodsService.find(…)` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-periods/grouping-periods.service.ts:211` |
| `GroupingTreeService.daysOf` | 2 | `GroupingPeriodsService.toDays`, `GroupingPeriodsService.intersect` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-tree/grouping-tree.service.ts:74` |
| `GroupingTreeService.toNode` | 2 | `GroupingTreeService.daysOf`, `GroupingTreeService.labelGroup` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-tree/grouping-tree.service.ts:183` |
| `GroupingService.pickBeneath` | 2 | `GroupingService.find(…)`, `GroupingService.byRank` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:155` |
| `SortingOrderService.placeGroup` | 2 | `SortingOrderService.placeTags`, `SortingOrderService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/modules/sorting-order/sorting-order.service.ts:82` |
| `SortingOrderService.orderEvents` | 2 | `SortingOrderService.filter(…)`, `SortingOrderService.toSorted(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/modules/sorting-order/sorting-order.service.ts:180` |
| `SortingOrderService.orderGroups` | 2 | `SortingOrderService.map(…)`, `SortingOrderService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/modules/sorting-order/sorting-order.service.ts:210` |
| `SortingService.map(…)` | 2 | `SortingService.readTagKey`, `SortingService.find(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:100` |
| `EventsService.rankFacets` | 2 | `TagsService.toFacets`, `TagsService.toFacetRows` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:253` |
| `SelectionService.resolveTagPaths` | 2 | `TagsService.findBlocked`, `SelectionService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/selection/selection.service.ts:53` |
| `SelectionService.sanitize` | 2 | `SelectionService.parseColumns`, `SelectionService.resolveTagPaths` | `projects/caelundas/caelundas-api/src/modules/events/modules/selection/selection.service.ts:126` |
| `MeasureRegistryService.anonymous` | 2 | `MeasureRegistryService.unionMinutes`, `MeasureRegistryService.clip` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:101` |
| `MeasureRegistryService.maximum` | 2 | `MeasureRegistryService.extreme(…)`, `MeasureRegistryService.extreme` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:123` |
| `MeasureRegistryService.minimum` | 2 | `MeasureRegistryService.extreme(…)`, `MeasureRegistryService.extreme` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:127` |
| `MeasureRegistryService.sum` | 2 | `MeasureRegistryService.sum`, `MeasureRegistryService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:151` |
| `MeasureRegistryService.union` | 2 | `MeasureRegistryService.unionMinutes`, `MeasureRegistryService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:155` |
| `MeasureRegistryService.aggregate` | 2 | `MeasureRegistryService.filter(…)`, `MeasureRegistryService.listAggregators` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:214` |
| `MeasureRegistryService.deriveEmptyValue` | 2 | `MeasureRegistryService.evaluate(…)`, `MeasureRegistryService.evaluate` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:259` |
| `CatalogBuilderService.buildNode` | 2 | `CatalogBuilderService.lookup`, `CatalogBuilderService.buildOperator` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:113` |
| `CatalogBuilderService.buildOperator` | 2 | `CatalogBuilderService.isOperator`, `CatalogBuilderService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:141` |
| `CatalogBuilderService.deriveMetrics` | 2 | `MeasureRegistryService.deriveAdditive`, `MeasureRegistryService.deriveEmptyValue` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:186` |
| `MeasuresService.load` | 2 | `CatalogBuilderService.buildCatalog`, `CatalogBuilderService.flattenExpressionTrees` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:53` |
| `MeasuresService.collectMeasures` | 2 | `MeasuresService.map(…)`, `MeasuresService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:85` |
| `MeasuresService.describe` | 2 | `MeasuresService.describeCatalog`, `MeasuresService.getCatalog` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:119` |
| `MeasuresService.getCatalog` | 2 | `MeasuresService.catch(…)`, `MeasuresService.load` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:158` |
| `CalendarEventsFilterService.classifyFilterItem` | 2 | `CalendarEventsFilterService.some(…)`, `CalendarEventsFilterService.some(…)` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:124` |
| `CalendarEventsFilterService.toFilterPath` | 2 | `GroupingPeriodsService.normalizeField`, `CalendarEventsFilterService.assertTagFieldAllowed` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:175` |
| `CalendarEventsFilterService.toFilterRule` | 2 | `CalendarEventsFilterService.assertBareTagValues`, `CalendarEventsFilterService.toFilterPath` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:212` |
| `CalendarEventsInputService.collectSelectionItem` | 2 | `CalendarEventsInputService.filter(…)`, `CalendarEventsInputService.assertBareTagKey` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:99` |
| `CalendarEventsInputService.isValidGroupEntry` | 2 | `GroupingPeriodsService.normalizeField`, `EventFilterCalendarFieldsService.parseTimeKey` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:162` |
| `CalendarEventsMeasureService.clipDays` | 2 | `MetricsRowsService.readZonedStart`, `MetricsRowsService.shiftDay` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:60` |
| `CalendarEventsMeasureService.compareGroupNodes` | 2 | `CalendarEventsMeasureService.compareMetricValues`, `SortingService.compareGroup` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:87` |
| `CalendarEventsMeasureService.countDistinctValues` | 2 | `CalendarEventsMeasureService.countColumn`, `CalendarEventsMeasureService.countTag` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:171` |
| `CalendarEventsMeasureService.evaluateMetrics` | 2 | `CalendarEventsMeasureService.clipDays`, `CalendarEventsMeasureService.map(…)` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:239` |
| `CalendarEventsMeasureService.map(…)` | 2 | `CalendarEventsMeasureService.evaluate(…)`, `MeasureRegistryService.evaluate` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:264` |
| `CalendarEventsMeasureService.toSpan` | 2 | `MetricsRowsService.readZonedStart`, `MetricsRowsService.shiftDay` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:338` |
| `CalendarEventsMeasureService.measureGroup` | 2 | `CalendarEventsMeasureService.evaluateMetrics`, `CalendarEventsMeasureService.countDistinctValues` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:367` |
| `CalendarEventsMeasureService.resolveSpan` | 2 | `CalendarEventsMeasureService.toSpan`, `CalendarEventsMeasureService.readEventDayBounds` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:413` |
| `CalendarEventsService.buildEventPage` | 2 | `PaginationService.cut`, `SelectionService.apply` | `projects/caelundas/caelundas-api/src/modules/calendar-events/calendar-events.service.ts:54` |
| `CalendarEventsService.loadEvents` | 2 | `EventsService.findEvents`, `EventsService.orderEvents` | `projects/caelundas/caelundas-api/src/modules/calendar-events/calendar-events.service.ts:147` |
| `SkyfieldInputService.transform(…)` | 2 | `SkyfieldInputService.filter(…)`, `SkyfieldInputService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-input/skyfield-input.service.ts:64` |
| `SkyfieldLinesService.interpolate` | 2 | `SkyfieldLinesService.toVector`, `SkyfieldLinesService.from(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-lines/skyfield-lines.service.ts:56` |
| `SkyfieldLinesService.map(…)` | 2 | `SkyfieldProjectionService.splitIntoRuns`, `SkyfieldLinesService.interpolate` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-lines/skyfield-lines.service.ts:113` |
| `SkyfieldStarsService.colorFromIndex` | 2 | `SkyfieldStarsService.find(…)`, `SkyfieldStarsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-stars/skyfield-stars.service.ts:60` |
| `SkyfieldViewService.computeGeometry` | 2 | `SkyfieldViewService.limitFieldOfView`, `SkyfieldProjectionService.tangentOfHalfAngle` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/skyfield-svg/modules/skyfield-view/skyfield-view.service.ts:137` |
| `bootstrap` | 2 | `CorsService.getOptions`, `registerShutdownHandler(…)` | `projects/caelundas/caelundas-api/src/caelundas-api.ts:16` |
| `FacetsService.rankRoots` | 1 | `FacetsService.toSorted(…)` | `projects/caelundas/caelundas-api/src/modules/tags/modules/facets/facets.service.ts:28` |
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
| `EventFilterCalendarFieldsService.choose(…)` | 1 | `EventFilterCalendarFieldsService.some(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:98` |
| `EventFilterCalendarFieldsService.anonymous` | 1 | `EventFilterCalendarFieldsService.every(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:178` |
| `EventFilterCalendarFieldsService.anonymous` | 1 | `EventFilterCalendarFieldsService.some(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:182` |
| `EventFilterCalendarFieldsService.anonymous` | 1 | `EventFilterCalendarFieldsService.some(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:183` |
| `EventFilterCalendarFieldsService.choose(…)` | 1 | `EventFilterCalendarFieldsService.readWeekday` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:200` |
| `EventFilterCalendarFieldsService.parseScalarTimeKey` | 1 | `EventFilterCalendarFieldsService.some(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:266` |
| `EventFilterCalendarFieldsService.readAnyOfDateRange` | 1 | `EventFilterCalendarFieldsService.parseTimeKey` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:296` |
| `EventFilterCalendarFieldsService.anonymous` | 1 | `EventFilterCalendarFieldsService.compileDateRule` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:392` |
| `EventFilterCalendarFieldsService.anonymous` | 1 | `EventFilterCalendarFieldsService.compileDurationRule` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:393` |
| `EventFilterCalendarFieldsService.anonymous` | 1 | `EventFilterCalendarFieldsService.compileHourRule` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:395` |
| `EventFilterCalendarFieldsService.anonymous` | 1 | `EventFilterCalendarFieldsService.compileTextRule` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:396` |
| `EventFilterCalendarFieldsService.anonymous` | 1 | `EventFilterCalendarFieldsService.compileWeekdayRule` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:397` |
| `EventFilterCalendarFieldsService.anonymous` | 1 | `EventFilterCalendarFieldsService.readWeekday` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:436` |
| `EventFilterCalendarFieldsService.anonymous` | 1 | `EventFilterCalendarFieldsService.readWeekday` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service.ts:437` |
| `EventFilterNumbersService.compileCalendarNumberRule` | 1 | `EventFilterNumbersService.compileNumberCondition` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-numbers/event-filter-numbers.service.ts:48` |
| `EventFilterNumbersService.anonymous` | 1 | `EventFilterNumbersService.read` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-numbers/event-filter-numbers.service.ts:63` |
| `EventFilterNumbersService.compileTagNumberRule` | 1 | `EventFilterNumbersService.compileNumberCondition` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-numbers/event-filter-numbers.service.ts:103` |
| `EventFilterNumbersService.anonymous` | 1 | `EventFilterNumbersService.readTagNumber` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-numbers/event-filter-numbers.service.ts:116` |
| `EventFilterNumbersService.isCalendarNumberRule` | 1 | `EventFilterNumbersService.isNumberOperator` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-numbers/event-filter-numbers.service.ts:141` |
| `EventFilterNumbersService.isNumberOperator` | 1 | `EventFilterNumbersService.isRangeOperator` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/event-filter-numbers/event-filter-numbers.service.ts:155` |
| `FilteringService.compileGroup` | 1 | `FilteringService.compileRule` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:46` |
| `FilteringService.anonymous` | 1 | `FilteringService.every(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:75` |
| `FilteringService.anonymous` | 1 | `FilteringService.some(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:76` |
| `FilteringService.compileTagRule` | 1 | `EventFilterCalendarFieldsService.compileTimeKey` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:127` |
| `FilteringService.anonymous` | 1 | `FilteringService.every(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:154` |
| `FilteringService.anonymous` | 1 | `FilteringService.some(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:159` |
| `FilteringService.anonymous` | 1 | `FilteringService.some(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:160` |
| `FilteringService.compile` | 1 | `FilteringService.compileGroup` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:168` |
| `FilteringService.map(…)` | 1 | `EventFilterValuesService.readDateRange` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:189` |
| `FilteringService.readDateRange` | 1 | `EventFilterValuesService.readDateRange` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:243` |
| `FilterableService.assertAllowed` | 1 | `FilterableService.assertRuleAllowed` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:53` |
| `FilterableService.assertRuleAllowed` | 1 | `FilterableService.assertNumberRuleAllowed` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:103` |
| `FilterableService.findBlocked` | 1 | `TagsService.findBlocked` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:139` |
| `FilterableService.toSorted(…)` | 1 | `NaturalOrderService.compareText` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:164` |
| `FilterableService.findNestedBranches` | 1 | `FilterableService.some(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:189` |
| `FilterableService.some(…)` | 1 | `FilterableService.isBranchRule` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:246` |
| `FilterableService.some(…)` | 1 | `FilterableService.hasBranchRule` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:247` |
| `FilterableService.map(…)` | 1 | `FilterableService.withValues` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:289` |
| `GroupingLabelsService.formatDatePeriod` | 1 | `GroupingLabelsService.writeDay` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-labels/grouping-labels.service.ts:28` |
| `GroupingLabelsService.splitKey` | 1 | `GroupingLabelsService.find(…)` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-labels/grouping-labels.service.ts:78` |
| `GroupingPeriodsService.periodOfKey` | 1 | `GroupingPeriodsService.find(…)` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-periods/grouping-periods.service.ts:87` |
| `GroupingPeriodsService.listDays` | 1 | `GroupingPeriodsService.nextStart` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-periods/grouping-periods.service.ts:156` |
| `GroupingTreeService.collect` | 1 | `GroupingTreeService.listKeys` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-tree/grouping-tree.service.ts:42` |
| `GroupingTreeService.listKeys` | 1 | `GroupingTreeService.reaches` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-tree/grouping-tree.service.ts:107` |
| `GroupingTreeService.reaches` | 1 | `GroupingPeriodsService.toDays` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-tree/grouping-tree.service.ts:128` |
| `GroupingTreeService.map(…)` | 1 | `GroupingTreeService.toNode` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-tree/grouping-tree.service.ts:171` |
| `GroupingTreeService.toSorted(…)` | 1 | `NaturalOrderService.compareNaturalPaths` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-tree/grouping-tree.service.ts:172` |
| `GroupingTreeService.buildGroupTree` | 1 | `GroupingTreeService.splitParent` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/grouping-tree/grouping-tree.service.ts:217` |
| `GroupingService.byRank` | 1 | `GroupingService.toSorted(…)` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:52` |
| `GroupingService.toSorted(…)` | 1 | `NaturalOrderService.compareText` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:53` |
| `GroupingService.coveredDays` | 1 | `GroupingPeriodsService.intersect` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:61` |
| `GroupingService.duration` | 1 | `GroupingService.find(…)` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:104` |
| `GroupingService.week` | 1 | `GroupingPeriodsService.listKeys` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:115` |
| `GroupingService.isLeaf` | 1 | `GroupingService.some(…)` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:146` |
| `GroupingService.filter(…)` | 1 | `GroupingService.isLeaf` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:189` |
| `GroupingService.toSorted(…)` | 1 | `NaturalOrderService.compareText` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:284` |
| `GroupingService.map(…)` | 1 | `GroupingService.toKey` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:287` |
| `GroupingService.toSorted(…)` | 1 | `NaturalOrderService.compareText` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:295` |
| `GroupingService.map(…)` | 1 | `GroupingService.toKey` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:298` |
| `GroupingService.annotate` | 1 | `GroupingService.map(…)` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:318` |
| `GroupingService.tree` | 1 | `GroupingTreeService.buildGroupTree` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:349` |
| `GroupingService.format` | 1 | `GroupingLabelsService.formatDerivedKey` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:355` |
| `GroupableService.assertTagsAllowed` | 1 | `GroupableService.rejectBlocked` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/groupable/groupable.service.ts:35` |
| `GroupableService.isTimeEntry` | 1 | `GroupableService.some(…)` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/groupable/groupable.service.ts:50` |
| `GroupableService.resolveLevel` | 1 | `GroupableService.isTimeEntry` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/groupable/groupable.service.ts:88` |
| `GroupableService.sanitizeLevels` | 1 | `GroupableService.keepLevel` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/groupable/groupable.service.ts:197` |
| `SortingOrderService.compareEvents` | 1 | `SortingOrderService.placeTags` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/modules/sorting-order/sorting-order.service.ts:29` |
| `SortingOrderService.duration` | 1 | `SortingOrderService.reduce(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/modules/sorting-order/sorting-order.service.ts:68` |
| `SortingOrderService.end` | 1 | `SortingOrderService.reduce(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/modules/sorting-order/sorting-order.service.ts:70` |
| `SortingOrderService.toSorted(…)` | 1 | `SortingOrderService.compareEvents` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/modules/sorting-order/sorting-order.service.ts:191` |
| `SortingOrderService.compare` | 1 | `SortingOrderService.compareGroups` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/modules/sorting-order/sorting-order.service.ts:219` |
| `SortingService.compareGroup` | 1 | `SortingOrderService.compareGroups` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:54` |
| `SortingService.orderEvents` | 1 | `SortingOrderService.orderEvents` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:65` |
| `SortingService.orderGroups` | 1 | `SortingOrderService.orderGroups` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:76` |
| `SortingService.rank` | 1 | `SortingOrderService.createTagRanks` | `projects/caelundas/caelundas-api/src/modules/events/modules/sorting/sorting.service.ts:87` |
| `EventsService.toSorted(…)` | 1 | `NaturalOrderService.compareText` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:101` |
| `EventsService.map(…)` | 1 | `EventsService.toRecord` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:195` |
| `EventsService.toSorted(…)` | 1 | `NaturalOrderService.compareText` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:198` |
| `SelectionService.apply` | 1 | `SelectionService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/selection/selection.service.ts:90` |
| `SelectionService.map(…)` | 1 | `SelectionService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/selection/selection.service.ts:100` |
| `SelectionService.filter(…)` | 1 | `SelectionService.some(…)` | `projects/caelundas/caelundas-api/src/modules/events/modules/selection/selection.service.ts:115` |
| `MeasureRegistryService.clip` | 1 | `MeasureRegistryService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:45` |
| `MeasureRegistryService.extreme` | 1 | `MeasureRegistryService.readerOf` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:58` |
| `MeasureRegistryService.isProgressive` | 1 | `MeasureRegistryService.some(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:81` |
| `MeasureRegistryService.anonymous` | 1 | `MeasureRegistryService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:103` |
| `MeasureRegistryService.map(…)` | 1 | `MeasureRegistryService.readerOf` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:104` |
| `MeasureRegistryService.anonymous` | 1 | `MeasureRegistryService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:105` |
| `MeasureRegistryService.anonymous` | 1 | `MeasureRegistryService.listDurations` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:133` |
| `MeasureRegistryService.anonymous` | 1 | `MeasureRegistryService.listDurations` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:134` |
| `MeasureRegistryService.anonymous` | 1 | `MeasureRegistryService.listDurations` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:135` |
| `MeasureRegistryService.map(…)` | 1 | `MeasureRegistryService.readerOf` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:153` |
| `MeasureRegistryService.sum` | 1 | `MeasureRegistryService.reduce(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:186` |
| `MeasureRegistryService.unionMinutes` | 1 | `MeasureRegistryService.toSorted(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:193` |
| `MeasureRegistryService.filter(…)` | 1 | `MeasureRegistryService.isProgressive` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:220` |
| `MeasureRegistryService.evaluate` | 1 | `MeasureRegistryService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:273` |
| `MeasureRegistryService.map(…)` | 1 | `MeasureRegistryService.evaluate` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/measure-registry/measure-registry.service.ts:292` |
| `CatalogBuilderService.map(…)` | 1 | `CatalogBuilderService.buildNode` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:149` |
| `CatalogBuilderService.checkReferences` | 1 | `CatalogBuilderService.visit` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:166` |
| `CatalogBuilderService.groupChildren` | 1 | `CatalogBuilderService.sort(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:200` |
| `CatalogBuilderService.toUnit` | 1 | `CatalogBuilderService.find(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:270` |
| `CatalogBuilderService.map(…)` | 1 | `CatalogBuilderService.buildMeasure` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/modules/catalog-builder/catalog-builder.service.ts:317` |
| `MeasuresService.map(…)` | 1 | `MeasuresService.toMeasureEntity` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/measures/measures.service.ts:147` |
| `CalendarEventsFilterService.assertTagFieldAllowed` | 1 | `CalendarEventsFilterService.every(…)` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:86` |
| `CalendarEventsFilterService.every(…)` | 1 | `CalendarEventsFilterService.isPermittedDescendant` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:110` |
| `CalendarEventsFilterService.toNestedGroup` | 1 | `CalendarEventsFilterService.appendFilterItem` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:241` |
| `CalendarEventsFilterService.toFilterGroup` | 1 | `CalendarEventsFilterService.appendFilterItem` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service.ts:276` |
| `CalendarEventsInputService.validateSortTag` | 1 | `CalendarEventsInputService.assertBareTagKey` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:276` |
| `CalendarEventsInputService.toFilterGroup` | 1 | `CalendarEventsFilterService.toFilterGroup` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:338` |
| `CalendarEventsInputService.map(…)` | 1 | `CalendarEventsInputService.toGroupLevel` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:362` |
| `CalendarEventsInputService.toSort` | 1 | `CalendarEventsInputService.parseSortLevel` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service.ts:411` |
| `MetricsRowsService.readZonedStart` | 1 | `MetricsRowsService.offsetAt` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/metrics-rows/metrics-rows.service.ts:25` |
| `MetricsRowsService.offsetAt` | 1 | `MetricsRowsService.read` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/metrics-rows/metrics-rows.service.ts:36` |
| `MetricsRowsService.read` | 1 | `MetricsRowsService.find(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/metrics-rows/metrics-rows.service.ts:38` |
| `CalendarEventsMeasureService.countTag` | 1 | `CalendarEventsMeasureService.map(…)` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:212` |
| `CalendarEventsMeasureService.evaluate(…)` | 1 | `MeasureRegistryService.aggregate` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:270` |
| `CalendarEventsMeasureService.measureSortMetrics` | 1 | `CalendarEventsMeasureService.evaluateMetrics` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:278` |
| `CalendarEventsMeasureService.measureEvents` | 1 | `CalendarEventsMeasureService.evaluateMetrics` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:353` |
| `CalendarEventsMeasureService.toSorted(…)` | 1 | `CalendarEventsMeasureService.compareGroupNodes` | `projects/caelundas/caelundas-api/src/modules/calendar-events/modules/calendar-events-measure/calendar-events-measure.service.ts:402` |
| `CalendarEventsService.map(…)` | 1 | `CalendarEventsMeasureService.measureGroup` | `projects/caelundas/caelundas-api/src/modules/calendar-events/calendar-events.service.ts:104` |
| `CalendarEventsResolver.calendarEvents` | 1 | `CalendarEventsService.read` | `projects/caelundas/caelundas-api/src/modules/calendar-events/calendar-events.resolver.ts:26` |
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
