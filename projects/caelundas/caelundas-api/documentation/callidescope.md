<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/caelundas/caelundas-api`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 729 |
| Files | 169 |
| Calls traced | 613 |
| Call stacks | 29 |
| Deepest stack | 12 |
| Stacks through recursion | 1 |
| Unfollowable calls | 4 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumDepth` | 17 |
| `maximumBreadth` | none |

### Call stacks (depth)

**1. `MetricsResolver.eventMetrics`** — depth ≥ 12 · decorated-method

```text
🚀 MetricsResolver.eventMetrics(input: EventMetricsInputEntity): Promise<EventMetricsResultEntity> [projects/caelundas/caelundas-api/src/modules/metrics/metrics.resolver.ts:49]
   ↳ The metrics over the whole set and each group.
  └─> MetricsService.findMetrics(input: EventMetricsInputEntity): Promise<EventMetricsResultEntity> [projects/caelundas/caelundas-api/src/modules/metrics/metrics.service.ts:236]
     ↳ The metrics over every matching event and over each group of the tree.
    └─> MetricsService.measure(request: EventMetricsQueryRequest, zone: null | string): Promise<MeasuredRows> [projects/caelundas/caelundas-api/src/modules/metrics/metrics.service.ts:120]
       ↳ Measures the whole set and every level: with the facts in one statement, else with a statement each over the rollups or…
      └─> MetricsService.map(…)(_: EventGroupLevel, level: number): Promise<EventMetricsRow[]> [projects/caelundas/caelundas-api/src/modules/metrics/metrics.service.ts:147]
        └─> MetricsService.readRows(…): Promise<EventMetricsRow[]> [projects/caelundas/caelundas-api/src/modules/metrics/metrics.service.ts:190]
           ↳ Runs one metrics statement, over the rollups where they answer it and over the events where not, and reads each row's…
          └─> EventMetricsQueryService.compile(request: EventMetricsQueryRequest): CompiledEventMetricsQuery [projects/caelundas/caelundas-api/src/modules/metrics/modules/query-building/event-metrics-query.service.ts:260]
             ↳ Compiles the statement for one level, or for the whole set when the request names none.
            └─> FilteringService.compile(…): CompiledEventFilter | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:161]
               ↳ Compiles the filter tree to boolean SQL after `offset`, reading tags from `tagsMatching` if given.
              └─> FilteringService.compileGroup(group: EventFilterGroup, parameters: EventFilterParameters): null | string [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:50]
                 ↳ Joins a group's compiled parts under its combinator; `null` when empty.
                └─> FilteringService.compileRule(rule: EventFilterRule, parameters: EventFilterParameters): null | string [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:82]
                   ↳ Compiles one rule by its field, flipping it when the rule is negated.
                  └─> EventFilterNumbersService.compileTagNumberRule(…): string | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:115]
                     ↳ Compiles a numeric rule on a number-named tag root: events with a tag beneath it meeting the comparison; `neq` and…
                    └─> EventFilterNumbersService.compileNumberCondition(…): NumberCondition | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:67]
                       ↳ Compiles a numeric comparison over a SQL expression. Answers `null` for unusable operands.
                      └─> EventFilterNumbersService.isRangeOperator(operator: string): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:162]
                         ↳ Whether an operator compares a number with a range of two.
```

**2. `EventsResolver.eventGroups`** — depth ≥ 11 · decorated-method

```text
🚀 EventsResolver.eventGroups(query: EventsArguments): Promise<EventGroupNodeEntity[]> [projects/caelundas/caelundas-api/src/modules/events/events.resolver.ts:64]
   ↳ The groups the events fall in, in order.
  └─> EventsService.findGroups(…): Promise<GroupNode[]> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:148]
     ↳ The groups the events in a period fall in, as a tree a level each, with every level ordered by the sort; each group…
    └─> EventsService.orderGroups(…): Promise<GroupNode[]> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:192]
       ↳ The groups the events fall in, as a tree a level each, every level ordered by the sort; each group counts its distinct…
      └─> GroupingService.tree(…): GroupNode[] [projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:147]
         ↳ The events grouped into a tree, a level each, in default order.
        └─> buildGroupTree(…): GroupNode[] [projects/caelundas/caelundas-api/src/modules/grouping/grouping-tree.utilities.ts:27]
           ↳ Groups events into a tree, a level each; an event falls in every group it has a key for, and the groups of a level are…
          └─> splitParent(parent: GroupNode, context: GroupLevelContext): GroupNode[] [projects/caelundas/caelundas-api/src/modules/grouping/grouping-tree.utilities.ts:147]
             ↳ One parent's events split into the groups of a level, in default order.
            └─> map(…)(bucket: GroupBucket): GroupNode [projects/caelundas/caelundas-api/src/modules/grouping/grouping-tree.utilities.ts:170]
              └─> toNode(parent: GroupNode, bucket: GroupBucket, context: GroupLevelContext): GroupNode [projects/caelundas/caelundas-api/src/modules/grouping/grouping-tree.utilities.ts:179]
                 ↳ A bucket as a group of the parent, named and ranked by its key.
                └─> labelGroup(…): string [projects/caelundas/caelundas-api/src/modules/grouping/grouping-tree.utilities.ts:100]
                   ↳ A group's heading: its "No ..." name, a tag's label, or a derived key as the web writes it.
                  └─> formatDerivedKey(field: string, key: string): string [projects/caelundas/caelundas-api/src/modules/grouping/grouping-labels.utilities.ts:13]
                     ↳ Writes a derived group key as the web's heading reads it, such as "Q1 2026" or "3 PM", so name order matches what is…
                    └─> writeDay(day: string, options: Intl.DateTimeFormatOptions): string [projects/caelundas/caelundas-api/src/modules/grouping/grouping-labels.utilities.ts:54]
                       ↳ Writes a `YYYY-MM-DD` day, read as noon UTC so any zone gives that day.
```

**3. `EventsResolver.eventPage`** — depth ≥ 10 · decorated-method

```text
🚀 EventsResolver.eventPage(query: EventPageArguments): Promise<EventPageEntity> [projects/caelundas/caelundas-api/src/modules/events/events.resolver.ts:91]
   ↳ One page of the list, counting its top-level rows.
  └─> EventsService.orderGroups(…): Promise<GroupNode[]> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:192]
     ↳ The groups the events fall in, as a tree a level each, every level ordered by the sort; each group counts its distinct…
    └─> GroupingService.tree(…): GroupNode[] [projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:147]
       ↳ The events grouped into a tree, a level each, in default order.
      └─> buildGroupTree(…): GroupNode[] [projects/caelundas/caelundas-api/src/modules/grouping/grouping-tree.utilities.ts:27]
         ↳ Groups events into a tree, a level each; an event falls in every group it has a key for, and the groups of a level are…
        └─> splitParent(parent: GroupNode, context: GroupLevelContext): GroupNode[] [projects/caelundas/caelundas-api/src/modules/grouping/grouping-tree.utilities.ts:147]
           ↳ One parent's events split into the groups of a level, in default order.
          └─> map(…)(bucket: GroupBucket): GroupNode [projects/caelundas/caelundas-api/src/modules/grouping/grouping-tree.utilities.ts:170]
            └─> toNode(parent: GroupNode, bucket: GroupBucket, context: GroupLevelContext): GroupNode [projects/caelundas/caelundas-api/src/modules/grouping/grouping-tree.utilities.ts:179]
               ↳ A bucket as a group of the parent, named and ranked by its key.
              └─> labelGroup(…): string [projects/caelundas/caelundas-api/src/modules/grouping/grouping-tree.utilities.ts:100]
                 ↳ A group's heading: its "No ..." name, a tag's label, or a derived key as the web writes it.
                └─> formatDerivedKey(field: string, key: string): string [projects/caelundas/caelundas-api/src/modules/grouping/grouping-labels.utilities.ts:13]
                   ↳ Writes a derived group key as the web's heading reads it, such as "Q1 2026" or "3 PM", so name order matches what is…
                  └─> writeDay(day: string, options: Intl.DateTimeFormatOptions): string [projects/caelundas/caelundas-api/src/modules/grouping/grouping-labels.utilities.ts:54]
                     ↳ Writes a `YYYY-MM-DD` day, read as noon UTC so any zone gives that day.
```

<details>
<summary>26 more call stacks</summary>

**4. `MetricsResolver.eventMetricCatalog`** — depth ≥ 10 · decorated-method

```text
🚀 MetricsResolver.eventMetricCatalog(): Promise<EventMetricCatalogEntity> [projects/caelundas/caelundas-api/src/modules/metrics/metrics.resolver.ts:37]
   ↳ The measures and the metrics a metrics query may name.
  └─> MeasuresService.describe(): Promise<EventMetricCatalogEntity> [projects/caelundas/caelundas-api/src/modules/measures/measures.service.ts:78]
     ↳ The catalog as the GraphQL query answers it.
    └─> MeasuresService.getCatalog(): Promise<MetricCatalog> [projects/caelundas/caelundas-api/src/modules/measures/measures.service.ts:86]
       ↳ The catalog, loaded on first use and kept; a load that failed is tried again on the next call.
      └─> MeasuresService.load(): Promise<MetricCatalog> [projects/caelundas/caelundas-api/src/modules/measures/measures.service.ts:47]
         ↳ Reads the measures, metrics and expression trees, and builds the catalog.
        └─> buildCatalog(rows: MetricCatalogRows): MetricCatalog [projects/caelundas/caelundas-api/src/modules/measures/measures.utilities.ts:43]
           ↳ Builds the catalog from the table rows and the code registry.
          └─> buildMetrics(…): Map<string, CatalogMetric> [projects/caelundas/caelundas-api/src/modules/measures/measures.utilities.ts:234]
             ↳ Every metric of the rows, each with the tree its `expression_id` roots, its derived parts not yet set.
            └─> buildNode(row: ExpressionRow, context: ExpressionContext): ExpressionNode (cycle) [projects/caelundas/caelundas-api/src/modules/measures/measures.utilities.ts:269]
               ↳ One node of a tree and everything beneath it.
              └─> buildOperator(row: ExpressionRow, context: ExpressionContext): ExpressionNode (cycle) [projects/caelundas/caelundas-api/src/modules/measures/measures.utilities.ts:291]
                 ↳ An operator node and its operands, checked to be as many as it takes.
                └─> map(…)(child: ExpressionRow): ExpressionNode (cycle) [projects/caelundas/caelundas-api/src/modules/measures/measures.utilities.ts:299]
                  └─> lookup(slugs: ReadonlyMap<string, string>, id: null | string): string [projects/caelundas/caelundas-api/src/modules/measures/measures.utilities.ts:397]
                     ↳ The slug an id stands for, or a throw when no row has the id.
```

**5. `SkyfieldResolver.skyfield`** — depth 10 · decorated-method

```text
🚀 SkyfieldResolver.skyfield(input: SkyfieldInput): SkyfieldEntity [projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.resolver.ts:24]
   ↳ The skyfield for a place and a window size.
  └─> SkyfieldService.build(input: SkyfieldInput): SkyfieldEntity [projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.service.ts:30]
     ↳ Builds the skyfield for a query.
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

**6. `ViewsResolver.defaultView`** — depth ≥ 10 · decorated-method

```text
🚀 ViewsResolver.defaultView(): Promise<null | ViewEntity> [projects/caelundas/caelundas-api/src/modules/views/views.resolver.ts:43]
   ↳ The view the calendar opens on.
  └─> ViewsResolver.defaultPreset(): Promise<null | PresetEntity> [projects/caelundas/caelundas-api/src/modules/views/views.resolver.ts:28]
     ↳ The preset the calendar opens on.
    └─> ViewsResolver.presets(): Promise<PresetEntity[]> [projects/caelundas/caelundas-api/src/modules/views/views.resolver.ts:56]
       ↳ The named presets.
      └─> EventsService.findFacets(…): Promise<EventFacetEntity[]> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:124]
         ↳ Every tag root and its tags, counting events in the period and filter.
        └─> FilteringService.compile(…): CompiledEventFilter | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:161]
           ↳ Compiles the filter tree to boolean SQL after `offset`, reading tags from `tagsMatching` if given.
          └─> FilteringService.compileGroup(group: EventFilterGroup, parameters: EventFilterParameters): null | string [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:50]
             ↳ Joins a group's compiled parts under its combinator; `null` when empty.
            └─> FilteringService.compileRule(rule: EventFilterRule, parameters: EventFilterParameters): null | string [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:82]
               ↳ Compiles one rule by its field, flipping it when the rule is negated.
              └─> EventFilterNumbersService.compileTagNumberRule(…): string | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:115]
                 ↳ Compiles a numeric rule on a number-named tag root: events with a tag beneath it meeting the comparison; `neq` and…
                └─> EventFilterNumbersService.compileNumberCondition(…): NumberCondition | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:67]
                   ↳ Compiles a numeric comparison over a SQL expression. Answers `null` for unusable operands.
                  └─> EventFilterNumbersService.isRangeOperator(operator: string): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:162]
                     ↳ Whether an operator compares a number with a range of two.
```

**7. `EventsResolver.events`** — depth ≥ 9 · decorated-method

```text
🚀 EventsResolver.events(query: EventsArguments): Promise<CalendarEventEntity[]> [projects/caelundas/caelundas-api/src/modules/events/events.resolver.ts:139]
   ↳ The events that overlap a period and meet a filter, with what is selected.
  └─> EventsService.orderEvents(…): Promise<CalendarEventEntity[]> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:173]
     ↳ The events ordered by the sort, ties in the order they came in; the tag ranks are read only for a sort by a tag.
    └─> EventsService.findFacets(…): Promise<EventFacetEntity[]> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:124]
       ↳ Every tag root and its tags, counting events in the period and filter.
      └─> FilteringService.compile(…): CompiledEventFilter | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:161]
         ↳ Compiles the filter tree to boolean SQL after `offset`, reading tags from `tagsMatching` if given.
        └─> FilteringService.compileGroup(group: EventFilterGroup, parameters: EventFilterParameters): null | string [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:50]
           ↳ Joins a group's compiled parts under its combinator; `null` when empty.
          └─> FilteringService.compileRule(rule: EventFilterRule, parameters: EventFilterParameters): null | string [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:82]
             ↳ Compiles one rule by its field, flipping it when the rule is negated.
            └─> EventFilterNumbersService.compileTagNumberRule(…): string | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:115]
               ↳ Compiles a numeric rule on a number-named tag root: events with a tag beneath it meeting the comparison; `neq` and…
              └─> EventFilterNumbersService.compileNumberCondition(…): NumberCondition | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:67]
                 ↳ Compiles a numeric comparison over a SQL expression. Answers `null` for unusable operands.
                └─> EventFilterNumbersService.isRangeOperator(operator: string): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:162]
                   ↳ Whether an operator compares a number with a range of two.
```

**8. `NightSkyResolver.nightSky`** — depth 9 · decorated-method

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

**9. `ViewsResolver.defaultPreset`** — depth ≥ 9 · decorated-method

```text
🚀 ViewsResolver.defaultPreset(): Promise<null | PresetEntity> [projects/caelundas/caelundas-api/src/modules/views/views.resolver.ts:28]
   ↳ The preset the calendar opens on.
  └─> ViewsResolver.presets(): Promise<PresetEntity[]> [projects/caelundas/caelundas-api/src/modules/views/views.resolver.ts:56]
     ↳ The named presets.
    └─> EventsService.findFacets(…): Promise<EventFacetEntity[]> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:124]
       ↳ Every tag root and its tags, counting events in the period and filter.
      └─> FilteringService.compile(…): CompiledEventFilter | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:161]
         ↳ Compiles the filter tree to boolean SQL after `offset`, reading tags from `tagsMatching` if given.
        └─> FilteringService.compileGroup(group: EventFilterGroup, parameters: EventFilterParameters): null | string [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:50]
           ↳ Joins a group's compiled parts under its combinator; `null` when empty.
          └─> FilteringService.compileRule(rule: EventFilterRule, parameters: EventFilterParameters): null | string [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:82]
             ↳ Compiles one rule by its field, flipping it when the rule is negated.
            └─> EventFilterNumbersService.compileTagNumberRule(…): string | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:115]
               ↳ Compiles a numeric rule on a number-named tag root: events with a tag beneath it meeting the comparison; `neq` and…
              └─> EventFilterNumbersService.compileNumberCondition(…): NumberCondition | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:67]
                 ↳ Compiles a numeric comparison over a SQL expression. Answers `null` for unusable operands.
                └─> EventFilterNumbersService.isRangeOperator(operator: string): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:162]
                   ↳ Whether an operator compares a number with a range of two.
```

**10. `ViewsResolver.views`** — depth ≥ 9 · decorated-method

```text
🚀 ViewsResolver.views(): Promise<ViewEntity[]> [projects/caelundas/caelundas-api/src/modules/views/views.resolver.ts:68]
   ↳ The saved named queries.
  └─> ViewsResolver.presets(): Promise<PresetEntity[]> [projects/caelundas/caelundas-api/src/modules/views/views.resolver.ts:56]
     ↳ The named presets.
    └─> EventsService.findFacets(…): Promise<EventFacetEntity[]> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:124]
       ↳ Every tag root and its tags, counting events in the period and filter.
      └─> FilteringService.compile(…): CompiledEventFilter | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:161]
         ↳ Compiles the filter tree to boolean SQL after `offset`, reading tags from `tagsMatching` if given.
        └─> FilteringService.compileGroup(group: EventFilterGroup, parameters: EventFilterParameters): null | string [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:50]
           ↳ Joins a group's compiled parts under its combinator; `null` when empty.
          └─> FilteringService.compileRule(rule: EventFilterRule, parameters: EventFilterParameters): null | string [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:82]
             ↳ Compiles one rule by its field, flipping it when the rule is negated.
            └─> EventFilterNumbersService.compileTagNumberRule(…): string | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:115]
               ↳ Compiles a numeric rule on a number-named tag root: events with a tag beneath it meeting the comparison; `neq` and…
              └─> EventFilterNumbersService.compileNumberCondition(…): NumberCondition | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:67]
                 ↳ Compiles a numeric comparison over a SQL expression. Answers `null` for unusable operands.
                └─> EventFilterNumbersService.isRangeOperator(operator: string): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:162]
                   ↳ Whether an operator compares a number with a range of two.
```

**11. `EventsResolver.facets`** — depth ≥ 8 · decorated-method

```text
🚀 EventsResolver.facets(…): Promise<EventFacetEntity[]> [projects/caelundas/caelundas-api/src/modules/events/events.resolver.ts:171]
   ↳ The tag facets, counted over a period.
  └─> EventsService.findFacets(…): Promise<EventFacetEntity[]> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:124]
     ↳ Every tag root and its tags, counting events in the period and filter.
    └─> FilteringService.compile(…): CompiledEventFilter | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:161]
       ↳ Compiles the filter tree to boolean SQL after `offset`, reading tags from `tagsMatching` if given.
      └─> FilteringService.compileGroup(group: EventFilterGroup, parameters: EventFilterParameters): null | string [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:50]
         ↳ Joins a group's compiled parts under its combinator; `null` when empty.
        └─> FilteringService.compileRule(rule: EventFilterRule, parameters: EventFilterParameters): null | string [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:82]
           ↳ Compiles one rule by its field, flipping it when the rule is negated.
          └─> EventFilterNumbersService.compileTagNumberRule(…): string | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:115]
             ↳ Compiles a numeric rule on a number-named tag root: events with a tag beneath it meeting the comparison; `neq` and…
            └─> EventFilterNumbersService.compileNumberCondition(…): NumberCondition | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:67]
               ↳ Compiles a numeric comparison over a SQL expression. Answers `null` for unusable operands.
              └─> EventFilterNumbersService.isRangeOperator(operator: string): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:162]
                 ↳ Whether an operator compares a number with a range of two.
```

**12. `ViewsResolver.presets`** — depth ≥ 8 · decorated-method

```text
🚀 ViewsResolver.presets(): Promise<PresetEntity[]> [projects/caelundas/caelundas-api/src/modules/views/views.resolver.ts:56]
   ↳ The named presets.
  └─> EventsService.findFacets(…): Promise<EventFacetEntity[]> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:124]
     ↳ Every tag root and its tags, counting events in the period and filter.
    └─> FilteringService.compile(…): CompiledEventFilter | null [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:161]
       ↳ Compiles the filter tree to boolean SQL after `offset`, reading tags from `tagsMatching` if given.
      └─> FilteringService.compileGroup(group: EventFilterGroup, parameters: EventFilterParameters): null | string [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:50]
         ↳ Joins a group's compiled parts under its combinator; `null` when empty.
        └─> FilteringService.compileRule(rule: EventFilterRule, parameters: EventFilterParameters): null | string [projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:82]
           ↳ Compiles one rule by its field, flipping it when the rule is negated.
          └─> EventFilterNumbersService.compileTagNumberRule(…): string | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:115]
             ↳ Compiles a numeric rule on a number-named tag root: events with a tag beneath it meeting the comparison; `neq` and…
            └─> EventFilterNumbersService.compileNumberCondition(…): NumberCondition | null [projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:67]
               ↳ Compiles a numeric comparison over a SQL expression. Answers `null` for unusable operands.
              └─> EventFilterNumbersService.isRangeOperator(operator: string): boolean [projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:162]
                 ↳ Whether an operator compares a number with a range of two.
```

**13. `EventsResolver.dataset`** — depth ≥ 5 · decorated-method

```text
🚀 EventsResolver.dataset(): Promise<EventsDatasetEntity | null> [projects/caelundas/caelundas-api/src/modules/events/events.resolver.ts:51]
   ↳ The span and zone of the whole dataset.
  └─> EventsService.describeDataset(): Promise<EventsDatasetEntity | null> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:69]
     ↳ The span and zone of the whole dataset, or null when it holds no event.
    └─> EventsService.select(…): Promise<Row[]> [projects/caelundas/caelundas-api/src/modules/events/events.service.ts:223]
       ↳ Runs one statement and parses each row with `schema`, failing on unexpected shapes.
      └─> selectRows(…): Promise<Row[]> [projects/caelundas/caelundas-db/src/modules/database/database.utilities.ts:52]
         ↳ Runs one statement and parses each row with its schema, failing on unexpected shapes.
        └─> map(…)(row: unknown): Row [projects/caelundas/caelundas-db/src/modules/database/database.utilities.ts:58]
```

**14. `LayoutsResolver.windows`** — depth 5 · decorated-method

```text
🚀 LayoutsResolver.windows(args: WindowsArguments): WindowsEntity [projects/caelundas/caelundas-api/src/modules/layouts/layouts.resolver.ts:24]
   ↳ The days a layout shows and the period to read events for.
  └─> LayoutsService.findWindows(args: WindowsArguments): Windows [projects/caelundas/caelundas-api/src/modules/layouts/layouts.service.ts:33]
     ↳ The days a calendar layout or a timeline scale shows around a day, and the period of events to read for them.
    └─> WindowsService.getWindows(…): Windows [projects/caelundas/caelundas-api/src/modules/layouts/modules/windows/windows.service.ts:145]
       ↳ The days a view shows, and the period read for them, with a day's buffer either side.
      └─> WindowsService.getTimelineDays(scale: TimelineScale, anchor: Date): Period [projects/caelundas/caelundas-api/src/modules/layouts/modules/windows/windows.service.ts:29]
         ↳ The timeline axis span at a scale, with quarters widened to whole weeks.
        └─> WindowsService.startOfDay(anchor: Date): Date [projects/caelundas/caelundas-api/src/modules/layouts/modules/windows/windows.service.ts:131]
           ↳ The UTC midnight that starts the day an instant falls on.
```

**15. `FilterableService.facets`** — depth ≥ 5 · orphan-root

```text
🚀 FilterableService.facets(rows: readonly FacetRow[]): Facet[] [projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:68]
   ↳ The filter facets: the tag roots the flag offers, with the tags beneath them.
  └─> TagsService.offer(…): Facet[] [projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:166]
     ↳ The facets of one operation: each tag root a row offers, with the tags one step beneath it that a row offers, Element,…
    └─> TagsService.toSorted(…)(…): number [projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:190]
      └─> TagsService.toRankedLevels(rankPath: string): RankedName[] [projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:147]
         ↳ Each level of a rank path beneath the root, with its place among its siblings, so siblings sort as intended.
        └─> TagsService.map(…)(level: string): { name: string; rank: number; } [projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:151]
```

**16. `GroupableService.defaultFacets`** — depth ≥ 5 · orphan-root

```text
🚀 GroupableService.defaultFacets(rows: readonly FacetRow[]): Facet[] [projects/caelundas/caelundas-api/src/modules/grouping/modules/groupable/groupable.service.ts:43]
   ↳ The facets an event is grouped by when no level is picked.
  └─> TagsService.offer(…): Facet[] [projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:166]
     ↳ The facets of one operation: each tag root a row offers, with the tags one step beneath it that a row offers, Element,…
    └─> TagsService.toSorted(…)(…): number [projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:190]
      └─> TagsService.toRankedLevels(rankPath: string): RankedName[] [projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:147]
         ↳ Each level of a rank path beneath the root, with its place among its siblings, so siblings sort as intended.
        └─> TagsService.map(…)(level: string): { name: string; rank: number; } [projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:151]
```

**17. `GroupableService.facets`** — depth ≥ 5 · orphan-root

```text
🚀 GroupableService.facets(rows: readonly FacetRow[]): Facet[] [projects/caelundas/caelundas-api/src/modules/grouping/modules/groupable/groupable.service.ts:54]
   ↳ The group facets: the tag roots the flag offers, with the tags beneath them.
  └─> TagsService.offer(…): Facet[] [projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:166]
     ↳ The facets of one operation: each tag root a row offers, with the tags one step beneath it that a row offers, Element,…
    └─> TagsService.toSorted(…)(…): number [projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:190]
      └─> TagsService.toRankedLevels(rankPath: string): RankedName[] [projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:147]
         ↳ Each level of a rank path beneath the root, with its place among its siblings, so siblings sort as intended.
        └─> TagsService.map(…)(level: string): { name: string; rank: number; } [projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:151]
```

**18. `SelectingService.facets`** — depth ≥ 5 · orphan-root

```text
🚀 SelectingService.facets(rows: readonly FacetRow[]): Facet[] [projects/caelundas/caelundas-api/src/modules/selecting/selecting.service.ts:103]
   ↳ The select facets: the tag roots the flag offers, with the tags beneath them.
  └─> TagsService.offer(…): Facet[] [projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:166]
     ↳ The facets of one operation: each tag root a row offers, with the tags one step beneath it that a row offers, Element,…
    └─> TagsService.toSorted(…)(…): number [projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:190]
      └─> TagsService.toRankedLevels(rankPath: string): RankedName[] [projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:147]
         ↳ Each level of a rank path beneath the root, with its place among its siblings, so siblings sort as intended.
        └─> TagsService.map(…)(level: string): { name: string; rank: number; } [projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:151]
```

**19. `SortingService.facets`** — depth ≥ 5 · orphan-root

```text
🚀 SortingService.facets(rows: readonly FacetRow[]): Facet[] [projects/caelundas/caelundas-api/src/modules/sorting/sorting.service.ts:47]
   ↳ The sort facets: the tag roots the flag offers, with the tags beneath them.
  └─> TagsService.offer(…): Facet[] [projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:166]
     ↳ The facets of one operation: each tag root a row offers, with the tags one step beneath it that a row offers, Element,…
    └─> TagsService.toSorted(…)(…): number [projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:190]
      └─> TagsService.toRankedLevels(rankPath: string): RankedName[] [projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:147]
         ↳ Each level of a rank path beneath the root, with its place among its siblings, so siblings sort as intended.
        └─> TagsService.map(…)(level: string): { name: string; rank: number; } [projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:151]
```

**20. `compare`** — depth ≥ 4 · orphan-root

```text
🚀 compare(left: GroupNode, right: GroupNode): number [projects/caelundas/caelundas-api/src/modules/sorting/sorting.utilities.ts:78]
  └─> compareGroups(…): number [projects/caelundas/caelundas-api/src/modules/sorting/sorting.utilities.ts:137]
     ↳ How two groups order under one level.
    └─> placeGroup(node: GroupNode, prefix: string | undefined, ranks: TagRanks): number [projects/caelundas/caelundas-api/src/modules/sorting/sorting.utilities.ts:189]
       ↳ Where a group falls by a tag: the lowest place of any tag its events carry beneath it.
      └─> placeTags(…): number [projects/caelundas/caelundas-api/src/modules/sorting/sorting.utilities.ts:202]
         ↳ Where tags fall by a sort's tag: the lowest place of any beneath it, or past every one, so untagged ones come last…
```

**21. `NightSkyService.onModuleInit`** — depth 3 · lifecycle

```text
🚀 NightSkyService.onModuleInit(): Promise<void> [projects/caelundas/caelundas-api/src/modules/night-sky/night-sky.service.ts:111]
   ↳ Reads the stars and constellation figures from the database, and sorts the stars brightest first, which is the order…
  └─> NightSkyService.flatMap(…)(…): { from: [number, number]; name: string; to: [number, number]; zodiac: boolean; }[] [projects/caelundas/caelundas-api/src/modules/night-sky/night-sky.service.ts:120]
    └─> NightSkyService.flatMap(…)(…): { from: [number, number]; name: string; to: [number, number]; zodiac: boolean; }[] [projects/caelundas/caelundas-api/src/modules/night-sky/night-sky.service.ts:121]
```

**22. `EventMetricsQueryService.resolve`** — depth 3 · orphan-root

```text
🚀 EventMetricsQueryService.resolve(measure: CatalogMeasure): string [projects/caelundas/caelundas-api/src/modules/metrics/modules/query-building/event-metrics-query.service.ts:153]
  └─> compileEventAggregate(measure: CatalogMeasure, alias: string, tagRoot?: string): string [projects/caelundas/caelundas-api/src/modules/measures/modules/registry/event-metrics-measures.utilities.ts:31]
     ↳ The aggregate of a measure over the event rows `alias` names; `tagRoot` limits the tags counted.
    └─> replaceAll(…)(): string [projects/caelundas/caelundas-api/src/modules/measures/modules/registry/event-metrics-measures.utilities.ts:50]
```

**23. `HealthResolver.health`** — depth 2 · decorated-method

```text
🚀 HealthResolver.health(): boolean [projects/caelundas/caelundas-api/src/modules/health/health.resolver.ts:22]
   ↳ Health check query.
  └─> HealthService.isHealthy(): boolean [projects/caelundas/caelundas-api/src/modules/health/health.service.ts:23]
     ↳ Returns true if the service is operational.
```

**24. `transform(…)`** — depth 2 · orphan-root

```text
🚀 transform(…)(origins: string): string[] [projects/caelundas/caelundas-api/src/caelundas-api.constants.ts:11]
  └─> filter(…)(origin: string): boolean [projects/caelundas/caelundas-api/src/caelundas-api.constants.ts:15]
```

**25. `duration`** — depth 2 · orphan-root

```text
🚀 duration(): number [projects/caelundas/caelundas-api/src/modules/sorting/sorting.utilities.ts:174]
  └─> reduce(…)(sum: number, event: CalendarEventEntity): number [projects/caelundas/caelundas-api/src/modules/sorting/sorting.utilities.ts:175]
```

**26. `end`** — depth 2 · orphan-root

```text
🚀 end(): number [projects/caelundas/caelundas-api/src/modules/sorting/sorting.utilities.ts:176]
  └─> reduce(…)(least: number, event: CalendarEventEntity): number [projects/caelundas/caelundas-api/src/modules/sorting/sorting.utilities.ts:178]
```

**27. `compareGroups`** — depth 2 · orphan-root

```text
🚀 compareGroups(left: EventMetricGroupEntity, right: EventMetricGroupEntity): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/tree/event-metrics-tree.utilities.ts:134]
   ↳ Orders two groups by their ranks, the group with no rank last.
  └─> compareRanks(left: string, right: string): number [projects/caelundas/caelundas-api/src/modules/metrics/modules/tree/event-metrics-tree.utilities.ts:151]
     ↳ Orders ranks a name at a time with digits as numbers, parents before children.
```

**28. `anyOf`** — depth 2 · orphan-root

```text
🚀 anyOf(root: string, paths: readonly string[]): PresetRule[] [projects/caelundas/caelundas-api/src/modules/views/views.utilities.ts:10]
   ↳ The listed paths of a root as alternatives, one rule each for an "or" group to join, since the paths of one rule on…
  └─> map(…)(path: string): PresetRule [projects/caelundas/caelundas-api/src/modules/views/views.utilities.ts:11]
```

**29. `bootstrap`** — depth 2 · orphan-root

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
| `EventMetricsFactsService.compile` | 20 | `EventMetricsFactsService.compileLevels`, `EventMetricsFactsService.compilePeriods`, `FilteringService.compile`, `collectMeasures`, `EventMetricsFactsService.compileTagsWhere`, `EventMetricsFactsService.compileDimension`, `EventMetricsFactsService.some(…)`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replace(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/facts/event-metrics-facts.service.ts:378` |
| `EventMetricsQueryService.compile` | 18 | `EventMetricsQueryService.compilePeriods`, `FilteringService.compile`, `EventMetricsQueryService.describeStatement`, `EventMetricsQueryService.compileLevels`, `EventMetricsQueryService.compileMetrics`, `EventMetricsQueryService.replace(…)`, `EventMetricsQueryService.replace(…)`, `EventMetricsQueryService.replace(…)`, `EventMetricsQueryService.replace(…)`, `EventMetricsQueryService.replaceAll(…)`, `EventMetricsQueryService.replaceAll(…)`, `EventMetricsQueryService.replace(…)`, `EventMetricsQueryService.replace(…)`, `EventMetricsQueryService.replace(…)`, `EventMetricsQueryService.replace(…)`, `EventMetricsQueryService.replace(…)`, `EventMetricsQueryService.replace(…)`, `EventMetricsQueryService.replace(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/query-building/event-metrics-query.service.ts:260` |
| `MetricsService.findMetrics` | 13 | `MeasuresService.getCatalog`, `resolveMetrics`, `GroupingService.parse`, `MetricsService.toPeriods`, `FilteringService.parse`, `MetricsService.findZone`, `MetricsService.measure`, `MetricsService.readNames`, `MetricsService.findTimezone`, `buildMetricTree`, `toMetricValues`, `MetricsService.find(…)`, `MetricsService.find(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/metrics.service.ts:236` |

<details>
<summary>250 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `EventsResolver.eventPage` | 12 | `SortingService.sanitize`, `SelectingService.sanitize`, `FilterableService.sanitize`, `GroupableService.sanitize`, `PagingService.sanitize`, `GroupingService.parse`, `EventsService.findEvents`, `FilteringService.parse`, `EventsService.orderEvents`, `EventsService.orderGroups`, `PagingService.apply`, `SelectingService.apply` | `projects/caelundas/caelundas-api/src/modules/events/events.resolver.ts:91` |
| `EventMetricsFactsService.compileAggregates` | 11 | `EventMetricsFactsService.compileMeasures`, `EventMetricsFactsService.filter(…)`, `EventMetricsFactsService.listKeys`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replaceAll(…)`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replace(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/facts/event-metrics-facts.service.ts:65` |
| `EventFilterCalendarFieldsService.compileCalendarRule` | 10 | `EventFilterCalendarFieldsService.compileDateRule`, `EventFilterValuesService.readDateRange`, `EventFilterCalendarFieldsService.compileDurationRule`, `EventFilterValuesService.readTexts`, `EventFilterCalendarFieldsService.compileHourRule`, `EventFilterValuesService.readIntegerRange`, `EventFilterCalendarFieldsService.compileTemporalityRule`, `EventFilterCalendarFieldsService.compileTextRule`, `EventFilterCalendarFieldsService.compileWeekdayRule`, `EventFilterValuesService.readIntegers` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/query-building/event-filter-calendar-fields.service.ts:200` |
| `EventsResolver.events` | 9 | `SortingService.sanitize`, `SelectingService.sanitize`, `FilterableService.sanitize`, `GroupableService.sanitize`, `EventsService.findEvents`, `FilteringService.parse`, `GroupingService.parse`, `SelectingService.apply`, `EventsService.orderEvents` | `projects/caelundas/caelundas-api/src/modules/events/events.resolver.ts:139` |
| `buildCatalog` | 8 | `checkRegistry`, `map(…)`, `buildMetrics`, `groupChildren`, `map(…)`, `map(…)`, `checkReferences`, `deriveMetrics` | `projects/caelundas/caelundas-api/src/modules/measures/measures.utilities.ts:43` |
| `NightSkySvgService.build` | 8 | `NightSkyOptionsService.withDefaults`, `NightSkyViewService.computeGeometry`, `NightSkyStarsService.select`, `NightSkyViewService.computeMotion`, `NightSkyViewService.buildViewport`, `NightSkyLinesService.formatConstellationLines`, `NightSkySvgService.assemble`, `NightSkyEclipticService.formatEcliptic` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/drawing/night-sky-svg.service.ts:102` |
| `TagsService.toFacets` | 7 | `TagsService.collectParents`, `TagsService.rankRoots`, `TagsService.filter(…)`, `TagsService.toFacetRoot`, `TagsService.toRankedLevels`, `TagsService.toFacetValue`, `TagsService.sort(…)` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:227` |
| `FilteringService.compileRule` | 7 | `EventFilterNumbersService.isNumberOperator`, `EventFilterNumbersService.compileTagNumberRule`, `FilteringService.compileTagRule`, `EventFilterValuesService.readTexts`, `EventFilterNumbersService.isCalendarNumberRule`, `EventFilterNumbersService.compileCalendarNumberRule`, `EventFilterCalendarFieldsService.compileCalendarRule` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:82` |
| `EventsService.findEvents` | 7 | `FilteringService.compile`, `GroupingService.compile`, `EventsService.select`, `EventsService.replace(…)`, `EventsService.replace(…)`, `EventsService.toIsoString`, `EventsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:79` |
| `compileEventAggregate` | 7 | `replaceAll(…)`, `replaceAll(…)`, `replaceAll(…)`, `replaceAll(…)`, `replaceAll(…)`, `replaceAll(…)`, `toUnit` | `projects/caelundas/caelundas-api/src/modules/measures/modules/registry/event-metrics-measures.utilities.ts:31` |
| `compileRollupRead` | 7 | `findRollupTarget`, `bindPeriods`, `bind`, `collectMeasures`, `fill`, `compileColumns`, `compileMetricColumns` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/rollups/event-metrics-rollup.utilities.ts:52` |
| `GroupingService.compileGroupLevel` | 6 | `GroupingService.replace(…)`, `GroupingService.filter(…)`, `GroupingService.replace(…)`, `EventFilterParametersService.bind`, `GroupingService.find(…)`, `GroupingService.replace(…)` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:50` |
| `EventsResolver.eventGroups` | 6 | `SortingService.sanitize`, `FilterableService.sanitize`, `GroupableService.sanitize`, `EventsService.findGroups`, `FilteringService.parse`, `GroupingService.parse` | `projects/caelundas/caelundas-api/src/modules/events/events.resolver.ts:64` |
| `MetricsService.measure` | 6 | `MetricsService.compileFacts`, `MetricsService.select`, `toMeasuredRows`, `MetricsService.some(…)`, `MetricsService.readRows`, `MetricsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/metrics.service.ts:120` |
| `TagsService.offer` | 5 | `TagsService.rankRoots`, `TagsService.toSorted(…)`, `TagsService.pair`, `TagsService.toFacetTag`, `TagsService.nestDimensions` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:166` |
| `FilterableService.sanitize` | 5 | `sanitizeFilter`, `FilterableService.findBlocked`, `hasBranchRule`, `splitByBranch`, `FilterableService.findBranches` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:75` |
| `EventsService.findFacets` | 5 | `FilteringService.compile`, `EventsService.select`, `EventsService.replace(…)`, `EventsService.toIsoString`, `TagsService.toFacets` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:124` |
| `describeCatalog` | 5 | `orderMetrics`, `map(…)`, `collectMeasures`, `toUnit`, `map(…)` | `projects/caelundas/caelundas-api/src/modules/measures/measures.utilities.ts:98` |
| `EventFilterNumbersService.compileNumberCondition` | 4 | `EventFilterNumbersService.isRangeOperator`, `EventFilterValuesService.readNumberRange`, `EventFilterValuesService.readSingleNumber`, `EventFilterParametersService.bind` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:67` |
| `EventFilterNumbersService.compileTagNumberRule` | 4 | `EventFilterNumbersService.compileNumberCondition`, `EventFilterParametersService.bind`, `EventFilterNumbersService.replace(…)`, `EventFilterNumbersService.replace(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:115` |
| `SelectingService.sanitize` | 4 | `SelectingService.parseColumns`, `SelectingService.filter(…)`, `SelectingService.map(…)`, `SelectingService.map(…)` | `projects/caelundas/caelundas-api/src/modules/selecting/selecting.service.ts:112` |
| `EventsService.orderEvents` | 4 | `EventsService.some(…)`, `EventsService.findFacets`, `SortingService.orderEvents`, `SortingService.rank` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:173` |
| `EventsService.orderGroups` | 4 | `EventsService.findFacets`, `SortingService.orderGroups`, `GroupingService.tree`, `SortingService.rank` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:192` |
| `WindowsService.getWindows` | 4 | `WindowsService.joinPeriods`, `WindowsService.getTimelineDays`, `WindowsService.getVisibleDays`, `WindowsService.shiftDays` | `projects/caelundas/caelundas-api/src/modules/layouts/modules/windows/windows.service.ts:145` |
| `EventMetricsFactsService.compileLevel` | 4 | `GroupingService.compileSources`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.filter(…)`, `EventMetricsFactsService.replace(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/facts/event-metrics-facts.service.ts:161` |
| `EventMetricsQueryService.compileMetrics` | 4 | `EventMetricsQueryService.some(…)`, `collectMeasures`, `EventFilterParametersService.bind`, `compileMetricColumns` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/query-building/event-metrics-query.service.ts:132` |
| `buildMetricTree` | 4 | `collectGroups`, `collectChildren`, `toMetricValues`, `limit` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/tree/event-metrics-tree.utilities.ts:22` |
| `MetricsService.readRows` | 4 | `compileRollupRead`, `EventMetricsQueryService.compile`, `MetricsService.select`, `MetricsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/metrics.service.ts:190` |
| `NightSkyEclipticService.formatEcliptic` | 4 | `NightSkyProjectionService.splitIntoRuns`, `NightSkyEclipticService.trace`, `NightSkyColorsService.readColor`, `NightSkyEclipticService.map(…)` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/astronomy/night-sky-ecliptic.service.ts:46` |
| `NightSkyLinesService.formatConstellationLines` | 4 | `NightSkyLinesService.filter(…)`, `NightSkyLinesService.map(…)`, `NightSkyLinesService.formatStroke`, `NightSkyLinesService.map(…)` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/drawing/night-sky-lines.service.ts:108` |
| `NightSkyStarsService.renderStar` | 4 | `NightSkyProjectionService.project`, `NightSkyProjectionService.isOnVisibleRing`, `NightSkyStarsService.starRadius`, `NightSkyStarsService.colorBucketOf` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/drawing/night-sky-stars.service.ts:94` |
| `NightSkyOptionsService.withDefaults` | 4 | `NightSkyOptionsService.fillAppearance`, `NightSkyOptionsService.fillView`, `NightSkyOptionsService.fillLineStyle`, `NightSkyOptionsService.fillEcliptic` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/options/night-sky-options.service.ts:109` |
| `NightSkySvgService.assemble` | 4 | `NightSkySvgService.formatSpin`, `NightSkyStarsService.formatGlowGroup`, `NightSkyStarsService.formatStarGroups`, `NightSkyColorsService.formatSkyDefinitions` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/drawing/night-sky-svg.service.ts:53` |
| `splitParent` | 3 | `collect`, `toSorted(…)`, `map(…)` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping-tree.utilities.ts:147` |
| `GroupableService.sanitize` | 3 | `GroupableService.findBlocked`, `keepLevel`, `sanitizeLevels` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/groupable/groupable.service.ts:61` |
| `compareGroups` | 3 | `compareNaturalPaths`, `placeGroup`, `measureGroup` | `projects/caelundas/caelundas-api/src/modules/sorting/sorting.utilities.ts:137` |
| `SortingService.sanitize` | 3 | `SortingService.map(…)`, `SortingService.some(…)`, `SortingService.map(…)` | `projects/caelundas/caelundas-api/src/modules/sorting/sorting.service.ts:85` |
| `EventsResolver.facets` | 3 | `FilterableService.sanitize`, `EventsService.findFacets`, `FilteringService.parse` | `projects/caelundas/caelundas-api/src/modules/events/events.resolver.ts:171` |
| `compileExpression` | 3 | `map(…)`, `replaceAll(…)`, `replaceAll(…)` | `projects/caelundas/caelundas-api/src/modules/measures/modules/registry/event-metrics-measures.utilities.ts:58` |
| `compileRolledMeasure` | 3 | `isRolledMeasure`, `replaceAll(…)`, `replaceAll(…)` | `projects/caelundas/caelundas-api/src/modules/measures/modules/registry/event-metrics-measures.utilities.ts:106` |
| `orderMetrics` | 3 | `flatMap(…)`, `toSorted(…)`, `filter(…)` | `projects/caelundas/caelundas-api/src/modules/measures/measures.utilities.ts:153` |
| `resolveMetrics` | 3 | `map(…)`, `map(…)`, `orderMetrics` | `projects/caelundas/caelundas-api/src/modules/measures/measures.utilities.ts:167` |
| `buildMetrics` | 3 | `map(…)`, `checkSlug`, `buildNode` | `projects/caelundas/caelundas-api/src/modules/measures/measures.utilities.ts:234` |
| `MeasuresService.load` | 3 | `MeasuresService.select`, `buildCatalog`, `flattenExpressionTrees` | `projects/caelundas/caelundas-api/src/modules/measures/measures.service.ts:47` |
| `EventMetricsFactsService.compileDimension` | 3 | `EventMetricsFactsService.flatMap(…)`, `EventMetricsFactsService.replace(…)`, `EventMetricsFactsService.replace(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/facts/event-metrics-facts.service.ts:114` |
| `EventMetricsFactsService.compileSteps` | 3 | `EventMetricsFactsService.replaceAll(…)`, `EventMetricsFactsService.replaceAll(…)`, `EventMetricsFactsService.replaceAll(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/facts/event-metrics-facts.service.ts:280` |
| `EventMetricsFactsService.compileTagsWhere` | 3 | `EventMetricsFactsService.some(…)`, `EventFilterParametersService.bind`, `EventMetricsFactsService.replaceAll(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/facts/event-metrics-facts.service.ts:302` |
| `EventMetricsQueryService.compileColumns` | 3 | `collectMeasures`, `listEventColumns`, `EventMetricsQueryService.flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/query-building/event-metrics-query.service.ts:58` |
| `findRollupTarget` | 3 | `describeChildren`, `describeTag`, `describeCalendar` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/rollups/event-metrics-rollup.utilities.ts:100` |
| `MetricsService.findZone` | 3 | `isRollupRequest`, `compileRollupGuard`, `MetricsService.select` | `projects/caelundas/caelundas-api/src/modules/metrics/metrics.service.ts:103` |
| `MetricsResolver.eventMetrics` | 3 | `FilterableService.sanitize`, `GroupableService.sanitize`, `MetricsService.findMetrics` | `projects/caelundas/caelundas-api/src/modules/metrics/metrics.resolver.ts:49` |
| `NightSkyProjectionService.splitIntoRuns` | 3 | `NightSkyProjectionService.project`, `NightSkyProjectionService.isOnVisibleRing`, `NightSkyProjectionService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/astronomy/night-sky-projection.service.ts:74` |
| `NightSkyStarsService.select` | 3 | `NightSkyStarsService.filter(…)`, `NightSkyStarsService.filter(…)`, `NightSkyStarsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/drawing/night-sky-stars.service.ts:179` |
| `NightSkyInputService.createInputSchema` | 3 | `NightSkyInputService.color`, `NightSkyInputService.transform(…)`, `NightSkyInputService.default(…)` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/options/night-sky-input.service.ts:49` |
| `NightSkyService.draw` | 3 | `NightSkySvgService.build`, `NightSkyInputService.selectConstellationSegments`, `NightSkySiderealTimeService.startingDegrees` | `projects/caelundas/caelundas-api/src/modules/night-sky/night-sky.service.ts:49` |
| `NightSkyService.build` | 3 | `NightSkyInputService.snap`, `NightSkyInputService.parse`, `NightSkyService.draw` | `projects/caelundas/caelundas-api/src/modules/night-sky/night-sky.service.ts:84` |
| `NightSkyService.onModuleInit` | 3 | `NightSkyService.flatMap(…)`, `NightSkyService.toSorted(…)`, `NightSkyService.map(…)` | `projects/caelundas/caelundas-api/src/modules/night-sky/night-sky.service.ts:111` |
| `transform(…)` | 2 | `filter(…)`, `map(…)` | `projects/caelundas/caelundas-api/src/caelundas-api.constants.ts:11` |
| `TagsService.toFacetValue` | 2 | `TagsService.map(…)`, `TagsService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:118` |
| `TagsService.toSorted(…)` | 2 | `compareRankedPaths`, `TagsService.toRankedLevels` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:190` |
| `EventFilterCalendarFieldsService.compileDurationRule` | 2 | `EventFilterCalendarFieldsService.filter(…)`, `EventFilterParametersService.bind` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/query-building/event-filter-calendar-fields.service.ts:65` |
| `FilteringService.compileTagRule` | 2 | `FilteringService.replace(…)`, `EventFilterParametersService.bind` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:123` |
| `splitByBranch` | 2 | `isBranchRule`, `groupByBranch` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/tag-branches.utilities.ts:41` |
| `FilterableService.facets` | 2 | `FilterableService.offer(…)`, `TagsService.offer` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:68` |
| `toNode` | 2 | `nameLevel`, `labelGroup` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping-tree.utilities.ts:179` |
| `GroupingService.compile` | 2 | `GroupingService.compileSources`, `GroupingService.replace(…)` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:98` |
| `GroupableService.defaultFacets` | 2 | `GroupableService.offer(…)`, `TagsService.offer` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/groupable/groupable.service.ts:43` |
| `GroupableService.facets` | 2 | `GroupableService.offer(…)`, `TagsService.offer` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/groupable/groupable.service.ts:54` |
| `SelectingService.facets` | 2 | `SelectingService.offer(…)`, `TagsService.offer` | `projects/caelundas/caelundas-api/src/modules/selecting/selecting.service.ts:103` |
| `orderEvents` | 2 | `filter(…)`, `toSorted(…)` | `projects/caelundas/caelundas-api/src/modules/sorting/sorting.utilities.ts:39` |
| `orderGroups` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-api/src/modules/sorting/sorting.utilities.ts:69` |
| `placeGroup` | 2 | `placeTags`, `flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/sorting/sorting.utilities.ts:189` |
| `SortingService.facets` | 2 | `SortingService.offer(…)`, `TagsService.offer` | `projects/caelundas/caelundas-api/src/modules/sorting/sorting.service.ts:47` |
| `EventsService.findGroups` | 2 | `EventsService.orderGroups`, `EventsService.findEvents` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:148` |
| `WindowsService.getTimelineDays` | 2 | `WindowsService.startOfDay`, `WindowsService.shiftDays` | `projects/caelundas/caelundas-api/src/modules/layouts/modules/windows/windows.service.ts:29` |
| `WindowsService.getVisibleDays` | 2 | `WindowsService.startOfDay`, `WindowsService.shiftDays` | `projects/caelundas/caelundas-api/src/modules/layouts/modules/windows/windows.service.ts:71` |
| `collectMeasures` | 2 | `map(…)`, `flatMap(…)` | `projects/caelundas/caelundas-api/src/modules/measures/measures.utilities.ts:65` |
| `buildNode` | 2 | `lookup`, `buildOperator` | `projects/caelundas/caelundas-api/src/modules/measures/measures.utilities.ts:269` |
| `buildOperator` | 2 | `isOperator`, `map(…)` | `projects/caelundas/caelundas-api/src/modules/measures/measures.utilities.ts:291` |
| `deriveMetrics` | 2 | `deriveAdditive`, `deriveEmptyValue` | `projects/caelundas/caelundas-api/src/modules/measures/measures.utilities.ts:356` |
| `MeasuresService.describe` | 2 | `describeCatalog`, `MeasuresService.getCatalog` | `projects/caelundas/caelundas-api/src/modules/measures/measures.service.ts:78` |
| `MeasuresService.getCatalog` | 2 | `MeasuresService.catch(…)`, `MeasuresService.load` | `projects/caelundas/caelundas-api/src/modules/measures/measures.service.ts:86` |
| `EventMetricsFactsService.compileMeasures` | 2 | `isSideMeasure`, `compileEventAggregate` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/facts/event-metrics-facts.service.ts:222` |
| `EventMetricsFactsService.replace(…)` | 2 | `EventMetricsFactsService.map(…)`, `listEventColumns` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/facts/event-metrics-facts.service.ts:411` |
| `EventMetricsFactsService.replace(…)` | 2 | `EventMetricsFactsService.map(…)`, `listEventColumns` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/facts/event-metrics-facts.service.ts:416` |
| `EventMetricsFactsService.replace(…)` | 2 | `EventMetricsFactsService.listUnions`, `EventMetricsFactsService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/facts/event-metrics-facts.service.ts:446` |
| `EventMetricsFactsService.replace(…)` | 2 | `EventMetricsFactsService.replaceAll(…)`, `EventMetricsFactsService.replaceAll(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/facts/event-metrics-facts.service.ts:454` |
| `EventMetricsQueryService.compileLevel` | 2 | `EventMetricsQueryService.replace(…)`, `EventMetricsQueryService.replace(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/query-building/event-metrics-query.service.ts:79` |
| `EventMetricsQueryService.compileLevels` | 2 | `GroupingService.compileSources`, `EventMetricsQueryService.compileLevel` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/query-building/event-metrics-query.service.ts:109` |
| `compileRollupGuard` | 2 | `bindPeriods`, `fill` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/rollups/event-metrics-rollup.utilities.ts:36` |
| `isRollupRequest` | 2 | `every(…)`, `collectMeasures` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/rollups/event-metrics-rollup.utilities.ts:126` |
| `describeCalendar` | 2 | `replaceAll(…)`, `read` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/rollups/event-metrics-rollup.utilities.ts:189` |
| `startGroup` | 2 | `nameLevel`, `rankOf` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/tree/event-metrics-tree.utilities.ts:226` |
| `MetricsService.compileFacts` | 2 | `MetricsService.every(…)`, `EventMetricsFactsService.compile` | `projects/caelundas/caelundas-api/src/modules/metrics/metrics.service.ts:86` |
| `MetricsService.readNames` | 2 | `MetricsService.select`, `MetricsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/metrics.service.ts:160` |
| `NightSkyLinesService.interpolate` | 2 | `NightSkyLinesService.toVector`, `NightSkyLinesService.from(…)` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/drawing/night-sky-lines.service.ts:57` |
| `NightSkyLinesService.map(…)` | 2 | `NightSkyProjectionService.splitIntoRuns`, `NightSkyLinesService.interpolate` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/drawing/night-sky-lines.service.ts:114` |
| `NightSkyStarsService.colorFromIndex` | 2 | `NightSkyStarsService.find(…)`, `NightSkyStarsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/drawing/night-sky-stars.service.ts:60` |
| `NightSkyViewService.computeGeometry` | 2 | `NightSkyViewService.limitFieldOfView`, `NightSkyProjectionService.tangentOfHalfAngle` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/drawing/night-sky-view.service.ts:137` |
| `NightSkyInputService.transform(…)` | 2 | `NightSkyInputService.filter(…)`, `NightSkyInputService.map(…)` | `projects/caelundas/caelundas-api/src/modules/night-sky/modules/options/night-sky-input.service.ts:64` |
| `ViewsResolver.defaultPreset` | 2 | `ViewsResolver.presets`, `ViewsResolver.find(…)` | `projects/caelundas/caelundas-api/src/modules/views/views.resolver.ts:28` |
| `ViewsResolver.presets` | 2 | `ViewsService.resolve`, `EventsService.findFacets` | `projects/caelundas/caelundas-api/src/modules/views/views.resolver.ts:56` |
| `bootstrap` | 2 | `CorsService.getOptions`, `registerShutdownHandler(…)` | `projects/caelundas/caelundas-api/src/caelundas-api.ts:16` |
| `HealthResolver.health` | 1 | `HealthService.isHealthy` | `projects/caelundas/caelundas-api/src/modules/health/health.resolver.ts:22` |
| `TagsService.nestDimensions` | 1 | `TagsService.findIndex(…)` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:53` |
| `TagsService.rankRoots` | 1 | `TagsService.toSorted(…)` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:80` |
| `TagsService.toRankedLevels` | 1 | `TagsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:147` |
| `TagsService.sort(…)` | 1 | `compareRankedPaths` | `projects/caelundas/caelundas-api/src/modules/tags/tags.service.ts:251` |
| `EventFilterValuesService.readIntegerRange` | 1 | `EventFilterValuesService.readInteger` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-values.service.ts:45` |
| `EventFilterValuesService.readIntegers` | 1 | `EventFilterValuesService.readInteger` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-values.service.ts:68` |
| `EventFilterValuesService.readTexts` | 1 | `EventFilterValuesService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-values.service.ts:124` |
| `EventFilterCalendarFieldsService.compileDateRule` | 1 | `EventFilterParametersService.bind` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/query-building/event-filter-calendar-fields.service.ts:41` |
| `EventFilterCalendarFieldsService.compileHourRule` | 1 | `EventFilterParametersService.bind` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/query-building/event-filter-calendar-fields.service.ts:102` |
| `EventFilterCalendarFieldsService.compileTemporalityRule` | 1 | `EventFilterParametersService.bind` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/query-building/event-filter-calendar-fields.service.ts:125` |
| `EventFilterCalendarFieldsService.compileTextRule` | 1 | `EventFilterParametersService.bind` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/query-building/event-filter-calendar-fields.service.ts:148` |
| `EventFilterCalendarFieldsService.compileWeekdayRule` | 1 | `EventFilterParametersService.bind` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/query-building/event-filter-calendar-fields.service.ts:177` |
| `EventFilterNumbersService.compileCalendarNumberRule` | 1 | `EventFilterNumbersService.compileNumberCondition` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:45` |
| `EventFilterNumbersService.isCalendarNumberRule` | 1 | `EventFilterNumbersService.isNumberOperator` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:139` |
| `EventFilterNumbersService.isNumberOperator` | 1 | `EventFilterNumbersService.isRangeOperator` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/values/event-filter-numbers.service.ts:153` |
| `FilteringService.compileGroup` | 1 | `FilteringService.compileRule` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:50` |
| `FilteringService.replace(…)` | 1 | `EventFilterParametersService.bind` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:142` |
| `FilteringService.compile` | 1 | `FilteringService.compileGroup` | `projects/caelundas/caelundas-api/src/modules/filtering/filtering.service.ts:161` |
| `sanitizeFilter` | 1 | `keepRule` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.utilities.ts:11` |
| `hasBranchRule` | 1 | `isBranchRule` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/tag-branches.utilities.ts:16` |
| `FilterableService.findBlocked` | 1 | `FilterableService.map(…)` | `projects/caelundas/caelundas-api/src/modules/filtering/modules/filterable/filterable.service.ts:35` |
| `formatDerivedKey` | 1 | `writeDay` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping-labels.utilities.ts:13` |
| `buildGroupTree` | 1 | `splitParent` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping-tree.utilities.ts:27` |
| `collect` | 1 | `listKeys` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping-tree.utilities.ts:68` |
| `labelGroup` | 1 | `formatDerivedKey` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping-tree.utilities.ts:100` |
| `map(…)` | 1 | `toNode` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping-tree.utilities.ts:170` |
| `toSorted(…)` | 1 | `compareNaturalPaths` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping-tree.utilities.ts:171` |
| `GroupingService.replace(…)` | 1 | `EventFilterParametersService.bind` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:58` |
| `GroupingService.replace(…)` | 1 | `EventFilterParametersService.bind` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:68` |
| `GroupingService.compileSources` | 1 | `GroupingService.compileGroupLevel` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:119` |
| `GroupingService.tree` | 1 | `buildGroupTree` | `projects/caelundas/caelundas-api/src/modules/grouping/grouping.service.ts:147` |
| `keepLevel` | 1 | `readRoot` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/groupable/groupable.utilities.ts:10` |
| `sanitizeLevels` | 1 | `keepLevel` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/groupable/groupable.utilities.ts:50` |
| `GroupableService.findBlocked` | 1 | `GroupableService.map(…)` | `projects/caelundas/caelundas-api/src/modules/grouping/modules/groupable/groupable.service.ts:30` |
| `PagingService.apply` | 1 | `PagingService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/paging/paging.service.ts:37` |
| `SelectingService.apply` | 1 | `SelectingService.map(…)` | `projects/caelundas/caelundas-api/src/modules/selecting/selecting.service.ts:67` |
| `SelectingService.map(…)` | 1 | `SelectingService.filter(…)` | `projects/caelundas/caelundas-api/src/modules/selecting/selecting.service.ts:77` |
| `SelectingService.filter(…)` | 1 | `SelectingService.some(…)` | `projects/caelundas/caelundas-api/src/modules/selecting/selecting.service.ts:93` |
| `toSorted(…)` | 1 | `compareEvents` | `projects/caelundas/caelundas-api/src/modules/sorting/sorting.utilities.ts:50` |
| `compare` | 1 | `compareGroups` | `projects/caelundas/caelundas-api/src/modules/sorting/sorting.utilities.ts:78` |
| `compareEvents` | 1 | `placeTags` | `projects/caelundas/caelundas-api/src/modules/sorting/sorting.utilities.ts:108` |
| `duration` | 1 | `reduce(…)` | `projects/caelundas/caelundas-api/src/modules/sorting/sorting.utilities.ts:174` |
| `end` | 1 | `reduce(…)` | `projects/caelundas/caelundas-api/src/modules/sorting/sorting.utilities.ts:176` |
| `SortingService.orderEvents` | 1 | `orderEvents` | `projects/caelundas/caelundas-api/src/modules/sorting/sorting.service.ts:54` |
| `SortingService.orderGroups` | 1 | `orderGroups` | `projects/caelundas/caelundas-api/src/modules/sorting/sorting.service.ts:65` |
| `SortingService.rank` | 1 | `createTagRanks` | `projects/caelundas/caelundas-api/src/modules/sorting/sorting.service.ts:76` |
| `EventsService.describeDataset` | 1 | `EventsService.select` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:69` |
| `EventsService.map(…)` | 1 | `EventsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:104` |
| `EventsService.select` | 1 | `selectRows` | `projects/caelundas/caelundas-api/src/modules/events/events.service.ts:223` |
| `EventsResolver.dataset` | 1 | `EventsService.describeDataset` | `projects/caelundas/caelundas-api/src/modules/events/events.resolver.ts:51` |
| `LayoutsService.findWindows` | 1 | `WindowsService.getWindows` | `projects/caelundas/caelundas-api/src/modules/layouts/layouts.service.ts:33` |
| `LayoutsResolver.windows` | 1 | `LayoutsService.findWindows` | `projects/caelundas/caelundas-api/src/modules/layouts/layouts.resolver.ts:24` |
| `map(…)` | 1 | `compileExpression` | `projects/caelundas/caelundas-api/src/modules/measures/modules/registry/event-metrics-measures.utilities.ts:76` |
| `compileMetricColumns` | 1 | `compileExpression` | `projects/caelundas/caelundas-api/src/modules/measures/modules/registry/event-metrics-measures.utilities.ts:89` |
| `deriveEmptyValue` | 1 | `map(…)` | `projects/caelundas/caelundas-api/src/modules/measures/modules/registry/event-metrics-measures.utilities.ts:153` |
| `map(…)` | 1 | `deriveEmptyValue` | `projects/caelundas/caelundas-api/src/modules/measures/modules/registry/event-metrics-measures.utilities.ts:171` |
| `map(…)` | 1 | `buildMeasure` | `projects/caelundas/caelundas-api/src/modules/measures/measures.utilities.ts:47` |
| `map(…)` | 1 | `toMeasureEntity` | `projects/caelundas/caelundas-api/src/modules/measures/measures.utilities.ts:116` |
| `buildMeasure` | 1 | `checkSlug` | `projects/caelundas/caelundas-api/src/modules/measures/measures.utilities.ts:198` |
| `map(…)` | 1 | `buildNode` | `projects/caelundas/caelundas-api/src/modules/measures/measures.utilities.ts:299` |
| `checkReferences` | 1 | `visit` | `projects/caelundas/caelundas-api/src/modules/measures/measures.utilities.ts:316` |
| `groupChildren` | 1 | `sort(…)` | `projects/caelundas/caelundas-api/src/modules/measures/measures.utilities.ts:366` |
| `toMeasureEntity` | 1 | `toUnit` | `projects/caelundas/caelundas-api/src/modules/measures/measures.utilities.ts:410` |
| `MeasuresService.select` | 1 | `selectRows` | `projects/caelundas/caelundas-api/src/modules/measures/measures.service.ts:66` |
| `toMeasuredRows` | 1 | `toRow` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/facts/event-metrics-facts.utilities.ts:23` |
| `toRow` | 1 | `readKey` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/facts/event-metrics-facts.utilities.ts:65` |
| `EventMetricsFactsService.filter(…)` | 1 | `isSideMeasure` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/facts/event-metrics-facts.service.ts:71` |
| `EventMetricsFactsService.replace(…)` | 1 | `EventMetricsFactsService.compileGroupKey` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/facts/event-metrics-facts.service.ts:81` |
| `EventMetricsFactsService.replace(…)` | 1 | `EventMetricsFactsService.compileGroupKey` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/facts/event-metrics-facts.service.ts:99` |
| `EventMetricsFactsService.replace(…)` | 1 | `EventFilterParametersService.bind` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/facts/event-metrics-facts.service.ts:122` |
| `EventMetricsFactsService.replace(…)` | 1 | `EventFilterParametersService.bind` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/facts/event-metrics-facts.service.ts:129` |
| `EventMetricsFactsService.compileKeys` | 1 | `EventMetricsFactsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/facts/event-metrics-facts.service.ts:152` |
| `EventMetricsFactsService.replace(…)` | 1 | `EventFilterParametersService.bind` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/facts/event-metrics-facts.service.ts:190` |
| `EventMetricsFactsService.compileLevels` | 1 | `EventMetricsFactsService.compileLevel` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/facts/event-metrics-facts.service.ts:200` |
| `EventMetricsFactsService.compileNames` | 1 | `EventMetricsFactsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/facts/event-metrics-facts.service.ts:238` |
| `EventMetricsFactsService.map(…)` | 1 | `EventMetricsFactsService.read` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/facts/event-metrics-facts.service.ts:246` |
| `EventMetricsFactsService.compilePeriods` | 1 | `EventFilterParametersService.bind` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/facts/event-metrics-facts.service.ts:254` |
| `EventMetricsFactsService.some(…)` | 1 | `isSideMeasure` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/facts/event-metrics-facts.service.ts:309` |
| `EventMetricsFactsService.map(…)` | 1 | `readEventColumn` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/facts/event-metrics-facts.service.ts:413` |
| `EventMetricsFactsService.replace(…)` | 1 | `EventMetricsFactsService.compileKeys` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/facts/event-metrics-facts.service.ts:422` |
| `EventMetricsFactsService.replace(…)` | 1 | `EventMetricsFactsService.compileSteps` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/facts/event-metrics-facts.service.ts:426` |
| `EventMetricsFactsService.replace(…)` | 1 | `EventMetricsFactsService.compileAggregates` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/facts/event-metrics-facts.service.ts:429` |
| `EventMetricsFactsService.replace(…)` | 1 | `EventMetricsFactsService.compileNames` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/facts/event-metrics-facts.service.ts:431` |
| `EventMetricsFactsService.replace(…)` | 1 | `EventMetricsFactsService.from(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/facts/event-metrics-facts.service.ts:434` |
| `EventMetricsFactsService.replace(…)` | 1 | `compileMetricColumns` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/facts/event-metrics-facts.service.ts:440` |
| `EventMetricsFactsService.filter(…)` | 1 | `isSideMeasure` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/facts/event-metrics-facts.service.ts:449` |
| `EventMetricsQueryService.replace(…)` | 1 | `EventFilterParametersService.bind` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/query-building/event-metrics-query.service.ts:100` |
| `EventMetricsQueryService.resolve` | 1 | `compileEventAggregate` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/query-building/event-metrics-query.service.ts:153` |
| `EventMetricsQueryService.compilePeriod` | 1 | `EventFilterParametersService.bind` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/query-building/event-metrics-query.service.ts:161` |
| `EventMetricsQueryService.compilePeriods` | 1 | `EventMetricsQueryService.compilePeriod` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/query-building/event-metrics-query.service.ts:175` |
| `EventMetricsQueryService.describeLevel` | 1 | `EventMetricsQueryService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/query-building/event-metrics-query.service.ts:196` |
| `EventMetricsQueryService.describeStatement` | 1 | `EventMetricsQueryService.describeLevel` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/query-building/event-metrics-query.service.ts:214` |
| `EventMetricsQueryService.replace(…)` | 1 | `EventMetricsQueryService.compileColumns` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/query-building/event-metrics-query.service.ts:284` |
| `EventMetricsQueryService.replace(…)` | 1 | `EventMetricsQueryService.listMetricColumns` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/query-building/event-metrics-query.service.ts:291` |
| `every(…)` | 1 | `isRolledMeasure` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/rollups/event-metrics-rollup.utilities.ts:129` |
| `bindPeriods` | 1 | `bind` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/rollups/event-metrics-rollup.utilities.ts:149` |
| `compileColumns` | 1 | `compileRolledMeasure` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/rollups/event-metrics-rollup.utilities.ts:172` |
| `read` | 1 | `replaceAll(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/rollups/event-metrics-rollup.utilities.ts:196` |
| `describeChildren` | 1 | `describeTag` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/rollups/event-metrics-rollup.utilities.ts:212` |
| `fill` | 1 | `replaceAll(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/rollups/event-metrics-rollup.utilities.ts:241` |
| `toMetricValues` | 1 | `emptyValue` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/tree/event-metrics-tree.utilities.ts:50` |
| `collectChildren` | 1 | `startGroup` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/tree/event-metrics-tree.utilities.ts:78` |
| `collectGroups` | 1 | `startGroup` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/tree/event-metrics-tree.utilities.ts:107` |
| `compareGroups` | 1 | `compareRanks` | `projects/caelundas/caelundas-api/src/modules/metrics/modules/tree/event-metrics-tree.utilities.ts:134` |
| `MetricsService.every(…)` | 1 | `findRollupTarget` | `projects/caelundas/caelundas-api/src/modules/metrics/metrics.service.ts:93` |
| `MetricsService.map(…)` | 1 | `MetricsService.readRows` | `projects/caelundas/caelundas-api/src/modules/metrics/metrics.service.ts:147` |
| `MetricsService.map(…)` | 1 | `MetricsService.map(…)` | `projects/caelundas/caelundas-api/src/modules/metrics/metrics.service.ts:198` |
| `MetricsService.findTimezone` | 1 | `MetricsService.select` | `projects/caelundas/caelundas-api/src/modules/metrics/metrics.service.ts:284` |
| `MetricsService.select` | 1 | `selectRows` | `projects/caelundas/caelundas-api/src/modules/metrics/metrics.service.ts:294` |
| `MetricsResolver.eventMetricCatalog` | 1 | `MeasuresService.describe` | `projects/caelundas/caelundas-api/src/modules/metrics/metrics.resolver.ts:37` |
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
| `SkyfieldService.build` | 1 | `NightSkyService.build` | `projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.service.ts:30` |
| `SkyfieldResolver.skyfield` | 1 | `SkyfieldService.build` | `projects/caelundas/caelundas-api/src/modules/skyfield/skyfield.resolver.ts:24` |
| `anyOf` | 1 | `map(…)` | `projects/caelundas/caelundas-api/src/modules/views/views.utilities.ts:10` |
| `ViewsService.resolveGroup` | 1 | `ViewsService.resolveRule` | `projects/caelundas/caelundas-api/src/modules/views/views.service.ts:36` |
| `ViewsService.resolve` | 1 | `ViewsService.resolveGroup` | `projects/caelundas/caelundas-api/src/modules/views/views.service.ts:118` |
| `ViewsResolver.defaultView` | 1 | `ViewsResolver.defaultPreset` | `projects/caelundas/caelundas-api/src/modules/views/views.resolver.ts:43` |
| `ViewsResolver.views` | 1 | `ViewsResolver.presets` | `projects/caelundas/caelundas-api/src/modules/views/views.resolver.ts:68` |

</details>
<!-- callidescope:end -->
