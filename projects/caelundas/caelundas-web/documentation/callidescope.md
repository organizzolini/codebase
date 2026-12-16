<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/caelundas/caelundas-web`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 1995 |
| Files | 907 |
| Calls traced | 1840 |
| Call stacks | 275 |
| Deepest stack | 6 |
| Stacks through recursion | 1 |
| Unfollowable calls | 816 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 6 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `IndexPage`** — depth ≥ 6 · declared

```text
🚀 IndexPage(): ReactNode [projects/caelundas/caelundas-web/src/routes/index.tsx:270]
   ↳ Renders the landing page's heading.
  └─> useEventPages(…): UseEventPagesResult<TSource> [projects/caelundas/caelundas-web/src/hooks/layouts/use-event-pages/use-event-pages.ts:18]
     ↳ Adds every page read after the load to its events, one at a time; a failed page throws to the error view.
    └─> usePageReaders(): UsePageReadersResult [projects/caelundas/caelundas-web/src/hooks/layouts/use-event-pages/hooks/use-page-readers/use-page-readers.ts:18]
       ↳ Gives page readers functions.
      └─> useCallback(…)(…): Promise<void> [projects/caelundas/caelundas-web/src/hooks/layouts/use-event-pages/hooks/use-page-readers/use-page-readers.ts:47]
        └─> findEventPage(query: EventsReadQuery & { page: PageQuery; }): Promise<EventPageRead> [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-api/events-api.utilities.ts:100]
           ↳ Reads one page of events with its groups and place, once per query.
          └─> getKeptPage(key: string): Promise<EventPageQuery> | undefined [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-api/events-api.utilities.ts:337]
             ↳ The page read kept for a query, if any.
```

**2. `modelOf`** — depth ≥ 6 · orphan-root

```text
🚀 modelOf(row: QueryMenuRow): QueryMenuRowModel [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/use-query-menu-tree.ts:112]
  └─> toRowModel(tools: ModelTools, facts: TreeFacts, row: QueryMenuRow): QueryMenuRowModel [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/use-query-menu-tree.ts:312]
     ↳ What one row draws beyond its name: its control, its count and its ellipsis.
    └─> toControl(…): QueryMenuRowControl | undefined [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/use-query-menu-tree.ts:233]
       ↳ The control at a row's head: a parent's own box, a pick's box or radio, or none.
      └─> toPickedState(…): "checked" | "indeterminate" | "unchecked" [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/use-query-menu-tree.ts:292]
         ↳ Checked when the item is picked, indeterminate when only some of the rows beneath a branch are, else unchecked.
        └─> listLeafValues(node: CascaderNode): string[] (cycle) [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/use-query-menu-tree.ts:144]
           ↳ The leaves beneath a node, or the node itself when it holds none.
          └─> flatMap(…)(this: undefined, child: CascaderNode<unknown>): string[] (cycle) [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/use-query-menu-tree.ts:149]
```

**3. `EventMenuContent`** — depth ≥ 6 · orphan-root

```text
🚀 EventMenuContent(properties: Readonly<EventMenuContentProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/events/event-menu/components/event-menu-content/event-menu-content.tsx:31]
   ↳ Renders an event's menu of Group by, Sort by and Filter by, built when it opens.
  └─> useEventQueryFilter(): UseEventQueryFilterResult [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter/use-event-query-filter.ts:27]
     ↳ Builds an event's Filter by choices from its tags and timings, and says which tags can be filtered.
    └─> useTimingPicks(): UseTimingPicksResult [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter/hooks/use-timing-picks/use-timing-picks.ts:20]
       ↳ Lists the timing rules an event can be filtered to: days, start weekday and hour, duration.
      └─> useEventFormat(): UseEventFormatResult [projects/caelundas/caelundas-web/src/hooks/query-data/use-event-format/use-event-format.ts:19]
         ↳ Writes event times, ranges, spans and durations, day headings, and the full description screen readers get.
        └─> useEventStamps(): UseEventStampsResult [projects/caelundas/caelundas-web/src/hooks/query-data/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:10]
           ↳ Gives the writers of an instant in a zone: its year, its time of day, and its day and time.
          └─> useCallback(…)(date: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/hooks/query-data/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:19]
```

<details>
<summary>272 more call stacks</summary>

**4. `CalendarAllDayIcons`** — depth ≥ 6 · orphan-root

```text
🚀 CalendarAllDayIcons(properties: Readonly<CalendarAllDayIconsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day-icons.tsx:37]
   ↳ Draws a day's groups as icon pills that fit, plus a "+N" popover for the rest.
  └─> useLayoutCalendarFittingCount(…): UseLayoutCalendarFittingCountResult [projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-layout-calendar-fitting-count/use-layout-calendar-fitting-count.ts:18]
     ↳ Counts the `data-fit-item` pills of a row that fit its width before a "+N" button.
    └─> useAllDay(): UseAllDayResult [projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-layout-calendar-fitting-count/hooks/use-all-day/use-all-day.ts:16]
       ↳ Decides how many pills fit the all-day row, its next mode, each day's groups as pills or cards, and its label.
      └─> useWeekNumber(): UseWeekNumberResult [projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-week-number/use-week-number.ts:16]
         ↳ Gives the week number function.
        └─> useCallback(…)(sunday: string): number [projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-week-number/use-week-number.ts:25]
          └─> addCalendarDays(day: string, count: number): string [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities.ts:26]
             ↳ The calendar day a number of days after a `YYYY-MM-DD` one, or before it for a negative number.
```

**5. `LayoutCalendar`** — depth ≥ 6 · orphan-root

```text
🚀 LayoutCalendar(properties: Readonly<LayoutCalendarProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/layout-calendar.tsx:25]
   ↳ Renders the month, the week or the day in the vendored event calendar, under the toolbar it is handed.
  └─> useLayoutCalendar(properties: Readonly<UseLayoutCalendarProperties>): UseLayoutCalendarResult [projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-layout-calendar/use-layout-calendar.ts:25]
     ↳ Gives what the month, week and day layouts share, and picks by scale what differs: the frame, events and merging.
    └─> useEventCalendarEvents(): UseEventCalendarEventsResult [projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-layout-calendar/hooks/use-event-calendar-events/use-event-calendar-events.ts:16]
       ↳ Gives how the events a layout draws become the event calendar's: none for the month, and a block's long event behind…
      └─> useCalendarLoader(): UseCalendarLoaderResult [projects/caelundas/caelundas-web/src/hooks/query-data/use-calendar-loader/use-calendar-loader.ts:15]
         ↳ Maps a database event to the calendar's model, giving instants one minute.
        └─> useEventLabel(): UseEventLabelResult [projects/caelundas/caelundas-web/src/hooks/events/use-event-label/use-event-label.ts:17]
           ↳ Splits an event's name into symbols and English words, starting where its note says.
          └─> useCallback(…)(event: CalendarEventRecord): EventLabel [projects/caelundas/caelundas-web/src/hooks/events/use-event-label/use-event-label.ts:22]
```

**6. `LayoutDatabaseCharts`** — depth ≥ 6 · orphan-root

```text
🚀 LayoutDatabaseCharts(properties: Readonly<LayoutDatabaseChartsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layout-database-charts/layout-database-charts.tsx:29]
   ↳ Renders a bar chart per metric: a bar per group shown, stacked by subgroup where the metric adds up.
  └─> useChartParts(): UseChartPartsResult [projects/caelundas/caelundas-web/src/hooks/metrics/use-layout-database-charts/hooks/use-chart-parts/use-chart-parts.ts:12]
     ↳ Gathers what the charts layout draws from: bars, group colors, sorts, notice, compact values and metric list.
    └─> useMetricCompact(): UseMetricCompactResult [projects/caelundas/caelundas-web/src/hooks/metrics/use-metric-compact/use-metric-compact.ts:15]
       ↳ Writes a metric's number in little room: durations as three abbreviated units, anything else in full.
      └─> useMetricValues(): UseMetricValuesResult [projects/caelundas/caelundas-web/src/hooks/metrics/use-metric-values/use-metric-values.ts:22]
         ↳ Reads and writes metric values and changes: a value as text, and how it moved from the previous period.
        └─> useDurationSpan(): UseDurationSpanResult [projects/caelundas/caelundas-web/src/hooks/metrics/use-metric-values/hooks/use-duration-span/use-duration-span.ts:20]
           ↳ Writes a duration in minutes as its largest units, such as `8 years, 11 months` or `3 h 20 min`.
          └─> useCallback(…)(minutes: number, options?: Readonly<DurationSpanOptions> | undefined): string [projects/caelundas/caelundas-web/src/hooks/metrics/use-metric-values/hooks/use-duration-span/use-duration-span.ts:27]
```

**7. `EventGroupDatabaseTotals`** — depth ≥ 6 · orphan-root

```text
🚀 EventGroupDatabaseTotals(properties: Readonly<EventGroupDatabaseTotalsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/event-groups/event-group-database-totals/event-group-database-totals.tsx:43]
   ↳ Renders a group as a nested card: swatch, name, compact value, share and change; a button when it has subgroups.
  └─> useTotalsSubtotal(): UseTotalsSubtotalResult [projects/caelundas/caelundas-web/src/hooks/metrics/use-totals-subtotal/use-totals-subtotal.ts:16]
     ↳ Reads a group's number for a metric, the previous period's, and its share of the whole.
    └─> useTotals(): UseTotalsResult [projects/caelundas/caelundas-web/src/hooks/metrics/use-layout-database-totals/hooks/use-totals/use-totals.ts:22]
       ↳ Pairs each total with its metric, and finds each group's value, color and share of the whole.
      └─> useMetricValues(): UseMetricValuesResult [projects/caelundas/caelundas-web/src/hooks/metrics/use-metric-values/use-metric-values.ts:22]
         ↳ Reads and writes metric values and changes: a value as text, and how it moved from the previous period.
        └─> useDurationSpan(): UseDurationSpanResult [projects/caelundas/caelundas-web/src/hooks/metrics/use-metric-values/hooks/use-duration-span/use-duration-span.ts:20]
           ↳ Writes a duration in minutes as its largest units, such as `8 years, 11 months` or `3 h 20 min`.
          └─> useCallback(…)(minutes: number, options?: Readonly<DurationSpanOptions> | undefined): string [projects/caelundas/caelundas-web/src/hooks/metrics/use-metric-values/hooks/use-duration-span/use-duration-span.ts:27]
```

**8. `LayoutDatabaseTotals`** — depth ≥ 6 · orphan-root

```text
🚀 LayoutDatabaseTotals(properties: Readonly<LayoutDatabaseTotalsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layout-database-totals/layout-database-totals.tsx:28]
   ↳ Renders a card for each metric with its total and change against the period before, and the groups it breaks down into.
  └─> useLayoutMetrics(options: Readonly<UseLayoutMetricsOptions>): UseLayoutMetricsResult [projects/caelundas/caelundas-web/src/hooks/metrics/use-layout-metrics/use-layout-metrics.ts:24]
     ↳ Reads the metrics of the days shown and their change against the period before, and tells the toolbar how to step by…
    └─> useRangeNavigation(options: Readonly<UseRangeNavigationOptions>): UseRangeNavigationResult [projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-range-navigation/use-range-navigation.ts:18]
       ↳ Tells the toolbar how to step by the days the layout lists, each time they change.
      └─> useRangeDates(): UseRangeDatesResult [projects/caelundas/caelundas-web/src/hooks/query-data/use-range-dates/use-range-dates.ts:15]
         ↳ Gives the first and last day of the range a layout shows.
        └─> useCallback(…)(anchor: Date, lastDay?: string): { first: string; last: string; } [projects/caelundas/caelundas-web/src/hooks/query-data/use-range-dates/use-range-dates.ts:21]
          └─> getRangeDays(anchor: Date, lastDay?: string): DateSpan [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities.ts:87]
             ↳ The days a range layout shows: the anchor through the last day, up to a year, else the anchor's month.
```

**9. `LayoutDatabaseTable`** — depth ≥ 6 · orphan-root

```text
🚀 LayoutDatabaseTable(properties: Readonly<LayoutDatabaseTableProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layout-database-table/layout-database-table.tsx:30]
   ↳ Renders the events as a table, a row each with the columns picked, nested under groups that open and close.
  └─> useTableRows(options: Readonly<UseTableRowsOptions>): UseTableRowsResult [projects/caelundas/caelundas-web/src/hooks/query/use-group-query/hooks/use-table-rows/use-table-rows.ts:27]
     ↳ The table's rows, grouped and sorted, with handlers to open, close and load more of a group.
    └─> useRowBuilders(): UseRowBuildersResult [projects/caelundas/caelundas-web/src/hooks/query/use-group-query/hooks/use-row-builders/use-row-builders.ts:14]
       ↳ Gathers the helpers that build table rows from query groups: group ids, levels, icons, ranges, ordering and reset key.
      └─> useRangeDates(): UseRangeDatesResult [projects/caelundas/caelundas-web/src/hooks/query-data/use-range-dates/use-range-dates.ts:15]
         ↳ Gives the first and last day of the range a layout shows.
        └─> useCallback(…)(anchor: Date, lastDay?: string): { first: string; last: string; } [projects/caelundas/caelundas-web/src/hooks/query-data/use-range-dates/use-range-dates.ts:21]
          └─> getRangeDays(anchor: Date, lastDay?: string): DateSpan [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities.ts:87]
             ↳ The days a range layout shows: the anchor through the last day, up to a year, else the anchor's month.
```

**10. `EventMenuItems`** — depth ≥ 6 · orphan-root

```text
🚀 EventMenuItems(properties: Readonly<EventMenuItemsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/events/event-menu/components/event-menu-items/event-menu-items.tsx:29]
   ↳ Renders the choices of an event's menu, Group by, Sort by and Filter by, for a menu whose box something else draws.
  └─> useEventQueryFilter(): UseEventQueryFilterResult [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter/use-event-query-filter.ts:27]
     ↳ Builds an event's Filter by choices from its tags and timings, and says which tags can be filtered.
    └─> useTimingPicks(): UseTimingPicksResult [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter/hooks/use-timing-picks/use-timing-picks.ts:20]
       ↳ Lists the timing rules an event can be filtered to: days, start weekday and hour, duration.
      └─> useEventFormat(): UseEventFormatResult [projects/caelundas/caelundas-web/src/hooks/query-data/use-event-format/use-event-format.ts:19]
         ↳ Writes event times, ranges, spans and durations, day headings, and the full description screen readers get.
        └─> useEventStamps(): UseEventStampsResult [projects/caelundas/caelundas-web/src/hooks/query-data/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:10]
           ↳ Gives the writers of an instant in a zone: its year, its time of day, and its day and time.
          └─> useCallback(…)(date: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/hooks/query-data/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:19]
```

**11. `LayoutTimeline`** — depth ≥ 6 · orphan-root

```text
🚀 LayoutTimeline(properties: Readonly<LayoutTimelineProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layout-timeline/layout-timeline.tsx:84]
   ↳ Renders the events as a Gantt timeline: a row per group, instants as circles, spans as true-length bars, and clustered…
  └─> useLayoutTimelineRows(options: Readonly<UseLayoutTimelineRowsOptions>): UseLayoutTimelineRowsResult [projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-rows/use-layout-timeline-rows.ts:17]
     ↳ Lays the events out as the timeline's rows, bars and count column, made anew only when the events or their grouping…
    └─> useRowLayout(): UseRowLayoutResult [projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-rows/hooks/use-row-layout/use-row-layout.ts:35]
       ↳ Gives what the timeline draws: its rows and bars, and the count column.
      └─> useTableGroupRow(): UseTableGroupRowResult [projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-table-group-row/use-table-group-row.ts:19]
         ↳ Places each group row's color, name tint, header height, indent and sticky top.
        └─> useColorDerive(): UseColorDeriveResult [projects/caelundas/caelundas-web/src/hooks/query-data/use-color-derive/use-color-derive.ts:11]
           ↳ Derives a child's color from its parent's, spreading hue across siblings, and reads `#rrggbb` or oklch colors.
          └─> useCallback(…)(…): string [projects/caelundas/caelundas-web/src/hooks/query-data/use-color-derive/use-color-derive.ts:17]
```

**12. `Layouts`** — depth ≥ 6 · orphan-root

```text
🚀 Layouts(properties: Readonly<LayoutsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layouts/layouts.tsx:146]
   ↳ Renders one toolbar row over the picked layout: the timeline as a Gantt, the table as rows, every other layout in the…
  └─> useToolbarNavigation(…): UseToolbarNavigationResult [projects/caelundas/caelundas-web/src/hooks/layouts/use-toolbar-navigation/use-toolbar-navigation.ts:19]
     ↳ Holds the toolbar's navigation in one place above every layout, so switching layouts keeps the focus on its layout…
    └─> useCallback(…)(…): boolean [projects/caelundas/caelundas-web/src/hooks/layouts/use-toolbar-navigation/use-toolbar-navigation.ts:32]
      └─> getLayoutDays(…): LayoutDays [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities.ts:54]
         ↳ The layout's days as UTC midnights, and the period read around them. With no layout, both width defaults are covered.
        └─> getTimelineDays(scale: TimelineScale, anchor: Date): DateSpan [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities.ts:147]
           ↳ The timeline's axis days at a scale, from Sunday for weeks.
          └─> shiftDays(date: Date, days: number): Date [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities.ts:130]
             ↳ An instant a number of whole days later, or earlier for a negative one.
```

**13. `QueryStrip`** — depth ≥ 6 · orphan-root

```text
🚀 QueryStrip(properties: Readonly<QueryStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/controls/query-strip/query-strip.tsx:49]
   ↳ Renders a strip: its opener joined to wrapping facets, or once folded their count.
  └─> useStripLines(isDrawn?: boolean): UseStripLinesResult [projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip/hooks/use-strip-lines/use-strip-lines.ts:19]
     ↳ Marks which items of the strip begin and end a line as it wraps; pass false while the strip is not drawn.
    └─> useLayoutEffect(…)(): () => void [projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip/hooks/use-strip-lines/use-strip-lines.ts:28]
      └─> update(): void [projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip/hooks/use-strip-lines/use-strip-lines.ts:35]
        └─> markStripLines(root: HTMLElement): void [projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip/hooks/use-strip-lines/use-strip-lines.ts:99]
           ↳ Flags the items that open and close a line, measuring until the flags settle.
          └─> getItems(root: HTMLElement): HTMLElement[] [projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip/hooks/use-strip-lines/use-strip-lines.ts:76]
             ↳ The strip's items in document order.
```

**14. `DisplayStrip`** — depth ≥ 6 · orphan-root

```text
🚀 DisplayStrip(properties: Readonly<DisplayStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/display-strip/display-strip.tsx:18]
   ↳ Renders the Display button, opening a searchable tree of how the calendar looks, with one facet naming the symbols…
  └─> useDisplayStrip(properties: Readonly<UseDisplayStripProperties>): UseDisplayStripResult [projects/caelundas/caelundas-web/src/hooks/query-strip/use-display-strip/use-display-strip.ts:37]
     ↳ Gives the Display strip's model, written to the link.
    └─> useDisplaySky(): UseDisplaySkyResult [projects/caelundas/caelundas-web/src/hooks/query-strip/use-display-strip/hooks/use-display-sky/use-display-sky.ts:27]
       ↳ Gives the Skyfield's branch of the Display menu: its switches, figures and each setting as a slider or color picker,…
      └─> useSkyfieldSettings(): UseSkyfieldSettingsResult [projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-skyfield-settings/use-skyfield-settings.ts:14]
         ↳ The skyfield's settings as the link sets them, and how to change the link; controls and link never disagree.
        └─> useSkyfieldOverrides(): UseSkyfieldOverridesResult [projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:23]
           ↳ Gives a reader of the backdrop's settings from the link; a key that does not parse falls back to its default.
          └─> useConstellationName(): UseConstellationNameResult [projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-constellation-name/use-constellation-name.ts:8]
             ↳ Gives how a constellation's name is written in a link, so `Ursa Major` is `ursa_major`.
```

**15. `FilterStrip`** — depth ≥ 6 · orphan-root

```text
🚀 FilterStrip(properties: Readonly<FilterStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/filter-strip.tsx:34]
   ↳ Renders the Filter button, opening a tree of values to tick, with one facet per rule.
  └─> useFilterStrip(options: Readonly<UseFilterStripOptions>): UseFilterStripResult [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/use-filter-strip.ts:21]
     ↳ Gives the Filter strip's model: its tree of values to tick and one facet for each rule, finished or not.
    └─> useFilterCascader(): UseFilterCascaderResult [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-filter-cascader/use-filter-cascader.ts:44]
       ↳ Gives what the Filter list offers and ticks, and the filter its ticks write.
      └─> useCallback(…)(fields: readonly EventFilterField[]): CascaderNode[] [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-filter-cascader/use-filter-cascader.ts:54]
        └─> createFilterItems(…): CascaderNode<unknown>[] [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-filter-cascader/use-filter-cascader.ts:82]
           ↳ The attributes to filter by, each with the values it takes beneath it; the tag roots sit under a Tag row.
          └─> listPickFields(fields: readonly EventFilterField[]): EventFilterField[] [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-filter-cascader/use-filter-cascader.ts:194]
             ↳ The fields a list can filter by: those that pick among a set of values.
```

**16. `GroupStrip`** — depth ≥ 6 · orphan-root

```text
🚀 GroupStrip(properties: Readonly<GroupStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/group-strip.tsx:28]
   ↳ Renders the Group button, opening a searchable list to group by, with one facet per run of levels.
  └─> useGroupStrip(properties: Readonly<UseGroupStripProperties>): UseGroupStripResult [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/use-group-strip.ts:30]
     ↳ Gives the Group strip's model: its title, tree and one facet for each run of levels, over the link's grouping and the…
    └─> useGroupQuery(…): UseGroupQueryResult [projects/caelundas/caelundas-web/src/hooks/query/use-group-query/use-group-query.ts:27]
       ↳ Reads the link's grouping and writes its changes, mirroring the tags a level picks as filter rules in the same entry.
      └─> useMemo(…)(): EventGroupField[] [projects/caelundas/caelundas-web/src/hooks/query/use-group-query/use-group-query.ts:41]
        └─> createEventGroupFields(facets: readonly FacetFieldsFragment[]): EventGroupField[] [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.utilities.ts:42]
           ↳ The fields events group by: one per tag root in facet order, then the start's and the end's periods, derived from each…
          └─> describeRoot(facet: FacetFieldsFragment): string [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.utilities.ts:152]
             ↳ What a tag root means: its note from the tag data, or one derived from its name for a root with none.
```

**17. `LayoutStrip`** — depth 6 · orphan-root

```text
🚀 LayoutStrip(properties: Readonly<LayoutStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/layout-strip/layout-strip.tsx:18]
   ↳ Renders the Layout button, opening a searchable tree of the layouts, with one facet naming the one shown.
  └─> useLayoutStrip(properties: Readonly<UseLayoutStripProperties>): UseLayoutStripResult [projects/caelundas/caelundas-web/src/hooks/query-strip/use-layout-strip/use-layout-strip.ts:43]
     ↳ Gives the Layout strip's model: the layouts nested under Calendar, Timeline and Database, and the one shown, written to…
    └─> map(…)(group: UseLayoutGroup): CascaderNode<unknown> [projects/caelundas/caelundas-web/src/hooks/query-strip/use-layout-strip/use-layout-strip.ts:59]
      └─> toGroupNode(group: Readonly<UseLayoutGroup>): CascaderNode [projects/caelundas/caelundas-web/src/hooks/query-strip/use-layout-strip/use-layout-strip.ts:126]
         ↳ A branch of the menu, its layouts or scales beneath it.
        └─> map(…)(…): CascaderNode<unknown> [projects/caelundas/caelundas-web/src/hooks/query-strip/use-layout-strip/use-layout-strip.ts:129]
          └─> toLayoutNode(name: LayoutName): CascaderNode [projects/caelundas/caelundas-web/src/hooks/query-strip/use-layout-strip/use-layout-strip.ts:154]
             ↳ A layout as a row of the menu.
```

**18. `SelectStrip`** — depth ≥ 6 · orphan-root

```text
🚀 SelectStrip(properties: Readonly<SelectStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/select-strip/select-strip.tsx:24]
   ↳ Renders the Select button, opening a searchable list of the table's columns or the charts' metrics, with one facet for…
  └─> useSelectStrip(properties: Readonly<UseSelectStripProperties>): UseSelectStripResult [projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip/use-select-strip.ts:21]
     ↳ Gives the Select strip's model: the table's columns or the chart layouts' metrics, by layout.
    └─> useFacetTree(properties: Readonly<UseFacetTreeProperties>): UseFacetTreeResult [projects/caelundas/caelundas-web/src/hooks/query/use-facet-tree/use-facet-tree.ts:49]
       ↳ Builds the option tree of a menu from the facets, listing the roots and tags the generated flag of its capability…
      └─> useMemo(…)(): EventGroupField[] [projects/caelundas/caelundas-web/src/hooks/query/use-facet-tree/use-facet-tree.ts:55]
        └─> createEventGroupFields(facets: readonly FacetFieldsFragment[]): EventGroupField[] [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.utilities.ts:42]
           ↳ The fields events group by: one per tag root in facet order, then the start's and the end's periods, derived from each…
          └─> describeRoot(facet: FacetFieldsFragment): string [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.utilities.ts:152]
             ↳ What a tag root means: its note from the tag data, or one derived from its name for a root with none.
```

**19. `SortStrip`** — depth ≥ 6 · orphan-root

```text
🚀 SortStrip(properties: Readonly<SortStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/sort-strip/sort-strip.tsx:23]
   ↳ Renders the Sort button, opening a searchable list to order groups by, with one facet per sort.
  └─> useSortStrip(properties: Readonly<UseSortStripProperties>): UseSortStripResult [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/use-sort-strip.ts:27]
     ↳ Gives the Sort strip's model: its title, tree and one facet for each sort, over the link's sorts and the layout's…
    └─> useSortLevels(): UseSortLevelsResult [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:32]
       ↳ Gives how the sort strip reads and writes its sorts: the choices a layout offers, each sort's facet, and the sorts a…
      └─> useMetricOptions(): UseMetricOptionsResult [projects/caelundas/caelundas-web/src/hooks/metrics/use-metric-options/use-metric-options.ts:18]
         ↳ Offers the picker's metrics, and resolves the metrics a layout shows.
        └─> useCallback(…)(catalog: Readonly<MetricCatalog>, layout?: LayoutName): CascaderNode[] [projects/caelundas/caelundas-web/src/hooks/metrics/use-metric-options/use-metric-options.ts:50]
          └─> filter(…)(metric: MetricFieldsFragment): boolean [projects/caelundas/caelundas-web/src/hooks/metrics/use-metric-options/use-metric-options.ts:55]
```

**20. `ViewStrip`** — depth ≥ 6 · orphan-root

```text
🚀 ViewStrip(properties: Readonly<ViewStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/view-strip/view-strip.tsx:23]
   ↳ Renders the View button, opening a searchable list of views, with one facet naming the view the link matches, else…
  └─> useViewStrip(properties: Readonly<UseViewStripProperties>): UseViewStripResult [projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:52]
     ↳ Resolves the views the facets offer, names the one the link matches, else Custom, and writes a view picked to the link.
    └─> resolveViews(facets: readonly FacetFieldsFragment[]): ViewMatch[] [projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:432]
       ↳ The views the data can show, in menu order, leaving out any whose tags it lacks.
      └─> resolveRules(…): EventFilterNode[] [projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:384]
         ↳ The filter nodes the definition's tags resolve to, one for each root that has some.
        └─> resolveReferenceNode(…): EventFilterNode | undefined [projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:335]
           ↳ The node a root's tags resolve to: paths as "or" rules, exceptions in an "and"; none when no path is in the data.
          └─> listTagIds(facet: FacetFieldsFragment, paths: readonly string[]): string[] [projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:231]
             ↳ The ids of the tags a root has at the paths, leaving out any it lacks.
```

**21. `loader`** — depth ≥ 6 · orphan-root

```text
🚀 loader(…): Promise<CalendarData> [projects/caelundas/caelundas-web/src/routes/index.tsx:79]
  └─> loadCalendar(search: CalendarSearch): Promise<CalendarData> [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.utilities.ts:108]
     ↳ Reads the events in the view's period, plus a buffer, that pass the filter. Reads are cached by period and filter.
    └─> resolveDays(search: CalendarSearch): { anchor: Date; read: DateSpan; visible: DateSpan; } [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.utilities.ts:358]
       ↳ The day the search anchors on, today without one, and the days the view shows around it, with the buffer read beyond it.
      └─> getLayoutDays(…): LayoutDays [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities.ts:54]
         ↳ The layout's days as UTC midnights, and the period read around them. With no layout, both width defaults are covered.
        └─> getTimelineDays(scale: TimelineScale, anchor: Date): DateSpan [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities.ts:147]
           ↳ The timeline's axis days at a scale, from Sunday for weeks.
          └─> shiftDays(date: Date, days: number): Date [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities.ts:130]
             ↳ An instant a number of whole days later, or earlier for a negative one.
```

**22. `readSkyfieldOverrides`** — depth ≥ 5 · orphan-root

```text
🚀 readSkyfieldOverrides(search: Readonly<Record<string, unknown>>): SkyfieldOverrides [projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:30]
  └─> readStrokes(…): Pick<SkyfieldOverrides, "eclipticColor" | "eclipticOpacity" | "eclipticWidth" | "lineColor" | "lineOpacity" | "lineWidth" | "rejectedKeys"> [projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:217]
     ↳ Reads how the figures and the ecliptic are stroked, naming every key the link gives a value it cannot read.
    └─> readStroke(…): { color: string; opacity: number; rejected: string[]; width: number; } [projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:183]
       ↳ Reads one stroke from the link: `<prefix>Color`, `Opacity` and `Width`, clamped; an unreadable key falls back and is…
      └─> normalizeHexadecimalColor(value: unknown, fallback: string): string [projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:136]
         ↳ Reads a three or six digit hexadecimal color as lowercase `#rrggbb`, or the fallback; a number is never read.
        └─> from(…)(digit: string): string [projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:144]
```

**23. `SkyfieldBackdropMount`** — depth ≥ 5 · orphan-root

```text
🚀 SkyfieldBackdropMount(properties: Readonly<SkyfieldBackdropMountProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/page/skyfield-backdrop/skyfield-backdrop-mount.tsx:23]
   ↳ Renders the skyfield the link asks for behind the page; draws nothing until the sky is built in the browser.
  └─> useSkyfield(): UseSkyfieldResult [projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/use-skyfield.ts:40]
     ↳ Asks the API for the skyfield behind the page as an SVG, keeping the last one until the next arrives.
    └─> useWindowSize(): UseWindowSizeResult [projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-window-size/use-window-size.ts:12]
       ↳ The window's size, read after mount and again once a resize has settled.
      └─> useEffect(…)(): () => void [projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-window-size/use-window-size.ts:21]
        └─> measure(): void [projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-window-size/use-window-size.ts:23]
```

**24. `MetricCatalogProvider`** — depth ≥ 5 · orphan-root

```text
🚀 MetricCatalogProvider(properties: Readonly<MetricCatalogProviderProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layout-database-metrics/components/metric-catalog-provider/metric-catalog-provider.tsx:28]
   ↳ Reads the API's metric catalog once and passes it, its status and a retry to every component beneath, so none threads…
  └─> useCatalogStatus(): UseCatalogStatusResult [projects/caelundas/caelundas-web/src/hooks/metrics/use-catalog-status/use-catalog-status.ts:23]
     ↳ Reads and forgets the kept metric catalog, asks the API for it, and tells how the read stands.
    └─> useBuildMetricCatalog(): UseBuildMetricCatalogResult [projects/caelundas/caelundas-web/src/hooks/metrics/use-catalog-status/hooks/use-build-metric-catalog/use-build-metric-catalog.ts:17]
       ↳ Gives the builder of the metric catalog.
      └─> useCallback(…)(answer: Readonly<MetricCatalogQuery["metricCatalog"]>): MetricCatalog [projects/caelundas/caelundas-web/src/hooks/metrics/use-catalog-status/hooks/use-build-metric-catalog/use-build-metric-catalog.ts:27]
        └─> filter(…)(slug: string): boolean [projects/caelundas/caelundas-web/src/hooks/metrics/use-catalog-status/hooks/use-build-metric-catalog/use-build-metric-catalog.ts:37]
```

**25. `LayoutGroupsProvider`** — depth ≥ 5 · orphan-root

```text
🚀 LayoutGroupsProvider(properties: Readonly<LayoutGroupsProviderProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layouts/components/layout-groups-provider/layout-groups-provider.tsx:19]
   ↳ Holds the table's closed groups and pages, so the table and the toolbar's strips agree.
  └─> useLayoutGroupExpansion(): UseLayoutGroupExpansionResult [projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-group-expansion/use-layout-group-expansion.ts:17]
     ↳ Gives the page's shared open and loaded groups with what changes them; a layout's own state when no provider holds them.
    └─> useLayoutGroupsState(): UseLayoutGroupsStateResult [projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-groups-state/use-layout-groups-state.ts:19]
       ↳ Reduces the shared group state: toggles, collapse actions and id comparison, unchanged when nothing changes.
      └─> useGroupsRegistry(): UseGroupsRegistryResult [projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-groups-state/hooks/use-groups-registry/use-groups-registry.ts:14]
         ↳ Gives the state once a layout shows its groups or the table's data changes, and compares id lists.
        └─> useCallback(…)(left: readonly string[], right: readonly string[]): boolean [projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-groups-state/hooks/use-groups-registry/use-groups-registry.ts:20]
```

**26. `toDateSearch`** — depth ≥ 5 · orphan-root

```text
🚀 toDateSearch(layout: LayoutName, range: DateRangeValue): DateSearch [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:48]
   ↳ The link's window for a range: the first day and last of a range layout, the timeline's fitting scale, or the first day.
  └─> fitScale(range: DateRangeValue): TimelineScale [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:117]
     ↳ The smallest timeline scale whose span, opened on a range's first day, holds it all.
    └─> getLayoutDays(…): LayoutDays [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities.ts:54]
       ↳ The layout's days as UTC midnights, and the period read around them. With no layout, both width defaults are covered.
      └─> getTimelineDays(scale: TimelineScale, anchor: Date): DateSpan [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities.ts:147]
         ↳ The timeline's axis days at a scale, from Sunday for weeks.
        └─> shiftDays(date: Date, days: number): Date [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities.ts:130]
           ↳ An instant a number of whole days later, or earlier for a negative one.
```

**27. `handleKeyDown`** — depth ≥ 5 · orphan-root

```text
🚀 handleKeyDown(event: KeyboardEvent<HTMLInputElement>): void [projects/caelundas/caelundas-web/src/components/controls/query-menu-tree/query-menu-tree.tsx:77]
  └─> pressKey(kind: "open" | "press", value: string): void [projects/caelundas/caelundas-web/src/components/controls/query-menu-tree/query-menu-tree.tsx:103]
    └─> pressRow(…)(): void [projects/caelundas/caelundas-web/src/components/controls/query-menu-tree/query-menu-tree.tsx:109]
      └─> toggleBranch(value: string): void [projects/caelundas/caelundas-web/src/components/controls/query-menu-tree/query-menu-tree.tsx:74]
        └─> setOpen(…)(previous: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/controls/query-menu-tree/query-menu-tree.tsx:75]
```

**28. `CalendarToolbar`** — depth ≥ 5 · orphan-root

```text
🚀 CalendarToolbar(properties: Readonly<CalendarToolbarProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/page/calendar-toolbar/calendar-toolbar.tsx:25]
   ↳ Renders the toolbar's controls on one line, wrapping when cramped.
  └─> useToolbarSticky(isEnabled: boolean): UseToolbarStickyResult [projects/caelundas/caelundas-web/src/hooks/page/use-toolbar-sticky/use-toolbar-sticky.ts:12]
     ↳ Pins one strip's height of the toolbar to the top, clipping the layout beneath at its edge.
    └─> useLayoutEffect(…)(): () => void [projects/caelundas/caelundas-web/src/hooks/page/use-toolbar-sticky/use-toolbar-sticky.ts:25]
      └─> anonymous(): void [projects/caelundas/caelundas-web/src/hooks/page/use-toolbar-sticky/use-toolbar-sticky.ts:50]
        └─> measure(): void [projects/caelundas/caelundas-web/src/hooks/page/use-toolbar-sticky/use-toolbar-sticky.ts:35]
```

**29. `VirtualList`** — depth ≥ 5 · orphan-root

```text
🚀 VirtualList<Row>(properties: Readonly<VirtualListProperties<Row>>): ReactNode [projects/caelundas/caelundas-web/src/components/layout-states/virtual-list/virtual-list.tsx:41]
   ↳ Renders a vertical list drawing only the rows in view plus a few on each side, with a spacer keeping the scrollbar true.
  └─> useVirtualList(…): UseVirtualListResult<Row> [projects/caelundas/caelundas-web/src/hooks/page/use-virtual-list/use-virtual-list.ts:15]
     ↳ Gives the virtual list the rows in view, their tops, and the handler for its scrolling.
    └─> useViewportSize(viewport: HTMLElement | null): UseViewportSizeResult [projects/caelundas/caelundas-web/src/hooks/page/use-viewport-size/use-viewport-size.ts:15]
       ↳ Gives the size of an element, as often as it changes; a phone's screen of rows until it is measured.
      └─> useEffect(…)(): () => void [projects/caelundas/caelundas-web/src/hooks/page/use-viewport-size/use-viewport-size.ts:29]
        └─> anonymous(entries: ResizeObserverEntry[]): void [projects/caelundas/caelundas-web/src/hooks/page/use-viewport-size/use-viewport-size.ts:30]
```

**30. `EventOverflowList`** — depth ≥ 5 · orphan-root

```text
🚀 EventOverflowList(properties: Readonly<EventOverflowListProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/events/event-overflow-list/event-overflow-list.tsx:31]
   ↳ Renders a month cell's "+N more" day as a list drawing only the rows on screen.
  └─> useOverflowRows(): UseOverflowRowsResult [projects/caelundas/caelundas-web/src/hooks/events/use-overflow-rows/use-overflow-rows.ts:19]
     ↳ Gives a busy day's rows: the day's events in order, with each row's key and height.
    └─> useTable(): UseTableResult [projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-table/use-table.ts:20]
       ↳ Resolves the table's columns, widths and rows, and writes each event's cell text, time and day listing.
      └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/hooks/query-data/use-calendar-days/use-calendar-days.ts:13]
         ↳ Writes zoned midnights and tells a whole month.
        └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/hooks/query-data/use-calendar-days/use-calendar-days.ts:18]
```

**31. `CalendarAllDayControl`** — depth ≥ 5 · orphan-root

```text
🚀 CalendarAllDayControl(properties: Readonly<CalendarAllDayControlProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day-control.tsx:50]
   ↳ An "All day" button: a click steps to the next state, a right click lists all three.
  └─> useAllDay(): UseAllDayResult [projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-layout-calendar-fitting-count/hooks/use-all-day/use-all-day.ts:16]
     ↳ Decides how many pills fit the all-day row, its next mode, each day's groups as pills or cards, and its label.
    └─> useWeekNumber(): UseWeekNumberResult [projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-week-number/use-week-number.ts:16]
       ↳ Gives the week number function.
      └─> useCallback(…)(sunday: string): number [projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-week-number/use-week-number.ts:25]
        └─> addCalendarDays(day: string, count: number): string [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities.ts:26]
           ↳ The calendar day a number of days after a `YYYY-MM-DD` one, or before it for a negative number.
```

**32. `CalendarAllDay`** — depth ≥ 5 · orphan-root

```text
🚀 CalendarAllDay(properties: Readonly<CalendarAllDayProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day.tsx:41]
   ↳ Renders the all-day row as Icon pills, Name pills or open Cards, beside its one button.
  └─> useAllDay(): UseAllDayResult [projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-layout-calendar-fitting-count/hooks/use-all-day/use-all-day.ts:16]
     ↳ Decides how many pills fit the all-day row, its next mode, each day's groups as pills or cards, and its label.
    └─> useWeekNumber(): UseWeekNumberResult [projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-week-number/use-week-number.ts:16]
       ↳ Gives the week number function.
      └─> useCallback(…)(sunday: string): number [projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-week-number/use-week-number.ts:25]
        └─> addCalendarDays(day: string, count: number): string [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities.ts:26]
           ↳ The calendar day a number of days after a `YYYY-MM-DD` one, or before it for a negative number.
```

**33. `CalendarMonthGrid`** — depth ≥ 5 · orphan-root

```text
🚀 CalendarMonthGrid(properties: Readonly<CalendarMonthGridProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/layout-calendar-month/components/calendar-month-grid/calendar-month-grid.tsx:44]
   ↳ Renders the month: an All month bar, a weekday header, then each week's bar over its day cells.
  └─> useMonth(): UseMonthResult [projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-month/use-month.ts:20]
     ↳ Gives the month's Sunday-to-Saturday weeks and files each event under the days it runs through.
    └─> useMonthFiles(): UseMonthFilesResult [projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-month/hooks/use-month-files/use-month-files.ts:14]
       ↳ Gives month files functions.
      └─> useCallback(…)(…): { from: string; through: string; } [projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-month/hooks/use-month-files/use-month-files.ts:104]
        └─> formatCalendarDate(date: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities.ts:38]
           ↳ Writes the zone's calendar day for an instant as `YYYY-MM-DD`, the search parameter's form.
```

**34. `ChartBarTooltip`** — depth ≥ 5 · orphan-root

```text
🚀 ChartBarTooltip(properties: Readonly<ChartBarTooltipProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layout-database-charts/components/chart-bar-tooltip/chart-bar-tooltip.tsx:27]
   ↳ Renders the hovered group's label and change, then the first pieces of its bar with their values and shares, and the…
  └─> useCharts(): UseChartsResult [projects/caelundas/caelundas-web/src/hooks/metrics/use-charts/use-charts.ts:16]
     ↳ Builds each chart's bars, series, paint and notice, and cycles its metric sort.
    └─> useChartColors(): UseChartColorsResult [projects/caelundas/caelundas-web/src/hooks/metrics/use-charts/hooks/use-chart-colors/use-chart-colors.ts:14]
       ↳ Colors every metric group by id: a tag's own color, else a shade near its parent's.
      └─> useColorDerive(): UseColorDeriveResult [projects/caelundas/caelundas-web/src/hooks/query-data/use-color-derive/use-color-derive.ts:11]
         ↳ Derives a child's color from its parent's, spreading hue across siblings, and reads `#rrggbb` or oklch colors.
        └─> useCallback(…)(…): string [projects/caelundas/caelundas-web/src/hooks/query-data/use-color-derive/use-color-derive.ts:17]
```

**35. `ChartPlot`** — depth ≥ 5 · orphan-root

```text
🚀 ChartPlot(properties: Readonly<ChartPlotProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layout-database-charts/components/chart-plot/chart-plot.tsx:44]
   ↳ Renders a column for each group, stacked by its subgroups where the metric adds up, with the previous period's beside…
  └─> useCharts(): UseChartsResult [projects/caelundas/caelundas-web/src/hooks/metrics/use-charts/use-charts.ts:16]
     ↳ Builds each chart's bars, series, paint and notice, and cycles its metric sort.
    └─> useChartColors(): UseChartColorsResult [projects/caelundas/caelundas-web/src/hooks/metrics/use-charts/hooks/use-chart-colors/use-chart-colors.ts:14]
       ↳ Colors every metric group by id: a tag's own color, else a shade near its parent's.
      └─> useColorDerive(): UseColorDeriveResult [projects/caelundas/caelundas-web/src/hooks/query-data/use-color-derive/use-color-derive.ts:11]
         ↳ Derives a child's color from its parent's, spreading hue across siblings, and reads `#rrggbb` or oklch colors.
        └─> useCallback(…)(…): string [projects/caelundas/caelundas-web/src/hooks/query-data/use-color-derive/use-color-derive.ts:17]
```

**36. `TotalsChange`** — depth ≥ 5 · orphan-root

```text
🚀 TotalsChange(properties: Readonly<TotalsChangeProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/event-groups/event-group-database-totals/components/totals-change/totals-change.tsx:28]
   ↳ Renders how a metric moved against the previous period: an arrow, the signed percent, and the previous value; nothing…
  └─> useMetricCompact(): UseMetricCompactResult [projects/caelundas/caelundas-web/src/hooks/metrics/use-metric-compact/use-metric-compact.ts:15]
     ↳ Writes a metric's number in little room: durations as three abbreviated units, anything else in full.
    └─> useMetricValues(): UseMetricValuesResult [projects/caelundas/caelundas-web/src/hooks/metrics/use-metric-values/use-metric-values.ts:22]
       ↳ Reads and writes metric values and changes: a value as text, and how it moved from the previous period.
      └─> useDurationSpan(): UseDurationSpanResult [projects/caelundas/caelundas-web/src/hooks/metrics/use-metric-values/hooks/use-duration-span/use-duration-span.ts:20]
         ↳ Writes a duration in minutes as its largest units, such as `8 years, 11 months` or `3 h 20 min`.
        └─> useCallback(…)(minutes: number, options?: Readonly<DurationSpanOptions> | undefined): string [projects/caelundas/caelundas-web/src/hooks/metrics/use-metric-values/hooks/use-duration-span/use-duration-span.ts:27]
```

**37. `TotalsGroupList`** — depth ≥ 5 · orphan-root

```text
🚀 TotalsGroupList(properties: Readonly<TotalsGroupListProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/events/event-database-totals/components/totals-group-list/totals-group-list.tsx:40]
   ↳ Renders groups as cards that open into their subgroups' cards.
  └─> useTotals(): UseTotalsResult [projects/caelundas/caelundas-web/src/hooks/metrics/use-layout-database-totals/hooks/use-totals/use-totals.ts:22]
     ↳ Pairs each total with its metric, and finds each group's value, color and share of the whole.
    └─> useMetricValues(): UseMetricValuesResult [projects/caelundas/caelundas-web/src/hooks/metrics/use-metric-values/use-metric-values.ts:22]
       ↳ Reads and writes metric values and changes: a value as text, and how it moved from the previous period.
      └─> useDurationSpan(): UseDurationSpanResult [projects/caelundas/caelundas-web/src/hooks/metrics/use-metric-values/hooks/use-duration-span/use-duration-span.ts:20]
         ↳ Writes a duration in minutes as its largest units, such as `8 years, 11 months` or `3 h 20 min`.
        └─> useCallback(…)(minutes: number, options?: Readonly<DurationSpanOptions> | undefined): string [projects/caelundas/caelundas-web/src/hooks/metrics/use-metric-values/hooks/use-duration-span/use-duration-span.ts:27]
```

**38. `EventDatabaseTotals`** — depth ≥ 5 · orphan-root

```text
🚀 EventDatabaseTotals(properties: Readonly<EventDatabaseTotalsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/events/event-database-totals/event-database-totals.tsx:42]
   ↳ Renders a metric's total, change and meter, holding a nested card per group's subtotal.
  └─> useTotals(): UseTotalsResult [projects/caelundas/caelundas-web/src/hooks/metrics/use-layout-database-totals/hooks/use-totals/use-totals.ts:22]
     ↳ Pairs each total with its metric, and finds each group's value, color and share of the whole.
    └─> useMetricValues(): UseMetricValuesResult [projects/caelundas/caelundas-web/src/hooks/metrics/use-metric-values/use-metric-values.ts:22]
       ↳ Reads and writes metric values and changes: a value as text, and how it moved from the previous period.
      └─> useDurationSpan(): UseDurationSpanResult [projects/caelundas/caelundas-web/src/hooks/metrics/use-metric-values/hooks/use-duration-span/use-duration-span.ts:20]
         ↳ Writes a duration in minutes as its largest units, such as `8 years, 11 months` or `3 h 20 min`.
        └─> useCallback(…)(minutes: number, options?: Readonly<DurationSpanOptions> | undefined): string [projects/caelundas/caelundas-web/src/hooks/metrics/use-metric-values/hooks/use-duration-span/use-duration-span.ts:27]
```

**39. `TableColumnHeads`** — depth ≥ 5 · orphan-root

```text
🚀 TableColumnHeads(properties: Readonly<TableColumnHeadsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layout-database-table/components/table-column-heads/table-column-heads.tsx:27]
   ↳ Renders the header row: each column's name as a pill with a menu to sort, move, or deselect it.
  └─> useTableColumnHeads(): UseTableColumnHeadsResult [projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-table-column-heads/use-table-column-heads.ts:22]
     ↳ Gives what a table's column heads read and write of its sorts, and the actions of each header's menu.
    └─> useSortColumns(): UseSortColumnsResult [projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-table-column-heads/hooks/use-sort-columns/use-sort-columns.ts:18]
       ↳ Reads and writes the sorts a table's columns order by, and gives each column's sort actions.
      └─> useCallback(…)(…): QuerySortLevel[] | undefined [projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-table-column-heads/hooks/use-sort-columns/use-sort-columns.ts:53]
        └─> filter(…)(entry: QuerySortLevel): boolean [projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-table-column-heads/hooks/use-sort-columns/use-sort-columns.ts:61]
```

**40. `omitDraftRules`** — depth 5 · orphan-root

```text
🚀 omitDraftRules(group: EventFilterQuery): EventFilterQuery [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-filter-tree/use-event-filter-tree.ts:71]
   ↳ The tree with every unfinished rule left out, and every group they empty; the root stays, empty or not.
  └─> omitDrafts(nodes: readonly EventFilterNode[]): EventFilterNode[] [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-filter-tree/use-event-filter-tree.ts:78]
     ↳ The nodes that apply: finished rules, and groups that still hold one.
    └─> toEventFilterInput(node: EventFilterNode | undefined): EventFilterGroupInput | null [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-api/events-api.utilities.ts:202]
       ↳ Writes the filter tree as the API's filter input, leaving out unfinished rules and empty groups; an empty tree answers…
      └─> toRuleInput(rule: EventFilterRule): EventFilterRuleInput | null [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-api/events-api.utilities.ts:469]
         ↳ Writes one rule, or answers `null` while it is not finished: a range needs both its ends.
        └─> toRuleValues(value: EventFilterValue | undefined): string[] [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-api/events-api.utilities.ts:496]
           ↳ Writes the values a rule holds as text, dropping the empty ones.
```

**41. `search`** — depth ≥ 5 · orphan-root

```text
🚀 search(…): { page: undefined; filter?: EventFilterQuery | undefined; fold?: string | undefined; group?: readonly EventGroupLevelInput[] | undefined; limit?: number | undefined; "select.columns"?: readonly string[] | undefined; "select.metrics"?: readonly string[] | undefined; sort?: readonly UrlSort[] | undefined; } [projects/caelundas/caelundas-web/src/hooks/query/use-filter-query/use-filter-query.ts:76]
  └─> toFilterSearch(…): QueryParameters [projects/caelundas/caelundas-web/src/hooks/query/use-filter-query/use-filter-query.ts:232]
     ↳ The link after a filter change: the filter, and the group levels whose owned rule it edited or removed.
    └─> syncGrouping(…): readonly EventGroupLevelInput[] [projects/caelundas/caelundas-web/src/hooks/query/use-filter-query/use-filter-query.ts:175]
       ↳ The grouping after a filter change: owned levels take their rule's tags, or the whole root; unchanged otherwise.
      └─> listOwnedValues(…): Map<string, string[]> [projects/caelundas/caelundas-web/src/hooks/query/use-filter-query/use-filter-query.ts:138]
         ↳ The values of every rule the Group facet owns among a filter's top-level rules, by root field.
        └─> readOwnedField(node: Readonly<EventFilterNode>): string | undefined [projects/caelundas/caelundas-web/src/hooks/query/use-filter-query/use-filter-query.ts:161]
           ↳ The tag root a rule mirrors when the Group facet owns it: a plain `group:` union rule.
```

**42. `search`** — depth ≥ 5 · orphan-root

```text
🚀 search(…): { filter: undefined; page: undefined; fold?: string | undefined; group?: readonly EventGroupLevelInput[] | undefined; limit?: number | undefined; "select.columns"?: readonly string[] | undefined; "select.metrics"?: readonly string[] | undefined; sort?: readonly UrlSort[] | undefined; } [projects/caelundas/caelundas-web/src/hooks/query/use-filter-query/use-filter-query.ts:90]
  └─> toFilterSearch(…): QueryParameters [projects/caelundas/caelundas-web/src/hooks/query/use-filter-query/use-filter-query.ts:232]
     ↳ The link after a filter change: the filter, and the group levels whose owned rule it edited or removed.
    └─> syncGrouping(…): readonly EventGroupLevelInput[] [projects/caelundas/caelundas-web/src/hooks/query/use-filter-query/use-filter-query.ts:175]
       ↳ The grouping after a filter change: owned levels take their rule's tags, or the whole root; unchanged otherwise.
      └─> listOwnedValues(…): Map<string, string[]> [projects/caelundas/caelundas-web/src/hooks/query/use-filter-query/use-filter-query.ts:138]
         ↳ The values of every rule the Group facet owns among a filter's top-level rules, by root field.
        └─> readOwnedField(node: Readonly<EventFilterNode>): string | undefined [projects/caelundas/caelundas-web/src/hooks/query/use-filter-query/use-filter-query.ts:161]
           ↳ The tag root a rule mirrors when the Group facet owns it: a plain `group:` union rule.
```

**43. `createValueSegment`** — depth ≥ 5 · orphan-root

```text
🚀 createValueSegment(…): QueryFacetSegmentModel | undefined [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:112]
  └─> createSegment(…): QueryFacetSegmentModel [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:77]
    └─> describeValue(…): { icon?: EventFilterOption["icon"]; label: string; title: string; } [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:135]
       ↳ What a rule's value says on its button, and in full.
      └─> findIcon(…): React.ReactNode [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:162]
         ↳ The icon of the one option a button names; a pick of several or a range has none.
        └─> find(…)(option: EventFilterOption): boolean [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:168]
```

**44. `listSortNames`** — depth 5 · orphan-root

```text
🚀 listSortNames(…): string[] [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-labels/use-sort-labels.ts:166]
   ↳ The names the sorts' facets show, in order; the default sort's is its own.
  └─> labelSortFacet(…): string [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-labels/use-sort-labels.ts:151]
     ↳ The name a sort's facet shows: a metric's label, else the sort's.
    └─> labelSort(sort: QuerySortLevel, fields: readonly EventGroupField[]): string [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-labels/use-sort-labels.ts:123]
       ↳ The name a sort's facet shows: its key's, or for a tag its root's, then the tag when it is not the root's own.
      └─> labelKey(key: null | QuerySortKey | undefined): string [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-labels/use-sort-labels.ts:112]
         ↳ The name of a sort option, or the key itself when it is not one.
        └─> find(…)(…): boolean [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-labels/use-sort-labels.ts:114]
```

**45. `dropUnofferedTags`** — depth 5 · orphan-root

```text
🚀 dropUnofferedTags(…): Partial<QueryParameters> | undefined [projects/caelundas/caelundas-web/src/hooks/page/use-unoffered-tags/use-unoffered-tags.ts:123]
   ↳ What the link changes to drop the tags a menu leaves out; nothing when none is named.
  └─> cleanFilter(…): EventFilterGroup | undefined [projects/caelundas/caelundas-web/src/hooks/page/use-unoffered-tags/use-unoffered-tags.ts:65]
     ↳ The filter without the unoffered tags its rules pick, a rule left with none dropped; the same filter when none was left…
    └─> keepNodes(…): EventFilterNode[] [projects/caelundas/caelundas-web/src/hooks/page/use-unoffered-tags/use-unoffered-tags.ts:204]
       ↳ The nodes without unoffered picks; a rule or group left empty goes.
      └─> keepRule(…): EventFilterRule | undefined [projects/caelundas/caelundas-web/src/hooks/page/use-unoffered-tags/use-unoffered-tags.ts:250]
         ↳ A rule without the unoffered tags it picks, or nothing when it had picks and none are left.
        └─> keepPicks(…): readonly Pick[] [projects/caelundas/caelundas-web/src/hooks/page/use-unoffered-tags/use-unoffered-tags.ts:232]
           ↳ The picks without the unoffered ones; the same list when none was left out.
```

**46. `IndexCalendar`** — depth ≥ 5 · orphan-root

```text
🚀 IndexCalendar(…): ReactNode [projects/caelundas/caelundas-web/src/routes/index.tsx:94]
   ↳ Renders the calendar, with the query operations that read and write the link.
  └─> useGroupQuery(…): UseGroupQueryResult [projects/caelundas/caelundas-web/src/hooks/query/use-group-query/use-group-query.ts:27]
     ↳ Reads the link's grouping and writes its changes, mirroring the tags a level picks as filter rules in the same entry.
    └─> useMemo(…)(): EventGroupField[] [projects/caelundas/caelundas-web/src/hooks/query/use-group-query/use-group-query.ts:41]
      └─> createEventGroupFields(facets: readonly FacetFieldsFragment[]): EventGroupField[] [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.utilities.ts:42]
         ↳ The fields events group by: one per tag root in facet order, then the start's and the end's periods, derived from each…
        └─> describeRoot(facet: FacetFieldsFragment): string [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.utilities.ts:152]
           ↳ What a tag root means: its note from the tag data, or one derived from its name for a root with none.
```

**47. `SkeletonToolbar`** — depth 4 · orphan-root

```text
🚀 SkeletonToolbar(properties: Readonly<SkeletonToolbarProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layouts/components/layouts-skeleton/components/skeleton-toolbar/skeleton-toolbar.tsx:25]
   ↳ Draws the toolbar's facets, wrapped into the rows it holds: six on a phone, three or four on a tablet or wider by…
  └─> useListKeys(prefix: string, count: number): UseListKeysResult [projects/caelundas/caelundas-web/src/hooks/page/use-list-keys/use-list-keys.ts:10]
     ↳ Names the items of a list that never reorders, so each can be a key.
    └─> useMemo(…)(): string[] [projects/caelundas/caelundas-web/src/hooks/page/use-list-keys/use-list-keys.ts:15]
      └─> from(…)(_: unknown, index: number): string [projects/caelundas/caelundas-web/src/hooks/page/use-list-keys/use-list-keys.ts:16]
```

**48. `SkeletonChartCard`** — depth 4 · orphan-root

```text
🚀 SkeletonChartCard(properties: Readonly<SkeletonChartCardProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layout-states/layout-skeleton/components/skeleton-chart-card/skeleton-chart-card.tsx:24]
   ↳ Draws a chart: its icon, name and sort button, a note, and a plot of ruled columns of varied height with axis labels.
  └─> useListKeys(prefix: string, count: number): UseListKeysResult [projects/caelundas/caelundas-web/src/hooks/page/use-list-keys/use-list-keys.ts:10]
     ↳ Names the items of a list that never reorders, so each can be a key.
    └─> useMemo(…)(): string[] [projects/caelundas/caelundas-web/src/hooks/page/use-list-keys/use-list-keys.ts:15]
      └─> from(…)(_: unknown, index: number): string [projects/caelundas/caelundas-web/src/hooks/page/use-list-keys/use-list-keys.ts:16]
```

**49. `SkeletonTotalCard`** — depth 4 · orphan-root

```text
🚀 SkeletonTotalCard(properties: Readonly<SkeletonTotalCardProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layout-states/layout-skeleton/components/skeleton-total-card/skeleton-total-card.tsx:23]
   ↳ Draws a Totals card: its icon and name, a large value, a note, and a bordered subtotal for each group with a share bar.
  └─> useListKeys(prefix: string, count: number): UseListKeysResult [projects/caelundas/caelundas-web/src/hooks/page/use-list-keys/use-list-keys.ts:10]
     ↳ Names the items of a list that never reorders, so each can be a key.
    └─> useMemo(…)(): string[] [projects/caelundas/caelundas-web/src/hooks/page/use-list-keys/use-list-keys.ts:15]
      └─> from(…)(_: unknown, index: number): string [projects/caelundas/caelundas-web/src/hooks/page/use-list-keys/use-list-keys.ts:16]
```

**50. `LayoutSkeleton`** — depth 4 · orphan-root

```text
🚀 LayoutSkeleton(properties: Readonly<LayoutSkeletonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layout-states/layout-skeleton/layout-skeleton.tsx:35]
   ↳ Renders the grid of blocks a metric layout shows while it loads: the Charts' chart cards or the Totals' cards.
  └─> useListKeys(prefix: string, count: number): UseListKeysResult [projects/caelundas/caelundas-web/src/hooks/page/use-list-keys/use-list-keys.ts:10]
     ↳ Names the items of a list that never reorders, so each can be a key.
    └─> useMemo(…)(): string[] [projects/caelundas/caelundas-web/src/hooks/page/use-list-keys/use-list-keys.ts:15]
      └─> from(…)(_: unknown, index: number): string [projects/caelundas/caelundas-web/src/hooks/page/use-list-keys/use-list-keys.ts:16]
```

**51. `SkeletonColumns`** — depth 4 · orphan-root

```text
🚀 SkeletonColumns(properties: Readonly<SkeletonColumnsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/skeleton-columns/skeleton-columns.tsx:25]
   ↳ Draws a column for each day: its head, an all-day bar, and events down ruled hours, beside a gutter of hour labels.
  └─> useListKeys(prefix: string, count: number): UseListKeysResult [projects/caelundas/caelundas-web/src/hooks/page/use-list-keys/use-list-keys.ts:10]
     ↳ Names the items of a list that never reorders, so each can be a key.
    └─> useMemo(…)(): string[] [projects/caelundas/caelundas-web/src/hooks/page/use-list-keys/use-list-keys.ts:15]
      └─> from(…)(_: unknown, index: number): string [projects/caelundas/caelundas-web/src/hooks/page/use-list-keys/use-list-keys.ts:16]
```

**52. `LayoutDatabaseTableSkeleton`** — depth 4 · orphan-root

```text
🚀 LayoutDatabaseTableSkeleton(properties: Readonly<LayoutDatabaseTableSkeletonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layout-database-table/components/layout-database-table-skeleton/layout-database-table-skeleton.tsx:29]
   ↳ Draws column heads, then group rows with count pills and event rows with name and time pills.
  └─> useListKeys(prefix: string, count: number): UseListKeysResult [projects/caelundas/caelundas-web/src/hooks/page/use-list-keys/use-list-keys.ts:10]
     ↳ Names the items of a list that never reorders, so each can be a key.
    └─> useMemo(…)(): string[] [projects/caelundas/caelundas-web/src/hooks/page/use-list-keys/use-list-keys.ts:15]
      └─> from(…)(_: unknown, index: number): string [projects/caelundas/caelundas-web/src/hooks/page/use-list-keys/use-list-keys.ts:16]
```

**53. `LayoutTimelineSkeleton`** — depth 4 · orphan-root

```text
🚀 LayoutTimelineSkeleton(properties: Readonly<LayoutTimelineSkeletonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layout-timeline/components/layout-timeline-skeleton/layout-timeline-skeleton.tsx:28]
   ↳ Draws the timeline's list of groups with their counts beside a time scale and a bar on each row.
  └─> useListKeys(prefix: string, count: number): UseListKeysResult [projects/caelundas/caelundas-web/src/hooks/page/use-list-keys/use-list-keys.ts:10]
     ↳ Names the items of a list that never reorders, so each can be a key.
    └─> useMemo(…)(): string[] [projects/caelundas/caelundas-web/src/hooks/page/use-list-keys/use-list-keys.ts:15]
      └─> from(…)(_: unknown, index: number): string [projects/caelundas/caelundas-web/src/hooks/page/use-list-keys/use-list-keys.ts:16]
```

**54. `getPickerRange`** — depth 4 · orphan-root

```text
🚀 getPickerRange(…): DateRangeValue [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:248]
   ↳ The days a layout shows now, which the picker opens on: the month layout's own month, not its leading and trailing days.
  └─> getPeriod(mode: DatePickerMode, day: string, offset?: number): DateRangeValue [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:223]
     ↳ The span of a mode that holds a day, moved a number of spans along.
    └─> getMonthSpan(day: string, months: number, offset: number): DateRangeValue [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:204]
       ↳ The days from the first of a span's months to the day before the month after the last.
      └─> toDay(instant: number): string [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:383]
         ↳ A UTC instant as its `YYYY-MM-DD` day.
```

**55. `getRangeMode`** — depth 4 · orphan-root

```text
🚀 getRangeMode(range: DateRangeValue): DatePickerMode [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:273]
   ↳ The finest mode whose span the range is, or the day mode for a range that is none of them.
  └─> getPeriod(mode: DatePickerMode, day: string, offset?: number): DateRangeValue [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:223]
     ↳ The span of a mode that holds a day, moved a number of spans along.
    └─> getMonthSpan(day: string, months: number, offset: number): DateRangeValue [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:204]
       ↳ The days from the first of a span's months to the day before the month after the last.
      └─> toDay(instant: number): string [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:383]
         ↳ A UTC instant as its `YYYY-MM-DD` day.
```

**56. `listPeriodCells`** — depth 4 · orphan-root

```text
🚀 listPeriodCells(mode: GridMode, cursor: number): PeriodCell[] [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:311]
   ↳ The cells of the month, half-year or year grid at a cursor: the year, or the first year of twelve.
  └─> getPeriod(mode: DatePickerMode, day: string, offset?: number): DateRangeValue [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:223]
     ↳ The span of a mode that holds a day, moved a number of spans along.
    └─> getMonthSpan(day: string, months: number, offset: number): DateRangeValue [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:204]
       ↳ The days from the first of a span's months to the day before the month after the last.
      └─> toDay(instant: number): string [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:383]
         ↳ A UTC instant as its `YYYY-MM-DD` day.
```

**57. `listWeekCells`** — depth 4 · orphan-root

```text
🚀 listWeekCells(cursor: string): PeriodCell[] [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:340]
   ↳ The weeks, Sunday to Saturday, that touch the month a cursor opens: one pill each.
  └─> getPeriod(mode: DatePickerMode, day: string, offset?: number): DateRangeValue [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:223]
     ↳ The span of a mode that holds a day, moved a number of spans along.
    └─> getMonthSpan(day: string, months: number, offset: number): DateRangeValue [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:204]
       ↳ The days from the first of a span's months to the day before the month after the last.
      └─> toDay(instant: number): string [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:383]
         ↳ A UTC instant as its `YYYY-MM-DD` day.
```

**58. `shiftMonthCursor`** — depth 4 · orphan-root

```text
🚀 shiftMonthCursor(cursor: string, direction: -1 | 1): string [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:376]
   ↳ Where the arrows move the week grid's cursor: a month.
  └─> getPeriod(mode: DatePickerMode, day: string, offset?: number): DateRangeValue [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:223]
     ↳ The span of a mode that holds a day, moved a number of spans along.
    └─> getMonthSpan(day: string, months: number, offset: number): DateRangeValue [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:204]
       ↳ The days from the first of a span's months to the day before the month after the last.
      └─> toDay(instant: number): string [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:383]
         ↳ A UTC instant as its `YYYY-MM-DD` day.
```

**59. `EventGlyphs`** — depth ≥ 4 · orphan-root

```text
🚀 EventGlyphs(properties: Readonly<EventGlyphsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/events/event-glyphs/event-glyphs.tsx:24]
   ↳ Draws an event's symbols as icons, one per symbol in order; a symbol with no icon is drawn as written.
  └─> useEventIcons(): UseEventIconsResult [projects/caelundas/caelundas-web/src/hooks/events/use-event-icons/use-event-icons.ts:18]
     ↳ Splits an event's symbols into icons, one per symbol in order, and text for what has no icon.
    └─> useSymbolIcons(): UseSymbolIconsResult [projects/caelundas/caelundas-web/src/hooks/events/use-event-icons/hooks/use-symbol-icons/use-symbol-icons.ts:22]
       ↳ Finds the icon files a symbol is drawn with, and the icons they make.
      └─> useCallback(…)(…): { files: readonly (string | undefined)[]; length: number; } [projects/caelundas/caelundas-web/src/hooks/events/use-event-icons/hooks/use-symbol-icons/use-symbol-icons.ts:27]
```

**60. `TagLead`** — depth 4 · orphan-root

```text
🚀 TagLead(properties: Readonly<TagLeadProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/tags/tag-lead/tag-lead.tsx:31]
   ↳ Renders the symbol that leads a name: its glyph or emoji by the calendar's setting, else its icon, else the generic tag…
  └─> useTagLead(icon: string | undefined, label: string): UseTagLeadResult [projects/caelundas/caelundas-web/src/hooks/controls/use-tag-lead/use-tag-lead.ts:17]
     ↳ Gives what leads a name: its symbol, else the icon its name implies, else its icon, else the generic tag icon.
    └─> useIconName(name: string | undefined): UseIconNameResult [projects/caelundas/caelundas-web/src/hooks/controls/use-tag-lead/hooks/use-icon-name/use-icon-name.ts:10]
       ↳ Finds the lucide icon of a name, when lucide has one.
      └─> find(…)(…): boolean [projects/caelundas/caelundas-web/src/hooks/controls/use-tag-lead/hooks/use-icon-name/use-icon-name.ts:14]
```

**61. `createPickModel`** — depth ≥ 4 · orphan-root

```text
🚀 createPickModel(…): PickModel [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:55]
   ↳ How a multi-pick list settles picks: branch boxes pick or clear their rows and show their state; a pick reads as all…
  └─> listBranchTargets(…): Map<string, string[]> [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:125]
     ↳ Each branch above rows that can be picked, with those rows: those that can be picked and hold none that can be…
    └─> listPostOrder(items: readonly CascaderNode[]): CascaderNode[] [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:155]
       ↳ Every node of the trees, each after the nodes beneath it.
      └─> map(…)(…): { node: CascaderNode<unknown>; visited: boolean; } [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:157]
```

**62. `settle`** — depth ≥ 4 · orphan-root

```text
🚀 settle(next: readonly string[]): string[] [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:82]
  └─> settleFullBranches(…): string[] [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:202]
     ↳ The values to keep after a change: full branches go back out, and a cleared one takes its rows.
    └─> listPostOrder(items: readonly CascaderNode[]): CascaderNode[] [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:155]
       ↳ Every node of the trees, each after the nodes beneath it.
      └─> map(…)(…): { node: CascaderNode<unknown>; visited: boolean; } [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:157]
```

**63. `listRows`** — depth ≥ 4 · orphan-root

```text
🚀 listRows(…): QueryMenuRow[] [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:92]
   ↳ The rows to draw: open branches' rows as a tree, or every kept match flat while searching.
  └─> listMatchRows(…): QueryMenuRow[] [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:50]
     ↳ The rows of each kept match of a search, flat; a name found beneath two branches names its branch.
    └─> matchesQuery(node: CascaderNode, query: string): boolean [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:148]
       ↳ Whether an item's name, note or keywords hold every word of the search.
      └─> every(…)(word: string): boolean [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:157]
```

**64. `pressRow`** — depth ≥ 4 · orphan-root

```text
🚀 pressRow(row: QueryMenuRow, toggleOpen: () => void): void [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/use-query-menu-tree.ts:113]
  └─> pickRow(…): void [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/use-query-menu-tree.ts:181]
     ↳ Picks a row: several tick it on or off, one replaces the pick.
    └─> toggleValue(value: readonly string[], one: string): string[] [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/use-query-menu-tree.ts:274]
       ↳ The values with one added, or taken away when it is there.
      └─> filter(…)(entry: string): boolean [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/use-query-menu-tree.ts:276]
```

**65. `QueryMenuTree`** — depth ≥ 4 · orphan-root

```text
🚀 QueryMenuTree(properties: Readonly<QueryMenuTreeProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/controls/query-menu-tree/query-menu-tree.tsx:46]
   ↳ Renders a searchable tree of options, opened and closed by a caret or the keys, picked by a press or Enter.
  └─> useQueryMenuTree(): UseQueryMenuTreeResult [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/use-query-menu-tree.ts:28]
     ↳ Gives how a menu's tree finds, keeps, opens, picks and draws its rows, and what a press or a key does.
    └─> useQueryMenuPress(): UseQueryMenuPressResult [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:18]
       ↳ Gives what a list does when a pick changes, and how its rows, picks and settings are read.
      └─> useQueryMenuItems(): UseQueryMenuItemsResult [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-items/use-query-menu-items.ts:9]
         ↳ Gives how a cascader's rows are found, kept, opened and drawn.
```

**66. `dropHiddenSorts`** — depth 4 · orphan-root

```text
🚀 dropHiddenSorts(…): readonly QuerySortLevel[] | undefined [projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip-scope/use-select-strip-scope.ts:39]
   ↳ The sorts left once columns are unselected: Tags, Event count and metrics stay, the rest only with their column; none…
  └─> isSortOfColumn(…): boolean [projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip-scope/use-select-strip-scope.ts:69]
     ↳ Whether a sort needs no column, or the one it orders by is among those offered.
    └─> some(…)(root: EventGroupField): boolean [projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip-scope/use-select-strip-scope.ts:85]
      └─> some(…)(node: GroupNodeOption): boolean [projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip-scope/use-select-strip-scope.ts:86]
```

**67. `replaceSortAt`** — depth 4 · orphan-root

```text
🚀 replaceSortAt(…): QuerySortLevel[] [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:255]
   ↳ The sorts after the one at an index is replaced by a picked value, keeping its place and direction.
  └─> parseSortToken(token: string): QuerySortLevel | undefined [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:210]
     ↳ The sort a ticked value names, ascending, or nothing for a stale value.
    └─> parseMetrics(value: unknown): string[] | undefined [projects/caelundas/caelundas-web/src/components/layouts/layout-database-metrics/layout-database-metrics.utilities.ts:11]
       ↳ Reads a link's metrics, a slug or a list: old names become slugs; non-slugs and repeats are dropped.
      └─> toMetricSlug(value: unknown): string | undefined [projects/caelundas/caelundas-web/src/components/layouts/layout-database-metrics/layout-database-metrics.utilities.ts:30]
         ↳ A metric's slug as a link wrote it: a slug, or an old name taken for its slug; nothing for anything else.
```

**68. `toSorts`** — depth 4 · orphan-root

```text
🚀 toSorts(next: readonly string[], previous: readonly QuerySortLevel[]): QuerySortLevel[] [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:365]
   ↳ The sorts after a list click: sorts still ticked keep their place and direction, newly ticked ones follow, ascending;…
  └─> parseSortToken(token: string): QuerySortLevel | undefined [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:210]
     ↳ The sort a ticked value names, ascending, or nothing for a stale value.
    └─> parseMetrics(value: unknown): string[] | undefined [projects/caelundas/caelundas-web/src/components/layouts/layout-database-metrics/layout-database-metrics.utilities.ts:11]
       ↳ Reads a link's metrics, a slug or a list: old names become slugs; non-slugs and repeats are dropped.
      └─> toMetricSlug(value: unknown): string | undefined [projects/caelundas/caelundas-web/src/components/layouts/layout-database-metrics/layout-database-metrics.utilities.ts:30]
         ↳ A metric's slug as a link wrote it: a slug, or an old name taken for its slug; nothing for anything else.
```

**69. `EventMenuSubmenu`** — depth ≥ 4 · orphan-root

```text
🚀 EventMenuSubmenu(properties: Readonly<EventMenuSubmenuProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/events/event-menu/components/event-menu-submenu/event-menu-submenu.tsx:37]
   ↳ Renders one submenu of the event menu, its tags then its timings; with nothing to offer it renders nothing.
  └─> useEventMenuSubmenu(): UseEventMenuSubmenuResult [projects/caelundas/caelundas-web/src/hooks/events/use-event-menu-submenu/use-event-menu-submenu.ts:20]
     ↳ Gives the event submenu's tag tree, tag change diffing, and timing item renderer.
    └─> useEventTagChanges(): UseEventTagChangesResult [projects/caelundas/caelundas-web/src/hooks/events/use-event-menu-submenu/hooks/use-event-tag-changes/use-event-tag-changes.ts:11]
       ↳ Gives the diff of a tag picker's selection against an event menu's rows.
      └─> useCallback(…)(…): { checked: boolean; id: string; }[] [projects/caelundas/caelundas-web/src/hooks/events/use-event-menu-submenu/hooks/use-event-tag-changes/use-event-tag-changes.ts:18]
```

**70. `TagPills`** — depth ≥ 4 · orphan-root

```text
🚀 TagPills(properties: Readonly<TagPillsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/tags/tag-pills/tag-pills.tsx:23]
   ↳ Draws each tag as a pill tinted in its tree's color, with its path from the root as the title.
  └─> usePill(): UsePillResult [projects/caelundas/caelundas-web/src/hooks/controls/use-pill/use-pill.ts:20]
     ↳ Gives the properties that set a pill to draw a group or a tag.
    └─> useNameTint(): UseNameTintResult [projects/caelundas/caelundas-web/src/hooks/events/use-name-tint/use-name-tint.ts:13]
       ↳ Gives a colored event's name tint, as the calendar's pills draw it.
      └─> useCallback(…)(color: null | string, percent?: number): CSSProperties | undefined [projects/caelundas/caelundas-web/src/hooks/events/use-name-tint/use-name-tint.ts:18]
```

**71. `EventCard`** — depth ≥ 4 · orphan-root

```text
🚀 EventCard(properties: Readonly<EventCardProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/events/event-card/event-card.tsx:25]
   ↳ Renders an event's hover card: its symbols, English name, when it is, and tags as pills, laid out by the card it sits…
  └─> useEventFormat(): UseEventFormatResult [projects/caelundas/caelundas-web/src/hooks/query-data/use-event-format/use-event-format.ts:19]
     ↳ Writes event times, ranges, spans and durations, day headings, and the full description screen readers get.
    └─> useEventStamps(): UseEventStampsResult [projects/caelundas/caelundas-web/src/hooks/query-data/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:10]
       ↳ Gives the writers of an instant in a zone: its year, its time of day, and its day and time.
      └─> useCallback(…)(date: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/hooks/query-data/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:19]
```

**72. `EventCalendarBlock`** — depth ≥ 4 · orphan-root

```text
🚀 EventCalendarBlock(properties: Readonly<EventCalendarBlockProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/events/event-calendar/components/event-calendar-block/event-calendar-block.tsx:29]
   ↳ Draws one event as a card at its own start, with its times and its right-click menu.
  └─> useEventFormat(): UseEventFormatResult [projects/caelundas/caelundas-web/src/hooks/query-data/use-event-format/use-event-format.ts:19]
     ↳ Writes event times, ranges, spans and durations, day headings, and the full description screen readers get.
    └─> useEventStamps(): UseEventStampsResult [projects/caelundas/caelundas-web/src/hooks/query-data/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:10]
       ↳ Gives the writers of an instant in a zone: its year, its time of day, and its day and time.
      └─> useCallback(…)(date: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/hooks/query-data/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:19]
```

**73. `EventCalendarList`** — depth ≥ 4 · orphan-root

```text
🚀 EventCalendarList(properties: Readonly<EventCalendarListProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/events/event-calendar/components/event-calendar-list/event-calendar-list.tsx:29]
   ↳ Draws an event as a row of its time, its pill and the hover card, under a right click menu.
  └─> useEventFormat(): UseEventFormatResult [projects/caelundas/caelundas-web/src/hooks/query-data/use-event-format/use-event-format.ts:19]
     ↳ Writes event times, ranges, spans and durations, day headings, and the full description screen readers get.
    └─> useEventStamps(): UseEventStampsResult [projects/caelundas/caelundas-web/src/hooks/query-data/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:10]
       ↳ Gives the writers of an instant in a zone: its year, its time of day, and its day and time.
      └─> useCallback(…)(date: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/hooks/query-data/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:19]
```

**74. `CalendarBlockSpans`** — depth ≥ 4 · orphan-root

```text
🚀 CalendarBlockSpans(properties: Readonly<CalendarBlockSpansProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/event-groups/event-group-calendar/components/event-group-calendar-block/components/calendar-block-spans/calendar-block-spans.tsx:34]
   ↳ Draws events as a time grid: cards at their start and length, in lanes where they overlap.
  └─> useGroupBlock(): UseGroupBlockResult [projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-group-block/use-group-block.ts:20]
     ↳ Places a group block's subgroup spans as a time grid: each span's range, percent position and lane.
    └─> useBlockSpans(): UseBlockSpansResult [projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-group-block/hooks/use-block-spans/use-block-spans.ts:17]
       ↳ Gives the spans of subgroups, and the style that places a span in its block.
      └─> useCallback(…)(groups: readonly EventGroupNode[]): GroupSpan[] [projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-group-block/hooks/use-block-spans/use-block-spans.ts:27]
```

**75. `EventGroupCalendarBlock`** — depth ≥ 4 · orphan-root

```text
🚀 EventGroupCalendarBlock(properties: Readonly<EventGroupCalendarBlockProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/event-groups/event-group-calendar/components/event-group-calendar-block/event-group-calendar-block.tsx:39]
   ↳ Draws a group's events that run together: its pill and, open, a card per event or subgroup.
  └─> usePill(): UsePillResult [projects/caelundas/caelundas-web/src/hooks/controls/use-pill/use-pill.ts:20]
     ↳ Gives the properties that set a pill to draw a group or a tag.
    └─> useNameTint(): UseNameTintResult [projects/caelundas/caelundas-web/src/hooks/events/use-name-tint/use-name-tint.ts:13]
       ↳ Gives a colored event's name tint, as the calendar's pills draw it.
      └─> useCallback(…)(color: null | string, percent?: number): CSSProperties | undefined [projects/caelundas/caelundas-web/src/hooks/events/use-name-tint/use-name-tint.ts:18]
```

**76. `EventGroupCalendarCard`** — depth ≥ 4 · orphan-root

```text
🚀 EventGroupCalendarCard(properties: Readonly<EventGroupCalendarCardProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/event-groups/event-group-calendar/components/event-group-calendar-card/event-group-calendar-card.tsx:30]
   ↳ Draws a group as its pill; open, the pill is the header of a card and its events or subgroups nest beneath.
  └─> useOpenGroups(): UseOpenGroupsResult [projects/caelundas/caelundas-web/src/hooks/events/use-open-groups/use-open-groups.ts:16]
     ↳ Decides which group cards start open, how a card is classed and tinted, and how opening toggles.
    └─> useNameTint(): UseNameTintResult [projects/caelundas/caelundas-web/src/hooks/events/use-name-tint/use-name-tint.ts:13]
       ↳ Gives a colored event's name tint, as the calendar's pills draw it.
      └─> useCallback(…)(color: null | string, percent?: number): CSSProperties | undefined [projects/caelundas/caelundas-web/src/hooks/events/use-name-tint/use-name-tint.ts:18]
```

**77. `TimeLabelMenu`** — depth ≥ 4 · orphan-root

```text
🚀 TimeLabelMenu(properties: Readonly<TimeLabelMenuProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/time-labels/time-label-menu/time-label-menu.tsx:44]
   ↳ A right-click menu on its children: the levels they open, the current one left out.
  └─> useTimeLabelLevels(): UseTimeLabelLevelsResult [projects/caelundas/caelundas-web/src/hooks/events/use-time-label/hooks/use-time-label-levels/use-time-label-levels.ts:16]
     ↳ Gives the levels a time label's menu opens, the current one marked.
    └─> useCallback(…)(current: TimeLabelLevel): TimeLabelLevelItem[] [projects/caelundas/caelundas-web/src/hooks/events/use-time-label/hooks/use-time-label-levels/use-time-label-levels.ts:21]
      └─> map(…)(…): { Icon: LucideIcon; isCurrent: boolean; label: string; level: "month" | "week" | "day"; } [projects/caelundas/caelundas-web/src/hooks/events/use-time-label/hooks/use-time-label-levels/use-time-label-levels.ts:22]
```

**78. `EventRow`** — depth ≥ 4 · orphan-root

```text
🚀 EventRow(properties: Readonly<EventRowProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/events/event-row/event-row.tsx:34]
   ↳ Renders one event as a list row: time, color, symbols, name, then its duration and tags as pills.
  └─> useEventFormat(): UseEventFormatResult [projects/caelundas/caelundas-web/src/hooks/query-data/use-event-format/use-event-format.ts:19]
     ↳ Writes event times, ranges, spans and durations, day headings, and the full description screen readers get.
    └─> useEventStamps(): UseEventStampsResult [projects/caelundas/caelundas-web/src/hooks/query-data/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:10]
       ↳ Gives the writers of an instant in a zone: its year, its time of day, and its day and time.
      └─> useCallback(…)(date: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/hooks/query-data/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:19]
```

**79. `CalendarOpenGroups`** — depth ≥ 4 · orphan-root

```text
🚀 CalendarOpenGroups(properties: Readonly<CalendarOpenGroupsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/calendar-open-groups/calendar-open-groups.tsx:53]
   ↳ Draws a day's groups as pills; an open one is a tinted card, its header the pill, its events or subgroups nested…
  └─> useOpenGroups(): UseOpenGroupsResult [projects/caelundas/caelundas-web/src/hooks/events/use-open-groups/use-open-groups.ts:16]
     ↳ Decides which group cards start open, how a card is classed and tinted, and how opening toggles.
    └─> useNameTint(): UseNameTintResult [projects/caelundas/caelundas-web/src/hooks/events/use-name-tint/use-name-tint.ts:13]
       ↳ Gives a colored event's name tint, as the calendar's pills draw it.
      └─> useCallback(…)(color: null | string, percent?: number): CSSProperties | undefined [projects/caelundas/caelundas-web/src/hooks/events/use-name-tint/use-name-tint.ts:18]
```

**80. `CalendarMonthCell`** — depth ≥ 4 · orphan-root

```text
🚀 CalendarMonthCell(properties: Readonly<CalendarMonthCellProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/layout-calendar-month/components/calendar-month-cell/calendar-month-cell.tsx:47]
   ↳ Renders a day cell: its number, which alone opens its week, and its events as groups that open in place.
  └─> useEventFormat(): UseEventFormatResult [projects/caelundas/caelundas-web/src/hooks/query-data/use-event-format/use-event-format.ts:19]
     ↳ Writes event times, ranges, spans and durations, day headings, and the full description screen readers get.
    └─> useEventStamps(): UseEventStampsResult [projects/caelundas/caelundas-web/src/hooks/query-data/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:10]
       ↳ Gives the writers of an instant in a zone: its year, its time of day, and its day and time.
      └─> useCallback(…)(date: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/hooks/query-data/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:19]
```

**81. `LayoutDatabaseMetrics`** — depth ≥ 4 · orphan-root

```text
🚀 LayoutDatabaseMetrics(properties: Readonly<LayoutDatabaseMetricsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layout-database-metrics/layout-database-metrics.tsx:38]
   ↳ Renders the Charts or the Totals, the one the layout names, over the same days, filter, grouping and metrics, once the…
  └─> useMetricOptions(): UseMetricOptionsResult [projects/caelundas/caelundas-web/src/hooks/metrics/use-metric-options/use-metric-options.ts:18]
     ↳ Offers the picker's metrics, and resolves the metrics a layout shows.
    └─> useCallback(…)(catalog: Readonly<MetricCatalog>, layout?: LayoutName): CascaderNode[] [projects/caelundas/caelundas-web/src/hooks/metrics/use-metric-options/use-metric-options.ts:50]
      └─> filter(…)(metric: MetricFieldsFragment): boolean [projects/caelundas/caelundas-web/src/hooks/metrics/use-metric-options/use-metric-options.ts:55]
```

**82. `TableTagCell`** — depth ≥ 4 · orphan-root

```text
🚀 TableTagCell(properties: Readonly<TableTagCellProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layout-database-table/components/table-tag-cell/table-tag-cell.tsx:23]
   ↳ Renders the tags an event has beneath a path, each as an opaque pill of its icon or symbol and its name.
  └─> useTable(): UseTableResult [projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-table/use-table.ts:20]
     ↳ Resolves the table's columns, widths and rows, and writes each event's cell text, time and day listing.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/hooks/query-data/use-calendar-days/use-calendar-days.ts:13]
       ↳ Writes zoned midnights and tells a whole month.
      └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/hooks/query-data/use-calendar-days/use-calendar-days.ts:18]
```

**83. `EventDatabase`** — depth ≥ 4 · orphan-root

```text
🚀 EventDatabase(properties: Readonly<EventDatabaseProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layout-database-table/components/event-database/event-database.tsx:30]
   ↳ Renders an event as a table row, a cell for each column, the first indented beneath its groups.
  └─> useTable(): UseTableResult [projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-table/use-table.ts:20]
     ↳ Resolves the table's columns, widths and rows, and writes each event's cell text, time and day listing.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/hooks/query-data/use-calendar-days/use-calendar-days.ts:13]
       ↳ Writes zoned midnights and tells a whole month.
      └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/hooks/query-data/use-calendar-days/use-calendar-days.ts:18]
```

**84. `EventGroupDatabase`** — depth ≥ 4 · orphan-root

```text
🚀 EventGroupDatabase(properties: Readonly<EventGroupDatabaseProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layout-database-table/components/event-group-database/event-group-database.tsx:38]
   ↳ Renders a group as a row with a cell per column: the group column holds its pill, the rest count distinct values.
  └─> useTableGroups(): UseTableGroupsResult [projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-table-groups/use-table-groups.ts:20]
     ↳ Counts each group's distinct column values, lists its ids, levels and first path, and keeps the groups the API listed.
    └─> useTableCells(): UseTableCellsResult [projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-table-cells/use-table-cells.ts:17]
       ↳ Gives what the table writes in a cell: its times and tags, and which columns lead or show a time.
      └─> useCallback(…)(date: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-table-cells/use-table-cells.ts:22]
```

**85. `TableMoreRow`** — depth ≥ 4 · orphan-root

```text
🚀 TableMoreRow(properties: Readonly<TableMoreRowProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layout-database-table/components/table-more-row/table-more-row.tsx:26]
   ↳ Renders a row, all of it one button, that loads a list's next page when pressed.
  └─> useTableGroupRow(): UseTableGroupRowResult [projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-table-group-row/use-table-group-row.ts:19]
     ↳ Places each group row's color, name tint, header height, indent and sticky top.
    └─> useColorDerive(): UseColorDeriveResult [projects/caelundas/caelundas-web/src/hooks/query-data/use-color-derive/use-color-derive.ts:11]
       ↳ Derives a child's color from its parent's, spreading hue across siblings, and reads `#rrggbb` or oklch colors.
      └─> useCallback(…)(…): string [projects/caelundas/caelundas-web/src/hooks/query-data/use-color-derive/use-color-derive.ts:17]
```

**86. `TableHeaderCell`** — depth ≥ 4 · orphan-root

```text
🚀 TableHeaderCell(properties: Readonly<TableHeaderCellProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layout-database-table/components/table-header-cell/table-header-cell.tsx:44]
   ↳ Renders a column's name as a pill with its sort arrow and a menu to sort, move, or deselect it.
  └─> useTable(): UseTableResult [projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-table/use-table.ts:20]
     ↳ Resolves the table's columns, widths and rows, and writes each event's cell text, time and day listing.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/hooks/query-data/use-calendar-days/use-calendar-days.ts:13]
       ↳ Writes zoned midnights and tells a whole month.
      └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/hooks/query-data/use-calendar-days/use-calendar-days.ts:18]
```

**87. `TableSizer`** — depth ≥ 4 · orphan-root

```text
🚀 TableSizer(properties: Readonly<TableSizerProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layout-database-table/components/table-sizer/table-sizer.tsx:21]
   ↳ Renders an unseen row that gives a fixed-layout table its column widths, so two tables line up.
  └─> useTable(): UseTableResult [projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-table/use-table.ts:20]
     ↳ Resolves the table's columns, widths and rows, and writes each event's cell text, time and day listing.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/hooks/query-data/use-calendar-days/use-calendar-days.ts:13]
       ↳ Writes zoned midnights and tells a whole month.
      └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/hooks/query-data/use-calendar-days/use-calendar-days.ts:18]
```

**88. `TableHeadStrip`** — depth ≥ 4 · orphan-root

```text
🚀 TableHeadStrip(properties: Readonly<TableHeadStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layout-database-table/components/table-head-strip/table-head-strip.tsx:28]
   ↳ Renders the column heads above the scroll container, so rows never pass behind them; the body's scroll moves it…
  └─> useTable(): UseTableResult [projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-table/use-table.ts:20]
     ↳ Resolves the table's columns, widths and rows, and writes each event's cell text, time and day listing.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/hooks/query-data/use-calendar-days/use-calendar-days.ts:13]
       ↳ Writes zoned midnights and tells a whole month.
      └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/hooks/query-data/use-calendar-days/use-calendar-days.ts:18]
```

**89. `EventGroupTimeline`** — depth ≥ 4 · orphan-root

```text
🚀 EventGroupTimeline(properties: Readonly<EventGroupTimelineProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/event-groups/event-group-timeline/event-group-timeline.tsx:45]
   ↳ Renders a timeline row's name, led by its own symbol and tinted with its group's color; a lane with no name stays blank.
  └─> useEventGroupTimeline(): UseEventGroupTimelineResult [projects/caelundas/caelundas-web/src/hooks/events/use-event-group-timeline/use-event-group-timeline.ts:15]
     ↳ Draws a group row's caret and its name pill's class and tint.
    └─> useNameTint(): UseNameTintResult [projects/caelundas/caelundas-web/src/hooks/events/use-name-tint/use-name-tint.ts:13]
       ↳ Gives a colored event's name tint, as the calendar's pills draw it.
      └─> useCallback(…)(color: null | string, percent?: number): CSSProperties | undefined [projects/caelundas/caelundas-web/src/hooks/events/use-name-tint/use-name-tint.ts:18]
```

**90. `EventClusterDialog`** — depth ≥ 4 · orphan-root

```text
🚀 EventClusterDialog(properties: Readonly<EventClusterDialogProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/events/event-cluster-dialog/event-cluster-dialog.tsx:41]
   ↳ Renders the events a cluster stands for, in order of start, as a list that draws only the rows on screen.
  └─> useClusterRows(): UseClusterRowsResult [projects/caelundas/caelundas-web/src/hooks/events/use-cluster-rows/use-cluster-rows.ts:13]
     ↳ Gives a cluster list's row key and height, each row one event's.
    └─> useEventRowHeight(): UseEventRowHeightResult [projects/caelundas/caelundas-web/src/hooks/events/use-event-row-height/use-event-row-height.ts:21]
       ↳ Gives the height of an event row, its name and duration plus a line per wrapped tag line.
      └─> useCallback(…)(tags: readonly EventTagFieldsFragment[], width: number): number [projects/caelundas/caelundas-web/src/hooks/events/use-event-row-height/use-event-row-height.ts:28]
```

**91. `toggle`** — depth ≥ 4 · orphan-root

```text
🚀 toggle(…): string[] [projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls.ts:29]
  └─> toggleFigure(…): string[] [projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls.ts:162]
     ↳ Shows or hides one constellation's figure among those chosen, renaming the choice tersely: `all`, the zodiac plus…
    └─> isZodiacWhole(shown: ReadonlySet<string>, listing: readonly ConstellationListing[]): boolean [projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls.ts:67]
       ↳ Whether every figure of the zodiac is among those shown.
      └─> filter(…)(constellation: ConstellationListing): boolean [projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls.ts:71]
```

**92. `createEventFilterFields`** — depth 4 · orphan-root

```text
🚀 createEventFilterFields(facets: readonly FacetFieldsFragment[]): EventFilterField[] [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-filter-fields/use-event-filter-fields.ts:55]
   ↳ Builds the filter fields: one per tag root in the facets, then the derived fields; a root named like one of those is…
  └─> toTagField(facet: FacetFieldsFragment): EventFilterField [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-filter-fields/use-event-filter-fields.ts:98]
     ↳ Builds the field for one tag root.
    └─> isNumericFacet(facet: FacetFieldsFragment): boolean [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-filter-fields/use-event-filter-fields.ts:91]
       ↳ Whether every tag beneath a root ends in a number, such as "Harmonic 6", so the root reads as a number to compare.
      └─> every(…)(…): boolean [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-filter-fields/use-event-filter-fields.ts:92]
```

**93. `DatePickerFooter`** — depth ≥ 4 · orphan-root

```text
🚀 DatePickerFooter(properties: Readonly<DatePickerFooterProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/page/calendar-date-picker/components/date-picker-footer/date-picker-footer.tsx:28]
   ↳ Renders the range as text with its day count, a hint, and a Go to today button.
  └─> useCalendarDatePicker(): UseCalendarDatePickerResult [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:37]
     ↳ Gives the date picker's periods, grids, labels and links: what a range, a layout and a mode say.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/hooks/query-data/use-calendar-days/use-calendar-days.ts:13]
       ↳ Writes zoned midnights and tells a whole month.
      └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/hooks/query-data/use-calendar-days/use-calendar-days.ts:18]
```

**94. `DatePickerModes`** — depth ≥ 4 · orphan-root

```text
🚀 DatePickerModes(properties: Readonly<DatePickerModesProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/page/calendar-date-picker/components/date-picker-modes/date-picker-modes.tsx:30]
   ↳ Renders the strip of modes, from Day to Year, that sets how a click picks days.
  └─> useCalendarDatePicker(): UseCalendarDatePickerResult [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:37]
     ↳ Gives the date picker's periods, grids, labels and links: what a range, a layout and a mode say.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/hooks/query-data/use-calendar-days/use-calendar-days.ts:13]
       ↳ Writes zoned midnights and tells a whole month.
      └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/hooks/query-data/use-calendar-days/use-calendar-days.ts:18]
```

**95. `DatePickerPeriods`** — depth ≥ 4 · orphan-root

```text
🚀 DatePickerPeriods(properties: Readonly<DatePickerPeriodsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/page/calendar-date-picker/components/date-picker-periods/date-picker-periods.tsx:31]
   ↳ Renders a grid of months, half-years or years, with arrows between years; a cell picks its span.
  └─> useCalendarDatePicker(): UseCalendarDatePickerResult [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:37]
     ↳ Gives the date picker's periods, grids, labels and links: what a range, a layout and a mode say.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/hooks/query-data/use-calendar-days/use-calendar-days.ts:13]
       ↳ Writes zoned midnights and tells a whole month.
      └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/hooks/query-data/use-calendar-days/use-calendar-days.ts:18]
```

**96. `DatePickerWeeks`** — depth ≥ 4 · orphan-root

```text
🚀 DatePickerWeeks(properties: Readonly<DatePickerWeeksProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/page/calendar-date-picker/components/date-picker-weeks/date-picker-weeks.tsx:28]
   ↳ Renders a pill for each week touching a month, such as Nov 22 – 28, with arrows between months; a pill picks its week.
  └─> useCalendarDatePicker(): UseCalendarDatePickerResult [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:37]
     ↳ Gives the date picker's periods, grids, labels and links: what a range, a layout and a mode say.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/hooks/query-data/use-calendar-days/use-calendar-days.ts:13]
       ↳ Writes zoned midnights and tells a whole month.
      └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/hooks/query-data/use-calendar-days/use-calendar-days.ts:18]
```

**97. `DatePickerPanel`** — depth ≥ 4 · orphan-root

```text
🚀 DatePickerPanel(properties: Readonly<DatePickerPanelProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/page/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:41]
   ↳ Renders mode pills over the calendar, week pills or grid of its mode; every pick applies at once.
  └─> useCalendarDatePicker(): UseCalendarDatePickerResult [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:37]
     ↳ Gives the date picker's periods, grids, labels and links: what a range, a layout and a mode say.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/hooks/query-data/use-calendar-days/use-calendar-days.ts:13]
       ↳ Writes zoned midnights and tells a whole month.
      └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/hooks/query-data/use-calendar-days/use-calendar-days.ts:18]
```

**98. `countActiveEventFilterRules`** — depth 4 · orphan-root

```text
🚀 countActiveEventFilterRules(node: EventFilterNode): number [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-filter-tree/use-event-filter-tree.ts:40]
   ↳ Counts the rules in a tree that are finished, which are the ones the query applies, however deeply they are nested.
  └─> toEventFilterInput(node: EventFilterNode | undefined): EventFilterGroupInput | null [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-api/events-api.utilities.ts:202]
     ↳ Writes the filter tree as the API's filter input, leaving out unfinished rules and empty groups; an empty tree answers…
    └─> toRuleInput(rule: EventFilterRule): EventFilterRuleInput | null [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-api/events-api.utilities.ts:469]
       ↳ Writes one rule, or answers `null` while it is not finished: a range needs both its ends.
      └─> toRuleValues(value: EventFilterValue | undefined): string[] [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-api/events-api.utilities.ts:496]
         ↳ Writes the values a rule holds as text, dropping the empty ones.
```

**99. `setOperator`** — depth ≥ 4 · orphan-root

```text
🚀 setOperator(…): EventFilterGroup [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:187]
   ↳ The tree with a rule on another operator; its value stays only for an operator that takes the same kind.
  └─> rewrite(…)(…): { operator: string; value: EventFilterValue | undefined; id: string; negated?: boolean; path: string[]; type: "rule"; } [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:196]
    └─> getArity(field: Readonly<EventFilterField>, operator: string): string [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:63]
       ↳ The kind of value an operator takes: none, one, a list, or a range.
      └─> find(…)(candidate: EventFilterOperator): boolean [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:65]
```

**100. `createFilterFacets`** — depth ≥ 4 · orphan-root

```text
🚀 createFilterFacets(…): QueryFacetModel[] [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:140]
  └─> createRuleFacets(…): QueryFacetModel[] [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:87]
    └─> filter(…)(candidate: EventFilterField): boolean [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:92]
      └─> isOwnedField(id: string): boolean [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:222]
         ↳ Whether the date range facet owns a field: the date itself and the Weekday in its menu.
```

**101. `handleKeyDown`** — depth ≥ 4 · orphan-root

```text
🚀 handleKeyDown(event: KeyboardEvent<HTMLInputElement>): void [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-value-editor/use-filter-value-editor.ts:43]
  └─> handleApply(): void [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-value-editor/use-filter-value-editor.ts:31]
    └─> map(…)(text: string): string | number | null [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-value-editor/use-filter-value-editor.ts:32]
      └─> toValue(…): string | number | null [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-value-editor/use-filter-value-editor.ts:80]
         ↳ What an input's text means: a number within the bounds for a number input, else the text; nothing for a blank.
```

**102. `FilterValueEditor`** — depth 4 · orphan-root

```text
🚀 FilterValueEditor(properties: Readonly<FilterValueEditorProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/filter-value-editor/filter-value-editor.tsx:46]
   ↳ Renders the input or inputs that set a rule's value; Enter or Apply writes it.
  └─> useFilterValueEditor(options: Readonly<UseFilterValueEditorOptions>): UseFilterValueEditorResult [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-value-editor/use-filter-value-editor.ts:15]
     ↳ Gives the text of a rule's inputs and what typing and applying do: a number input writes a number, a blank nothing.
    └─> useState(…)(): string[] [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-value-editor/use-filter-value-editor.ts:21]
      └─> readTexts(value: EventFilterValue | undefined, count: 1 | 2): string[] [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-value-editor/use-filter-value-editor.ts:61]
         ↳ The text of each input a value fills.
```

**103. `onValueChange`** — depth ≥ 4 · orphan-root

```text
🚀 onValueChange([picked]: string[]): void [projects/caelundas/caelundas-web/src/hooks/query-strip/use-layout-strip/use-layout-strip.ts:61]
  └─> toChange(picked: string, layout: LayoutName): LayoutQueryChange | undefined [projects/caelundas/caelundas-web/src/hooks/query-strip/use-layout-strip/use-layout-strip.ts:98]
     ↳ What a pick writes: a layout, or a timeline scale with the timeline shown first; nothing otherwise.
    └─> parseLayoutName(value: unknown): LayoutName | undefined [projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/layout-names.utilities.ts:30]
       ↳ Reads a value as a layout, or nothing; an old link may spell it in capitals.
      └─> toLowerText(value: unknown): unknown [projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/layout-names.utilities.ts:44]
         ↳ A text in lowercase, any other value as it is.
```

**104. `PageStrip`** — depth 4 · orphan-root

```text
🚀 PageStrip(properties: Readonly<PageStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/page-strip/page-strip.tsx:35]
   ↳ Renders the Page button, then arrows around the rows shown, all opening the page sizes and pages.
  └─> usePageStrip(properties: Readonly<UsePageStripProperties>): UsePageStripResult [projects/caelundas/caelundas-web/src/hooks/query-strip/use-page-strip/use-page-strip.ts:24]
     ↳ Gives the Page strip's model: the list of pages and the sizes, the range shown and the steps between pages, written to…
    └─> listPages(page: PageData): CascaderNode[] [projects/caelundas/caelundas-web/src/hooks/query-strip/use-page-strip/use-page-strip.ts:116]
       ↳ A row for each page, with the rows it covers at its right.
      └─> getPageRange(page: number, limit: number, total: number): string [projects/caelundas/caelundas-web/src/hooks/query-strip/use-page-strip/use-page-strip.ts:96]
         ↳ The rows a page covers in the whole list, such as "26–50"; the last page ends where the list does.
```

**105. `search`** — depth ≥ 4 · orphan-root

```text
🚀 search(…): QueryParameters [projects/caelundas/caelundas-web/src/hooks/query/use-select-query/use-select-query.ts:50]
  └─> toColumnsSearch(…): QueryParameters [projects/caelundas/caelundas-web/src/hooks/query/use-select-query/use-select-query.ts:71]
     ↳ The link after a column change: a column no longer shown keeps no sort, and the first page returns.
    └─> toUrlSorts(levels: readonly QuerySortLevel[] | undefined): undefined | UrlSort[] [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas.ts:363]
       ↳ The link's sorts for sort levels; a missing direction is ascending.
      └─> toUrlSort(level: QuerySortLevel): UrlSort [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas.ts:383]
         ↳ The link's sort for a level.
```

**106. `onValueChange`** — depth ≥ 4 · orphan-root

```text
🚀 onValueChange(next: string[]): void [projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip/hooks/use-select-metrics/use-select-metrics.ts:88]
  └─> toMetricList(next: readonly string[], previous: readonly string[]): string[] [projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip/hooks/use-select-metrics/use-select-metrics.ts:106]
     ↳ The metrics after a list click: ticked ones keep their place, newly ticked ones follow; one always stays, so the last…
    └─> parseMetrics(value: unknown): string[] | undefined [projects/caelundas/caelundas-web/src/components/layouts/layout-database-metrics/layout-database-metrics.utilities.ts:11]
       ↳ Reads a link's metrics, a slug or a list: old names become slugs; non-slugs and repeats are dropped.
      └─> toMetricSlug(value: unknown): string | undefined [projects/caelundas/caelundas-web/src/components/layouts/layout-database-metrics/layout-database-metrics.utilities.ts:30]
         ↳ A metric's slug as a link wrote it: a slug, or an old name taken for its slug; nothing for anything else.
```

**107. `onReset`** — depth 4 · orphan-root

```text
🚀 onReset(): void [projects/caelundas/caelundas-web/src/hooks/query/use-sort-query/use-sort-query.ts:41]
  └─> onChange(next: readonly QuerySortLevel[]): void [projects/caelundas/caelundas-web/src/hooks/query/use-sort-query/use-sort-query.ts:29]
    └─> toUrlSorts(levels: readonly QuerySortLevel[] | undefined): undefined | UrlSort[] [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas.ts:363]
       ↳ The link's sorts for sort levels; a missing direction is ascending.
      └─> toUrlSort(level: QuerySortLevel): UrlSort [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas.ts:383]
         ↳ The link's sort for a level.
```

**108. `getSortFacetIcon`** — depth 4 · orphan-root

```text
🚀 getSortFacetIcon(…): ReactNode [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-labels/use-sort-labels.ts:61]
   ↳ The symbol that leads a sort's facet: a metric's own icon, else the sort's.
  └─> findSortMetric(…): MetricFieldsFragment | undefined [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-labels/use-sort-labels.ts:49]
     ↳ The metric a metric sort orders by, or nothing when the catalog lacks it.
    └─> parseMetrics(value: unknown): string[] | undefined [projects/caelundas/caelundas-web/src/components/layouts/layout-database-metrics/layout-database-metrics.utilities.ts:11]
       ↳ Reads a link's metrics, a slug or a list: old names become slugs; non-slugs and repeats are dropped.
      └─> toMetricSlug(value: unknown): string | undefined [projects/caelundas/caelundas-web/src/components/layouts/layout-database-metrics/layout-database-metrics.utilities.ts:30]
         ↳ A metric's slug as a link wrote it: a slug, or an old name taken for its slug; nothing for anything else.
```

**109. `OutsideDataset`** — depth ≥ 3 · orphan-root

```text
🚀 OutsideDataset(properties: Readonly<OutsideDatasetProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layout-states/layout-empty/outside-dataset.tsx:34]
   ↳ Names the dates the data covers and offers to jump to the nearest of them.
  └─> useOutsideDataset(timeZone: string): UseOutsideDatasetResult [projects/caelundas/caelundas-web/src/hooks/page/use-outside-dataset/use-outside-dataset.ts:10]
     ↳ Gives the outside dataset the dates it names, in the data's own time zone.
    └─> useCallback(…)(date: Date): string [projects/caelundas/caelundas-web/src/hooks/page/use-outside-dataset/use-outside-dataset.ts:20]
```

**110. `LayoutCalendarSkeleton`** — depth 3 · orphan-root

```text
🚀 LayoutCalendarSkeleton(properties: Readonly<LayoutCalendarSkeletonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/layout-calendar-skeleton/layout-calendar-skeleton.tsx:23]
   ↳ Draws the month's weekday heads over six weeks of ruled days, each holding event bars and a day number.
  └─> map(…)(…): React.JSX.Element [projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/layout-calendar-skeleton/layout-calendar-skeleton.tsx:53]
    └─> map(…)({ key, width }: { key: string; width: string; }): React.JSX.Element [projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/layout-calendar-skeleton/layout-calendar-skeleton.tsx:59]
```

**111. `LayoutsSkeleton`** — depth ≥ 3 · orphan-root

```text
🚀 LayoutsSkeleton(properties: Readonly<LayoutsSkeletonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layouts/components/layouts-skeleton/layouts-skeleton.tsx:30]
   ↳ Renders the shape of the layout the page opens on, shown while the events load.
  └─> useWideViewport(): UseWideViewportResult [projects/caelundas/caelundas-web/src/hooks/layouts/use-wide-viewport/use-wide-viewport.ts:12]
     ↳ Gives whether the page is as wide as a tablet, and how to watch it cross that width.
    └─> useCallback(…)(): boolean [projects/caelundas/caelundas-web/src/hooks/layouts/use-wide-viewport/use-wide-viewport.ts:22]
```

**112. `TagIcon`** — depth 3 · orphan-root

```text
🚀 TagIcon(properties: Readonly<TagIconProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/tags/tag-icon/tag-icon.tsx:22]
   ↳ Draws a tag's lucide icon by its slug, or nothing when lucide has no icon of that name.
  └─> useIconName(name: string | undefined): UseIconNameResult [projects/caelundas/caelundas-web/src/hooks/controls/use-tag-lead/hooks/use-icon-name/use-icon-name.ts:10]
     ↳ Finds the lucide icon of a name, when lucide has one.
    └─> find(…)(…): boolean [projects/caelundas/caelundas-web/src/hooks/controls/use-tag-lead/hooks/use-icon-name/use-icon-name.ts:14]
```

**113. `findLeftTarget`** — depth 3 · orphan-root

```text
🚀 findLeftTarget(…): { parent: string; steps: number; } | undefined [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-keys/use-query-menu-keys.ts:27]
   ↳ What Left does on a row: close it when open, else its parent and the rows up; none at the top.
  └─> listDrawnRows(…): { branch: boolean; parent: string | undefined; value: string; }[] [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-keys/use-query-menu-keys.ts:52]
     ↳ The tree's drawn rows, each with its parent and whether rows lie beneath; open branches only.
    └─> map(…)(…): { node: CascaderNode<unknown>; parent: undefined; } [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-keys/use-query-menu-keys.ts:62]
```

**114. `listBranchRelations`** — depth ≥ 3 · orphan-root

```text
🚀 listBranchRelations(…): Map<string, Record<NodeRelation, string[]>> [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-parent/use-query-menu-parent.ts:31]
   ↳ Each branch's rows that can be picked: its children, every one beneath it, and those with none beneath them.
  └─> listValues(…): string[] [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-parent/use-query-menu-parent.ts:84]
     ↳ The values of the rows that satisfy a test, a tag taken once.
    └─> uniqueByTag(values: readonly string[]): string[] [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-parent/use-query-menu-parent.ts:135]
       ↳ The row values with a tag that sits beneath several parents taken once.
```

**115. `handleValueChange`** — depth ≥ 3 · orphan-root

```text
🚀 handleValueChange(next: string[]): void [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:44]
  └─> keepPicks(…): string[] [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:151]
     ↳ The picks with each earlier pick of a parent put back: a parent's own box is the only way to change it.
    └─> filter(…)(value: string): boolean [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:162]
```

**116. `keepParentPicks`** — depth ≥ 3 · orphan-root

```text
🚀 keepParentPicks(…): string[] [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:60]
  └─> keepPicks(…): string[] [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:151]
     ↳ The picks with each earlier pick of a parent put back: a parent's own box is the only way to change it.
    └─> filter(…)(value: string): boolean [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:162]
```

**117. `toPickModel`** — depth ≥ 3 · orphan-root

```text
🚀 toPickModel(…): PickModel [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:66]
  └─> buildPickModel(…): PickModel [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:89]
     ↳ How the list reads and settles picks: a branch box as its own tag or its leaves, or plain.
    └─> createTagPickModel(…): PickModel [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:132]
       ↳ How a multi-pick list settles picks when a branch box is its own tag: a press ticks only that row; disabled branches…
```

**118. `readKey`** — depth ≥ 3 · orphan-root

```text
🚀 readKey(…): QueryMenuKeyAction | undefined [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/use-query-menu-tree.ts:44]
  └─> pickKeyAction(…): QueryMenuKeyAction | undefined [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/use-query-menu-tree.ts:155]
     ↳ What a key does: moves the highlight, presses, opens or closes a row.
    └─> find(…)(entry: QueryMenuRow): boolean [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/use-query-menu-tree.ts:172]
```

**119. `listOf`** — depth ≥ 3 · orphan-root

```text
🚀 listOf<Item>(item: z.ZodType<Item>): ReturnType<typeof forgiving<Item[]>> [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas.ts:185]
   ↳ A key holding one item or a list of them, read as a list; none when it holds none.
  └─> forgiving(…): z.ZodOptional<z.ZodPipe<z.ZodUnknown, z.ZodTransform<Output | undefined, unknown>>> [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas.ts:173]
     ↳ A key read with a parser: what does not parse is forgotten, so a stale link still opens.
    └─> transform(…)(value: unknown): Output | undefined [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas.ts:178]
```

**120. `forgiving(…)`** — depth 3 · orphan-root

```text
🚀 forgiving(…)(value: unknown): string | undefined [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas.ts:231]
  └─> parseFoldedStrips(value: unknown): FoldableStrip[] [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas.ts:318]
     ↳ The strips a link lists as folded in one comma-separated value, in the strips' order; unknown names, and any other…
    └─> map(…)(name: string): string [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas.ts:320]
```

**121. `map(…)`** — depth ≥ 3 · orphan-root

```text
🚀 map(…)(…): ["skyfield.ecliptic" | "skyfield" | "skyfield.altBottom" | "skyfield.bottom" | "skyfield.constellations" | "skyfield.debug" | "skyfield.eclipticColor" | "skyfield.eclipticOpacity" | ... 11 more ... | "skyfield.vFov", z.ZodOptional<...>] [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas.ts:260]
  └─> forgiving(…): z.ZodOptional<z.ZodPipe<z.ZodUnknown, z.ZodTransform<Output | undefined, unknown>>> [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas.ts:173]
     ↳ A key read with a parser: what does not parse is forgotten, so a stale link still opens.
    └─> transform(…)(value: unknown): Output | undefined [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas.ts:178]
```

**122. `buildEventGroups`** — depth 3 · orphan-root

```text
🚀 buildEventGroups(…): EventGroupNode[] [projects/caelundas/caelundas-web/src/hooks/query-data/use-event-groups/hooks/use-build-event-groups/use-build-event-groups.ts:54]
   ↳ Groups events into a tree, a level each; an event falls in every group it has a key for.
  └─> describeLevel(…): LevelContext [projects/caelundas/caelundas-web/src/hooks/query-data/use-event-groups/hooks/use-build-event-groups/use-build-event-groups.ts:178]
     ↳ What describes a level's groups: its field, the name of what it splits, and where in a tag root's tree its parent sits.
    └─> nameLevel(…): string [projects/caelundas/caelundas-web/src/hooks/query-data/use-event-groups/hooks/use-build-event-groups/use-build-event-groups.ts:248]
       ↳ The name a level's "No …" group uses: its parent tag's, its field's, or the field's id; the default's over every root's…
```

**123. `colorEventGroups`** — depth 3 · orphan-root

```text
🚀 colorEventGroups(…): EventGroupNode[] [projects/caelundas/caelundas-web/src/hooks/query-data/use-event-groups/hooks/use-color-event-groups/use-color-event-groups.ts:20]
   ↳ Copies a tree with each group colored, a level at a time.
  └─> getGroupColor(…): string | undefined [projects/caelundas/caelundas-web/src/hooks/query-data/use-event-groups/hooks/use-color-event-groups/use-color-event-groups.ts:73]
     ↳ A group's color: its key's in the scheme, else the one most of its events share.
    └─> getDominantColor(events: readonly CalendarEventRecord[]): string | undefined [projects/caelundas/caelundas-web/src/hooks/query-data/use-event-groups/hooks/use-color-event-groups/use-color-event-groups.ts:47]
       ↳ The events' most common color, first met on ties; none if uncolored.
```

**124. `togglePick`** — depth 3 · orphan-root

```text
🚀 togglePick(…): EventFilterGroup [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter-rules/use-event-query-filter-rules.ts:176]
   ↳ The filter with a pick added, or removed when on: values join the field's rule.
  └─> findTarget(…): EventFilterRule | undefined [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter-rules/use-event-query-filter-rules.ts:69]
     ↳ The rule the pick joins: the field's, if its operator is the pick's or the pick holds one value.
    └─> findRule(…): EventFilterRule | undefined [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter-rules/use-event-query-filter-rules.ts:49]
       ↳ The top-level rule on a field, if there is one that is not negated.
```

**125. `listEventTags`** — depth 3 · orphan-root

```text
🚀 listEventTags(…): EventQueryTag[] [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-menu/use-event-query-menu.ts:162]
   ↳ The tags an event carries and those above them, each tag root first and its tags in tree order.
  └─> collectFieldTagIds(…): Set<string> | undefined [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-menu/use-event-query-menu.ts:95]
     ↳ The ids of a field's tags the event carries, with the tags above them, or nothing when the event has none of the field.
    └─> findValueIndex(values: readonly FacetValueFieldsFragment[], id: string, path: string): number [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-menu/use-event-query-menu.ts:137]
       ↳ Where a tag sits among a field's values, by id and path; -1 when it is not there.
```

**126. `summarizeTags`** — depth 3 · orphan-root

```text
🚀 summarizeTags(…): TagSummary [projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-group-tags/use-event-group-tags.ts:277]
   ↳ What a facet says of a level's tags: one name, or a count and the nearest shared parent's plural; names for its tooltip.
  └─> labelRows(…): string [projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-group-tags/use-event-group-tags.ts:95]
     ↳ What a facet says of several tags: parents by name, then leaves by name or count and plural.
    └─> splitRows(…): { leaves: FacetValueFieldsFragment[]; parents: string[]; } [projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-group-tags/use-event-group-tags.ts:247]
       ↳ The rows split into leaves and the names of the parents picked; a parent beneath another picked is left to the tooltip.
```

**127. `toGroupingChange`** — depth ≥ 3 · orphan-root

```text
🚀 toGroupingChange(…): EventGroupLevelInput[] [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-change/use-group-strip-change.ts:21]
  └─> resolveEventGrouping(…): EventGroupLevelInput[] [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.utilities.ts:252]
     ↳ Keeps the levels that make sense: a field the data has, repeating only straight after itself one tag deeper.
    └─> resolveLevel(…): ResolvedGroupLevel | undefined [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.utilities.ts:384]
       ↳ Brings a level within its field: a derived field takes no parent, a tag field a parent it has.
```

**128. `toGrouping`** — depth 3 · orphan-root

```text
🚀 toGrouping(…): EventGroupLevelInput[] [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-change/use-group-strip-change.ts:137]
   ↳ The grouping the ticked values mean: kept levels keep their place, new ones follow, senseless ones drop, up to the…
  └─> resolveEventGrouping(…): EventGroupLevelInput[] [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.utilities.ts:252]
     ↳ Keeps the levels that make sense: a field the data has, repeating only straight after itself one tag deeper.
    └─> resolveLevel(…): ResolvedGroupLevel | undefined [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.utilities.ts:384]
       ↳ Brings a level within its field: a derived field takes no parent, a tag field a parent it has.
```

**129. `getCollapseHandlers`** — depth ≥ 3 · orphan-root

```text
🚀 getCollapseHandlers(…): { onCollapseAll: (() => void) | undefined; onExpandAll: (() => void) | undefined; } [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/hooks/use-group-levels/use-group-levels.ts:94]
   ↳ What a facet's menu offers for its run's levels: collapse all, expand all, in the table and timeline.
  └─> hasGroupRows(layout: LayoutName): boolean [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/hooks/use-group-levels/use-group-levels.ts:133]
     ↳ Whether a layout has groups of rows to open and close: the table, the timeline and the metric layouts.
    └─> isMetricLayout(layout: LayoutName | undefined): layout is MetricLayoutName [projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/layout-names.utilities.ts:18]
       ↳ Whether a layout measures the events, drawing metrics and not the events.
```

**130. `getGroupHint`** — depth 3 · orphan-root

```text
🚀 getGroupHint(layout: LayoutName): string | undefined [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/hooks/use-group-levels/use-group-levels.ts:126]
   ↳ What the strip says where the first group only colors: the month, week and day have no rows to section.
  └─> hasGroupRows(layout: LayoutName): boolean [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/hooks/use-group-levels/use-group-levels.ts:133]
     ↳ Whether a layout has groups of rows to open and close: the table, the timeline and the metric layouts.
    └─> isMetricLayout(layout: LayoutName | undefined): layout is MetricLayoutName [projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/layout-names.utilities.ts:18]
       ↳ Whether a layout measures the events, drawing metrics and not the events.
```

**131. `describe`** — depth ≥ 3 · orphan-root

```text
🚀 describe(…): { checked: boolean; count: { picked: number; total: number; } | undefined; id: string; onSelect: () => void; } [projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-query-group/use-event-query-group.ts:90]
  └─> countTag(…): { picked: number; total: number; } | undefined [projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-query-group/use-event-query-group.ts:129]
     ↳ A parent tag's count: how many of the tags beneath it are ticked over all of them; none without tags beneath.
    └─> filter(…)(id: string): boolean [projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-query-group/use-event-query-group.ts:139]
```

**132. `onReverse`** — depth ≥ 3 · orphan-root

```text
🚀 onReverse(): void [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:326]
  └─> flipSortAt(sorts: readonly QuerySortLevel[], index: number): QuerySortLevel[] [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:162]
     ↳ The same sorts with the one at an index turned the other way round.
    └─> map(…)(sort: QuerySortLevel, position: number): QuerySortLevel [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:166]
```

**133. `toSortValue`** — depth 3 · orphan-root

```text
🚀 toSortValue(sorts: readonly QuerySortLevel[]): string[] [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:400]
   ↳ The values ticked for sorts: one for each.
  └─> map(…)(sort: QuerySortLevel): string [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:401]
    └─> toSortToken(sort: QuerySortLevel): string [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:387]
       ↳ A sort's token in the list: its key, or the tag a tag sort ranks by after a prefix.
```

**134. `EventPill`** — depth ≥ 3 · orphan-root

```text
🚀 EventPill(properties: Readonly<EventPillProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/controls/pill/components/event-pill/event-pill.tsx:31]
   ↳ Draws an event as its glyphs; a screen reader gets the name and description in full.
  └─> useEventLabel(): UseEventLabelResult [projects/caelundas/caelundas-web/src/hooks/events/use-event-label/use-event-label.ts:17]
     ↳ Splits an event's name into symbols and English words, starting where its note says.
    └─> useCallback(…)(event: CalendarEventRecord): EventLabel [projects/caelundas/caelundas-web/src/hooks/events/use-event-label/use-event-label.ts:22]
```

**135. `TimeLabel`** — depth ≥ 3 · orphan-root

```text
🚀 TimeLabel(properties: Readonly<TimeLabelProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/time-labels/time-label/time-label.tsx:47]
   ↳ A period's label: a button opening the layout beside it, and a menu of the levels it opens on a right click.
  └─> useTimeLabel(properties: Readonly<UseTimeLabelProperties>): UseTimeLabelResult [projects/caelundas/caelundas-web/src/hooks/events/use-time-label/use-time-label.ts:16]
     ↳ Gives a time label what a click and its menu open through its opener.
    └─> useCallback(…)(target: TimeLabelLevel): void [projects/caelundas/caelundas-web/src/hooks/events/use-time-label/use-time-label.ts:28]
```

**136. `CalendarGroupList`** — depth ≥ 3 · orphan-root

```text
🚀 CalendarGroupList(properties: Readonly<CalendarGroupListProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/calendar-group-list/calendar-group-list.tsx:33]
   ↳ Lists a group's events as outlined pills that fill in and wrap, every one of them.
  └─> useNameTint(): UseNameTintResult [projects/caelundas/caelundas-web/src/hooks/events/use-name-tint/use-name-tint.ts:13]
     ↳ Gives a colored event's name tint, as the calendar's pills draw it.
    └─> useCallback(…)(color: null | string, percent?: number): CSSProperties | undefined [projects/caelundas/caelundas-web/src/hooks/events/use-name-tint/use-name-tint.ts:18]
```

**137. `onToggle`** — depth ≥ 3 · orphan-root

```text
🚀 onToggle(): void [projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day-icons.tsx:91]
  └─> openGroup(id: string): void [projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day-icons.tsx:52]
    └─> setOpen(…)(previous: ReadonlySet<string>): Set<string> [projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day-icons.tsx:53]
```

**138. `onToggle`** — depth ≥ 3 · orphan-root

```text
🚀 onToggle(): void [projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day-icons.tsx:121]
  └─> openGroup(id: string): void [projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day-icons.tsx:52]
    └─> setOpen(…)(previous: ReadonlySet<string>): Set<string> [projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day-icons.tsx:53]
```

**139. `CalendarMonthBand`** — depth ≥ 3 · orphan-root

```text
🚀 CalendarMonthBand(properties: Readonly<CalendarMonthBandProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/layout-calendar-month/components/calendar-month-band/calendar-month-band.tsx:51]
   ↳ A bar of the groups of events running through every day of its span, with the shared state button.
  └─> useEventGroups(): UseEventGroupsResult [projects/caelundas/caelundas-web/src/hooks/query-data/use-event-groups/use-event-groups.ts:20]
     ↳ Gives a group tree: its building from events, ordered as the API listed its groups, and colored for the calendar.
    └─> useBuildEventGroups(): UseBuildEventGroupsResult [projects/caelundas/caelundas-web/src/hooks/query-data/use-event-groups/hooks/use-build-event-groups/use-build-event-groups.ts:36]
       ↳ Gives the function that groups events into a tree, a level each.
```

**140. `TableNameCell`** — depth ≥ 3 · orphan-root

```text
🚀 TableNameCell(properties: Readonly<TableNameCellProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layout-database-table/components/table-name-cell/table-name-cell.tsx:25]
   ↳ Renders an event's name, led by its symbols as icons or as emojis, whichever the calendar's setting says.
  └─> useEventLabel(): UseEventLabelResult [projects/caelundas/caelundas-web/src/hooks/events/use-event-label/use-event-label.ts:17]
     ↳ Splits an event's name into symbols and English words, starting where its note says.
    └─> useCallback(…)(event: CalendarEventRecord): EventLabel [projects/caelundas/caelundas-web/src/hooks/events/use-event-label/use-event-label.ts:22]
```

**141. `readConstants`** — depth 3 · orphan-root

```text
🚀 readConstants(…): Promise<{ dataset: EventsDataset | null; defaultFilter: EventFilterQuery | undefined; views: ResolvedView[]; }> [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.utilities.ts:238]
   ↳ Reads the dataset and the views, with the default one's filter, which the API resolved against the data.
  └─> describeDataset(): Promise<EventsDataset | null> [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-api/events-api.utilities.ts:69]
     ↳ Reads the span and zone of the whole dataset, or nothing when it is empty.
    └─> queryApi(…): Promise<TResult> [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-api/events-api.utilities.ts:172]
       ↳ Runs a typed GraphQL operation at `VITE_CAELUNDAS_API_URL`, throwing the first error the API reports.
```

**142. `onFold`** — depth ≥ 3 · orphan-root

```text
🚀 onFold(): void [projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip/use-query-strip.ts:59]
  └─> write(next: boolean): void [projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip/use-query-strip.ts:49]
    └─> filter(…)(other: "select" | "filter" | "sort" | "group"): boolean [projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip/use-query-strip.ts:51]
```

**143. `onUnfold`** — depth ≥ 3 · orphan-root

```text
🚀 onUnfold(): void [projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip/use-query-strip.ts:62]
  └─> write(next: boolean): void [projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip/use-query-strip.ts:49]
    └─> filter(…)(other: "select" | "filter" | "sort" | "group"): boolean [projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip/use-query-strip.ts:51]
```

**144. `select`** — depth 3 · orphan-root

```text
🚀 select(…): ("select" | "filter" | "sort" | "group")[] [projects/caelundas/caelundas-web/src/hooks/query/use-fold-query/use-fold-query.ts:20]
  └─> parseFoldedStrips(value: unknown): FoldableStrip[] [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas.ts:318]
     ↳ The strips a link lists as folded in one comma-separated value, in the strips' order; unknown names, and any other…
    └─> map(…)(name: string): string [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas.ts:320]
```

**145. `search`** — depth 3 · orphan-root

```text
🚀 search(…): { skyfield?: SkySearchValue | undefined; "skyfield.altBottom"?: SkySearchValue | undefined; "skyfield.bottom"?: SkySearchValue | undefined; ... 16 more ...; "skyfield.vFov"?: SkySearchValue | undefined; } [projects/caelundas/caelundas-web/src/hooks/page/use-skyfield-parameters/use-skyfield-parameters.ts:25]
  └─> omitOldSkyKeys(search: Partial<SkyfieldParameters>): Partial<SkyfieldParameters> [projects/caelundas/caelundas-web/src/hooks/page/use-skyfield-parameters/use-skyfield-parameters.ts:42]
     ↳ A link without the old `sky` spelling of the skyfield keys, so a write leaves only the new.
    └─> filter(…)([key]: [string, SkySearchValue | undefined]): boolean [projects/caelundas/caelundas-web/src/hooks/page/use-skyfield-parameters/use-skyfield-parameters.ts:47]
```

**146. `onPick`** — depth 3 · orphan-root

```text
🚀 onPick(leaf: string): boolean [projects/caelundas/caelundas-web/src/hooks/query-strip/use-display-strip/hooks/use-display-sky/use-display-sky.ts:44]
  └─> pickLeaf(leaf: string, tools: SkyTools): boolean [projects/caelundas/caelundas-web/src/hooks/query-strip/use-display-strip/hooks/use-display-sky/use-display-sky.ts:109]
     ↳ Writes a pick of a Skyfield row to the link.
    └─> find(…)(…): boolean [projects/caelundas/caelundas-web/src/hooks/query-strip/use-display-strip/hooks/use-display-sky/use-display-sky.ts:113]
```

**147. `onValueChange`** — depth ≥ 3 · orphan-root

```text
🚀 onValueChange(next: string[]): void [projects/caelundas/caelundas-web/src/hooks/query-strip/use-display-strip/use-display-strip.ts:99]
  └─> findToggled(previous: readonly string[], next: readonly string[]): string | undefined [projects/caelundas/caelundas-web/src/hooks/query-strip/use-display-strip/use-display-strip.ts:137]
     ↳ The one row a press added to or took from what was ticked, an added one first, as a radio swaps.
    └─> find(…)(leaf: string): boolean [projects/caelundas/caelundas-web/src/hooks/query-strip/use-display-strip/use-display-strip.ts:142]
```

**148. `QueryFacetEllipsis`** — depth 3 · orphan-root

```text
🚀 QueryFacetEllipsis(properties: Readonly<QueryFacetEllipsisProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/controls/query-strip/components/query-facet/components/query-facet-ellipsis/query-facet-ellipsis.tsx:32]
   ↳ Renders the ellipsis button at a facet's right, opening a menu of what the facet can do.
  └─> useQueryFacetEllipsis(…): UseQueryFacetEllipsisResult [projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-facet-ellipsis/use-query-facet-ellipsis.ts:25]
     ↳ Lists a facet ellipsis's options from its capabilities: some only with a handler, the rest disabled without one.
    └─> filter(…)(option: QueryFacetEllipsisOptionModel): boolean [projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-facet-ellipsis/use-query-facet-ellipsis.ts:62]
```

**149. `QueryStripFacet`** — depth ≥ 3 · orphan-root

```text
🚀 QueryStripFacet(properties: Readonly<QueryStripFacetProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/controls/query-strip/components/query-strip-facet/query-strip-facet.tsx:37]
   ↳ Renders a facet's model: its button and segments, each with its tree, and its ellipsis.
  └─> useQueryStripFacet(): UseQueryStripFacetResult [projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip-facet/use-query-strip-facet.ts:24]
     ↳ Gives the menus a facet opens: a one-row facet's list with its row picked, and a several-tag facet's with its tags…
    └─> useQueryMenuItems(): UseQueryMenuItemsResult [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-items/use-query-menu-items.ts:9]
       ↳ Gives how a cascader's rows are found, kept, opened and drawn.
```

**150. `toFilterQuery`** — depth 3 · orphan-root

```text
🚀 toFilterQuery(…): EventFilterGroup [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-filter-cascader/use-filter-cascader.ts:303]
   ↳ The filter ticked values mean: one rule per field with picks, all must hold, after the rules the list does not edit.
  └─> keepRules(…): EventFilterRule[] [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-filter-cascader/use-filter-cascader.ts:141]
     ↳ The rules the list does not edit: not a pick field's own, nor an added field's whose box is clear.
    └─> some(…)(field: EventFilterField): boolean [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-filter-cascader/use-filter-cascader.ts:153]
```

**151. `toFilterValue`** — depth 3 · orphan-root

```text
🚀 toFilterValue(fields: readonly EventFilterField[], query: EventFilterQuery): string[] [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-filter-cascader/use-filter-cascader.ts:331]
   ↳ What to tick for a filter: each value its rules pick, every row of a tag under several parents.
  └─> toPickedValues(field: EventFilterField, picked: readonly string[]): string[] [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-filter-cascader/use-filter-cascader.ts:390]
     ↳ The rows to tick for a field's picked tags: every row of each, a bare value for one no row lists.
    └─> toRowValue(field: EventFilterField, option: EventFilterOption): string [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-filter-cascader/use-filter-cascader.ts:416]
       ↳ One row's value: the field and tag ids, plus the path for a tag under several parents.
```

**152. `canMoveRule`** — depth 3 · orphan-root

```text
🚀 canMoveRule(query: EventFilterQuery, id: string, step: -1 | 1): boolean [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:49]
   ↳ Whether a top-level rule has a neighbor to swap places with, the date range, which stays first, not counting.
  └─> listMovableSlots(query: EventFilterQuery): number[] [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:80]
     ↳ The places of the top-level nodes a rule may swap with: all but the date range.
    └─> isRequiredRule(rule: Readonly<EventFilterRule>): boolean [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:73]
       ↳ Whether a rule must stay: the date range.
```

**153. `moveRule`** — depth 3 · orphan-root

```text
🚀 moveRule(query: EventFilterQuery, id: string, step: -1 | 1): EventFilterQuery [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:121]
   ↳ The tree with a top-level rule swapped with its neighbor before or after it; unchanged when it has none.
  └─> listMovableSlots(query: EventFilterQuery): number[] [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:80]
     ↳ The places of the top-level nodes a rule may swap with: all but the date range.
    └─> isRequiredRule(rule: Readonly<EventFilterRule>): boolean [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:73]
       ↳ Whether a rule must stay: the date range.
```

**154. `handleChange`** — depth ≥ 3 · orphan-root

```text
🚀 handleChange(index: number, text: string): void [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-value-editor/use-filter-value-editor.ts:26]
  └─> setTexts(…)(previous: string[]): string[] [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-value-editor/use-filter-value-editor.ts:27]
    └─> map(…)(entry: string, at: number): string [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-value-editor/use-filter-value-editor.ts:28]
```

**155. `applyGroupRules`** — depth ≥ 3 · orphan-root

```text
🚀 applyGroupRules(…): EventFilterGroup [projects/caelundas/caelundas-web/src/hooks/query/use-group-query/hooks/use-group-rules/use-group-rules.ts:38]
   ↳ The filter with a rule per Group-picked tag root: updated, dropped or added; unchanged when nothing changes.
  └─> listGroupPicks(…): Map<string, string[]> [projects/caelundas/caelundas-web/src/hooks/query/use-group-query/hooks/use-group-rules/use-group-rules.ts:124]
     ↳ The tags each tag root's Group level picks, by root field; no level that picks none or spans every root.
    └─> isPickingLevel(level: Readonly<EventGroupLevelInput>, known: ReadonlySet<string>): boolean [projects/caelundas/caelundas-web/src/hooks/query/use-group-query/hooks/use-group-rules/use-group-rules.ts:90]
       ↳ Whether a level picks tags of one tag root the data has.
```

**156. `pick`** — depth ≥ 3 · orphan-root

```text
🚀 pick(next: readonly string[]): void [projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip/hooks/use-select-columns/use-select-columns.ts:55]
  └─> toColumnIds(next: readonly string[], previous: readonly string[]): string[] [projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip/hooks/use-select-columns/use-select-columns.ts:162]
     ↳ The columns after a list click: columns still ticked keep their place, newly ticked ones follow; none means the…
    └─> filter(…)(id: string): boolean [projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip/hooks/use-select-columns/use-select-columns.ts:166]
```

**157. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip/hooks/use-select-columns/use-select-columns.ts:79]
  └─> toColumnIds(next: readonly string[], previous: readonly string[]): string[] [projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip/hooks/use-select-columns/use-select-columns.ts:162]
     ↳ The columns after a list click: columns still ticked keep their place, newly ticked ones follow; none means the…
    └─> filter(…)(id: string): boolean [projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip/hooks/use-select-columns/use-select-columns.ts:166]
```

**158. `onRemove`** — depth ≥ 3 · orphan-root

```text
🚀 onRemove(): void [projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip/hooks/use-select-columns/use-select-columns.ts:82]
  └─> toColumnIds(next: readonly string[], previous: readonly string[]): string[] [projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip/hooks/use-select-columns/use-select-columns.ts:162]
     ↳ The columns after a list click: columns still ticked keep their place, newly ticked ones follow; none means the…
    └─> filter(…)(id: string): boolean [projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip/hooks/use-select-columns/use-select-columns.ts:166]
```

**159. `TagIconsProvider`** — depth 3 · orphan-root

```text
🚀 TagIconsProvider(properties: Readonly<TagIconsProviderProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/tags/tag-icons-provider/tag-icons-provider.tsx:21]
   ↳ Passes each tag's icon, read once from the facets, to every pill beneath it, so no view threads them through.
  └─> useTagIcons(facets: readonly FacetFieldsFragment[]): UseTagIconsResult [projects/caelundas/caelundas-web/src/hooks/controls/use-tag-icons/use-tag-icons.ts:11]
     ↳ Maps each root and tag with an icon, by its id, across the facets.
    └─> useMemo(…)(): Map<string, string> [projects/caelundas/caelundas-web/src/hooks/controls/use-tag-icons/use-tag-icons.ts:15]
```

**160. `handleAllDayModeChange`** — depth ≥ 3 · orphan-root

```text
🚀 handleAllDayModeChange(mode: "expanded" | "contracted" | "grouped"): void [projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/hooks/use-displaying/use-displaying.ts:26]
  └─> toAllDayChange(mode: AllDayMode): Partial<DisplayQueryValue> [projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/hooks/use-displaying/use-displaying.ts:43]
     ↳ The link change for the all-day row: the groups stand for none.
    └─> toAllDaySearch(mode: AllDayMode): "c" | "e" | undefined [projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day.utilities.ts:19]
       ↳ Writes a state as the link's value: the groups are the default, so none.
```

**161. `shouldReload`** — depth 3 · orphan-root

```text
🚀 shouldReload(…): boolean [projects/caelundas/caelundas-web/src/routes/index.tsx:74]
  └─> getCalendarReloadKey(search: Readonly<Record<string, unknown>>): string [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.utilities.ts:159]
     ↳ The route reloads for a calendar's search change, not a sky, metrics or folded-strips one, which the layouts and strips…
    └─> readCalendarSearch(search: Readonly<Record<string, unknown>>): CalendarSearch [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.utilities.ts:243]
       ↳ Reads the calendar's own search parameters, leaving out the backdrop's, so a sky change does not re-render the page.
```

**162. `IndexEmptiness`** — depth ≥ 3 · orphan-root

```text
🚀 IndexEmptiness(…): ReactNode [projects/caelundas/caelundas-web/src/routes/index.tsx:206]
   ↳ Renders the notice of why the window holds no events, with the ways out of it.
  └─> useFilterQuery(options?: Readonly<UseFilterQueryOptions>): UseFilterQueryResult [projects/caelundas/caelundas-web/src/hooks/query/use-filter-query/use-filter-query.ts:31]
     ↳ Reads the link's filter and writes its finished rules in place, moving group levels; rules still being built stay here.
    └─> useEventQueryFilterRules(): UseEventQueryFilterRulesResult [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter-rules/use-event-query-filter-rules.ts:14]
       ↳ Decides whether a menu pick is on, toggles its rule in the filter, and scopes the menu's rules.
```

**163. `select`** — depth ≥ 2 · orphan-root

```text
🚀 select(…): SkyfieldDrawing [projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/use-skyfield.ts:49]
  └─> toSkyfieldDrawing(overrides: SkyfieldOverrides): SkyfieldDrawing [projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/use-skyfield.ts:212]
     ↳ The link's settings but its opacities, which the page applies, so an opacity change leaves the sky as it is.
```

**164. `day`** — depth 2 · orphan-root

```text
🚀 day(day: string): string [projects/caelundas/caelundas-web/src/components/events/event-menu/event-menu.constants.ts:26]
  └─> formatShortDay(day: string): string [projects/caelundas/caelundas-web/src/components/events/event-menu/event-menu.constants.ts:13]
     ↳ Writes a `YYYY-MM-DD` day at noon UTC as a short date.
```

**165. `week`** — depth 2 · orphan-root

```text
🚀 week(day: string): string [projects/caelundas/caelundas-web/src/components/events/event-menu/event-menu.constants.ts:36]
  └─> formatShortDay(day: string): string [projects/caelundas/caelundas-web/src/components/events/event-menu/event-menu.constants.ts:13]
     ↳ Writes a `YYYY-MM-DD` day at noon UTC as a short date.
```

**166. `retry`** — depth ≥ 2 · orphan-root

```text
🚀 retry(): void [projects/caelundas/caelundas-web/src/components/layouts/layout-database-metrics/components/metric-catalog-provider/metric-catalog-provider.tsx:49]
  └─> setAttempt(…)(count: number): number [projects/caelundas/caelundas-web/src/components/layouts/layout-database-metrics/components/metric-catalog-provider/metric-catalog-provider.tsx:52]
```

**167. `map(…)`** — depth 2 · orphan-root

```text
🚀 map(…)(…): { bars: { key: string; width: string; }[]; id: string; } [projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/layout-calendar-skeleton/layout-calendar-skeleton.constants.ts:30]
  └─> map(…)(width: string, position: number): { key: string; width: string; } [projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/layout-calendar-skeleton/layout-calendar-skeleton.constants.ts:32]
```

**168. `parseTimelineScale`** — depth 2 · orphan-root

```text
🚀 parseTimelineScale(value: unknown): TimelineScale | undefined [projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/layout-names.utilities.ts:37]
   ↳ Reads a value as a timeline scale, or nothing when it names none.
  └─> toLowerText(value: unknown): unknown [projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/layout-names.utilities.ts:44]
     ↳ A text in lowercase, any other value as it is.
```

**169. `countRangeDays`** — depth 2 · orphan-root

```text
🚀 countRangeDays(range: DateRangeValue): number [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:97]
   ↳ How many days a range holds, both ends included.
  └─> toUtc(day: string): number [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:409]
     ↳ A `YYYY-MM-DD` day as a UTC midnight.
```

**170. `resolveMode`** — depth 2 · orphan-root

```text
🚀 resolveMode(mode: DatePickerMode, layout: LayoutName): DatePickerMode [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:356]
   ↳ The mode a layout keeps: the one asked for, or the smallest it offers.
  └─> listOfferedModes(layout: LayoutName): DatePickerMode[] [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:295]
     ↳ The modes a layout can show: none finer than the unit it draws.
```

**171. `flatMap(…)`** — depth 2 · orphan-root

```text
🚀 flatMap(…)(…): { description: string; edge: "end" | "start"; icon: string; id: string; label: string; period: DerivedPeriodId; periodLabel: string; }[] [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.constants.ts:113]
  └─> map(…)(…): { description: string; edge: "end" | "start"; icon: string; id: string; label: string; period: DerivedPeriodId; periodLabel: string; } [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.constants.ts:114]
```

**172. `countPicked`** — depth 2 · orphan-root

```text
🚀 countPicked(tags: readonly string[], value: readonly string[]): number [projects/caelundas/caelundas-web/src/hooks/controls/use-node-menu/use-node-menu.ts:41]
   ↳ How many of some tags are in the picks.
  └─> filter(…)(tag: string): boolean [projects/caelundas/caelundas-web/src/hooks/controls/use-node-menu/use-node-menu.ts:45]
```

**173. `toggleNodeValues`** — depth 2 · orphan-root

```text
🚀 toggleNodeValues(value: readonly string[], tags: readonly string[]): string[] [projects/caelundas/caelundas-web/src/hooks/controls/use-node-menu/use-node-menu.ts:79]
   ↳ The picks after a menu item is pressed: its tags all cleared when all were picked, else all added.
  └─> toNodeState(value: readonly string[], tags: readonly string[]): NodeState [projects/caelundas/caelundas-web/src/hooks/controls/use-node-menu/use-node-menu.ts:98]
     ↳ How many of a menu item's tags are picked: all, some or none.
```

**174. `toNodeStates`** — depth 2 · orphan-root

```text
🚀 toNodeStates(…): Record<NodeRelation, NodeState> [projects/caelundas/caelundas-web/src/hooks/controls/use-node-menu/use-node-menu.ts:120]
   ↳ The state of each menu item, from the tags each takes and the picks.
  └─> toNodeState(value: readonly string[], tags: readonly string[]): NodeState [projects/caelundas/caelundas-web/src/hooks/controls/use-node-menu/use-node-menu.ts:98]
     ↳ How many of a menu item's tags are picked: all, some or none.
```

**175. `findAncestorValues`** — depth 2 · orphan-root

```text
🚀 findAncestorValues(items: readonly CascaderNode[], picked: readonly string[]): string[] [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-items/use-query-menu-items.ts:33]
   ↳ The values of the branches above each picked row, outermost first, so a tree can open to what is picked.
  └─> map(…)(node: CascaderNode<unknown>): { node: CascaderNode<unknown>; path: never[]; } [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-items/use-query-menu-items.ts:40]
```

**176. `keepHiddenValues`** — depth 2 · orphan-root

```text
🚀 keepHiddenValues(…): string[] [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-items/use-query-menu-items.ts:80]
   ↳ The values after a change, with the earlier ones the list does not offer kept.
  └─> filter(…)(value: string): boolean [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-items/use-query-menu-items.ts:93]
```

**177. `toggleParentBox`** — depth ≥ 2 · orphan-root

```text
🚀 toggleParentBox(node: CascaderNode, context: Readonly<ParentContext>): string[] [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-parent/use-query-menu-parent.ts:114]
   ↳ The picks after a press on a parent's box: the parent itself ticked or cleared; a parent that is no pick changes…
  └─> filter(…)(row: string): boolean [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-parent/use-query-menu-parent.ts:126]
```

**178. `findNextRow`** — depth 2 · orphan-root

```text
🚀 findNextRow(…): string | undefined [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:30]
   ↳ The value of the row a step from the highlighted one, skipping disabled rows; the first or last when none is…
  └─> filter(…)(row: QueryMenuRow): boolean [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:35]
```

**179. `toggleOpen`** — depth 2 · orphan-root

```text
🚀 toggleOpen(open: readonly string[], value: string): string[] [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:163]
   ↳ The open branches after one opens or closes.
  └─> filter(…)(entry: string): boolean [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:165]
```

**180. `createTreeModel`** — depth ≥ 2 · orphan-root

```text
🚀 createTreeModel(…): QueryMenuTreeModel [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/use-query-menu-tree.ts:40]
  └─> buildTreeModel(…): QueryMenuTreeModel [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/use-query-menu-tree.ts:67]
     ↳ What each row draws and what a press does, from the tree's picks.
```

**181. `isPick`** — depth ≥ 2 · orphan-root

```text
🚀 isPick(node: CascaderNode<unknown>): boolean [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/use-query-menu-tree.ts:84]
  └─> canPick(selectable: PickModel["selectable"], node: CascaderNode): boolean [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/use-query-menu-tree.ts:130]
     ↳ Whether a row can be picked by pressing it, as the list is told.
```

**182. `QueryMenuOptionButtonGroup`** — depth 2 · orphan-root

```text
🚀 QueryMenuOptionButtonGroup(properties: Readonly<QueryMenuOptionButtonGroupProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/controls/query-menu-option-button-group/query-menu-option-button-group.tsx:25]
   ↳ Renders a menu option as a row of buttons, one per choice, the picked one filled.
  └─> map(…)(option: QueryMenuOptionChoice): React.JSX.Element [projects/caelundas/caelundas-web/src/components/controls/query-menu-option-button-group/query-menu-option-button-group.tsx:47]
```

**183. `onChange`** — depth ≥ 2 · orphan-root

```text
🚀 onChange(next: number | readonly number[]): void [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-slider/use-query-menu-slider.ts:27]
  └─> toStep(…): number [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-slider/use-query-menu-slider.ts:49]
     ↳ The step of the range nearest a number, to the decimals of the step, so 0.1 times 3 reads 0.3.
```

**184. `QueryOptionSlider`** — depth 2 · orphan-root

```text
🚀 QueryOptionSlider(properties: Readonly<QueryOptionSliderProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/controls/query-menu-tree/components/query-option-input/components/query-option-slider/query-option-slider.tsx:22]
   ↳ Draws a number option as a slider with a readout, written as it is dragged.
  └─> useQueryMenuSlider(input: Readonly<QueryMenuSliderInput>): UseQueryMenuSliderResult [projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-slider/use-query-menu-slider.ts:11]
     ↳ Gives a slider row's number, held while dragged, and writes each step of its declared range as it is reached.
```

**185. `StateBox`** — depth 2 · orphan-root

```text
🚀 StateBox(properties: Readonly<StateBoxProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/controls/state-box/state-box.tsx:28]
   ↳ Renders the one checkbox every list draws: a tick when all are picked, a dash when some are, empty when none.
  └─> useStateBox(state: BoxState, radio: boolean): UseStateBoxResult [projects/caelundas/caelundas-web/src/hooks/controls/use-state-box/use-state-box.ts:15]
     ↳ Gives the box's classes: its shape, round for a radio, and its fill, solid unless empty.
```

**186. `QueryOptionEllipsisButton`** — depth 2 · orphan-root

```text
🚀 QueryOptionEllipsisButton(properties: Readonly<QueryOptionEllipsisButtonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/controls/query-menu-tree/components/query-option/components/query-option-ellipsis-button/query-option-ellipsis-button.tsx:31]
   ↳ Renders the ellipsis button at a row's right, which keeps its presses from reaching the row.
  └─> useNodeMenu(): UseNodeMenuResult [projects/caelundas/caelundas-web/src/hooks/controls/use-node-menu/use-node-menu.ts:13]
     ↳ Gives a tag's menu its pick counts, item states and labels, and the press handlers that keep it from the row beneath.
```

**187. `QueryOptionEllipsisMenu`** — depth 2 · orphan-root

```text
🚀 QueryOptionEllipsisMenu(properties: Readonly<QueryOptionEllipsisMenuProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/controls/query-menu-tree/components/query-option/components/query-option-ellipsis-menu/query-option-ellipsis-menu.tsx:20]
   ↳ Renders the dropdown that lists a row's items, keeping its presses and keys from reaching the row.
  └─> useNodeMenu(): UseNodeMenuResult [projects/caelundas/caelundas-web/src/hooks/controls/use-node-menu/use-node-menu.ts:13]
     ↳ Gives a tag's menu its pick counts, item states and labels, and the press handlers that keep it from the row beneath.
```

**188. `QueryOptionEllipsisOption`** — depth ≥ 2 · orphan-root

```text
🚀 QueryOptionEllipsisOption(properties: Readonly<QueryOptionEllipsisOptionProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/controls/query-menu-tree/components/query-option/components/query-option-ellipsis-option/query-option-ellipsis-option.tsx:35]
   ↳ Renders one item of a row's menu: its icon, its box and what it does with the tags beneath.
  └─> useNodeMenu(): UseNodeMenuResult [projects/caelundas/caelundas-web/src/hooks/controls/use-node-menu/use-node-menu.ts:13]
     ↳ Gives a tag's menu its pick counts, item states and labels, and the press handlers that keep it from the row beneath.
```

**189. `QueryOptionEllipsis`** — depth 2 · orphan-root

```text
🚀 QueryOptionEllipsis(properties: Readonly<QueryOptionEllipsisProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/controls/query-menu-tree/components/query-option/components/query-option-ellipsis/query-option-ellipsis.tsx:38]
   ↳ Renders the ellipsis at a branch row's right, opening a menu to act on its children, descendants or leaves.
  └─> useNodeMenu(): UseNodeMenuResult [projects/caelundas/caelundas-web/src/hooks/controls/use-node-menu/use-node-menu.ts:13]
     ↳ Gives a tag's menu its pick counts, item states and labels, and the press handlers that keep it from the row beneath.
```

**190. `handleClick`** — depth ≥ 2 · orphan-root

```text
🚀 handleClick(event: MouseEvent): void [projects/caelundas/caelundas-web/src/components/controls/query-menu-tree/components/query-option/components/query-option-ellipsis/query-option-ellipsis.tsx:52]
  └─> setOpen(…)(previous: boolean): boolean [projects/caelundas/caelundas-web/src/components/controls/query-menu-tree/components/query-option/components/query-option-ellipsis/query-option-ellipsis.tsx:58]
```

**191. `QueryMenuList`** — depth ≥ 2 · orphan-root

```text
🚀 QueryMenuList(properties: Readonly<QueryMenuListProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/controls/query-menu-tree/components/query-menu-list/query-menu-list.tsx:34]
   ↳ Renders a tree's rows in a scrolling list, keeping the highlighted row in view.
  └─> useEffect(…)(): void [projects/caelundas/caelundas-web/src/components/controls/query-menu-tree/components/query-menu-list/query-menu-list.tsx:56]
```

**192. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/controls/query-menu-tree/components/query-menu-list/query-menu-list.tsx:88]
  └─> pressRow(…)(): void [projects/caelundas/caelundas-web/src/components/controls/query-menu-tree/components/query-menu-list/query-menu-list.tsx:89]
```

**193. `transform(…)`** — depth 2 · orphan-root

```text
🚀 transform(…)(metric: unknown): string | undefined [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas.ts:122]
  └─> toMetricSlug(value: unknown): string | undefined [projects/caelundas/caelundas-web/src/components/layouts/layout-database-metrics/layout-database-metrics.utilities.ts:30]
     ↳ A metric's slug as a link wrote it: a slug, or an old name taken for its slug; nothing for anything else.
```

**194. `forgiving(…)`** — depth 2 · orphan-root

```text
🚀 forgiving(…)(value: unknown): "c" | "e" | undefined [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas.ts:210]
  └─> toAllDaySearch(mode: AllDayMode): "c" | "e" | undefined [projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day.utilities.ts:19]
     ↳ Writes a state as the link's value: the groups are the default, so none.
```

**195. `forgiving(…)`** — depth 2 · orphan-root

```text
🚀 forgiving(…)(value: unknown): EventFilterGroup | undefined [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas.ts:226]
  └─> normalizeEventFilter(group: LooseEventFilterGroup): EventFilterQuery [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas.ts:292]
     ↳ Rebuilds a filter tree with keys in one fixed order and no unset `negated`, so equal trees write equal JSON.
```

**196. `forgiving(…)`** — depth 2 · orphan-root

```text
🚀 forgiving(…)(…): { field: string; depth?: number | undefined; parent?: string | undefined; tags?: string[] | undefined; }[] | undefined [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas.ts:233]
  └─> flatMap(…)(…): never[] | { field: string; depth?: number | undefined; parent?: string | undefined; tags?: string[] | undefined; } [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas.ts:237]
```

**197. `preprocess(…)`** — depth 2 · orphan-root

```text
🚀 preprocess(…)(search: unknown): unknown [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas.ts:282]
  └─> withOldSkyKeys(search: unknown): unknown [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas.ts:395]
     ↳ The search with each old `sky` key's value under its `skyfield` key, unless that already holds one.
```

**198. `readDepth`** — depth 2 · orphan-root

```text
🚀 readDepth(item: EventFilterOption): number [projects/caelundas/caelundas-web/src/hooks/controls/use-tag-option/use-tag-option.ts:59]
   ↳ Reads how deep a tag option sits, 0 for one with no depth.
  └─> readData(item: EventFilterOption): TagOptionData | undefined [projects/caelundas/caelundas-web/src/hooks/controls/use-tag-option/use-tag-option.ts:39]
     ↳ Reads what a tag option carries beyond its label, or nothing for an option of another kind.
```

**199. `readName`** — depth 2 · orphan-root

```text
🚀 readName(item: EventFilterOption): string [projects/caelundas/caelundas-web/src/hooks/controls/use-tag-option/use-tag-option.ts:73]
   ↳ Reads the name a tag's row shows: its own, or its label for an option that carries none.
  └─> readData(item: EventFilterOption): TagOptionData | undefined [projects/caelundas/caelundas-web/src/hooks/controls/use-tag-option/use-tag-option.ts:39]
     ↳ Reads what a tag option carries beyond its label, or nothing for an option of another kind.
```

**200. `week`** — depth 2 · orphan-root

```text
🚀 week(key: string): string [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/event-group-labels/event-group-labels.constants.ts:30]
  └─> formatCalendarDay(day: string): string [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-format/calendar-format.utilities.ts:6]
     ↳ Writes a `YYYY-MM-DD` day in full, such as "Wednesday, March 4, 2026".
```

**201. `colorOf`** — depth 2 · orphan-root

```text
🚀 colorOf(event: CalendarEventRecord): string | null [projects/caelundas/caelundas-web/src/hooks/query-data/use-color-schemes/hooks/use-paint-values/use-paint-values.ts:102]
  └─> some(…)({ key }: EventGroupKeyFieldsFragment): boolean [projects/caelundas/caelundas-web/src/hooks/query-data/use-color-schemes/hooks/use-paint-values/use-paint-values.ts:106]
```

**202. `listTimingPicks`** — depth ≥ 2 · orphan-root

```text
🚀 listTimingPicks(…): { detail: string; icon: string; id: string; label: string; pick: EventQueryPick; }[] [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter/hooks/use-timing-picks/use-timing-picks.ts:32]
   ↳ The timing rules an event can be filtered to: days, start weekday and hour, duration.
  └─> range(day: string): EventQueryPick [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter/hooks/use-timing-picks/use-timing-picks.ts:44]
```

**203. `describe`** — depth ≥ 2 · orphan-root

```text
🚀 describe(…): { checked: boolean; id: string; onSelect: () => void; } [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter/use-event-query-filter.ts:62]
  └─> toTagPick(tag: Readonly<EventQueryTag>): EventQueryPick [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter/use-event-query-filter.ts:121]
     ↳ The rule that adds the tag to its root's values.
```

**204. `isTagFilterable`** — depth 2 · orphan-root

```text
🚀 isTagFilterable(tag: Readonly<EventQueryTag>): boolean [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter/use-event-query-filter.ts:108]
   ↳ Whether a filter takes the tag: one the event carries, the menu offers, and is no number.
  └─> every(…)(candidate: FacetValueFieldsFragment): boolean [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter/use-event-query-filter.ts:112]
```

**205. `listChildTags`** — depth 2 · orphan-root

```text
🚀 listChildTags(field: Pick<EventGroupField, "values">, parent?: null | string): string[] [projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-group-tags/use-event-group-tags.ts:129]
   ↳ The ids of the tags directly beneath a tag, or beneath the root when none is given.
  └─> listParentRows(…): { depth: number; prefix: string; }[] [projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-group-tags/use-event-group-tags.ts:193]
     ↳ The depths and path prefixes of a parent's child rows; a tag under several parents has a row each.
```

**206. `labelGroupLevel`** — depth 2 · orphan-root

```text
🚀 labelGroupLevel(level: EventGroupLevelInput, fields: readonly EventGroupField[]): string [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/hooks/use-group-levels/use-group-levels.ts:138]
   ↳ The name a level's facet shows: its field's label, then the tag whose children it groups by when that is not the root's…
  └─> find(…)(candidate: EventGroupField): boolean [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/hooks/use-group-levels/use-group-levels.ts:142]
```

**207. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-query-group/use-event-query-group.ts:71]
  └─> filter(…)(value: string): boolean [projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-query-group/use-event-query-group.ts:82]
```

**208. `moveListItem`** — depth 2 · orphan-root

```text
🚀 moveListItem<Item>(list: readonly Item[], index: number, step: -1 | 1): Item[] [projects/caelundas/caelundas-web/src/hooks/controls/use-facet-menu/use-facet-menu.ts:32]
   ↳ The list with the item at an index moved one place left or right; unchanged when the move would leave it.
  └─> filter(…)(_: Item, position: number): boolean [projects/caelundas/caelundas-web/src/hooks/controls/use-facet-menu/use-facet-menu.ts:44]
```

**209. `isPickedRow`** — depth 2 · orphan-root

```text
🚀 isPickedRow(node: Readonly<CascaderNode>): boolean [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-items/use-group-strip-items.ts:47]
   ↳ Whether a row is a pick: a tag or derived period, not the Tags row or a folder.
  └─> isOfferedRow(node: Readonly<CascaderNode>): boolean [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-items/use-group-strip-items.ts:40]
     ↳ Whether a row can be ticked: any but a folder, which only opens its tags.
```

**210. `toTaggedIds`** — depth 2 · orphan-root

```text
🚀 toTaggedIds(next: readonly string[], previous: readonly string[]): string[] [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-items/use-group-strip-items.ts:113]
   ↳ The tag ids a click leaves ticked, a tag under several parents being one tag.
  └─> toTagId(value: string): string [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-items/use-group-strip-items.ts:141]
     ↳ The tag id a row's value holds.
```

**211. `createMetricSortItems`** — depth 2 · orphan-root

```text
🚀 createMetricSortItems(…): CascaderNode<unknown>[] [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:150]
   ↳ The choices the metric layouts offer: the tag order, then the name and each metric measured beneath Metrics.
  └─> nestMetrics(items: readonly CascaderNode[]): CascaderNode[] [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:180]
     ↳ Moves every key but the tag order beneath a Metrics row, which only opens.
```

**212. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:319]
  └─> filter(…)(_: QuerySortLevel, position: number): boolean [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:323]
```

**213. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(next: string[]): void [projects/caelundas/caelundas-web/src/components/events/event-menu/components/event-menu-submenu/event-menu-submenu.tsx:104]
  └─> find(…)(item: EventQueryItem): boolean [projects/caelundas/caelundas-web/src/components/events/event-menu/components/event-menu-submenu/event-menu-submenu.tsx:106]
```

**214. `onToggle`** — depth ≥ 2 · orphan-root

```text
🚀 onToggle(): void [projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/calendar-open-groups/calendar-open-groups.tsx:101]
  └─> setToggled(…)(previous: ReadonlySet<string>): Set<string> [projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/calendar-open-groups/calendar-open-groups.tsx:102]
```

**215. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(value: unknown): void [projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day-control.tsx:105]
  └─> find(…)(candidate: "expanded" | "contracted" | "grouped"): boolean [projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day-control.tsx:107]
```

**216. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day-icons.tsx:138]
  └─> setOpen(…)(previous: ReadonlySet<string>): Set<string> [projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day-icons.tsx:139]
```

**217. `WeekNavigation`** — depth ≥ 2 · orphan-root

```text
🚀 WeekNavigation(properties: Readonly<WeekNavigationProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/week-navigation/week-navigation.tsx:24]
   ↳ Reports the event calendar's own navigation, which only a child of the calendar can read, to the toolbar above it, and…
  └─> useLayoutEffect(…)(): void [projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/week-navigation/week-navigation.tsx:40]
```

**218. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(next: AllDayMode): void [projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-month-bands/use-month-bands.ts:31]
  └─> setBarModes(…)(…): Map<string, "expanded" | "contracted" | "grouped"> [projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-month-bands/use-month-bands.ts:32]
```

**219. `next`** — depth ≥ 2 · orphan-root

```text
🚀 next(): void [projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-range-navigation/use-range-navigation.ts:94]
  └─> apply(range: { first: string; last: string; }): void [projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-range-navigation/use-range-navigation.ts:89]
```

**220. `prev`** — depth ≥ 2 · orphan-root

```text
🚀 prev(): void [projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-range-navigation/use-range-navigation.ts:97]
  └─> apply(range: { first: string; last: string; }): void [projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-range-navigation/use-range-navigation.ts:89]
```

**221. `today`** — depth ≥ 2 · orphan-root

```text
🚀 today(): void [projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-range-navigation/use-range-navigation.ts:101]
  └─> apply(range: { first: string; last: string; }): void [projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-range-navigation/use-range-navigation.ts:89]
```

**222. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(_data: unknown, index: number): void [projects/caelundas/caelundas-web/src/components/layouts/layout-database-charts/components/chart-plot/chart-plot.tsx:136]
  └─> handleClick(index: number, position?: number): void [projects/caelundas/caelundas-web/src/components/layouts/layout-database-charts/components/chart-plot/chart-plot.tsx:69]
```

**223. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(_data: unknown, index: number): void [projects/caelundas/caelundas-web/src/components/layouts/layout-database-charts/components/chart-plot/chart-plot.tsx:156]
  └─> handleClick(index: number, position?: number): void [projects/caelundas/caelundas-web/src/components/layouts/layout-database-charts/components/chart-plot/chart-plot.tsx:69]
```

**224. `MetricChart`** — depth 2 · orphan-root

```text
🚀 MetricChart(properties: Readonly<MetricChartProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layout-database-charts/components/metric-chart/metric-chart.tsx:38]
   ↳ Renders a metric's chart: its icon, name and sort button, a column per group, and the groups as buttons.
  └─> map(…)(bar: ChartBar): React.JSX.Element [projects/caelundas/caelundas-web/src/components/layouts/layout-database-charts/components/metric-chart/metric-chart.tsx:94]
```

**225. `TableBodyRows`** — depth 2 · orphan-root

```text
🚀 TableBodyRows(properties: Readonly<TableBodyRowsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layout-database-table/components/table-body-rows/table-body-rows.tsx:34]
   ↳ Renders each row as a group, a button that loads more, or an event.
  └─> map(…)(row: TableRowModel): React.JSX.Element [projects/caelundas/caelundas-web/src/components/layouts/layout-database-table/components/table-body-rows/table-body-rows.tsx:61]
```

**226. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-table-column-heads/use-table-column-heads.ts:63]
  └─> filter(…)(id: string): boolean [projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-table-column-heads/use-table-column-heads.ts:64]
```

**227. `TimelineNavigation`** — depth ≥ 2 · orphan-root

```text
🚀 TimelineNavigation(properties: Readonly<TimelineNavigationProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layout-timeline/components/timeline-navigation/timeline-navigation.tsx:24]
   ↳ Reports the timeline's own navigation, which only a child of the Gantt can read, to the toolbar above it, and draws…
  └─> useLayoutEffect(…)(): void [projects/caelundas/caelundas-web/src/components/layouts/layout-timeline/components/timeline-navigation/timeline-navigation.tsx:40]
```

**228. `search`** — depth 2 · orphan-root

```text
🚀 search(…): { fold: string | undefined; layout?: "table" | "day" | "month" | "week" | "timeline" | "charts" | "totals" | undefined; "layout.ad"?: "c" | "e" | undefined | undefined; "layout.colors"?: false | undefined | undefined; ... 31 more ...; "skyfield.vFov"?: SkySearchValue | undefined; } [projects/caelundas/caelundas-web/src/hooks/query/use-fold-query/use-fold-query.ts:31]
  └─> toFoldSearch(strips: readonly FoldableStrip[]): string | undefined [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas.ts:331]
     ↳ The link's value for the folded strips; none when none are folded.
```

**229. `onReset`** — depth 2 · orphan-root

```text
🚀 onReset(): void [projects/caelundas/caelundas-web/src/hooks/query/use-fold-query/use-fold-query.ts:34]
  └─> onChange(strips: readonly ("select" | "filter" | "sort" | "group")[]): void [projects/caelundas/caelundas-web/src/hooks/query/use-fold-query/use-fold-query.ts:27]
```

**230. `select`** — depth 2 · orphan-root

```text
🚀 select(…): DisplayQueryValue [projects/caelundas/caelundas-web/src/hooks/query/use-display-query/use-display-query.ts:20]
  └─> toDisplayValue(parameters: DisplayQueryValue): DisplayQueryValue [projects/caelundas/caelundas-web/src/hooks/query/use-display-query/use-display-query.ts:57]
     ↳ The display keys a parsed link names, none being absent rather than undefined.
```

**231. `onReset`** — depth 2 · orphan-root

```text
🚀 onReset(): void [projects/caelundas/caelundas-web/src/hooks/query/use-display-query/use-display-query.ts:33]
  └─> onChange(change: Partial<DisplayQueryValue>): void [projects/caelundas/caelundas-web/src/hooks/query/use-display-query/use-display-query.ts:27]
```

**232. `select`** — depth 2 · orphan-root

```text
🚀 select(…): LayoutQueryValue [projects/caelundas/caelundas-web/src/hooks/query/use-layout-query/use-layout-query.ts:21]
  └─> toLayoutValue(parameters: LayoutQueryValue): LayoutQueryValue [projects/caelundas/caelundas-web/src/hooks/query/use-layout-query/use-layout-query.ts:61]
     ↳ The layout keys a parsed link names, none being absent rather than undefined.
```

**233. `onReset`** — depth 2 · orphan-root

```text
🚀 onReset(): void [projects/caelundas/caelundas-web/src/hooks/query/use-layout-query/use-layout-query.ts:34]
  └─> onChange(change: LayoutQueryChange, replace?: boolean): void [projects/caelundas/caelundas-web/src/hooks/query/use-layout-query/use-layout-query.ts:28]
```

**234. `listShown`** — depth ≥ 2 · orphan-root

```text
🚀 listShown(…): Set<string> [projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls.ts:24]
  └─> listShownFigures(…): Set<string> [projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls.ts:82]
     ↳ The names of the constellations a choice of figures draws.
```

**235. `toResetChange`** — depth 2 · orphan-root

```text
🚀 toResetChange(): SkySearchChange [projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls.ts:196]
   ↳ The change the Default button makes: every key the menu sets, removed.
  └─> map(…)(key: keyof SkyfieldParameters): [keyof SkyfieldParameters, undefined] [projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls.ts:197]
```

**236. `toSkyParameterChange`** — depth 2 · orphan-root

```text
🚀 toSkyParameterChange(key: SkyParameterKey, value: number | string): SkySearchChange [projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls.ts:204]
   ↳ The change that writes one setting, or removes it when it is set back to its default, so a link names only what differs.
  └─> isDefault(key: SkyParameterKey, value: number | string): boolean [projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls.ts:56]
     ↳ Whether a value is its key's default, a color in any case.
```

**237. `QueryFacetButton`** — depth 2 · orphan-root

```text
🚀 QueryFacetButton(properties: Readonly<QueryFacetButtonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/controls/query-strip/components/query-facet/components/query-facet-button/query-facet-button.tsx:39]
   ↳ Renders a facet as a button of its swatch, icon, label and direction arrow.
  └─> useQueryFacet(label: string, direction: SortDirection | undefined): UseQueryFacetResult [projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-facet/use-query-facet.ts:11]
     ↳ Names a facet button's direction: its arrow, label and the direction Reverse turns to; nothing for a facet with none.
```

**238. `createFacetMenu`** — depth ≥ 2 · orphan-root

```text
🚀 createFacetMenu(…): FacetMenu [projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip-facet/use-query-strip-facet.ts:31]
  └─> toFacetMenu(…): FacetMenu [projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip-facet/use-query-strip-facet.ts:58]
     ↳ The menu of a one-row facet: the whole list, its row picked, the newly picked row handed on.
```

**239. `createTagsMenu`** — depth ≥ 2 · orphan-root

```text
🚀 createTagsMenu(…): FacetMenu [projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip-facet/use-query-strip-facet.ts:35]
  └─> toTagsMenu(…): FacetMenu [projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip-facet/use-query-strip-facet.ts:148]
     ↳ The menu of a several-tag facet: the whole list, its tags ticked, a box press handed on.
```

**240. `onValueChange`** — depth ≥ 2 · orphan-root

```text
🚀 onValueChange(next: string[]): void [projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip-facet/use-query-strip-facet.ts:72]
  └─> find(…)(value: string): boolean [projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip-facet/use-query-strip-facet.ts:74]
```

**241. `QueryFacet`** — depth 2 · orphan-root

```text
🚀 QueryFacet(properties: Readonly<QueryFacetProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/controls/query-strip/components/query-facet/query-facet.tsx:41]
   ↳ Renders one facet as its button and segments joined to an optional ellipsis, each opening its menu.
  └─> map(…)(segment: QueryFacetSegmentProperties): React.JSX.Element [projects/caelundas/caelundas-web/src/components/controls/query-strip/components/query-facet/query-facet.tsx:71]
```

**242. `QueryFacetFoldedButton`** — depth ≥ 2 · orphan-root

```text
🚀 QueryFacetFoldedButton(properties: Readonly<QueryFacetFoldedButtonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/controls/query-strip/components/query-facet/components/query-facet-folded-button/query-facet-folded-button.tsx:30]
   ↳ Renders the second button of a folded strip, counting the facets folded away, which unfolds the strip when pressed.
  └─> useQueryStrip(): UseQueryStripResult [projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip/use-query-strip.ts:14]
     ↳ Gives how the query strips fold: each strip's fold, the count text, whether a strip is attached and the fold it draws.
```

**243. `QueryStripView`** — depth 2 · orphan-root

```text
🚀 QueryStripView(properties: Readonly<QueryStripViewProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/controls/query-strip/query-strip-view.tsx:43]
   ↳ Renders a strip's model: the opener with its tree, then each facet with its tree and ellipsis.
  └─> toOpenChange(key: string): (open: boolean) => void [projects/caelundas/caelundas-web/src/components/controls/query-strip/query-strip-view.tsx:69]
```

**244. `onValueChange`** — depth ≥ 2 · orphan-root

```text
🚀 onValueChange(next: string[]): void [projects/caelundas/caelundas-web/src/components/controls/query-strip/query-strip-view.tsx:61]
  └─> setOpenKey(…)(current: string | undefined): string | undefined [projects/caelundas/caelundas-web/src/components/controls/query-strip/query-strip-view.tsx:65]
```

**245. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(open: boolean): void [projects/caelundas/caelundas-web/src/components/controls/query-strip/query-strip-view.tsx:69]
  └─> setOpenKey(…)(current: string | undefined): string | undefined [projects/caelundas/caelundas-web/src/components/controls/query-strip/query-strip-view.tsx:70]
```

**246. `moveRuleField`** — depth 2 · orphan-root

```text
🚀 moveRuleField(…): EventFilterGroup [projects/caelundas/caelundas-web/src/hooks/controls/use-filter-field-facet/use-filter-field-facet.ts:85]
   ↳ Moves a rule to another field with that field's operator and no values; no field is filtered twice.
  └─> listRules(nodes: readonly EventFilterNode[]): EventFilterRule[] [projects/caelundas/caelundas-web/src/hooks/controls/use-filter-field-facet/use-filter-field-facet.ts:68]
     ↳ Every rule of a tree, nested ones included.
```

**247. `handleDayClick`** — depth ≥ 2 · orphan-root

```text
🚀 handleDayClick(date: Date): void [projects/caelundas/caelundas-web/src/components/page/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:81]
  └─> handleCommit(next: DateRangeValue): void [projects/caelundas/caelundas-web/src/components/page/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:76]
```

**248. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/page/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:150]
  └─> handleCommit(next: DateRangeValue): void [projects/caelundas/caelundas-web/src/components/page/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:76]
```

**249. `isSameEventFilter`** — depth 2 · orphan-root

```text
🚀 isSameEventFilter(…): boolean [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-filter-tree/use-event-filter-tree.ts:58]
   ↳ Whether two filter trees hold the same content in any key order: a link is parsed into new objects on every navigation.
  └─> normalizeEventFilter(group: LooseEventFilterGroup): EventFilterQuery [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas.ts:292]
     ↳ Rebuilds a filter tree with keys in one fixed order and no unset `negated`, so equal trees write equal JSON.
```

**250. `removeRule`** — depth ≥ 2 · orphan-root

```text
🚀 removeRule(query: EventFilterQuery, id: string): EventFilterQuery [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:148]
   ↳ The tree without the rule, and the groups that leaves empty.
  └─> rewrite(…)(): undefined [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:149]
```

**251. `setValue`** — depth ≥ 2 · orphan-root

```text
🚀 setValue(query: EventFilterQuery, id: string, value: EventFilterValue): EventFilterQuery [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:210]
   ↳ The tree with a rule's value replaced.
  └─> rewrite(…)(…): { value: EventFilterValue; id: string; negated?: boolean; operator: string; path: string[]; type: "rule"; } [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:217]
```

**252. `createWeekdayMenu`** — depth ≥ 2 · orphan-root

```text
🚀 createWeekdayMenu(context: Readonly<FilterWeekdayContext>): QueryMenuModel | undefined [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-date-range/use-filter-date-range.ts:30]
  └─> find(…)(candidate: EventFilterField): boolean [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-date-range/use-filter-date-range.ts:35]
```

**253. `onPick`** — depth ≥ 2 · orphan-root

```text
🚀 onPick(picked: string): void [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:72]
  └─> find(…)(candidate: EventFilterField): boolean [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:74]
```

**254. `onValueChange`** — depth ≥ 2 · orphan-root

```text
🚀 onValueChange(next: string[]): void [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:63]
  └─> map(…)(item: string): string [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:66]
```

**255. `search`** — depth ≥ 2 · orphan-root

```text
🚀 search(…): { page: undefined; filter?: EventFilterQuery | undefined; fold?: string | undefined; group?: readonly EventGroupLevelInput[] | undefined; limit?: number | undefined; "select.columns"?: readonly string[] | undefined; "select.metrics"?: readonly string[] | undefined; sort?: readonly UrlSort[] | undefined; } [projects/caelundas/caelundas-web/src/hooks/query/use-group-query/use-group-query.ts:49]
  └─> toGroupSearch(…): QueryParameters [projects/caelundas/caelundas-web/src/hooks/query/use-group-query/use-group-query.ts:79]
     ↳ The link after a grouping change: the grouping, none being the default, and the filter with the rules its tags own.
```

**256. `onReset`** — depth 2 · orphan-root

```text
🚀 onReset(): void [projects/caelundas/caelundas-web/src/hooks/query/use-group-query/use-group-query.ts:59]
  └─> onChange(next: readonly EventGroupLevelInput[]): void [projects/caelundas/caelundas-web/src/hooks/query/use-group-query/use-group-query.ts:46]
```

**257. `onPick`** — depth ≥ 2 · orphan-root

```text
🚀 onPick(next: string[]): void [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/hooks/use-group-facets/use-group-facets.ts:74]
  └─> filter(…)(id: string): boolean [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/hooks/use-group-facets/use-group-facets.ts:76]
```

**258. `onRemove`** — depth ≥ 2 · orphan-root

```text
🚀 onRemove(): void [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/hooks/use-group-facets/use-group-facets.ts:216]
  └─> filter(…)(_other: GroupRun, at: number): boolean [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/hooks/use-group-facets/use-group-facets.ts:217]
```

**259. `search`** — depth 2 · orphan-root

```text
🚀 search(…): { page: number | undefined; layout?: "table" | "day" | "month" | "week" | "timeline" | "charts" | "totals" | undefined; "layout.ad"?: "c" | "e" | undefined | undefined; "layout.colors"?: false | undefined | undefined; ... 31 more ...; "skyfield.vFov"?: SkySearchValue | undefined; } | { ...; } [projects/caelundas/caelundas-web/src/hooks/query/use-page-query/use-page-query.ts:25]
  └─> toLinkedPage(page: number): number | undefined [projects/caelundas/caelundas-web/src/hooks/query/use-page-query/use-page-query.ts:61]
     ↳ The page as the link holds it: the first is the default, so it is left out.
```

**260. `onReset`** — depth 2 · orphan-root

```text
🚀 onReset(): void [projects/caelundas/caelundas-web/src/hooks/query/use-select-query/use-select-query.ts:56]
  └─> onChange(next: readonly string[]): void [projects/caelundas/caelundas-web/src/hooks/query/use-select-query/use-select-query.ts:45]
```

**261. `onPick`** — depth ≥ 2 · orphan-root

```text
🚀 onPick(picked: string): void [projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip/hooks/use-select-columns/use-select-columns.ts:101]
  └─> map(…)(id: string): string [projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip/hooks/use-select-columns/use-select-columns.ts:103]
```

**262. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip/hooks/use-select-metrics/use-select-metrics.ts:70]
  └─> filter(…)(_entry: string, at: number): boolean [projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip/hooks/use-select-metrics/use-select-metrics.ts:71]
```

**263. `pathSort`** — depth 2 · orphan-root

```text
🚀 pathSort(sort: QuerySortLevel, fields: readonly EventGroupField[]): string | undefined [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-labels/use-sort-labels.ts:191]
   ↳ The whole name of a tag sort, for its tooltip: its root, then the tag; none for any other sort or a root's own.
  └─> find(…)(candidate: GroupNodeOption): boolean [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-labels/use-sort-labels.ts:196]
```

**264. `onValueChange`** — depth ≥ 2 · orphan-root

```text
🚀 onValueChange([picked]: string[]): void [projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:86]
  └─> getViewSelection(views: readonly ViewMatch[], id: string | undefined): undefined | ViewSelection [projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:217]
     ↳ What a view writes to the link, or nothing for a view the data lacks.
```

**265. `QueryBar`** — depth ≥ 2 · orphan-root

```text
🚀 QueryBar(properties: Readonly<QueryBarProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/querying/query-bar/query-bar.tsx:42]
   ↳ Renders what asks the calendar a question, in a row: layout, look, view, paging, selecting, grouping, sorting, then…
  └─> useFoldQuery(): UseFoldQueryResult [projects/caelundas/caelundas-web/src/hooks/query/use-fold-query/use-fold-query.ts:15]
     ↳ Reads the folded strips from the link and writes them in place, so folding does not fill the history.
```

**266. `report`** — depth ≥ 2 · orphan-root

```text
🚀 report(more: CalendarEventRecord[]): void [projects/caelundas/caelundas-web/src/hooks/layouts/use-event-pages/use-event-pages.ts:46]
  └─> setFollowed(…)(…): { events: CalendarEventRecord[]; following: FollowingPages; } [projects/caelundas/caelundas-web/src/hooks/layouts/use-event-pages/use-event-pages.ts:47]
```

**267. `handleDateChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleDateChange(date: Date): void [projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/hooks/use-date-filtering/use-date-filtering.ts:35]
  └─> toDateChange(date: Date, zone: string): LayoutQueryChange [projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/hooks/use-date-filtering/use-date-filtering.ts:24]
     ↳ The link change for a new day, read in the data's zone; a new day is a new list, so its pages start over.
```

**268. `handleColorsChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleColorsChange(enabled: boolean): void [projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/hooks/use-displaying/use-displaying.ts:29]
  └─> toColorsChange(enabled: boolean): Partial<DisplayQueryValue> [projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/hooks/use-displaying/use-displaying.ts:50]
     ↳ The link change for the colors: on is the default, so it leaves the key out.
```

**269. `handleSymbolsChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleSymbolsChange(symbols: CalendarSymbols): void [projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/hooks/use-displaying/use-displaying.ts:32]
  └─> toSymbolsChange(symbols: CalendarSymbols): Partial<DisplayQueryValue> [projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/hooks/use-displaying/use-displaying.ts:57]
     ↳ The link change for the symbols: the icons stand for none.
```

**270. `handleCompareChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleCompareChange(enabled: boolean): void [projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/hooks/use-layout/use-layout.ts:27]
  └─> toCompareChange(enabled: boolean): LayoutQueryChange [projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/hooks/use-layout/use-layout.ts:55]
     ↳ The link change for the comparison: on is written, off leaves it out.
```

**271. `handleDayOpen`** — depth ≥ 2 · orphan-root

```text
🚀 handleDayOpen(…): void [projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/hooks/use-layout/use-layout.ts:31]
  └─> toDayOpenChange(layout: LayoutName, day: string): LayoutQueryChange [projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/hooks/use-layout/use-layout.ts:62]
     ↳ The link change for opening the layout below a day: its day, with the range's end and pages left behind.
```

**272. `handleLayoutChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleLayoutChange(…): void [projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/hooks/use-layout/use-layout.ts:38]
  └─> toLayoutChange(layout: LayoutName): LayoutQueryChange [projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/hooks/use-layout/use-layout.ts:75]
     ↳ The link change for a layout: the range's end stays behind with it, and the scale with any layout but the timeline.
```

**273. `handleScaleChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleScaleChange(scale: "day" | "month" | "week" | "year"): void [projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/hooks/use-layout/use-layout.ts:44]
  └─> toScaleChange(scale: TimelineScale): LayoutQueryChange [projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/hooks/use-layout/use-layout.ts:88]
     ↳ The link change for the timeline's scale.
```

**274. `useFilterTagEditor`** — depth 2 · orphan-root

```text
🚀 useFilterTagEditor(): UseFilterTagEditorResult [projects/caelundas/caelundas-web/src/hooks/controls/use-filter-tag-editor/use-filter-tag-editor.ts:14]
   ↳ Describes where else a tag under several parents sits.
  └─> useTagOption(): UseTagOptionResult [projects/caelundas/caelundas-web/src/hooks/controls/use-tag-option/use-tag-option.ts:14]
     ↳ Reads what a tag option carries beyond its label: its depth, name, other parents, and whether it is a folder.
```

**275. `describeAlsoUnder`** — depth ≥ 2 · orphan-root

```text
🚀 describeAlsoUnder(item: EventFilterOption): AlsoUnder | undefined [projects/caelundas/caelundas-web/src/hooks/controls/use-filter-tag-editor/use-filter-tag-editor.ts:24]
   ↳ A short "also Benefic" and a title of full paths for a tag under several parents; none otherwise.
  └─> map(…)(path: string): string [projects/caelundas/caelundas-web/src/hooks/controls/use-filter-tag-editor/use-filter-tag-editor.ts:32]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `useSkyfield` | 8 | `useConstellationName`, `useSkyfieldOverrides`, `useWindowSize`, `useSyncExternalStore(…)`, `useMemo(…)`, `useEffect(…)`, `useEffect(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/use-skyfield.ts:40` |
| `createEventGroupFields` | 8 | `describeRoot`, `findDerivedRoot`, `toMenus`, `createRootIcon`, `map(…)`, `listGroupNodes`, `createTagOptions`, `listOfferedValues` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.utilities.ts:42` |
| `useTable` | 8 | `useCalendarDays`, `useDurationSpan`, `useTableCells`, `useTableColumns`, `useTableCellText`, `useCallback(…)`, `useCallback(…)`, `useTableRowList` | `projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-table/use-table.ts:20` |

<details>
<summary>759 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `useLayoutCalendar` | 8 | `useEventCalendarEvents`, `useCellGroupOrdering`, `useLayoutCalendarScale`, `useLayoutCalendarClusters`, `useCalendarGridRenderers`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-layout-calendar/use-layout-calendar.ts:25` |
| `useLayoutMetrics` | 8 | `useRangeNavigation`, `useMetricTree`, `useMetricsRead`, `useMetrics`, `withDateRule`, `toEventFilterInput`, `toEventGroupingInput`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-layout-metrics/use-layout-metrics.ts:24` |
| `useTableGroups` | 8 | `useTableCells`, `useGroupTreeLists`, `useLevelIcons`, `usePageGroups`, `useTableResetKey`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-table-groups/use-table-groups.ts:20` |
| `createRuleFacets` | 8 | `filter(…)`, `find(…)`, `toUnknownFacet`, `toOperationSegment`, `createValueSegment(…)`, `createEllipsis`, `isOwnedField`, `createFieldMenu` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:87` |
| `buildTree` | 8 | `listOfferedValues`, `pickCandidates`, `nestTagItems`, `dropListedRows`, `toTagItemRows`, `describeTagItems`, `toFieldItem`, `attachEdgeRows` | `projects/caelundas/caelundas-web/src/hooks/query/use-facet-tree/use-facet-tree.ts:131` |
| `useGroupStrip` | 8 | `useGroupQuery`, `useFacetTree`, `useEventGroupFields`, `useQueryStripFacet`, `useGroupStripReplace`, `useGroupStripRuns`, `readGrouping`, `useGroupFacets` | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/use-group-strip.ts:30` |
| `useSelectColumns` | 8 | `useTable`, `useSelectParts`, `useQueryStripFacet`, `useMemo(…)`, `useCallback(…)`, `useMemo(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip/hooks/use-select-columns/use-select-columns.ts:30` |
| `useSortStrip` | 8 | `useMetricCatalog`, `useSortLevels`, `useQueryStripFacet`, `useSortQuery`, `useSelectQuery`, `useFacetTree`, `useMemo(…)`, `useSortFacets` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/use-sort-strip.ts:27` |
| `useViewStrip` | 8 | `resolveViews`, `useFilterQuery`, `useSortQuery`, `useGroupQuery`, `useViewQuery`, `findActiveViewId`, `toLinkedSelection`, `deriveViewStrip` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:52` |
| `findEventPage` | 7 | `getKeptPage`, `queryApi`, `withDateRule`, `toSortLevelInputs`, `keepPage`, `forgetFailedPage`, `toEventRecord` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-api/events-api.utilities.ts:100` |
| `useColorSchemes` | 7 | `usePaintValues`, `usePaintNode`, `usePaintTags`, `usePaintTagRoots`, `useEventColors`, `useTagOption`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/query-data/use-color-schemes/use-color-schemes.ts:26` |
| `useLayoutCalendarClusters` | 7 | `useWeekEdges`, `useClusterEvents`, `useGroupBlock`, `getLayoutDays`, `useClusterInput`, `useMemo(…)`, `useOpenBlocks` | `projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-layout-calendar-clusters/use-layout-calendar-clusters.ts:22` |
| `useEventFormat` | 7 | `useEventStamps`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/query-data/use-event-format/use-event-format.ts:19` |
| `togglePick` | 7 | `scopeFilter`, `findTarget`, `isPickOn`, `nextValue`, `createRuleId`, `replaceRule`, `isRemoved` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter-rules/use-event-query-filter-rules.ts:176` |
| `summarizeTags` | 7 | `pickShortestRows`, `map(…)`, `includeRoot`, `findCommonPath`, `find(…)`, `find(…)`, `labelRows` | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-group-tags/use-event-group-tags.ts:277` |
| `useEventQueryGroup` | 7 | `useEventQueryTags`, `useEventQueryMenu`, `useEventGroupFields`, `useEventGroupTags`, `useGroupStripChange`, `useGroupLevels`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-query-group/use-event-query-group.ts:31` |
| `useSortLevels` | 7 | `useSortParts`, `useMetricOptions`, `useSelectStripScope`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:32` |
| `CalendarAllDayIcons` | 7 | `useAllDay`, `usePill`, `useState(…)`, `useLayoutCalendarFittingCount`, `map(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day-icons.tsx:37` |
| `CalendarMonthGrid` | 7 | `useCalendarDays`, `useMonth`, `useWeekNumber`, `useMemo(…)`, `useMemo(…)`, `useMonthBands`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/layout-calendar-month/components/calendar-month-grid/calendar-month-grid.tsx:44` |
| `useChartDrawing` | 7 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-charts/hooks/use-chart-drawing/use-chart-drawing.ts:24` |
| `LayoutDatabaseCharts` | 7 | `useChartParts`, `useMetricCatalog`, `useMemo(…)`, `useLayoutMetrics`, `useLayoutMetricGroups`, `useLayoutDatabaseCharts`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-database-charts/layout-database-charts.tsx:29` |
| `useLayoutDatabaseTable` | 7 | `useTableGroupRow`, `useTableSticky`, `useTable`, `useRangeNavigation`, `useMemo(…)`, `useMemo(…)`, `useLayoutEffect(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-layout-database-table/use-layout-database-table.ts:25` |
| `useTableRows` | 7 | `useRowBuilders`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/hooks/query/use-group-query/hooks/use-table-rows/use-table-rows.ts:27` |
| `useRowLayout` | 7 | `useTableGroupRow`, `useEventLabel`, `useEventGroups`, `useGanttEvents`, `useUngroupedRows`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-rows/hooks/use-row-layout/use-row-layout.ts:35` |
| `loadCalendar` | 7 | `resolveDays`, `readBasics`, `toEventFilterInput`, `resolveGrouping`, `readEvents`, `toQueries`, `describeLoadedEmptiness` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.utilities.ts:108` |
| `readEvents` | 7 | `toDays`, `findEventPage`, `toGroupQuery`, `readCached(…)`, `readCached`, `isMetricLayout`, `readUntilShown` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.utilities.ts:265` |
| `useDisplaySky` | 7 | `useSkyfieldSettings`, `useSkyfieldControls`, `toSliderInput`, `toBranch`, `toNode`, `toFigures`, `listTicked` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-display-strip/hooks/use-display-sky/use-display-sky.ts:27` |
| `createFilterItems` | 7 | `listPickFields`, `toCascaderNode`, `toRowValue`, `nestOptions`, `toFieldNode`, `toAddNodes`, `listAddFields` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-filter-cascader/use-filter-cascader.ts:82` |
| `useGroupStripRuns` | 7 | `useEventGroupTags`, `useGroupLevels`, `useFacetMenu`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-runs/use-group-strip-runs.ts:22` |
| `IndexCalendar` | 7 | `useFilterQuery`, `useGroupQuery`, `useSelectQuery`, `useSortQuery`, `useMemo(…)`, `useMemo(…)`, `parseAllDayMode` | `projects/caelundas/caelundas-web/src/routes/index.tsx:94` |
| `readStroke` | 6 | `isHexadecimalColor`, `isFiniteNumber`, `normalizeHexadecimalColor`, `clampNumber`, `map(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:183` |
| `useCatalogStatus` | 6 | `useBuildMetricCatalog`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-catalog-status/use-catalog-status.ts:23` |
| `useEventIcons` | 6 | `useSymbolIcons`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/events/use-event-icons/use-event-icons.ts:18` |
| `splitParent` | 6 | `scopeLevel`, `collectGroups`, `listLevelKeys`, `formatDerivedKey`, `describeGroup`, `toGroupNodes` | `projects/caelundas/caelundas-web/src/hooks/query-data/use-event-groups/hooks/use-build-event-groups/use-build-event-groups.ts:334` |
| `labelRows` | 6 | `splitRows`, `listLeafIds`, `findCommonPath`, `find(…)`, `countTags`, `pluralize` | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-group-tags/use-event-group-tags.ts:95` |
| `useMetricOptions` | 6 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-metric-options/use-metric-options.ts:18` |
| `EventMenuSubmenu` | 6 | `useMenuClick`, `useEventMenuSubmenu`, `filter(…)`, `flatMap(…)`, `flatMap(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/events/event-menu/components/event-menu-submenu/event-menu-submenu.tsx:37` |
| `CalendarBlockSpans` | 6 | `useEventOutline`, `useNameTint`, `useGroupBlock`, `usePill`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/event-groups/event-group-calendar/components/event-group-calendar-block/components/calendar-block-spans/calendar-block-spans.tsx:34` |
| `useOpenGroups` | 6 | `useNameTint`, `useEventOutline`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/events/use-open-groups/use-open-groups.ts:16` |
| `useOverflowRows` | 6 | `useTable`, `useEventRowHeight`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/events/use-overflow-rows/use-overflow-rows.ts:19` |
| `useVirtualList` | 6 | `useVirtualWindow`, `useViewportSize`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/page/use-virtual-list/use-virtual-list.ts:15` |
| `CalendarAllDay` | 6 | `useCalendarDays`, `useEventGroups`, `useAllDay`, `useMemo(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day.tsx:41` |
| `useCalendarGridRenderers` | 6 | `useCalendarDays`, `useEventFormat`, `useWeekEdges`, `useGridSections`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-layout-calendar/hooks/use-calendar-grid-renderers/use-calendar-grid-renderers.ts:24` |
| `useCharts` | 6 | `useChartColors`, `useMetricValues`, `useChartSegments`, `useChartBars`, `useChartDrawing`, `useChartState` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-charts/use-charts.ts:16` |
| `useMetricTree` | 6 | `useEventGroupOrder`, `useMetricValues`, `useMetricCompare`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-metric-tree/use-metric-tree.ts:21` |
| `useLayoutMetricGroups` | 6 | `useMetricTree`, `useLayoutGroupExpansion`, `useMemo(…)`, `useMemo(…)`, `useMetricExpansion`, `useMetricGroupRows` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-layout-metric-groups/use-layout-metric-groups.ts:20` |
| `useRangeNavigation` | 6 | `useCalendarDays`, `useRangeDates`, `useCallback(…)`, `useCallback(…)`, `useMemo(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-range-navigation/use-range-navigation.ts:18` |
| `useTableGroupRow` | 6 | `useColorDerive`, `useNameTint`, `useGroupGeometry`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-table-group-row/use-table-group-row.ts:19` |
| `useGanttGroups` | 6 | `useLayoutGroupsState`, `useTableGroups`, `useGroupLists`, `useCollapsedGroups`, `useRowLabels`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-tree/hooks/use-gantt-groups/use-gantt-groups.ts:22` |
| `useDisplayStrip` | 6 | `useDisplayQuery`, `useLayoutQuery`, `useDisplaySky`, `isMetricLayout`, `map(…)`, `toNode` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-display-strip/use-display-strip.ts:37` |
| `useGroupStripReplace` | 6 | `useEventGroupFields`, `useGroupStripChange`, `useGroupLevels`, `useGroupStripItems`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-replace/use-group-strip-replace.ts:23` |
| `useGroupFacets` | 6 | `useGroupStripItems`, `useGroupLevels`, `map(…)`, `toMenu`, `createRunActions`, `createOpenerMenu` | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/hooks/use-group-facets/use-group-facets.ts:36` |
| `useLayoutParameters` | 6 | `useLayoutQuery`, `useDisplayQuery`, `useDateFiltering`, `useDisplaying`, `useLayout`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/use-layout-parameters.ts:17` |
| `IndexPage` | 6 | `useIndexParts`, `useEventPages`, `useUnofferedTags`, `useLayoutParameters`, `useMemo(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/routes/index.tsx:270` |
| `readSkyfieldOverrides` | 5 | `normalizeHexadecimalColor`, `readNumber`, `readConstellationNames`, `readStrokes`, `clampNumber` | `projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:30` |
| `SkeletonChartCard` | 5 | `useListKeys`, `map(…)`, `map(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layout-states/layout-skeleton/components/skeleton-chart-card/skeleton-chart-card.tsx:24` |
| `SkeletonColumns` | 5 | `useListKeys`, `map(…)`, `map(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/skeleton-columns/skeleton-columns.tsx:25` |
| `listBranchRelations` | 5 | `listOffered`, `listValues(…)`, `listValues`, `listValues(…)`, `listValues(…)` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-parent/use-query-menu-parent.ts:31` |
| `useQueryMenuTree` | 5 | `useNodeMenu`, `useQueryMenuItems`, `useQueryMenuKeys`, `useQueryMenuPress`, `useQueryMenuRows` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/use-query-menu-tree.ts:28` |
| `usePaintValues` | 5 | `useEventGroupLabels`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/query-data/use-color-schemes/hooks/use-paint-values/use-paint-values.ts:22` |
| `useGroupColorings` | 5 | `useEventColors`, `useColorSchemes`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/hooks/query-data/use-group-colorings/use-group-colorings.ts:17` |
| `useGroupBlock` | 5 | `useBlockSpans`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-group-block/use-group-block.ts:20` |
| `useWeekEdges` | 5 | `useEdgeSpans`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-week-edges/use-week-edges.ts:24` |
| `useEventQuerySort` | 5 | `useEventQueryTags`, `useEventQueryMenu`, `useEventFormat`, `useSortLevels`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-event-query-sort/use-event-query-sort.ts:30` |
| `useTableCells` | 5 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-table-cells/use-table-cells.ts:17` |
| `useTableColumns` | 5 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-table/hooks/use-table-columns/use-table-columns.ts:20` |
| `useAllDay` | 5 | `useAllDayGroups`, `useWeekNumber`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-layout-calendar-fitting-count/hooks/use-all-day/use-all-day.ts:16` |
| `useMonthFiles` | 5 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-month/hooks/use-month-files/use-month-files.ts:14` |
| `useMetricValues` | 5 | `useDurationSpan`, `useMetricFormats`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-metric-values/use-metric-values.ts:22` |
| `useMetricExpansion` | 5 | `usePickedGroup`, `useMemo(…)`, `useCallback(…)`, `useCallback(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-layout-metric-groups/hooks/use-metric-expansion/use-metric-expansion.ts:18` |
| `useChartsAxis` | 5 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-charts/hooks/use-charts-axis/use-charts-axis.ts:24` |
| `useTotals` | 5 | `useMetricValues`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-layout-database-totals/hooks/use-totals/use-totals.ts:22` |
| `useRowBuilders` | 5 | `useRangeDates`, `useLayoutGroupsState`, `useTableGroups`, `useTable`, `useEventGroups` | `projects/caelundas/caelundas-web/src/hooks/query/use-group-query/hooks/use-row-builders/use-row-builders.ts:14` |
| `useSortColumns` | 5 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-table-column-heads/hooks/use-sort-columns/use-sort-columns.ts:18` |
| `useTableColumnHeads` | 5 | `useFacetMenu`, `useSortColumns`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-table-column-heads/use-table-column-heads.ts:22` |
| `TableColumnHeads` | 5 | `useTable`, `useTableColumnHeads`, `map(…)`, `filter(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-database-table/components/table-column-heads/table-column-heads.tsx:27` |
| `useTreeWidth` | 5 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-tree/hooks/use-tree-width/use-tree-width.ts:30` |
| `useLayoutTimelineBarDialog` | 5 | `useEventLabel`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-bar-dialog/use-layout-timeline-bar-dialog.ts:19` |
| `useBarClustering` | 5 | `useClusterRun`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-clusters/hooks/use-bar-clustering/use-bar-clustering.ts:22` |
| `useLayoutTimeline` | 5 | `useLayoutTimelineScale`, `useLayoutTimelineClusters`, `useLayoutTimelineLanes`, `useLayoutTimelineWindow`, `useLayoutTimelineBarDialog` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-timeline/use-layout-timeline.ts:17` |
| `Layouts` | 5 | `useToolbarNavigation`, `useLayouts`, `useToolbarFilters`, `useGroupColorings`, `isMetricLayout` | `projects/caelundas/caelundas-web/src/components/layouts/layouts/layouts.tsx:146` |
| `markStripLines` | 5 | `getItems`, `setFlags`, `map(…)`, `map(…)`, `getLineFlags` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip/hooks/use-strip-lines/use-strip-lines.ts:99` |
| `toTagField` | 5 | `isNumericFacet`, `describeRoot`, `createRootIcon`, `createTagOptions`, `listOfferedValues` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-filter-fields/use-event-filter-fields.ts:98` |
| `useFilterCascader` | 5 | `useEventFilterFields`, `useGroupLevels`, `useGroupStripItems`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-filter-cascader/use-filter-cascader.ts:44` |
| `toFilterQuery` | 5 | `listPickFields`, `listAddFields`, `keepRules`, `toPickedRules`, `toDraftRules` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-filter-cascader/use-filter-cascader.ts:303` |
| `toFilterValue` | 5 | `find(…)`, `listPickFields`, `toPickedValues`, `listAddFields`, `some(…)` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-filter-cascader/use-filter-cascader.ts:331` |
| `moveRuleField` | 5 | `listRules`, `find(…)`, `filter(…)`, `rewriteRules`, `map(…)` | `projects/caelundas/caelundas-web/src/hooks/controls/use-filter-field-facet/use-filter-field-facet.ts:85` |
| `DatePickerPanel` | 5 | `useCalendarDays`, `useCalendarDatePicker`, `useState(…)`, `useState(…)`, `useState(…)` | `projects/caelundas/caelundas-web/src/components/page/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:41` |
| `useFilterValue` | 5 | `useQueryMenuItems`, `useGroupStripItems`, `useEventGroupTags`, `useFilterRules`, `useEventFilterTree` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:29` |
| `useFilterStrip` | 5 | `useFilterScope`, `useFilterCascader`, `useFilterOpener`, `useFilterValue`, `useFilterFacets` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/use-filter-strip.ts:21` |
| `useCallback(…)` | 5 | `find(…)`, `map(…)`, `findRunNodes`, `collectRunTags`, `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-runs/use-group-strip-runs.ts:84` |
| `useSelectMetrics` | 5 | `useMetricOptions`, `useMetricCatalog`, `useFacetMenu`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip/hooks/use-select-metrics/use-select-metrics.ts:25` |
| `useSelectStrip` | 5 | `useFacetTree`, `useSelectQuery`, `isMetricLayout`, `useSelectColumns`, `useSelectMetrics` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip/use-select-strip.ts:21` |
| `dropUnofferedTags` | 5 | `cleanFilter`, `listUnoffered`, `cleanGrouping`, `cleanColumns`, `cleanSorts` | `projects/caelundas/caelundas-web/src/hooks/page/use-unoffered-tags/use-unoffered-tags.ts:123` |
| `toEventSelectInput` | 4 | `getSelectedColumnIds`, `map(…)`, `filter(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-api/events-api.utilities.ts:254` |
| `getLayoutDays` | 4 | `joinSpans`, `getTimelineDays`, `getVisibleDays`, `shiftDays` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities.ts:54` |
| `useExpandedGroupChanges` | 4 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:15` |
| `useGroupsRegistry` | 4 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-groups-state/hooks/use-groups-registry/use-groups-registry.ts:14` |
| `useLayoutGroupsState` | 4 | `useGroupsRegistry`, `useExpandedGroupChanges`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-groups-state/use-layout-groups-state.ts:19` |
| `LayoutTimelineSkeleton` | 4 | `useListKeys`, `map(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-timeline/components/layout-timeline-skeleton/layout-timeline-skeleton.tsx:28` |
| `useToolbarNavigation` | 4 | `useCalendarDays`, `useCallback(…)`, `useMemo(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-toolbar-navigation/use-toolbar-navigation.ts:19` |
| `usePaintTagRoots` | 4 | `useTagTree`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/query-data/use-color-schemes/hooks/use-paint-tag-roots/use-paint-tag-roots.ts:24` |
| `useClusterEvents` | 4 | `useMergeRuns`, `useCollectRuns`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-layout-calendar-clusters/hooks/use-cluster-events/use-cluster-events.ts:25` |
| `useEventGroups` | 4 | `useBuildEventGroups`, `useColorEventGroups`, `useOrderEventGroups`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/query-data/use-event-groups/use-event-groups.ts:20` |
| `useClusterInput` | 4 | `useEventGroups`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-layout-calendar-clusters/hooks/use-cluster-input/use-cluster-input.ts:17` |
| `isPickOn` | 4 | `findRule`, `scopeFilter`, `toTexts`, `every(…)` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter-rules/use-event-query-filter-rules.ts:84` |
| `useEventQueryFilter` | 4 | `useTimingPicks`, `useEventQueryMenu`, `useEventQueryTags`, `useEventQueryFilterRules` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter/use-event-query-filter.ts:27` |
| `toGroupingChange` | 4 | `resolveEventGrouping`, `placeLevels`, `wantLevels`, `every(…)` | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-change/use-group-strip-change.ts:21` |
| `useCallback(…)` | 4 | `isMetricLayout`, `nestMetrics`, `addMetricItems`, `createKeyItems` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:48` |
| `toSortItems` | 4 | `createKeyItems`, `nestMetrics`, `find(…)`, `prefixTagItem` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:335` |
| `useEventMenuSubmenu` | 4 | `useNodeMenu`, `useEventTagChanges`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/events/use-event-menu-submenu/use-event-menu-submenu.ts:20` |
| `EventMenuContent` | 4 | `useEventQueryFilter`, `useMenuClick`, `useEventQueryGroup`, `useEventQuerySort` | `projects/caelundas/caelundas-web/src/components/events/event-menu/components/event-menu-content/event-menu-content.tsx:31` |
| `useMonthBands` | 4 | `useState(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-month-bands/use-month-bands.ts:11` |
| `useMetricFormats` | 4 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-metric-values/hooks/use-metric-formats/use-metric-formats.ts:16` |
| `useChartState` | 4 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-charts/hooks/use-chart-state/use-chart-state.ts:15` |
| `useMetricCompare` | 4 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-metric-tree/hooks/use-metric-compare/use-metric-compare.ts:19` |
| `ChartPlot` | 4 | `useChartsAxis`, `useCharts`, `some(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-database-charts/components/chart-plot/chart-plot.tsx:44` |
| `EventGroupDatabaseTotals` | 4 | `useMetricCompact`, `useMetricValues`, `useTotalsSubtotal`, `useOpenGroups` | `projects/caelundas/caelundas-web/src/components/event-groups/event-group-database-totals/event-group-database-totals.tsx:43` |
| `LayoutDatabaseTotals` | 4 | `useLayoutMetrics`, `useLayoutMetricGroups`, `useLayoutDatabaseTotals`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-database-totals/layout-database-totals.tsx:28` |
| `useStickyPlan` | 4 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-layout-database-table/hooks/use-table-sticky/hooks/use-sticky-plan/use-sticky-plan.ts:19` |
| `useGroupTreeLists` | 4 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-table-groups/hooks/use-group-tree-lists/use-group-tree-lists.ts:11` |
| `EventGroupDatabase` | 4 | `useTableGroups`, `useTableGroupRow`, `useMemo(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-database-table/components/event-group-database/event-group-database.tsx:38` |
| `EventMenuItems` | 4 | `useEventQueryFilter`, `useMenuClick`, `useEventQueryGroup`, `useEventQuerySort` | `projects/caelundas/caelundas-web/src/components/events/event-menu/components/event-menu-items/event-menu-items.tsx:29` |
| `useGanttEvents` | 4 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-rows/hooks/use-gantt-events/use-gantt-events.ts:19` |
| `useWindowRows` | 4 | `useVirtualWindow`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-window/hooks/use-window-rows/use-window-rows.ts:20` |
| `useLayoutTimelineWindow` | 4 | `useWindowRows`, `useVisibleRows`, `useMemo(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-window/use-layout-timeline-window.ts:14` |
| `toQueries` | 4 | `toDays`, `toQueriedGrouping`, `toQueriedSort`, `toQueriedSelect` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.utilities.ts:468` |
| `useFilterFacets` | 4 | `useFilterFieldFacet`, `useQueryStripFacet`, `useFilterRules`, `useFilterDateRange` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:37` |
| `useFilterOpener` | 4 | `useQueryMenuItems`, `useGroupStripItems`, `useMemo(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-opener/use-filter-opener.ts:19` |
| `useFilterScope` | 4 | `useEventFilterFields`, `useFilterQuery`, `getDefaultFilter`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-scope/use-filter-scope.ts:20` |
| `useMemo(…)` | 4 | `buildTree`, `listFields`, `getSelectedColumnIds`, `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/query/use-facet-tree/use-facet-tree.ts:56` |
| `applyGroupRules` | 4 | `listGroupPicks`, `rewriteNodes`, `createOwnedId`, `isSameValues` | `projects/caelundas/caelundas-web/src/hooks/query/use-group-query/hooks/use-group-rules/use-group-rules.ts:38` |
| `useCallback(…)` | 4 | `resolveEventGrouping`, `spliceRun`, `map(…)`, `every(…)` | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-replace/use-group-strip-replace.ts:34` |
| `useCallback(…)` | 4 | `find(…)`, `map(…)`, `findRunNodes`, `collectRunTags` | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-runs/use-group-strip-runs.ts:45` |
| `usePageStrip` | 4 | `usePageQuery`, `listPages`, `getShownRange`, `map(…)` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-page-strip/use-page-strip.ts:24` |
| `useEventPages` | 4 | `usePageReaders`, `useMemo(…)`, `useEffect(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-event-pages/use-event-pages.ts:18` |
| `findEventGroups` | 3 | `queryApi`, `withDateRule`, `toSortLevelInputs` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-api/events-api.utilities.ts:85` |
| `toEventFilterInput` | 3 | `toRuleInput`, `pushWritten`, `joinInputs` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-api/events-api.utilities.ts:202` |
| `useEffect(…)` | 3 | `catch(…)`, `then(…)`, `queryApi` | `projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/use-skyfield.ts:78` |
| `MetricCatalogProvider` | 3 | `useCatalogStatus`, `useMemo(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-database-metrics/components/metric-catalog-provider/metric-catalog-provider.tsx:28` |
| `LayoutSkeleton` | 3 | `useListKeys`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layout-states/layout-skeleton/layout-skeleton.tsx:35` |
| `LayoutDatabaseTableSkeleton` | 3 | `useListKeys`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-database-table/components/layout-database-table-skeleton/layout-database-table-skeleton.tsx:29` |
| `LayoutsSkeleton` | 3 | `useWideViewport`, `useSkeletonWidth`, `useLayoutNames` | `projects/caelundas/caelundas-web/src/components/layouts/layouts/components/layouts-skeleton/layouts-skeleton.tsx:30` |
| `useLayouts` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layouts/use-layouts.ts:14` |
| `useCalendarDays` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/query-data/use-calendar-days/use-calendar-days.ts:13` |
| `fitScale` | 3 | `parseCalendarDate`, `getLayoutDays`, `toUtc` | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:117` |
| `getPeriod` | 3 | `addCalendarDays`, `toUtc`, `getMonthSpan` | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:223` |
| `getPickerRange` | 3 | `toDay`, `getPeriod`, `getLayoutDays` | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:248` |
| `listWeekCells` | 3 | `getPeriod`, `formatWeekLabel`, `addCalendarDays` | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:340` |
| `useSymbolIcons` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/events/use-event-icons/hooks/use-symbol-icons/use-symbol-icons.ts:22` |
| `createPickModel` | 3 | `listBranchTargets`, `flatMap(…)`, `findFullBranches` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:55` |
| `findFullBranches` | 3 | `listPostOrder`, `coverOf`, `toState` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:98` |
| `settleBranchPress` | 3 | `flatMap(…)`, `filter(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:179` |
| `settleFullBranches` | 3 | `listPostOrder`, `every(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:202` |
| `useQueryMenuPress` | 3 | `useQueryMenuItems`, `useQueryMenuPicks`, `useQueryMenuParent` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:18` |
| `listMatchRows` | 3 | `map(…)`, `matchesQuery`, `map(…)` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:50` |
| `toPickedState` | 3 | `toPicked`, `some(…)`, `listLeafValues` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/use-query-menu-tree.ts:292` |
| `toRowModel` | 3 | `toControl`, `toTrailingText`, `toPicked` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/use-query-menu-tree.ts:312` |
| `pressKey` | 3 | `find(…)`, `toggleBranch`, `pressRow(…)` | `projects/caelundas/caelundas-web/src/components/controls/query-menu-tree/query-menu-tree.tsx:103` |
| `useEventColors` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/query-data/use-event-colors/use-event-colors.ts:14` |
| `useTagTops` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/query-data/use-color-schemes/hooks/use-tag-tops/use-tag-tops.ts:13` |
| `usePaintTags` | 3 | `useTagTops`, `useTagTree`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/query-data/use-color-schemes/hooks/use-paint-tags/use-paint-tags.ts:21` |
| `useLayoutEffect(…)` | 3 | `anonymous`, `measure`, `clip` | `projects/caelundas/caelundas-web/src/hooks/page/use-toolbar-sticky/use-toolbar-sticky.ts:25` |
| `useEdgeSpans` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-week-edges/hooks/use-edge-spans/use-edge-spans.ts:18` |
| `useCollectRuns` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-layout-calendar-clusters/hooks/use-cluster-events/hooks/use-collect-runs/use-collect-runs.ts:19` |
| `useMergeRuns` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-layout-calendar-clusters/hooks/use-cluster-events/hooks/use-merge-runs/use-merge-runs.ts:19` |
| `buildEventGroups` | 3 | `describeLevel`, `splitParent`, `promoteGroups` | `projects/caelundas/caelundas-web/src/hooks/query-data/use-event-groups/hooks/use-build-event-groups/use-build-event-groups.ts:54` |
| `describeLevel` | 3 | `nameLevel`, `onlyLevel`, `skipLevel` | `projects/caelundas/caelundas-web/src/hooks/query-data/use-event-groups/hooks/use-build-event-groups/use-build-event-groups.ts:178` |
| `useOpenBlocks` | 3 | `useCallback(…)`, `useMemo(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-layout-calendar-clusters/hooks/use-open-blocks/use-open-blocks.ts:23` |
| `useEventStamps` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/query-data/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:10` |
| `listEventTags` | 3 | `collectFieldTagIds`, `toQueryTag`, `nestZodiacDimensions` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-menu/use-event-query-menu.ts:162` |
| `useTimingPicks` | 3 | `useCalendarDays`, `useEventFormat`, `useEventQueryMenu` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter/hooks/use-timing-picks/use-timing-picks.ts:20` |
| `toGrouping` | 3 | `resolveEventGrouping`, `placeLevels`, `wantLevels` | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-change/use-group-strip-change.ts:137` |
| `labelGroupLevel` | 3 | `find(…)`, `find(…)`, `nameTags` | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/hooks/use-group-levels/use-group-levels.ts:138` |
| `dropHiddenSorts` | 3 | `restrictSortKeys`, `restrictGroupFields`, `isSortOfColumn` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip-scope/use-select-strip-scope.ts:39` |
| `createMetricSortItems` | 3 | `nestMetrics`, `addMetricItems`, `createKeyItems` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:150` |
| `toSorts` | 3 | `filter(…)`, `map(…)`, `parseSortToken` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:365` |
| `TagPills` | 3 | `useTagColors`, `usePill`, `map(…)` | `projects/caelundas/caelundas-web/src/components/tags/tag-pills/tag-pills.tsx:23` |
| `EventCard` | 3 | `useEventFormat`, `useEventLabel`, `useCardGlyphs` | `projects/caelundas/caelundas-web/src/components/events/event-card/event-card.tsx:25` |
| `EventCalendarBlock` | 3 | `useEventFormat`, `useEventOutline`, `useNameTint` | `projects/caelundas/caelundas-web/src/components/events/event-calendar/components/event-calendar-block/event-calendar-block.tsx:29` |
| `TimeLabelMenu` | 3 | `useTimeLabelLevels`, `map(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/time-labels/time-label-menu/time-label-menu.tsx:44` |
| `useTableRowList` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-table/hooks/use-table-row-list/use-table-row-list.ts:25` |
| `EventOverflowList` | 3 | `useOverflowRows`, `useMemo(…)`, `formatCalendarDay` | `projects/caelundas/caelundas-web/src/components/events/event-overflow-list/event-overflow-list.tsx:31` |
| `CalendarGroupList` | 3 | `useNameTint`, `useEventOutline`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/calendar-group-list/calendar-group-list.tsx:33` |
| `CalendarOpenGroups` | 3 | `useOpenGroups`, `useState(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/calendar-open-groups/calendar-open-groups.tsx:53` |
| `CalendarAllDayControl` | 3 | `useAllDay`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day-control.tsx:50` |
| `useGridSections` | 3 | `useCalendarDays`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-layout-calendar/hooks/use-calendar-grid-renderers/hooks/use-grid-sections/use-grid-sections.ts:19` |
| `useLayoutCalendarScale` | 3 | `useLayoutCalendarMonth`, `useLayoutCalendarWeek`, `useLayoutCalendarDay` | `projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-layout-calendar/hooks/use-layout-calendar-scale/use-layout-calendar-scale.ts:15` |
| `useMonth` | 3 | `useMonthFiles`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-month/use-month.ts:20` |
| `CalendarMonthCell` | 3 | `useEventFormat`, `useEventGroups`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/layout-calendar-month/components/calendar-month-cell/calendar-month-cell.tsx:47` |
| `useChartBars` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-charts/hooks/use-chart-bars/use-chart-bars.ts:22` |
| `useChartSegments` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-charts/hooks/use-chart-segments/use-chart-segments.ts:24` |
| `useMetricCompact` | 3 | `useMetricValues`, `useDurationSpan`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-metric-compact/use-metric-compact.ts:15` |
| `useChartParts` | 3 | `useMetricCompact`, `useMetricOptions`, `useCharts` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-layout-database-charts/hooks/use-chart-parts/use-chart-parts.ts:12` |
| `useLayoutDatabaseCharts` | 3 | `useMetricCatalog`, `useMemo(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-layout-database-charts/use-layout-database-charts.ts:17` |
| `useCallback(…)` | 3 | `toSorted(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-metric-tree/use-metric-tree.ts:37` |
| `useMetrics` | 3 | `useCallback(…)`, `useCallback(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-layout-metrics/hooks/use-metrics/use-metrics.ts:22` |
| `useTotalsSubtotal` | 3 | `useMetricValues`, `useTotals`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-totals-subtotal/use-totals-subtotal.ts:16` |
| `EventDatabaseTotals` | 3 | `useMetricValues`, `useTotals`, `useOpenGroups` | `projects/caelundas/caelundas-web/src/components/events/event-database-totals/event-database-totals.tsx:42` |
| `useGroupGeometry` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-table-group-row/hooks/use-group-geometry/use-group-geometry.ts:15` |
| `useCallback(…)` | 3 | `map(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-layout-database-table/hooks/use-table-sticky/hooks/use-sticky-plan/use-sticky-plan.ts:82` |
| `useTableSticky` | 3 | `useStickyShapes`, `useStickyPlan`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-layout-database-table/hooks/use-table-sticky/use-table-sticky.ts:16` |
| `TableTagCell` | 3 | `useTable`, `usePill`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-database-table/components/table-tag-cell/table-tag-cell.tsx:23` |
| `EventDatabase` | 3 | `useTable`, `useEventIndent`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-database-table/components/event-database/event-database.tsx:30` |
| `LayoutDatabaseTable` | 3 | `useMemo(…)`, `useTableRows`, `useLayoutDatabaseTable` | `projects/caelundas/caelundas-web/src/components/layouts/layout-database-table/layout-database-table.tsx:30` |
| `useLayoutTimelineRows` | 3 | `useRowLayout`, `useMemo(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-rows/use-layout-timeline-rows.ts:17` |
| `useCollapsedGroups` | 3 | `useMemo(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-tree/hooks/use-collapsed-groups/use-collapsed-groups.ts:12` |
| `useGroupLists` | 3 | `useCallback(…)`, `useMemo(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-tree/hooks/use-group-lists/use-group-lists.ts:15` |
| `useEventGroupTimeline` | 3 | `useNameTint`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/events/use-event-group-timeline/use-event-group-timeline.ts:15` |
| `useRowLabels` | 3 | `map(…)`, `useCallback(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-tree/hooks/use-row-labels/use-row-labels.ts:17` |
| `useTreePanelFit` | 3 | `useTreeWidth`, `useMemo(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-tree/hooks/use-tree-panel-fit/use-tree-panel-fit.ts:14` |
| `useClusterRows` | 3 | `useEventRowHeight`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/events/use-cluster-rows/use-cluster-rows.ts:13` |
| `useClusterRun` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-clusters/hooks/use-cluster-run/use-cluster-run.ts:15` |
| `useLanePacking` | 3 | `useCallback(…)`, `useCallback(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-lanes/hooks/use-lane-packing/use-lane-packing.ts:13` |
| `LayoutTimeline` | 3 | `useLayoutTimelineRows`, `useLayoutTimeline`, `useLayoutTimelineTree` | `projects/caelundas/caelundas-web/src/components/layouts/layout-timeline/layout-timeline.tsx:84` |
| `describeEmptiness` | 3 | `hasShown`, `findEventPage`, `toDays` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.utilities.ts:68` |
| `readBasics` | 3 | `readCached(…)`, `readCached`, `toDays` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.utilities.ts:184` |
| `readConstants` | 3 | `describeDataset`, `findViews`, `toView` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.utilities.ts:238` |
| `resolveGrouping` | 3 | `createEventGroupFields`, `resolveEventGrouping`, `getDefaultGrouping` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.utilities.ts:378` |
| `toggleFigure` | 3 | `listShownFigures`, `isZodiacWhole`, `nameEach` | `projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls.ts:162` |
| `toBranch` | 3 | `toOptionNode`, `toOptionInput`, `toNode` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-display-strip/hooks/use-display-sky/use-display-sky.ts:151` |
| `DatePickerModes` | 3 | `useCalendarDatePicker`, `filter(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/page/calendar-date-picker/components/date-picker-modes/date-picker-modes.tsx:30` |
| `DatePickerPeriods` | 3 | `useCalendarDatePicker`, `useState(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/page/calendar-date-picker/components/date-picker-periods/date-picker-periods.tsx:31` |
| `DatePickerWeeks` | 3 | `useCalendarDatePicker`, `useState(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/page/calendar-date-picker/components/date-picker-weeks/date-picker-weeks.tsx:28` |
| `createWeekdayMenu` | 3 | `find(…)`, `find(…)`, `createValueMenu(…)` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-date-range/use-filter-date-range.ts:30` |
| `createSegment` | 3 | `describeValue`, `toKind`, `createMenu` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:77` |
| `describeValue` | 3 | `find(…)`, `findIcon`, `labelValue` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:135` |
| `rewriteNodes` | 3 | `readOwnedField`, `isSameValues`, `readValues` | `projects/caelundas/caelundas-web/src/hooks/query/use-group-query/hooks/use-group-rules/use-group-rules.ts:182` |
| `useCallback(…)` | 3 | `find(…)`, `collectRunTags`, `findRunNodes` | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-runs/use-group-strip-runs.ts:32` |
| `useLayoutStrip` | 3 | `useLayoutQuery`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-layout-strip/use-layout-strip.ts:43` |
| `toChange` | 3 | `parseLayoutName`, `toLayoutChange`, `find(…)` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-layout-strip/use-layout-strip.ts:98` |
| `toMetricList` | 3 | `parseMetrics`, `filter(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip/hooks/use-select-metrics/use-select-metrics.ts:106` |
| `resolveViews` | 3 | `resolveRules`, `resolveGroup`, `resolveSort` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:432` |
| `QueryBar` | 3 | `useFoldQuery`, `useQueryStrip`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/query-bar.tsx:42` |
| `usePageReaders` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-event-pages/hooks/use-page-readers/use-page-readers.ts:18` |
| `useEffect(…)` | 3 | `catch(…)`, `then(…)`, `describeEmptiness` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-event-pages/use-event-pages.ts:85` |
| `useIndexParts` | 3 | `useWideViewport`, `useLayouts`, `useLayoutNames` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-wide-viewport/hooks/use-index-parts/use-index-parts.ts:12` |
| `loader` | 3 | `getCalendarReloadKey`, `loadCalendar`, `validateCalendarSearch` | `projects/caelundas/caelundas-web/src/routes/index.tsx:79` |
| `readConstellationNames` | 2 | `filter(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:153` |
| `findFacets` | 2 | `queryApi`, `withDateRule` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-api/events-api.utilities.ts:139` |
| `useEffect(…)` | 2 | `describeSkyfieldProblems`, `findUnknownConstellationNames` | `projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/use-skyfield.ts:113` |
| `describeSkyfieldProblems` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/use-skyfield.ts:138` |
| `SkyfieldBackdropMount` | 2 | `useSkyfield`, `useSkyfieldOpacity` | `projects/caelundas/caelundas-web/src/components/page/skyfield-backdrop/skyfield-backdrop-mount.tsx:23` |
| `getVisibleDays` | 2 | `shiftDays`, `getRangeDays` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities.ts:178` |
| `week` | 2 | `formatShortDay`, `addCalendarDays` | `projects/caelundas/caelundas-web/src/components/events/event-menu/event-menu.constants.ts:36` |
| `useCallback(…)` | 2 | `filter(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-catalog-status/hooks/use-build-metric-catalog/use-build-metric-catalog.ts:27` |
| `useEffect(…)` | 2 | `then(…)`, `then(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-database-metrics/components/metric-catalog-provider/metric-catalog-provider.tsx:62` |
| `useLayoutGroupExpansion` | 2 | `useLayoutGroupsState`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-group-expansion/use-layout-group-expansion.ts:17` |
| `useWideViewport` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-wide-viewport/use-wide-viewport.ts:12` |
| `SkeletonToolbar` | 2 | `useListKeys`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layouts/components/layouts-skeleton/components/skeleton-toolbar/skeleton-toolbar.tsx:25` |
| `SkeletonTotalCard` | 2 | `useListKeys`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layout-states/layout-skeleton/components/skeleton-total-card/skeleton-total-card.tsx:23` |
| `LayoutCalendarSkeleton` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/layout-calendar-skeleton/layout-calendar-skeleton.tsx:23` |
| `map(…)` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/skeleton-columns/skeleton-columns.tsx:90` |
| `toDateSearch` | 2 | `isMetricLayout`, `fitScale` | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:48` |
| `listPeriodCells` | 2 | `getPeriod`, `describeCell` | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:311` |
| `useTagLead` | 2 | `useTagGlyph`, `useIconName` | `projects/caelundas/caelundas-web/src/hooks/controls/use-tag-lead/use-tag-lead.ts:17` |
| `EventGlyphs` | 2 | `useEventIcons`, `map(…)` | `projects/caelundas/caelundas-web/src/components/events/event-glyphs/event-glyphs.tsx:24` |
| `TagLead` | 2 | `useTagLead`, `useLeadMode` | `projects/caelundas/caelundas-web/src/components/tags/tag-lead/tag-lead.tsx:31` |
| `toggleNodeValues` | 2 | `toNodeState`, `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/controls/use-node-menu/use-node-menu.ts:79` |
| `findLeftTarget` | 2 | `listDrawnRows`, `findIndex(…)` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-keys/use-query-menu-keys.ts:27` |
| `settle` | 2 | `settleBranchPress`, `settleFullBranches` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:82` |
| `findNextRow` | 2 | `filter(…)`, `findIndex(…)` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:30` |
| `listRows` | 2 | `listTreeRows`, `listMatchRows` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:92` |
| `matchesQuery` | 2 | `every(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:148` |
| `pickKeyAction` | 2 | `find(…)`, `pickRowKey` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/use-query-menu-tree.ts:155` |
| `QueryOptionEllipsisOption` | 2 | `useNodeMenu`, `find(…)` | `projects/caelundas/caelundas-web/src/components/controls/query-menu-tree/components/query-option/components/query-option-ellipsis-option/query-option-ellipsis-option.tsx:35` |
| `QueryOptionEllipsis` | 2 | `useNodeMenu`, `map(…)` | `projects/caelundas/caelundas-web/src/components/controls/query-menu-tree/components/query-option/components/query-option-ellipsis/query-option-ellipsis.tsx:38` |
| `QueryMenuList` | 2 | `useEffect(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/controls/query-menu-tree/components/query-menu-list/query-menu-list.tsx:34` |
| `QueryMenuTree` | 2 | `useQueryMenuTree`, `useState(…)` | `projects/caelundas/caelundas-web/src/components/controls/query-menu-tree/query-menu-tree.tsx:46` |
| `handleKeyDown` | 2 | `setOpen(…)`, `pressKey` | `projects/caelundas/caelundas-web/src/components/controls/query-menu-tree/query-menu-tree.tsx:77` |
| `listOf` | 2 | `forgiving(…)`, `forgiving` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas.ts:185` |
| `forgiving(…)` | 2 | `toAllDaySearch`, `parseAllDayMode` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas.ts:210` |
| `forgiving(…)` | 2 | `toFoldSearch`, `parseFoldedStrips` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas.ts:231` |
| `map(…)` | 2 | `forgiving(…)`, `forgiving` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas.ts:260` |
| `parseFoldedStrips` | 2 | `map(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas.ts:318` |
| `resolveEventGrouping` | 2 | `resolveLevel`, `isAllowed` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.utilities.ts:252` |
| `useColorDerive` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/query-data/use-color-derive/use-color-derive.ts:11` |
| `usePaintNode` | 2 | `useColorDerive`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/query-data/use-color-schemes/hooks/use-paint-node/use-paint-node.ts:17` |
| `useCallback(…)` | 2 | `find(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/hooks/query-data/use-color-schemes/use-color-schemes.ts:39` |
| `anonymous` | 2 | `measure`, `clip` | `projects/caelundas/caelundas-web/src/hooks/page/use-toolbar-sticky/use-toolbar-sticky.ts:50` |
| `useBlockSpans` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-group-block/hooks/use-block-spans/use-block-spans.ts:17` |
| `useCallback(…)` | 2 | `toSorted(…)`, `toSorted(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-layout-calendar-clusters/hooks/use-cluster-events/use-cluster-events.ts:79` |
| `nextValue` | 2 | `filter(…)`, `toTexts` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter-rules/use-event-query-filter-rules.ts:116` |
| `collectFieldTagIds` | 2 | `findValueIndex`, `addTagsAbove` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-menu/use-event-query-menu.ts:95` |
| `nestZodiacDimensions` | 2 | `splitTagBlocks`, `deepenTags` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-menu/use-event-query-menu.ts:207` |
| `placeLevels` | 2 | `levelKey`, `lastOfField` | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-change/use-group-strip-change.ts:108` |
| `useGroupLevels` | 2 | `useEventGroupTags`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/hooks/use-group-levels/use-group-levels.ts:27` |
| `getCollapseHandlers` | 2 | `hasGroupRows`, `isMetricLayout` | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/hooks/use-group-levels/use-group-levels.ts:94` |
| `describe` | 2 | `countTag`, `select` | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-query-group/use-event-query-group.ts:90` |
| `useCallback(…)` | 2 | `filter(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-metric-options/use-metric-options.ts:50` |
| `useCallback(…)` | 2 | `isMetricLayout`, `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-metric-options/use-metric-options.ts:99` |
| `useSortParts` | 2 | `useFacetMenu`, `useGroupStripItems` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-parts/use-sort-parts.ts:11` |
| `parseSortToken` | 2 | `parseMetrics`, `find(…)` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:210` |
| `replaceSortAt` | 2 | `parseSortToken`, `toSortToken` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:255` |
| `map(…)` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/events/event-menu/components/event-menu-submenu/event-menu-submenu.tsx:95` |
| `EventGroupCalendarBlock` | 2 | `useEventGroups`, `usePill` | `projects/caelundas/caelundas-web/src/components/event-groups/event-group-calendar/components/event-group-calendar-block/event-group-calendar-block.tsx:39` |
| `EventGroupCalendarCard` | 2 | `useOpenGroups`, `usePill` | `projects/caelundas/caelundas-web/src/components/event-groups/event-group-calendar/components/event-group-calendar-card/event-group-calendar-card.tsx:30` |
| `useTimeLabel` | 2 | `useCallback(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/hooks/events/use-time-label/use-time-label.ts:16` |
| `useTableCellText` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-table/hooks/use-table-cell-text/use-table-cell-text.ts:17` |
| `useVirtualWindow` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/page/use-virtual-window/use-virtual-window.ts:14` |
| `VirtualList` | 2 | `useVirtualList`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layout-states/virtual-list/virtual-list.tsx:41` |
| `EventRow` | 2 | `useEventFormat`, `useEventLabel` | `projects/caelundas/caelundas-web/src/components/events/event-row/event-row.tsx:34` |
| `useAllDayGroups` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-layout-calendar-fitting-count/hooks/use-all-day/hooks/use-all-day-groups/use-all-day-groups.ts:13` |
| `useLayoutCalendarFittingCount` | 2 | `useAllDay`, `useLayoutEffect(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-layout-calendar-fitting-count/use-layout-calendar-fitting-count.ts:18` |
| `useCellGroupOrdering` | 2 | `useMemo(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-layout-calendar/hooks/use-cell-group-ordering/use-cell-group-ordering.ts:15` |
| `useCalendarLoader` | 2 | `useEventLabel`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/query-data/use-calendar-loader/use-calendar-loader.ts:15` |
| `useEventCalendarEvents` | 2 | `useCalendarLoader`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-layout-calendar/hooks/use-event-calendar-events/use-event-calendar-events.ts:16` |
| `CalendarMonthBand` | 2 | `useEventGroups`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/layout-calendar-month/components/calendar-month-band/calendar-month-band.tsx:51` |
| `useChartColors` | 2 | `useColorDerive`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-charts/hooks/use-chart-colors/use-chart-colors.ts:14` |
| `useCallback(…)` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-charts/hooks/use-chart-colors/use-chart-colors.ts:21` |
| `useCallback(…)` | 2 | `map(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-charts/hooks/use-chart-state/use-chart-state.ts:41` |
| `useCallback(…)` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-metric-tree/use-metric-tree.ts:75` |
| `useCallback(…)` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-metric-tree/use-metric-tree.ts:111` |
| `useCallback(…)` | 2 | `getRangeDays`, `shiftDays` | `projects/caelundas/caelundas-web/src/hooks/query-data/use-range-dates/use-range-dates.ts:21` |
| `useMetricsRead` | 2 | `useRangeDates`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-layout-metrics/hooks/use-metrics-read/use-metrics-read.ts:16` |
| `useEffect(…)` | 2 | `then(…)`, `then(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-layout-metrics/hooks/use-metrics/use-metrics.ts:54` |
| `ChartBarTooltip` | 2 | `useCharts`, `find(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-database-charts/components/chart-bar-tooltip/chart-bar-tooltip.tsx:27` |
| `useLayoutDatabaseTotals` | 2 | `useTotals`, `useMetricCatalog` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-layout-database-totals/use-layout-database-totals.ts:15` |
| `TotalsChange` | 2 | `useMetricCompact`, `useMetricValues` | `projects/caelundas/caelundas-web/src/components/event-groups/event-group-database-totals/components/totals-change/totals-change.tsx:28` |
| `LayoutDatabaseMetrics` | 2 | `useMetricOptions`, `useMetricCatalog` | `projects/caelundas/caelundas-web/src/components/layouts/layout-database-metrics/layout-database-metrics.tsx:38` |
| `useStickyShapes` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-layout-database-table/hooks/use-table-sticky/hooks/use-sticky-shapes/use-sticky-shapes.ts:16` |
| `usePageGroups` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-table-groups/hooks/use-page-groups/use-page-groups.ts:12` |
| `TableNameCell` | 2 | `useEventLabel`, `useNameTint` | `projects/caelundas/caelundas-web/src/components/layouts/layout-database-table/components/table-name-cell/table-name-cell.tsx:25` |
| `TableHeaderCell` | 2 | `useTable`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-database-table/components/table-header-cell/table-header-cell.tsx:44` |
| `TableSizer` | 2 | `useTable`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-database-table/components/table-sizer/table-sizer.tsx:21` |
| `useUngroupedRows` | 2 | `useEventLabel`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-rows/hooks/use-ungrouped-rows/use-ungrouped-rows.ts:20` |
| `useCallback(…)` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-tree/hooks/use-tree-width/use-tree-width.ts:67` |
| `useLayoutTimelineTree` | 2 | `useGanttGroups`, `useTreePanelFit` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-tree/use-layout-timeline-tree.ts:19` |
| `useViewportReaders` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-window/hooks/use-viewport-readers/use-viewport-readers.ts:11` |
| `useVisibleRows` | 2 | `useViewportReaders`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-window/hooks/use-visible-rows/use-visible-rows.ts:14` |
| `describeLoadedEmptiness` | 2 | `isMetricLayout`, `describeEmptiness` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.utilities.ts:150` |
| `readCached(…)` | 2 | `findFacets`, `toDays` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.utilities.ts:191` |
| `readUntilShown` | 2 | `hasShown`, `findEventPage` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.utilities.ts:329` |
| `resolveDays` | 2 | `parseCalendarDate`, `getLayoutDays` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.utilities.ts:358` |
| `toGroupQuery` | 2 | `toEventGroupingInput`, `isMetricLayout` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.utilities.ts:401` |
| `toQueriedGrouping` | 2 | `isMetricLayout`, `toEventGroupingInput` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.utilities.ts:419` |
| `isZodiacWhole` | 2 | `filter(…)`, `every(…)` | `projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls.ts:67` |
| `useSkyfieldSettings` | 2 | `useSkyfieldOverrides`, `useSkyfieldParameters` | `projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-skyfield-settings/use-skyfield-settings.ts:14` |
| `onValueChange` | 2 | `findToggled`, `toggle` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-display-strip/use-display-strip.ts:99` |
| `findToggled` | 2 | `find(…)`, `find(…)` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-display-strip/use-display-strip.ts:137` |
| `useQueryFacetEllipsis` | 2 | `filter(…)`, `toOption` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-facet-ellipsis/use-query-facet-ellipsis.ts:25` |
| `QueryFacetEllipsis` | 2 | `useQueryFacetEllipsis`, `map(…)` | `projects/caelundas/caelundas-web/src/components/controls/query-strip/components/query-facet/components/query-facet-ellipsis/query-facet-ellipsis.tsx:32` |
| `QueryStripFacet` | 2 | `useQueryStripFacet`, `createPanel(…)` | `projects/caelundas/caelundas-web/src/components/controls/query-strip/components/query-strip-facet/query-strip-facet.tsx:37` |
| `useLayoutEffect(…)` | 2 | `getBoxElement`, `update` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip/hooks/use-strip-lines/use-strip-lines.ts:28` |
| `QueryStrip` | 2 | `useStripLines`, `useQueryStrip` | `projects/caelundas/caelundas-web/src/components/controls/query-strip/query-strip.tsx:49` |
| `QueryStripView` | 2 | `toOpenChange`, `toMenu` | `projects/caelundas/caelundas-web/src/components/controls/query-strip/query-strip-view.tsx:43` |
| `keepRules` | 2 | `some(…)`, `some(…)` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-filter-cascader/use-filter-cascader.ts:141` |
| `toPickedRules` | 2 | `map(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-filter-cascader/use-filter-cascader.ts:361` |
| `useFilterFieldFacet` | 2 | `useGroupLevels`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/controls/use-filter-field-facet/use-filter-field-facet.ts:21` |
| `canMoveRule` | 2 | `listMovableSlots`, `findIndex(…)` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:49` |
| `getArity` | 2 | `find(…)`, `listOperators` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:63` |
| `moveRule` | 2 | `listMovableSlots`, `findIndex(…)` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:121` |
| `removeRule` | 2 | `rewrite(…)`, `rewrite` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:148` |
| `setOperator` | 2 | `rewrite(…)`, `rewrite` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:187` |
| `setValue` | 2 | `rewrite(…)`, `rewrite` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:210` |
| `useFilterDateRange` | 2 | `useFilterRules`, `useEventFilterTree` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-date-range/use-filter-date-range.ts:22` |
| `toOperationSegment` | 2 | `createOperatorItems`, `find(…)` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:244` |
| `useFilterQuery` | 2 | `useEventQueryFilterRules`, `useEventFilterTree` | `projects/caelundas/caelundas-web/src/hooks/query/use-filter-query/use-filter-query.ts:31` |
| `syncGrouping` | 2 | `listOwnedValues`, `syncLevel` | `projects/caelundas/caelundas-web/src/hooks/query/use-filter-query/use-filter-query.ts:175` |
| `handleApply` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-value-editor/use-filter-value-editor.ts:31` |
| `FilterValueEditor` | 2 | `useFilterValueEditor`, `map(…)` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/filter-value-editor/filter-value-editor.tsx:46` |
| `useFacetTree` | 2 | `useMemo(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/hooks/query/use-facet-tree/use-facet-tree.ts:49` |
| `useGroupQuery` | 2 | `useGroupRules`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/hooks/query/use-group-query/use-group-query.ts:27` |
| `spliceRun` | 2 | `withJoined`, `withoutAllMoved` | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-replace/use-group-strip-replace.ts:114` |
| `readGrouping` | 2 | `getDefaultGrouping`, `resolveEventGrouping` | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/use-group-strip.ts:80` |
| `toGroupNode` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-layout-strip/use-layout-strip.ts:126` |
| `useSelectQuery` | 2 | `useSelectStripScope`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/hooks/query/use-select-query/use-select-query.ts:25` |
| `toColumnsSearch` | 2 | `toUrlSorts`, `toSortLevels` | `projects/caelundas/caelundas-web/src/hooks/query/use-select-query/use-select-query.ts:71` |
| `useSelectParts` | 2 | `useFacetMenu`, `useGroupStripItems` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip/hooks/use-select-parts/use-select-parts.ts:14` |
| `onRemove` | 2 | `toColumnIds`, `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip/hooks/use-select-columns/use-select-columns.ts:82` |
| `toColumnIds` | 2 | `filter(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip/hooks/use-select-columns/use-select-columns.ts:162` |
| `SelectStrip` | 2 | `useSelectStrip`, `isMetricLayout` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/select-strip/select-strip.tsx:24` |
| `getSortFacetIcon` | 2 | `getSortIcon`, `findSortMetric` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-labels/use-sort-labels.ts:61` |
| `getSortIcon` | 2 | `find(…)`, `find(…)` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-labels/use-sort-labels.ts:80` |
| `labelSort` | 2 | `labelKey`, `find(…)` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-labels/use-sort-labels.ts:123` |
| `labelSortFacet` | 2 | `labelSort`, `findSortMetric` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-labels/use-sort-labels.ts:151` |
| `resolveGroup` | 2 | `resolvePickedTags`, `resolveReference` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:261` |
| `resolvePickedTags` | 2 | `findRoot`, `findTag` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:290` |
| `resolveReference` | 2 | `findRoot`, `findTag` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:311` |
| `resolveReferenceNode` | 2 | `listTagIds`, `toTagRule` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:335` |
| `resolveRules` | 2 | `findRoot`, `resolveReferenceNode` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:384` |
| `useEffect(…)` | 2 | `catch(…)`, `then(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-event-pages/use-event-pages.ts:40` |
| `useDateFiltering` | 2 | `useCalendarDays`, `useLayoutQuery` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/hooks/use-date-filtering/use-date-filtering.ts:12` |
| `useLayout` | 2 | `useLayoutQuery`, `useCalendarDatePicker` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/hooks/use-layout/use-layout.ts:14` |
| `cleanFilter` | 2 | `keepNodes`, `isSame` | `projects/caelundas/caelundas-web/src/hooks/page/use-unoffered-tags/use-unoffered-tags.ts:65` |
| `cleanGrouping` | 2 | `keepLevel`, `isSame` | `projects/caelundas/caelundas-web/src/hooks/page/use-unoffered-tags/use-unoffered-tags.ts:81` |
| `cleanSorts` | 2 | `isUnofferedSort`, `isSame` | `projects/caelundas/caelundas-web/src/hooks/page/use-unoffered-tags/use-unoffered-tags.ts:101` |
| `keepNodes` | 2 | `isSame`, `keepRule` | `projects/caelundas/caelundas-web/src/hooks/page/use-unoffered-tags/use-unoffered-tags.ts:204` |
| `useSkyfieldOverrides` | 1 | `useConstellationName` | `projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:23` |
| `clampNumber` | 1 | `isFiniteNumber` | `projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:108` |
| `normalizeHexadecimalColor` | 1 | `from(…)` | `projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:136` |
| `readStrokes` | 1 | `readStroke` | `projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:217` |
| `useSkyfieldOpacity` | 1 | `useSkyfieldOverrides` | `projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-skyfield-opacity/use-skyfield-opacity.ts:10` |
| `describeDataset` | 1 | `queryApi` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-api/events-api.utilities.ts:69` |
| `findViews` | 1 | `queryApi` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-api/events-api.utilities.ts:153` |
| `toEventGroupingInput` | 1 | `toLevelInput` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-api/events-api.utilities.ts:234` |
| `toView` | 1 | `toGroup` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-api/events-api.utilities.ts:271` |
| `toRuleInput` | 1 | `toRuleValues` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-api/events-api.utilities.ts:469` |
| `useWindowSize` | 1 | `useEffect(…)` | `projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-window-size/use-window-size.ts:12` |
| `useEffect(…)` | 1 | `measure` | `projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-window-size/use-window-size.ts:21` |
| `select` | 1 | `toSkyfieldDrawing` | `projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/use-skyfield.ts:49` |
| `useMemo(…)` | 1 | `toSkyfieldInput` | `projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/use-skyfield.ts:66` |
| `useEffect(…)` | 1 | `isFieldOfViewCut` | `projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/use-skyfield.ts:100` |
| `findUnknownConstellationNames` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/use-skyfield.ts:156` |
| `parseCalendarDate` | 1 | `anchorDay` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities.ts:117` |
| `getTimelineDays` | 1 | `shiftDays` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities.ts:147` |
| `day` | 1 | `formatShortDay` | `projects/caelundas/caelundas-web/src/components/events/event-menu/event-menu.constants.ts:26` |
| `useOutsideDataset` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/page/use-outside-dataset/use-outside-dataset.ts:10` |
| `OutsideDataset` | 1 | `useOutsideDataset` | `projects/caelundas/caelundas-web/src/components/layout-states/layout-empty/outside-dataset.tsx:34` |
| `useBuildMetricCatalog` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-catalog-status/hooks/use-build-metric-catalog/use-build-metric-catalog.ts:17` |
| `useCallback(…)` | 1 | `queryApi` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-catalog-status/use-catalog-status.ts:46` |
| `useCallback(…)` | 1 | `catch(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-catalog-status/use-catalog-status.ts:56` |
| `retry` | 1 | `setAttempt(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-database-metrics/components/metric-catalog-provider/metric-catalog-provider.tsx:49` |
| `LayoutGroupsProvider` | 1 | `useLayoutGroupExpansion` | `projects/caelundas/caelundas-web/src/components/layouts/layouts/components/layout-groups-provider/layout-groups-provider.tsx:19` |
| `useSkeletonWidth` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-skeleton-width/use-skeleton-width.ts:10` |
| `useListKeys` | 1 | `useMemo(…)` | `projects/caelundas/caelundas-web/src/hooks/page/use-list-keys/use-list-keys.ts:10` |
| `useMemo(…)` | 1 | `from(…)` | `projects/caelundas/caelundas-web/src/hooks/page/use-list-keys/use-list-keys.ts:15` |
| `map(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/layout-calendar-skeleton/layout-calendar-skeleton.constants.ts:30` |
| `map(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/layout-calendar-skeleton/layout-calendar-skeleton.tsx:53` |
| `parseLayoutName` | 1 | `toLowerText` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/layout-names.utilities.ts:30` |
| `parseTimelineScale` | 1 | `toLowerText` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/layout-names.utilities.ts:37` |
| `useCalendarDatePicker` | 1 | `useCalendarDays` | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:37` |
| `countRangeDays` | 1 | `toUtc` | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:97` |
| `getMonthSpan` | 1 | `toDay` | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:204` |
| `getRangeMode` | 1 | `getPeriod` | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:273` |
| `resolveMode` | 1 | `listOfferedModes` | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:356` |
| `shiftMonthCursor` | 1 | `getPeriod` | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:376` |
| `useToolbarFilters` | 1 | `useCalendarDatePicker` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-toolbar-filters/use-toolbar-filters.ts:13` |
| `useCallback(…)` | 1 | `getLayoutDays` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-toolbar-navigation/use-toolbar-navigation.ts:32` |
| `useIconName` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/hooks/controls/use-tag-lead/hooks/use-icon-name/use-icon-name.ts:10` |
| `TagIcon` | 1 | `useIconName` | `projects/caelundas/caelundas-web/src/components/tags/tag-icon/tag-icon.tsx:22` |
| `useCallback(…)` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/events/use-event-icons/use-event-icons.ts:53` |
| `flatMap(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.constants.ts:113` |
| `parseMetrics` | 1 | `toMetricSlug` | `projects/caelundas/caelundas-web/src/components/layouts/layout-database-metrics/layout-database-metrics.utilities.ts:11` |
| `countPicked` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/controls/use-node-menu/use-node-menu.ts:41` |
| `toNodeStates` | 1 | `toNodeState` | `projects/caelundas/caelundas-web/src/hooks/controls/use-node-menu/use-node-menu.ts:120` |
| `findAncestorValues` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-items/use-query-menu-items.ts:33` |
| `keepHiddenValues` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-items/use-query-menu-items.ts:80` |
| `listDrawnRows` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-keys/use-query-menu-keys.ts:52` |
| `listValues` | 1 | `uniqueByTag` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-parent/use-query-menu-parent.ts:84` |
| `toggleParentBox` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-parent/use-query-menu-parent.ts:114` |
| `listBranchTargets` | 1 | `listPostOrder` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:125` |
| `listPostOrder` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:155` |
| `handleValueChange` | 1 | `keepPicks` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:44` |
| `keepParentPicks` | 1 | `keepPicks` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:60` |
| `toPickModel` | 1 | `buildPickModel` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:66` |
| `buildPickModel` | 1 | `createTagPickModel` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:89` |
| `keepPicks` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:151` |
| `map(…)` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:70` |
| `listTreeRows` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:108` |
| `toggleOpen` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:163` |
| `createTreeModel` | 1 | `buildTreeModel` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/use-query-menu-tree.ts:40` |
| `readKey` | 1 | `pickKeyAction` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/use-query-menu-tree.ts:44` |
| `isPick` | 1 | `canPick` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/use-query-menu-tree.ts:84` |
| `modelOf` | 1 | `toRowModel` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/use-query-menu-tree.ts:112` |
| `pressRow` | 1 | `pickRow` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/use-query-menu-tree.ts:113` |
| `listLeafValues` | 1 | `flatMap(…)` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/use-query-menu-tree.ts:144` |
| `flatMap(…)` | 1 | `listLeafValues` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/use-query-menu-tree.ts:149` |
| `pickRow` | 1 | `toggleValue` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/use-query-menu-tree.ts:181` |
| `toControl` | 1 | `toPickedState` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/use-query-menu-tree.ts:233` |
| `toggleValue` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/use-query-menu-tree.ts:274` |
| `QueryMenuOptionButtonGroup` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/controls/query-menu-option-button-group/query-menu-option-button-group.tsx:25` |
| `onChange` | 1 | `toStep` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-query-menu-slider/use-query-menu-slider.ts:27` |
| `QueryOptionSlider` | 1 | `useQueryMenuSlider` | `projects/caelundas/caelundas-web/src/components/controls/query-menu-tree/components/query-option-input/components/query-option-slider/query-option-slider.tsx:22` |
| `StateBox` | 1 | `useStateBox` | `projects/caelundas/caelundas-web/src/components/controls/state-box/state-box.tsx:28` |
| `QueryOptionEllipsisButton` | 1 | `useNodeMenu` | `projects/caelundas/caelundas-web/src/components/controls/query-menu-tree/components/query-option/components/query-option-ellipsis-button/query-option-ellipsis-button.tsx:31` |
| `QueryOptionEllipsisMenu` | 1 | `useNodeMenu` | `projects/caelundas/caelundas-web/src/components/controls/query-menu-tree/components/query-option/components/query-option-ellipsis-menu/query-option-ellipsis-menu.tsx:20` |
| `handleClick` | 1 | `setOpen(…)` | `projects/caelundas/caelundas-web/src/components/controls/query-menu-tree/components/query-option/components/query-option-ellipsis/query-option-ellipsis.tsx:52` |
| `anonymous` | 1 | `pressRow(…)` | `projects/caelundas/caelundas-web/src/components/controls/query-menu-tree/components/query-menu-list/query-menu-list.tsx:88` |
| `toggleBranch` | 1 | `setOpen(…)` | `projects/caelundas/caelundas-web/src/components/controls/query-menu-tree/query-menu-tree.tsx:74` |
| `setOpen(…)` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/controls/query-menu-tree/query-menu-tree.tsx:95` |
| `pressRow(…)` | 1 | `toggleBranch` | `projects/caelundas/caelundas-web/src/components/controls/query-menu-tree/query-menu-tree.tsx:109` |
| `transform(…)` | 1 | `toMetricSlug` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas.ts:122` |
| `forgiving` | 1 | `transform(…)` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas.ts:173` |
| `forgiving(…)` | 1 | `normalizeEventFilter` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas.ts:226` |
| `forgiving(…)` | 1 | `flatMap(…)` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas.ts:233` |
| `preprocess(…)` | 1 | `withOldSkyKeys` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas.ts:282` |
| `toUrlSorts` | 1 | `toUrlSort` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas.ts:363` |
| `getCalendarReloadKey` | 1 | `readCalendarSearch` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.utilities.ts:159` |
| `getDefaultGrouping` | 1 | `readOptionDepth` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.utilities.ts:174` |
| `readDepth` | 1 | `readData` | `projects/caelundas/caelundas-web/src/hooks/controls/use-tag-option/use-tag-option.ts:59` |
| `readName` | 1 | `readData` | `projects/caelundas/caelundas-web/src/hooks/controls/use-tag-option/use-tag-option.ts:73` |
| `useTagTree` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/query-data/use-color-schemes/hooks/use-tag-tree/use-tag-tree.ts:12` |
| `week` | 1 | `formatCalendarDay` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/event-group-labels/event-group-labels.constants.ts:30` |
| `colorOf` | 1 | `some(…)` | `projects/caelundas/caelundas-web/src/hooks/query-data/use-color-schemes/hooks/use-paint-values/use-paint-values.ts:102` |
| `useMemo(…)` | 1 | `createEventGroupFields` | `projects/caelundas/caelundas-web/src/hooks/query-data/use-group-colorings/use-group-colorings.ts:28` |
| `useMemo(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/hooks/query-data/use-group-colorings/use-group-colorings.ts:32` |
| `useToolbarSticky` | 1 | `useLayoutEffect(…)` | `projects/caelundas/caelundas-web/src/hooks/page/use-toolbar-sticky/use-toolbar-sticky.ts:12` |
| `CalendarToolbar` | 1 | `useToolbarSticky` | `projects/caelundas/caelundas-web/src/components/page/calendar-toolbar/calendar-toolbar.tsx:25` |
| `useCallback(…)` | 1 | `formatCalendarDate` | `projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-week-edges/use-week-edges.ts:56` |
| `colorEventGroups` | 1 | `getGroupColor` | `projects/caelundas/caelundas-web/src/hooks/query-data/use-event-groups/hooks/use-color-event-groups/use-color-event-groups.ts:20` |
| `getGroupColor` | 1 | `getDominantColor` | `projects/caelundas/caelundas-web/src/hooks/query-data/use-event-groups/hooks/use-color-event-groups/use-color-event-groups.ts:73` |
| `useCallback(…)` | 1 | `setExpanded(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-layout-calendar-clusters/hooks/use-open-blocks/use-open-blocks.ts:67` |
| `useNameTint` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/events/use-name-tint/use-name-tint.ts:13` |
| `usePill` | 1 | `useNameTint` | `projects/caelundas/caelundas-web/src/hooks/controls/use-pill/use-pill.ts:20` |
| `useEventOutline` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/events/use-open-groups/hooks/use-event-outline/use-event-outline.ts:11` |
| `useCallback(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/hooks/query-data/use-event-format/use-event-format.ts:56` |
| `useEventLabel` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/events/use-event-label/use-event-label.ts:17` |
| `useMenuClick` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/events/use-menu-click/use-menu-click.ts:11` |
| `createRuleId` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter-rules/use-event-query-filter-rules.ts:32` |
| `findTarget` | 1 | `findRule` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter-rules/use-event-query-filter-rules.ts:69` |
| `useEventQueryMenu` | 1 | `useCalendarDays` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-menu/use-event-query-menu.ts:26` |
| `toQueryTag` | 1 | `some(…)` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-menu/use-event-query-menu.ts:266` |
| `useEventQueryTags` | 1 | `useEventQueryMenu` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-tags/use-event-query-tags.ts:15` |
| `listTimingPicks` | 1 | `range` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter/hooks/use-timing-picks/use-timing-picks.ts:32` |
| `describe` | 1 | `toTagPick` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter/use-event-query-filter.ts:62` |
| `isTagFilterable` | 1 | `every(…)` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter/use-event-query-filter.ts:108` |
| `listChildTags` | 1 | `listParentRows` | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-group-tags/use-event-group-tags.ts:129` |
| `useGroupStripChange` | 1 | `useEventGroupFields` | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-change/use-group-strip-change.ts:14` |
| `every(…)` | 1 | `levelKey` | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-change/use-group-strip-change.ts:38` |
| `wantLevels` | 1 | `pickTags` | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-change/use-group-strip-change.ts:151` |
| `getGroupHint` | 1 | `hasGroupRows` | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/hooks/use-group-levels/use-group-levels.ts:126` |
| `hasGroupRows` | 1 | `isMetricLayout` | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/hooks/use-group-levels/use-group-levels.ts:133` |
| `useCallback(…)` | 1 | `select` | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-query-group/use-event-query-group.ts:44` |
| `anonymous` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-query-group/use-event-query-group.ts:71` |
| `countTag` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-query-group/use-event-query-group.ts:129` |
| `isSortOfColumn` | 1 | `some(…)` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip-scope/use-select-strip-scope.ts:69` |
| `some(…)` | 1 | `some(…)` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip-scope/use-select-strip-scope.ts:85` |
| `restrictGroupFields` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip-scope/use-select-strip-scope.ts:93` |
| `moveListItem` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/controls/use-facet-menu/use-facet-menu.ts:32` |
| `isPickedRow` | 1 | `isOfferedRow` | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-items/use-group-strip-items.ts:47` |
| `toTaggedIds` | 1 | `toTagId` | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-items/use-group-strip-items.ts:113` |
| `useCallback(…)` | 1 | `toSortItems` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:42` |
| `useCallback(…)` | 1 | `toSortFacetActions` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:72` |
| `flipSortAt` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:162` |
| `anonymous` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:319` |
| `onReverse` | 1 | `flipSortAt` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:326` |
| `filter(…)` | 1 | `toSortToken` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:369` |
| `map(…)` | 1 | `toSortToken` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:370` |
| `toSortValue` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:400` |
| `map(…)` | 1 | `toSortToken` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:401` |
| `useCallback(…)` | 1 | `listTimingChoices` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-event-query-sort/use-event-query-sort.ts:41` |
| `listTimingChoices` | 1 | `describeTiming` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-event-query-sort/use-event-query-sort.ts:123` |
| `useEventTagChanges` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/events/use-event-menu-submenu/hooks/use-event-tag-changes/use-event-tag-changes.ts:11` |
| `anonymous` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/events/event-menu/components/event-menu-submenu/event-menu-submenu.tsx:104` |
| `EventPill` | 1 | `useEventLabel` | `projects/caelundas/caelundas-web/src/components/controls/pill/components/event-pill/event-pill.tsx:31` |
| `EventCalendarList` | 1 | `useEventFormat` | `projects/caelundas/caelundas-web/src/components/events/event-calendar/components/event-calendar-list/event-calendar-list.tsx:29` |
| `useTimeLabelLevels` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/events/use-time-label/hooks/use-time-label-levels/use-time-label-levels.ts:16` |
| `useCallback(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/hooks/events/use-time-label/hooks/use-time-label-levels/use-time-label-levels.ts:21` |
| `TimeLabel` | 1 | `useTimeLabel` | `projects/caelundas/caelundas-web/src/components/time-labels/time-label/time-label.tsx:47` |
| `useDurationSpan` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-metric-values/hooks/use-duration-span/use-duration-span.ts:20` |
| `useEventRowHeight` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/events/use-event-row-height/use-event-row-height.ts:21` |
| `useCallback(…)` | 1 | `addCalendarDays` | `projects/caelundas/caelundas-web/src/hooks/events/use-overflow-rows/use-overflow-rows.ts:27` |
| `useViewportSize` | 1 | `useEffect(…)` | `projects/caelundas/caelundas-web/src/hooks/page/use-viewport-size/use-viewport-size.ts:15` |
| `useEffect(…)` | 1 | `anonymous` | `projects/caelundas/caelundas-web/src/hooks/page/use-viewport-size/use-viewport-size.ts:29` |
| `useMemo(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/hooks/page/use-virtual-list/use-virtual-list.ts:27` |
| `useCallback(…)` | 1 | `setAnswered(…)` | `projects/caelundas/caelundas-web/src/hooks/page/use-virtual-list/use-virtual-list.ts:48` |
| `useWeekNumber` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-week-number/use-week-number.ts:16` |
| `useCallback(…)` | 1 | `addCalendarDays` | `projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-week-number/use-week-number.ts:25` |
| `onToggle` | 1 | `setToggled(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/calendar-open-groups/calendar-open-groups.tsx:101` |
| `anonymous` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day-control.tsx:105` |
| `useLayoutEffect(…)` | 1 | `measure` | `projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-layout-calendar-fitting-count/use-layout-calendar-fitting-count.ts:31` |
| `openGroup` | 1 | `setOpen(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day-icons.tsx:52` |
| `onToggle` | 1 | `openGroup` | `projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day-icons.tsx:91` |
| `onToggle` | 1 | `openGroup` | `projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day-icons.tsx:121` |
| `anonymous` | 1 | `setOpen(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day-icons.tsx:138` |
| `useMemo(…)` | 1 | `createEventGroupFields` | `projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-layout-calendar/hooks/use-cell-group-ordering/use-cell-group-ordering.ts:23` |
| `WeekNavigation` | 1 | `useLayoutEffect(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/week-navigation/week-navigation.tsx:24` |
| `anonymous` | 1 | `setBarModes(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-month-bands/use-month-bands.ts:31` |
| `useCallback(…)` | 1 | `formatCalendarDate` | `projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-month/hooks/use-month-files/use-month-files.ts:104` |
| `useCallback(…)` | 1 | `addCalendarDays` | `projects/caelundas/caelundas-web/src/hooks/layout-calendar/use-month/use-month.ts:30` |
| `map(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/components/layout-calendar-month/components/calendar-month-grid/calendar-month-grid.tsx:106` |
| `LayoutCalendar` | 1 | `useLayoutCalendar` | `projects/caelundas/caelundas-web/src/components/layouts/layout-calendar/layout-calendar.tsx:25` |
| `useCallback(…)` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-charts/hooks/use-chart-drawing/use-chart-drawing.ts:77` |
| `useCallback(…)` | 1 | `from(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-charts/hooks/use-chart-drawing/use-chart-drawing.ts:91` |
| `useCallback(…)` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-charts/hooks/use-chart-state/use-chart-state.ts:28` |
| `usePickedGroup` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-layout-metric-groups/hooks/use-metric-expansion/hooks/use-picked-group/use-picked-group.ts:11` |
| `useMetricGroupRows` | 1 | `useMemo(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-layout-metric-groups/hooks/use-metric-group-rows/use-metric-group-rows.ts:12` |
| `useRangeDates` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/query-data/use-range-dates/use-range-dates.ts:15` |
| `useCallback(…)` | 1 | `addCalendarDays` | `projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-range-navigation/use-range-navigation.ts:31` |
| `useCallback(…)` | 1 | `addCalendarDays` | `projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-range-navigation/use-range-navigation.ts:65` |
| `next` | 1 | `apply` | `projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-range-navigation/use-range-navigation.ts:94` |
| `prev` | 1 | `apply` | `projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-range-navigation/use-range-navigation.ts:97` |
| `today` | 1 | `apply` | `projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-range-navigation/use-range-navigation.ts:101` |
| `useCallback(…)` | 1 | `queryApi` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-layout-metrics/hooks/use-metrics/use-metrics.ts:35` |
| `useCallback(…)` | 1 | `setAttempt(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-layout-metrics/hooks/use-metrics/use-metrics.ts:46` |
| `useMemo(…)` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-layout-metrics/use-layout-metrics.ts:47` |
| `useCallback(…)` | 1 | `findLast(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-charts/hooks/use-charts-axis/use-charts-axis.ts:30` |
| `useCallback(…)` | 1 | `from(…)` | `projects/caelundas/caelundas-web/src/hooks/metrics/use-charts/hooks/use-charts-axis/use-charts-axis.ts:55` |
| `anonymous` | 1 | `handleClick` | `projects/caelundas/caelundas-web/src/components/layouts/layout-database-charts/components/chart-plot/chart-plot.tsx:136` |
| `anonymous` | 1 | `handleClick` | `projects/caelundas/caelundas-web/src/components/layouts/layout-database-charts/components/chart-plot/chart-plot.tsx:156` |
| `MetricChart` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-database-charts/components/metric-chart/metric-chart.tsx:38` |
| `TotalsGroupList` | 1 | `useTotals` | `projects/caelundas/caelundas-web/src/components/events/event-database-totals/components/totals-group-list/totals-group-list.tsx:40` |
| `useCallback(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-layout-database-table/hooks/use-table-sticky/hooks/use-sticky-plan/use-sticky-plan.ts:27` |
| `useCallback(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-layout-database-table/hooks/use-table-sticky/use-table-sticky.ts:24` |
| `useLevelIcons` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-table-groups/hooks/use-level-icons/use-level-icons.ts:12` |
| `useTableResetKey` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-table-groups/hooks/use-table-reset-key/use-table-reset-key.ts:11` |
| `useMemo(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/hooks/query/use-group-query/hooks/use-table-rows/use-table-rows.ts:72` |
| `useEventIndent` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-event-indent/use-event-indent.ts:12` |
| `TableMoreRow` | 1 | `useTableGroupRow` | `projects/caelundas/caelundas-web/src/components/layouts/layout-database-table/components/table-more-row/table-more-row.tsx:26` |
| `TableBodyRows` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-database-table/components/table-body-rows/table-body-rows.tsx:34` |
| `useCallback(…)` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-table-column-heads/hooks/use-sort-columns/use-sort-columns.ts:53` |
| `useCallback(…)` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-table-column-heads/hooks/use-sort-columns/use-sort-columns.ts:70` |
| `anonymous` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/layout-database-table/use-table-column-heads/use-table-column-heads.ts:63` |
| `TableHeadStrip` | 1 | `useTable` | `projects/caelundas/caelundas-web/src/components/layouts/layout-database-table/components/table-head-strip/table-head-strip.tsx:28` |
| `useMemo(…)` | 1 | `createEventGroupFields` | `projects/caelundas/caelundas-web/src/components/layouts/layout-database-table/layout-database-table.tsx:38` |
| `useMemo(…)` | 1 | `createEventGroupFields` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-rows/use-layout-timeline-rows.ts:24` |
| `EventGroupTimeline` | 1 | `useEventGroupTimeline` | `projects/caelundas/caelundas-web/src/components/event-groups/event-group-timeline/event-group-timeline.tsx:45` |
| `EventClusterDialog` | 1 | `useClusterRows` | `projects/caelundas/caelundas-web/src/components/events/event-cluster-dialog/event-cluster-dialog.tsx:41` |
| `useCallback(…)` | 1 | `toSorted(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-clusters/hooks/use-bar-clustering/use-bar-clustering.ts:38` |
| `useLayoutTimelineClusters` | 1 | `useBarClustering` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-clusters/use-layout-timeline-clusters.ts:13` |
| `useMemo(…)` | 1 | `toSorted(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-lanes/hooks/use-lane-packing/use-lane-packing.ts:91` |
| `useLayoutTimelineLanes` | 1 | `useLanePacking` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-lanes/use-layout-timeline-lanes.ts:16` |
| `useLayoutTimelineScale` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-scale/use-layout-timeline-scale.ts:16` |
| `useCallback(…)` | 1 | `attach` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-window/hooks/use-visible-rows/use-visible-rows.ts:27` |
| `useCallback(…)` | 1 | `every(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-window/hooks/use-window-rows/use-window-rows.ts:67` |
| `useCallback(…)` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-window/hooks/use-window-rows/use-window-rows.ts:84` |
| `useEffect(…)` | 1 | `watchVisibleRows(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-window/use-layout-timeline-window.ts:46` |
| `watchVisibleRows(…)` | 1 | `setMeasured(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-window/use-layout-timeline-window.ts:49` |
| `TimelineNavigation` | 1 | `useLayoutEffect(…)` | `projects/caelundas/caelundas-web/src/components/layouts/layout-timeline/components/timeline-navigation/timeline-navigation.tsx:24` |
| `readCached` | 1 | `catch(…)` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.utilities.ts:204` |
| `readCached(…)` | 1 | `findEventGroups` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.utilities.ts:302` |
| `toQueriedSelect` | 1 | `toEventSelectInput` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.utilities.ts:438` |
| `toQueriedSort` | 1 | `toSortLevels` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.utilities.ts:452` |
| `write` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip/use-query-strip.ts:49` |
| `onFold` | 1 | `write` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip/use-query-strip.ts:59` |
| `onUnfold` | 1 | `write` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip/use-query-strip.ts:62` |
| `select` | 1 | `parseFoldedStrips` | `projects/caelundas/caelundas-web/src/hooks/query/use-fold-query/use-fold-query.ts:20` |
| `search` | 1 | `toFoldSearch` | `projects/caelundas/caelundas-web/src/hooks/query/use-fold-query/use-fold-query.ts:31` |
| `onReset` | 1 | `onChange` | `projects/caelundas/caelundas-web/src/hooks/query/use-fold-query/use-fold-query.ts:34` |
| `select` | 1 | `toDisplayValue` | `projects/caelundas/caelundas-web/src/hooks/query/use-display-query/use-display-query.ts:20` |
| `onReset` | 1 | `onChange` | `projects/caelundas/caelundas-web/src/hooks/query/use-display-query/use-display-query.ts:33` |
| `select` | 1 | `toLayoutValue` | `projects/caelundas/caelundas-web/src/hooks/query/use-layout-query/use-layout-query.ts:21` |
| `onReset` | 1 | `onChange` | `projects/caelundas/caelundas-web/src/hooks/query/use-layout-query/use-layout-query.ts:34` |
| `useSkyfieldControls` | 1 | `useConstellationName` | `projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls.ts:17` |
| `listShown` | 1 | `listShownFigures` | `projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls.ts:24` |
| `toggle` | 1 | `toggleFigure` | `projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls.ts:29` |
| `toResetChange` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls.ts:196` |
| `toSkyParameterChange` | 1 | `isDefault` | `projects/caelundas/caelundas-web/src/hooks/page/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls.ts:204` |
| `useSkyfieldParameters` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/page/use-skyfield-parameters/use-skyfield-parameters.ts:14` |
| `search` | 1 | `omitOldSkyKeys` | `projects/caelundas/caelundas-web/src/hooks/page/use-skyfield-parameters/use-skyfield-parameters.ts:25` |
| `omitOldSkyKeys` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/page/use-skyfield-parameters/use-skyfield-parameters.ts:42` |
| `onPick` | 1 | `pickLeaf` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-display-strip/hooks/use-display-sky/use-display-sky.ts:44` |
| `describeFigures` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-display-strip/hooks/use-display-sky/use-display-sky.ts:72` |
| `listTicked` | 1 | `describeFigures` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-display-strip/hooks/use-display-sky/use-display-sky.ts:83` |
| `pickLeaf` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-display-strip/hooks/use-display-sky/use-display-sky.ts:109` |
| `toFigures` | 1 | `toNode` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-display-strip/hooks/use-display-sky/use-display-sky.ts:169` |
| `toOptionInput` | 1 | `toSliderInput` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-display-strip/hooks/use-display-sky/use-display-sky.ts:218` |
| `toOptionNode` | 1 | `toNode` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-display-strip/hooks/use-display-sky/use-display-sky.ts:243` |
| `QueryFacetButton` | 1 | `useQueryFacet` | `projects/caelundas/caelundas-web/src/components/controls/query-strip/components/query-facet/components/query-facet-button/query-facet-button.tsx:39` |
| `useQueryStripFacet` | 1 | `useQueryMenuItems` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip-facet/use-query-strip-facet.ts:24` |
| `createFacetMenu` | 1 | `toFacetMenu` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip-facet/use-query-strip-facet.ts:31` |
| `createTagsMenu` | 1 | `toTagsMenu` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip-facet/use-query-strip-facet.ts:35` |
| `onValueChange` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip-facet/use-query-strip-facet.ts:72` |
| `QueryFacet` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/controls/query-strip/components/query-facet/query-facet.tsx:41` |
| `useStripLines` | 1 | `useLayoutEffect(…)` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip/hooks/use-strip-lines/use-strip-lines.ts:19` |
| `update` | 1 | `markStripLines` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip/hooks/use-strip-lines/use-strip-lines.ts:35` |
| `QueryFacetFoldedButton` | 1 | `useQueryStrip` | `projects/caelundas/caelundas-web/src/components/controls/query-strip/components/query-facet/components/query-facet-folded-button/query-facet-folded-button.tsx:30` |
| `onValueChange` | 1 | `setOpenKey(…)` | `projects/caelundas/caelundas-web/src/components/controls/query-strip/query-strip-view.tsx:61` |
| `anonymous` | 1 | `setOpenKey(…)` | `projects/caelundas/caelundas-web/src/components/controls/query-strip/query-strip-view.tsx:69` |
| `DisplayStrip` | 1 | `useDisplayStrip` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/display-strip/display-strip.tsx:18` |
| `createEventFilterFields` | 1 | `toTagField` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-filter-fields/use-event-filter-fields.ts:55` |
| `isNumericFacet` | 1 | `every(…)` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-filter-fields/use-event-filter-fields.ts:91` |
| `useCallback(…)` | 1 | `createFilterItems` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-filter-cascader/use-filter-cascader.ts:54` |
| `toDraftRules` | 1 | `some(…)` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-filter-cascader/use-filter-cascader.ts:278` |
| `toPickedValues` | 1 | `toRowValue` | `projects/caelundas/caelundas-web/src/hooks/query/use-query-menu-tree/hooks/use-filter-cascader/use-filter-cascader.ts:390` |
| `DatePickerFooter` | 1 | `useCalendarDatePicker` | `projects/caelundas/caelundas-web/src/components/page/calendar-date-picker/components/date-picker-footer/date-picker-footer.tsx:28` |
| `handleDayClick` | 1 | `handleCommit` | `projects/caelundas/caelundas-web/src/components/page/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:81` |
| `anonymous` | 1 | `handleCommit` | `projects/caelundas/caelundas-web/src/components/page/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:150` |
| `countActiveEventFilterRules` | 1 | `toEventFilterInput` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-filter-tree/use-event-filter-tree.ts:40` |
| `isSameEventFilter` | 1 | `normalizeEventFilter` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-filter-tree/use-event-filter-tree.ts:58` |
| `omitDraftRules` | 1 | `omitDrafts` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-filter-tree/use-event-filter-tree.ts:71` |
| `omitDrafts` | 1 | `toEventFilterInput` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-filter-tree/use-event-filter-tree.ts:78` |
| `listMovableSlots` | 1 | `isRequiredRule` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:80` |
| `rewrite(…)` | 1 | `getArity` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:196` |
| `createFieldMenu` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:58` |
| `onPick` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:72` |
| `filter(…)` | 1 | `isOwnedField` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:92` |
| `createFilterFacets` | 1 | `createRuleFacets` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:140` |
| `createEllipsis` | 1 | `toMove` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:169` |
| `useMemo(…)` | 1 | `withoutWeekday` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-opener/use-filter-opener.ts:31` |
| `search` | 1 | `toFilterSearch` | `projects/caelundas/caelundas-web/src/hooks/query/use-filter-query/use-filter-query.ts:76` |
| `search` | 1 | `toFilterSearch` | `projects/caelundas/caelundas-web/src/hooks/query/use-filter-query/use-filter-query.ts:90` |
| `listOwnedValues` | 1 | `readOwnedField` | `projects/caelundas/caelundas-web/src/hooks/query/use-filter-query/use-filter-query.ts:138` |
| `syncLevel` | 1 | `isSameValues` | `projects/caelundas/caelundas-web/src/hooks/query/use-filter-query/use-filter-query.ts:206` |
| `toFilterSearch` | 1 | `syncGrouping` | `projects/caelundas/caelundas-web/src/hooks/query/use-filter-query/use-filter-query.ts:232` |
| `getDefaultFilter` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-scope/use-filter-scope.ts:50` |
| `useFilterValueEditor` | 1 | `useState(…)` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-value-editor/use-filter-value-editor.ts:15` |
| `useState(…)` | 1 | `readTexts` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-value-editor/use-filter-value-editor.ts:21` |
| `handleChange` | 1 | `setTexts(…)` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-value-editor/use-filter-value-editor.ts:26` |
| `setTexts(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-value-editor/use-filter-value-editor.ts:27` |
| `map(…)` | 1 | `toValue` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-value-editor/use-filter-value-editor.ts:32` |
| `handleKeyDown` | 1 | `handleApply` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-value-editor/use-filter-value-editor.ts:43` |
| `createMenu` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:44` |
| `onValueChange` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:63` |
| `createValueSegment` | 1 | `createSegment` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:112` |
| `findIcon` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:162` |
| `FilterStrip` | 1 | `useFilterStrip` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/filter-strip.tsx:34` |
| `useMemo(…)` | 1 | `createEventGroupFields` | `projects/caelundas/caelundas-web/src/hooks/query/use-facet-tree/use-facet-tree.ts:55` |
| `listFields` | 1 | `isSelected` | `projects/caelundas/caelundas-web/src/hooks/query/use-facet-tree/use-facet-tree.ts:242` |
| `useGroupRules` | 1 | `useEventQueryFilterRules` | `projects/caelundas/caelundas-web/src/hooks/query/use-group-query/hooks/use-group-rules/use-group-rules.ts:24` |
| `listGroupPicks` | 1 | `isPickingLevel` | `projects/caelundas/caelundas-web/src/hooks/query/use-group-query/hooks/use-group-rules/use-group-rules.ts:124` |
| `useMemo(…)` | 1 | `createEventGroupFields` | `projects/caelundas/caelundas-web/src/hooks/query/use-group-query/use-group-query.ts:41` |
| `search` | 1 | `toGroupSearch` | `projects/caelundas/caelundas-web/src/hooks/query/use-group-query/use-group-query.ts:49` |
| `onReset` | 1 | `onChange` | `projects/caelundas/caelundas-web/src/hooks/query/use-group-query/use-group-query.ts:59` |
| `findRunNodes` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-runs/use-group-strip-runs.ts:138` |
| `onPick` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/hooks/use-group-facets/use-group-facets.ts:74` |
| `onRemove` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/hooks/use-group-facets/use-group-facets.ts:216` |
| `GroupStrip` | 1 | `useGroupStrip` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/group-strip.tsx:28` |
| `map(…)` | 1 | `toGroupNode` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-layout-strip/use-layout-strip.ts:59` |
| `onValueChange` | 1 | `toChange` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-layout-strip/use-layout-strip.ts:61` |
| `map(…)` | 1 | `toLayoutNode` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-layout-strip/use-layout-strip.ts:129` |
| `map(…)` | 1 | `toScaleNode` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-layout-strip/use-layout-strip.ts:130` |
| `LayoutStrip` | 1 | `useLayoutStrip` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/layout-strip/layout-strip.tsx:18` |
| `search` | 1 | `toLinkedPage` | `projects/caelundas/caelundas-web/src/hooks/query/use-page-query/use-page-query.ts:25` |
| `listPages` | 1 | `getPageRange` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-page-strip/use-page-strip.ts:116` |
| `PageStrip` | 1 | `usePageStrip` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/page-strip/page-strip.tsx:35` |
| `useMemo(…)` | 1 | `createEventGroupFields` | `projects/caelundas/caelundas-web/src/hooks/query/use-select-query/use-select-query.ts:39` |
| `search` | 1 | `toColumnsSearch` | `projects/caelundas/caelundas-web/src/hooks/query/use-select-query/use-select-query.ts:50` |
| `onReset` | 1 | `onChange` | `projects/caelundas/caelundas-web/src/hooks/query/use-select-query/use-select-query.ts:56` |
| `useMemo(…)` | 1 | `createColumnItems` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip/hooks/use-select-columns/use-select-columns.ts:41` |
| `pick` | 1 | `toColumnIds` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip/hooks/use-select-columns/use-select-columns.ts:55` |
| `anonymous` | 1 | `toColumnIds` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip/hooks/use-select-columns/use-select-columns.ts:79` |
| `onPick` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip/hooks/use-select-columns/use-select-columns.ts:101` |
| `createColumnItems` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip/hooks/use-select-columns/use-select-columns.ts:147` |
| `anonymous` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip/hooks/use-select-metrics/use-select-metrics.ts:70` |
| `onValueChange` | 1 | `toMetricList` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip/hooks/use-select-metrics/use-select-metrics.ts:88` |
| `useSortQuery` | 1 | `useMemo(…)` | `projects/caelundas/caelundas-web/src/hooks/query/use-sort-query/use-sort-query.ts:16` |
| `useMemo(…)` | 1 | `toSortLevels` | `projects/caelundas/caelundas-web/src/hooks/query/use-sort-query/use-sort-query.ts:26` |
| `onChange` | 1 | `toUrlSorts` | `projects/caelundas/caelundas-web/src/hooks/query/use-sort-query/use-sort-query.ts:29` |
| `onReset` | 1 | `onChange` | `projects/caelundas/caelundas-web/src/hooks/query/use-sort-query/use-sort-query.ts:41` |
| `findSortMetric` | 1 | `parseMetrics` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-labels/use-sort-labels.ts:49` |
| `labelKey` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-labels/use-sort-labels.ts:112` |
| `listSortNames` | 1 | `labelSortFacet` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-labels/use-sort-labels.ts:166` |
| `pathSort` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-labels/use-sort-labels.ts:191` |
| `useSortFacets` | 1 | `useSortLabels` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-facets/use-sort-facets.ts:21` |
| `SortStrip` | 1 | `useSortStrip` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/sort-strip/sort-strip.tsx:23` |
| `onValueChange` | 1 | `getViewSelection` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:86` |
| `deriveViewStrip` | 1 | `listViewChoices` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:124` |
| `findActiveViewId` | 1 | `toEventFilterInput` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:158` |
| `listViewChoices` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:251` |
| `resolveSort` | 1 | `resolveReference` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:410` |
| `toLinkedSelection` | 1 | `toUrlSorts` | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:463` |
| `ViewStrip` | 1 | `useViewStrip` | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/view-strip/view-strip.tsx:23` |
| `useTagIcons` | 1 | `useMemo(…)` | `projects/caelundas/caelundas-web/src/hooks/controls/use-tag-icons/use-tag-icons.ts:11` |
| `TagIconsProvider` | 1 | `useTagIcons` | `projects/caelundas/caelundas-web/src/components/tags/tag-icons-provider/tag-icons-provider.tsx:21` |
| `useCallback(…)` | 1 | `findEventPage` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-event-pages/hooks/use-page-readers/use-page-readers.ts:47` |
| `report` | 1 | `setFollowed(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-event-pages/use-event-pages.ts:46` |
| `then(…)` | 1 | `setFollowed(…)` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-event-pages/use-event-pages.ts:56` |
| `handleDateChange` | 1 | `toDateChange` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/hooks/use-date-filtering/use-date-filtering.ts:35` |
| `useDisplaying` | 1 | `useDisplayQuery` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/hooks/use-displaying/use-displaying.ts:14` |
| `handleAllDayModeChange` | 1 | `toAllDayChange` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/hooks/use-displaying/use-displaying.ts:26` |
| `handleColorsChange` | 1 | `toColorsChange` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/hooks/use-displaying/use-displaying.ts:29` |
| `handleSymbolsChange` | 1 | `toSymbolsChange` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/hooks/use-displaying/use-displaying.ts:32` |
| `toAllDayChange` | 1 | `toAllDaySearch` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/hooks/use-displaying/use-displaying.ts:43` |
| `handleCompareChange` | 1 | `toCompareChange` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/hooks/use-layout/use-layout.ts:27` |
| `handleDayOpen` | 1 | `toDayOpenChange` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/hooks/use-layout/use-layout.ts:31` |
| `handleLayoutChange` | 1 | `toLayoutChange` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/hooks/use-layout/use-layout.ts:38` |
| `handleScaleChange` | 1 | `toScaleChange` | `projects/caelundas/caelundas-web/src/hooks/layouts/use-layout-parameters/hooks/use-layout/use-layout.ts:44` |
| `cleanColumns` | 1 | `isSame` | `projects/caelundas/caelundas-web/src/hooks/page/use-unoffered-tags/use-unoffered-tags.ts:43` |
| `keepLevel` | 1 | `keepPicks` | `projects/caelundas/caelundas-web/src/hooks/page/use-unoffered-tags/use-unoffered-tags.ts:177` |
| `keepRule` | 1 | `keepPicks` | `projects/caelundas/caelundas-web/src/hooks/page/use-unoffered-tags/use-unoffered-tags.ts:250` |
| `shouldReload` | 1 | `getCalendarReloadKey` | `projects/caelundas/caelundas-web/src/routes/index.tsx:74` |
| `useMemo(…)` | 1 | `parseCalendarDate` | `projects/caelundas/caelundas-web/src/routes/index.tsx:114` |
| `useMemo(…)` | 1 | `createEventGroupFields` | `projects/caelundas/caelundas-web/src/routes/index.tsx:116` |
| `IndexEmptiness` | 1 | `useFilterQuery` | `projects/caelundas/caelundas-web/src/routes/index.tsx:206` |
| `useMemo(…)` | 1 | `createEventGroupFields` | `projects/caelundas/caelundas-web/src/routes/index.tsx:299` |
| `useFilterTagEditor` | 1 | `useTagOption` | `projects/caelundas/caelundas-web/src/hooks/controls/use-filter-tag-editor/use-filter-tag-editor.ts:14` |
| `describeAlsoUnder` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/hooks/controls/use-filter-tag-editor/use-filter-tag-editor.ts:24` |

</details>
<!-- callidescope:end -->
