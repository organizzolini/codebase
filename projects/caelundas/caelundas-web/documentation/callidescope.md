<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/caelundas/caelundas-web`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure                  | Value |
| ------------------------ | ----- |
| Callables                | 1862  |
| Files                    | 783   |
| Calls traced             | 1635  |
| Call stacks              | 334   |
| Deepest stack            | 6     |
| Stacks through recursion | 0     |
| Unfollowable calls       | 778   |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit                    | Value |
| ------------------------ | ----- |
| `maximumCallableDepth`   | 6     |
| `maximumCallableBreadth` | 8     |

### Call stacks (depth)

**1. `IndexPage`** — depth ≥ 6 · declared

```text
🚀 IndexPage(): ReactNode [projects/caelundas/caelundas-web/src/routes/index.tsx:130]
   ↳ Renders the landing page's heading.
  └─> useCalendarPages(…): UseCalendarPagesResult<TSource> [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-display/hooks/use-calendar-pages/use-calendar-pages.ts:23]
     ↳ Adds every page read after the load to its events, one at a time; a failed page throws to the error view.
    └─> useEffect(…)(): () => void [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-display/hooks/use-calendar-pages/use-calendar-pages.ts:45]
      └─> readFollowingPages(…): Promise<void> [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-display/hooks/use-calendar-pages/use-calendar-pages.ts:145]
         ↳ Reads the pages left in turn, never past the last, reporting each page's events; stops once stale.
        └─> findEventPage(query: EventsReadQuery & { page: PageQuery; }): Promise<EventPageRead> [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/events-api/events-api.utilities.ts:77]
           ↳ Reads one page of events with its groups and place, once per query.
          └─> getKeptPage(key: string): Promise<EventPageQuery> | undefined [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/events-api/events-api.utilities.ts:185]
             ↳ The page read kept for a query, if any.
```

**2. `Charts`** — depth ≥ 6 · orphan-root

```text
🚀 Charts(properties: Readonly<ChartsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/charts/charts.tsx:28]
   ↳ Renders a bar chart per metric: a bar per group shown, stacked by subgroup where the metric adds up.
  └─> useMetricLayout(options: Readonly<UseMetricLayoutOptions>): UseMetricLayoutResult [projects/caelundas/caelundas-web/src/hooks/layout/use-metric-layout/use-metric-layout.ts:20]
     ↳ Everything a metric layout needs: sorted metrics, the groups shown, the table's open groups, and the toolbar's…
    └─> useMetricHelpers(): UseMetricHelpersResult [projects/caelundas/caelundas-web/src/hooks/layout/use-metric-layout/hooks/use-metric-helpers/use-metric-helpers.ts:11]
       ↳ Gives the metric helpers functions.
      └─> useMetricTree(): UseMetricTreeResult [projects/caelundas/caelundas-web/src/hooks/params/use-metric-tree/use-metric-tree.ts:20]
         ↳ Gives the metric tree functions.
        └─> useMetricValues(): UseMetricValuesResult [projects/caelundas/caelundas-web/src/hooks/params/use-metric-values/use-metric-values.ts:34]
           ↳ Gives the metric values functions.
          └─> useDurationSpan(): UseDurationSpanResult [projects/caelundas/caelundas-web/src/hooks/params/use-duration-span/use-duration-span.ts:18]
             ↳ Gives the duration span functions.
```

**3. `Totals`** — depth ≥ 6 · orphan-root

```text
🚀 Totals(properties: Readonly<TotalsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/totals/totals.tsx:29]
   ↳ Renders a card for each metric with its total and change against the period before, and the groups it breaks down into.
  └─> useMetricLayout(options: Readonly<UseMetricLayoutOptions>): UseMetricLayoutResult [projects/caelundas/caelundas-web/src/hooks/layout/use-metric-layout/use-metric-layout.ts:20]
     ↳ Everything a metric layout needs: sorted metrics, the groups shown, the table's open groups, and the toolbar's…
    └─> useMetricHelpers(): UseMetricHelpersResult [projects/caelundas/caelundas-web/src/hooks/layout/use-metric-layout/hooks/use-metric-helpers/use-metric-helpers.ts:11]
       ↳ Gives the metric helpers functions.
      └─> useMetricTree(): UseMetricTreeResult [projects/caelundas/caelundas-web/src/hooks/params/use-metric-tree/use-metric-tree.ts:20]
         ↳ Gives the metric tree functions.
        └─> useMetricValues(): UseMetricValuesResult [projects/caelundas/caelundas-web/src/hooks/params/use-metric-values/use-metric-values.ts:34]
           ↳ Gives the metric values functions.
          └─> useDurationSpan(): UseDurationSpanResult [projects/caelundas/caelundas-web/src/hooks/params/use-duration-span/use-duration-span.ts:18]
             ↳ Gives the duration span functions.
```

<details>
<summary>331 more call stacks</summary>

**4. `TableColumnHeads`** — depth ≥ 6 · orphan-root

```text
🚀 TableColumnHeads(properties: Readonly<TableColumnHeadsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/table/components/table-column-heads/table-column-heads.tsx:29]
   ↳ Renders the header row: each column's name as a pill with a menu to sort, move, or deselect it.
  └─> useTableColumnHeads(): UseTableColumnHeadsResult [projects/caelundas/caelundas-web/src/hooks/layout/use-table-column-heads/use-table-column-heads.ts:20]
     ↳ Gives what a table's column heads read and write of its sorts, and the actions of each header's menu.
    └─> useCallback(…)(column: TableColumn, context: Readonly<HeaderActionContext>): HeaderActions [projects/caelundas/caelundas-web/src/hooks/layout/use-table-column-heads/use-table-column-heads.ts:28]
      └─> createHeaderActions(…): HeaderActions [projects/caelundas/caelundas-web/src/hooks/layout/use-table-column-heads/use-table-column-heads.ts:103]
         ↳ What a header's menu does: sort, move, and deselect the column, each left out when it cannot apply.
        └─> createSortActions(column: TableColumn, context: Readonly<HeaderActionContext>): HeaderActions [projects/caelundas/caelundas-web/src/hooks/layout/use-table-column-heads/use-table-column-heads.ts:117]
           ↳ The column's sort actions, each left out when it cannot apply.
          └─> getColumnSort(column: TableColumn): SortTarget | undefined [projects/caelundas/caelundas-web/src/hooks/layout/use-table-column-heads/use-table-column-heads.ts:146]
             ↳ The sort a column orders by: name, start, end, duration or its tag; none for a column that cannot sort.
```

**5. `Table`** — depth ≥ 6 · orphan-root

```text
🚀 Table(properties: Readonly<TableProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/table/table.tsx:76]
   ↳ Renders the events as a table, a row each with the columns picked, nested under groups that open and close.
  └─> useTableRows(options: Readonly<UseTableRowsOptions>): UseTableRowsResult [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-grouping/hooks/use-table-rows/use-table-rows.ts:28]
     ↳ The table's rows, grouped and sorted, with handlers to open, close and load more of a group.
    └─> useRowBuilders(): UseRowBuildersResult [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-grouping/hooks/use-row-builders/use-row-builders.ts:14]
       ↳ Gives the row builders functions.
      └─> useTableGroupsState(): UseTableGroupsStateResult [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-groups-state/use-table-groups-state.ts:16]
         ↳ Gives the table groups state functions.
        └─> useTable(): UseTableResult [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:36]
           ↳ Gives the table functions.
          └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-days/use-calendar-days.ts:22]
             ↳ Gives the calendar days functions.
```

**6. `QueryCascader`** — depth ≥ 6 · orphan-root

```text
🚀 QueryCascader(properties: Readonly<QueryCascaderProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/controls/query-cascader/query-cascader.tsx:91]
   ↳ Renders the nested, searchable list that the View, Group, Sort and Filter menus pick from, drawn inline in whatever…
  └─> useScrollExpandedToTop(): UseScrollExpandedToTopResult [projects/caelundas/caelundas-web/src/hooks/tags/use-scroll-expanded-to-top/use-scroll-expanded-to-top.ts:17]
     ↳ Scrolls a branch to the top of its list when it opens, so its first children show.
    └─> useEffect(…)(): () => void [projects/caelundas/caelundas-web/src/hooks/tags/use-scroll-expanded-to-top/use-scroll-expanded-to-top.ts:26]
      └─> watchExpansion(root: HTMLElement): () => void [projects/caelundas/caelundas-web/src/hooks/tags/use-scroll-expanded-to-top/use-scroll-expanded-to-top.ts:92]
         ↳ Scrolls each branch that opens to the top of its list, unless a search is typed; returns the stop.
        └─> anonymous(records: MutationRecord[]): void [projects/caelundas/caelundas-web/src/hooks/tags/use-scroll-expanded-to-top/use-scroll-expanded-to-top.ts:93]
          └─> findOpened(records: MutationRecord[]): HTMLElement | undefined [projects/caelundas/caelundas-web/src/hooks/tags/use-scroll-expanded-to-top/use-scroll-expanded-to-top.ts:41]
             ↳ The first element whose branch was closed and is now open, if any.
```

**7. `EventQueryContent`** — depth ≥ 6 · orphan-root

```text
🚀 EventQueryContent(properties: Readonly<EventQueryContentProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/events/event-query-menu/components/event-query-content/event-query-content.tsx:31]
   ↳ Renders an event's menu of Group by, Sort by and Filter by, built when it opens.
  └─> useEventQueryGroup(): UseEventQueryGroupResult [projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-query-group/use-event-query-group.ts:31]
     ↳ Gives the Group by choices of an event: its tags and periods, each appending or moving a level.
    └─> useGroupStripChange(): UseGroupStripChangeResult [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-change/use-group-strip-change.ts:18]
       ↳ Gives how ticked values and list clicks change a grouping, and what tells its levels apart.
      └─> useCallback(…)(…): EventGroupLevel[] [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-change/use-group-strip-change.ts:26]
        └─> resolveEventGrouping(grouping: EventGrouping, fields: readonly EventGroupField[]): EventGroupLevel[] [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.utilities.ts:124]
           ↳ Keeps the levels that make sense: a field the data has, repeating only straight after itself one tag deeper.
          └─> resolveLevel(level: EventGroupLevel, field: EventGroupField): ResolvedGroupLevel | undefined [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.utilities.ts:227]
             ↳ Brings a level within its field: a derived field takes no parent, a tag field a parent it has.
```

**8. `EventQueryItems`** — depth ≥ 6 · orphan-root

```text
🚀 EventQueryItems(properties: Readonly<EventQueryItemsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/events/event-query-menu/components/event-query-items/event-query-items.tsx:28]
   ↳ Renders the choices of an event's menu, Group by, Sort by and Filter by, for a menu whose box something else draws.
  └─> useEventQueryGroup(): UseEventQueryGroupResult [projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-query-group/use-event-query-group.ts:31]
     ↳ Gives the Group by choices of an event: its tags and periods, each appending or moving a level.
    └─> useGroupStripChange(): UseGroupStripChangeResult [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-change/use-group-strip-change.ts:18]
       ↳ Gives how ticked values and list clicks change a grouping, and what tells its levels apart.
      └─> useCallback(…)(…): EventGroupLevel[] [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-change/use-group-strip-change.ts:26]
        └─> resolveEventGrouping(grouping: EventGrouping, fields: readonly EventGroupField[]): EventGroupLevel[] [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.utilities.ts:124]
           ↳ Keeps the levels that make sense: a field the data has, repeating only straight after itself one tag deeper.
          └─> resolveLevel(level: EventGroupLevel, field: EventGroupField): ResolvedGroupLevel | undefined [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.utilities.ts:227]
             ↳ Brings a level within its field: a derived field takes no parent, a tag field a parent it has.
```

**9. `Timeline`** — depth ≥ 6 · orphan-root

```text
🚀 Timeline(properties: Readonly<TimelineProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/timeline/timeline.tsx:91]
   ↳ Renders the events as a Gantt timeline: a row per group, instants as circles, spans as true-length bars, and clustered…
  └─> useTimeline(): UseTimelineResult [projects/caelundas/caelundas-web/src/hooks/layout/use-timeline/use-timeline.ts:43]
     ↳ Gives what the timeline draws: its rows and bars, the count column, and the visible-rows watch.
    └─> useCallback(…)(…): TimelineRows [projects/caelundas/caelundas-web/src/hooks/layout/use-timeline/use-timeline.ts:54]
      └─> buildEventGroups(…): EventGroupNode[] [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.utilities.ts:32]
         ↳ Groups events into a tree, a level each; an event falls in every group it has a key for.
        └─> describeLevel(…): LevelContext [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.utilities.ts:158]
           ↳ What describes a level's groups: its field, the name of what it splits, and where in a tag root's tree its parent sits.
          └─> nameLevel(…): string [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.utilities.ts:228]
             ↳ The name a level's "No …" group uses: its parent tag's, its field's, or the field's id; the default's over every root's…
```

**10. `Week`** — depth ≥ 6 · orphan-root

```text
🚀 Week(properties: Readonly<WeekProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/week/week.tsx:70]
   ↳ Renders every layout but the timeline in the vendored event calendar, under the toolbar it is handed; the month is…
  └─> useCalendarClusters(properties: Readonly<UseCalendarClustersProperties>): UseCalendarClustersResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-grid-renderers/hooks/use-calendar-clusters/use-calendar-clusters.ts:24]
     ↳ Marks long events' ends, merges a group's concurrent events into blocks, and holds open blocks.
    └─> useClusterParts(): UseClusterPartsResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-grid-renderers/hooks/use-calendar-clusters/hooks/use-cluster-parts/use-cluster-parts.ts:14]
       ↳ Gives the cluster parts functions.
      └─> useCalendarGroups(): UseCalendarGroupsResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/use-calendar-groups.ts:32]
         ↳ Gives the calendar groups functions.
        └─> useGroupOf(): UseGroupOfResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/hooks/use-group-of/use-group-of.ts:20]
           ↳ Gives the group of functions.
          └─> useEventGroupLabels(): UseEventGroupLabelsResult [projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-group-labels/use-event-group-labels.ts:10]
             ↳ Gives the event group labels functions.
```

**11. `EventsCalendar`** — depth ≥ 6 · orphan-root

```text
🚀 EventsCalendar(properties: Readonly<EventsCalendarProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/events-calendar.tsx:147]
   ↳ Renders one toolbar row over the picked layout: the timeline as a Gantt, the table as rows, every other layout in the…
  └─> useCalendarColorings(): UseCalendarColoringsResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-events-calendar/hooks/use-calendar-colorings/use-calendar-colorings.ts:13]
     ↳ Gives the calendar colorings functions.
    └─> useCalendarColorSchemes(): UseCalendarColorSchemesResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-color-schemes/use-calendar-color-schemes.ts:27]
       ↳ Gives the color scheme of a grouping: first-level tags take palette colors, deeper tags derive from them.
      └─> usePaintTags(): UsePaintTagsResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-color-schemes/hooks/use-paint-tags/use-paint-tags.ts:21]
         ↳ Gives the paint tags functions.
        └─> usePaintRoots(): UsePaintRootsResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-color-schemes/hooks/use-paint-roots/use-paint-roots.ts:26]
           ↳ Gives the paint roots functions.
          └─> useCalendarColorDerive(): UseCalendarColorDeriveResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-color-derive/use-calendar-color-derive.ts:9]
             ↳ Gives the calendar color derive functions.
```

**12. `CalendarDisplayMenu`** — depth ≥ 6 · orphan-root

```text
🚀 CalendarDisplayMenu(properties: Readonly<CalendarDisplayMenuProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/page/calendar-display-menu/calendar-display-menu.tsx:39]
   ↳ Renders the Display button, opening a searchable Cascader of how the calendar looks, joined to a chip naming the…
  └─> useCalendarDisplay(timeZone: string): UseCalendarDisplayResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-display/use-calendar-display.ts:11]
     ↳ How the calendar looks as the link sets it, the skyfield's settings, and handlers writing changes back to the link.
    └─> useLayoutParameters(timeZone: string): UseLayoutParametersResult [projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/use-layout-parameters.ts:15]
       ↳ Composes the layout, date and display hooks and reads the layout's keys once for the whole page.
      └─> useLayout(): UseLayoutResult [projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/hooks/use-layout/use-layout.ts:13]
         ↳ Writes the changes of the layout, its days and its scale; a day opens as a new history entry, the comparison replaces…
        └─> useCalendarDatePicker(): UseCalendarDatePickerResult [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:36]
           ↳ Gives the date picker's periods, grids, labels and links: what a range, a layout and a mode say.
          └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-days/use-calendar-days.ts:22]
             ↳ Gives the calendar days functions.
```

**13. `LayoutStrip`** — depth 6 · orphan-root

```text
🚀 LayoutStrip(properties: Readonly<LayoutStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/layout-strip/layout-strip.tsx:38]
   ↳ Renders the Layout button, opening a searchable Cascader of the layouts, joined to a chip naming the one shown.
  └─> useLayoutStrip(properties: Readonly<UseLayoutStripProperties>): UseLayoutStripResult [projects/caelundas/caelundas-web/src/hooks/query-strip/use-layout-strip/use-layout-strip.ts:36]
     ↳ Reads the layout and the timeline's scale from the link, and writes a layout or scale picked in the Layout strip.
    └─> useLayoutParameters(timeZone: string): UseLayoutParametersResult [projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/use-layout-parameters.ts:15]
       ↳ Composes the layout, date and display hooks and reads the layout's keys once for the whole page.
      └─> useLayout(): UseLayoutResult [projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/hooks/use-layout/use-layout.ts:13]
         ↳ Writes the changes of the layout, its days and its scale; a day opens as a new history entry, the comparison replaces…
        └─> useCalendarDatePicker(): UseCalendarDatePickerResult [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:36]
           ↳ Gives the date picker's periods, grids, labels and links: what a range, a layout and a mode say.
          └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-days/use-calendar-days.ts:22]
             ↳ Gives the calendar days functions.
```

**14. `FilterTagEditor`** — depth ≥ 6 · orphan-root

```text
🚀 FilterTagEditor(properties: Readonly<FilterTagEditorProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/controls/filter-tag-editor/filter-tag-editor.tsx:25]
   ↳ Renders the shared filter tree scoped to one tag field.
  └─> useFilterCascader(): UseFilterCascaderResult [projects/caelundas/caelundas-web/src/hooks/cascader/use-filter-cascader/use-filter-cascader.ts:39]
     ↳ Gives what the Filter list offers and ticks, and the filter its ticks write.
    └─> useCallback(…)(fields: readonly EventFilterField[]): CascaderNode[] [projects/caelundas/caelundas-web/src/hooks/cascader/use-filter-cascader/use-filter-cascader.ts:49]
      └─> createFilterItems(…): CascaderNode<unknown>[] [projects/caelundas/caelundas-web/src/hooks/cascader/use-filter-cascader/use-filter-cascader.ts:79]
         ↳ The attributes to filter by, each with the values it takes beneath it; the tag roots sit under a Tag row.
        └─> listPickFields(fields: readonly EventFilterField[]): EventFilterField[] [projects/caelundas/caelundas-web/src/hooks/cascader/use-filter-cascader/use-filter-cascader.ts:127]
           ↳ The fields a list can filter by: those that pick among a set of values.
          └─> filter(…)(field: EventFilterField): boolean [projects/caelundas/caelundas-web/src/hooks/cascader/use-filter-cascader/use-filter-cascader.ts:131]
```

**15. `QueryStripBase`** — depth ≥ 6 · orphan-root

```text
🚀 QueryStripBase(properties: Readonly<QueryStripBaseProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-strip-base/query-strip-base.tsx:51]
   ↳ Renders a strip: its button joined to wrapping chips, or once folded their count.
  └─> useStripLines(isDrawn?: boolean): UseStripLinesResult [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-folding/hooks/use-strip-lines/use-strip-lines.ts:19]
     ↳ Marks which items of the strip begin and end a line as it wraps; pass false while the strip is not drawn.
    └─> useLayoutEffect(…)(): () => void [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-folding/hooks/use-strip-lines/use-strip-lines.ts:28]
      └─> update(): void [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-folding/hooks/use-strip-lines/use-strip-lines.ts:35]
        └─> markStripLines(root: HTMLElement): void [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-folding/hooks/use-strip-lines/use-strip-lines.ts:99]
           ↳ Flags the items that open and close a line, measuring until the flags settle.
          └─> getItems(root: HTMLElement): HTMLElement[] [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-folding/hooks/use-strip-lines/use-strip-lines.ts:76]
             ↳ The strip's items in document order.
```

**16. `FilterCascader`** — depth ≥ 6 · orphan-root

```text
🚀 FilterCascader(properties: Readonly<FilterCascaderProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/controls/query-cascader/components/filter-cascader/filter-cascader.tsx:40]
   ↳ Renders the searchable tree of attributes to filter by, each expanding to its values; every ticked value narrows the…
  └─> useFilterCascader(): UseFilterCascaderResult [projects/caelundas/caelundas-web/src/hooks/cascader/use-filter-cascader/use-filter-cascader.ts:39]
     ↳ Gives what the Filter list offers and ticks, and the filter its ticks write.
    └─> useCallback(…)(fields: readonly EventFilterField[]): CascaderNode[] [projects/caelundas/caelundas-web/src/hooks/cascader/use-filter-cascader/use-filter-cascader.ts:49]
      └─> createFilterItems(…): CascaderNode<unknown>[] [projects/caelundas/caelundas-web/src/hooks/cascader/use-filter-cascader/use-filter-cascader.ts:79]
         ↳ The attributes to filter by, each with the values it takes beneath it; the tag roots sit under a Tag row.
        └─> listPickFields(fields: readonly EventFilterField[]): EventFilterField[] [projects/caelundas/caelundas-web/src/hooks/cascader/use-filter-cascader/use-filter-cascader.ts:127]
           ↳ The fields a list can filter by: those that pick among a set of values.
          └─> filter(…)(field: EventFilterField): boolean [projects/caelundas/caelundas-web/src/hooks/cascader/use-filter-cascader/use-filter-cascader.ts:131]
```

**17. `GroupFacetButtons`** — depth ≥ 6 · orphan-root

```text
🚀 GroupFacetButtons(properties: Readonly<GroupFacetButtonsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/group-facet-buttons/group-facet-buttons.tsx:56]
   ↳ Renders the grouping as one chip per run, or as the one Tags chip when the link names none.
  └─> useGroupStripReplace(): UseGroupStripReplaceResult [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-replace/use-group-strip-replace.ts:23]
     ↳ Gives what the Group menu does when its list changes: a box press edits levels, a chip replaces its run.
    └─> useGroupStripChange(): UseGroupStripChangeResult [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-change/use-group-strip-change.ts:18]
       ↳ Gives how ticked values and list clicks change a grouping, and what tells its levels apart.
      └─> useCallback(…)(…): EventGroupLevel[] [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-change/use-group-strip-change.ts:26]
        └─> resolveEventGrouping(grouping: EventGrouping, fields: readonly EventGroupField[]): EventGroupLevel[] [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.utilities.ts:124]
           ↳ Keeps the levels that make sense: a field the data has, repeating only straight after itself one tag deeper.
          └─> resolveLevel(level: EventGroupLevel, field: EventGroupField): ResolvedGroupLevel | undefined [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.utilities.ts:227]
             ↳ Brings a level within its field: a derived field takes no parent, a tag field a parent it has.
```

**18. `GroupStrip`** — depth ≥ 6 · orphan-root

```text
🚀 GroupStrip(properties: Readonly<GroupStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/group-strip.tsx:45]
   ↳ Renders the Group button, opening a searchable list to group by, joined to one chip per level.
  └─> useGroupStripReplace(): UseGroupStripReplaceResult [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-replace/use-group-strip-replace.ts:23]
     ↳ Gives what the Group menu does when its list changes: a box press edits levels, a chip replaces its run.
    └─> useGroupStripChange(): UseGroupStripChangeResult [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-change/use-group-strip-change.ts:18]
       ↳ Gives how ticked values and list clicks change a grouping, and what tells its levels apart.
      └─> useCallback(…)(…): EventGroupLevel[] [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-change/use-group-strip-change.ts:26]
        └─> resolveEventGrouping(grouping: EventGrouping, fields: readonly EventGroupField[]): EventGroupLevel[] [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.utilities.ts:124]
           ↳ Keeps the levels that make sense: a field the data has, repeating only straight after itself one tag deeper.
          └─> resolveLevel(level: EventGroupLevel, field: EventGroupField): ResolvedGroupLevel | undefined [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.utilities.ts:227]
             ↳ Brings a level within its field: a derived field takes no parent, a tag field a parent it has.
```

**19. `PageStrip`** — depth ≥ 6 · orphan-root

```text
🚀 PageStrip(properties: Readonly<PageStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/page-strip/page-strip.tsx:36]
   ↳ Renders the Page button, the range of rows shown, and buttons to step between pages.
  └─> useStripLines(isDrawn?: boolean): UseStripLinesResult [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-folding/hooks/use-strip-lines/use-strip-lines.ts:19]
     ↳ Marks which items of the strip begin and end a line as it wraps; pass false while the strip is not drawn.
    └─> useLayoutEffect(…)(): () => void [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-folding/hooks/use-strip-lines/use-strip-lines.ts:28]
      └─> update(): void [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-folding/hooks/use-strip-lines/use-strip-lines.ts:35]
        └─> markStripLines(root: HTMLElement): void [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-folding/hooks/use-strip-lines/use-strip-lines.ts:99]
           ↳ Flags the items that open and close a line, measuring until the flags settle.
          └─> getItems(root: HTMLElement): HTMLElement[] [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-folding/hooks/use-strip-lines/use-strip-lines.ts:76]
             ↳ The strip's items in document order.
```

**20. `MetricSelectStrip`** — depth ≥ 6 · orphan-root

```text
🚀 MetricSelectStrip(properties: Readonly<MetricSelectStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/select-strip/components/metric-select-strip/metric-select-strip.tsx:33]
   ↳ Renders the Select button, opening a searchable list of metrics to measure, with a chip per metric; one always stays.
  └─> useMetricSelectStrip(…): UseMetricSelectStripResult [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-metric-select-strip/use-metric-select-strip.ts:19]
     ↳ Resolves the metrics a layout measures from the link and the catalog, and writes the picks, moves and removals of the…
    └─> useSelecting(facets?: readonly FacetFieldsFragment[]): UseSelectingResult [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-selecting/use-selecting.ts:19]
       ↳ Reads the selected columns and metrics from the link and writes their changes.
      └─> useSearchChange(): UseSearchChangeResult [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-search-change/use-search-change.ts:28]
         ↳ Gives the writers that turn a change into the link's next search.
        └─> useGroupRules(): UseGroupRulesResult [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-search-change/hooks/use-group-rules/use-group-rules.ts:29]
           ↳ Gives the group rules functions.
          └─> useEventQueryFilterRules(): UseEventQueryFilterRulesResult [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter-rules/use-event-query-filter-rules.ts:14]
             ↳ Gives the event query filter rules functions.
```

**21. `SelectStrip`** — depth ≥ 6 · orphan-root

```text
🚀 SelectStrip(properties: Readonly<SelectStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/select-strip/select-strip.tsx:27]
   ↳ Renders the Select button, opening a searchable list of columns to show in the table, with one chip per column and its…
  └─> useSelectStrip(facets?: readonly FacetFieldsFragment[]): UseSelectStripResult [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-select-strip/use-select-strip.ts:29]
     ↳ Resolves the table's columns from the link and the facets, and writes the moves, removals and picks made in the Select…
    └─> useSelectParts(): UseSelectPartsResult [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-select-strip/hooks/use-select-parts/use-select-parts.ts:13]
       ↳ Gives the select parts functions.
      └─> useGroupStrip(): UseGroupStripResult [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/use-group-strip.ts:37]
         ↳ Gives what the Group strip reads and writes of a grouping, its menu's rows and its layout's rows.
        └─> useCallback(…)(…): CascaderNode<unknown>[] [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/use-group-strip.ts:53]
          └─> listOfferedValues(…): OfferedValue[] [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-fields.utilities.ts:91]
             ↳ The tags a menu lists: those its flag offers, and a folder for each other with one offered beneath.
```

**22. `ViewStrip`** — depth ≥ 6 · orphan-root

```text
🚀 ViewStrip(properties: Readonly<ViewStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/view-strip/view-strip.tsx:38]
   ↳ Renders the View button, opening a searchable list of views, joined to a chip naming the one the link matches, else…
  └─> useViewStrip(properties: Readonly<UseViewStripProperties>): UseViewStripResult [projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:46]
     ↳ Resolves the views the facets offer, names the one the link matches, else Custom, and writes a view picked to the link.
    └─> resolveViews(facets: readonly FacetFieldsFragment[]): ViewMatch[] [projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:406]
       ↳ The views the data can show, in menu order, leaving out any whose tags it lacks.
      └─> resolveRules(…): EventFilterNode[] [projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:358]
         ↳ The filter nodes the definition's tags resolve to, one for each root that has some.
        └─> resolveReferenceNode(…): EventFilterNode | undefined [projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:309]
           ↳ The node a root's tags resolve to: paths as "or" rules, exceptions in an "and"; none when no path is in the data.
          └─> listTagIds(facet: FacetFieldsFragment, paths: readonly string[]): string[] [projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:205]
             ↳ The ids of the tags a root has at the paths, leaving out any it lacks.
```

**23. `shouldReload`** — depth 6 · orphan-root

```text
🚀 shouldReload(…): boolean [projects/caelundas/caelundas-web/src/routes/index.tsx:63]
  └─> getCalendarReloadKey(search: Readonly<Record<string, unknown>>): string [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/calendar-search.utilities.ts:12]
     ↳ The route reloads for a calendar's search change, not a sky, metrics or folded-strips one, which the layouts and strips…
    └─> readCalendarSearch(search: Readonly<Record<string, unknown>>): CalendarSearch [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/calendar-search.utilities.ts:27]
       ↳ Reads the calendar's own search parameters, leaving out the backdrop's, so a sky change does not re-render the page.
      └─> readQueryParameters(search: Readonly<Record<string, unknown>>): QueryParameters [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/query-params-read.utilities.ts:26]
         ↳ Reads the query strips' parameters; a value that does not parse falls back to its default, so a stale link still opens.
        └─> parseFoldedStrips(value: unknown): FoldableStrip[] [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-strip-base/query-strip-base.utilities.ts:10]
           ↳ The strips a link lists as folded, as one comma-separated value or a list, in the strips' order; unknown names are…
          └─> map(…)(name: string): string [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-strip-base/query-strip-base.utilities.ts:12]
```

**24. `loader`** — depth ≥ 6 · orphan-root

```text
🚀 loader(…): Promise<{ firstPosition: number | undefined; unoffered: Partial<QueryParameters> | undefined; anchor: Date; dataset: EventsDataset | null; ... 9 more ...; views: ResolvedView[]; }> [projects/caelundas/caelundas-web/src/routes/index.tsx:68]
  └─> getCalendarReloadKey(search: Readonly<Record<string, unknown>>): string [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/calendar-search.utilities.ts:12]
     ↳ The route reloads for a calendar's search change, not a sky, metrics or folded-strips one, which the layouts and strips…
    └─> readCalendarSearch(search: Readonly<Record<string, unknown>>): CalendarSearch [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/calendar-search.utilities.ts:27]
       ↳ Reads the calendar's own search parameters, leaving out the backdrop's, so a sky change does not re-render the page.
      └─> readQueryParameters(search: Readonly<Record<string, unknown>>): QueryParameters [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/query-params-read.utilities.ts:26]
         ↳ Reads the query strips' parameters; a value that does not parse falls back to its default, so a stale link still opens.
        └─> parseFoldedStrips(value: unknown): FoldableStrip[] [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-strip-base/query-strip-base.utilities.ts:10]
           ↳ The strips a link lists as folded, as one comma-separated value or a list, in the strips' order; unknown names are…
          └─> map(…)(name: string): string [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-strip-base/query-strip-base.utilities.ts:12]
```

**25. `readSkyfieldOverrides`** — depth ≥ 5 · orphan-root

```text
🚀 readSkyfieldOverrides(search: Readonly<Record<string, unknown>>): SkyfieldOverrides [projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:30]
  └─> readStrokes(…): Pick<SkyfieldOverrides, "eclipticColor" | "eclipticOpacity" | "eclipticWidth" | "lineColor" | "lineOpacity" | "lineWidth" | "rejectedKeys"> [projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:217]
     ↳ Reads how the figures and the ecliptic are stroked, naming every key the link gives a value it cannot read.
    └─> readStroke(…): { color: string; opacity: number; rejected: string[]; width: number; } [projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:183]
       ↳ Reads one stroke from the link: `<prefix>Color`, `Opacity` and `Width`, clamped; an unreadable key falls back and is…
      └─> normalizeHexadecimalColor(value: unknown, fallback: string): string [projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:136]
         ↳ Reads a three or six digit hexadecimal color as lowercase `#rrggbb`, or the fallback; a number is never read.
        └─> from(…)(digit: string): string [projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:144]
```

**26. `SkyfieldBackdropMount`** — depth ≥ 5 · orphan-root

```text
🚀 SkyfieldBackdropMount(properties: Readonly<SkyfieldBackdropMountProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/page/skyfield-backdrop/skyfield-backdrop-mount.tsx:23]
   ↳ Renders the skyfield the link asks for behind the page; draws nothing until the sky is built in the browser.
  └─> useSkyfield(): UseSkyfieldResult [projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/use-skyfield.ts:40]
     ↳ Asks the API for the skyfield behind the page as an SVG, keeping the last one until the next arrives.
    └─> useWindowSize(): UseWindowSizeResult [projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/hooks/use-window-size/use-window-size.ts:12]
       ↳ The window's size, read after mount and again once a resize has settled.
      └─> useEffect(…)(): () => void [projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/hooks/use-window-size/use-window-size.ts:21]
        └─> measure(): void [projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/hooks/use-window-size/use-window-size.ts:23]
```

**27. `toDateSearch`** — depth ≥ 5 · orphan-root

```text
🚀 toDateSearch(layout: LayoutName, range: DateRangeValue): DateSearch [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:47]
   ↳ The link's window for a range: the first day and last of a range layout, the timeline's fitting scale, or the first day.
  └─> fitScale(range: DateRangeValue): TimelineScale [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:115]
     ↳ The smallest timeline scale whose span, opened on a range's first day, holds it all.
    └─> getLayoutDays(…): LayoutDays [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-days/calendar-days.utilities.ts:37]
       ↳ The layout's days as UTC midnights, and the period read around them. With no layout, both width defaults are covered.
      └─> getTimelineDays(scale: TimelineScale, anchor: Date): DateSpan [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-days/calendar-days.utilities.ts:130]
         ↳ The timeline's axis days at a scale, from Sunday for weeks.
        └─> shiftDays(date: Date, days: number): Date [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-days/calendar-days.utilities.ts:113]
           ↳ An instant a number of whole days later, or earlier for a negative one.
```

**28. `reduceTableGroups`** — depth ≥ 5 · orphan-root

```text
🚀 reduceTableGroups(state: TableGroupsState, action: TableGroupsAction): TableGroupsState [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-groups-state/use-table-groups-state.ts:26]
   ↳ The shared state after a change, the same state when nothing changes, so nothing draws again.
  └─> reduceGroupActions(…): TableGroupsState [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-groups-state/use-table-groups-state.ts:54]
     ↳ The state after a change to which groups are open, or to which groups there are.
    └─> setLevelsExpanded(…): TableGroupsState [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-groups-state/use-table-groups-state.ts:253]
       ↳ The state after the groups at some levels are all closed or all opened, the other levels left as they are.
      └─> keepPickedGroups(…): readonly PickedGroup[] [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-groups-state/use-table-groups-state.ts:160]
         ↳ The groups opened by name that are still open, with one more when it is open.
        └─> filter(…)(group: PickedGroup): boolean [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-groups-state/use-table-groups-state.ts:166]
```

**29. `TotalsSubtotal`** — depth ≥ 5 · orphan-root

```text
🚀 TotalsSubtotal(properties: Readonly<TotalsSubtotalProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/totals/components/totals-subtotal/totals-subtotal.tsx:41]
   ↳ Renders a group as a nested card: swatch, name, compact value, share and change; a button when it has subgroups.
  └─> useTotalsSubtotal(): UseTotalsSubtotalResult [projects/caelundas/caelundas-web/src/hooks/params/use-totals-subtotal/use-totals-subtotal.ts:14]
     ↳ Gives the totals subtotal functions.
    └─> useTotals(): UseTotalsResult [projects/caelundas/caelundas-web/src/hooks/params/use-totals/use-totals.ts:20]
       ↳ Gives the totals functions.
      └─> useMetricValues(): UseMetricValuesResult [projects/caelundas/caelundas-web/src/hooks/params/use-metric-values/use-metric-values.ts:34]
         ↳ Gives the metric values functions.
        └─> useDurationSpan(): UseDurationSpanResult [projects/caelundas/caelundas-web/src/hooks/params/use-duration-span/use-duration-span.ts:18]
           ↳ Gives the duration span functions.
```

**30. `CalendarGroupCard`** — depth ≥ 5 · orphan-root

```text
🚀 CalendarGroupCard(properties: Readonly<CalendarGroupCardProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-groups/components/calendar-open-groups/calendar-group-card.tsx:29]
   ↳ Draws a group as its chip; open, the chip is the header of a card and its events or subgroups nest beneath.
  └─> useOpenGroups(): UseOpenGroupsResult [projects/caelundas/caelundas-web/src/hooks/events/use-open-groups/use-open-groups.ts:20]
     ↳ Gives the open groups functions.
    └─> useCalendarGroups(): UseCalendarGroupsResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/use-calendar-groups.ts:32]
       ↳ Gives the calendar groups functions.
      └─> useGroupOf(): UseGroupOfResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/hooks/use-group-of/use-group-of.ts:20]
         ↳ Gives the group of functions.
        └─> useEventGroupLabels(): UseEventGroupLabelsResult [projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-group-labels/use-event-group-labels.ts:10]
           ↳ Gives the event group labels functions.
```

**31. `CalendarOpenGroups`** — depth ≥ 5 · orphan-root

```text
🚀 CalendarOpenGroups(properties: Readonly<CalendarOpenGroupsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-groups/components/calendar-open-groups/calendar-open-groups.tsx:63]
   ↳ Draws a day's groups as chips; an open one is a tinted card, its header the chip, its events or subgroups nested…
  └─> useOpenGroups(): UseOpenGroupsResult [projects/caelundas/caelundas-web/src/hooks/events/use-open-groups/use-open-groups.ts:20]
     ↳ Gives the open groups functions.
    └─> useCalendarGroups(): UseCalendarGroupsResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/use-calendar-groups.ts:32]
       ↳ Gives the calendar groups functions.
      └─> useGroupOf(): UseGroupOfResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/hooks/use-group-of/use-group-of.ts:20]
         ↳ Gives the group of functions.
        └─> useEventGroupLabels(): UseEventGroupLabelsResult [projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-group-labels/use-event-group-labels.ts:10]
           ↳ Gives the event group labels functions.
```

**32. `CalendarAllDayIcons`** — depth ≥ 5 · orphan-root

```text
🚀 CalendarAllDayIcons(properties: Readonly<CalendarAllDayIconsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/week/components/calendar-all-day/calendar-all-day-icons.tsx:40]
   ↳ Draws a day's groups as icon chips that fit, plus a "+N" popover for the rest.
  └─> useFittingCount(reference: ReferenceObject<HTMLElement | null>, itemCount: number): number [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-grid-renderers/hooks/use-fitting-count/use-fitting-count.ts:16]
     ↳ Counts the `data-fit-item` chips of a row that fit its width before a "+N" button.
    └─> useAllDay(): UseAllDayResult [projects/caelundas/caelundas-web/src/hooks/layout/use-all-day/use-all-day.ts:15]
       ↳ Gives the all day functions.
      └─> useMonth(): UseMonthResult [projects/caelundas/caelundas-web/src/hooks/layout/use-month/use-month.ts:20]
         ↳ Gives the month functions.
        └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-days/use-calendar-days.ts:22]
           ↳ Gives the calendar days functions.
```

**33. `CalendarBlockSpans`** — depth ≥ 5 · orphan-root

```text
🚀 CalendarBlockSpans(properties: Readonly<CalendarBlockSpansProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/week/components/calendar-group-block/calendar-block-spans.tsx:43]
   ↳ Draws events as a time grid: cards at their start and length, in lanes where they overlap.
  └─> useOpenGroups(): UseOpenGroupsResult [projects/caelundas/caelundas-web/src/hooks/events/use-open-groups/use-open-groups.ts:20]
     ↳ Gives the open groups functions.
    └─> useCalendarGroups(): UseCalendarGroupsResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/use-calendar-groups.ts:32]
       ↳ Gives the calendar groups functions.
      └─> useGroupOf(): UseGroupOfResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/hooks/use-group-of/use-group-of.ts:20]
         ↳ Gives the group of functions.
        └─> useEventGroupLabels(): UseEventGroupLabelsResult [projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-group-labels/use-event-group-labels.ts:10]
           ↳ Gives the event group labels functions.
```

**34. `CalendarGroupBlock`** — depth ≥ 5 · orphan-root

```text
🚀 CalendarGroupBlock(properties: Readonly<CalendarGroupBlockProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/week/components/calendar-group-block/calendar-group-block.tsx:39]
   ↳ Draws a group's events that run together: its chip and, open, a card per event or subgroup.
  └─> useOpenGroups(): UseOpenGroupsResult [projects/caelundas/caelundas-web/src/hooks/events/use-open-groups/use-open-groups.ts:20]
     ↳ Gives the open groups functions.
    └─> useCalendarGroups(): UseCalendarGroupsResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/use-calendar-groups.ts:32]
       ↳ Gives the calendar groups functions.
      └─> useGroupOf(): UseGroupOfResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/hooks/use-group-of/use-group-of.ts:20]
         ↳ Gives the group of functions.
        └─> useEventGroupLabels(): UseEventGroupLabelsResult [projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-group-labels/use-event-group-labels.ts:10]
           ↳ Gives the event group labels functions.
```

**35. `MetricCatalogProvider`** — depth ≥ 5 · orphan-root

```text
🚀 MetricCatalogProvider(properties: Readonly<MetricCatalogProviderProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/metrics/components/metric-catalog-provider/metric-catalog-provider.tsx:28]
   ↳ Reads the API's metric catalog once and passes it, its status and a retry to every component beneath, so none threads…
  └─> useCatalogStatus(): UseCatalogStatusResult [projects/caelundas/caelundas-web/src/hooks/params/use-catalog-status/use-catalog-status.ts:21]
     ↳ Gives the catalog status functions.
    └─> useCallback(…)(): Promise<MetricCatalogQuery["metricCatalog"]> [projects/caelundas/caelundas-web/src/hooks/params/use-catalog-status/use-catalog-status.ts:30]
      └─> catch(…)(): void [projects/caelundas/caelundas-web/src/hooks/params/use-catalog-status/use-catalog-status.ts:42]
        └─> forgetMetricCatalog(): void [projects/caelundas/caelundas-web/src/hooks/params/use-catalog-status/use-catalog-status.ts:72]
           ↳ Forgets the catalog kept, so the next read asks the API again.
```

**36. `createFields`** — depth 5 · orphan-root

```text
🚀 createFields(facets: readonly FacetFieldsFragment[]): EventFilterField[] [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-filter-fields/use-event-filter-fields.ts:57]
   ↳ Builds the filter fields, a tag's chip noting its other parents.
  └─> createEventFilterFields(…): EventFilterField[] [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-filter-fields/use-event-filter-fields.ts:74]
     ↳ Builds the filter fields: one per tag root in the facets, then the derived fields; a root named like one of those is…
    └─> toTagField(…): EventFilterField [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-filter-fields/use-event-filter-fields.ts:177]
       ↳ Builds the field for one tag root.
      └─> isNumericFacet(facet: FacetFieldsFragment): boolean [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-filter-fields/use-event-filter-fields.ts:111]
         ↳ Whether every tag beneath a root ends in a number, such as "Harmonic 6", so the root reads as a number to compare.
        └─> every(…)(…): boolean [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-filter-fields/use-event-filter-fields.ts:112]
```

**37. `FilterFieldButton`** — depth ≥ 5 · orphan-root

```text
🚀 FilterFieldButton(properties: Readonly<FilterFieldButtonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/filter-facet-buttons/filter-field-button.tsx:39]
   ↳ Renders a rule's field name as a button listing fields; the date range's name is plain.
  └─> useFilterFieldChip(): UseFilterFieldChipResult [projects/caelundas/caelundas-web/src/hooks/controls/use-filter-field-chip/use-filter-field-chip.ts:21]
     ↳ Gives a filter chip what it needs to switch its rule to another field: the fields it offers, its operator, and the…
    └─> useGroupStrip(): UseGroupStripResult [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/use-group-strip.ts:37]
       ↳ Gives what the Group strip reads and writes of a grouping, its menu's rows and its layout's rows.
      └─> useCallback(…)(…): CascaderNode<unknown>[] [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/use-group-strip.ts:53]
        └─> listOfferedValues(…): OfferedValue[] [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-fields.utilities.ts:91]
           ↳ The tags a menu lists: those its flag offers, and a folder for each other with one offered beneath.
```

**38. `FilterFacetButtons`** — depth ≥ 5 · orphan-root

```text
🚀 FilterFacetButtons(properties: Readonly<FilterFacetButtonsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/filter-facet-buttons/filter-facet-buttons.tsx:50]
   ↳ Renders a rule as a chip whose field name opens the list of fields, one picked, which replaces the rule's field.
  └─> useFilterFieldChip(): UseFilterFieldChipResult [projects/caelundas/caelundas-web/src/hooks/controls/use-filter-field-chip/use-filter-field-chip.ts:21]
     ↳ Gives a filter chip what it needs to switch its rule to another field: the fields it offers, its operator, and the…
    └─> useGroupStrip(): UseGroupStripResult [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/use-group-strip.ts:37]
       ↳ Gives what the Group strip reads and writes of a grouping, its menu's rows and its layout's rows.
      └─> useCallback(…)(…): CascaderNode<unknown>[] [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/use-group-strip.ts:53]
        └─> listOfferedValues(…): OfferedValue[] [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-fields.utilities.ts:91]
           ↳ The tags a menu lists: those its flag offers, and a folder for each other with one offered beneath.
```

**39. `FilterStrip`** — depth ≥ 5 · orphan-root

```text
🚀 FilterStrip(properties: Readonly<FilterStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/filter-strip.tsx:52]
   ↳ Renders the active filters as chips and the Filters button; edits show at once and only query-changing ones are written…
  └─> useFiltering(…): UseFilteringResult [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-filtering/use-filtering.ts:19]
     ↳ Reads the link's filter and holds the tree edited, so only a link change replaces it; writes replace the history entry.
    └─> useSearchChange(): UseSearchChangeResult [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-search-change/use-search-change.ts:28]
       ↳ Gives the writers that turn a change into the link's next search.
      └─> useGroupRules(): UseGroupRulesResult [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-search-change/hooks/use-group-rules/use-group-rules.ts:29]
         ↳ Gives the group rules functions.
        └─> useEventQueryFilterRules(): UseEventQueryFilterRulesResult [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter-rules/use-event-query-filter-rules.ts:14]
           ↳ Gives the event query filter rules functions.
```

**40. `listSortNames`** — depth 5 · orphan-root

```text
🚀 listSortNames(…): string[] [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-labels/use-sort-labels.ts:150]
   ↳ The names the sorts' chips show, in order; the default sort's is its own.
  └─> labelSortChip(…): string [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-labels/use-sort-labels.ts:135]
     ↳ The name a sort's chip shows: a metric's label, else the sort's.
    └─> findSortMetric(…): MetricFieldsFragment | undefined [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-labels/use-sort-labels.ts:46]
       ↳ The metric a metric sort orders by, or nothing when the catalog lacks it.
      └─> parseMetrics(value: unknown): string[] | undefined [projects/caelundas/caelundas-web/src/components/layouts/metrics/metrics.utilities.ts:8]
         ↳ Reads a link's metrics, a slug or a list: old names become slugs; non-slugs and repeats are dropped.
        └─> toMetricSlug(value: unknown): string | undefined [projects/caelundas/caelundas-web/src/components/layouts/metrics/metrics.utilities.ts:27]
           ↳ A metric's slug as a link wrote it: a slug, or an old name taken for its slug; nothing for anything else.
```

**41. `SortBaseButton`** — depth ≥ 5 · orphan-root

```text
🚀 SortBaseButton(properties: Readonly<SortBaseButtonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/sort-strip/components/sort-base-button/sort-base-button.tsx:32]
   ↳ Opens the tree for editing all sorts.
  └─> useSortStrip(): UseSortStripResult [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/use-sort-strip.ts:32]
     ↳ Gives how the sort strip reads and writes its sorts: the choices a layout offers, each sort's chip, and the sorts a…
    └─> useSortParts(): UseSortPartsResult [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-parts/use-sort-parts.ts:12]
       ↳ Gives the sort parts functions.
      └─> useMetricValues(): UseMetricValuesResult [projects/caelundas/caelundas-web/src/hooks/params/use-metric-values/use-metric-values.ts:34]
         ↳ Gives the metric values functions.
        └─> useDurationSpan(): UseDurationSpanResult [projects/caelundas/caelundas-web/src/hooks/params/use-duration-span/use-duration-span.ts:18]
           ↳ Gives the duration span functions.
```

**42. `SortFacetButton`** — depth ≥ 5 · orphan-root

```text
🚀 SortFacetButton(properties: Readonly<SortFacetButtonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/sort-strip/components/sort-facet-button/sort-facet-button.tsx:30]
   ↳ Edits one sort, or applies a branch action to the full sort list.
  └─> useSortStrip(): UseSortStripResult [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/use-sort-strip.ts:32]
     ↳ Gives how the sort strip reads and writes its sorts: the choices a layout offers, each sort's chip, and the sorts a…
    └─> useSortParts(): UseSortPartsResult [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-parts/use-sort-parts.ts:12]
       ↳ Gives the sort parts functions.
      └─> useMetricValues(): UseMetricValuesResult [projects/caelundas/caelundas-web/src/hooks/params/use-metric-values/use-metric-values.ts:34]
         ↳ Gives the metric values functions.
        └─> useDurationSpan(): UseDurationSpanResult [projects/caelundas/caelundas-web/src/hooks/params/use-duration-span/use-duration-span.ts:18]
           ↳ Gives the duration span functions.
```

**43. `SortStrip`** — depth ≥ 5 · orphan-root

```text
🚀 SortStrip(properties: Readonly<SortStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/sort-strip/sort-strip.tsx:34]
   ↳ Renders the Sort button, opening a searchable list to order groups by, with one chip per sort.
  └─> useSortStrip(): UseSortStripResult [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/use-sort-strip.ts:32]
     ↳ Gives how the sort strip reads and writes its sorts: the choices a layout offers, each sort's chip, and the sorts a…
    └─> useSortParts(): UseSortPartsResult [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-parts/use-sort-parts.ts:12]
       ↳ Gives the sort parts functions.
      └─> useMetricValues(): UseMetricValuesResult [projects/caelundas/caelundas-web/src/hooks/params/use-metric-values/use-metric-values.ts:34]
         ↳ Gives the metric values functions.
        └─> useDurationSpan(): UseDurationSpanResult [projects/caelundas/caelundas-web/src/hooks/params/use-duration-span/use-duration-span.ts:18]
           ↳ Gives the duration span functions.
```

**44. `QueryBar`** — depth ≥ 5 · orphan-root

```text
🚀 QueryBar(properties: Readonly<QueryBarProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/querying/query-bar/query-bar.tsx:48]
   ↳ Renders what asks the calendar a question, in a row: layout, look, view, paging, selecting, grouping, sorting, then…
  └─> useFolding(): UseFoldingResult [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-folding/use-folding.ts:13]
     ↳ Reads the folded strips from the link and writes them in place, so folding does not fill the history.
    └─> useSearchChange(): UseSearchChangeResult [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-search-change/use-search-change.ts:28]
       ↳ Gives the writers that turn a change into the link's next search.
      └─> useGroupRules(): UseGroupRulesResult [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-search-change/hooks/use-group-rules/use-group-rules.ts:29]
         ↳ Gives the group rules functions.
        └─> useEventQueryFilterRules(): UseEventQueryFilterRulesResult [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter-rules/use-event-query-filter-rules.ts:14]
           ↳ Gives the event query filter rules functions.
```

**45. `toGlyphParts`** — depth 4 · orphan-root

```text
🚀 toGlyphParts(glyphs: string, name?: string): GlyphPart[] [projects/caelundas/caelundas-web/src/hooks/events/use-calendar-icons/use-calendar-icons.ts:148]
   ↳ Splits an event's symbols into icons, one per symbol in order, and text for what has no icon.
  └─> appendSymbol(parts: GlyphPart[], chars: readonly string[], index: number): number [projects/caelundas/caelundas-web/src/hooks/events/use-calendar-icons/use-calendar-icons.ts:39]
     ↳ Adds the symbol at an index to the parts, as its icons or as text, and answers how many characters it took.
    └─> readSymbol(…): { icons: { file: string; url: string; }[]; length: number; } | undefined [projects/caelundas/caelundas-web/src/hooks/events/use-calendar-icons/use-calendar-icons.ts:120]
       ↳ Reads the symbol at an index: its icons and character count, or `undefined` when it has no icon among the files.
      └─> findSymbolFiles(…): { files: readonly (string | undefined)[]; length: number; } [projects/caelundas/caelundas-web/src/hooks/events/use-calendar-icons/use-calendar-icons.ts:75]
         ↳ The files a symbol at an index is drawn with, and how many characters it takes.
```

**46. `TagLead`** — depth 4 · orphan-root

```text
🚀 TagLead(properties: Readonly<TagLeadProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/tags/tag-lead/tag-lead.tsx:31]
   ↳ Renders the symbol that leads a name: its glyph or emoji by the calendar's setting, else its icon, else the generic tag…
  └─> useTagLead(icon: string | undefined, label: string): UseTagLeadResult [projects/caelundas/caelundas-web/src/hooks/tags/use-tag-lead/use-tag-lead.ts:16]
     ↳ Gives what leads a name: its symbol, else the icon its name implies, else its icon, else the generic tag icon.
    └─> useIconName(name: string | undefined): UseIconNameResult [projects/caelundas/caelundas-web/src/hooks/tags/use-icon-name/use-icon-name.ts:10]
       ↳ Finds the lucide icon of a name, when lucide has one.
      └─> find(…)(…): boolean [projects/caelundas/caelundas-web/src/hooks/tags/use-icon-name/use-icon-name.ts:14]
```

**47. `isDayShown`** — depth 4 · orphan-root

```text
🚀 isDayShown(…): boolean [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-days/use-calendar-days.ts:113]
   ↳ Whether a day, as `YYYY-MM-DD`, is among those a layout shows around the day it opens on.
  └─> getLayoutDays(…): LayoutDays [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-days/calendar-days.utilities.ts:37]
     ↳ The layout's days as UTC midnights, and the period read around them. With no layout, both width defaults are covered.
    └─> getTimelineDays(scale: TimelineScale, anchor: Date): DateSpan [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-days/calendar-days.utilities.ts:130]
       ↳ The timeline's axis days at a scale, from Sunday for weeks.
      └─> shiftDays(date: Date, days: number): Date [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-days/calendar-days.utilities.ts:113]
         ↳ An instant a number of whole days later, or earlier for a negative one.
```

**48. `getPickerRange`** — depth 4 · orphan-root

```text
🚀 getPickerRange(…): DateRangeValue [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:246]
   ↳ The days a layout shows now, which the picker opens on: the month layout's own month, not its leading and trailing days.
  └─> getPeriod(mode: DatePickerMode, day: string, offset?: number): DateRangeValue [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:221]
     ↳ The span of a mode that holds a day, moved a number of spans along.
    └─> getMonthSpan(day: string, months: number, offset: number): DateRangeValue [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:202]
       ↳ The days from the first of a span's months to the day before the month after the last.
      └─> toDay(instant: number): string [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:366]
         ↳ A UTC instant as its `YYYY-MM-DD` day.
```

**49. `listPeriodCells`** — depth 4 · orphan-root

```text
🚀 listPeriodCells(mode: GridMode, cursor: number): PeriodCell[] [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:294]
   ↳ The cells of the month, half-year or year grid at a cursor: the year, or the first year of twelve.
  └─> getPeriod(mode: DatePickerMode, day: string, offset?: number): DateRangeValue [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:221]
     ↳ The span of a mode that holds a day, moved a number of spans along.
    └─> getMonthSpan(day: string, months: number, offset: number): DateRangeValue [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:202]
       ↳ The days from the first of a span's months to the day before the month after the last.
      └─> toDay(instant: number): string [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:366]
         ↳ A UTC instant as its `YYYY-MM-DD` day.
```

**50. `listWeekCells`** — depth 4 · orphan-root

```text
🚀 listWeekCells(cursor: string): PeriodCell[] [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:323]
   ↳ The weeks, Sunday to Saturday, that touch the month a cursor opens: one chip each.
  └─> getPeriod(mode: DatePickerMode, day: string, offset?: number): DateRangeValue [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:221]
     ↳ The span of a mode that holds a day, moved a number of spans along.
    └─> getMonthSpan(day: string, months: number, offset: number): DateRangeValue [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:202]
       ↳ The days from the first of a span's months to the day before the month after the last.
      └─> toDay(instant: number): string [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:366]
         ↳ A UTC instant as its `YYYY-MM-DD` day.
```

**51. `shiftMonthCursor`** — depth 4 · orphan-root

```text
🚀 shiftMonthCursor(cursor: string, direction: -1 | 1): string [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:359]
   ↳ Where the arrows move the week grid's cursor: a month.
  └─> getPeriod(mode: DatePickerMode, day: string, offset?: number): DateRangeValue [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:221]
     ↳ The span of a mode that holds a day, moved a number of spans along.
    └─> getMonthSpan(day: string, months: number, offset: number): DateRangeValue [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:202]
       ↳ The days from the first of a span's months to the day before the month after the last.
      └─> toDay(instant: number): string [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:366]
         ↳ A UTC instant as its `YYYY-MM-DD` day.
```

**52. `getMetricOptions`** — depth 4 · orphan-root

```text
🚀 getMetricOptions(catalog: Readonly<MetricCatalog>, layout?: LayoutName): CascaderNode[] [projects/caelundas/caelundas-web/src/hooks/params/use-metric-values/use-metric-values.ts:188]
   ↳ The picker's nested choices: the catalog's metrics under Counts, Durations, Share of time and Times, each with its icon…
  └─> filter(…)(metric: MetricFieldsFragment): boolean [projects/caelundas/caelundas-web/src/hooks/params/use-metric-values/use-metric-values.ts:196]
    └─> isOffered(metric: Readonly<MetricFieldsFragment>, layout?: LayoutName): boolean [projects/caelundas/caelundas-web/src/hooks/params/use-metric-values/use-metric-values.ts:224]
       ↳ Whether the picker offers a metric on a layout: the Charts leave out the dates.
      └─> isInstantMetric(metric: Readonly<MetricFieldsFragment> | undefined): boolean [projects/caelundas/caelundas-web/src/hooks/params/use-metric-values/use-metric-values.ts:215]
         ↳ Whether a metric is a date, not a duration or a count, so a chart's axis cannot scale it.
```

**53. `cycleMetricSort`** — depth 4 · orphan-root

```text
🚀 cycleMetricSort(…): GroupSort[] | undefined [projects/caelundas/caelundas-web/src/hooks/params/use-charts/use-charts.ts:163]
   ↳ The sorts after a click on a metric's sort button: appended ascending, then descending, then removed.
  └─> findMetricSortDirection(…): "asc" | "desc" | undefined [projects/caelundas/caelundas-web/src/hooks/params/use-charts/use-charts.ts:216]
     ↳ The way a metric's sort orders the groups; none when no sort is by it.
    └─> find(…)(sort: GroupSort): boolean [projects/caelundas/caelundas-web/src/hooks/params/use-charts/use-charts.ts:220]
      └─> isMetricSort(sort: GroupSort, metric: string): boolean [projects/caelundas/caelundas-web/src/hooks/params/use-charts/use-charts.ts:258]
         ↳ Whether a sort orders the groups by a metric.
```

**54. `ChartBarTooltip`** — depth ≥ 4 · orphan-root

```text
🚀 ChartBarTooltip(properties: Readonly<ChartBarTooltipProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/charts/components/chart-bar-tooltip/chart-bar-tooltip.tsx:26]
   ↳ Renders the hovered group's label and change, then the first pieces of its bar with their values and shares, and the…
  └─> useCharts(): UseChartsResult [projects/caelundas/caelundas-web/src/hooks/params/use-charts/use-charts.ts:35]
     ↳ Gives the charts functions.
    └─> useChartColors(): UseChartColorsResult [projects/caelundas/caelundas-web/src/hooks/params/use-charts/hooks/use-chart-colors/use-chart-colors.ts:12]
       ↳ Gives the chart colors functions.
      └─> useCalendarColorDerive(): UseCalendarColorDeriveResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-color-derive/use-calendar-color-derive.ts:9]
         ↳ Gives the calendar color derive functions.
```

**55. `ChartPlot`** — depth ≥ 4 · orphan-root

```text
🚀 ChartPlot(properties: Readonly<ChartPlotProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/charts/components/chart-plot/chart-plot.tsx:43]
   ↳ Renders a column for each group, stacked by its subgroups where the metric adds up, with the previous period's beside…
  └─> useCharts(): UseChartsResult [projects/caelundas/caelundas-web/src/hooks/params/use-charts/use-charts.ts:35]
     ↳ Gives the charts functions.
    └─> useChartColors(): UseChartColorsResult [projects/caelundas/caelundas-web/src/hooks/params/use-charts/hooks/use-chart-colors/use-chart-colors.ts:12]
       ↳ Gives the chart colors functions.
      └─> useCalendarColorDerive(): UseCalendarColorDeriveResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-color-derive/use-calendar-color-derive.ts:9]
         ↳ Gives the calendar color derive functions.
```

**56. `TotalsChange`** — depth ≥ 4 · orphan-root

```text
🚀 TotalsChange(properties: Readonly<TotalsChangeProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/totals/components/totals-change/totals-change.tsx:28]
   ↳ Renders how a metric moved against the previous period: an arrow, the signed percent, and the previous value; nothing…
  └─> useMetricCompact(): UseMetricCompactResult [projects/caelundas/caelundas-web/src/hooks/params/use-metric-compact/use-metric-compact.ts:13]
     ↳ Gives the metric compact functions.
    └─> useMetricValues(): UseMetricValuesResult [projects/caelundas/caelundas-web/src/hooks/params/use-metric-values/use-metric-values.ts:34]
       ↳ Gives the metric values functions.
      └─> useDurationSpan(): UseDurationSpanResult [projects/caelundas/caelundas-web/src/hooks/params/use-duration-span/use-duration-span.ts:18]
         ↳ Gives the duration span functions.
```

**57. `TotalsGroupList`** — depth ≥ 4 · orphan-root

```text
🚀 TotalsGroupList(properties: Readonly<TotalsGroupListProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/totals/components/totals-group-list/totals-group-list.tsx:39]
   ↳ Renders groups as cards that open into their subgroups' cards.
  └─> useTotals(): UseTotalsResult [projects/caelundas/caelundas-web/src/hooks/params/use-totals/use-totals.ts:20]
     ↳ Gives the totals functions.
    └─> useMetricValues(): UseMetricValuesResult [projects/caelundas/caelundas-web/src/hooks/params/use-metric-values/use-metric-values.ts:34]
       ↳ Gives the metric values functions.
      └─> useDurationSpan(): UseDurationSpanResult [projects/caelundas/caelundas-web/src/hooks/params/use-duration-span/use-duration-span.ts:18]
         ↳ Gives the duration span functions.
```

**58. `TotalsCard`** — depth ≥ 4 · orphan-root

```text
🚀 TotalsCard(properties: Readonly<TotalsCardProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/totals/components/totals-card/totals-card.tsx:39]
   ↳ Renders a metric's total, change and meter, holding a nested card per group's subtotal.
  └─> useTotals(): UseTotalsResult [projects/caelundas/caelundas-web/src/hooks/params/use-totals/use-totals.ts:20]
     ↳ Gives the totals functions.
    └─> useMetricValues(): UseMetricValuesResult [projects/caelundas/caelundas-web/src/hooks/params/use-metric-values/use-metric-values.ts:34]
       ↳ Gives the metric values functions.
      └─> useDurationSpan(): UseDurationSpanResult [projects/caelundas/caelundas-web/src/hooks/params/use-duration-span/use-duration-span.ts:18]
         ↳ Gives the duration span functions.
```

**59. `clipUnderStickyStack`** — depth 4 · orphan-root

```text
🚀 clipUnderStickyStack(container: HTMLElement | null): void [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-sticky/use-table-sticky.ts:36]
   ↳ Applies the plan to a scroll container's rows: each clipped, pushed, and its divider hidden.
  └─> planStickyRows(rows: readonly StickyRow[], containerTop: number): StickyPlan[] [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-sticky/use-table-sticky.ts:160]
     ↳ How each row shows under the sticky stack: pushed out, cut away, or whole, covered dividers hidden.
    └─> getBoundaries(rows: readonly StickyRow[]): number[] [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-sticky/use-table-sticky.ts:74]
       ↳ Where each group's section ends: the top of the next group no deeper than it, or none.
      └─> map(…)(): number [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-sticky/use-table-sticky.ts:76]
```

**60. `TableGroupRow`** — depth ≥ 4 · orphan-root

```text
🚀 TableGroupRow(properties: Readonly<TableGroupRowProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/table/components/table-group-row/table-group-row.tsx:35]
   ↳ Renders a group as a row with a cell per column: the group column holds its pill, the rest count distinct values.
  └─> useTableGroups(): UseTableGroupsResult [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-groups/use-table-groups.ts:17]
     ↳ Gives the table groups functions.
    └─> useTable(): UseTableResult [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:36]
       ↳ Gives the table functions.
      └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-days/use-calendar-days.ts:22]
         ↳ Gives the calendar days functions.
```

**61. `anonymous`** — depth ≥ 4 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/hooks/layout/use-table-column-heads/use-table-column-heads.ts:133]
  └─> clearColumnSort(sort: readonly GroupSort[], column: TableColumn): GroupSort[] | undefined [projects/caelundas/caelundas-web/src/hooks/layout/use-table-column-heads/use-table-column-heads.ts:50]
     ↳ The sorts without the column's, or nothing when none are left.
    └─> filter(…)(entry: GroupSort): boolean [projects/caelundas/caelundas-web/src/hooks/layout/use-table-column-heads/use-table-column-heads.ts:58]
      └─> isSameTarget(sort: GroupSort, target: SortTarget): boolean [projects/caelundas/caelundas-web/src/hooks/layout/use-table-column-heads/use-table-column-heads.ts:182]
         ↳ Whether a sort orders by the target.
```

**62. `onSort`** — depth ≥ 4 · orphan-root

```text
🚀 onSort(direction: "asc" | "desc"): void [projects/caelundas/caelundas-web/src/hooks/layout/use-table-column-heads/use-table-column-heads.ts:137]
  └─> setColumnSort(…): GroupSort[] [projects/caelundas/caelundas-web/src/hooks/layout/use-table-column-heads/use-table-column-heads.ts:189]
     ↳ The sorts with the column's put first in a direction, replacing its earlier entry.
    └─> filter(…)(entry: GroupSort): boolean [projects/caelundas/caelundas-web/src/hooks/layout/use-table-column-heads/use-table-column-heads.ts:202]
      └─> isSameTarget(sort: GroupSort, target: SortTarget): boolean [projects/caelundas/caelundas-web/src/hooks/layout/use-table-column-heads/use-table-column-heads.ts:182]
         ↳ Whether a sort orders by the target.
```

**63. `createTimelineLayout`** — depth ≥ 4 · orphan-root

```text
🚀 createTimelineLayout(…): TimelineLayout [projects/caelundas/caelundas-web/src/hooks/layout/use-timeline-lanes/use-timeline-lanes.ts:28]
   ↳ Lays one row's bars out as the timeline draws them: markers that would overlap gathered into counts, then bars moved…
  └─> packTimelineLanes(…): TimelineLayout [projects/caelundas/caelundas-web/src/hooks/layout/use-timeline-lanes/use-timeline-lanes.ts:113]
     ↳ Moves a row's overlapping bars into lanes beneath it, so nothing draws over anything; each extra lane gets an untitled…
    └─> assignLanes(…): { bars: GanttEvent<TimelineBar>[]; count: number; } [projects/caelundas/caelundas-web/src/hooks/layout/use-timeline-lanes/use-timeline-lanes.ts:86]
       ↳ Puts each bar, in start order, in the first lane free by then, and says how many lanes that took.
      └─> toSorted(…)(left: GanttEvent<TimelineBar>, right: GanttEvent<TimelineBar>): number [projects/caelundas/caelundas-web/src/hooks/layout/use-timeline-lanes/use-timeline-lanes.ts:95]
```

**64. `dropHiddenSorts`** — depth 4 · orphan-root

```text
🚀 dropHiddenSorts(…): readonly GroupSort[] | undefined [projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip-scope/use-select-strip-scope.ts:40]
   ↳ The sorts left once columns are unselected: Tags, Event count and metrics stay, the rest only with their column; none…
  └─> isSortOfColumn(…): boolean [projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip-scope/use-select-strip-scope.ts:91]
     ↳ Whether a sort needs no column, or the one it orders by is among those offered.
    └─> some(…)(root: EventGroupField): boolean [projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip-scope/use-select-strip-scope.ts:105]
      └─> some(…)(node: GroupNodeOption): boolean [projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip-scope/use-select-strip-scope.ts:106]
```

**65. `closeParentOnLeft`** — depth ≥ 4 · orphan-root

```text
🚀 closeParentOnLeft(…): void [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-keys/use-query-cascader-keys.ts:28]
   ↳ Left closes an open row, else moves to and closes its parent; a closed top-level row is left alone. Captured first.
  └─> findLeftTarget(…): { parent: string; steps: number; } | undefined [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-keys/use-query-cascader-keys.ts:80]
     ↳ What Left does on a row: close it when open, else its parent and the rows up; none at the top.
    └─> listDrawnRows(…): { branch: boolean; parent: string | undefined; value: string; }[] [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-keys/use-query-cascader-keys.ts:105]
       ↳ The tree's drawn rows, each with its parent and whether rows lie beneath; open branches only.
      └─> map(…)(…): { node: CascaderNode<unknown>; parent: undefined; } [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-keys/use-query-cascader-keys.ts:115]
```

**66. `withNodeMenus`** — depth ≥ 4 · orphan-root

```text
🚀 withNodeMenus(…): CascaderNode<unknown>[] [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/hooks/use-query-cascader-parent/use-query-cascader-parent.ts:95]
   ↳ The rows with a count and node menu at every branch given a verb or boxed parents, else unchanged.
  └─> listBranchRelations(…): Map<string, Record<NodeRelation, string[]>> [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/hooks/use-query-cascader-parent/use-query-cascader-parent.ts:141]
     ↳ Each branch's rows that can be picked: its children, every one beneath it, and those with none beneath them.
    └─> listValues(…): string[] [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/hooks/use-query-cascader-parent/use-query-cascader-parent.ts:194]
       ↳ The values of the rows that satisfy a test, a tag taken once.
      └─> uniqueByTag(values: readonly string[]): string[] [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/hooks/use-query-cascader-parent/use-query-cascader-parent.ts:292]
         ↳ The row values with a tag that sits beneath several parents taken once.
```

**67. `createPickModel`** — depth ≥ 4 · orphan-root

```text
🚀 createPickModel(…): PickModel [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/hooks/use-query-cascader-picks/use-query-cascader-picks.ts:55]
   ↳ How a multi-pick list settles picks: branch boxes pick or clear their rows and show their state; a pick reads as all…
  └─> listBranchTargets(…): Map<string, string[]> [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/hooks/use-query-cascader-picks/use-query-cascader-picks.ts:125]
     ↳ Each branch above rows that can be picked, with those rows: those that can be picked and hold none that can be…
    └─> listPostOrder(items: readonly CascaderNode[]): CascaderNode[] [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/hooks/use-query-cascader-picks/use-query-cascader-picks.ts:155]
       ↳ Every node of the trees, each after the nodes beneath it.
      └─> map(…)(…): { node: CascaderNode<unknown>; visited: boolean; } [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/hooks/use-query-cascader-picks/use-query-cascader-picks.ts:157]
```

**68. `settle`** — depth ≥ 4 · orphan-root

```text
🚀 settle(next: readonly string[]): string[] [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/hooks/use-query-cascader-picks/use-query-cascader-picks.ts:82]
  └─> settleFullBranches(…): string[] [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/hooks/use-query-cascader-picks/use-query-cascader-picks.ts:202]
     ↳ The values to keep after a change: full branches go back out, and a cleared one takes its rows.
    └─> listPostOrder(items: readonly CascaderNode[]): CascaderNode[] [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/hooks/use-query-cascader-picks/use-query-cascader-picks.ts:155]
       ↳ Every node of the trees, each after the nodes beneath it.
      └─> map(…)(…): { node: CascaderNode<unknown>; visited: boolean; } [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/hooks/use-query-cascader-picks/use-query-cascader-picks.ts:157]
```

**69. `replaceSortAt`** — depth 4 · orphan-root

```text
🚀 replaceSortAt(sorts: readonly GroupSort[], index: number, picked: string): GroupSort[] [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/use-sort-strip.ts:223]
   ↳ The sorts after the one at an index is replaced by a picked value, keeping its place and direction.
  └─> parseSortToken(token: string): GroupSort | undefined [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/use-sort-strip.ts:178]
     ↳ The sort a ticked value names, ascending, or nothing for a stale value.
    └─> parseMetrics(value: unknown): string[] | undefined [projects/caelundas/caelundas-web/src/components/layouts/metrics/metrics.utilities.ts:8]
       ↳ Reads a link's metrics, a slug or a list: old names become slugs; non-slugs and repeats are dropped.
      └─> toMetricSlug(value: unknown): string | undefined [projects/caelundas/caelundas-web/src/components/layouts/metrics/metrics.utilities.ts:27]
         ↳ A metric's slug as a link wrote it: a slug, or an old name taken for its slug; nothing for anything else.
```

**70. `toSorts`** — depth 4 · orphan-root

```text
🚀 toSorts(…): GroupSort[] | undefined [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/use-sort-strip.ts:338]
   ↳ The sorts after a list click: sorts still ticked keep their place and direction, newly ticked ones follow, ascending;…
  └─> parseSortToken(token: string): GroupSort | undefined [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/use-sort-strip.ts:178]
     ↳ The sort a ticked value names, ascending, or nothing for a stale value.
    └─> parseMetrics(value: unknown): string[] | undefined [projects/caelundas/caelundas-web/src/components/layouts/metrics/metrics.utilities.ts:8]
       ↳ Reads a link's metrics, a slug or a list: old names become slugs; non-slugs and repeats are dropped.
      └─> toMetricSlug(value: unknown): string | undefined [projects/caelundas/caelundas-web/src/components/layouts/metrics/metrics.utilities.ts:27]
         ↳ A metric's slug as a link wrote it: a slug, or an old name taken for its slug; nothing for anything else.
```

**71. `CalendarClusterDialog`** — depth ≥ 4 · orphan-root

```text
🚀 CalendarClusterDialog(properties: Readonly<CalendarClusterDialogProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/events/calendar-cluster-dialog/calendar-cluster-dialog.tsx:41]
   ↳ Renders the events a cluster stands for, in order of start, as a list that draws only the rows on screen.
  └─> useClusterRows(): UseClusterRowsResult [projects/caelundas/caelundas-web/src/hooks/events/use-cluster-rows/use-cluster-rows.ts:13]
     ↳ Gives a cluster list's row key and height, each row one event's.
    └─> useEventRowHeight(): UseEventRowHeightResult [projects/caelundas/caelundas-web/src/hooks/events/use-event-row-height/use-event-row-height.ts:21]
       ↳ Gives the height of an event row, its name and duration plus a line per wrapped tag line.
      └─> useCallback(…)(tags: readonly EventTagFieldsFragment[], width: number): number [projects/caelundas/caelundas-web/src/hooks/events/use-event-row-height/use-event-row-height.ts:28]
```

**72. `groupCalendarEvents`** — depth ≥ 4 · orphan-root

```text
🚀 groupCalendarEvents(…): CalendarEventGroup[] [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/use-calendar-groups.ts:45]
   ↳ Splits events into groups of the first grouping level, in tag order, the group with no key last.
  └─> collectBuckets(…): CalendarGroupBucket[] [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/use-calendar-groups.ts:81]
     ↳ Gathers the events of each group, the groups in the order of their tags and the group of events with none last.
    └─> getPrimaryKey(…): EventGroupKeyFieldsFragment | undefined [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/use-calendar-groups.ts:223]
       ↳ The key an event is grouped under: by default that of its first root in order, a default root before any other.
      └─> getRootPlace(…): number [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/use-calendar-groups.ts:271]
         ↳ A key's root's place in the order of roots, past every root when it has none.
```

**73. `CalendarOverflowList`** — depth ≥ 4 · orphan-root

```text
🚀 CalendarOverflowList(properties: Readonly<CalendarOverflowListProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/events/calendar-overflow-list/calendar-overflow-list.tsx:31]
   ↳ Renders a month cell's "+N more" day as a list drawing only the rows on screen.
  └─> useOverflowRows(): UseOverflowRowsResult [projects/caelundas/caelundas-web/src/hooks/events/use-overflow-rows/use-overflow-rows.ts:17]
     ↳ Gives a busy day's rows: the day's events in order, with each row's key and height.
    └─> useTable(): UseTableResult [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:36]
       ↳ Gives the table functions.
      └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-days/use-calendar-days.ts:22]
         ↳ Gives the calendar days functions.
```

**74. `indexMonthEvents`** — depth ≥ 4 · orphan-root

```text
🚀 indexMonthEvents(…): MonthIndex [projects/caelundas/caelundas-web/src/hooks/layout/use-month/use-month.ts:30]
   ↳ Files each event under the days it runs through, setting apart whole-month and whole-week events.
  └─> fileByWeek(…): void [projects/caelundas/caelundas-web/src/hooks/layout/use-month/use-month.ts:115]
     ↳ Files an event week by week: under the week when it fills it, else under its days.
    └─> fileDays(…): void [projects/caelundas/caelundas-web/src/hooks/layout/use-month/use-month.ts:137]
       ↳ Files an event under each day of a week it runs through.
      └─> append(…): void [projects/caelundas/caelundas-web/src/hooks/layout/use-month/use-month.ts:88]
         ↳ Lists an event under a key.
```

**75. `CalendarAllDayControl`** — depth ≥ 4 · orphan-root

```text
🚀 CalendarAllDayControl(properties: Readonly<CalendarAllDayControlProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/week/components/calendar-all-day/calendar-all-day-control.tsx:50]
   ↳ An "All day" button: a click steps to the next state, a right click lists all three.
  └─> useAllDay(): UseAllDayResult [projects/caelundas/caelundas-web/src/hooks/layout/use-all-day/use-all-day.ts:15]
     ↳ Gives the all day functions.
    └─> useMonth(): UseMonthResult [projects/caelundas/caelundas-web/src/hooks/layout/use-month/use-month.ts:20]
       ↳ Gives the month functions.
      └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-days/use-calendar-days.ts:22]
         ↳ Gives the calendar days functions.
```

**76. `CalendarAllDay`** — depth ≥ 4 · orphan-root

```text
🚀 CalendarAllDay(properties: Readonly<CalendarAllDayProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/week/components/calendar-all-day/calendar-all-day.tsx:41]
   ↳ Renders the all-day row as Icon chips, Name chips or open Cards, beside its one button.
  └─> useCalendarGroups(): UseCalendarGroupsResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/use-calendar-groups.ts:32]
     ↳ Gives the calendar groups functions.
    └─> useGroupOf(): UseGroupOfResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/hooks/use-group-of/use-group-of.ts:20]
       ↳ Gives the group of functions.
      └─> useEventGroupLabels(): UseEventGroupLabelsResult [projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-group-labels/use-event-group-labels.ts:10]
         ↳ Gives the event group labels functions.
```

**77. `CalendarMonthBand`** — depth ≥ 4 · orphan-root

```text
🚀 CalendarMonthBand(properties: Readonly<CalendarMonthBandProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/month/components/calendar-month-band/calendar-month-band.tsx:51]
   ↳ A bar of the groups of events running through every day of its span, with the shared state button.
  └─> useCalendarGroups(): UseCalendarGroupsResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/use-calendar-groups.ts:32]
     ↳ Gives the calendar groups functions.
    └─> useGroupOf(): UseGroupOfResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/hooks/use-group-of/use-group-of.ts:20]
       ↳ Gives the group of functions.
      └─> useEventGroupLabels(): UseEventGroupLabelsResult [projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-group-labels/use-event-group-labels.ts:10]
         ↳ Gives the event group labels functions.
```

**78. `CalendarMonthCell`** — depth ≥ 4 · orphan-root

```text
🚀 CalendarMonthCell(properties: Readonly<CalendarMonthCellProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/month/components/calendar-month-cell/calendar-month-cell.tsx:44]
   ↳ Renders a day cell: its number, which alone opens its week, and its events as groups that open in place.
  └─> useCalendarGroups(): UseCalendarGroupsResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/use-calendar-groups.ts:32]
     ↳ Gives the calendar groups functions.
    └─> useGroupOf(): UseGroupOfResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/hooks/use-group-of/use-group-of.ts:20]
       ↳ Gives the group of functions.
      └─> useEventGroupLabels(): UseEventGroupLabelsResult [projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-group-labels/use-event-group-labels.ts:10]
         ↳ Gives the event group labels functions.
```

**79. `TableGroupsProvider`** — depth 4 · orphan-root

```text
🚀 TableGroupsProvider(properties: Readonly<TableGroupsProviderProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/table/components/table-groups-provider/table-groups-provider.tsx:25]
   ↳ Holds the table's closed groups and pages, so the table and the toolbar's strips agree.
  └─> useTableGroupsState(): UseTableGroupsStateResult [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-groups-state/use-table-groups-state.ts:16]
     ↳ Gives the table groups state functions.
    └─> useTable(): UseTableResult [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:36]
       ↳ Gives the table functions.
      └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-days/use-calendar-days.ts:22]
         ↳ Gives the calendar days functions.
```

**80. `toggle`** — depth ≥ 4 · orphan-root

```text
🚀 toggle(…): string[] [projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls.ts:29]
  └─> toggleFigure(…): string[] [projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls.ts:162]
     ↳ Shows or hides one constellation's figure among those chosen, renaming the choice tersely: `all`, the zodiac plus…
    └─> isZodiacWhole(shown: ReadonlySet<string>, listing: readonly ConstellationListing[]): boolean [projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls.ts:67]
       ↳ Whether every figure of the zodiac is among those shown.
      └─> filter(…)(constellation: ConstellationListing): boolean [projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls.ts:71]
```

**81. `createSkyItems`** — depth 4 · orphan-root

```text
🚀 createSkyItems(listing: readonly ConstellationListing[]): CascaderNode[] [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/hooks/use-calendar-display-sky/use-calendar-display-sky.ts:135]
   ↳ The Sky's options: whether it shows, which figures, and each setting as a few values to pick.
  └─> createSettingsBranch(…): CascaderNode<unknown> [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/hooks/use-calendar-display-sky/use-calendar-display-sky.ts:107]
     ↳ A branch of settings: each number and color a few values to pick, after any leaves of its own.
    └─> createSliderItem(control: SkySliderControl): CascaderNode [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/hooks/use-calendar-display-sky/use-calendar-display-sky.ts:202]
       ↳ A numeric setting as a branch of the values it offers.
      └─> createStepItems(control: SkySliderControl): CascaderNode[] [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/hooks/use-calendar-display-sky/use-calendar-display-sky.ts:213]
         ↳ The values a numeric setting offers: evenly spaced from its least to its most, to its step.
```

**82. `toFilterSearch`** — depth ≥ 4 · orphan-root

```text
🚀 toFilterSearch(…): QueryParameters [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-search-change/use-search-change.ts:82]
   ↳ The link after a filter change: the filter, and the group levels whose owned rule it edited or removed.
  └─> syncGroupingFromFilter(…): EventGrouping [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-search-change/use-search-change.ts:55]
     ↳ The grouping after a filter change: owned levels take their rule's tags, or the whole root; unchanged otherwise.
    └─> listOwnedValues(filter: Readonly<EventFilterQuery>): Map<string, string[]> [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-search-change/use-search-change.ts:36]
       ↳ The values of every rule the Group facet owns among a filter's top-level rules, by root field.
      └─> readOwnedField(node: Readonly<EventFilterNode>): string | undefined [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-search-change/use-search-change.ts:170]
         ↳ The tag root a rule mirrors when the Group facet owns it: a plain `group:` union rule.
```

**83. `countActiveEventFilterRules`** — depth 4 · orphan-root

```text
🚀 countActiveEventFilterRules(node: EventFilterNode): number [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-filter-tree/use-event-filter-tree.ts:34]
   ↳ Counts the rules in a tree that are finished, which are the ones the query applies, however deeply they are nested.
  └─> toEventFilterInput(node: EventFilterNode | undefined): EventFilterGroupInput | null [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-input.utilities.ts:22]
     ↳ Writes the filter tree as the API's filter input, leaving out unfinished rules and empty groups; an empty tree answers…
    └─> toRuleInput(rule: EventFilterRule): EventFilterRuleInput | null [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-input.utilities.ts:112]
       ↳ Writes one rule, or answers `null` while it is not finished: a range needs both its ends.
      └─> toRuleValues(value: EventFilterValue | undefined): string[] [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-input.utilities.ts:136]
         ↳ Writes the values a rule holds as text, dropping the empty ones.
```

**84. `deriveFilterStrip`** — depth ≥ 4 · orphan-root

```text
🚀 deriveFilterStrip(…): FilterStripDerivation [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/use-filter-strip.ts:37]
  └─> hasChipsAfterHead(isFolded: boolean, activeCount: number, drawn: readonly FilterRule[]): boolean [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/use-filter-strip.ts:87]
     ↳ Whether chips follow the strip's head: every active one drawn, or once folded only the required ones.
    └─> some(…)(rule: FilterRule<unknown>): boolean [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/use-filter-strip.ts:97]
      └─> isRequiredFilterRule(rule: Readonly<FilterRule>): boolean [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/use-filter-strip.ts:104]
         ↳ Whether a rule's chip stays drawn when the strip folds: the date range, which every view reads.
```

**85. `handleQueryChange`** — depth ≥ 4 · orphan-root

```text
🚀 handleQueryChange(next: EventFilterQuery): void [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-filtering/use-filtering.ts:55]
  └─> toEventFilterInput(node: EventFilterNode | undefined): EventFilterGroupInput | null [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-input.utilities.ts:22]
     ↳ Writes the filter tree as the API's filter input, leaving out unfinished rules and empty groups; an empty tree answers…
    └─> toRuleInput(rule: EventFilterRule): EventFilterRuleInput | null [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-input.utilities.ts:112]
       ↳ Writes one rule, or answers `null` while it is not finished: a range needs both its ends.
      └─> toRuleValues(value: EventFilterValue | undefined): string[] [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-input.utilities.ts:136]
         ↳ Writes the values a rule holds as text, dropping the empty ones.
```

**86. `PickedGroupChips`** — depth ≥ 4 · orphan-root

```text
🚀 PickedGroupChips(properties: Readonly<PickedGroupChipsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/controls/chip/components/strip-chip/components/picked-group-chips/picked-group-chips.tsx:27]
   ↳ Renders a chip for each group opened by clicking it in a chart or list, in its color, whose Remove closes it again.
  └─> useGroupStrip(): UseGroupStripResult [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/use-group-strip.ts:37]
     ↳ Gives what the Group strip reads and writes of a grouping, its menu's rows and its layout's rows.
    └─> useCallback(…)(…): CascaderNode<unknown>[] [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/use-group-strip.ts:53]
      └─> listOfferedValues(…): OfferedValue[] [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-fields.utilities.ts:91]
         ↳ The tags a menu lists: those its flag offers, and a folder for each other with one offered beneath.
```

**87. `handlePick`** — depth ≥ 4 · orphan-root

```text
🚀 handlePick(next: readonly string[]): void [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-metric-select-strip/use-metric-select-strip.ts:37]
  └─> toMetricList(next: readonly string[], previous: readonly string[]): string[] [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-metric-select-strip/use-metric-select-strip.ts:71]
     ↳ The metrics after a list click: ticked ones keep their place, newly ticked ones follow; one always stays, so the last…
    └─> parseMetrics(value: unknown): string[] | undefined [projects/caelundas/caelundas-web/src/components/layouts/metrics/metrics.utilities.ts:8]
       ↳ Reads a link's metrics, a slug or a list: old names become slugs; non-slugs and repeats are dropped.
      └─> toMetricSlug(value: unknown): string | undefined [projects/caelundas/caelundas-web/src/components/layouts/metrics/metrics.utilities.ts:27]
         ↳ A metric's slug as a link wrote it: a slug, or an old name taken for its slug; nothing for anything else.
```

**88. `getSortChipIcon`** — depth 4 · orphan-root

```text
🚀 getSortChipIcon(…): ReactNode [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-labels/use-sort-labels.ts:58]
   ↳ The symbol that leads a sort's chip: a metric's own icon, else the sort's.
  └─> findSortMetric(…): MetricFieldsFragment | undefined [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-labels/use-sort-labels.ts:46]
     ↳ The metric a metric sort orders by, or nothing when the catalog lacks it.
    └─> parseMetrics(value: unknown): string[] | undefined [projects/caelundas/caelundas-web/src/components/layouts/metrics/metrics.utilities.ts:8]
       ↳ Reads a link's metrics, a slug or a list: old names become slugs; non-slugs and repeats are dropped.
      └─> toMetricSlug(value: unknown): string | undefined [projects/caelundas/caelundas-web/src/components/layouts/metrics/metrics.utilities.ts:27]
         ↳ A metric's slug as a link wrote it: a slug, or an old name taken for its slug; nothing for anything else.
```

**89. `TagIcon`** — depth 3 · orphan-root

```text
🚀 TagIcon(properties: Readonly<TagIconProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/tags/tag-icon/tag-icon.tsx:22]
   ↳ Draws a tag's lucide icon by its slug, or nothing when lucide has no icon of that name.
  └─> useIconName(name: string | undefined): UseIconNameResult [projects/caelundas/caelundas-web/src/hooks/tags/use-icon-name/use-icon-name.ts:10]
     ↳ Finds the lucide icon of a name, when lucide has one.
    └─> find(…)(…): boolean [projects/caelundas/caelundas-web/src/hooks/tags/use-icon-name/use-icon-name.ts:14]
```

**90. `readConstants`** — depth 3 · orphan-root

```text
🚀 readConstants(…): Promise<{ dataset: EventsDataset | null; defaultFilter: EventFilterQuery | undefined; views: ResolvedView[]; }> [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-loader/calendar-loader.utilities.ts:235]
   ↳ Reads the dataset and the views, with the default one's filter, which the API resolved against the data.
  └─> describeDataset(): Promise<EventsDataset | null> [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/events-api/events-api.utilities.ts:46]
     ↳ Reads the span and zone of the whole dataset, or nothing when it is empty.
    └─> queryApi(…): Promise<TResult> [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/events-api/events-api.utilities.ts:136]
       ↳ Runs a typed GraphQL operation at `VITE_CAELUNDAS_API_URL`, throwing the first error the API reports.
```

**91. `SkeletonToolbar`** — depth 3 · orphan-root

```text
🚀 SkeletonToolbar(properties: Readonly<SkeletonToolbarProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/components/skeleton-toolbar/skeleton-toolbar.tsx:25]
   ↳ Draws the toolbar's chips, wrapped into the rows it holds: six on a phone, three or four on a tablet or wider by layout.
  └─> listKeys(prefix: string, count: number): string[] [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/calendar-skeleton.utilities.ts:6]
     ↳ Names the items of a list that never reorders, so each can be a key.
    └─> from(…)(_: unknown, index: number): string [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/calendar-skeleton.utilities.ts:9]
```

**92. `SkeletonColumns`** — depth 3 · orphan-root

```text
🚀 SkeletonColumns(properties: Readonly<SkeletonColumnsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/components/skeleton-columns/skeleton-columns.tsx:25]
   ↳ Draws a column for each day: its head, an all-day bar, and events down ruled hours, beside a gutter of hour labels.
  └─> listKeys(prefix: string, count: number): string[] [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/calendar-skeleton.utilities.ts:6]
     ↳ Names the items of a list that never reorders, so each can be a key.
    └─> from(…)(_: unknown, index: number): string [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/calendar-skeleton.utilities.ts:9]
```

**93. `SkeletonMonth`** — depth 3 · orphan-root

```text
🚀 SkeletonMonth(properties: Readonly<SkeletonMonthProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/components/skeleton-month/skeleton-month.tsx:23]
   ↳ Draws the month's weekday heads over six weeks of ruled days, each holding event bars and a day number.
  └─> map(…)(…): React.JSX.Element [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/components/skeleton-month/skeleton-month.tsx:53]
    └─> map(…)({ key, width }: { key: string; width: string; }): React.JSX.Element [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/components/skeleton-month/skeleton-month.tsx:59]
```

**94. `DatePickerFooter`** — depth ≥ 3 · orphan-root

```text
🚀 DatePickerFooter(properties: Readonly<DatePickerFooterProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/page/calendar-date-picker/components/date-picker-footer/date-picker-footer.tsx:28]
   ↳ Renders the range as text with its day count, a hint, and a Go to today button.
  └─> useCalendarDatePicker(): UseCalendarDatePickerResult [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:36]
     ↳ Gives the date picker's periods, grids, labels and links: what a range, a layout and a mode say.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-days/use-calendar-days.ts:22]
       ↳ Gives the calendar days functions.
```

**95. `DatePickerModes`** — depth ≥ 3 · orphan-root

```text
🚀 DatePickerModes(properties: Readonly<DatePickerModesProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/page/calendar-date-picker/components/date-picker-modes/date-picker-modes.tsx:30]
   ↳ Renders the strip of modes, from Day to Year, that sets how a click picks days.
  └─> useCalendarDatePicker(): UseCalendarDatePickerResult [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:36]
     ↳ Gives the date picker's periods, grids, labels and links: what a range, a layout and a mode say.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-days/use-calendar-days.ts:22]
       ↳ Gives the calendar days functions.
```

**96. `DatePickerPeriods`** — depth ≥ 3 · orphan-root

```text
🚀 DatePickerPeriods(properties: Readonly<DatePickerPeriodsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/page/calendar-date-picker/components/date-picker-periods/date-picker-periods.tsx:31]
   ↳ Renders a grid of months, half-years or years, with arrows between years; a cell picks its span.
  └─> useCalendarDatePicker(): UseCalendarDatePickerResult [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:36]
     ↳ Gives the date picker's periods, grids, labels and links: what a range, a layout and a mode say.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-days/use-calendar-days.ts:22]
       ↳ Gives the calendar days functions.
```

**97. `DatePickerWeeks`** — depth ≥ 3 · orphan-root

```text
🚀 DatePickerWeeks(properties: Readonly<DatePickerWeeksProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/page/calendar-date-picker/components/date-picker-weeks/date-picker-weeks.tsx:28]
   ↳ Renders a chip for each week touching a month, such as Nov 22 – 28, with arrows between months; a chip picks its week.
  └─> useCalendarDatePicker(): UseCalendarDatePickerResult [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:36]
     ↳ Gives the date picker's periods, grids, labels and links: what a range, a layout and a mode say.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-days/use-calendar-days.ts:22]
       ↳ Gives the calendar days functions.
```

**98. `DatePickerPanel`** — depth ≥ 3 · orphan-root

```text
🚀 DatePickerPanel(properties: Readonly<DatePickerPanelProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/page/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:41]
   ↳ Renders mode chips over the calendar, week chips or grid of its mode; every pick applies at once.
  └─> useCalendarDatePicker(): UseCalendarDatePickerResult [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:36]
     ↳ Gives the date picker's periods, grids, labels and links: what a range, a layout and a mode say.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-days/use-calendar-days.ts:22]
       ↳ Gives the calendar days functions.
```

**99. `createRowColors`** — depth ≥ 3 · orphan-root

```text
🚀 createRowColors(…): ReadonlyMap<string, string> | undefined [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-group-row/use-table-group-row.ts:70]
   ↳ The node colors of the top groups among rows, or none when colors are off.
  └─> createNodeColors(…): ReadonlyMap<string, string> [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-group-row/use-table-group-row.ts:31]
     ↳ Colors every group by its node id: a tag's own color from the legend, else a shade near its parent group's.
    └─> paint(…): void [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-group-row/use-table-group-row.ts:37]
```

**100. `paintTags`** — depth ≥ 3 · orphan-root

```text
🚀 paintTags(…): LevelPainter [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-color-schemes/hooks/use-paint-tags/use-paint-tags.ts:31]
   ↳ Gives each tag a level colors a palette color, and the tags beneath it near that one.
  └─> pickTops(…): Set<string> [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-color-schemes/hooks/use-paint-tags/use-paint-tags.ts:143]
     ↳ The tags a level gives a palette color: those it picks, else the children of its parent, else those at its depth.
    └─> pickTopsAtDepth(…): Set<string> [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-color-schemes/hooks/use-paint-tags/use-paint-tags.ts:163]
       ↳ The tags a depth beneath the root holds.
```

**101. `paintValues`** — depth ≥ 3 · orphan-root

```text
🚀 paintValues(field: EventGroupField, index: number): LevelPainter [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-color-schemes/hooks/use-paint-values/use-paint-values.ts:30]
   ↳ Colors a derived field by value, reading the keys at the level's index.
  └─> listValues(field: EventGroupField): ColorLegendEntry[] [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-color-schemes/hooks/use-paint-values/use-paint-values.ts:59]
     ↳ The values of a derived field known ahead, each with the next color: weekdays and hours; periods have too many to list.
    └─> pickColor(position: number): string [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-color-schemes/hooks/use-paint-values/use-paint-values.ts:118]
       ↳ The color at a position in the palette, which starts over after its last.
```

**102. `colorOf`** — depth 3 · orphan-root

```text
🚀 colorOf(event: CalendarEventRecord): string | null [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-color-schemes/hooks/use-paint-values/use-paint-values.ts:34]
  └─> hashColor(key: string): string [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-color-schemes/hooks/use-paint-values/use-paint-values.ts:103]
     ↳ The color of a key from its own text, for a value with no place in a legend.
    └─> pickColor(position: number): string [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-color-schemes/hooks/use-paint-values/use-paint-values.ts:118]
       ↳ The color at a position in the palette, which starts over after its last.
```

**103. `compare`** — depth ≥ 3 · orphan-root

```text
🚀 compare(left: MetricGroup, right: MetricGroup): number [projects/caelundas/caelundas-web/src/hooks/params/use-metric-tree/use-metric-tree.ts:39]
  └─> compareMetricGroups(sort: GroupSort, pair: readonly [MetricGroup, MetricGroup]): number [projects/caelundas/caelundas-web/src/hooks/params/use-metric-tree/use-metric-tree.ts:69]
     ↳ How two groups order under one sort: by tag rank, name, or a metric's value, a missing value counting as zero.
    └─> getSortMetric(sort: GroupSort): string | undefined [projects/caelundas/caelundas-web/src/hooks/params/use-metric-tree/use-metric-tree.ts:177]
       ↳ The metric a sort measures: its own, or the event count or first start; none for a name or order.
```

**104. `getCellText`** — depth ≥ 3 · orphan-root

```text
🚀 getCellText(record: CalendarEventRecord, column: TableColumn, timeZone: string): string [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:93]
   ↳ What a column's cell shows for an event: its name, a time, or the tags it has beneath the column's tag.
  └─> getTagCellText(record: CalendarEventRecord, prefix: string): string [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:325]
     ↳ The names of the tags an event has at or beneath a path, a tag beneath it by its path past the prefix.
    └─> getTagCellEntries(record: CalendarEventRecord, prefix: string): TagCellEntry[] [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:303]
       ↳ The tags an event has beneath a path, each once, with their ids and paths past it.
```

**105. `resolveColumns`** — depth 3 · orphan-root

```text
🚀 resolveColumns(…): TableColumn[] [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:357]
   ↳ The columns a link's ids name, in order; unknown ids are left out and none means the defaults.
  └─> findColumn(id: string, fields: readonly EventGroupField[]): TableColumn | undefined [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:207]
     ↳ The column an id names: a base column, a tag root, or a tag with tags beneath it.
    └─> find(…)(column: TableColumn): boolean [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:211]
```

**106. `toTableRows`** — depth 3 · orphan-root

```text
🚀 toTableRows(…): TableRowModel[] [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:395]
   ↳ The table's rows, depth first: each group, then what is open beneath it, a page of each group's events.
  └─> appendEvents(…): void [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:165]
     ↳ Adds a list's first events as rows up to its limit, then a row to show more.
    └─> getListLimit(listId: string, count: number, limits: ReadonlyMap<string, number>): number [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:278]
       ↳ How many events a list shows: all of the table's own page, a group's loaded pages.
```

**107. `buildChartBars`** — depth ≥ 3 · orphan-root

```text
🚀 buildChartBars(…): ChartBar[] [projects/caelundas/caelundas-web/src/hooks/params/use-charts/use-charts.ts:46]
   ↳ The bars of one metric's chart, a bar for each group shown, stacked by subgroups where the metric adds up.
  └─> findWhole(rows: readonly MetricNode[], metric: Readonly<MetricFieldsFragment>): number [projects/caelundas/caelundas-web/src/hooks/params/use-charts/use-charts.ts:84]
     ↳ The whole the shares are taken of: the sum of the groups' values where the metric adds up, else none.
    └─> readGroupValue(…): { previous: null | number; value: null | number; } [projects/caelundas/caelundas-web/src/hooks/params/use-charts/use-charts.ts:100]
       ↳ A group's number for a metric, and the previous period's.
```

**108. `isMonochrome`** — depth 3 · orphan-root

```text
🚀 isMonochrome(bars: readonly ChartBar[]): boolean [projects/caelundas/caelundas-web/src/hooks/params/use-charts/use-charts.ts:265]
   ↳ Whether no bar nor piece has a color, as when colors are off, so they are drawn black with white borders.
  └─> every(…)(bar: ChartBar): boolean [projects/caelundas/caelundas-web/src/hooks/params/use-charts/use-charts.ts:267]
    └─> every(…)(segment: ChartSegment): boolean [projects/caelundas/caelundas-web/src/hooks/params/use-charts/use-charts.ts:269]
```

**109. `buildChartAxis`** — depth 3 · orphan-root

```text
🚀 buildChartAxis(metric: Readonly<MetricFieldsFragment>, maximum: number): ChartAxis [projects/caelundas/caelundas-web/src/hooks/params/use-charts-axis/use-charts-axis.ts:40]
   ↳ A value axis: a share's whole; for a duration, whole ticks in the unit its biggest value calls for; else to the biggest…
  └─> pickDurationUnit(minutes: number): DurationUnit [projects/caelundas/caelundas-web/src/hooks/params/use-charts-axis/use-charts-axis.ts:104]
     ↳ The largest unit the value holds at least twice over, else the smallest.
    └─> findLast(…)(unit: DurationUnit): boolean [projects/caelundas/caelundas-web/src/hooks/params/use-charts-axis/use-charts-axis.ts:106]
```

**110. `Metrics`** — depth ≥ 3 · orphan-root

```text
🚀 Metrics(properties: Readonly<MetricsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/metrics/metrics.tsx:38]
   ↳ Renders the Charts or the Totals, the one the layout names, over the same days, filter, grouping and metrics, once the…
  └─> useMetricValues(): UseMetricValuesResult [projects/caelundas/caelundas-web/src/hooks/params/use-metric-values/use-metric-values.ts:34]
     ↳ Gives the metric values functions.
    └─> useDurationSpan(): UseDurationSpanResult [projects/caelundas/caelundas-web/src/hooks/params/use-duration-span/use-duration-span.ts:18]
       ↳ Gives the duration span functions.
```

**111. `getGroupCounts`** — depth ≥ 3 · orphan-root

```text
🚀 getGroupCounts(…): number[] [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-groups/use-table-groups.ts:55]
   ↳ How many distinct values a group's row says for each column, in the columns' order.
  └─> countGroupValues(node: EventGroupNode, column: TableColumn, timeZone: string): number [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-groups/use-table-groups.ts:27]
     ↳ How many distinct values a column has among a group's events: its own count for the name column, none for the group…
    └─> addCellValues(…): void [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-groups/use-table-groups.ts:72]
       ↳ Adds what one event shows in a column to a set: its start or end time, or the tags beneath a tag column's path.
```

**112. `listGroupIds`** — depth 3 · orphan-root

```text
🚀 listGroupIds(groups: readonly EventGroupNode[]): string[] [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-groups/use-table-groups.ts:204]
   ↳ The id of every group of the tree, at every level, sorted.
  └─> listGroupEntries(groups: readonly EventGroupNode[]): { id: string; level: number; }[] [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-groups/use-table-groups.ts:185]
     ↳ Every group's id and level, sorted by id.
    └─> toSorted(…)(…): 0 | 1 | -1 [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-groups/use-table-groups.ts:196]
```

**113. `listGroupLevels`** — depth 3 · orphan-root

```text
🚀 listGroupLevels(groups: readonly EventGroupNode[]): number[] [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-groups/use-table-groups.ts:211]
   ↳ The level of every group of the tree, in the order of their sorted ids.
  └─> listGroupEntries(groups: readonly EventGroupNode[]): { id: string; level: number; }[] [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-groups/use-table-groups.ts:185]
     ↳ Every group's id and level, sorted by id.
    └─> toSorted(…)(…): 0 | 1 | -1 [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-groups/use-table-groups.ts:196]
```

**114. `TableTagCell`** — depth ≥ 3 · orphan-root

```text
🚀 TableTagCell(properties: Readonly<TableTagCellProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/table/components/table-tag-cell/table-tag-cell.tsx:23]
   ↳ Renders the tags an event has beneath a path, each as an opaque pill of its icon or symbol and its name.
  └─> useTable(): UseTableResult [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:36]
     ↳ Gives the table functions.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-days/use-calendar-days.ts:22]
       ↳ Gives the calendar days functions.
```

**115. `TableEventRow`** — depth ≥ 3 · orphan-root

```text
🚀 TableEventRow(properties: Readonly<TableEventRowProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/table/components/table-event-row/table-event-row.tsx:27]
   ↳ Renders an event as a table row, a cell for each column, the first indented beneath its groups.
  └─> useTable(): UseTableResult [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:36]
     ↳ Gives the table functions.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-days/use-calendar-days.ts:22]
       ↳ Gives the calendar days functions.
```

**116. `TableMoreRow`** — depth ≥ 3 · orphan-root

```text
🚀 TableMoreRow(properties: Readonly<TableMoreRowProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/table/components/table-more-row/table-more-row.tsx:26]
   ↳ Renders a row, all of it one button, that loads a list's next page when pressed.
  └─> useTableGroupRow(): UseTableGroupRowResult [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-group-row/use-table-group-row.ts:20]
     ↳ Gives the table group row functions.
    └─> useCalendarColorDerive(): UseCalendarColorDeriveResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-color-derive/use-calendar-color-derive.ts:9]
       ↳ Gives the calendar color derive functions.
```

**117. `TableHeaderCell`** — depth ≥ 3 · orphan-root

```text
🚀 TableHeaderCell(properties: Readonly<TableHeaderCellProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/table/components/table-header-cell/table-header-cell.tsx:43]
   ↳ Renders a column's name as a pill with its sort arrow and a menu to sort, move, or deselect it.
  └─> useTable(): UseTableResult [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:36]
     ↳ Gives the table functions.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-days/use-calendar-days.ts:22]
       ↳ Gives the calendar days functions.
```

**118. `TableSizer`** — depth ≥ 3 · orphan-root

```text
🚀 TableSizer(properties: Readonly<TableSizerProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/table/components/table-sizer/table-sizer.tsx:21]
   ↳ Renders an unseen row that gives a fixed-layout table its column widths, so two tables line up.
  └─> useTable(): UseTableResult [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:36]
     ↳ Gives the table functions.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-days/use-calendar-days.ts:22]
       ↳ Gives the calendar days functions.
```

**119. `TableHeadStrip`** — depth ≥ 3 · orphan-root

```text
🚀 TableHeadStrip(properties: Readonly<TableHeadStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/table/components/table-head-strip/table-head-strip.tsx:30]
   ↳ Renders the column heads above the scroll container, so rows never pass behind them; the body's scroll moves it…
  └─> useTable(): UseTableResult [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:36]
     ↳ Gives the table functions.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-days/use-calendar-days.ts:22]
       ↳ Gives the calendar days functions.
```

**120. `clusterTimelineBars`** — depth 3 · orphan-root

```text
🚀 clusterTimelineBars(…): GanttEvent<TimelineBar>[] [projects/caelundas/caelundas-web/src/hooks/layout/use-timeline-clusters/use-timeline-clusters.ts:85]
   ↳ Gathers markers that would overlap into bars counting them; a run starting within one marker's width of the first…
  └─> clusterRow(…): GanttEvent<TimelineBar>[] [projects/caelundas/caelundas-web/src/hooks/layout/use-timeline-clusters/use-timeline-clusters.ts:39]
     ↳ Gathers one row's markers into runs, each starting within one marker's width of its first, and draws each run as one…
    └─> toSorted(…)(left: GanttEvent<TimelineBar>, right: GanttEvent<TimelineBar>): number [projects/caelundas/caelundas-web/src/hooks/layout/use-timeline-clusters/use-timeline-clusters.ts:46]
```

**121. `formatEventWhen`** — depth 3 · orphan-root

```text
🚀 formatEventWhen(event: CalendarEventRecord): string [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-format/use-calendar-format.ts:147]
   ↳ Writes when an event is in its own zone: an instant's day and time, or its span and duration.
  └─> formatEventSpan(start: Date, end: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-format/use-calendar-format.ts:105]
     ↳ Writes an event's start and end in a zone, adding years when it crosses one.
    └─> readYear(date: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-format/use-calendar-format.ts:158]
       ↳ Reads the calendar year of an instant in a zone.
```

**122. `TagChips`** — depth ≥ 3 · orphan-root

```text
🚀 TagChips(properties: Readonly<TagChipsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/controls/chip/components/tag-chips/tag-chips.tsx:23]
   ↳ Draws each tag as a pill tinted in its tree's color, with its path from the root as the title.
  └─> useChip(): UseChipResult [projects/caelundas/caelundas-web/src/hooks/controls/use-chip/use-chip.ts:20]
     ↳ Gives the properties that set a chip to draw a group or a tag.
    └─> useNameTint(): UseNameTintResult [projects/caelundas/caelundas-web/src/hooks/params/use-name-tint/use-name-tint.ts:11]
       ↳ Gives the name tint functions.
```

**123. `togglePick`** — depth 3 · orphan-root

```text
🚀 togglePick(…): EventFilterQuery [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter-rules/use-event-query-filter-rules.ts:176]
   ↳ The filter with a pick added, or removed when on: values join the field's rule.
  └─> findTarget(…): EventFilterRule | undefined [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter-rules/use-event-query-filter-rules.ts:69]
     ↳ The rule the pick joins: the field's, if its operator is the pick's or the pick holds one value.
    └─> findRule(…): EventFilterRule | undefined [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter-rules/use-event-query-filter-rules.ts:49]
       ↳ The top-level rule on a field, if there is one that is not negated.
```

**124. `listEventTags`** — depth 3 · orphan-root

```text
🚀 listEventTags(…): EventQueryTag[] [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-menu/use-event-query-menu.ts:162]
   ↳ The tags an event carries and those above them, each tag root first and its tags in tree order.
  └─> collectFieldTagIds(…): Set<string> | undefined [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-menu/use-event-query-menu.ts:95]
     ↳ The ids of a field's tags the event carries, with the tags above them, or nothing when the event has none of the field.
    └─> findValueIndex(values: readonly FacetValueFieldsFragment[], id: string, path: string): number [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-menu/use-event-query-menu.ts:137]
       ↳ Where a tag sits among a field's values, by id and path; -1 when it is not there.
```

**125. `summarizeTags`** — depth 3 · orphan-root

```text
🚀 summarizeTags(…): TagSummary [projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-group-tags/use-event-group-tags.ts:277]
   ↳ What a chip says of a level's tags: one name, or a count and the nearest shared parent's plural; names for its tooltip.
  └─> labelRows(…): string [projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-group-tags/use-event-group-tags.ts:95]
     ↳ What a chip says of several tags: parents by name, then leaves by name or count and plural.
    └─> splitRows(…): { leaves: FacetValueFieldsFragment[]; parents: string[]; } [projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-group-tags/use-event-group-tags.ts:247]
       ↳ The rows split into leaves and the names of the parents picked; a parent beneath another picked is left to the tooltip.
```

**126. `toGrouping`** — depth 3 · orphan-root

```text
🚀 toGrouping(…): EventGroupLevel[] [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-change/use-group-strip-change.ts:144]
   ↳ The grouping the ticked values mean: kept levels keep their place, new ones follow, senseless ones drop, up to the…
  └─> resolveEventGrouping(grouping: EventGrouping, fields: readonly EventGroupField[]): EventGroupLevel[] [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.utilities.ts:124]
     ↳ Keeps the levels that make sense: a field the data has, repeating only straight after itself one tag deeper.
    └─> resolveLevel(level: EventGroupLevel, field: EventGroupField): ResolvedGroupLevel | undefined [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.utilities.ts:227]
       ↳ Brings a level within its field: a derived field takes no parent, a tag field a parent it has.
```

**127. `getCollapseHandlers`** — depth ≥ 3 · orphan-root

```text
🚀 getCollapseHandlers(…): { onCollapseAll: (() => void) | undefined; onExpandAll: (() => void) | undefined; } [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/use-group-strip.ts:200]
   ↳ What a chip's menu offers for its run's levels: collapse all, expand all, in the table and timeline.
  └─> hasGroupRows(layout: LayoutName): boolean [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/use-group-strip.ts:239]
     ↳ Whether a layout has groups of rows to open and close: the table, the timeline and the metric layouts.
    └─> isMetricLayout(layout: LayoutName | undefined): layout is MetricLayoutName [projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/layout-names.utilities.ts:18]
       ↳ Whether a layout measures the events, drawing metrics and not the events.
```

**128. `getGroupHint`** — depth 3 · orphan-root

```text
🚀 getGroupHint(layout: LayoutName): string | undefined [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/use-group-strip.ts:232]
   ↳ What the strip says where the first group only colors: the month, week and day have no rows to section.
  └─> hasGroupRows(layout: LayoutName): boolean [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/use-group-strip.ts:239]
     ↳ Whether a layout has groups of rows to open and close: the table, the timeline and the metric layouts.
    └─> isMetricLayout(layout: LayoutName | undefined): layout is MetricLayoutName [projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/layout-names.utilities.ts:18]
       ↳ Whether a layout measures the events, drawing metrics and not the events.
```

**129. `describe`** — depth ≥ 3 · orphan-root

```text
🚀 describe(…): { checked: boolean; count: { picked: number; total: number; } | undefined; id: string; onSelect: () => void; } [projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-query-group/use-event-query-group.ts:90]
  └─> countTag(…): { picked: number; total: number; } | undefined [projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-query-group/use-event-query-group.ts:129]
     ↳ A parent tag's count: how many of the tags beneath it are ticked over all of them; none without tags beneath.
    └─> filter(…)(id: string): boolean [projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-query-group/use-event-query-group.ts:139]
```

**130. `restrictFilterFields`** — depth 3 · orphan-root

```text
🚀 restrictFilterFields(…): EventFilterField[] [projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip-scope/use-select-strip-scope.ts:126]
   ↳ The filter fields that fit a selected column: tag roots and the derived fields of Name, Start and End.
  └─> isTagSelected(…): boolean [projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip-scope/use-select-strip-scope.ts:113]
     ↳ Whether a tag root or a tag of it is among the selected columns.
    └─> some(…)(id: string): boolean [projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip-scope/use-select-strip-scope.ts:119]
```

**131. `onToggle`** — depth ≥ 3 · orphan-root

```text
🚀 onToggle(): void [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/hooks/use-query-cascader-parent/use-query-cascader-parent.ts:277]
  └─> toggleParentBox(node: CascaderNode, context: Readonly<ParentContext>): string[] [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/hooks/use-query-cascader-parent/use-query-cascader-parent.ts:224]
     ↳ The picks after a press on a parent's box: the parent itself ticked or cleared; a parent that is no pick changes…
    └─> filter(…)(row: string): boolean [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/hooks/use-query-cascader-parent/use-query-cascader-parent.ts:236]
```

**132. `handleValueChange`** — depth ≥ 3 · orphan-root

```text
🚀 handleValueChange(next: string[]): void [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/use-query-cascader-press.ts:50]
  └─> keepPicks(…): string[] [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/use-query-cascader-press.ts:231]
     ↳ The picks with each earlier pick of a parent put back: a parent's own box is the only way to change it.
    └─> filter(…)(value: string): boolean [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/use-query-cascader-press.ts:242]
```

**133. `keepParentPicks`** — depth ≥ 3 · orphan-root

```text
🚀 keepParentPicks(…): string[] [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/use-query-cascader-press.ts:66]
  └─> keepPicks(…): string[] [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/use-query-cascader-press.ts:231]
     ↳ The picks with each earlier pick of a parent put back: a parent's own box is the only way to change it.
    └─> filter(…)(value: string): boolean [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/use-query-cascader-press.ts:242]
```

**134. `toPickModel`** — depth ≥ 3 · orphan-root

```text
🚀 toPickModel(…): PickModel [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/use-query-cascader-press.ts:72]
  └─> buildPickModel(…): PickModel [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/use-query-cascader-press.ts:103]
     ↳ How the list reads and settles picks: a branch box as its own tag or its leaves, or plain.
    └─> createTagPickModel(…): PickModel [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/use-query-cascader-press.ts:212]
       ↳ How a multi-pick list settles picks when a branch box is its own tag: a press ticks only that row; disabled branches…
```

**135. `onReverse`** — depth ≥ 3 · orphan-root

```text
🚀 onReverse(): void [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/use-sort-strip.ts:294]
  └─> flipSortAt(sorts: readonly GroupSort[], index: number): GroupSort[] [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/use-sort-strip.ts:167]
     ↳ The same sorts with the one at an index turned the other way round.
    └─> map(…)(sort: GroupSort, position: number): GroupSort [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/use-sort-strip.ts:168]
```

**136. `toSortValue`** — depth 3 · orphan-root

```text
🚀 toSortValue(sorts: readonly GroupSort[]): string[] [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/use-sort-strip.ts:373]
   ↳ The values ticked for sorts: one for each.
  └─> map(…)(sort: GroupSort): string [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/use-sort-strip.ts:374]
    └─> toSortToken(sort: GroupSort): string [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/use-sort-strip.ts:362]
       ↳ A sort's token in the list: its key, or the tag a tag sort ranks by after a prefix.
```

**137. `QueryMenuOptionSubmenu`** — depth ≥ 3 · orphan-root

```text
🚀 QueryMenuOptionSubmenu(properties: Readonly<QueryMenuOptionSubmenuProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/events/event-query-menu/components/query-menu-option-submenu/query-menu-option-submenu.tsx:37]
   ↳ Renders one submenu of the event menu, its tags then its timings; with nothing to offer it renders nothing.
  └─> useMenuClick(): UseMenuClickResult [projects/caelundas/caelundas-web/src/hooks/events/use-menu-click/use-menu-click.ts:11]
     ↳ Gives the handler that keeps a click in a menu from reaching the event it opened on.
    └─> useCallback(…)(event: MouseEvent): void [projects/caelundas/caelundas-web/src/hooks/events/use-menu-click/use-menu-click.ts:17]
```

**138. `VirtualList`** — depth ≥ 3 · orphan-root

```text
🚀 VirtualList<Row>(properties: Readonly<VirtualListProperties<Row>>): ReactNode [projects/caelundas/caelundas-web/src/components/events/virtual-list/virtual-list.tsx:49]
   ↳ Renders a vertical list drawing only the rows in view plus a few on each side, with a spacer keeping the scrollbar true.
  └─> useMemo(…)(): number[] [projects/caelundas/caelundas-web/src/components/events/virtual-list/virtual-list.tsx:70]
    └─> map(…)(row: Row): number [projects/caelundas/caelundas-web/src/components/events/virtual-list/virtual-list.tsx:70]
```

**139. `TimelineRowLabel`** — depth ≥ 3 · orphan-root

```text
🚀 TimelineRowLabel(properties: Readonly<TimelineRowLabelProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/timeline/components/timeline-row-label/timeline-row-label.tsx:45]
   ↳ Renders a timeline row's name, led by its own symbol and tinted with its group's color; a lane with no name stays blank.
  └─> useRowLabel(): UseRowLabelResult [projects/caelundas/caelundas-web/src/hooks/skyfield/use-row-label/use-row-label.ts:15]
     ↳ Gives the row label functions.
    └─> useNameTint(): UseNameTintResult [projects/caelundas/caelundas-web/src/hooks/params/use-name-tint/use-name-tint.ts:11]
       ↳ Gives the name tint functions.
```

**140. `onCollapsedGroupsChange`** — depth ≥ 3 · orphan-root

```text
🚀 onCollapsedGroupsChange(ids: string[]): void [projects/caelundas/caelundas-web/src/hooks/layout/use-timeline-tree/hooks/use-timeline-groups/use-timeline-groups.ts:89]
  └─> getToggledIds(before: readonly string[], after: readonly string[]): string[] [projects/caelundas/caelundas-web/src/hooks/layout/use-timeline-tree/hooks/use-timeline-groups/use-timeline-groups.ts:143]
     ↳ The ids in one list and not the other, which a toggle of the rows changed.
    └─> filter(…)(id: string): boolean [projects/caelundas/caelundas-web/src/hooks/layout/use-timeline-tree/hooks/use-timeline-groups/use-timeline-groups.ts:151]
```

**141. `measureTreePanel`** — depth 3 · orphan-root

```text
🚀 measureTreePanel(…): TreePanelBase [projects/caelundas/caelundas-web/src/hooks/skyfield/use-tree-width/use-tree-width.ts:82]
   ↳ The tree panel's set widths, its names column fitted to the rows showing.
  └─> measureTreeWidths(…): TreeWidths [projects/caelundas/caelundas-web/src/hooks/skyfield/use-tree-width/use-tree-width.ts:98]
     ↳ The widths that fit the widest of the rows showing, clamped to the limits and snapped up to a step.
    └─> map(…)(resource: GanttResource): { depth: number; resource: GanttResource; } [projects/caelundas/caelundas-web/src/hooks/skyfield/use-tree-width/use-tree-width.ts:104]
```

**142. `watchVisibleRows`** — depth 3 · orphan-root

```text
🚀 watchVisibleRows(…): () => void [projects/caelundas/caelundas-web/src/hooks/layout/use-timeline/hooks/use-visible-rows/use-visible-rows.ts:22]
   ↳ Reports visible rows once a frame at most, now and on each scroll or resize, until the returned cleanup runs.
  └─> attach(): void [projects/caelundas/caelundas-web/src/hooks/layout/use-timeline/hooks/use-visible-rows/use-visible-rows.ts:44]
    └─> schedule(): void [projects/caelundas/caelundas-web/src/hooks/layout/use-timeline/hooks/use-visible-rows/use-visible-rows.ts:40]
```

**143. `measure`** — depth ≥ 3 · orphan-root

```text
🚀 measure(): void [projects/caelundas/caelundas-web/src/hooks/layout/use-timeline/hooks/use-visible-rows/use-visible-rows.ts:28]
  └─> readRowBoxes(viewport: HTMLElement): TimelineRowBox[] [projects/caelundas/caelundas-web/src/hooks/layout/use-timeline/hooks/use-visible-rows/use-visible-rows.ts:92]
     ↳ The timeline body's rows in order, each with its height as laid out.
    └─> map(…)(row: HTMLElement): { height: number; id: string; } [projects/caelundas/caelundas-web/src/hooks/layout/use-timeline/hooks/use-visible-rows/use-visible-rows.ts:94]
```

**144. `getOpenBlockMinutes`** — depth 3 · orphan-root

```text
🚀 getOpenBlockMinutes(members: readonly Span[], extraHeaders?: number): number [projects/caelundas/caelundas-web/src/hooks/layout/use-group-block/use-group-block.ts:55]
   ↳ The minutes an open block needs: its header and the room its events take laid out in lanes, never past the cap.
  └─> placeSpans<T extends Span>(items: readonly T[], minimumMinutes: number): SpanLayout<T> [projects/caelundas/caelundas-web/src/hooks/layout/use-group-block/use-group-block.ts:142]
     ↳ Lays spans out as a time grid: at their start and length, in lanes where they overlap.
    └─> toSorted(…)(left: T, right: T): number [projects/caelundas/caelundas-web/src/hooks/layout/use-group-block/use-group-block.ts:147]
```

**145. `addEdgeBlocks`** — depth ≥ 3 · orphan-root

```text
🚀 addEdgeBlocks(…): EdgeBlocks [projects/caelundas/caelundas-web/src/hooks/layout/use-week-edges/use-week-edges.ts:33]
   ↳ Adds a block for each long event's start day, from its start to midnight, and its end day, from midnight to its end.
  └─> getEventBlocks(…): CalendarEventRecord[] [projects/caelundas/caelundas-web/src/hooks/layout/use-week-edges/use-week-edges.ts:55]
     ↳ The blocks one long event gets on the days shown.
    └─> getMillisecondOfDay(date: Date, timeZone: string): number [projects/caelundas/caelundas-web/src/hooks/layout/use-week-edges/use-week-edges.ts:126]
       ↳ The milliseconds from the zone's midnight to an instant.
```

**146. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(…): { id: string; key: null; label: string; } | { id: string; key: string; label: string; } [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/hooks/use-group-of/use-group-of.ts:44]
  └─> getPrimaryKey(…): EventGroupKeyFieldsFragment | undefined [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/hooks/use-group-of/use-group-of.ts:93]
     ↳ The key an event is grouped under: by default that of its first root in order, a default root before any other.
    └─> getRootPlace(…): number [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/hooks/use-group-of/use-group-of.ts:126]
       ↳ A key's root's place in the order of roots, past every root when it has none.
```

**147. `orderByAggregates`** — depth ≥ 3 · orphan-root

```text
🚀 orderByAggregates(…): CalendarEventGroup[] [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/hooks/use-group-ordering/use-group-ordering.ts:22]
   ↳ Orders the groups by the aggregate sorts, later ones breaking ties; groups that tie keep their order.
  └─> toSorted(…)(left: CalendarEventGroup, right: CalendarEventGroup): number [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/hooks/use-group-ordering/use-group-ordering.ts:37]
    └─> measureGroup(group: CalendarEventGroup, key: string): number [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/hooks/use-group-ordering/use-group-ordering.ts:59]
       ↳ A group's number under a count or first sort: its events, or when its first starts.
```

**148. `clusterEvents`** — depth ≥ 3 · orphan-root

```text
🚀 clusterEvents(…): ClusteredEvents [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-grid-renderers/hooks/use-calendar-clusters/hooks/use-cluster-events/use-cluster-events.ts:33]
   ↳ Merges one group's events that start close together in a day into a counted stand-in; long events stay.
  └─> collectRuns(…): { kept: CalendarEventRecord[]; runs: Map<string, { events: CalendarEventRecord[]; group: CalendarGroupReference; }>; } [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-grid-renderers/hooks/use-calendar-clusters/hooks/use-cluster-events/use-cluster-events.ts:63]
     ↳ Sorts the events into the runs of one group and day, apart from those that stay as they are.
    └─> toSorted(…)(left: CalendarEventRecord, right: CalendarEventRecord): number [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-grid-renderers/hooks/use-calendar-clusters/hooks/use-cluster-events/use-cluster-events.ts:86]
```

**149. `onToggle`** — depth ≥ 3 · orphan-root

```text
🚀 onToggle(): void [projects/caelundas/caelundas-web/src/components/layouts/week/components/calendar-all-day/calendar-all-day-icons.tsx:94]
  └─> openGroup(id: string): void [projects/caelundas/caelundas-web/src/components/layouts/week/components/calendar-all-day/calendar-all-day-icons.tsx:55]
    └─> setOpen(…)(previous: ReadonlySet<string>): Set<string> [projects/caelundas/caelundas-web/src/components/layouts/week/components/calendar-all-day/calendar-all-day-icons.tsx:56]
```

**150. `onToggle`** — depth ≥ 3 · orphan-root

```text
🚀 onToggle(): void [projects/caelundas/caelundas-web/src/components/layouts/week/components/calendar-all-day/calendar-all-day-icons.tsx:124]
  └─> openGroup(id: string): void [projects/caelundas/caelundas-web/src/components/layouts/week/components/calendar-all-day/calendar-all-day-icons.tsx:55]
    └─> setOpen(…)(previous: ReadonlySet<string>): Set<string> [projects/caelundas/caelundas-web/src/components/layouts/week/components/calendar-all-day/calendar-all-day-icons.tsx:56]
```

**151. `WeekEvent`** — depth ≥ 3 · orphan-root

```text
🚀 WeekEvent(properties: Readonly<WeekEventProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/week/components/week-event/week-event.tsx:40]
   ↳ Draws an hour-view event: a group block as its chip and, open, its events, else its chip, marked when a long event's…
  └─> useWeekEdges(): UseWeekEdgesResult [projects/caelundas/caelundas-web/src/hooks/layout/use-week-edges/use-week-edges.ts:23]
     ↳ Gives the week edges functions.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-days/use-calendar-days.ts:22]
       ↳ Gives the calendar days functions.
```

**152. `Month`** — depth ≥ 3 · orphan-root

```text
🚀 Month(properties: Readonly<MonthProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/month/month.tsx:43]
   ↳ Renders the month: an All month bar, a weekday header, then each week's bar over its day cells.
  └─> useMonth(): UseMonthResult [projects/caelundas/caelundas-web/src/hooks/layout/use-month/use-month.ts:20]
     ↳ Gives the month functions.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-days/use-calendar-days.ts:22]
       ↳ Gives the calendar days functions.
```

**153. `handleAllDayModeChange`** — depth ≥ 3 · orphan-root

```text
🚀 handleAllDayModeChange(mode: "expanded" | "contracted" | "grouped"): void [projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/hooks/use-displaying/use-displaying.ts:26]
  └─> toAllDayChange(mode: AllDayMode): LayoutChange [projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/hooks/use-displaying/use-displaying.ts:43]
     ↳ The link change for the all-day row: the groups stand for none.
    └─> toAllDaySearch(mode: AllDayMode): "c" | "e" | undefined [projects/caelundas/caelundas-web/src/components/layouts/week/components/calendar-all-day/calendar-all-day.utilities.ts:19]
       ↳ Writes a state as the link's value: the groups are the default, so none.
```

**154. `search`** — depth 3 · orphan-root

```text
🚀 search(…): { skyfield?: SkySearchValue | undefined; "skyfield.altBottom"?: SkySearchValue | undefined; "skyfield.bottom"?: SkySearchValue | undefined; ... 16 more ...; "skyfield.vFov"?: SkySearchValue | undefined; } [projects/caelundas/caelundas-web/src/hooks/params/use-skyfield-parameters/use-skyfield-parameters.ts:25]
  └─> omitOldSkyKeys(search: Partial<SkyfieldParameters>): Partial<SkyfieldParameters> [projects/caelundas/caelundas-web/src/hooks/params/use-skyfield-parameters/use-skyfield-parameters.ts:42]
     ↳ A link without the old `sky` spelling of the skyfield keys, so a write leaves only the new.
    └─> filter(…)([key]: [string, SkySearchValue | undefined]): boolean [projects/caelundas/caelundas-web/src/hooks/params/use-skyfield-parameters/use-skyfield-parameters.ts:47]
```

**155. `applySkyLeaf`** — depth ≥ 3 · orphan-root

```text
🚀 applySkyLeaf(…): void [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/hooks/use-calendar-display-sky/use-calendar-display-sky.ts:50]
  └─> applySkyLeaf(…): void [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/hooks/use-calendar-display-sky/use-calendar-display-sky.ts:63]
     ↳ Writes a pick from the Sky's options: one figure shown or hidden, one setting set, or the sky put back to its default.
    └─> find(…)(candidate: SkySliderControl): boolean [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/hooks/use-calendar-display-sky/use-calendar-display-sky.ts:89]
```

**156. `toSkyValue`** — depth ≥ 3 · orphan-root

```text
🚀 toSkyValue(…): string[] [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/hooks/use-calendar-display-sky/use-calendar-display-sky.ts:54]
  └─> toSkyValue(…): string[] [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/hooks/use-calendar-display-sky/use-calendar-display-sky.ts:278]
     ↳ What to tick for the sky: its switches, the figures drawn, each setting's nearest value and each color it is set to.
    └─> findNearestStep(control: SkySliderControl, value: number): number [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/hooks/use-calendar-display-sky/use-calendar-display-sky.ts:262]
       ↳ The step a setting is nearest, which is the one the list ticks.
```

**157. `createDisplayItems`** — depth ≥ 3 · orphan-root

```text
🚀 createDisplayItems(…): CascaderNode<unknown>[] [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/use-calendar-display-menu.ts:49]
   ↳ The nested choices: each part of how the calendar looks, with its own icon.
  └─> map(…)(…): { icon: React.ReactNode; label: string; radio: true; value: string; } [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/use-calendar-display-menu.ts:57]
    └─> toIcon(icon: LucideIcon): CascaderNode["icon"] [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/use-calendar-display-menu.ts:173]
       ↳ An icon as the element a node draws.
```

**158. `toDisplayValue`** — depth ≥ 3 · orphan-root

```text
🚀 toDisplayValue(choices: DisplayChoices): string[] [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/use-calendar-display-menu.ts:93]
   ↳ What to tick in the list for the choices the link makes.
  └─> describeConstellations(words: readonly string[]): string [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/use-calendar-display-menu.ts:121]
     ↳ Names a choice of figures as the list offers it, or custom when it is none of them.
    └─> find(…)(…): boolean [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/use-calendar-display-menu.ts:124]
```

**159. `handleValueChange`** — depth ≥ 3 · orphan-root

```text
🚀 handleValueChange(next: string[]): void [projects/caelundas/caelundas-web/src/hooks/query-strip/use-layout-strip/use-layout-strip.ts:56]
  └─> applyLayoutLeaf(…): void [projects/caelundas/caelundas-web/src/hooks/query-strip/use-layout-strip/use-layout-strip.ts:87]
     ↳ Writes a layout choice to the link: a layout sets the layout, and a scale sets the timeline's, showing the timeline…
    └─> parseLayoutName(value: unknown): LayoutName | undefined [projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/layout-names.utilities.ts:30]
       ↳ Reads a value as a layout, or nothing.
```

**160. `applyGroupRules`** — depth ≥ 3 · orphan-root

```text
🚀 applyGroupRules(…): EventFilterQuery [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-search-change/hooks/use-group-rules/use-group-rules.ts:43]
   ↳ The filter with a rule per Group-picked tag root: updated, dropped or added; unchanged when nothing changes.
  └─> listGroupPicks(…): Map<string, string[]> [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-search-change/hooks/use-group-rules/use-group-rules.ts:129]
     ↳ The tags each tag root's Group level picks, by root field; no level that picks none or spans every root.
    └─> isPickingLevel(level: Readonly<EventGroupLevel>, known: ReadonlySet<string>): boolean [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-search-change/hooks/use-group-rules/use-group-rules.ts:95]
       ↳ Whether a level picks tags of one tag root the data has.
```

**161. `onFold`** — depth ≥ 3 · orphan-root

```text
🚀 onFold(): void [projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip-base/use-query-strip-base.ts:63]
  └─> write(next: boolean): void [projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip-base/use-query-strip-base.ts:51]
    └─> toFoldSearch(strips: readonly FoldableStrip[]): string | undefined [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-strip-base/query-strip-base.utilities.ts:23]
       ↳ The link's value for the folded strips; none when none are folded.
```

**162. `onUnfold`** — depth ≥ 3 · orphan-root

```text
🚀 onUnfold(): void [projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip-base/use-query-strip-base.ts:66]
  └─> write(next: boolean): void [projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip-base/use-query-strip-base.ts:51]
    └─> toFoldSearch(strips: readonly FoldableStrip[]): string | undefined [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-strip-base/query-strip-base.utilities.ts:23]
       ↳ The link's value for the folded strips; none when none are folded.
```

**163. `renderValue`** — depth ≥ 3 · orphan-root

```text
🚀 renderValue(context: FilterValueDisplayContext<EventFilterValue, unknown>): ReactNode [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-filter-fields/use-event-filter-fields.ts:207]
  └─> renderTagValue(…): ReactNode [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-filter-fields/use-event-filter-fields.ts:118]
     ↳ What a tag rule's chip shows: one tag with its icon, and a link mark if it has several parents, else a count.
    └─> rootTagDisplay(field: EventFilterField, value: unknown): { icon: ReactNode; label: string; } [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-filter-fields/use-event-filter-fields.ts:159]
       ↳ Show a root's name and icon when its own ID is picked.
```

**164. `toFilterQuery`** — depth 3 · orphan-root

```text
🚀 toFilterQuery(…): EventFilterQuery [projects/caelundas/caelundas-web/src/hooks/cascader/use-filter-cascader/use-filter-cascader.ts:191]
   ↳ The filter ticked values mean: one rule per field with picks, all must hold, after the rules the list does not edit.
  └─> listPickFields(fields: readonly EventFilterField[]): EventFilterField[] [projects/caelundas/caelundas-web/src/hooks/cascader/use-filter-cascader/use-filter-cascader.ts:127]
     ↳ The fields a list can filter by: those that pick among a set of values.
    └─> filter(…)(field: EventFilterField): boolean [projects/caelundas/caelundas-web/src/hooks/cascader/use-filter-cascader/use-filter-cascader.ts:131]
```

**165. `toFilterValue`** — depth 3 · orphan-root

```text
🚀 toFilterValue(fields: readonly EventFilterField[], query: EventFilterQuery): string[] [projects/caelundas/caelundas-web/src/hooks/cascader/use-filter-cascader/use-filter-cascader.ts:239]
   ↳ What to tick for a filter: each value its rules pick, every row of a tag under several parents.
  └─> listPickFields(fields: readonly EventFilterField[]): EventFilterField[] [projects/caelundas/caelundas-web/src/hooks/cascader/use-filter-cascader/use-filter-cascader.ts:127]
     ↳ The fields a list can filter by: those that pick among a set of values.
    └─> filter(…)(field: EventFilterField): boolean [projects/caelundas/caelundas-web/src/hooks/cascader/use-filter-cascader/use-filter-cascader.ts:131]
```

**166. `FilterBaseButton`** — depth ≥ 3 · orphan-root

```text
🚀 FilterBaseButton(properties: Readonly<FilterBaseButtonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/filter-base-button/filter-base-button.tsx:36]
   ↳ Opens the filter tree and closes it before opening the date picker.
  └─> useFilterStrip(): UseFilterStripResult [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/use-filter-strip.ts:29]
     ↳ Gives how the filter strip draws: its chips and fold, the Filters button, the Date item's opener, and which chips stay.
    └─> useQueryStripBase(): UseQueryStripBaseResult [projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip-base/use-query-strip-base.ts:16]
       ↳ Gives how the query strips fold: each strip's fold, the count text, whether a strip is attached and the fold it draws.
```

**167. `FilterChipRow`** — depth ≥ 3 · orphan-root

```text
🚀 FilterChipRow(properties: Readonly<FilterChipRowProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/filter-facet-buttons/filter-chip-row.tsx:28]
   ↳ Draws one chip per rule of the tree, nested ones included, in a row that wraps; it leaves out the Add filter button.
  └─> useFilterStrip(): UseFilterStripResult [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/use-filter-strip.ts:29]
     ↳ Gives how the filter strip draws: its chips and fold, the Filters button, the Date item's opener, and which chips stay.
    └─> useQueryStripBase(): UseQueryStripBaseResult [projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip-base/use-query-strip-base.ts:16]
       ↳ Gives how the query strips fold: each strip's fold, the count text, whether a strip is attached and the fold it draws.
```

**168. `handleColumnsPick`** — depth ≥ 3 · orphan-root

```text
🚀 handleColumnsPick(next: readonly string[]): void [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-select-strip/use-select-strip.ts:57]
  └─> toColumnIds(next: readonly string[], previous: readonly string[]): string[] | undefined [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-select-strip/use-select-strip.ts:120]
     ↳ The columns after a list click: columns still ticked keep their place, newly ticked ones follow; none means the…
    └─> filter(…)(id: string): boolean [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-select-strip/use-select-strip.ts:124]
```

**169. `handleOnly`** — depth ≥ 3 · orphan-root

```text
🚀 handleOnly(id: string): void [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-select-strip/use-select-strip.ts:63]
  └─> toColumnIds(next: readonly string[], previous: readonly string[]): string[] | undefined [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-select-strip/use-select-strip.ts:120]
     ↳ The columns after a list click: columns still ticked keep their place, newly ticked ones follow; none means the…
    └─> filter(…)(id: string): boolean [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-select-strip/use-select-strip.ts:124]
```

**170. `handleRemove`** — depth ≥ 3 · orphan-root

```text
🚀 handleRemove(index: number): void [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-select-strip/use-select-strip.ts:66]
  └─> toColumnIds(next: readonly string[], previous: readonly string[]): string[] | undefined [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-select-strip/use-select-strip.ts:120]
     ↳ The columns after a list click: columns still ticked keep their place, newly ticked ones follow; none means the…
    └─> filter(…)(id: string): boolean [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-select-strip/use-select-strip.ts:124]
```

**171. `SelectFacetButton`** — depth ≥ 3 · orphan-root

```text
🚀 SelectFacetButton(properties: Readonly<SelectFacetButtonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/select-strip/select-facet-button.tsx:27]
   ↳ Renders one Select facet and its menu.
  └─> useQueryStripFacet(): UseQueryStripFacetResult [projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip-facet/use-query-strip-facet.ts:17]
     ↳ Gives the menus a chip opens: a one-row chip's list with its row picked, and a several-tag chip's with its tags ticked.
    └─> useQueryCascader(): UseQueryCascaderResult [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader/use-query-cascader.ts:12]
       ↳ Gives how a cascader's rows are found, kept, opened and drawn.
```

**172. `TagIconsProvider`** — depth 3 · orphan-root

```text
🚀 TagIconsProvider(properties: Readonly<TagIconsProviderProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/tags/tag-icons-provider/tag-icons-provider.tsx:21]
   ↳ Passes each tag's icon, read once from the facets, to every pill beneath it, so no view threads them through.
  └─> useTagIcons(facets: readonly FacetFieldsFragment[]): UseTagIconsResult [projects/caelundas/caelundas-web/src/hooks/tags/use-tag-icons/use-tag-icons.ts:11]
     ↳ Maps each root and tag with an icon, by its id, across the facets.
    └─> useMemo(…)(): Map<string, string> [projects/caelundas/caelundas-web/src/hooks/tags/use-tag-icons/use-tag-icons.ts:15]
```

**173. `select`** — depth ≥ 2 · orphan-root

```text
🚀 select(…): SkyfieldDrawing [projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/use-skyfield.ts:49]
  └─> toSkyfieldDrawing(overrides: SkyfieldOverrides): SkyfieldDrawing [projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/use-skyfield.ts:212]
     ↳ The link's settings but its opacities, which the page applies, so an opacity change leaves the sky as it is.
```

**174. `flatMap(…)`** — depth 2 · orphan-root

```text
🚀 flatMap(…)(…): { description: string; edge: "start" | "end"; icon: string; id: string; label: string; period: DerivedPeriodId; periodLabel: string; }[] [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.constants.ts:113]
  └─> map(…)(…): { description: string; edge: "start" | "end"; icon: string; id: string; label: string; period: DerivedPeriodId; periodLabel: string; } [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.constants.ts:114]
```

**175. `transform(…)`** — depth 2 · orphan-root

```text
🚀 transform(…)(metric: unknown): string | undefined [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/use-query-parameters.constants.ts:86]
  └─> toMetricSlug(value: unknown): string | undefined [projects/caelundas/caelundas-web/src/components/layouts/metrics/metrics.utilities.ts:27]
     ↳ A metric's slug as a link wrote it: a slug, or an old name taken for its slug; nothing for anything else.
```

**176. `OutsideDataset`** — depth 2 · orphan-root

```text
🚀 OutsideDataset(properties: Readonly<OutsideDatasetProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-empty/outside-dataset.tsx:32]
   ↳ Names the dates the data covers and offers to jump to the nearest of them.
  └─> format(date: Date): string [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-empty/outside-dataset.tsx:40]
```

**177. `EventGlyphs`** — depth ≥ 2 · orphan-root

```text
🚀 EventGlyphs(properties: Readonly<EventGlyphsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/events/event-glyphs/event-glyphs.tsx:24]
   ↳ Draws an event's symbols as icons, one per symbol in order; a symbol with no icon is drawn as written.
  └─> useCalendarIcons(): UseCalendarIconsResult [projects/caelundas/caelundas-web/src/hooks/events/use-calendar-icons/use-calendar-icons.ts:20]
     ↳ Gives the calendar icons functions.
```

**178. `subscribeToViewport`** — depth 2 · orphan-root

```text
🚀 subscribeToViewport(onChange: () => void): () => void [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-viewport/use-calendar-viewport.ts:50]
   ↳ Calls back whenever the page crosses the tablet width, and returns how to stop, in the shape `useSyncExternalStore`…
  └─> subscribeToQuery(query: string, onChange: () => void): () => void [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-viewport/use-calendar-viewport.ts:36]
     ↳ Watches a media query, returning how to stop.
```

**179. `map(…)`** — depth 2 · orphan-root

```text
🚀 map(…)(…): { bars: { key: string; width: string; }[]; id: string; } [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/components/skeleton-month/skeleton-month.constants.ts:27]
  └─> map(…)(width: string, position: number): { key: string; width: string; } [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/components/skeleton-month/skeleton-month.constants.ts:29]
```

**180. `SkeletonTable`** — depth 2 · orphan-root

```text
🚀 SkeletonTable(properties: Readonly<SkeletonTableProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/components/skeleton-table/skeleton-table.tsx:28]
   ↳ Draws column heads, then group rows with count pills and event rows with name and time pills.
  └─> map(…)(…): React.JSX.Element [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/components/skeleton-table/skeleton-table.tsx:55]
```

**181. `SkeletonTimeline`** — depth 2 · orphan-root

```text
🚀 SkeletonTimeline(properties: Readonly<SkeletonTimelineProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/components/skeleton-timeline/skeleton-timeline.tsx:27]
   ↳ Draws the timeline's list of groups with their counts beside a time scale and a bar on each row.
  └─> map(…)({ depth, id, width }: SkeletonTimelineRow): React.JSX.Element [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/components/skeleton-timeline/skeleton-timeline.tsx:53]
```

**182. `SkeletonChartCard`** — depth 2 · orphan-root

```text
🚀 SkeletonChartCard(properties: Readonly<SkeletonChartCardProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/components/skeleton-chart-card/skeleton-chart-card.tsx:22]
   ↳ Draws a chart: its icon, name and sort button, a note, and a plot of ruled columns of varied height with axis labels.
  └─> map(…)(key: string): React.JSX.Element [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/components/skeleton-chart-card/skeleton-chart-card.tsx:53]
```

**183. `SkeletonBars`** — depth 2 · orphan-root

```text
🚀 SkeletonBars(properties: Readonly<SkeletonBarsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/skeleton-bars.tsx:28]
   ↳ Draws the Charts' grid of chart cards, two across a wide page and one on a narrow one.
  └─> map(…)(columns: readonly number[], index: number): React.JSX.Element [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/skeleton-bars.tsx:54]
```

**184. `SkeletonTotalCard`** — depth 2 · orphan-root

```text
🚀 SkeletonTotalCard(properties: Readonly<SkeletonTotalCardProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/components/skeleton-total-card/skeleton-total-card.tsx:24]
   ↳ Draws a Totals card: its icon and name, a large value, a note, and a bordered subtotal for each group with a share bar.
  └─> map(…)(…): React.JSX.Element [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/components/skeleton-total-card/skeleton-total-card.tsx:53]
```

**185. `SkeletonCards`** — depth 2 · orphan-root

```text
🚀 SkeletonCards(properties: Readonly<SkeletonCardsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/skeleton-cards.tsx:24]
   ↳ Draws the Totals' grid of cards, in as many columns as the page is wide enough for.
  └─> map(…)(key: string): React.JSX.Element [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/skeleton-cards.tsx:50]
```

**186. `CalendarSkeleton`** — depth ≥ 2 · orphan-root

```text
🚀 CalendarSkeleton(properties: Readonly<CalendarSkeletonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/calendar-skeleton.tsx:29]
   ↳ Renders the shape of the layout the page opens on, shown while the events load.
  └─> useCalendarViewport(): UseCalendarViewportResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-viewport/use-calendar-viewport.ts:10]
     ↳ Gives the calendar viewport functions.
```

**187. `getRangeDates`** — depth 2 · orphan-root

```text
🚀 getRangeDates(anchor: Date, lastDay?: string): { first: string; last: string; } [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-days/use-calendar-days.ts:64]
   ↳ The first and last day, as `YYYY-MM-DD`, a range layout shows.
  └─> getRangeDays(anchor: Date, lastDay?: string): DateSpan [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-days/calendar-days.utilities.ts:70]
     ↳ The days a range layout shows: the anchor through the last day, up to a year, else the anchor's month.
```

**188. `getZonedMidnight`** — depth 2 · orphan-root

```text
🚀 getZonedMidnight(day: string, timeZone: string): Date [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-days/use-calendar-days.ts:79]
   ↳ The instant a `YYYY-MM-DD` day begins in a zone, which is its own midnight and not UTC's.
  └─> getZoneOffset(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-days/use-calendar-days.ts:91]
     ↳ How many milliseconds the zone's clock is ahead of UTC at an instant.
```

**189. `shiftDayRange`** — depth 2 · orphan-root

```text
🚀 shiftDayRange(…): { first: string; last: string; } [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-days/use-calendar-days.ts:147]
   ↳ The span a step lands on: the next or previous month, else the same number of days on or back.
  └─> isWholeMonth(first: string, last: string): boolean [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-days/use-calendar-days.ts:134]
     ↳ Whether a span of days, as `YYYY-MM-DD`, is one whole calendar month.
```

**190. `toTodayRange`** — depth 2 · orphan-root

```text
🚀 toTodayRange(…): { first: string; last: string; } [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-days/use-calendar-days.ts:180]
   ↳ The span that holds today: the month of it for a whole month, else the same number of days from today.
  └─> isWholeMonth(first: string, last: string): boolean [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-days/use-calendar-days.ts:134]
     ↳ Whether a span of days, as `YYYY-MM-DD`, is one whole calendar month.
```

**191. `countRangeDays`** — depth 2 · orphan-root

```text
🚀 countRangeDays(range: DateRangeValue): number [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:95]
   ↳ How many days a range holds, both ends included.
  └─> toUtc(day: string): number [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:392]
     ↳ A `YYYY-MM-DD` day as a UTC midnight.
```

**192. `resolveMode`** — depth 2 · orphan-root

```text
🚀 resolveMode(mode: DatePickerMode, layout: LayoutName): DatePickerMode [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:339]
   ↳ The mode a layout keeps: the one asked for, or the smallest it offers.
  └─> listOfferedModes(layout: LayoutName): DatePickerMode[] [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:278]
     ↳ The modes a layout can show: none finer than the unit it draws.
```

**193. `handleDayClick`** — depth ≥ 2 · orphan-root

```text
🚀 handleDayClick(date: Date): void [projects/caelundas/caelundas-web/src/components/page/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:78]
  └─> handleCommit(next: DateRangeValue): void [projects/caelundas/caelundas-web/src/components/page/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:73]
```

**194. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/page/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:147]
  └─> handleCommit(next: DateRangeValue): void [projects/caelundas/caelundas-web/src/components/page/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:73]
```

**195. `createGroupColors`** — depth 2 · orphan-root

```text
🚀 createGroupColors(legend: readonly ColorLegendEntry[]): ReadonlyMap<string, string> [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-group-row/use-table-group-row.ts:118]
   ↳ The colors of a legend by tag key, so a group finds its own.
  └─> map(…)(entry: ColorLegendEntry): [string, string] [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-group-row/use-table-group-row.ts:121]
```

**196. `readDepth`** — depth 2 · orphan-root

```text
🚀 readDepth(item: FilterOption): number [projects/caelundas/caelundas-web/src/hooks/controls/use-tag-option/use-tag-option.ts:59]
   ↳ Reads how deep a tag option sits, 0 for one with no depth.
  └─> readData(item: FilterOption): TagOptionData | undefined [projects/caelundas/caelundas-web/src/hooks/controls/use-tag-option/use-tag-option.ts:39]
     ↳ Reads what a tag option carries beyond its label, or nothing for an option of another kind.
```

**197. `readName`** — depth 2 · orphan-root

```text
🚀 readName(item: FilterOption): string [projects/caelundas/caelundas-web/src/hooks/controls/use-tag-option/use-tag-option.ts:73]
   ↳ Reads the name a tag's row shows: its own, or its label for an option that carries none.
  └─> readData(item: FilterOption): TagOptionData | undefined [projects/caelundas/caelundas-web/src/hooks/controls/use-tag-option/use-tag-option.ts:39]
     ↳ Reads what a tag option carries beyond its label, or nothing for an option of another kind.
```

**198. `getEventColor`** — depth 2 · orphan-root

```text
🚀 getEventColor(event: CalendarEventRecord): null | string [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-colors/use-calendar-colors.ts:48]
   ↳ The color of an event's kind: that of its kind's rule, or none when it has no kind.
  └─> getEventKind(event: CalendarEventRecord): EventColorRule | null [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-colors/use-calendar-colors.ts:56]
     ↳ The kind of an event: the most specific rule any of its tags falls under, or none when no rule does.
```

**199. `paintRoots`** — depth ≥ 2 · orphan-root

```text
🚀 paintRoots(…): LevelPainter [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-color-schemes/hooks/use-paint-roots/use-paint-roots.ts:36]
   ↳ Gives each tag root a palette color, its tags near it; an event takes its first root's. Only the roots' level paints.
  └─> pickColor(position: number): string [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-color-schemes/hooks/use-paint-roots/use-paint-roots.ts:196]
     ↳ The color at a position in the palette, which starts over after its last.
```

**200. `colorOf`** — depth 2 · orphan-root

```text
🚀 colorOf(event: CalendarEventRecord): string | null [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-color-schemes/hooks/use-paint-roots/use-paint-roots.ts:84]
  └─> findRootColor(…): string | null [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-color-schemes/hooks/use-paint-roots/use-paint-roots.ts:170]
     ↳ The color of the first root an event has a tag of, from its deepest tag there.
```

**201. `week`** — depth 2 · orphan-root

```text
🚀 week(key: string): string [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/event-group-labels/event-group-labels.constants.ts:30]
  └─> formatCalendarDay(day: string): string [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-format/calendar-format.utilities.ts:6]
     ↳ Writes a `YYYY-MM-DD` day in full, such as "Wednesday, March 4, 2026".
```

**202. `CalendarToolbar`** — depth ≥ 2 · orphan-root

```text
🚀 CalendarToolbar(properties: Readonly<CalendarToolbarProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/page/calendar-toolbar/calendar-toolbar.tsx:42]
   ↳ Renders the toolbar's controls on one line, wrapping when cramped; a phone's date selector takes its own row.
  └─> useCalendarToolbar(): UseCalendarToolbarResult [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-toolbar/use-calendar-toolbar.ts:9]
     ↳ Gives whether a slot the page handed the toolbar holds anything to draw.
```

**203. `formatMetricChange`** — depth ≥ 2 · orphan-root

```text
🚀 formatMetricChange(…): MetricChange [projects/caelundas/caelundas-web/src/hooks/params/use-metric-values/use-metric-values.ts:44]
   ↳ How a metric moved from the previous period: the change in its units, its percent, and its direction; nothing without a…
  └─> toChangePercent(delta: number, previous: number): null | number [projects/caelundas/caelundas-web/src/hooks/params/use-metric-values/use-metric-values.ts:272]
     ↳ A change as a percent of the previous value, to one decimal; none when the previous was none.
```

**204. `formatMetricValue`** — depth ≥ 2 · orphan-root

```text
🚀 formatMetricValue(…): string [projects/caelundas/caelundas-web/src/hooks/params/use-metric-values/use-metric-values.ts:76]
   ↳ A metric's number as text, by its unit: separated counts, a span of time, a percent, or a date and time in the zone.
  └─> formatInstant(epochMilliseconds: number, timeZone: string): string [projects/caelundas/caelundas-web/src/hooks/params/use-metric-values/use-metric-values.ts:170]
     ↳ An instant as a date and time in a zone.
```

**205. `resolveMetrics`** — depth 2 · orphan-root

```text
🚀 resolveMetrics(…): readonly string[] [projects/caelundas/caelundas-web/src/hooks/params/use-metric-values/use-metric-values.ts:257]
   ↳ The metrics a layout shows: the link's that the catalog knows, else the layout's defaults; none until the catalog loads.
  └─> isMetricLayout(layout: LayoutName | undefined): layout is MetricLayoutName [projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/layout-names.utilities.ts:18]
     ↳ Whether a layout measures the events, drawing metrics and not the events.
```

**206. `sortMetricGroups`** — depth 2 · orphan-root

```text
🚀 sortMetricGroups(…): readonly MetricGroup[] [projects/caelundas/caelundas-web/src/hooks/params/use-metric-tree/use-metric-tree.ts:31]
   ↳ The tree with every level ordered by the sorts, the first sort first; the same tree when there are none.
  └─> map(…)(…): { id: string; isPreview: boolean; key: string | null; label: string; level: number; rank: string | null; path: string | null; values: Array<{ metric: string; previous: number | null; value: number | null; }>; children?: readonly MetricGroup[]; } [projects/caelundas/caelundas-web/src/hooks/params/use-metric-tree/use-metric-tree.ts:50]
```

**207. `describeMetricGroups`** — depth 2 · orphan-root

```text
🚀 describeMetricGroups(groups: readonly MetricGroup[]): MetricTreeIds [projects/caelundas/caelundas-web/src/hooks/params/use-metric-tree/use-metric-tree.ts:111]
   ↳ The sorted ids of every group, each one's level, and the first path: what the table's shared state is told.
  └─> toSorted(…)(…): 0 | 1 | -1 [projects/caelundas/caelundas-web/src/hooks/params/use-metric-tree/use-metric-tree.ts:132]
```

**208. `flattenMetricGroups`** — depth 2 · orphan-root

```text
🚀 flattenMetricGroups(groups: readonly MetricGroup[], expanded: ReadonlySet<string>): MetricNode[] [projects/caelundas/caelundas-web/src/hooks/params/use-metric-tree/use-metric-tree.ts:146]
   ↳ The groups the tree shows with some open: each open group gives way to its subgroups, and the rest show themselves, in…
  └─> map(…)(group: MetricGroup): { ancestors: never[]; group: MetricGroup; } [projects/caelundas/caelundas-web/src/hooks/params/use-metric-tree/use-metric-tree.ts:152]
```

**209. `next`** — depth ≥ 2 · orphan-root

```text
🚀 next(): void [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:63]
  └─> apply(range: { first: string; last: string; }): void [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:58]
```

**210. `prev`** — depth ≥ 2 · orphan-root

```text
🚀 prev(): void [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:66]
  └─> apply(range: { first: string; last: string; }): void [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:58]
```

**211. `today`** — depth ≥ 2 · orphan-root

```text
🚀 today(): void [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:70]
  └─> apply(range: { first: string; last: string; }): void [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:58]
```

**212. `getDayRange`** — depth 2 · orphan-root

```text
🚀 getDayRange(from: string, timeZone: string, lastDay?: string): DayRange [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:267]
   ↳ The range of days from one day through another, one day when no last day is given.
  └─> addCalendarDays(day: string, count: number): string [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-days/calendar-days.utilities.ts:25]
     ↳ The calendar day a number of days after a `YYYY-MM-DD` one, or before it for a negative number.
```

**213. `getTableWidth`** — depth 2 · orphan-root

```text
🚀 getTableWidth(columns: readonly TableColumn[]): string [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:291]
   ↳ The width of the table, the whole of its room or the columns' widths together if more.
  └─> reduce(…)(sum: number, column: TableColumn): number [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:293]
```

**214. `open`** — depth ≥ 2 · orphan-root

```text
🚀 open(parent: string, id: string, color?: string): void [projects/caelundas/caelundas-web/src/hooks/layout/use-metric-layout/hooks/use-metric-expansion/use-metric-expansion.ts:45]
  └─> toPickedGroup(…): PickedGroup | undefined [projects/caelundas/caelundas-web/src/hooks/layout/use-metric-layout/hooks/use-metric-expansion/use-metric-expansion.ts:78]
     ↳ A tree's group by id, named for the Group strip in a color; none when absent.
```

**215. `toggle`** — depth ≥ 2 · orphan-root

```text
🚀 toggle(id: string, color?: string): void [projects/caelundas/caelundas-web/src/hooks/layout/use-metric-layout/hooks/use-metric-expansion/use-metric-expansion.ts:52]
  └─> toPickedGroup(…): PickedGroup | undefined [projects/caelundas/caelundas-web/src/hooks/layout/use-metric-layout/hooks/use-metric-expansion/use-metric-expansion.ts:78]
     ↳ A tree's group by id, named for the Group strip in a color; none when absent.
```

**216. `findMetricCatalog`** — depth 2 · orphan-root

```text
🚀 findMetricCatalog(): Promise<MetricCatalogQuery["metricCatalog"]> [projects/caelundas/caelundas-web/src/hooks/tags/use-events-api/use-events-api.ts:37]
   ↳ Reads the catalog of metrics the API measures: what each is called, shows, measures and how it adds up.
  └─> queryApi(…): Promise<TResult> [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/events-api/events-api.utilities.ts:136]
     ↳ Runs a typed GraphQL operation at `VITE_CAELUNDAS_API_URL`, throwing the first error the API reports.
```

**217. `findMetrics`** — depth 2 · orphan-root

```text
🚀 findMetrics(input: MetricsInput): Promise<MetricsData> [projects/caelundas/caelundas-web/src/hooks/tags/use-events-api/use-events-api.ts:48]
   ↳ Reads a period's event metrics, for the whole set and each group, with the previous period's when asked.
  └─> queryApi(…): Promise<TResult> [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/events-api/events-api.utilities.ts:136]
     ↳ Runs a typed GraphQL operation at `VITE_CAELUNDAS_API_URL`, throwing the first error the API reports.
```

**218. `refetch`** — depth ≥ 2 · orphan-root

```text
🚀 refetch(): void [projects/caelundas/caelundas-web/src/hooks/layout/use-metric-layout/hooks/use-metrics/use-metrics.ts:55]
  └─> forgetMetrics(key: string): void [projects/caelundas/caelundas-web/src/hooks/layout/use-metric-layout/hooks/use-metrics/use-metrics.ts:100]
     ↳ Forgets the answer kept for an input, so the next read asks the API again.
```

**219. `colorMetricGroups`** — depth ≥ 2 · orphan-root

```text
🚀 colorMetricGroups(…): ReadonlyMap<string, string> | undefined [projects/caelundas/caelundas-web/src/hooks/params/use-charts/hooks/use-chart-colors/use-chart-colors.ts:22]
   ↳ Colors every group by its id: a tag's own color by its key, else a shade near its parent's; none when colors are off.
  └─> map(…)(…): { count: number; depth: number; group: MetricGroup; index: number; parent: undefined; } [projects/caelundas/caelundas-web/src/hooks/params/use-charts/hooks/use-chart-colors/use-chart-colors.ts:32]
```

**220. `limitTooltipRows`** — depth 2 · orphan-root

```text
🚀 limitTooltipRows(…): { hidden: number; shown: Row[]; } [projects/caelundas/caelundas-web/src/hooks/params/use-charts/use-charts.ts:276]
   ↳ The first rows of a tooltip's list, the previous period's among them, and how many were left out.
  └─> filter(…)(row: Row, index: number): boolean [projects/caelundas/caelundas-web/src/hooks/params/use-charts/use-charts.ts:281]
```

**221. `listChartSeries`** — depth 2 · orphan-root

```text
🚀 listChartSeries(bars: readonly ChartBar[]): number[] [projects/caelundas/caelundas-web/src/hooks/params/use-charts/use-charts.ts:290]
   ↳ A chart's stacked series, one per stack position, so they stay few however many groups show.
  └─> from(…)(_value: unknown, position: number): number [projects/caelundas/caelundas-web/src/hooks/params/use-charts/use-charts.ts:297]
```

**222. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(_data: unknown, index: number): void [projects/caelundas/caelundas-web/src/components/layouts/charts/components/chart-plot/chart-plot.tsx:135]
  └─> handleClick(index: number, position?: number): void [projects/caelundas/caelundas-web/src/components/layouts/charts/components/chart-plot/chart-plot.tsx:68]
```

**223. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(_data: unknown, index: number): void [projects/caelundas/caelundas-web/src/components/layouts/charts/components/chart-plot/chart-plot.tsx:155]
  └─> handleClick(index: number, position?: number): void [projects/caelundas/caelundas-web/src/components/layouts/charts/components/chart-plot/chart-plot.tsx:68]
```

**224. `MetricChart`** — depth 2 · orphan-root

```text
🚀 MetricChart(properties: Readonly<MetricChartProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/charts/components/metric-chart/metric-chart.tsx:33]
   ↳ Renders a metric's chart: its icon, name and sort button, a column per group, and the groups as buttons.
  └─> map(…)(bar: ChartBar): React.JSX.Element [projects/caelundas/caelundas-web/src/components/layouts/charts/components/metric-chart/metric-chart.tsx:85]
```

**225. `keepListedGroups`** — depth 2 · orphan-root

```text
🚀 keepListedGroups(…): EventGroupNode[] [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-groups/use-table-groups.ts:149]
   ↳ The groups the API listed on the page, each with the API's count; one its list lacks belongs to another page.
  └─> indexListedCounts(listed: readonly GroupOrder[]): Map<string, number | undefined> [projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-groups/use-table-groups.ts:131]
     ↳ Every group the API listed, at every level, by id, with the count it gave.
```

**226. `TableNameCell`** — depth ≥ 2 · orphan-root

```text
🚀 TableNameCell(properties: Readonly<TableNameCellProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/table/components/table-name-cell/table-name-cell.tsx:25]
   ↳ Renders an event's name, led by its symbols as icons or as emojis, whichever the calendar's setting says.
  └─> useEventLabel(): UseEventLabelResult [projects/caelundas/caelundas-web/src/hooks/events/use-event-label/use-event-label.ts:16]
     ↳ Gives the event label functions.
```

**227. `TableBodyRows`** — depth 2 · orphan-root

```text
🚀 TableBodyRows(properties: Readonly<TableBodyRowsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/table/components/table-body-rows/table-body-rows.tsx:31]
   ↳ Renders each row as a group, a button that loads more, or an event.
  └─> map(…)(row: TableRowModel): React.JSX.Element [projects/caelundas/caelundas-web/src/components/layouts/table/components/table-body-rows/table-body-rows.tsx:58]
```

**228. `moveListItem`** — depth 2 · orphan-root

```text
🚀 moveListItem<Item>(list: readonly Item[], index: number, step: -1 | 1): Item[] [projects/caelundas/caelundas-web/src/hooks/controls/use-chip-menu/use-chip-menu.ts:31]
   ↳ The list with the item at an index moved one place left or right; unchanged when the move would leave it.
  └─> filter(…)(_: Item, position: number): boolean [projects/caelundas/caelundas-web/src/hooks/controls/use-chip-menu/use-chip-menu.ts:43]
```

**229. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/hooks/layout/use-table-column-heads/use-table-column-heads.ts:94]
  └─> filter(…)(id: string): boolean [projects/caelundas/caelundas-web/src/hooks/layout/use-table-column-heads/use-table-column-heads.ts:95]
```

**230. `getSortDirection`** — depth 2 · orphan-root

```text
🚀 getSortDirection(sort: readonly GroupSort[], column: TableColumn): "asc" | "desc" | undefined [projects/caelundas/caelundas-web/src/hooks/layout/use-table-column-heads/use-table-column-heads.ts:165]
   ↳ The direction the column is the primary sort in, or nothing when another sort leads.
  └─> getColumnSort(column: TableColumn): SortTarget | undefined [projects/caelundas/caelundas-web/src/hooks/layout/use-table-column-heads/use-table-column-heads.ts:146]
     ↳ The sort a column orders by: name, start, end, duration or its tag; none for a column that cannot sort.
```

**231. `describeEvent`** — depth 2 · orphan-root

```text
🚀 describeEvent(event: CalendarEventRecord): string [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-format/use-calendar-format.ts:43]
   ↳ Spells out an event's tag paths and its duration, for the screen readers an event's short label leaves them out for.
  └─> map(…)(tag: EventTagFieldsFragment): string [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-format/use-calendar-format.ts:44]
```

**232. `formatEventRange`** — depth 2 · orphan-root

```text
🚀 formatEventRange(event: Readonly<{ end: Date; start: Date; }>, timeZone: string): string [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-format/use-calendar-format.ts:91]
   ↳ Writes the times an event runs between, such as "10:20 AM – 11:05 AM"; an instant is its time alone.
  └─> formatEventTime(date: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-format/use-calendar-format.ts:134]
     ↳ Writes the time of day an instant falls on in a zone, such as "10:20 AM"; plain space, not narrow.
```

**233. `day`** — depth 2 · orphan-root

```text
🚀 day(day: string): string [projects/caelundas/caelundas-web/src/components/events/event-query-menu/event-query-menu.constants.ts:26]
  └─> formatShortDay(day: string): string [projects/caelundas/caelundas-web/src/components/events/event-query-menu/event-query-menu.constants.ts:13]
     ↳ Writes a `YYYY-MM-DD` day at noon UTC as a short date.
```

**234. `week`** — depth 2 · orphan-root

```text
🚀 week(day: string): string [projects/caelundas/caelundas-web/src/components/events/event-query-menu/event-query-menu.constants.ts:36]
  └─> formatShortDay(day: string): string [projects/caelundas/caelundas-web/src/components/events/event-query-menu/event-query-menu.constants.ts:13]
     ↳ Writes a `YYYY-MM-DD` day at noon UTC as a short date.
```

**235. `listTimingPicks`** — depth ≥ 2 · orphan-root

```text
🚀 listTimingPicks(…): { detail: string; icon: string; id: string; label: string; pick: EventQueryPick; }[] [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter/hooks/use-timing-picks/use-timing-picks.ts:32]
   ↳ The timing rules an event can be filtered to: days, start weekday and hour, duration.
  └─> range(day: string): EventQueryPick [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter/hooks/use-timing-picks/use-timing-picks.ts:44]
```

**236. `describe`** — depth ≥ 2 · orphan-root

```text
🚀 describe(…): { checked: boolean; id: string; onSelect: () => void; } [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter/use-event-query-filter.ts:62]
  └─> toTagPick(tag: Readonly<EventQueryTag>): EventQueryPick [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter/use-event-query-filter.ts:121]
     ↳ The rule that adds the tag to its root's values.
```

**237. `isTagFilterable`** — depth 2 · orphan-root

```text
🚀 isTagFilterable(tag: Readonly<EventQueryTag>): boolean [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter/use-event-query-filter.ts:108]
   ↳ Whether a filter takes the tag: one the event carries, the menu offers, and is no number.
  └─> every(…)(candidate: FacetValueFieldsFragment): boolean [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter/use-event-query-filter.ts:112]
```

**238. `listChildTags`** — depth 2 · orphan-root

```text
🚀 listChildTags(field: Pick<EventGroupField, "values">, parent?: string): string[] [projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-group-tags/use-event-group-tags.ts:129]
   ↳ The ids of the tags directly beneath a tag, or beneath the root when none is given.
  └─> listParentRows(…): { depth: number; prefix: string; }[] [projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-group-tags/use-event-group-tags.ts:193]
     ↳ The depths and path prefixes of a parent's child rows; a tag under several parents has a row each.
```

**239. `isPickedRow`** — depth 2 · orphan-root

```text
🚀 isPickedRow(node: Readonly<CascaderNode>): boolean [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-items/use-group-strip-items.ts:119]
   ↳ Whether a row is a pick: a tag or derived period, not the Tags row or a folder.
  └─> isOfferedRow(node: Readonly<CascaderNode>): boolean [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-items/use-group-strip-items.ts:112]
     ↳ Whether a row can be ticked: any but a folder, which only opens its tags.
```

**240. `toTaggedIds`** — depth 2 · orphan-root

```text
🚀 toTaggedIds(next: readonly string[], previous: readonly string[]): string[] [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-items/use-group-strip-items.ts:266]
   ↳ The tag ids a click leaves ticked, a tag under several parents being one tag.
  └─> toTagId(value: string): string [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-items/use-group-strip-items.ts:294]
     ↳ The tag id a row's value holds.
```

**241. `labelGroupLevel`** — depth 2 · orphan-root

```text
🚀 labelGroupLevel(level: EventGroupLevel, fields: readonly EventGroupField[]): string [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/use-group-strip.ts:244]
   ↳ The name a level's chip shows: its field's label, then the tag whose children it groups by when that is not the root's…
  └─> find(…)(candidate: EventGroupField): boolean [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/use-group-strip.ts:248]
```

**242. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-query-group/use-event-query-group.ts:71]
  └─> filter(…)(value: string): boolean [projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-query-group/use-event-query-group.ts:82]
```

**243. `findAncestorValues`** — depth 2 · orphan-root

```text
🚀 findAncestorValues(items: readonly CascaderNode[], picked: readonly string[]): string[] [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader/use-query-cascader.ts:39]
   ↳ The values of the branches above each picked row, outermost first, so a tree can open to what is picked.
  └─> map(…)(node: CascaderNode<unknown>): { node: CascaderNode<unknown>; path: never[]; } [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader/use-query-cascader.ts:46]
```

**244. `keepHiddenValues`** — depth 2 · orphan-root

```text
🚀 keepHiddenValues(…): string[] [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader/use-query-cascader.ts:86]
   ↳ The values after a change, with the earlier ones the list does not offer kept.
  └─> filter(…)(value: string): boolean [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader/use-query-cascader.ts:99]
```

**245. `resolveExpansion`** — depth 2 · orphan-root

```text
🚀 resolveExpansion(…): CascaderExpansion [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader/use-query-cascader.ts:115]
   ↳ The expansion props: always controlled by the owner's state so Left can close a branch.
  └─> toExpansion(…): CascaderExpansion [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader/use-query-cascader.ts:151]
     ↳ The cascader's expansion props, leaving out the ones not given.
```

**246. `toRows`** — depth 2 · orphan-root

```text
🚀 toRows(items: readonly CascaderNode[], radio: boolean | undefined): CascaderNode[] [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader/use-query-cascader.ts:188]
   ↳ The rows a list draws: the items, as round radios when it picks one.
  └─> toRadioItems(items: readonly CascaderNode[]): CascaderNode[] [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader/use-query-cascader.ts:168]
     ↳ The rows marked to draw round radios, every branch beneath them too.
```

**247. `countPicked`** — depth 2 · orphan-root

```text
🚀 countPicked(tags: readonly string[], value: readonly string[]): number [projects/caelundas/caelundas-web/src/hooks/controls/use-node-menu/use-node-menu.ts:46]
   ↳ How many of some tags are in the picks.
  └─> filter(…)(tag: string): boolean [projects/caelundas/caelundas-web/src/hooks/controls/use-node-menu/use-node-menu.ts:50]
```

**248. `toCountBadge`** — depth 2 · orphan-root

```text
🚀 toCountBadge(picked: number, total: number): ReactNode [projects/caelundas/caelundas-web/src/hooks/controls/use-node-menu/use-node-menu.ts:78]
   ↳ The chip right of a tag counting the tags beneath it that are picked over all of them; none when none are.
  └─> toCountText(picked: number, total: number): string | undefined [projects/caelundas/caelundas-web/src/hooks/controls/use-node-menu/use-node-menu.ts:97]
     ↳ The count chip's text: the tags picked beneath a tag over all of them, or nothing when none is.
```

**249. `toggleNodeValues`** — depth 2 · orphan-root

```text
🚀 toggleNodeValues(value: readonly string[], tags: readonly string[]): string[] [projects/caelundas/caelundas-web/src/hooks/controls/use-node-menu/use-node-menu.ts:104]
   ↳ The picks after a menu item is pressed: its tags all cleared when all were picked, else all added.
  └─> toNodeState(value: readonly string[], tags: readonly string[]): NodeState [projects/caelundas/caelundas-web/src/hooks/controls/use-node-menu/use-node-menu.ts:123]
     ↳ How many of a menu item's tags are picked: all, some or none.
```

**250. `toNodeStates`** — depth 2 · orphan-root

```text
🚀 toNodeStates(…): Record<NodeRelation, NodeState> [projects/caelundas/caelundas-web/src/hooks/controls/use-node-menu/use-node-menu.ts:145]
   ↳ The state of each menu item, from the tags each takes and the picks.
  └─> toNodeState(value: readonly string[], tags: readonly string[]): NodeState [projects/caelundas/caelundas-web/src/hooks/controls/use-node-menu/use-node-menu.ts:123]
     ↳ How many of a menu item's tags are picked: all, some or none.
```

**251. `StateBox`** — depth 2 · orphan-root

```text
🚀 StateBox(properties: Readonly<StateBoxProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/controls/state-box/state-box.tsx:28]
   ↳ Renders the one checkbox every list draws: a tick when all are picked, a dash when some are, empty when none.
  └─> useStateBox(state: BoxState, radio: boolean): UseStateBoxResult [projects/caelundas/caelundas-web/src/hooks/controls/use-state-box/use-state-box.ts:15]
     ↳ Gives the box's classes: its shape, round for a radio, and its fill, solid unless empty.
```

**252. `NodeMenu`** — depth ≥ 2 · orphan-root

```text
🚀 NodeMenu(properties: Readonly<NodeMenuProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/controls/node-menu/node-menu.tsx:49]
   ↳ Renders an ellipsis button at a tag's right, opening a menu to group, sort or filter by its children, descendants or…
  └─> useNodeMenu(): UseNodeMenuResult [projects/caelundas/caelundas-web/src/hooks/controls/use-node-menu/use-node-menu.ts:17]
     ↳ Gives a tag's menu its pick counts, item states and labels, and the press handlers that keep it from the row beneath.
```

**253. `handleClick`** — depth ≥ 2 · orphan-root

```text
🚀 handleClick(event: MouseEvent): void [projects/caelundas/caelundas-web/src/components/controls/node-menu/node-menu.tsx:68]
  └─> setOpen(…)(previous: boolean): boolean [projects/caelundas/caelundas-web/src/components/controls/node-menu/node-menu.tsx:74]
```

**254. `ParentBox`** — depth ≥ 2 · orphan-root

```text
🚀 ParentBox(properties: Readonly<ParentBoxProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/controls/query-cascader/components/parent-box/parent-box.tsx:36]
   ↳ Renders the box at a parent row's head: its own pick, grayed when none; pressing never opens the row.
  └─> useParentBox(): UseParentBoxResult [projects/caelundas/caelundas-web/src/hooks/cascader/use-parent-box/use-parent-box.ts:14]
     ↳ Gives what a parent row's box says, how it is classed, and how it keeps its keys.
```

**255. `toRowItems`** — depth ≥ 2 · orphan-root

```text
🚀 toRowItems(…): CascaderNode<unknown>[] [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/use-query-cascader-press.ts:76]
  └─> buildRowItems(…): CascaderNode<unknown>[] [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/use-query-cascader-press.ts:146]
     ↳ The rows of a multi-pick list: radios for one pick, parent boxes, counts and menus as configured.
```

**256. `toSharedProperties`** — depth ≥ 2 · orphan-root

```text
🚀 toSharedProperties(context: Parameters<typeof buildSharedProperties>[1]): SharedProperties [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/use-query-cascader-press.ts:81]
  └─> buildSharedProperties(…): SharedProperties [projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/use-query-cascader-press.ts:181]
     ↳ The properties every cascader of the list shares: its expansion, its search and its fixed settings.
```

**257. `ChipMenu`** — depth ≥ 2 · orphan-root

```text
🚀 ChipMenu(properties: Readonly<ChipMenuProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/controls/chip/components/chip-menu/chip-menu.tsx:51]
   ↳ Renders an ellipsis button opening a menu to reverse, move, keep only, fold or remove a chip, and collapse or expand…
  └─> useChipMenu(): UseChipMenuResult [projects/caelundas/caelundas-web/src/hooks/controls/use-chip-menu/use-chip-menu.ts:13]
     ↳ Gives a chip's menu what it needs to move a list item one place and to name its Reverse item.
```

**258. `StripChip`** — depth 2 · orphan-root

```text
🚀 StripChip(properties: Readonly<StripChipProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/controls/chip/components/strip-chip/strip-chip.tsx:50]
   ↳ Renders a strip chip as its name, opening the tags beneath it, with an ellipsis menu to reverse, move, keep only or…
  └─> useStripChip(label: string, direction: "asc" | "desc" | undefined): UseStripChipResult [projects/caelundas/caelundas-web/src/hooks/controls/use-strip-chip/use-strip-chip.ts:10]
     ↳ Names a sorted chip's direction: its arrow, button label and the direction Reverse turns to.
```

**259. `createMetricSortItems`** — depth 2 · orphan-root

```text
🚀 createMetricSortItems(…): CascaderNode<unknown>[] [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/use-sort-strip.ts:157]
   ↳ The choices the metric layouts offer: the tag order, the name, then each metric measured, which orders the groups by…
  └─> addMetricItems(…): CascaderNode<unknown>[] [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/use-sort-strip.ts:110]
     ↳ Adds a row for each metric slug the catalog has, which orders the groups by its value.
```

**260. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/use-sort-strip.ts:287]
  └─> filter(…)(_: GroupSort, position: number): boolean [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/use-sort-strip.ts:291]
```

**261. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(next: string[]): void [projects/caelundas/caelundas-web/src/components/events/event-query-menu/components/query-menu-option-submenu/query-menu-option-submenu.tsx:105]
  └─> find(…)(item: EventQueryItem): boolean [projects/caelundas/caelundas-web/src/components/events/event-query-menu/components/query-menu-option-submenu/query-menu-option-submenu.tsx:107]
```

**262. `CalendarEventRow`** — depth ≥ 2 · orphan-root

```text
🚀 CalendarEventRow(properties: Readonly<CalendarEventRowProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/events/calendar-event-row/calendar-event-row.tsx:34]
   ↳ Renders one event as a list row: time, color, symbols, name, then its duration and tags as pills.
  └─> useCalendarFormat(): UseCalendarFormatResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-format/use-calendar-format.ts:15]
     ↳ Gives the calendar format functions.
```

**263. `getVirtualWindow`** — depth 2 · orphan-root

```text
🚀 getVirtualWindow(input: VirtualWindowInput): VirtualWindow [projects/caelundas/caelundas-web/src/hooks/events/use-virtual-window/use-virtual-window.ts:71]
   ↳ Picks the rows shown for a scroll position, plus overscan on each side, found by binary search over the offsets.
  └─> findFirstRowEndingAfter(offsets: readonly number[], pixel: number): number [projects/caelundas/caelundas-web/src/hooks/events/use-virtual-window/use-virtual-window.ts:31]
     ↳ The first row whose bottom edge lies below a pixel, or the row count when none does.
```

**264. `handleScroll`** — depth ≥ 2 · orphan-root

```text
🚀 handleScroll(event: UIEvent<HTMLDivElement>): void [projects/caelundas/caelundas-web/src/components/events/virtual-list/virtual-list.tsx:86]
  └─> setAnswered(…)(): (() => void) | undefined [projects/caelundas/caelundas-web/src/components/events/virtual-list/virtual-list.tsx:98]
```

**265. `handleEventClick`** — depth ≥ 2 · orphan-root

```text
🚀 handleEventClick(occurrence: GanttOccurrence<TimelineBar>): void [projects/caelundas/caelundas-web/src/hooks/layout/use-timeline-tree/hooks/use-bar-dialog/use-bar-dialog.ts:57]
  └─> describeBar(bar: TimelineBar | undefined): OpenedBar | undefined [projects/caelundas/caelundas-web/src/hooks/layout/use-timeline-tree/hooks/use-bar-dialog/use-bar-dialog.ts:28]
     ↳ What opens when a marker is clicked: the events it holds, titled by their count, or by the name of the one event.
```

**266. `CalendarEventCard`** — depth ≥ 2 · orphan-root

```text
🚀 CalendarEventCard(properties: Readonly<CalendarEventCardProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/events/calendar-event-card/calendar-event-card.tsx:25]
   ↳ Renders an event's hover card: its symbols, English name, when it is, and tags as pills, laid out by the card it sits…
  └─> useCalendarFormat(): UseCalendarFormatResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-format/use-calendar-format.ts:15]
     ↳ Gives the calendar format functions.
```

**267. `EventChip`** — depth ≥ 2 · orphan-root

```text
🚀 EventChip(properties: Readonly<EventChipProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/controls/chip/components/event-chip/event-chip.tsx:36]
   ↳ Draws an event as its glyphs, with a tooltip of its name; a screen reader gets the name and description in full.
  └─> useEventLabel(): UseEventLabelResult [projects/caelundas/caelundas-web/src/hooks/events/use-event-label/use-event-label.ts:16]
     ↳ Gives the event label functions.
```

**268. `getVisibleTimelineRows`** — depth ≥ 2 · orphan-root

```text
🚀 getVisibleTimelineRows(…): ReadonlySet<string> | null [projects/caelundas/caelundas-web/src/hooks/skyfield/use-timeline-window/use-timeline-window.ts:27]
   ↳ Ids of rows on screen plus a few beyond each edge; `null` until laid out, when every row counts as visible.
  └─> map(…)(row: TimelineRowBox): number [projects/caelundas/caelundas-web/src/hooks/skyfield/use-timeline-window/use-timeline-window.ts:36]
```

**269. `isSameRowSet`** — depth 2 · orphan-root

```text
🚀 isSameRowSet(left: null | ReadonlySet<string>, right: null | ReadonlySet<string>): boolean [projects/caelundas/caelundas-web/src/hooks/skyfield/use-timeline-window/use-timeline-window.ts:57]
   ↳ Whether two sets of visible rows hold the same ids, so a scroll that reveals no new row draws nothing again.
  └─> every(…)(id: string): boolean [projects/caelundas/caelundas-web/src/hooks/skyfield/use-timeline-window/use-timeline-window.ts:65]
```

**270. `windowTimelineBars`** — depth 2 · orphan-root

```text
🚀 windowTimelineBars(…): GanttEvent<TimelineBar>[] [projects/caelundas/caelundas-web/src/hooks/skyfield/use-timeline-window/use-timeline-window.ts:71]
   ↳ Bars of the visible rows only, or every bar while all rows count as visible.
  └─> filter(…)(bar: GanttEvent<TimelineBar>): boolean [projects/caelundas/caelundas-web/src/hooks/skyfield/use-timeline-window/use-timeline-window.ts:79]
```

**271. `toUngroupedRows`** — depth ≥ 2 · orphan-root

```text
🚀 toUngroupedRows(events: readonly CalendarEventRecord[]): TimelineRows [projects/caelundas/caelundas-web/src/hooks/layout/use-timeline/hooks/use-ungrouped-rows/use-ungrouped-rows.ts:28]
   ↳ Every event on the one row an ungrouped timeline has.
  └─> toGanttEvent(…): GanttEvent<TimelineBar> [projects/caelundas/caelundas-web/src/hooks/layout/use-timeline/hooks/use-ungrouped-rows/use-ungrouped-rows.ts:58]
     ↳ One event drawn in one row: read-only, colored as the data colors it, and carrying its record for the bar to render.
```

**272. `TimelineNavigation`** — depth ≥ 2 · orphan-root

```text
🚀 TimelineNavigation(properties: Readonly<TimelineNavigationProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/timeline/components/timeline-navigation/timeline-navigation.tsx:24]
   ↳ Reports the timeline's own navigation, which only a child of the Gantt can read, to the toolbar above it, and draws…
  └─> useLayoutEffect(…)(): void [projects/caelundas/caelundas-web/src/components/layouts/timeline/components/timeline-navigation/timeline-navigation.tsx:40]
```

**273. `toGroupSort`** — depth 2 · orphan-root

```text
🚀 toGroupSort(…): CellGroupOrdering [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/use-calendar-groups.ts:295]
   ↳ What a sort asks of a cell's groups: whether the API ordered the events, and the sorts that measure a group.
  └─> some(…)(level: GroupSort): boolean [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/use-calendar-groups.ts:313]
```

**274. `CalendarDayLink`** — depth ≥ 2 · orphan-root

```text
🚀 CalendarDayLink(properties: Readonly<CalendarDayLinkProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-day-link/calendar-day-link.tsx:55]
   ↳ A day's heading: a button opening the layout below it, and a menu of the day, week and month on a right click.
  └─> useDayLevels(): UseDayLevelsResult [projects/caelundas/caelundas-web/src/hooks/page/use-day-levels/use-day-levels.ts:12]
     ↳ Gives the day levels functions.
```

**275. `getMonthGrid`** — depth 2 · orphan-root

```text
🚀 getMonthGrid(anchor: Date): MonthGrid [projects/caelundas/caelundas-web/src/hooks/layout/use-month/use-month.ts:155]
   ↳ The weeks a month draws: from the Sunday on or before its first day to the Saturday on or after its last.
  └─> addCalendarDays(day: string, count: number): string [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-days/calendar-days.utilities.ts:25]
     ↳ The calendar day a number of days after a `YYYY-MM-DD` one, or before it for a negative number.
```

**276. `getWeekNumber`** — depth 2 · orphan-root

```text
🚀 getWeekNumber(sunday: string): number [projects/caelundas/caelundas-web/src/hooks/layout/use-month/use-month.ts:182]
   ↳ The ISO number of the week a Sunday begins, the one of its Thursday.
  └─> addCalendarDays(day: string, count: number): string [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-days/calendar-days.utilities.ts:25]
     ↳ The calendar day a number of days after a `YYYY-MM-DD` one, or before it for a negative number.
```

**277. `getSubGroups`** — depth ≥ 2 · orphan-root

```text
🚀 getSubGroups(…): SubGroups [projects/caelundas/caelundas-web/src/hooks/events/use-open-groups/use-open-groups.ts:42]
   ↳ The groups nested in a group: the next level that splits its events by a key; none for the default grouping.
  └─> some(…)(candidate: CalendarEventGroup): boolean [projects/caelundas/caelundas-web/src/hooks/events/use-open-groups/use-open-groups.ts:67]
```

**278. `CalendarGroupList`** — depth ≥ 2 · orphan-root

```text
🚀 CalendarGroupList(properties: Readonly<CalendarGroupListProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-groups/components/calendar-group-list/calendar-group-list.tsx:35]
   ↳ Lists a group's events as outlined pills that fill in and wrap, every one of them.
  └─> useNameTint(): UseNameTintResult [projects/caelundas/caelundas-web/src/hooks/params/use-name-tint/use-name-tint.ts:11]
     ↳ Gives the name tint functions.
```

**279. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-groups/components/calendar-open-groups/calendar-open-groups.tsx:126]
  └─> setToggled(…)(previous: ReadonlySet<string>): Set<string> [projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-groups/components/calendar-open-groups/calendar-open-groups.tsx:127]
```

**280. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(value: unknown): void [projects/caelundas/caelundas-web/src/components/layouts/week/components/calendar-all-day/calendar-all-day-control.tsx:105]
  └─> find(…)(candidate: "expanded" | "contracted" | "grouped"): boolean [projects/caelundas/caelundas-web/src/components/layouts/week/components/calendar-all-day/calendar-all-day-control.tsx:107]
```

**281. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/layouts/week/components/calendar-all-day/calendar-all-day-icons.tsx:143]
  └─> setOpen(…)(previous: ReadonlySet<string>): Set<string> [projects/caelundas/caelundas-web/src/components/layouts/week/components/calendar-all-day/calendar-all-day-icons.tsx:144]
```

**282. `CalendarBlockEvent`** — depth ≥ 2 · orphan-root

```text
🚀 CalendarBlockEvent(properties: Readonly<CalendarBlockEventProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/week/components/calendar-group-block/calendar-block-event.tsx:27]
   ↳ Draws one event as a card at its own start, with its times and its right-click menu.
  └─> useCalendarFormat(): UseCalendarFormatResult [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-format/use-calendar-format.ts:15]
     ↳ Gives the calendar format functions.
```

**283. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(next: AllDayMode): void [projects/caelundas/caelundas-web/src/components/layouts/month/month.tsx:88]
  └─> setBarModes(…)(…): Map<string, "expanded" | "contracted" | "grouped"> [projects/caelundas/caelundas-web/src/components/layouts/month/month.tsx:89]
```

**284. `WeekNavigation`** — depth ≥ 2 · orphan-root

```text
🚀 WeekNavigation(properties: Readonly<WeekNavigationProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/week/week-navigation.tsx:24]
   ↳ Reports the event calendar's own navigation, which only a child of the calendar can read, to the toolbar above it, and…
  └─> useLayoutEffect(…)(): void [projects/caelundas/caelundas-web/src/components/layouts/week/week-navigation.tsx:40]
```

**285. `retry`** — depth ≥ 2 · orphan-root

```text
🚀 retry(): void [projects/caelundas/caelundas-web/src/components/layouts/metrics/components/metric-catalog-provider/metric-catalog-provider.tsx:49]
  └─> setAttempt(…)(count: number): number [projects/caelundas/caelundas-web/src/components/layouts/metrics/components/metric-catalog-provider/metric-catalog-provider.tsx:52]
```

**286. `write`** — depth 2 · orphan-root

```text
🚀 write(change: Readonly<LayoutChange>, replace?: boolean): void [projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/hooks/use-layout-writer/use-layout-writer.ts:18]
  └─> mergeLayoutSearch(change: Readonly<LayoutChange>): (previous: LayoutChange) => LayoutChange [projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/hooks/use-layout-writer/use-layout-writer.ts:33]
     ↳ A navigation's search updater: the link as it was, with a layout change written over it.
```

**287. `handleDateChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleDateChange(date: Date): void [projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/hooks/use-date-filtering/use-date-filtering.ts:35]
  └─> toDateChange(date: Date, zone: string): LayoutChange [projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/hooks/use-date-filtering/use-date-filtering.ts:24]
     ↳ The link change for a new day, read in the data's zone; a new day is a new list, so its pages start over.
```

**288. `handleColorsChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleColorsChange(enabled: boolean): void [projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/hooks/use-displaying/use-displaying.ts:29]
  └─> toColorsChange(enabled: boolean): LayoutChange [projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/hooks/use-displaying/use-displaying.ts:50]
     ↳ The link change for the colors: on is the default, so it leaves the key out.
```

**289. `handleSymbolsChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleSymbolsChange(symbols: CalendarSymbols): void [projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/hooks/use-displaying/use-displaying.ts:32]
  └─> toSymbolsChange(symbols: CalendarSymbols): LayoutChange [projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/hooks/use-displaying/use-displaying.ts:57]
     ↳ The link change for the symbols: the icons stand for none.
```

**290. `handleCompareChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleCompareChange(enabled: boolean): void [projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/hooks/use-layout/use-layout.ts:26]
  └─> toCompareChange(enabled: boolean): LayoutChange [projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/hooks/use-layout/use-layout.ts:50]
     ↳ The link change for the comparison: on is written, off leaves it out.
```

**291. `handleDayOpen`** — depth ≥ 2 · orphan-root

```text
🚀 handleDayOpen(layout: DayLevel, day: string): void [projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/hooks/use-layout/use-layout.ts:30]
  └─> toDayOpenChange(layout: LayoutName, day: string): LayoutChange [projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/hooks/use-layout/use-layout.ts:57]
     ↳ The link change for opening the layout below a day: its day, with the range's end and pages left behind.
```

**292. `handleLayoutChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleLayoutChange(…): void [projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/hooks/use-layout/use-layout.ts:33]
  └─> toLayoutChange(layout: LayoutName): LayoutChange [projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/hooks/use-layout/use-layout.ts:70]
     ↳ The link change for a layout: the range's end stays behind with it.
```

**293. `handleScaleChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleScaleChange(scale: "month" | "week" | "day" | "year"): void [projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/hooks/use-layout/use-layout.ts:39]
  └─> toScaleChange(scale: TimelineScale): LayoutChange [projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/hooks/use-layout/use-layout.ts:82]
     ↳ The link change for the timeline's scale.
```

**294. `listShown`** — depth ≥ 2 · orphan-root

```text
🚀 listShown(…): Set<string> [projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls.ts:24]
  └─> listShownFigures(…): Set<string> [projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls.ts:82]
     ↳ The names of the constellations a choice of figures draws.
```

**295. `toResetChange`** — depth 2 · orphan-root

```text
🚀 toResetChange(): SkySearchChange [projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls.ts:196]
   ↳ The change the Default button makes: every key the menu sets, removed.
  └─> map(…)(key: keyof SkyfieldParameters): [keyof SkyfieldParameters, undefined] [projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls.ts:197]
```

**296. `toSkyParameterChange`** — depth 2 · orphan-root

```text
🚀 toSkyParameterChange(key: SkyParameterKey, value: number | string): SkySearchChange [projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls.ts:204]
   ↳ The change that writes one setting, or removes it when it is set back to its default, so a link names only what differs.
  └─> isDefault(key: SkyParameterKey, value: number | string): boolean [projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls.ts:56]
     ↳ Whether a value is its key's default, a color in any case.
```

**297. `applyDisplayLeaf`** — depth ≥ 2 · orphan-root

```text
🚀 applyDisplayLeaf(leaf: string, context: Parameters<typeof writeDisplayLeaf>[2]): void [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/use-calendar-display-menu.ts:39]
  └─> writeDisplayLeaf(…): void [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/use-calendar-display-menu.ts:180]
     ↳ Writes a choice to the link: a switch flips, and one of several is set, so clearing the one set changes nothing.
```

**298. `findToggledLeaf`** — depth 2 · orphan-root

```text
🚀 findToggledLeaf(previous: readonly string[], next: readonly string[]): string | undefined [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/use-calendar-display-menu.ts:153]
   ↳ The one choice a click added to or took from what was ticked.
  └─> filter(…)(leaf: string): boolean [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/use-calendar-display-menu.ts:158]
```

**299. `constellations`** — depth ≥ 2 · orphan-root

```text
🚀 constellations(): void [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/use-calendar-display-menu.ts:212]
  └─> find(…)(…): boolean [projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/use-calendar-display-menu.ts:214]
```

**300. `handleValueChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleValueChange(next: string[]): void [projects/caelundas/caelundas-web/src/components/page/calendar-display-menu/calendar-display-menu.tsx:71]
  └─> applyLeaf(leaf: string): void [projects/caelundas/caelundas-web/src/components/page/calendar-display-menu/calendar-display-menu.tsx:64]
```

**301. `handleExpandedChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleExpandedChange(next: string[]): void [projects/caelundas/caelundas-web/src/hooks/query-strip/use-layout-strip/use-layout-strip.ts:63]
  └─> toForcedBranches(layout: LayoutName): string[] [projects/caelundas/caelundas-web/src/hooks/query-strip/use-layout-strip/use-layout-strip.ts:135]
     ↳ The branches that stay open whatever is closed: the timeline while it is the layout.
```

**302. `handleFoldChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleFoldChange(next: string | undefined): void [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-folding/use-folding.ts:28]
  └─> toFoldChange(fold: string | undefined): Partial<QueryParameters> [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-folding/use-folding.ts:39]
     ↳ The link change for the folded strips: none folded leaves the key out.
```

**303. `describeAlsoUnder`** — depth ≥ 2 · orphan-root

```text
🚀 describeAlsoUnder(item: FilterOption): AlsoUnder | undefined [projects/caelundas/caelundas-web/src/hooks/controls/use-filter-tag-editor/use-filter-tag-editor.ts:24]
   ↳ A short "also Benefic" and a title of full paths for a tag under several parents; none otherwise.
  └─> map(…)(path: string): string [projects/caelundas/caelundas-web/src/hooks/controls/use-filter-tag-editor/use-filter-tag-editor.ts:32]
```

**304. `handleChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleChange(next: string[]): void [projects/caelundas/caelundas-web/src/components/controls/filter-tag-editor/filter-tag-editor.tsx:69]
  └─> map(…)(item: string): string [projects/caelundas/caelundas-web/src/components/controls/filter-tag-editor/filter-tag-editor.tsx:73]
```

**305. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(event: React.ChangeEvent<HTMLInputElement, HTMLInputElement>): void [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/filter-date-range-editor/filter-date-range-editor.tsx:76]
  └─> handleChange(index: 0 | 1, day: string): void [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/filter-date-range-editor/filter-date-range-editor.tsx:42]
```

**306. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(event: React.ChangeEvent<HTMLInputElement, HTMLInputElement>): void [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/filter-date-range-editor/filter-date-range-editor.tsx:88]
  └─> handleChange(index: 0 | 1, day: string): void [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/filter-date-range-editor/filter-date-range-editor.tsx:42]
```

**307. `isSameEventFilter`** — depth 2 · orphan-root

```text
🚀 isSameEventFilter(…): boolean [projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-filter-tree/use-event-filter-tree.ts:52]
   ↳ Whether two filter trees hold the same content in any key order: a link is parsed into new objects on every navigation.
  └─> normalizeEventFilter(group: LooseEventFilterGroup): EventFilterQuery [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.utilities.ts:10]
     ↳ Rebuilds a filter tree with keys in one fixed order and no unset `negated`, so equal trees write equal JSON.
```

**308. `handleTreeViewSelect`** — depth ≥ 2 · orphan-root

```text
🚀 handleTreeViewSelect(next: EventFilterQuery): void [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-filtering/use-filtering.ts:65]
  └─> handleFilterChange(next: EventFilterQuery): void [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-filtering/use-filtering.ts:46]
```

**309. `search`** — depth ≥ 2 · orphan-root

```text
🚀 search(…): QueryParameters [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-selecting/use-selecting.ts:50]
  └─> toColumnsSearch(…): QueryParameters [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-selecting/use-selecting.ts:69]
     ↳ The link after a column change: a column no longer shown keeps no sort, and the first page returns.
```

**310. `handleMetricsChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleMetricsChange(next: readonly string[] | undefined): void [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-selecting/use-selecting.ts:54]
  └─> toMetricsChange(metrics: readonly string[] | undefined): Partial<QueryParameters> [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-selecting/use-selecting.ts:94]
     ↳ The link change for the metrics: none are the layout's defaults, so an empty list is dropped.
```

**311. `StripFoldButton`** — depth ≥ 2 · orphan-root

```text
🚀 StripFoldButton(properties: Readonly<StripFoldButtonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-strip-base/components/strip-fold-button/strip-fold-button.tsx:32]
   ↳ Renders the second button of a folded strip, counting the facets folded away, which unfolds the strip when pressed.
  └─> useQueryStripBase(): UseQueryStripBaseResult [projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip-base/use-query-strip-base.ts:16]
     ↳ Gives how the query strips fold: each strip's fold, the count text, whether a strip is attached and the fold it draws.
```

**312. `findRuleOperator`** — depth ≥ 2 · orphan-root

```text
🚀 findRuleOperator(…): FilterOperator | undefined [projects/caelundas/caelundas-web/src/hooks/controls/use-filter-field-chip/use-filter-field-chip.ts:68]
   ↳ The operator a rule holds, among those its field offers; none for a field the schema lacks.
  └─> find(…)(candidate: FilterOperator): boolean [projects/caelundas/caelundas-web/src/hooks/controls/use-filter-field-chip/use-filter-field-chip.ts:75]
```

**313. `moveRuleField`** — depth 2 · orphan-root

```text
🚀 moveRuleField(…): EventFilterQuery [projects/caelundas/caelundas-web/src/hooks/controls/use-filter-field-chip/use-filter-field-chip.ts:98]
   ↳ Moves a rule to another field with that field's operator and no values; no field is filtered twice.
  └─> listRules(nodes: readonly EventFilterNode[]): EventFilterRule[] [projects/caelundas/caelundas-web/src/hooks/controls/use-filter-field-chip/use-filter-field-chip.ts:81]
     ↳ Every rule of a tree, nested ones included.
```

**314. `createFacetMenu`** — depth ≥ 2 · orphan-root

```text
🚀 createFacetMenu(…): FacetMenu [projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip-facet/use-query-strip-facet.ts:24]
  └─> toFacetMenu(…): FacetMenu [projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip-facet/use-query-strip-facet.ts:44]
     ↳ The menu of a one-row chip: the whole list, its row picked, the newly picked row handed on.
```

**315. `createTagsMenu`** — depth ≥ 2 · orphan-root

```text
🚀 createTagsMenu(…): FacetMenu [projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip-facet/use-query-strip-facet.ts:28]
  └─> toTagsMenu(…): FacetMenu [projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip-facet/use-query-strip-facet.ts:76]
     ↳ The menu of a several-tag chip: the whole list, its tags ticked, a box press handed on.
```

**316. `onValueChange`** — depth ≥ 2 · orphan-root

```text
🚀 onValueChange(next: string[]): void [projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip-facet/use-query-strip-facet.ts:58]
  └─> find(…)(value: string): boolean [projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip-facet/use-query-strip-facet.ts:60]
```

**317. `onPick`** — depth ≥ 2 · orphan-root

```text
🚀 onPick(picked: string): void [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/filter-facet-buttons/filter-field-button.tsx:61]
  └─> find(…)(candidate: EventFilterField): boolean [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/filter-facet-buttons/filter-field-button.tsx:62]
```

**318. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/filter-facet-buttons/filter-facet-buttons.tsx:128]
  └─> focus(segment: "menu" | "operator" | "value"): void [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/filter-facet-buttons/filter-facet-buttons.tsx:78]
```

**319. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/filter-facet-buttons/filter-facet-buttons.tsx:135]
  └─> focus(segment: "menu" | "operator" | "value"): void [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/filter-facet-buttons/filter-facet-buttons.tsx:78]
```

**320. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/filter-facet-buttons/filter-facet-buttons.tsx:146]
  └─> focus(segment: "menu" | "operator" | "value"): void [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/filter-facet-buttons/filter-facet-buttons.tsx:78]
```

**321. `listPickedGroups`** — depth 2 · orphan-root

```text
🚀 listPickedGroups(state: Pick<TableGroupsState, "groupIds" | "picked">): PickedGroup[] [projects/caelundas/caelundas-web/src/hooks/controls/use-picked-group-chips/use-picked-group-chips.ts:30]
   ↳ The groups opened by name that the layout still holds, in the order they were opened.
  └─> filter(…)(group: PickedGroup): boolean [projects/caelundas/caelundas-web/src/hooks/controls/use-picked-group-chips/use-picked-group-chips.ts:33]
```

**322. `GroupBaseButton`** — depth 2 · orphan-root

```text
🚀 GroupBaseButton(properties: Readonly<GroupBaseButtonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/group-base-button/group-base-button.tsx:32]
   ↳ Opens the grouping tree.
  └─> useGroupStripItems(): UseGroupStripItemsResult [projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-items/use-group-strip-items.ts:29]
     ↳ Gives the leaves the Group menu strings together into its rows, and reads what its rows hold.
```

**323. `onPick`** — depth ≥ 2 · orphan-root

```text
🚀 onPick(next: string[]): void [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/group-facet-buttons/group-facet-buttons.tsx:96]
  └─> filter(…)(id: string): boolean [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/group-facet-buttons/group-facet-buttons.tsx:98]
```

**324. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/group-facet-buttons/group-facet-buttons.tsx:165]
  └─> filter(…)(_other: GroupRun, at: number): boolean [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/group-facet-buttons/group-facet-buttons.tsx:167]
```

**325. `handlePageChange`** — depth ≥ 2 · orphan-root

```text
🚀 handlePageChange(next: number): void [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-paging/use-paging.ts:31]
  └─> toPageChange(page: number): Partial<QueryParameters> [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-paging/use-paging.ts:53]
     ↳ The link change for a page: the first is the default, so the link leaves it out.
```

**326. `handlePageSizeChange`** — depth ≥ 2 · orphan-root

```text
🚀 handlePageSizeChange(next: number): void [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-paging/use-paging.ts:37]
  └─> toPageSizeChange(size: number): Partial<QueryParameters> [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-paging/use-paging.ts:60]
     ↳ The link change for a page size: a new size starts over at the first page.
```

**327. `PageMenu`** — depth ≥ 2 · orphan-root

```text
🚀 PageMenu(properties: Readonly<PageMenuProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/querying/query-bar/components/page-strip/components/page-menu/page-menu.tsx:24]
   ↳ Renders what the Page button opens: the page sizes, then a button per page with the rows it covers.
  └─> usePageStrip(): UsePageStripResult [projects/caelundas/caelundas-web/src/hooks/query-strip/use-page-strip/use-page-strip.ts:9]
     ↳ Gives the page strip's range texts: the rows a page covers, and the rows the page shows.
```

**328. `handleRemove`** — depth ≥ 2 · orphan-root

```text
🚀 handleRemove(index: number): void [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-metric-select-strip/use-metric-select-strip.ts:46]
  └─> filter(…)(_entry: string, at: number): boolean [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-metric-select-strip/use-metric-select-strip.ts:47]
```

**329. `handleColumnReplace`** — depth ≥ 2 · orphan-root

```text
🚀 handleColumnReplace(currentId: string, picked: string): void [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-select-strip/use-select-strip.ts:52]
  └─> map(…)(id: string): string [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-select-strip/use-select-strip.ts:54]
```

**330. `handleSortChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleSortChange(next: readonly GroupSort[] | undefined): void [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-sorting/use-sorting.ts:32]
  └─> toSortChange(sort: readonly GroupSort[] | undefined): Partial<QueryParameters> [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-sorting/use-sorting.ts:47]
     ↳ The link change for a sort: none is the default, and the first page returns.
```

**331. `pathSort`** — depth 2 · orphan-root

```text
🚀 pathSort(sort: GroupSort, fields: readonly EventGroupField[]): string | undefined [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-labels/use-sort-labels.ts:175]
   ↳ The whole name of a tag sort, for its tooltip: its root, then the tag; none for any other sort or a root's own.
  └─> find(…)(candidate: GroupNodeOption): boolean [projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-labels/use-sort-labels.ts:180]
```

**332. `handleViewSelect`** — depth ≥ 2 · orphan-root

```text
🚀 handleViewSelect(selection: ViewSelection): void [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-viewing/use-viewing.ts:27]
  └─> toViewChange({ filter, group, sort, }: Readonly<ViewSelection>): Partial<QueryParameters> [projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-viewing/use-viewing.ts:41]
     ↳ The link change for a view: its filter, group and sort, from the first page.
```

**333. `handleValueChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleValueChange([picked]: readonly string[]): boolean [projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:72]
  └─> getViewSelection(views: readonly ViewMatch[], id: string | undefined): undefined | ViewSelection [projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:191]
     ↳ What a view writes to the link, or nothing for a view the data lacks.
```

**334. `report`** — depth ≥ 2 · orphan-root

```text
🚀 report(more: CalendarEventRecord[]): void [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-display/hooks/use-calendar-pages/use-calendar-pages.ts:51]
  └─> setFollowed(…)(…): { events: CalendarEventRecord[]; following: FollowingPages; } [projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-display/hooks/use-calendar-pages/use-calendar-pages.ts:52]
```

</details>

### Breadth

| Callable              | Breadth | Calls directly                                                                                                                                           | Location                                                                                                   |
| --------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `useSkyfield`         | 8       | `useConstellationName`, `useSkyfieldOverrides`, `useWindowSize`, `useSyncExternalStore(…)`, `useMemo(…)`, `useEffect(…)`, `useEffect(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/use-skyfield.ts:40`                      |
| `readQueryParameters` | 8       | `normalizeEventFilter`, `toFoldSearch`, `parseFoldedStrips`, `parseGrouping`, `parsePositiveInteger`, `parseColumns`, `parseMetrics`, `parseSorts`       | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/query-params-read.utilities.ts:26` |
| `useMetricLayout`     | 8       | `useMetricHelpers`, `useMemo(…)`, `useMetrics`, `useMemo(…)`, `useMemo(…)`, `useMetricExpansion`, `useMetricGroupRows`, `useEffect(…)`                   | `projects/caelundas/caelundas-web/src/hooks/layout/use-metric-layout/use-metric-layout.ts:20`              |

<details>
<summary>741 more callables</summary>

| Callable                        | Breadth | Calls directly                                                                                                                                     | Location                                                                                                                                                           |
| ------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Table`                         | 8       | `useTableGroupRow`, `useTableSticky`, `useTable`, `useMemo(…)`, `useTableRows`, `useMemo(…)`, `useLayoutEffect(…)`, `useEffect(…)`                 | `projects/caelundas/caelundas-web/src/components/layouts/table/table.tsx:76`                                                                                       |
| `useTimelineGroups`             | 8       | `useTableGroupsState`, `useTableGroups`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)`, `map(…)`, `useMemo(…)`, `useEffect(…)`                          | `projects/caelundas/caelundas-web/src/hooks/layout/use-timeline-tree/hooks/use-timeline-groups/use-timeline-groups.ts:30`                                          |
| `Timeline`                      | 8       | `useTimelineLanes`, `useTimeline`, `useBarDialog`, `useMemo(…)`, `useTimelineGroups`, `useMemo(…)`, `useVisibleBars`, `useTimelineTree`            | `projects/caelundas/caelundas-web/src/components/layouts/timeline/timeline.tsx:91`                                                                                 |
| `useGroupStripRuns`             | 8       | `useEventGroupTags`, `useGroupStrip`, `useChipMenu`, `usePickedGroupChips`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-runs/use-group-strip-runs.ts:25`                                                           |
| `GroupFacetButtons`             | 8       | `useQueryStripFacet`, `useEventGroupFields`, `useGroupStripItems`, `useGroupStripReplace`, `useGroupStripRuns`, `map(…)`, `toMenu`, `map(…)`       | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/group-facet-buttons/group-facet-buttons.tsx:56`              |
| `useViewStrip`                  | 8       | `resolveViews`, `useFiltering`, `useSorting`, `useGrouping`, `useViewing`, `findActiveViewId`, `toLinkedSelection`, `deriveViewStrip`              | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:46`                                                                       |
| `useQueryParameters`            | 8       | `useUnofferedRewrite`, `useFiltering`, `useFolding`, `useGrouping`, `usePaging`, `useSelecting`, `useSorting`, `useViewing`                        | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/use-query-parameters.ts:22`                                                                |
| `createEventGroupFields`        | 7       | `describeRoot`, `createRootIcon`, `map(…)`, `listGroupNodes`, `createTagOptions`, `listOfferedValues`, `map(…)`                                    | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.utilities.ts:34`        |
| `loadCalendar`                  | 7       | `resolveDays`, `readBasics`, `toEventFilterInput`, `resolveGrouping`, `readEvents`, `toQueries`, `describeLoadedEmptiness`                         | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-loader/calendar-loader.utilities.ts:105`                             |
| `readEvents`                    | 7       | `toDays`, `findEventPage`, `toGroupQuery`, `readCached(…)`, `readCached`, `isMetricLayout`, `readUntilShown`                                       | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-loader/calendar-loader.utilities.ts:262`                             |
| `useTableRows`                  | 7       | `useRowBuilders`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)`, `useEffect(…)`                                             | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-grouping/hooks/use-table-rows/use-table-rows.ts:28`                              |
| `togglePick`                    | 7       | `scopeFilter`, `findTarget`, `isPickOn`, `nextValue`, `createRuleId`, `replaceRule`, `isRemoved`                                                   | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter-rules/use-event-query-filter-rules.ts:176`                                         |
| `summarizeTags`                 | 7       | `pickShortestRows`, `map(…)`, `includeRoot`, `findCommonPath`, `find(…)`, `find(…)`, `labelRows`                                                   | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-group-tags/use-event-group-tags.ts:277`                                                          |
| `useEventQueryGroup`            | 7       | `useEventQueryTags`, `useEventQueryMenu`, `useEventGroupFields`, `useEventGroupTags`, `useGroupStripChange`, `useGroupStrip`, `useCallback(…)`     | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-query-group/use-event-query-group.ts:31`                                                         |
| `useSortStrip`                  | 7       | `useSortParts`, `useGroupStrip`, `useSelectStripScope`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`                     | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/use-sort-strip.ts:32`                                                                       |
| `CalendarAllDayIcons`           | 7       | `useAllDay`, `useChip`, `useState(…)`, `useFittingCount`, `map(…)`, `map(…)`, `map(…)`                                                             | `projects/caelundas/caelundas-web/src/components/layouts/week/components/calendar-all-day/calendar-all-day-icons.tsx:40`                                           |
| `CalendarBlockSpans`            | 7       | `useEventOutline`, `useOpenGroups`, `useNameTint`, `useGroupBlock`, `useChip`, `map(…)`, `map(…)`                                                  | `projects/caelundas/caelundas-web/src/components/layouts/week/components/calendar-group-block/calendar-block-spans.tsx:43`                                         |
| `Month`                         | 7       | `useCalendarDays`, `useMonth`, `useMemo(…)`, `useMemo(…)`, `getBarMode`, `setBarMode`, `map(…)`                                                    | `projects/caelundas/caelundas-web/src/components/layouts/month/month.tsx:43`                                                                                       |
| `Week`                          | 7       | `useCalendarGroups`, `useEventsCalendar`, `useMemo(…)`, `useMemo(…)`, `useCalendarClusters`, `useCalendarGridRenderers`, `useLayoutNames`          | `projects/caelundas/caelundas-web/src/components/layouts/week/week.tsx:70`                                                                                         |
| `EventsCalendar`                | 7       | `useCalendarColorings`, `useCalendarDatePicker`, `useCalendarNavigation`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)`, `isMetricLayout`               | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/events-calendar.tsx:147`                                                                 |
| `GroupStrip`                    | 7       | `useGrouping`, `useEventGroupFields`, `useGroupStrip`, `useGroupStripRuns`, `useGroupStripReplace`, `useMemo(…)`, `useMemo(…)`                     | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/group-strip.tsx:45`                                                     |
| `SortStrip`                     | 7       | `useMetricCatalog`, `useSortStrip`, `useSortLabels`, `useSorting`, `useSelecting`, `useMemo(…)`, `map(…)`                                          | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/sort-strip/sort-strip.tsx:34`                                                       |
| `IndexPage`                     | 7       | `useIndexParts`, `useCalendarPages`, `useLayoutParameters`, `useQueryParameters`, `useMemo(…)`, `useMemo(…)`, `parseAllDayMode`                    | `projects/caelundas/caelundas-web/src/routes/index.tsx:130`                                                                                                        |
| `readStroke`                    | 6       | `isHexadecimalColor`, `isFiniteNumber`, `normalizeHexadecimalColor`, `clampNumber`, `map(…)`, `filter(…)`                                          | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:183`                                      |
| `findEventPage`                 | 6       | `getKeptPage`, `queryApi`, `withDateRule`, `keepPage`, `forgetFailedPage`, `toEventRecord`                                                         | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/events-api/events-api.utilities.ts:77`                                        |
| `useCalendarColorSchemes`       | 6       | `usePaintValues`, `usePaintTags`, `usePaintRoots`, `useCalendarColors`, `useTagOption`, `useCallback(…)`                                           | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-color-schemes/use-calendar-color-schemes.ts:27`                                                  |
| `useMetrics`                    | 6       | `useCalendarDays`, `useEventsApi`, `withDateRule`, `toEventFilterInput`, `toEventGroupingInput`, `useEffect(…)`                                    | `projects/caelundas/caelundas-web/src/hooks/layout/use-metric-layout/hooks/use-metrics/use-metrics.ts:31`                                                          |
| `splitParent`                   | 6       | `scopeLevel`, `collectGroups`, `listLevelKeys`, `formatDerivedKey`, `describeGroup`, `toGroupNodes`                                                | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.utilities.ts:314`          |
| `labelRows`                     | 6       | `splitRows`, `listLeafIds`, `findCommonPath`, `find(…)`, `countTags`, `pluralize`                                                                  | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-group-tags/use-event-group-tags.ts:95`                                                           |
| `QueryMenuOptionSubmenu`        | 6       | `useMenuClick`, `useQueryMenuOptionSubmenu`, `filter(…)`, `flatMap(…)`, `flatMap(…)`, `map(…)`                                                     | `projects/caelundas/caelundas-web/src/components/events/event-query-menu/components/query-menu-option-submenu/query-menu-option-submenu.tsx:37`                    |
| `useCalendarClusters`           | 6       | `useClusterParts`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)`, `useCallback(…)`                                                        | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-grid-renderers/hooks/use-calendar-clusters/use-calendar-clusters.ts:24`                          |
| `CalendarAllDay`                | 6       | `useCalendarDays`, `useCalendarGroups`, `useAllDay`, `useMemo(…)`, `map(…)`, `map(…)`                                                              | `projects/caelundas/caelundas-web/src/components/layouts/week/components/calendar-all-day/calendar-all-day.tsx:41`                                                 |
| `useCalendarGridRenderers`      | 6       | `useCalendarDays`, `useCalendarFormat`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`                                     | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-grid-renderers/use-calendar-grid-renderers.ts:25`                                                |
| `FilterStrip`                   | 6       | `useFiltering`, `useSelecting`, `useEventFilterFields`, `useFilterStrip`, `useSelectStripScope`, `useMemo(…)`                                      | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/filter-strip.tsx:52`                                                   |
| `useGroupStripReplace`          | 6       | `useEventGroupFields`, `useGroupStripChange`, `useGroupStrip`, `useGroupStripItems`, `useCallback(…)`, `useCallback(…)`                            | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-replace/use-group-strip-replace.ts:23`                                                     |
| `useMetricSelectStrip`          | 6       | `useMetricValues`, `useMetricCatalog`, `useChipMenu`, `useSelecting`, `map(…)`, `toMetricValue`                                                    | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-metric-select-strip/use-metric-select-strip.ts:19`                               |
| `useSelectStrip`                | 6       | `useSelectParts`, `useSelecting`, `useMemo(…)`, `useCallback(…)`, `useMemo(…)`, `map(…)`                                                           | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-select-strip/use-select-strip.ts:29`                                             |
| `loader`                        | 6       | `getCalendarReloadKey`, `validateCalendarSearch`, `loadCalendar`, `getFirstPosition`, `dropUnofferedTags`, `createEventGroupFields`                | `projects/caelundas/caelundas-web/src/routes/index.tsx:68`                                                                                                         |
| `readSkyfieldOverrides`         | 5       | `normalizeHexadecimalColor`, `readNumber`, `readConstellationNames`, `readStrokes`, `clampNumber`                                                  | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:30`                                       |
| `readLayoutParameters`          | 5       | `parseLayoutName`, `toAllDaySearch`, `parseAllDayMode`, `parseTimelineScale`, `parseCalendarSymbols`                                               | `projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/use-layout-parameters.utilities.ts:17`                                                    |
| `SkeletonColumns`               | 5       | `listKeys`, `map(…)`, `map(…)`, `map(…)`, `map(…)`                                                                                                 | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/components/skeleton-columns/skeleton-columns.tsx:25`        |
| `Charts`                        | 5       | `useChartParts`, `useMetricCatalog`, `useMemo(…)`, `useMetricLayout`, `useMemo(…)`                                                                 | `projects/caelundas/caelundas-web/src/components/layouts/charts/charts.tsx:28`                                                                                     |
| `useRowBuilders`                | 5       | `useCalendarDays`, `useTableGroupsState`, `useTableGroups`, `useTable`, `useEventGroupTree`                                                        | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-grouping/hooks/use-row-builders/use-row-builders.ts:14`                          |
| `TableColumnHeads`              | 5       | `useTable`, `useTableColumnHeads`, `map(…)`, `filter(…)`, `map(…)`                                                                                 | `projects/caelundas/caelundas-web/src/components/layouts/table/components/table-column-heads/table-column-heads.tsx:29`                                            |
| `listBranchRelations`           | 5       | `listOffered`, `listValues(…)`, `listValues`, `listValues(…)`, `listValues(…)`                                                                     | `projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/hooks/use-query-cascader-parent/use-query-cascader-parent.ts:141`                    |
| `QueryCascader`                 | 5       | `useScrollExpandedToTop`, `useQueryCascader`, `useQueryCascaderKeys`, `useQueryCascaderPress`, `useState(…)`                                       | `projects/caelundas/caelundas-web/src/components/controls/query-cascader/query-cascader.tsx:91`                                                                    |
| `useEventQuerySort`             | 5       | `useEventQueryTags`, `useEventQueryMenu`, `useCalendarFormat`, `useSortStrip`, `useCallback(…)`                                                    | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-event-query-sort/use-event-query-sort.ts:29`                                                           |
| `useTimeline`                   | 5       | `useUngroupedRows`, `useTableGroupRow`, `useEventLabel`, `useEventGroupTree`, `useCallback(…)`                                                     | `projects/caelundas/caelundas-web/src/hooks/layout/use-timeline/use-timeline.ts:43`                                                                                |
| `useCallback(…)`                | 5       | `buildEventGroups`, `createEventGroupFields`, `toPending`, `placeGroupRows`, `toLeafBars`                                                          | `projects/caelundas/caelundas-web/src/hooks/layout/use-timeline/use-timeline.ts:54`                                                                                |
| `useClusterParts`               | 5       | `useCalendarGroups`, `useWeekEdges`, `useGroupBlock`, `useWeekEvents`, `useClusterEvents`                                                          | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-grid-renderers/hooks/use-calendar-clusters/hooks/use-cluster-parts/use-cluster-parts.ts:14`      |
| `useOverflowRows`               | 5       | `useTable`, `useEventRowHeight`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`                                                              | `projects/caelundas/caelundas-web/src/hooks/events/use-overflow-rows/use-overflow-rows.ts:17`                                                                      |
| `useLayoutStrip`                | 5       | `useLayoutParameters`, `useCalendarDisplayMenu`, `createLayoutItems`, `useMemo(…)`, `useMemo(…)`                                                   | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-layout-strip/use-layout-strip.ts:36`                                                                   |
| `toTagField`                    | 5       | `isNumericFacet`, `describeRoot`, `createRootIcon`, `createTagOptions`, `listOfferedValues`                                                        | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-filter-fields/use-event-filter-fields.ts:177`                                                   |
| `useFilterCascader`             | 5       | `useEventFilterFields`, `useGroupStrip`, `useGroupStripItems`, `useCallback(…)`, `useCallback(…)`                                                  | `projects/caelundas/caelundas-web/src/hooks/cascader/use-filter-cascader/use-filter-cascader.ts:39`                                                                |
| `FilterTagEditor`               | 5       | `useFilterCascader`, `useQueryCascader`, `useGroupStripItems`, `filter(…)`, `map(…)`                                                               | `projects/caelundas/caelundas-web/src/components/controls/filter-tag-editor/filter-tag-editor.tsx:25`                                                              |
| `markStripLines`                | 5       | `getItems`, `setFlags`, `map(…)`, `map(…)`, `getLineFlags`                                                                                         | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-folding/hooks/use-strip-lines/use-strip-lines.ts:99`                             |
| `FilterCascader`                | 5       | `useQueryCascader`, `useGroupStripItems`, `useFilterCascader`, `useMemo(…)`, `useMemo(…)`                                                          | `projects/caelundas/caelundas-web/src/components/controls/query-cascader/components/filter-cascader/filter-cascader.tsx:40`                                        |
| `moveRuleField`                 | 5       | `listRules`, `find(…)`, `filter(…)`, `rewriteRules`, `map(…)`                                                                                      | `projects/caelundas/caelundas-web/src/hooks/controls/use-filter-field-chip/use-filter-field-chip.ts:98`                                                            |
| `FilterFieldButton`             | 5       | `useFilterFieldChip`, `useQueryStripFacet`, `useMemo(…)`, `useMemo(…)`, `map(…)`                                                                   | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/filter-facet-buttons/filter-field-button.tsx:39`            |
| `dropUnofferedTags`             | 5       | `cleanFilter`, `listUnoffered`, `cleanGrouping`, `cleanColumns`, `cleanSorts`                                                                      | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/query-params-flags.utilities.ts:101`                                                       |
| `getLayoutDays`                 | 4       | `joinSpans`, `getTimelineDays`, `getVisibleDays`, `shiftDays`                                                                                      | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-days/calendar-days.utilities.ts:37`                                  |
| `toEventSelectInput`            | 4       | `getSelectedColumnIds`, `map(…)`, `filter(…)`, `filter(…)`                                                                                         | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/select-strip/select-strip-scope.utilities.ts:24`                                    |
| `toQueries`                     | 4       | `toDays`, `toQueriedGrouping`, `toQueriedSort`, `toQueriedSelect`                                                                                  | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-loader/calendar-loader.utilities.ts:453`                             |
| `SkeletonChartCard`             | 4       | `map(…)`, `map(…)`, `map(…)`, `map(…)`                                                                                                             | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/components/skeleton-chart-card/skeleton-chart-card.tsx:22`  |
| `DatePickerPanel`               | 4       | `useCalendarDays`, `useCalendarDatePicker`, `useState(…)`, `useState(…)`                                                                           | `projects/caelundas/caelundas-web/src/components/page/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:41`                                  |
| `useCalendarColorings`          | 4       | `useTableGroupRow`, `useCalendarColors`, `useEventsCalendar`, `useCalendarColorSchemes`                                                            | `projects/caelundas/caelundas-web/src/hooks/calendar/use-events-calendar/hooks/use-calendar-colorings/use-calendar-colorings.ts:13`                                |
| `toTableRows`                   | 4       | `appendEvents`, `toSorted(…)`, `map(…)`, `map(…)`                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:395`                                                                                   |
| `reduceGroupActions`            | 4       | `setLevelsExpanded`, `keepPickedGroups`, `registerTableGroups`, `resetTableGroups`                                                                 | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-groups-state/use-table-groups-state.ts:54`                                                          |
| `useEffect(…)`                  | 4       | `parseMetricsKey`, `rememberMetrics`, `then(…)`, `then(…)`                                                                                         | `projects/caelundas/caelundas-web/src/hooks/layout/use-metric-layout/hooks/use-metrics/use-metrics.ts:61`                                                          |
| `ChartPlot`                     | 4       | `useChartsAxis`, `useCharts`, `some(…)`, `map(…)`                                                                                                  | `projects/caelundas/caelundas-web/src/components/layouts/charts/components/chart-plot/chart-plot.tsx:43`                                                           |
| `Totals`                        | 4       | `useTotals`, `useMetricCatalog`, `useMetricLayout`, `map(…)`                                                                                       | `projects/caelundas/caelundas-web/src/components/layouts/totals/totals.tsx:29`                                                                                     |
| `planStickyRows`                | 4       | `getBoundaries`, `map(…)`, `map(…)`, `map(…)`                                                                                                      | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-sticky/use-table-sticky.ts:160`                                                                     |
| `TableGroupRow`                 | 4       | `useTableGroups`, `useTableGroupRow`, `useMemo(…)`, `map(…)`                                                                                       | `projects/caelundas/caelundas-web/src/components/layouts/table/components/table-group-row/table-group-row.tsx:35`                                                  |
| `clusterRow`                    | 4       | `toSorted(…)`, `collectRun`, `toCluster`, `previewEvents`                                                                                          | `projects/caelundas/caelundas-web/src/hooks/layout/use-timeline-clusters/use-timeline-clusters.ts:39`                                                              |
| `isPickOn`                      | 4       | `findRule`, `scopeFilter`, `toTexts`, `every(…)`                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter-rules/use-event-query-filter-rules.ts:84`                                          |
| `useEventQueryFilter`           | 4       | `useTimingPicks`, `useEventQueryMenu`, `useEventQueryTags`, `useEventQueryFilterRules`                                                             | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter/use-event-query-filter.ts:27`                                                      |
| `useCallback(…)`                | 4       | `resolveEventGrouping`, `placeLevels`, `wantLevels`, `every(…)`                                                                                    | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-change/use-group-strip-change.ts:26`                                                       |
| `useGroupStrip`                 | 4       | `useEventGroupTags`, `useGroupStripItems`, `useCallback(…)`, `useCallback(…)`                                                                      | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/use-group-strip.ts:37`                                                                     |
| `toSortItems`                   | 4       | `createKeyItems`, `filter(…)`, `find(…)`, `prefixTagItem`                                                                                          | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/use-sort-strip.ts:303`                                                                      |
| `EventQueryContent`             | 4       | `useEventQueryFilter`, `useMenuClick`, `useEventQueryGroup`, `useEventQuerySort`                                                                   | `projects/caelundas/caelundas-web/src/components/events/event-query-menu/components/event-query-content/event-query-content.tsx:31`                                |
| `VirtualList`                   | 4       | `useVirtualWindow`, `useMemo(…)`, `useEffect(…)`, `map(…)`                                                                                         | `projects/caelundas/caelundas-web/src/components/events/virtual-list/virtual-list.tsx:49`                                                                          |
| `EventQueryItems`               | 4       | `useEventQueryFilter`, `useMenuClick`, `useEventQueryGroup`, `useEventQuerySort`                                                                   | `projects/caelundas/caelundas-web/src/components/events/event-query-menu/components/event-query-items/event-query-items.tsx:28`                                    |
| `useVisibleBars`                | 4       | `useTimelineWindow`, `useVisibleRows`, `useMemo(…)`, `useEffect(…)`                                                                                | `projects/caelundas/caelundas-web/src/hooks/layout/use-timeline/hooks/use-visible-bars/use-visible-bars.ts:14`                                                     |
| `getEventBlocks`                | 4       | `getMillisecondOfDay`, `createBlock`, `getStartEdge`, `getEndEdge`                                                                                 | `projects/caelundas/caelundas-web/src/hooks/layout/use-week-edges/use-week-edges.ts:55`                                                                            |
| `CalendarGroupList`             | 4       | `useNameTint`, `useCalendarFormat`, `useEventOutline`, `map(…)`                                                                                    | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-groups/components/calendar-group-list/calendar-group-list.tsx:35`    |
| `createDisplayItems`            | 4       | `describeItems`, `map(…)`, `toIcon`, `isMetricLayout`                                                                                              | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/use-calendar-display-menu.ts:49`                                                        |
| `applyGroupRules`               | 4       | `listGroupPicks`, `rewriteNodes`, `createOwnedId`, `isSameValues`                                                                                  | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-search-change/hooks/use-group-rules/use-group-rules.ts:43`                       |
| `toFilterQuery`                 | 4       | `listPickFields`, `some(…)`, `map(…)`, `filter(…)`                                                                                                 | `projects/caelundas/caelundas-web/src/hooks/cascader/use-filter-cascader/use-filter-cascader.ts:191`                                                               |
| `useCallback(…)`                | 4       | `resolveEventGrouping`, `spliceRun`, `map(…)`, `every(…)`                                                                                          | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-replace/use-group-strip-replace.ts:34`                                                     |
| `useCallback(…)`                | 4       | `find(…)`, `map(…)`, `findRunNodes`, `collectRunTags`                                                                                              | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-runs/use-group-strip-runs.ts:49`                                                           |
| `useCallback(…)`                | 4       | `find(…)`, `map(…)`, `findRunNodes`, `collectRunTags`                                                                                              | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-runs/use-group-strip-runs.ts:97`                                                           |
| `PageMenu`                      | 4       | `usePageStrip`, `map(…)`, `map(…)`, `from(…)`                                                                                                      | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/page-strip/components/page-menu/page-menu.tsx:24`                                   |
| `useSelectParts`                | 4       | `useTable`, `useChipMenu`, `useGroupStrip`, `useGroupStripItems`                                                                                   | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-select-strip/hooks/use-select-parts/use-select-parts.ts:13`                      |
| `QueryBar`                      | 4       | `useFolding`, `useQueryStripBase`, `useMemo(…)`, `isMetricLayout`                                                                                  | `projects/caelundas/caelundas-web/src/components/querying/query-bar/query-bar.tsx:48`                                                                              |
| `useCalendarPages`              | 4       | `useMemo(…)`, `useEffect(…)`, `useEffect(…)`, `pickEmptiness`                                                                                      | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-display/hooks/use-calendar-pages/use-calendar-pages.ts:23`                                       |
| `toEventFilterInput`            | 3       | `toRuleInput`, `pushWritten`, `joinInputs`                                                                                                         | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-input.utilities.ts:22`      |
| `useEffect(…)`                  | 3       | `catch(…)`, `then(…)`, `queryApi`                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/use-skyfield.ts:78`                                                                              |
| `toGlyphParts`                  | 3       | `toCharacters`, `readNamedIcon`, `appendSymbol`                                                                                                    | `projects/caelundas/caelundas-web/src/hooks/events/use-calendar-icons/use-calendar-icons.ts:148`                                                                   |
| `describeEmptiness`             | 3       | `hasShown`, `findEventPage`, `toDays`                                                                                                              | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-loader/calendar-loader.utilities.ts:65`                              |
| `readBasics`                    | 3       | `readCached(…)`, `readCached`, `toDays`                                                                                                            | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-loader/calendar-loader.utilities.ts:181`                             |
| `readConstants`                 | 3       | `describeDataset`, `findViews`, `toView`                                                                                                           | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-loader/calendar-loader.utilities.ts:235`                             |
| `resolveGrouping`               | 3       | `createEventGroupFields`, `resolveEventGrouping`, `getDefaultGrouping`                                                                             | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-loader/calendar-loader.utilities.ts:372`                             |
| `SkeletonTimeline`              | 3       | `map(…)`, `map(…)`, `map(…)`                                                                                                                       | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/components/skeleton-timeline/skeleton-timeline.tsx:27`      |
| `CalendarSkeleton`              | 3       | `useCalendarViewport`, `useSkeletonWidth`, `useLayoutNames`                                                                                        | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/calendar-skeleton.tsx:29`                                   |
| `fitScale`                      | 3       | `parseCalendarDate`, `getLayoutDays`, `toUtc`                                                                                                      | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:115`                                                         |
| `getPeriod`                     | 3       | `addCalendarDays`, `toUtc`, `getMonthSpan`                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:221`                                                         |
| `getPickerRange`                | 3       | `toDay`, `getPeriod`, `getLayoutDays`                                                                                                              | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:246`                                                         |
| `listWeekCells`                 | 3       | `getPeriod`, `formatWeekLabel`, `addCalendarDays`                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:323`                                                         |
| `DatePickerModes`               | 3       | `useCalendarDatePicker`, `filter(…)`, `map(…)`                                                                                                     | `projects/caelundas/caelundas-web/src/components/page/calendar-date-picker/components/date-picker-modes/date-picker-modes.tsx:30`                                  |
| `DatePickerPeriods`             | 3       | `useCalendarDatePicker`, `useState(…)`, `map(…)`                                                                                                   | `projects/caelundas/caelundas-web/src/components/page/calendar-date-picker/components/date-picker-periods/date-picker-periods.tsx:31`                              |
| `DatePickerWeeks`               | 3       | `useCalendarDatePicker`, `useState(…)`, `map(…)`                                                                                                   | `projects/caelundas/caelundas-web/src/components/page/calendar-date-picker/components/date-picker-weeks/date-picker-weeks.tsx:28`                                  |
| `useCalendarNavigation`         | 3       | `useCalendarDays`, `useMemo(…)`, `useCallback(…)`                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-navigation/use-calendar-navigation.ts:16`                                                        |
| `paintRoots`                    | 3       | `pickColor`, `buildTagTree`, `paintNode`                                                                                                           | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-color-schemes/hooks/use-paint-roots/use-paint-roots.ts:36`                                       |
| `formatMetricChange`            | 3       | `toChangePercent`, `formatChangePercent`, `formatDelta`                                                                                            | `projects/caelundas/caelundas-web/src/hooks/params/use-metric-values/use-metric-values.ts:44`                                                                      |
| `resolveMetrics`                | 3       | `isMetricLayout`, `filter(…)`, `listChartMetrics`                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/params/use-metric-values/use-metric-values.ts:257`                                                                     |
| `describeMetricGroups`          | 3       | `toSorted(…)`, `map(…)`, `map(…)`                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/params/use-metric-tree/use-metric-tree.ts:111`                                                                         |
| `getCellText`                   | 3       | `getTagCellText`, `formatEventDuration`, `formatCellTime`                                                                                          | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:93`                                                                                    |
| `useMetricExpansion`            | 3       | `useMetricTree`, `useTableGroupsState`, `useEffect(…)`                                                                                             | `projects/caelundas/caelundas-web/src/hooks/layout/use-metric-layout/hooks/use-metric-expansion/use-metric-expansion.ts:23`                                        |
| `buildChartBars`                | 3       | `findWhole`, `readGroupValue`, `toSegments`                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/params/use-charts/use-charts.ts:46`                                                                                    |
| `cycleMetricSort`               | 3       | `findMetricSortDirection`, `map(…)`, `filter(…)`                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/params/use-charts/use-charts.ts:163`                                                                                   |
| `useChartParts`                 | 3       | `useMetricCompact`, `useMetricValues`, `useCharts`                                                                                                 | `projects/caelundas/caelundas-web/src/hooks/params/use-charts/hooks/use-chart-parts/use-chart-parts.ts:12`                                                         |
| `buildChartAxis`                | 3       | `pickDurationUnit`, `pickTickStep`, `from(…)`                                                                                                      | `projects/caelundas/caelundas-web/src/hooks/params/use-charts-axis/use-charts-axis.ts:40`                                                                          |
| `TotalsSubtotal`                | 3       | `useMetricCompact`, `useMetricValues`, `useTotalsSubtotal`                                                                                         | `projects/caelundas/caelundas-web/src/components/layouts/totals/components/totals-subtotal/totals-subtotal.tsx:41`                                                 |
| `buildEventGroups`              | 3       | `describeLevel`, `splitParent`, `promoteGroups`                                                                                                    | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.utilities.ts:32`           |
| `describeLevel`                 | 3       | `nameLevel`, `onlyLevel`, `skipLevel`                                                                                                              | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.utilities.ts:158`          |
| `TableTagCell`                  | 3       | `useTable`, `useChip`, `map(…)`                                                                                                                    | `projects/caelundas/caelundas-web/src/components/layouts/table/components/table-tag-cell/table-tag-cell.tsx:23`                                                    |
| `TableEventRow`                 | 3       | `useTable`, `useEventIndent`, `map(…)`                                                                                                             | `projects/caelundas/caelundas-web/src/components/layouts/table/components/table-event-row/table-event-row.tsx:27`                                                  |
| `useClusterRows`                | 3       | `useEventRowHeight`, `useCallback(…)`, `useCallback(…)`                                                                                            | `projects/caelundas/caelundas-web/src/hooks/events/use-cluster-rows/use-cluster-rows.ts:13`                                                                        |
| `formatEventWhen`               | 3       | `formatEventStamp`, `formatEventSpan`, `formatDuration`                                                                                            | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-format/use-calendar-format.ts:147`                                                               |
| `TagChips`                      | 3       | `useCalendarTagColors`, `useChip`, `map(…)`                                                                                                        | `projects/caelundas/caelundas-web/src/components/controls/chip/components/tag-chips/tag-chips.tsx:23`                                                              |
| `listEventTags`                 | 3       | `collectFieldTagIds`, `toQueryTag`, `nestZodiacDimensions`                                                                                         | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-menu/use-event-query-menu.ts:162`                                                         |
| `useTimingPicks`                | 3       | `useCalendarDays`, `useCalendarFormat`, `useEventQueryMenu`                                                                                        | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter/hooks/use-timing-picks/use-timing-picks.ts:20`                                     |
| `toGrouping`                    | 3       | `resolveEventGrouping`, `placeLevels`, `wantLevels`                                                                                                | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-change/use-group-strip-change.ts:144`                                                      |
| `labelGroupLevel`               | 3       | `find(…)`, `find(…)`, `nameTags`                                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/use-group-strip.ts:244`                                                                    |
| `dropHiddenSorts`               | 3       | `restrictSortKeys`, `restrictGroupFields`, `isSortOfColumn`                                                                                        | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip-scope/use-select-strip-scope.ts:40`                                                       |
| `restrictFilterFields`          | 3       | `isTagSelected`, `map(…)`, `isDerivedFieldSelected`                                                                                                | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip-scope/use-select-strip-scope.ts:126`                                                      |
| `useSortParts`                  | 3       | `useMetricValues`, `useChipMenu`, `useGroupStripItems`                                                                                             | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-parts/use-sort-parts.ts:12`                                                  |
| `closeParentOnLeft`             | 3       | `findLeftTarget`, `findIndex(…)`, `filter(…)`                                                                                                      | `projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-keys/use-query-cascader-keys.ts:28`                                                        |
| `createPickModel`               | 3       | `listBranchTargets`, `flatMap(…)`, `findFullBranches`                                                                                              | `projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/hooks/use-query-cascader-picks/use-query-cascader-picks.ts:55`                       |
| `findFullBranches`              | 3       | `listPostOrder`, `coverOf`, `toState`                                                                                                              | `projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/hooks/use-query-cascader-picks/use-query-cascader-picks.ts:98`                       |
| `settleBranchPress`             | 3       | `flatMap(…)`, `filter(…)`, `filter(…)`                                                                                                             | `projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/hooks/use-query-cascader-picks/use-query-cascader-picks.ts:179`                      |
| `settleFullBranches`            | 3       | `listPostOrder`, `every(…)`, `filter(…)`                                                                                                           | `projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/hooks/use-query-cascader-picks/use-query-cascader-picks.ts:202`                      |
| `useQueryCascaderPress`         | 3       | `useQueryCascader`, `useQueryCascaderPicks`, `useQueryCascaderParent`                                                                              | `projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/use-query-cascader-press.ts:24`                                                      |
| `anonymous`                     | 3       | `findOpened`, `isSearching`, `scrollRowToTop`                                                                                                      | `projects/caelundas/caelundas-web/src/hooks/tags/use-scroll-expanded-to-top/use-scroll-expanded-to-top.ts:93`                                                      |
| `useCallback(…)`                | 3       | `isMetricLayout`, `addMetricItems`, `createKeyItems`                                                                                               | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/use-sort-strip.ts:49`                                                                       |
| `toSorts`                       | 3       | `filter(…)`, `map(…)`, `parseSortToken`                                                                                                            | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/use-sort-strip.ts:338`                                                                      |
| `CalendarEventCard`             | 3       | `useCalendarFormat`, `useEventLabel`, `useCardGlyphs`                                                                                              | `projects/caelundas/caelundas-web/src/components/events/calendar-event-card/calendar-event-card.tsx:25`                                                            |
| `measureTreeWidths`             | 3       | `map(…)`, `measureRow`, `map(…)`                                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-tree-width/use-tree-width.ts:98`                                                                          |
| `useTimelineTree`               | 3       | `useTreeWidth`, `useMemo(…)`, `useMemo(…)`                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/layout/use-timeline-tree/use-timeline-tree.ts:14`                                                                      |
| `placeSpans`                    | 3       | `toSorted(…)`, `closeCluster`, `placeInLane`                                                                                                       | `projects/caelundas/caelundas-web/src/hooks/layout/use-group-block/use-group-block.ts:142`                                                                         |
| `useCalendarGroups`             | 3       | `useGroupOf`, `useGroupOrdering`, `useEventGroupOrder`                                                                                             | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/use-calendar-groups.ts:32`                                                                |
| `collectBuckets`                | 3       | `isDefaultGrouping`, `getPrimaryKey`, `createBucket`                                                                                               | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/use-calendar-groups.ts:81`                                                                |
| `clusterEvents`                 | 3       | `collectRuns`, `mergeRuns`, `toSorted(…)`                                                                                                          | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-grid-renderers/hooks/use-calendar-clusters/hooks/use-cluster-events/use-cluster-events.ts:33`    |
| `collectRuns`                   | 3       | `toSorted(…)`, `placeEvent`, `getRunDay`                                                                                                           | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-grid-renderers/hooks/use-calendar-clusters/hooks/use-cluster-events/use-cluster-events.ts:63`    |
| `CalendarDayLink`               | 3       | `useDayLevels`, `map(…)`, `filter(…)`                                                                                                              | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-day-link/calendar-day-link.tsx:55`                                   |
| `CalendarOverflowList`          | 3       | `useOverflowRows`, `useMemo(…)`, `formatCalendarDay`                                                                                               | `projects/caelundas/caelundas-web/src/components/events/calendar-overflow-list/calendar-overflow-list.tsx:31`                                                      |
| `indexMonthEvents`              | 3       | `getEventDays`, `fileByWeek`, `clampDays`                                                                                                          | `projects/caelundas/caelundas-web/src/hooks/layout/use-month/use-month.ts:30`                                                                                      |
| `useOpenGroups`                 | 3       | `useNameTint`, `useCalendarGroups`, `useEventOutline`                                                                                              | `projects/caelundas/caelundas-web/src/hooks/events/use-open-groups/use-open-groups.ts:20`                                                                          |
| `CalendarOpenGroups`            | 3       | `useOpenGroups`, `useState(…)`, `map(…)`                                                                                                           | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-groups/components/calendar-open-groups/calendar-open-groups.tsx:63`  |
| `CalendarAllDayControl`         | 3       | `useAllDay`, `map(…)`, `map(…)`                                                                                                                    | `projects/caelundas/caelundas-web/src/components/layouts/week/components/calendar-all-day/calendar-all-day-control.tsx:50`                                         |
| `CalendarBlockEvent`            | 3       | `useCalendarFormat`, `useEventOutline`, `useNameTint`                                                                                              | `projects/caelundas/caelundas-web/src/components/layouts/week/components/calendar-group-block/calendar-block-event.tsx:27`                                         |
| `CalendarGroupBlock`            | 3       | `useCalendarGroups`, `useOpenGroups`, `useChip`                                                                                                    | `projects/caelundas/caelundas-web/src/components/layouts/week/components/calendar-group-block/calendar-group-block.tsx:39`                                         |
| `CalendarMonthCell`             | 3       | `useCalendarFormat`, `useCalendarGroups`, `useMemo(…)`                                                                                             | `projects/caelundas/caelundas-web/src/components/layouts/month/components/calendar-month-cell/calendar-month-cell.tsx:44`                                          |
| `map(…)`                        | 3       | `getBarMode`, `setBarMode`, `map(…)`                                                                                                               | `projects/caelundas/caelundas-web/src/components/layouts/month/month.tsx:117`                                                                                      |
| `useCatalogStatus`              | 3       | `useEventsApi`, `useCallback(…)`, `useCallback(…)`                                                                                                 | `projects/caelundas/caelundas-web/src/hooks/params/use-catalog-status/use-catalog-status.ts:21`                                                                    |
| `MetricCatalogProvider`         | 3       | `useCatalogStatus`, `useMemo(…)`, `useEffect(…)`                                                                                                   | `projects/caelundas/caelundas-web/src/components/layouts/metrics/components/metric-catalog-provider/metric-catalog-provider.tsx:28`                                |
| `useLayoutParameters`           | 3       | `useDateFiltering`, `useDisplaying`, `useLayout`                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/use-layout-parameters.ts:15`                                                              |
| `toggleFigure`                  | 3       | `listShownFigures`, `isZodiacWhole`, `nameEach`                                                                                                    | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls.ts:162`                                        |
| `rewriteNodes`                  | 3       | `readOwnedField`, `isSameValues`, `readValues`                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-search-change/hooks/use-group-rules/use-group-rules.ts:187`                      |
| `createFilterItems`             | 3       | `listPickFields`, `nestOptions`, `toFieldNode`                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/cascader/use-filter-cascader/use-filter-cascader.ts:79`                                                                |
| `toFilterValue`                 | 3       | `find(…)`, `listPickFields`, `toPickedValues`                                                                                                      | `projects/caelundas/caelundas-web/src/hooks/cascader/use-filter-cascader/use-filter-cascader.ts:239`                                                               |
| `useFiltering`                  | 3       | `useSearchChange`, `useEventFilterTree`, `getDefaultFilter`                                                                                        | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-filtering/use-filtering.ts:19`                                                   |
| `useSelecting`                  | 3       | `useSearchChange`, `useSelectStripScope`, `useMemo(…)`                                                                                             | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-selecting/use-selecting.ts:19`                                                   |
| `FilterChipRow`                 | 3       | `useFilterStrip`, `filter(…)`, `map(…)`                                                                                                            | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/filter-facet-buttons/filter-chip-row.tsx:28`                |
| `FilterFacetButtons`            | 3       | `useFilterStrip`, `find(…)`, `useFilterFieldChip`                                                                                                  | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/filter-facet-buttons/filter-facet-buttons.tsx:50`           |
| `useCallback(…)`                | 3       | `find(…)`, `collectRunTags`, `findRunNodes`                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-runs/use-group-strip-runs.ts:36`                                                           |
| `PickedGroupChips`              | 3       | `usePickedGroupChips`, `useGroupStrip`, `map(…)`                                                                                                   | `projects/caelundas/caelundas-web/src/components/controls/chip/components/strip-chip/components/picked-group-chips/picked-group-chips.tsx:27`                      |
| `useMemo(…)`                    | 3       | `createEventGroupFields`, `getDefaultGrouping`, `resolveEventGrouping`                                                                             | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/group-strip.tsx:61`                                                     |
| `PageStrip`                     | 3       | `useStripLines`, `usePaging`, `usePageStrip`                                                                                                       | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/page-strip/page-strip.tsx:36`                                                       |
| `toMetricList`                  | 3       | `parseMetrics`, `filter(…)`, `filter(…)`                                                                                                           | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-metric-select-strip/use-metric-select-strip.ts:71`                               |
| `MetricSelectStrip`             | 3       | `useMetricSelectStrip`, `flatMap(…)`, `flatMap(…)`                                                                                                 | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/select-strip/components/metric-select-strip/metric-select-strip.tsx:33`             |
| `createColumnItems`             | 3       | `map(…)`, `filter(…)`, `filter(…)`                                                                                                                 | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-select-strip/use-select-strip.ts:96`                                             |
| `SelectStrip`                   | 3       | `useSelectStrip`, `map(…)`, `map(…)`                                                                                                               | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/select-strip/select-strip.tsx:27`                                                   |
| `SortFacetButton`               | 3       | `useQueryStripFacet`, `useSortLabels`, `useSortStrip`                                                                                              | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/sort-strip/components/sort-facet-button/sort-facet-button.tsx:30`                   |
| `resolveViews`                  | 3       | `resolveRules`, `resolveGroup`, `resolveSort`                                                                                                      | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:406`                                                                      |
| `useEffect(…)`                  | 3       | `catch(…)`, `then(…)`, `readFollowingPages`                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-display/hooks/use-calendar-pages/use-calendar-pages.ts:45`                                       |
| `useEffect(…)`                  | 3       | `catch(…)`, `then(…)`, `describeEmptiness`                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-display/hooks/use-calendar-pages/use-calendar-pages.ts:90`                                       |
| `useIndexParts`                 | 3       | `useCalendarViewport`, `useEventsCalendar`, `useLayoutNames`                                                                                       | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-viewport/hooks/use-index-parts/use-index-parts.ts:12`                                            |
| `readConstellationNames`        | 2       | `filter(…)`, `map(…)`                                                                                                                              | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:153`                                      |
| `findEventGroups`               | 2       | `queryApi`, `withDateRule`                                                                                                                         | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/events-api/events-api.utilities.ts:62`                                        |
| `findFacets`                    | 2       | `queryApi`, `withDateRule`                                                                                                                         | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/events-api/events-api.utilities.ts:114`                                       |
| `useEffect(…)`                  | 2       | `describeSkyfieldProblems`, `findUnknownConstellationNames`                                                                                        | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/use-skyfield.ts:113`                                                                             |
| `describeSkyfieldProblems`      | 2       | `map(…)`, `map(…)`                                                                                                                                 | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/use-skyfield.ts:138`                                                                             |
| `SkyfieldBackdropMount`         | 2       | `useSkyfield`, `useSkyfieldOpacity`                                                                                                                | `projects/caelundas/caelundas-web/src/components/page/skyfield-backdrop/skyfield-backdrop-mount.tsx:23`                                                            |
| `parseFoldedStrips`             | 2       | `map(…)`, `filter(…)`                                                                                                                              | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-strip-base/query-strip-base.utilities.ts:10`                                  |
| `readCalendarSearch`            | 2       | `readLayoutParameters`, `readQueryParameters`                                                                                                      | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/calendar-search.utilities.ts:27`                                                         |
| `validateCalendarSearch`        | 2       | `readCalendarSearch`, `readSkyfieldParameters`                                                                                                     | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/calendar-search.utilities.ts:36`                                                         |
| `getVisibleDays`                | 2       | `shiftDays`, `getRangeDays`                                                                                                                        | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-days/calendar-days.utilities.ts:161`                                 |
| `useTagLead`                    | 2       | `useTagGlyph`, `useIconName`                                                                                                                       | `projects/caelundas/caelundas-web/src/hooks/tags/use-tag-lead/use-tag-lead.ts:16`                                                                                  |
| `appendSymbol`                  | 2       | `readSymbol`, `appendText`                                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/events/use-calendar-icons/use-calendar-icons.ts:39`                                                                    |
| `readSymbol`                    | 2       | `findSymbolFiles`, `toIcons`                                                                                                                       | `projects/caelundas/caelundas-web/src/hooks/events/use-calendar-icons/use-calendar-icons.ts:120`                                                                   |
| `EventGlyphs`                   | 2       | `useCalendarIcons`, `map(…)`                                                                                                                       | `projects/caelundas/caelundas-web/src/components/events/event-glyphs/event-glyphs.tsx:24`                                                                          |
| `TagLead`                       | 2       | `useTagLead`, `useLeadMode`                                                                                                                        | `projects/caelundas/caelundas-web/src/components/tags/tag-lead/tag-lead.tsx:31`                                                                                    |
| `resolveEventGrouping`          | 2       | `resolveLevel`, `isAllowed`                                                                                                                        | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.utilities.ts:124`       |
| `describeLoadedEmptiness`       | 2       | `isMetricLayout`, `describeEmptiness`                                                                                                              | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-loader/calendar-loader.utilities.ts:147`                             |
| `readCached(…)`                 | 2       | `findFacets`, `toDays`                                                                                                                             | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-loader/calendar-loader.utilities.ts:188`                             |
| `readUntilShown`                | 2       | `hasShown`, `findEventPage`                                                                                                                        | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-loader/calendar-loader.utilities.ts:323`                             |
| `resolveDays`                   | 2       | `parseCalendarDate`, `getLayoutDays`                                                                                                               | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-loader/calendar-loader.utilities.ts:352`                             |
| `toQueriedGrouping`             | 2       | `isMetricLayout`, `toEventGroupingInput`                                                                                                           | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-loader/calendar-loader.utilities.ts:409`                             |
| `SkeletonToolbar`               | 2       | `listKeys`, `map(…)`                                                                                                                               | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/components/skeleton-toolbar/skeleton-toolbar.tsx:25`        |
| `map(…)`                        | 2       | `map(…)`, `map(…)`                                                                                                                                 | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/components/skeleton-columns/skeleton-columns.tsx:89`        |
| `SkeletonMonth`                 | 2       | `map(…)`, `map(…)`                                                                                                                                 | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/components/skeleton-month/skeleton-month.tsx:23`            |
| `SkeletonTable`                 | 2       | `map(…)`, `map(…)`                                                                                                                                 | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/components/skeleton-table/skeleton-table.tsx:28`            |
| `getRangeDates`                 | 2       | `getRangeDays`, `shiftDays`                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-days/use-calendar-days.ts:64`                                                                    |
| `shiftDayRange`                 | 2       | `isWholeMonth`, `addCalendarDays`                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-days/use-calendar-days.ts:147`                                                                   |
| `toTodayRange`                  | 2       | `isWholeMonth`, `addCalendarDays`                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-days/use-calendar-days.ts:180`                                                                   |
| `toDateSearch`                  | 2       | `isMetricLayout`, `fitScale`                                                                                                                       | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:47`                                                          |
| `listPeriodCells`               | 2       | `getPeriod`, `describeCell`                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:294`                                                         |
| `useTableGroupRow`              | 2       | `useCalendarColorDerive`, `useNameTint`                                                                                                            | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-group-row/use-table-group-row.ts:20`                                                                |
| `paintTags`                     | 2       | `buildTagTree`, `pickTops`                                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-color-schemes/hooks/use-paint-tags/use-paint-tags.ts:31`                                         |
| `pickTops`                      | 2       | `pickTopsAtDepth`, `findChildIds`                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-color-schemes/hooks/use-paint-tags/use-paint-tags.ts:143`                                        |
| `colorOf`                       | 2       | `some(…)`, `hashColor`                                                                                                                             | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-color-schemes/hooks/use-paint-values/use-paint-values.ts:34`                                     |
| `useCallback(…)`                | 2       | `find(…)`, `map(…)`                                                                                                                                | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-color-schemes/use-calendar-color-schemes.ts:39`                                                  |
| `getMetricOptions`              | 2       | `filter(…)`, `map(…)`                                                                                                                              | `projects/caelundas/caelundas-web/src/hooks/params/use-metric-values/use-metric-values.ts:188`                                                                     |
| `useMetricTree`                 | 2       | `useEventGroupOrder`, `useMetricValues`                                                                                                            | `projects/caelundas/caelundas-web/src/hooks/params/use-metric-tree/use-metric-tree.ts:20`                                                                          |
| `sortMetricGroups`              | 2       | `map(…)`, `map(…)`                                                                                                                                 | `projects/caelundas/caelundas-web/src/hooks/params/use-metric-tree/use-metric-tree.ts:31`                                                                          |
| `compareMetricGroups`           | 2       | `getSortMetric`, `readValue`                                                                                                                       | `projects/caelundas/caelundas-web/src/hooks/params/use-metric-tree/use-metric-tree.ts:69`                                                                          |
| `flattenMetricGroups`           | 2       | `map(…)`, `map(…)`                                                                                                                                 | `projects/caelundas/caelundas-web/src/hooks/params/use-metric-tree/use-metric-tree.ts:146`                                                                         |
| `useTable`                      | 2       | `useCalendarDays`, `useDurationSpan`                                                                                                               | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:36`                                                                                    |
| `findColumn`                    | 2       | `find(…)`, `find(…)`                                                                                                                               | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:207`                                                                                   |
| `resolveColumns`                | 2       | `findColumn`, `some(…)`                                                                                                                            | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:357`                                                                                   |
| `resetTableGroups`              | 2       | `areSameIds`, `hasSameMembers`                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-groups-state/use-table-groups-state.ts:219`                                                         |
| `useMetricGroupRows`            | 2       | `useMetricTree`, `useMemo(…)`                                                                                                                      | `projects/caelundas/caelundas-web/src/hooks/layout/use-metric-layout/hooks/use-metric-group-rows/use-metric-group-rows.ts:13`                                      |
| `useMetricHelpers`              | 2       | `useMetricTree`, `useTable`                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/layout/use-metric-layout/hooks/use-metric-helpers/use-metric-helpers.ts:11`                                            |
| `refetch`                       | 2       | `forgetMetrics`, `setAttempt(…)`                                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/layout/use-metric-layout/hooks/use-metrics/use-metrics.ts:55`                                                          |
| `keepShownTotals`               | 2       | `every(…)`, `filter(…)`                                                                                                                            | `projects/caelundas/caelundas-web/src/hooks/layout/use-metric-layout/use-metric-layout.ts:118`                                                                     |
| `useMetricCompact`              | 2       | `useMetricValues`, `useDurationSpan`                                                                                                               | `projects/caelundas/caelundas-web/src/hooks/params/use-metric-compact/use-metric-compact.ts:13`                                                                    |
| `colorMetricGroups`             | 2       | `map(…)`, `map(…)`                                                                                                                                 | `projects/caelundas/caelundas-web/src/hooks/params/use-charts/hooks/use-chart-colors/use-chart-colors.ts:22`                                                       |
| `useCharts`                     | 2       | `useChartColors`, `useMetricValues`                                                                                                                | `projects/caelundas/caelundas-web/src/hooks/params/use-charts/use-charts.ts:35`                                                                                    |
| `toSegments`                    | 2       | `listParts`, `formatShare`                                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/params/use-charts/use-charts.ts:112`                                                                                   |
| `ChartBarTooltip`               | 2       | `useCharts`, `find(…)`                                                                                                                             | `projects/caelundas/caelundas-web/src/components/layouts/charts/components/chart-bar-tooltip/chart-bar-tooltip.tsx:26`                                             |
| `TotalsChange`                  | 2       | `useMetricCompact`, `useMetricValues`                                                                                                              | `projects/caelundas/caelundas-web/src/components/layouts/totals/components/totals-change/totals-change.tsx:28`                                                     |
| `useTotalsSubtotal`             | 2       | `useMetricValues`, `useTotals`                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/params/use-totals-subtotal/use-totals-subtotal.ts:14`                                                                  |
| `TotalsCard`                    | 2       | `useMetricValues`, `useTotals`                                                                                                                     | `projects/caelundas/caelundas-web/src/components/layouts/totals/components/totals-card/totals-card.tsx:39`                                                         |
| `Metrics`                       | 2       | `useMetricValues`, `useMetricCatalog`                                                                                                              | `projects/caelundas/caelundas-web/src/components/layouts/metrics/metrics.tsx:38`                                                                                   |
| `keepListedGroups`              | 2       | `indexListedCounts`, `filter(…)`                                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-groups/use-table-groups.ts:149`                                                                     |
| `listGroupIds`                  | 2       | `map(…)`, `listGroupEntries`                                                                                                                       | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-groups/use-table-groups.ts:204`                                                                     |
| `listGroupLevels`               | 2       | `map(…)`, `listGroupEntries`                                                                                                                       | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-groups/use-table-groups.ts:211`                                                                     |
| `clipUnderStickyStack`          | 2       | `map(…)`, `planStickyRows`                                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-sticky/use-table-sticky.ts:36`                                                                      |
| `map(…)`                        | 2       | `getRowPlan`, `getStuckPlan`                                                                                                                       | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-sticky/use-table-sticky.ts:173`                                                                     |
| `TableNameCell`                 | 2       | `useEventLabel`, `useNameTint`                                                                                                                     | `projects/caelundas/caelundas-web/src/components/layouts/table/components/table-name-cell/table-name-cell.tsx:25`                                                  |
| `useTableColumnHeads`           | 2       | `useChipMenu`, `useCallback(…)`                                                                                                                    | `projects/caelundas/caelundas-web/src/hooks/layout/use-table-column-heads/use-table-column-heads.ts:20`                                                            |
| `clearColumnSort`               | 2       | `getColumnSort`, `filter(…)`                                                                                                                       | `projects/caelundas/caelundas-web/src/hooks/layout/use-table-column-heads/use-table-column-heads.ts:50`                                                            |
| `createHeaderActions`           | 2       | `createColumnActions`, `createSortActions`                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/layout/use-table-column-heads/use-table-column-heads.ts:103`                                                           |
| `createSortActions`             | 2       | `getColumnSort`, `isSameTarget`                                                                                                                    | `projects/caelundas/caelundas-web/src/hooks/layout/use-table-column-heads/use-table-column-heads.ts:117`                                                           |
| `getSortDirection`              | 2       | `getColumnSort`, `isSameTarget`                                                                                                                    | `projects/caelundas/caelundas-web/src/hooks/layout/use-table-column-heads/use-table-column-heads.ts:165`                                                           |
| `setColumnSort`                 | 2       | `getColumnSort`, `filter(…)`                                                                                                                       | `projects/caelundas/caelundas-web/src/hooks/layout/use-table-column-heads/use-table-column-heads.ts:189`                                                           |
| `TableHeaderCell`               | 2       | `useTable`, `map(…)`                                                                                                                               | `projects/caelundas/caelundas-web/src/components/layouts/table/components/table-header-cell/table-header-cell.tsx:43`                                              |
| `TableSizer`                    | 2       | `useTable`, `map(…)`                                                                                                                               | `projects/caelundas/caelundas-web/src/components/layouts/table/components/table-sizer/table-sizer.tsx:21`                                                          |
| `assignLanes`                   | 2       | `toSorted(…)`, `findIndex(…)`                                                                                                                      | `projects/caelundas/caelundas-web/src/hooks/layout/use-timeline-lanes/use-timeline-lanes.ts:86`                                                                    |
| `packTimelineLanes`             | 2       | `assignLanes`, `addLaneRows`                                                                                                                       | `projects/caelundas/caelundas-web/src/hooks/layout/use-timeline-lanes/use-timeline-lanes.ts:113`                                                                   |
| `describeEvent`                 | 2       | `map(…)`, `formatDuration`                                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-format/use-calendar-format.ts:43`                                                                |
| `formatEventSpan`               | 2       | `readYear`, `formatEventStamp`                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-format/use-calendar-format.ts:105`                                                               |
| `nextValue`                     | 2       | `filter(…)`, `toTexts`                                                                                                                             | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter-rules/use-event-query-filter-rules.ts:116`                                         |
| `week`                          | 2       | `formatShortDay`, `addCalendarDays`                                                                                                                | `projects/caelundas/caelundas-web/src/components/events/event-query-menu/event-query-menu.constants.ts:36`                                                         |
| `collectFieldTagIds`            | 2       | `findValueIndex`, `addTagsAbove`                                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-menu/use-event-query-menu.ts:95`                                                          |
| `nestZodiacDimensions`          | 2       | `splitTagBlocks`, `deepenTags`                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-menu/use-event-query-menu.ts:207`                                                         |
| `useGroupStripChange`           | 2       | `useEventGroupFields`, `useCallback(…)`                                                                                                            | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-change/use-group-strip-change.ts:18`                                                       |
| `placeLevels`                   | 2       | `levelKey`, `lastOfField`                                                                                                                          | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-change/use-group-strip-change.ts:115`                                                      |
| `useCallback(…)`                | 2       | `listOfferedValues`, `attachEdgeRows`                                                                                                              | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/use-group-strip.ts:53`                                                                     |
| `getCollapseHandlers`           | 2       | `hasGroupRows`, `isMetricLayout`                                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/use-group-strip.ts:200`                                                                    |
| `describe`                      | 2       | `countTag`, `select`                                                                                                                               | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-query-group/use-event-query-group.ts:90`                                                         |
| `findLeftTarget`                | 2       | `listDrawnRows`, `findIndex(…)`                                                                                                                    | `projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-keys/use-query-cascader-keys.ts:80`                                                        |
| `toggleNodeValues`              | 2       | `toNodeState`, `filter(…)`                                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/controls/use-node-menu/use-node-menu.ts:104`                                                                           |
| `NodeMenu`                      | 2       | `useNodeMenu`, `map(…)`                                                                                                                            | `projects/caelundas/caelundas-web/src/components/controls/node-menu/node-menu.tsx:49`                                                                              |
| `ParentBox`                     | 2       | `useParentBox`, `useNodeMenu`                                                                                                                      | `projects/caelundas/caelundas-web/src/components/controls/query-cascader/components/parent-box/parent-box.tsx:36`                                                  |
| `withNodeMenus`                 | 2       | `toNodeMenuItems`, `listBranchRelations`                                                                                                           | `projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/hooks/use-query-cascader-parent/use-query-cascader-parent.ts:95`                     |
| `toParentRow`                   | 2       | `toParentItems`, `toBoxState`                                                                                                                      | `projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/hooks/use-query-cascader-parent/use-query-cascader-parent.ts:264`                    |
| `settle`                        | 2       | `settleBranchPress`, `settleFullBranches`                                                                                                          | `projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/hooks/use-query-cascader-picks/use-query-cascader-picks.ts:82`                       |
| `createMetricSortItems`         | 2       | `addMetricItems`, `createKeyItems`                                                                                                                 | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/use-sort-strip.ts:157`                                                                      |
| `parseSortToken`                | 2       | `parseMetrics`, `find(…)`                                                                                                                          | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/use-sort-strip.ts:178`                                                                      |
| `replaceSortAt`                 | 2       | `parseSortToken`, `toSortToken`                                                                                                                    | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/use-sort-strip.ts:223`                                                                      |
| `useQueryMenuOptionSubmenu`     | 2       | `useNodeMenu`, `useCallback(…)`                                                                                                                    | `projects/caelundas/caelundas-web/src/hooks/events/use-query-menu-option-submenu/use-query-menu-option-submenu.ts:18`                                              |
| `map(…)`                        | 2       | `map(…)`, `map(…)`                                                                                                                                 | `projects/caelundas/caelundas-web/src/components/events/event-query-menu/components/query-menu-option-submenu/query-menu-option-submenu.tsx:95`                    |
| `CalendarEventRow`              | 2       | `useCalendarFormat`, `useEventLabel`                                                                                                               | `projects/caelundas/caelundas-web/src/components/events/calendar-event-row/calendar-event-row.tsx:34`                                                              |
| `useMemo(…)`                    | 2       | `createRowLabelRenderer(…)`, `createRowLabelRenderer`                                                                                              | `projects/caelundas/caelundas-web/src/hooks/layout/use-timeline-tree/hooks/use-timeline-groups/use-timeline-groups.ts:72`                                          |
| `getToggledIds`                 | 2       | `filter(…)`, `filter(…)`                                                                                                                           | `projects/caelundas/caelundas-web/src/hooks/layout/use-timeline-tree/hooks/use-timeline-groups/use-timeline-groups.ts:143`                                         |
| `measureTreePanel`              | 2       | `measureTreeWidths`, `getMaximumNameWidth`                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-tree-width/use-tree-width.ts:82`                                                                          |
| `getVisibleTimelineRows`        | 2       | `map(…)`, `map(…)`                                                                                                                                 | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-timeline-window/use-timeline-window.ts:27`                                                                |
| `measure`                       | 2       | `readRowBoxes`, `readViewport`                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/layout/use-timeline/hooks/use-visible-rows/use-visible-rows.ts:28`                                                     |
| `toLeafBars`                    | 2       | `addEventsRow`, `toGanttEvent`                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/layout/use-timeline/use-timeline.ts:111`                                                                               |
| `getPrimaryKey`                 | 2       | `getRootPlace`, `findDeepestKey`                                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/hooks/use-group-of/use-group-of.ts:93`                                                    |
| `groupCalendarEvents`           | 2       | `collectBuckets`, `getDominantColor`                                                                                                               | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/use-calendar-groups.ts:45`                                                                |
| `getPrimaryKey`                 | 2       | `getRootPlace`, `findDeepestKey`                                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/use-calendar-groups.ts:223`                                                               |
| `mergeRuns`                     | 2       | `splitRuns`, `createStandIn`                                                                                                                       | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-grid-renderers/hooks/use-calendar-clusters/hooks/use-cluster-events/use-cluster-events.ts:175`   |
| `fileByWeek`                    | 2       | `append`, `fileDays`                                                                                                                               | `projects/caelundas/caelundas-web/src/hooks/layout/use-month/use-month.ts:115`                                                                                     |
| `CalendarGroupCard`             | 2       | `useOpenGroups`, `useChip`                                                                                                                         | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-groups/components/calendar-open-groups/calendar-group-card.tsx:29`   |
| `useFittingCount`               | 2       | `useAllDay`, `useLayoutEffect(…)`                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-grid-renderers/hooks/use-fitting-count/use-fitting-count.ts:16`                                  |
| `CalendarMonthBand`             | 2       | `useCalendarGroups`, `useMemo(…)`                                                                                                                  | `projects/caelundas/caelundas-web/src/components/layouts/month/components/calendar-month-band/calendar-month-band.tsx:51`                                          |
| `buildMetricCatalog`            | 2       | `filter(…)`, `filter(…)`                                                                                                                           | `projects/caelundas/caelundas-web/src/components/layouts/metrics/components/metric-catalog-provider/metric-catalog-provider.utilities.ts:14`                       |
| `useEffect(…)`                  | 2       | `then(…)`, `then(…)`                                                                                                                               | `projects/caelundas/caelundas-web/src/components/layouts/metrics/components/metric-catalog-provider/metric-catalog-provider.tsx:62`                                |
| `TableGroupsProvider`           | 2       | `useTableGroupsState`, `useMemo(…)`                                                                                                                | `projects/caelundas/caelundas-web/src/components/layouts/table/components/table-groups-provider/table-groups-provider.tsx:25`                                      |
| `useDateFiltering`              | 2       | `useCalendarDays`, `useLayoutWriter`                                                                                                               | `projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/hooks/use-date-filtering/use-date-filtering.ts:12`                                        |
| `useLayout`                     | 2       | `useLayoutWriter`, `useCalendarDatePicker`                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/hooks/use-layout/use-layout.ts:13`                                                        |
| `useSkyfieldSettings`           | 2       | `useSkyfieldOverrides`, `useSkyfieldParameters`                                                                                                    | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/hooks/use-skyfield-settings/use-skyfield-settings.ts:14`                                         |
| `useCalendarDisplay`            | 2       | `useLayoutParameters`, `useSkyfieldSettings`                                                                                                       | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-display/use-calendar-display.ts:11`                                                              |
| `isZodiacWhole`                 | 2       | `filter(…)`, `every(…)`                                                                                                                            | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls.ts:67`                                         |
| `applySkyLeaf`                  | 2       | `find(…)`, `find(…)`                                                                                                                               | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/hooks/use-calendar-display-sky/use-calendar-display-sky.ts:63`                          |
| `createSettingsBranch`          | 2       | `createSliderItem`, `createSwatchItems`                                                                                                            | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/hooks/use-calendar-display-sky/use-calendar-display-sky.ts:107`                         |
| `createSkyItems`                | 2       | `createSliderItem`, `createSettingsBranch`                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/hooks/use-calendar-display-sky/use-calendar-display-sky.ts:135`                         |
| `useCalendarDisplayMenu`        | 2       | `useCalendarDisplaySky`, `useSkyfieldControls`                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/use-calendar-display-menu.ts:31`                                                        |
| `toDisplayValue`                | 2       | `isMetricLayout`, `describeConstellations`                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/use-calendar-display-menu.ts:93`                                                        |
| `findToggledLeaf`               | 2       | `filter(…)`, `filter(…)`                                                                                                                           | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/use-calendar-display-menu.ts:153`                                                       |
| `CalendarDisplayMenu`           | 2       | `useCalendarDisplay`, `useCalendarDisplayMenu`                                                                                                     | `projects/caelundas/caelundas-web/src/components/page/calendar-display-menu/calendar-display-menu.tsx:39`                                                          |
| `handleExpandedChange`          | 2       | `toForcedBranches`, `filter(…)`                                                                                                                    | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-layout-strip/use-layout-strip.ts:63`                                                                   |
| `applyLayoutLeaf`               | 2       | `parseLayoutName`, `find(…)`                                                                                                                       | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-layout-strip/use-layout-strip.ts:87`                                                                   |
| `useSearchChange`               | 2       | `useGroupRules`, `useEventQueryFilterRules`                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-search-change/use-search-change.ts:28`                                           |
| `listOwnedValues`               | 2       | `readOwnedField`, `readValues`                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-search-change/use-search-change.ts:36`                                           |
| `syncGroupingFromFilter`        | 2       | `listOwnedValues`, `syncLevel`                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-search-change/use-search-change.ts:55`                                           |
| `write`                         | 2       | `toFoldSearch`, `filter(…)`                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip-base/use-query-strip-base.ts:51`                                                           |
| `nestOptions`                   | 2       | `toCascaderNode`, `toRowValue`                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/cascader/use-filter-cascader/use-filter-cascader.ts:138`                                                               |
| `handleChange`                  | 2       | `map(…)`, `filter(…)`                                                                                                                              | `projects/caelundas/caelundas-web/src/components/controls/filter-tag-editor/filter-tag-editor.tsx:69`                                                              |
| `useFilterStrip`                | 2       | `useQueryStripBase`, `useEventFilterTree`                                                                                                          | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/use-filter-strip.ts:29`                                                                  |
| `deriveFilterStrip`             | 2       | `listFoldedFilterNames`, `hasChipsAfterHead`                                                                                                       | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/use-filter-strip.ts:37`                                                                  |
| `listFoldedFilterNames`         | 2       | `isRequiredFilterRule`, `find(…)`                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/use-filter-strip.ts:111`                                                                 |
| `handleQueryChange`             | 2       | `toEventFilterInput`, `handleFilterChange`                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-filtering/use-filtering.ts:55`                                                   |
| `useLayoutEffect(…)`            | 2       | `getBoxElement`, `update`                                                                                                                          | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-folding/hooks/use-strip-lines/use-strip-lines.ts:28`                             |
| `QueryStripBase`                | 2       | `useStripLines`, `useQueryStripBase`                                                                                                               | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-strip-base/query-strip-base.tsx:51`                                           |
| `useFilterFieldChip`            | 2       | `useGroupStrip`, `useCallback(…)`                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/controls/use-filter-field-chip/use-filter-field-chip.ts:21`                                                            |
| `spliceRun`                     | 2       | `withJoined`, `withoutAllMoved`                                                                                                                    | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-replace/use-group-strip-replace.ts:114`                                                    |
| `useGrouping`                   | 2       | `useSearchChange`, `useMemo(…)`                                                                                                                    | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-grouping/use-grouping.ts:19`                                                     |
| `map(…)`                        | 2       | `toMenu`, `toMove`                                                                                                                                 | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/group-facet-buttons/group-facet-buttons.tsx:146`             |
| `useMemo(…)`                    | 2       | `createEventGroupFields`, `createColumnItems`                                                                                                      | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-select-strip/use-select-strip.ts:35`                                             |
| `handleRemove`                  | 2       | `toColumnIds`, `filter(…)`                                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-select-strip/use-select-strip.ts:66`                                             |
| `toColumnIds`                   | 2       | `filter(…)`, `filter(…)`                                                                                                                           | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-select-strip/use-select-strip.ts:120`                                            |
| `getSortChipIcon`               | 2       | `getSortIcon`, `findSortMetric`                                                                                                                    | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-labels/use-sort-labels.ts:58`                                                |
| `getSortIcon`                   | 2       | `find(…)`, `find(…)`                                                                                                                               | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-labels/use-sort-labels.ts:77`                                                |
| `labelSort`                     | 2       | `find(…)`, `find(…)`                                                                                                                               | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-labels/use-sort-labels.ts:107`                                               |
| `labelSortChip`                 | 2       | `labelSort`, `findSortMetric`                                                                                                                      | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-labels/use-sort-labels.ts:135`                                               |
| `SortBaseButton`                | 2       | `useQueryCascader`, `useSortStrip`                                                                                                                 | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/sort-strip/components/sort-base-button/sort-base-button.tsx:32`                     |
| `resolveGroup`                  | 2       | `resolvePickedTags`, `resolveReference`                                                                                                            | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:235`                                                                      |
| `resolvePickedTags`             | 2       | `findRoot`, `findTag`                                                                                                                              | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:264`                                                                      |
| `resolveReference`              | 2       | `findRoot`, `findTag`                                                                                                                              | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:285`                                                                      |
| `resolveReferenceNode`          | 2       | `listTagIds`, `toTagRule`                                                                                                                          | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:309`                                                                      |
| `resolveRules`                  | 2       | `findRoot`, `resolveReferenceNode`                                                                                                                 | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:358`                                                                      |
| `cleanFilter`                   | 2       | `keepNodes`, `isSame`                                                                                                                              | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/query-params-flags.utilities.ts:43`                                                        |
| `cleanGrouping`                 | 2       | `keepLevel`, `isSame`                                                                                                                              | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/query-params-flags.utilities.ts:59`                                                        |
| `cleanSorts`                    | 2       | `isUnofferedSort`, `isSame`                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/query-params-flags.utilities.ts:79`                                                        |
| `keepNodes`                     | 2       | `isSame`, `keepRule`                                                                                                                               | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/query-params-flags.utilities.ts:184`                                                       |
| `useUnofferedRewrite`           | 2       | `useSearchChange`, `useEffect(…)`                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-unoffered-rewrite/use-unoffered-rewrite.ts:14`                                   |
| `useSkyfieldOverrides`          | 1       | `useConstellationName`                                                                                                                             | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:23`                                       |
| `clampNumber`                   | 1       | `isFiniteNumber`                                                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:108`                                      |
| `normalizeHexadecimalColor`     | 1       | `from(…)`                                                                                                                                          | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:136`                                      |
| `readStrokes`                   | 1       | `readStroke`                                                                                                                                       | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:217`                                      |
| `useSkyfieldOpacity`            | 1       | `useSkyfieldOverrides`                                                                                                                             | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/hooks/use-skyfield-opacity/use-skyfield-opacity.ts:10`                                           |
| `toRuleInput`                   | 1       | `toRuleValues`                                                                                                                                     | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-input.utilities.ts:112`     |
| `describeDataset`               | 1       | `queryApi`                                                                                                                                         | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/events-api/events-api.utilities.ts:46`                                        |
| `findViews`                     | 1       | `queryApi`                                                                                                                                         | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/events-api/events-api.utilities.ts:128`                                       |
| `useWindowSize`                 | 1       | `useEffect(…)`                                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/hooks/use-window-size/use-window-size.ts:12`                                                     |
| `useEffect(…)`                  | 1       | `measure`                                                                                                                                          | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/hooks/use-window-size/use-window-size.ts:21`                                                     |
| `select`                        | 1       | `toSkyfieldDrawing`                                                                                                                                | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/use-skyfield.ts:49`                                                                              |
| `useMemo(…)`                    | 1       | `toSkyfieldInput`                                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/use-skyfield.ts:66`                                                                              |
| `useEffect(…)`                  | 1       | `isFieldOfViewCut`                                                                                                                                 | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/use-skyfield.ts:100`                                                                             |
| `findUnknownConstellationNames` | 1       | `filter(…)`                                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/use-skyfield.ts:156`                                                                             |
| `parseMetrics`                  | 1       | `toMetricSlug`                                                                                                                                     | `projects/caelundas/caelundas-web/src/components/layouts/metrics/metrics.utilities.ts:8`                                                                           |
| `flatMap(…)`                    | 1       | `map(…)`                                                                                                                                           | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.constants.ts:113`             |
| `transform(…)`                  | 1       | `toMetricSlug`                                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/use-query-parameters.constants.ts:86`                                                      |
| `parseGrouping`                 | 1       | `flatMap(…)`                                                                                                                                       | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/query-params-read.utilities.ts:59`                                                         |
| `readSkyfieldParameters`        | 1       | `parseSkyValue`                                                                                                                                    | `projects/caelundas/caelundas-web/src/hooks/params/use-skyfield-parameters/use-skyfield-parameters.utilities.ts:16`                                                |
| `getCalendarReloadKey`          | 1       | `readCalendarSearch`                                                                                                                               | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/calendar-search.utilities.ts:12`                                                         |
| `parseCalendarDate`             | 1       | `anchorDay`                                                                                                                                        | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-days/calendar-days.utilities.ts:100`                                 |
| `getTimelineDays`               | 1       | `shiftDays`                                                                                                                                        | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-days/calendar-days.utilities.ts:130`                                 |
| `OutsideDataset`                | 1       | `format`                                                                                                                                           | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-empty/outside-dataset.tsx:32`                                        |
| `useIconName`                   | 1       | `find(…)`                                                                                                                                          | `projects/caelundas/caelundas-web/src/hooks/tags/use-icon-name/use-icon-name.ts:10`                                                                                |
| `TagIcon`                       | 1       | `useIconName`                                                                                                                                      | `projects/caelundas/caelundas-web/src/components/tags/tag-icon/tag-icon.tsx:22`                                                                                    |
| `readNamedIcon`                 | 1       | `filter(…)`                                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/events/use-calendar-icons/use-calendar-icons.ts:102`                                                                   |
| `getDefaultGrouping`            | 1       | `readOptionDepth`                                                                                                                                  | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.utilities.ts:88`        |
| `toEventGroupingInput`          | 1       | `toLevelInput`                                                                                                                                     | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/event-group-model/event-group-input.utilities.ts:12`         |
| `toView`                        | 1       | `toGroup`                                                                                                                                          | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/view-strip/components/views/views.utilities.ts:17`                                  |
| `readCached`                    | 1       | `catch(…)`                                                                                                                                         | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-loader/calendar-loader.utilities.ts:201`                             |
| `readCached(…)`                 | 1       | `findEventGroups`                                                                                                                                  | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-loader/calendar-loader.utilities.ts:296`                             |
| `toQueriedSelect`               | 1       | `toEventSelectInput`                                                                                                                               | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-loader/calendar-loader.utilities.ts:428`                             |
| `toQueriedSort`                 | 1       | `toEventSortInput`                                                                                                                                 | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-loader/calendar-loader.utilities.ts:442`                             |
| `subscribeToViewport`           | 1       | `subscribeToQuery`                                                                                                                                 | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-viewport/use-calendar-viewport.ts:50`                                                            |
| `listKeys`                      | 1       | `from(…)`                                                                                                                                          | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/calendar-skeleton.utilities.ts:6`                           |
| `map(…)`                        | 1       | `map(…)`                                                                                                                                           | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/components/skeleton-month/skeleton-month.constants.ts:27`   |
| `map(…)`                        | 1       | `map(…)`                                                                                                                                           | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/components/skeleton-month/skeleton-month.tsx:53`            |
| `SkeletonBars`                  | 1       | `map(…)`                                                                                                                                           | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/skeleton-bars.tsx:28`                                       |
| `SkeletonTotalCard`             | 1       | `map(…)`                                                                                                                                           | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/components/skeleton-total-card/skeleton-total-card.tsx:24`  |
| `SkeletonCards`                 | 1       | `map(…)`                                                                                                                                           | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-skeleton/skeleton-cards.tsx:24`                                      |
| `getZonedMidnight`              | 1       | `getZoneOffset`                                                                                                                                    | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-days/use-calendar-days.ts:79`                                                                    |
| `isDayShown`                    | 1       | `getLayoutDays`                                                                                                                                    | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-days/use-calendar-days.ts:113`                                                                   |
| `useCalendarDatePicker`         | 1       | `useCalendarDays`                                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:36`                                                          |
| `countRangeDays`                | 1       | `toUtc`                                                                                                                                            | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:95`                                                          |
| `getMonthSpan`                  | 1       | `toDay`                                                                                                                                            | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:202`                                                         |
| `resolveMode`                   | 1       | `listOfferedModes`                                                                                                                                 | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:339`                                                         |
| `shiftMonthCursor`              | 1       | `getPeriod`                                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-date-picker/use-calendar-date-picker.ts:359`                                                         |
| `DatePickerFooter`              | 1       | `useCalendarDatePicker`                                                                                                                            | `projects/caelundas/caelundas-web/src/components/page/calendar-date-picker/components/date-picker-footer/date-picker-footer.tsx:28`                                |
| `handleDayClick`                | 1       | `handleCommit`                                                                                                                                     | `projects/caelundas/caelundas-web/src/components/page/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:78`                                  |
| `anonymous`                     | 1       | `handleCommit`                                                                                                                                     | `projects/caelundas/caelundas-web/src/components/page/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:147`                                 |
| `createNodeColors`              | 1       | `paint`                                                                                                                                            | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-group-row/use-table-group-row.ts:31`                                                                |
| `createRowColors`               | 1       | `createNodeColors`                                                                                                                                 | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-group-row/use-table-group-row.ts:70`                                                                |
| `createGroupColors`             | 1       | `map(…)`                                                                                                                                           | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-group-row/use-table-group-row.ts:118`                                                               |
| `readDepth`                     | 1       | `readData`                                                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/controls/use-tag-option/use-tag-option.ts:59`                                                                          |
| `readName`                      | 1       | `readData`                                                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/controls/use-tag-option/use-tag-option.ts:73`                                                                          |
| `getEventColor`                 | 1       | `getEventKind`                                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-colors/use-calendar-colors.ts:48`                                                                |
| `usePaintRoots`                 | 1       | `useCalendarColorDerive`                                                                                                                           | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-color-schemes/hooks/use-paint-roots/use-paint-roots.ts:26`                                       |
| `colorOf`                       | 1       | `findRootColor`                                                                                                                                    | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-color-schemes/hooks/use-paint-roots/use-paint-roots.ts:84`                                       |
| `usePaintTags`                  | 1       | `usePaintRoots`                                                                                                                                    | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-color-schemes/hooks/use-paint-tags/use-paint-tags.ts:21`                                         |
| `week`                          | 1       | `formatCalendarDay`                                                                                                                                | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/event-group-labels/event-group-labels.constants.ts:30`       |
| `usePaintValues`                | 1       | `useEventGroupLabels`                                                                                                                              | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-color-schemes/hooks/use-paint-values/use-paint-values.ts:20`                                     |
| `paintValues`                   | 1       | `listValues`                                                                                                                                       | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-color-schemes/hooks/use-paint-values/use-paint-values.ts:30`                                     |
| `listValues`                    | 1       | `pickColor`                                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-color-schemes/hooks/use-paint-values/use-paint-values.ts:59`                                     |
| `hashColor`                     | 1       | `pickColor`                                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-color-schemes/hooks/use-paint-values/use-paint-values.ts:103`                                    |
| `CalendarToolbar`               | 1       | `useCalendarToolbar`                                                                                                                               | `projects/caelundas/caelundas-web/src/components/page/calendar-toolbar/calendar-toolbar.tsx:42`                                                                    |
| `useMetricValues`               | 1       | `useDurationSpan`                                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/params/use-metric-values/use-metric-values.ts:34`                                                                      |
| `formatMetricValue`             | 1       | `formatInstant`                                                                                                                                    | `projects/caelundas/caelundas-web/src/hooks/params/use-metric-values/use-metric-values.ts:76`                                                                      |
| `filter(…)`                     | 1       | `isOffered`                                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/params/use-metric-values/use-metric-values.ts:196`                                                                     |
| `map(…)`                        | 1       | `toMetricItem`                                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/params/use-metric-values/use-metric-values.ts:201`                                                                     |
| `isOffered`                     | 1       | `isInstantMetric`                                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/params/use-metric-values/use-metric-values.ts:224`                                                                     |
| `compare`                       | 1       | `compareMetricGroups`                                                                                                                              | `projects/caelundas/caelundas-web/src/hooks/params/use-metric-tree/use-metric-tree.ts:39`                                                                          |
| `next`                          | 1       | `apply`                                                                                                                                            | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:63`                                                                                    |
| `prev`                          | 1       | `apply`                                                                                                                                            | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:66`                                                                                    |
| `today`                         | 1       | `apply`                                                                                                                                            | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:70`                                                                                    |
| `appendEvents`                  | 1       | `getListLimit`                                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:165`                                                                                   |
| `getDayRange`                   | 1       | `addCalendarDays`                                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:267`                                                                                   |
| `getTableWidth`                 | 1       | `reduce(…)`                                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:291`                                                                                   |
| `getTagCellText`                | 1       | `getTagCellEntries`                                                                                                                                | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table/use-table.ts:325`                                                                                   |
| `useTableGroupsState`           | 1       | `useTable`                                                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-groups-state/use-table-groups-state.ts:16`                                                          |
| `reduceTableGroups`             | 1       | `reduceGroupActions`                                                                                                                               | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-groups-state/use-table-groups-state.ts:26`                                                          |
| `areSameIds`                    | 1       | `every(…)`                                                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-groups-state/use-table-groups-state.ts:117`                                                         |
| `hasSameMembers`                | 1       | `every(…)`                                                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-groups-state/use-table-groups-state.ts:150`                                                         |
| `keepPickedGroups`              | 1       | `filter(…)`                                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-groups-state/use-table-groups-state.ts:160`                                                         |
| `registerTableGroups`           | 1       | `areSameIds`                                                                                                                                       | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-groups-state/use-table-groups-state.ts:177`                                                         |
| `setLevelsExpanded`             | 1       | `keepPickedGroups`                                                                                                                                 | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-groups-state/use-table-groups-state.ts:253`                                                         |
| `open`                          | 1       | `toPickedGroup`                                                                                                                                    | `projects/caelundas/caelundas-web/src/hooks/layout/use-metric-layout/hooks/use-metric-expansion/use-metric-expansion.ts:45`                                        |
| `toggle`                        | 1       | `toPickedGroup`                                                                                                                                    | `projects/caelundas/caelundas-web/src/hooks/layout/use-metric-layout/hooks/use-metric-expansion/use-metric-expansion.ts:52`                                        |
| `findMetricCatalog`             | 1       | `queryApi`                                                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/tags/use-events-api/use-events-api.ts:37`                                                                              |
| `findMetrics`                   | 1       | `queryApi`                                                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/tags/use-events-api/use-events-api.ts:48`                                                                              |
| `then(…)`                       | 1       | `toError`                                                                                                                                          | `projects/caelundas/caelundas-web/src/hooks/layout/use-metric-layout/hooks/use-metrics/use-metrics.ts:74`                                                          |
| `rememberMetrics`               | 1       | `catch(…)`                                                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/layout/use-metric-layout/hooks/use-metrics/use-metrics.ts:114`                                                         |
| `useMemo(…)`                    | 1       | `addSortMetrics`                                                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/layout/use-metric-layout/use-metric-layout.ts:37`                                                                      |
| `useMemo(…)`                    | 1       | `keepShownTotals`                                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/layout/use-metric-layout/use-metric-layout.ts:47`                                                                      |
| `useChartColors`                | 1       | `useCalendarColorDerive`                                                                                                                           | `projects/caelundas/caelundas-web/src/hooks/params/use-charts/hooks/use-chart-colors/use-chart-colors.ts:12`                                                       |
| `findWhole`                     | 1       | `readGroupValue`                                                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/params/use-charts/use-charts.ts:84`                                                                                    |
| `map(…)`                        | 1       | `isMetricSort`                                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/params/use-charts/use-charts.ts:176`                                                                                   |
| `filter(…)`                     | 1       | `isMetricSort`                                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/params/use-charts/use-charts.ts:181`                                                                                   |
| `findMetricSortDirection`       | 1       | `find(…)`                                                                                                                                          | `projects/caelundas/caelundas-web/src/hooks/params/use-charts/use-charts.ts:216`                                                                                   |
| `find(…)`                       | 1       | `isMetricSort`                                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/params/use-charts/use-charts.ts:220`                                                                                   |
| `isMonochrome`                  | 1       | `every(…)`                                                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/params/use-charts/use-charts.ts:265`                                                                                   |
| `every(…)`                      | 1       | `every(…)`                                                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/params/use-charts/use-charts.ts:267`                                                                                   |
| `limitTooltipRows`              | 1       | `filter(…)`                                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/params/use-charts/use-charts.ts:276`                                                                                   |
| `listChartSeries`               | 1       | `from(…)`                                                                                                                                          | `projects/caelundas/caelundas-web/src/hooks/params/use-charts/use-charts.ts:290`                                                                                   |
| `pickDurationUnit`              | 1       | `findLast(…)`                                                                                                                                      | `projects/caelundas/caelundas-web/src/hooks/params/use-charts-axis/use-charts-axis.ts:104`                                                                         |
| `anonymous`                     | 1       | `handleClick`                                                                                                                                      | `projects/caelundas/caelundas-web/src/components/layouts/charts/components/chart-plot/chart-plot.tsx:135`                                                          |
| `anonymous`                     | 1       | `handleClick`                                                                                                                                      | `projects/caelundas/caelundas-web/src/components/layouts/charts/components/chart-plot/chart-plot.tsx:155`                                                          |
| `MetricChart`                   | 1       | `map(…)`                                                                                                                                           | `projects/caelundas/caelundas-web/src/components/layouts/charts/components/metric-chart/metric-chart.tsx:33`                                                       |
| `useTotals`                     | 1       | `useMetricValues`                                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/params/use-totals/use-totals.ts:20`                                                                                    |
| `TotalsGroupList`               | 1       | `useTotals`                                                                                                                                        | `projects/caelundas/caelundas-web/src/components/layouts/totals/components/totals-group-list/totals-group-list.tsx:39`                                             |
| `useTableGroups`                | 1       | `useTable`                                                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-groups/use-table-groups.ts:17`                                                                      |
| `countGroupValues`              | 1       | `addCellValues`                                                                                                                                    | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-groups/use-table-groups.ts:27`                                                                      |
| `getGroupCounts`                | 1       | `countGroupValues`                                                                                                                                 | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-groups/use-table-groups.ts:55`                                                                      |
| `listGroupEntries`              | 1       | `toSorted(…)`                                                                                                                                      | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-groups/use-table-groups.ts:185`                                                                     |
| `useMemo(…)`                    | 1       | `buildEventGroups`                                                                                                                                 | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-grouping/hooks/use-table-rows/use-table-rows.ts:62`                              |
| `useMemo(…)`                    | 1       | `map(…)`                                                                                                                                           | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-grouping/hooks/use-table-rows/use-table-rows.ts:72`                              |
| `getBoundaries`                 | 1       | `map(…)`                                                                                                                                           | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-sticky/use-table-sticky.ts:74`                                                                      |
| `map(…)`                        | 1       | `getPush`                                                                                                                                          | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-sticky/use-table-sticky.ts:165`                                                                     |
| `map(…)`                        | 1       | `getVisibleBottom`                                                                                                                                 | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-table-sticky/use-table-sticky.ts:168`                                                                     |
| `useChip`                       | 1       | `useNameTint`                                                                                                                                      | `projects/caelundas/caelundas-web/src/hooks/controls/use-chip/use-chip.ts:20`                                                                                      |
| `TableMoreRow`                  | 1       | `useTableGroupRow`                                                                                                                                 | `projects/caelundas/caelundas-web/src/components/layouts/table/components/table-more-row/table-more-row.tsx:26`                                                    |
| `TableBodyRows`                 | 1       | `map(…)`                                                                                                                                           | `projects/caelundas/caelundas-web/src/components/layouts/table/components/table-body-rows/table-body-rows.tsx:31`                                                  |
| `moveListItem`                  | 1       | `filter(…)`                                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/controls/use-chip-menu/use-chip-menu.ts:31`                                                                            |
| `useCallback(…)`                | 1       | `createHeaderActions`                                                                                                                              | `projects/caelundas/caelundas-web/src/hooks/layout/use-table-column-heads/use-table-column-heads.ts:28`                                                            |
| `filter(…)`                     | 1       | `isSameTarget`                                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/layout/use-table-column-heads/use-table-column-heads.ts:58`                                                            |
| `anonymous`                     | 1       | `filter(…)`                                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/layout/use-table-column-heads/use-table-column-heads.ts:94`                                                            |
| `anonymous`                     | 1       | `clearColumnSort`                                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/layout/use-table-column-heads/use-table-column-heads.ts:133`                                                           |
| `onSort`                        | 1       | `setColumnSort`                                                                                                                                    | `projects/caelundas/caelundas-web/src/hooks/layout/use-table-column-heads/use-table-column-heads.ts:137`                                                           |
| `filter(…)`                     | 1       | `isSameTarget`                                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/layout/use-table-column-heads/use-table-column-heads.ts:202`                                                           |
| `TableHeadStrip`                | 1       | `useTable`                                                                                                                                         | `projects/caelundas/caelundas-web/src/components/layouts/table/components/table-head-strip/table-head-strip.tsx:30`                                                |
| `useMemo(…)`                    | 1       | `createEventGroupFields`                                                                                                                           | `projects/caelundas/caelundas-web/src/components/layouts/table/table.tsx:101`                                                                                      |
| `clusterTimelineBars`           | 1       | `clusterRow`                                                                                                                                       | `projects/caelundas/caelundas-web/src/hooks/layout/use-timeline-clusters/use-timeline-clusters.ts:85`                                                              |
| `useTimelineLanes`              | 1       | `useTimelineClusters`                                                                                                                              | `projects/caelundas/caelundas-web/src/hooks/layout/use-timeline-lanes/use-timeline-lanes.ts:18`                                                                    |
| `createTimelineLayout`          | 1       | `packTimelineLanes`                                                                                                                                | `projects/caelundas/caelundas-web/src/hooks/layout/use-timeline-lanes/use-timeline-lanes.ts:28`                                                                    |
| `useEventRowHeight`             | 1       | `useCallback(…)`                                                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/events/use-event-row-height/use-event-row-height.ts:21`                                                                |
| `formatEventRange`              | 1       | `formatEventTime`                                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-format/use-calendar-format.ts:91`                                                                |
| `useMenuClick`                  | 1       | `useCallback(…)`                                                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/events/use-menu-click/use-menu-click.ts:11`                                                                            |
| `createRuleId`                  | 1       | `map(…)`                                                                                                                                           | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter-rules/use-event-query-filter-rules.ts:32`                                          |
| `findTarget`                    | 1       | `findRule`                                                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter-rules/use-event-query-filter-rules.ts:69`                                          |
| `day`                           | 1       | `formatShortDay`                                                                                                                                   | `projects/caelundas/caelundas-web/src/components/events/event-query-menu/event-query-menu.constants.ts:26`                                                         |
| `useEventQueryMenu`             | 1       | `useCalendarDays`                                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-menu/use-event-query-menu.ts:26`                                                          |
| `toQueryTag`                    | 1       | `some(…)`                                                                                                                                          | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-menu/use-event-query-menu.ts:266`                                                         |
| `useEventQueryTags`             | 1       | `useEventQueryMenu`                                                                                                                                | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-tags/use-event-query-tags.ts:15`                                                          |
| `listTimingPicks`               | 1       | `range`                                                                                                                                            | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter/hooks/use-timing-picks/use-timing-picks.ts:32`                                     |
| `describe`                      | 1       | `toTagPick`                                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter/use-event-query-filter.ts:62`                                                      |
| `isTagFilterable`               | 1       | `every(…)`                                                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-query-filter/use-event-query-filter.ts:108`                                                     |
| `listChildTags`                 | 1       | `listParentRows`                                                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-group-tags/use-event-group-tags.ts:129`                                                          |
| `every(…)`                      | 1       | `levelKey`                                                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-change/use-group-strip-change.ts:43`                                                       |
| `wantLevels`                    | 1       | `pickTags`                                                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-change/use-group-strip-change.ts:158`                                                      |
| `isPickedRow`                   | 1       | `isOfferedRow`                                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-items/use-group-strip-items.ts:119`                                                        |
| `toTaggedIds`                   | 1       | `toTagId`                                                                                                                                          | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-items/use-group-strip-items.ts:266`                                                        |
| `useCallback(…)`                | 1       | `find(…)`                                                                                                                                          | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/use-group-strip.ts:98`                                                                     |
| `getGroupHint`                  | 1       | `hasGroupRows`                                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/use-group-strip.ts:232`                                                                    |
| `hasGroupRows`                  | 1       | `isMetricLayout`                                                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip/use-group-strip.ts:239`                                                                    |
| `useCallback(…)`                | 1       | `select`                                                                                                                                           | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-query-group/use-event-query-group.ts:44`                                                         |
| `anonymous`                     | 1       | `filter(…)`                                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-query-group/use-event-query-group.ts:71`                                                         |
| `countTag`                      | 1       | `filter(…)`                                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-event-query-group/use-event-query-group.ts:129`                                                        |
| `isSortOfColumn`                | 1       | `some(…)`                                                                                                                                          | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip-scope/use-select-strip-scope.ts:91`                                                       |
| `some(…)`                       | 1       | `some(…)`                                                                                                                                          | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip-scope/use-select-strip-scope.ts:105`                                                      |
| `isTagSelected`                 | 1       | `some(…)`                                                                                                                                          | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip-scope/use-select-strip-scope.ts:113`                                                      |
| `restrictGroupFields`           | 1       | `filter(…)`                                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-select-strip-scope/use-select-strip-scope.ts:156`                                                      |
| `listDrawnRows`                 | 1       | `map(…)`                                                                                                                                           | `projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-keys/use-query-cascader-keys.ts:105`                                                       |
| `findAncestorValues`            | 1       | `map(…)`                                                                                                                                           | `projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader/use-query-cascader.ts:39`                                                                  |
| `keepHiddenValues`              | 1       | `filter(…)`                                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader/use-query-cascader.ts:86`                                                                  |
| `resolveExpansion`              | 1       | `toExpansion`                                                                                                                                      | `projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader/use-query-cascader.ts:115`                                                                 |
| `toRows`                        | 1       | `toRadioItems`                                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader/use-query-cascader.ts:188`                                                                 |
| `countPicked`                   | 1       | `filter(…)`                                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/controls/use-node-menu/use-node-menu.ts:46`                                                                            |
| `toCountBadge`                  | 1       | `toCountText`                                                                                                                                      | `projects/caelundas/caelundas-web/src/hooks/controls/use-node-menu/use-node-menu.ts:78`                                                                            |
| `toNodeStates`                  | 1       | `toNodeState`                                                                                                                                      | `projects/caelundas/caelundas-web/src/hooks/controls/use-node-menu/use-node-menu.ts:145`                                                                           |
| `StateBox`                      | 1       | `useStateBox`                                                                                                                                      | `projects/caelundas/caelundas-web/src/components/controls/state-box/state-box.tsx:28`                                                                              |
| `handleClick`                   | 1       | `setOpen(…)`                                                                                                                                       | `projects/caelundas/caelundas-web/src/components/controls/node-menu/node-menu.tsx:68`                                                                              |
| `useQueryCascaderParent`        | 1       | `useNodeMenu`                                                                                                                                      | `projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/hooks/use-query-cascader-parent/use-query-cascader-parent.ts:21`                     |
| `listValues`                    | 1       | `uniqueByTag`                                                                                                                                      | `projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/hooks/use-query-cascader-parent/use-query-cascader-parent.ts:194`                    |
| `toggleParentBox`               | 1       | `filter(…)`                                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/hooks/use-query-cascader-parent/use-query-cascader-parent.ts:224`                    |
| `toParentItems`                 | 1       | `toParentRow`                                                                                                                                      | `projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/hooks/use-query-cascader-parent/use-query-cascader-parent.ts:245`                    |
| `onToggle`                      | 1       | `toggleParentBox`                                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/hooks/use-query-cascader-parent/use-query-cascader-parent.ts:277`                    |
| `listBranchTargets`             | 1       | `listPostOrder`                                                                                                                                    | `projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/hooks/use-query-cascader-picks/use-query-cascader-picks.ts:125`                      |
| `listPostOrder`                 | 1       | `map(…)`                                                                                                                                           | `projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/hooks/use-query-cascader-picks/use-query-cascader-picks.ts:155`                      |
| `handleValueChange`             | 1       | `keepPicks`                                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/use-query-cascader-press.ts:50`                                                      |
| `keepParentPicks`               | 1       | `keepPicks`                                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/use-query-cascader-press.ts:66`                                                      |
| `toPickModel`                   | 1       | `buildPickModel`                                                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/use-query-cascader-press.ts:72`                                                      |
| `toRowItems`                    | 1       | `buildRowItems`                                                                                                                                    | `projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/use-query-cascader-press.ts:76`                                                      |
| `toSharedProperties`            | 1       | `buildSharedProperties`                                                                                                                            | `projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/use-query-cascader-press.ts:81`                                                      |
| `buildPickModel`                | 1       | `createTagPickModel`                                                                                                                               | `projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/use-query-cascader-press.ts:103`                                                     |
| `keepPicks`                     | 1       | `filter(…)`                                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/cascader/use-query-cascader-press/use-query-cascader-press.ts:231`                                                     |
| `useScrollExpandedToTop`        | 1       | `useEffect(…)`                                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/tags/use-scroll-expanded-to-top/use-scroll-expanded-to-top.ts:17`                                                      |
| `useEffect(…)`                  | 1       | `watchExpansion`                                                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/tags/use-scroll-expanded-to-top/use-scroll-expanded-to-top.ts:26`                                                      |
| `watchExpansion`                | 1       | `anonymous`                                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/tags/use-scroll-expanded-to-top/use-scroll-expanded-to-top.ts:92`                                                      |
| `ChipMenu`                      | 1       | `useChipMenu`                                                                                                                                      | `projects/caelundas/caelundas-web/src/components/controls/chip/components/chip-menu/chip-menu.tsx:51`                                                              |
| `StripChip`                     | 1       | `useStripChip`                                                                                                                                     | `projects/caelundas/caelundas-web/src/components/controls/chip/components/strip-chip/strip-chip.tsx:50`                                                            |
| `useCallback(…)`                | 1       | `toSortItems`                                                                                                                                      | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/use-sort-strip.ts:43`                                                                       |
| `useCallback(…)`                | 1       | `toSortChipActions`                                                                                                                                | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/use-sort-strip.ts:79`                                                                       |
| `flipSortAt`                    | 1       | `map(…)`                                                                                                                                           | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/use-sort-strip.ts:167`                                                                      |
| `anonymous`                     | 1       | `filter(…)`                                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/use-sort-strip.ts:287`                                                                      |
| `onReverse`                     | 1       | `flipSortAt`                                                                                                                                       | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/use-sort-strip.ts:294`                                                                      |
| `filter(…)`                     | 1       | `toSortToken`                                                                                                                                      | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/use-sort-strip.ts:342`                                                                      |
| `map(…)`                        | 1       | `toSortToken`                                                                                                                                      | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/use-sort-strip.ts:343`                                                                      |
| `toSortValue`                   | 1       | `map(…)`                                                                                                                                           | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/use-sort-strip.ts:373`                                                                      |
| `map(…)`                        | 1       | `toSortToken`                                                                                                                                      | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/use-sort-strip.ts:374`                                                                      |
| `useCallback(…)`                | 1       | `listTimingChoices`                                                                                                                                | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-event-query-sort/use-event-query-sort.ts:40`                                                           |
| `listTimingChoices`             | 1       | `describeTiming`                                                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-event-query-sort/use-event-query-sort.ts:117`                                                          |
| `anonymous`                     | 1       | `find(…)`                                                                                                                                          | `projects/caelundas/caelundas-web/src/components/events/event-query-menu/components/query-menu-option-submenu/query-menu-option-submenu.tsx:105`                   |
| `getVirtualWindow`              | 1       | `findFirstRowEndingAfter`                                                                                                                          | `projects/caelundas/caelundas-web/src/hooks/events/use-virtual-window/use-virtual-window.ts:71`                                                                    |
| `useMemo(…)`                    | 1       | `map(…)`                                                                                                                                           | `projects/caelundas/caelundas-web/src/components/events/virtual-list/virtual-list.tsx:70`                                                                          |
| `handleScroll`                  | 1       | `setAnswered(…)`                                                                                                                                   | `projects/caelundas/caelundas-web/src/components/events/virtual-list/virtual-list.tsx:86`                                                                          |
| `useEffect(…)`                  | 1       | `anonymous`                                                                                                                                        | `projects/caelundas/caelundas-web/src/components/events/virtual-list/virtual-list.tsx:106`                                                                         |
| `CalendarClusterDialog`         | 1       | `useClusterRows`                                                                                                                                   | `projects/caelundas/caelundas-web/src/components/events/calendar-cluster-dialog/calendar-cluster-dialog.tsx:41`                                                    |
| `useBarDialog`                  | 1       | `useEventLabel`                                                                                                                                    | `projects/caelundas/caelundas-web/src/hooks/layout/use-timeline-tree/hooks/use-bar-dialog/use-bar-dialog.ts:15`                                                    |
| `handleEventClick`              | 1       | `describeBar`                                                                                                                                      | `projects/caelundas/caelundas-web/src/hooks/layout/use-timeline-tree/hooks/use-bar-dialog/use-bar-dialog.ts:57`                                                    |
| `useRowLabel`                   | 1       | `useNameTint`                                                                                                                                      | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-row-label/use-row-label.ts:15`                                                                            |
| `TimelineRowLabel`              | 1       | `useRowLabel`                                                                                                                                      | `projects/caelundas/caelundas-web/src/components/layouts/timeline/components/timeline-row-label/timeline-row-label.tsx:45`                                         |
| `useMemo(…)`                    | 1       | `listTimelineGroups`                                                                                                                               | `projects/caelundas/caelundas-web/src/hooks/layout/use-timeline-tree/hooks/use-timeline-groups/use-timeline-groups.ts:42`                                          |
| `useMemo(…)`                    | 1       | `getCollapsedIds`                                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/layout/use-timeline-tree/hooks/use-timeline-groups/use-timeline-groups.ts:67`                                          |
| `onCollapsedGroupsChange`       | 1       | `getToggledIds`                                                                                                                                    | `projects/caelundas/caelundas-web/src/hooks/layout/use-timeline-tree/hooks/use-timeline-groups/use-timeline-groups.ts:89`                                          |
| `getCollapsedIds`               | 1       | `filter(…)`                                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/layout/use-timeline-tree/hooks/use-timeline-groups/use-timeline-groups.ts:133`                                         |
| `EventChip`                     | 1       | `useEventLabel`                                                                                                                                    | `projects/caelundas/caelundas-web/src/components/controls/chip/components/event-chip/event-chip.tsx:36`                                                            |
| `useTimelineWindow`             | 1       | `useVirtualWindow`                                                                                                                                 | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-timeline-window/use-timeline-window.ts:17`                                                                |
| `isSameRowSet`                  | 1       | `every(…)`                                                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-timeline-window/use-timeline-window.ts:57`                                                                |
| `windowTimelineBars`            | 1       | `filter(…)`                                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-timeline-window/use-timeline-window.ts:71`                                                                |
| `useVisibleRows`                | 1       | `useTimelineWindow`                                                                                                                                | `projects/caelundas/caelundas-web/src/hooks/layout/use-timeline/hooks/use-visible-rows/use-visible-rows.ts:12`                                                     |
| `watchVisibleRows`              | 1       | `attach`                                                                                                                                           | `projects/caelundas/caelundas-web/src/hooks/layout/use-timeline/hooks/use-visible-rows/use-visible-rows.ts:22`                                                     |
| `attach`                        | 1       | `schedule`                                                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/layout/use-timeline/hooks/use-visible-rows/use-visible-rows.ts:44`                                                     |
| `readRowBoxes`                  | 1       | `map(…)`                                                                                                                                           | `projects/caelundas/caelundas-web/src/hooks/layout/use-timeline/hooks/use-visible-rows/use-visible-rows.ts:92`                                                     |
| `useEffect(…)`                  | 1       | `watchVisibleRows(…)`                                                                                                                              | `projects/caelundas/caelundas-web/src/hooks/layout/use-timeline/hooks/use-visible-bars/use-visible-bars.ts:43`                                                     |
| `watchVisibleRows(…)`           | 1       | `setMeasured(…)`                                                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/layout/use-timeline/hooks/use-visible-bars/use-visible-bars.ts:46`                                                     |
| `useUngroupedRows`              | 1       | `useEventLabel`                                                                                                                                    | `projects/caelundas/caelundas-web/src/hooks/layout/use-timeline/hooks/use-ungrouped-rows/use-ungrouped-rows.ts:18`                                                 |
| `toUngroupedRows`               | 1       | `toGanttEvent`                                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/layout/use-timeline/hooks/use-ungrouped-rows/use-ungrouped-rows.ts:28`                                                 |
| `placeGroupRows`                | 1       | `toTimelineGroup`                                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/layout/use-timeline/use-timeline.ts:150`                                                                               |
| `toPending`                     | 1       | `map(…)`                                                                                                                                           | `projects/caelundas/caelundas-web/src/hooks/layout/use-timeline/use-timeline.ts:226`                                                                               |
| `TimelineNavigation`            | 1       | `useLayoutEffect(…)`                                                                                                                               | `projects/caelundas/caelundas-web/src/components/layouts/timeline/components/timeline-navigation/timeline-navigation.tsx:24`                                       |
| `getOpenBlockMinutes`           | 1       | `placeSpans`                                                                                                                                       | `projects/caelundas/caelundas-web/src/hooks/layout/use-group-block/use-group-block.ts:55`                                                                          |
| `useWeekEdges`                  | 1       | `useCalendarDays`                                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/layout/use-week-edges/use-week-edges.ts:23`                                                                            |
| `addEdgeBlocks`                 | 1       | `getEventBlocks`                                                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/layout/use-week-edges/use-week-edges.ts:33`                                                                            |
| `useCalendarEvents`             | 1       | `useEventLabel`                                                                                                                                    | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-events/use-calendar-events.ts:13`                                                                |
| `useWeekEvents`                 | 1       | `useCalendarEvents`                                                                                                                                | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-week-events/use-week-events.ts:14`                                                                        |
| `useGroupOf`                    | 1       | `useEventGroupLabels`                                                                                                                              | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/hooks/use-group-of/use-group-of.ts:20`                                                    |
| `anonymous`                     | 1       | `getPrimaryKey`                                                                                                                                    | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/hooks/use-group-of/use-group-of.ts:44`                                                    |
| `useGroupOrdering`              | 1       | `useEventGroupOrder`                                                                                                                               | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/hooks/use-group-ordering/use-group-ordering.ts:12`                                        |
| `orderByAggregates`             | 1       | `toSorted(…)`                                                                                                                                      | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/hooks/use-group-ordering/use-group-ordering.ts:22`                                        |
| `toSorted(…)`                   | 1       | `measureGroup`                                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/hooks/use-group-ordering/use-group-ordering.ts:37`                                        |
| `createBucket`                  | 1       | `getRootPlace`                                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/use-calendar-groups.ts:160`                                                               |
| `toGroupSort`                   | 1       | `some(…)`                                                                                                                                          | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-groups/use-calendar-groups.ts:295`                                                               |
| `useClusterEvents`              | 1       | `useCalendarDays`                                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-grid-renderers/hooks/use-calendar-clusters/hooks/use-cluster-events/use-cluster-events.ts:22`    |
| `useMemo(…)`                    | 1       | `getLayoutDays`                                                                                                                                    | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-grid-renderers/hooks/use-calendar-clusters/use-calendar-clusters.ts:50`                          |
| `useCallback(…)`                | 1       | `setExpanded(…)`                                                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-grid-renderers/hooks/use-calendar-clusters/use-calendar-clusters.ts:128`                         |
| `setExpanded(…)`                | 1       | `toggleCluster`                                                                                                                                    | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-grid-renderers/hooks/use-calendar-clusters/use-calendar-clusters.ts:130`                         |
| `useMonth`                      | 1       | `useCalendarDays`                                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/layout/use-month/use-month.ts:20`                                                                                      |
| `fileDays`                      | 1       | `append`                                                                                                                                           | `projects/caelundas/caelundas-web/src/hooks/layout/use-month/use-month.ts:137`                                                                                     |
| `getMonthGrid`                  | 1       | `addCalendarDays`                                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/layout/use-month/use-month.ts:155`                                                                                     |
| `getWeekNumber`                 | 1       | `addCalendarDays`                                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/layout/use-month/use-month.ts:182`                                                                                     |
| `useAllDay`                     | 1       | `useMonth`                                                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/layout/use-all-day/use-all-day.ts:15`                                                                                  |
| `getSubGroups`                  | 1       | `some(…)`                                                                                                                                          | `projects/caelundas/caelundas-web/src/hooks/events/use-open-groups/use-open-groups.ts:42`                                                                          |
| `anonymous`                     | 1       | `setToggled(…)`                                                                                                                                    | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/components/calendar-groups/components/calendar-open-groups/calendar-open-groups.tsx:126` |
| `anonymous`                     | 1       | `find(…)`                                                                                                                                          | `projects/caelundas/caelundas-web/src/components/layouts/week/components/calendar-all-day/calendar-all-day-control.tsx:105`                                        |
| `useLayoutEffect(…)`            | 1       | `measure`                                                                                                                                          | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-grid-renderers/hooks/use-fitting-count/use-fitting-count.ts:29`                                  |
| `openGroup`                     | 1       | `setOpen(…)`                                                                                                                                       | `projects/caelundas/caelundas-web/src/components/layouts/week/components/calendar-all-day/calendar-all-day-icons.tsx:55`                                           |
| `onToggle`                      | 1       | `openGroup`                                                                                                                                        | `projects/caelundas/caelundas-web/src/components/layouts/week/components/calendar-all-day/calendar-all-day-icons.tsx:94`                                           |
| `onToggle`                      | 1       | `openGroup`                                                                                                                                        | `projects/caelundas/caelundas-web/src/components/layouts/week/components/calendar-all-day/calendar-all-day-icons.tsx:124`                                          |
| `anonymous`                     | 1       | `setOpen(…)`                                                                                                                                       | `projects/caelundas/caelundas-web/src/components/layouts/week/components/calendar-all-day/calendar-all-day-icons.tsx:143`                                          |
| `WeekEvent`                     | 1       | `useWeekEdges`                                                                                                                                     | `projects/caelundas/caelundas-web/src/components/layouts/week/components/week-event/week-event.tsx:40`                                                             |
| `anonymous`                     | 1       | `setBarModes(…)`                                                                                                                                   | `projects/caelundas/caelundas-web/src/components/layouts/month/month.tsx:88`                                                                                       |
| `WeekNavigation`                | 1       | `useLayoutEffect(…)`                                                                                                                               | `projects/caelundas/caelundas-web/src/components/layouts/week/week-navigation.tsx:24`                                                                              |
| `useMemo(…)`                    | 1       | `createEventGroupFields`                                                                                                                           | `projects/caelundas/caelundas-web/src/components/calendar/events-calendar/events-calendar.tsx:183`                                                                 |
| `useCallback(…)`                | 1       | `catch(…)`                                                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/params/use-catalog-status/use-catalog-status.ts:30`                                                                    |
| `catch(…)`                      | 1       | `forgetMetricCatalog`                                                                                                                              | `projects/caelundas/caelundas-web/src/hooks/params/use-catalog-status/use-catalog-status.ts:42`                                                                    |
| `useCallback(…)`                | 1       | `buildMetricCatalog`                                                                                                                               | `projects/caelundas/caelundas-web/src/hooks/params/use-catalog-status/use-catalog-status.ts:51`                                                                    |
| `retry`                         | 1       | `setAttempt(…)`                                                                                                                                    | `projects/caelundas/caelundas-web/src/components/layouts/metrics/components/metric-catalog-provider/metric-catalog-provider.tsx:49`                                |
| `write`                         | 1       | `mergeLayoutSearch`                                                                                                                                | `projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/hooks/use-layout-writer/use-layout-writer.ts:18`                                          |
| `handleDateChange`              | 1       | `toDateChange`                                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/hooks/use-date-filtering/use-date-filtering.ts:35`                                        |
| `useDisplaying`                 | 1       | `useLayoutWriter`                                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/hooks/use-displaying/use-displaying.ts:14`                                                |
| `handleAllDayModeChange`        | 1       | `toAllDayChange`                                                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/hooks/use-displaying/use-displaying.ts:26`                                                |
| `handleColorsChange`            | 1       | `toColorsChange`                                                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/hooks/use-displaying/use-displaying.ts:29`                                                |
| `handleSymbolsChange`           | 1       | `toSymbolsChange`                                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/hooks/use-displaying/use-displaying.ts:32`                                                |
| `toAllDayChange`                | 1       | `toAllDaySearch`                                                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/hooks/use-displaying/use-displaying.ts:43`                                                |
| `handleCompareChange`           | 1       | `toCompareChange`                                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/hooks/use-layout/use-layout.ts:26`                                                        |
| `handleDayOpen`                 | 1       | `toDayOpenChange`                                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/hooks/use-layout/use-layout.ts:30`                                                        |
| `handleLayoutChange`            | 1       | `toLayoutChange`                                                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/hooks/use-layout/use-layout.ts:33`                                                        |
| `handleScaleChange`             | 1       | `toScaleChange`                                                                                                                                    | `projects/caelundas/caelundas-web/src/hooks/layout/use-layout-parameters/hooks/use-layout/use-layout.ts:39`                                                        |
| `useSkyfieldParameters`         | 1       | `useCallback(…)`                                                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/params/use-skyfield-parameters/use-skyfield-parameters.ts:14`                                                          |
| `search`                        | 1       | `omitOldSkyKeys`                                                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/params/use-skyfield-parameters/use-skyfield-parameters.ts:25`                                                          |
| `omitOldSkyKeys`                | 1       | `filter(…)`                                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/params/use-skyfield-parameters/use-skyfield-parameters.ts:42`                                                          |
| `useSkyfieldControls`           | 1       | `useConstellationName`                                                                                                                             | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls.ts:17`                                         |
| `listShown`                     | 1       | `listShownFigures`                                                                                                                                 | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls.ts:24`                                         |
| `toggle`                        | 1       | `toggleFigure`                                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls.ts:29`                                         |
| `toResetChange`                 | 1       | `map(…)`                                                                                                                                           | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls.ts:196`                                        |
| `toSkyParameterChange`          | 1       | `isDefault`                                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/skyfield/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls.ts:204`                                        |
| `useCalendarDisplaySky`         | 1       | `useSkyfieldControls`                                                                                                                              | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/hooks/use-calendar-display-sky/use-calendar-display-sky.ts:38`                          |
| `applySkyLeaf`                  | 1       | `applySkyLeaf`                                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/hooks/use-calendar-display-sky/use-calendar-display-sky.ts:50`                          |
| `toSkyValue`                    | 1       | `toSkyValue`                                                                                                                                       | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/hooks/use-calendar-display-sky/use-calendar-display-sky.ts:54`                          |
| `createSliderItem`              | 1       | `createStepItems`                                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/hooks/use-calendar-display-sky/use-calendar-display-sky.ts:202`                         |
| `toSkyValue`                    | 1       | `findNearestStep`                                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/hooks/use-calendar-display-sky/use-calendar-display-sky.ts:278`                         |
| `applyDisplayLeaf`              | 1       | `writeDisplayLeaf`                                                                                                                                 | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/use-calendar-display-menu.ts:39`                                                        |
| `map(…)`                        | 1       | `toIcon`                                                                                                                                           | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/use-calendar-display-menu.ts:57`                                                        |
| `describeConstellations`        | 1       | `find(…)`                                                                                                                                          | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/use-calendar-display-menu.ts:121`                                                       |
| `constellations`                | 1       | `find(…)`                                                                                                                                          | `projects/caelundas/caelundas-web/src/hooks/page/use-calendar-display-menu/use-calendar-display-menu.ts:212`                                                       |
| `handleValueChange`             | 1       | `applyLeaf`                                                                                                                                        | `projects/caelundas/caelundas-web/src/components/page/calendar-display-menu/calendar-display-menu.tsx:71`                                                          |
| `useMemo(…)`                    | 1       | `toLayoutValue`                                                                                                                                    | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-layout-strip/use-layout-strip.ts:49`                                                                   |
| `useMemo(…)`                    | 1       | `toOpenBranches`                                                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-layout-strip/use-layout-strip.ts:51`                                                                   |
| `handleValueChange`             | 1       | `applyLayoutLeaf`                                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-layout-strip/use-layout-strip.ts:56`                                                                   |
| `createLayoutItems`             | 1       | `map(…)`                                                                                                                                           | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-layout-strip/use-layout-strip.ts:121`                                                                  |
| `map(…)`                        | 1       | `toLayoutItem`                                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-layout-strip/use-layout-strip.ts:122`                                                                  |
| `toLayoutItem`                  | 1       | `map(…)`                                                                                                                                           | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-layout-strip/use-layout-strip.ts:142`                                                                  |
| `toOpenBranches`                | 1       | `toForcedBranches`                                                                                                                                 | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-layout-strip/use-layout-strip.ts:176`                                                                  |
| `LayoutStrip`                   | 1       | `useLayoutStrip`                                                                                                                                   | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/layout-strip/layout-strip.tsx:38`                                                   |
| `useGroupRules`                 | 1       | `useEventQueryFilterRules`                                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-search-change/hooks/use-group-rules/use-group-rules.ts:29`                       |
| `listGroupPicks`                | 1       | `isPickingLevel`                                                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-search-change/hooks/use-group-rules/use-group-rules.ts:129`                      |
| `toFilterSearch`                | 1       | `syncGroupingFromFilter`                                                                                                                           | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-search-change/use-search-change.ts:82`                                           |
| `syncLevel`                     | 1       | `isSameValues`                                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-search-change/use-search-change.ts:200`                                          |
| `useFolding`                    | 1       | `useSearchChange`                                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-folding/use-folding.ts:13`                                                       |
| `handleFoldChange`              | 1       | `toFoldChange`                                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-folding/use-folding.ts:28`                                                       |
| `onFold`                        | 1       | `write`                                                                                                                                            | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip-base/use-query-strip-base.ts:63`                                                           |
| `onUnfold`                      | 1       | `write`                                                                                                                                            | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip-base/use-query-strip-base.ts:66`                                                           |
| `useFilterTagEditor`            | 1       | `useTagOption`                                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/controls/use-filter-tag-editor/use-filter-tag-editor.ts:14`                                                            |
| `describeAlsoUnder`             | 1       | `map(…)`                                                                                                                                           | `projects/caelundas/caelundas-web/src/hooks/controls/use-filter-tag-editor/use-filter-tag-editor.ts:24`                                                            |
| `useEventFilterFields`          | 1       | `useFilterTagEditor`                                                                                                                               | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-filter-fields/use-event-filter-fields.ts:47`                                                    |
| `createFields`                  | 1       | `createEventFilterFields`                                                                                                                          | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-filter-fields/use-event-filter-fields.ts:57`                                                    |
| `createEventFilterFields`       | 1       | `toTagField`                                                                                                                                       | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-filter-fields/use-event-filter-fields.ts:74`                                                    |
| `isNumericFacet`                | 1       | `every(…)`                                                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-filter-fields/use-event-filter-fields.ts:111`                                                   |
| `renderTagValue`                | 1       | `rootTagDisplay`                                                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-filter-fields/use-event-filter-fields.ts:118`                                                   |
| `renderValue`                   | 1       | `renderTagValue`                                                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-filter-fields/use-event-filter-fields.ts:207`                                                   |
| `useCallback(…)`                | 1       | `createFilterItems`                                                                                                                                | `projects/caelundas/caelundas-web/src/hooks/cascader/use-filter-cascader/use-filter-cascader.ts:49`                                                                |
| `listPickFields`                | 1       | `filter(…)`                                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/cascader/use-filter-cascader/use-filter-cascader.ts:127`                                                               |
| `toPickedValues`                | 1       | `toRowValue`                                                                                                                                       | `projects/caelundas/caelundas-web/src/hooks/cascader/use-filter-cascader/use-filter-cascader.ts:263`                                                               |
| `anonymous`                     | 1       | `handleChange`                                                                                                                                     | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/filter-date-range-editor/filter-date-range-editor.tsx:76`   |
| `anonymous`                     | 1       | `handleChange`                                                                                                                                     | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/filter-date-range-editor/filter-date-range-editor.tsx:88`   |
| `countActiveEventFilterRules`   | 1       | `toEventFilterInput`                                                                                                                               | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-filter-tree/use-event-filter-tree.ts:34`                                                        |
| `isSameEventFilter`             | 1       | `normalizeEventFilter`                                                                                                                             | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-event-filter-tree/use-event-filter-tree.ts:52`                                                        |
| `hasChipsAfterHead`             | 1       | `some(…)`                                                                                                                                          | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/use-filter-strip.ts:87`                                                                  |
| `some(…)`                       | 1       | `isRequiredFilterRule`                                                                                                                             | `projects/caelundas/caelundas-web/src/hooks/filter-strip/use-filter-strip/use-filter-strip.ts:97`                                                                  |
| `handleTreeViewSelect`          | 1       | `handleFilterChange`                                                                                                                               | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-filtering/use-filtering.ts:65`                                                   |
| `getDefaultFilter`              | 1       | `find(…)`                                                                                                                                          | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-filtering/use-filtering.ts:87`                                                   |
| `useMemo(…)`                    | 1       | `createEventGroupFields`                                                                                                                           | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-selecting/use-selecting.ts:36`                                                   |
| `search`                        | 1       | `toColumnsSearch`                                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-selecting/use-selecting.ts:50`                                                   |
| `handleMetricsChange`           | 1       | `toMetricsChange`                                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-selecting/use-selecting.ts:54`                                                   |
| `useStripLines`                 | 1       | `useLayoutEffect(…)`                                                                                                                               | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-folding/hooks/use-strip-lines/use-strip-lines.ts:19`                             |
| `update`                        | 1       | `markStripLines`                                                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-folding/hooks/use-strip-lines/use-strip-lines.ts:35`                             |
| `StripFoldButton`               | 1       | `useQueryStripBase`                                                                                                                                | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/query-strip-base/components/strip-fold-button/strip-fold-button.tsx:32`             |
| `FilterBaseButton`              | 1       | `useFilterStrip`                                                                                                                                   | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/filter-base-button/filter-base-button.tsx:36`               |
| `findRuleOperator`              | 1       | `find(…)`                                                                                                                                          | `projects/caelundas/caelundas-web/src/hooks/controls/use-filter-field-chip/use-filter-field-chip.ts:68`                                                            |
| `useQueryStripFacet`            | 1       | `useQueryCascader`                                                                                                                                 | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip-facet/use-query-strip-facet.ts:17`                                                         |
| `createFacetMenu`               | 1       | `toFacetMenu`                                                                                                                                      | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip-facet/use-query-strip-facet.ts:24`                                                         |
| `createTagsMenu`                | 1       | `toTagsMenu`                                                                                                                                       | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip-facet/use-query-strip-facet.ts:28`                                                         |
| `onValueChange`                 | 1       | `find(…)`                                                                                                                                          | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-query-strip-facet/use-query-strip-facet.ts:58`                                                         |
| `useMemo(…)`                    | 1       | `filter(…)`                                                                                                                                        | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/filter-facet-buttons/filter-field-button.tsx:48`            |
| `onPick`                        | 1       | `find(…)`                                                                                                                                          | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/filter-facet-buttons/filter-field-button.tsx:61`            |
| `anonymous`                     | 1       | `focus`                                                                                                                                            | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/filter-facet-buttons/filter-facet-buttons.tsx:128`          |
| `anonymous`                     | 1       | `focus`                                                                                                                                            | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/filter-facet-buttons/filter-facet-buttons.tsx:135`          |
| `anonymous`                     | 1       | `focus`                                                                                                                                            | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/filter-strip/components/filter-facet-buttons/filter-facet-buttons.tsx:146`          |
| `listPickedGroups`              | 1       | `filter(…)`                                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/controls/use-picked-group-chips/use-picked-group-chips.ts:30`                                                          |
| `findRunNodes`                  | 1       | `find(…)`                                                                                                                                          | `projects/caelundas/caelundas-web/src/hooks/group-strip/use-group-strip-runs/use-group-strip-runs.ts:148`                                                          |
| `useMemo(…)`                    | 1       | `createEventGroupFields`                                                                                                                           | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-grouping/use-grouping.ts:32`                                                     |
| `GroupBaseButton`               | 1       | `useGroupStripItems`                                                                                                                               | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/group-base-button/group-base-button.tsx:32`                  |
| `onPick`                        | 1       | `filter(…)`                                                                                                                                        | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/group-facet-buttons/group-facet-buttons.tsx:96`              |
| `anonymous`                     | 1       | `filter(…)`                                                                                                                                        | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/group-strip/components/group-facet-buttons/group-facet-buttons.tsx:165`             |
| `usePaging`                     | 1       | `useSearchChange`                                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-paging/use-paging.ts:13`                                                         |
| `handlePageChange`              | 1       | `toPageChange`                                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-paging/use-paging.ts:31`                                                         |
| `handlePageSizeChange`          | 1       | `toPageSizeChange`                                                                                                                                 | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-paging/use-paging.ts:37`                                                         |
| `handlePick`                    | 1       | `toMetricList`                                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-metric-select-strip/use-metric-select-strip.ts:37`                               |
| `handleRemove`                  | 1       | `filter(…)`                                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-metric-select-strip/use-metric-select-strip.ts:46`                               |
| `toMetricValue`                 | 1       | `every(…)`                                                                                                                                         | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-metric-select-strip/use-metric-select-strip.ts:86`                               |
| `handleColumnReplace`           | 1       | `map(…)`                                                                                                                                           | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-select-strip/use-select-strip.ts:52`                                             |
| `handleColumnsPick`             | 1       | `toColumnIds`                                                                                                                                      | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-select-strip/use-select-strip.ts:57`                                             |
| `handleOnly`                    | 1       | `toColumnIds`                                                                                                                                      | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-select-strip/use-select-strip.ts:63`                                             |
| `SelectFacetButton`             | 1       | `useQueryStripFacet`                                                                                                                               | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/select-strip/select-facet-button.tsx:27`                                            |
| `useSorting`                    | 1       | `useSearchChange`                                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-sorting/use-sorting.ts:14`                                                       |
| `handleSortChange`              | 1       | `toSortChange`                                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-sorting/use-sorting.ts:32`                                                       |
| `findSortMetric`                | 1       | `parseMetrics`                                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-labels/use-sort-labels.ts:46`                                                |
| `listSortNames`                 | 1       | `labelSortChip`                                                                                                                                    | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-labels/use-sort-labels.ts:150`                                               |
| `pathSort`                      | 1       | `find(…)`                                                                                                                                          | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-sort-strip/hooks/use-sort-labels/use-sort-labels.ts:175`                                               |
| `useMemo(…)`                    | 1       | `createEventGroupFields`                                                                                                                           | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/sort-strip/sort-strip.tsx:45`                                                       |
| `useViewing`                    | 1       | `useSearchChange`                                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-viewing/use-viewing.ts:14`                                                       |
| `handleViewSelect`              | 1       | `toViewChange`                                                                                                                                     | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/hooks/use-viewing/use-viewing.ts:27`                                                       |
| `handleValueChange`             | 1       | `getViewSelection`                                                                                                                                 | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:72`                                                                       |
| `deriveViewStrip`               | 1       | `listViewChoices`                                                                                                                                  | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:98`                                                                       |
| `findActiveViewId`              | 1       | `toEventFilterInput`                                                                                                                               | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:132`                                                                      |
| `listViewChoices`               | 1       | `map(…)`                                                                                                                                           | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:225`                                                                      |
| `resolveSort`                   | 1       | `resolveReference`                                                                                                                                 | `projects/caelundas/caelundas-web/src/hooks/query-strip/use-view-strip/use-view-strip.ts:384`                                                                      |
| `ViewStrip`                     | 1       | `useViewStrip`                                                                                                                                     | `projects/caelundas/caelundas-web/src/components/querying/query-bar/components/view-strip/view-strip.tsx:38`                                                       |
| `useMemo(…)`                    | 1       | `parseFoldedStrips`                                                                                                                                | `projects/caelundas/caelundas-web/src/components/querying/query-bar/query-bar.tsx:64`                                                                              |
| `useTagIcons`                   | 1       | `useMemo(…)`                                                                                                                                       | `projects/caelundas/caelundas-web/src/hooks/tags/use-tag-icons/use-tag-icons.ts:11`                                                                                |
| `TagIconsProvider`              | 1       | `useTagIcons`                                                                                                                                      | `projects/caelundas/caelundas-web/src/components/tags/tag-icons-provider/tag-icons-provider.tsx:21`                                                                |
| `report`                        | 1       | `setFollowed(…)`                                                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-display/hooks/use-calendar-pages/use-calendar-pages.ts:51`                                       |
| `then(…)`                       | 1       | `setFollowed(…)`                                                                                                                                   | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-display/hooks/use-calendar-pages/use-calendar-pages.ts:61`                                       |
| `catch(…)`                      | 1       | `toError`                                                                                                                                          | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-display/hooks/use-calendar-pages/use-calendar-pages.ts:70`                                       |
| `catch(…)`                      | 1       | `toError`                                                                                                                                          | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-display/hooks/use-calendar-pages/use-calendar-pages.ts:100`                                      |
| `readFollowingPages`            | 1       | `findEventPage`                                                                                                                                    | `projects/caelundas/caelundas-web/src/hooks/calendar/use-calendar-display/hooks/use-calendar-pages/use-calendar-pages.ts:145`                                      |
| `cleanColumns`                  | 1       | `isSame`                                                                                                                                           | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/query-params-flags.utilities.ts:21`                                                        |
| `keepLevel`                     | 1       | `keepPicks`                                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/query-params-flags.utilities.ts:157`                                                       |
| `keepRule`                      | 1       | `keepPicks`                                                                                                                                        | `projects/caelundas/caelundas-web/src/hooks/params/use-query-parameters/query-params-flags.utilities.ts:230`                                                       |
| `shouldReload`                  | 1       | `getCalendarReloadKey`                                                                                                                             | `projects/caelundas/caelundas-web/src/routes/index.tsx:63`                                                                                                         |
| `useMemo(…)`                    | 1       | `parseCalendarDate`                                                                                                                                | `projects/caelundas/caelundas-web/src/routes/index.tsx:155`                                                                                                        |
| `useMemo(…)`                    | 1       | `createEventGroupFields`                                                                                                                           | `projects/caelundas/caelundas-web/src/routes/index.tsx:157`                                                                                                        |

</details>
<!-- callidescope:end -->
