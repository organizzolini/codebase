<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/caelundas/caelundas-web`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 1679 |
| Files | 624 |
| Calls traced | 1782 |
| Call stacks | 260 |
| Deepest stack | 6 |
| Stacks through recursion | 0 |
| Unfollowable calls | 238 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 6 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `select`** — depth 6 · orphan-root

```text
🚀 select(state: { location: { search: Readonly<Record<string, unknown>>; }; }): number [projects/caelundas/caelundas-web/src/hooks/use-night-sky/hooks/use-night-sky-opacity/use-night-sky-opacity.ts:13]
  └─> readNightSkyOverrides(search: Readonly<Record<string, unknown>>): NightSkyOverrides [projects/caelundas/caelundas-web/src/hooks/use-night-sky/use-night-sky.utilities.ts:111]
     ↳ Reads the backdrop's settings from the link; a key that does not parse falls back to its default.
    └─> readStrokes(…): Pick<NightSkyOverrides, "eclipticColor" | "eclipticOpacity" | "eclipticWidth" | "lineColor" | "lineOpacity" | "lineWidth" | "rejectedKeys"> [projects/caelundas/caelundas-web/src/hooks/use-night-sky/use-night-sky.utilities.ts:329]
       ↳ Reads how the figures and the ecliptic are stroked, naming every key the link gives a value it cannot read.
      └─> readStroke(…): { color: string; opacity: number; rejected: string[]; width: number; } [projects/caelundas/caelundas-web/src/hooks/use-night-sky/use-night-sky.utilities.ts:295]
         ↳ Reads one stroke from the link: `<prefix>Color`, `Opacity` and `Width`, clamped; an unreadable key falls back and is…
        └─> normalizeHexadecimalColor(value: unknown, fallback: string): string [projects/caelundas/caelundas-web/src/hooks/use-night-sky/hooks/use-night-sky-controls/night-sky-colors.utilities.ts:8]
           ↳ Reads a three or six digit hexadecimal color as lowercase `#rrggbb`, or the fallback; a number is never read.
          └─> from(…)(digit: string): string [projects/caelundas/caelundas-web/src/hooks/use-night-sky/hooks/use-night-sky-controls/night-sky-colors.utilities.ts:19]
```

**2. `select`** — depth 6 · orphan-root

```text
🚀 select(…): NightSkyDrawing [projects/caelundas/caelundas-web/src/hooks/use-night-sky/use-night-sky.ts:40]
  └─> readNightSkyOverrides(search: Readonly<Record<string, unknown>>): NightSkyOverrides [projects/caelundas/caelundas-web/src/hooks/use-night-sky/use-night-sky.utilities.ts:111]
     ↳ Reads the backdrop's settings from the link; a key that does not parse falls back to its default.
    └─> readStrokes(…): Pick<NightSkyOverrides, "eclipticColor" | "eclipticOpacity" | "eclipticWidth" | "lineColor" | "lineOpacity" | "lineWidth" | "rejectedKeys"> [projects/caelundas/caelundas-web/src/hooks/use-night-sky/use-night-sky.utilities.ts:329]
       ↳ Reads how the figures and the ecliptic are stroked, naming every key the link gives a value it cannot read.
      └─> readStroke(…): { color: string; opacity: number; rejected: string[]; width: number; } [projects/caelundas/caelundas-web/src/hooks/use-night-sky/use-night-sky.utilities.ts:295]
         ↳ Reads one stroke from the link: `<prefix>Color`, `Opacity` and `Width`, clamped; an unreadable key falls back and is…
        └─> normalizeHexadecimalColor(value: unknown, fallback: string): string [projects/caelundas/caelundas-web/src/hooks/use-night-sky/hooks/use-night-sky-controls/night-sky-colors.utilities.ts:8]
           ↳ Reads a three or six digit hexadecimal color as lowercase `#rrggbb`, or the fallback; a number is never read.
          └─> from(…)(digit: string): string [projects/caelundas/caelundas-web/src/hooks/use-night-sky/hooks/use-night-sky-controls/night-sky-colors.utilities.ts:19]
```

**3. `handleRangeChange`** — depth 6 · orphan-root

```text
🚀 handleRangeChange(…): void [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:118]
  └─> toWindowSearch(view: CalendarViewName, range: DateRangeValue): DateWindowSearch [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:286]
     ↳ The link's window for a range: the table's days, the timeline's fitting scale, or the first day.
    └─> fitScale(range: DateRangeValue): TimelineScale [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:318]
       ↳ The smallest timeline scale whose span, opened on a range's first day, holds it all.
      └─> getViewWindows(…): ViewWindows [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities.ts:54]
         ↳ The view's days as UTC midnights, and the period read around them. With no view, both width defaults are covered.
        └─> getTimelineDays(scale: TimelineScale, anchor: Date): Period [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities.ts:131]
           ↳ The timeline's axis days at a scale, from Sunday for weeks and in whole weeks for quarters.
          └─> shiftDays(date: Date, days: number): Date [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities.ts:229]
             ↳ An instant a number of whole days later, or earlier for a negative one.
```

<details>
<summary>257 more call stacks</summary>

**4. `select`** — depth 6 · orphan-root

```text
🚀 select(…): NightSkyOverrides [projects/caelundas/caelundas-web/src/hooks/use-night-sky/hooks/use-night-sky-settings/use-night-sky-settings.ts:21]
  └─> readNightSkyOverrides(search: Readonly<Record<string, unknown>>): NightSkyOverrides [projects/caelundas/caelundas-web/src/hooks/use-night-sky/use-night-sky.utilities.ts:111]
     ↳ Reads the backdrop's settings from the link; a key that does not parse falls back to its default.
    └─> readStrokes(…): Pick<NightSkyOverrides, "eclipticColor" | "eclipticOpacity" | "eclipticWidth" | "lineColor" | "lineOpacity" | "lineWidth" | "rejectedKeys"> [projects/caelundas/caelundas-web/src/hooks/use-night-sky/use-night-sky.utilities.ts:329]
       ↳ Reads how the figures and the ecliptic are stroked, naming every key the link gives a value it cannot read.
      └─> readStroke(…): { color: string; opacity: number; rejected: string[]; width: number; } [projects/caelundas/caelundas-web/src/hooks/use-night-sky/use-night-sky.utilities.ts:295]
         ↳ Reads one stroke from the link: `<prefix>Color`, `Opacity` and `Width`, clamped; an unreadable key falls back and is…
        └─> normalizeHexadecimalColor(value: unknown, fallback: string): string [projects/caelundas/caelundas-web/src/hooks/use-night-sky/hooks/use-night-sky-controls/night-sky-colors.utilities.ts:8]
           ↳ Reads a three or six digit hexadecimal color as lowercase `#rrggbb`, or the fallback; a number is never read.
          └─> from(…)(digit: string): string [projects/caelundas/caelundas-web/src/hooks/use-night-sky/hooks/use-night-sky-controls/night-sky-colors.utilities.ts:19]
```

**5. `QueryCascader`** — depth ≥ 6 · orphan-root

```text
🚀 QueryCascader(properties: Readonly<QueryCascaderProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader.tsx:89]
   ↳ Renders the nested, searchable list that the View, Group, Sort and Filter menus pick from, drawn inline in whatever…
  └─> useScrollExpandedToTop(): UseScrollExpandedToTopResult [projects/caelundas/caelundas-web/src/hooks/use-tag-picker/hooks/use-scroll-expanded-to-top/use-scroll-expanded-to-top.ts:12]
     ↳ Scrolls a branch to the top of its list when it opens, so its first children show.
    └─> useEffect(…)(): () => void [projects/caelundas/caelundas-web/src/hooks/use-tag-picker/hooks/use-scroll-expanded-to-top/use-scroll-expanded-to-top.ts:21]
      └─> watchExpansion(root: HTMLElement): () => void [projects/caelundas/caelundas-web/src/hooks/use-tag-picker/hooks/use-scroll-expanded-to-top/use-scroll-expanded-to-top.utilities.ts:36]
         ↳ Scrolls each branch that opens to the top of its list, unless a search is typed; returns the stop.
        └─> anonymous(records: MutationRecord[]): void [projects/caelundas/caelundas-web/src/hooks/use-tag-picker/hooks/use-scroll-expanded-to-top/use-scroll-expanded-to-top.utilities.ts:37]
          └─> findOpened(records: MutationRecord[]): HTMLElement | undefined [projects/caelundas/caelundas-web/src/hooks/use-tag-picker/hooks/use-scroll-expanded-to-top/use-scroll-expanded-to-top.utilities.ts:61]
             ↳ The first element whose branch was closed and is now open, if any.
```

**6. `CalendarDisplayMenu`** — depth 6 · orphan-root

```text
🚀 CalendarDisplayMenu(properties: Readonly<CalendarDisplayMenuProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-display-menu/calendar-display-menu.tsx:45]
   ↳ Renders the Display button, opening a searchable Cascader of how the calendar looks, joined to a chip naming the…
  └─> useCalendarDisplay(timeZone: string): UseCalendarDisplayResult [projects/caelundas/caelundas-web/src/hooks/use-calendar-display/use-calendar-display.ts:14]
     ↳ How the calendar looks as the link sets it, the night sky's settings, and handlers writing changes back to the link.
    └─> useCalendarSearch(…): UseCalendarSearchResult [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:26]
       ↳ Writes every link change in one place; the filter replaces the history entry, so edits do not fill it.
      └─> useMemo(…)(): EventGroupField[] [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:37]
        └─> createEventGroupFields(facets: readonly EventFacet[]): EventGroupField[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.utilities.ts:32]
           ↳ The fields events group by: one per tag root in facet order, then the start's and the end's periods, derived from each…
          └─> describeRoot(facet: EventFacet): string [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/event-filter-model/event-filter-fields.utilities.ts:122]
             ↳ What a tag root means: its note from the tag data, or one derived from its name for a root with none.
```

**7. `CalendarLayoutMenu`** — depth 6 · orphan-root

```text
🚀 CalendarLayoutMenu(properties: Readonly<CalendarLayoutMenuProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-layout-menu/calendar-layout-menu.tsx:47]
   ↳ Renders the Layout button, opening a searchable Cascader of the layouts, joined to a chip naming the one shown.
  └─> useCalendarDisplay(timeZone: string): UseCalendarDisplayResult [projects/caelundas/caelundas-web/src/hooks/use-calendar-display/use-calendar-display.ts:14]
     ↳ How the calendar looks as the link sets it, the night sky's settings, and handlers writing changes back to the link.
    └─> useCalendarSearch(…): UseCalendarSearchResult [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:26]
       ↳ Writes every link change in one place; the filter replaces the history entry, so edits do not fill it.
      └─> useMemo(…)(): EventGroupField[] [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:37]
        └─> createEventGroupFields(facets: readonly EventFacet[]): EventGroupField[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.utilities.ts:32]
           ↳ The fields events group by: one per tag root in facet order, then the start's and the end's periods, derived from each…
          └─> describeRoot(facet: EventFacet): string [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/event-filter-model/event-filter-fields.utilities.ts:122]
             ↳ What a tag root means: its note from the tag data, or one derived from its name for a root with none.
```

**8. `MetricCatalogProvider`** — depth ≥ 6 · orphan-root

```text
🚀 MetricCatalogProvider(properties: Readonly<MetricCatalogProviderProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/components/metric-catalog-provider/metric-catalog-provider.tsx:33]
   ↳ Reads the API's metric catalog once and passes it, its status and a retry to every component beneath, so none threads…
  └─> useEffect(…)(): () => void [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/components/metric-catalog-provider/metric-catalog-provider.tsx:65]
    └─> readMetricCatalog(): Promise<MetricCatalog> [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/components/metric-catalog-provider/metric-catalog-provider.utilities.ts:76]
       ↳ Reads the catalog, asking the API only the first time.
      └─> askMetricCatalog(): Promise<EventMetricCatalogQuery["eventMetricCatalog"]> [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/components/metric-catalog-provider/metric-catalog-provider.utilities.ts:22]
         ↳ Asks the API for the catalog once and keeps the answer; a failed read is forgotten, so the next asks again.
        └─> findMetricCatalog(): Promise<EventMetricCatalogQuery["eventMetricCatalog"]> [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/events-api/events-api.utilities.ts:109]
           ↳ Reads the catalog of metrics the API measures: what each is called, shows, measures and how it adds up.
          └─> queryApi(…): Promise<TResult> [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/events-api/events-api.utilities.ts:155]
             ↳ Runs a typed GraphQL operation at `VITE_CAELUNDAS_API_URL`, throwing the first error the API reports.
```

**9. `CalendarCharts`** — depth ≥ 6 · orphan-root

```text
🚀 CalendarCharts(properties: Readonly<CalendarChartsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts.tsx:36]
   ↳ Renders a bar chart per metric: a bar per group shown, stacked by subgroup where the metric adds up.
  └─> useMetricLayout(options: Readonly<UseMetricLayoutOptions>): UseMetricLayoutResult [projects/caelundas/caelundas-web/src/hooks/use-metric-layout/use-metric-layout.ts:22]
     ↳ Everything a metric layout needs: sorted metrics, the groups shown, the table's open groups, and the toolbar's…
    └─> useEventMetrics(options: Readonly<UseEventMetricsOptions>): UseEventMetricsResult [projects/caelundas/caelundas-web/src/hooks/use-metric-layout/hooks/use-event-metrics/use-event-metrics.ts:32]
       ↳ Reads the events' metrics for the table's days under the filter, grouped by every level, keeping the last answer while…
      └─> toEventFilterInput(node: EventFilterNode | undefined): EventFilterGroupInput | null [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/event-filter-model/event-filter-input.utilities.ts:16]
         ↳ Writes the filter tree as the API's filter input, leaving out unfinished rules and empty groups; an empty tree answers…
        └─> toRuleInput(rule: EventFilterRule): EventFilterRuleInput | null [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/event-filter-model/event-filter-input.utilities.ts:81]
           ↳ Writes one rule, or answers `null` while it is not finished: a range needs both its ends.
          └─> toRuleValues(value: EventFilterValue | undefined): string[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/event-filter-model/event-filter-input.utilities.ts:105]
             ↳ Writes the values a rule holds as text, dropping the empty ones.
```

**10. `CalendarTotals`** — depth ≥ 6 · orphan-root

```text
🚀 CalendarTotals(properties: Readonly<CalendarTotalsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-totals/calendar-totals.tsx:29]
   ↳ Renders a card for each metric with its total and change against the period before, and the groups it breaks down into.
  └─> useMetricLayout(options: Readonly<UseMetricLayoutOptions>): UseMetricLayoutResult [projects/caelundas/caelundas-web/src/hooks/use-metric-layout/use-metric-layout.ts:22]
     ↳ Everything a metric layout needs: sorted metrics, the groups shown, the table's open groups, and the toolbar's…
    └─> useEventMetrics(options: Readonly<UseEventMetricsOptions>): UseEventMetricsResult [projects/caelundas/caelundas-web/src/hooks/use-metric-layout/hooks/use-event-metrics/use-event-metrics.ts:32]
       ↳ Reads the events' metrics for the table's days under the filter, grouped by every level, keeping the last answer while…
      └─> toEventFilterInput(node: EventFilterNode | undefined): EventFilterGroupInput | null [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/event-filter-model/event-filter-input.utilities.ts:16]
         ↳ Writes the filter tree as the API's filter input, leaving out unfinished rules and empty groups; an empty tree answers…
        └─> toRuleInput(rule: EventFilterRule): EventFilterRuleInput | null [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/event-filter-model/event-filter-input.utilities.ts:81]
           ↳ Writes one rule, or answers `null` while it is not finished: a range needs both its ends.
          └─> toRuleValues(value: EventFilterValue | undefined): string[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/event-filter-model/event-filter-input.utilities.ts:105]
             ↳ Writes the values a rule holds as text, dropping the empty ones.
```

**11. `TableGroupRow`** — depth 6 · orphan-root

```text
🚀 TableGroupRow(properties: Readonly<TableGroupRowProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-group-row/table-group-row.tsx:41]
   ↳ Renders a group as a row with a cell per column: the group column holds its pill, the rest count distinct values.
  └─> useMemo(…)(): number[] [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-group-row/table-group-row.tsx:56]
    └─> getGroupCounts(…): number[] [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/table-groups.utilities.ts:48]
       ↳ How many distinct values a group's row says for each column, in the columns' order.
      └─> countGroupValues(node: EventGroupNode, column: TableColumn, timeZone: string): number [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/table-groups.utilities.ts:18]
         ↳ How many distinct values a column has among a group's events: its own count for the name column, none for the group…
        └─> addCellValues(…): void [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/table-groups.utilities.ts:164]
           ↳ Adds what one event shows in a column to a set: its start or end time, or the tags beneath a tag column's path.
          └─> getTagCellEntries(record: CalendarEventRecord, prefix: string): TagCellEntry[] [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/calendar-table.utilities.ts:183]
             ↳ The tags an event has beneath a path, each once, with their ids and paths past it.
```

**12. `TableColumnHeads`** — depth 6 · orphan-root

```text
🚀 TableColumnHeads(properties: Readonly<TableColumnHeadsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.tsx:33]
   ↳ Renders the header row: each column's name as a pill with a menu to sort, move, or deselect it.
  └─> map(…)(column: TableColumn): React.JSX.Element [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.tsx:63]
    └─> createHeaderActions(column: TableColumn, context: Readonly<HeaderActionContext>): HeaderActions [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.utilities.ts:32]
       ↳ What a header's menu does: sort, move, and deselect the column, each left out when it cannot apply.
      └─> createSortActions(column: TableColumn, context: Readonly<HeaderActionContext>): HeaderActions [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.utilities.ts:139]
         ↳ The column's sort actions, each left out when it cannot apply.
        └─> getSortDirection(sort: readonly GroupSort[], column: TableColumn): "asc" | "desc" | undefined [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.utilities.ts:66]
           ↳ The direction the column is the primary sort in, or nothing when another sort leads.
          └─> getColumnSort(column: TableColumn): SortTarget | undefined [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.utilities.ts:45]
             ↳ The sort a column orders by: name, start, end, duration or its tag; none for a column that cannot sort.
```

**13. `CalendarTable`** — depth ≥ 6 · orphan-root

```text
🚀 CalendarTable(properties: Readonly<CalendarTableProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/calendar-table.tsx:72]
   ↳ Renders the events as a table, a row each with the columns picked, nested under groups that open and close.
  └─> useTableRows(options: Readonly<UseTableRowsOptions>): UseTableRowsResult [projects/caelundas/caelundas-web/src/hooks/use-table-rows/use-table-rows.ts:47]
     ↳ The table's rows, grouped, sorted and paged, with handlers to open, close and load more; only the first path starts…
    └─> useMemo(…)(): { groups: EventGroupNode[]; listed: CalendarEventRecord[]; } [projects/caelundas/caelundas-web/src/hooks/use-table-rows/use-table-rows.ts:60]
      └─> listTableEvents(…): CalendarEventRecord[] [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/calendar-table.utilities.ts:223]
         ↳ The events the table lists: those listed within the days from the anchor, in the data's zone.
        └─> getDayRange(from: string, timeZone: string, dayCount?: number): DayRange [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/calendar-table.utilities.ts:160]
           ↳ The range of days from the day it opens on.
          └─> addCalendarDays(day: string, count: number): string [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities.ts:26]
             ↳ The calendar day a number of days after a `YYYY-MM-DD` one, or before it for a negative number.
```

**14. `describe`** — depth ≥ 6 · orphan-root

```text
🚀 describe(…): { checked: boolean; id: string; onSelect: () => void; split: { level: SplitLevel; onToggle: () => void; picked: number; total: number; } | undefined; } [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-group/event-query-group.utilities.ts:60]
  └─> splitTag(…)(next: string[]): void [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-group/event-query-group.utilities.ts:64]
    └─> toGroupingChange(…): EventGroupLevel[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/calendar-group-strip.utilities.ts:218]
       ↳ The grouping a list click means: the levels ticked, none, the default, when they are every tag root and nothing else.
      └─> toGrouping(…): EventGroupLevel[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/calendar-group-strip.utilities.ts:206]
         ↳ The grouping the ticked values mean: kept levels keep their place, new ones follow, senseless ones drop, up to the…
        └─> resolveEventGrouping(grouping: EventGrouping, fields: readonly EventGroupField[]): EventGroupLevel[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.utilities.ts:140]
           ↳ Keeps the levels that make sense: a field the data has, repeating only straight after itself one tag deeper.
          └─> find(…)(candidate: EventGroupField): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.utilities.ts:147]
```

**15. `EventQueryContent`** — depth ≥ 6 · orphan-root

```text
🚀 EventQueryContent(properties: Readonly<EventQueryContentProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/event-query-content.tsx:32]
   ↳ Renders an event's menu of Group by, Sort by and Filter by, built when it opens.
  └─> buildGroupSections(…): EventQuerySections [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-group/event-query-group.utilities.ts:32]
     ↳ The Group by choices of an event: its tags and periods, each appending or moving a level.
    └─> buildTagItems(…): EventQueryItem[] [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-tags/event-query-tags.utilities.ts:16]
       ↳ The event's tag tree as menu rows; the rule decides which are enabled, the rest drawn grayed.
      └─> listEventTags(…): EventQueryTag[] [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/event-query-menu.utilities.ts:50]
         ↳ The tags an event carries and those above them, each tag root first and its tags in tree order.
        └─> collectFieldTagIds(…): Set<string> | undefined [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/event-query-menu.utilities.ts:168]
           ↳ The ids of a field's tags the event carries, with the tags above them, or nothing when the event has none of the field.
          └─> findIndex(…)(value: EventFacetValue): boolean [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/event-query-menu.utilities.ts:183]
```

**16. `EventQueryItems`** — depth ≥ 6 · orphan-root

```text
🚀 EventQueryItems(properties: Readonly<EventQueryItemsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-items/event-query-items.tsx:28]
   ↳ Renders the choices of an event's menu, Group by, Sort by and Filter by, for a menu whose box something else draws.
  └─> buildGroupSections(…): EventQuerySections [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-group/event-query-group.utilities.ts:32]
     ↳ The Group by choices of an event: its tags and periods, each appending or moving a level.
    └─> buildTagItems(…): EventQueryItem[] [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-tags/event-query-tags.utilities.ts:16]
       ↳ The event's tag tree as menu rows; the rule decides which are enabled, the rest drawn grayed.
      └─> listEventTags(…): EventQueryTag[] [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/event-query-menu.utilities.ts:50]
         ↳ The tags an event carries and those above them, each tag root first and its tags in tree order.
        └─> collectFieldTagIds(…): Set<string> | undefined [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/event-query-menu.utilities.ts:168]
           ↳ The ids of a field's tags the event carries, with the tags above them, or nothing when the event has none of the field.
          └─> findIndex(…)(value: EventFacetValue): boolean [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/event-query-menu.utilities.ts:183]
```

**17. `CalendarTimeline`** — depth ≥ 6 · orphan-root

```text
🚀 CalendarTimeline(properties: Readonly<CalendarTimelineProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/calendar-timeline.tsx:102]
   ↳ Renders the events as a Gantt timeline: a row per group, instants as circles, spans as true-length bars, and clustered…
  └─> useMemo(…)(): TimelineRows [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/calendar-timeline.tsx:133]
    └─> toTimelineRows(…): TimelineRows [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/calendar-timeline.utilities.ts:103]
       ↳ Lays events out as Gantt rows by a grouping and sort, nesting each group under the one above, counting distinct events…
      └─> toUngroupedRows(events: readonly CalendarEventRecord[]): TimelineRows [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/calendar-timeline.utilities.ts:357]
         ↳ Every event on the one row an ungrouped timeline has.
        └─> toGanttEvent(record: CalendarEventRecord, rowId: string): GanttEvent<TimelineBar> [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/calendar-timeline.utilities.ts:293]
           ↳ One event drawn in one row: read-only, colored as the data colors it, and carrying its record for the bar to render.
          └─> getEventLabel(event: CalendarEventRecord): EventLabel [projects/caelundas/caelundas-web/src/components/calendar-events/event-glyphs/components/calendar-glyphs/calendar-glyphs.utilities.ts:13]
             ↳ Splits an event's name into symbols and English words, starting where its note says; a cluster is all words.
```

**18. `CalendarBlockSpans`** — depth ≥ 6 · orphan-root

```text
🚀 CalendarBlockSpans(properties: Readonly<CalendarBlockSpansProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-group-block/calendar-block-spans.tsx:46]
   ↳ Draws events as a time grid: cards at their start and length, in lanes where they overlap.
  └─> getSubGroups(…): SubGroups [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-group-chip/components/calendar-open-groups/calendar-open-groups.utilities.ts:50]
     ↳ The groups nested in a group: the next level that splits its events by a key; none for the default grouping.
    └─> groupCalendarEvents(…): CalendarEventGroup[] [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.utilities.ts:68]
       ↳ Splits events into groups of the first grouping level, in tag order, the group with no key last.
      └─> collectBuckets(…): CalendarGroupBucket[] [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.utilities.ts:112]
         ↳ Gathers the events of each group, the groups in the order of their tags and the group of events with none last.
        └─> getPrimaryKey(…): CalendarEventGroupKey | undefined [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.utilities.ts:226]
           ↳ The key an event is grouped under: by default that of its first root in order, a default root before any other.
          └─> getRootPlace(…): number [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.utilities.ts:259]
             ↳ A key's root's place in the order of roots, past every root when it has none.
```

**19. `CalendarGroupBlock`** — depth ≥ 6 · orphan-root

```text
🚀 CalendarGroupBlock(properties: Readonly<CalendarGroupBlockProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-group-block/calendar-group-block.tsx:38]
   ↳ Draws a group's events that run together: its chip and, open, a card per event or subgroup.
  └─> getSubGroups(…): SubGroups [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-group-chip/components/calendar-open-groups/calendar-open-groups.utilities.ts:50]
     ↳ The groups nested in a group: the next level that splits its events by a key; none for the default grouping.
    └─> groupCalendarEvents(…): CalendarEventGroup[] [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.utilities.ts:68]
       ↳ Splits events into groups of the first grouping level, in tag order, the group with no key last.
      └─> collectBuckets(…): CalendarGroupBucket[] [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.utilities.ts:112]
         ↳ Gathers the events of each group, the groups in the order of their tags and the group of events with none last.
        └─> getPrimaryKey(…): CalendarEventGroupKey | undefined [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.utilities.ts:226]
           ↳ The key an event is grouped under: by default that of its first root in order, a default root before any other.
          └─> getRootPlace(…): number [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.utilities.ts:259]
             ↳ A key's root's place in the order of roots, past every root when it has none.
```

**20. `CalendarOpenGroups`** — depth ≥ 6 · orphan-root

```text
🚀 CalendarOpenGroups(properties: Readonly<CalendarOpenGroupsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-group-chip/components/calendar-open-groups/calendar-open-groups.tsx:67]
   ↳ Draws a day's groups as chips; an open one is a tinted card, its header the chip, its events or subgroups nested…
  └─> getSubGroups(…): SubGroups [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-group-chip/components/calendar-open-groups/calendar-open-groups.utilities.ts:50]
     ↳ The groups nested in a group: the next level that splits its events by a key; none for the default grouping.
    └─> groupCalendarEvents(…): CalendarEventGroup[] [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.utilities.ts:68]
       ↳ Splits events into groups of the first grouping level, in tag order, the group with no key last.
      └─> collectBuckets(…): CalendarGroupBucket[] [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.utilities.ts:112]
         ↳ Gathers the events of each group, the groups in the order of their tags and the group of events with none last.
        └─> getPrimaryKey(…): CalendarEventGroupKey | undefined [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.utilities.ts:226]
           ↳ The key an event is grouped under: by default that of its first root in order, a default root before any other.
          └─> getRootPlace(…): number [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.utilities.ts:259]
             ↳ A key's root's place in the order of roots, past every root when it has none.
```

**21. `CalendarAllDay`** — depth ≥ 6 · orphan-root

```text
🚀 CalendarAllDay(properties: Readonly<CalendarAllDayProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-all-day/calendar-all-day.tsx:41]
   ↳ Renders the all-day row as Icon chips, Name chips or open Cards, beside its one button.
  └─> useMemo(…)(): { day: string; groups: CalendarEventGroup[]; time: number; }[] [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-all-day/calendar-all-day.tsx:57]
    └─> groupCalendarEvents(…): CalendarEventGroup[] [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.utilities.ts:68]
       ↳ Splits events into groups of the first grouping level, in tag order, the group with no key last.
      └─> collectBuckets(…): CalendarGroupBucket[] [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.utilities.ts:112]
         ↳ Gathers the events of each group, the groups in the order of their tags and the group of events with none last.
        └─> getPrimaryKey(…): CalendarEventGroupKey | undefined [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.utilities.ts:226]
           ↳ The key an event is grouped under: by default that of its first root in order, a default root before any other.
          └─> getRootPlace(…): number [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.utilities.ts:259]
             ↳ A key's root's place in the order of roots, past every root when it has none.
```

**22. `CalendarMonthBand`** — depth ≥ 6 · orphan-root

```text
🚀 CalendarMonthBand(properties: Readonly<CalendarMonthBandProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-month/components/calendar-month-band/calendar-month-band.tsx:43]
   ↳ A bar of the groups of events running through every day of its span, with the shared state button.
  └─> useMemo(…)(): CalendarEventGroup[] [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-month/components/calendar-month-band/calendar-month-band.tsx:61]
    └─> groupCalendarEvents(…): CalendarEventGroup[] [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.utilities.ts:68]
       ↳ Splits events into groups of the first grouping level, in tag order, the group with no key last.
      └─> collectBuckets(…): CalendarGroupBucket[] [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.utilities.ts:112]
         ↳ Gathers the events of each group, the groups in the order of their tags and the group of events with none last.
        └─> getPrimaryKey(…): CalendarEventGroupKey | undefined [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.utilities.ts:226]
           ↳ The key an event is grouped under: by default that of its first root in order, a default root before any other.
          └─> getRootPlace(…): number [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.utilities.ts:259]
             ↳ A key's root's place in the order of roots, past every root when it has none.
```

**23. `CalendarMonthCell`** — depth ≥ 6 · orphan-root

```text
🚀 CalendarMonthCell(properties: Readonly<CalendarMonthCellProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-month/components/calendar-month-cell/calendar-month-cell.tsx:43]
   ↳ Renders a day cell: its number, which alone opens its week, and its events as groups that open in place.
  └─> useMemo(…)(): CalendarEventGroup[] [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-month/components/calendar-month-cell/calendar-month-cell.tsx:61]
    └─> groupCalendarEvents(…): CalendarEventGroup[] [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.utilities.ts:68]
       ↳ Splits events into groups of the first grouping level, in tag order, the group with no key last.
      └─> collectBuckets(…): CalendarGroupBucket[] [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.utilities.ts:112]
         ↳ Gathers the events of each group, the groups in the order of their tags and the group of events with none last.
        └─> getPrimaryKey(…): CalendarEventGroupKey | undefined [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.utilities.ts:226]
           ↳ The key an event is grouped under: by default that of its first root in order, a default root before any other.
          └─> getRootPlace(…): number [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.utilities.ts:259]
             ↳ A key's root's place in the order of roots, past every root when it has none.
```

**24. `CalendarMonth`** — depth 6 · orphan-root

```text
🚀 CalendarMonth(properties: Readonly<CalendarMonthProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-month/calendar-month.tsx:42]
   ↳ Renders the month: an All month bar, a weekday header, then each week's bar over its day cells.
  └─> useMemo(…)(): MonthIndex [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-month/calendar-month.tsx:60]
    └─> indexMonthEvents(…): MonthIndex [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-month/calendar-month.utilities.ts:53]
       ↳ Files each event under the days it runs through, setting apart whole-month and whole-week events.
      └─> fileByWeek(…): void [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-month/calendar-month.utilities.ts:116]
         ↳ Files an event week by week: under the week when it fills it, else under its days.
        └─> fileDays(…): void [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-month/calendar-month.utilities.ts:138]
           ↳ Files an event under each day of a week it runs through.
          └─> append(…): void [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-month/calendar-month.utilities.ts:89]
             ↳ Lists an event under a key.
```

**25. `CalendarGrid`** — depth ≥ 6 · orphan-root

```text
🚀 CalendarGrid(properties: Readonly<CalendarGridProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/calendar-grid.tsx:73]
   ↳ Renders every view but the timeline in the vendored event calendar, under the toolbar it is handed; the month is drawn…
  └─> useCalendarClusters(properties: Readonly<UseCalendarClustersProperties>): UseCalendarClustersResult [projects/caelundas/caelundas-web/src/hooks/use-calendar-grid-renderers/hooks/use-calendar-clusters/use-calendar-clusters.ts:31]
     ↳ Marks long events' ends, merges a group's concurrent events into blocks, and holds open blocks.
    └─> useMemo(…)(…): { origins: Map<string, CalendarEventRecord>; events: CalendarEventRecord[]; groups: ReadonlyMap<string, CalendarGroupReference>; members: ReadonlyMap<string, readonly CalendarEventRecord[]>; } [projects/caelundas/caelundas-web/src/hooks/use-calendar-grid-renderers/hooks/use-calendar-clusters/use-calendar-clusters.ts:51]
      └─> getViewWindows(…): ViewWindows [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities.ts:54]
         ↳ The view's days as UTC midnights, and the period read around them. With no view, both width defaults are covered.
        └─> getTimelineDays(scale: TimelineScale, anchor: Date): Period [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities.ts:131]
           ↳ The timeline's axis days at a scale, from Sunday for weeks and in whole weeks for quarters.
          └─> shiftDays(date: Date, days: number): Date [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities.ts:229]
             ↳ An instant a number of whole days later, or earlier for a negative one.
```

**26. `EventsCalendar`** — depth ≥ 6 · orphan-root

```text
🚀 EventsCalendar(properties: Readonly<EventsCalendarProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/events-calendar.tsx:140]
   ↳ Renders one toolbar row over the picked view: the timeline as a Gantt, the table as rows, every other view in the event…
  └─> useCalendarNavigation(…): UseCalendarNavigationResult [projects/caelundas/caelundas-web/src/hooks/use-calendar-navigation/use-calendar-navigation.ts:19]
     ↳ Holds the toolbar's navigation in one place above every view, so switching views keeps the focus on its view selector.
    └─> isDayShown(…): boolean [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities.ts:87]
       ↳ Whether a day, as `YYYY-MM-DD`, is among those a view shows around the day it opens on.
      └─> getViewWindows(…): ViewWindows [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities.ts:54]
         ↳ The view's days as UTC midnights, and the period read around them. With no view, both width defaults are covered.
        └─> getTimelineDays(scale: TimelineScale, anchor: Date): Period [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities.ts:131]
           ↳ The timeline's axis days at a scale, from Sunday for weeks and in whole weeks for quarters.
          └─> shiftDays(date: Date, days: number): Date [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities.ts:229]
             ↳ An instant a number of whole days later, or earlier for a negative one.
```

**27. `toggle`** — depth ≥ 6 · orphan-root

```text
🚀 toggle(): void [projects/caelundas/caelundas-web/src/hooks/use-tag-picker/use-tag-picker.ts:119]
  └─> handleToggle(id: string): void [projects/caelundas/caelundas-web/src/hooks/use-tag-picker/use-tag-picker.ts:56]
    └─> toggleTag(…): string[] [projects/caelundas/caelundas-web/src/components/calendar-query/filter-tag-editor/event-filter-tag-tree.utilities.ts:105]
       ↳ Toggles a tag with everything beneath it, then the tags above follow; picks are the fewest tags that cover them.
      └─> measureTags(items: readonly FilterOption[]): TagShape [projects/caelundas/caelundas-web/src/components/calendar-query/filter-tag-editor/event-filter-tag-tree.utilities.ts:302]
         ↳ Finds where each tag's own tags end in the depth-first list, and which tags have none.
        └─> readDepth(item: FilterOption): number [projects/caelundas/caelundas-web/src/components/calendar-query/filter-tag-editor/event-filter-tag-tree.utilities.ts:91]
           ↳ Reads how deep a tag option sits, 0 for one with no depth.
          └─> readData(item: FilterOption): TagOptionData | undefined [projects/caelundas/caelundas-web/src/components/calendar-query/filter-tag-editor/event-filter-tag-tree.utilities.ts:339]
             ↳ Reads what a tag option carries beyond its label, or nothing for an option of another kind.
```

**28. `FilterTagEditor`** — depth 6 · orphan-root

```text
🚀 FilterTagEditor(properties: Readonly<FilterTagEditorProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-query/filter-tag-editor/filter-tag-editor.tsx:29]
   ↳ Renders a tag field's value editor: a searchable checkbox tree, where ticking a tag takes all beneath it; Escape closes…
  └─> useTagPicker(properties: Readonly<UseTagPickerProperties>): UseTagPickerResult [projects/caelundas/caelundas-web/src/hooks/use-tag-picker/use-tag-picker.ts:25]
     ↳ Holds what the tag picker needs from the builder's editor: the tags the rule holds, which are open, and the handlers…
    └─> useState(…)(): Set<string> [projects/caelundas/caelundas-web/src/hooks/use-tag-picker/use-tag-picker.ts:43]
      └─> findAncestors(items: readonly FilterOption[], ids: readonly unknown[]): Set<string> [projects/caelundas/caelundas-web/src/components/calendar-query/filter-tag-editor/event-filter-tag-tree.utilities.ts:17]
         ↳ Finds every tag above any of the given tags, so a list opens already showing the tags a rule holds.
        └─> readDepth(item: FilterOption): number [projects/caelundas/caelundas-web/src/components/calendar-query/filter-tag-editor/event-filter-tag-tree.utilities.ts:91]
           ↳ Reads how deep a tag option sits, 0 for one with no depth.
          └─> readData(item: FilterOption): TagOptionData | undefined [projects/caelundas/caelundas-web/src/components/calendar-query/filter-tag-editor/event-filter-tag-tree.utilities.ts:339]
             ↳ Reads what a tag option carries beyond its label, or nothing for an option of another kind.
```

**29. `FilterCascader`** — depth 6 · orphan-root

```text
🚀 FilterCascader(properties: Readonly<FilterCascaderProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-cascader/filter-cascader.tsx:45]
   ↳ Renders the searchable tree of attributes to filter by, each expanding to its values; every ticked value narrows the…
  └─> useMemo(…)(): CascaderNode<unknown>[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-cascader/filter-cascader.tsx:58]
    └─> createFilterItems(fields: readonly EventFilterField[]): CascaderNode[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-cascader/filter-cascader.utilities.ts:36]
       ↳ The attributes to filter by, each with the values it takes beneath it; the tag roots sit under a Tag row.
      └─> nestOptions(field: EventFilterField, options: readonly FilterOption[]): CascaderNode[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-cascader/filter-cascader.utilities.ts:158]
         ↳ A field's values as nodes, nested by depth where they carry one, such as a tag root's tags.
        └─> toCascaderNode(field: EventFilterField, option: FilterOption): CascaderNode [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-cascader/filter-cascader.utilities.ts:187]
           ↳ One option as a node: its note and count beneath its name, its icon and keywords, and its value under the field's.
          └─> describeTagOption(option: FilterOption): string | undefined [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/event-filter-model/event-filter-fields.utilities.ts:129]
             ↳ What a tag option says beneath its name: its other parents, note and event count.
```

**30. `CalendarFilters`** — depth ≥ 6 · orphan-root

```text
🚀 CalendarFilters(properties: Readonly<CalendarFiltersProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/calendar-filters.tsx:74]
   ↳ Renders the active filters as chips and the Filters button; edits show at once and only query-changing ones are written…
  └─> useStripLines(isDrawn?: boolean): UseStripLinesResult [projects/caelundas/caelundas-web/src/hooks/use-strip-lines/use-strip-lines.ts:12]
     ↳ Marks which items of the strip begin and end a line as it wraps; pass false while the strip is not drawn.
    └─> useLayoutEffect(…)(): () => void [projects/caelundas/caelundas-web/src/hooks/use-strip-lines/use-strip-lines.ts:21]
      └─> update(): void [projects/caelundas/caelundas-web/src/hooks/use-strip-lines/use-strip-lines.ts:28]
        └─> markStripLines(root: HTMLElement): void [projects/caelundas/caelundas-web/src/hooks/use-strip-lines/use-strip-lines.utilities.ts:48]
           ↳ Flags the items that open and close a line, measuring until the flags settle.
          └─> getItems(root: HTMLElement): HTMLElement[] [projects/caelundas/caelundas-web/src/hooks/use-strip-lines/use-strip-lines.utilities.ts:68]
             ↳ The strip's items in document order.
```

**31. `GroupRunChips`** — depth ≥ 6 · orphan-root

```text
🚀 GroupRunChips(properties: Readonly<GroupRunChipsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/group-run-chips/group-run-chips.tsx:70]
   ↳ Renders the grouping as one chip per run, or as the one Tags chip when the link names none.
  └─> map(…)(run: GroupRun, index: number): React.JSX.Element [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/group-run-chips/group-run-chips.tsx:143]
    └─> iconGroupRun(run: GroupRun, fields: readonly EventGroupField[]): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/calendar-group-strip-runs/calendar-group-strip-runs.utilities.ts:35]
       ↳ The symbol leading a run's chip: of its picked tags, else its split parent's, else its field's.
      └─> summarizeTags(…): TagSummary [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-model/components/event-group-tags/event-group-tags.utilities.ts:68]
         ↳ What a chip says of a level's tags: one name, or a count and the nearest shared parent's plural; names for its tooltip.
        └─> labelRows(…): string [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-model/components/event-group-tags/event-group-tags.utilities.ts:140]
           ↳ What a chip says of several tags: parents by name, then leaves by name or count and plural.
          └─> splitRows(…): { leaves: EventFacetValue[]; parents: string[]; } [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-model/components/event-group-tags/event-group-tags.utilities.ts:219]
             ↳ The rows split into leaves and the names of the parents picked; a parent beneath another picked is left to the tooltip.
```

**32. `CalendarGroupStrip`** — depth 6 · orphan-root

```text
🚀 CalendarGroupStrip(properties: Readonly<CalendarGroupStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/calendar-group-strip.tsx:66]
   ↳ Renders the Group button, opening a searchable list to group by, joined to one chip per level.
  └─> useStripLines(isDrawn?: boolean): UseStripLinesResult [projects/caelundas/caelundas-web/src/hooks/use-strip-lines/use-strip-lines.ts:12]
     ↳ Marks which items of the strip begin and end a line as it wraps; pass false while the strip is not drawn.
    └─> useLayoutEffect(…)(): () => void [projects/caelundas/caelundas-web/src/hooks/use-strip-lines/use-strip-lines.ts:21]
      └─> update(): void [projects/caelundas/caelundas-web/src/hooks/use-strip-lines/use-strip-lines.ts:28]
        └─> markStripLines(root: HTMLElement): void [projects/caelundas/caelundas-web/src/hooks/use-strip-lines/use-strip-lines.utilities.ts:48]
           ↳ Flags the items that open and close a line, measuring until the flags settle.
          └─> getItems(root: HTMLElement): HTMLElement[] [projects/caelundas/caelundas-web/src/hooks/use-strip-lines/use-strip-lines.utilities.ts:68]
             ↳ The strip's items in document order.
```

**33. `CalendarPageStrip`** — depth 6 · orphan-root

```text
🚀 CalendarPageStrip(properties: Readonly<CalendarPageStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-page-strip/calendar-page-strip.tsx:34]
   ↳ Renders the Page button, opening page sizes and a checkbox per page, beside the range of events shown.
  └─> useStripLines(isDrawn?: boolean): UseStripLinesResult [projects/caelundas/caelundas-web/src/hooks/use-strip-lines/use-strip-lines.ts:12]
     ↳ Marks which items of the strip begin and end a line as it wraps; pass false while the strip is not drawn.
    └─> useLayoutEffect(…)(): () => void [projects/caelundas/caelundas-web/src/hooks/use-strip-lines/use-strip-lines.ts:21]
      └─> update(): void [projects/caelundas/caelundas-web/src/hooks/use-strip-lines/use-strip-lines.ts:28]
        └─> markStripLines(root: HTMLElement): void [projects/caelundas/caelundas-web/src/hooks/use-strip-lines/use-strip-lines.utilities.ts:48]
           ↳ Flags the items that open and close a line, measuring until the flags settle.
          └─> getItems(root: HTMLElement): HTMLElement[] [projects/caelundas/caelundas-web/src/hooks/use-strip-lines/use-strip-lines.utilities.ts:68]
             ↳ The strip's items in document order.
```

**34. `SelectStripFlow`** — depth 6 · orphan-root

```text
🚀 SelectStripFlow(properties: Readonly<SelectStripFlowProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/components/select-strip-flow/select-strip-flow.tsx:32]
   ↳ Renders the base button and its chips as items flowing in the toolbar's row; folded, the base button and a count of the…
  └─> useStripLines(isDrawn?: boolean): UseStripLinesResult [projects/caelundas/caelundas-web/src/hooks/use-strip-lines/use-strip-lines.ts:12]
     ↳ Marks which items of the strip begin and end a line as it wraps; pass false while the strip is not drawn.
    └─> useLayoutEffect(…)(): () => void [projects/caelundas/caelundas-web/src/hooks/use-strip-lines/use-strip-lines.ts:21]
      └─> update(): void [projects/caelundas/caelundas-web/src/hooks/use-strip-lines/use-strip-lines.ts:28]
        └─> markStripLines(root: HTMLElement): void [projects/caelundas/caelundas-web/src/hooks/use-strip-lines/use-strip-lines.utilities.ts:48]
           ↳ Flags the items that open and close a line, measuring until the flags settle.
          └─> getItems(root: HTMLElement): HTMLElement[] [projects/caelundas/caelundas-web/src/hooks/use-strip-lines/use-strip-lines.utilities.ts:68]
             ↳ The strip's items in document order.
```

**35. `MetricSelectStrip`** — depth 6 · orphan-root

```text
🚀 MetricSelectStrip(properties: Readonly<MetricSelectStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/components/metric-select-strip/metric-select-strip.tsx:44]
   ↳ Renders the Select button, opening a searchable list of metrics to measure, with a chip per metric; one always stays.
  └─> useMemo(…)(): CascaderNode<unknown>[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/components/metric-select-strip/metric-select-strip.tsx:51]
    └─> getMetricOptions(catalog: Readonly<MetricCatalog>, view?: CalendarViewName): CascaderNode[] [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/calendar-metrics.utilities.ts:107]
       ↳ The picker's nested choices: the catalog's metrics under Counts, Durations, Share of time and Times, each with its icon…
      └─> filter(…)(…): boolean [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/calendar-metrics.utilities.ts:115]
        └─> isOffered(metric: Readonly<MetricDescriptor>, view?: CalendarViewName): boolean [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/calendar-metrics.utilities.ts:273]
           ↳ Whether the picker offers a metric on a view: the Charts leave out the dates.
          └─> isInstantMetric(metric: Readonly<MetricDescriptor> | undefined): boolean [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/calendar-metrics.utilities.ts:136]
             ↳ Whether a metric is a date, not a duration or a count, so a chart's axis cannot scale it.
```

**36. `CalendarSortStrip`** — depth 6 · orphan-root

```text
🚀 CalendarSortStrip(properties: Readonly<CalendarSortStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.tsx:72]
   ↳ Renders the Sort button, opening a searchable list to order groups by, with one chip per sort.
  └─> useStripLines(isDrawn?: boolean): UseStripLinesResult [projects/caelundas/caelundas-web/src/hooks/use-strip-lines/use-strip-lines.ts:12]
     ↳ Marks which items of the strip begin and end a line as it wraps; pass false while the strip is not drawn.
    └─> useLayoutEffect(…)(): () => void [projects/caelundas/caelundas-web/src/hooks/use-strip-lines/use-strip-lines.ts:21]
      └─> update(): void [projects/caelundas/caelundas-web/src/hooks/use-strip-lines/use-strip-lines.ts:28]
        └─> markStripLines(root: HTMLElement): void [projects/caelundas/caelundas-web/src/hooks/use-strip-lines/use-strip-lines.utilities.ts:48]
           ↳ Flags the items that open and close a line, measuring until the flags settle.
          └─> getItems(root: HTMLElement): HTMLElement[] [projects/caelundas/caelundas-web/src/hooks/use-strip-lines/use-strip-lines.utilities.ts:68]
             ↳ The strip's items in document order.
```

**37. `CalendarViewStrip`** — depth 6 · orphan-root

```text
🚀 CalendarViewStrip(properties: Readonly<CalendarViewStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-view-strip/calendar-view-strip.tsx:52]
   ↳ Renders the View button, opening a searchable list of views, joined to a chip naming the one the link matches, else…
  └─> useMemo(…)(): ViewResolved[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-view-strip/calendar-view-strip.tsx:60]
    └─> resolveViews(facets: readonly EventFacet[]): ViewResolved[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-view-strip/calendar-view-strip.utilities.ts:68]
       ↳ The views the data can show, in menu order, leaving out any whose tags it lacks.
      └─> resolveRules(…): EventFilterNode[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-view-strip/calendar-view-strip.utilities.ts:269]
         ↳ The filter nodes the definition's tags resolve to, one for each root that has some.
        └─> resolveReferenceNode(…): EventFilterNode | undefined [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-view-strip/calendar-view-strip.utilities.ts:220]
           ↳ The node a root's tags resolve to: paths as "or" rules, exceptions in an "and"; none when no path is in the data.
          └─> listTagIds(facet: EventFacet, paths: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-view-strip/calendar-view-strip.utilities.ts:127]
             ↳ The ids of the tags a root has at the paths, leaving out any it lacks.
```

**38. `CalendarQueryControls`** — depth 6 · orphan-root

```text
🚀 CalendarQueryControls(properties: Readonly<CalendarQueryControlsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-query-controls/calendar-query-controls.tsx:85]
   ↳ Renders what asks the calendar a question, in a row: layout, look, view, paging, selecting, grouping, sorting, then…
  └─> useMemo(…)(): { fields: EventFilterField[]; offered: EventFilterField[]; } [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-query-controls/calendar-query-controls.tsx:113]
    └─> createEventFilterFields(facets: readonly EventFacet[]): EventFilterField[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/event-filter-model/event-filter-fields.utilities.ts:43]
       ↳ Builds the filter fields: one per tag root in the facets, then the derived fields; a root named like one of those is…
      └─> toTagField(facet: EventFacet): EventFilterField [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/event-filter-model/event-filter-fields.utilities.ts:224]
         ↳ Builds the field for one tag root.
        └─> isNumericFacet(facet: EventFacet): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/event-filter-model/event-filter-fields.utilities.ts:175]
           ↳ Whether every tag beneath a root ends in a number, such as "Harmonic 6", so the root reads as a number to compare.
          └─> every(…)(value: EventFacetValue): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/event-filter-model/event-filter-fields.utilities.ts:176]
```

**39. `shouldReload`** — depth 6 · orphan-root

```text
🚀 shouldReload(…): boolean [projects/caelundas/caelundas-web/src/routes/index.tsx:68]
  └─> getCalendarReloadKey(search: Readonly<Record<string, unknown>>): string [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/calendar-search.utilities.ts:36]
     ↳ The route reloads for a calendar's search change, not a sky, metrics or folded-strips one, which the layouts and strips…
    └─> readCalendarSearch(search: Readonly<Record<string, unknown>>): CalendarSearch [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/calendar-search.utilities.ts:51]
       ↳ Reads the calendar's own search parameters, leaving out the backdrop's, so a sky change does not re-render the page.
      └─> readDisplaySearch(…): Pick<CalendarSearch, "colors" | "columns" | "fold" | "scale" | "symbols" | "view"> [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/calendar-search.utilities.ts:153]
         ↳ Reads how the calendar looks: its colors, columns, folded strips, timeline scale, symbols and view.
        └─> parseFoldedStrips(value: unknown): FoldableStrip[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/strip-fold-button/strip-fold-button.utilities.ts:63]
           ↳ The strips a link lists as folded, as one comma-separated value or a list, in the strips' order; unknown names are…
          └─> map(…)(name: string): string [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/strip-fold-button/strip-fold-button.utilities.ts:65]
```

**40. `loader`** — depth ≥ 6 · orphan-root

```text
🚀 loader(…): Promise<{ unoffered: Partial<CalendarSearch> | undefined; anchor: Date; dataset: EventsDataset | null; emptiness: CalendarEmptiness | null; ... 6 more ...; presets: ResolvedPreset[]; }> [projects/caelundas/caelundas-web/src/routes/index.tsx:73]
  └─> getCalendarReloadKey(search: Readonly<Record<string, unknown>>): string [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/calendar-search.utilities.ts:36]
     ↳ The route reloads for a calendar's search change, not a sky, metrics or folded-strips one, which the layouts and strips…
    └─> readCalendarSearch(search: Readonly<Record<string, unknown>>): CalendarSearch [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/calendar-search.utilities.ts:51]
       ↳ Reads the calendar's own search parameters, leaving out the backdrop's, so a sky change does not re-render the page.
      └─> readDisplaySearch(…): Pick<CalendarSearch, "colors" | "columns" | "fold" | "scale" | "symbols" | "view"> [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/calendar-search.utilities.ts:153]
         ↳ Reads how the calendar looks: its colors, columns, folded strips, timeline scale, symbols and view.
        └─> parseFoldedStrips(value: unknown): FoldableStrip[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/strip-fold-button/strip-fold-button.utilities.ts:63]
           ↳ The strips a link lists as folded, as one comma-separated value or a list, in the strips' order; unknown names are…
          └─> map(…)(name: string): string [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/strip-fold-button/strip-fold-button.utilities.ts:65]
```

**41. `IndexPage`** — depth 5 · declared

```text
🚀 IndexPage(): ReactNode [projects/caelundas/caelundas-web/src/routes/index.tsx:117]
   ↳ Renders the landing page's heading.
  └─> useCalendarSearch(…): UseCalendarSearchResult [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:26]
     ↳ Writes every link change in one place; the filter replaces the history entry, so edits do not fill it.
    └─> useMemo(…)(): EventGroupField[] [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:37]
      └─> createEventGroupFields(facets: readonly EventFacet[]): EventGroupField[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.utilities.ts:32]
         ↳ The fields events group by: one per tag root in facet order, then the start's and the end's periods, derived from each…
        └─> describeRoot(facet: EventFacet): string [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/event-filter-model/event-filter-fields.utilities.ts:122]
           ↳ What a tag root means: its note from the tag data, or one derived from its name for a root with none.
```

**42. `NightSkyBackdropMount`** — depth ≥ 5 · orphan-root

```text
🚀 NightSkyBackdropMount(properties: Readonly<NightSkyBackdropMountProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-appearance/night-sky-backdrop/night-sky-backdrop-mount.tsx:23]
   ↳ Renders the night sky the link asks for behind the page; draws nothing until the sky is built in the browser.
  └─> useNightSky(): UseNightSkyResult [projects/caelundas/caelundas-web/src/hooks/use-night-sky/use-night-sky.ts:33]
     ↳ Asks the API for the night sky behind the page as an SVG, keeping the last one until the next arrives.
    └─> useWindowSize(): UseWindowSizeResult [projects/caelundas/caelundas-web/src/hooks/use-night-sky/hooks/use-window-size/use-window-size.ts:12]
       ↳ The window's size, read after mount and again once a resize has settled.
      └─> useEffect(…)(): () => void [projects/caelundas/caelundas-web/src/hooks/use-night-sky/hooks/use-window-size/use-window-size.ts:21]
        └─> measure(): void [projects/caelundas/caelundas-web/src/hooks/use-night-sky/hooks/use-window-size/use-window-size.ts:23]
```

**43. `EventGlyphs`** — depth 5 · orphan-root

```text
🚀 EventGlyphs(properties: Readonly<EventGlyphsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-events/event-glyphs/event-glyphs.tsx:24]
   ↳ Draws an event's symbols as icons, one per symbol in order; a symbol with no icon is drawn as written.
  └─> toGlyphParts(glyphs: string, name?: string): GlyphPart[] [projects/caelundas/caelundas-web/src/components/calendar-events/event-glyphs/components/calendar-icons/calendar-icons.utilities.ts:19]
     ↳ Splits an event's symbols into icons, one per symbol in order, and text for what has no icon.
    └─> appendSymbol(parts: GlyphPart[], chars: readonly string[], index: number): number [projects/caelundas/caelundas-web/src/components/calendar-events/event-glyphs/components/calendar-icons/calendar-icons.utilities.ts:40]
       ↳ Adds the symbol at an index to the parts, as its icons or as text, and answers how many characters it took.
      └─> readSymbol(…): { icons: { file: string; url: string; }[]; length: number; } | undefined [projects/caelundas/caelundas-web/src/components/calendar-events/event-glyphs/components/calendar-icons/calendar-icons.utilities.ts:121]
         ↳ Reads the symbol at an index: its icons and character count, or `undefined` when it has no icon among the files.
        └─> findSymbolFiles(…): { files: readonly (string | undefined)[]; length: number; } [projects/caelundas/caelundas-web/src/components/calendar-events/event-glyphs/components/calendar-icons/calendar-icons.utilities.ts:76]
           ↳ The files a symbol at an index is drawn with, and how many characters it takes.
```

**44. `search`** — depth 5 · orphan-root

```text
🚀 search(…): { columns: readonly string[] | undefined; sort: readonly GroupSort[] | undefined; ad?: "c" | "e" | undefined | undefined; colors?: false | undefined | undefined; compare?: true | undefined | undefined; date?: string | undefined | undefined; ... 27 more ...; view?: "day" | ... 6 more ... | undefined; } [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:75]
  └─> dropHiddenSorts(…): readonly GroupSort[] | undefined [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/calendar-select-strip-scope.utilities.ts:14]
     ↳ The sorts left once columns are unselected: Tags, Event count and metrics stay, the rest only with their column; none…
    └─> isSortOfColumn(…): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/calendar-select-strip-scope.utilities.ts:172]
       ↳ Whether a sort needs no column, or the one it orders by is among those offered.
      └─> some(…)(root: EventGroupField): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/calendar-select-strip-scope.utilities.ts:186]
        └─> some(…)(node: GroupNodeOption): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/calendar-select-strip-scope.utilities.ts:187]
```

**45. `search`** — depth 5 · orphan-root

```text
🚀 search(…): CalendarSearch [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:100]
  └─> toFilterSearch(…): CalendarSearch [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.utilities.ts:85]
     ↳ The link after a filter change: the filter, and the group levels whose owned rule it edited or removed.
    └─> syncGroupingFromFilter(…): EventGrouping [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.utilities.ts:58]
       ↳ The grouping after a filter change: owned levels take their rule's tags, or the whole root; unchanged otherwise.
      └─> listOwnedValues(filter: Readonly<EventFilterQuery>): Map<string, string[]> [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.utilities.ts:203]
         ↳ The values of every rule the Group facet owns among a filter's top-level rules, by root field.
        └─> scopeFilter(filter: Readonly<EventFilterQuery>): EventFilterQuery [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-filter/event-query-filter-rules.utilities.ts:32]
           ↳ The menu's rules ANDed in one filter, an OR of several wrapped whole.
```

**46. `search`** — depth 5 · orphan-root

```text
🚀 search(…): CalendarSearch [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:110]
  └─> toGroupSearch(…): CalendarSearch [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.utilities.ts:107]
     ↳ The link after a grouping change: the grouping, none being the default, and the filter with the rules its tags own.
    └─> applyGroupRules(…): EventFilterQuery [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.utilities.ts:27]
       ↳ The filter with a rule per Group-picked tag root: updated, dropped or added; unchanged when nothing changes.
      └─> listGroupPicks(…): Map<string, string[]> [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.utilities.ts:175]
         ↳ The tags each tag root's Group level picks, by root field; no level that picks none or spans every root.
        └─> isPickingLevel(level: Readonly<EventGroupLevel>, known: ReadonlySet<string>): boolean [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.utilities.ts:141]
           ↳ Whether a level picks tags of one tag root the data has.
```

**47. `select`** — depth 5 · orphan-root

```text
🚀 select(…): CalendarSearch [projects/caelundas/caelundas-web/src/hooks/use-calendar-display/use-calendar-display.ts:17]
  └─> readCalendarSearch(search: Readonly<Record<string, unknown>>): CalendarSearch [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/calendar-search.utilities.ts:51]
     ↳ Reads the calendar's own search parameters, leaving out the backdrop's, so a sky change does not re-render the page.
    └─> readDisplaySearch(…): Pick<CalendarSearch, "colors" | "columns" | "fold" | "scale" | "symbols" | "view"> [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/calendar-search.utilities.ts:153]
       ↳ Reads how the calendar looks: its colors, columns, folded strips, timeline scale, symbols and view.
      └─> parseFoldedStrips(value: unknown): FoldableStrip[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/strip-fold-button/strip-fold-button.utilities.ts:63]
         ↳ The strips a link lists as folded, as one comma-separated value or a list, in the strips' order; unknown names are…
        └─> map(…)(name: string): string [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/strip-fold-button/strip-fold-button.utilities.ts:65]
```

**48. `handleKeyDown`** — depth ≥ 5 · orphan-root

```text
🚀 handleKeyDown(event: KeyboardEvent<HTMLDivElement>): void [projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader.tsx:162]
  └─> closeParentOnLeft(…): void [projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader.utilities.ts:10]
     ↳ Left closes an open row, else moves to and closes its parent; a closed top-level row is left alone. Captured first.
    └─> findLeftTarget(…): { parent: string; steps: number; } | undefined [projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader.utilities.ts:178]
       ↳ What Left does on a row: close it when open, else its parent and the rows up; none at the top.
      └─> listDrawnRows(…): { branch: boolean; parent: string | undefined; value: string; }[] [projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader.utilities.ts:427]
         ↳ The tree's drawn rows, each with its parent and whether rows lie beneath; open branches only.
        └─> map(…)(…): { node: CascaderNode<unknown>; parent: undefined; } [projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader.utilities.ts:437]
```

**49. `constellation`** — depth ≥ 5 · orphan-root

```text
🚀 constellation(): void [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-display-menu/calendar-display-menu.utilities.ts:60]
  └─> applySkyLeaf(…): void [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-display-menu/calendar-display-sky.utilities.ts:43]
     ↳ Writes a pick from the Sky's options: one figure shown or hidden, one setting set, or the sky put back to its default.
    └─> toggleFigure(…): string[] [projects/caelundas/caelundas-web/src/hooks/use-night-sky/hooks/use-night-sky-controls/night-sky-controls.utilities.ts:73]
       ↳ Shows or hides one constellation's figure among those chosen, renaming the choice tersely: `all`, the zodiac plus…
      └─> listShownFigures(…): Set<string> [projects/caelundas/caelundas-web/src/hooks/use-night-sky/hooks/use-night-sky-controls/night-sky-controls.utilities.ts:16]
         ↳ The names of the constellations a choice of figures draws.
        └─> normalizeConstellationName(name: string): string [projects/caelundas/caelundas-web/src/hooks/use-night-sky/use-night-sky.utilities.ts:88]
           ↳ A constellation's name as a link writes it: lower case, with spaces and hyphens as underscores, so `Ursa Major` is…
```

**50. `setting`** — depth ≥ 5 · orphan-root

```text
🚀 setting(): void [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-display-menu/calendar-display-menu.utilities.ts:72]
  └─> applySkyLeaf(…): void [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-display-menu/calendar-display-sky.utilities.ts:43]
     ↳ Writes a pick from the Sky's options: one figure shown or hidden, one setting set, or the sky put back to its default.
    └─> toggleFigure(…): string[] [projects/caelundas/caelundas-web/src/hooks/use-night-sky/hooks/use-night-sky-controls/night-sky-controls.utilities.ts:73]
       ↳ Shows or hides one constellation's figure among those chosen, renaming the choice tersely: `all`, the zodiac plus…
      └─> listShownFigures(…): Set<string> [projects/caelundas/caelundas-web/src/hooks/use-night-sky/hooks/use-night-sky-controls/night-sky-controls.utilities.ts:16]
         ↳ The names of the constellations a choice of figures draws.
        └─> normalizeConstellationName(name: string): string [projects/caelundas/caelundas-web/src/hooks/use-night-sky/use-night-sky.utilities.ts:88]
           ↳ A constellation's name as a link writes it: lower case, with spaces and hyphens as underscores, so `Ursa Major` is…
```

**51. `sky`** — depth ≥ 5 · orphan-root

```text
🚀 sky(): void [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-display-menu/calendar-display-menu.utilities.ts:75]
  └─> applySkyLeaf(…): void [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-display-menu/calendar-display-sky.utilities.ts:43]
     ↳ Writes a pick from the Sky's options: one figure shown or hidden, one setting set, or the sky put back to its default.
    └─> toggleFigure(…): string[] [projects/caelundas/caelundas-web/src/hooks/use-night-sky/hooks/use-night-sky-controls/night-sky-controls.utilities.ts:73]
       ↳ Shows or hides one constellation's figure among those chosen, renaming the choice tersely: `all`, the zodiac plus…
      └─> listShownFigures(…): Set<string> [projects/caelundas/caelundas-web/src/hooks/use-night-sky/hooks/use-night-sky-controls/night-sky-controls.utilities.ts:16]
         ↳ The names of the constellations a choice of figures draws.
        └─> normalizeConstellationName(name: string): string [projects/caelundas/caelundas-web/src/hooks/use-night-sky/use-night-sky.utilities.ts:88]
           ↳ A constellation's name as a link writes it: lower case, with spaces and hyphens as underscores, so `Ursa Major` is…
```

**52. `DatePickerPeriods`** — depth 5 · orphan-root

```text
🚀 DatePickerPeriods(properties: Readonly<DatePickerPeriodsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/components/date-picker-periods/date-picker-periods.tsx:36]
   ↳ Renders a grid of months, quarters, half-years or years, with arrows between years; a cell picks its span.
  └─> listPeriodCells(mode: GridMode, cursor: number): PeriodCell[] [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:192]
     ↳ The cells of the month, quarter, half-year or year grid at a cursor: the year, or the first year of twelve.
    └─> getPeriod(mode: DatePickerMode, day: string, offset?: number): DateRangeValue [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:119]
       ↳ The span of a mode that holds a day, moved a number of spans along.
      └─> getMonthSpan(day: string, months: number, offset: number): DateRangeValue [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:335]
         ↳ The days from the first of a span's months to the day before the month after the last.
        └─> toDay(instant: number): string [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:354]
           ↳ A UTC instant as its `YYYY-MM-DD` day.
```

**53. `DatePickerWeeks`** — depth 5 · orphan-root

```text
🚀 DatePickerWeeks(properties: Readonly<DatePickerWeeksProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/components/date-picker-weeks/date-picker-weeks.tsx:33]
   ↳ Renders a chip for each week touching a month, such as Nov 22 – 28, with arrows between months; a chip picks its week.
  └─> listWeekCells(cursor: string): PeriodCell[] [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:221]
     ↳ The weeks, Sunday to Saturday, that touch the month a cursor opens: one chip each.
    └─> getPeriod(mode: DatePickerMode, day: string, offset?: number): DateRangeValue [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:119]
       ↳ The span of a mode that holds a day, moved a number of spans along.
      └─> getMonthSpan(day: string, months: number, offset: number): DateRangeValue [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:335]
         ↳ The days from the first of a span's months to the day before the month after the last.
        └─> toDay(instant: number): string [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:354]
           ↳ A UTC instant as its `YYYY-MM-DD` day.
```

**54. `anonymous`** — depth ≥ 5 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/components/date-picker-weeks/date-picker-weeks.tsx:59]
  └─> shiftMonthCursor(cursor: string, direction: -1 | 1): string [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:260]
     ↳ Where the arrows move the week grid's cursor: a month.
    └─> getPeriod(mode: DatePickerMode, day: string, offset?: number): DateRangeValue [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:119]
       ↳ The span of a mode that holds a day, moved a number of spans along.
      └─> getMonthSpan(day: string, months: number, offset: number): DateRangeValue [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:335]
         ↳ The days from the first of a span's months to the day before the month after the last.
        └─> toDay(instant: number): string [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:354]
           ↳ A UTC instant as its `YYYY-MM-DD` day.
```

**55. `anonymous`** — depth ≥ 5 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/components/date-picker-weeks/date-picker-weeks.tsx:70]
  └─> shiftMonthCursor(cursor: string, direction: -1 | 1): string [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:260]
     ↳ Where the arrows move the week grid's cursor: a month.
    └─> getPeriod(mode: DatePickerMode, day: string, offset?: number): DateRangeValue [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:119]
       ↳ The span of a mode that holds a day, moved a number of spans along.
      └─> getMonthSpan(day: string, months: number, offset: number): DateRangeValue [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:335]
         ↳ The days from the first of a span's months to the day before the month after the last.
        └─> toDay(instant: number): string [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:354]
           ↳ A UTC instant as its `YYYY-MM-DD` day.
```

**56. `reduceTableGroups`** — depth 5 · orphan-root

```text
🚀 reduceTableGroups(state: TableGroupsState, action: TableGroupsAction): TableGroupsState [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.utilities.ts:48]
   ↳ The shared state after a change, the same state when nothing changes, so nothing draws again.
  └─> reduceGroupActions(…): TableGroupsState [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.utilities.ts:109]
     ↳ The state after a change to which groups are open, or to which groups there are.
    └─> setLevelsExpanded(…): TableGroupsState [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.utilities.ts:275]
       ↳ The state after the groups at some levels are all closed or all opened, the other levels left as they are.
      └─> keepPickedGroups(…): readonly PickedGroup[] [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.utilities.ts:92]
         ↳ The groups opened by name that are still open, with one more when it is open.
        └─> filter(…)(group: PickedGroup): boolean [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.utilities.ts:98]
```

**57. `anonymous`** — depth ≥ 5 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts.tsx:81]
  └─> cycleMetricSort(…): GroupSort[] | undefined [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts.utilities.ts:135]
     ↳ The sorts after a click on a metric's sort button: appended ascending, then descending, then removed.
    └─> findMetricSortDirection(…): "asc" | "desc" | undefined [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts.utilities.ts:188]
       ↳ The way a metric's sort orders the groups; none when no sort is by it.
      └─> find(…)(sort: GroupSort): boolean [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts.utilities.ts:192]
        └─> isMetricSort(sort: GroupSort, metric: string): boolean [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts.utilities.ts:295]
           ↳ Whether a sort orders the groups by a metric.
```

**58. `compare`** — depth 5 · orphan-root

```text
🚀 compare(left: EventGroupNode, right: EventGroupNode): number [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.utilities.ts:83]
  └─> compareBy(…): number [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.utilities.ts:150]
     ↳ How two groups order under one sort.
    └─> measureGroup(key: GroupSortKey, node: EventGroupNode): number [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-sort.utilities.ts:47]
       ↳ A group's number for a sort key: its event count, first start or end, or total duration.
      └─> measureSpan(key: GroupSortKey, events: readonly CalendarEventRecord[]): number [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-sort.utilities.ts:179]
         ↳ The number a group's events give for a key of their spans: their total duration, or when the first ends; else nothing.
        └─> reduce(…)(sum: number, event: CalendarEventRecord): number [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-sort.utilities.ts:184]
```

**59. `TableEventRow`** — depth 5 · orphan-root

```text
🚀 TableEventRow(properties: Readonly<TableEventRowProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-event-row/table-event-row.tsx:32]
   ↳ Renders an event as a table row, a cell for each column, the first indented beneath its groups.
  └─> map(…)(column: TableColumn, index: number): React.JSX.Element [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-event-row/table-event-row.tsx:53]
    └─> getCellText(record: CalendarEventRecord, column: TableColumn, timeZone: string): string [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/calendar-table.utilities.ts:102]
       ↳ What a column's cell shows for an event: its name, a time, or the tags it has beneath the column's tag.
      └─> getTagCellText(record: CalendarEventRecord, prefix: string): string [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/calendar-table.utilities.ts:428]
         ↳ The names of the tags an event has at or beneath a path, a tag beneath it by its path past the prefix.
        └─> getTagCellEntries(record: CalendarEventRecord, prefix: string): TagCellEntry[] [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/calendar-table.utilities.ts:183]
           ↳ The tags an event has beneath a path, each once, with their ids and paths past it.
```

**60. `syncScroll`** — depth 5 · orphan-root

```text
🚀 syncScroll(event: UIEvent<HTMLDivElement>): void [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/calendar-table.tsx:125]
  └─> clipUnderStickyStack(container: HTMLElement | null): void [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/table-sticky.utilities.ts:14]
     ↳ Applies the plan to a scroll container's rows: each clipped, pushed, and its divider hidden.
    └─> planStickyRows(rows: readonly StickyRow[], containerTop: number): StickyPlan[] [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/table-sticky.utilities.ts:52]
       ↳ How each row shows under the sticky stack: pushed out, cut away, or whole, covered dividers hidden.
      └─> getBoundaries(rows: readonly StickyRow[]): number[] [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/table-sticky.utilities.ts:77]
         ↳ Where each group's section ends: the top of the next group no deeper than it, or none.
        └─> map(…)(): number [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/table-sticky.utilities.ts:79]
```

**61. `EventQuerySubmenu`** — depth 5 · orphan-root

```text
🚀 EventQuerySubmenu(properties: Readonly<EventQuerySubmenuProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-submenu/event-query-submenu.tsx:43]
   ↳ Renders one submenu of the event menu, its tags then its timings; with nothing to offer it renders nothing.
  └─> map(…)(…): React.JSX.Element [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-submenu/event-query-submenu.tsx:122]
    └─> map(…)(…): ReactElement<unknown, string | React.JSXElementConstructor<any>> [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-submenu/event-query-submenu.tsx:126]
      └─> renderItem(item: EventQueryItem): ReactElement [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-submenu/event-query-submenu.tsx:57]
        └─> toCountText(picked: number, total: number): string | undefined [projects/caelundas/caelundas-web/src/components/calendar-query/branch-split-button/branch-split-button.utilities.ts:26]
           ↳ The count chip's text: the leaves picked beneath a parent over all of them, or nothing when none is.
```

**62. `anonymous`** — depth ≥ 5 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-group/event-query-group.utilities.ts:41]
  └─> toGroupingChange(…): EventGroupLevel[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/calendar-group-strip.utilities.ts:218]
     ↳ The grouping a list click means: the levels ticked, none, the default, when they are every tag root and nothing else.
    └─> toGrouping(…): EventGroupLevel[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/calendar-group-strip.utilities.ts:206]
       ↳ The grouping the ticked values mean: kept levels keep their place, new ones follow, senseless ones drop, up to the…
      └─> resolveEventGrouping(grouping: EventGrouping, fields: readonly EventGroupField[]): EventGroupLevel[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.utilities.ts:140]
         ↳ Keeps the levels that make sense: a field the data has, repeating only straight after itself one tag deeper.
        └─> find(…)(candidate: EventGroupField): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.utilities.ts:147]
```

**63. `anonymous`** — depth ≥ 5 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-sort/event-query-sort.utilities.ts:44]
  └─> toSorts(…): GroupSort[] | undefined [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:388]
     ↳ The sorts after a list click: sorts still ticked keep their place and direction, newly ticked ones follow, ascending;…
    └─> parseSortToken(token: string): GroupSort | undefined [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:431]
       ↳ The sort a ticked value names, ascending, or nothing for a stale value.
      └─> parseMetrics(value: unknown): string[] | undefined [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/calendar-metrics.utilities.ts:168]
         ↳ Reads a link's metrics, a slug or a list: old names become slugs; non-slugs and repeats are dropped.
        └─> toMetricSlug(value: unknown): string | undefined [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/calendar-metrics.utilities.ts:202]
           ↳ A metric's slug as a link wrote it: a slug, or an old name taken for its slug; nothing for anything else.
```

**64. `CalendarGroupList`** — depth 5 · orphan-root

```text
🚀 CalendarGroupList(properties: Readonly<CalendarGroupListProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-group-chip/components/calendar-group-list/calendar-group-list.tsx:40]
   ↳ Lists a group's events as outlined pills that fill in and wrap, every one of them.
  └─> map(…)(event: CalendarEventRecord): React.JSX.Element [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-group-chip/components/calendar-group-list/calendar-group-list.tsx:67]
    └─> describeEvent(event: CalendarEventRecord): string [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-format/calendar-format.utilities.ts:15]
       ↳ Spells out an event's tag paths and its duration, for the screen readers an event's short label leaves them out for.
      └─> formatDuration(minutes: number): string [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-format/calendar-format.utilities.ts:51]
         ↳ Names a duration in days, hours and minutes, skipping zero units; "Instant" for no duration.
        └─> map(…)([count, unit]: [number, DurationUnit]): string [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-format/calendar-format.utilities.ts:64]
```

**65. `CalendarAllDayIcons`** — depth ≥ 5 · orphan-root

```text
🚀 CalendarAllDayIcons(properties: Readonly<CalendarAllDayIconsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-all-day/calendar-all-day-icons.tsx:40]
   ↳ Draws a day's groups as icon chips that fit, plus a "+N" popover for the rest.
  └─> useFittingCount(reference: ReferenceObject<HTMLElement | null>, itemCount: number): number [projects/caelundas/caelundas-web/src/hooks/use-calendar-grid-renderers/hooks/use-fitting-count/use-fitting-count.ts:16]
     ↳ Counts the `data-fit-item` chips of a row that fit its width before a "+N" button.
    └─> useLayoutEffect(…)(): () => void [projects/caelundas/caelundas-web/src/hooks/use-calendar-grid-renderers/hooks/use-fitting-count/use-fitting-count.ts:28]
      └─> measure(): void [projects/caelundas/caelundas-web/src/hooks/use-calendar-grid-renderers/hooks/use-fitting-count/use-fitting-count.ts:30]
        └─> getFittingCount(…): number [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-all-day/calendar-all-day.utilities.ts:43]
           ↳ How many chips fit the row's width: all, or as many as leave room for "+N".
```

**66. `CalendarOverflowList`** — depth 5 · orphan-root

```text
🚀 CalendarOverflowList(properties: Readonly<CalendarOverflowListProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-events/calendar-overflow-list/calendar-overflow-list.tsx:36]
   ↳ Renders a month cell's "+N more" day as a list drawing only the rows on screen.
  └─> useMemo(…)(): { ongoing: boolean; record: CalendarEventRecord; }[] [projects/caelundas/caelundas-web/src/components/calendar-events/calendar-overflow-list/calendar-overflow-list.tsx:45]
    └─> listDayEvents(…): { ongoing: boolean; record: CalendarEventRecord; }[] [projects/caelundas/caelundas-web/src/components/calendar-events/calendar-overflow-list/calendar-overflow-list.utilities.ts:34]
       ↳ The day's events by start then name, each once; one begun earlier is marked ongoing.
      └─> getDayRange(from: string, timeZone: string, dayCount?: number): DayRange [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/calendar-table.utilities.ts:160]
         ↳ The range of days from the day it opens on.
        └─> addCalendarDays(day: string, count: number): string [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities.ts:26]
           ↳ The calendar day a number of days after a `YYYY-MM-DD` one, or before it for a negative number.
```

**67. `applyValues`** — depth ≥ 5 · orphan-root

```text
🚀 applyValues(next: string[]): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/calendar-group-strip-replace/calendar-group-strip-replace.utilities.ts:52]
  └─> toGroupingChange(…): EventGroupLevel[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/calendar-group-strip.utilities.ts:218]
     ↳ The grouping a list click means: the levels ticked, none, the default, when they are every tag root and nothing else.
    └─> toGrouping(…): EventGroupLevel[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/calendar-group-strip.utilities.ts:206]
       ↳ The grouping the ticked values mean: kept levels keep their place, new ones follow, senseless ones drop, up to the…
      └─> resolveEventGrouping(grouping: EventGrouping, fields: readonly EventGroupField[]): EventGroupLevel[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.utilities.ts:140]
         ↳ Keeps the levels that make sense: a field the data has, repeating only straight after itself one tag deeper.
        └─> find(…)(candidate: EventGroupField): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.utilities.ts:147]
```

**68. `CalendarSelectStrip`** — depth 5 · orphan-root

```text
🚀 CalendarSelectStrip(properties: Readonly<CalendarSelectStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/calendar-select-strip.tsx:44]
   ↳ Renders the Select button, opening a searchable list of columns to show in the table, with one chip per column and its…
  └─> useMemo(…)(): CascaderNode<unknown>[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/calendar-select-strip.tsx:58]
    └─> createColumnItems(fields: readonly EventGroupField[]): CascaderNode[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/calendar-select-strip.utilities.ts:20]
       ↳ The nested choices: an event's name and times, then each tag root with its tags that have tags beneath them.
      └─> createGroupItems(…): CascaderNode<unknown>[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/calendar-group-strip.utilities.ts:96]
         ↳ The nested choices: a Tag row of each tag root with its offered tags, and the Start and End rows of derived periods.
        └─> listOfferedValues(values: readonly EventFacetValue[], flag?: TagMenuFlag): OfferedValue[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/event-filter-model/event-filter-fields.utilities.ts:144]
           ↳ The tags a menu lists: those its flag offers, and a folder for each other with one offered beneath.
```

**69. `anonymous`** — depth ≥ 5 · orphan-root

```text
🚀 anonymous(next: string[]): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.tsx:138]
  └─> toSorts(…): GroupSort[] | undefined [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:388]
     ↳ The sorts after a list click: sorts still ticked keep their place and direction, newly ticked ones follow, ascending;…
    └─> parseSortToken(token: string): GroupSort | undefined [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:431]
       ↳ The sort a ticked value names, ascending, or nothing for a stale value.
      └─> parseMetrics(value: unknown): string[] | undefined [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/calendar-metrics.utilities.ts:168]
         ↳ Reads a link's metrics, a slug or a list: old names become slugs; non-slugs and repeats are dropped.
        └─> toMetricSlug(value: unknown): string | undefined [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/calendar-metrics.utilities.ts:202]
           ↳ A metric's slug as a link wrote it: a slug, or an old name taken for its slug; nothing for anything else.
```

**70. `onPick`** — depth ≥ 5 · orphan-root

```text
🚀 onPick(picked: string): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.tsx:174]
  └─> replaceSortAt(sorts: readonly GroupSort[], index: number, picked: string): GroupSort[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:362]
     ↳ The sorts after the one at an index is replaced by a picked value, keeping its place and direction.
    └─> parseSortToken(token: string): GroupSort | undefined [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:431]
       ↳ The sort a ticked value names, ascending, or nothing for a stale value.
      └─> parseMetrics(value: unknown): string[] | undefined [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/calendar-metrics.utilities.ts:168]
         ↳ Reads a link's metrics, a slug or a list: old names become slugs; non-slugs and repeats are dropped.
        └─> toMetricSlug(value: unknown): string | undefined [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/calendar-metrics.utilities.ts:202]
           ↳ A metric's slug as a link wrote it: a slug, or an old name taken for its slug; nothing for anything else.
```

**71. `settle`** — depth ≥ 4 · orphan-root

```text
🚀 settle(next: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader.utilities.ts:89]
  └─> settleFullBranches(…): string[] [projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader.utilities.ts:292]
     ↳ The values to keep after a change: full branches go back out, and a cleared one takes its rows.
    └─> listPostOrder(items: readonly CascaderNode[]): CascaderNode[] [projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader.utilities.ts:232]
       ↳ Every node of the trees, each after the nodes beneath it.
      └─> map(…)(…): { node: CascaderNode<unknown>; visited: boolean; } [projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader.utilities.ts:234]
```

**72. `onToggle`** — depth ≥ 4 · orphan-root

```text
🚀 onToggle(): void [projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader-split.utilities.ts:136]
  └─> toggleSplit(leaves: readonly string[], value: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader-split.utilities.ts:90]
     ↳ The picks after a split button: all leaves picked, or cleared when already so; the branch's own pick stays.
    └─> isSplitFull(leaves: readonly string[], value: readonly string[]): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader-split.utilities.ts:54]
       ↳ Whether every leaf beneath a branch is picked; a branch with none is never.
      └─> every(…)(leaf: string): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader-split.utilities.ts:58]
```

**73. `onToggle`** — depth ≥ 4 · orphan-root

```text
🚀 onToggle(): void [projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader-parent.utilities.ts:124]
  └─> toggleSplit(leaves: readonly string[], value: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader-split.utilities.ts:90]
     ↳ The picks after a split button: all leaves picked, or cleared when already so; the branch's own pick stays.
    └─> isSplitFull(leaves: readonly string[], value: readonly string[]): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader-split.utilities.ts:54]
       ↳ Whether every leaf beneath a branch is picked; a branch with none is never.
      └─> every(…)(leaf: string): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader-split.utilities.ts:58]
```

**74. `handleValueChange`** — depth ≥ 4 · orphan-root

```text
🚀 handleValueChange(next: string[]): void [projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader-press.utilities.ts:44]
  └─> keepParentPicks(…): string[] [projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader-press.utilities.ts:57]
     ↳ The picks with each earlier pick of a parent put back: a parent's own box is the only way to change it.
    └─> filter(…)(value: string): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader-press.utilities.ts:63]
      └─> findCascaderItem(items: readonly CascaderNode[], value: string): CascaderNode | undefined [projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader.utilities.ts:131]
         ↳ The row of a value, searched through every branch, or nothing.
```

**75. `anonymous`** — depth ≥ 4 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:145]
  └─> getPeriod(mode: DatePickerMode, day: string, offset?: number): DateRangeValue [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:119]
     ↳ The span of a mode that holds a day, moved a number of spans along.
    └─> getMonthSpan(day: string, months: number, offset: number): DateRangeValue [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:335]
       ↳ The days from the first of a span's months to the day before the month after the last.
      └─> toDay(instant: number): string [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:354]
         ↳ A UTC instant as its `YYYY-MM-DD` day.
```

**76. `compare`** — depth 4 · orphan-root

```text
🚀 compare(left: MetricGroup, right: MetricGroup): number [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/components/calendar-metrics-tree/calendar-metrics-tree.utilities.ts:119]
  └─> compareMetricGroups(sort: GroupSort, pair: readonly [MetricGroup, MetricGroup]): number [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/components/calendar-metrics-tree/calendar-metrics-tree.utilities.ts:149]
     ↳ How two groups order under one sort: by tag rank, name, or a metric's value, a missing value counting as zero.
    └─> readValue(group: MetricGroup, metric: string): number [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/components/calendar-metrics-tree/calendar-metrics-tree.utilities.ts:171]
       ↳ A group's number for a metric, zero when it has none.
      └─> findMetricValue(values: readonly MetricValue[], slug: string): MetricValue | undefined [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/calendar-metrics.utilities.ts:34]
         ↳ One metric's value among a group's or the total's, or nothing when it was not asked for.
```

**77. `ChartBarTooltip`** — depth 4 · orphan-root

```text
🚀 ChartBarTooltip(properties: Readonly<ChartBarTooltipProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/components/chart-bar-tooltip/chart-bar-tooltip.tsx:30]
   ↳ Renders the hovered group's label and change, then the first pieces of its bar with their values and shares, and the…
  └─> isMonochrome(bars: readonly ChartBar[]): boolean [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts.utilities.ts:223]
     ↳ Whether no bar nor piece has a color, as when colors are off, so they are drawn black with white borders.
    └─> every(…)(bar: ChartBar): boolean [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts.utilities.ts:225]
      └─> every(…)(segment: ChartSegment): boolean [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts.utilities.ts:227]
```

**78. `ChartPlot`** — depth 4 · orphan-root

```text
🚀 ChartPlot(properties: Readonly<ChartPlotProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/components/chart-plot/chart-plot.tsx:54]
   ↳ Renders a column for each group, stacked by its subgroups where the metric adds up, with the previous period's beside…
  └─> buildChartAxis(metric: Readonly<MetricDescriptor>, maximum: number): ChartAxis [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts-axis.utilities.ts:21]
     ↳ A value axis: a share's whole; for a duration, whole ticks in the unit its biggest value calls for; else to the biggest…
    └─> pickDurationUnit(minutes: number): DurationUnit [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts-axis.utilities.ts:87]
       ↳ The largest unit the value holds at least twice over, else the smallest.
      └─> findLast(…)(unit: DurationUnit): boolean [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts-axis.utilities.ts:89]
```

**79. `format`** — depth 4 · orphan-root

```text
🚀 format(metric: MetricDescriptor, value: null | number): string [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts.tsx:64]
  └─> formatMetricValueCompact(…): string [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/components/calendar-metrics-compact/calendar-metrics-compact.utilities.ts:12]
     ↳ A metric's number in little room: durations as abbreviated spans of three units, anything else as formatMetricValue…
    └─> formatMetricValue(…): string [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/calendar-metrics.utilities.ts:82]
       ↳ A metric's number as text, by its unit: separated counts, a span of time, a percent, or a date and time in the zone.
      └─> formatDurationSpan(minutes: number, options?: Readonly<DurationSpanOptions>): string [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/components/calendar-metrics-span/calendar-metrics-span.utilities.ts:18]
         ↳ A duration in minutes as its units, largest first, to the minute: `8 years, 11 months`; under a day, `3 h 20 min`.
```

**80. `TotalsChange`** — depth 4 · orphan-root

```text
🚀 TotalsChange(properties: Readonly<TotalsChangeProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-totals/components/totals-change/totals-change.tsx:31]
   ↳ Renders how a metric moved against the previous period: an arrow, the signed percent, and the previous value; nothing…
  └─> formatMetricChange(…): MetricChange [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/calendar-metrics.utilities.ts:50]
     ↳ How a metric moved from the previous period: the change in its units, its percent, and its direction; nothing without a…
    └─> formatDelta(metric: Readonly<MetricDescriptor>, amount: number): string [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/calendar-metrics.utilities.ts:229]
       ↳ A change in a metric's units, without its sign.
      └─> formatDurationSpan(minutes: number, options?: Readonly<DurationSpanOptions>): string [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/components/calendar-metrics-span/calendar-metrics-span.utilities.ts:18]
         ↳ A duration in minutes as its units, largest first, to the minute: `8 years, 11 months`; under a day, `3 h 20 min`.
```

**81. `TotalsSubtotal`** — depth 4 · orphan-root

```text
🚀 TotalsSubtotal(properties: Readonly<TotalsSubtotalProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-totals/components/totals-subtotal/totals-subtotal.tsx:43]
   ↳ Renders a group as a nested card: swatch, name, compact value, share and change; a button when it has subgroups.
  └─> formatMetricValueCompact(…): string [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/components/calendar-metrics-compact/calendar-metrics-compact.utilities.ts:12]
     ↳ A metric's number in little room: durations as abbreviated spans of three units, anything else as formatMetricValue…
    └─> formatMetricValue(…): string [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/calendar-metrics.utilities.ts:82]
       ↳ A metric's number as text, by its unit: separated counts, a span of time, a percent, or a date and time in the zone.
      └─> formatDurationSpan(minutes: number, options?: Readonly<DurationSpanOptions>): string [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/components/calendar-metrics-span/calendar-metrics-span.utilities.ts:18]
         ↳ A duration in minutes as its units, largest first, to the minute: `8 years, 11 months`; under a day, `3 h 20 min`.
```

**82. `anonymous`** — depth ≥ 4 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.utilities.ts:154]
  └─> clearColumnSort(sort: readonly GroupSort[], column: TableColumn): GroupSort[] | undefined [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.utilities.ts:16]
     ↳ The sorts without the column's, or nothing when none are left.
    └─> filter(…)(entry: GroupSort): boolean [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.utilities.ts:24]
      └─> isSameTarget(sort: GroupSort, target: SortTarget): boolean [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.utilities.ts:166]
         ↳ Whether a sort orders by the target.
```

**83. `onSort`** — depth ≥ 4 · orphan-root

```text
🚀 onSort(direction: "asc" | "desc"): void [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.utilities.ts:157]
  └─> setColumnSort(…): GroupSort[] [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.utilities.ts:83]
     ↳ The sorts with the column's put first in a direction, replacing its earlier entry.
    └─> filter(…)(entry: GroupSort): boolean [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.utilities.ts:96]
      └─> isSameTarget(sort: GroupSort, target: SortTarget): boolean [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.utilities.ts:166]
         ↳ Whether a sort orders by the target.
```

**84. `onSelect`** — depth ≥ 4 · orphan-root

```text
🚀 onSelect(): void [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-filter/event-query-filter.utilities.ts:50]
  └─> togglePick(…): EventFilterQuery [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-filter/event-query-filter-rules.utilities.ts:48]
     ↳ The filter with a pick added, or removed when on: values join the field's rule.
    └─> findTarget(…): EventFilterRule | undefined [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-filter/event-query-filter-rules.utilities.ts:114]
       ↳ The rule the pick joins: the field's, if its operator is the pick's or the pick holds one value.
      └─> findRule(…): EventFilterRule | undefined [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-filter/event-query-filter-rules.utilities.ts:94]
         ↳ The top-level rule on a field, if there is one that is not negated.
```

**85. `onSelect`** — depth ≥ 4 · orphan-root

```text
🚀 onSelect(): void [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-filter/event-query-filter.utilities.ts:67]
  └─> togglePick(…): EventFilterQuery [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-filter/event-query-filter-rules.utilities.ts:48]
     ↳ The filter with a pick added, or removed when on: values join the field's rule.
    └─> findTarget(…): EventFilterRule | undefined [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-filter/event-query-filter-rules.utilities.ts:114]
       ↳ The rule the pick joins: the field's, if its operator is the pick's or the pick holds one value.
      └─> findRule(…): EventFilterRule | undefined [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-filter/event-query-filter-rules.utilities.ts:94]
         ↳ The top-level rule on a field, if there is one that is not negated.
```

**86. `CalendarEventCard`** — depth 4 · orphan-root

```text
🚀 CalendarEventCard(properties: Readonly<CalendarEventCardProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-events/calendar-event-card/calendar-event-card.tsx:26]
   ↳ Renders an event's hover card: its symbols, English name, when it is, and tags as pills, laid out by the card it sits…
  └─> formatEventWhen(event: CalendarEventRecord): string [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-format/calendar-format.utilities.ts:131]
     ↳ Writes when an event is in its own zone: an instant's day and time, or its span and duration.
    └─> formatEventSpan(start: Date, end: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-format/calendar-format.utilities.ts:85]
       ↳ Writes an event's start and end in a zone, adding years when it crosses one.
      └─> readYear(date: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-format/calendar-format.utilities.ts:142]
         ↳ Reads the calendar year of an instant in a zone.
```

**87. `measure`** — depth ≥ 4 · orphan-root

```text
🚀 measure(): void [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/calendar-timeline.utilities.ts:167]
  └─> getVisibleTimelineRows(…): ReadonlySet<string> | null [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/components/timeline-window/calendar-timeline-window.utilities.ts:18]
     ↳ Ids of rows on screen plus a few beyond each edge; `null` until laid out, when every row counts as visible.
    └─> getVirtualWindow(input: VirtualWindowInput): VirtualWindow [projects/caelundas/caelundas-web/src/components/calendar-display/virtual-list/calendar-virtual-window.utilities.ts:25]
       ↳ Picks the rows shown for a scroll position, plus overscan on each side, found by binary search over the offsets.
      └─> findFirstRowEndingAfter(offsets: readonly number[], pixel: number): number [projects/caelundas/caelundas-web/src/components/calendar-display/virtual-list/calendar-virtual-window.utilities.ts:54]
         ↳ The first row whose bottom edge lies below a pixel, or the row count when none does.
```

**88. `handleQueryChange`** — depth ≥ 4 · orphan-root

```text
🚀 handleQueryChange(next: EventFilterQuery): void [projects/caelundas/caelundas-web/src/hooks/use-filter-query/use-filter-query.ts:41]
  └─> toEventFilterInput(node: EventFilterNode | undefined): EventFilterGroupInput | null [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/event-filter-model/event-filter-input.utilities.ts:16]
     ↳ Writes the filter tree as the API's filter input, leaving out unfinished rules and empty groups; an empty tree answers…
    └─> toRuleInput(rule: EventFilterRule): EventFilterRuleInput | null [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/event-filter-model/event-filter-input.utilities.ts:81]
       ↳ Writes one rule, or answers `null` while it is not finished: a range needs both its ends.
      └─> toRuleValues(value: EventFilterValue | undefined): string[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/event-filter-model/event-filter-input.utilities.ts:105]
         ↳ Writes the values a rule holds as text, dropping the empty ones.
```

**89. `anonymous`** — depth ≥ 4 · orphan-root

```text
🚀 anonymous(next: string[]): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-cascader/filter-cascader.tsx:101]
  └─> toFilterValue(fields: readonly EventFilterField[], query: EventFilterQuery): string[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-cascader/filter-cascader.utilities.ts:123]
     ↳ What to tick for a filter: each value its rules pick, every row of a tag under several parents.
    └─> listPickFields(fields: readonly EventFilterField[]): EventFilterField[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-cascader/filter-cascader.utilities.ts:147]
       ↳ The fields a list can filter by: those that pick among a set of values.
      └─> filter(…)(field: EventFilterField): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-cascader/filter-cascader.utilities.ts:151]
```

**90. `FilterFieldName`** — depth 4 · orphan-root

```text
🚀 FilterFieldName(properties: Readonly<FilterFieldNameProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-field-chip/filter-field-name.tsx:40]
   ↳ Renders a rule's field name as a button listing fields; the date range's name is plain.
  └─> useMemo(…)(): CascaderNode<unknown>[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-field-chip/filter-field-name.tsx:51]
    └─> createFieldItems(fields: readonly EventFilterField[]): CascaderNode[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-field-chip/filter-field-chip.utilities.ts:18]
       ↳ The fields a chip can switch to, tag roots under a Tag row that only opens, the others beside it.
      └─> createTagParent(roots: CascaderNode[]): CascaderNode [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/calendar-group-strip.utilities.ts:128]
         ↳ The row above the tag roots: the tags as a whole, which picks the default.
```

**91. `onPick`** — depth ≥ 4 · orphan-root

```text
🚀 onPick(next: string[]): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/group-run-chips/group-run-chips.tsx:97]
  └─> replaceGroupRun(…): EventGroupLevel[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/calendar-group-strip-replace/calendar-group-strip-replace.utilities.ts:86]
     ↳ The grouping after a chip's tags are replaced by those ticked: a root keeps one level; the Tags row means none.
    └─> resolveEventGrouping(grouping: EventGrouping, fields: readonly EventGroupField[]): EventGroupLevel[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.utilities.ts:140]
       ↳ Keeps the levels that make sense: a field the data has, repeating only straight after itself one tag deeper.
      └─> find(…)(candidate: EventGroupField): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.utilities.ts:147]
```

**92. `anonymous`** — depth ≥ 4 · orphan-root

```text
🚀 anonymous(next: string[]): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/components/metric-select-strip/metric-select-strip.tsx:154]
  └─> toMetricList(next: readonly string[], previous: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/components/metric-select-strip/metric-select-strip.utilities.ts:12]
     ↳ The metrics after a list click: ticked ones keep their place, newly ticked ones follow; one always stays, so the last…
    └─> parseMetrics(value: unknown): string[] | undefined [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/calendar-metrics.utilities.ts:168]
       ↳ Reads a link's metrics, a slug or a list: old names become slugs; non-slugs and repeats are dropped.
      └─> toMetricSlug(value: unknown): string | undefined [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/calendar-metrics.utilities.ts:202]
         ↳ A metric's slug as a link wrote it: a slug, or an old name taken for its slug; nothing for anything else.
```

**93. `onFold`** — depth ≥ 3 · orphan-root

```text
🚀 onFold(): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/strip-fold-button/strip-fold-button.utilities.ts:41]
  └─> write(next: boolean): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/strip-fold-button/strip-fold-button.utilities.ts:29]
    └─> toFoldSearch(strips: readonly FoldableStrip[]): string | undefined [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/strip-fold-button/strip-fold-button.utilities.ts:86]
       ↳ The link's value for the folded strips; none when none are folded.
```

**94. `onUnfold`** — depth ≥ 3 · orphan-root

```text
🚀 onUnfold(): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/strip-fold-button/strip-fold-button.utilities.ts:44]
  └─> write(next: boolean): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/strip-fold-button/strip-fold-button.utilities.ts:29]
    └─> toFoldSearch(strips: readonly FoldableStrip[]): string | undefined [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/strip-fold-button/strip-fold-button.utilities.ts:86]
       ↳ The link's value for the folded strips; none when none are folded.
```

**95. `TagLead`** — depth 3 · orphan-root

```text
🚀 TagLead(properties: Readonly<TagLeadProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-events/tag-lead/tag-lead.tsx:31]
   ↳ Renders the symbol that leads a name: its glyph or emoji by the calendar's setting, else its icon, else the generic tag…
  └─> getTagLead(icon: string | undefined, label: string): TagLead [projects/caelundas/caelundas-web/src/components/calendar-events/tag-pill-label/tag-pill-label.utilities.ts:57]
     ↳ What leads a name: its symbol, else the icon its name implies, else its icon, else the generic tag icon.
    └─> getTagGlyph(label: string): string | undefined [projects/caelundas/caelundas-web/src/components/calendar-events/tag-pill-label/tag-pill-label.utilities.ts:43]
       ↳ The symbol of a tag by its last two names, else its last, or its body for "Sun Focal"; none when unknown.
```

**96. `renderTagValue`** — depth ≥ 3 · orphan-root

```text
🚀 renderTagValue(context: FilterValueDisplayContext<EventFilterValue>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/event-filter-model/event-filter-fields.utilities.ts:182]
   ↳ What a tag rule's chip shows: one tag with its icon, and a link mark if it has several parents, else a count.
  └─> describeAlsoUnder(item: FilterOption): undefined | { text: string; title: string; } [projects/caelundas/caelundas-web/src/components/calendar-query/filter-tag-editor/filter-tag-editor.utilities.ts:13]
     ↳ A short "also Benefic" and a title of full paths for a tag under several parents; none otherwise.
    └─> readAlsoUnder(item: FilterOption): readonly string[] [projects/caelundas/caelundas-web/src/components/calendar-query/filter-tag-editor/event-filter-tag-tree.utilities.ts:84]
       ↳ Reads the other parents of a tag listed under several, as paths from the root; none for a tag with one.
```

**97. `search`** — depth 3 · orphan-root

```text
🚀 search(…): { ad?: "c" | "e" | undefined; colors?: false | undefined; columns?: readonly string[] | undefined; compare?: true | undefined; date?: string | undefined; days?: number | undefined; ... 27 more ...; view?: CalendarViewName | undefined; } [projects/caelundas/caelundas-web/src/hooks/use-night-sky/hooks/use-night-sky-settings/use-night-sky-settings.ts:34]
  └─> omitOldSkyKeys(search: Partial<CalendarSearch>): Partial<CalendarSearch> [projects/caelundas/caelundas-web/src/hooks/use-night-sky/use-night-sky.utilities.ts:98]
     ↳ A link without the old `sky` spelling of the skyfield keys, so a write leaves only the new.
    └─> filter(…)(…): boolean [projects/caelundas/caelundas-web/src/hooks/use-night-sky/use-night-sky.utilities.ts:103]
```

**98. `onToggle`** — depth ≥ 3 · orphan-root

```text
🚀 onToggle(): void [projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader-parent.utilities.ts:111]
  └─> toggleParentBox(node: CascaderNode, context: Readonly<ParentContext>): string[] [projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader-parent.utilities.ts:53]
     ↳ The picks after a press on a parent's box: the parent itself ticked or cleared; a parent that is no pick changes…
    └─> filter(…)(row: string): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader-parent.utilities.ts:65]
```

**99. `handleValueChange`** — depth ≥ 3 · orphan-root

```text
🚀 handleValueChange(next: string[]): void [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-display-menu/calendar-display-menu.tsx:70]
  └─> findToggledLeaf(previous: readonly string[], next: readonly string[]): string | undefined [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-display-menu/calendar-display-menu.utilities.ts:152]
     ↳ The one choice a click added to or took from what was ticked.
    └─> filter(…)(leaf: string): boolean [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-display-menu/calendar-display-menu.utilities.ts:157]
```

**100. `handleValueChange`** — depth ≥ 3 · orphan-root

```text
🚀 handleValueChange(next: string[]): void [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-layout-menu/calendar-layout-menu.tsx:62]
  └─> findToggledLeaf(previous: readonly string[], next: readonly string[]): string | undefined [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-display-menu/calendar-display-menu.utilities.ts:152]
     ↳ The one choice a click added to or took from what was ticked.
    └─> filter(…)(leaf: string): boolean [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-display-menu/calendar-display-menu.utilities.ts:157]
```

**101. `SkeletonToolbar`** — depth 3 · orphan-root

```text
🚀 SkeletonToolbar(properties: Readonly<SkeletonToolbarProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/components/skeleton-toolbar/skeleton-toolbar.tsx:25]
   ↳ Draws the toolbar's chips, wrapped into the rows it holds: six on a phone, three or four on a tablet or wider by view.
  └─> listKeys(prefix: string, count: number): string[] [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/calendar-skeleton.utilities.ts:15]
     ↳ Names the items of a list that never reorders, so each can be a key.
    └─> from(…)(_: unknown, index: number): string [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/calendar-skeleton.utilities.ts:18]
```

**102. `SkeletonColumns`** — depth 3 · orphan-root

```text
🚀 SkeletonColumns(properties: Readonly<SkeletonColumnsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/components/skeleton-columns/skeleton-columns.tsx:25]
   ↳ Draws a column for each day: its head, an all-day bar, and events down ruled hours, beside a gutter of hour labels.
  └─> listKeys(prefix: string, count: number): string[] [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/calendar-skeleton.utilities.ts:15]
     ↳ Names the items of a list that never reorders, so each can be a key.
    └─> from(…)(_: unknown, index: number): string [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/calendar-skeleton.utilities.ts:18]
```

**103. `SkeletonMonth`** — depth 3 · orphan-root

```text
🚀 SkeletonMonth(properties: Readonly<SkeletonMonthProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/components/skeleton-month/skeleton-month.tsx:23]
   ↳ Draws the month's weekday heads over six weeks of ruled days, each holding event bars and a day number.
  └─> map(…)(…): React.JSX.Element [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/components/skeleton-month/skeleton-month.tsx:53]
    └─> map(…)({ key, width }: { key: string; width: string; }): React.JSX.Element [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/components/skeleton-month/skeleton-month.tsx:59]
```

**104. `DatePickerFooter`** — depth 3 · orphan-root

```text
🚀 DatePickerFooter(properties: Readonly<DatePickerFooterProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/components/date-picker-footer/date-picker-footer.tsx:31]
   ↳ Renders the range as text with its day count, a hint, and a Go to today button.
  └─> countRangeDays(range: DateRangeValue): number [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:38]
     ↳ How many days a range holds, both ends included.
    └─> toUtc(day: string): number [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:361]
       ↳ A `YYYY-MM-DD` day as a UTC midnight.
```

**105. `DatePickerPanel`** — depth 3 · orphan-root

```text
🚀 DatePickerPanel(properties: Readonly<DatePickerPanelProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:48]
   ↳ Renders mode chips over the calendar, week chips or grid of its mode; every pick applies at once.
  └─> useState(…)(): Date [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:64]
    └─> toLocalDate(day: string): Date [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:267]
       ↳ A `YYYY-MM-DD` day as the picker's calendar draws it, at local midnight.
```

**106. `next`** — depth ≥ 3 · orphan-root

```text
🚀 next(): void [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/calendar-table.utilities.ts:55]
  └─> parseCalendarDate(date: string | undefined, today: Date): Date [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities.ts:109]
     ↳ Reads a `YYYY-MM-DD` search parameter as the day the calendar shows, defaulting to today's date where the page is open.
    └─> anchorDay(year: number, monthIndex: number, day: number): Date [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities.ts:123]
       ↳ Anchors a calendar day at noon UTC, which falls on that same day in every zone from UTC-11 to UTC+11.
```

**107. `prev`** — depth ≥ 3 · orphan-root

```text
🚀 prev(): void [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/calendar-table.utilities.ts:60]
  └─> parseCalendarDate(date: string | undefined, today: Date): Date [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities.ts:109]
     ↳ Reads a `YYYY-MM-DD` search parameter as the day the calendar shows, defaulting to today's date where the page is open.
    └─> anchorDay(year: number, monthIndex: number, day: number): Date [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities.ts:123]
       ↳ Anchors a calendar day at noon UTC, which falls on that same day in every zone from UTC-11 to UTC+11.
```

**108. `readConstants`** — depth 3 · orphan-root

```text
🚀 readConstants(…): Promise<{ dataset: EventsDataset | null; defaultFilter: EventFilterQuery | undefined; presets: ResolvedPreset[]; }> [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-loader/calendar-loader.utilities.ts:196]
   ↳ Reads the dataset and the presets, with the default one's filter, which the API resolved against the data.
  └─> describeDataset(): Promise<EventsDataset | null> [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/events-api/events-api.utilities.ts:47]
     ↳ Reads the span and zone of the whole dataset, or nothing when it is empty.
    └─> queryApi(…): Promise<TResult> [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/events-api/events-api.utilities.ts:155]
       ↳ Runs a typed GraphQL operation at `VITE_CAELUNDAS_API_URL`, throwing the first error the API reports.
```

**109. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(_data: unknown, index: number): void [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/components/chart-plot/chart-plot.tsx:137]
  └─> handleClick(index: number, position?: number): void [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/components/chart-plot/chart-plot.tsx:70]
    └─> findChartSegment(bar: ChartBar, position?: number): ChartSegment | undefined [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts.utilities.ts:161]
       ↳ The piece at a position of a bar; none where the bar has fewer.
```

**110. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(_data: unknown, index: number): void [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/components/chart-plot/chart-plot.tsx:157]
  └─> handleClick(index: number, position?: number): void [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/components/chart-plot/chart-plot.tsx:70]
    └─> findChartSegment(bar: ChartBar, position?: number): ChartSegment | undefined [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts.utilities.ts:161]
       ↳ The piece at a position of a bar; none where the bar has fewer.
```

**111. `TotalsGroupList`** — depth 3 · orphan-root

```text
🚀 TotalsGroupList(properties: Readonly<TotalsGroupListProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-totals/components/totals-group-list/totals-group-list.tsx:44]
   ↳ Renders groups as cards that open into their subgroups' cards.
  └─> findGroupValue(group: MetricGroup, metric: string): null | number [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-totals/calendar-totals.utilities.ts:44]
     ↳ A group's value for a metric; none when the group lacks it.
    └─> findMetricValue(values: readonly MetricValue[], slug: string): MetricValue | undefined [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/calendar-metrics.utilities.ts:34]
       ↳ One metric's value among a group's or the total's, or nothing when it was not asked for.
```

**112. `TotalsCard`** — depth 3 · orphan-root

```text
🚀 TotalsCard(properties: Readonly<TotalsCardProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-totals/components/totals-card/totals-card.tsx:39]
   ↳ Renders a metric's total, change and meter, holding a nested card per group's subtotal.
  └─> formatMetricValue(…): string [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/calendar-metrics.utilities.ts:82]
     ↳ A metric's number as text, by its unit: separated counts, a span of time, a percent, or a date and time in the zone.
    └─> formatDurationSpan(minutes: number, options?: Readonly<DurationSpanOptions>): string [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/components/calendar-metrics-span/calendar-metrics-span.utilities.ts:18]
       ↳ A duration in minutes as its units, largest first, to the minute: `8 years, 11 months`; under a day, `3 h 20 min`.
```

**113. `CalendarMetrics`** — depth 3 · orphan-root

```text
🚀 CalendarMetrics(properties: Readonly<CalendarMetricsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/calendar-metrics.tsx:38]
   ↳ Renders the Charts or the Totals, the one the view names, over the same days, filter, grouping and metrics, once the…
  └─> resolveMetrics(…): readonly string[] [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/calendar-metrics.utilities.ts:187]
     ↳ The metrics a layout shows: the link's that the catalog knows, else the layout's defaults; none until the catalog loads.
    └─> isMetricView(view: CalendarViewName | undefined): view is MetricViewName [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-views/calendar-views.utilities.ts:27]
       ↳ Whether a view measures the events, drawing metrics and not the events.
```

**114. `compare`** — depth 3 · orphan-root

```text
🚀 compare(left: CalendarEventRecord, right: CalendarEventRecord): number [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-sort.utilities.ts:89]
  └─> compareEvents(…): number [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-sort.utilities.ts:128]
     ↳ How two events order under a sort: by name, start, end, duration, or the tag they carry beneath a tag.
    └─> compareTagPlaces(…): number [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-sort.utilities.ts:151]
       ↳ How two events order by where the tag they carry falls; none for events with no place read.
```

**115. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.utilities.ts:118]
  └─> moveListItem<Item>(list: readonly Item[], index: number, step: -1 | 1): Item[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/chip-menu/chip-menu.utilities.ts:13]
     ↳ The list with the item at an index moved one place left or right; unchanged when the move would leave it.
    └─> filter(…)(_: Item, position: number): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/chip-menu/chip-menu.utilities.ts:25]
```

**116. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.utilities.ts:124]
  └─> moveListItem<Item>(list: readonly Item[], index: number, step: -1 | 1): Item[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/chip-menu/chip-menu.utilities.ts:13]
     ↳ The list with the item at an index moved one place left or right; unchanged when the move would leave it.
    └─> filter(…)(_: Item, position: number): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/chip-menu/chip-menu.utilities.ts:25]
```

**117. `TableSizer`** — depth 3 · orphan-root

```text
🚀 TableSizer(properties: Readonly<TableSizerProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-sizer/table-sizer.tsx:21]
   ↳ Renders an unseen row that gives a fixed-layout table its column widths, so two tables line up.
  └─> map(…)(column: TableColumn): React.JSX.Element [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-sizer/table-sizer.tsx:44]
    └─> getColumnWidth(column: TableColumn): string [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/calendar-table.utilities.ts:132]
       ↳ A column's width as a CSS length.
```

**118. `TableHeadStrip`** — depth 3 · orphan-root

```text
🚀 TableHeadStrip(properties: Readonly<TableHeadStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-head-strip/table-head-strip.tsx:30]
   ↳ Renders the column heads above the scroll container, so rows never pass behind them; the body's scroll moves it…
  └─> getTableWidth(columns: readonly TableColumn[]): string [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/calendar-table.utilities.ts:171]
     ↳ The width of the table, the whole of its room or the columns' widths together if more.
    └─> reduce(…)(sum: number, column: TableColumn): number [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/calendar-table.utilities.ts:173]
```

**119. `VirtualList`** — depth ≥ 3 · orphan-root

```text
🚀 VirtualList<Row>(properties: Readonly<VirtualListProperties<Row>>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/virtual-list/virtual-list.tsx:51]
   ↳ Renders a vertical list drawing only the rows in view plus a few on each side, with a spacer keeping the scrollbar true.
  └─> useMemo(…)(): number[] [projects/caelundas/caelundas-web/src/components/calendar-display/virtual-list/virtual-list.tsx:71]
    └─> getRowOffsets(heights: readonly number[]): number[] [projects/caelundas/caelundas-web/src/components/calendar-display/virtual-list/calendar-virtual-window.utilities.ts:10]
       ↳ Lays rows of the given heights end to end, returning each row's top and, last, the height of them all.
```

**120. `handleScroll`** — depth ≥ 3 · orphan-root

```text
🚀 handleScroll(event: UIEvent<HTMLDivElement>): void [projects/caelundas/caelundas-web/src/components/calendar-display/virtual-list/virtual-list.tsx:87]
  └─> getVirtualWindow(input: VirtualWindowInput): VirtualWindow [projects/caelundas/caelundas-web/src/components/calendar-display/virtual-list/calendar-virtual-window.utilities.ts:25]
     ↳ Picks the rows shown for a scroll position, plus overscan on each side, found by binary search over the offsets.
    └─> findFirstRowEndingAfter(offsets: readonly number[], pixel: number): number [projects/caelundas/caelundas-web/src/components/calendar-display/virtual-list/calendar-virtual-window.utilities.ts:54]
       ↳ The first row whose bottom edge lies below a pixel, or the row count when none does.
```

**121. `describe`** — depth 3 · orphan-root

```text
🚀 describe(…): { checked: boolean; id: string; onSelect: () => void; } [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-filter/event-query-filter.utilities.ts:44]
  └─> isPickOn(filter: Readonly<EventFilterQuery>, pick: Readonly<EventQueryPick>): boolean [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-filter/event-query-filter-rules.utilities.ts:13]
     ↳ Whether the filter already holds the pick: the value in the field's rule.
    └─> findRule(…): EventFilterRule | undefined [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-filter/event-query-filter-rules.utilities.ts:94]
       ↳ The top-level rule on a field, if there is one that is not negated.
```

**122. `onFlip`** — depth ≥ 3 · orphan-root

```text
🚀 onFlip(): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:101]
  └─> flipSortAt(sorts: readonly GroupSort[], index: number): GroupSort[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:206]
     ↳ The same sorts with the one at an index turned the other way round.
    └─> map(…)(sort: GroupSort, position: number): GroupSort [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:210]
```

**123. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:107]
  └─> moveListItem<Item>(list: readonly Item[], index: number, step: -1 | 1): Item[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/chip-menu/chip-menu.utilities.ts:13]
     ↳ The list with the item at an index moved one place left or right; unchanged when the move would leave it.
    └─> filter(…)(_: Item, position: number): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/chip-menu/chip-menu.utilities.ts:25]
```

**124. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:113]
  └─> moveListItem<Item>(list: readonly Item[], index: number, step: -1 | 1): Item[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/chip-menu/chip-menu.utilities.ts:13]
     ↳ The list with the item at an index moved one place left or right; unchanged when the move would leave it.
    └─> filter(…)(_: Item, position: number): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/chip-menu/chip-menu.utilities.ts:25]
```

**125. `EventTagPills`** — depth 3 · orphan-root

```text
🚀 EventTagPills(properties: Readonly<EventTagPillsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-events/event-tag-pills/event-tag-pills.tsx:23]
   ↳ Draws each tag as a pill tinted in its tree's color, with its path from the root as the title.
  └─> map(…)(tag: CalendarEventTag): React.JSX.Element [projects/caelundas/caelundas-web/src/components/calendar-events/event-tag-pills/event-tag-pills.tsx:58]
    └─> getTagColor(tag: CalendarEventTag): string [projects/caelundas/caelundas-web/src/components/calendar-events/event-tag-pills/calendar-tag-colors.utilities.ts:15]
       ↳ The color of a tag's tree: one per tag root, shared by every tag beneath it; an unknown root takes the next color.
```

**126. `CalendarEventRow`** — depth 3 · orphan-root

```text
🚀 CalendarEventRow(properties: Readonly<CalendarEventRowProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-events/calendar-event-row/calendar-event-row.tsx:38]
   ↳ Renders one event as a list row: time, color, symbols, name, then its duration and tags as pills.
  └─> formatDuration(minutes: number): string [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-format/calendar-format.utilities.ts:51]
     ↳ Names a duration in days, hours and minutes, skipping zero units; "Instant" for no duration.
    └─> map(…)([count, unit]: [number, DurationUnit]): string [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-format/calendar-format.utilities.ts:64]
```

**127. `handleEventClick`** — depth ≥ 3 · orphan-root

```text
🚀 handleEventClick(occurrence: GanttOccurrence<TimelineBar>): void [projects/caelundas/caelundas-web/src/hooks/use-bar-dialog/use-bar-dialog.ts:35]
  └─> describeBar(bar: TimelineBar | undefined): OpenedBar | undefined [projects/caelundas/caelundas-web/src/hooks/use-bar-dialog/use-bar-dialog.utilities.ts:14]
     ↳ What opens when a marker is clicked: the events it holds, titled by their count, or by the name of the one event.
    └─> getEventLabel(event: CalendarEventRecord): EventLabel [projects/caelundas/caelundas-web/src/components/calendar-events/event-glyphs/components/calendar-glyphs/calendar-glyphs.utilities.ts:13]
       ↳ Splits an event's name into symbols and English words, starting where its note says; a cluster is all words.
```

**128. `TimelineRowLabel`** — depth 3 · orphan-root

```text
🚀 TimelineRowLabel(properties: Readonly<TimelineRowLabelProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/components/timeline-row-label/timeline-row-label.tsx:46]
   ↳ Renders a timeline row's name, led by its own symbol and tinted with its group's color; a lane with no name stays blank.
  └─> getRowPill(…): { className: string; style: CSSProperties | undefined; } [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/components/timeline-row-label/timeline-row-label.utilities.ts:24]
     ↳ The class and tint of a row's name pill; muted for the events with no value.
    └─> getNameTint(color: null | string, percent?: number): CSSProperties | undefined [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-name-cell/table-name-cell.utilities.ts:12]
       ↳ The tint of a colored event's name, as the calendar's chips draw it; none without a color.
```

**129. `onCollapsedGroupsChange`** — depth ≥ 3 · orphan-root

```text
🚀 onCollapsedGroupsChange(ids: string[]): void [projects/caelundas/caelundas-web/src/hooks/use-timeline-tree/hooks/use-timeline-groups/use-timeline-groups.ts:84]
  └─> getToggledIds(before: readonly string[], after: readonly string[]): string[] [projects/caelundas/caelundas-web/src/hooks/use-timeline-tree/hooks/use-timeline-groups/use-timeline-groups.utilities.ts:22]
     ↳ The ids in one list and not the other, which a toggle of the rows changed.
    └─> filter(…)(id: string): boolean [projects/caelundas/caelundas-web/src/hooks/use-timeline-tree/hooks/use-timeline-groups/use-timeline-groups.utilities.ts:30]
```

**130. `colorOf`** — depth ≥ 3 · orphan-root

```text
🚀 colorOf(event: CalendarEventRecord): string | null [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.utilities.ts:76]
  └─> getEventColor(event: CalendarEventRecord): null | string [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-colors/calendar-colors.utilities.ts:29]
     ↳ The color of an event's kind: that of its kind's rule, or none when it has no kind.
    └─> getEventKind(event: CalendarEventRecord): EventColorRule | null [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-colors/calendar-colors.utilities.ts:37]
       ↳ The kind of an event: the most specific rule any of its tags falls under, or none when no rule does.
```

**131. `colorOf`** — depth 3 · orphan-root

```text
🚀 colorOf(event: CalendarEventRecord): string | null [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.utilities.ts:370]
  └─> hashColor(key: string): string [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.utilities.ts:170]
     ↳ The color of a key from its own text, for a value with no place in a legend.
    └─> pickColor(position: number): string [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.utilities.ts:395]
       ↳ The color at a position in the palette, which starts over after its last.
```

**132. `tag`** — depth 3 · orphan-root

```text
🚀 tag(): number [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups-sort.utilities.ts:130]
  └─> getTagPlace(…): number [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups-sort.utilities.ts:79]
     ↳ The lowest place of any tag a group's events carry beneath the sort's tag; past every one when none.
    └─> map(…)(tag: CalendarEventTag): number [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups-sort.utilities.ts:88]
```

**133. `anonymous`** — depth 3 · orphan-root

```text
🚀 anonymous(…): { id: string; key: null; label: string; } | { id: string; key: string; label: string; } [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.utilities.ts:38]
  └─> getPrimaryKey(…): CalendarEventGroupKey | undefined [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.utilities.ts:226]
     ↳ The key an event is grouped under: by default that of its first root in order, a default root before any other.
    └─> getRootPlace(…): number [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.utilities.ts:259]
       ↳ A key's root's place in the order of roots, past every root when it has none.
```

**134. `CalendarBlockEvent`** — depth 3 · orphan-root

```text
🚀 CalendarBlockEvent(properties: Readonly<CalendarBlockEventProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-group-block/calendar-block-event.tsx:27]
   ↳ Draws one event as a card at its own start, with its times and its right-click menu.
  └─> formatEventRange(event: Readonly<{ end: Date; start: Date; }>, timeZone: string): string [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-format/calendar-format.utilities.ts:71]
     ↳ Writes the times an event runs between, such as "10:20 AM – 11:05 AM"; an instant is its time alone.
    └─> formatEventTime(date: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-format/calendar-format.utilities.ts:118]
       ↳ Writes the time of day an instant falls on in a zone, such as "10:20 AM"; plain space, not narrow.
```

**135. `CalendarGroupCard`** — depth 3 · orphan-root

```text
🚀 CalendarGroupCard(properties: Readonly<CalendarGroupCardProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-group-chip/components/calendar-open-groups/calendar-group-card.tsx:32]
   ↳ Draws a group as its chip; open, the chip is the header of a card and its events or subgroups nest beneath.
  └─> getCardStyle(color: null | string): CSSProperties [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-group-chip/components/calendar-open-groups/calendar-open-groups.utilities.ts:33]
     ↳ The tint of an open card in its group's color, and the one neutral outline every card shares.
    └─> getNameTint(color: null | string, percent?: number): CSSProperties | undefined [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-name-cell/table-name-cell.utilities.ts:12]
       ↳ The tint of a colored event's name, as the calendar's chips draw it; none without a color.
```

**136. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-group-chip/components/calendar-open-groups/calendar-open-groups.tsx:129]
  └─> setToggled(…)(previous: ReadonlySet<string>): Set<string> [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-group-chip/components/calendar-open-groups/calendar-open-groups.tsx:130]
    └─> toggleOpen(open: ReadonlySet<string>, id: string): Set<string> [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-group-chip/components/calendar-open-groups/calendar-open-groups.utilities.ts:86]
       ↳ The open ids with one more opened, or closed again if it was open.
```

**137. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-all-day/calendar-all-day-icons.tsx:91]
  └─> openGroup(id: string): void [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-all-day/calendar-all-day-icons.tsx:53]
    └─> setOpen(…)(previous: ReadonlySet<string>): Set<string> [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-all-day/calendar-all-day-icons.tsx:54]
```

**138. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-all-day/calendar-all-day-icons.tsx:121]
  └─> openGroup(id: string): void [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-all-day/calendar-all-day-icons.tsx:53]
    └─> setOpen(…)(previous: ReadonlySet<string>): Set<string> [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-all-day/calendar-all-day-icons.tsx:54]
```

**139. `CalendarMonthWeekday`** — depth 3 · orphan-root

```text
🚀 CalendarMonthWeekday(properties: Readonly<CalendarMonthWeekdayProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-month/components/calendar-month-weekday/calendar-month-weekday.tsx:32]
   ↳ A weekday's name over its column: a click opens the first week, a right click offers more.
  └─> getFirstWeekdayDate(firstDay: string, weekday: number): string [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-month/calendar-month.utilities.ts:14]
     ↳ The first date of a weekday in the month, Sunday being 0.
    └─> addCalendarDays(day: string, count: number): string [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities.ts:26]
       ↳ The calendar day a number of days after a `YYYY-MM-DD` one, or before it for a negative number.
```

**140. `TagIconsProvider`** — depth 3 · orphan-root

```text
🚀 TagIconsProvider(properties: Readonly<TagIconsProviderProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-events/tag-icons-provider/tag-icons-provider.tsx:23]
   ↳ Passes each tag's icon, read once from the facets, to every pill beneath it, so no view threads them through.
  └─> useMemo(…)(): Map<string, string> [projects/caelundas/caelundas-web/src/components/calendar-events/tag-icons-provider/tag-icons-provider.tsx:29]
    └─> createTagIcons(facets: readonly EventFacet[]): Map<string, string> [projects/caelundas/caelundas-web/src/components/calendar-events/tag-pill-label/tag-pill-label.utilities.ts:19]
       ↳ The lucide slug of each root and tag that has an icon, by its id, across the facets.
```

**141. `close`** — depth ≥ 3 · orphan-root

```text
🚀 close(): void [projects/caelundas/caelundas-web/src/hooks/use-tag-picker/use-tag-picker.ts:109]
  └─> handleOpen(id: string, open: boolean): void [projects/caelundas/caelundas-web/src/hooks/use-tag-picker/use-tag-picker.ts:66]
    └─> setExpanded(…)(previous: Set<string>): Set<string> [projects/caelundas/caelundas-web/src/hooks/use-tag-picker/use-tag-picker.ts:67]
```

**142. `open`** — depth ≥ 3 · orphan-root

```text
🚀 open(): void [projects/caelundas/caelundas-web/src/hooks/use-tag-picker/use-tag-picker.ts:116]
  └─> handleOpen(id: string, open: boolean): void [projects/caelundas/caelundas-web/src/hooks/use-tag-picker/use-tag-picker.ts:66]
    └─> setExpanded(…)(previous: Set<string>): Set<string> [projects/caelundas/caelundas-web/src/hooks/use-tag-picker/use-tag-picker.ts:67]
```

**143. `TagRowDetail`** — depth 3 · orphan-root

```text
🚀 TagRowDetail(properties: Readonly<TagRowDetailProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-query/filter-tag-editor/tag-row-detail.tsx:24]
   ↳ Draws the line beneath a tag's name: where else a tag under two parents sits, then its note.
  └─> describeAlsoUnder(item: FilterOption): undefined | { text: string; title: string; } [projects/caelundas/caelundas-web/src/components/calendar-query/filter-tag-editor/filter-tag-editor.utilities.ts:13]
     ↳ A short "also Benefic" and a title of full paths for a tag under several parents; none otherwise.
    └─> readAlsoUnder(item: FilterOption): readonly string[] [projects/caelundas/caelundas-web/src/components/calendar-query/filter-tag-editor/event-filter-tag-tree.utilities.ts:84]
       ↳ Reads the other parents of a tag listed under several, as paths from the root; none for a tag with one.
```

**144. `FilterChipRow`** — depth 3 · orphan-root

```text
🚀 FilterChipRow(properties: Readonly<FilterChipRowProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-chip-row/filter-chip-row.tsx:28]
   ↳ Draws one chip per rule of the tree, nested ones included, in a row that wraps; it leaves out the Add filter button.
  └─> filter(…)(rule: FilterRule<EventFilterValue>): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-chip-row/filter-chip-row.tsx:38]
    └─> isRequiredFilterRule(rule: Readonly<FilterRule>): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/calendar-filters.utilities.ts:90]
       ↳ Whether a rule's chip stays drawn when the strip folds: the date range, which every view reads.
```

**145. `onPick`** — depth ≥ 3 · orphan-root

```text
🚀 onPick(picked: string): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-field-chip/filter-field-name.tsx:57]
  └─> moveRuleField(…): EventFilterQuery [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-field-chip/filter-field-chip.utilities.ts:61]
     ↳ Moves a rule to another field with that field's operator and no values; no field is filtered twice.
    └─> listRules(nodes: readonly EventFilterNode[]): EventFilterRule[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-field-chip/filter-field-chip.utilities.ts:101]
       ↳ Every rule of a tree, nested ones included.
```

**146. `FilterFieldChip`** — depth ≥ 3 · orphan-root

```text
🚀 FilterFieldChip(properties: Readonly<FilterFieldChipProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-field-chip/filter-field-chip.tsx:50]
   ↳ Renders a rule as a chip whose field name opens the list of fields, one picked, which replaces the rule's field.
  └─> findRuleOperator(…): FilterOperator | undefined [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-field-chip/filter-field-chip.utilities.ts:46]
     ↳ The operator a rule holds, among those its field offers; none for a field the schema lacks.
    └─> find(…)(candidate: FilterOperator): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-field-chip/filter-field-chip.utilities.ts:53]
```

**147. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/group-run-chips/group-run-chips.tsx:156]
  └─> moveListItem<Item>(list: readonly Item[], index: number, step: -1 | 1): Item[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/chip-menu/chip-menu.utilities.ts:13]
     ↳ The list with the item at an index moved one place left or right; unchanged when the move would leave it.
    └─> filter(…)(_: Item, position: number): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/chip-menu/chip-menu.utilities.ts:25]
```

**148. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/group-run-chips/group-run-chips.tsx:165]
  └─> moveListItem<Item>(list: readonly Item[], index: number, step: -1 | 1): Item[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/chip-menu/chip-menu.utilities.ts:13]
     ↳ The list with the item at an index moved one place left or right; unchanged when the move would leave it.
    └─> filter(…)(_: Item, position: number): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/chip-menu/chip-menu.utilities.ts:25]
```

**149. `PickedGroupChips`** — depth 3 · orphan-root

```text
🚀 PickedGroupChips(properties: Readonly<PickedGroupChipsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/picked-group-chips/picked-group-chips.tsx:27]
   ↳ Renders a chip for each group opened by clicking it in a chart or list, in its color, whose Remove closes it again.
  └─> hasGroupRows(view: CalendarViewName): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/calendar-group-strip.utilities.ts:178]
     ↳ Whether a view has groups of rows to open and close: the table, the timeline and the metric layouts.
    └─> isMetricView(view: CalendarViewName | undefined): view is MetricViewName [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-views/calendar-views.utilities.ts:27]
       ↳ Whether a view measures the events, drawing metrics and not the events.
```

**150. `PageMenu`** — depth 3 · orphan-root

```text
🚀 PageMenu(properties: Readonly<PageMenuProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-page-strip/components/page-menu/page-menu.tsx:29]
   ↳ Renders what the Page button opens: the page sizes, then a checkbox per page with the events it covers.
  └─> map(…)(page: number): React.JSX.Element [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-page-strip/components/page-menu/page-menu.tsx:79]
    └─> getPageRange(page: number, limit: number, longest: number): string [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-page-strip/calendar-page-strip.utilities.ts:22]
       ↳ The events a page covers in the longest list, such as "26–50"; the last page ends where the list does.
```

**151. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(next: string[]): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/components/column-picker/column-picker.tsx:74]
  └─> toColumnIds(next: readonly string[], previous: readonly string[]): string[] | undefined [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/calendar-select-strip.utilities.ts:50]
     ↳ The columns after a list click: columns still ticked keep their place, newly ticked ones follow; none means the…
    └─> filter(…)(id: string): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/calendar-select-strip.utilities.ts:54]
```

**152. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/calendar-select-strip.tsx:102]
  └─> moveListItem<Item>(list: readonly Item[], index: number, step: -1 | 1): Item[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/chip-menu/chip-menu.utilities.ts:13]
     ↳ The list with the item at an index moved one place left or right; unchanged when the move would leave it.
    └─> filter(…)(_: Item, position: number): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/chip-menu/chip-menu.utilities.ts:25]
```

**153. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/calendar-select-strip.tsx:109]
  └─> moveListItem<Item>(list: readonly Item[], index: number, step: -1 | 1): Item[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/chip-menu/chip-menu.utilities.ts:13]
     ↳ The list with the item at an index moved one place left or right; unchanged when the move would leave it.
    └─> filter(…)(_: Item, position: number): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/chip-menu/chip-menu.utilities.ts:25]
```

**154. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/calendar-select-strip.tsx:116]
  └─> toColumnIds(next: readonly string[], previous: readonly string[]): string[] | undefined [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/calendar-select-strip.utilities.ts:50]
     ↳ The columns after a list click: columns still ticked keep their place, newly ticked ones follow; none means the…
    └─> filter(…)(id: string): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/calendar-select-strip.utilities.ts:54]
```

**155. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/calendar-select-strip.tsx:120]
  └─> toColumnIds(next: readonly string[], previous: readonly string[]): string[] | undefined [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/calendar-select-strip.utilities.ts:50]
     ↳ The columns after a list click: columns still ticked keep their place, newly ticked ones follow; none means the…
    └─> filter(…)(id: string): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/calendar-select-strip.utilities.ts:54]
```

**156. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/components/metric-select-strip/metric-select-strip.tsx:95]
  └─> moveListItem<Item>(list: readonly Item[], index: number, step: -1 | 1): Item[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/chip-menu/chip-menu.utilities.ts:13]
     ↳ The list with the item at an index moved one place left or right; unchanged when the move would leave it.
    └─> filter(…)(_: Item, position: number): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/chip-menu/chip-menu.utilities.ts:25]
```

**157. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/components/metric-select-strip/metric-select-strip.tsx:102]
  └─> moveListItem<Item>(list: readonly Item[], index: number, step: -1 | 1): Item[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/chip-menu/chip-menu.utilities.ts:13]
     ↳ The list with the item at an index moved one place left or right; unchanged when the move would leave it.
    └─> filter(…)(_: Item, position: number): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/chip-menu/chip-menu.utilities.ts:25]
```

**158. `TagIcon`** — depth 2 · orphan-root

```text
🚀 TagIcon(properties: Readonly<TagIconProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-query/tag-icon/tag-icon.tsx:22]
   ↳ Draws a tag's lucide icon by its slug, or nothing when lucide has no icon of that name.
  └─> isIconName(name: string): name is IconName [projects/caelundas/caelundas-web/src/components/calendar-query/tag-icon/tag-icon.utilities.ts:12]
     ↳ Whether lucide has an icon of this name.
```

**159. `flatMap(…)`** — depth 2 · orphan-root

```text
🚀 flatMap(…)(…): { description: string; edge: "start" | "end"; icon: string; id: string; label: string; period: DerivedPeriodId; periodLabel: string; }[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.constants.ts:113]
  └─> map(…)(…): { description: string; edge: "start" | "end"; icon: string; id: string; label: string; period: DerivedPeriodId; periodLabel: string; } [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.constants.ts:114]
```

**160. `transform(…)`** — depth 2 · orphan-root

```text
🚀 transform(…)(metric: unknown): string | undefined [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/calendar-search.constants.ts:89]
  └─> toMetricSlug(value: unknown): string | undefined [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/calendar-metrics.utilities.ts:202]
     ↳ A metric's slug as a link wrote it: a slug, or an old name taken for its slug; nothing for anything else.
```

**161. `handleAllDayModeChange`** — depth 2 · orphan-root

```text
🚀 handleAllDayModeChange(mode: "expanded" | "contracted" | "grouped"): void [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:65]
  └─> updateSearch(change: Partial<CalendarSearch>, replace?: boolean): void [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:42]
```

**162. `handleColorsChange`** — depth 2 · orphan-root

```text
🚀 handleColorsChange(enabled: boolean): void [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:68]
  └─> updateSearch(change: Partial<CalendarSearch>, replace?: boolean): void [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:42]
```

**163. `handleCompareChange`** — depth 2 · orphan-root

```text
🚀 handleCompareChange(enabled: boolean): void [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:86]
  └─> updateSearch(change: Partial<CalendarSearch>, replace?: boolean): void [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:42]
```

**164. `handleDateChange`** — depth 2 · orphan-root

```text
🚀 handleDateChange(date: Date): void [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:89]
  └─> updateSearch(change: Partial<CalendarSearch>, replace?: boolean): void [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:42]
```

**165. `handleDayOpen`** — depth 2 · orphan-root

```text
🚀 handleDayOpen(view: DayLevel, day: string): void [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:92]
  └─> updateSearch(change: Partial<CalendarSearch>, replace?: boolean): void [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:42]
```

**166. `handleFoldChange`** — depth 2 · orphan-root

```text
🚀 handleFoldChange(fold: string | undefined): void [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:103]
  └─> updateSearch(change: Partial<CalendarSearch>, replace?: boolean): void [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:42]
```

**167. `handleMetricsChange`** — depth 2 · orphan-root

```text
🚀 handleMetricsChange(metrics: readonly string[] | undefined): void [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:114]
  └─> updateSearch(change: Partial<CalendarSearch>, replace?: boolean): void [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:42]
```

**168. `handleScaleChange`** — depth 2 · orphan-root

```text
🚀 handleScaleChange(scale: "day" | "week" | "month" | "quarter" | "year"): void [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:123]
  └─> updateSearch(change: Partial<CalendarSearch>, replace?: boolean): void [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:42]
```

**169. `handleSortChange`** — depth 2 · orphan-root

```text
🚀 handleSortChange(sort: readonly GroupSort[] | undefined): void [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:126]
  └─> updateSearch(change: Partial<CalendarSearch>, replace?: boolean): void [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:42]
```

**170. `handleSymbolsChange`** — depth 2 · orphan-root

```text
🚀 handleSymbolsChange(symbols: CalendarSymbols): void [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:130]
  └─> updateSearch(change: Partial<CalendarSearch>, replace?: boolean): void [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:42]
```

**171. `handleViewChange`** — depth 2 · orphan-root

```text
🚀 handleViewChange(…): void [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:136]
  └─> updateSearch(change: Partial<CalendarSearch>, replace?: boolean): void [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:42]
```

**172. `handleViewPresetChange`** — depth 2 · orphan-root

```text
🚀 handleViewPresetChange({ filter, group, sort }: ViewSelection): void [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:140]
  └─> updateSearch(change: Partial<CalendarSearch>, replace?: boolean): void [projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:42]
```

**173. `BranchSplitButton`** — depth 2 · orphan-root

```text
🚀 BranchSplitButton(properties: Readonly<BranchSplitButtonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-query/branch-split-button/branch-split-button.tsx:43]
   ↳ Renders the button left of a parent's box showing how much beneath is picked; picks or clears every tag beneath.
  └─> toSplitLabel(name: string, level: SplitLevel, total: number): string [projects/caelundas/caelundas-web/src/components/calendar-query/branch-split-button/branch-split-button.utilities.ts:33]
     ↳ What the button says and its tooltip: it selects all beneath the parent, or deselects it when all is.
```

**174. `handleClick`** — depth ≥ 2 · orphan-root

```text
🚀 handleClick(event: MouseEvent): void [projects/caelundas/caelundas-web/src/components/calendar-query/branch-split-button/branch-split-button.tsx:61]
  └─> swallowPress(event: MouseEvent): void [projects/caelundas/caelundas-web/src/components/calendar-query/branch-split-button/branch-split-button.utilities.ts:18]
     ↳ Keeps a press to the button alone, and the focus where it was.
```

**175. `ParentBox`** — depth 2 · orphan-root

```text
🚀 ParentBox(properties: Readonly<ParentBoxProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/components/parent-box/parent-box.tsx:46]
   ↳ Renders the box at a parent row's head: its own pick, grayed when none; pressing never opens the row.
  └─> toBoxDisabled(disabled: boolean): { "aria-disabled": true | undefined; tabIndex: number; } [projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/components/parent-box/parent-box.utilities.ts:40]
     ↳ The attributes of a box that cannot be pressed: disabled and out of the tab order; one that can is in it.
```

**176. `handleClick`** — depth ≥ 2 · orphan-root

```text
🚀 handleClick(event: MouseEvent): void [projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/components/parent-box/parent-box.tsx:64]
  └─> swallowPress(event: MouseEvent): void [projects/caelundas/caelundas-web/src/components/calendar-query/branch-split-button/branch-split-button.utilities.ts:18]
     ↳ Keeps a press to the button alone, and the focus where it was.
```

**177. `constellations`** — depth ≥ 2 · orphan-root

```text
🚀 constellations(): void [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-display-menu/calendar-display-menu.utilities.ts:63]
  └─> find(…)(…): boolean [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-display-menu/calendar-display-menu.utilities.ts:65]
```

**178. `handleExpandedChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleExpandedChange(next: string[]): void [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-layout-menu/calendar-layout-menu.tsx:69]
  └─> toForcedBranches(view: CalendarViewName): string[] [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-layout-menu/calendar-layout-menu.utilities.ts:81]
     ↳ The branches that stay open whatever is closed: the timeline while it is the layout.
```

**179. `OutsideDataset`** — depth 2 · orphan-root

```text
🚀 OutsideDataset(properties: Readonly<OutsideDatasetProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-empty/outside-dataset.tsx:32]
   ↳ Names the dates the data covers and offers to jump to the nearest of them.
  └─> format(date: Date): string [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-empty/outside-dataset.tsx:40]
```

**180. `retry`** — depth ≥ 2 · orphan-root

```text
🚀 retry(): void [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/components/metric-catalog-provider/metric-catalog-provider.tsx:52]
  └─> forgetMetricCatalog(): void [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/components/metric-catalog-provider/metric-catalog-provider.utilities.ts:67]
     ↳ Forgets the catalog kept, so the next read asks the API again.
```

**181. `subscribeToViewport`** — depth 2 · orphan-root

```text
🚀 subscribeToViewport(onChange: () => void): () => void [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-window/calendar-viewport.utilities.ts:15]
   ↳ Calls back whenever the page crosses the tablet width, and returns how to stop, in the shape `useSyncExternalStore`…
  └─> subscribeToQuery(query: string, onChange: () => void): () => void [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-window/calendar-viewport.utilities.ts:22]
     ↳ Watches a media query, returning how to stop.
```

**182. `map(…)`** — depth 2 · orphan-root

```text
🚀 map(…)(…): { bars: { key: string; width: string; }[]; id: string; } [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/components/skeleton-month/skeleton-month.constants.ts:25]
  └─> map(…)(width: string, position: number): { key: string; width: string; } [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/components/skeleton-month/skeleton-month.constants.ts:27]
```

**183. `SkeletonTable`** — depth 2 · orphan-root

```text
🚀 SkeletonTable(properties: Readonly<SkeletonTableProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/components/skeleton-table/skeleton-table.tsx:28]
   ↳ Draws column heads, then group rows with count pills and event rows with name and time pills.
  └─> map(…)(…): React.JSX.Element [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/components/skeleton-table/skeleton-table.tsx:55]
```

**184. `SkeletonTimeline`** — depth 2 · orphan-root

```text
🚀 SkeletonTimeline(properties: Readonly<SkeletonTimelineProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/components/skeleton-timeline/skeleton-timeline.tsx:27]
   ↳ Draws the timeline's list of groups with their counts beside a time scale and a bar on each row.
  └─> map(…)({ depth, id, width }: SkeletonTimelineRow): React.JSX.Element [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/components/skeleton-timeline/skeleton-timeline.tsx:53]
```

**185. `SkeletonChartCard`** — depth 2 · orphan-root

```text
🚀 SkeletonChartCard(properties: Readonly<SkeletonChartCardProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/components/skeleton-chart-card/skeleton-chart-card.tsx:22]
   ↳ Draws a chart: its icon, name and sort button, a note, and a plot of ruled columns of varied height with axis labels.
  └─> map(…)(key: string): React.JSX.Element [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/components/skeleton-chart-card/skeleton-chart-card.tsx:53]
```

**186. `SkeletonBars`** — depth 2 · orphan-root

```text
🚀 SkeletonBars(properties: Readonly<SkeletonBarsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/skeleton-bars.tsx:28]
   ↳ Draws the Charts' grid of chart cards, two across a wide page and one on a narrow one.
  └─> map(…)(columns: readonly number[], index: number): React.JSX.Element [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/skeleton-bars.tsx:54]
```

**187. `SkeletonTotalCard`** — depth 2 · orphan-root

```text
🚀 SkeletonTotalCard(properties: Readonly<SkeletonTotalCardProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/components/skeleton-total-card/skeleton-total-card.tsx:24]
   ↳ Draws a Totals card: its icon and name, a large value, a note, and a bordered subtotal for each group with a share bar.
  └─> map(…)(…): React.JSX.Element [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/components/skeleton-total-card/skeleton-total-card.tsx:53]
```

**188. `SkeletonCards`** — depth 2 · orphan-root

```text
🚀 SkeletonCards(properties: Readonly<SkeletonCardsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/skeleton-cards.tsx:24]
   ↳ Draws the Totals' grid of cards, in as many columns as the page is wide enough for.
  └─> map(…)(key: string): React.JSX.Element [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/skeleton-cards.tsx:50]
```

**189. `CalendarSkeleton`** — depth 2 · orphan-root

```text
🚀 CalendarSkeleton(properties: Readonly<CalendarSkeletonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/calendar-skeleton.tsx:32]
   ↳ Renders the shape of the view the page opens on, shown while the events load.
  └─> getDefaultCalendarView(isWide: boolean): CalendarViewName [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-views/calendar-views.utilities.ts:20]
     ↳ The view to show when the link names none: the table, which reads at a phone's width, or the whole month on anything…
```

**190. `DatePickerModes`** — depth 2 · orphan-root

```text
🚀 DatePickerModes(properties: Readonly<DatePickerModesProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/components/date-picker-modes/date-picker-modes.tsx:30]
   ↳ Renders the strip of modes, from Day to Year, that sets how a click picks days.
  └─> listOfferedModes(view: CalendarViewName): DatePickerMode[] [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:176]
     ↳ The modes a layout can show: none finer than the unit it draws.
```

**191. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/components/date-picker-periods/date-picker-periods.tsx:62]
  └─> shiftGridCursor(mode: GridMode, cursor: number, direction: -1 | 1): number [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:249]
     ↳ Where the arrows move a grid's cursor: a year, or twelve.
```

**192. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/components/date-picker-periods/date-picker-periods.tsx:75]
  └─> shiftGridCursor(mode: GridMode, cursor: number, direction: -1 | 1): number [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:249]
     ↳ Where the arrows move a grid's cursor: a year, or twelve.
```

**193. `handleDayClick`** — depth ≥ 2 · orphan-root

```text
🚀 handleDayClick(date: Date): void [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:76]
  └─> toLocalDay(date: Date): string [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:276]
     ↳ The `YYYY-MM-DD` day of a date the picker's calendar handed back.
```

**194. `TableGroupsProvider`** — depth 2 · orphan-root

```text
🚀 TableGroupsProvider(properties: Readonly<TableGroupsProviderProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.tsx:27]
   ↳ Holds the table's closed groups and pages, so the table and the toolbar's strips agree.
  └─> useMemo(…)(…): { canCollapse: (levels: readonly number[], base?: ReadonlySet<string>) => boolean; canExpand: (levels: readonly number[], base?: ReadonlySet<string>) => boolean; collapseAll: (levels: readonly number[], base?: ReadonlySet<string>) => void; dispatch: React.ActionDispatch<...>; expandAll: (levels: readonly number[], b... [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.tsx:35]
```

**195. `canCollapse`** — depth 2 · orphan-root

```text
🚀 canCollapse(levels: readonly number[], base?: ReadonlySet<string>): boolean [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.tsx:36]
  └─> getCollapseActions(…): { canCollapse: boolean; canExpand: boolean; } [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.utilities.ts:28]
     ↳ What can be done to the groups at some levels: close some while one is open, open some while one is closed.
```

**196. `canExpand`** — depth 2 · orphan-root

```text
🚀 canExpand(levels: readonly number[], base?: ReadonlySet<string>): boolean [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.tsx:41]
  └─> getCollapseActions(…): { canCollapse: boolean; canExpand: boolean; } [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.utilities.ts:28]
     ↳ What can be done to the groups at some levels: close some while one is open, open some while one is closed.
```

**197. `CalendarToolbar`** — depth 2 · orphan-root

```text
🚀 CalendarToolbar(properties: Readonly<CalendarToolbarProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-toolbar/calendar-toolbar.tsx:43]
   ↳ Renders the toolbar's controls on one line, wrapping when cramped; a phone's date selector takes its own row.
  └─> hasContent(node: ReactNode): boolean [projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-toolbar/calendar-toolbar.utilities.ts:10]
     ↳ Whether a slot the page handed the toolbar holds anything to draw.
```

**198. `refetch`** — depth ≥ 2 · orphan-root

```text
🚀 refetch(): void [projects/caelundas/caelundas-web/src/hooks/use-metric-layout/hooks/use-event-metrics/use-event-metrics.ts:63]
  └─> forgetEventMetrics(key: string): void [projects/caelundas/caelundas-web/src/hooks/use-metric-layout/hooks/use-event-metrics/use-event-metrics.utilities.ts:17]
     ↳ Forgets the answer kept for an input, so the next read asks the API again.
```

**199. `open`** — depth ≥ 2 · orphan-root

```text
🚀 open(parent: string, id: string, color?: string): void [projects/caelundas/caelundas-web/src/hooks/use-metric-layout/hooks/use-metric-expansion/use-metric-expansion.ts:41]
  └─> toPickedGroup(…): PickedGroup | undefined [projects/caelundas/caelundas-web/src/hooks/use-metric-layout/hooks/use-metric-expansion/use-metric-expansion.utilities.ts:9]
     ↳ A tree's group by id, named for the Group strip in a color; none when absent.
```

**200. `toggle`** — depth ≥ 2 · orphan-root

```text
🚀 toggle(id: string, color?: string): void [projects/caelundas/caelundas-web/src/hooks/use-metric-layout/hooks/use-metric-expansion/use-metric-expansion.ts:48]
  └─> toPickedGroup(…): PickedGroup | undefined [projects/caelundas/caelundas-web/src/hooks/use-metric-layout/hooks/use-metric-expansion/use-metric-expansion.utilities.ts:9]
     ↳ A tree's group by id, named for the Group strip in a color; none when absent.
```

**201. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(_value: ValueType | undefined, name: NameType | undefined): React.JSX.Element [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/components/chart-bar-tooltip/chart-bar-tooltip.tsx:55]
  └─> findChartSegment(bar: ChartBar, position?: number): ChartSegment | undefined [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts.utilities.ts:161]
     ↳ The piece at a position of a bar; none where the bar has fewer.
```

**202. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(_id: unknown, index: number): string [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/components/chart-plot/chart-plot.tsx:108]
  └─> truncateChartLabel(label?: string): string [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts.utilities.ts:261]
     ↳ A group's label cut to fit under its column, with an ellipsis when it was cut.
```

**203. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(value: number): string [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/components/chart-plot/chart-plot.tsx:116]
  └─> formatChartTick(metric: Readonly<MetricDescriptor>, value: number, unit?: DurationUnit): string [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts-axis.utilities.ts:68]
     ↳ A tick of the value axis kept short: counts compact, durations in the axis's unit, shares as percents.
```

**204. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(bar: ChartBar): number | undefined [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/components/chart-plot/chart-plot.tsx:135]
  └─> findChartSegment(bar: ChartBar, position?: number): ChartSegment | undefined [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts.utilities.ts:161]
     ↳ The piece at a position of a bar; none where the bar has fewer.
```

**205. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(shape: BarShapeProps): React.JSX.Element [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/components/chart-plot/chart-plot.tsx:141]
  └─> findSeriesPaint(color: string | undefined, plain: boolean): ChartPaint [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts.utilities.ts:211]
     ↳ How a piece of a bar is painted: its color, else the default; black with a white border when colors are off.
```

**206. `MetricChart`** — depth 2 · orphan-root

```text
🚀 MetricChart(properties: Readonly<MetricChartProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/components/metric-chart/metric-chart.tsx:33]
   ↳ Renders a metric's chart: its icon, name and sort button, a column per group, and the groups as buttons.
  └─> map(…)(bar: ChartBar): React.JSX.Element [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/components/metric-chart/metric-chart.tsx:85]
```

**207. `week`** — depth 2 · orphan-root

```text
🚀 week(key: string): string [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-model/components/event-group-labels/event-group-labels.constants.ts:33]
  └─> formatCalendarDay(day: string): string [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-format/calendar-format.utilities.ts:24]
     ↳ Writes a `YYYY-MM-DD` day in full, such as "Wednesday, March 4, 2026".
```

**208. `TableNameCell`** — depth 2 · orphan-root

```text
🚀 TableNameCell(properties: Readonly<TableNameCellProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-name-cell/table-name-cell.tsx:26]
   ↳ Renders an event's name, led by its symbols as icons or as emojis, whichever the calendar's setting says.
  └─> getEventLabel(event: CalendarEventRecord): EventLabel [projects/caelundas/caelundas-web/src/components/calendar-events/event-glyphs/components/calendar-glyphs/calendar-glyphs.utilities.ts:13]
     ↳ Splits an event's name into symbols and English words, starting where its note says; a cluster is all words.
```

**209. `TableTagCell`** — depth 2 · orphan-root

```text
🚀 TableTagCell(properties: Readonly<TableTagCellProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-tag-cell/table-tag-cell.tsx:22]
   ↳ Renders the tags an event has beneath a path, each as an opaque pill of its icon or symbol and its name.
  └─> getTagCellEntries(record: CalendarEventRecord, prefix: string): TagCellEntry[] [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/calendar-table.utilities.ts:183]
     ↳ The tags an event has beneath a path, each once, with their ids and paths past it.
```

**210. `TableMoreRow`** — depth 2 · orphan-root

```text
🚀 TableMoreRow(properties: Readonly<TableMoreRowProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-more-row/table-more-row.tsx:26]
   ↳ Renders a row, all of it one button, that loads a list's next page when pressed.
  └─> getGroupIndent(depth: number): string [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-group-row/table-group-row.utilities.ts:101]
     ↳ How far in from the left a group's button sits, as a CSS length.
```

**211. `TableBodyRows`** — depth 2 · orphan-root

```text
🚀 TableBodyRows(properties: Readonly<TableBodyRowsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-body-rows/table-body-rows.tsx:31]
   ↳ Renders each row as a group, a button that loads more, or an event.
  └─> map(…)(row: TableRowModel): React.JSX.Element [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-body-rows/table-body-rows.tsx:58]
```

**212. `TableHeaderCell`** — depth 2 · orphan-root

```text
🚀 TableHeaderCell(properties: Readonly<TableHeaderCellProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-header-cell/table-header-cell.tsx:43]
   ↳ Renders a column's name as a pill with its sort arrow and a menu to sort, move, or deselect it.
  └─> isPositionColumn(column: TableColumn): boolean [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/calendar-table.utilities.ts:205]
     ↳ Whether a column leads the table and says an event's place in its list, rather than a value of it.
```

**213. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.utilities.ts:130]
  └─> filter(…)(id: string): boolean [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.utilities.ts:131]
```

**214. `day`** — depth 2 · orphan-root

```text
🚀 day(day: string): string [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/event-query-menu.constants.ts:24]
  └─> formatShortDay(day: string): string [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/event-query-menu.constants.ts:13]
     ↳ Writes a `YYYY-MM-DD` day at noon UTC as a short date.
```

**215. `week`** — depth 2 · orphan-root

```text
🚀 week(day: string): string [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/event-query-menu.constants.ts:36]
  └─> formatShortDay(day: string): string [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/event-query-menu.constants.ts:13]
     ↳ Writes a `YYYY-MM-DD` day at noon UTC as a short date.
```

**216. `isTagFilterable`** — depth 2 · orphan-root

```text
🚀 isTagFilterable(tag: Readonly<EventQueryTag>): boolean [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-filter/event-query-filter.utilities.ts:83]
   ↳ Whether a filter takes the tag: one the event carries, the menu offers, and is no number.
  └─> every(…)(candidate: EventFacetValue): boolean [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-filter/event-query-filter.utilities.ts:87]
```

**217. `isPickedRow`** — depth 2 · orphan-root

```text
🚀 isPickedRow(node: Readonly<CascaderNode>): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/calendar-group-strip-items/calendar-group-strip-items.utilities.ts:87]
   ↳ Whether a row is a pick: a tag or derived period, not a root, the Tags row or a folder.
  └─> isOfferedRow(node: Readonly<CascaderNode>): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/calendar-group-strip-items/calendar-group-strip-items.utilities.ts:80]
     ↳ Whether a row can be ticked: any but a folder, which only opens its tags.
```

**218. `labelGroupLevel`** — depth 2 · orphan-root

```text
🚀 labelGroupLevel(level: EventGroupLevel, fields: readonly EventGroupField[]): string [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/calendar-group-strip.utilities.ts:183]
   ↳ The name a level's chip shows: its field's label, then the tag whose children it groups by when that is not the root's…
  └─> find(…)(candidate: EventGroupField): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/calendar-group-strip.utilities.ts:187]
```

**219. `onToggle`** — depth ≥ 2 · orphan-root

```text
🚀 onToggle(): void [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-group/event-query-group.utilities.ts:116]
  └─> filter(…)(id: string): boolean [projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-group/event-query-group.utilities.ts:119]
```

**220. `ChipMenu`** — depth 2 · orphan-root

```text
🚀 ChipMenu(properties: Readonly<ChipMenuProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/chip-menu/chip-menu.tsx:53]
   ↳ Renders an ellipsis button opening a menu to reverse, move, keep only, fold or remove a chip, and collapse or expand…
  └─> toReverseItem(key?: "asc" | "desc" | "none"): { icon: ReactNode; label: string; } [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/chip-menu/chip-menu.utilities.ts:31]
     ↳ The icon and name of the Reverse item, which names the direction it turns to when there is one.
```

**221. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:124]
  └─> filter(…)(_: GroupSort, position: number): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:128]
```

**222. `isSortChoice`** — depth 2 · orphan-root

```text
🚀 isSortChoice(node: Readonly<CascaderNode>): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:269]
   ↳ Whether a row can be ticked as a sort: not the Tag row, nor a folder.
  └─> isOfferedRow(node: Readonly<CascaderNode>): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/calendar-group-strip-items/calendar-group-strip-items.utilities.ts:80]
     ↳ Whether a row can be ticked: any but a folder, which only opens its tags.
```

**223. `getRowHeight`** — depth 2 · orphan-root

```text
🚀 getRowHeight(record: CalendarEventRecord, width: number): number [projects/caelundas/caelundas-web/src/components/calendar-events/calendar-cluster-dialog/calendar-cluster-dialog.utilities.ts:19]
   ↳ Every row of the list is one event's, as tall as its tags need.
  └─> getEventRowHeight(tags: readonly CalendarEventTag[], width: number): number [projects/caelundas/caelundas-web/src/components/calendar-events/calendar-event-row/calendar-event-row.utilities.ts:20]
     ↳ Height of an event row `width` pixels wide: its name and duration, plus a line per wrapped tag line.
```

**224. `CalendarEventChip`** — depth 2 · orphan-root

```text
🚀 CalendarEventChip(properties: Readonly<CalendarEventChipProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-events/calendar-event-chip/calendar-event-chip.tsx:35]
   ↳ Draws an event as its glyphs, with a tooltip of its name; a screen reader gets the name and description in full.
  └─> getEventLabel(event: CalendarEventRecord): EventLabel [projects/caelundas/caelundas-web/src/components/calendar-events/event-glyphs/components/calendar-glyphs/calendar-glyphs.utilities.ts:13]
     ↳ Splits an event's name into symbols and English words, starting where its note says; a cluster is all words.
```

**225. `TimelineNavigation`** — depth ≥ 2 · orphan-root

```text
🚀 TimelineNavigation(properties: Readonly<TimelineNavigationProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/components/timeline-navigation/timeline-navigation.tsx:24]
   ↳ Reports the timeline's own navigation, which only a child of the Gantt can read, to the toolbar above it, and draws…
  └─> useLayoutEffect(…)(): void [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/components/timeline-navigation/timeline-navigation.tsx:40]
```

**226. `colorOf`** — depth 2 · orphan-root

```text
🚀 colorOf(event: CalendarEventRecord): string | null [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.utilities.ts:304]
  └─> findRootColor(…): string | null [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.utilities.ts:143]
     ↳ The color of the first root an event has a tag of, from its deepest tag there.
```

**227. `duration`** — depth 2 · orphan-root

```text
🚀 duration(): number [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups-sort.utilities.ts:122]
  └─> reduce(…)(sum: number, event: CalendarEventRecord): number [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups-sort.utilities.ts:123]
```

**228. `end`** — depth 2 · orphan-root

```text
🚀 end(): number [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups-sort.utilities.ts:124]
  └─> map(…)(event: CalendarEventRecord): number [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups-sort.utilities.ts:124]
```

**229. `compareGroups`** — depth 2 · orphan-root

```text
🚀 compareGroups(left: CalendarGroupBucket, right: CalendarGroupBucket): number [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.utilities.ts:147]
   ↳ Orders groups by their tags' order, the group of events with no key last.
  └─> compareNatural(left: string, right: string): number [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-model/components/event-group-order/event-group-order.utilities.ts:9]
     ↳ Orders text alphanumerically a name at a time along a path, so parents precede children and "Harmonic 2" precedes…
```

**230. `CalendarDayLink`** — depth 2 · orphan-root

```text
🚀 CalendarDayLink(properties: Readonly<CalendarDayLinkProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-day-link/calendar-day-link.tsx:55]
   ↳ A day's heading: a button opening the view below it, and a menu of the day, week and month on a right click.
  └─> map(…)(…): React.JSX.Element [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-day-link/calendar-day-link.tsx:121]
```

**231. `CalendarGroupChip`** — depth 2 · orphan-root

```text
🚀 CalendarGroupChip(properties: Readonly<CalendarGroupChipProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-group-chip/calendar-group-chip.tsx:43]
   ↳ Draws a group as a pill of its icon, name and count, as the table does; a button when given a handler.
  └─> getNameTint(color: null | string, percent?: number): CSSProperties | undefined [projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-name-cell/table-name-cell.utilities.ts:12]
     ↳ The tint of a colored event's name, as the calendar's chips draw it; none without a color.
```

**232. `CalendarGridEvent`** — depth 2 · orphan-root

```text
🚀 CalendarGridEvent(properties: Readonly<CalendarGridEventProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/calendar-grid-event.tsx:41]
   ↳ Draws an hour-view event: a group block as its chip and, open, its events, else its chip, marked when a long event's…
  └─> isEdgeId(id: string): boolean [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-edges/calendar-edges.utilities.ts:42]
     ↳ Whether an event id is a block marking where a long event starts or ends.
```

**233. `CalendarAllDayControl`** — depth 2 · orphan-root

```text
🚀 CalendarAllDayControl(properties: Readonly<CalendarAllDayControlProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-all-day/calendar-all-day-control.tsx:41]
   ↳ An "All day" button: a click steps to the next state, a right click lists all three.
  └─> getNextAllDayMode(mode: AllDayMode): AllDayMode [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-all-day/calendar-all-day.utilities.ts:83]
     ↳ The state after this one, wrapping from every event back to the slim row.
```

**234. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(value: unknown): void [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-all-day/calendar-all-day-control.tsx:94]
  └─> find(…)(candidate: "expanded" | "contracted" | "grouped"): boolean [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-all-day/calendar-all-day-control.tsx:96]
```

**235. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-all-day/calendar-all-day-icons.tsx:139]
  └─> setOpen(…)(previous: ReadonlySet<string>): Set<string> [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-all-day/calendar-all-day-icons.tsx:140]
```

**236. `getRowHeight`** — depth 2 · orphan-root

```text
🚀 getRowHeight(row: Readonly<{ record: CalendarEventRecord; }>, width: number): number [projects/caelundas/caelundas-web/src/components/calendar-events/calendar-overflow-list/calendar-overflow-list.utilities.ts:24]
   ↳ Every row of the list is one event's, as tall as its tags need.
  └─> getEventRowHeight(tags: readonly CalendarEventTag[], width: number): number [projects/caelundas/caelundas-web/src/components/calendar-events/calendar-event-row/calendar-event-row.utilities.ts:20]
     ↳ Height of an event row `width` pixels wide: its name and duration, plus a line per wrapped tag line.
```

**237. `compareStarts`** — depth 2 · orphan-root

```text
🚀 compareStarts(left: CalendarEventRecord, right: CalendarEventRecord): number [projects/caelundas/caelundas-web/src/components/calendar-events/calendar-overflow-list/calendar-overflow-list.utilities.ts:56]
   ↳ Orders events by when they begin, then by name.
  └─> compareNatural(left: string, right: string): number [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-model/components/event-group-order/event-group-order.utilities.ts:9]
     ↳ Orders text alphanumerically a name at a time along a path, so parents precede children and "Harmonic 2" precedes…
```

**238. `CalendarGridNavigation`** — depth ≥ 2 · orphan-root

```text
🚀 CalendarGridNavigation(properties: Readonly<CalendarGridNavigationProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/calendar-grid-navigation.tsx:24]
   ↳ Reports the event calendar's own navigation, which only a child of the calendar can read, to the toolbar above it, and…
  └─> useLayoutEffect(…)(): void [projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/calendar-grid-navigation.tsx:40]
```

**239. `handlePresetSelect`** — depth ≥ 2 · orphan-root

```text
🚀 handlePresetSelect(next: EventFilterQuery): void [projects/caelundas/caelundas-web/src/hooks/use-filter-query/use-filter-query.ts:51]
  └─> toLinkedEventFilter(query: EventFilterQuery): EventFilterQuery [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/event-filter-model/event-filter-tree.utilities.ts:69]
     ↳ An empty tree is kept, not dropped: a link with no filter opens on the default preset.
```

**240. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(event: React.ChangeEvent<HTMLInputElement, HTMLInputElement>): void [projects/caelundas/caelundas-web/src/components/calendar-query/filter-date-range-editor/filter-date-range-editor.tsx:76]
  └─> handleChange(index: 0 | 1, day: string): void [projects/caelundas/caelundas-web/src/components/calendar-query/filter-date-range-editor/filter-date-range-editor.tsx:42]
```

**241. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(event: React.ChangeEvent<HTMLInputElement, HTMLInputElement>): void [projects/caelundas/caelundas-web/src/components/calendar-query/filter-date-range-editor/filter-date-range-editor.tsx:88]
  └─> handleChange(index: 0 | 1, day: string): void [projects/caelundas/caelundas-web/src/components/calendar-query/filter-date-range-editor/filter-date-range-editor.tsx:42]
```

**242. `handleSearchKeyDown`** — depth ≥ 2 · orphan-root

```text
🚀 handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>): void [projects/caelundas/caelundas-web/src/hooks/use-tag-picker/use-tag-picker.ts:79]
  └─> focusSibling(element: HTMLElement, step: number): void [projects/caelundas/caelundas-web/src/hooks/use-tag-picker/use-tag-picker.utilities.ts:12]
     ↳ Moves focus to the row a number of rows from an element, within its list; from the search box, 0 is the first row.
```

**243. `down`** — depth 2 · orphan-root

```text
🚀 down(): void [projects/caelundas/caelundas-web/src/hooks/use-tag-picker/use-tag-picker.ts:112]
  └─> focusSibling(element: HTMLElement, step: number): void [projects/caelundas/caelundas-web/src/hooks/use-tag-picker/use-tag-picker.utilities.ts:12]
     ↳ Moves focus to the row a number of rows from an element, within its list; from the search box, 0 is the first row.
```

**244. `up`** — depth 2 · orphan-root

```text
🚀 up(): void [projects/caelundas/caelundas-web/src/hooks/use-tag-picker/use-tag-picker.ts:126]
  └─> focusSibling(element: HTMLElement, step: number): void [projects/caelundas/caelundas-web/src/hooks/use-tag-picker/use-tag-picker.utilities.ts:12]
     ↳ Moves focus to the row a number of rows from an element, within its list; from the search box, 0 is the first row.
```

**245. `TagRow`** — depth 2 · orphan-root

```text
🚀 TagRow(properties: Readonly<TagRowProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-query/filter-tag-editor/tag-row.tsx:34]
   ↳ Draws one tag's row: a checkbox, its indented name, a handle for tags beneath, and the picks inside when closed.
  └─> describeHandle(row: TagTreeRow): string [projects/caelundas/caelundas-web/src/components/calendar-query/filter-tag-editor/filter-tag-editor.utilities.ts:31]
     ↳ What a row's handle does, as its accessible name: collapse the row when open, expand it when closed.
```

**246. `StripFoldButton`** — depth 2 · orphan-root

```text
🚀 StripFoldButton(properties: Readonly<StripFoldButtonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/strip-fold-button/strip-fold-button.tsx:32]
   ↳ Renders the second button of a folded strip, counting the facets folded away, which unfolds the strip when pressed.
  └─> formatFoldCount(count: number): string [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/strip-fold-button/strip-fold-button.utilities.ts:56]
     ↳ The count button's text: how many facets are folded away, singular for one.
```

**247. `isValue`** — depth 2 · orphan-root

```text
🚀 isValue(node: CascaderNode): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-cascader/filter-cascader.utilities.ts:66]
   ↳ Whether a row is a value that can be ticked, not an attribute or a folder, which only open.
  └─> isOfferedRow(node: Readonly<CascaderNode>): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/calendar-group-strip-items/calendar-group-strip-items.utilities.ts:80]
     ↳ Whether a row can be ticked: any but a folder, which only opens its tags.
```

**248. `onValueChange`** — depth ≥ 2 · orphan-root

```text
🚀 onValueChange(next: string[]): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/facet-chip-menu/facet-chip-menu.utilities.ts:31]
  └─> find(…)(value: string): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/facet-chip-menu/facet-chip-menu.utilities.ts:33]
```

**249. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-field-chip/filter-field-chip.tsx:126]
  └─> focus(segment: "menu" | "operator" | "value"): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-field-chip/filter-field-chip.tsx:73]
```

**250. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-field-chip/filter-field-chip.tsx:137]
  └─> focus(segment: "menu" | "operator" | "value"): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-field-chip/filter-field-chip.tsx:73]
```

**251. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-field-chip/filter-field-chip.tsx:148]
  └─> focus(segment: "menu" | "operator" | "value"): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-field-chip/filter-field-chip.tsx:73]
```

**252. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/group-run-chips/group-run-chips.tsx:174]
  └─> flattenGroupRuns(runs: readonly GroupRun[]): EventGroupLevel[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/calendar-group-strip-runs/calendar-group-strip-runs.utilities.ts:21]
     ↳ The levels again, from runs.
```

**253. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/group-run-chips/group-run-chips.tsx:178]
  └─> flattenGroupRuns(runs: readonly GroupRun[]): EventGroupLevel[] [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/calendar-group-strip-runs/calendar-group-strip-runs.utilities.ts:21]
     ↳ The levels again, from runs.
```

**254. `StripFoldSection`** — depth 2 · orphan-root

```text
🚀 StripFoldSection(properties: Readonly<StripFoldSectionProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/strip-fold-button/strip-fold-section.tsx:25]
   ↳ Renders a strip's chips, whose menus fold the strip, or, once folded, the one button counting them.
  └─> toFoldedStrip(fold: StripFold | undefined, count: number): StripFold | undefined [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/strip-fold-button/strip-fold-button.utilities.ts:76]
     ↳ The fold a strip draws: its own while folded with a facet to fold, none otherwise, so a strip with no facets stays…
```

**255. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(checked: boolean): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-page-strip/components/page-menu/page-menu.tsx:86]
  └─> toLoadedPages(page: number, checked: boolean): number [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-page-strip/calendar-page-strip.utilities.ts:36]
     ↳ The pages loaded after a page is checked or unchecked: pages load from the first on, which stays.
```

**256. `isColumnChoice`** — depth 2 · orphan-root

```text
🚀 isColumnChoice(node: Readonly<CascaderNode>): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/calendar-select-strip.utilities.ts:43]
   ↳ Whether a row can be ticked as a column: not the Tag row, nor a folder.
  └─> isOfferedRow(node: Readonly<CascaderNode>): boolean [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/calendar-group-strip-items/calendar-group-strip-items.utilities.ts:80]
     ↳ Whether a row can be ticked: any but a folder, which only opens its tags.
```

**257. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/components/metric-select-strip/metric-select-strip.tsx:109]
  └─> change(next: readonly string[]): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/components/metric-select-strip/metric-select-strip.tsx:57]
```

**258. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/components/metric-select-strip/metric-select-strip.tsx:116]
  └─> change(next: readonly string[]): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/components/metric-select-strip/metric-select-strip.tsx:57]
```

**259. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous([picked]: string[]): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-view-strip/calendar-view-strip.tsx:117]
  └─> getViewSelection(…): ViewSelection | undefined [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-view-strip/calendar-view-strip.utilities.ts:44]
     ↳ What a view writes to the link, or nothing for a view the data lacks.
```

**260. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(next: ViewSelection): void [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-query-controls/calendar-query-controls.tsx:154]
  └─> toLinkedEventFilter(query: EventFilterQuery): EventFilterQuery [projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/event-filter-model/event-filter-tree.utilities.ts:69]
     ↳ An empty tree is kept, not dropped: a link with no filter opens on the default preset.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `toggleTag` | 8 | `findIndex(…)`, `measureTags`, `filter(…)`, `coverLeaves`, `fillFromLeaves`, `setLeavesById`, `leafIdsIn`, `readPicks` | `projects/caelundas/caelundas-web/src/components/calendar-query/filter-tag-editor/event-filter-tag-tree.utilities.ts:105` |
| `QueryCascader` | 8 | `useScrollExpandedToTop`, `useState(…)`, `toPickModel`, `toRowItems`, `listOpenBranches`, `toSharedProperties`, `createPressHandlers`, `toRowLabel` | `projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader.tsx:89` |
| `loadCalendar` | 8 | `resolveWindows`, `readBasics`, `toEventFilterInput`, `resolveGrouping`, `toQueriedGrouping`, `readCached(…)`, `readCached`, `describeEmptiness` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-loader/calendar-loader.utilities.ts:42` |

<details>
<summary>815 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `createGroupItems` | 8 | `listOfferedValues`, `pickCandidates`, `nestTagItems`, `dropListedRows`, `toTagItemRows`, `describeTagItems`, `toFieldItem`, `attachEdgeRows` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/calendar-group-strip.utilities.ts:96` |
| `CalendarTimeline` | 8 | `useBarDialog`, `useMemo(…)`, `useTimelineGroups`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)`, `useTimelineTree`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/calendar-timeline.tsx:102` |
| `CalendarGroupStrip` | 8 | `useStripLines`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)`, `listGroupChipNames`, `createGroupHandlers`, `getGroupHint` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/calendar-group-strip.tsx:66` |
| `readCalendarSearch` | 7 | `readDisplaySearch`, `toAllDaySearch`, `parseAllDayMode`, `normalizeEventFilter`, `parseGrouping`, `parseMetrics`, `parseSorts` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/calendar-search.utilities.ts:51` |
| `createEventGroupFields` | 7 | `describeRoot`, `createRootIcon`, `map(…)`, `listGroupNodes`, `createTagOptions`, `listOfferedValues`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.utilities.ts:32` |
| `togglePick` | 7 | `scopeFilter`, `findTarget`, `isPickOn`, `nextValue`, `createRuleId`, `replaceRule`, `isRemoved` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-filter/event-query-filter-rules.utilities.ts:48` |
| `useMetricLayout` | 7 | `useMemo(…)`, `useEventMetrics`, `useMemo(…)`, `useMemo(…)`, `useMetricExpansion`, `useMetricGroupRows`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/hooks/use-metric-layout/use-metric-layout.ts:22` |
| `ChartPlot` | 7 | `listChartSeries`, `some(…)`, `buildChartAxis`, `findChartMaximum`, `isMonochrome`, `map(…)`, `findPreviousPaint` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/components/chart-plot/chart-plot.tsx:54` |
| `CalendarCharts` | 7 | `useMetricCatalog`, `useMemo(…)`, `useMetricLayout`, `useMemo(…)`, `findChartsNotice`, `buildChartBars`, `findMetricSortDirection` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts.tsx:36` |
| `useTableRows` | 7 | `useMemo(…)`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)`, `useEffect(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/hooks/use-table-rows/use-table-rows.ts:47` |
| `createViewSortItems` | 7 | `isMetricView`, `createMetricSortItems`, `resolveMetrics`, `createSortItems`, `getSelectedColumnIds`, `restrictGroupFields`, `restrictSortKeys` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:173` |
| `toTimelineRows` | 7 | `toUngroupedRows`, `sortEventGroups`, `buildEventGroups`, `createNodeColors`, `toPending`, `placeGroupRows`, `toLeafBars` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/calendar-timeline.utilities.ts:103` |
| `EventsCalendar` | 7 | `useCalendarNavigation`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)`, `createDatePicker`, `isMetricView` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/events-calendar.tsx:140` |
| `CalendarFilters` | 7 | `useStripLines`, `useFilterQuery`, `countActiveEventFilterRules`, `deriveFilterStrip`, `renderFiltersButton`, `createDateOpener`, `renderFoldButton` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/calendar-filters.tsx:74` |
| `map(…)` | 7 | `iconGroupRun`, `labelGroupRun`, `toMenu`, `toRowValues`, `toGroupValue`, `getCollapseHandlers`, `pathGroupRun` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/group-run-chips/group-run-chips.tsx:143` |
| `CalendarSortStrip` | 7 | `useMetricCatalog`, `useStripLines`, `useMemo(…)`, `useMemo(…)`, `toSortValue`, `listSortNames`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.tsx:72` |
| `CalendarViewStrip` | 7 | `useMemo(…)`, `listViewChoices`, `map(…)`, `findActiveViewId`, `find(…)`, `find(…)`, `some(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-view-strip/calendar-view-strip.tsx:52` |
| `CalendarQueryControls` | 7 | `useMetricCatalog`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)`, `getDefaultFilter`, `isMetricView`, `resolveMetrics` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-query-controls/calendar-query-controls.tsx:85` |
| `readStroke` | 6 | `isHexadecimalColor`, `isFiniteNumber`, `normalizeHexadecimalColor`, `clampNumber`, `map(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/use-night-sky/use-night-sky.utilities.ts:295` |
| `useNightSky` | 6 | `useWindowSize`, `useSyncExternalStore(…)`, `useMemo(…)`, `useEffect(…)`, `useEffect(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/hooks/use-night-sky/use-night-sky.ts:33` |
| `readDisplaySearch` | 6 | `parseColumns`, `toFoldSearch`, `parseFoldedStrips`, `parseTimelineScale`, `parseCalendarSymbols`, `parseCalendarView` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/calendar-search.utilities.ts:153` |
| `applySkyLeaf` | 6 | `toConstellationsChange`, `toggleFigure`, `toResetChange`, `find(…)`, `find(…)`, `toSkyParameterChange` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-display-menu/calendar-display-sky.utilities.ts:43` |
| `DatePickerPanel` | 6 | `useState(…)`, `useState(…)`, `resolveMode`, `toLocalDate`, `isGridMode`, `getLayoutHint` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:48` |
| `useEventMetrics` | 6 | `getDayRange`, `formatCalendarDate`, `toEventFilterInput`, `toEventGroupingInput`, `toZonedMidnight`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/hooks/use-metric-layout/hooks/use-event-metrics/use-event-metrics.ts:32` |
| `splitParent` | 6 | `scopeLevel`, `collectGroups`, `listLevelKeys`, `formatDerivedKey`, `describeGroup`, `toGroupNodes` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.utilities.ts:366` |
| `CalendarTable` | 6 | `useMemo(…)`, `useTableRows`, `useMemo(…)`, `getTableWidth`, `useLayoutEffect(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/calendar-table.tsx:72` |
| `summarizeTags` | 6 | `pickShortestRows`, `map(…)`, `findCommonPath`, `find(…)`, `find(…)`, `labelRows` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-model/components/event-group-tags/event-group-tags.utilities.ts:68` |
| `labelRows` | 6 | `splitRows`, `listLeafIds`, `findCommonPath`, `find(…)`, `countTags`, `pluralize` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-model/components/event-group-tags/event-group-tags.utilities.ts:140` |
| `useTimelineGroups` | 6 | `useMemo(…)`, `useMemo(…)`, `useMemo(…)`, `map(…)`, `useMemo(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/hooks/use-timeline-tree/hooks/use-timeline-groups/use-timeline-groups.ts:27` |
| `CalendarAllDayIcons` | 6 | `useState(…)`, `partitionGroups`, `useFittingCount`, `map(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-all-day/calendar-all-day-icons.tsx:40` |
| `CalendarGrid` | 6 | `useMemo(…)`, `useMemo(…)`, `useCalendarClusters`, `useCalendarGridRenderers`, `toEventCalendarView`, `getViewLayout` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/calendar-grid.tsx:73` |
| `replaceGroupRun` | 6 | `resolveEventGrouping`, `spliceRun`, `wantLevels`, `map(…)`, `getRootGrouping`, `every(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/calendar-group-strip-replace/calendar-group-strip-replace.utilities.ts:86` |
| `GroupRunChips` | 6 | `flattenGroupRuns`, `map(…)`, `getRootGrouping`, `toMenu`, `getCollapseHandlers`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/group-run-chips/group-run-chips.tsx:70` |
| `map(…)` | 6 | `getSortChipIcon`, `labelSortChip`, `createFacetMenu`, `toSortValue`, `createSortChipActions`, `pathSort` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.tsx:162` |
| `IndexPage` | 6 | `useMemo(…)`, `useMemo(…)`, `getDefaultCalendarView`, `readTimeZone`, `useCalendarSearch`, `parseAllDayMode` | `projects/caelundas/caelundas-web/src/routes/index.tsx:117` |
| `readNightSkyOverrides` | 5 | `normalizeHexadecimalColor`, `readNumber`, `readConstellationNames`, `readStrokes`, `clampNumber` | `projects/caelundas/caelundas-web/src/hooks/use-night-sky/use-night-sky.utilities.ts:111` |
| `toTagField` | 5 | `isNumericFacet`, `describeRoot`, `createRootIcon`, `createTagOptions`, `listOfferedValues` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/event-filter-model/event-filter-fields.utilities.ts:224` |
| `applyGroupRules` | 5 | `listGroupPicks`, `scopeFilter`, `rewriteNodes`, `createOwnedId`, `isSameValues` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.utilities.ts:27` |
| `toParentRow` | 5 | `countPicked`, `toParentItems`, `toBoxState`, `toSplitLevel`, `toCountBadge` | `projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader-parent.utilities.ts:95` |
| `createDisplayItems` | 5 | `describeItems`, `map(…)`, `toIcon`, `isMetricView`, `createSkyItems` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-display-menu/calendar-display-menu.utilities.ts:97` |
| `SkeletonColumns` | 5 | `listKeys`, `map(…)`, `map(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/components/skeleton-columns/skeleton-columns.tsx:25` |
| `reduceGroupActions` | 5 | `setLevelsExpanded`, `keepPickedGroups`, `registerTableGroups`, `resetTableGroups`, `toggleExpanded` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.utilities.ts:109` |
| `useEffect(…)` | 5 | `findEventMetrics`, `parseMetricsKey`, `rememberEventMetrics`, `then(…)`, `then(…)` | `projects/caelundas/caelundas-web/src/hooks/use-metric-layout/hooks/use-event-metrics/use-event-metrics.ts:69` |
| `describeLevel` | 5 | `find(…)`, `find(…)`, `nameLevel`, `onlyLevel`, `skipLevel` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.utilities.ts:208` |
| `useMemo(…)` | 5 | `listTableEvents`, `createTagRanks`, `sortEventGroups`, `buildEventGroups`, `sortListedEvents` | `projects/caelundas/caelundas-web/src/hooks/use-table-rows/use-table-rows.ts:60` |
| `useMemo(…)` | 5 | `listGroupIds`, `map(…)`, `listFirstPath`, `toResetKey`, `listGroupLevels` | `projects/caelundas/caelundas-web/src/hooks/use-table-rows/use-table-rows.ts:74` |
| `listTimingPicks` | 5 | `formatCalendarDate`, `readLocalWeekday`, `readLocalHour`, `range`, `formatDuration` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-filter/event-query-filter.utilities.ts:96` |
| `buildGroupSections` | 5 | `getRootGrouping`, `toGroupValue`, `buildTagItems`, `formatPeriodValue`, `select` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-group/event-query-group.utilities.ts:32` |
| `createSortItems` | 5 | `createKeyItems`, `createGroupItems`, `filter(…)`, `find(…)`, `prefixTagItem` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:137` |
| `createColorScheme` | 5 | `find(…)`, `paintRoots`, `paintTags`, `paintValues`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.utilities.ts:34` |
| `getEventBlocks` | 5 | `formatCalendarDate`, `getMillisecondOfDay`, `createBlock`, `getStartEdge`, `getEndEdge` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-edges/calendar-edges.utilities.ts:81` |
| `sortCalendarGroups` | 5 | `listApplicableSorts`, `measureGroup`, `numberTexts`, `toSorted(…)`, `orderEvents` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups-sort.utilities.ts:20` |
| `useCalendarClusters` | 5 | `useMemo(…)`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-grid-renderers/hooks/use-calendar-clusters/use-calendar-clusters.ts:31` |
| `CalendarBlockSpans` | 5 | `placeSpans`, `getSpansOf`, `getSubGroups`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-group-block/calendar-block-spans.tsx:46` |
| `map(…)` | 5 | `getNameTint`, `getEventOutline`, `formatEventRange`, `formatEventTime`, `describeEvent` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-group-chip/components/calendar-group-list/calendar-group-list.tsx:67` |
| `CalendarMonth` | 5 | `useMemo(…)`, `useMemo(…)`, `formatCalendarDate`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-month/calendar-month.tsx:42` |
| `markStripLines` | 5 | `getItems`, `setFlags`, `map(…)`, `map(…)`, `getLineFlags` | `projects/caelundas/caelundas-web/src/hooks/use-strip-lines/use-strip-lines.utilities.ts:48` |
| `moveRuleField` | 5 | `listRules`, `find(…)`, `filter(…)`, `rewriteRules`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-field-chip/filter-field-chip.utilities.ts:61` |
| `labelGroupRun` | 5 | `find(…)`, `map(…)`, `findRunNodes`, `collectRunTags`, `summarizeTags` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/calendar-group-strip-runs/calendar-group-strip-runs.utilities.ts:52` |
| `pathGroupRun` | 5 | `find(…)`, `map(…)`, `findRunNodes`, `collectRunTags`, `summarizeTags` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/calendar-group-strip-runs/calendar-group-strip-runs.utilities.ts:101` |
| `CalendarSelectStrip` | 5 | `useMemo(…)`, `useMemo(…)`, `resolveColumns`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/calendar-select-strip.tsx:44` |
| `MetricSelectStrip` | 5 | `useMetricCatalog`, `useMemo(…)`, `map(…)`, `flatMap(…)`, `toMetricValue` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/components/metric-select-strip/metric-select-strip.tsx:44` |
| `dropUnofferedTags` | 5 | `cleanColumns`, `listUnoffered`, `cleanFilter`, `cleanGrouping`, `cleanSorts` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/calendar-search-flags.utilities.ts:99` |
| `loader` | 5 | `getCalendarReloadKey`, `validateCalendarSearch`, `loadCalendar`, `dropUnofferedTags`, `createEventGroupFields` | `projects/caelundas/caelundas-web/src/routes/index.tsx:73` |
| `getViewWindows` | 4 | `joinPeriods`, `getTimelineDays`, `getVisibleDays`, `shiftDays` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities.ts:54` |
| `getTagStates` | 4 | `measureTags`, `coverLeaves`, `fillFromLeaves`, `numberAt` | `projects/caelundas/caelundas-web/src/components/calendar-query/filter-tag-editor/event-filter-tag-tree.utilities.ts:49` |
| `coverLeaves` | 4 | `numberAt`, `map(…)`, `filter(…)`, `setLeavesById` | `projects/caelundas/caelundas-web/src/components/calendar-query/filter-tag-editor/event-filter-tag-tree.utilities.ts:198` |
| `isPickOn` | 4 | `findRule`, `scopeFilter`, `toTexts`, `every(…)` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-filter/event-query-filter-rules.utilities.ts:13` |
| `toRowItems` | 4 | `toRows`, `listBranchLeaves`, `toParentItems`, `toSplitItems` | `projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader-press.utilities.ts:113` |
| `CalendarLayoutMenu` | 4 | `useCalendarDisplay`, `toLayoutValue`, `toOpenBranches`, `createLayoutItems` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-layout-menu/calendar-layout-menu.tsx:47` |
| `SkeletonChartCard` | 4 | `map(…)`, `map(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/components/skeleton-chart-card/skeleton-chart-card.tsx:22` |
| `DatePickerPeriods` | 4 | `useState(…)`, `listPeriodCells`, `formatGridCursor`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/components/date-picker-periods/date-picker-periods.tsx:36` |
| `DatePickerWeeks` | 4 | `useState(…)`, `listWeekCells`, `formatMonthCursor`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/components/date-picker-weeks/date-picker-weeks.tsx:33` |
| `toTableRows` | 4 | `appendEvents`, `toSorted(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/calendar-table.utilities.ts:289` |
| `describeEmptiness` | 4 | `some(…)`, `readCached(…)`, `readCached`, `some(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-loader/calendar-loader.utilities.ts:88` |
| `useCalendarNavigation` | 4 | `isDayShown`, `formatCalendarDate`, `useMemo(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-navigation/use-calendar-navigation.ts:19` |
| `buildChartBars` | 4 | `findWhole`, `readGroupValue`, `formatMetricChange`, `toSegments` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts.utilities.ts:41` |
| `colorMetricGroups` | 4 | `map(…)`, `deriveChildColor`, `readOklch`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts.utilities.ts:79` |
| `CalendarTotals` | 4 | `useMetricCatalog`, `useMetricLayout`, `toTotalsCards`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-totals/calendar-totals.tsx:29` |
| `buildEventGroups` | 4 | `describeLevel`, `toSorted(…)`, `splitParent`, `promoteGroups` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.utilities.ts:39` |
| `map(…)` | 4 | `getEventIndent`, `isPositionColumn`, `isTimeColumn`, `getCellText` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-event-row/table-event-row.tsx:53` |
| `TableGroupRow` | 4 | `useMemo(…)`, `getGroupHeight`, `getGroupTop`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-group-row/table-group-row.tsx:41` |
| `planStickyRows` | 4 | `getBoundaries`, `map(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/table-sticky.utilities.ts:52` |
| `VirtualList` | 4 | `useMemo(…)`, `getVirtualWindow`, `useEffect(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/virtual-list/virtual-list.tsx:51` |
| `CalendarEventRow` | 4 | `getEventLabel`, `formatEventTime`, `formatDuration`, `formatEventSpan` | `projects/caelundas/caelundas-web/src/components/calendar-events/calendar-event-row/calendar-event-row.tsx:38` |
| `getVisibleTimelineRows` | 4 | `getVirtualWindow`, `getRowOffsets`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/components/timeline-window/calendar-timeline-window.utilities.ts:18` |
| `clusterRow` | 4 | `toSorted(…)`, `collectRun`, `toCluster`, `previewEvents` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/components/timeline-clusters/calendar-timeline-clusters.utilities.ts:56` |
| `paintRoots` | 4 | `pickColor`, `readDepth`, `buildTagTree`, `paintNode` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.utilities.ts:259` |
| `paintTags` | 4 | `readDepth`, `buildTagTree`, `pickTops`, `paintNode` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.utilities.ts:313` |
| `collectBuckets` | 4 | `isDefaultGrouping`, `createGroupOf`, `getPrimaryKey`, `createBucket` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.utilities.ts:112` |
| `collectRuns` | 4 | `toSorted(…)`, `formatCalendarDate`, `placeEvent`, `getRunDay` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-grid-renderers/hooks/use-calendar-clusters/calendar-clusters.utilities.ts:54` |
| `useCalendarGridRenderers` | 4 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-grid-renderers/use-calendar-grid-renderers.ts:28` |
| `useTagPicker` | 4 | `useState(…)`, `toTagTreeRows`, `withoutFolders`, `getTagStates` | `projects/caelundas/caelundas-web/src/hooks/use-tag-picker/use-tag-picker.ts:25` |
| `createFilterItems` | 4 | `listPickFields`, `nestOptions`, `nestZodiacNodes`, `createTagParent` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-cascader/filter-cascader.utilities.ts:36` |
| `toFilterQuery` | 4 | `listPickFields`, `some(…)`, `map(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-cascader/filter-cascader.utilities.ts:75` |
| `anonymous` | 4 | `toFilterValue`, `toFilterQuery`, `toTaggedIds`, `keepHiddenValues` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-cascader/filter-cascader.tsx:101` |
| `FilterFieldName` | 4 | `useMemo(…)`, `useMemo(…)`, `map(…)`, `createFacetMenu` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-field-chip/filter-field-name.tsx:40` |
| `createGroupHandlers` | 4 | `map(…)`, `getRootGrouping`, `toRowValues`, `toGroupValue` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/calendar-group-strip-replace/calendar-group-strip-replace.utilities.ts:29` |
| `applyValues` | 4 | `filter(…)`, `toTaggedIds`, `replaceGroupRun`, `toGroupingChange` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/calendar-group-strip-replace/calendar-group-strip-replace.utilities.ts:52` |
| `iconGroupRun` | 4 | `find(…)`, `collectRunTags`, `summarizeTags`, `findRunNodes` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/calendar-group-strip-runs/calendar-group-strip-runs.utilities.ts:35` |
| `SelectStripFlow` | 4 | `useStripLines`, `toFoldedStrip`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/components/select-strip-flow/select-strip-flow.tsx:32` |
| `findEvents` | 3 | `queryApi`, `toPeriodInput`, `toEventRecord` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/events-api/events-api.utilities.ts:75` |
| `useEffect(…)` | 3 | `catch(…)`, `then(…)`, `queryApi` | `projects/caelundas/caelundas-web/src/hooks/use-night-sky/use-night-sky.ts:69` |
| `formatMetricChange` | 3 | `toChangePercent`, `formatChangePercent`, `formatDelta` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/calendar-metrics.utilities.ts:50` |
| `resolveMetrics` | 3 | `isMetricView`, `filter(…)`, `listChartMetrics` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/calendar-metrics.utilities.ts:187` |
| `toEventFilterInput` | 3 | `toRuleInput`, `pushWritten`, `joinInputs` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/event-filter-model/event-filter-input.utilities.ts:16` |
| `getPeriod` | 3 | `addCalendarDays`, `toUtc`, `getMonthSpan` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:119` |
| `getPickerRange` | 3 | `toDay`, `getPeriod`, `getViewWindows` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:144` |
| `listWeekCells` | 3 | `getPeriod`, `formatWeekLabel`, `addCalendarDays` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:221` |
| `toWindowSearch` | 3 | `isMetricView`, `countRangeDays`, `fitScale` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:286` |
| `fitScale` | 3 | `parseCalendarDate`, `getViewWindows`, `toUtc` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:318` |
| `toGlyphParts` | 3 | `toCharacters`, `readNamedIcon`, `appendSymbol` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-glyphs/components/calendar-icons/calendar-icons.utilities.ts:19` |
| `toTagTreeRows` | 3 | `readDepth`, `toTagTreeRow`, `countSelectedBelow` | `projects/caelundas/caelundas-web/src/components/calendar-query/filter-tag-editor/event-filter-tag-tree.utilities.ts:131` |
| `toTagTreeRow` | 3 | `readDepth`, `readFolder`, `readName` | `projects/caelundas/caelundas-web/src/components/calendar-query/filter-tag-editor/event-filter-tag-tree.utilities.ts:414` |
| `resolveEventGrouping` | 3 | `find(…)`, `resolveLevel`, `isAllowed` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.utilities.ts:140` |
| `dropHiddenSorts` | 3 | `restrictSortKeys`, `restrictGroupFields`, `isSortOfColumn` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/calendar-select-strip-scope.utilities.ts:14` |
| `restrictFilterFields` | 3 | `isTagSelected`, `map(…)`, `isDerivedFieldSelected` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/calendar-select-strip-scope.utilities.ts:70` |
| `listOwnedValues` | 3 | `scopeFilter`, `readOwnedField`, `readValues` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.utilities.ts:203` |
| `rewriteNodes` | 3 | `readOwnedField`, `isSameValues`, `readValues` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.utilities.ts:254` |
| `anonymous` | 3 | `findOpened`, `isSearching`, `scrollRowToTop` | `projects/caelundas/caelundas-web/src/hooks/use-tag-picker/hooks/use-scroll-expanded-to-top/use-scroll-expanded-to-top.utilities.ts:37` |
| `ParentBox` | 3 | `toBoxDisabled`, `toBoxLabel`, `toBoxClassName` | `projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/components/parent-box/parent-box.tsx:46` |
| `closeParentOnLeft` | 3 | `findLeftTarget`, `findIndex(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader.utilities.ts:10` |
| `createPickModel` | 3 | `listBranchTargets`, `flatMap(…)`, `findFullBranches` | `projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader.utilities.ts:62` |
| `findFullBranches` | 3 | `listPostOrder`, `coverOf`, `toState` | `projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader.utilities.ts:151` |
| `settleFullBranches` | 3 | `listPostOrder`, `every(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader.utilities.ts:292` |
| `settleBranchPress` | 3 | `flatMap(…)`, `filter(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader.utilities.ts:459` |
| `toPickModel` | 3 | `resolveSelectable`, `createTagPickModel`, `createPickModel` | `projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader-press.utilities.ts:74` |
| `toggleFigure` | 3 | `listShownFigures`, `isZodiacWhole`, `nameEach` | `projects/caelundas/caelundas-web/src/hooks/use-night-sky/hooks/use-night-sky-controls/night-sky-controls.utilities.ts:73` |
| `sky` | 3 | `toVisibilityChange`, `toEclipticChange`, `applySkyLeaf` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-display-menu/calendar-display-menu.utilities.ts:75` |
| `toDisplayValue` | 3 | `isMetricView`, `describeConstellations`, `toSkyValue` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-display-menu/calendar-display-menu.utilities.ts:172` |
| `CalendarDisplayMenu` | 3 | `useCalendarDisplay`, `createDisplayItems`, `toDisplayValue` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-display-menu/calendar-display-menu.tsx:45` |
| `MetricCatalogProvider` | 3 | `toCatalogStatus`, `useMemo(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/components/metric-catalog-provider/metric-catalog-provider.tsx:33` |
| `useEffect(…)` | 3 | `then(…)`, `then(…)`, `readMetricCatalog` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/components/metric-catalog-provider/metric-catalog-provider.tsx:65` |
| `SkeletonTimeline` | 3 | `map(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/components/skeleton-timeline/skeleton-timeline.tsx:27` |
| `DatePickerModes` | 3 | `listOfferedModes`, `filter(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/components/date-picker-modes/date-picker-modes.tsx:30` |
| `createTableNavigation` | 3 | `getDayRange`, `formatCalendarDate`, `addCalendarDays` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/calendar-table.utilities.ts:39` |
| `getCellText` | 3 | `getTagCellText`, `formatEventDuration`, `formatCellTime` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/calendar-table.utilities.ts:102` |
| `listTableEvents` | 3 | `getDayRange`, `formatCalendarDate`, `getDayListing` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/calendar-table.utilities.ts:223` |
| `readConstants` | 3 | `describeDataset`, `findPresets`, `toPreset` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-loader/calendar-loader.utilities.ts:196` |
| `resolveGrouping` | 3 | `createEventGroupFields`, `resolveEventGrouping`, `getDefaultGrouping` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-loader/calendar-loader.utilities.ts:224` |
| `describeMetricGroups` | 3 | `toSorted(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/components/calendar-metrics-tree/calendar-metrics-tree.utilities.ts:20` |
| `compareMetricGroups` | 3 | `getSortMetric`, `readValue`, `compareNatural` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/components/calendar-metrics-tree/calendar-metrics-tree.utilities.ts:149` |
| `cycleMetricSort` | 3 | `findMetricSortDirection`, `map(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts.utilities.ts:135` |
| `toSegments` | 3 | `listParts`, `findMetricValue`, `formatShare` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts.utilities.ts:326` |
| `buildChartAxis` | 3 | `pickDurationUnit`, `pickTickStep`, `from(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts-axis.utilities.ts:21` |
| `ChartBarTooltip` | 3 | `find(…)`, `limitTooltipRows`, `isMonochrome` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/components/chart-bar-tooltip/chart-bar-tooltip.tsx:30` |
| `TotalsChange` | 3 | `formatMetricChange`, `formatMetricValue`, `formatMetricValueCompact` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-totals/components/totals-change/totals-change.tsx:31` |
| `TotalsSubtotal` | 3 | `readRowFigures`, `formatMetricValue`, `formatMetricValueCompact` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-totals/components/totals-subtotal/totals-subtotal.tsx:43` |
| `formatEventWhen` | 3 | `formatEventStamp`, `formatEventSpan`, `formatDuration` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-format/calendar-format.utilities.ts:131` |
| `compareBy` | 3 | `rankGroup`, `compareNatural`, `measureGroup` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.utilities.ts:150` |
| `TableColumnHeads` | 3 | `map(…)`, `filter(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.tsx:33` |
| `listEventTags` | 3 | `collectFieldTagIds`, `toQueryTag`, `nestZodiacDimensions` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/event-query-menu.utilities.ts:50` |
| `buildFilterSections` | 3 | `buildTagItems`, `listTimingPicks`, `isPickOn` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-filter/event-query-filter.utilities.ts:36` |
| `labelGroupLevel` | 3 | `find(…)`, `find(…)`, `nameTags` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/calendar-group-strip.utilities.ts:183` |
| `toGrouping` | 3 | `resolveEventGrouping`, `placeLevels`, `wantLevels` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/calendar-group-strip.utilities.ts:206` |
| `toGroupingChange` | 3 | `toGrouping`, `getRootGrouping`, `every(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/calendar-group-strip.utilities.ts:218` |
| `anonymous` | 3 | `toGroupValue`, `toGroupingChange`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-group/event-query-group.utilities.ts:41` |
| `describe` | 3 | `select`, `splitTag(…)`, `splitTag` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-group/event-query-group.utilities.ts:60` |
| `splitTag` | 3 | `listLeafIds`, `filter(…)`, `toSplitLevel` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-group/event-query-group.utilities.ts:100` |
| `toSorts` | 3 | `filter(…)`, `map(…)`, `parseSortToken` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:388` |
| `buildSortSections` | 3 | `toSortValue`, `buildTagItems`, `listTimingChoices` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-sort/event-query-sort.utilities.ts:34` |
| `EventQueryContent` | 3 | `buildGroupSections`, `buildSortSections`, `buildFilterSections` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/event-query-content.tsx:32` |
| `CalendarEventCard` | 3 | `getEventLabel`, `getCardGlyphs`, `formatEventWhen` | `projects/caelundas/caelundas-web/src/components/calendar-events/calendar-event-card/calendar-event-card.tsx:26` |
| `EventQueryItems` | 3 | `buildGroupSections`, `buildSortSections`, `buildFilterSections` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-items/event-query-items.tsx:28` |
| `measure` | 3 | `getVisibleTimelineRows`, `readRowBoxes`, `readViewport` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/calendar-timeline.utilities.ts:167` |
| `useMemo(…)` | 3 | `createRowLabelRenderer(…)`, `createRowLabelRenderer`, `getLevelIcons` | `projects/caelundas/caelundas-web/src/hooks/use-timeline-tree/hooks/use-timeline-groups/use-timeline-groups.ts:67` |
| `measureTreeWidths` | 3 | `map(…)`, `measureRow`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/components/timeline-tree-width/timeline-tree-width.utilities.ts:55` |
| `createTimelineLayout` | 3 | `getClusterSpan`, `packTimelineLanes`, `clusterTimelineBars` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/components/timeline-lanes/calendar-timeline-lanes.utilities.ts:21` |
| `useMemo(…)` | 3 | `toTimelineRows`, `createEventGroupFields`, `createTagRanks` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/calendar-timeline.tsx:133` |
| `paintNode` | 3 | `pickColor`, `deriveChildColor`, `readOklch` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.utilities.ts:220` |
| `placeSpans` | 3 | `toSorted(…)`, `closeCluster`, `placeInLane` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-group-block/calendar-group-block.utilities.ts:74` |
| `getTagPlace` | 3 | `map(…)`, `filter(…)`, `flatMap(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups-sort.utilities.ts:79` |
| `groupCalendarEvents` | 3 | `collectBuckets`, `getDominantColor`, `sortCalendarGroups` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.utilities.ts:68` |
| `clusterEvents` | 3 | `collectRuns`, `mergeRuns`, `toSorted(…)` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-grid-renderers/hooks/use-calendar-clusters/calendar-clusters.utilities.ts:22` |
| `useMemo(…)` | 3 | `getViewWindows`, `addEdgeBlocks`, `clusterEvents` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-grid-renderers/hooks/use-calendar-clusters/use-calendar-clusters.ts:51` |
| `getSubGroups` | 3 | `isDefaultGrouping`, `groupCalendarEvents`, `some(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-group-chip/components/calendar-open-groups/calendar-open-groups.utilities.ts:50` |
| `CalendarBlockEvent` | 3 | `getNameTint`, `getEventOutline`, `formatEventRange` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-group-block/calendar-block-event.tsx:27` |
| `map(…)` | 3 | `getSpanStyle`, `getNameTint`, `getEventOutline` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-group-block/calendar-block-spans.tsx:87` |
| `CalendarOpenGroups` | 3 | `useState(…)`, `getSubGroups`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-group-chip/components/calendar-open-groups/calendar-open-groups.tsx:67` |
| `useMemo(…)` | 3 | `getAllDayRecords`, `formatCalendarDate`, `groupCalendarEvents` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-all-day/calendar-all-day.tsx:57` |
| `indexMonthEvents` | 3 | `getEventDays`, `fileByWeek`, `clampDays` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-month/calendar-month.utilities.ts:53` |
| `useFilterQuery` | 3 | `getDefaultFilter`, `isSameEventFilter`, `toLinkedEventFilter` | `projects/caelundas/caelundas-web/src/hooks/use-filter-query/use-filter-query.ts:21` |
| `FilterTagEditor` | 3 | `useTagPicker`, `useScrollExpandedToTop`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/filter-tag-editor/filter-tag-editor.tsx:29` |
| `deriveFilterStrip` | 3 | `listFoldedFilterNames`, `toFoldedStrip`, `hasChipsAfterHead` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/calendar-filters.utilities.ts:45` |
| `toFilterValue` | 3 | `find(…)`, `listPickFields`, `toPickedValues` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-cascader/filter-cascader.utilities.ts:123` |
| `FilterCascader` | 3 | `useMemo(…)`, `useMemo(…)`, `toFilterValue` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-cascader/filter-cascader.tsx:45` |
| `FilterFieldChip` | 3 | `find(…)`, `findRuleOperator`, `isRequiredFilterRule` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-field-chip/filter-field-chip.tsx:50` |
| `listGroupChipNames` | 3 | `hasGroupRows`, `listPickedGroups`, `labelGroupRun` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/calendar-group-strip-runs/calendar-group-strip-runs.utilities.ts:74` |
| `onPick` | 3 | `filter(…)`, `toTaggedIds`, `replaceGroupRun` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/group-run-chips/group-run-chips.tsx:97` |
| `PickedGroupChips` | 3 | `hasGroupRows`, `listPickedGroups`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/picked-group-chips/picked-group-chips.tsx:27` |
| `PageMenu` | 3 | `map(…)`, `map(…)`, `from(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-page-strip/components/page-menu/page-menu.tsx:29` |
| `CalendarPageStrip` | 3 | `useStripLines`, `getPageCount`, `clampPages` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-page-strip/calendar-page-strip.tsx:34` |
| `createColumnItems` | 3 | `map(…)`, `createGroupItems`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/calendar-select-strip.utilities.ts:20` |
| `toMetricList` | 3 | `parseMetrics`, `filter(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/components/metric-select-strip/metric-select-strip.utilities.ts:12` |
| `anonymous` | 3 | `toSorts`, `keepHiddenValues`, `toSortValue` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.tsx:138` |
| `resolveViews` | 3 | `resolveRules`, `resolveGroup`, `resolveSort` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-view-strip/calendar-view-strip.utilities.ts:68` |
| `useMemo(…)` | 3 | `createEventFilterFields`, `restrictFilterFields`, `getSelectedColumnIds` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-query-controls/calendar-query-controls.tsx:113` |
| `describeNightSkyProblems` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/hooks/use-night-sky/use-night-sky.utilities.ts:31` |
| `findUnknownConstellationNames` | 2 | `normalizeConstellationName`, `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/use-night-sky/use-night-sky.utilities.ts:49` |
| `readConstellationNames` | 2 | `filter(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/hooks/use-night-sky/use-night-sky.utilities.ts:268` |
| `findFacets` | 2 | `queryApi`, `toPeriodInput` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/events-api/events-api.utilities.ts:98` |
| `select` | 2 | `toNightSkyDrawing`, `readNightSkyOverrides` | `projects/caelundas/caelundas-web/src/hooks/use-night-sky/use-night-sky.ts:40` |
| `useEffect(…)` | 2 | `describeNightSkyProblems`, `findUnknownConstellationNames` | `projects/caelundas/caelundas-web/src/hooks/use-night-sky/use-night-sky.ts:104` |
| `NightSkyBackdropMount` | 2 | `useNightSky`, `useNightSkyOpacity` | `projects/caelundas/caelundas-web/src/components/calendar-appearance/night-sky-backdrop/night-sky-backdrop-mount.tsx:23` |
| `formatMetricValue` | 2 | `formatDurationSpan`, `formatInstant` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/calendar-metrics.utilities.ts:82` |
| `getMetricOptions` | 2 | `filter(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/calendar-metrics.utilities.ts:107` |
| `write` | 2 | `toFoldSearch`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/strip-fold-button/strip-fold-button.utilities.ts:29` |
| `parseFoldedStrips` | 2 | `map(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/strip-fold-button/strip-fold-button.utilities.ts:63` |
| `validateCalendarSearch` | 2 | `readCalendarSearch`, `readSkyValue` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/calendar-search.utilities.ts:75` |
| `listPeriodCells` | 2 | `getPeriod`, `describeCell` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:192` |
| `appendSymbol` | 2 | `readSymbol`, `appendText` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-glyphs/components/calendar-icons/calendar-icons.utilities.ts:40` |
| `readSymbol` | 2 | `findSymbolFiles`, `toIcons` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-glyphs/components/calendar-icons/calendar-icons.utilities.ts:121` |
| `EventGlyphs` | 2 | `toGlyphParts`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-glyphs/event-glyphs.tsx:24` |
| `getTagLead` | 2 | `getTagGlyph`, `isIconName` | `projects/caelundas/caelundas-web/src/components/calendar-events/tag-pill-label/tag-pill-label.utilities.ts:57` |
| `TagLead` | 2 | `getTagLead`, `getLeadMode` | `projects/caelundas/caelundas-web/src/components/calendar-events/tag-lead/tag-lead.tsx:31` |
| `measureTags` | 2 | `readDepth`, `numberAt` | `projects/caelundas/caelundas-web/src/components/calendar-query/filter-tag-editor/event-filter-tag-tree.utilities.ts:302` |
| `readPicks` | 2 | `leafIdsIn`, `isTakenIn` | `projects/caelundas/caelundas-web/src/components/calendar-query/filter-tag-editor/event-filter-tag-tree.utilities.ts:367` |
| `describeAlsoUnder` | 2 | `readAlsoUnder`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/filter-tag-editor/filter-tag-editor.utilities.ts:13` |
| `nextValue` | 2 | `filter(…)`, `toTexts` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-filter/event-query-filter-rules.utilities.ts:142` |
| `syncGroupingFromFilter` | 2 | `listOwnedValues`, `syncLevel` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.utilities.ts:58` |
| `useCalendarSearch` | 2 | `useMemo(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:26` |
| `handleAllDayModeChange` | 2 | `updateSearch`, `toAllDaySearch` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:65` |
| `search` | 2 | `dropHiddenSorts`, `getSelectedColumnIds` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:75` |
| `handleDateChange` | 2 | `updateSearch`, `formatCalendarDate` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:89` |
| `handleRangeChange` | 2 | `updateSearch`, `toWindowSearch` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:118` |
| `useCalendarDisplay` | 2 | `useCalendarSearch`, `useNightSkySettings` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-display/use-calendar-display.ts:14` |
| `BranchSplitButton` | 2 | `toSplitLabel`, `toSplitPressed` | `projects/caelundas/caelundas-web/src/components/calendar-query/branch-split-button/branch-split-button.tsx:43` |
| `settle` | 2 | `settleBranchPress`, `settleFullBranches` | `projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader.utilities.ts:89` |
| `findLeftTarget` | 2 | `listDrawnRows`, `findIndex(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader.utilities.ts:178` |
| `listBranchLeaves` | 2 | `listPostOrder`, `uniqueLeaves` | `projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader-split.utilities.ts:64` |
| `toggleSplit` | 2 | `isSplitFull`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader-split.utilities.ts:90` |
| `toSplitItems` | 2 | `toSplitLevel`, `countPicked` | `projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader-split.utilities.ts:102` |
| `isZodiacWhole` | 2 | `filter(…)`, `every(…)` | `projects/caelundas/caelundas-web/src/hooks/use-night-sky/hooks/use-night-sky-controls/night-sky-controls.utilities.ts:136` |
| `createSkyItems` | 2 | `createSliderItem`, `createSettingsBranch` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-display-menu/calendar-display-sky.utilities.ts:84` |
| `toSkyValue` | 2 | `listShownFigures`, `findNearestStep` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-display-menu/calendar-display-sky.utilities.ts:151` |
| `createSettingsBranch` | 2 | `createSliderItem`, `createSwatchItems` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-display-menu/calendar-display-sky.utilities.ts:189` |
| `constellations` | 2 | `find(…)`, `toConstellationsChange` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-display-menu/calendar-display-menu.utilities.ts:63` |
| `findToggledLeaf` | 2 | `filter(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-display-menu/calendar-display-menu.utilities.ts:152` |
| `handleValueChange` | 2 | `findToggledLeaf`, `applyLeaf` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-display-menu/calendar-display-menu.tsx:70` |
| `applyLayoutLeaf` | 2 | `parseCalendarView`, `find(…)` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-layout-menu/calendar-layout-menu.utilities.ts:31` |
| `toViewItem` | 2 | `map(…)`, `toIcon` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-layout-menu/calendar-layout-menu.utilities.ts:118` |
| `handleValueChange` | 2 | `findToggledLeaf`, `applyLayoutLeaf` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-layout-menu/calendar-layout-menu.tsx:62` |
| `handleExpandedChange` | 2 | `toForcedBranches`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-layout-menu/calendar-layout-menu.tsx:69` |
| `askMetricCatalog` | 2 | `findMetricCatalog`, `catch(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/components/metric-catalog-provider/metric-catalog-provider.utilities.ts:22` |
| `buildMetricCatalog` | 2 | `filter(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/components/metric-catalog-provider/metric-catalog-provider.utilities.ts:44` |
| `readMetricCatalog` | 2 | `buildMetricCatalog`, `askMetricCatalog` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/components/metric-catalog-provider/metric-catalog-provider.utilities.ts:76` |
| `retry` | 2 | `forgetMetricCatalog`, `setAttempt(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/components/metric-catalog-provider/metric-catalog-provider.tsx:52` |
| `SkeletonToolbar` | 2 | `listKeys`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/components/skeleton-toolbar/skeleton-toolbar.tsx:25` |
| `map(…)` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/components/skeleton-columns/skeleton-columns.tsx:89` |
| `SkeletonMonth` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/components/skeleton-month/skeleton-month.tsx:23` |
| `SkeletonTable` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/components/skeleton-table/skeleton-table.tsx:28` |
| `DatePickerFooter` | 2 | `countRangeDays`, `formatRange` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/components/date-picker-footer/date-picker-footer.tsx:31` |
| `handleDayClick` | 2 | `toLocalDay`, `handleCommit` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:76` |
| `anonymous` | 2 | `handleCommit`, `getPeriod` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:145` |
| `next` | 2 | `parseCalendarDate`, `addCalendarDays` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/calendar-table.utilities.ts:55` |
| `prev` | 2 | `parseCalendarDate`, `addCalendarDays` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/calendar-table.utilities.ts:60` |
| `resolveColumns` | 2 | `findColumn`, `some(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/calendar-table.utilities.ts:251` |
| `findColumn` | 2 | `find(…)`, `find(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/calendar-table.utilities.ts:393` |
| `reduceTableGroups` | 2 | `reduceGroupActions`, `reducePageActions` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.utilities.ts:48` |
| `resetTableGroups` | 2 | `areSameIds`, `hasSameMembers` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.utilities.ts:239` |
| `readBasics` | 2 | `readCached(…)`, `readCached` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-loader/calendar-loader.utilities.ts:140` |
| `resolveWindows` | 2 | `parseCalendarDate`, `findViewWindows` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-loader/calendar-loader.utilities.ts:238` |
| `toQueriedGrouping` | 2 | `isMetricView`, `toEventGroupingInput` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-loader/calendar-loader.utilities.ts:259` |
| `flattenMetricGroups` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/components/calendar-metrics-tree/calendar-metrics-tree.utilities.ts:57` |
| `sortMetricGroups` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/components/calendar-metrics-tree/calendar-metrics-tree.utilities.ts:111` |
| `refetch` | 2 | `forgetEventMetrics`, `setAttempt(…)` | `projects/caelundas/caelundas-web/src/hooks/use-metric-layout/hooks/use-event-metrics/use-event-metrics.ts:63` |
| `keepShownTotals` | 2 | `every(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/use-metric-layout/use-metric-layout.utilities.ts:33` |
| `formatMetricValueCompact` | 2 | `formatDurationSpan`, `formatMetricValue` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/components/calendar-metrics-compact/calendar-metrics-compact.utilities.ts:12` |
| `readRowFigures` | 2 | `findMetricValue`, `getSharePercent` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-totals/components/totals-subtotal/totals-subtotal.utilities.ts:17` |
| `TotalsGroupList` | 2 | `findGroupColor`, `findGroupValue` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-totals/components/totals-group-list/totals-group-list.tsx:44` |
| `TotalsCard` | 2 | `getSharePercent`, `formatMetricValue` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-totals/components/totals-card/totals-card.tsx:39` |
| `CalendarMetrics` | 2 | `useMetricCatalog`, `resolveMetrics` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/calendar-metrics.tsx:38` |
| `countGroupValues` | 2 | `isPositionColumn`, `addCellValues` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/table-groups.utilities.ts:18` |
| `listGroupIds` | 2 | `map(…)`, `listGroupEntries` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/table-groups.utilities.ts:92` |
| `listGroupLevels` | 2 | `map(…)`, `listGroupEntries` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/table-groups.utilities.ts:99` |
| `addCellValues` | 2 | `getTagCellEntries`, `formatCellTime` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/table-groups.utilities.ts:164` |
| `sortGroupEvents` | 2 | `isEventSort`, `rankEvents` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-sort.utilities.ts:62` |
| `sortListedEvents` | 2 | `sortGroupEvents`, `toSorted(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-sort.utilities.ts:111` |
| `measureSpan` | 2 | `reduce(…)`, `reduce(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-sort.utilities.ts:179` |
| `describeEvent` | 2 | `map(…)`, `formatDuration` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-format/calendar-format.utilities.ts:15` |
| `formatDuration` | 2 | `map(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-format/calendar-format.utilities.ts:51` |
| `formatEventSpan` | 2 | `readYear`, `formatEventStamp` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-format/calendar-format.utilities.ts:85` |
| `TableNameCell` | 2 | `getEventLabel`, `getNameTint` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-name-cell/table-name-cell.tsx:26` |
| `TableTagCell` | 2 | `getTagCellEntries`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-tag-cell/table-tag-cell.tsx:22` |
| `paint` | 2 | `deriveChildColor`, `readOklch` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-group-row/table-group-row.utilities.ts:39` |
| `map(…)` | 2 | `getGroupTint`, `getGroupIndent` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-group-row/table-group-row.tsx:77` |
| `TableHeaderCell` | 2 | `isPositionColumn`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-header-cell/table-header-cell.tsx:43` |
| `clearColumnSort` | 2 | `getColumnSort`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.utilities.ts:16` |
| `createHeaderActions` | 2 | `createColumnActions`, `createSortActions` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.utilities.ts:32` |
| `getSortDirection` | 2 | `getColumnSort`, `isSameTarget` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.utilities.ts:66` |
| `setColumnSort` | 2 | `getColumnSort`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.utilities.ts:83` |
| `createSortActions` | 2 | `getColumnSort`, `getSortDirection` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.utilities.ts:139` |
| `map(…)` | 2 | `getSortDirection`, `createHeaderActions` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.tsx:63` |
| `clipUnderStickyStack` | 2 | `map(…)`, `planStickyRows` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/table-sticky.utilities.ts:14` |
| `map(…)` | 2 | `getRowPlan`, `getStuckPlan` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/table-sticky.utilities.ts:65` |
| `useMemo(…)` | 2 | `createEventGroupFields`, `resolveColumns` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/calendar-table.tsx:94` |
| `useMemo(…)` | 2 | `getRowOffsets`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/virtual-list/virtual-list.tsx:71` |
| `handleScroll` | 2 | `getVirtualWindow`, `setAnswered(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/virtual-list/virtual-list.tsx:87` |
| `week` | 2 | `formatShortDay`, `addCalendarDays` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/event-query-menu.constants.ts:36` |
| `EventQuerySubmenu` | 2 | `filter(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-submenu/event-query-submenu.tsx:43` |
| `nestZodiacDimensions` | 2 | `splitTagBlocks`, `deepenTags` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/event-query-menu.utilities.ts:97` |
| `collectFieldTagIds` | 2 | `findIndex(…)`, `addTagsAbove` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/event-query-menu.utilities.ts:168` |
| `buildTagItems` | 2 | `listEventTags`, `getTagDepth` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-tags/event-query-tags.utilities.ts:16` |
| `describe` | 2 | `toTagPick`, `isPickOn` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-filter/event-query-filter.utilities.ts:44` |
| `getCollapseHandlers` | 2 | `hasGroupRows`, `isMetricView` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/calendar-group-strip.utilities.ts:137` |
| `toGroupValue` | 2 | `find(…)`, `listChildTags` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/calendar-group-strip.utilities.ts:241` |
| `placeLevels` | 2 | `levelKey`, `lastOfField` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/calendar-group-strip.utilities.ts:349` |
| `createKeyItems` | 2 | `map(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:43` |
| `getSortChipIcon` | 2 | `getSortIcon`, `findSortMetric` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:220` |
| `getSortIcon` | 2 | `find(…)`, `find(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:239` |
| `labelSort` | 2 | `find(…)`, `find(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:276` |
| `labelSortChip` | 2 | `labelSort`, `findSortMetric` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:304` |
| `replaceSortAt` | 2 | `parseSortToken`, `toSortToken` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:362` |
| `parseSortToken` | 2 | `parseMetrics`, `find(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:431` |
| `anonymous` | 2 | `toSorts`, `flipSortAt` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-sort/event-query-sort.utilities.ts:44` |
| `describeTiming` | 2 | `formatDuration`, `formatEventStamp` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-sort/event-query-sort.utilities.ts:91` |
| `TimelineRowLabel` | 2 | `getRowPill`, `createRowCaret` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/components/timeline-row-label/timeline-row-label.tsx:46` |
| `toLeafBars` | 2 | `addEventsRow`, `toGanttEvent` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/calendar-timeline.utilities.ts:312` |
| `getToggledIds` | 2 | `filter(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/use-timeline-tree/hooks/use-timeline-groups/use-timeline-groups.utilities.ts:22` |
| `measureTreePanel` | 2 | `measureTreeWidths`, `getMaximumNameWidth` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/components/timeline-tree-width/timeline-tree-width.utilities.ts:39` |
| `useTimelineTree` | 2 | `useMemo(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/hooks/use-timeline-tree/use-timeline-tree.ts:17` |
| `packTimelineLanes` | 2 | `assignLanes`, `addLaneRows` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/components/timeline-lanes/calendar-timeline-lanes.utilities.ts:37` |
| `assignLanes` | 2 | `toSorted(…)`, `findIndex(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/components/timeline-lanes/calendar-timeline-lanes.utilities.ts:102` |
| `useEffect(…)` | 2 | `watchVisibleRows(…)`, `watchVisibleRows` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/calendar-timeline.tsx:171` |
| `listValues` | 2 | `formatDerivedKey`, `pickColor` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.utilities.ts:185` |
| `colorOf` | 2 | `some(…)`, `hashColor` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.utilities.ts:370` |
| `pickTops` | 2 | `pickTopsAtDepth`, `findChildIds` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.utilities.ts:402` |
| `getPrimaryKey` | 2 | `getRootPlace`, `findDeepestKey` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.utilities.ts:226` |
| `mergeRuns` | 2 | `splitRuns`, `createStandIn` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-grid-renderers/hooks/use-calendar-clusters/calendar-clusters.utilities.ts:158` |
| `useMemo(…)` | 2 | `isDefaultGrouping`, `getOpenBlockMinutes` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-grid-renderers/hooks/use-calendar-clusters/use-calendar-clusters.ts:84` |
| `CalendarDayLink` | 2 | `map(…)`, `listDayLevelItems` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-day-link/calendar-day-link.tsx:55` |
| `getCardStyle` | 2 | `getNameTint`, `getEventOutline` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-group-chip/components/calendar-open-groups/calendar-open-groups.utilities.ts:33` |
| `CalendarGroupBlock` | 2 | `groupCalendarEvents`, `getSubGroups` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-group-block/calendar-group-block.tsx:38` |
| `CalendarGroupCard` | 2 | `getCardClassName`, `getCardStyle` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-group-chip/components/calendar-open-groups/calendar-group-card.tsx:32` |
| `CalendarAllDayControl` | 2 | `getNextAllDayMode`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-all-day/calendar-all-day-control.tsx:41` |
| `CalendarAllDay` | 2 | `useMemo(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-all-day/calendar-all-day.tsx:41` |
| `listDayEvents` | 2 | `getDayRange`, `getDayListing` | `projects/caelundas/caelundas-web/src/components/calendar-events/calendar-overflow-list/calendar-overflow-list.utilities.ts:34` |
| `CalendarOverflowList` | 2 | `useMemo(…)`, `formatCalendarDay` | `projects/caelundas/caelundas-web/src/components/calendar-events/calendar-overflow-list/calendar-overflow-list.tsx:36` |
| `useCallback(…)` | 2 | `formatCalendarDate`, `formatDayHeading` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-grid-renderers/use-calendar-grid-renderers.ts:96` |
| `fileByWeek` | 2 | `append`, `fileDays` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-month/calendar-month.utilities.ts:116` |
| `handleQueryChange` | 2 | `toEventFilterInput`, `toLinkedEventFilter` | `projects/caelundas/caelundas-web/src/hooks/use-filter-query/use-filter-query.ts:41` |
| `useLayoutEffect(…)` | 2 | `getBoxElement`, `update` | `projects/caelundas/caelundas-web/src/hooks/use-strip-lines/use-strip-lines.ts:21` |
| `handleToggle` | 2 | `toggleTag`, `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/use-tag-picker/use-tag-picker.ts:56` |
| `toggle` | 2 | `handleOpen`, `handleToggle` | `projects/caelundas/caelundas-web/src/hooks/use-tag-picker/use-tag-picker.ts:119` |
| `TagRow` | 2 | `describeHandle`, `showsPickCount` | `projects/caelundas/caelundas-web/src/components/calendar-query/filter-tag-editor/tag-row.tsx:34` |
| `listFoldedFilterNames` | 2 | `isRequiredFilterRule`, `find(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/calendar-filters.utilities.ts:97` |
| `toCascaderNode` | 2 | `describeTagOption`, `toRowValue` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-cascader/filter-cascader.utilities.ts:187` |
| `FilterChipRow` | 2 | `filter(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-chip-row/filter-chip-row.tsx:28` |
| `onPick` | 2 | `find(…)`, `moveRuleField` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-field-chip/filter-field-name.tsx:57` |
| `spliceRun` | 2 | `withJoined`, `withoutAllMoved` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/calendar-group-strip-replace/calendar-group-strip-replace.utilities.ts:126` |
| `anonymous` | 2 | `flattenGroupRuns`, `moveListItem` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/group-run-chips/group-run-chips.tsx:156` |
| `anonymous` | 2 | `flattenGroupRuns`, `moveListItem` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/group-run-chips/group-run-chips.tsx:165` |
| `anonymous` | 2 | `flattenGroupRuns`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/group-run-chips/group-run-chips.tsx:178` |
| `useMemo(…)` | 2 | `getDefaultGrouping`, `getRootGrouping` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/calendar-group-strip.tsx:84` |
| `useMemo(…)` | 2 | `toGroupRuns`, `toRunLevels` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/calendar-group-strip.tsx:93` |
| `toColumnIds` | 2 | `filter(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/calendar-select-strip.utilities.ts:50` |
| `anonymous` | 2 | `toColumnIds`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/calendar-select-strip.tsx:120` |
| `anonymous` | 2 | `change`, `moveListItem` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/components/metric-select-strip/metric-select-strip.tsx:95` |
| `anonymous` | 2 | `change`, `moveListItem` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/components/metric-select-strip/metric-select-strip.tsx:102` |
| `anonymous` | 2 | `change`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/components/metric-select-strip/metric-select-strip.tsx:116` |
| `anonymous` | 2 | `change`, `toMetricList` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/components/metric-select-strip/metric-select-strip.tsx:154` |
| `resolveGroup` | 2 | `resolvePickedTags`, `resolveReference` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-view-strip/calendar-view-strip.utilities.ts:146` |
| `resolvePickedTags` | 2 | `findRoot`, `findTag` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-view-strip/calendar-view-strip.utilities.ts:175` |
| `resolveReference` | 2 | `findRoot`, `findTag` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-view-strip/calendar-view-strip.utilities.ts:196` |
| `resolveReferenceNode` | 2 | `listTagIds`, `toTagRule` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-view-strip/calendar-view-strip.utilities.ts:220` |
| `resolveRules` | 2 | `findRoot`, `resolveReferenceNode` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-view-strip/calendar-view-strip.utilities.ts:269` |
| `useMemo(…)` | 2 | `resolveEventGrouping`, `createEventGroupFields` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-query-controls/calendar-query-controls.tsx:126` |
| `useMemo(…)` | 2 | `createStripFolds`, `parseFoldedStrips` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-query-controls/calendar-query-controls.tsx:130` |
| `cleanFilter` | 2 | `keepNodes`, `isSame` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/calendar-search-flags.utilities.ts:41` |
| `cleanGrouping` | 2 | `keepLevel`, `isSame` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/calendar-search-flags.utilities.ts:57` |
| `cleanSorts` | 2 | `isUnofferedSort`, `isSame` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/calendar-search-flags.utilities.ts:77` |
| `keepNodes` | 2 | `isSame`, `keepRule` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/calendar-search-flags.utilities.ts:179` |
| `normalizeHexadecimalColor` | 1 | `from(…)` | `projects/caelundas/caelundas-web/src/hooks/use-night-sky/hooks/use-night-sky-controls/night-sky-colors.utilities.ts:8` |
| `omitOldSkyKeys` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/use-night-sky/use-night-sky.utilities.ts:98` |
| `clampNumber` | 1 | `isFiniteNumber` | `projects/caelundas/caelundas-web/src/hooks/use-night-sky/use-night-sky.utilities.ts:240` |
| `map(…)` | 1 | `normalizeConstellationName` | `projects/caelundas/caelundas-web/src/hooks/use-night-sky/use-night-sky.utilities.ts:275` |
| `readStrokes` | 1 | `readStroke` | `projects/caelundas/caelundas-web/src/hooks/use-night-sky/use-night-sky.utilities.ts:329` |
| `select` | 1 | `readNightSkyOverrides` | `projects/caelundas/caelundas-web/src/hooks/use-night-sky/hooks/use-night-sky-opacity/use-night-sky-opacity.ts:13` |
| `describeDataset` | 1 | `queryApi` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/events-api/events-api.utilities.ts:47` |
| `findEventMetrics` | 1 | `queryApi` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/events-api/events-api.utilities.ts:63` |
| `findMetricCatalog` | 1 | `queryApi` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/events-api/events-api.utilities.ts:109` |
| `findPresets` | 1 | `queryApi` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/events-api/events-api.utilities.ts:121` |
| `findViewWindows` | 1 | `queryApi` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/events-api/events-api.utilities.ts:129` |
| `useWindowSize` | 1 | `useEffect(…)` | `projects/caelundas/caelundas-web/src/hooks/use-night-sky/hooks/use-window-size/use-window-size.ts:12` |
| `useEffect(…)` | 1 | `measure` | `projects/caelundas/caelundas-web/src/hooks/use-night-sky/hooks/use-window-size/use-window-size.ts:21` |
| `useMemo(…)` | 1 | `toNightSkyInput` | `projects/caelundas/caelundas-web/src/hooks/use-night-sky/use-night-sky.ts:57` |
| `useEffect(…)` | 1 | `isFieldOfViewCut` | `projects/caelundas/caelundas-web/src/hooks/use-night-sky/use-night-sky.ts:91` |
| `TagIcon` | 1 | `isIconName` | `projects/caelundas/caelundas-web/src/components/calendar-query/tag-icon/tag-icon.tsx:22` |
| `filter(…)` | 1 | `isOffered` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/calendar-metrics.utilities.ts:115` |
| `map(…)` | 1 | `toMetricItem` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/calendar-metrics.utilities.ts:120` |
| `parseMetrics` | 1 | `toMetricSlug` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/calendar-metrics.utilities.ts:168` |
| `formatDelta` | 1 | `formatDurationSpan` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/calendar-metrics.utilities.ts:229` |
| `isOffered` | 1 | `isInstantMetric` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/calendar-metrics.utilities.ts:273` |
| `getAllDayRecords` | 1 | `toSorted(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-all-day/calendar-all-day.utilities.ts:13` |
| `toRuleInput` | 1 | `toRuleValues` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/event-filter-model/event-filter-input.utilities.ts:81` |
| `countActiveEventFilterRules` | 1 | `toEventFilterInput` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/event-filter-model/event-filter-tree.utilities.ts:10` |
| `isSameEventFilter` | 1 | `normalizeEventFilter` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/event-filter-model/event-filter-tree.utilities.ts:28` |
| `flatMap(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.constants.ts:113` |
| `onFold` | 1 | `write` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/strip-fold-button/strip-fold-button.utilities.ts:41` |
| `onUnfold` | 1 | `write` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/strip-fold-button/strip-fold-button.utilities.ts:44` |
| `transform(…)` | 1 | `toMetricSlug` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/calendar-search.constants.ts:89` |
| `getCalendarReloadKey` | 1 | `readCalendarSearch` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/calendar-search.utilities.ts:36` |
| `parseGrouping` | 1 | `flatMap(…)` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/calendar-search.utilities.ts:123` |
| `readSkyValue` | 1 | `parseSkyValue` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/calendar-search.utilities.ts:175` |
| `isDayShown` | 1 | `getViewWindows` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities.ts:87` |
| `parseCalendarDate` | 1 | `anchorDay` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities.ts:109` |
| `getTimelineDays` | 1 | `shiftDays` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities.ts:131` |
| `getVisibleDays` | 1 | `shiftDays` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities.ts:172` |
| `countRangeDays` | 1 | `toUtc` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:38` |
| `resolveMode` | 1 | `listOfferedModes` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:237` |
| `shiftMonthCursor` | 1 | `getPeriod` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:260` |
| `getMonthSpan` | 1 | `toDay` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities.ts:335` |
| `readNamedIcon` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-glyphs/components/calendar-icons/calendar-icons.utilities.ts:103` |
| `findAncestors` | 1 | `readDepth` | `projects/caelundas/caelundas-web/src/components/calendar-query/filter-tag-editor/event-filter-tag-tree.utilities.ts:17` |
| `readDepth` | 1 | `readData` | `projects/caelundas/caelundas-web/src/components/calendar-query/filter-tag-editor/event-filter-tag-tree.utilities.ts:91` |
| `countSelectedBelow` | 1 | `readDepth` | `projects/caelundas/caelundas-web/src/components/calendar-query/filter-tag-editor/event-filter-tag-tree.utilities.ts:173` |
| `fillFromLeaves` | 1 | `numberAt` | `projects/caelundas/caelundas-web/src/components/calendar-query/filter-tag-editor/event-filter-tag-tree.utilities.ts:230` |
| `readName` | 1 | `readData` | `projects/caelundas/caelundas-web/src/components/calendar-query/filter-tag-editor/event-filter-tag-tree.utilities.ts:360` |
| `createEventFilterFields` | 1 | `toTagField` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/event-filter-model/event-filter-fields.utilities.ts:43` |
| `isNumericFacet` | 1 | `every(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/event-filter-model/event-filter-fields.utilities.ts:175` |
| `renderTagValue` | 1 | `describeAlsoUnder` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/event-filter-model/event-filter-fields.utilities.ts:182` |
| `getDefaultGrouping` | 1 | `readDepth` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.utilities.ts:86` |
| `isTagSelected` | 1 | `some(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/calendar-select-strip-scope.utilities.ts:57` |
| `restrictGroupFields` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/calendar-select-strip-scope.utilities.ts:100` |
| `isSortOfColumn` | 1 | `some(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/calendar-select-strip-scope.utilities.ts:172` |
| `some(…)` | 1 | `some(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/calendar-select-strip-scope.utilities.ts:186` |
| `createRuleId` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-filter/event-query-filter-rules.utilities.ts:77` |
| `findTarget` | 1 | `findRule` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-filter/event-query-filter-rules.utilities.ts:114` |
| `toFilterSearch` | 1 | `syncGroupingFromFilter` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.utilities.ts:85` |
| `toGroupSearch` | 1 | `applyGroupRules` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.utilities.ts:107` |
| `listGroupPicks` | 1 | `isPickingLevel` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.utilities.ts:175` |
| `syncLevel` | 1 | `isSameValues` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.utilities.ts:290` |
| `useMemo(…)` | 1 | `createEventGroupFields` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:37` |
| `handleColorsChange` | 1 | `updateSearch` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:68` |
| `handleCompareChange` | 1 | `updateSearch` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:86` |
| `handleDayOpen` | 1 | `updateSearch` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:92` |
| `search` | 1 | `toFilterSearch` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:100` |
| `handleFoldChange` | 1 | `updateSearch` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:103` |
| `search` | 1 | `toGroupSearch` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:110` |
| `handleMetricsChange` | 1 | `updateSearch` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:114` |
| `handleScaleChange` | 1 | `updateSearch` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:123` |
| `handleSortChange` | 1 | `updateSearch` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:126` |
| `handleSymbolsChange` | 1 | `updateSearch` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:130` |
| `handleViewChange` | 1 | `updateSearch` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:136` |
| `handleViewPresetChange` | 1 | `updateSearch` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/use-calendar-search.ts:140` |
| `useNightSkySettings` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/use-night-sky/hooks/use-night-sky-settings/use-night-sky-settings.ts:18` |
| `select` | 1 | `readNightSkyOverrides` | `projects/caelundas/caelundas-web/src/hooks/use-night-sky/hooks/use-night-sky-settings/use-night-sky-settings.ts:21` |
| `search` | 1 | `omitOldSkyKeys` | `projects/caelundas/caelundas-web/src/hooks/use-night-sky/hooks/use-night-sky-settings/use-night-sky-settings.ts:34` |
| `select` | 1 | `readCalendarSearch` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-display/use-calendar-display.ts:17` |
| `watchExpansion` | 1 | `anonymous` | `projects/caelundas/caelundas-web/src/hooks/use-tag-picker/hooks/use-scroll-expanded-to-top/use-scroll-expanded-to-top.utilities.ts:36` |
| `useScrollExpandedToTop` | 1 | `useEffect(…)` | `projects/caelundas/caelundas-web/src/hooks/use-tag-picker/hooks/use-scroll-expanded-to-top/use-scroll-expanded-to-top.ts:12` |
| `useEffect(…)` | 1 | `watchExpansion` | `projects/caelundas/caelundas-web/src/hooks/use-tag-picker/hooks/use-scroll-expanded-to-top/use-scroll-expanded-to-top.ts:21` |
| `handleClick` | 1 | `swallowPress` | `projects/caelundas/caelundas-web/src/components/calendar-query/branch-split-button/branch-split-button.tsx:61` |
| `handleClick` | 1 | `swallowPress` | `projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/components/parent-box/parent-box.tsx:64` |
| `findAncestorValues` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader.utilities.ts:104` |
| `keepHiddenValues` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader.utilities.ts:203` |
| `listPostOrder` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader.utilities.ts:232` |
| `resolveExpansion` | 1 | `toExpansion` | `projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader.utilities.ts:256` |
| `toRows` | 1 | `toRadioItems` | `projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader.utilities.ts:363` |
| `listBranchTargets` | 1 | `listPostOrder` | `projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader.utilities.ts:397` |
| `listDrawnRows` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader.utilities.ts:427` |
| `isSplitFull` | 1 | `every(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader-split.utilities.ts:54` |
| `onToggle` | 1 | `toggleSplit` | `projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader-split.utilities.ts:136` |
| `toCountBadge` | 1 | `toCountText` | `projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader-parent.utilities.ts:34` |
| `toggleParentBox` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader-parent.utilities.ts:53` |
| `toParentItems` | 1 | `toParentRow` | `projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader-parent.utilities.ts:74` |
| `onToggle` | 1 | `toggleParentBox` | `projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader-parent.utilities.ts:111` |
| `onToggle` | 1 | `toggleSplit` | `projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader-parent.utilities.ts:124` |
| `handleValueChange` | 1 | `keepParentPicks` | `projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader-press.utilities.ts:44` |
| `keepParentPicks` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader-press.utilities.ts:57` |
| `filter(…)` | 1 | `findCascaderItem` | `projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader-press.utilities.ts:63` |
| `toSharedProperties` | 1 | `resolveExpansion` | `projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader-press.utilities.ts:189` |
| `useState(…)` | 1 | `listOpenBranches` | `projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader.tsx:116` |
| `handleKeyDown` | 1 | `closeParentOnLeft` | `projects/caelundas/caelundas-web/src/components/calendar-query/query-cascader/query-cascader.tsx:162` |
| `listShownFigures` | 1 | `normalizeConstellationName` | `projects/caelundas/caelundas-web/src/hooks/use-night-sky/hooks/use-night-sky-controls/night-sky-controls.utilities.ts:16` |
| `toResetChange` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/hooks/use-night-sky/hooks/use-night-sky-controls/night-sky-controls.utilities.ts:99` |
| `toSkyParameterChange` | 1 | `isDefault` | `projects/caelundas/caelundas-web/src/hooks/use-night-sky/hooks/use-night-sky-controls/night-sky-controls.utilities.ts:107` |
| `nameEach` | 1 | `normalizeConstellationName` | `projects/caelundas/caelundas-web/src/hooks/use-night-sky/hooks/use-night-sky-controls/night-sky-controls.utilities.ts:151` |
| `createSliderItem` | 1 | `createStepItems` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-display-menu/calendar-display-sky.utilities.ts:219` |
| `constellation` | 1 | `applySkyLeaf` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-display-menu/calendar-display-menu.utilities.ts:60` |
| `setting` | 1 | `applySkyLeaf` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-display-menu/calendar-display-menu.utilities.ts:72` |
| `map(…)` | 1 | `toIcon` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-display-menu/calendar-display-menu.utilities.ts:105` |
| `describeConstellations` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-display-menu/calendar-display-menu.utilities.ts:141` |
| `applyLeaf` | 1 | `applyDisplayLeaf` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-display-menu/calendar-display-menu.tsx:63` |
| `createLayoutItems` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-layout-menu/calendar-layout-menu.utilities.ts:65` |
| `map(…)` | 1 | `toViewItem` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-layout-menu/calendar-layout-menu.utilities.ts:66` |
| `toOpenBranches` | 1 | `toForcedBranches` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-layout-menu/calendar-layout-menu.utilities.ts:101` |
| `map(…)` | 1 | `toIcon` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-layout-menu/calendar-layout-menu.utilities.ts:122` |
| `OutsideDataset` | 1 | `format` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-empty/outside-dataset.tsx:32` |
| `rememberEventMetrics` | 1 | `catch(…)` | `projects/caelundas/caelundas-web/src/hooks/use-metric-layout/hooks/use-event-metrics/use-event-metrics.utilities.ts:33` |
| `toZonedMidnight` | 1 | `readZoneOffset` | `projects/caelundas/caelundas-web/src/hooks/use-metric-layout/hooks/use-event-metrics/use-event-metrics.utilities.ts:63` |
| `readZoneOffset` | 1 | `read` | `projects/caelundas/caelundas-web/src/hooks/use-metric-layout/hooks/use-event-metrics/use-event-metrics.utilities.ts:75` |
| `catch(…)` | 1 | `forgetMetricCatalog` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/components/metric-catalog-provider/metric-catalog-provider.utilities.ts:34` |
| `then(…)` | 1 | `toError` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/components/metric-catalog-provider/metric-catalog-provider.tsx:74` |
| `subscribeToViewport` | 1 | `subscribeToQuery` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-window/calendar-viewport.utilities.ts:15` |
| `listKeys` | 1 | `from(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/calendar-skeleton.utilities.ts:15` |
| `map(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/components/skeleton-month/skeleton-month.constants.ts:25` |
| `map(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/components/skeleton-month/skeleton-month.tsx:53` |
| `SkeletonBars` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/skeleton-bars.tsx:28` |
| `SkeletonTotalCard` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/components/skeleton-total-card/skeleton-total-card.tsx:24` |
| `SkeletonCards` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/skeleton-cards.tsx:24` |
| `CalendarSkeleton` | 1 | `getDefaultCalendarView` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-skeleton/calendar-skeleton.tsx:32` |
| `useState(…)` | 1 | `getGridCursor` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/components/date-picker-periods/date-picker-periods.tsx:42` |
| `anonymous` | 1 | `shiftGridCursor` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/components/date-picker-periods/date-picker-periods.tsx:62` |
| `anonymous` | 1 | `shiftGridCursor` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/components/date-picker-periods/date-picker-periods.tsx:75` |
| `useState(…)` | 1 | `getMonthCursor` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/components/date-picker-weeks/date-picker-weeks.tsx:39` |
| `anonymous` | 1 | `shiftMonthCursor` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/components/date-picker-weeks/date-picker-weeks.tsx:59` |
| `anonymous` | 1 | `shiftMonthCursor` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/components/date-picker-weeks/date-picker-weeks.tsx:70` |
| `useState(…)` | 1 | `toLocalDate` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:64` |
| `useState(…)` | 1 | `formatCalendarDate` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:65` |
| `formatEventDuration` | 1 | `formatDurationSpan` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/calendar-table.utilities.ts:93` |
| `getDayListing` | 1 | `formatCalendarDate` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/calendar-table.utilities.ts:139` |
| `getDayRange` | 1 | `addCalendarDays` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/calendar-table.utilities.ts:160` |
| `getTableWidth` | 1 | `reduce(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/calendar-table.utilities.ts:171` |
| `getTagCellText` | 1 | `getTagCellEntries` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/calendar-table.utilities.ts:428` |
| `areSameIds` | 1 | `every(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.utilities.ts:15` |
| `hasSameMembers` | 1 | `every(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.utilities.ts:80` |
| `keepPickedGroups` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.utilities.ts:92` |
| `reducePageActions` | 1 | `areSameStats` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.utilities.ts:164` |
| `registerTableGroups` | 1 | `areSameIds` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.utilities.ts:197` |
| `setLevelsExpanded` | 1 | `keepPickedGroups` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.utilities.ts:275` |
| `TableGroupsProvider` | 1 | `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.tsx:27` |
| `canCollapse` | 1 | `getCollapseActions` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.tsx:36` |
| `canExpand` | 1 | `getCollapseActions` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.tsx:41` |
| `toPreset` | 1 | `toGroup` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/presets/presets.utilities.ts:15` |
| `toEventGroupingInput` | 1 | `toLevelInput` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-model/event-group-input.utilities.ts:10` |
| `readCached(…)` | 1 | `findEvents` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-loader/calendar-loader.utilities.ts:60` |
| `some(…)` | 1 | `isShown` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-loader/calendar-loader.utilities.ts:97` |
| `readCached(…)` | 1 | `findEvents` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-loader/calendar-loader.utilities.ts:121` |
| `some(…)` | 1 | `isShown` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-loader/calendar-loader.utilities.ts:124` |
| `readCached(…)` | 1 | `findFacets` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-loader/calendar-loader.utilities.ts:150` |
| `readCached` | 1 | `catch(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-loader/calendar-loader.utilities.ts:162` |
| `CalendarToolbar` | 1 | `hasContent` | `projects/caelundas/caelundas-web/src/components/calendar-controls/calendar-toolbar/calendar-toolbar.tsx:43` |
| `compare` | 1 | `compareMetricGroups` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/components/calendar-metrics-tree/calendar-metrics-tree.utilities.ts:119` |
| `readValue` | 1 | `findMetricValue` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-metrics/components/calendar-metrics-tree/calendar-metrics-tree.utilities.ts:171` |
| `then(…)` | 1 | `toError` | `projects/caelundas/caelundas-web/src/hooks/use-metric-layout/hooks/use-event-metrics/use-event-metrics.ts:83` |
| `useMetricExpansion` | 1 | `useEffect(…)` | `projects/caelundas/caelundas-web/src/hooks/use-metric-layout/hooks/use-metric-expansion/use-metric-expansion.ts:21` |
| `open` | 1 | `toPickedGroup` | `projects/caelundas/caelundas-web/src/hooks/use-metric-layout/hooks/use-metric-expansion/use-metric-expansion.ts:41` |
| `toggle` | 1 | `toPickedGroup` | `projects/caelundas/caelundas-web/src/hooks/use-metric-layout/hooks/use-metric-expansion/use-metric-expansion.ts:48` |
| `useEffect(…)` | 1 | `describeMetricGroups` | `projects/caelundas/caelundas-web/src/hooks/use-metric-layout/hooks/use-metric-expansion/use-metric-expansion.ts:58` |
| `useMetricGroupRows` | 1 | `useMemo(…)` | `projects/caelundas/caelundas-web/src/hooks/use-metric-layout/hooks/use-metric-group-rows/use-metric-group-rows.ts:13` |
| `useMemo(…)` | 1 | `flattenMetricGroups` | `projects/caelundas/caelundas-web/src/hooks/use-metric-layout/hooks/use-metric-group-rows/use-metric-group-rows.ts:19` |
| `addSortMetrics` | 1 | `getSortMetric` | `projects/caelundas/caelundas-web/src/hooks/use-metric-layout/use-metric-layout.utilities.ts:13` |
| `useMemo(…)` | 1 | `addSortMetrics` | `projects/caelundas/caelundas-web/src/hooks/use-metric-layout/use-metric-layout.ts:37` |
| `useMemo(…)` | 1 | `sortMetricGroups` | `projects/caelundas/caelundas-web/src/hooks/use-metric-layout/use-metric-layout.ts:43` |
| `useMemo(…)` | 1 | `keepShownTotals` | `projects/caelundas/caelundas-web/src/hooks/use-metric-layout/use-metric-layout.ts:47` |
| `useEffect(…)` | 1 | `createTableNavigation` | `projects/caelundas/caelundas-web/src/hooks/use-metric-layout/use-metric-layout.ts:68` |
| `map(…)` | 1 | `isMetricSort` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts.utilities.ts:148` |
| `filter(…)` | 1 | `isMetricSort` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts.utilities.ts:153` |
| `findMetricSortDirection` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts.utilities.ts:188` |
| `find(…)` | 1 | `isMetricSort` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts.utilities.ts:192` |
| `isMonochrome` | 1 | `every(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts.utilities.ts:223` |
| `every(…)` | 1 | `every(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts.utilities.ts:225` |
| `limitTooltipRows` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts.utilities.ts:234` |
| `listChartSeries` | 1 | `from(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts.utilities.ts:248` |
| `findWhole` | 1 | `readGroupValue` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts.utilities.ts:270` |
| `readGroupValue` | 1 | `findMetricValue` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts.utilities.ts:314` |
| `pickDurationUnit` | 1 | `findLast(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts-axis.utilities.ts:87` |
| `anonymous` | 1 | `findChartSegment` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/components/chart-bar-tooltip/chart-bar-tooltip.tsx:55` |
| `handleClick` | 1 | `findChartSegment` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/components/chart-plot/chart-plot.tsx:70` |
| `anonymous` | 1 | `truncateChartLabel` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/components/chart-plot/chart-plot.tsx:108` |
| `anonymous` | 1 | `formatChartTick` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/components/chart-plot/chart-plot.tsx:116` |
| `anonymous` | 1 | `findChartSegment` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/components/chart-plot/chart-plot.tsx:135` |
| `anonymous` | 1 | `handleClick` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/components/chart-plot/chart-plot.tsx:137` |
| `anonymous` | 1 | `findSeriesPaint` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/components/chart-plot/chart-plot.tsx:141` |
| `anonymous` | 1 | `handleClick` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/components/chart-plot/chart-plot.tsx:157` |
| `MetricChart` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/components/metric-chart/metric-chart.tsx:33` |
| `useMemo(…)` | 1 | `listChartMetrics` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts.tsx:45` |
| `useMemo(…)` | 1 | `colorMetricGroups` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts.tsx:56` |
| `format` | 1 | `formatMetricValueCompact` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts.tsx:64` |
| `anonymous` | 1 | `cycleMetricSort` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-charts/calendar-charts.tsx:81` |
| `findGroupValue` | 1 | `findMetricValue` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-totals/calendar-totals.utilities.ts:44` |
| `getGroupCounts` | 1 | `countGroupValues` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/table-groups.utilities.ts:48` |
| `listGroupEntries` | 1 | `toSorted(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/table-groups.utilities.ts:192` |
| `measureGroup` | 1 | `measureSpan` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-sort.utilities.ts:47` |
| `compare` | 1 | `compareEvents` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-sort.utilities.ts:89` |
| `compareEvents` | 1 | `compareTagPlaces` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-sort.utilities.ts:128` |
| `formatEventRange` | 1 | `formatEventTime` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-format/calendar-format.utilities.ts:71` |
| `week` | 1 | `formatCalendarDay` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-model/components/event-group-labels/event-group-labels.constants.ts:33` |
| `toSorted(…)` | 1 | `compareNatural` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.utilities.ts:58` |
| `sortEventGroups` | 1 | `sortGroupEvents` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.utilities.ts:74` |
| `compare` | 1 | `compareBy` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.utilities.ts:83` |
| `useMemo(…)` | 1 | `getLevelIcons` | `projects/caelundas/caelundas-web/src/hooks/use-table-rows/use-table-rows.ts:95` |
| `useMemo(…)` | 1 | `toTableRows` | `projects/caelundas/caelundas-web/src/hooks/use-table-rows/use-table-rows.ts:110` |
| `useEffect(…)` | 1 | `toListStats` | `projects/caelundas/caelundas-web/src/hooks/use-table-rows/use-table-rows.ts:148` |
| `TableEventRow` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-event-row/table-event-row.tsx:32` |
| `createGroupColors` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-group-row/table-group-row.utilities.ts:24` |
| `createNodeColors` | 1 | `paint` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-group-row/table-group-row.utilities.ts:33` |
| `createRowColors` | 1 | `createNodeColors` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-group-row/table-group-row.utilities.ts:72` |
| `getGroupTint` | 1 | `getNameTint` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-group-row/table-group-row.utilities.ts:108` |
| `useMemo(…)` | 1 | `getGroupCounts` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-group-row/table-group-row.tsx:56` |
| `TableMoreRow` | 1 | `getGroupIndent` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-more-row/table-more-row.tsx:26` |
| `TableBodyRows` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-body-rows/table-body-rows.tsx:31` |
| `moveListItem` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/chip-menu/chip-menu.utilities.ts:13` |
| `filter(…)` | 1 | `isSameTarget` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.utilities.ts:24` |
| `filter(…)` | 1 | `isSameTarget` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.utilities.ts:96` |
| `anonymous` | 1 | `moveListItem` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.utilities.ts:118` |
| `anonymous` | 1 | `moveListItem` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.utilities.ts:124` |
| `anonymous` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.utilities.ts:130` |
| `anonymous` | 1 | `clearColumnSort` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.utilities.ts:154` |
| `onSort` | 1 | `setColumnSort` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.utilities.ts:157` |
| `filter(…)` | 1 | `isPositionColumn` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.tsx:48` |
| `TableSizer` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-sizer/table-sizer.tsx:21` |
| `map(…)` | 1 | `getColumnWidth` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-sizer/table-sizer.tsx:44` |
| `TableHeadStrip` | 1 | `getTableWidth` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/components/table-head-strip/table-head-strip.tsx:30` |
| `map(…)` | 1 | `getPush` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/table-sticky.utilities.ts:57` |
| `map(…)` | 1 | `getVisibleBottom` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/table-sticky.utilities.ts:60` |
| `getBoundaries` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/table-sticky.utilities.ts:77` |
| `useMemo(…)` | 1 | `createRowColors` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/calendar-table.tsx:115` |
| `syncScroll` | 1 | `clipUnderStickyStack` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/calendar-table.tsx:125` |
| `useLayoutEffect(…)` | 1 | `clipUnderStickyStack` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/calendar-table.tsx:134` |
| `useEffect(…)` | 1 | `createTableNavigation` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-table/calendar-table.tsx:138` |
| `getVirtualWindow` | 1 | `findFirstRowEndingAfter` | `projects/caelundas/caelundas-web/src/components/calendar-display/virtual-list/calendar-virtual-window.utilities.ts:25` |
| `useEffect(…)` | 1 | `anonymous` | `projects/caelundas/caelundas-web/src/components/calendar-display/virtual-list/virtual-list.tsx:107` |
| `day` | 1 | `formatShortDay` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/event-query-menu.constants.ts:24` |
| `renderItem` | 1 | `toCountText` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-submenu/event-query-submenu.tsx:57` |
| `map(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-submenu/event-query-submenu.tsx:122` |
| `map(…)` | 1 | `renderItem` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-submenu/event-query-submenu.tsx:126` |
| `formatPeriodValue` | 1 | `formatCalendarDate` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/event-query-menu.utilities.ts:28` |
| `readLocalWeekday` | 1 | `formatCalendarDate` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/event-query-menu.utilities.ts:139` |
| `toQueryTag` | 1 | `some(…)` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/event-query-menu.utilities.ts:231` |
| `onSelect` | 1 | `togglePick` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-filter/event-query-filter.utilities.ts:50` |
| `onSelect` | 1 | `togglePick` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-filter/event-query-filter.utilities.ts:67` |
| `isTagFilterable` | 1 | `every(…)` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-filter/event-query-filter.utilities.ts:83` |
| `isPickedRow` | 1 | `isOfferedRow` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/calendar-group-strip-items/calendar-group-strip-items.utilities.ts:87` |
| `toTaggedIds` | 1 | `toTagId` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/calendar-group-strip-items/calendar-group-strip-items.utilities.ts:236` |
| `listChildTags` | 1 | `listParentRows` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/event-group-model/components/event-group-tags/event-group-tags.utilities.ts:13` |
| `getGroupHint` | 1 | `hasGroupRows` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/calendar-group-strip.utilities.ts:169` |
| `hasGroupRows` | 1 | `isMetricView` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/calendar-group-strip.utilities.ts:178` |
| `every(…)` | 1 | `levelKey` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/calendar-group-strip.utilities.ts:232` |
| `wantLevels` | 1 | `pickTags` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/calendar-group-strip.utilities.ts:267` |
| `splitTag(…)` | 1 | `toGroupingChange` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-group/event-query-group.utilities.ts:64` |
| `onToggle` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-group/event-query-group.utilities.ts:116` |
| `ChipMenu` | 1 | `toReverseItem` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/chip-menu/chip-menu.tsx:53` |
| `createMetricSortItems` | 1 | `createKeyItems` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:60` |
| `onFlip` | 1 | `flipSortAt` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:101` |
| `anonymous` | 1 | `moveListItem` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:107` |
| `anonymous` | 1 | `moveListItem` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:113` |
| `anonymous` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:124` |
| `flipSortAt` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:206` |
| `isSortChoice` | 1 | `isOfferedRow` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:269` |
| `listSortNames` | 1 | `labelSortChip` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:319` |
| `pathSort` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:344` |
| `filter(…)` | 1 | `toSortToken` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:392` |
| `map(…)` | 1 | `toSortToken` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:393` |
| `toSortValue` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:412` |
| `map(…)` | 1 | `toSortToken` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:413` |
| `findSortMetric` | 1 | `parseMetrics` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:419` |
| `prefixTagItem` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:458` |
| `map(…)` | 1 | `prefixTagItem` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities.ts:463` |
| `listTimingChoices` | 1 | `describeTiming` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-query-menu/components/event-query-content/components/event-query-sort/event-query-sort.utilities.ts:109` |
| `EventTagPills` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-tag-pills/event-tag-pills.tsx:23` |
| `map(…)` | 1 | `getTagColor` | `projects/caelundas/caelundas-web/src/components/calendar-events/event-tag-pills/event-tag-pills.tsx:58` |
| `getRowHeight` | 1 | `getEventRowHeight` | `projects/caelundas/caelundas-web/src/components/calendar-events/calendar-cluster-dialog/calendar-cluster-dialog.utilities.ts:19` |
| `describeBar` | 1 | `getEventLabel` | `projects/caelundas/caelundas-web/src/hooks/use-bar-dialog/use-bar-dialog.utilities.ts:14` |
| `handleEventClick` | 1 | `describeBar` | `projects/caelundas/caelundas-web/src/hooks/use-bar-dialog/use-bar-dialog.ts:35` |
| `CalendarEventChip` | 1 | `getEventLabel` | `projects/caelundas/caelundas-web/src/components/calendar-events/calendar-event-chip/calendar-event-chip.tsx:35` |
| `getRowPill` | 1 | `getNameTint` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/components/timeline-row-label/timeline-row-label.utilities.ts:24` |
| `isSameRowSet` | 1 | `every(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/components/timeline-window/calendar-timeline-window.utilities.ts:40` |
| `windowTimelineBars` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/components/timeline-window/calendar-timeline-window.utilities.ts:54` |
| `watchVisibleRows` | 1 | `attach` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/calendar-timeline.utilities.ts:161` |
| `attach` | 1 | `schedule` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/calendar-timeline.utilities.ts:180` |
| `placeGroupRows` | 1 | `toTimelineGroup` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/calendar-timeline.utilities.ts:231` |
| `readRowBoxes` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/calendar-timeline.utilities.ts:264` |
| `toGanttEvent` | 1 | `getEventLabel` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/calendar-timeline.utilities.ts:293` |
| `toPending` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/calendar-timeline.utilities.ts:329` |
| `toUngroupedRows` | 1 | `toGanttEvent` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/calendar-timeline.utilities.ts:357` |
| `getCollapsedIds` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/hooks/use-timeline-tree/hooks/use-timeline-groups/use-timeline-groups.utilities.ts:12` |
| `useMemo(…)` | 1 | `listTimelineGroups` | `projects/caelundas/caelundas-web/src/hooks/use-timeline-tree/hooks/use-timeline-groups/use-timeline-groups.ts:37` |
| `useMemo(…)` | 1 | `getCollapsedIds` | `projects/caelundas/caelundas-web/src/hooks/use-timeline-tree/hooks/use-timeline-groups/use-timeline-groups.ts:62` |
| `onCollapsedGroupsChange` | 1 | `getToggledIds` | `projects/caelundas/caelundas-web/src/hooks/use-timeline-tree/hooks/use-timeline-groups/use-timeline-groups.ts:84` |
| `useMemo(…)` | 1 | `measureTreePanel` | `projects/caelundas/caelundas-web/src/hooks/use-timeline-tree/use-timeline-tree.ts:24` |
| `useMemo(…)` | 1 | `toTreePaneStyle` | `projects/caelundas/caelundas-web/src/hooks/use-timeline-tree/use-timeline-tree.ts:29` |
| `clusterTimelineBars` | 1 | `clusterRow` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/components/timeline-clusters/calendar-timeline-clusters.utilities.ts:16` |
| `TimelineNavigation` | 1 | `useLayoutEffect(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/components/timeline-navigation/timeline-navigation.tsx:24` |
| `useMemo(…)` | 1 | `createTimelineLayout` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/calendar-timeline.tsx:145` |
| `useMemo(…)` | 1 | `windowTimelineBars` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/calendar-timeline.tsx:152` |
| `useMemo(…)` | 1 | `toCountColumns` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/calendar-timeline.tsx:155` |
| `watchVisibleRows(…)` | 1 | `setMeasured(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/calendar-timeline.tsx:174` |
| `setMeasured(…)` | 1 | `isSameRowSet` | `projects/caelundas/caelundas-web/src/components/calendar-display/calendar-timeline/calendar-timeline.tsx:175` |
| `getEventColor` | 1 | `getEventKind` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-colors/calendar-colors.utilities.ts:29` |
| `colorOf` | 1 | `getEventColor` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.utilities.ts:76` |
| `hashColor` | 1 | `pickColor` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.utilities.ts:170` |
| `colorOf` | 1 | `findRootColor` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.utilities.ts:304` |
| `paintValues` | 1 | `listValues` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.utilities.ts:366` |
| `toCalendarEvent` | 1 | `getEventLabel` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-loader/calendar-events.utilities.ts:11` |
| `toCalendarEvents` | 1 | `toCalendarEvent` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/calendar-grid.utilities.ts:13` |
| `addEdgeBlocks` | 1 | `getEventBlocks` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-edges/calendar-edges.utilities.ts:20` |
| `getOpenBlockMinutes` | 1 | `placeSpans` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-group-block/calendar-group-block.utilities.ts:23` |
| `toSorted(…)` | 1 | `compareValues` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups-sort.utilities.ts:48` |
| `measureGroup` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups-sort.utilities.ts:113` |
| `duration` | 1 | `reduce(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups-sort.utilities.ts:122` |
| `end` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups-sort.utilities.ts:124` |
| `tag` | 1 | `getTagPlace` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups-sort.utilities.ts:130` |
| `orderEvents` | 1 | `toSorted(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups-sort.utilities.ts:166` |
| `anonymous` | 1 | `getPrimaryKey` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.utilities.ts:38` |
| `compareGroups` | 1 | `compareNatural` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.utilities.ts:147` |
| `createBucket` | 1 | `getRootPlace` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.utilities.ts:163` |
| `useMemo(…)` | 1 | `createGroupOf` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-grid-renderers/hooks/use-calendar-clusters/use-calendar-clusters.ts:48` |
| `useMemo(…)` | 1 | `toCalendarEvents` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-grid-renderers/hooks/use-calendar-clusters/use-calendar-clusters.ts:110` |
| `useCallback(…)` | 1 | `setExpanded(…)` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-grid-renderers/hooks/use-calendar-clusters/use-calendar-clusters.ts:120` |
| `CalendarGroupChip` | 1 | `getNameTint` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-group-chip/calendar-group-chip.tsx:43` |
| `map(…)` | 1 | `getSpanStyle` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-group-block/calendar-block-spans.tsx:116` |
| `CalendarGridEvent` | 1 | `isEdgeId` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/calendar-grid-event.tsx:41` |
| `CalendarGroupList` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-group-chip/components/calendar-group-list/calendar-group-list.tsx:40` |
| `useState(…)` | 1 | `getInitialOpen` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-group-chip/components/calendar-open-groups/calendar-open-groups.tsx:87` |
| `anonymous` | 1 | `setToggled(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-group-chip/components/calendar-open-groups/calendar-open-groups.tsx:129` |
| `setToggled(…)` | 1 | `toggleOpen` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-group-chip/components/calendar-open-groups/calendar-open-groups.tsx:130` |
| `anonymous` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-all-day/calendar-all-day-control.tsx:94` |
| `useFittingCount` | 1 | `useLayoutEffect(…)` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-grid-renderers/hooks/use-fitting-count/use-fitting-count.ts:16` |
| `useLayoutEffect(…)` | 1 | `measure` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-grid-renderers/hooks/use-fitting-count/use-fitting-count.ts:28` |
| `measure` | 1 | `getFittingCount` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-grid-renderers/hooks/use-fitting-count/use-fitting-count.ts:30` |
| `openGroup` | 1 | `setOpen(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-all-day/calendar-all-day-icons.tsx:53` |
| `anonymous` | 1 | `openGroup` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-all-day/calendar-all-day-icons.tsx:91` |
| `anonymous` | 1 | `openGroup` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-all-day/calendar-all-day-icons.tsx:121` |
| `anonymous` | 1 | `setOpen(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/components/calendar-all-day/calendar-all-day-icons.tsx:139` |
| `getRowHeight` | 1 | `getEventRowHeight` | `projects/caelundas/caelundas-web/src/components/calendar-events/calendar-overflow-list/calendar-overflow-list.utilities.ts:24` |
| `compareStarts` | 1 | `compareNatural` | `projects/caelundas/caelundas-web/src/components/calendar-events/calendar-overflow-list/calendar-overflow-list.utilities.ts:56` |
| `useMemo(…)` | 1 | `listDayEvents` | `projects/caelundas/caelundas-web/src/components/calendar-events/calendar-overflow-list/calendar-overflow-list.tsx:45` |
| `useCallback(…)` | 1 | `describeEvent` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-grid-renderers/use-calendar-grid-renderers.ts:45` |
| `useCallback(…)` | 1 | `formatCalendarDate` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-grid-renderers/use-calendar-grid-renderers.ts:69` |
| `createDatePicker` | 1 | `getPickerRange` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/events-calendar.utilities.ts:23` |
| `getFirstWeekdayDate` | 1 | `addCalendarDays` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-month/calendar-month.utilities.ts:14` |
| `getMonthGrid` | 1 | `addCalendarDays` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-month/calendar-month.utilities.ts:26` |
| `fileDays` | 1 | `append` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-month/calendar-month.utilities.ts:138` |
| `getEventDays` | 1 | `formatCalendarDate` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-month/calendar-month.utilities.ts:156` |
| `CalendarMonthBand` | 1 | `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-month/components/calendar-month-band/calendar-month-band.tsx:43` |
| `useMemo(…)` | 1 | `groupCalendarEvents` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-month/components/calendar-month-band/calendar-month-band.tsx:61` |
| `CalendarMonthCell` | 1 | `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-month/components/calendar-month-cell/calendar-month-cell.tsx:43` |
| `useMemo(…)` | 1 | `groupCalendarEvents` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-month/components/calendar-month-cell/calendar-month-cell.tsx:61` |
| `CalendarMonthWeekday` | 1 | `getFirstWeekdayDate` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-month/components/calendar-month-weekday/calendar-month-weekday.tsx:32` |
| `useMemo(…)` | 1 | `getMonthGrid` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-month/calendar-month.tsx:58` |
| `useMemo(…)` | 1 | `indexMonthEvents` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-month/calendar-month.tsx:60` |
| `map(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-month/calendar-month.tsx:113` |
| `CalendarGridNavigation` | 1 | `useLayoutEffect(…)` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/calendar-grid-navigation.tsx:24` |
| `useMemo(…)` | 1 | `getRootOrder` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/calendar-grid.tsx:95` |
| `useMemo(…)` | 1 | `createTagRanks` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/components/calendar-grid/calendar-grid.tsx:97` |
| `useMemo(…)` | 1 | `createEventGroupFields` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/events-calendar.tsx:171` |
| `useMemo(…)` | 1 | `createColorScheme` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/events-calendar.tsx:173` |
| `useMemo(…)` | 1 | `createGroupColors` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/events-calendar.tsx:177` |
| `useMemo(…)` | 1 | `colorEvents` | `projects/caelundas/caelundas-web/src/components/calendar-display/events-calendar/events-calendar.tsx:181` |
| `TagIconsProvider` | 1 | `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/calendar-events/tag-icons-provider/tag-icons-provider.tsx:23` |
| `useMemo(…)` | 1 | `createTagIcons` | `projects/caelundas/caelundas-web/src/components/calendar-events/tag-icons-provider/tag-icons-provider.tsx:29` |
| `getDefaultFilter` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/hooks/use-filter-query/use-filter-query.utilities.ts:15` |
| `handlePresetSelect` | 1 | `toLinkedEventFilter` | `projects/caelundas/caelundas-web/src/hooks/use-filter-query/use-filter-query.ts:51` |
| `useStripLines` | 1 | `useLayoutEffect(…)` | `projects/caelundas/caelundas-web/src/hooks/use-strip-lines/use-strip-lines.ts:12` |
| `update` | 1 | `markStripLines` | `projects/caelundas/caelundas-web/src/hooks/use-strip-lines/use-strip-lines.ts:28` |
| `anonymous` | 1 | `handleChange` | `projects/caelundas/caelundas-web/src/components/calendar-query/filter-date-range-editor/filter-date-range-editor.tsx:76` |
| `anonymous` | 1 | `handleChange` | `projects/caelundas/caelundas-web/src/components/calendar-query/filter-date-range-editor/filter-date-range-editor.tsx:88` |
| `withoutFolders` | 1 | `readFolder` | `projects/caelundas/caelundas-web/src/hooks/use-tag-picker/use-tag-picker.utilities.ts:27` |
| `useState(…)` | 1 | `findAncestors` | `projects/caelundas/caelundas-web/src/hooks/use-tag-picker/use-tag-picker.ts:43` |
| `handleOpen` | 1 | `setExpanded(…)` | `projects/caelundas/caelundas-web/src/hooks/use-tag-picker/use-tag-picker.ts:66` |
| `handleSearchKeyDown` | 1 | `focusSibling` | `projects/caelundas/caelundas-web/src/hooks/use-tag-picker/use-tag-picker.ts:79` |
| `close` | 1 | `handleOpen` | `projects/caelundas/caelundas-web/src/hooks/use-tag-picker/use-tag-picker.ts:109` |
| `down` | 1 | `focusSibling` | `projects/caelundas/caelundas-web/src/hooks/use-tag-picker/use-tag-picker.ts:112` |
| `open` | 1 | `handleOpen` | `projects/caelundas/caelundas-web/src/hooks/use-tag-picker/use-tag-picker.ts:116` |
| `up` | 1 | `focusSibling` | `projects/caelundas/caelundas-web/src/hooks/use-tag-picker/use-tag-picker.ts:126` |
| `TagRowDetail` | 1 | `describeAlsoUnder` | `projects/caelundas/caelundas-web/src/components/calendar-query/filter-tag-editor/tag-row-detail.tsx:24` |
| `StripFoldButton` | 1 | `formatFoldCount` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/strip-fold-button/strip-fold-button.tsx:32` |
| `hasChipsAfterHead` | 1 | `some(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/calendar-filters.utilities.ts:73` |
| `some(…)` | 1 | `isRequiredFilterRule` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/calendar-filters.utilities.ts:83` |
| `isValue` | 1 | `isOfferedRow` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-cascader/filter-cascader.utilities.ts:66` |
| `listPickFields` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-cascader/filter-cascader.utilities.ts:147` |
| `nestOptions` | 1 | `toCascaderNode` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-cascader/filter-cascader.utilities.ts:158` |
| `toPickedValues` | 1 | `toRowValue` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-cascader/filter-cascader.utilities.ts:207` |
| `useMemo(…)` | 1 | `createFilterItems` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-cascader/filter-cascader.tsx:58` |
| `filter(…)` | 1 | `isRequiredFilterRule` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-chip-row/filter-chip-row.tsx:38` |
| `map(…)` | 1 | `isRequiredFilterRule` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-chip-row/filter-chip-row.tsx:59` |
| `createFieldItems` | 1 | `createTagParent` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-field-chip/filter-field-chip.utilities.ts:18` |
| `findRuleOperator` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-field-chip/filter-field-chip.utilities.ts:46` |
| `createFacetMenu` | 1 | `findAncestorValues` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/facet-chip-menu/facet-chip-menu.utilities.ts:13` |
| `onValueChange` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/facet-chip-menu/facet-chip-menu.utilities.ts:31` |
| `createTagsMenu` | 1 | `findAncestorValues` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/facet-chip-menu/facet-chip-menu.utilities.ts:47` |
| `useMemo(…)` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-field-chip/filter-field-name.tsx:47` |
| `useMemo(…)` | 1 | `createFieldItems` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-field-chip/filter-field-name.tsx:51` |
| `anonymous` | 1 | `focus` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-field-chip/filter-field-chip.tsx:126` |
| `anonymous` | 1 | `focus` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-field-chip/filter-field-chip.tsx:137` |
| `anonymous` | 1 | `focus` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-filters/components/filter-field-chip/filter-field-chip.tsx:148` |
| `map(…)` | 1 | `toTagId` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/calendar-group-strip-replace/calendar-group-strip-replace.utilities.ts:106` |
| `every(…)` | 1 | `levelKey` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/calendar-group-strip-replace/calendar-group-strip-replace.utilities.ts:117` |
| `listPickedGroups` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/picked-group-chips/picked-group-chips.utilities.ts:11` |
| `findRunNodes` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/calendar-group-strip-runs/calendar-group-strip-runs.utilities.ts:174` |
| `toMenu` | 1 | `createTagsMenu` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/group-run-chips/group-run-chips.tsx:91` |
| `anonymous` | 1 | `flattenGroupRuns` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/group-run-chips/group-run-chips.tsx:174` |
| `StripFoldSection` | 1 | `toFoldedStrip` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/components/strip-fold-button/strip-fold-section.tsx:25` |
| `useMemo(…)` | 1 | `createEventGroupFields` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/calendar-group-strip.tsx:82` |
| `useMemo(…)` | 1 | `createGroupItems` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-group-strip/calendar-group-strip.tsx:92` |
| `map(…)` | 1 | `getPageRange` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-page-strip/components/page-menu/page-menu.tsx:79` |
| `anonymous` | 1 | `toLoadedPages` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-page-strip/components/page-menu/page-menu.tsx:86` |
| `isColumnChoice` | 1 | `isOfferedRow` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/calendar-select-strip.utilities.ts:43` |
| `anonymous` | 1 | `toColumnIds` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/components/column-picker/column-picker.tsx:74` |
| `useMemo(…)` | 1 | `createEventGroupFields` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/calendar-select-strip.tsx:57` |
| `useMemo(…)` | 1 | `createColumnItems` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/calendar-select-strip.tsx:58` |
| `anonymous` | 1 | `moveListItem` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/calendar-select-strip.tsx:102` |
| `anonymous` | 1 | `moveListItem` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/calendar-select-strip.tsx:109` |
| `anonymous` | 1 | `toColumnIds` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/calendar-select-strip.tsx:116` |
| `toMetricValue` | 1 | `every(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/components/metric-select-strip/metric-select-strip.utilities.ts:27` |
| `useMemo(…)` | 1 | `getMetricOptions` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/components/metric-select-strip/metric-select-strip.tsx:51` |
| `anonymous` | 1 | `change` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-select-strip/components/metric-select-strip/metric-select-strip.tsx:109` |
| `useMemo(…)` | 1 | `createEventGroupFields` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.tsx:89` |
| `useMemo(…)` | 1 | `createViewSortItems` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.tsx:91` |
| `onPick` | 1 | `replaceSortAt` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-sort-strip/calendar-sort-strip.tsx:174` |
| `findActiveViewId` | 1 | `toSelectionKey` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-view-strip/calendar-view-strip.utilities.ts:28` |
| `listViewChoices` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-view-strip/calendar-view-strip.utilities.ts:58` |
| `resolveSort` | 1 | `resolveReference` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-view-strip/calendar-view-strip.utilities.ts:295` |
| `toSelectionKey` | 1 | `toEventFilterInput` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-view-strip/calendar-view-strip.utilities.ts:317` |
| `useMemo(…)` | 1 | `resolveViews` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-view-strip/calendar-view-strip.tsx:60` |
| `anonymous` | 1 | `getViewSelection` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-view-strip/calendar-view-strip.tsx:117` |
| `anonymous` | 1 | `toLinkedEventFilter` | `projects/caelundas/caelundas-web/src/components/calendar-query/calendar-query-controls/calendar-query-controls.tsx:154` |
| `cleanColumns` | 1 | `isSame` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/calendar-search-flags.utilities.ts:19` |
| `keepLevel` | 1 | `keepPicks` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/calendar-search-flags.utilities.ts:155` |
| `keepRule` | 1 | `keepPicks` | `projects/caelundas/caelundas-web/src/hooks/use-calendar-search/calendar-search-flags.utilities.ts:225` |
| `shouldReload` | 1 | `getCalendarReloadKey` | `projects/caelundas/caelundas-web/src/routes/index.tsx:68` |
| `useMemo(…)` | 1 | `parseCalendarDate` | `projects/caelundas/caelundas-web/src/routes/index.tsx:135` |
| `useMemo(…)` | 1 | `createEventGroupFields` | `projects/caelundas/caelundas-web/src/routes/index.tsx:139` |

</details>
<!-- callidescope:end -->
