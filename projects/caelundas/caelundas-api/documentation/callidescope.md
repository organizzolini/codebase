<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/caelundas/caelundas-api`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 716 |
| Files | 139 |
| Calls traced | 540 |
| Call stacks | 43 |
| Deepest stack | 11 |
| Stacks through recursion | 1 |
| Unfollowable calls | 20 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | none |

### Call stacks (depth)

**1. `MetricsResolver.metrics`** — depth ≥ 11 · decorated-method

```text
🚀 MetricsResolver.metrics(input: MetricsInputEntity): Promise<MetricsResultEntity> [projects/caelundas/caelundas-api/src/modules/metrics/metrics.resolver.ts:76]
   ↳ The metrics over the whole set and each group.
  └─> MetricsService.findMetrics(query: MetricsQuery): Promise<MetricsResultEntity> [projects/caelundas/caelundas-api/src/modules/metrics/metrics.service.ts:154]
     ↳ The metrics over every matching event and over each group of the tree.
    └─> MetricsService.measureSpan(…): Promise<{ rows: MetricsRows; total: (null | number)[]; }> [projects/caelundas/caelundas-api/src/modules/metrics/metrics.service.ts:102]
       ↳ Reads the events of one span and measures the whole set and every group.
      └─> EventsService.findEvents(…): Promise<EventRecord[]> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:171]
         ↳ Events in the range and meeting the filter, earliest first, with their tags and group keys.
        └─> FilteringService.compile(…): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:152]
           ↳ The filter as a test of an event. Unfinished rules drop; an empty tree is `null`.
          └─> FilteringService.compileGroup(group: EventFilterGroup, index: TagIndex): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:47]
             ↳ Joins a group's tests under its combinator; none when it holds none.
            └─> FilteringService.compileRule(rule: EventFilterRule, index: TagIndex): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:83]
               ↳ Compiles one rule by its field, flipping it when the rule is negated.
              └─> EventFilterCalendarFieldsService.compileCalendarRule(rule: EventFilterRule): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:201]
                 ↳ A rule on a derived field as a test of an event, or none when the rule is unfinished.
                └─> EventFilterCalendarFieldsService.compileDurationRule(operator: string, bucketValues: readonly string[]): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:71]
                   ↳ The picked duration buckets, as a test of an event's whole minutes.
                  └─> EventFilterCalendarFieldsService.choose(…)(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:89]
                    └─> EventFilterCalendarFieldsService.some(…)(bucket: { maximum: number; minimum: number; value: string; }): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:91]
```

**2. `ViewsResolver.defaultView`** — depth ≥ 11 · decorated-method

```text
🚀 ViewsResolver.defaultView(): Promise<null | ViewEntity> [projects/caelundas/caelundas-api/src/modules/views/views.resolver.ts:41]
   ↳ The view the calendar opens on.
  └─> ViewsResolver.resolveViews(): Promise<ViewEntity[]> [projects/caelundas/caelundas-api/src/modules/views/views.resolver.ts:28]
     ↳ The views the data can serve, in menu order.
    └─> EventsService.findFacets(…): Promise<EventFacetEntity[]> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:209]
       ↳ Every tag root and its tags, counting events in the range and filter.
      └─> EventsService.findEvents(…): Promise<EventRecord[]> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:171]
         ↳ Events in the range and meeting the filter, earliest first, with their tags and group keys.
        └─> FilteringService.compile(…): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:152]
           ↳ The filter as a test of an event. Unfinished rules drop; an empty tree is `null`.
          └─> FilteringService.compileGroup(group: EventFilterGroup, index: TagIndex): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:47]
             ↳ Joins a group's tests under its combinator; none when it holds none.
            └─> FilteringService.compileRule(rule: EventFilterRule, index: TagIndex): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:83]
               ↳ Compiles one rule by its field, flipping it when the rule is negated.
              └─> EventFilterCalendarFieldsService.compileCalendarRule(rule: EventFilterRule): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:201]
                 ↳ A rule on a derived field as a test of an event, or none when the rule is unfinished.
                └─> EventFilterCalendarFieldsService.compileDurationRule(operator: string, bucketValues: readonly string[]): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:71]
                   ↳ The picked duration buckets, as a test of an event's whole minutes.
                  └─> EventFilterCalendarFieldsService.choose(…)(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:89]
                    └─> EventFilterCalendarFieldsService.some(…)(bucket: { maximum: number; minimum: number; value: string; }): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:91]
```

**3. `ViewsResolver.views`** — depth ≥ 11 · decorated-method

```text
🚀 ViewsResolver.views(): Promise<ViewEntity[]> [projects/caelundas/caelundas-api/src/modules/views/views.resolver.ts:56]
   ↳ The saved named queries.
  └─> ViewsResolver.resolveViews(): Promise<ViewEntity[]> [projects/caelundas/caelundas-api/src/modules/views/views.resolver.ts:28]
     ↳ The views the data can serve, in menu order.
    └─> EventsService.findFacets(…): Promise<EventFacetEntity[]> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:209]
       ↳ Every tag root and its tags, counting events in the range and filter.
      └─> EventsService.findEvents(…): Promise<EventRecord[]> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:171]
         ↳ Events in the range and meeting the filter, earliest first, with their tags and group keys.
        └─> FilteringService.compile(…): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:152]
           ↳ The filter as a test of an event. Unfinished rules drop; an empty tree is `null`.
          └─> FilteringService.compileGroup(group: EventFilterGroup, index: TagIndex): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:47]
             ↳ Joins a group's tests under its combinator; none when it holds none.
            └─> FilteringService.compileRule(rule: EventFilterRule, index: TagIndex): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:83]
               ↳ Compiles one rule by its field, flipping it when the rule is negated.
              └─> EventFilterCalendarFieldsService.compileCalendarRule(rule: EventFilterRule): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:201]
                 ↳ A rule on a derived field as a test of an event, or none when the rule is unfinished.
                └─> EventFilterCalendarFieldsService.compileDurationRule(operator: string, bucketValues: readonly string[]): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:71]
                   ↳ The picked duration buckets, as a test of an event's whole minutes.
                  └─> EventFilterCalendarFieldsService.choose(…)(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:89]
                    └─> EventFilterCalendarFieldsService.some(…)(bucket: { maximum: number; minimum: number; value: string; }): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:91]
```

<details>
<summary>40 more call stacks</summary>

**4. `EventsResolver.eventGroups`** — depth ≥ 10 · decorated-method

```text
🚀 EventsResolver.eventGroups(query: EventsArguments): Promise<EventGroupNodeEntity[]> [projects/caelundas/caelundas-api/src/modules/events/events.resolver.ts:89]
   ↳ The groups the events fall in, in order.
  └─> EventsService.findGroups(…): Promise<GroupNode[]> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:224]
     ↳ The groups the events in a range fall in, as a tree a level each, with every level ordered by the sort; each group…
    └─> EventsService.findEvents(…): Promise<EventRecord[]> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:171]
       ↳ Events in the range and meeting the filter, earliest first, with their tags and group keys.
      └─> FilteringService.compile(…): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:152]
         ↳ The filter as a test of an event. Unfinished rules drop; an empty tree is `null`.
        └─> FilteringService.compileGroup(group: EventFilterGroup, index: TagIndex): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:47]
           ↳ Joins a group's tests under its combinator; none when it holds none.
          └─> FilteringService.compileRule(rule: EventFilterRule, index: TagIndex): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:83]
             ↳ Compiles one rule by its field, flipping it when the rule is negated.
            └─> EventFilterCalendarFieldsService.compileCalendarRule(rule: EventFilterRule): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:201]
               ↳ A rule on a derived field as a test of an event, or none when the rule is unfinished.
              └─> EventFilterCalendarFieldsService.compileDurationRule(operator: string, bucketValues: readonly string[]): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:71]
                 ↳ The picked duration buckets, as a test of an event's whole minutes.
                └─> EventFilterCalendarFieldsService.choose(…)(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:89]
                  └─> EventFilterCalendarFieldsService.some(…)(bucket: { maximum: number; minimum: number; value: string; }): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:91]
```

**5. `EventsResolver.facets`** — depth ≥ 10 · decorated-method

```text
🚀 EventsResolver.facets(filter?: EventFilterGroupEntity | null): Promise<EventFacetEntity[]> [projects/caelundas/caelundas-api/src/modules/events/events.resolver.ts:204]
   ↳ The tag facets, counted over the events that meet the filter.
  └─> EventsService.findFacets(…): Promise<EventFacetEntity[]> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:209]
     ↳ Every tag root and its tags, counting events in the range and filter.
    └─> EventsService.findEvents(…): Promise<EventRecord[]> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:171]
       ↳ Events in the range and meeting the filter, earliest first, with their tags and group keys.
      └─> FilteringService.compile(…): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:152]
         ↳ The filter as a test of an event. Unfinished rules drop; an empty tree is `null`.
        └─> FilteringService.compileGroup(group: EventFilterGroup, index: TagIndex): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:47]
           ↳ Joins a group's tests under its combinator; none when it holds none.
          └─> FilteringService.compileRule(rule: EventFilterRule, index: TagIndex): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:83]
             ↳ Compiles one rule by its field, flipping it when the rule is negated.
            └─> EventFilterCalendarFieldsService.compileCalendarRule(rule: EventFilterRule): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:201]
               ↳ A rule on a derived field as a test of an event, or none when the rule is unfinished.
              └─> EventFilterCalendarFieldsService.compileDurationRule(operator: string, bucketValues: readonly string[]): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:71]
                 ↳ The picked duration buckets, as a test of an event's whole minutes.
                └─> EventFilterCalendarFieldsService.choose(…)(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:89]
                  └─> EventFilterCalendarFieldsService.some(…)(bucket: { maximum: number; minimum: number; value: string; }): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:91]
```

**6. `MetricsResolver.metricCatalog`** — depth ≥ 10 · decorated-method

```text
🚀 MetricsResolver.metricCatalog(): Promise<MetricCatalogEntity> [projects/caelundas/caelundas-api/src/modules/metrics/metrics.resolver.ts:64]
   ↳ The measures and the metrics a metrics query may name.
  └─> MeasuresService.describe(): Promise<MetricCatalogEntity> [projects/caelundas/caelundas-api/src/modules/measures/measures.service.ts:118]
     ↳ The catalog as the GraphQL query answers it.
    └─> MeasuresService.getCatalog(): Promise<MetricCatalog> [projects/caelundas/caelundas-api/src/modules/measures/measures.service.ts:155]
       ↳ The catalog, loaded on first use and kept; a load that failed is tried again on the next call.
      └─> MeasuresService.load(): Promise<MetricCatalog> [projects/caelundas/caelundas-api/src/modules/measures/measures.service.ts:52]
         ↳ Reads the measures, metrics and expression trees, and builds the catalog.
        └─> CatalogBuilderService.buildCatalog(rows: MetricCatalogRows): MetricCatalog [projects/caelundas/caelundas-api/src/modules/measures/modules/catalog/catalog-builder.service.ts:311]
           ↳ Builds the catalog from the table rows and the code registry.
          └─> CatalogBuilderService.buildMetrics(…): Map<string, CatalogMetric> [projects/caelundas/caelundas-api/src/modules/measures/modules/catalog/catalog-builder.service.ts:74]
             ↳ Every metric of the rows, each with the tree its `expression_id` roots, its derived parts not yet set.
            └─> CatalogBuilderService.buildNode(row: MetricExpression, context: ExpressionContext): ExpressionNode (cycle) [projects/caelundas/caelundas-api/src/modules/measures/modules/catalog/catalog-builder.service.ts:109]
               ↳ One node of a tree and everything beneath it.
              └─> CatalogBuilderService.buildOperator(row: MetricExpression, context: ExpressionContext): ExpressionNode (cycle) [projects/caelundas/caelundas-api/src/modules/measures/modules/catalog/catalog-builder.service.ts:137]
                 ↳ An operator node and its operands, checked to be as many as it takes.
                └─> CatalogBuilderService.map(…)(child: MetricExpression): ExpressionNode (cycle) [projects/caelundas/caelundas-api/src/modules/measures/modules/catalog/catalog-builder.service.ts:145]
                  └─> CatalogBuilderService.lookup(slugs: ReadonlyMap<string, string>, id: null | string | undefined): string [projects/caelundas/caelundas-api/src/modules/measures/modules/catalog/catalog-builder.service.ts:233]
                     ↳ The slug an id stands for, or a throw when no row has the id.
```

**7. `EventsResolver.eventPage`** — depth ≥ 9 · decorated-method

```text
🚀 EventsResolver.eventPage(query: EventPageArguments): Promise<EventPageEntity> [projects/caelundas/caelundas-api/src/modules/events/events.resolver.ts:117]
   ↳ One page of the list, counting its top-level rows.
  └─> EventsService.findEvents(…): Promise<EventRecord[]> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:171]
     ↳ Events in the range and meeting the filter, earliest first, with their tags and group keys.
    └─> FilteringService.compile(…): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:152]
       ↳ The filter as a test of an event. Unfinished rules drop; an empty tree is `null`.
      └─> FilteringService.compileGroup(group: EventFilterGroup, index: TagIndex): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:47]
         ↳ Joins a group's tests under its combinator; none when it holds none.
        └─> FilteringService.compileRule(rule: EventFilterRule, index: TagIndex): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:83]
           ↳ Compiles one rule by its field, flipping it when the rule is negated.
          └─> EventFilterCalendarFieldsService.compileCalendarRule(rule: EventFilterRule): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:201]
             ↳ A rule on a derived field as a test of an event, or none when the rule is unfinished.
            └─> EventFilterCalendarFieldsService.compileDurationRule(operator: string, bucketValues: readonly string[]): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:71]
               ↳ The picked duration buckets, as a test of an event's whole minutes.
              └─> EventFilterCalendarFieldsService.choose(…)(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:89]
                └─> EventFilterCalendarFieldsService.some(…)(bucket: { maximum: number; minimum: number; value: string; }): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:91]
```

**8. `EventsResolver.events`** — depth ≥ 9 · decorated-method

```text
🚀 EventsResolver.events(query: EventsArguments): Promise<CalendarEventEntity[]> [projects/caelundas/caelundas-api/src/modules/events/events.resolver.ts:169]
   ↳ The events that meet a filter, with what is selected.
  └─> EventsService.findEvents(…): Promise<EventRecord[]> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:171]
     ↳ Events in the range and meeting the filter, earliest first, with their tags and group keys.
    └─> FilteringService.compile(…): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:152]
       ↳ The filter as a test of an event. Unfinished rules drop; an empty tree is `null`.
      └─> FilteringService.compileGroup(group: EventFilterGroup, index: TagIndex): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:47]
         ↳ Joins a group's tests under its combinator; none when it holds none.
        └─> FilteringService.compileRule(rule: EventFilterRule, index: TagIndex): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:83]
           ↳ Compiles one rule by its field, flipping it when the rule is negated.
          └─> EventFilterCalendarFieldsService.compileCalendarRule(rule: EventFilterRule): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:201]
             ↳ A rule on a derived field as a test of an event, or none when the rule is unfinished.
            └─> EventFilterCalendarFieldsService.compileDurationRule(operator: string, bucketValues: readonly string[]): EventPredicate | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:71]
               ↳ The picked duration buckets, as a test of an event's whole minutes.
              └─> EventFilterCalendarFieldsService.choose(…)(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:89]
                └─> EventFilterCalendarFieldsService.some(…)(bucket: { maximum: number; minimum: number; value: string; }): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:91]
```

**9. `SkyfieldResolver.skyfield`** — depth 9 · decorated-method

```text
🚀 SkyfieldResolver.skyfield(input: SkyfieldInput): SkyfieldEntity [projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.resolver.ts:21]
   ↳ The skyfield for a place and a window size.
  └─> SkyfieldService.build(input: SkyfieldInput): Skyfield [projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.service.ts:86]
     ↳ Builds the sky for a query from memory, caching by snapped input.
    └─> SkyfieldService.draw(input: ParsedSkyfieldInput): Skyfield [projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.service.ts:51]
       ↳ Draws the sky for a snapped input.
      └─> SkyfieldSvgService.build(options: SkyfieldOptions): Skyfield [projects/caelundas/caelundas-api/src/modules/skyfield/modules/drawing/skyfield-svg.service.ts:102]
         ↳ Builds the sky for a place and moment; the stars turn as one group about the celestial pole.
        └─> SkyfieldStarsService.select(geometry: SkyGeometry, options: ResolvedSkyfieldOptions): SelectedStars [projects/caelundas/caelundas-api/src/modules/skyfield/modules/drawing/skyfield-stars.service.ts:179]
           ↳ Draws the stars bright enough and on rings that cross the window.
          └─> SkyfieldStarsService.map(…)(star: StarRow): RenderedStar | undefined [projects/caelundas/caelundas-api/src/modules/skyfield/modules/drawing/skyfield-stars.service.ts:187]
            └─> SkyfieldStarsService.renderStar(…): RenderedStar | undefined [projects/caelundas/caelundas-api/src/modules/skyfield/modules/drawing/skyfield-stars.service.ts:94]
               ↳ Draws one star, or returns nothing when its ring never crosses the window.
              └─> SkyfieldProjectionService.project(…): ProjectedPoint [projects/caelundas/caelundas-api/src/modules/skyfield/modules/astronomy/skyfield-projection.service.ts:52]
                 ↳ Projects a point of the sky about the north celestial pole with a stereographic projection.
                └─> SkyfieldProjectionService.tangentOfHalfAngle(degrees: number): number [projects/caelundas/caelundas-api/src/modules/skyfield/modules/astronomy/skyfield-projection.service.ts:93]
                   ↳ The tangent of half an angle given in degrees, as the projection needs.
```

**10. `FilterableService.facets`** — depth 5 · orphan-root

```text
🚀 FilterableService.facets(rows: readonly FacetRow[]): Facet[] [projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:227]
   ↳ The filter facets: the tag roots the flag offers, with the tags beneath them.
  └─> TagsService.offer(rows: readonly FacetRow[], operation: FacetOperation): Facet[] [projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:273]
     ↳ The facets of one operation: each tag root a row offers, with the tags one step beneath it that a row offers, Element,…
    └─> TagsService.toSorted(…)(left: FacetRow, right: FacetRow): number [projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:293]
      └─> NaturalOrderService.toRankedLevels(rankPath: string): RankedName[] [projects/caelundas/caelundas-api/src/modules/tags/modules/natural-order/natural-order.service.ts:77]
         ↳ Each level of a rank path beneath the root, with its place among its siblings, so siblings sort as intended.
        └─> NaturalOrderService.map(…)(level: string): { name: string; rank: number; } [projects/caelundas/caelundas-api/src/modules/tags/modules/natural-order/natural-order.service.ts:81]
```

**11. `GroupableService.defaultFacets`** — depth 5 · orphan-root

```text
🚀 GroupableService.defaultFacets(rows: readonly FacetRow[]): Facet[] [projects/caelundas/caelundas-api/src/modules/grouping/modules/groupable/groupable.service.ts:34]
   ↳ The facets an event is grouped by when no level is picked.
  └─> TagsService.offer(rows: readonly FacetRow[], operation: FacetOperation): Facet[] [projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:273]
     ↳ The facets of one operation: each tag root a row offers, with the tags one step beneath it that a row offers, Element,…
    └─> TagsService.toSorted(…)(left: FacetRow, right: FacetRow): number [projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:293]
      └─> NaturalOrderService.toRankedLevels(rankPath: string): RankedName[] [projects/caelundas/caelundas-api/src/modules/tags/modules/natural-order/natural-order.service.ts:77]
         ↳ Each level of a rank path beneath the root, with its place among its siblings, so siblings sort as intended.
        └─> NaturalOrderService.map(…)(level: string): { name: string; rank: number; } [projects/caelundas/caelundas-api/src/modules/tags/modules/natural-order/natural-order.service.ts:81]
```

**12. `GroupableService.facets`** — depth 5 · orphan-root

```text
🚀 GroupableService.facets(rows: readonly FacetRow[]): Facet[] [projects/caelundas/caelundas-api/src/modules/grouping/modules/groupable/groupable.service.ts:44]
   ↳ The group facets: the tag roots the flag offers, with the tags beneath them.
  └─> TagsService.offer(rows: readonly FacetRow[], operation: FacetOperation): Facet[] [projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:273]
     ↳ The facets of one operation: each tag root a row offers, with the tags one step beneath it that a row offers, Element,…
    └─> TagsService.toSorted(…)(left: FacetRow, right: FacetRow): number [projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:293]
      └─> NaturalOrderService.toRankedLevels(rankPath: string): RankedName[] [projects/caelundas/caelundas-api/src/modules/tags/modules/natural-order/natural-order.service.ts:77]
         ↳ Each level of a rank path beneath the root, with its place among its siblings, so siblings sort as intended.
        └─> NaturalOrderService.map(…)(level: string): { name: string; rank: number; } [projects/caelundas/caelundas-api/src/modules/tags/modules/natural-order/natural-order.service.ts:81]
```

**13. `SelectingService.facets`** — depth 5 · orphan-root

```text
🚀 SelectingService.facets(rows: readonly FacetRow[]): Facet[] [projects/caelundas/caelundas-api/src/modules/selecting/selecting.service.ts:96]
   ↳ The select facets: the tag roots the flag offers, with the tags beneath them.
  └─> TagsService.offer(rows: readonly FacetRow[], operation: FacetOperation): Facet[] [projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:273]
     ↳ The facets of one operation: each tag root a row offers, with the tags one step beneath it that a row offers, Element,…
    └─> TagsService.toSorted(…)(left: FacetRow, right: FacetRow): number [projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:293]
      └─> NaturalOrderService.toRankedLevels(rankPath: string): RankedName[] [projects/caelundas/caelundas-api/src/modules/tags/modules/natural-order/natural-order.service.ts:77]
         ↳ Each level of a rank path beneath the root, with its place among its siblings, so siblings sort as intended.
        └─> NaturalOrderService.map(…)(level: string): { name: string; rank: number; } [projects/caelundas/caelundas-api/src/modules/tags/modules/natural-order/natural-order.service.ts:81]
```

**14. `SortingService.facets`** — depth 5 · orphan-root

```text
🚀 SortingService.facets(rows: readonly FacetRow[]): Facet[] [projects/caelundas/caelundas-api/src/modules/sorting/sorting.service.ts:41]
   ↳ The sort facets: the tag roots the flag offers, with the tags beneath them.
  └─> TagsService.offer(rows: readonly FacetRow[], operation: FacetOperation): Facet[] [projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:273]
     ↳ The facets of one operation: each tag root a row offers, with the tags one step beneath it that a row offers, Element,…
    └─> TagsService.toSorted(…)(left: FacetRow, right: FacetRow): number [projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:293]
      └─> NaturalOrderService.toRankedLevels(rankPath: string): RankedName[] [projects/caelundas/caelundas-api/src/modules/tags/modules/natural-order/natural-order.service.ts:77]
         ↳ Each level of a rank path beneath the root, with its place among its siblings, so siblings sort as intended.
        └─> NaturalOrderService.map(…)(level: string): { name: string; rank: number; } [projects/caelundas/caelundas-api/src/modules/tags/modules/natural-order/natural-order.service.ts:81]
```

**15. `SortingOrderService.compare`** — depth ≥ 4 · orphan-root

```text
🚀 SortingOrderService.compare(left: GroupNode, right: GroupNode): number [projects/caelundas/caelundas-api/src/modules/sorting/modules/order/sorting-order.service.ts:208]
  └─> SortingOrderService.compareGroups(…): number [projects/caelundas/caelundas-api/src/modules/sorting/modules/order/sorting-order.service.ts:54]
     ↳ How two groups order under one level.
    └─> SortingOrderService.placeGroup(node: GroupNode, prefix: string | undefined, ranks: TagRanks): number [projects/caelundas/caelundas-api/src/modules/sorting/modules/order/sorting-order.service.ts:112]
       ↳ Where a group falls by a tag: the lowest place of any tag its events carry beneath it.
      └─> SortingOrderService.placeTags(…): number [projects/caelundas/caelundas-api/src/modules/sorting/modules/order/sorting-order.service.ts:125]
         ↳ Where tags fall by a sort's tag: the lowest place of any beneath it, or past every one, so untagged ones come last…
```

**16. `SkyfieldService.onModuleInit`** — depth 3 · lifecycle

```text
🚀 SkyfieldService.onModuleInit(): Promise<void> [projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.service.ts:113]
   ↳ Reads the stars and constellation figures from the database, and sorts the stars brightest first, which is the order…
  └─> SkyfieldService.flatMap(…)(…): { from: [number, number]; name: string; to: [number, number]; zodiac: boolean; }[] [projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.service.ts:122]
    └─> SkyfieldService.flatMap(…)(…): { from: [number, number]; name: string; to: [number, number]; zodiac: boolean; }[] [projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.service.ts:123]
```

**17. `FilteringService.anonymous`** — depth 3 · orphan-root

```text
🚀 FilteringService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:138]
  └─> FilteringService.matched(event: Parameters<EventPredicate>[0]): number [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:134]
    └─> FilteringService.filter(…)(tagId: string): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:135]
```

**18. `FilteringService.anonymous`** — depth 3 · orphan-root

```text
🚀 FilteringService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:143]
  └─> FilteringService.matched(event: Parameters<EventPredicate>[0]): number [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:134]
    └─> FilteringService.filter(…)(tagId: string): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:135]
```

**19. `FilteringService.anonymous`** — depth 3 · orphan-root

```text
🚀 FilteringService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:144]
  └─> FilteringService.matched(event: Parameters<EventPredicate>[0]): number [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:134]
    └─> FilteringService.filter(…)(tagId: string): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:135]
```

**20. `GroupingService.format`** — depth 3 · orphan-root

```text
🚀 GroupingService.format(field: string, key: string): string [projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:247]
  └─> GroupingLabelsService.formatDerivedKey(field: string, key: string): string [projects/caelundas/caelundas-api/src/modules/grouping/modules/labels/grouping-labels.service.ts:39]
     ↳ Writes a derived group key as the web's heading reads it, such as "Q1 2026" or "3 PM"; other keys as they are.
    └─> GroupingLabelsService.writeDay(day: string, options: Intl.DateTimeFormatOptions): string [projects/caelundas/caelundas-api/src/modules/grouping/modules/labels/grouping-labels.service.ts:27]
       ↳ Writes a `YYYY-MM-DD` day, read as noon UTC so any zone gives that day.
```

**21. `MeasureRegistryService.anonymous`** — depth 3 · orphan-root

```text
🚀 MeasureRegistryService.anonymous(…): number [projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:63]
  └─> MeasureRegistryService.sum(values: readonly number[]): number [projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:163]
     ↳ The sum of numbers; 0 for none.
    └─> MeasureRegistryService.reduce(…)(total: number, value: number): number [projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:164]
```

**22. `MeasureRegistryService.anonymous`** — depth 3 · orphan-root

```text
🚀 MeasureRegistryService.anonymous(…): number [projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:70]
  └─> MeasureRegistryService.unionMinutes(spans: readonly (readonly [number, number])[]): number [projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:170]
     ↳ The minutes the spans cover, the overlaps counted once.
    └─> MeasureRegistryService.toSorted(…)(left: readonly [number, number], right: readonly [number, number]): number [projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:175]
```

**23. `MeasureRegistryService.anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 MeasureRegistryService.anonymous(…): number [projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:72]
  └─> MeasureRegistryService.map(…)(event: EventRecord): string | number [projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:73]
    └─> MeasureRegistryService.readerOf(read: EventReader | null): EventReader [projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:152]
       ↳ The reader of a measure that reads each event's value, else a throw.
```

**24. `MeasureRegistryService.maximum`** — depth ≥ 3 · orphan-root

```text
🚀 MeasureRegistryService.maximum(…): number | null [projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:92]
  └─> MeasureRegistryService.map(…)(event: EventRecord): number [projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:96]
    └─> MeasureRegistryService.readerOf(read: EventReader | null): EventReader [projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:152]
       ↳ The reader of a measure that reads each event's value, else a throw.
```

**25. `MeasureRegistryService.minimum`** — depth ≥ 3 · orphan-root

```text
🚀 MeasureRegistryService.minimum(…): number | null [projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:100]
  └─> MeasureRegistryService.map(…)(event: EventRecord): number [projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:104]
    └─> MeasureRegistryService.readerOf(read: EventReader | null): EventReader [projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:152]
       ↳ The reader of a measure that reads each event's value, else a throw.
```

**26. `MeasureRegistryService.anonymous`** — depth 3 · orphan-root

```text
🚀 MeasureRegistryService.anonymous(events: readonly EventRecord[]): number | null [projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:110]
  └─> MeasureRegistryService.listDurations(events: readonly EventRecord[]): number[] [projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:142]
     ↳ The durations of the events that last, ascending, in minutes.
    └─> MeasureRegistryService.toSorted(…)(left: number, right: number): number [projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:146]
```

**27. `MeasureRegistryService.anonymous`** — depth 3 · orphan-root

```text
🚀 MeasureRegistryService.anonymous(events: readonly EventRecord[]): number | null [projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:111]
  └─> MeasureRegistryService.listDurations(events: readonly EventRecord[]): number[] [projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:142]
     ↳ The durations of the events that last, ascending, in minutes.
    └─> MeasureRegistryService.toSorted(…)(left: number, right: number): number [projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:146]
```

**28. `MeasureRegistryService.anonymous`** — depth 3 · orphan-root

```text
🚀 MeasureRegistryService.anonymous(…): number | null [projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:112]
  └─> MeasureRegistryService.listDurations(events: readonly EventRecord[]): number[] [projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:142]
     ↳ The durations of the events that last, ascending, in minutes.
    └─> MeasureRegistryService.toSorted(…)(left: number, right: number): number [projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:146]
```

**29. `MeasureRegistryService.sum`** — depth ≥ 3 · orphan-root

```text
🚀 MeasureRegistryService.sum(…): number [projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:128]
  └─> MeasureRegistryService.sum(values: readonly number[]): number [projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:163]
     ↳ The sum of numbers; 0 for none.
    └─> MeasureRegistryService.reduce(…)(total: number, value: number): number [projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:164]
```

**30. `MeasureRegistryService.union`** — depth 3 · orphan-root

```text
🚀 MeasureRegistryService.union(events: readonly EventRecord[]): number [projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:132]
  └─> MeasureRegistryService.unionMinutes(spans: readonly (readonly [number, number])[]): number [projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:170]
     ↳ The minutes the spans cover, the overlaps counted once.
    └─> MeasureRegistryService.toSorted(…)(left: readonly [number, number], right: readonly [number, number]): number [projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:175]
```

**31. `HealthResolver.health`** — depth 2 · decorated-method

```text
🚀 HealthResolver.health(): boolean [projects/caelundas/caelundas-api/src/modules/health/health.resolver.ts:19]
   ↳ Health check query.
  └─> HealthService.isHealthy(): boolean [projects/caelundas/caelundas-api/src/modules/health/health.service.ts:23]
     ↳ Returns true if the service is operational.
```

**32. `EventsResolver.dataset`** — depth 2 · decorated-method

```text
🚀 EventsResolver.dataset(): Promise<EventsDatasetEntity | null> [projects/caelundas/caelundas-api/src/modules/events/events.resolver.ts:76]
   ↳ The span and zone of the whole dataset.
  └─> EventsService.describeDataset(): Promise<EventsDatasetEntity | null> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:136]
     ↳ The span and zone of the whole dataset, or null when it holds no event.
```

**33. `LayoutsResolver.layout`** — depth 2 · decorated-method

```text
🚀 LayoutsResolver.layout(layout: Layout, scale?: null | TimelineScale): LayoutGridEntity [projects/caelundas/caelundas-api/src/modules/layouts/layouts.resolver.ts:22]
   ↳ What a layout draws beyond its days.
  └─> LayoutsService.findGrid(layout: Layout, scale: null | TimelineScale | undefined): LayoutGridEntity [projects/caelundas/caelundas-api/src/modules/layouts/layouts.service.ts:29]
     ↳ What a layout draws beyond its days: a timeline column's length.
```

**34. `transform(…)`** — depth 2 · orphan-root

```text
🚀 transform(…)(origins: string): string[] [projects/caelundas/caelundas-api/src/caelundas-api.constants.ts:11]
  └─> filter(…)(origin: string): boolean [projects/caelundas/caelundas-api/src/caelundas-api.constants.ts:15]
```

**35. `EventFilterNumbersService.anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 EventFilterNumbersService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:64]
  └─> EventFilterNumbersService.read(event: EventRecord): number [projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:59]
```

**36. `EventFilterNumbersService.anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 EventFilterNumbersService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:115]
  └─> EventFilterNumbersService.readTagNumber(name: string | undefined): null | number [projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:38]
     ↳ The number a tag's name ends in, such as 6 for Harmonic 6, or none.
```

**37. `FilteringService.anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 FilteringService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:76]
  └─> FilteringService.every(…)(part: EventPredicate): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:76]
```

**38. `FilteringService.anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 FilteringService.anonymous(event: EventRecord): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:77]
  └─> FilteringService.some(…)(part: EventPredicate): boolean [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:77]
```

**39. `GroupingService.duration`** — depth 2 · orphan-root

```text
🚀 GroupingService.duration(): string [projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:67]
  └─> GroupingService.find(…)(bucket: { maximum: number; minimum: number; value: string; }): boolean [projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:69]
```

**40. `SortingOrderService.duration`** — depth 2 · orphan-root

```text
🚀 SortingOrderService.duration(): number [projects/caelundas/caelundas-api/src/modules/sorting/modules/order/sorting-order.service.ts:97]
  └─> SortingOrderService.reduce(…)(sum: number, event: EventRecord): number [projects/caelundas/caelundas-api/src/modules/sorting/modules/order/sorting-order.service.ts:98]
```

**41. `SortingOrderService.end`** — depth 2 · orphan-root

```text
🚀 SortingOrderService.end(): number [projects/caelundas/caelundas-api/src/modules/sorting/modules/order/sorting-order.service.ts:99]
  └─> SortingOrderService.reduce(…)(least: number, event: EventRecord): number [projects/caelundas/caelundas-api/src/modules/sorting/modules/order/sorting-order.service.ts:101]
```

**42. `MeasureRegistryService.anonymous`** — depth 2 · orphan-root

```text
🚀 MeasureRegistryService.anonymous(events: readonly EventRecord[]): number [projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:74]
  └─> MeasureRegistryService.map(…)(event: EventRecord): string [projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:75]
```

**43. `bootstrap`** — depth 2 · orphan-root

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
| `EventsResolver.eventPage` | 12 | `TagsService.index`, `SortingService.sanitize`, `SelectingService.sanitize`, `EventsResolver.readFilter`, `GroupableService.sanitize`, `PagingService.sanitize`, `GroupingService.parse`, `EventsService.findEvents`, `EventsService.orderEvents`, `EventsService.orderGroups`, `PagingService.apply`, `SelectingService.apply` | `projects/caelundas/caelundas-api/src/modules/events/events.resolver.ts:117` |
| `FactsService.measure` | 12 | `MeasuresService.collectMeasures`, `FactsService.flatMap(…)`, `FactsService.map(…)`, `FactsService.map(…)`, `FactsService.partOfFacts`, `FactsService.map(…)`, `FactsService.map(…)`, `FactsService.map(…)`, `FactsService.map(…)`, `FactsService.selectValues`, `FactsService.readValues`, `FactsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/facts/facts.service.ts:195` |
| `EventFilterCalendarFieldsService.compileCalendarRule` | 10 | `EventFilterCalendarFieldsService.compileDateRule`, `EventFilterValuesService.readDateRange`, `EventFilterCalendarFieldsService.compileDurationRule`, `EventFilterValuesService.readTexts`, `EventFilterCalendarFieldsService.compileHourRule`, `EventFilterValuesService.readIntegerRange`, `EventFilterCalendarFieldsService.compileTemporalityRule`, `EventFilterCalendarFieldsService.compileTextRule`, `EventFilterCalendarFieldsService.compileWeekdayRule`, `EventFilterValuesService.readIntegers` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:201` |

<details>
<summary>246 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `MetricsService.findMetrics` | 10 | `MeasuresService.getCatalog`, `MeasuresService.resolveMetrics`, `EventsService.describeDataset`, `MetricsRowsService.toSpans`, `FilteringService.readDateRange`, `TagsService.nameTags`, `MetricsService.measureSpan`, `MetricsTreeService.buildMetricTree`, `MetricsService.map(…)`, `MetricsTreeService.toMetricValues` | `projects/caelundas/caelundas-api/src/modules/metrics/metrics.service.ts:154` |
| `EventsResolver.events` | 9 | `TagsService.index`, `SortingService.sanitize`, `SelectingService.sanitize`, `EventsResolver.readFilter`, `GroupableService.sanitize`, `EventsService.findEvents`, `GroupingService.parse`, `SelectingService.apply`, `EventsService.orderEvents` | `projects/caelundas/caelundas-api/src/modules/events/events.resolver.ts:169` |
| `SkyfieldSvgService.build` | 8 | `SkyfieldOptionsService.withDefaults`, `SkyfieldViewService.computeGeometry`, `SkyfieldStarsService.select`, `SkyfieldViewService.computeMotion`, `SkyfieldViewService.buildViewport`, `SkyfieldLinesService.formatConstellationLines`, `SkyfieldSvgService.assemble`, `SkyfieldEclipticService.formatEcliptic` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/drawing/skyfield-svg.service.ts:102` |
| `TagsService.toFacets` | 7 | `TagsService.collectParents`, `FacetsService.rankRoots`, `TagsService.filter(…)`, `FacetsService.toFacetRoot`, `NaturalOrderService.toRankedLevels`, `FacetsService.toFacetValue`, `TagsService.sort(…)` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:387` |
| `FilteringService.compileRule` | 7 | `EventFilterNumbersService.isNumberOperator`, `EventFilterNumbersService.compileTagNumberRule`, `FilteringService.compileTagRule`, `EventFilterValuesService.readTexts`, `EventFilterNumbersService.isCalendarNumberRule`, `EventFilterNumbersService.compileCalendarNumberRule`, `EventFilterCalendarFieldsService.compileCalendarRule` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:83` |
| `CatalogBuilderService.buildCatalog` | 7 | `CatalogBuilderService.map(…)`, `CatalogBuilderService.buildMetrics`, `CatalogBuilderService.groupChildren`, `CatalogBuilderService.map(…)`, `CatalogBuilderService.map(…)`, `CatalogBuilderService.checkReferences`, `CatalogBuilderService.deriveMetrics` | `projects/caelundas/caelundas-api/src/modules/measures/modules/catalog/catalog-builder.service.ts:311` |
| `EventsService.findEvents` | 6 | `EventsService.restrict`, `FilteringService.compile`, `EventsService.toSorted(…)`, `EventsService.filter(…)`, `EventsService.map(…)`, `GroupingService.annotate` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:171` |
| `EventsResolver.eventGroups` | 6 | `TagsService.index`, `SortingService.sanitize`, `EventsResolver.readFilter`, `GroupableService.sanitize`, `EventsService.findGroups`, `GroupingService.parse` | `projects/caelundas/caelundas-api/src/modules/events/events.resolver.ts:89` |
| `MetricsService.measureSpan` | 6 | `MetricsService.measureFacts`, `EventsService.findEvents`, `FilteringService.moveDateRange`, `MetricsRowsService.collectRows`, `GroupingService.tree`, `MetricsService.measure` | `projects/caelundas/caelundas-api/src/modules/metrics/metrics.service.ts:102` |
| `TagsService.offer` | 5 | `FacetsService.rankRoots`, `TagsService.toSorted(…)`, `TagsService.pair`, `FacetsService.toFacetTag`, `TagsService.nestDimensions` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:273` |
| `FilterableService.sanitize` | 5 | `FilterableService.dropBlocked`, `TagsService.findBlocked`, `FilterableService.hasBranchRule`, `FilterableService.splitByBranch`, `FilterableService.findBranches` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:234` |
| `GroupingService.tagKeys` | 5 | `GroupingService.pickBeneath`, `GroupingService.pickNamed`, `GroupingService.pickByDepth`, `GroupingService.map(…)`, `GroupingService.toSorted(…)` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:175` |
| `SelectingService.sanitize` | 5 | `SelectingService.parseColumns`, `SelectingService.filter(…)`, `SelectingService.map(…)`, `TagsService.findBlocked`, `SelectingService.map(…)` | `projects/caelundas/caelundas-api/src/modules/selecting/selecting.service.ts:105` |
| `EventsService.toRecord` | 5 | `EventsService.map(…)`, `EventsService.toSorted(…)`, `EventsService.flatMap(…)`, `TagsService.closeIds`, `EventsService.readHour` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:89` |
| `EventsService.orderGroups` | 5 | `SortingService.orderGroups`, `GroupingService.tree`, `TagsService.nameTags`, `SortingService.rank`, `EventsService.rankFacets` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:264` |
| `MetricsResolver.toQuery` | 5 | `TagsService.index`, `GroupableService.sanitize`, `FilteringService.parse`, `FilterableService.sanitize`, `GroupingService.parse` | `projects/caelundas/caelundas-api/src/modules/metrics/metrics.resolver.ts:40` |
| `TagsService.index` | 4 | `TagsService.walk`, `TagsService.toSorted(…)`, `TagsService.map(…)`, `TagsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:204` |
| `EventsService.findFacets` | 4 | `EventsService.findEvents`, `TagsService.toFacets`, `TagsService.toFacetRows`, `TagsService.countEvents` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:209` |
| `CatalogBuilderService.buildMetrics` | 4 | `CatalogBuilderService.map(…)`, `CatalogBuilderService.checkSlug`, `CatalogBuilderService.buildNode`, `CatalogBuilderService.toUnit` | `projects/caelundas/caelundas-api/src/modules/measures/modules/catalog/catalog-builder.service.ts:74` |
| `MeasuresService.describeCatalog` | 4 | `MeasuresService.orderMetrics`, `MeasuresService.map(…)`, `MeasuresService.collectMeasures`, `MeasuresService.map(…)` | `projects/caelundas/caelundas-api/src/modules/measures/measures.service.ts:126` |
| `MetricsRowsService.collectRows` | 4 | `MetricsRowsService.from(…)`, `MetricsRowsService.map(…)`, `MetricsRowsService.toRow`, `MetricsRowsService.listPreviews` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/rows/metrics-rows.service.ts:133` |
| `MetricsTreeService.buildMetricTree` | 4 | `MetricsTreeService.collectGroups`, `MetricsTreeService.collectChildren`, `MetricsTreeService.toMetricValues`, `MetricsTreeService.limit` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/tree/metrics-tree.service.ts:214` |
| `MetricsService.measureFacts` | 4 | `FactsService.readField`, `FactsService.canMeasure`, `FactsService.measure`, `MetricsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/metrics.service.ts:53` |
| `SkyfieldEclipticService.formatEcliptic` | 4 | `SkyfieldProjectionService.splitIntoRuns`, `SkyfieldEclipticService.trace`, `SkyfieldColorsService.readColor`, `SkyfieldEclipticService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/astronomy/skyfield-ecliptic.service.ts:46` |
| `SkyfieldLinesService.formatConstellationLines` | 4 | `SkyfieldLinesService.filter(…)`, `SkyfieldLinesService.map(…)`, `SkyfieldLinesService.formatStroke`, `SkyfieldLinesService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/drawing/skyfield-lines.service.ts:108` |
| `SkyfieldStarsService.renderStar` | 4 | `SkyfieldProjectionService.project`, `SkyfieldProjectionService.isOnVisibleRing`, `SkyfieldStarsService.starRadius`, `SkyfieldStarsService.colorBucketOf` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/drawing/skyfield-stars.service.ts:94` |
| `SkyfieldOptionsService.withDefaults` | 4 | `SkyfieldOptionsService.fillAppearance`, `SkyfieldOptionsService.fillView`, `SkyfieldOptionsService.fillLineStyle`, `SkyfieldOptionsService.fillEcliptic` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/options/skyfield-options.service.ts:109` |
| `SkyfieldSvgService.assemble` | 4 | `SkyfieldSvgService.formatSpin`, `SkyfieldStarsService.formatGlowGroup`, `SkyfieldStarsService.formatStarGroups`, `SkyfieldColorsService.formatSkyDefinitions` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/drawing/skyfield-svg.service.ts:53` |
| `EventFilterCalendarFieldsService.compileDurationRule` | 3 | `EventFilterCalendarFieldsService.filter(…)`, `EventFilterCalendarFieldsService.choose(…)`, `EventFilterCalendarFieldsService.choose` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:71` |
| `EventFilterNumbersService.compileNumberCondition` | 3 | `EventFilterNumbersService.isRangeOperator`, `EventFilterValuesService.readNumberRange`, `EventFilterValuesService.readSingleNumber` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:70` |
| `FilterableService.findBranches` | 3 | `FilterableService.toSorted(…)`, `FilterableService.filter(…)`, `NaturalOrderService.compareText` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:63` |
| `FilterableService.splitByBranch` | 3 | `FilterableService.isBranchRule`, `FilterableService.groupByBranch`, `FilterableService.map(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:184` |
| `GroupingTreeService.splitParent` | 3 | `GroupingTreeService.collect`, `GroupingTreeService.toSorted(…)`, `GroupingTreeService.map(…)` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/tree/grouping-tree.service.ts:112` |
| `GroupingService.pickByDepth` | 3 | `GroupingService.filter(…)`, `GroupingService.byRank`, `GroupingService.find(…)` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:123` |
| `GroupableService.sanitize` | 3 | `TagsService.findBlocked`, `GroupableService.keepLevel`, `GroupableService.sanitizeLevels` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/groupable/groupable.service.ts:90` |
| `SortingOrderService.compareGroups` | 3 | `NaturalOrderService.compareNaturalPaths`, `SortingOrderService.placeGroup`, `SortingOrderService.measureGroup` | `projects/caelundas/caelundas-api/src/modules/sorting/modules/order/sorting-order.service.ts:54` |
| `SortingService.sanitize` | 3 | `SortingService.map(…)`, `SortingService.some(…)`, `TagsService.findBlocked` | `projects/caelundas/caelundas-api/src/modules/sorting/sorting.service.ts:79` |
| `EventsService.orderEvents` | 3 | `SortingService.orderEvents`, `SortingService.rank`, `EventsService.rankFacets` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:249` |
| `EventsResolver.readFilter` | 3 | `FilteringService.parse`, `FilterableService.sanitize`, `FilteringService.readDateRange` | `projects/caelundas/caelundas-api/src/modules/events/events.resolver.ts:50` |
| `EventsResolver.facets` | 3 | `TagsService.index`, `EventsResolver.readFilter`, `EventsService.findFacets` | `projects/caelundas/caelundas-api/src/modules/events/events.resolver.ts:204` |
| `MeasureRegistryService.anonymous` | 3 | `MeasureRegistryService.sum`, `MeasureRegistryService.map(…)`, `MeasureRegistryService.clip` | `projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:63` |
| `MeasureRegistryService.listDurations` | 3 | `MeasureRegistryService.toSorted(…)`, `MeasureRegistryService.map(…)`, `MeasureRegistryService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:142` |
| `CatalogBuilderService.buildMeasure` | 3 | `CatalogBuilderService.checkSlug`, `CatalogBuilderService.toUnit`, `CatalogBuilderService.toStored` | `projects/caelundas/caelundas-api/src/modules/measures/modules/catalog/catalog-builder.service.ts:36` |
| `MeasuresService.orderMetrics` | 3 | `MeasuresService.flatMap(…)`, `MeasuresService.toSorted(…)`, `MeasuresService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/measures/measures.service.ts:169` |
| `MeasuresService.resolveMetrics` | 3 | `MeasuresService.map(…)`, `MeasuresService.map(…)`, `MeasuresService.orderMetrics` | `projects/caelundas/caelundas-api/src/modules/measures/measures.service.ts:190` |
| `SkyfieldProjectionService.splitIntoRuns` | 3 | `SkyfieldProjectionService.project`, `SkyfieldProjectionService.isOnVisibleRing`, `SkyfieldProjectionService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/astronomy/skyfield-projection.service.ts:71` |
| `SkyfieldStarsService.select` | 3 | `SkyfieldStarsService.filter(…)`, `SkyfieldStarsService.filter(…)`, `SkyfieldStarsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/drawing/skyfield-stars.service.ts:179` |
| `SkyfieldInputService.createInputSchema` | 3 | `SkyfieldInputService.color`, `SkyfieldInputService.transform(…)`, `SkyfieldInputService.default(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/options/skyfield-input.service.ts:49` |
| `SkyfieldService.draw` | 3 | `SkyfieldSvgService.build`, `SkyfieldInputService.selectConstellationSegments`, `SkyfieldSiderealTimeService.startingDegrees` | `projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.service.ts:51` |
| `SkyfieldService.build` | 3 | `SkyfieldInputService.snap`, `SkyfieldInputService.parse`, `SkyfieldService.draw` | `projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.service.ts:86` |
| `SkyfieldService.onModuleInit` | 3 | `SkyfieldService.flatMap(…)`, `SkyfieldService.toSorted(…)`, `SkyfieldService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.service.ts:113` |
| `ViewsResolver.resolveViews` | 3 | `TagsService.index`, `ViewsService.resolve`, `EventsService.findFacets` | `projects/caelundas/caelundas-api/src/modules/views/views.resolver.ts:28` |
| `transform(…)` | 2 | `filter(…)`, `map(…)` | `projects/caelundas/caelundas-api/src/caelundas-api.constants.ts:11` |
| `FacetsService.toFacetValue` | 2 | `FacetsService.map(…)`, `FacetsService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/tags/modules/facets/facets.service.ts:59` |
| `TagsService.toSorted(…)` | 2 | `NaturalOrderService.compareRankedPaths`, `NaturalOrderService.toRankedLevels` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:293` |
| `EventFilterCalendarFieldsService.compileDateRule` | 2 | `EventFilterCalendarFieldsService.choose(…)`, `EventFilterCalendarFieldsService.choose` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:49` |
| `EventFilterCalendarFieldsService.compileHourRule` | 2 | `EventFilterCalendarFieldsService.choose(…)`, `EventFilterCalendarFieldsService.choose` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:101` |
| `EventFilterCalendarFieldsService.compileTemporalityRule` | 2 | `EventFilterCalendarFieldsService.choose(…)`, `EventFilterCalendarFieldsService.choose` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:123` |
| `EventFilterCalendarFieldsService.compileTextRule` | 2 | `EventFilterCalendarFieldsService.choose(…)`, `EventFilterCalendarFieldsService.choose` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:144` |
| `EventFilterCalendarFieldsService.compileWeekdayRule` | 2 | `EventFilterCalendarFieldsService.choose(…)`, `EventFilterCalendarFieldsService.choose` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:171` |
| `FilteringService.moveDateRange` | 2 | `FilteringService.readDateRange`, `FilteringService.map(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:164` |
| `FilterableService.hasBranchRule` | 2 | `FilterableService.some(…)`, `FilterableService.some(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:132` |
| `GroupingTreeService.toNode` | 2 | `GroupingTreeService.nameLevel`, `GroupingTreeService.labelGroup` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/tree/grouping-tree.service.ts:146` |
| `GroupingService.pickBeneath` | 2 | `GroupingService.find(…)`, `GroupingService.byRank` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:100` |
| `GroupingService.map(…)` | 2 | `GroupingService.tagKeys`, `GroupingService.deriveKeys` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:220` |
| `GroupableService.defaultFacets` | 2 | `TagsService.offer`, `GroupableService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/groupable/groupable.service.ts:34` |
| `SortingOrderService.placeGroup` | 2 | `SortingOrderService.placeTags`, `SortingOrderService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/sorting/modules/order/sorting-order.service.ts:112` |
| `SortingOrderService.orderEvents` | 2 | `SortingOrderService.filter(…)`, `SortingOrderService.toSorted(…)` | `projects/caelundas/caelundas-api/src/modules/sorting/modules/order/sorting-order.service.ts:169` |
| `SortingOrderService.orderGroups` | 2 | `SortingOrderService.map(…)`, `SortingOrderService.map(…)` | `projects/caelundas/caelundas-api/src/modules/sorting/modules/order/sorting-order.service.ts:199` |
| `EventsService.findGroups` | 2 | `EventsService.orderGroups`, `EventsService.findEvents` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:224` |
| `EventsService.rankFacets` | 2 | `TagsService.toFacets`, `TagsService.toFacetRows` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:289` |
| `MeasureRegistryService.anonymous` | 2 | `MeasureRegistryService.unionMinutes`, `MeasureRegistryService.clip` | `projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:70` |
| `MeasureRegistryService.sum` | 2 | `MeasureRegistryService.sum`, `MeasureRegistryService.map(…)` | `projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:128` |
| `MeasureRegistryService.union` | 2 | `MeasureRegistryService.unionMinutes`, `MeasureRegistryService.map(…)` | `projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:132` |
| `MeasureRegistryService.aggregate` | 2 | `MeasureRegistryService.filter(…)`, `MeasureRegistryService.listAggregators` | `projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:191` |
| `MeasureRegistryService.deriveEmptyValue` | 2 | `MeasureRegistryService.evaluate(…)`, `MeasureRegistryService.evaluate` | `projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:232` |
| `CatalogBuilderService.buildNode` | 2 | `CatalogBuilderService.lookup`, `CatalogBuilderService.buildOperator` | `projects/caelundas/caelundas-api/src/modules/measures/modules/catalog/catalog-builder.service.ts:109` |
| `CatalogBuilderService.buildOperator` | 2 | `CatalogBuilderService.isOperator`, `CatalogBuilderService.map(…)` | `projects/caelundas/caelundas-api/src/modules/measures/modules/catalog/catalog-builder.service.ts:137` |
| `CatalogBuilderService.deriveMetrics` | 2 | `MeasureRegistryService.deriveAdditive`, `MeasureRegistryService.deriveEmptyValue` | `projects/caelundas/caelundas-api/src/modules/measures/modules/catalog/catalog-builder.service.ts:182` |
| `MeasuresService.load` | 2 | `CatalogBuilderService.buildCatalog`, `CatalogBuilderService.flattenExpressionTrees` | `projects/caelundas/caelundas-api/src/modules/measures/measures.service.ts:52` |
| `MeasuresService.collectMeasures` | 2 | `MeasuresService.map(…)`, `MeasuresService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/measures/measures.service.ts:84` |
| `MeasuresService.describe` | 2 | `MeasuresService.describeCatalog`, `MeasuresService.getCatalog` | `projects/caelundas/caelundas-api/src/modules/measures/measures.service.ts:118` |
| `MeasuresService.getCatalog` | 2 | `MeasuresService.catch(…)`, `MeasuresService.load` | `projects/caelundas/caelundas-api/src/modules/measures/measures.service.ts:155` |
| `FactsService.compile` | 2 | `FactsService.map(…)`, `FactsService.combine` | `projects/caelundas/caelundas-api/src/modules/facts/facts.service.ts:70` |
| `FactsService.canMeasure` | 2 | `FactsService.every(…)`, `MeasuresService.collectMeasures` | `projects/caelundas/caelundas-api/src/modules/facts/facts.service.ts:180` |
| `MetricsRowsService.listPreviews` | 2 | `MetricsRowsService.filter(…)`, `MetricsRowsService.find(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/rows/metrics-rows.service.ts:30` |
| `MetricsRowsService.spanDays` | 2 | `MetricsRowsService.readZonedStart`, `MetricsRowsService.shiftDay` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/rows/metrics-rows.service.ts:70` |
| `MetricsTreeService.startGroup` | 2 | `MetricsTreeService.nameLevel`, `MetricsTreeService.rankOf` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/tree/metrics-tree.service.ts:178` |
| `MetricsService.map(…)` | 2 | `MetricsService.evaluate(…)`, `MeasureRegistryService.evaluate` | `projects/caelundas/caelundas-api/src/modules/metrics/metrics.service.ts:125` |
| `MetricsResolver.metrics` | 2 | `MetricsService.findMetrics`, `MetricsResolver.toQuery` | `projects/caelundas/caelundas-api/src/modules/metrics/metrics.resolver.ts:76` |
| `SkyfieldLinesService.interpolate` | 2 | `SkyfieldLinesService.toVector`, `SkyfieldLinesService.from(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/drawing/skyfield-lines.service.ts:57` |
| `SkyfieldLinesService.map(…)` | 2 | `SkyfieldProjectionService.splitIntoRuns`, `SkyfieldLinesService.interpolate` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/drawing/skyfield-lines.service.ts:114` |
| `SkyfieldStarsService.colorFromIndex` | 2 | `SkyfieldStarsService.find(…)`, `SkyfieldStarsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/drawing/skyfield-stars.service.ts:60` |
| `SkyfieldViewService.computeGeometry` | 2 | `SkyfieldViewService.limitFieldOfView`, `SkyfieldProjectionService.tangentOfHalfAngle` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/drawing/skyfield-view.service.ts:137` |
| `SkyfieldInputService.transform(…)` | 2 | `SkyfieldInputService.filter(…)`, `SkyfieldInputService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/options/skyfield-input.service.ts:64` |
| `ViewsResolver.defaultView` | 2 | `ViewsResolver.resolveViews`, `ViewsResolver.find(…)` | `projects/caelundas/caelundas-api/src/modules/views/views.resolver.ts:41` |
| `bootstrap` | 2 | `CorsService.getOptions`, `registerShutdownHandler(…)` | `projects/caelundas/caelundas-api/src/caelundas-api.ts:16` |
| `HealthResolver.health` | 1 | `HealthService.isHealthy` | `projects/caelundas/caelundas-api/src/modules/health/health.resolver.ts:19` |
| `FacetsService.rankRoots` | 1 | `FacetsService.toSorted(…)` | `projects/caelundas/caelundas-api/src/modules/tags/modules/facets/facets.service.ts:21` |
| `NaturalOrderService.toRankedLevels` | 1 | `NaturalOrderService.map(…)` | `projects/caelundas/caelundas-api/src/modules/tags/modules/natural-order/natural-order.service.ts:77` |
| `TagsService.nestDimensions` | 1 | `TagsService.findIndex(…)` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:75` |
| `TagsService.toSorted(…)` | 1 | `NaturalOrderService.compareText` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:241` |
| `TagsService.nameTags` | 1 | `TagsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:264` |
| `TagsService.toFacetRows` | 1 | `TagsService.toSorted(…)` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:330` |
| `TagsService.toSorted(…)` | 1 | `NaturalOrderService.compareText` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:376` |
| `TagsService.sort(…)` | 1 | `NaturalOrderService.compareRankedPaths` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:410` |
| `EventFilterValuesService.readIntegerRange` | 1 | `EventFilterValuesService.readInteger` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-values.service.ts:45` |
| `EventFilterValuesService.readIntegers` | 1 | `EventFilterValuesService.readInteger` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-values.service.ts:68` |
| `EventFilterValuesService.readTexts` | 1 | `EventFilterValuesService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-values.service.ts:124` |
| `EventFilterCalendarFieldsService.choose(…)` | 1 | `EventFilterCalendarFieldsService.some(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:89` |
| `EventFilterCalendarFieldsService.choose(…)` | 1 | `EventFilterCalendarFieldsService.readWeekday` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/predicates/event-filter-calendar-fields.service.ts:185` |
| `EventFilterNumbersService.compileCalendarNumberRule` | 1 | `EventFilterNumbersService.compileNumberCondition` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:49` |
| `EventFilterNumbersService.anonymous` | 1 | `EventFilterNumbersService.read` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:64` |
| `EventFilterNumbersService.compileTagNumberRule` | 1 | `EventFilterNumbersService.compileNumberCondition` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:104` |
| `EventFilterNumbersService.anonymous` | 1 | `EventFilterNumbersService.readTagNumber` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:115` |
| `EventFilterNumbersService.isCalendarNumberRule` | 1 | `EventFilterNumbersService.isNumberOperator` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:138` |
| `EventFilterNumbersService.isNumberOperator` | 1 | `EventFilterNumbersService.isRangeOperator` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:152` |
| `FilteringService.compileGroup` | 1 | `FilteringService.compileRule` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:47` |
| `FilteringService.anonymous` | 1 | `FilteringService.every(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:76` |
| `FilteringService.anonymous` | 1 | `FilteringService.some(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:77` |
| `FilteringService.compileTagRule` | 1 | `FilteringService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:125` |
| `FilteringService.matched` | 1 | `FilteringService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:134` |
| `FilteringService.anonymous` | 1 | `FilteringService.matched` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:138` |
| `FilteringService.anonymous` | 1 | `FilteringService.matched` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:143` |
| `FilteringService.anonymous` | 1 | `FilteringService.matched` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:144` |
| `FilteringService.compile` | 1 | `FilteringService.compileGroup` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:152` |
| `FilteringService.map(…)` | 1 | `EventFilterValuesService.readDateRange` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:173` |
| `FilteringService.readDateRange` | 1 | `EventFilterValuesService.readDateRange` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:202` |
| `FilterableService.dropBlocked` | 1 | `FilterableService.keepRule` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:37` |
| `FilterableService.some(…)` | 1 | `FilterableService.isBranchRule` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:134` |
| `FilterableService.some(…)` | 1 | `FilterableService.hasBranchRule` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:135` |
| `FilterableService.keepRule` | 1 | `FilterableService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:156` |
| `FilterableService.facets` | 1 | `TagsService.offer` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:227` |
| `GroupingLabelsService.formatDerivedKey` | 1 | `GroupingLabelsService.writeDay` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/labels/grouping-labels.service.ts:39` |
| `GroupingTreeService.collect` | 1 | `GroupingTreeService.listKeys` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/tree/grouping-tree.service.ts:33` |
| `GroupingTreeService.map(…)` | 1 | `GroupingTreeService.toNode` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/tree/grouping-tree.service.ts:135` |
| `GroupingTreeService.toSorted(…)` | 1 | `NaturalOrderService.compareNaturalPaths` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/tree/grouping-tree.service.ts:136` |
| `GroupingTreeService.buildGroupTree` | 1 | `GroupingTreeService.splitParent` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/tree/grouping-tree.service.ts:182` |
| `GroupingService.byRank` | 1 | `GroupingService.toSorted(…)` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:44` |
| `GroupingService.toSorted(…)` | 1 | `NaturalOrderService.compareText` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:45` |
| `GroupingService.deriveKeys` | 1 | `GroupingService.find(…)` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:53` |
| `GroupingService.duration` | 1 | `GroupingService.find(…)` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:67` |
| `GroupingService.isLeaf` | 1 | `GroupingService.some(…)` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:91` |
| `GroupingService.filter(…)` | 1 | `GroupingService.isLeaf` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:134` |
| `GroupingService.toSorted(…)` | 1 | `NaturalOrderService.compareText` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:191` |
| `GroupingService.map(…)` | 1 | `GroupingService.toKey` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:194` |
| `GroupingService.annotate` | 1 | `GroupingService.map(…)` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:214` |
| `GroupingService.tree` | 1 | `GroupingTreeService.buildGroupTree` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:241` |
| `GroupingService.format` | 1 | `GroupingLabelsService.formatDerivedKey` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:247` |
| `GroupableService.facets` | 1 | `TagsService.offer` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/groupable/groupable.service.ts:44` |
| `GroupableService.keepLevel` | 1 | `GroupableService.readRoot` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/groupable/groupable.service.ts:51` |
| `GroupableService.sanitizeLevels` | 1 | `GroupableService.keepLevel` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/groupable/groupable.service.ts:116` |
| `PagingService.apply` | 1 | `PagingService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/paging/paging.service.ts:37` |
| `SelectingService.apply` | 1 | `SelectingService.map(…)` | `projects/caelundas/caelundas-api/src/modules/selecting/selecting.service.ts:60` |
| `SelectingService.map(…)` | 1 | `SelectingService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/selecting/selecting.service.ts:70` |
| `SelectingService.filter(…)` | 1 | `SelectingService.some(…)` | `projects/caelundas/caelundas-api/src/modules/selecting/selecting.service.ts:86` |
| `SelectingService.facets` | 1 | `TagsService.offer` | `projects/caelundas/caelundas-api/src/modules/selecting/selecting.service.ts:96` |
| `SortingOrderService.compareEvents` | 1 | `SortingOrderService.placeTags` | `projects/caelundas/caelundas-api/src/modules/sorting/modules/order/sorting-order.service.ts:24` |
| `SortingOrderService.duration` | 1 | `SortingOrderService.reduce(…)` | `projects/caelundas/caelundas-api/src/modules/sorting/modules/order/sorting-order.service.ts:97` |
| `SortingOrderService.end` | 1 | `SortingOrderService.reduce(…)` | `projects/caelundas/caelundas-api/src/modules/sorting/modules/order/sorting-order.service.ts:99` |
| `SortingOrderService.toSorted(…)` | 1 | `SortingOrderService.compareEvents` | `projects/caelundas/caelundas-api/src/modules/sorting/modules/order/sorting-order.service.ts:180` |
| `SortingOrderService.compare` | 1 | `SortingOrderService.compareGroups` | `projects/caelundas/caelundas-api/src/modules/sorting/modules/order/sorting-order.service.ts:208` |
| `SortingService.facets` | 1 | `TagsService.offer` | `projects/caelundas/caelundas-api/src/modules/sorting/sorting.service.ts:41` |
| `SortingService.orderEvents` | 1 | `SortingOrderService.orderEvents` | `projects/caelundas/caelundas-api/src/modules/sorting/sorting.service.ts:48` |
| `SortingService.orderGroups` | 1 | `SortingOrderService.orderGroups` | `projects/caelundas/caelundas-api/src/modules/sorting/sorting.service.ts:59` |
| `SortingService.rank` | 1 | `SortingOrderService.createTagRanks` | `projects/caelundas/caelundas-api/src/modules/sorting/sorting.service.ts:70` |
| `EventsService.toSorted(…)` | 1 | `NaturalOrderService.compareText` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:98` |
| `EventsService.map(…)` | 1 | `EventsService.toRecord` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:192` |
| `EventsService.toSorted(…)` | 1 | `NaturalOrderService.compareText` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:195` |
| `EventsResolver.dataset` | 1 | `EventsService.describeDataset` | `projects/caelundas/caelundas-api/src/modules/events/events.resolver.ts:76` |
| `MeasureRegistryService.clip` | 1 | `MeasureRegistryService.map(…)` | `projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:37` |
| `MeasureRegistryService.isProgressive` | 1 | `MeasureRegistryService.some(…)` | `projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:50` |
| `MeasureRegistryService.anonymous` | 1 | `MeasureRegistryService.map(…)` | `projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:72` |
| `MeasureRegistryService.map(…)` | 1 | `MeasureRegistryService.readerOf` | `projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:73` |
| `MeasureRegistryService.anonymous` | 1 | `MeasureRegistryService.map(…)` | `projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:74` |
| `MeasureRegistryService.maximum` | 1 | `MeasureRegistryService.map(…)` | `projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:92` |
| `MeasureRegistryService.map(…)` | 1 | `MeasureRegistryService.readerOf` | `projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:96` |
| `MeasureRegistryService.minimum` | 1 | `MeasureRegistryService.map(…)` | `projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:100` |
| `MeasureRegistryService.map(…)` | 1 | `MeasureRegistryService.readerOf` | `projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:104` |
| `MeasureRegistryService.anonymous` | 1 | `MeasureRegistryService.listDurations` | `projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:110` |
| `MeasureRegistryService.anonymous` | 1 | `MeasureRegistryService.listDurations` | `projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:111` |
| `MeasureRegistryService.anonymous` | 1 | `MeasureRegistryService.listDurations` | `projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:112` |
| `MeasureRegistryService.map(…)` | 1 | `MeasureRegistryService.readerOf` | `projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:130` |
| `MeasureRegistryService.sum` | 1 | `MeasureRegistryService.reduce(…)` | `projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:163` |
| `MeasureRegistryService.unionMinutes` | 1 | `MeasureRegistryService.toSorted(…)` | `projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:170` |
| `MeasureRegistryService.filter(…)` | 1 | `MeasureRegistryService.isProgressive` | `projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:197` |
| `MeasureRegistryService.evaluate` | 1 | `MeasureRegistryService.map(…)` | `projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:246` |
| `MeasureRegistryService.map(…)` | 1 | `MeasureRegistryService.evaluate` | `projects/caelundas/caelundas-api/src/modules/measures/modules/registry/measure-registry.service.ts:265` |
| `CatalogBuilderService.map(…)` | 1 | `CatalogBuilderService.buildNode` | `projects/caelundas/caelundas-api/src/modules/measures/modules/catalog/catalog-builder.service.ts:145` |
| `CatalogBuilderService.checkReferences` | 1 | `CatalogBuilderService.visit` | `projects/caelundas/caelundas-api/src/modules/measures/modules/catalog/catalog-builder.service.ts:162` |
| `CatalogBuilderService.groupChildren` | 1 | `CatalogBuilderService.sort(…)` | `projects/caelundas/caelundas-api/src/modules/measures/modules/catalog/catalog-builder.service.ts:196` |
| `CatalogBuilderService.toUnit` | 1 | `CatalogBuilderService.find(…)` | `projects/caelundas/caelundas-api/src/modules/measures/modules/catalog/catalog-builder.service.ts:266` |
| `CatalogBuilderService.map(…)` | 1 | `CatalogBuilderService.buildMeasure` | `projects/caelundas/caelundas-api/src/modules/measures/modules/catalog/catalog-builder.service.ts:313` |
| `MeasuresService.map(…)` | 1 | `MeasuresService.toMeasureEntity` | `projects/caelundas/caelundas-api/src/modules/measures/measures.service.ts:144` |
| `FactsService.map(…)` | 1 | `FactsService.compile` | `projects/caelundas/caelundas-api/src/modules/facts/facts.service.ts:76` |
| `FactsService.readValues` | 1 | `FactsService.from(…)` | `projects/caelundas/caelundas-api/src/modules/facts/facts.service.ts:141` |
| `FactsService.selectValues` | 1 | `FactsService.compile` | `projects/caelundas/caelundas-api/src/modules/facts/facts.service.ts:153` |
| `FactsService.map(…)` | 1 | `FactsService.partOfOverlap` | `projects/caelundas/caelundas-api/src/modules/facts/facts.service.ts:214` |
| `FactsService.map(…)` | 1 | `FactsService.readValues` | `projects/caelundas/caelundas-api/src/modules/facts/facts.service.ts:254` |
| `FactsService.readField` | 1 | `FactsService.find(…)` | `projects/caelundas/caelundas-api/src/modules/facts/facts.service.ts:267` |
| `LayoutsResolver.layout` | 1 | `LayoutsService.findGrid` | `projects/caelundas/caelundas-api/src/modules/layouts/layouts.resolver.ts:22` |
| `MetricsRowsService.readZonedStart` | 1 | `MetricsRowsService.offsetAt` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/rows/metrics-rows.service.ts:171` |
| `MetricsRowsService.offsetAt` | 1 | `MetricsRowsService.read` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/rows/metrics-rows.service.ts:182` |
| `MetricsRowsService.read` | 1 | `MetricsRowsService.find(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/rows/metrics-rows.service.ts:184` |
| `MetricsRowsService.toSpans` | 1 | `MetricsRowsService.spanDays` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/rows/metrics-rows.service.ts:219` |
| `MetricsTreeService.collectChildren` | 1 | `MetricsTreeService.startGroup` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/tree/metrics-tree.service.ts:32` |
| `MetricsTreeService.collectGroups` | 1 | `MetricsTreeService.startGroup` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/tree/metrics-tree.service.ts:61` |
| `MetricsTreeService.compareGroups` | 1 | `MetricsTreeService.compareRanks` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/tree/metrics-tree.service.ts:86` |
| `MetricsTreeService.limit` | 1 | `MetricsTreeService.toSorted(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/tree/metrics-tree.service.ts:133` |
| `MetricsTreeService.toSorted(…)` | 1 | `MetricsTreeService.compareGroups` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/tree/metrics-tree.service.ts:135` |
| `MetricsTreeService.toMetricValues` | 1 | `MetricsTreeService.emptyValue` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/tree/metrics-tree.service.ts:240` |
| `MetricsService.measure` | 1 | `MetricsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/metrics.service.ts:124` |
| `MetricsService.evaluate(…)` | 1 | `MeasureRegistryService.aggregate` | `projects/caelundas/caelundas-api/src/modules/metrics/metrics.service.ts:126` |
| `MetricsResolver.metricCatalog` | 1 | `MeasuresService.describe` | `projects/caelundas/caelundas-api/src/modules/metrics/metrics.resolver.ts:64` |
| `SkyfieldColorsService.formatSkyDefinitions` | 1 | `SkyfieldColorsService.readColor` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/drawing/skyfield-colors.service.ts:30` |
| `SkyfieldColorsService.readColor` | 1 | `SkyfieldColorsService.from(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/drawing/skyfield-colors.service.ts:43` |
| `SkyfieldProjectionService.formatPolyline` | 1 | `SkyfieldProjectionService.map(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/astronomy/skyfield-projection.service.ts:32` |
| `SkyfieldProjectionService.project` | 1 | `SkyfieldProjectionService.tangentOfHalfAngle` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/astronomy/skyfield-projection.service.ts:52` |
| `SkyfieldEclipticService.map(…)` | 1 | `SkyfieldProjectionService.formatPolyline` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/astronomy/skyfield-ecliptic.service.ts:58` |
| `SkyfieldEclipticService.trace` | 1 | `SkyfieldEclipticService.from(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/astronomy/skyfield-ecliptic.service.ts:81` |
| `SkyfieldEclipticService.from(…)` | 1 | `SkyfieldEclipticService.toPoint` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/astronomy/skyfield-ecliptic.service.ts:82` |
| `SkyfieldSiderealTimeService.localDegrees` | 1 | `SkyfieldSiderealTimeService.greenwichMeanHours` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/astronomy/skyfield-sidereal-time.service.ts:46` |
| `SkyfieldSiderealTimeService.startingDegrees` | 1 | `SkyfieldSiderealTimeService.localDegrees` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/astronomy/skyfield-sidereal-time.service.ts:59` |
| `SkyfieldLinesService.formatStroke` | 1 | `SkyfieldColorsService.readColor` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/drawing/skyfield-lines.service.ts:44` |
| `SkyfieldLinesService.from(…)` | 1 | `SkyfieldLinesService.toSkyPoint` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/drawing/skyfield-lines.service.ts:63` |
| `SkyfieldLinesService.map(…)` | 1 | `SkyfieldProjectionService.formatPolyline` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/drawing/skyfield-lines.service.ts:124` |
| `SkyfieldStarsService.formatGlowGroup` | 1 | `SkyfieldStarsService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/drawing/skyfield-stars.service.ts:145` |
| `SkyfieldStarsService.formatStarGroups` | 1 | `SkyfieldStarsService.from(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/drawing/skyfield-stars.service.ts:159` |
| `SkyfieldStarsService.from(…)` | 1 | `SkyfieldStarsService.colorFromIndex` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/drawing/skyfield-stars.service.ts:171` |
| `SkyfieldStarsService.map(…)` | 1 | `SkyfieldStarsService.renderStar` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/drawing/skyfield-stars.service.ts:187` |
| `SkyfieldStarsService.filter(…)` | 1 | `SkyfieldStarsService.isRendered` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/drawing/skyfield-stars.service.ts:188` |
| `SkyfieldViewService.debugViewport` | 1 | `SkyfieldViewService.formatDebugOverlay` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/drawing/skyfield-view.service.ts:43` |
| `SkyfieldViewService.formatDebugOverlay` | 1 | `SkyfieldViewService.formatRing` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/drawing/skyfield-view.service.ts:63` |
| `SkyfieldViewService.buildViewport` | 1 | `SkyfieldViewService.debugViewport` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/drawing/skyfield-view.service.ts:118` |
| `SkyfieldInputService.color` | 1 | `SkyfieldInputService.transform(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/options/skyfield-input.service.ts:37` |
| `SkyfieldInputService.transform(…)` | 1 | `SkyfieldColorsService.readColor` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/options/skyfield-input.service.ts:42` |
| `SkyfieldInputService.map(…)` | 1 | `SkyfieldInputService.toSlug` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/options/skyfield-input.service.ts:66` |
| `SkyfieldInputService.parse` | 1 | `SkyfieldInputService.createInputSchema` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/options/skyfield-input.service.ts:114` |
| `SkyfieldInputService.selectConstellationSegments` | 1 | `SkyfieldInputService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/options/skyfield-input.service.ts:129` |
| `SkyfieldInputService.filter(…)` | 1 | `SkyfieldInputService.toSlug` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/options/skyfield-input.service.ts:136` |
| `SkyfieldInputService.snap` | 1 | `SkyfieldInputService.bucket` | `projects/caelundas/caelundas-api/src/modules/skyfield/modules/options/skyfield-input.service.ts:146` |
| `SkyfieldService.flatMap(…)` | 1 | `SkyfieldService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.service.ts:122` |
| `SkyfieldResolver.skyfield` | 1 | `SkyfieldService.build` | `projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.resolver.ts:21` |
| `ViewsService.resolveGroup` | 1 | `ViewsService.resolveRule` | `projects/caelundas/caelundas-api/src/modules/views/views.service.ts:36` |
| `ViewsService.resolve` | 1 | `ViewsService.resolveGroup` | `projects/caelundas/caelundas-api/src/modules/views/views.service.ts:118` |
| `ViewsResolver.views` | 1 | `ViewsResolver.resolveViews` | `projects/caelundas/caelundas-api/src/modules/views/views.resolver.ts:56` |

</details>
<!-- callidescope:end -->
