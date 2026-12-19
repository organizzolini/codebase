<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/caelundas/caelundas-web`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 2184 |
| Files | 930 |
| Calls traced | 2103 |
| Call stacks | 286 |
| Deepest stack | 6 |
| Stacks through recursion | 1 |
| Unfollowable calls | 828 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 6 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `IndexPage`** — depth ≥ 6 · declared

```text
🚀 IndexPage(): ReactNode [projects/caelundas/caelundas-web/src/routes/index.tsx:285]
   ↳ Renders the landing page's heading.
  └─> useLayoutParameters(timeZone: string): UseLayoutParametersResult [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/use-layout-parameters.ts:16]
     ↳ Composes the layout, date and display handlers over the layout and display query hooks, and gives the page their keys.
    └─> useLayout(): UseLayoutResult [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout/use-layout.ts:14]
       ↳ Writes the changes of the layout, its days and its scale; a day opens as a new history entry, the comparison replaces…
      └─> useCalendarDatePicker(): UseCalendarDatePickerResult [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:37]
         ↳ Gives the date picker's periods, grids, labels and links: what a range, a layout and a mode say.
        └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-calendar-days/use-calendar-days.ts:13]
           ↳ Writes zoned midnights and tells a whole month.
          └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-calendar-days/use-calendar-days.ts:18]
```

**2. `LayoutGroupsProvider`** — depth ≥ 6 · orphan-root

```text
🚀 LayoutGroupsProvider(properties: Readonly<LayoutGroupsProviderProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layout-groups-provider/layout-groups-provider.tsx:26]
   ↳ Holds the table's closed groups and pages, so the table and the toolbar's strips agree.
  └─> useLayoutGroupExpansion(initialOpen?: readonly string[]): UseLayoutGroupExpansionResult [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.ts:17]
     ↳ Gives the page's shared open and loaded groups with what changes them, seeded from the link; a layout's own state…
    └─> useLayoutGroupsState(): UseLayoutGroupsStateResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-layout-groups-state/use-layout-groups-state.ts:18]
       ↳ Reduces the shared group state: toggles, collapse actions and id comparison, unchanged when nothing changes.
      └─> useExpandedGroupChanges(): UseExpandedGroupChangesResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:20]
         ↳ Gives what changes which groups are open: collapse actions, opening or closing levels, toggling and the groups picked…
        └─> useCallback(…)(…): { canCollapse: boolean; canExpand: boolean; } [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:26]
          └─> findPlaces(…): { hasClosed: boolean; hasOpen: boolean; } [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-open-query/open-places.utilities.ts:49]
             ↳ Whether any place has a choice of its own, open and closed, at some levels.
```

**3. `modelOf`** — depth ≥ 6 · orphan-root

```text
🚀 modelOf(row: QueryMenuRow): QueryMenuRowModel [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:113]
  └─> toRowModel(tools: ModelTools, facts: TreeFacts, row: QueryMenuRow): QueryMenuRowModel [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:313]
     ↳ What one row draws beyond its name: its control, its count and its ellipsis.
    └─> toControl(…): QueryMenuRowControl | undefined [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:234]
       ↳ The control at a row's head: a parent's own box, a pick's box or radio, or none.
      └─> toPickedState(…): "checked" | "indeterminate" | "unchecked" [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:293]
         ↳ Checked when the item is picked, indeterminate when only some of the rows beneath a branch are, else unchecked.
        └─> listLeafValues(node: CascaderNode): string[] (cycle) [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:145]
           ↳ The leaves beneath a node, or the node itself when it holds none.
          └─> flatMap(…)(this: undefined, child: CascaderNode<unknown>): string[] (cycle) [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:150]
```

<details>
<summary>283 more call stacks</summary>

**4. `EventMenuItems`** — depth ≥ 6 · orphan-root

```text
🚀 EventMenuItems(properties: Readonly<EventMenuItemsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layout-timeline/components/event-timeline-menu/components/event-menu-items/event-menu-items.tsx:29]
   ↳ Renders the choices of an event's menu, Group by, Sort by and Filter by, for a menu whose box something else draws.
  └─> useEventQueryFilter(): UseEventQueryFilterResult [projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-query-filter/use-event-query-filter.ts:27]
     ↳ Builds an event's Filter by choices from its tags and timings, and says which tags can be filtered.
    └─> useTimingPicks(): UseTimingPicksResult [projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-query-filter/hooks/use-timing-picks/use-timing-picks.ts:20]
       ↳ Lists the timing rules an event can be filtered to: days, start weekday and hour, duration.
      └─> useEventFormat(): UseEventFormatResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-event-format/use-event-format.ts:18]
         ↳ Writes event times, ranges, spans and durations, day headings, and the full description screen readers get.
        └─> useEventStamps(): UseEventStampsResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:10]
           ↳ Gives the writers of an instant in a zone: its year, its time of day, and its day and time.
          └─> useCallback(…)(date: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:19]
```

**5. `EventMenuContent`** — depth ≥ 6 · orphan-root

```text
🚀 EventMenuContent(properties: Readonly<EventMenuContentProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/components/event-menu-content/event-menu-content.tsx:31]
   ↳ Renders an event's menu of Group by, Sort by and Filter by, built when it opens.
  └─> useEventQueryFilter(): UseEventQueryFilterResult [projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-query-filter/use-event-query-filter.ts:27]
     ↳ Builds an event's Filter by choices from its tags and timings, and says which tags can be filtered.
    └─> useTimingPicks(): UseTimingPicksResult [projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-query-filter/hooks/use-timing-picks/use-timing-picks.ts:20]
       ↳ Lists the timing rules an event can be filtered to: days, start weekday and hour, duration.
      └─> useEventFormat(): UseEventFormatResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-event-format/use-event-format.ts:18]
         ↳ Writes event times, ranges, spans and durations, day headings, and the full description screen readers get.
        └─> useEventStamps(): UseEventStampsResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:10]
           ↳ Gives the writers of an instant in a zone: its year, its time of day, and its day and time.
          └─> useCallback(…)(date: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:19]
```

**6. `LayoutTimeline`** — depth ≥ 6 · orphan-root

```text
🚀 LayoutTimeline(properties: Readonly<LayoutTimelineProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layout-timeline/layout-timeline.tsx:90]
   ↳ Renders the events as a Gantt timeline: a row per group, instants as circles, spans as true-length bars, and clustered…
  └─> useLayoutOpen(hasDays?: boolean): UseLayoutOpenResult [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open.ts:20]
     ↳ A layout's open groups, shared or its own, those to read (the days' too when asked), and what drops ids no level holds.
    └─> useLayoutGroupsState(): UseLayoutGroupsStateResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-layout-groups-state/use-layout-groups-state.ts:18]
       ↳ Reduces the shared group state: toggles, collapse actions and id comparison, unchanged when nothing changes.
      └─> useExpandedGroupChanges(): UseExpandedGroupChangesResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:20]
         ↳ Gives what changes which groups are open: collapse actions, opening or closing levels, toggling and the groups picked…
        └─> useCallback(…)(…): { canCollapse: boolean; canExpand: boolean; } [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:26]
          └─> findPlaces(…): { hasClosed: boolean; hasOpen: boolean; } [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-open-query/open-places.utilities.ts:49]
             ↳ Whether any place has a choice of its own, open and closed, at some levels.
```

**7. `CalendarAllDayIcons`** — depth ≥ 6 · orphan-root

```text
🚀 CalendarAllDayIcons(properties: Readonly<CalendarAllDayIconsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/components/calendar-all-day-icons/calendar-all-day-icons.tsx:41]
   ↳ Draws a day's groups as icon pills that fit, plus a "+N" popover for the rest.
  └─> useLayoutCalendarFittingCount(…): UseLayoutCalendarFittingCountResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/components/calendar-all-day-icons/hooks/use-layout-calendar-fitting-count/use-layout-calendar-fitting-count.ts:17]
     ↳ Counts the `data-fit-item` pills of a row that fit its width before a "+N" button.
    └─> useAllDay(): UseAllDayResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/hooks/use-all-day/use-all-day.ts:16]
       ↳ Decides how many pills fit the all-day row, its next mode, each day's groups as pills or cards, and its label.
      └─> useAllDayGroups(): UseAllDayGroupsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/hooks/use-all-day/hooks/use-all-day-groups/use-all-day-groups.ts:15]
         ↳ Gives all day groups functions.
        └─> useCallback(…)(…): { closed: EventGroupNode[]; opened: EventGroupNode[]; } [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/hooks/use-all-day/hooks/use-all-day-groups/use-all-day-groups.ts:49]
          └─> isOpenAt(open: ReadonlySet<string>, place: string, groupId: string): boolean [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-open-query/open-places.utilities.ts:79]
             ↳ Whether a group is open in a place: by its own choice there, else its level's, else the whole place's, else…
```

**8. `CalendarMonthBand`** — depth ≥ 6 · orphan-root

```text
🚀 CalendarMonthBand(properties: Readonly<CalendarMonthBandProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/components/calendar-month-band/calendar-month-band.tsx:51]
   ↳ A bar of the groups of events running through every day of its span, with the shared state button.
  └─> useMemo(…)(): EventGroupNode[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/components/calendar-month-band/calendar-month-band.tsx:70]
    └─> toKeyedGroups(…): EventGroupNode[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.utilities.ts:62]
       ↳ Groups events by their client-derived keys, a level at a time: every keyed group holds an event, else "No …".
      └─> createTagTree(fields: readonly EventGroupField[]): TagTree [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-keys.utilities.ts:22]
         ↳ Builds a client `TagTree` from the calendar's event group fields.
        └─> indexFieldTags(…): void [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-keys.utilities.ts:204]
           ↳ Records one tag root field and its depth-first values into `state`.
          └─> recordTagPlace(…): void [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-keys.utilities.ts:465]
             ↳ Appends a deduplicated placement onto a tag's metadata entry.
```

**9. `CalendarMonthCell`** — depth ≥ 6 · orphan-root

```text
🚀 CalendarMonthCell(properties: Readonly<CalendarMonthCellProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/components/calendar-month-cell/calendar-month-cell.tsx:48]
   ↳ Renders a day cell: its number, which alone opens its week, and its events as groups that open in place.
  └─> useMemo(…)(): EventGroupNode[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/components/calendar-month-cell/calendar-month-cell.tsx:66]
    └─> toDayGroups(…): EventGroupNode[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/calendar-month-grid.utilities.ts:34]
       ↳ A day's groups as the cells' nodes, each counting that day's events; an open one holds its children, colored by it…
      └─> countBanded(group: LoadedGroup, day: string, view: Readonly<DayGroupsView>): number [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/calendar-month-grid.utilities.ts:102]
         ↳ How many events that run through a day a band draws out of a group, open or closed.
        └─> isOnDay(event: CalendarEventRecord, day: string, timeZone: string): boolean [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/calendar-month-grid.utilities.ts:135]
           ↳ Whether an event runs through a day, as the day is in the zone.
          └─> formatCalendarDate(date: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-calendar-days/calendar-days.utilities.ts:42]
             ↳ Writes the zone's calendar day for an instant as `YYYY-MM-DD`, the search parameter's form.
```

**10. `CalendarMonthGrid`** — depth ≥ 6 · orphan-root

```text
🚀 CalendarMonthGrid(properties: Readonly<CalendarMonthGridProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/calendar-month-grid.tsx:53]
   ↳ Renders the month: an All month bar, a weekday header, then each week's bar over its day cells, which draw that day's…
  └─> useMemo(…)(): Map<string, BandedGroups> [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/calendar-month-grid.tsx:92]
    └─> toKeyedGroups(…): EventGroupNode[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.utilities.ts:62]
       ↳ Groups events by their client-derived keys, a level at a time: every keyed group holds an event, else "No …".
      └─> createTagTree(fields: readonly EventGroupField[]): TagTree [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-keys.utilities.ts:22]
         ↳ Builds a client `TagTree` from the calendar's event group fields.
        └─> indexFieldTags(…): void [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-keys.utilities.ts:204]
           ↳ Records one tag root field and its depth-first values into `state`.
          └─> recordTagPlace(…): void [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-keys.utilities.ts:465]
             ↳ Appends a deduplicated placement onto a tag's metadata entry.
```

**11. `CalendarAllDay`** — depth ≥ 6 · orphan-root

```text
🚀 CalendarAllDay(properties: Readonly<CalendarAllDayProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/calendar-all-day.tsx:43]
   ↳ Renders the all-day row as Icon pills, Name pills or open Cards, beside its one button; timed events are in the hour…
  └─> useMemo(…)(): AllDayColumn[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/calendar-all-day.tsx:60]
    └─> toKeyedGroups(…): EventGroupNode[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.utilities.ts:62]
       ↳ Groups events by their client-derived keys, a level at a time: every keyed group holds an event, else "No …".
      └─> createTagTree(fields: readonly EventGroupField[]): TagTree [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-keys.utilities.ts:22]
         ↳ Builds a client `TagTree` from the calendar's event group fields.
        └─> indexFieldTags(…): void [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-keys.utilities.ts:204]
           ↳ Records one tag root field and its depth-first values into `state`.
          └─> recordTagPlace(…): void [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-keys.utilities.ts:465]
             ↳ Appends a deduplicated placement onto a tag's metadata entry.
```

**12. `LayoutCalendar`** — depth ≥ 6 · orphan-root

```text
🚀 LayoutCalendar(properties: Readonly<LayoutCalendarProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/layout-calendar.tsx:38]
   ↳ Renders the month, week or day in the vendored event calendar; its cells draw the loader's groups as pills.
  └─> useLayoutOpen(hasDays?: boolean): UseLayoutOpenResult [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open.ts:20]
     ↳ A layout's open groups, shared or its own, those to read (the days' too when asked), and what drops ids no level holds.
    └─> useLayoutGroupsState(): UseLayoutGroupsStateResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-layout-groups-state/use-layout-groups-state.ts:18]
       ↳ Reduces the shared group state: toggles, collapse actions and id comparison, unchanged when nothing changes.
      └─> useExpandedGroupChanges(): UseExpandedGroupChangesResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:20]
         ↳ Gives what changes which groups are open: collapse actions, opening or closing levels, toggling and the groups picked…
        └─> useCallback(…)(…): { canCollapse: boolean; canExpand: boolean; } [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:26]
          └─> findPlaces(…): { hasClosed: boolean; hasOpen: boolean; } [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-open-query/open-places.utilities.ts:49]
             ↳ Whether any place has a choice of its own, open and closed, at some levels.
```

**13. `LayoutDatabaseCharts`** — depth ≥ 6 · orphan-root

```text
🚀 LayoutDatabaseCharts(properties: Readonly<LayoutDatabaseChartsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-charts/layout-database-charts.tsx:29]
   ↳ Renders a bar chart per metric: a bar per group shown, stacked by subgroup where the metric adds up.
  └─> useLayoutOpen(hasDays?: boolean): UseLayoutOpenResult [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open.ts:20]
     ↳ A layout's open groups, shared or its own, those to read (the days' too when asked), and what drops ids no level holds.
    └─> useLayoutGroupsState(): UseLayoutGroupsStateResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-layout-groups-state/use-layout-groups-state.ts:18]
       ↳ Reduces the shared group state: toggles, collapse actions and id comparison, unchanged when nothing changes.
      └─> useExpandedGroupChanges(): UseExpandedGroupChangesResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:20]
         ↳ Gives what changes which groups are open: collapse actions, opening or closing levels, toggling and the groups picked…
        └─> useCallback(…)(…): { canCollapse: boolean; canExpand: boolean; } [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:26]
          └─> findPlaces(…): { hasClosed: boolean; hasOpen: boolean; } [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-open-query/open-places.utilities.ts:49]
             ↳ Whether any place has a choice of its own, open and closed, at some levels.
```

**14. `EventGroupDatabaseTotals`** — depth ≥ 6 · orphan-root

```text
🚀 EventGroupDatabaseTotals(properties: Readonly<EventGroupDatabaseTotalsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/components/event-group-database-totals/event-group-database-totals.tsx:43]
   ↳ Renders a group as a nested card: swatch, name, compact value, share and change; a button when it has subgroups.
  └─> useTotalsSubtotal(): UseTotalsSubtotalResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/components/event-group-database-totals/hooks/use-totals-subtotal/use-totals-subtotal.ts:16]
     ↳ Reads a group's number for a metric, the previous period's, and its share of the whole.
    └─> useTotals(): UseTotalsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/hooks/use-totals/use-totals.ts:22]
       ↳ Pairs each total with its metric, and finds each group's value, color and share of the whole.
      └─> useMetricValues(): UseMetricValuesResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-values/use-metric-values.ts:22]
         ↳ Reads and writes metric values and changes: a value as text, and how it moved from the previous period.
        └─> useDurationSpan(): UseDurationSpanResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-duration-span/use-duration-span.ts:20]
           ↳ Writes a duration in minutes as its largest units, such as `8 years, 11 months` or `3 h 20 min`.
          └─> useCallback(…)(minutes: number, options?: Readonly<DurationSpanOptions> | undefined): string [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-duration-span/use-duration-span.ts:27]
```

**15. `LayoutDatabaseTotals`** — depth ≥ 6 · orphan-root

```text
🚀 LayoutDatabaseTotals(properties: Readonly<LayoutDatabaseTotalsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/layout-database-totals.tsx:28]
   ↳ Renders a card for each metric with its total and change against the period before, and the groups it breaks down into.
  └─> useLayoutOpen(hasDays?: boolean): UseLayoutOpenResult [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open.ts:20]
     ↳ A layout's open groups, shared or its own, those to read (the days' too when asked), and what drops ids no level holds.
    └─> useLayoutGroupsState(): UseLayoutGroupsStateResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-layout-groups-state/use-layout-groups-state.ts:18]
       ↳ Reduces the shared group state: toggles, collapse actions and id comparison, unchanged when nothing changes.
      └─> useExpandedGroupChanges(): UseExpandedGroupChangesResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:20]
         ↳ Gives what changes which groups are open: collapse actions, opening or closing levels, toggling and the groups picked…
        └─> useCallback(…)(…): { canCollapse: boolean; canExpand: boolean; } [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:26]
          └─> findPlaces(…): { hasClosed: boolean; hasOpen: boolean; } [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-open-query/open-places.utilities.ts:49]
             ↳ Whether any place has a choice of its own, open and closed, at some levels.
```

**16. `LayoutDatabaseTable`** — depth ≥ 6 · orphan-root

```text
🚀 LayoutDatabaseTable(properties: Readonly<LayoutDatabaseTableProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/layout-database-table.tsx:30]
   ↳ Renders the events as a table, a row each with the columns picked, nested under groups that open and close.
  └─> useLayoutOpen(hasDays?: boolean): UseLayoutOpenResult [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open.ts:20]
     ↳ A layout's open groups, shared or its own, those to read (the days' too when asked), and what drops ids no level holds.
    └─> useLayoutGroupsState(): UseLayoutGroupsStateResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-layout-groups-state/use-layout-groups-state.ts:18]
       ↳ Reduces the shared group state: toggles, collapse actions and id comparison, unchanged when nothing changes.
      └─> useExpandedGroupChanges(): UseExpandedGroupChangesResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:20]
         ↳ Gives what changes which groups are open: collapse actions, opening or closing levels, toggling and the groups picked…
        └─> useCallback(…)(…): { canCollapse: boolean; canExpand: boolean; } [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:26]
          └─> findPlaces(…): { hasClosed: boolean; hasOpen: boolean; } [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-open-query/open-places.utilities.ts:49]
             ↳ Whether any place has a choice of its own, open and closed, at some levels.
```

**17. `Layouts`** — depth ≥ 6 · orphan-root

```text
🚀 Layouts(properties: Readonly<LayoutsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layouts.tsx:151]
   ↳ Renders one toolbar row over the picked layout: the timeline as a Gantt, the table as rows, every other layout in the…
  └─> useGroupColorings(properties: Readonly<UseGroupColoringsProperties>): UseGroupColoringsResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/use-group-colorings.ts:18]
     ↳ Colors the events by the first grouping level's scheme, and the groups by its legend.
    └─> useColorSchemes(): UseColorSchemesResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/use-color-schemes.ts:26]
       ↳ Gives the color scheme of a grouping: first-level tags take palette colors, deeper tags derive from them.
      └─> usePaintNode(): UsePaintNodeResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/hooks/use-paint-node/use-paint-node.ts:17]
         ↳ Gives the painter of a tag and the tags beneath it.
        └─> useColorDerive(): UseColorDeriveResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-color-derive/use-color-derive.ts:11]
           ↳ Derives a child's color from its parent's, spreading hue across siblings, and reads `#rrggbb` or oklch colors.
          └─> useCallback(…)(…): string [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-color-derive/use-color-derive.ts:17]
```

**18. `QueryStrip`** — depth ≥ 6 · orphan-root

```text
🚀 QueryStrip(properties: Readonly<QueryStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/query-strip.tsx:49]
   ↳ Renders a strip: its opener joined to wrapping facets, or once folded their count.
  └─> useStripLines(isDrawn?: boolean): UseStripLinesResult [projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/hooks/use-strip-lines/use-strip-lines.ts:19]
     ↳ Marks which items of the strip begin and end a line as it wraps; pass false while the strip is not drawn.
    └─> useLayoutEffect(…)(): () => void [projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/hooks/use-strip-lines/use-strip-lines.ts:28]
      └─> update(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/hooks/use-strip-lines/use-strip-lines.ts:35]
        └─> markStripLines(root: HTMLElement): void [projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/hooks/use-strip-lines/use-strip-lines.ts:99]
           ↳ Flags the items that open and close a line, measuring until the flags settle.
          └─> getItems(root: HTMLElement): HTMLElement[] [projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/hooks/use-strip-lines/use-strip-lines.ts:76]
             ↳ The strip's items in document order.
```

**19. `DisplayStrip`** — depth ≥ 6 · orphan-root

```text
🚀 DisplayStrip(properties: Readonly<DisplayStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/display-strip/display-strip.tsx:18]
   ↳ Renders the Display button, opening a searchable tree of how the calendar looks, with one facet naming the symbols…
  └─> useDisplayStrip(properties: Readonly<UseDisplayStripProperties>): UseDisplayStripResult [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/use-display-strip.ts:40]
     ↳ Gives the Display strip's model, written to the link.
    └─> useGroupQuery(…): UseGroupQueryResult [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/use-group-query.ts:29]
       ↳ Reads the link's grouping and writes its changes, mirroring the tags a level picks as filter rules in the same entry.
      └─> useMemo(…)(): EventGroupField[] [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/use-group-query.ts:43]
        └─> createEventGroupFields(facets: readonly FacetFieldsFragment[]): EventGroupField[] [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:48]
           ↳ The fields events group by: one per tag root in facet order, then the start's and the end's periods, derived from each…
          └─> describeRoot(facet: FacetFieldsFragment): string [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:144]
             ↳ What a tag root means: its note from the tag data, or one derived from its name for a root with none.
```

**20. `FilterStrip`** — depth ≥ 6 · orphan-root

```text
🚀 FilterStrip(properties: Readonly<FilterStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/filter-strip.tsx:32]
   ↳ Renders the Filter button, opening a tree of values to tick, with one facet per rule.
  └─> useFilterStrip(options: Readonly<UseFilterStripOptions>): UseFilterStripResult [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/use-filter-strip.ts:21]
     ↳ Gives the Filter strip's model: its tree of values to tick and one facet for each rule, finished or not.
    └─> useFilterCascader(): UseFilterCascaderResult [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-cascader/use-filter-cascader.ts:43]
       ↳ Gives what the Filter list offers and ticks, and the filter its ticks write.
      └─> useCallback(…)(fields: readonly EventFilterField[]): CascaderNode[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-cascader/use-filter-cascader.ts:53]
        └─> createFilterItems(…): CascaderNode<unknown>[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-cascader/use-filter-cascader.ts:78]
           ↳ The attributes to filter by, each with the values it takes beneath it; the tag roots sit under a Tag row.
          └─> listPickFields(fields: readonly EventFilterField[]): EventFilterField[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-cascader/use-filter-cascader.ts:190]
             ↳ The fields a list can filter by: those that pick among a set of values.
```

**21. `GroupStrip`** — depth ≥ 6 · orphan-root

```text
🚀 GroupStrip(properties: Readonly<GroupStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/group-strip.tsx:29]
   ↳ Renders the Group button, opening a searchable list to group by, with one facet per run of levels.
  └─> useGroupStrip(properties: Readonly<UseGroupStripProperties>): UseGroupStripResult [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/use-group-strip.ts:30]
     ↳ Gives the Group strip's model: its title, tree and one facet for each run of levels, over the link's grouping and the…
    └─> useGroupQuery(…): UseGroupQueryResult [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/use-group-query.ts:29]
       ↳ Reads the link's grouping and writes its changes, mirroring the tags a level picks as filter rules in the same entry.
      └─> useMemo(…)(): EventGroupField[] [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/use-group-query.ts:43]
        └─> createEventGroupFields(facets: readonly FacetFieldsFragment[]): EventGroupField[] [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:48]
           ↳ The fields events group by: one per tag root in facet order, then the start's and the end's periods, derived from each…
          └─> describeRoot(facet: FacetFieldsFragment): string [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:144]
             ↳ What a tag root means: its note from the tag data, or one derived from its name for a root with none.
```

**22. `LayoutStrip`** — depth 6 · orphan-root

```text
🚀 LayoutStrip(properties: Readonly<LayoutStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/layout-strip.tsx:19]
   ↳ Renders the Layout button, opening a searchable tree of the layouts, with one facet naming the one shown.
  └─> useLayoutStrip(properties: Readonly<UseLayoutStripProperties>): UseLayoutStripResult [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-strip/use-layout-strip.ts:43]
     ↳ Gives the Layout strip's model: the layouts nested under Calendar, Timeline and Database, and the one shown, written to…
    └─> map(…)(group: UseLayoutGroup): CascaderNode<unknown> [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-strip/use-layout-strip.ts:59]
      └─> toGroupNode(group: Readonly<UseLayoutGroup>): CascaderNode [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-strip/use-layout-strip.ts:126]
         ↳ A branch of the menu, its layouts or scales beneath it.
        └─> map(…)(…): CascaderNode<unknown> [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-strip/use-layout-strip.ts:129]
          └─> toLayoutNode(name: LayoutName): CascaderNode [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-strip/use-layout-strip.ts:154]
             ↳ A layout as a row of the menu.
```

**23. `SelectStrip`** — depth ≥ 6 · orphan-root

```text
🚀 SelectStrip(properties: Readonly<SelectStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/select-strip.tsx:25]
   ↳ Renders the Select button, opening a searchable list of the table's columns or the charts' metrics, with one facet for…
  └─> useSelectStrip(properties: Readonly<UseSelectStripProperties>): UseSelectStripResult [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/use-select-strip.ts:21]
     ↳ Gives the Select strip's model: the table's columns or the chart layouts' metrics, by layout.
    └─> useFacetTree(properties: Readonly<UseFacetTreeProperties>): UseFacetTreeResult [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/use-facet-tree.ts:46]
       ↳ Builds the option tree of a menu from the facets, listing the roots and tags the generated flag of its capability…
      └─> useMemo(…)(): EventGroupField[] [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/use-facet-tree.ts:58]
        └─> createEventGroupFields(facets: readonly FacetFieldsFragment[]): EventGroupField[] [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:48]
           ↳ The fields events group by: one per tag root in facet order, then the start's and the end's periods, derived from each…
          └─> describeRoot(facet: FacetFieldsFragment): string [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:144]
             ↳ What a tag root means: its note from the tag data, or one derived from its name for a root with none.
```

**24. `SortStrip`** — depth ≥ 6 · orphan-root

```text
🚀 SortStrip(properties: Readonly<SortStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/sort-strip.tsx:24]
   ↳ Renders the Sort button, opening a searchable list to order groups by, with one facet per sort.
  └─> useSortStrip(properties: Readonly<UseSortStripProperties>): UseSortStripResult [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/use-sort-strip.ts:24]
     ↳ Gives the Sort strip's model: its title, tree and one facet for each sort, over the link's sorts and the layout's…
    └─> useSortLevels(): UseSortLevelsResult [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:33]
       ↳ Gives how the sort strip reads and writes its sorts: the choices a layout offers, each sort's facet, and the sorts a…
      └─> useMetricOptions(): UseMetricOptionsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-options/use-metric-options.ts:22]
         ↳ Offers the picker's metrics, and resolves the metrics a layout shows.
        └─> useCallback(…)(catalog: Readonly<MetricCatalog>, layout?: LayoutName): CascaderNode[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-options/use-metric-options.ts:54]
          └─> filter(…)(metric: MetricFieldsFragment): boolean [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-options/use-metric-options.ts:59]
```

**25. `ViewStrip`** — depth 6 · orphan-root

```text
🚀 ViewStrip(properties: Readonly<ViewStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/view-strip/view-strip.tsx:20]
   ↳ Renders the View button, opening a searchable list of view links, with one facet naming the view the link matches, else…
  └─> useViewStrip(properties: Readonly<UseViewStripProperties>): UseViewStripResult [projects/caelundas/caelundas-web/src/components/query-bar/components/view-strip/hooks/use-view-strip/use-view-strip.ts:28]
     ↳ Lists the constant view links and names the one matching the link's filter, group and sort, else Custom.
    └─> toSelectionKey(selection: Readonly<ViewQuery>): string [projects/caelundas/caelundas-web/src/components/query-bar/components/view-strip/hooks/use-view-strip/use-view-strip.ts:124]
       ↳ Serializes a view's filter, group and sort independent of key order.
      └─> toEventFilterInput(node: EventFilterNode | undefined): EventFilterGroupInput | null [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/events-api.utilities.ts:169]
         ↳ Writes the filter tree as the API's filter input, leaving out unfinished rules and empty groups; an empty tree answers…
        └─> toRuleInput(rule: EventFilterRule): EventFilterRuleInput | null [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/events-api.utilities.ts:315]
           ↳ Writes one rule, or answers `null` while it is not finished: a range needs both its ends.
          └─> toRuleValues(value: EventFilterValue | undefined): string[] [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/events-api.utilities.ts:342]
             ↳ Writes the values a rule holds as text, dropping the empty ones.
```

**26. `read`** — depth ≥ 6 · orphan-root

```text
🚀 read(…): Promise<CalendarData> [projects/caelundas/caelundas-web/src/routes/index.tsx:102]
  └─> loadCalendar(linkSearch: CalendarSearch, wanted?: AbortSignal): Promise<CalendarData> [projects/caelundas/caelundas-web/src/components/layouts/calendar-loader.utilities.ts:45]
     ↳ Reads what the link's layout draws: events, groups, metrics and the empty notice; rejects, reading no more, once…
    └─> readBasics(…): Promise<{ anchor: Date; chosen: ChosenMetrics | null; dataset: EventsDataset | null; facets: FacetFieldsFragment[]; read: DateSpan; search: CalendarSearch; visible: DateSpan; }> [projects/caelundas/caelundas-web/src/components/layouts/calendar-loader.utilities.ts:125]
       ↳ Resolves the link's days, then reads the facets and dataset, and asks the catalog beside them for the layout's metrics.
      └─> resolveWindow(…): { anchor: Date; read: DateSpan; search: CalendarSearch; visible: DateSpan; } [projects/caelundas/caelundas-web/src/components/layouts/calendar-loader.utilities.ts:153]
         ↳ The search with the opening layout, the day it anchors on (today if none), and the days it shows and reads around it.
        └─> readOpeningLayout(named: LayoutName | undefined): LayoutName | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities.ts:54]
           ↳ The layout the link names, else the one the page opens on; none without a page to measure.
          └─> readWideViewport(): boolean | undefined [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/use-wide-viewport.utilities.ts:8]
             ↳ Whether the page is tablet-wide; undefined without a page to measure, as on a server.
```

**27. `IndexCalendar`** — depth ≥ 6 · orphan-root

```text
🚀 IndexCalendar(…): ReactNode [projects/caelundas/caelundas-web/src/routes/index.tsx:113]
   ↳ Renders the calendar, with the query operations that read and write the link.
  └─> useOpenQuery(): UseOpenQueryResult [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-open-query/use-open-query.ts:14]
     ↳ Reads the open groups from the link and writes them in place, so opening a group does not fill the history.
    └─> useCallback(…)(open: readonly string[]): void [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-open-query/use-open-query.ts:27]
      └─> keepOpenGroups(ids: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-open-query/open-groups.utilities.ts:31]
         ↳ The ids whose parent is open in the same place, the top level always; what a place closes stays.
        └─> capOpenGroups(ids: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-open-query/open-groups.utilities.ts:9]
           ↳ At most the most ids the link keeps, shallowest first then in order, so a parent outlasts its children.
          └─> map(…)({ position }: { depth: number; position: number; }): number [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-open-query/open-groups.utilities.ts:22]
```

**28. `readSkyfieldOverrides`** — depth ≥ 5 · orphan-root

```text
🚀 readSkyfieldOverrides(search: Readonly<Record<string, unknown>>): SkyfieldOverrides [projects/caelundas/caelundas-web/src/components/skyfield-backdrop/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:30]
  └─> readStrokes(…): Pick<SkyfieldOverrides, "eclipticColor" | "eclipticOpacity" | "eclipticWidth" | "lineColor" | "lineOpacity" | "lineWidth" | "rejectedKeys"> [projects/caelundas/caelundas-web/src/components/skyfield-backdrop/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:217]
     ↳ Reads how the figures and the ecliptic are stroked, naming every key the link gives a value it cannot read.
    └─> readStroke(…): { color: string; opacity: number; rejected: string[]; width: number; } [projects/caelundas/caelundas-web/src/components/skyfield-backdrop/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:183]
       ↳ Reads one stroke from the link: `<prefix>Color`, `Opacity` and `Width`, clamped; an unreadable key falls back and is…
      └─> normalizeHexadecimalColor(value: unknown, fallback: string): string [projects/caelundas/caelundas-web/src/components/skyfield-backdrop/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:136]
         ↳ Reads a three or six digit hexadecimal color as lowercase `#rrggbb`, or the fallback; a number is never read.
        └─> from(…)(digit: string): string [projects/caelundas/caelundas-web/src/components/skyfield-backdrop/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:144]
```

**29. `flushPendingBatch`** — depth 5 · orphan-root

```text
🚀 flushPendingBatch(): Promise<Record<string, CalendarEventsRead | Error>> [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/use-open-group-loader.utilities.ts:150]
   ↳ Flushes the active microtask batch as one aliased `calendarEvents` GraphQL HTTP POST request.
  └─> parseBatchResponse(…): Record<string, CalendarEventsRead | Error> [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/use-open-group-loader.utilities.ts:360]
     ↳ Isolates alias-scoped GraphQL errors while throwing request-level errors for the whole batch.
    └─> mapBatchEntries(…): Record<string, CalendarEventsRead | Error> [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/use-open-group-loader.utilities.ts:298]
       ↳ Validates and maps non-error `calendarEvents` alias entries into `resolved`.
      └─> mapBatchResult(raw: CalendarEventsResultFieldsFragment): CalendarEventsRead [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/use-open-group-loader.utilities.ts:340]
         ↳ Maps one raw `calendarEvents` fragment into `CalendarEventsRead`.
        └─> mapBatchEventPage(…): EventPageRead [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/use-open-group-loader.utilities.ts:312]
           ↳ Maps a raw GraphQL `eventPage` fragment into `CalendarEventsRead["eventPage"]`.
```

**30. `SkyfieldBackdropMount`** — depth ≥ 5 · orphan-root

```text
🚀 SkyfieldBackdropMount(properties: Readonly<SkyfieldBackdropMountProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/skyfield-backdrop/skyfield-backdrop-mount.tsx:22]
   ↳ Renders the skyfield the link asks for behind the page; draws nothing until the sky is built in the browser.
  └─> useSkyfield(): UseSkyfieldResult [projects/caelundas/caelundas-web/src/components/skyfield-backdrop/hooks/use-skyfield/use-skyfield.ts:40]
     ↳ Asks the API for the skyfield behind the page as an SVG, keeping the last one until the next arrives.
    └─> useWindowSize(): UseWindowSizeResult [projects/caelundas/caelundas-web/src/components/skyfield-backdrop/hooks/use-skyfield/hooks/use-window-size/use-window-size.ts:12]
       ↳ The window's size, read after mount and again once a resize has settled.
      └─> useEffect(…)(): () => void [projects/caelundas/caelundas-web/src/components/skyfield-backdrop/hooks/use-skyfield/hooks/use-window-size/use-window-size.ts:21]
        └─> measure(): void [projects/caelundas/caelundas-web/src/components/skyfield-backdrop/hooks/use-skyfield/hooks/use-window-size/use-window-size.ts:23]
```

**31. `handleKeyDown`** — depth ≥ 5 · orphan-root

```text
🚀 handleKeyDown(event: KeyboardEvent<HTMLInputElement>): void [projects/caelundas/caelundas-web/src/components/query-menu-tree/query-menu-tree.tsx:77]
  └─> pressKey(kind: "open" | "press", value: string): void [projects/caelundas/caelundas-web/src/components/query-menu-tree/query-menu-tree.tsx:103]
    └─> pressRow(…)(): void [projects/caelundas/caelundas-web/src/components/query-menu-tree/query-menu-tree.tsx:118]
      └─> toggleBranch(value: string): void [projects/caelundas/caelundas-web/src/components/query-menu-tree/query-menu-tree.tsx:74]
        └─> setOpen(…)(previous: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/query-menu-tree/query-menu-tree.tsx:75]
```

**32. `summarizeTags`** — depth 5 · orphan-root

```text
🚀 summarizeTags(…): TagSummary [projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-group-tags/use-event-group-tags.ts:252]
   ↳ What a facet says of a level's tags: one name, or a count and the nearest shared parent's plural; names for its tooltip.
  └─> labelRows(…): string [projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-group-tags/use-event-group-tags.ts:96]
     ↳ Several tags as a count and their nearest shared tag's plural, out of its leaves, or of their siblings when a parent is…
    └─> listSiblingIds(…): string[] [projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-group-tags/use-event-group-tags.ts:195]
       ↳ The ids of the tags beside each row, its own among them: its parent's children, or the root's.
      └─> listChildTags(field: Pick<EventGroupField, "values">, parent?: null | string): string[] [projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-group-tags/use-event-group-tags.ts:113]
         ↳ The ids of the tags directly beneath a tag, or beneath the root when none is given.
        └─> listParentRows(…): { depth: number; prefix: string; }[] [projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-group-tags/use-event-group-tags.ts:177]
           ↳ The depths and path prefixes of a parent's child rows; a tag under several parents has a row each.
```

**33. `VirtualList`** — depth ≥ 5 · orphan-root

```text
🚀 VirtualList<Row>(properties: Readonly<VirtualListProperties<Row>>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/virtual-list/virtual-list.tsx:41]
   ↳ Renders a vertical list drawing only the rows in view plus a few on each side, with a spacer keeping the scrollbar true.
  └─> useVirtualList(…): UseVirtualListResult<Row> [projects/caelundas/caelundas-web/src/components/layouts/components/virtual-list/hooks/use-virtual-list/use-virtual-list.ts:16]
     ↳ Gives the virtual list the rows in view, their tops, and the handler for its scrolling.
    └─> useViewportSize(viewport: HTMLElement | null): UseViewportSizeResult [projects/caelundas/caelundas-web/src/components/layouts/components/virtual-list/hooks/use-virtual-list/hooks/use-viewport-size/use-viewport-size.ts:15]
       ↳ Gives the size of an element, as often as it changes; a phone's screen of rows until it is measured.
      └─> useEffect(…)(): () => void [projects/caelundas/caelundas-web/src/components/layouts/components/virtual-list/hooks/use-virtual-list/hooks/use-viewport-size/use-viewport-size.ts:29]
        └─> anonymous(entries: ResizeObserverEntry[]): void [projects/caelundas/caelundas-web/src/components/layouts/components/virtual-list/hooks/use-virtual-list/hooks/use-viewport-size/use-viewport-size.ts:30]
```

**34. `CalendarToolbar`** — depth ≥ 5 · orphan-root

```text
🚀 CalendarToolbar(properties: Readonly<CalendarToolbarProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/calendar-toolbar/calendar-toolbar.tsx:25]
   ↳ Renders the toolbar's controls on one line, wrapping when cramped.
  └─> useToolbarSticky(isEnabled: boolean): UseToolbarStickyResult [projects/caelundas/caelundas-web/src/components/layouts/components/calendar-toolbar/hooks/use-toolbar-sticky/use-toolbar-sticky.ts:12]
     ↳ Pins one strip's height of the toolbar to the top, clipping the layout beneath at its edge.
    └─> useLayoutEffect(…)(): () => void [projects/caelundas/caelundas-web/src/components/layouts/components/calendar-toolbar/hooks/use-toolbar-sticky/use-toolbar-sticky.ts:25]
      └─> anonymous(): void [projects/caelundas/caelundas-web/src/components/layouts/components/calendar-toolbar/hooks/use-toolbar-sticky/use-toolbar-sticky.ts:50]
        └─> measure(): void [projects/caelundas/caelundas-web/src/components/layouts/components/calendar-toolbar/hooks/use-toolbar-sticky/use-toolbar-sticky.ts:35]
```

**35. `CalendarAllDayControl`** — depth ≥ 5 · orphan-root

```text
🚀 CalendarAllDayControl(properties: Readonly<CalendarAllDayControlProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/components/calendar-all-day-control/calendar-all-day-control.tsx:49]
   ↳ An "All day" button: a click steps to the next state, a right click lists all three.
  └─> useAllDay(): UseAllDayResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/hooks/use-all-day/use-all-day.ts:16]
     ↳ Decides how many pills fit the all-day row, its next mode, each day's groups as pills or cards, and its label.
    └─> useAllDayGroups(): UseAllDayGroupsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/hooks/use-all-day/hooks/use-all-day-groups/use-all-day-groups.ts:15]
       ↳ Gives all day groups functions.
      └─> useCallback(…)(…): { closed: EventGroupNode[]; opened: EventGroupNode[]; } [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/hooks/use-all-day/hooks/use-all-day-groups/use-all-day-groups.ts:49]
        └─> isOpenAt(open: ReadonlySet<string>, place: string, groupId: string): boolean [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-open-query/open-places.utilities.ts:79]
           ↳ Whether a group is open in a place: by its own choice there, else its level's, else the whole place's, else…
```

**36. `EventGroupCalendarBlock`** — depth ≥ 5 · orphan-root

```text
🚀 EventGroupCalendarBlock(properties: Readonly<EventGroupCalendarBlockProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-group-calendar/components/event-group-calendar-block/event-group-calendar-block.tsx:49]
   ↳ Draws a group's events that run together as the group's card: its pill and, open, a card per event or subgroup.
  └─> toKeyedGroups(…): EventGroupNode[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.utilities.ts:62]
     ↳ Groups events by their client-derived keys, a level at a time: every keyed group holds an event, else "No …".
    └─> createTagTree(fields: readonly EventGroupField[]): TagTree [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-keys.utilities.ts:22]
       ↳ Builds a client `TagTree` from the calendar's event group fields.
      └─> indexFieldTags(…): void [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-keys.utilities.ts:204]
         ↳ Records one tag root field and its depth-first values into `state`.
        └─> recordTagPlace(…): void [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-keys.utilities.ts:465]
           ↳ Appends a deduplicated placement onto a tag's metadata entry.
```

**37. `EventOverflowList`** — depth ≥ 5 · orphan-root

```text
🚀 EventOverflowList(properties: Readonly<EventOverflowListProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-overflow-list/event-overflow-list.tsx:32]
   ↳ Renders a month cell's "+N more" day as a list drawing only the rows on screen.
  └─> useOverflowRows(): UseOverflowRowsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-overflow-list/hooks/use-overflow-rows/use-overflow-rows.ts:19]
     ↳ Gives a busy day's rows: the day's events in order, with each row's key and height.
    └─> useTable(): UseTableResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-table/use-table.ts:19]
       ↳ Resolves the table's columns and widths, and writes each event's cell text, time and day listing.
      └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-calendar-days/use-calendar-days.ts:13]
         ↳ Writes zoned midnights and tells a whole month.
        └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-calendar-days/use-calendar-days.ts:18]
```

**38. `anonymous`** — depth ≥ 5 · orphan-root

```text
🚀 anonymous(event: CalendarEventRecord): readonly CalendarGroupReference[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-layout-calendar-clusters/hooks/use-cluster-input/use-cluster-input.ts:58]
  └─> listGroups(…): CalendarGroupReference[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-layout-calendar-clusters/hooks/use-cluster-input/use-cluster-input.ts:78]
     ↳ The groups of the first level an event falls in, derived on the client, or "No …" when it has none.
    └─> readLevelGroupKeys(…): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-keys.utilities.ts:98]
       ↳ Computes an event's group keys for a UI grouping level, preserving depth and explicit picks.
      └─> readChildrenKeys(event: CalendarEventRecord, parentKey: string, tags: TagTree): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-keys.utilities.ts:349]
         ↳ Resolves the direct children of `parentKey` that an event carries.
        └─> closeEventTags(event: CalendarEventRecord, tags: TagTree): Set<string> [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-keys.utilities.ts:137]
           ↳ Every tag key an event carries directly or through its ancestors in `tags`.
```

**39. `ChartBarTooltip`** — depth ≥ 5 · orphan-root

```text
🚀 ChartBarTooltip(properties: Readonly<ChartBarTooltipProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/chart-plot/components/chart-bar-tooltip/chart-bar-tooltip.tsx:28]
   ↳ Renders the hovered group's label and change, then the first pieces of its bar with their values and shares, and the…
  └─> useCharts(): UseChartsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-charts/use-charts.ts:16]
     ↳ Builds each chart's bars, series, paint and notice, and cycles its metric sort.
    └─> useChartColors(): UseChartColorsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-charts/hooks/use-chart-colors/use-chart-colors.ts:15]
       ↳ Colors every metric group by id: a tag's own color, else a shade near its parent's.
      └─> useColorDerive(): UseColorDeriveResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-color-derive/use-color-derive.ts:11]
         ↳ Derives a child's color from its parent's, spreading hue across siblings, and reads `#rrggbb` or oklch colors.
        └─> useCallback(…)(…): string [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-color-derive/use-color-derive.ts:17]
```

**40. `ChartPlot`** — depth ≥ 5 · orphan-root

```text
🚀 ChartPlot(properties: Readonly<ChartPlotProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/chart-plot/chart-plot.tsx:45]
   ↳ Renders a column for each group, stacked by its subgroups where the metric adds up, with the previous period's beside…
  └─> useCharts(): UseChartsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-charts/use-charts.ts:16]
     ↳ Builds each chart's bars, series, paint and notice, and cycles its metric sort.
    └─> useChartColors(): UseChartColorsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-charts/hooks/use-chart-colors/use-chart-colors.ts:15]
       ↳ Colors every metric group by id: a tag's own color, else a shade near its parent's.
      └─> useColorDerive(): UseColorDeriveResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-color-derive/use-color-derive.ts:11]
         ↳ Derives a child's color from its parent's, spreading hue across siblings, and reads `#rrggbb` or oklch colors.
        └─> useCallback(…)(…): string [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-color-derive/use-color-derive.ts:17]
```

**41. `TotalsChange`** — depth ≥ 5 · orphan-root

```text
🚀 TotalsChange(properties: Readonly<TotalsChangeProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/components/totals-change/totals-change.tsx:28]
   ↳ Renders how a metric moved against the previous period: an arrow, the signed percent, and the previous value; nothing…
  └─> useMetricCompact(): UseMetricCompactResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-compact/use-metric-compact.ts:15]
     ↳ Writes a metric's number in little room: durations as three abbreviated units, anything else in full.
    └─> useMetricValues(): UseMetricValuesResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-values/use-metric-values.ts:22]
       ↳ Reads and writes metric values and changes: a value as text, and how it moved from the previous period.
      └─> useDurationSpan(): UseDurationSpanResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-duration-span/use-duration-span.ts:20]
         ↳ Writes a duration in minutes as its largest units, such as `8 years, 11 months` or `3 h 20 min`.
        └─> useCallback(…)(minutes: number, options?: Readonly<DurationSpanOptions> | undefined): string [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-duration-span/use-duration-span.ts:27]
```

**42. `TotalsGroupList`** — depth ≥ 5 · orphan-root

```text
🚀 TotalsGroupList(properties: Readonly<TotalsGroupListProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/components/event-database-totals/components/totals-group-list/totals-group-list.tsx:40]
   ↳ Renders groups as cards that open into their subgroups' cards.
  └─> useTotals(): UseTotalsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/hooks/use-totals/use-totals.ts:22]
     ↳ Pairs each total with its metric, and finds each group's value, color and share of the whole.
    └─> useMetricValues(): UseMetricValuesResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-values/use-metric-values.ts:22]
       ↳ Reads and writes metric values and changes: a value as text, and how it moved from the previous period.
      └─> useDurationSpan(): UseDurationSpanResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-duration-span/use-duration-span.ts:20]
         ↳ Writes a duration in minutes as its largest units, such as `8 years, 11 months` or `3 h 20 min`.
        └─> useCallback(…)(minutes: number, options?: Readonly<DurationSpanOptions> | undefined): string [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-duration-span/use-duration-span.ts:27]
```

**43. `EventDatabaseTotals`** — depth ≥ 5 · orphan-root

```text
🚀 EventDatabaseTotals(properties: Readonly<EventDatabaseTotalsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/components/event-database-totals/event-database-totals.tsx:42]
   ↳ Renders a metric's total, change and meter, holding a nested card per group's subtotal.
  └─> useTotals(): UseTotalsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/hooks/use-totals/use-totals.ts:22]
     ↳ Pairs each total with its metric, and finds each group's value, color and share of the whole.
    └─> useMetricValues(): UseMetricValuesResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-values/use-metric-values.ts:22]
       ↳ Reads and writes metric values and changes: a value as text, and how it moved from the previous period.
      └─> useDurationSpan(): UseDurationSpanResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-duration-span/use-duration-span.ts:20]
         ↳ Writes a duration in minutes as its largest units, such as `8 years, 11 months` or `3 h 20 min`.
        └─> useCallback(…)(minutes: number, options?: Readonly<DurationSpanOptions> | undefined): string [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-duration-span/use-duration-span.ts:27]
```

**44. `TableHeadStrip`** — depth ≥ 5 · orphan-root

```text
🚀 TableHeadStrip(properties: Readonly<TableHeadStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/components/table-head-strip/table-head-strip.tsx:34]
   ↳ Renders the column heads above the scroll container, so rows never pass behind them; the body's scroll moves it…
  └─> useTableColumnHeads(): UseTableColumnHeadsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/components/table-head-strip/hooks/use-table-column-heads/use-table-column-heads.ts:21]
     ↳ Gives what a table's column heads read and write of its sorts, and the actions of each header's menu.
    └─> useSortColumns(): UseSortColumnsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/components/table-head-strip/hooks/use-sort-columns/use-sort-columns.ts:18]
       ↳ Reads and writes the sorts a table's columns order by, and gives each column's sort actions.
      └─> useCallback(…)(…): QuerySortLevel[] | undefined [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/components/table-head-strip/hooks/use-sort-columns/use-sort-columns.ts:53]
        └─> filter(…)(entry: QuerySortLevel): boolean [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/components/table-head-strip/hooks/use-sort-columns/use-sort-columns.ts:61]
```

**45. `colorOf`** — depth ≥ 5 · orphan-root

```text
🚀 colorOf(event: CalendarEventRecord): string | null [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/hooks/use-paint-values/use-paint-values.ts:102]
  └─> readGroupKeys(event: CalendarEventRecord, level: readonly string[], tags: TagTree): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-keys.utilities.ts:66]
     ↳ Computes an event's group keys at a single normalized grouping level.
    └─> readSingleTagKey(event: CalendarEventRecord, entry: string, tags: TagTree): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-keys.utilities.ts:415]
       ↳ Resolves a single tag entry: direct children for a parent tag, else the leaf tag itself.
      └─> readChildrenKeys(event: CalendarEventRecord, parentKey: string, tags: TagTree): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-keys.utilities.ts:349]
         ↳ Resolves the direct children of `parentKey` that an event carries.
        └─> closeEventTags(event: CalendarEventRecord, tags: TagTree): Set<string> [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-keys.utilities.ts:137]
           ↳ Every tag key an event carries directly or through its ancestors in `tags`.
```

**46. `omitDraftRules`** — depth 5 · orphan-root

```text
🚀 omitDraftRules(group: EventFilterQuery): EventFilterQuery [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-event-filter-tree/use-event-filter-tree.ts:71]
   ↳ The tree with every unfinished rule left out, and every group they empty; the root stays, empty or not.
  └─> omitDrafts(nodes: readonly EventFilterNode[]): EventFilterNode[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-event-filter-tree/use-event-filter-tree.ts:78]
     ↳ The nodes that apply: finished rules, and groups that still hold one.
    └─> toEventFilterInput(node: EventFilterNode | undefined): EventFilterGroupInput | null [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/events-api.utilities.ts:169]
       ↳ Writes the filter tree as the API's filter input, leaving out unfinished rules and empty groups; an empty tree answers…
      └─> toRuleInput(rule: EventFilterRule): EventFilterRuleInput | null [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/events-api.utilities.ts:315]
         ↳ Writes one rule, or answers `null` while it is not finished: a range needs both its ends.
        └─> toRuleValues(value: EventFilterValue | undefined): string[] [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/events-api.utilities.ts:342]
           ↳ Writes the values a rule holds as text, dropping the empty ones.
```

**47. `search`** — depth ≥ 5 · orphan-root

```text
🚀 search(…): QueryParameters [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-query/use-filter-query.ts:74]
  └─> toFilterSearch(…): QueryParameters [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-query/use-filter-query.ts:230]
     ↳ The link after a filter change: the filter, and the group levels whose owned rule it edited or removed.
    └─> syncGrouping(…): readonly EventGroupLevelInput[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-query/use-filter-query.ts:173]
       ↳ The grouping after a filter change: owned levels take their rule's tags, or the whole root; unchanged otherwise.
      └─> listOwnedValues(…): Map<string, string[]> [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-query/use-filter-query.ts:136]
         ↳ The values of every rule the Group facet owns among a filter's top-level rules, by root field.
        └─> readOwnedField(node: Readonly<EventFilterNode>): string | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-query/use-filter-query.ts:159]
           ↳ The tag root a rule mirrors when the Group facet owns it: a plain `group:` union rule.
```

**48. `search`** — depth ≥ 5 · orphan-root

```text
🚀 search(…): QueryParameters [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-query/use-filter-query.ts:88]
  └─> toFilterSearch(…): QueryParameters [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-query/use-filter-query.ts:230]
     ↳ The link after a filter change: the filter, and the group levels whose owned rule it edited or removed.
    └─> syncGrouping(…): readonly EventGroupLevelInput[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-query/use-filter-query.ts:173]
       ↳ The grouping after a filter change: owned levels take their rule's tags, or the whole root; unchanged otherwise.
      └─> listOwnedValues(…): Map<string, string[]> [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-query/use-filter-query.ts:136]
         ↳ The values of every rule the Group facet owns among a filter's top-level rules, by root field.
        └─> readOwnedField(node: Readonly<EventFilterNode>): string | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-query/use-filter-query.ts:159]
           ↳ The tag root a rule mirrors when the Group facet owns it: a plain `group:` union rule.
```

**49. `dropUnofferedTags`** — depth 5 · orphan-root

```text
🚀 dropUnofferedTags(…): Partial<QueryParameters> | undefined [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/hooks/use-unoffered-tags/use-unoffered-tags.ts:125]
   ↳ What the link changes to drop the tags a menu leaves out; nothing when none is named.
  └─> cleanFilter(…): EventFilterGroup | undefined [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/hooks/use-unoffered-tags/use-unoffered-tags.ts:67]
     ↳ The filter without the unoffered tags its rules pick, a rule left with none dropped; the same filter when none was left…
    └─> keepNodes(…): EventFilterNode[] [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/hooks/use-unoffered-tags/use-unoffered-tags.ts:206]
       ↳ The nodes without unoffered picks; a rule or group left empty goes.
      └─> keepRule(…): EventFilterRule | undefined [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/hooks/use-unoffered-tags/use-unoffered-tags.ts:252]
         ↳ A rule without the unoffered tags it picks, or nothing when it had picks and none are left.
        └─> keepPicks(…): readonly Pick[] [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/hooks/use-unoffered-tags/use-unoffered-tags.ts:234]
           ↳ The picks without the unoffered ones; the same list when none was left out.
```

**50. `createValueSegment`** — depth ≥ 5 · orphan-root

```text
🚀 createValueSegment(…): QueryFacetSegmentModel | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:112]
  └─> createSegment(…): QueryFacetSegmentModel [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:77]
    └─> describeValue(…): { icon?: EventFilterOption["icon"]; label: string; title: string; } [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:135]
       ↳ What a rule's value says on its button, and in full.
      └─> findIcon(…): React.ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:162]
         ↳ The icon of the one option a button names; a pick of several or a range has none.
        └─> find(…)(option: EventFilterOption): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:168]
```

**51. `listSortNames`** — depth 5 · orphan-root

```text
🚀 listSortNames(…): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-facets/hooks/use-sort-labels/use-sort-labels.ts:166]
   ↳ The names the sorts' facets show, in order; the default sort's is its own.
  └─> labelSortFacet(…): string [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-facets/hooks/use-sort-labels/use-sort-labels.ts:151]
     ↳ The name a sort's facet shows: a metric's label, else the sort's.
    └─> labelSort(sort: QuerySortLevel, fields: readonly EventGroupField[]): string [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-facets/hooks/use-sort-labels/use-sort-labels.ts:123]
       ↳ The name a sort's facet shows: its key's, or for a tag its root's, then the tag when it is not the root's own.
      └─> labelKey(key: null | QuerySortKey | undefined): string [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-facets/hooks/use-sort-labels/use-sort-labels.ts:112]
         ↳ The name of a sort option, or the key itself when it is not one.
        └─> find(…)(…): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-facets/hooks/use-sort-labels/use-sort-labels.ts:114]
```

**52. `shouldReload`** — depth 5 · orphan-root

```text
🚀 shouldReload(…): boolean [projects/caelundas/caelundas-web/src/routes/index.tsx:92]
  └─> answerReload(search: LinkSearch, options: Readonly<{ isPreload: boolean; }>): boolean [projects/caelundas/caelundas-web/src/components/query-bar/calendar-follow.utilities.ts:16]
     ↳ Records the link a navigation asked for, and answers whether to reload: for another link, or while a load runs.
    └─> getCalendarReloadKey(search: Readonly<Record<string, unknown>>): string [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:151]
       ↳ The route reloads for what the layout it opens on reads of the search, not for a sky or strip change, or a look.
      └─> readOpeningLayout(named: LayoutName | undefined): LayoutName | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities.ts:54]
         ↳ The layout the link names, else the one the page opens on; none without a page to measure.
        └─> readWideViewport(): boolean | undefined [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/use-wide-viewport.utilities.ts:8]
           ↳ Whether the page is tablet-wide; undefined without a page to measure, as on a server.
```

**53. `loader`** — depth ≥ 5 · orphan-root

```text
🚀 loader(…): Promise<CalendarData> [projects/caelundas/caelundas-web/src/routes/index.tsx:98]
  └─> readFollowing(…): Promise<TLoaded> [projects/caelundas/caelundas-web/src/components/query-bar/calendar-follow.utilities.ts:40]
     ↳ Reads the link, then each later link a navigation asked for, until the last read is the last link asked for.
    └─> getCalendarReloadKey(search: Readonly<Record<string, unknown>>): string [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:151]
       ↳ The route reloads for what the layout it opens on reads of the search, not for a sky or strip change, or a look.
      └─> readOpeningLayout(named: LayoutName | undefined): LayoutName | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities.ts:54]
         ↳ The layout the link names, else the one the page opens on; none without a page to measure.
        └─> readWideViewport(): boolean | undefined [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/use-wide-viewport.utilities.ts:8]
           ↳ Whether the page is tablet-wide; undefined without a page to measure, as on a server.
```

**54. `LayoutDatabaseTableSkeleton`** — depth 4 · orphan-root

```text
🚀 LayoutDatabaseTableSkeleton(properties: Readonly<LayoutDatabaseTableSkeletonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-database-table-skeleton/layout-database-table-skeleton.tsx:29]
   ↳ Draws column heads, then group rows with count pills and event rows with name and time pills.
  └─> useListKeys(prefix: string, count: number): UseListKeysResult [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:10]
     ↳ Names the items of a list that never reorders, so each can be a key.
    └─> useMemo(…)(): string[] [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:15]
      └─> from(…)(_: unknown, index: number): string [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:16]
```

**55. `SkeletonChartCard`** — depth 4 · orphan-root

```text
🚀 SkeletonChartCard(properties: Readonly<SkeletonChartCardProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-skeleton/components/skeleton-chart-card/skeleton-chart-card.tsx:24]
   ↳ Draws a chart: its icon, name and sort button, a note, and a plot of ruled columns of varied height with axis labels.
  └─> useListKeys(prefix: string, count: number): UseListKeysResult [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:10]
     ↳ Names the items of a list that never reorders, so each can be a key.
    └─> useMemo(…)(): string[] [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:15]
      └─> from(…)(_: unknown, index: number): string [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:16]
```

**56. `SkeletonTotalCard`** — depth 4 · orphan-root

```text
🚀 SkeletonTotalCard(properties: Readonly<SkeletonTotalCardProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-skeleton/components/skeleton-total-card/skeleton-total-card.tsx:23]
   ↳ Draws a Totals card: its icon and name, a large value, a note, and a bordered subtotal for each group with a share bar.
  └─> useListKeys(prefix: string, count: number): UseListKeysResult [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:10]
     ↳ Names the items of a list that never reorders, so each can be a key.
    └─> useMemo(…)(): string[] [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:15]
      └─> from(…)(_: unknown, index: number): string [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:16]
```

**57. `LayoutSkeleton`** — depth 4 · orphan-root

```text
🚀 LayoutSkeleton(properties: Readonly<LayoutSkeletonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-skeleton/layout-skeleton.tsx:35]
   ↳ Renders the grid of blocks a metric layout shows while it loads: the Charts' chart cards or the Totals' cards.
  └─> useListKeys(prefix: string, count: number): UseListKeysResult [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:10]
     ↳ Names the items of a list that never reorders, so each can be a key.
    └─> useMemo(…)(): string[] [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:15]
      └─> from(…)(_: unknown, index: number): string [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:16]
```

**58. `LayoutTimelineSkeleton`** — depth 4 · orphan-root

```text
🚀 LayoutTimelineSkeleton(properties: Readonly<LayoutTimelineSkeletonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-timeline-skeleton/layout-timeline-skeleton.tsx:28]
   ↳ Draws the timeline's list of groups with their counts beside a time scale and a bar on each row.
  └─> useListKeys(prefix: string, count: number): UseListKeysResult [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:10]
     ↳ Names the items of a list that never reorders, so each can be a key.
    └─> useMemo(…)(): string[] [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:15]
      └─> from(…)(_: unknown, index: number): string [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:16]
```

**59. `SkeletonColumns`** — depth 4 · orphan-root

```text
🚀 SkeletonColumns(properties: Readonly<SkeletonColumnsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-columns/skeleton-columns.tsx:25]
   ↳ Draws a column for each day: its head, an all-day bar, and events down ruled hours, beside a gutter of hour labels.
  └─> useListKeys(prefix: string, count: number): UseListKeysResult [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:10]
     ↳ Names the items of a list that never reorders, so each can be a key.
    └─> useMemo(…)(): string[] [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:15]
      └─> from(…)(_: unknown, index: number): string [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:16]
```

**60. `SkeletonToolbar`** — depth 4 · orphan-root

```text
🚀 SkeletonToolbar(properties: Readonly<SkeletonToolbarProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-toolbar/skeleton-toolbar.tsx:25]
   ↳ Draws the toolbar's facets, wrapped into the rows it holds: six on a phone, three or four on a tablet or wider by…
  └─> useListKeys(prefix: string, count: number): UseListKeysResult [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:10]
     ↳ Names the items of a list that never reorders, so each can be a key.
    └─> useMemo(…)(): string[] [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:15]
      └─> from(…)(_: unknown, index: number): string [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:16]
```

**61. `LayoutsSkeleton`** — depth ≥ 4 · orphan-root

```text
🚀 LayoutsSkeleton(properties: Readonly<LayoutsSkeletonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts-skeleton/layouts-skeleton.tsx:29]
   ↳ Renders the shape of the layout the page opens on, shown while the events load.
  └─> useWideViewport(): UseWideViewportResult [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/use-wide-viewport.ts:13]
     ↳ Gives whether the page is as wide as a tablet, and how to watch it cross that width.
    └─> useCallback(…)(): boolean [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/use-wide-viewport.ts:23]
      └─> readWideViewport(): boolean | undefined [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/use-wide-viewport.utilities.ts:8]
         ↳ Whether the page is tablet-wide; undefined without a page to measure, as on a server.
```

**62. `createPickModel`** — depth ≥ 4 · orphan-root

```text
🚀 createPickModel(…): PickModel [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:55]
   ↳ How a multi-pick list settles picks: branch boxes pick or clear their rows and show their state; a pick reads as all…
  └─> listBranchTargets(…): Map<string, string[]> [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:125]
     ↳ Each branch above rows that can be picked, with those rows: those that can be picked and hold none that can be…
    └─> listPostOrder(items: readonly CascaderNode[]): CascaderNode[] [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:155]
       ↳ Every node of the trees, each after the nodes beneath it.
      └─> map(…)(…): { node: CascaderNode<unknown>; visited: boolean; } [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:157]
```

**63. `settle`** — depth ≥ 4 · orphan-root

```text
🚀 settle(next: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:82]
  └─> settleFullBranches(…): string[] [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:202]
     ↳ The values to keep after a change: full branches go back out, and a cleared one takes its rows.
    └─> listPostOrder(items: readonly CascaderNode[]): CascaderNode[] [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:155]
       ↳ Every node of the trees, each after the nodes beneath it.
      └─> map(…)(…): { node: CascaderNode<unknown>; visited: boolean; } [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:157]
```

**64. `listRows`** — depth ≥ 4 · orphan-root

```text
🚀 listRows(…): QueryMenuRow[] [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:92]
   ↳ The rows to draw: open branches' rows as a tree, or every kept match flat while searching.
  └─> listMatchRows(…): QueryMenuRow[] [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:50]
     ↳ The rows of each kept match of a search, flat; a name found beneath two branches names its branch.
    └─> matchesQuery(node: CascaderNode, query: string): boolean [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:148]
       ↳ Whether an item's name, note or keywords hold every word of the search.
      └─> every(…)(word: string): boolean [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:157]
```

**65. `pressRow`** — depth ≥ 4 · orphan-root

```text
🚀 pressRow(row: QueryMenuRow, toggleOpen: () => void): void [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:114]
  └─> pickRow(…): void [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:182]
     ↳ Picks a row: several tick it on or off, one replaces the pick.
    └─> toggleValue(value: readonly string[], one: string): string[] [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:275]
       ↳ The values with one added, or taken away when it is there.
      └─> filter(…)(entry: string): boolean [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:277]
```

**66. `QueryMenuTree`** — depth ≥ 4 · orphan-root

```text
🚀 QueryMenuTree(properties: Readonly<QueryMenuTreeProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-menu-tree/query-menu-tree.tsx:45]
   ↳ Renders a searchable tree of options, opened and closed by a caret or the keys, picked by a press or Enter.
  └─> useQueryMenuTree(): UseQueryMenuTreeResult [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:28]
     ↳ Gives how a menu's tree finds, keeps, opens, picks and draws its rows, and what a press or a key does.
    └─> useQueryMenuPress(): UseQueryMenuPressResult [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:18]
       ↳ Gives what a list does when a pick changes, and how its rows, picks and settings are read.
      └─> useQueryMenuItems(): UseQueryMenuItemsResult [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-menu-items/use-query-menu-items.ts:9]
         ↳ Gives how a cascader's rows are found, kept, opened and drawn.
```

**67. `EventGlyphs`** — depth ≥ 4 · orphan-root

```text
🚀 EventGlyphs(properties: Readonly<EventGlyphsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/event-glyphs/event-glyphs.tsx:24]
   ↳ Draws an event's symbols as icons, one per symbol in order; a symbol with no icon is drawn as written.
  └─> useEventIcons(): UseEventIconsResult [projects/caelundas/caelundas-web/src/components/layouts/components/event-glyphs/hooks/use-event-icons/use-event-icons.ts:18]
     ↳ Splits an event's symbols into icons, one per symbol in order, and text for what has no icon.
    └─> useSymbolIcons(): UseSymbolIconsResult [projects/caelundas/caelundas-web/src/components/layouts/components/event-glyphs/hooks/use-event-icons/hooks/use-symbol-icons/use-symbol-icons.ts:22]
       ↳ Finds the icon files a symbol is drawn with, and the icons they make.
      └─> useCallback(…)(…): { files: readonly (string | undefined)[]; length: number; } [projects/caelundas/caelundas-web/src/components/layouts/components/event-glyphs/hooks/use-event-icons/hooks/use-symbol-icons/use-symbol-icons.ts:27]
```

**68. `TagLead`** — depth 4 · orphan-root

```text
🚀 TagLead(properties: Readonly<TagLeadProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/tag-lead/tag-lead.tsx:31]
   ↳ Renders the symbol that leads a name: its glyph or emoji by the calendar's setting, else its icon, else the generic tag…
  └─> useTagLead(icon: string | undefined, label: string): UseTagLeadResult [projects/caelundas/caelundas-web/src/components/layouts/components/tag-lead/hooks/use-tag-lead/use-tag-lead.ts:17]
     ↳ Gives what leads a name: its symbol, else the icon its name implies, else its icon, else the generic tag icon.
    └─> useIconName(name: string | undefined): UseIconNameResult [projects/caelundas/caelundas-web/src/components/query-bar/components/tag-icon/hooks/use-icon-name/use-icon-name.ts:10]
       ↳ Finds the lucide icon of a name, when lucide has one.
      └─> find(…)(…): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/tag-icon/hooks/use-icon-name/use-icon-name.ts:14]
```

**69. `TagPills`** — depth ≥ 4 · orphan-root

```text
🚀 TagPills(properties: Readonly<TagPillsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/tag-pills/tag-pills.tsx:24]
   ↳ Draws each tag as a pill tinted in its tree's color, with its path from the root as the title.
  └─> usePill(): UsePillResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-pill/use-pill.ts:20]
     ↳ Gives the properties that set a pill to draw a group or a tag.
    └─> useNameTint(): UseNameTintResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-name-tint/use-name-tint.ts:13]
       ↳ Gives a colored event's name tint, as the calendar's pills draw it.
      └─> useCallback(…)(color: null | string, percent?: number): CSSProperties | undefined [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-name-tint/use-name-tint.ts:18]
```

**70. `EventCard`** — depth ≥ 4 · orphan-root

```text
🚀 EventCard(properties: Readonly<EventCardProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/event-card/event-card.tsx:26]
   ↳ Renders an event's hover card: its symbols, English name, when it is, and tags as pills, laid out by the card it sits…
  └─> useEventFormat(): UseEventFormatResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-event-format/use-event-format.ts:18]
     ↳ Writes event times, ranges, spans and durations, day headings, and the full description screen readers get.
    └─> useEventStamps(): UseEventStampsResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:10]
       ↳ Gives the writers of an instant in a zone: its year, its time of day, and its day and time.
      └─> useCallback(…)(date: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:19]
```

**71. `EventMenuSubmenu`** — depth ≥ 4 · orphan-root

```text
🚀 EventMenuSubmenu(properties: Readonly<EventMenuSubmenuProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/components/event-menu-submenu/event-menu-submenu.tsx:37]
   ↳ Renders one submenu of the event menu, its tags then its timings; with nothing to offer it renders nothing.
  └─> useEventMenuSubmenu(): UseEventMenuSubmenuResult [projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/components/event-menu-submenu/hooks/use-event-menu-submenu/use-event-menu-submenu.ts:20]
     ↳ Gives the event submenu's tag tree, tag change diffing, and timing item renderer.
    └─> useEventTagChanges(): UseEventTagChangesResult [projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/components/event-menu-submenu/hooks/use-event-menu-submenu/hooks/use-event-tag-changes/use-event-tag-changes.ts:11]
       ↳ Gives the diff of a tag picker's selection against an event menu's rows.
      └─> useCallback(…)(…): { checked: boolean; id: string; }[] [projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/components/event-menu-submenu/hooks/use-event-menu-submenu/hooks/use-event-tag-changes/use-event-tag-changes.ts:18]
```

**72. `dropHiddenSorts`** — depth 4 · orphan-root

```text
🚀 dropHiddenSorts(…): readonly QuerySortLevel[] | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-query/hooks/use-select-strip-scope/use-select-strip-scope.ts:39]
   ↳ The sorts left once columns are unselected: Tags, Event count and metrics stay, the rest only with their column; none…
  └─> isSortOfColumn(…): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-query/hooks/use-select-strip-scope/use-select-strip-scope.ts:69]
     ↳ Whether a sort needs no column, or the one it orders by is among those offered.
    └─> some(…)(root: EventGroupField): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-query/hooks/use-select-strip-scope/use-select-strip-scope.ts:85]
      └─> some(…)(node: GroupNodeOption): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-query/hooks/use-select-strip-scope/use-select-strip-scope.ts:86]
```

**73. `replaceSortAt`** — depth 4 · orphan-root

```text
🚀 replaceSortAt(…): QuerySortLevel[] [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:256]
   ↳ The sorts after the one at an index is replaced by a picked value, keeping its place and direction.
  └─> parseSortToken(token: string): QuerySortLevel | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:211]
     ↳ The sort a ticked value names, ascending, or nothing for a stale value.
    └─> parseMetrics(value: unknown): string[] | undefined [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/layout-database-metrics.utilities.ts:11]
       ↳ Reads a link's metrics, a slug or a list: old names become slugs; non-slugs and repeats are dropped.
      └─> toMetricSlug(value: unknown): string | undefined [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/layout-database-metrics.utilities.ts:30]
         ↳ A metric's slug as a link wrote it: a slug, or an old name taken for its slug; nothing for anything else.
```

**74. `toSorts`** — depth 4 · orphan-root

```text
🚀 toSorts(next: readonly string[], previous: readonly QuerySortLevel[]): QuerySortLevel[] [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:366]
   ↳ The sorts after a list click: sorts still ticked keep their place and direction, newly ticked ones follow, ascending;…
  └─> parseSortToken(token: string): QuerySortLevel | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:211]
     ↳ The sort a ticked value names, ascending, or nothing for a stale value.
    └─> parseMetrics(value: unknown): string[] | undefined [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/layout-database-metrics.utilities.ts:11]
       ↳ Reads a link's metrics, a slug or a list: old names become slugs; non-slugs and repeats are dropped.
      └─> toMetricSlug(value: unknown): string | undefined [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/layout-database-metrics.utilities.ts:30]
         ↳ A metric's slug as a link wrote it: a slug, or an old name taken for its slug; nothing for anything else.
```

**75. `EventGroupTimeline`** — depth ≥ 4 · orphan-root

```text
🚀 EventGroupTimeline(properties: Readonly<EventGroupTimelineProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layout-timeline/components/event-group-timeline/event-group-timeline.tsx:46]
   ↳ Renders a timeline row's name, led by its own symbol and tinted with its group's color; a lane with no name stays blank.
  └─> useEventGroupTimeline(): UseEventGroupTimelineResult [projects/caelundas/caelundas-web/src/components/layout-timeline/components/event-group-timeline/hooks/use-event-group-timeline/use-event-group-timeline.ts:15]
     ↳ Draws a group row's caret and its name pill's class and tint.
    └─> useNameTint(): UseNameTintResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-name-tint/use-name-tint.ts:13]
       ↳ Gives a colored event's name tint, as the calendar's pills draw it.
      └─> useCallback(…)(color: null | string, percent?: number): CSSProperties | undefined [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-name-tint/use-name-tint.ts:18]
```

**76. `EventRow`** — depth ≥ 4 · orphan-root

```text
🚀 EventRow(properties: Readonly<EventRowProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/event-row/event-row.tsx:34]
   ↳ Renders one event as a list row: time, color, symbols, name, then its duration and tags as pills.
  └─> useEventFormat(): UseEventFormatResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-event-format/use-event-format.ts:18]
     ↳ Writes event times, ranges, spans and durations, day headings, and the full description screen readers get.
    └─> useEventStamps(): UseEventStampsResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:10]
       ↳ Gives the writers of an instant in a zone: its year, its time of day, and its day and time.
      └─> useCallback(…)(date: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:19]
```

**77. `EventClusterDialog`** — depth ≥ 4 · orphan-root

```text
🚀 EventClusterDialog(properties: Readonly<EventClusterDialogProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layout-timeline/components/event-cluster-dialog/event-cluster-dialog.tsx:42]
   ↳ Renders the events a cluster stands for, in order of start, as a list that draws only the rows on screen.
  └─> useClusterRows(): UseClusterRowsResult [projects/caelundas/caelundas-web/src/components/layout-timeline/components/event-cluster-dialog/hooks/use-cluster-rows/use-cluster-rows.ts:13]
     ↳ Gives a cluster list's row key and height, each row one event's.
    └─> useEventRowHeight(): UseEventRowHeightResult [projects/caelundas/caelundas-web/src/components/layout-timeline/components/event-cluster-dialog/hooks/use-event-row-height/use-event-row-height.ts:21]
       ↳ Gives the height of an event row, its name and duration plus a line per wrapped tag line.
      └─> useCallback(…)(tags: readonly EventTagFieldsFragment[], width: number): number [projects/caelundas/caelundas-web/src/components/layout-timeline/components/event-cluster-dialog/hooks/use-event-row-height/use-event-row-height.ts:28]
```

**78. `EventGroupCalendarCard`** — depth ≥ 4 · orphan-root

```text
🚀 EventGroupCalendarCard(properties: Readonly<EventGroupCalendarCardProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-group-calendar/components/event-group-calendar-card/event-group-calendar-card.tsx:42]
   ↳ Draws a group as its pill; open, or filling its time, the pill heads a card of what it holds.
  └─> useOpenGroups(): UseOpenGroupsResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-open-groups/use-open-groups.ts:18]
     ↳ Decides which group cards start open, how a card is classed and tinted, and how opening toggles.
    └─> useNameTint(): UseNameTintResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-name-tint/use-name-tint.ts:13]
       ↳ Gives a colored event's name tint, as the calendar's pills draw it.
      └─> useCallback(…)(color: null | string, percent?: number): CSSProperties | undefined [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-name-tint/use-name-tint.ts:18]
```

**79. `EventCalendarBlock`** — depth ≥ 4 · orphan-root

```text
🚀 EventCalendarBlock(properties: Readonly<EventCalendarBlockProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-calendar/components/event-calendar-block/event-calendar-block.tsx:29]
   ↳ Draws one event as a card at its own start, with its times and its right-click menu.
  └─> useEventFormat(): UseEventFormatResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-event-format/use-event-format.ts:18]
     ↳ Writes event times, ranges, spans and durations, day headings, and the full description screen readers get.
    └─> useEventStamps(): UseEventStampsResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:10]
       ↳ Gives the writers of an instant in a zone: its year, its time of day, and its day and time.
      └─> useCallback(…)(date: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:19]
```

**80. `EventCalendarList`** — depth ≥ 4 · orphan-root

```text
🚀 EventCalendarList(properties: Readonly<EventCalendarListProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-calendar/components/event-calendar-list/event-calendar-list.tsx:29]
   ↳ Draws an event as a row of its time, its pill and the hover card, under a right click menu.
  └─> useEventFormat(): UseEventFormatResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-event-format/use-event-format.ts:18]
     ↳ Writes event times, ranges, spans and durations, day headings, and the full description screen readers get.
    └─> useEventStamps(): UseEventStampsResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:10]
       ↳ Gives the writers of an instant in a zone: its year, its time of day, and its day and time.
      └─> useCallback(…)(date: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:19]
```

**81. `CalendarBlockSpans`** — depth ≥ 4 · orphan-root

```text
🚀 CalendarBlockSpans(properties: Readonly<CalendarBlockSpansProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-group-calendar/components/event-group-calendar-block/components/calendar-block-spans/calendar-block-spans.tsx:40]
   ↳ Draws events or subgroups as a time grid: cards at their start and length, in lanes where they overlap, each subgroup's…
  └─> useGroupBlock(): UseGroupBlockResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-group-block/use-group-block.ts:20]
     ↳ Places a group block's subgroup spans as a time grid: each span's range, percent position and lane.
    └─> useBlockSpans(): UseBlockSpansResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-group-block/hooks/use-block-spans/use-block-spans.ts:19]
       ↳ Gives the spans of subgroups, and the style that places a span in its block.
      └─> useCallback(…)(groups: readonly EventGroupNode[]): GroupSpan[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-group-block/hooks/use-block-spans/use-block-spans.ts:29]
```

**82. `TimeLabelMenu`** — depth ≥ 4 · orphan-root

```text
🚀 TimeLabelMenu(properties: Readonly<TimeLabelMenuProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/time-label/components/time-label-menu/time-label-menu.tsx:44]
   ↳ A right-click menu on its children: the levels they open, the current one left out.
  └─> useTimeLabelLevels(): UseTimeLabelLevelsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/time-label/components/time-label-menu/hooks/use-time-label-levels/use-time-label-levels.ts:16]
     ↳ Gives the levels a time label's menu opens, the current one marked.
    └─> useCallback(…)(current: TimeLabelLevel): TimeLabelLevelItem[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/time-label/components/time-label-menu/hooks/use-time-label-levels/use-time-label-levels.ts:21]
      └─> map(…)(…): { Icon: LucideIcon; isCurrent: boolean; label: string; level: "day" | "week" | "month"; } [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/time-label/components/time-label-menu/hooks/use-time-label-levels/use-time-label-levels.ts:22]
```

**83. `TableTagCell`** — depth ≥ 4 · orphan-root

```text
🚀 TableTagCell(properties: Readonly<TableTagCellProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/components/event-database/components/table-tag-cell/table-tag-cell.tsx:23]
   ↳ Renders the tags an event has beneath a path, each as an opaque pill of its icon or symbol and its name.
  └─> useTable(): UseTableResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-table/use-table.ts:19]
     ↳ Resolves the table's columns and widths, and writes each event's cell text, time and day listing.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-calendar-days/use-calendar-days.ts:13]
       ↳ Writes zoned midnights and tells a whole month.
      └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-calendar-days/use-calendar-days.ts:18]
```

**84. `EventDatabase`** — depth ≥ 4 · orphan-root

```text
🚀 EventDatabase(properties: Readonly<EventDatabaseProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/components/event-database/event-database.tsx:28]
   ↳ Renders what a column shows of an event, in a cell of its row.
  └─> useTable(): UseTableResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-table/use-table.ts:19]
     ↳ Resolves the table's columns and widths, and writes each event's cell text, time and day listing.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-calendar-days/use-calendar-days.ts:13]
       ↳ Writes zoned midnights and tells a whole month.
      └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-calendar-days/use-calendar-days.ts:18]
```

**85. `EventGroupDatabase`** — depth ≥ 4 · orphan-root

```text
🚀 EventGroupDatabase(properties: Readonly<EventGroupDatabaseProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/components/event-group-database/event-group-database.tsx:37]
   ↳ Renders what a column shows of a group, in a cell of its row.
  └─> useTableGroupRow(): UseTableGroupRowResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-table-group-row/use-table-group-row.ts:22]
     ↳ Places each group row's color, name tint, header height, indent and sticky top.
    └─> useColorDerive(): UseColorDeriveResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-color-derive/use-color-derive.ts:11]
       ↳ Derives a child's color from its parent's, spreading hue across siblings, and reads `#rrggbb` or oklch colors.
      └─> useCallback(…)(…): string [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-color-derive/use-color-derive.ts:17]
```

**86. `TableMoreRow`** — depth ≥ 4 · orphan-root

```text
🚀 TableMoreRow(properties: Readonly<TableMoreRowProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/components/table-more-row/table-more-row.tsx:23]
   ↳ Renders one button across its row that loads a list's next page when pressed.
  └─> useTableGroupRow(): UseTableGroupRowResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-table-group-row/use-table-group-row.ts:22]
     ↳ Places each group row's color, name tint, header height, indent and sticky top.
    └─> useColorDerive(): UseColorDeriveResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-color-derive/use-color-derive.ts:11]
       ↳ Derives a child's color from its parent's, spreading hue across siblings, and reads `#rrggbb` or oklch colors.
      └─> useCallback(…)(…): string [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-color-derive/use-color-derive.ts:17]
```

**87. `TableBodyRows`** — depth ≥ 4 · orphan-root

```text
🚀 TableBodyRows(properties: Readonly<TableBodyRowsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/components/table-body-rows/table-body-rows.tsx:45]
   ↳ Renders each row as a group, a button that loads more, or an event.
  └─> useTable(): UseTableResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-table/use-table.ts:19]
     ↳ Resolves the table's columns and widths, and writes each event's cell text, time and day listing.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-calendar-days/use-calendar-days.ts:13]
       ↳ Writes zoned midnights and tells a whole month.
      └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-calendar-days/use-calendar-days.ts:18]
```

**88. `TableHeaderCell`** — depth ≥ 4 · orphan-root

```text
🚀 TableHeaderCell(properties: Readonly<TableHeaderCellProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/components/table-head-strip/components/table-header-cell/table-header-cell.tsx:43]
   ↳ Renders a column's name as a pill with its sort arrow and a menu to sort, move, or deselect it.
  └─> useTable(): UseTableResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-table/use-table.ts:19]
     ↳ Resolves the table's columns and widths, and writes each event's cell text, time and day listing.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-calendar-days/use-calendar-days.ts:13]
       ↳ Writes zoned midnights and tells a whole month.
      └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-calendar-days/use-calendar-days.ts:18]
```

**89. `toDateSearch`** — depth ≥ 4 · orphan-root

```text
🚀 toDateSearch(layout: LayoutName, range: DateRangeValue): DateSearch [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:48]
   ↳ The link's window for a range: the first day and last of a range layout, the timeline's fitting scale, or the first day.
  └─> fitScale(range: DateRangeValue): TimelineScale [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:117]
     ↳ The smallest timeline scale whose span, opened on a range's first day, holds it all.
    └─> parseCalendarDate(date: string | undefined, today: Date): Date [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-calendar-days/calendar-days.utilities.ts:154]
       ↳ Reads a `YYYY-MM-DD` search parameter as the day the calendar shows, defaulting to today's date where the page is open.
      └─> anchorDay(year: number, monthIndex: number, day: number): Date [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-calendar-days/calendar-days.utilities.ts:202]
         ↳ Anchors a calendar day at noon UTC, which falls on that same day in every zone from UTC-11 to UTC+11.
```

**90. `getPickerRange`** — depth 4 · orphan-root

```text
🚀 getPickerRange(…): DateRangeValue [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:248]
   ↳ The days a layout shows now, which the picker opens on: the month layout's own month, not its leading and trailing days.
  └─> getPeriod(mode: DatePickerMode, day: string, offset?: number): DateRangeValue [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:223]
     ↳ The span of a mode that holds a day, moved a number of spans along.
    └─> getMonthSpan(day: string, months: number, offset: number): DateRangeValue [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:204]
       ↳ The days from the first of a span's months to the day before the month after the last.
      └─> toDay(instant: number): string [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:383]
         ↳ A UTC instant as its `YYYY-MM-DD` day.
```

**91. `getRangeMode`** — depth 4 · orphan-root

```text
🚀 getRangeMode(range: DateRangeValue): DatePickerMode [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:273]
   ↳ The finest mode whose span the range is, or the day mode for a range that is none of them.
  └─> getPeriod(mode: DatePickerMode, day: string, offset?: number): DateRangeValue [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:223]
     ↳ The span of a mode that holds a day, moved a number of spans along.
    └─> getMonthSpan(day: string, months: number, offset: number): DateRangeValue [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:204]
       ↳ The days from the first of a span's months to the day before the month after the last.
      └─> toDay(instant: number): string [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:383]
         ↳ A UTC instant as its `YYYY-MM-DD` day.
```

**92. `listPeriodCells`** — depth 4 · orphan-root

```text
🚀 listPeriodCells(mode: GridMode, cursor: number): PeriodCell[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:311]
   ↳ The cells of the month, half-year or year grid at a cursor: the year, or the first year of twelve.
  └─> getPeriod(mode: DatePickerMode, day: string, offset?: number): DateRangeValue [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:223]
     ↳ The span of a mode that holds a day, moved a number of spans along.
    └─> getMonthSpan(day: string, months: number, offset: number): DateRangeValue [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:204]
       ↳ The days from the first of a span's months to the day before the month after the last.
      └─> toDay(instant: number): string [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:383]
         ↳ A UTC instant as its `YYYY-MM-DD` day.
```

**93. `listWeekCells`** — depth 4 · orphan-root

```text
🚀 listWeekCells(cursor: string): PeriodCell[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:340]
   ↳ The weeks, Sunday to Saturday, that touch the month a cursor opens: one pill each.
  └─> getPeriod(mode: DatePickerMode, day: string, offset?: number): DateRangeValue [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:223]
     ↳ The span of a mode that holds a day, moved a number of spans along.
    └─> getMonthSpan(day: string, months: number, offset: number): DateRangeValue [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:204]
       ↳ The days from the first of a span's months to the day before the month after the last.
      └─> toDay(instant: number): string [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:383]
         ↳ A UTC instant as its `YYYY-MM-DD` day.
```

**94. `shiftMonthCursor`** — depth 4 · orphan-root

```text
🚀 shiftMonthCursor(cursor: string, direction: -1 | 1): string [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:376]
   ↳ Where the arrows move the week grid's cursor: a month.
  └─> getPeriod(mode: DatePickerMode, day: string, offset?: number): DateRangeValue [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:223]
     ↳ The span of a mode that holds a day, moved a number of spans along.
    └─> getMonthSpan(day: string, months: number, offset: number): DateRangeValue [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:204]
       ↳ The days from the first of a span's months to the day before the month after the last.
      └─> toDay(instant: number): string [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:383]
         ↳ A UTC instant as its `YYYY-MM-DD` day.
```

**95. `countActiveEventFilterRules`** — depth 4 · orphan-root

```text
🚀 countActiveEventFilterRules(node: EventFilterNode): number [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-event-filter-tree/use-event-filter-tree.ts:40]
   ↳ Counts the rules in a tree that are finished, which are the ones the query applies, however deeply they are nested.
  └─> toEventFilterInput(node: EventFilterNode | undefined): EventFilterGroupInput | null [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/events-api.utilities.ts:169]
     ↳ Writes the filter tree as the API's filter input, leaving out unfinished rules and empty groups; an empty tree answers…
    └─> toRuleInput(rule: EventFilterRule): EventFilterRuleInput | null [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/events-api.utilities.ts:315]
       ↳ Writes one rule, or answers `null` while it is not finished: a range needs both its ends.
      └─> toRuleValues(value: EventFilterValue | undefined): string[] [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/events-api.utilities.ts:342]
         ↳ Writes the values a rule holds as text, dropping the empty ones.
```

**96. `search`** — depth ≥ 4 · orphan-root

```text
🚀 search(…): QueryParameters [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-query/use-select-query.ts:50]
  └─> toColumnsSearch(…): QueryParameters [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-query/use-select-query.ts:71]
     ↳ The link after a column change: a column no longer shown keeps no sort, and the first page returns.
    └─> toUrlSorts(levels: readonly QuerySortLevel[] | undefined): undefined | UrlSort[] [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:387]
       ↳ The link's sorts for sort levels; a missing direction is ascending.
      └─> toUrlSort(level: QuerySortLevel): UrlSort [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:407]
         ↳ The link's sort for a level.
```

**97. `onReset`** — depth 4 · orphan-root

```text
🚀 onReset(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-query/use-sort-query.ts:41]
  └─> onChange(next: readonly QuerySortLevel[]): void [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-query/use-sort-query.ts:29]
    └─> toUrlSorts(levels: readonly QuerySortLevel[] | undefined): undefined | UrlSort[] [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:387]
       ↳ The link's sorts for sort levels; a missing direction is ascending.
      └─> toUrlSort(level: QuerySortLevel): UrlSort [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:407]
         ↳ The link's sort for a level.
```

**98. `toggle`** — depth ≥ 4 · orphan-root

```text
🚀 toggle(…): string[] [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:29]
  └─> toggleFigure(…): string[] [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:162]
     ↳ Shows or hides one constellation's figure among those chosen, renaming the choice tersely: `all`, the zodiac plus…
    └─> isZodiacWhole(shown: ReadonlySet<string>, listing: readonly ConstellationListing[]): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:67]
       ↳ Whether every figure of the zodiac is among those shown.
      └─> filter(…)(constellation: ConstellationListing): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:71]
```

**99. `createEventFilterFields`** — depth 4 · orphan-root

```text
🚀 createEventFilterFields(facets: readonly FacetFieldsFragment[]): EventFilterField[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-event-filter-fields/use-event-filter-fields.ts:55]
   ↳ Builds the filter fields: one per tag root in the facets, then the derived fields; a root named like one of those is…
  └─> toTagField(facet: FacetFieldsFragment): EventFilterField [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-event-filter-fields/use-event-filter-fields.ts:97]
     ↳ Builds the field for one tag root, its offered tags labeled as the API answers them.
    └─> isNumericFacet(facet: FacetFieldsFragment): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-event-filter-fields/use-event-filter-fields.ts:91]
       ↳ Whether every tag beneath a root ends in a number, such as "Harmonic 6", so the root reads as a number to compare.
      └─> every(…)(…): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-event-filter-fields/use-event-filter-fields.ts:92]
```

**100. `setOperator`** — depth ≥ 4 · orphan-root

```text
🚀 setOperator(…): EventFilterGroup [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:187]
   ↳ The tree with a rule on another operator; its value stays only for an operator that takes the same kind.
  └─> rewrite(…)(…): { operator: string; value: EventFilterValue | undefined; id: string; negated?: boolean; path: string[]; type: "rule"; } [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:196]
    └─> getArity(field: Readonly<EventFilterField>, operator: string): string [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:63]
       ↳ The kind of value an operator takes: none, one, a list, or a range.
      └─> find(…)(candidate: EventFilterOperator): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:65]
```

**101. `DatePickerFooter`** — depth ≥ 4 · orphan-root

```text
🚀 DatePickerFooter(properties: Readonly<DatePickerFooterProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/components/date-picker-footer/date-picker-footer.tsx:28]
   ↳ Renders the range as text with its day count, a hint, and a Go to today button.
  └─> useCalendarDatePicker(): UseCalendarDatePickerResult [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:37]
     ↳ Gives the date picker's periods, grids, labels and links: what a range, a layout and a mode say.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-calendar-days/use-calendar-days.ts:13]
       ↳ Writes zoned midnights and tells a whole month.
      └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-calendar-days/use-calendar-days.ts:18]
```

**102. `DatePickerModes`** — depth ≥ 4 · orphan-root

```text
🚀 DatePickerModes(properties: Readonly<DatePickerModesProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/components/date-picker-modes/date-picker-modes.tsx:30]
   ↳ Renders the strip of modes, from Day to Year, that sets how a click picks days.
  └─> useCalendarDatePicker(): UseCalendarDatePickerResult [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:37]
     ↳ Gives the date picker's periods, grids, labels and links: what a range, a layout and a mode say.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-calendar-days/use-calendar-days.ts:13]
       ↳ Writes zoned midnights and tells a whole month.
      └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-calendar-days/use-calendar-days.ts:18]
```

**103. `DatePickerPeriods`** — depth ≥ 4 · orphan-root

```text
🚀 DatePickerPeriods(properties: Readonly<DatePickerPeriodsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/components/date-picker-periods/date-picker-periods.tsx:31]
   ↳ Renders a grid of months, half-years or years, with arrows between years; a cell picks its span.
  └─> useCalendarDatePicker(): UseCalendarDatePickerResult [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:37]
     ↳ Gives the date picker's periods, grids, labels and links: what a range, a layout and a mode say.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-calendar-days/use-calendar-days.ts:13]
       ↳ Writes zoned midnights and tells a whole month.
      └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-calendar-days/use-calendar-days.ts:18]
```

**104. `DatePickerWeeks`** — depth ≥ 4 · orphan-root

```text
🚀 DatePickerWeeks(properties: Readonly<DatePickerWeeksProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/components/date-picker-weeks/date-picker-weeks.tsx:28]
   ↳ Renders a pill for each week touching a month, such as Nov 22 – 28, with arrows between months; a pill picks its week.
  └─> useCalendarDatePicker(): UseCalendarDatePickerResult [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:37]
     ↳ Gives the date picker's periods, grids, labels and links: what a range, a layout and a mode say.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-calendar-days/use-calendar-days.ts:13]
       ↳ Writes zoned midnights and tells a whole month.
      └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-calendar-days/use-calendar-days.ts:18]
```

**105. `DatePickerPanel`** — depth ≥ 4 · orphan-root

```text
🚀 DatePickerPanel(properties: Readonly<DatePickerPanelProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:42]
   ↳ Renders mode pills over the calendar, week pills or grid of its mode; every pick applies at once.
  └─> useCalendarDatePicker(): UseCalendarDatePickerResult [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:37]
     ↳ Gives the date picker's periods, grids, labels and links: what a range, a layout and a mode say.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-calendar-days/use-calendar-days.ts:13]
       ↳ Writes zoned midnights and tells a whole month.
      └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-calendar-days/use-calendar-days.ts:18]
```

**106. `createFilterFacets`** — depth ≥ 4 · orphan-root

```text
🚀 createFilterFacets(…): QueryFacetModel[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:143]
  └─> createRuleFacets(…): QueryFacetModel[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:90]
    └─> filter(…)(candidate: EventFilterField): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:95]
      └─> isOwnedField(id: string): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:225]
         ↳ Whether the date range facet owns a field: the date itself and the Weekday in its menu.
```

**107. `handleKeyDown`** — depth ≥ 4 · orphan-root

```text
🚀 handleKeyDown(event: KeyboardEvent<HTMLInputElement>): void [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/hooks/use-filter-value-editor/use-filter-value-editor.ts:43]
  └─> handleApply(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/hooks/use-filter-value-editor/use-filter-value-editor.ts:31]
    └─> map(…)(text: string): string | number | null [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/hooks/use-filter-value-editor/use-filter-value-editor.ts:32]
      └─> toValue(…): string | number | null [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/hooks/use-filter-value-editor/use-filter-value-editor.ts:80]
         ↳ What an input's text means: a number within the bounds for a number input, else the text; nothing for a blank.
```

**108. `FilterValueEditor`** — depth 4 · orphan-root

```text
🚀 FilterValueEditor(properties: Readonly<FilterValueEditorProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/filter-value-editor.tsx:45]
   ↳ Renders the input or inputs that set a rule's value; Enter or Apply writes it.
  └─> useFilterValueEditor(options: Readonly<UseFilterValueEditorOptions>): UseFilterValueEditorResult [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/hooks/use-filter-value-editor/use-filter-value-editor.ts:15]
     ↳ Gives the text of a rule's inputs and what typing and applying do: a number input writes a number, a blank nothing.
    └─> useState(…)(): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/hooks/use-filter-value-editor/use-filter-value-editor.ts:21]
      └─> readTexts(value: EventFilterValue | undefined, count: 1 | 2): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/hooks/use-filter-value-editor/use-filter-value-editor.ts:61]
         ↳ The text of each input a value fills.
```

**109. `onValueChange`** — depth ≥ 4 · orphan-root

```text
🚀 onValueChange([picked]: string[]): void [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-strip/use-layout-strip.ts:61]
  └─> toChange(picked: string, layout: LayoutName): LayoutQueryChange | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-strip/use-layout-strip.ts:98]
     ↳ What a pick writes: a layout, or a timeline scale with the timeline shown first; nothing otherwise.
    └─> parseLayoutName(value: unknown): LayoutName | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities.ts:40]
       ↳ Reads a value as a layout, or nothing; an old link may spell it in capitals.
      └─> toLowerText(value: unknown): unknown [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities.ts:65]
         ↳ A text in lowercase, any other value as it is.
```

**110. `PageStrip`** — depth 4 · orphan-root

```text
🚀 PageStrip(properties: Readonly<PageStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/page-strip/page-strip.tsx:38]
   ↳ Renders the Page button, then arrows around the rows shown, all opening the page sizes and pages.
  └─> usePageStrip(properties: Readonly<UsePageStripProperties>): UsePageStripResult [projects/caelundas/caelundas-web/src/components/query-bar/components/page-strip/hooks/use-page-strip/use-page-strip.ts:25]
     ↳ Gives the Page strip's model: the list of pages and the sizes, the range shown and the steps between pages, written to…
    └─> listPages(page: PageData): CascaderNode[] [projects/caelundas/caelundas-web/src/components/query-bar/components/page-strip/hooks/use-page-strip/use-page-strip.ts:117]
       ↳ A row for each page, with the rows it covers at its right.
      └─> getPageRange(page: number, limit: number, total: number): string [projects/caelundas/caelundas-web/src/components/query-bar/components/page-strip/hooks/use-page-strip/use-page-strip.ts:97]
         ↳ The rows a page covers in the whole list, such as "26–50"; the last page ends where the list does.
```

**111. `onValueChange`** — depth ≥ 4 · orphan-root

```text
🚀 onValueChange(next: string[]): void [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-metrics/use-select-metrics.ts:88]
  └─> toMetricList(next: readonly string[], previous: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-metrics/use-select-metrics.ts:106]
     ↳ The metrics after a list click: ticked ones keep their place, newly ticked ones follow; one always stays, so the last…
    └─> parseMetrics(value: unknown): string[] | undefined [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/layout-database-metrics.utilities.ts:11]
       ↳ Reads a link's metrics, a slug or a list: old names become slugs; non-slugs and repeats are dropped.
      └─> toMetricSlug(value: unknown): string | undefined [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/layout-database-metrics.utilities.ts:30]
         ↳ A metric's slug as a link wrote it: a slug, or an old name taken for its slug; nothing for anything else.
```

**112. `getSortFacetIcon`** — depth 4 · orphan-root

```text
🚀 getSortFacetIcon(…): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-facets/hooks/use-sort-labels/use-sort-labels.ts:61]
   ↳ The symbol that leads a sort's facet: a metric's own icon, else the sort's.
  └─> findSortMetric(…): MetricFieldsFragment | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-facets/hooks/use-sort-labels/use-sort-labels.ts:49]
     ↳ The metric a metric sort orders by, or nothing when the catalog lacks it.
    └─> parseMetrics(value: unknown): string[] | undefined [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/layout-database-metrics.utilities.ts:11]
       ↳ Reads a link's metrics, a slug or a list: old names become slugs; non-slugs and repeats are dropped.
      └─> toMetricSlug(value: unknown): string | undefined [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/layout-database-metrics.utilities.ts:30]
         ↳ A metric's slug as a link wrote it: a slug, or an old name taken for its slug; nothing for anything else.
```

**113. `describeDataset`** — depth 3 · orphan-root

```text
🚀 describeDataset(): Promise<EventsDataset | null> [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/events-api.utilities.ts:51]
   ↳ Reads the span and zone of the whole dataset through `calendarEvents`, or nothing when it is empty.
  └─> readCalendarEvents(calls: readonly CalendarEventsCall[]): Promise<CalendarEventsRead[]> [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/calendar-events-api.utilities.ts:45]
     ↳ Reads one or more `calendarEvents` queries in a single aliased GraphQL HTTP request, coalescing calls started in the…
    └─> readBatchAlias(…): Promise<CalendarEventsRead> [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/use-open-group-loader.utilities.ts:187]
       ↳ Extracts one alias answer from a batched `calendarEvents` response.
```

**114. `OutsideDataset`** — depth ≥ 3 · orphan-root

```text
🚀 OutsideDataset(properties: Readonly<OutsideDatasetProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layout-empty/outside-dataset.tsx:33]
   ↳ Names the dates the data covers and offers to jump to the nearest of them.
  └─> useOutsideDataset(timeZone: string): UseOutsideDatasetResult [projects/caelundas/caelundas-web/src/components/layout-empty/hooks/use-outside-dataset/use-outside-dataset.ts:10]
     ↳ Gives the outside dataset the dates it names, in the data's own time zone.
    └─> useCallback(…)(date: Date): string [projects/caelundas/caelundas-web/src/components/layout-empty/hooks/use-outside-dataset/use-outside-dataset.ts:20]
```

**115. `LayoutCalendarSkeleton`** — depth 3 · orphan-root

```text
🚀 LayoutCalendarSkeleton(properties: Readonly<LayoutCalendarSkeletonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-calendar-skeleton/layout-calendar-skeleton.tsx:23]
   ↳ Draws the month's weekday heads over six weeks of ruled days, each holding event bars and a day number.
  └─> map(…)(…): React.JSX.Element [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-calendar-skeleton/layout-calendar-skeleton.tsx:54]
    └─> map(…)({ key, width }: { key: string; width: string; }): React.JSX.Element [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-calendar-skeleton/layout-calendar-skeleton.tsx:60]
```

**116. `findLeftTarget`** — depth 3 · orphan-root

```text
🚀 findLeftTarget(…): { parent: string; steps: number; } | undefined [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-keys/use-query-menu-keys.ts:27]
   ↳ What Left does on a row: close it when open, else its parent and the rows up; none at the top.
  └─> listDrawnRows(…): { branch: boolean; parent: string | undefined; value: string; }[] [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-keys/use-query-menu-keys.ts:52]
     ↳ The tree's drawn rows, each with its parent and whether rows lie beneath; open branches only.
    └─> map(…)(…): { node: CascaderNode<unknown>; parent: undefined; } [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-keys/use-query-menu-keys.ts:62]
```

**117. `listBranchRelations`** — depth ≥ 3 · orphan-root

```text
🚀 listBranchRelations(…): Map<string, Record<NodeRelation, string[]>> [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-parent/use-query-menu-parent.ts:31]
   ↳ Each branch's rows that can be picked: its children, every one beneath it, and those with none beneath them.
  └─> listValues(…): string[] [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-parent/use-query-menu-parent.ts:84]
     ↳ The values of the rows that satisfy a test, a tag taken once.
    └─> uniqueByTag(values: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-parent/use-query-menu-parent.ts:135]
       ↳ The row values with a tag that sits beneath several parents taken once.
```

**118. `handleValueChange`** — depth ≥ 3 · orphan-root

```text
🚀 handleValueChange(next: string[]): void [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:44]
  └─> keepPicks(…): string[] [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:151]
     ↳ The picks with each earlier pick of a parent put back: a parent's own box is the only way to change it.
    └─> filter(…)(value: string): boolean [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:162]
```

**119. `keepParentPicks`** — depth ≥ 3 · orphan-root

```text
🚀 keepParentPicks(…): string[] [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:60]
  └─> keepPicks(…): string[] [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:151]
     ↳ The picks with each earlier pick of a parent put back: a parent's own box is the only way to change it.
    └─> filter(…)(value: string): boolean [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:162]
```

**120. `toPickModel`** — depth ≥ 3 · orphan-root

```text
🚀 toPickModel(…): PickModel [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:66]
  └─> buildPickModel(…): PickModel [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:89]
     ↳ How the list reads and settles picks: a branch box as its own tag or its leaves, or plain.
    └─> createTagPickModel(…): PickModel [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:132]
       ↳ How a multi-pick list settles picks when a branch box is its own tag: a press ticks only that row; disabled branches…
```

**121. `readKey`** — depth ≥ 3 · orphan-root

```text
🚀 readKey(…): QueryMenuKeyAction | undefined [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:44]
  └─> pickKeyAction(…): QueryMenuKeyAction | undefined [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:156]
     ↳ What a key does: moves the highlight, presses, opens or closes a row.
    └─> find(…)(entry: QueryMenuRow): boolean [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:173]
```

**122. `listOf`** — depth ≥ 3 · orphan-root

```text
🚀 listOf<Item>(item: z.ZodType<Item>): ReturnType<typeof forgiving<Item[]>> [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:186]
   ↳ A key holding one item or a list of them, read as a list; none when it holds none.
  └─> forgiving(…): z.ZodOptional<z.ZodPipe<z.ZodUnknown, z.ZodTransform<Output | undefined, unknown>>> [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:174]
     ↳ A key read with a parser: what does not parse is forgotten, so a stale link still opens.
    └─> transform(…)(value: unknown): Output | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:179]
```

**123. `forgiving(…)`** — depth 3 · orphan-root

```text
🚀 forgiving(…)(value: unknown): string | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:232]
  └─> parseFoldedStrips(value: unknown): FoldableStrip[] [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:342]
     ↳ The strips a link lists as folded in one comma-separated value, in the strips' order; unknown names, and any other…
    └─> map(…)(name: string): string [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:344]
```

**124. `forgiving(…)`** — depth 3 · orphan-root

```text
🚀 forgiving(…)(value: unknown): string[] | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:245]
  └─> capOpenGroups(ids: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-open-query/open-groups.utilities.ts:9]
     ↳ At most the most ids the link keeps, shallowest first then in order, so a parent outlasts its children.
    └─> map(…)({ position }: { depth: number; position: number; }): number [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-open-query/open-groups.utilities.ts:22]
```

**125. `map(…)`** — depth ≥ 3 · orphan-root

```text
🚀 map(…)(…): ["skyfield.ecliptic" | "skyfield" | "skyfield.altBottom" | "skyfield.bottom" | "skyfield.constellations" | "skyfield.debug" | "skyfield.eclipticColor" | "skyfield.eclipticOpacity" | ... 11 more ... | "skyfield.vFov", z.ZodOptional<...>] [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:272]
  └─> forgiving(…): z.ZodOptional<z.ZodPipe<z.ZodUnknown, z.ZodTransform<Output | undefined, unknown>>> [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:174]
     ↳ A key read with a parser: what does not parse is forgotten, so a stale link still opens.
    └─> transform(…)(value: unknown): Output | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:179]
```

**126. `toOpenGroupCall`** — depth 3 · orphan-root

```text
🚀 toOpenGroupCall(…): Exact<{ filtering?: Array<FilterItemInput> | FilterItemInput | null | undefined; grouping?: Array<Array<string> | string> | Array<string> | string | null | undefined; sorting?: Array<SortLevelInput> | SortLevelInput | null | undefined; selection?: Array<SelectionItemInput> | SelectionItemInput | null | undefined; pa... [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/group-pages-api.utilities.ts:177]
   ↳ Builds one `calendarEvents` call for an opened group path, dropping one grouping level per step and appending its…
  └─> toCalendarEventsInput(query: CalendarEventsInputQuery): CalendarEventsVariables [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/calendar-events-api.utilities.ts:123]
     ↳ Turns the strips' state into the five `calendarEvents` variables.
    └─> startFilterState(…): { created: { entry: FilterItemInput; nested: FilterItemInput[]; parent: FilterItemInput[]; }[]; items: FilterItemInput[]; stack: { groups: readonly EventFilterGroupInput[]; into: FilterItemInput[]; rules: readonly EventFilterRuleInput[]; skippedField: string | undefined; }[]; } [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/calendar-events-api.utilities.ts:303]
       ↳ Initializes the iterative filter-flattening state from `days` and `filter`.
```

**127. `readMetricCatalog`** — depth 3 · orphan-root

```text
🚀 readMetricCatalog(): Promise<MetricCatalog> [projects/caelundas/caelundas-web/src/components/metric-catalog-provider/hooks/use-catalog-status/use-catalog-status.utilities.ts:48]
   ↳ Reads the catalog, asking the API only the first time.
  └─> askMetricCatalog(): Promise<MetricsQuery["metrics"]> [projects/caelundas/caelundas-web/src/components/metric-catalog-provider/hooks/use-catalog-status/use-catalog-status.utilities.ts:18]
     ↳ Asks the API for the catalog once and keeps the answer; a failed read is forgotten.
    └─> queryApi(…): Promise<TResult> [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/events-api.utilities.ts:139]
       ↳ Runs a typed GraphQL operation at `VITE_CAELUNDAS_API_URL`, throwing the first error the API reports.
```

**128. `TagIcon`** — depth 3 · orphan-root

```text
🚀 TagIcon(properties: Readonly<TagIconProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/tag-icon/tag-icon.tsx:22]
   ↳ Draws a tag's lucide icon by its slug, or nothing when lucide has no icon of that name.
  └─> useIconName(name: string | undefined): UseIconNameResult [projects/caelundas/caelundas-web/src/components/query-bar/components/tag-icon/hooks/use-icon-name/use-icon-name.ts:10]
     ↳ Finds the lucide icon of a name, when lucide has one.
    └─> find(…)(…): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/tag-icon/hooks/use-icon-name/use-icon-name.ts:14]
```

**129. `togglePick`** — depth 3 · orphan-root

```text
🚀 togglePick(…): EventFilterGroup [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/hooks/use-group-rules/hooks/use-event-query-filter-rules/use-event-query-filter-rules.ts:176]
   ↳ The filter with a pick added, or removed when on: values join the field's rule.
  └─> findTarget(…): EventFilterRule | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/hooks/use-group-rules/hooks/use-event-query-filter-rules/use-event-query-filter-rules.ts:69]
     ↳ The rule the pick joins: the field's, if its operator is the pick's or the pick holds one value.
    └─> findRule(…): EventFilterRule | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/hooks/use-group-rules/hooks/use-event-query-filter-rules/use-event-query-filter-rules.ts:49]
       ↳ The top-level rule on a field, if there is one that is not negated.
```

**130. `listEventTags`** — depth 3 · orphan-root

```text
🚀 listEventTags(…): EventQueryTag[] [projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-query-menu/use-event-query-menu.ts:144]
   ↳ The tags an event carries and those above them, each tag root first and its tags in tree order.
  └─> collectFieldTagIds(…): Set<string> | undefined [projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-query-menu/use-event-query-menu.ts:90]
     ↳ The ids of a field's tags the event carries, with the tags above them, or nothing when the event has none of the field.
    └─> findValueIndex(values: readonly FacetValueFieldsFragment[], id: string, path: string): number [projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-query-menu/use-event-query-menu.ts:119]
       ↳ Where a tag sits among a field's values, by id and path; -1 when it is not there.
```

**131. `toGroupingChange`** — depth ≥ 3 · orphan-root

```text
🚀 toGroupingChange(…): EventGroupLevelInput[] [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-strip-replace/hooks/use-group-strip-change/use-group-strip-change.ts:21]
  └─> resolveEventGrouping(…): EventGroupLevelInput[] [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:258]
     ↳ Keeps the levels that make sense: a field the data has, repeating only straight after itself one tag deeper.
    └─> resolveLevel(…): ResolvedGroupLevel | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:390]
       ↳ Brings a level within its field: a derived field takes no parent, a tag field a parent it has.
```

**132. `toGrouping`** — depth 3 · orphan-root

```text
🚀 toGrouping(…): EventGroupLevelInput[] [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-strip-replace/hooks/use-group-strip-change/use-group-strip-change.ts:137]
   ↳ The grouping the ticked values mean: kept levels keep their place, new ones follow, senseless ones drop, up to the…
  └─> resolveEventGrouping(…): EventGroupLevelInput[] [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:258]
     ↳ Keeps the levels that make sense: a field the data has, repeating only straight after itself one tag deeper.
    └─> resolveLevel(…): ResolvedGroupLevel | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:390]
       ↳ Brings a level within its field: a derived field takes no parent, a tag field a parent it has.
```

**133. `getGroupHint`** — depth 3 · orphan-root

```text
🚀 getGroupHint(layout: LayoutName): string | undefined [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-group-levels/use-group-levels.ts:115]
   ↳ What the strip says where the first group only colors: the month, week and day have no rows to section.
  └─> hasGroupRows(layout: LayoutName): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-group-levels/use-group-levels.ts:122]
     ↳ Whether a layout has groups of rows to open and close: the table, the timeline and the metric layouts.
    └─> isMetricLayout(layout: LayoutName | undefined): layout is MetricLayoutName [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities.ts:28]
       ↳ Whether a layout measures the events, drawing metrics and not the events.
```

**134. `describe`** — depth ≥ 3 · orphan-root

```text
🚀 describe(…): { checked: boolean; count: { picked: number; total: number; } | undefined; id: string; onSelect: () => void; } [projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-query-group/use-event-query-group.ts:94]
  └─> countTag(…): { picked: number; total: number; } | undefined [projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-query-group/use-event-query-group.ts:136]
     ↳ A parent tag's count: how many of the tags beneath it are ticked over all of them; none without tags beneath.
    └─> filter(…)(id: string): boolean [projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-query-group/use-event-query-group.ts:146]
```

**135. `onReverse`** — depth ≥ 3 · orphan-root

```text
🚀 onReverse(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:327]
  └─> flipSortAt(sorts: readonly QuerySortLevel[], index: number): QuerySortLevel[] [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:163]
     ↳ The same sorts with the one at an index turned the other way round.
    └─> map(…)(sort: QuerySortLevel, position: number): QuerySortLevel [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:167]
```

**136. `toSortValue`** — depth 3 · orphan-root

```text
🚀 toSortValue(sorts: readonly QuerySortLevel[]): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:401]
   ↳ The values ticked for sorts: one for each.
  └─> map(…)(sort: QuerySortLevel): string [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:402]
    └─> toSortToken(sort: QuerySortLevel): string [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:388]
       ↳ A sort's token in the list: its key, or the tag a tag sort ranks by after a prefix.
```

**137. `EventPill`** — depth ≥ 3 · orphan-root

```text
🚀 EventPill(properties: Readonly<EventPillProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-calendar/components/event-pill/event-pill.tsx:31]
   ↳ Draws an event as its glyphs; a screen reader gets the name and description in full.
  └─> useEventLabel(): UseEventLabelResult [projects/caelundas/caelundas-web/src/components/layout-timeline/hooks/use-event-label/use-event-label.ts:17]
     ↳ Splits an event's name into symbols and English words, starting where its note says.
    └─> useCallback(…)(event: CalendarEventRecord): EventLabel [projects/caelundas/caelundas-web/src/components/layout-timeline/hooks/use-event-label/use-event-label.ts:22]
```

**138. `CalendarGroupList`** — depth ≥ 3 · orphan-root

```text
🚀 CalendarGroupList(properties: Readonly<CalendarGroupListProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-open-groups/components/calendar-group-list/calendar-group-list.tsx:33]
   ↳ Lists a group's events as outlined pills that fill in and wrap, every one of them.
  └─> useNameTint(): UseNameTintResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-name-tint/use-name-tint.ts:13]
     ↳ Gives a colored event's name tint, as the calendar's pills draw it.
    └─> useCallback(…)(color: null | string, percent?: number): CSSProperties | undefined [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-name-tint/use-name-tint.ts:18]
```

**139. `TimeLabel`** — depth ≥ 3 · orphan-root

```text
🚀 TimeLabel(properties: Readonly<TimeLabelProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/time-label/time-label.tsx:47]
   ↳ A period's label: a button opening the layout beside it, and a menu of the levels it opens on a right click.
  └─> useTimeLabel(properties: Readonly<UseTimeLabelProperties>): UseTimeLabelResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/time-label/hooks/use-time-label/use-time-label.ts:16]
     ↳ Gives a time label what a click and its menu open through its opener.
    └─> useCallback(…)(target: TimeLabelLevel): void [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/time-label/hooks/use-time-label/use-time-label.ts:28]
```

**140. `TableNameCell`** — depth ≥ 3 · orphan-root

```text
🚀 TableNameCell(properties: Readonly<TableNameCellProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/components/event-database/components/table-name-cell/table-name-cell.tsx:25]
   ↳ Renders an event's name, led by its symbols as icons or as emojis, whichever the calendar's setting says.
  └─> useEventLabel(): UseEventLabelResult [projects/caelundas/caelundas-web/src/components/layout-timeline/hooks/use-event-label/use-event-label.ts:17]
     ↳ Splits an event's name into symbols and English words, starting where its note says.
    └─> useCallback(…)(event: CalendarEventRecord): EventLabel [projects/caelundas/caelundas-web/src/components/layout-timeline/hooks/use-event-label/use-event-label.ts:22]
```

**141. `MetricCatalogProvider`** — depth ≥ 3 · orphan-root

```text
🚀 MetricCatalogProvider(properties: Readonly<MetricCatalogProviderProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/metric-catalog-provider/metric-catalog-provider.tsx:27]
   ↳ Reads the API's metric catalog once and passes it, its status and a retry to every component beneath, so none threads…
  └─> useCatalogStatus(): UseCatalogStatusResult [projects/caelundas/caelundas-web/src/components/metric-catalog-provider/hooks/use-catalog-status/use-catalog-status.ts:18]
     ↳ Reads and forgets the kept metric catalog, asks the API for it, and tells how the read stands.
    └─> useCallback(…)(settled: Readonly<SettledCatalog>): UseMetricCatalogResult["status"] [projects/caelundas/caelundas-web/src/components/metric-catalog-provider/hooks/use-catalog-status/use-catalog-status.ts:24]
```

**142. `applyGroupRules`** — depth ≥ 3 · orphan-root

```text
🚀 applyGroupRules(…): EventFilterGroup [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/hooks/use-group-rules/use-group-rules.ts:39]
   ↳ The filter with a rule per Group-picked tag root: updated, dropped or added; unchanged when nothing changes.
  └─> listGroupPicks(…): Map<string, string[]> [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/hooks/use-group-rules/use-group-rules.ts:125]
     ↳ The tags each tag root's Group level picks, by root field; no level that picks none or spans every root.
    └─> isPickingLevel(level: Readonly<EventGroupLevelInput>, known: ReadonlySet<string>): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/hooks/use-group-rules/use-group-rules.ts:91]
       ↳ Whether a level picks tags of one tag root the data has.
```

**143. `search`** — depth ≥ 3 · orphan-root

```text
🚀 search(…): QueryParameters [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/use-group-query.ts:58]
  └─> mergeDormantGroups(…): EventGroupLevelInput[] [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-layouts.utilities.ts:59]
     ↳ Puts the layout's unused levels back where they were, dropping them first past three levels.
    └─> isOfferedGroup(field: string, layout: LayoutName): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-layouts.utilities.ts:42]
       ↳ Whether the layout offers a field as a group: every tag, and the date groups it does not divide by.
```

**144. `handleAllDayModeChange`** — depth ≥ 3 · orphan-root

```text
🚀 handleAllDayModeChange(mode: "expanded" | "contracted" | "grouped"): void [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-displaying/use-displaying.ts:26]
  └─> toAllDayChange(mode: AllDayMode): Partial<DisplayQueryValue> [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-displaying/use-displaying.ts:43]
     ↳ The link change for the all-day row: the groups stand for none.
    └─> toAllDaySearch(mode: AllDayMode): "c" | "e" | undefined [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/calendar-all-day.utilities.ts:19]
       ↳ Writes a state as the link's value: the groups are the default, so none.
```

**145. `search`** — depth 3 · orphan-root

```text
🚀 search(…): { skyfield?: SkySearchValue | undefined; "skyfield.altBottom"?: SkySearchValue | undefined; "skyfield.bottom"?: SkySearchValue | undefined; ... 16 more ...; "skyfield.vFov"?: SkySearchValue | undefined; } [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-settings/hooks/use-skyfield-parameters/use-skyfield-parameters.ts:25]
  └─> omitOldSkyKeys(search: Partial<SkyfieldParameters>): Partial<SkyfieldParameters> [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-settings/hooks/use-skyfield-parameters/use-skyfield-parameters.ts:42]
     ↳ A link without the old `sky` spelling of the skyfield keys, so a write leaves only the new.
    └─> filter(…)([key]: [string, SkySearchValue | undefined]): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-settings/hooks/use-skyfield-parameters/use-skyfield-parameters.ts:47]
```

**146. `onPick`** — depth 3 · orphan-root

```text
🚀 onPick(leaf: string): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/use-display-sky.ts:45]
  └─> pickLeaf(leaf: string, tools: SkyTools): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/use-display-sky.ts:110]
     ↳ Writes a pick of a Skyfield row to the link.
    └─> find(…)(…): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/use-display-sky.ts:114]
```

**147. `onValueChange`** — depth ≥ 3 · orphan-root

```text
🚀 onValueChange(next: string[]): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/use-display-strip.ts:113]
  └─> findToggled(previous: readonly string[], next: readonly string[]): string | undefined [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/use-display-strip.ts:151]
     ↳ The one row a press added to or took from what was ticked, an added one first, as a radio swaps.
    └─> find(…)(leaf: string): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/use-display-strip.ts:156]
```

**148. `QueryFacetEllipsis`** — depth 3 · orphan-root

```text
🚀 QueryFacetEllipsis(properties: Readonly<QueryFacetEllipsisProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/components/query-facet/components/query-facet-ellipsis/query-facet-ellipsis.tsx:32]
   ↳ Renders the ellipsis button at a facet's right, opening a menu of what the facet can do.
  └─> useQueryFacetEllipsis(…): UseQueryFacetEllipsisResult [projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/components/query-facet/components/query-facet-ellipsis/hooks/use-query-facet-ellipsis/use-query-facet-ellipsis.ts:25]
     ↳ Lists a facet ellipsis's options from its capabilities: some only with a handler, the rest disabled without one.
    └─> filter(…)(option: QueryFacetEllipsisOptionModel): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/components/query-facet/components/query-facet-ellipsis/hooks/use-query-facet-ellipsis/use-query-facet-ellipsis.ts:62]
```

**149. `QueryStripFacet`** — depth ≥ 3 · orphan-root

```text
🚀 QueryStripFacet(properties: Readonly<QueryStripFacetProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/components/query-strip-facet/query-strip-facet.tsx:40]
   ↳ Renders a facet's model: its button and segments, each with its tree, and its ellipsis.
  └─> useQueryStripFacet(): UseQueryStripFacetResult [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-strip-facet/use-query-strip-facet.ts:25]
     ↳ Gives the menus a facet opens: a one-row facet's list with its row picked, and a several-tag facet's with its tags…
    └─> useQueryMenuItems(): UseQueryMenuItemsResult [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-menu-items/use-query-menu-items.ts:9]
       ↳ Gives how a cascader's rows are found, kept, opened and drawn.
```

**150. `onFold`** — depth ≥ 3 · orphan-root

```text
🚀 onFold(): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-strip/use-query-strip.ts:59]
  └─> write(next: boolean): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-strip/use-query-strip.ts:49]
    └─> filter(…)(other: "group" | "sort" | "filter" | "select"): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-strip/use-query-strip.ts:51]
```

**151. `onUnfold`** — depth ≥ 3 · orphan-root

```text
🚀 onUnfold(): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-strip/use-query-strip.ts:62]
  └─> write(next: boolean): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-strip/use-query-strip.ts:49]
    └─> filter(…)(other: "group" | "sort" | "filter" | "select"): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-strip/use-query-strip.ts:51]
```

**152. `toFilterQuery`** — depth 3 · orphan-root

```text
🚀 toFilterQuery(…): EventFilterGroup [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-cascader/use-filter-cascader.ts:299]
   ↳ The filter ticked values mean: one rule per field with picks, all must hold, after the rules the list does not edit.
  └─> keepRules(…): EventFilterRule[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-cascader/use-filter-cascader.ts:137]
     ↳ The rules the list does not edit: not a pick field's own, nor an added field's whose box is clear.
    └─> some(…)(field: EventFilterField): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-cascader/use-filter-cascader.ts:149]
```

**153. `toFilterValue`** — depth 3 · orphan-root

```text
🚀 toFilterValue(fields: readonly EventFilterField[], query: EventFilterQuery): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-cascader/use-filter-cascader.ts:327]
   ↳ What to tick for a filter: each value its rules pick, every row of a tag under several parents.
  └─> toPickedValues(field: EventFilterField, picked: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-cascader/use-filter-cascader.ts:386]
     ↳ The rows to tick for a field's picked tags: every row of each, a bare value for one no row lists.
    └─> toRowValue(field: EventFilterField, option: EventFilterOption): string [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-cascader/use-filter-cascader.ts:412]
       ↳ One row's value: the field and tag ids, plus the path for a tag under several parents.
```

**154. `canMoveRule`** — depth 3 · orphan-root

```text
🚀 canMoveRule(query: EventFilterQuery, id: string, step: -1 | 1): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:49]
   ↳ Whether a top-level rule has a neighbor to swap places with, the date range, which stays first, not counting.
  └─> listMovableSlots(query: EventFilterQuery): number[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:80]
     ↳ The places of the top-level nodes a rule may swap with: all but the date range.
    └─> isRequiredRule(rule: Readonly<EventFilterRule>): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:73]
       ↳ Whether a rule must stay: the date range.
```

**155. `moveRule`** — depth 3 · orphan-root

```text
🚀 moveRule(query: EventFilterQuery, id: string, step: -1 | 1): EventFilterQuery [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:121]
   ↳ The tree with a top-level rule swapped with its neighbor before or after it; unchanged when it has none.
  └─> listMovableSlots(query: EventFilterQuery): number[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:80]
     ↳ The places of the top-level nodes a rule may swap with: all but the date range.
    └─> isRequiredRule(rule: Readonly<EventFilterRule>): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:73]
       ↳ Whether a rule must stay: the date range.
```

**156. `handleChange`** — depth ≥ 3 · orphan-root

```text
🚀 handleChange(index: number, text: string): void [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/hooks/use-filter-value-editor/use-filter-value-editor.ts:26]
  └─> setTexts(…)(previous: string[]): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/hooks/use-filter-value-editor/use-filter-value-editor.ts:27]
    └─> map(…)(entry: string, at: number): string [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/hooks/use-filter-value-editor/use-filter-value-editor.ts:28]
```

**157. `pick`** — depth ≥ 3 · orphan-root

```text
🚀 pick(next: readonly string[]): void [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:56]
  └─> toColumnIds(next: readonly string[], previous: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:163]
     ↳ The columns after a list click: columns still ticked keep their place, newly ticked ones follow; none means the…
    └─> filter(…)(id: string): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:167]
```

**158. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:80]
  └─> toColumnIds(next: readonly string[], previous: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:163]
     ↳ The columns after a list click: columns still ticked keep their place, newly ticked ones follow; none means the…
    └─> filter(…)(id: string): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:167]
```

**159. `onRemove`** — depth ≥ 3 · orphan-root

```text
🚀 onRemove(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:83]
  └─> toColumnIds(next: readonly string[], previous: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:163]
     ↳ The columns after a list click: columns still ticked keep their place, newly ticked ones follow; none means the…
    └─> filter(…)(id: string): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:167]
```

**160. `select`** — depth 3 · orphan-root

```text
🚀 select(…): ("filter" | "group" | "sort" | "select")[] [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-fold-query/use-fold-query.ts:20]
  └─> parseFoldedStrips(value: unknown): FoldableStrip[] [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:342]
     ↳ The strips a link lists as folded in one comma-separated value, in the strips' order; unknown names, and any other…
    └─> map(…)(name: string): string [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:344]
```

**161. `TagIconsProvider`** — depth 3 · orphan-root

```text
🚀 TagIconsProvider(properties: Readonly<TagIconsProviderProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/tag-icons-provider/tag-icons-provider.tsx:22]
   ↳ Passes each tag's icon, read once from the facets, to every pill beneath it, so no view threads them through.
  └─> useTagIcons(facets: readonly FacetFieldsFragment[]): UseTagIconsResult [projects/caelundas/caelundas-web/src/components/tag-icons-provider/hooks/use-tag-icons/use-tag-icons.ts:11]
     ↳ Maps each root and tag with an icon, by its id, across the facets.
    └─> useMemo(…)(): Map<string, string> [projects/caelundas/caelundas-web/src/components/tag-icons-provider/hooks/use-tag-icons/use-tag-icons.ts:15]
```

**162. `IndexEmptiness`** — depth ≥ 3 · orphan-root

```text
🚀 IndexEmptiness(…): ReactNode [projects/caelundas/caelundas-web/src/routes/index.tsx:238]
   ↳ Renders the notice of why the window holds no events, with the ways out of it.
  └─> useFilterQuery(options?: Readonly<UseFilterQueryOptions>): UseFilterQueryResult [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-query/use-filter-query.ts:29]
     ↳ Reads the link's filter and writes its finished rules in place, moving group levels; rules still being built stay here.
    └─> useEventQueryFilterRules(): UseEventQueryFilterRulesResult [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/hooks/use-group-rules/hooks/use-event-query-filter-rules/use-event-query-filter-rules.ts:14]
       ↳ Decides whether a menu pick is on, toggles its rule in the filter, and scopes the menu's rules.
```

**163. `select`** — depth ≥ 2 · orphan-root

```text
🚀 select(…): SkyfieldDrawing [projects/caelundas/caelundas-web/src/components/skyfield-backdrop/hooks/use-skyfield/use-skyfield.ts:49]
  └─> toSkyfieldDrawing(overrides: SkyfieldOverrides): SkyfieldDrawing [projects/caelundas/caelundas-web/src/components/skyfield-backdrop/hooks/use-skyfield/use-skyfield.ts:212]
     ↳ The link's settings but its opacities, which the page applies, so an opacity change leaves the sky as it is.
```

**164. `parseTimelineScale`** — depth 2 · orphan-root

```text
🚀 parseTimelineScale(value: unknown): TimelineScale | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities.ts:47]
   ↳ Reads a value as a timeline scale, or nothing when it names none.
  └─> toLowerText(value: unknown): unknown [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities.ts:65]
     ↳ A text in lowercase, any other value as it is.
```

**165. `map(…)`** — depth 2 · orphan-root

```text
🚀 map(…)(…): { bars: { key: string; width: string; }[]; id: string; } [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-calendar-skeleton/layout-calendar-skeleton.constants.ts:30]
  └─> map(…)(width: string, position: number): { key: string; width: string; } [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-calendar-skeleton/layout-calendar-skeleton.constants.ts:32]
```

**166. `flatMap(…)`** — depth 2 · orphan-root

```text
🚀 flatMap(…)(…): { description: string; edge: "end" | "start"; icon: string; id: string; label: string; period: DerivedPeriodId; periodLabel: string; }[] [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-groups.constants.ts:156]
  └─> map(…)(…): { description: string; edge: "end" | "start"; icon: string; id: string; label: string; period: DerivedPeriodId; periodLabel: string; } [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-groups.constants.ts:157]
```

**167. `QueryMenuOptionButtonGroup`** — depth 2 · orphan-root

```text
🚀 QueryMenuOptionButtonGroup(properties: Readonly<QueryMenuOptionButtonGroupProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-option-button-group/query-menu-option-button-group.tsx:25]
   ↳ Renders a menu option as a row of buttons, one per choice, the picked one filled.
  └─> map(…)(option: QueryMenuOptionChoice): React.JSX.Element [projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-option-button-group/query-menu-option-button-group.tsx:47]
```

**168. `onChange`** — depth ≥ 2 · orphan-root

```text
🚀 onChange(next: number | readonly number[]): void [projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-option-input/components/query-option-slider/hooks/use-query-menu-slider/use-query-menu-slider.ts:27]
  └─> toStep(…): number [projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-option-input/components/query-option-slider/hooks/use-query-menu-slider/use-query-menu-slider.ts:49]
     ↳ The step of the range nearest a number, to the decimals of the step, so 0.1 times 3 reads 0.3.
```

**169. `QueryOptionSlider`** — depth 2 · orphan-root

```text
🚀 QueryOptionSlider(properties: Readonly<QueryOptionSliderProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-option-input/components/query-option-slider/query-option-slider.tsx:22]
   ↳ Draws a number option as a slider with a readout, written as it is dragged.
  └─> useQueryMenuSlider(input: Readonly<QueryMenuSliderInput>): UseQueryMenuSliderResult [projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-option-input/components/query-option-slider/hooks/use-query-menu-slider/use-query-menu-slider.ts:11]
     ↳ Gives a slider row's number, held while dragged, and writes each step of its declared range as it is reached.
```

**170. `StateBox`** — depth 2 · orphan-root

```text
🚀 StateBox(properties: Readonly<StateBoxProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-list/components/query-option/components/state-box/state-box.tsx:28]
   ↳ Renders the one checkbox every list draws: a tick when all are picked, a dash when some are, empty when none.
  └─> useStateBox(state: BoxState, radio: boolean): UseStateBoxResult [projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-list/components/query-option/components/state-box/hooks/use-state-box/use-state-box.ts:15]
     ↳ Gives the box's classes: its shape, round for a radio, and its fill, solid unless empty.
```

**171. `countPicked`** — depth 2 · orphan-root

```text
🚀 countPicked(tags: readonly string[], value: readonly string[]): number [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-node-menu/use-node-menu.ts:41]
   ↳ How many of some tags are in the picks.
  └─> filter(…)(tag: string): boolean [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-node-menu/use-node-menu.ts:45]
```

**172. `toggleNodeValues`** — depth 2 · orphan-root

```text
🚀 toggleNodeValues(value: readonly string[], tags: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-node-menu/use-node-menu.ts:79]
   ↳ The picks after a menu item is pressed: its tags all cleared when all were picked, else all added.
  └─> toNodeState(value: readonly string[], tags: readonly string[]): NodeState [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-node-menu/use-node-menu.ts:98]
     ↳ How many of a menu item's tags are picked: all, some or none.
```

**173. `toNodeStates`** — depth 2 · orphan-root

```text
🚀 toNodeStates(…): Record<NodeRelation, NodeState> [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-node-menu/use-node-menu.ts:120]
   ↳ The state of each menu item, from the tags each takes and the picks.
  └─> toNodeState(value: readonly string[], tags: readonly string[]): NodeState [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-node-menu/use-node-menu.ts:98]
     ↳ How many of a menu item's tags are picked: all, some or none.
```

**174. `QueryOptionEllipsisButton`** — depth 2 · orphan-root

```text
🚀 QueryOptionEllipsisButton(properties: Readonly<QueryOptionEllipsisButtonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-list/components/query-option/components/query-option-ellipsis/components/query-option-ellipsis-button/query-option-ellipsis-button.tsx:32]
   ↳ Renders the ellipsis button at a row's right, which keeps its presses from reaching the row.
  └─> useNodeMenu(): UseNodeMenuResult [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-node-menu/use-node-menu.ts:13]
     ↳ Gives a tag's menu its pick counts, item states and labels, and the press handlers that keep it from the row beneath.
```

**175. `QueryOptionEllipsisMenu`** — depth 2 · orphan-root

```text
🚀 QueryOptionEllipsisMenu(properties: Readonly<QueryOptionEllipsisMenuProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-list/components/query-option/components/query-option-ellipsis/components/query-option-ellipsis-menu/query-option-ellipsis-menu.tsx:20]
   ↳ Renders the dropdown that lists a row's items, keeping its presses and keys from reaching the row.
  └─> useNodeMenu(): UseNodeMenuResult [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-node-menu/use-node-menu.ts:13]
     ↳ Gives a tag's menu its pick counts, item states and labels, and the press handlers that keep it from the row beneath.
```

**176. `QueryOptionEllipsisOption`** — depth ≥ 2 · orphan-root

```text
🚀 QueryOptionEllipsisOption(properties: Readonly<QueryOptionEllipsisOptionProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-list/components/query-option/components/query-option-ellipsis/components/query-option-ellipsis-option/query-option-ellipsis-option.tsx:35]
   ↳ Renders one item of a row's menu: its icon, its box and what it does with the tags beneath.
  └─> useNodeMenu(): UseNodeMenuResult [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-node-menu/use-node-menu.ts:13]
     ↳ Gives a tag's menu its pick counts, item states and labels, and the press handlers that keep it from the row beneath.
```

**177. `QueryOptionEllipsis`** — depth 2 · orphan-root

```text
🚀 QueryOptionEllipsis(properties: Readonly<QueryOptionEllipsisProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-list/components/query-option/components/query-option-ellipsis/query-option-ellipsis.tsx:39]
   ↳ Renders the ellipsis at a branch row's right, opening a menu to act on its children, descendants or leaves.
  └─> useNodeMenu(): UseNodeMenuResult [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-node-menu/use-node-menu.ts:13]
     ↳ Gives a tag's menu its pick counts, item states and labels, and the press handlers that keep it from the row beneath.
```

**178. `handleClick`** — depth ≥ 2 · orphan-root

```text
🚀 handleClick(event: MouseEvent): void [projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-list/components/query-option/components/query-option-ellipsis/query-option-ellipsis.tsx:53]
  └─> setOpen(…)(previous: boolean): boolean [projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-list/components/query-option/components/query-option-ellipsis/query-option-ellipsis.tsx:59]
```

**179. `QueryMenuList`** — depth ≥ 2 · orphan-root

```text
🚀 QueryMenuList(properties: Readonly<QueryMenuListProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-list/query-menu-list.tsx:34]
   ↳ Renders a tree's rows in a scrolling list, keeping the highlighted row in view.
  └─> useEffect(…)(): void [projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-list/query-menu-list.tsx:56]
```

**180. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-list/query-menu-list.tsx:88]
  └─> pressRow(…)(): void [projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-list/query-menu-list.tsx:89]
```

**181. `findAncestorValues`** — depth 2 · orphan-root

```text
🚀 findAncestorValues(items: readonly CascaderNode[], picked: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-menu-items/use-query-menu-items.ts:33]
   ↳ The values of the branches above each picked row, outermost first, so a tree can open to what is picked.
  └─> map(…)(node: CascaderNode<unknown>): { node: CascaderNode<unknown>; path: never[]; } [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-menu-items/use-query-menu-items.ts:40]
```

**182. `keepHiddenValues`** — depth 2 · orphan-root

```text
🚀 keepHiddenValues(…): string[] [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-menu-items/use-query-menu-items.ts:80]
   ↳ The values after a change, with the earlier ones the list does not offer kept.
  └─> filter(…)(value: string): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-menu-items/use-query-menu-items.ts:93]
```

**183. `toggleParentBox`** — depth ≥ 2 · orphan-root

```text
🚀 toggleParentBox(node: CascaderNode, context: Readonly<ParentContext>): string[] [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-parent/use-query-menu-parent.ts:114]
   ↳ The picks after a press on a parent's box: the parent itself ticked or cleared; a parent that is no pick changes…
  └─> filter(…)(row: string): boolean [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-parent/use-query-menu-parent.ts:126]
```

**184. `findNextRow`** — depth 2 · orphan-root

```text
🚀 findNextRow(…): string | undefined [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:30]
   ↳ The value of the row a step from the highlighted one, skipping disabled rows; the first or last when none is…
  └─> filter(…)(row: QueryMenuRow): boolean [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:35]
```

**185. `toggleOpen`** — depth 2 · orphan-root

```text
🚀 toggleOpen(open: readonly string[], value: string): string[] [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:163]
   ↳ The open branches after one opens or closes.
  └─> filter(…)(entry: string): boolean [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:165]
```

**186. `createTreeModel`** — depth ≥ 2 · orphan-root

```text
🚀 createTreeModel(…): QueryMenuTreeModel [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:40]
  └─> buildTreeModel(…): QueryMenuTreeModel [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:67]
     ↳ What each row draws and what a press does, from the tree's picks.
```

**187. `isPick`** — depth ≥ 2 · orphan-root

```text
🚀 isPick(node: CascaderNode<unknown>): boolean [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:84]
  └─> canPick(selectable: PickModel["selectable"], node: CascaderNode): boolean [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:131]
     ↳ Whether a row can be picked by pressing it, as the list is told.
```

**188. `transform(…)`** — depth 2 · orphan-root

```text
🚀 transform(…)(metric: unknown): string | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:123]
  └─> toMetricSlug(value: unknown): string | undefined [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/layout-database-metrics.utilities.ts:30]
     ↳ A metric's slug as a link wrote it: a slug, or an old name taken for its slug; nothing for anything else.
```

**189. `forgiving(…)`** — depth 2 · orphan-root

```text
🚀 forgiving(…)(value: unknown): "c" | "e" | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:211]
  └─> toAllDaySearch(mode: AllDayMode): "c" | "e" | undefined [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/calendar-all-day.utilities.ts:19]
     ↳ Writes a state as the link's value: the groups are the default, so none.
```

**190. `forgiving(…)`** — depth 2 · orphan-root

```text
🚀 forgiving(…)(value: unknown): EventFilterGroup | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:227]
  └─> normalizeEventFilter(group: LooseEventFilterGroup): EventFilterQuery [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:316]
     ↳ Rebuilds a filter tree with keys in one fixed order and no unset `negated`, so equal trees write equal JSON.
```

**191. `forgiving(…)`** — depth 2 · orphan-root

```text
🚀 forgiving(…)(…): { field: string; depth?: number | undefined; parent?: string | undefined; tags?: string[] | undefined; }[] | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:234]
  └─> flatMap(…)(…): never[] | { field: string; depth?: number | undefined; parent?: string | undefined; tags?: string[] | undefined; } [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:238]
```

**192. `preprocess(…)`** — depth 2 · orphan-root

```text
🚀 preprocess(…)(search: unknown): unknown [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:306]
  └─> withOldSkyKeys(search: unknown): unknown [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:419]
     ↳ The search with each old `sky` key's value under its `skyfield` key, unless that already holds one.
```

**193. `week`** — depth 2 · orphan-root

```text
🚀 week(key: string): string [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.constants.ts:30]
  └─> formatCalendarDay(day: string): string [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-event-format/calendar-format.utilities.ts:6]
     ↳ Writes a `YYYY-MM-DD` day in full, such as "Wednesday, March 4, 2026".
```

**194. `day`** — depth 2 · orphan-root

```text
🚀 day(day: string): string [projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/event-menu.constants.ts:26]
  └─> formatShortDay(day: string): string [projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/event-menu.constants.ts:13]
     ↳ Writes a `YYYY-MM-DD` day at noon UTC as a short date.
```

**195. `week`** — depth 2 · orphan-root

```text
🚀 week(day: string): string [projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/event-menu.constants.ts:36]
  └─> formatShortDay(day: string): string [projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/event-menu.constants.ts:13]
     ↳ Writes a `YYYY-MM-DD` day at noon UTC as a short date.
```

**196. `TimelineNavigation`** — depth ≥ 2 · orphan-root

```text
🚀 TimelineNavigation(properties: Readonly<TimelineNavigationProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layout-timeline/components/timeline-navigation/timeline-navigation.tsx:24]
   ↳ Reports the timeline's own navigation, which only a child of the Gantt can read, to the toolbar above it, and draws…
  └─> useLayoutEffect(…)(): void [projects/caelundas/caelundas-web/src/components/layout-timeline/components/timeline-navigation/timeline-navigation.tsx:40]
```

**197. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(next: string[]): void [projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/components/event-menu-submenu/event-menu-submenu.tsx:105]
  └─> find(…)(item: EventQueryItem): boolean [projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/components/event-menu-submenu/event-menu-submenu.tsx:108]
```

**198. `listTimingPicks`** — depth ≥ 2 · orphan-root

```text
🚀 listTimingPicks(…): { detail: string; icon: string; id: string; label: string; pick: EventQueryPick; }[] [projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-query-filter/hooks/use-timing-picks/use-timing-picks.ts:32]
   ↳ The timing rules an event can be filtered to: days, start weekday and hour, duration.
  └─> range(day: string): EventQueryPick [projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-query-filter/hooks/use-timing-picks/use-timing-picks.ts:44]
```

**199. `describe`** — depth ≥ 2 · orphan-root

```text
🚀 describe(…): { checked: boolean; id: string; onSelect: () => void; } [projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-query-filter/use-event-query-filter.ts:62]
  └─> toTagPick(tag: Readonly<EventQueryTag>): EventQueryPick [projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-query-filter/use-event-query-filter.ts:121]
     ↳ The rule that adds the tag to its root's values.
```

**200. `isTagFilterable`** — depth 2 · orphan-root

```text
🚀 isTagFilterable(tag: Readonly<EventQueryTag>): boolean [projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-query-filter/use-event-query-filter.ts:108]
   ↳ Whether a filter takes the tag: one the event carries, the menu offers, and is no number.
  └─> every(…)(candidate: FacetValueFieldsFragment): boolean [projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-query-filter/use-event-query-filter.ts:112]
```

**201. `labelGroupLevel`** — depth 2 · orphan-root

```text
🚀 labelGroupLevel(level: EventGroupLevelInput, fields: readonly EventGroupField[]): string [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-group-levels/use-group-levels.ts:127]
   ↳ The name a level's facet shows: its field's label, then the tag whose children it groups by when that is not the root's…
  └─> find(…)(candidate: EventGroupField): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-group-levels/use-group-levels.ts:131]
```

**202. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-query-group/use-event-query-group.ts:75]
  └─> filter(…)(value: string): boolean [projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-query-group/use-event-query-group.ts:86]
```

**203. `moveListItem`** — depth 2 · orphan-root

```text
🚀 moveListItem<Item>(list: readonly Item[], index: number, step: -1 | 1): Item[] [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-menu/use-facet-menu.ts:32]
   ↳ The list with the item at an index moved one place left or right; unchanged when the move would leave it.
  └─> filter(…)(_: Item, position: number): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-menu/use-facet-menu.ts:44]
```

**204. `isPickedRow`** — depth 2 · orphan-root

```text
🚀 isPickedRow(node: Readonly<CascaderNode>): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-group-strip-items/use-group-strip-items.ts:46]
   ↳ Whether a row is a pick: a tag or derived period, not the Tags row or a folder.
  └─> isOfferedRow(node: Readonly<CascaderNode>): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-group-strip-items/use-group-strip-items.ts:39]
     ↳ Whether a row can be ticked: any but a folder, which only opens its tags.
```

**205. `toTaggedIds`** — depth 2 · orphan-root

```text
🚀 toTaggedIds(next: readonly string[], previous: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-group-strip-items/use-group-strip-items.ts:81]
   ↳ The tag ids a click leaves ticked, a tag under several parents being one tag.
  └─> toTagId(value: string): string [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-group-strip-items/use-group-strip-items.ts:109]
     ↳ The tag id a row's value holds.
```

**206. `createMetricSortItems`** — depth 2 · orphan-root

```text
🚀 createMetricSortItems(…): CascaderNode<unknown>[] [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:151]
   ↳ The choices the metric layouts offer: the tag order, then the name and each metric measured beneath Metrics.
  └─> nestMetrics(items: readonly CascaderNode[]): CascaderNode[] [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:181]
     ↳ Moves every key but the tag order beneath a Metrics row, which only opens.
```

**207. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:320]
  └─> filter(…)(_: QuerySortLevel, position: number): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:324]
```

**208. `readCoveredDays`** — depth 2 · orphan-root

```text
🚀 readCoveredDays(event: CalendarEventRecord): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:198]
   ↳ Lists every `during_day_*` key an event covers.
  └─> readCachedDay(instant: Date, timezone: string): string [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:163]
     ↳ Formats an instant as `YYYY-MM-DD` in `timezone`, caching formatters per zone.
```

**209. `readCoveredMonths`** — depth 2 · orphan-root

```text
🚀 readCoveredMonths(event: CalendarEventRecord): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:222]
   ↳ Lists every `during_month_*` key an event covers.
  └─> readCachedDay(instant: Date, timezone: string): string [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:163]
     ↳ Formats an instant as `YYYY-MM-DD` in `timezone`, caching formatters per zone.
```

**210. `readCoveredWeeks`** — depth 2 · orphan-root

```text
🚀 readCoveredWeeks(event: CalendarEventRecord): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:246]
   ↳ Lists every `during_week_*` key an event covers.
  └─> readCachedDay(instant: Date, timezone: string): string [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:163]
     ↳ Formats an instant as `YYYY-MM-DD` in `timezone`, caching formatters per zone.
```

**211. `readCoveredYears`** — depth 2 · orphan-root

```text
🚀 readCoveredYears(event: CalendarEventRecord): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:276]
   ↳ Lists every `during_year_*` key an event covers.
  └─> readCachedDay(instant: Date, timezone: string): string [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:163]
     ↳ Formats an instant as `YYYY-MM-DD` in `timezone`, caching formatters per zone.
```

**212. `readEndDayKey`** — depth 2 · orphan-root

```text
🚀 readEndDayKey(event: CalendarEventRecord): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:314]
   ↳ Reads an event's `end_day_*` key.
  └─> readCachedDay(instant: Date, timezone: string): string [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:163]
     ↳ Formats an instant as `YYYY-MM-DD` in `timezone`, caching formatters per zone.
```

**213. `readEndHourKey`** — depth 2 · orphan-root

```text
🚀 readEndHourKey(event: CalendarEventRecord): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:323]
   ↳ Reads an event's `end_hour_*` key.
  └─> readCachedHour(instant: Date, timezone: string): number [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:181]
     ↳ Formats an instant's local hour `0..23` in `timezone`, caching formatters per zone.
```

**214. `readEndMonthKey`** — depth 2 · orphan-root

```text
🚀 readEndMonthKey(event: CalendarEventRecord): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:332]
   ↳ Reads an event's `end_month_*` key.
  └─> readCachedDay(instant: Date, timezone: string): string [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:163]
     ↳ Formats an instant as `YYYY-MM-DD` in `timezone`, caching formatters per zone.
```

**215. `readEndWeekdayKey`** — depth 2 · orphan-root

```text
🚀 readEndWeekdayKey(event: CalendarEventRecord): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:341]
   ↳ Reads an event's `end_weekday_*` key.
  └─> readCachedDay(instant: Date, timezone: string): string [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:163]
     ↳ Formats an instant as `YYYY-MM-DD` in `timezone`, caching formatters per zone.
```

**216. `readEndWeekKey`** — depth 2 · orphan-root

```text
🚀 readEndWeekKey(event: CalendarEventRecord): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:350]
   ↳ Reads an event's `end_week_*` key.
  └─> readCachedDay(instant: Date, timezone: string): string [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:163]
     ↳ Formats an instant as `YYYY-MM-DD` in `timezone`, caching formatters per zone.
```

**217. `readEndYearKey`** — depth 2 · orphan-root

```text
🚀 readEndYearKey(event: CalendarEventRecord): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:365]
   ↳ Reads an event's `end_year_*` key.
  └─> readCachedDay(instant: Date, timezone: string): string [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:163]
     ↳ Formats an instant as `YYYY-MM-DD` in `timezone`, caching formatters per zone.
```

**218. `readStartDayKey`** — depth 2 · orphan-root

```text
🚀 readStartDayKey(event: CalendarEventRecord): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:372]
   ↳ Reads an event's `day_*` key.
  └─> readCachedDay(instant: Date, timezone: string): string [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:163]
     ↳ Formats an instant as `YYYY-MM-DD` in `timezone`, caching formatters per zone.
```

**219. `readStartHourKey`** — depth 2 · orphan-root

```text
🚀 readStartHourKey(event: CalendarEventRecord): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:381]
   ↳ Reads an event's `hour_*` key.
  └─> readCachedHour(instant: Date, timezone: string): number [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:181]
     ↳ Formats an instant's local hour `0..23` in `timezone`, caching formatters per zone.
```

**220. `readStartMonthKey`** — depth 2 · orphan-root

```text
🚀 readStartMonthKey(event: CalendarEventRecord): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:391]
   ↳ Reads an event's `month_*` key.
  └─> readCachedDay(instant: Date, timezone: string): string [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:163]
     ↳ Formats an instant as `YYYY-MM-DD` in `timezone`, caching formatters per zone.
```

**221. `readStartWeekdayKey`** — depth 2 · orphan-root

```text
🚀 readStartWeekdayKey(event: CalendarEventRecord): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:400]
   ↳ Reads an event's `weekday_*` key.
  └─> readCachedDay(instant: Date, timezone: string): string [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:163]
     ↳ Formats an instant as `YYYY-MM-DD` in `timezone`, caching formatters per zone.
```

**222. `readStartWeekKey`** — depth 2 · orphan-root

```text
🚀 readStartWeekKey(event: CalendarEventRecord): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:409]
   ↳ Reads an event's `week_*` key.
  └─> readCachedDay(instant: Date, timezone: string): string [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:163]
     ↳ Formats an instant as `YYYY-MM-DD` in `timezone`, caching formatters per zone.
```

**223. `readStartYearKey`** — depth 2 · orphan-root

```text
🚀 readStartYearKey(event: CalendarEventRecord): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:424]
   ↳ Reads an event's `year_*` key.
  └─> readCachedDay(instant: Date, timezone: string): string [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:163]
     ↳ Formats an instant as `YYYY-MM-DD` in `timezone`, caching formatters per zone.
```

**224. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(value: unknown): void [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/components/calendar-all-day-control/calendar-all-day-control.tsx:104]
  └─> find(…)(candidate: "expanded" | "contracted" | "grouped"): boolean [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/components/calendar-all-day-control/calendar-all-day-control.tsx:106]
```

**225. `CalendarOpenGroups`** — depth 2 · orphan-root

```text
🚀 CalendarOpenGroups(properties: Readonly<CalendarOpenGroupsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-open-groups/calendar-open-groups.tsx:47]
   ↳ Draws a day's groups as pills; an open one, by its place's own state, is a tinted card holding its events or subgroups.
  └─> isOpenAt(open: ReadonlySet<string>, place: string, groupId: string): boolean [projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-open-query/open-places.utilities.ts:79]
     ↳ Whether a group is open in a place: by its own choice there, else its level's, else the whole place's, else…
```

**226. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(next: AllDayMode): void [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-month-bands/use-month-bands.ts:49]
  └─> setBarModes(…)(…): Map<string, "expanded" | "contracted" | "grouped"> [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-month-bands/use-month-bands.ts:50]
```

**227. `WeekNavigation`** — depth ≥ 2 · orphan-root

```text
🚀 WeekNavigation(properties: Readonly<WeekNavigationProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/week-navigation/week-navigation.tsx:24]
   ↳ Reports the event calendar's own navigation, which only a child of the calendar can read, to the toolbar above it, and…
  └─> useLayoutEffect(…)(): void [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/week-navigation/week-navigation.tsx:40]
```

**228. `next`** — depth ≥ 2 · orphan-root

```text
🚀 next(): void [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:94]
  └─> apply(range: { first: string; last: string; }): void [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:89]
```

**229. `prev`** — depth ≥ 2 · orphan-root

```text
🚀 prev(): void [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:97]
  └─> apply(range: { first: string; last: string; }): void [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:89]
```

**230. `today`** — depth ≥ 2 · orphan-root

```text
🚀 today(): void [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:101]
  └─> apply(range: { first: string; last: string; }): void [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:89]
```

**231. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(_data: unknown, index: number): void [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/chart-plot/chart-plot.tsx:138]
  └─> handleClick(index: number, position?: number): void [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/chart-plot/chart-plot.tsx:64]
```

**232. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(_data: unknown, index: number): void [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/chart-plot/chart-plot.tsx:158]
  └─> handleClick(index: number, position?: number): void [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/chart-plot/chart-plot.tsx:64]
```

**233. `MetricChart`** — depth 2 · orphan-root

```text
🚀 MetricChart(properties: Readonly<MetricChartProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-charts/components/metric-chart/metric-chart.tsx:37]
   ↳ Renders a metric's chart: its icon, name and sort button, a column per group, and the groups as buttons.
  └─> map(…)(bar: ChartBar): React.JSX.Element [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-charts/components/metric-chart/metric-chart.tsx:95]
```

**234. `LayoutDatabaseMetrics`** — depth 2 · orphan-root

```text
🚀 LayoutDatabaseMetrics(properties: Readonly<LayoutDatabaseMetricsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/layout-database-metrics.tsx:37]
   ↳ Renders the Charts or the Totals the layout names, over the days, filter, grouping and metrics, once catalog and load…
  └─> useMetricCatalog(): UseMetricCatalogResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog.ts:12]
     ↳ Reads the API's metric catalog the provider above holds, with its status: loading and empty until it arrives.
```

**235. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/components/table-head-strip/hooks/use-table-column-heads/use-table-column-heads.ts:62]
  └─> filter(…)(id: string): boolean [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/components/table-head-strip/hooks/use-table-column-heads/use-table-column-heads.ts:63]
```

**236. `readDepth`** — depth 2 · orphan-root

```text
🚀 readDepth(item: EventFilterOption): number [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/hooks/use-tag-option/use-tag-option.ts:57]
   ↳ Reads how deep a tag option sits, 0 for one with no depth.
  └─> readData(item: EventFilterOption): TagOptionData | undefined [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/hooks/use-tag-option/use-tag-option.ts:37]
     ↳ Reads what a tag option carries beyond its label, or nothing for an option of another kind.
```

**237. `readName`** — depth 2 · orphan-root

```text
🚀 readName(item: EventFilterOption): string [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/hooks/use-tag-option/use-tag-option.ts:71]
   ↳ Reads the name a tag's row shows: its own, or its label for an option that carries none.
  └─> readData(item: EventFilterOption): TagOptionData | undefined [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/hooks/use-tag-option/use-tag-option.ts:37]
     ↳ Reads what a tag option carries beyond its label, or nothing for an option of another kind.
```

**238. `countRangeDays`** — depth 2 · orphan-root

```text
🚀 countRangeDays(range: DateRangeValue): number [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:97]
   ↳ How many days a range holds, both ends included.
  └─> toUtc(day: string): number [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:409]
     ↳ A `YYYY-MM-DD` day as a UTC midnight.
```

**239. `resolveMode`** — depth 2 · orphan-root

```text
🚀 resolveMode(mode: DatePickerMode, layout: LayoutName): DatePickerMode [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:356]
   ↳ The mode a layout keeps: the one asked for, or the smallest it offers.
  └─> listOfferedModes(layout: LayoutName): DatePickerMode[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:295]
     ↳ The modes a layout can show: none finer than the unit it draws.
```

**240. `retry`** — depth ≥ 2 · orphan-root

```text
🚀 retry(): void [projects/caelundas/caelundas-web/src/components/metric-catalog-provider/metric-catalog-provider.tsx:48]
  └─> setAttempt(…)(count: number): number [projects/caelundas/caelundas-web/src/components/metric-catalog-provider/metric-catalog-provider.tsx:51]
```

**241. `isSameEventFilter`** — depth 2 · orphan-root

```text
🚀 isSameEventFilter(…): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-event-filter-tree/use-event-filter-tree.ts:58]
   ↳ Whether two filter trees hold the same content in any key order: a link is parsed into new objects on every navigation.
  └─> normalizeEventFilter(group: LooseEventFilterGroup): EventFilterQuery [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:316]
     ↳ Rebuilds a filter tree with keys in one fixed order and no unset `negated`, so equal trees write equal JSON.
```

**242. `onReset`** — depth 2 · orphan-root

```text
🚀 onReset(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/use-group-query.ts:74]
  └─> onChange(next: readonly EventGroupLevelInput[]): void [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/use-group-query.ts:55]
```

**243. `select`** — depth 2 · orphan-root

```text
🚀 select(…): LayoutQueryValue [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query.ts:21]
  └─> toLayoutValue(parameters: LayoutQueryValue): LayoutQueryValue [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query.ts:61]
     ↳ The layout keys a parsed link names, none being absent rather than undefined.
```

**244. `onReset`** — depth 2 · orphan-root

```text
🚀 onReset(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query.ts:34]
  └─> onChange(change: LayoutQueryChange, replace?: boolean): void [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query.ts:28]
```

**245. `handleDateChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleDateChange(date: Date): void [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-date-filtering/use-date-filtering.ts:35]
  └─> toDateChange(date: Date, zone: string): LayoutQueryChange [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-date-filtering/use-date-filtering.ts:24]
     ↳ The link change for a new day, read in the data's zone; a new day is a new list, so its pages start over.
```

**246. `select`** — depth 2 · orphan-root

```text
🚀 select(…): DisplayQueryValue [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-display-query/use-display-query.ts:20]
  └─> toDisplayValue(parameters: DisplayQueryValue): DisplayQueryValue [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-display-query/use-display-query.ts:57]
     ↳ The display keys a parsed link names, none being absent rather than undefined.
```

**247. `onReset`** — depth 2 · orphan-root

```text
🚀 onReset(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-display-query/use-display-query.ts:33]
  └─> onChange(change: Partial<DisplayQueryValue>): void [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-display-query/use-display-query.ts:27]
```

**248. `handleColorsChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleColorsChange(enabled: boolean): void [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-displaying/use-displaying.ts:29]
  └─> toColorsChange(enabled: boolean): Partial<DisplayQueryValue> [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-displaying/use-displaying.ts:50]
     ↳ The link change for the colors: on is the default, so it leaves the key out.
```

**249. `handleSymbolsChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleSymbolsChange(symbols: CalendarSymbols): void [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-displaying/use-displaying.ts:32]
  └─> toSymbolsChange(symbols: CalendarSymbols): Partial<DisplayQueryValue> [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-displaying/use-displaying.ts:57]
     ↳ The link change for the symbols: the icons stand for none.
```

**250. `handleCompareChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleCompareChange(enabled: boolean): void [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout/use-layout.ts:27]
  └─> toCompareChange(enabled: boolean): LayoutQueryChange [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout/use-layout.ts:55]
     ↳ The link change for the comparison: on is written, off leaves it out.
```

**251. `handleDayOpen`** — depth ≥ 2 · orphan-root

```text
🚀 handleDayOpen(…): void [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout/use-layout.ts:31]
  └─> toDayOpenChange(layout: LayoutName, day: string): LayoutQueryChange [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout/use-layout.ts:62]
     ↳ The link change for opening the layout below a day: its day, with the range's end and pages left behind.
```

**252. `handleLayoutChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleLayoutChange(…): void [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout/use-layout.ts:38]
  └─> toLayoutChange(layout: LayoutName): LayoutQueryChange [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout/use-layout.ts:75]
     ↳ The link change for a layout: the range's end stays behind with it, and the scale with any layout but the timeline.
```

**253. `handleScaleChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleScaleChange(scale: "day" | "week" | "month" | "year"): void [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout/use-layout.ts:44]
  └─> toScaleChange(scale: TimelineScale): LayoutQueryChange [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout/use-layout.ts:88]
     ↳ The link change for the timeline's scale.
```

**254. `onReset`** — depth 2 · orphan-root

```text
🚀 onReset(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-query/use-select-query.ts:56]
  └─> onChange(next: readonly string[]): void [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-query/use-select-query.ts:45]
```

**255. `listShown`** — depth ≥ 2 · orphan-root

```text
🚀 listShown(…): Set<string> [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:24]
  └─> listShownFigures(…): Set<string> [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:82]
     ↳ The names of the constellations a choice of figures draws.
```

**256. `toResetChange`** — depth 2 · orphan-root

```text
🚀 toResetChange(): SkySearchChange [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:196]
   ↳ The change the Default button makes: every key the menu sets, removed.
  └─> map(…)(key: keyof SkyfieldParameters): [keyof SkyfieldParameters, undefined] [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:197]
```

**257. `toSkyParameterChange`** — depth 2 · orphan-root

```text
🚀 toSkyParameterChange(key: SkyParameterKey, value: number | string): SkySearchChange [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:204]
   ↳ The change that writes one setting, or removes it when it is set back to its default, so a link names only what differs.
  └─> isDefault(key: SkyParameterKey, value: number | string): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:56]
     ↳ Whether a value is its key's default, a color in any case.
```

**258. `QueryFacetButton`** — depth 2 · orphan-root

```text
🚀 QueryFacetButton(properties: Readonly<QueryFacetButtonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/query-facet-button/query-facet-button.tsx:44]
   ↳ Renders a facet as a button of its swatch, icon, label and direction arrow.
  └─> useQueryFacet(label: string, direction: SortDirection | undefined): UseQueryFacetResult [projects/caelundas/caelundas-web/src/components/query-bar/components/query-facet-button/hooks/use-query-facet/use-query-facet.ts:11]
     ↳ Names a facet button's direction: its arrow, label and the direction Reverse turns to; nothing for a facet with none.
```

**259. `createFacetMenu`** — depth ≥ 2 · orphan-root

```text
🚀 createFacetMenu(…): FacetMenu [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-strip-facet/use-query-strip-facet.ts:32]
  └─> toFacetMenu(…): FacetMenu [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-strip-facet/use-query-strip-facet.ts:71]
     ↳ The menu of a one-row facet: the whole list, its row picked, the newly picked row handed on.
```

**260. `createTagsMenu`** — depth ≥ 2 · orphan-root

```text
🚀 createTagsMenu(…): FacetMenu [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-strip-facet/use-query-strip-facet.ts:36]
  └─> toTagsMenu(…): FacetMenu [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-strip-facet/use-query-strip-facet.ts:165]
     ↳ The menu of a several-tag facet: the whole list, its tags ticked, a box press handed on.
```

**261. `onValueChange`** — depth ≥ 2 · orphan-root

```text
🚀 onValueChange(next: string[]): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-strip-facet/use-query-strip-facet.ts:85]
  └─> find(…)(value: string): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-strip-facet/use-query-strip-facet.ts:87]
```

**262. `QueryFacet`** — depth 2 · orphan-root

```text
🚀 QueryFacet(properties: Readonly<QueryFacetProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/components/query-facet/query-facet.tsx:41]
   ↳ Renders one facet as its button and segments joined to an optional ellipsis, each opening its menu.
  └─> map(…)(segment: QueryFacetSegmentProperties): React.JSX.Element [projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/components/query-facet/query-facet.tsx:79]
```

**263. `QueryFacetFoldedButton`** — depth ≥ 2 · orphan-root

```text
🚀 QueryFacetFoldedButton(properties: Readonly<QueryFacetFoldedButtonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/components/query-facet-folded-button/query-facet-folded-button.tsx:31]
   ↳ Renders the second button of a folded strip, counting the facets folded away, which unfolds the strip when pressed.
  └─> useQueryStrip(): UseQueryStripResult [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-strip/use-query-strip.ts:14]
     ↳ Gives how the query strips fold: each strip's fold, the count text, whether a strip is attached and the fold it draws.
```

**264. `QueryStripView`** — depth 2 · orphan-root

```text
🚀 QueryStripView(properties: Readonly<QueryStripViewProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/query-strip-view.tsx:43]
   ↳ Renders a strip's model: the opener with its tree, then each facet with its tree and ellipsis.
  └─> toOpenChange(key: string): (open: boolean) => void [projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/query-strip-view.tsx:69]
```

**265. `onValueChange`** — depth ≥ 2 · orphan-root

```text
🚀 onValueChange(next: string[]): void [projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/query-strip-view.tsx:61]
  └─> setOpenKey(…)(current: string | undefined): string | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/query-strip-view.tsx:65]
```

**266. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(open: boolean): void [projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/query-strip-view.tsx:69]
  └─> setOpenKey(…)(current: string | undefined): string | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/query-strip-view.tsx:70]
```

**267. `removeRule`** — depth ≥ 2 · orphan-root

```text
🚀 removeRule(query: EventFilterQuery, id: string): EventFilterQuery [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:148]
   ↳ The tree without the rule, and the groups that leaves empty.
  └─> rewrite(…)(): undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:149]
```

**268. `setValue`** — depth ≥ 2 · orphan-root

```text
🚀 setValue(query: EventFilterQuery, id: string, value: EventFilterValue): EventFilterQuery [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:210]
   ↳ The tree with a rule's value replaced.
  └─> rewrite(…)(…): { value: EventFilterValue; id: string; negated?: boolean; operator: string; path: string[]; type: "rule"; } [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:217]
```

**269. `handleDayClick`** — depth ≥ 2 · orphan-root

```text
🚀 handleDayClick(date: Date): void [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:82]
  └─> handleCommit(next: DateRangeValue): void [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:77]
```

**270. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:151]
  └─> handleCommit(next: DateRangeValue): void [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:77]
```

**271. `createWeekdayMenu`** — depth ≥ 2 · orphan-root

```text
🚀 createWeekdayMenu(context: Readonly<FilterWeekdayContext>): QueryMenuModel | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/hooks/use-filter-date-range/use-filter-date-range.ts:30]
  └─> find(…)(candidate: EventFilterField): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/hooks/use-filter-date-range/use-filter-date-range.ts:35]
```

**272. `moveRuleField`** — depth 2 · orphan-root

```text
🚀 moveRuleField(…): EventFilterGroup [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/hooks/use-filter-field-facet/use-filter-field-facet.ts:85]
   ↳ Moves a rule to another field with that field's operator and no values; no field is filtered twice.
  └─> listRules(nodes: readonly EventFilterNode[]): EventFilterRule[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/hooks/use-filter-field-facet/use-filter-field-facet.ts:68]
     ↳ Every rule of a tree, nested ones included.
```

**273. `onPick`** — depth ≥ 2 · orphan-root

```text
🚀 onPick(picked: string): void [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:75]
  └─> find(…)(candidate: EventFilterField): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:77]
```

**274. `onValueChange`** — depth ≥ 2 · orphan-root

```text
🚀 onValueChange(next: string[]): void [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:63]
  └─> map(…)(item: string): string [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:66]
```

**275. `onPick`** — depth ≥ 2 · orphan-root

```text
🚀 onPick(next: string[]): void [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-facets/use-group-facets.ts:77]
  └─> filter(…)(id: string): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-facets/use-group-facets.ts:79]
```

**276. `onRemove`** — depth ≥ 2 · orphan-root

```text
🚀 onRemove(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-facets/use-group-facets.ts:223]
  └─> filter(…)(_other: GroupRun, at: number): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-facets/use-group-facets.ts:224]
```

**277. `search`** — depth 2 · orphan-root

```text
🚀 search(…): { page: number | undefined; layout?: "table" | "day" | "week" | "month" | "timeline" | "charts" | "totals" | undefined; "layout.ad"?: "c" | "e" | undefined | undefined; "layout.colors"?: false | undefined | undefined; ... 32 more ...; "skyfield.vFov"?: SkySearchValue | undefined; } | { ...; } [projects/caelundas/caelundas-web/src/components/query-bar/components/page-strip/hooks/use-page-strip/hooks/use-page-query/use-page-query.ts:25]
  └─> toLinkedPage(page: number): number | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/page-strip/hooks/use-page-strip/hooks/use-page-query/use-page-query.ts:61]
     ↳ The page as the link holds it: the first is the default, so it is left out.
```

**278. `onPick`** — depth ≥ 2 · orphan-root

```text
🚀 onPick(picked: string): void [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:102]
  └─> map(…)(id: string): string [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:104]
```

**279. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-metrics/use-select-metrics.ts:70]
  └─> filter(…)(_entry: string, at: number): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-metrics/use-select-metrics.ts:71]
```

**280. `pathSort`** — depth 2 · orphan-root

```text
🚀 pathSort(sort: QuerySortLevel, fields: readonly EventGroupField[]): string | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-facets/hooks/use-sort-labels/use-sort-labels.ts:191]
   ↳ The whole name of a tag sort, for its tooltip: its root, then the tag; none for any other sort or a root's own.
  └─> find(…)(candidate: GroupNodeOption): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-facets/hooks/use-sort-labels/use-sort-labels.ts:196]
```

**281. `search`** — depth 2 · orphan-root

```text
🚀 search(…): { fold: string | undefined; layout?: "month" | "week" | "day" | "timeline" | "table" | "charts" | "totals" | undefined; "layout.ad"?: "c" | "e" | undefined | undefined; "layout.colors"?: false | undefined | undefined; ... 32 more ...; "skyfield.vFov"?: SkySearchValue | undefined; } [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-fold-query/use-fold-query.ts:31]
  └─> toFoldSearch(strips: readonly FoldableStrip[]): string | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:355]
     ↳ The link's value for the folded strips; none when none are folded.
```

**282. `onReset`** — depth 2 · orphan-root

```text
🚀 onReset(): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-fold-query/use-fold-query.ts:34]
  └─> onChange(strips: readonly ("filter" | "group" | "sort" | "select")[]): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-fold-query/use-fold-query.ts:27]
```

**283. `QueryBar`** — depth ≥ 2 · orphan-root

```text
🚀 QueryBar(properties: Readonly<QueryBarProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/query-bar.tsx:39]
   ↳ Renders what asks the calendar a question, in a row: layout, look, view, paging, selecting, grouping, sorting, then…
  └─> useFoldQuery(): UseFoldQueryResult [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-fold-query/use-fold-query.ts:15]
     ↳ Reads the folded strips from the link and writes them in place, so folding does not fill the history.
```

**284. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(date: FilterDateRange): React.JSX.Element [projects/caelundas/caelundas-web/src/routes/index.tsx:198]
  └─> findPagePlace(…): PageData | null [projects/caelundas/caelundas-web/src/components/query-bar/components/page-strip/calendar-page-place.utilities.ts:24]
     ↳ Where the table stands among its pages: its events' page, or its top level's when it is grouped and the load was for it.
```

**285. `useFilterTagEditor`** — depth 2 · orphan-root

```text
🚀 useFilterTagEditor(): UseFilterTagEditorResult [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-tag-editor/use-filter-tag-editor.ts:14]
   ↳ Describes where else a tag under several parents sits.
  └─> useTagOption(): UseTagOptionResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/hooks/use-tag-option/use-tag-option.ts:12]
     ↳ Reads what a tag option carries beyond its label: its depth, name, other parents, and whether it is a folder.
```

**286. `describeAlsoUnder`** — depth ≥ 2 · orphan-root

```text
🚀 describeAlsoUnder(item: EventFilterOption): AlsoUnder | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-tag-editor/use-filter-tag-editor.ts:24]
   ↳ A short "also Benefic" and a title of full paths for a tag under several parents; none otherwise.
  └─> map(…)(path: string): string [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-tag-editor/use-filter-tag-editor.ts:32]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `toCalendarEventsInput` | 8 | `startFilterState`, `toFilterRuleItem`, `pushChildGroups`, `readColumnsAndMetrics`, `pushSelectedTags`, `toGroupingPart`, `toPaginationPart`, `toSortingPart` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/calendar-events-api.utilities.ts:123` |
| `useSkyfield` | 8 | `useConstellationName`, `useSkyfieldOverrides`, `useWindowSize`, `useSyncExternalStore(…)`, `useMemo(…)`, `useEffect(…)`, `useEffect(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/skyfield-backdrop/hooks/use-skyfield/use-skyfield.ts:40` |
| `toGroupPages` | 8 | `readPreviousNodes`, `indexPreviousValues`, `readEventsCount`, `countGroupLevels`, `readColumnCountsEntry`, `readMetricValuesEntry`, `findInsertIndex`, `buildCompareOnlyNode` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.utilities.ts:162` |

<details>
<summary>863 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `findGroupPages` | 8 | `toCalendarEventsInput`, `shiftPreviousDays`, `planWaveCalls`, `readCalendarEvents`, `toGroupPages`, `buildExtraCalls`, `applyExtraAnswers`, `advanceExpandWave` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/group-pages-api.utilities.ts:42` |
| `readGroupBatch` | 8 | `toCalendarEventsInput`, `shiftPreviousDays`, `planWaveCalls`, `readCalendarEvents`, `toGroupPages`, `collectEventPages`, `buildExtraCalls`, `applyExtraAnswers` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/group-pages-api.utilities.ts:128` |
| `readGroupTree` | 8 | `countGroupLevels`, `emptyStore`, `listMissing`, `buildInitialWave`, `readGroupBatch`, `mergeWave`, `buildNextWave`, `holdEmpty` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/calendar-group-reads.utilities.ts:33` |
| `createEventGroupFields` | 8 | `describeRoot`, `findDerivedRoot`, `toMenus`, `createRootIcon`, `map(…)`, `listGroupNodes`, `createTagOptions`, `listOfferedValues` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:48` |
| `loadCalendar` | 8 | `readBasics`, `resolveQueries`, `resolveTreeInputs`, `planGroupTree`, `readGroupTree`, `readEvents`, `readLayoutMetrics`, `describeLoad` | `projects/caelundas/caelundas-web/src/components/layouts/calendar-loader.utilities.ts:45` |
| `useGroupLevels` | 8 | `useGroupLevelStore`, `usePruneOpenGroups`, `useMemo(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useGroupLevelActions`, `useOpenGroupLoader` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.ts:33` |
| `CalendarMonthGrid` | 8 | `useCalendarDays`, `useMonth`, `useWeekNumber`, `useMemo(…)`, `useMemo(…)`, `useMonthBands`, `useMemo(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/calendar-month-grid.tsx:53` |
| `LayoutCalendar` | 8 | `useLayoutOpen`, `useGroupLevels`, `useLayoutPaging`, `useLayoutCalendarGroups`, `useMemo(…)`, `useMemo(…)`, `useLayoutSync`, `useLayoutCalendar` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/layout-calendar.tsx:38` |
| `useDisplayStrip` | 8 | `useDisplayQuery`, `useLayoutQuery`, `useGroupQuery`, `useDisplaySky`, `isMetricLayout`, `isComparable`, `map(…)`, `toNode` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/use-display-strip.ts:40` |
| `createRuleFacets` | 8 | `filter(…)`, `find(…)`, `toUnknownFacet`, `toOperationSegment`, `createValueSegment(…)`, `createEllipsis`, `isOwnedField`, `createFieldMenu` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:90` |
| `buildTree` | 8 | `listOfferedValues`, `pickCandidates`, `nestTagItems`, `dropListedRows`, `toTagItemRows`, `describeTagItems`, `toFieldItem`, `attachDateRows` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/use-facet-tree.ts:152` |
| `useGroupStrip` | 8 | `useGroupQuery`, `useFacetTree`, `useEventGroupFields`, `useQueryStripFacet`, `useGroupStripReplace`, `useGroupStripRuns`, `readGrouping`, `useGroupFacets` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/use-group-strip.ts:30` |
| `useSelectColumns` | 8 | `useTable`, `useSelectParts`, `useQueryStripFacet`, `useMemo(…)`, `useCallback(…)`, `useMemo(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:31` |
| `useSortStrip` | 8 | `useMetricCatalog`, `useSortLevels`, `useQueryStripFacet`, `useSortQuery`, `useSelectQuery`, `useFacetTree`, `useMemo(…)`, `useSortFacets` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/use-sort-strip.ts:24` |
| `IndexCalendar` | 8 | `useFilterQuery`, `useGroupQuery`, `useSelectQuery`, `useSortQuery`, `useOpenQuery`, `useMemo(…)`, `useMemo(…)`, `parseAllDayMode` | `projects/caelundas/caelundas-web/src/routes/index.tsx:113` |
| `readEvents` | 7 | `readEveryEvent`, `toSpanningQuery`, `isGroupedLayout`, `isMetricLayout`, `findEventPage`, `toDays`, `toPageQuery` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-event-calendar-events/hooks/use-calendar-loader/calendar-reads.utilities.ts:57` |
| `resolveTreeInputs` | 7 | `toRangeDates`, `listPreviewKeys`, `isComparing`, `listReadGroups`, `keepOpenGroups`, `toSortLevels`, `resolveTableInputs` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-event-calendar-events/hooks/use-calendar-loader/calendar-reads.utilities.ts:147` |
| `useGroupLevelActions` | 7 | `useGroupLevelFailure`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-actions/use-group-level-actions.ts:18` |
| `useEventFormat` | 7 | `useEventStamps`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-event-format/use-event-format.ts:18` |
| `togglePick` | 7 | `scopeFilter`, `findTarget`, `isPickOn`, `nextValue`, `createRuleId`, `replaceRule`, `isRemoved` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/hooks/use-group-rules/hooks/use-event-query-filter-rules/use-event-query-filter-rules.ts:176` |
| `labelRows` | 7 | `listLeafIds`, `findCommonPath`, `find(…)`, `every(…)`, `listSiblingIds`, `countTags`, `pluralize` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-group-tags/use-event-group-tags.ts:96` |
| `summarizeTags` | 7 | `pickShortestRows`, `map(…)`, `includeRoot`, `findCommonPath`, `find(…)`, `find(…)`, `labelRows` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-group-tags/use-event-group-tags.ts:252` |
| `useEventQueryGroup` | 7 | `useEventQueryTags`, `useEventQueryMenu`, `useEventGroupFields`, `useEventGroupTags`, `useGroupStripChange`, `useGroupLevels`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-query-group/use-event-query-group.ts:35` |
| `useSortLevels` | 7 | `useSortParts`, `useMetricOptions`, `useSelectStripScope`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:33` |
| `useRowLayout` | 7 | `useTableGroupRow`, `useEventLabel`, `useEventColors`, `useGanttEvents`, `useUngroupedRows`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layout-timeline/hooks/use-layout-timeline-rows/hooks/use-row-layout/use-row-layout.ts:35` |
| `LayoutTimeline` | 7 | `useLayoutOpen`, `useGroupLevels`, `useLayoutSync`, `useLayoutPaging`, `useLayoutTimelineRows`, `useLayoutTimeline`, `useLayoutTimelineTree` | `projects/caelundas/caelundas-web/src/components/layout-timeline/layout-timeline.tsx:90` |
| `toDayGroups` | 7 | `map(…)`, `countOnDay`, `countBanded`, `isOpenAt`, `colorGroup`, `listDayEvents`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/calendar-month-grid.utilities.ts:34` |
| `CalendarAllDay` | 7 | `useCalendarDays`, `useAllDay`, `useMemo(…)`, `usePlaceMode`, `map(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/calendar-all-day.tsx:43` |
| `useLayoutCalendarClusters` | 7 | `useWeekEdges`, `useClusterEvents`, `useGroupBlock`, `getLayoutDays`, `useClusterInput`, `useMemo(…)`, `useOpenBlocks` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-layout-calendar-clusters/use-layout-calendar-clusters.ts:22` |
| `useLayoutCalendar` | 7 | `useEventCalendarEvents`, `useLayoutCalendarScale`, `useLayoutCalendarClusters`, `useCalendarGridRenderers`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/use-layout-calendar.ts:23` |
| `useChartDrawing` | 7 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-charts/hooks/use-chart-drawing/use-chart-drawing.ts:24` |
| `LayoutDatabaseTotals` | 7 | `useLayoutOpen`, `useRangeNavigation`, `useGroupLevels`, `useLayoutSync`, `useLayoutMetricGroups`, `useLayoutDatabaseTotals`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/layout-database-totals.tsx:28` |
| `useColorSchemes` | 7 | `usePaintValues`, `usePaintNode`, `usePaintTags`, `usePaintTagRoots`, `useEventColors`, `useTagOption`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/use-color-schemes.ts:26` |
| `useDisplaySky` | 7 | `useSkyfieldSettings`, `useSkyfieldControls`, `toSliderInput`, `toBranch`, `toNode`, `toFigures`, `listTicked` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/use-display-sky.ts:28` |
| `createFilterItems` | 7 | `listPickFields`, `toCascaderNode`, `toRowValue`, `nestOptions`, `toFieldNode`, `toAddNodes`, `listAddFields` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-cascader/use-filter-cascader.ts:78` |
| `useGroupFacets` | 7 | `useGroupStripItems`, `useGroupLevels`, `useLockedFacets`, `map(…)`, `toMenu`, `createRunActions`, `createOpenerMenu` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-facets/use-group-facets.ts:38` |
| `useGroupStripRuns` | 7 | `useEventGroupTags`, `useGroupLevels`, `useFacetMenu`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-strip-runs/use-group-strip-runs.ts:22` |
| `IndexPage` | 7 | `useIndexParts`, `useUnofferedTags`, `useLayoutParameters`, `useWidthReload`, `useMemo(…)`, `useEffect(…)`, `findLoadedFor` | `projects/caelundas/caelundas-web/src/routes/index.tsx:285` |
| `readStroke` | 6 | `isHexadecimalColor`, `isFiniteNumber`, `normalizeHexadecimalColor`, `clampNumber`, `map(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/skyfield-backdrop/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:183` |
| `useEventIcons` | 6 | `useSymbolIcons`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-glyphs/hooks/use-event-icons/use-event-icons.ts:18` |
| `readBasics` | 6 | `resolveWindow`, `readCached(…)`, `readCached`, `toDays`, `chooseMetrics`, `toSortLevels` | `projects/caelundas/caelundas-web/src/components/layouts/calendar-loader.utilities.ts:125` |
| `useEffect(…)` | 6 | `toLevelReads`, `findMissing`, `countGroupLevels`, `filter(…)`, `filter(…)`, `settle` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/use-open-group-loader.ts:39` |
| `useTableGroupRow` | 6 | `useColorDerive`, `useNameTint`, `useGroupGeometry`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-table-group-row/use-table-group-row.ts:22` |
| `EventMenuSubmenu` | 6 | `useMenuClick`, `useEventMenuSubmenu`, `filter(…)`, `flatMap(…)`, `flatMap(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/components/event-menu-submenu/event-menu-submenu.tsx:37` |
| `useVirtualList` | 6 | `useVirtualWindow`, `useViewportSize`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/virtual-list/hooks/use-virtual-list/use-virtual-list.ts:16` |
| `splitKeyed` | 6 | `getScope`, `collectKeyed`, `nameKeyless`, `toKeyedNode`, `sort(…)`, `linkKeyed` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.utilities.ts:423` |
| `CalendarAllDayIcons` | 6 | `useAllDay`, `usePill`, `useLayoutCalendarFittingCount`, `map(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/components/calendar-all-day-icons/calendar-all-day-icons.tsx:41` |
| `useTable` | 6 | `useCalendarDays`, `useDurationSpan`, `useTableCells`, `useTableColumns`, `useTableCellText`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-table/use-table.ts:19` |
| `useOverflowRows` | 6 | `useTable`, `useEventRowHeight`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-overflow-list/hooks/use-overflow-rows/use-overflow-rows.ts:19` |
| `useCalendarGridRenderers` | 6 | `useCalendarDays`, `useEventFormat`, `useWeekEdges`, `useGridSections`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-calendar-grid-renderers/use-calendar-grid-renderers.ts:24` |
| `useRangeNavigation` | 6 | `useCalendarDays`, `useRangeDates`, `useCallback(…)`, `useCallback(…)`, `useMemo(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:18` |
| `useCharts` | 6 | `useChartColors`, `useMetricValues`, `useChartSegments`, `useChartBars`, `useChartDrawing`, `useChartState` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-charts/use-charts.ts:16` |
| `LayoutDatabaseCharts` | 6 | `useLayoutOpen`, `useRangeNavigation`, `useGroupLevels`, `useLayoutSync`, `useLayoutMetricGroups`, `useLayoutDatabaseCharts` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-charts/layout-database-charts.tsx:29` |
| `TableHeadStrip` | 6 | `useTable`, `useTableColumnHeads`, `map(…)`, `filter(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/components/table-head-strip/table-head-strip.tsx:34` |
| `useTableRows` | 6 | `useEventColors`, `useLevelIcons`, `map(…)`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-table-rows/use-table-rows.ts:19` |
| `LayoutDatabaseTable` | 6 | `useTableColumns`, `useLayoutOpen`, `useGroupLevels`, `useLayoutSync`, `useTableRows`, `useLayoutDatabaseTable` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/layout-database-table.tsx:30` |
| `Layouts` | 6 | `useToolbarNavigation`, `useLayouts`, `useToolbarFilters`, `useGroupColorings`, `isMetricLayout`, `isComparing` | `projects/caelundas/caelundas-web/src/components/layouts/layouts.tsx:151` |
| `useLayoutParameters` | 6 | `useLayoutQuery`, `useDisplayQuery`, `useDateFiltering`, `useDisplaying`, `useLayout`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/use-layout-parameters.ts:16` |
| `useGroupStripReplace` | 6 | `useEventGroupFields`, `useGroupStripChange`, `useGroupLevels`, `useGroupStripItems`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-strip-replace/use-group-strip-replace.ts:24` |
| `readSkyfieldOverrides` | 5 | `normalizeHexadecimalColor`, `readNumber`, `readConstellationNames`, `readStrokes`, `clampNumber` | `projects/caelundas/caelundas-web/src/components/skyfield-backdrop/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:30` |
| `buildExtraCalls` | 5 | `buildMetricSelection`, `parseNodePath`, `buildPathFiltering`, `isPreviewTag`, `pushPreviewCall` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/use-open-group-loader.utilities.ts:71` |
| `useExpandedGroupChanges` | 5 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:20` |
| `SkeletonChartCard` | 5 | `useListKeys`, `map(…)`, `map(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-skeleton/components/skeleton-chart-card/skeleton-chart-card.tsx:24` |
| `SkeletonColumns` | 5 | `useListKeys`, `map(…)`, `map(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-columns/skeleton-columns.tsx:25` |
| `getLayoutDays` | 5 | `joinSpans`, `getTimelineDays`, `getVisibleDays`, `getRangeDays`, `shiftDays` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-calendar-days/calendar-days.utilities.ts:58` |
| `listBranchRelations` | 5 | `listOffered`, `listValues(…)`, `listValues`, `listValues(…)`, `listValues(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-parent/use-query-menu-parent.ts:31` |
| `useQueryMenuTree` | 5 | `useNodeMenu`, `useQueryMenuItems`, `useQueryMenuKeys`, `useQueryMenuPress`, `useQueryMenuRows` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:28` |
| `describeEmptiness` | 5 | `hasShown`, `readCalendarEvents`, `toCalendarEventsInput`, `toDays`, `readProbeEvents` | `projects/caelundas/caelundas-web/src/components/layout-empty/calendar-emptiness.utilities.ts:54` |
| `chooseMetrics` | 5 | `isMetricLayout`, `buildMetricCatalog`, `askMetricCatalog`, `resolveMetrics`, `getSortMetric` | `projects/caelundas/caelundas-web/src/components/metric-catalog-provider/hooks/use-catalog-status/calendar-metrics.utilities.ts:27` |
| `readLayoutMetrics` | 5 | `isComparing`, `toCalendarEventsInput`, `shiftPreviousDays`, `readCalendarEvents`, `toShownTotals` | `projects/caelundas/caelundas-web/src/components/metric-catalog-provider/hooks/use-catalog-status/calendar-metrics.utilities.ts:56` |
| `useEventQuerySort` | 5 | `useEventQueryTags`, `useEventQueryMenu`, `useEventFormat`, `useSortLevels`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-query-sort/use-event-query-sort.ts:30` |
| `useTreeWidth` | 5 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layout-timeline/hooks/use-layout-timeline-tree/hooks/use-tree-panel-fit/hooks/use-tree-width/use-tree-width.ts:30` |
| `useLayoutTimelineBarDialog` | 5 | `useEventLabel`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layout-timeline/hooks/use-layout-timeline/hooks/use-layout-timeline-bar-dialog/use-layout-timeline-bar-dialog.ts:19` |
| `useBarClustering` | 5 | `useClusterRun`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layout-timeline/hooks/use-layout-timeline/hooks/use-layout-timeline-clusters/hooks/use-bar-clustering/use-bar-clustering.ts:21` |
| `useLayoutTimeline` | 5 | `useLayoutTimelineScale`, `useLayoutTimelineClusters`, `useLayoutTimelineLanes`, `useLayoutTimelineWindow`, `useLayoutTimelineBarDialog` | `projects/caelundas/caelundas-web/src/components/layout-timeline/hooks/use-layout-timeline/use-layout-timeline.ts:17` |
| `readLevelGroupKeys` | 5 | `readChildrenKeys`, `readNamedEntries`, `readTagsByDepth`, `ownerOfTimeKey`, `matchTimeEntry` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-keys.utilities.ts:98` |
| `readTagsByDepth` | 5 | `closeEventTags`, `findExactPlace`, `isEventLeafTag`, `findShallowerPlace`, `insertSortedTag` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-keys.utilities.ts:432` |
| `useAllDay` | 5 | `useAllDayGroups`, `useWeekNumber`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/hooks/use-all-day/use-all-day.ts:16` |
| `useOpenGroups` | 5 | `useNameTint`, `useEventOutline`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-open-groups/use-open-groups.ts:18` |
| `useGroupBlock` | 5 | `useBlockSpans`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-group-block/use-group-block.ts:20` |
| `useMonthFiles` | 5 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-month/hooks/use-month-files/use-month-files.ts:14` |
| `useLayoutCalendarGroups` | 5 | `useKeptGroups`, `useMemo(…)`, `useCallback(…)`, `useCallback(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.ts:16` |
| `useWeekEdges` | 5 | `useEdgeSpans`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-week-edges/use-week-edges.ts:24` |
| `useTableCells` | 5 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-table/hooks/use-table-cells/use-table-cells.ts:17` |
| `useOpenBlocks` | 5 | `useMemo(…)`, `useMemo(…)`, `useCallback(…)`, `useMemo(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-layout-calendar-clusters/hooks/use-open-blocks/use-open-blocks.ts:26` |
| `useMetricValues` | 5 | `useDurationSpan`, `useMetricFormats`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-values/use-metric-values.ts:22` |
| `useMetricTree` | 5 | `useEventGroupOrder`, `useMetricValues`, `useMetricCompare`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-tree/use-metric-tree.ts:20` |
| `useLayoutMetricGroups` | 5 | `useKeptGroups`, `useMetricTree`, `useMemo(…)`, `useMetricExpansion`, `useMetricGroupRows` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-layout-metric-groups/use-layout-metric-groups.ts:24` |
| `useChartsAxis` | 5 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/chart-plot/hooks/use-charts-axis/use-charts-axis.ts:24` |
| `useTotals` | 5 | `useMetricValues`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/hooks/use-totals/use-totals.ts:22` |
| `TableBodyRows` | 5 | `useTable`, `useEventIndent`, `useTableGroupRow`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/components/table-body-rows/table-body-rows.tsx:45` |
| `useSortColumns` | 5 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/components/table-head-strip/hooks/use-sort-columns/use-sort-columns.ts:18` |
| `useTableColumnHeads` | 5 | `useFacetMenu`, `useSortColumns`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/components/table-head-strip/hooks/use-table-column-heads/use-table-column-heads.ts:21` |
| `useLayoutDatabaseTable` | 5 | `useTableGroupRow`, `useTableSticky`, `useRangeNavigation`, `useMemo(…)`, `useLayoutEffect(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-layout-database-table/use-layout-database-table.ts:20` |
| `usePaintValues` | 5 | `useEventGroupLabels`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/hooks/use-paint-values/use-paint-values.ts:25` |
| `useGroupColorings` | 5 | `useEventColors`, `useColorSchemes`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/use-group-colorings.ts:18` |
| `dropUnofferedTags` | 5 | `cleanFilter`, `listUnoffered`, `cleanGrouping`, `cleanColumns`, `cleanSorts` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/hooks/use-unoffered-tags/use-unoffered-tags.ts:125` |
| `markStripLines` | 5 | `getItems`, `setFlags`, `map(…)`, `map(…)`, `getLineFlags` | `projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/hooks/use-strip-lines/use-strip-lines.ts:99` |
| `toTagField` | 5 | `isNumericFacet`, `describeRoot`, `createRootIcon`, `createTagOptions`, `listOfferedValues` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-event-filter-fields/use-event-filter-fields.ts:97` |
| `useFilterCascader` | 5 | `useEventFilterFields`, `useGroupLevels`, `useGroupStripItems`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-cascader/use-filter-cascader.ts:43` |
| `toFilterQuery` | 5 | `listPickFields`, `listAddFields`, `keepRules`, `toPickedRules`, `toDraftRules` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-cascader/use-filter-cascader.ts:299` |
| `toFilterValue` | 5 | `find(…)`, `listPickFields`, `toPickedValues`, `listAddFields`, `some(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-cascader/use-filter-cascader.ts:327` |
| `DatePickerPanel` | 5 | `useCalendarDays`, `useCalendarDatePicker`, `useState(…)`, `useState(…)`, `useState(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:42` |
| `moveRuleField` | 5 | `listRules`, `find(…)`, `filter(…)`, `rewriteRules`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/hooks/use-filter-field-facet/use-filter-field-facet.ts:85` |
| `useFilterValue` | 5 | `useQueryMenuItems`, `useGroupStripItems`, `useEventGroupTags`, `useFilterRules`, `useEventFilterTree` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:29` |
| `useFilterStrip` | 5 | `useFilterScope`, `useFilterCascader`, `useFilterOpener`, `useFilterValue`, `useFilterFacets` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/use-filter-strip.ts:21` |
| `useMemo(…)` | 5 | `buildTree`, `listFields`, `keepOfferedFields`, `getSelectedColumnIds`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/use-facet-tree.ts:59` |
| `useCallback(…)` | 5 | `find(…)`, `map(…)`, `findRunNodes`, `collectRunTags`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-strip-runs/use-group-strip-runs.ts:84` |
| `useSelectMetrics` | 5 | `useMetricOptions`, `useMetricCatalog`, `useFacetMenu`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-metrics/use-select-metrics.ts:25` |
| `useSelectStrip` | 5 | `useFacetTree`, `useSelectQuery`, `isMetricLayout`, `useSelectColumns`, `useSelectMetrics` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/use-select-strip.ts:21` |
| `applyExtraAnswers` | 4 | `readDayCounts`, `readGroupNodes`, `indexPreviewPrevious`, `toPreviewNode` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/use-open-group-loader.utilities.ts:36` |
| `toEventSelectInput` | 4 | `getSelectedColumnIds`, `map(…)`, `filter(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/events-api.utilities.ts:229` |
| `capOpenGroups` | 4 | `map(…)`, `toSorted(…)`, `map(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-open-query/open-groups.utilities.ts:9` |
| `useGroupOpening` | 4 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-group-opening/use-group-opening.ts:23` |
| `useGroupsRegistry` | 4 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-groups-registry/use-groups-registry.ts:14` |
| `useLayoutGroupsState` | 4 | `useGroupsRegistry`, `useExpandedGroupChanges`, `useGroupOpening`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-layout-groups-state/use-layout-groups-state.ts:18` |
| `LayoutTimelineSkeleton` | 4 | `useListKeys`, `map(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-timeline-skeleton/layout-timeline-skeleton.tsx:28` |
| `planGroupTree` | 4 | `toCalendarInputQuery`, `toTimelineInputQuery`, `toTableQuery`, `toMetricInputQuery` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-plan.utilities.ts:17` |
| `toOpenGroupCall` | 4 | `toCalendarEventsInput`, `assembleOpenCall`, `buildPathFiltering`, `selectOpenItems` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/group-pages-api.utilities.ts:177` |
| `planWaveCalls` | 4 | `parseGroupPath`, `selectOpenItems`, `assembleOpenCall`, `buildPathFiltering` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/group-pages-api.utilities.ts:282` |
| `resolveGrouping` | 4 | `pickOfferedGroups`, `createEventGroupFields`, `resolveEventGrouping`, `getDefaultGrouping` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-event-calendar-events/hooks/use-calendar-loader/calendar-reads.utilities.ts:247` |
| `toQueries` | 4 | `toDays`, `toQueriedGrouping`, `toEventSelectInput`, `toQueriedSort` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-event-calendar-events/hooks/use-calendar-loader/calendar-reads.utilities.ts:342` |
| `useCallback(…)` | 4 | `readGroupBatch`, `map(…)`, `map(…)`, `setKept(…)` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.ts:113` |
| `useLayoutOpen` | 4 | `useLayoutGroupsState`, `useMemo(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open.ts:20` |
| `useEventMenuSubmenu` | 4 | `useNodeMenu`, `useEventTagChanges`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/components/event-menu-submenu/hooks/use-event-menu-submenu/use-event-menu-submenu.ts:20` |
| `isPickOn` | 4 | `findRule`, `scopeFilter`, `toTexts`, `every(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/hooks/use-group-rules/hooks/use-event-query-filter-rules/use-event-query-filter-rules.ts:84` |
| `useEventQueryFilter` | 4 | `useTimingPicks`, `useEventQueryMenu`, `useEventQueryTags`, `useEventQueryFilterRules` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-query-filter/use-event-query-filter.ts:27` |
| `toGroupingChange` | 4 | `resolveEventGrouping`, `placeLevels`, `wantLevels`, `every(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-strip-replace/hooks/use-group-strip-change/use-group-strip-change.ts:21` |
| `useMetricOptions` | 4 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-options/use-metric-options.ts:22` |
| `useCallback(…)` | 4 | `isMetricLayout`, `nestMetrics`, `addMetricItems`, `createKeyItems` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:49` |
| `toSortItems` | 4 | `createKeyItems`, `nestMetrics`, `find(…)`, `prefixTagItem` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:336` |
| `EventMenuItems` | 4 | `useEventQueryFilter`, `useMenuClick`, `useEventQueryGroup`, `useEventQuerySort` | `projects/caelundas/caelundas-web/src/components/layout-timeline/components/event-timeline-menu/components/event-menu-items/event-menu-items.tsx:29` |
| `EventMenuContent` | 4 | `useEventQueryFilter`, `useMenuClick`, `useEventQueryGroup`, `useEventQuerySort` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/components/event-menu-content/event-menu-content.tsx:31` |
| `useGanttEvents` | 4 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layout-timeline/hooks/use-layout-timeline-rows/hooks/use-gantt-events/use-gantt-events.ts:21` |
| `useGanttGroups` | 4 | `useLevelIcons`, `useMemo(…)`, `useCollapsedGroups`, `useRowLabels` | `projects/caelundas/caelundas-web/src/components/layout-timeline/hooks/use-layout-timeline-tree/hooks/use-gantt-groups/use-gantt-groups.ts:18` |
| `useWindowRows` | 4 | `useVirtualWindow`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layout-timeline/hooks/use-layout-timeline/hooks/use-layout-timeline-window/hooks/use-window-rows/use-window-rows.ts:20` |
| `useLayoutTimelineWindow` | 4 | `useWindowRows`, `useVisibleRows`, `useMemo(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/layout-timeline/hooks/use-layout-timeline/hooks/use-layout-timeline-window/use-layout-timeline-window.ts:14` |
| `readGroupKeys` | 4 | `readNamedEntries`, `readSingleTagKey`, `ownerOfTimeKey`, `matchTimeEntry` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-keys.utilities.ts:66` |
| `readNamedEntries` | 4 | `closeEventTags`, `ownerOfTimeKey`, `matchTimeEntry`, `sortTagKeys` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-keys.utilities.ts:375` |
| `toKeyedGroups` | 4 | `createTagTree`, `describeKeys`, `readLevelGroupKeys`, `splitKeyed` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.utilities.ts:62` |
| `useMonthBands` | 4 | `useState(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-month-bands/use-month-bands.ts:14` |
| `useClusterEvents` | 4 | `useMergeRuns`, `useCollectRuns`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-cluster-events/use-cluster-events.ts:25` |
| `useClusterInput` | 4 | `useMemo(…)`, `useMemo(…)`, `nameKeyless`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-layout-calendar-clusters/hooks/use-cluster-input/use-cluster-input.ts:24` |
| `useMetricFormats` | 4 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-values/hooks/use-metric-formats/use-metric-formats.ts:16` |
| `ChartPlot` | 4 | `useChartsAxis`, `useCharts`, `some(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/chart-plot/chart-plot.tsx:45` |
| `EventGroupDatabaseTotals` | 4 | `useMetricCompact`, `useMetricValues`, `useTotalsSubtotal`, `useOpenGroups` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/components/event-group-database-totals/event-group-database-totals.tsx:43` |
| `useStickyPlan` | 4 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-layout-database-table/hooks/use-table-sticky/hooks/use-sticky-plan/use-sticky-plan.ts:19` |
| `toLevelRows` | 4 | `map(…)`, `toGroupNode`, `listChildren`, `listEvents` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-table-rows/use-table-rows.utilities.ts:37` |
| `usePaintTagRoots` | 4 | `useTagTree`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/hooks/use-paint-tag-roots/use-paint-tag-roots.ts:26` |
| `useToolbarNavigation` | 4 | `useCalendarDays`, `useCallback(…)`, `useMemo(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-toolbar-navigation/use-toolbar-navigation.ts:19` |
| `applyGroupRules` | 4 | `listGroupPicks`, `rewriteNodes`, `createOwnedId`, `isSameValues` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/hooks/use-group-rules/use-group-rules.ts:39` |
| `useFilterFacets` | 4 | `useFilterFieldFacet`, `useQueryStripFacet`, `useFilterRules`, `useFilterDateRange` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:40` |
| `useFilterOpener` | 4 | `useQueryMenuItems`, `useGroupStripItems`, `useMemo(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-opener/use-filter-opener.ts:19` |
| `useLockedFacets` | 4 | `useLayoutQuery`, `toFacets`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-facets/hooks/use-locked-facets/use-locked-facets.ts:29` |
| `useCallback(…)` | 4 | `resolveEventGrouping`, `spliceRun`, `map(…)`, `every(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-strip-replace/use-group-strip-replace.ts:35` |
| `useCallback(…)` | 4 | `find(…)`, `map(…)`, `findRunNodes`, `collectRunTags` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-strip-runs/use-group-strip-runs.ts:45` |
| `usePageStrip` | 4 | `usePageQuery`, `listPages`, `getShownRange`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/page-strip/hooks/use-page-strip/use-page-strip.ts:25` |
| `readCalendarEvents` | 3 | `readBatchAlias`, `appendBatchCall`, `keepInCache` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/calendar-events-api.utilities.ts:45` |
| `toEventFilterInput` | 3 | `toRuleInput`, `pushWritten`, `joinInputs` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/events-api.utilities.ts:169` |
| `useEffect(…)` | 3 | `catch(…)`, `then(…)`, `queryApi` | `projects/caelundas/caelundas-web/src/components/skyfield-backdrop/hooks/use-skyfield/use-skyfield.ts:78` |
| `filter(…)` | 3 | `readOpenEntry`, `parentOfGroupId`, `isOpenAt` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-open-query/open-groups.utilities.ts:35` |
| `useLayoutGroupExpansion` | 3 | `useLayoutGroupsState`, `useReducer(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.ts:17` |
| `LayoutGroupsProvider` | 3 | `useLayoutGroupExpansion`, `keepOpenGroups`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/layout-groups-provider.tsx:26` |
| `useLayouts` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-layouts/use-layouts.ts:14` |
| `useIndexParts` | 3 | `useWideViewport`, `useLayouts`, `useLayoutNames` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/use-index-parts.ts:12` |
| `LayoutDatabaseTableSkeleton` | 3 | `useListKeys`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-database-table-skeleton/layout-database-table-skeleton.tsx:29` |
| `LayoutSkeleton` | 3 | `useListKeys`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-skeleton/layout-skeleton.tsx:35` |
| `LayoutsSkeleton` | 3 | `useWideViewport`, `useSkeletonWidth`, `useLayoutNames` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/layouts-skeleton.tsx:29` |
| `createPickModel` | 3 | `listBranchTargets`, `flatMap(…)`, `findFullBranches` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:55` |
| `findFullBranches` | 3 | `listPostOrder`, `coverOf`, `toState` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:98` |
| `settleBranchPress` | 3 | `flatMap(…)`, `filter(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:179` |
| `settleFullBranches` | 3 | `listPostOrder`, `every(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:202` |
| `useQueryMenuPress` | 3 | `useQueryMenuItems`, `useQueryMenuPicks`, `useQueryMenuParent` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:18` |
| `listMatchRows` | 3 | `map(…)`, `matchesQuery`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:50` |
| `toPickedState` | 3 | `toPicked`, `some(…)`, `listLeafValues` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:293` |
| `toRowModel` | 3 | `toControl`, `toTrailingText`, `toPicked` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:313` |
| `pressKey` | 3 | `find(…)`, `toggleBranch`, `pressRow(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/query-menu-tree.tsx:103` |
| `toCalendarInputQuery` | 3 | `getLayoutDays`, `toGroupLevelsQuery`, `toDays` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-queries.utilities.ts:31` |
| `toTableQuery` | 3 | `toRangeDates`, `toGroupLevelsQuery`, `toEventSelectInput` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-queries.utilities.ts:89` |
| `toTimelineInputQuery` | 3 | `getLayoutDays`, `toGroupLevelsQuery`, `toDays` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-queries.utilities.ts:116` |
| `useSymbolIcons` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-glyphs/hooks/use-event-icons/hooks/use-symbol-icons/use-symbol-icons.ts:22` |
| `getCalendarReloadKey` | 3 | `readCalendarSearch`, `readOpeningLayout`, `isMetricLayout` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:151` |
| `toSpanningQuery` | 3 | `toSpanningFilter`, `getMonthGrid`, `toEventGroupingInput` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-event-calendar-events/hooks/use-calendar-loader/calendar-events.utilities.ts:87` |
| `resolveQueries` | 3 | `toEventFilterInput`, `resolveGrouping`, `toQueries` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-event-calendar-events/hooks/use-calendar-loader/calendar-reads.utilities.ts:116` |
| `resolveTableInputs` | 3 | `toPageQuery`, `resolveColumns`, `createEventGroupFields` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-event-calendar-events/hooks/use-calendar-loader/calendar-reads.utilities.ts:272` |
| `resolveWindow` | 3 | `readOpeningLayout`, `parseCalendarDate`, `getLayoutDays` | `projects/caelundas/caelundas-web/src/components/layouts/calendar-loader.utilities.ts:153` |
| `useGroupLevelFailure` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-actions/hooks/use-group-level-failure/use-group-level-failure.ts:21` |
| `useGroupLevelStore` | 3 | `useState(…)`, `startKept`, `useLayoutEffect(…)` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/use-group-level-store.ts:17` |
| `useCallback(…)` | 3 | `findGroupPages`, `toGroupPagesOptions`, `setKept(…)` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.ts:51` |
| `useLayoutSync` | 3 | `useGroupRegistration`, `useExpandAllAnswer`, `countGroupLevels` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/use-layout-sync.ts:16` |
| `useGroupGeometry` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-table-group-row/hooks/use-group-geometry/use-group-geometry.ts:15` |
| `useEventColors` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-event-colors/use-event-colors.ts:14` |
| `useEventStamps` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:10` |
| `TagPills` | 3 | `useTagColors`, `usePill`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/tag-pills/tag-pills.tsx:24` |
| `EventCard` | 3 | `useEventFormat`, `useEventLabel`, `useCardGlyphs` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-card/event-card.tsx:26` |
| `useCalendarDays` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-calendar-days/use-calendar-days.ts:13` |
| `useTimingPicks` | 3 | `useCalendarDays`, `useEventFormat`, `useEventQueryMenu` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-query-filter/hooks/use-timing-picks/use-timing-picks.ts:20` |
| `toGrouping` | 3 | `resolveEventGrouping`, `placeLevels`, `wantLevels` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-strip-replace/hooks/use-group-strip-change/use-group-strip-change.ts:137` |
| `labelGroupLevel` | 3 | `find(…)`, `find(…)`, `nameTags` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-group-levels/use-group-levels.ts:127` |
| `useCallback(…)` | 3 | `isOfferedGroup`, `detailDerivedGroup`, `select` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-query-group/use-event-query-group.ts:48` |
| `dropHiddenSorts` | 3 | `restrictSortKeys`, `restrictGroupFields`, `isSortOfColumn` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-query/hooks/use-select-strip-scope/use-select-strip-scope.ts:39` |
| `createMetricSortItems` | 3 | `nestMetrics`, `addMetricItems`, `createKeyItems` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:151` |
| `toSorts` | 3 | `filter(…)`, `map(…)`, `parseSortToken` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:366` |
| `useLayoutTimelineRows` | 3 | `useKeptGroups`, `useRowLayout`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layout-timeline/hooks/use-layout-timeline-rows/use-layout-timeline-rows.ts:17` |
| `useCollapsedGroups` | 3 | `useMemo(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layout-timeline/hooks/use-layout-timeline-tree/hooks/use-gantt-groups/hooks/use-collapsed-groups/use-collapsed-groups.ts:12` |
| `useEventGroupTimeline` | 3 | `useNameTint`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layout-timeline/components/event-group-timeline/hooks/use-event-group-timeline/use-event-group-timeline.ts:15` |
| `useRowLabels` | 3 | `map(…)`, `useCallback(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layout-timeline/hooks/use-layout-timeline-tree/hooks/use-gantt-groups/hooks/use-row-labels/use-row-labels.ts:17` |
| `useTreePanelFit` | 3 | `useTreeWidth`, `useMemo(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layout-timeline/hooks/use-layout-timeline-tree/hooks/use-tree-panel-fit/use-tree-panel-fit.ts:14` |
| `useClusterRows` | 3 | `useEventRowHeight`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layout-timeline/components/event-cluster-dialog/hooks/use-cluster-rows/use-cluster-rows.ts:13` |
| `useClusterRun` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layout-timeline/hooks/use-layout-timeline/hooks/use-layout-timeline-clusters/hooks/use-bar-clustering/hooks/use-cluster-run/use-cluster-run.ts:15` |
| `useLanePacking` | 3 | `useCallback(…)`, `useCallback(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layout-timeline/hooks/use-layout-timeline/hooks/use-layout-timeline-lanes/hooks/use-lane-packing/use-lane-packing.ts:13` |
| `useLayoutEffect(…)` | 3 | `anonymous`, `measure`, `clip` | `projects/caelundas/caelundas-web/src/components/layouts/components/calendar-toolbar/hooks/use-toolbar-sticky/use-toolbar-sticky.ts:25` |
| `describeKeys` | 3 | `indexEventTagPaths`, `selectNodePath`, `formatTimeKey` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.utilities.ts:226` |
| `usePlaceMode` | 3 | `useMemo(…)`, `useCallback(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-place-mode/use-place-mode.ts:16` |
| `CalendarAllDayControl` | 3 | `useAllDay`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/components/calendar-all-day-control/calendar-all-day-control.tsx:49` |
| `EventCalendarBlock` | 3 | `useEventFormat`, `useEventOutline`, `useNameTint` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-calendar/components/event-calendar-block/event-calendar-block.tsx:29` |
| `CalendarBlockSpans` | 3 | `useGroupBlock`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-group-calendar/components/event-group-calendar-block/components/calendar-block-spans/calendar-block-spans.tsx:40` |
| `CalendarGroupList` | 3 | `useNameTint`, `useEventOutline`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-open-groups/components/calendar-group-list/calendar-group-list.tsx:33` |
| `CalendarMonthBand` | 3 | `useMemo(…)`, `toPlace`, `usePlaceMode` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/components/calendar-month-band/calendar-month-band.tsx:51` |
| `TimeLabelMenu` | 3 | `useTimeLabelLevels`, `map(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/time-label/components/time-label-menu/time-label-menu.tsx:44` |
| `useEdgeSpans` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-week-edges/hooks/use-edge-spans/use-edge-spans.ts:18` |
| `EventOverflowList` | 3 | `useOverflowRows`, `useMemo(…)`, `formatCalendarDay` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-overflow-list/event-overflow-list.tsx:32` |
| `useGridSections` | 3 | `useCalendarDays`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-calendar-grid-renderers/hooks/use-grid-sections/use-grid-sections.ts:19` |
| `useCollectRuns` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-cluster-events/hooks/use-collect-runs/use-collect-runs.ts:19` |
| `useMergeRuns` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-cluster-events/hooks/use-merge-runs/use-merge-runs.ts:19` |
| `useLayoutCalendarScale` | 3 | `useLayoutCalendarMonth`, `useLayoutCalendarWeek`, `useLayoutCalendarDay` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-layout-calendar-scale/use-layout-calendar-scale.ts:15` |
| `useMetricCompare` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-tree/hooks/use-metric-compare/use-metric-compare.ts:19` |
| `useMetricExpansion` | 3 | `usePickedGroup`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-layout-metric-groups/hooks/use-metric-expansion/use-metric-expansion.ts:14` |
| `useChartBars` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-charts/hooks/use-chart-bars/use-chart-bars.ts:22` |
| `useChartSegments` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-charts/hooks/use-chart-segments/use-chart-segments.ts:24` |
| `useChartState` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-charts/hooks/use-chart-state/use-chart-state.ts:12` |
| `useMetricCompact` | 3 | `useMetricValues`, `useDurationSpan`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-compact/use-metric-compact.ts:15` |
| `useChartList` | 3 | `useMetricCatalog`, `useMemo(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-charts/hooks/use-layout-database-charts/hooks/use-chart-list/use-chart-list.ts:17` |
| `useLayoutDatabaseCharts` | 3 | `useCharts`, `useMetricCompact`, `useChartList` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-charts/hooks/use-layout-database-charts/use-layout-database-charts.ts:17` |
| `useTotalsSubtotal` | 3 | `useMetricValues`, `useTotals`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/components/event-group-database-totals/hooks/use-totals-subtotal/use-totals-subtotal.ts:16` |
| `EventDatabaseTotals` | 3 | `useMetricValues`, `useTotals`, `useOpenGroups` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/components/event-database-totals/event-database-totals.tsx:42` |
| `TableTagCell` | 3 | `useTable`, `usePill`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/components/event-database/components/table-tag-cell/table-tag-cell.tsx:23` |
| `useCallback(…)` | 3 | `map(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-layout-database-table/hooks/use-table-sticky/hooks/use-sticky-plan/use-sticky-plan.ts:82` |
| `useTableSticky` | 3 | `useStickyShapes`, `useStickyPlan`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-layout-database-table/hooks/use-table-sticky/use-table-sticky.ts:16` |
| `useTagTops` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/hooks/use-paint-tags/hooks/use-tag-tops/use-tag-tops.ts:13` |
| `usePaintTags` | 3 | `useTagTops`, `useTagTree`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/hooks/use-paint-tags/use-paint-tags.ts:22` |
| `fitScale` | 3 | `parseCalendarDate`, `getLayoutDays`, `toUtc` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:117` |
| `getPeriod` | 3 | `addCalendarDays`, `toUtc`, `getMonthSpan` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:223` |
| `getPickerRange` | 3 | `toDay`, `getPeriod`, `getLayoutDays` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:248` |
| `listWeekCells` | 3 | `getPeriod`, `formatWeekLabel`, `addCalendarDays` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:340` |
| `MetricCatalogProvider` | 3 | `useCatalogStatus`, `useMemo(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/metric-catalog-provider/metric-catalog-provider.tsx:27` |
| `rewriteNodes` | 3 | `readOwnedField`, `isSameValues`, `readValues` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/hooks/use-group-rules/use-group-rules.ts:183` |
| `useGroupQuery` | 3 | `useGroupRules`, `useMemo(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/use-group-query.ts:29` |
| `toggleFigure` | 3 | `listShownFigures`, `isZodiacWhole`, `nameEach` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:162` |
| `toBranch` | 3 | `toOptionNode`, `toOptionInput`, `toNode` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/use-display-sky.ts:152` |
| `DatePickerModes` | 3 | `useCalendarDatePicker`, `filter(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/components/date-picker-modes/date-picker-modes.tsx:30` |
| `DatePickerPeriods` | 3 | `useCalendarDatePicker`, `useState(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/components/date-picker-periods/date-picker-periods.tsx:31` |
| `DatePickerWeeks` | 3 | `useCalendarDatePicker`, `useState(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/components/date-picker-weeks/date-picker-weeks.tsx:28` |
| `createWeekdayMenu` | 3 | `find(…)`, `find(…)`, `createValueMenu(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/hooks/use-filter-date-range/use-filter-date-range.ts:30` |
| `useFilterScope` | 3 | `useEventFilterFields`, `useFilterQuery`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-scope/use-filter-scope.ts:17` |
| `createSegment` | 3 | `describeValue`, `toKind`, `createMenu` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:77` |
| `describeValue` | 3 | `find(…)`, `findIcon`, `labelValue` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:135` |
| `useCallback(…)` | 3 | `find(…)`, `collectRunTags`, `findRunNodes` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-strip-runs/use-group-strip-runs.ts:32` |
| `useLayoutStrip` | 3 | `useLayoutQuery`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-strip/use-layout-strip.ts:43` |
| `toChange` | 3 | `parseLayoutName`, `toLayoutChange`, `find(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-strip/use-layout-strip.ts:98` |
| `toMetricList` | 3 | `parseMetrics`, `filter(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-metrics/use-select-metrics.ts:106` |
| `useViewStrip` | 3 | `useViewQuery`, `toSelectionKey`, `deriveViewStrip` | `projects/caelundas/caelundas-web/src/components/query-bar/components/view-strip/hooks/use-view-strip/use-view-strip.ts:28` |
| `QueryBar` | 3 | `useFoldQuery`, `useQueryStrip`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/query-bar.tsx:39` |
| `readConstellationNames` | 2 | `filter(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/skyfield-backdrop/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:153` |
| `parseBatchResponse` | 2 | `mapBatchEntries`, `indexAliasErrors` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/use-open-group-loader.utilities.ts:360` |
| `describeDataset` | 2 | `readCalendarEvents`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/events-api.utilities.ts:51` |
| `findEventPage` | 2 | `readCalendarEvents`, `toCalendarEventsInput` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/events-api.utilities.ts:86` |
| `useEffect(…)` | 2 | `describeSkyfieldProblems`, `findUnknownConstellationNames` | `projects/caelundas/caelundas-web/src/components/skyfield-backdrop/hooks/use-skyfield/use-skyfield.ts:113` |
| `describeSkyfieldProblems` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/skyfield-backdrop/hooks/use-skyfield/use-skyfield.ts:138` |
| `SkyfieldBackdropMount` | 2 | `useSkyfield`, `useSkyfieldOpacity` | `projects/caelundas/caelundas-web/src/components/skyfield-backdrop/skyfield-backdrop-mount.tsx:22` |
| `keepOpenGroups` | 2 | `capOpenGroups`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-open-query/open-groups.utilities.ts:31` |
| `useCallback(…)` | 2 | `setOpenAt`, `isOpenAt` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-group-opening/use-group-opening.ts:95` |
| `readOpeningLayout` | 2 | `readWideViewport`, `getDefaultLayout` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities.ts:54` |
| `useWideViewport` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/use-wide-viewport.ts:13` |
| `LayoutCalendarSkeleton` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-calendar-skeleton/layout-calendar-skeleton.tsx:23` |
| `SkeletonTotalCard` | 2 | `useListKeys`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-skeleton/components/skeleton-total-card/skeleton-total-card.tsx:23` |
| `map(…)` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-columns/skeleton-columns.tsx:93` |
| `SkeletonToolbar` | 2 | `useListKeys`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-toolbar/skeleton-toolbar.tsx:25` |
| `toRangeDates` | 2 | `getRangeDays`, `shiftDays` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-calendar-days/calendar-days.utilities.ts:184` |
| `toggleNodeValues` | 2 | `toNodeState`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-node-menu/use-node-menu.ts:79` |
| `QueryOptionEllipsisOption` | 2 | `useNodeMenu`, `find(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-list/components/query-option/components/query-option-ellipsis/components/query-option-ellipsis-option/query-option-ellipsis-option.tsx:35` |
| `QueryOptionEllipsis` | 2 | `useNodeMenu`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-list/components/query-option/components/query-option-ellipsis/query-option-ellipsis.tsx:39` |
| `QueryMenuList` | 2 | `useEffect(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-list/query-menu-list.tsx:34` |
| `findLeftTarget` | 2 | `listDrawnRows`, `findIndex(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-keys/use-query-menu-keys.ts:27` |
| `settle` | 2 | `settleBranchPress`, `settleFullBranches` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:82` |
| `findNextRow` | 2 | `filter(…)`, `findIndex(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:30` |
| `listRows` | 2 | `listTreeRows`, `listMatchRows` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:92` |
| `matchesQuery` | 2 | `every(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:148` |
| `pickKeyAction` | 2 | `find(…)`, `pickRowKey` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:156` |
| `QueryMenuTree` | 2 | `useQueryMenuTree`, `useState(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/query-menu-tree.tsx:45` |
| `handleKeyDown` | 2 | `setOpen(…)`, `pressKey` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/query-menu-tree.tsx:77` |
| `listOf` | 2 | `forgiving(…)`, `forgiving` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:186` |
| `forgiving(…)` | 2 | `toAllDaySearch`, `parseAllDayMode` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:211` |
| `forgiving(…)` | 2 | `toFoldSearch`, `parseFoldedStrips` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:232` |
| `map(…)` | 2 | `forgiving(…)`, `forgiving` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:272` |
| `parseFoldedStrips` | 2 | `map(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:342` |
| `describeLoad` | 2 | `describeEmptiness`, `isMetricLayout` | `projects/caelundas/caelundas-web/src/components/layout-empty/calendar-emptiness.utilities.ts:26` |
| `applyEvents` | 2 | `mergeEvents`, `emptyStore` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-store.utilities.ts:23` |
| `applyPages` | 2 | `mergePages`, `emptyStore` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-store.utilities.ts:34` |
| `findMissing` | 2 | `findMissingRead`, `isLastLevel` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-store.utilities.ts:61` |
| `toGroupLevelsQuery` | 2 | `toGroupSort`, `toEventGroupingInput` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-store.utilities.ts:156` |
| `keepBatch` | 2 | `mergePages`, `mergeEvents` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.utilities.ts:45` |
| `settle` | 2 | `then(…)`, `then(…)` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/calendar-group-reads.utilities.ts:67` |
| `buildNextWave` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/calendar-group-reads.utilities.ts:133` |
| `mergeWave` | 2 | `applyPages`, `applyEvents` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/calendar-group-reads.utilities.ts:213` |
| `resolveMetrics` | 2 | `isMetricLayout`, `listChartMetrics` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-options/use-metric-options.utilities.ts:34` |
| `readMetricCatalog` | 2 | `buildMetricCatalog`, `askMetricCatalog` | `projects/caelundas/caelundas-web/src/components/metric-catalog-provider/hooks/use-catalog-status/use-catalog-status.utilities.ts:48` |
| `EventGlyphs` | 2 | `useEventIcons`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-glyphs/event-glyphs.tsx:24` |
| `useTagLead` | 2 | `useTagGlyph`, `useIconName` | `projects/caelundas/caelundas-web/src/components/layouts/components/tag-lead/hooks/use-tag-lead/use-tag-lead.ts:17` |
| `TagLead` | 2 | `useTagLead`, `useLeadMode` | `projects/caelundas/caelundas-web/src/components/layouts/components/tag-lead/tag-lead.tsx:31` |
| `resolveEventGrouping` | 2 | `resolveLevel`, `isAllowed` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:258` |
| `readEveryEvent` | 2 | `readCalendarEvents`, `toCalendarEventsInput` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-event-calendar-events/hooks/use-calendar-loader/calendar-events.utilities.ts:23` |
| `toQueriedGrouping` | 2 | `isMetricLayout`, `toEventGroupingInput` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-event-calendar-events/hooks/use-calendar-loader/calendar-reads.utilities.ts:305` |
| `readCached(…)` | 2 | `findFacets`, `toDays` | `projects/caelundas/caelundas-web/src/components/layouts/calendar-loader.utilities.ts:136` |
| `week` | 2 | `formatShortDay`, `addCalendarDays` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/event-menu.constants.ts:36` |
| `useCallback(…)` | 2 | `filter(…)`, `askAgain` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-actions/hooks/use-group-level-failure/use-group-level-failure.ts:79` |
| `readParentsOf` | 2 | `readOpened`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-actions/use-group-level-actions.ts:179` |
| `useCallback(…)` | 2 | `pruneOpenChildren`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-prune-open-groups/use-prune-open-groups.ts:24` |
| `useMemo(…)` | 2 | `toLoadedGroups`, `toPages` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.ts:45` |
| `useCallback(…)` | 2 | `readGroupBatch`, `setKept(…)` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.ts:85` |
| `useEffect(…)` | 2 | `readOnLevels`, `readOnLeaves` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-paging/use-layout-paging.ts:27` |
| `useEffect(…)` | 2 | `then(…)`, `expandDepth` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/hooks/use-expand-all-answer/use-expand-all-answer.ts:30` |
| `useGroupRegistration` | 2 | `useMemo(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/hooks/use-group-registration/use-group-registration.ts:15` |
| `useColorDerive` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-color-derive/use-color-derive.ts:11` |
| `map(…)` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/components/event-menu-submenu/event-menu-submenu.tsx:96` |
| `nextValue` | 2 | `filter(…)`, `toTexts` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/hooks/use-group-rules/hooks/use-event-query-filter-rules/use-event-query-filter-rules.ts:116` |
| `collectFieldTagIds` | 2 | `findValueIndex`, `addTagsAbove` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-query-menu/use-event-query-menu.ts:90` |
| `listEventTags` | 2 | `collectFieldTagIds`, `toQueryTag` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-query-menu/use-event-query-menu.ts:144` |
| `placeLevels` | 2 | `levelKey`, `lastOfField` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-strip-replace/hooks/use-group-strip-change/use-group-strip-change.ts:108` |
| `listSiblingIds` | 2 | `find(…)`, `listChildTags` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-group-tags/use-event-group-tags.ts:195` |
| `useGroupLevels` | 2 | `useEventGroupTags`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-group-levels/use-group-levels.ts:24` |
| `describe` | 2 | `countTag`, `select` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-query-group/use-event-query-group.ts:94` |
| `useCallback(…)` | 2 | `filter(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-options/use-metric-options.ts:54` |
| `useSortParts` | 2 | `useFacetMenu`, `useGroupStripItems` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/hooks/use-sort-parts/use-sort-parts.ts:11` |
| `parseSortToken` | 2 | `parseMetrics`, `find(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:211` |
| `replaceSortAt` | 2 | `parseSortToken`, `toSortToken` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:256` |
| `useUngroupedRows` | 2 | `useEventLabel`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layout-timeline/hooks/use-layout-timeline-rows/hooks/use-row-layout/hooks/use-ungrouped-rows/use-ungrouped-rows.ts:20` |
| `useCallback(…)` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layout-timeline/hooks/use-layout-timeline-tree/hooks/use-tree-panel-fit/hooks/use-tree-width/use-tree-width.ts:67` |
| `useLayoutTimelineTree` | 2 | `useGanttGroups`, `useTreePanelFit` | `projects/caelundas/caelundas-web/src/components/layout-timeline/hooks/use-layout-timeline-tree/use-layout-timeline-tree.ts:16` |
| `EventRow` | 2 | `useEventFormat`, `useEventLabel` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-row/event-row.tsx:34` |
| `useVirtualWindow` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/virtual-list/hooks/use-virtual-window/use-virtual-window.ts:14` |
| `VirtualList` | 2 | `useVirtualList`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/virtual-list/virtual-list.tsx:41` |
| `useViewportReaders` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layout-timeline/hooks/use-layout-timeline/hooks/use-layout-timeline-window/hooks/use-visible-rows/hooks/use-viewport-readers/use-viewport-readers.ts:11` |
| `useVisibleRows` | 2 | `useViewportReaders`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layout-timeline/hooks/use-layout-timeline/hooks/use-layout-timeline-window/hooks/use-visible-rows/use-visible-rows.ts:15` |
| `anonymous` | 2 | `measure`, `clip` | `projects/caelundas/caelundas-web/src/components/layouts/components/calendar-toolbar/hooks/use-toolbar-sticky/use-toolbar-sticky.ts:50` |
| `createTagTree` | 2 | `indexFieldTags`, `orderPlaces` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-keys.utilities.ts:22` |
| `indexFieldTags` | 2 | `recordTagPlace`, `linkTagChild` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-keys.utilities.ts:204` |
| `readChildrenKeys` | 2 | `closeEventTags`, `sortTagKeys` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-keys.utilities.ts:349` |
| `readSingleTagKey` | 2 | `readChildrenKeys`, `closeEventTags` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-keys.utilities.ts:415` |
| `nameKeyless` | 2 | `find(…)`, `find(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.utilities.ts:40` |
| `collectKeyed` | 2 | `addKeyed`, `addScopedKeyed` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.utilities.ts:180` |
| `selectNodePath` | 2 | `findParentNodePath`, `findDepthNodePath` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.utilities.ts:400` |
| `toKeyedNode` | 2 | `colorEvents`, `pathKeyed` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.utilities.ts:466` |
| `listDayEvents` | 2 | `map(…)`, `isOnDay` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/calendar-month-grid.utilities.ts:149` |
| `useAllDayGroups` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/hooks/use-all-day/hooks/use-all-day-groups/use-all-day-groups.ts:15` |
| `EventGroupCalendarCard` | 2 | `useOpenGroups`, `usePill` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-group-calendar/components/event-group-calendar-card/event-group-calendar-card.tsx:42` |
| `useBlockSpans` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-group-block/hooks/use-block-spans/use-block-spans.ts:19` |
| `EventGroupCalendarBlock` | 2 | `toKeyedGroups`, `toBlockPlace` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-group-calendar/components/event-group-calendar-block/event-group-calendar-block.tsx:49` |
| `CalendarOpenGroups` | 2 | `isOpenAt`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-open-groups/calendar-open-groups.tsx:47` |
| `useLayoutCalendarFittingCount` | 2 | `useAllDay`, `useLayoutEffect(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/components/calendar-all-day-icons/hooks/use-layout-calendar-fitting-count/use-layout-calendar-fitting-count.ts:17` |
| `useTimeLabel` | 2 | `useCallback(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/time-label/hooks/use-time-label/use-time-label.ts:16` |
| `CalendarMonthCell` | 2 | `useEventFormat`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/components/calendar-month-cell/calendar-month-cell.tsx:48` |
| `useMonth` | 2 | `useMonthFiles`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-month/use-month.ts:19` |
| `useMemo(…)` | 2 | `toBandedGroups`, `toKeyedGroups` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/calendar-month-grid.tsx:92` |
| `useMemo(…)` | 2 | `toKeyedGroups`, `toPlace` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/calendar-all-day.tsx:60` |
| `useTableCellText` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-table/hooks/use-table-cell-text/use-table-cell-text.ts:17` |
| `useTableColumns` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-table/hooks/use-table-columns/use-table-columns.ts:15` |
| `useCalendarLoader` | 2 | `useEventLabel`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-event-calendar-events/hooks/use-calendar-loader/use-calendar-loader.ts:16` |
| `useEventCalendarEvents` | 2 | `useCalendarLoader`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-event-calendar-events/use-event-calendar-events.ts:17` |
| `useCallback(…)` | 2 | `toSorted(…)`, `toSorted(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-cluster-events/use-cluster-events.ts:79` |
| `listGroups` | 2 | `readLevelGroupKeys`, `formatTimeKey` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-layout-calendar-clusters/hooks/use-cluster-input/use-cluster-input.ts:78` |
| `useCallback(…)` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-tree/use-metric-tree.ts:36` |
| `useCallback(…)` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-tree/use-metric-tree.ts:76` |
| `toMetricGroups` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-layout-metric-groups/use-layout-metric-groups.utilities.ts:12` |
| `useMemo(…)` | 2 | `toMetricGroups`, `toMetricSort` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-layout-metric-groups/use-layout-metric-groups.ts:35` |
| `useChartColors` | 2 | `useColorDerive`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-charts/hooks/use-chart-colors/use-chart-colors.ts:15` |
| `useCallback(…)` | 2 | `seedPending`, `queueColored` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-charts/hooks/use-chart-colors/use-chart-colors.ts:22` |
| `useCallback(…)` | 2 | `map(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-charts/hooks/use-chart-state/use-chart-state.ts:38` |
| `ChartBarTooltip` | 2 | `useCharts`, `find(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/chart-plot/components/chart-bar-tooltip/chart-bar-tooltip.tsx:28` |
| `TotalsChange` | 2 | `useMetricCompact`, `useMetricValues` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/components/totals-change/totals-change.tsx:28` |
| `useLayoutDatabaseTotals` | 2 | `useTotals`, `useMetricCatalog` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/hooks/use-layout-database-totals/use-layout-database-totals.ts:14` |
| `TableNameCell` | 2 | `useEventLabel`, `useNameTint` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/components/event-database/components/table-name-cell/table-name-cell.tsx:25` |
| `map(…)` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/components/table-body-rows/table-body-rows.tsx:98` |
| `TableHeaderCell` | 2 | `useTable`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/components/table-head-strip/components/table-header-cell/table-header-cell.tsx:43` |
| `useStickyShapes` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-layout-database-table/hooks/use-table-sticky/hooks/use-sticky-shapes/use-sticky-shapes.ts:16` |
| `useTableColumns` | 2 | `useTable`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-table-columns/use-table-columns.ts:19` |
| `useMemo(…)` | 2 | `toFlatRows`, `toLevelRows` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-table-rows/use-table-rows.ts:39` |
| `usePaintNode` | 2 | `useColorDerive`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/hooks/use-paint-node/use-paint-node.ts:17` |
| `useCallback(…)` | 2 | `find(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/use-color-schemes.ts:39` |
| `toDateSearch` | 2 | `isMetricLayout`, `fitScale` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:48` |
| `listPeriodCells` | 2 | `getPeriod`, `describeCell` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:311` |
| `useEffect(…)` | 2 | `then(…)`, `then(…)` | `projects/caelundas/caelundas-web/src/components/metric-catalog-provider/metric-catalog-provider.tsx:61` |
| `readFollowing` | 2 | `getCalendarReloadKey`, `readUntilCurrent` | `projects/caelundas/caelundas-web/src/components/query-bar/calendar-follow.utilities.ts:40` |
| `readUntilCurrent` | 2 | `settleRead`, `findLaterLink` | `projects/caelundas/caelundas-web/src/components/query-bar/calendar-follow.utilities.ts:111` |
| `useFilterQuery` | 2 | `useEventQueryFilterRules`, `useEventFilterTree` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-query/use-filter-query.ts:29` |
| `syncGrouping` | 2 | `listOwnedValues`, `syncLevel` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-query/use-filter-query.ts:173` |
| `search` | 2 | `toGroupSearch`, `mergeDormantGroups` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/use-group-query.ts:58` |
| `useDateFiltering` | 2 | `useCalendarDays`, `useLayoutQuery` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-date-filtering/use-date-filtering.ts:12` |
| `useLayout` | 2 | `useLayoutQuery`, `useCalendarDatePicker` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout/use-layout.ts:14` |
| `useSelectQuery` | 2 | `useSelectStripScope`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-query/use-select-query.ts:25` |
| `toColumnsSearch` | 2 | `toUrlSorts`, `toSortLevels` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-query/use-select-query.ts:71` |
| `cleanFilter` | 2 | `keepNodes`, `isSame` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/hooks/use-unoffered-tags/use-unoffered-tags.ts:67` |
| `cleanGrouping` | 2 | `keepLevel`, `isSame` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/hooks/use-unoffered-tags/use-unoffered-tags.ts:83` |
| `cleanSorts` | 2 | `isUnofferedSort`, `isSame` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/hooks/use-unoffered-tags/use-unoffered-tags.ts:103` |
| `keepNodes` | 2 | `isSame`, `keepRule` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/hooks/use-unoffered-tags/use-unoffered-tags.ts:206` |
| `isZodiacWhole` | 2 | `filter(…)`, `every(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:67` |
| `useSkyfieldSettings` | 2 | `useSkyfieldOverrides`, `useSkyfieldParameters` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-settings/use-skyfield-settings.ts:15` |
| `onValueChange` | 2 | `findToggled`, `toggle` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/use-display-strip.ts:113` |
| `findToggled` | 2 | `find(…)`, `find(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/use-display-strip.ts:151` |
| `useQueryFacetEllipsis` | 2 | `filter(…)`, `toOption` | `projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/components/query-facet/components/query-facet-ellipsis/hooks/use-query-facet-ellipsis/use-query-facet-ellipsis.ts:25` |
| `QueryFacetEllipsis` | 2 | `useQueryFacetEllipsis`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/components/query-facet/components/query-facet-ellipsis/query-facet-ellipsis.tsx:32` |
| `QueryStripFacet` | 2 | `useQueryStripFacet`, `createPanel(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/components/query-strip-facet/query-strip-facet.tsx:40` |
| `useLayoutEffect(…)` | 2 | `getBoxElement`, `update` | `projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/hooks/use-strip-lines/use-strip-lines.ts:28` |
| `QueryStrip` | 2 | `useStripLines`, `useQueryStrip` | `projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/query-strip.tsx:49` |
| `QueryStripView` | 2 | `toOpenChange`, `toMenu` | `projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/query-strip-view.tsx:43` |
| `keepRules` | 2 | `some(…)`, `some(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-cascader/use-filter-cascader.ts:137` |
| `toPickedRules` | 2 | `map(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-cascader/use-filter-cascader.ts:357` |
| `canMoveRule` | 2 | `listMovableSlots`, `findIndex(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:49` |
| `getArity` | 2 | `find(…)`, `listOperators` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:63` |
| `moveRule` | 2 | `listMovableSlots`, `findIndex(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:121` |
| `removeRule` | 2 | `rewrite(…)`, `rewrite` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:148` |
| `setOperator` | 2 | `rewrite(…)`, `rewrite` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:187` |
| `setValue` | 2 | `rewrite(…)`, `rewrite` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:210` |
| `useFilterDateRange` | 2 | `useFilterRules`, `useEventFilterTree` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/hooks/use-filter-date-range/use-filter-date-range.ts:22` |
| `useFilterFieldFacet` | 2 | `useGroupLevels`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/hooks/use-filter-field-facet/use-filter-field-facet.ts:21` |
| `toOperationSegment` | 2 | `createOperatorItems`, `find(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:247` |
| `handleApply` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/hooks/use-filter-value-editor/use-filter-value-editor.ts:31` |
| `FilterValueEditor` | 2 | `useFilterValueEditor`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/filter-value-editor.tsx:45` |
| `useFacetTree` | 2 | `useMemo(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/use-facet-tree.ts:46` |
| `spliceRun` | 2 | `withJoined`, `withoutAllMoved` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-strip-replace/use-group-strip-replace.ts:115` |
| `readGrouping` | 2 | `getDefaultGrouping`, `resolveEventGrouping` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/use-group-strip.ts:84` |
| `toGroupNode` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-strip/use-layout-strip.ts:126` |
| `useSelectParts` | 2 | `useFacetMenu`, `useGroupStripItems` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/hooks/use-select-parts/use-select-parts.ts:14` |
| `onRemove` | 2 | `toColumnIds`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:83` |
| `toColumnIds` | 2 | `filter(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:163` |
| `SelectStrip` | 2 | `useSelectStrip`, `isMetricLayout` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/select-strip.tsx:25` |
| `getSortFacetIcon` | 2 | `getSortIcon`, `findSortMetric` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-facets/hooks/use-sort-labels/use-sort-labels.ts:61` |
| `getSortIcon` | 2 | `find(…)`, `find(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-facets/hooks/use-sort-labels/use-sort-labels.ts:80` |
| `labelSort` | 2 | `labelKey`, `find(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-facets/hooks/use-sort-labels/use-sort-labels.ts:123` |
| `labelSortFacet` | 2 | `labelSort`, `findSortMetric` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-facets/hooks/use-sort-labels/use-sort-labels.ts:151` |
| `read` | 2 | `loadCalendar`, `validateCalendarSearch` | `projects/caelundas/caelundas-web/src/routes/index.tsx:102` |
| `useSkyfieldOverrides` | 1 | `useConstellationName` | `projects/caelundas/caelundas-web/src/components/skyfield-backdrop/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:23` |
| `clampNumber` | 1 | `isFiniteNumber` | `projects/caelundas/caelundas-web/src/components/skyfield-backdrop/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:108` |
| `normalizeHexadecimalColor` | 1 | `from(…)` | `projects/caelundas/caelundas-web/src/components/skyfield-backdrop/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:136` |
| `readStrokes` | 1 | `readStroke` | `projects/caelundas/caelundas-web/src/components/skyfield-backdrop/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:217` |
| `useSkyfieldOpacity` | 1 | `useSkyfieldOverrides` | `projects/caelundas/caelundas-web/src/components/skyfield-backdrop/hooks/use-skyfield-opacity/use-skyfield-opacity.ts:10` |
| `flushPendingBatch` | 1 | `parseBatchResponse` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/use-open-group-loader.utilities.ts:150` |
| `mapBatchEntries` | 1 | `mapBatchResult` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/use-open-group-loader.utilities.ts:298` |
| `mapBatchResult` | 1 | `mapBatchEventPage` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/use-open-group-loader.utilities.ts:340` |
| `findFacets` | 1 | `queryApi` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/events-api.utilities.ts:103` |
| `toRuleInput` | 1 | `toRuleValues` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/events-api.utilities.ts:315` |
| `useWindowSize` | 1 | `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/skyfield-backdrop/hooks/use-skyfield/hooks/use-window-size/use-window-size.ts:12` |
| `useEffect(…)` | 1 | `measure` | `projects/caelundas/caelundas-web/src/components/skyfield-backdrop/hooks/use-skyfield/hooks/use-window-size/use-window-size.ts:21` |
| `select` | 1 | `toSkyfieldDrawing` | `projects/caelundas/caelundas-web/src/components/skyfield-backdrop/hooks/use-skyfield/use-skyfield.ts:49` |
| `useMemo(…)` | 1 | `toSkyfieldInput` | `projects/caelundas/caelundas-web/src/components/skyfield-backdrop/hooks/use-skyfield/use-skyfield.ts:66` |
| `useEffect(…)` | 1 | `isFieldOfViewCut` | `projects/caelundas/caelundas-web/src/components/skyfield-backdrop/hooks/use-skyfield/use-skyfield.ts:100` |
| `findUnknownConstellationNames` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/skyfield-backdrop/hooks/use-skyfield/use-skyfield.ts:156` |
| `useOutsideDataset` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layout-empty/hooks/use-outside-dataset/use-outside-dataset.ts:10` |
| `OutsideDataset` | 1 | `useOutsideDataset` | `projects/caelundas/caelundas-web/src/components/layout-empty/outside-dataset.tsx:33` |
| `listReadGroups` | 1 | `readOpenEntry` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-open-query/open-places.utilities.ts:106` |
| `pruneOpenChildren` | 1 | `parentOfGroupId` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-open-query/open-groups.utilities.ts:62` |
| `useOpenQuery` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-open-query/use-open-query.ts:14` |
| `useCallback(…)` | 1 | `keepOpenGroups` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-open-query/use-open-query.ts:27` |
| `useCallback(…)` | 1 | `findPlaces` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:26` |
| `useCallback(…)` | 1 | `clearPlaces` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:86` |
| `useCallback(…)` | 1 | `setPlaces` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-group-opening/use-group-opening.ts:81` |
| `useWidthReload` | 1 | `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/hooks/use-width-reload/use-width-reload.ts:14` |
| `parseLayoutName` | 1 | `toLowerText` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities.ts:40` |
| `parseTimelineScale` | 1 | `toLowerText` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities.ts:47` |
| `useCallback(…)` | 1 | `readWideViewport` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/use-wide-viewport.ts:23` |
| `map(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-calendar-skeleton/layout-calendar-skeleton.constants.ts:30` |
| `map(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-calendar-skeleton/layout-calendar-skeleton.tsx:54` |
| `useListKeys` | 1 | `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:10` |
| `useMemo(…)` | 1 | `from(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:15` |
| `useSkeletonWidth` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-skeleton-width/use-skeleton-width.ts:10` |
| `getMonthGrid` | 1 | `addCalendarDays` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-calendar-days/calendar-days.utilities.ts:96` |
| `parseCalendarDate` | 1 | `anchorDay` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-calendar-days/calendar-days.utilities.ts:154` |
| `parseMetrics` | 1 | `toMetricSlug` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/layout-database-metrics.utilities.ts:11` |
| `flatMap(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-groups.constants.ts:156` |
| `QueryMenuOptionButtonGroup` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-option-button-group/query-menu-option-button-group.tsx:25` |
| `onChange` | 1 | `toStep` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-option-input/components/query-option-slider/hooks/use-query-menu-slider/use-query-menu-slider.ts:27` |
| `QueryOptionSlider` | 1 | `useQueryMenuSlider` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-option-input/components/query-option-slider/query-option-slider.tsx:22` |
| `StateBox` | 1 | `useStateBox` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-list/components/query-option/components/state-box/state-box.tsx:28` |
| `countPicked` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-node-menu/use-node-menu.ts:41` |
| `toNodeStates` | 1 | `toNodeState` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-node-menu/use-node-menu.ts:120` |
| `QueryOptionEllipsisButton` | 1 | `useNodeMenu` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-list/components/query-option/components/query-option-ellipsis/components/query-option-ellipsis-button/query-option-ellipsis-button.tsx:32` |
| `QueryOptionEllipsisMenu` | 1 | `useNodeMenu` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-list/components/query-option/components/query-option-ellipsis/components/query-option-ellipsis-menu/query-option-ellipsis-menu.tsx:20` |
| `handleClick` | 1 | `setOpen(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-list/components/query-option/components/query-option-ellipsis/query-option-ellipsis.tsx:53` |
| `anonymous` | 1 | `pressRow(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-list/query-menu-list.tsx:88` |
| `findAncestorValues` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-menu-items/use-query-menu-items.ts:33` |
| `keepHiddenValues` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-menu-items/use-query-menu-items.ts:80` |
| `listDrawnRows` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-keys/use-query-menu-keys.ts:52` |
| `listValues` | 1 | `uniqueByTag` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-parent/use-query-menu-parent.ts:84` |
| `toggleParentBox` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-parent/use-query-menu-parent.ts:114` |
| `listBranchTargets` | 1 | `listPostOrder` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:125` |
| `listPostOrder` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:155` |
| `handleValueChange` | 1 | `keepPicks` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:44` |
| `keepParentPicks` | 1 | `keepPicks` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:60` |
| `toPickModel` | 1 | `buildPickModel` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:66` |
| `buildPickModel` | 1 | `createTagPickModel` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:89` |
| `keepPicks` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:151` |
| `map(…)` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:70` |
| `listTreeRows` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:108` |
| `toggleOpen` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:163` |
| `createTreeModel` | 1 | `buildTreeModel` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:40` |
| `readKey` | 1 | `pickKeyAction` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:44` |
| `isPick` | 1 | `canPick` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:84` |
| `modelOf` | 1 | `toRowModel` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:113` |
| `pressRow` | 1 | `pickRow` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:114` |
| `listLeafValues` | 1 | `flatMap(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:145` |
| `flatMap(…)` | 1 | `listLeafValues` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:150` |
| `pickRow` | 1 | `toggleValue` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:182` |
| `toControl` | 1 | `toPickedState` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:234` |
| `toggleValue` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:275` |
| `toggleBranch` | 1 | `setOpen(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/query-menu-tree.tsx:74` |
| `setOpen(…)` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/query-menu-tree.tsx:95` |
| `pressRow(…)` | 1 | `toggleBranch` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/query-menu-tree.tsx:118` |
| `transform(…)` | 1 | `toMetricSlug` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:123` |
| `forgiving` | 1 | `transform(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:174` |
| `forgiving(…)` | 1 | `normalizeEventFilter` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:227` |
| `forgiving(…)` | 1 | `flatMap(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:234` |
| `forgiving(…)` | 1 | `capOpenGroups` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:245` |
| `preprocess(…)` | 1 | `withOldSkyKeys` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:306` |
| `toUrlSorts` | 1 | `toUrlSort` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:387` |
| `toMetricInputQuery` | 1 | `toGroupLevelsQuery` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-queries.utilities.ts:59` |
| `week` | 1 | `formatCalendarDay` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.constants.ts:30` |
| `expandDepth` | 1 | `countLevels` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.utilities.ts:38` |
| `keepEvents` | 1 | `mergeEvents` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.utilities.ts:73` |
| `keepPages` | 1 | `mergePages` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.utilities.ts:89` |
| `startKept` | 1 | `emptyStore` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.utilities.ts:148` |
| `toLoadedGroups` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.utilities.ts:248` |
| `map(…)` | 1 | `toLoadedGroup` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.utilities.ts:258` |
| `toLoadedGroup` | 1 | `toLoadedGroups` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.utilities.ts:463` |
| `listMissing` | 1 | `findMissing` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/calendar-group-reads.utilities.ts:196` |
| `isComparing` | 1 | `isComparable` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-layouts.utilities.ts:32` |
| `mergeDormantGroups` | 1 | `isOfferedGroup` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-layouts.utilities.ts:59` |
| `pickOfferedGroups` | 1 | `isOfferedGroup` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-layouts.utilities.ts:89` |
| `askMetricCatalog` | 1 | `queryApi` | `projects/caelundas/caelundas-web/src/components/metric-catalog-provider/hooks/use-catalog-status/use-catalog-status.utilities.ts:18` |
| `readCached` | 1 | `catch(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-event-calendar-events/hooks/use-calendar-loader/calendar-cache.utilities.ts:9` |
| `useIconName` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/tag-icon/hooks/use-icon-name/use-icon-name.ts:10` |
| `TagIcon` | 1 | `useIconName` | `projects/caelundas/caelundas-web/src/components/query-bar/components/tag-icon/tag-icon.tsx:22` |
| `useCallback(…)` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-glyphs/hooks/use-event-icons/use-event-icons.ts:53` |
| `getDefaultGrouping` | 1 | `readOptionDepth` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:180` |
| `resolveColumns` | 1 | `findColumn` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-table/hooks/use-table-columns/use-table-columns.utilities.ts:50` |
| `toSpanningFilter` | 1 | `toDayRule` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-event-calendar-events/hooks/use-calendar-loader/calendar-events.utilities.ts:56` |
| `isGroupedLayout` | 1 | `isMetricLayout` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-event-calendar-events/hooks/use-calendar-loader/calendar-reads.utilities.ts:215` |
| `listPreviewKeys` | 1 | `collectFacetPreviewKeys` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-event-calendar-events/hooks/use-calendar-loader/calendar-reads.utilities.ts:232` |
| `toQueriedSort` | 1 | `toSortLevels` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-event-calendar-events/hooks/use-calendar-loader/calendar-reads.utilities.ts:326` |
| `day` | 1 | `formatShortDay` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/event-menu.constants.ts:26` |
| `useCallback(…)` | 1 | `toError` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-actions/hooks/use-group-level-failure/use-group-level-failure.ts:33` |
| `useCallback(…)` | 1 | `setFailure(…)` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-actions/hooks/use-group-level-failure/use-group-level-failure.ts:50` |
| `useCallback(…)` | 1 | `readParentsOf` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-actions/use-group-level-actions.ts:37` |
| `useCallback(…)` | 1 | `readOpenOf` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-actions/use-group-level-actions.ts:46` |
| `useCallback(…)` | 1 | `toParents` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-actions/use-group-level-actions.ts:58` |
| `useState(…)` | 1 | `startKept` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/use-group-level-store.ts:23` |
| `useOpenGroupLoader` | 1 | `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/use-open-group-loader.ts:22` |
| `filter(…)` | 1 | `claim` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/use-open-group-loader.ts:69` |
| `filter(…)` | 1 | `claim` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/use-open-group-loader.ts:70` |
| `usePruneOpenGroups` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/hooks/use-prune-open-groups/use-prune-open-groups.ts:14` |
| `setKept(…)` | 1 | `keepPages` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.ts:67` |
| `setKept(…)` | 1 | `keepEvents` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.ts:101` |
| `setKept(…)` | 1 | `keepBatch` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.ts:132` |
| `useMemo(…)` | 1 | `listReadGroups` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open.ts:36` |
| `useCallback(…)` | 1 | `readOpenEntry` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open.ts:49` |
| `useLayoutPaging` | 1 | `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-paging/use-layout-paging.ts:15` |
| `useExpandAllAnswer` | 1 | `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/hooks/use-expand-all-answer/use-expand-all-answer.ts:16` |
| `then(…)` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/hooks/use-expand-all-answer/use-expand-all-answer.ts:43` |
| `useMemo(…)` | 1 | `listLoadedGroups` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/hooks/use-group-registration/use-group-registration.ts:25` |
| `TimelineNavigation` | 1 | `useLayoutEffect(…)` | `projects/caelundas/caelundas-web/src/components/layout-timeline/components/timeline-navigation/timeline-navigation.tsx:24` |
| `useNameTint` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-name-tint/use-name-tint.ts:13` |
| `useEventLabel` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layout-timeline/hooks/use-event-label/use-event-label.ts:17` |
| `useCallback(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-event-format/use-event-format.ts:55` |
| `usePill` | 1 | `useNameTint` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-pill/use-pill.ts:20` |
| `useMenuClick` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-menu-click/use-menu-click.ts:11` |
| `useEventTagChanges` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/components/event-menu-submenu/hooks/use-event-menu-submenu/hooks/use-event-tag-changes/use-event-tag-changes.ts:11` |
| `anonymous` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/components/event-menu-submenu/event-menu-submenu.tsx:105` |
| `createRuleId` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/hooks/use-group-rules/hooks/use-event-query-filter-rules/use-event-query-filter-rules.ts:32` |
| `findTarget` | 1 | `findRule` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/hooks/use-group-rules/hooks/use-event-query-filter-rules/use-event-query-filter-rules.ts:69` |
| `useEventQueryMenu` | 1 | `useCalendarDays` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-query-menu/use-event-query-menu.ts:22` |
| `toQueryTag` | 1 | `some(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-query-menu/use-event-query-menu.ts:194` |
| `useEventQueryTags` | 1 | `useEventQueryMenu` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-query-tags/use-event-query-tags.ts:12` |
| `listTimingPicks` | 1 | `range` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-query-filter/hooks/use-timing-picks/use-timing-picks.ts:32` |
| `describe` | 1 | `toTagPick` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-query-filter/use-event-query-filter.ts:62` |
| `isTagFilterable` | 1 | `every(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-query-filter/use-event-query-filter.ts:108` |
| `useGroupStripChange` | 1 | `useEventGroupFields` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-strip-replace/hooks/use-group-strip-change/use-group-strip-change.ts:14` |
| `every(…)` | 1 | `levelKey` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-strip-replace/hooks/use-group-strip-change/use-group-strip-change.ts:38` |
| `wantLevels` | 1 | `pickTags` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-strip-replace/hooks/use-group-strip-change/use-group-strip-change.ts:151` |
| `listChildTags` | 1 | `listParentRows` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-group-tags/use-event-group-tags.ts:113` |
| `getGroupHint` | 1 | `hasGroupRows` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-group-levels/use-group-levels.ts:115` |
| `hasGroupRows` | 1 | `isMetricLayout` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-group-levels/use-group-levels.ts:122` |
| `anonymous` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-query-group/use-event-query-group.ts:75` |
| `countTag` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-query-group/use-event-query-group.ts:136` |
| `isSortOfColumn` | 1 | `some(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-query/hooks/use-select-strip-scope/use-select-strip-scope.ts:69` |
| `some(…)` | 1 | `some(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-query/hooks/use-select-strip-scope/use-select-strip-scope.ts:85` |
| `restrictGroupFields` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-query/hooks/use-select-strip-scope/use-select-strip-scope.ts:93` |
| `moveListItem` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-menu/use-facet-menu.ts:32` |
| `isPickedRow` | 1 | `isOfferedRow` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-group-strip-items/use-group-strip-items.ts:46` |
| `toTaggedIds` | 1 | `toTagId` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-group-strip-items/use-group-strip-items.ts:81` |
| `useCallback(…)` | 1 | `toSortItems` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:43` |
| `useCallback(…)` | 1 | `toSortFacetActions` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:73` |
| `flipSortAt` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:163` |
| `anonymous` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:320` |
| `onReverse` | 1 | `flipSortAt` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:327` |
| `filter(…)` | 1 | `toSortToken` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:370` |
| `map(…)` | 1 | `toSortToken` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:371` |
| `toSortValue` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:401` |
| `map(…)` | 1 | `toSortToken` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:402` |
| `useCallback(…)` | 1 | `listTimingChoices` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-query-sort/use-event-query-sort.ts:41` |
| `listTimingChoices` | 1 | `describeTiming` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-menu/hooks/use-event-query-sort/use-event-query-sort.ts:123` |
| `EventPill` | 1 | `useEventLabel` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-calendar/components/event-pill/event-pill.tsx:31` |
| `useLevelIcons` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layout-groups-provider/hooks/use-level-icons/use-level-icons.ts:12` |
| `EventGroupTimeline` | 1 | `useEventGroupTimeline` | `projects/caelundas/caelundas-web/src/components/layout-timeline/components/event-group-timeline/event-group-timeline.tsx:46` |
| `useViewportSize` | 1 | `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/virtual-list/hooks/use-virtual-list/hooks/use-viewport-size/use-viewport-size.ts:15` |
| `useEffect(…)` | 1 | `anonymous` | `projects/caelundas/caelundas-web/src/components/layouts/components/virtual-list/hooks/use-virtual-list/hooks/use-viewport-size/use-viewport-size.ts:29` |
| `useMemo(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/virtual-list/hooks/use-virtual-list/use-virtual-list.ts:28` |
| `useCallback(…)` | 1 | `setAnswered(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/virtual-list/hooks/use-virtual-list/use-virtual-list.ts:49` |
| `useEventRowHeight` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layout-timeline/components/event-cluster-dialog/hooks/use-event-row-height/use-event-row-height.ts:21` |
| `EventClusterDialog` | 1 | `useClusterRows` | `projects/caelundas/caelundas-web/src/components/layout-timeline/components/event-cluster-dialog/event-cluster-dialog.tsx:42` |
| `useCallback(…)` | 1 | `toSorted(…)` | `projects/caelundas/caelundas-web/src/components/layout-timeline/hooks/use-layout-timeline/hooks/use-layout-timeline-clusters/hooks/use-bar-clustering/use-bar-clustering.ts:37` |
| `useLayoutTimelineClusters` | 1 | `useBarClustering` | `projects/caelundas/caelundas-web/src/components/layout-timeline/hooks/use-layout-timeline/hooks/use-layout-timeline-clusters/use-layout-timeline-clusters.ts:13` |
| `useMemo(…)` | 1 | `toSorted(…)` | `projects/caelundas/caelundas-web/src/components/layout-timeline/hooks/use-layout-timeline/hooks/use-layout-timeline-lanes/hooks/use-lane-packing/use-lane-packing.ts:91` |
| `useLayoutTimelineLanes` | 1 | `useLanePacking` | `projects/caelundas/caelundas-web/src/components/layout-timeline/hooks/use-layout-timeline/hooks/use-layout-timeline-lanes/use-layout-timeline-lanes.ts:16` |
| `useLayoutTimelineScale` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layout-timeline/hooks/use-layout-timeline/hooks/use-layout-timeline-scale/use-layout-timeline-scale.ts:13` |
| `useCallback(…)` | 1 | `attach` | `projects/caelundas/caelundas-web/src/components/layout-timeline/hooks/use-layout-timeline/hooks/use-layout-timeline-window/hooks/use-visible-rows/use-visible-rows.ts:28` |
| `useCallback(…)` | 1 | `every(…)` | `projects/caelundas/caelundas-web/src/components/layout-timeline/hooks/use-layout-timeline/hooks/use-layout-timeline-window/hooks/use-window-rows/use-window-rows.ts:67` |
| `useCallback(…)` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/layout-timeline/hooks/use-layout-timeline/hooks/use-layout-timeline-window/hooks/use-window-rows/use-window-rows.ts:84` |
| `useEffect(…)` | 1 | `watchVisibleRows(…)` | `projects/caelundas/caelundas-web/src/components/layout-timeline/hooks/use-layout-timeline/hooks/use-layout-timeline-window/use-layout-timeline-window.ts:46` |
| `watchVisibleRows(…)` | 1 | `setMeasured(…)` | `projects/caelundas/caelundas-web/src/components/layout-timeline/hooks/use-layout-timeline/hooks/use-layout-timeline-window/use-layout-timeline-window.ts:49` |
| `useToolbarSticky` | 1 | `useLayoutEffect(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/calendar-toolbar/hooks/use-toolbar-sticky/use-toolbar-sticky.ts:12` |
| `CalendarToolbar` | 1 | `useToolbarSticky` | `projects/caelundas/caelundas-web/src/components/layouts/components/calendar-toolbar/calendar-toolbar.tsx:25` |
| `formatTimeKey` | 1 | `ownerOfTimeKey` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:21` |
| `readCoveredDays` | 1 | `readCachedDay` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:198` |
| `readCoveredMonths` | 1 | `readCachedDay` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:222` |
| `readCoveredWeeks` | 1 | `readCachedDay` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:246` |
| `readCoveredYears` | 1 | `readCachedDay` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:276` |
| `readEndDayKey` | 1 | `readCachedDay` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:314` |
| `readEndHourKey` | 1 | `readCachedHour` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:323` |
| `readEndMonthKey` | 1 | `readCachedDay` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:332` |
| `readEndWeekdayKey` | 1 | `readCachedDay` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:341` |
| `readEndWeekKey` | 1 | `readCachedDay` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:350` |
| `readEndYearKey` | 1 | `readCachedDay` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:365` |
| `readStartDayKey` | 1 | `readCachedDay` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:372` |
| `readStartHourKey` | 1 | `readCachedHour` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:381` |
| `readStartMonthKey` | 1 | `readCachedDay` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:391` |
| `readStartWeekdayKey` | 1 | `readCachedDay` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:400` |
| `readStartWeekKey` | 1 | `readCachedDay` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:409` |
| `readStartYearKey` | 1 | `readCachedDay` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities.ts:424` |
| `useWeekNumber` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-week-number/use-week-number.ts:16` |
| `useCallback(…)` | 1 | `addCalendarDays` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-week-number/use-week-number.ts:25` |
| `countBanded` | 1 | `isOnDay` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/calendar-month-grid.utilities.ts:102` |
| `isOnDay` | 1 | `formatCalendarDate` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/calendar-month-grid.utilities.ts:135` |
| `useCallback(…)` | 1 | `isOpenAt` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/hooks/use-all-day/hooks/use-all-day-groups/use-all-day-groups.ts:49` |
| `anonymous` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/components/calendar-all-day-control/calendar-all-day-control.tsx:104` |
| `useEventOutline` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-open-groups/hooks/use-event-outline/use-event-outline.ts:11` |
| `EventCalendarList` | 1 | `useEventFormat` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-calendar/components/event-calendar-list/event-calendar-list.tsx:29` |
| `map(…)` | 1 | `isOpenAt` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-group-calendar/components/event-group-calendar-block/components/calendar-block-spans/calendar-block-spans.tsx:74` |
| `useLayoutEffect(…)` | 1 | `measure` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/components/calendar-all-day-icons/hooks/use-layout-calendar-fitting-count/use-layout-calendar-fitting-count.ts:30` |
| `useMemo(…)` | 1 | `toKeyedGroups` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/components/calendar-month-band/calendar-month-band.tsx:70` |
| `useTimeLabelLevels` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/time-label/components/time-label-menu/hooks/use-time-label-levels/use-time-label-levels.ts:16` |
| `useCallback(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/time-label/components/time-label-menu/hooks/use-time-label-levels/use-time-label-levels.ts:21` |
| `TimeLabel` | 1 | `useTimeLabel` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/time-label/time-label.tsx:47` |
| `useMemo(…)` | 1 | `toDayGroups` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/components/calendar-month-cell/calendar-month-cell.tsx:66` |
| `useCallback(…)` | 1 | `toPlace` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-month-bands/use-month-bands.ts:34` |
| `anonymous` | 1 | `setBarModes(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-month-bands/use-month-bands.ts:49` |
| `useCallback(…)` | 1 | `formatCalendarDate` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-month/hooks/use-month-files/use-month-files.ts:104` |
| `map(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/calendar-month-grid.tsx:136` |
| `WeekNavigation` | 1 | `useLayoutEffect(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/week-navigation/week-navigation.tsx:24` |
| `useMemo(…)` | 1 | `createEventGroupFields` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.ts:25` |
| `useCallback(…)` | 1 | `formatCalendarDate` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-week-edges/use-week-edges.ts:56` |
| `useDurationSpan` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-duration-span/use-duration-span.ts:20` |
| `useCallback(…)` | 1 | `addCalendarDays` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-overflow-list/hooks/use-overflow-rows/use-overflow-rows.ts:27` |
| `anonymous` | 1 | `listGroups` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-layout-calendar-clusters/hooks/use-cluster-input/use-cluster-input.ts:58` |
| `useMemo(…)` | 1 | `toBlockPlace` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-layout-calendar-clusters/hooks/use-open-blocks/use-open-blocks.ts:33` |
| `useMemo(…)` | 1 | `isOpenAt` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-layout-calendar-clusters/hooks/use-open-blocks/use-open-blocks.ts:46` |
| `useMemo(…)` | 1 | `createTagTree` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/layout-calendar.tsx:73` |
| `useMemo(…)` | 1 | `toKeyedGroups` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/layout-calendar.tsx:76` |
| `useCallback(…)` | 1 | `addCalendarDays` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:31` |
| `useCallback(…)` | 1 | `addCalendarDays` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:65` |
| `next` | 1 | `apply` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:94` |
| `prev` | 1 | `apply` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:97` |
| `today` | 1 | `apply` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:101` |
| `useCallback(…)` | 1 | `getSortMetric` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-tree/hooks/use-metric-compare/use-metric-compare.ts:45` |
| `usePickedGroup` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-layout-metric-groups/hooks/use-metric-expansion/hooks/use-picked-group/use-picked-group.ts:11` |
| `useMetricGroupRows` | 1 | `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-layout-metric-groups/hooks/use-metric-group-rows/use-metric-group-rows.ts:12` |
| `toMetricSort` | 1 | `findIndex(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-layout-metric-groups/use-layout-metric-groups.utilities.ts:51` |
| `useCallback(…)` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-charts/hooks/use-chart-drawing/use-chart-drawing.ts:77` |
| `useCallback(…)` | 1 | `from(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-charts/hooks/use-chart-drawing/use-chart-drawing.ts:91` |
| `useCallback(…)` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-charts/hooks/use-chart-state/use-chart-state.ts:25` |
| `useCallback(…)` | 1 | `findLast(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/chart-plot/hooks/use-charts-axis/use-charts-axis.ts:30` |
| `useCallback(…)` | 1 | `from(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/chart-plot/hooks/use-charts-axis/use-charts-axis.ts:55` |
| `anonymous` | 1 | `handleClick` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/chart-plot/chart-plot.tsx:138` |
| `anonymous` | 1 | `handleClick` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/chart-plot/chart-plot.tsx:158` |
| `MetricChart` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-charts/components/metric-chart/metric-chart.tsx:37` |
| `TotalsGroupList` | 1 | `useTotals` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/components/event-database-totals/components/totals-group-list/totals-group-list.tsx:40` |
| `LayoutDatabaseMetrics` | 1 | `useMetricCatalog` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/layout-database-metrics.tsx:37` |
| `EventDatabase` | 1 | `useTable` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/components/event-database/event-database.tsx:28` |
| `EventGroupDatabase` | 1 | `useTableGroupRow` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/components/event-group-database/event-group-database.tsx:37` |
| `TableMoreRow` | 1 | `useTableGroupRow` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/components/table-more-row/table-more-row.tsx:23` |
| `useEventIndent` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/components/table-body-rows/hooks/use-event-indent/use-event-indent.ts:13` |
| `useCallback(…)` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/components/table-head-strip/hooks/use-sort-columns/use-sort-columns.ts:53` |
| `useCallback(…)` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/components/table-head-strip/hooks/use-sort-columns/use-sort-columns.ts:70` |
| `anonymous` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/components/table-head-strip/hooks/use-table-column-heads/use-table-column-heads.ts:62` |
| `useCallback(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-layout-database-table/hooks/use-table-sticky/hooks/use-sticky-plan/use-sticky-plan.ts:27` |
| `useCallback(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-layout-database-table/hooks/use-table-sticky/use-table-sticky.ts:24` |
| `useMemo(…)` | 1 | `createEventGroupFields` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-table-columns/use-table-columns.ts:39` |
| `toGroupNode` | 1 | `toNode` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-table/hooks/use-table-rows/use-table-rows.utilities.ts:172` |
| `useTagTree` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/hooks/use-tag-tree/use-tag-tree.ts:12` |
| `colorOf` | 1 | `readGroupKeys` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/hooks/use-paint-values/use-paint-values.ts:102` |
| `readDepth` | 1 | `readData` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/hooks/use-tag-option/use-tag-option.ts:57` |
| `readName` | 1 | `readData` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/hooks/use-tag-option/use-tag-option.ts:71` |
| `useMemo(…)` | 1 | `createEventGroupFields` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/use-group-colorings.ts:29` |
| `useMemo(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/use-group-colorings.ts:33` |
| `useCalendarDatePicker` | 1 | `useCalendarDays` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:37` |
| `countRangeDays` | 1 | `toUtc` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:97` |
| `getMonthSpan` | 1 | `toDay` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:204` |
| `getRangeMode` | 1 | `getPeriod` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:273` |
| `resolveMode` | 1 | `listOfferedModes` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:356` |
| `shiftMonthCursor` | 1 | `getPeriod` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:376` |
| `useToolbarFilters` | 1 | `useCalendarDatePicker` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-toolbar-filters/use-toolbar-filters.ts:13` |
| `useCallback(…)` | 1 | `getLayoutDays` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-toolbar-navigation/use-toolbar-navigation.ts:32` |
| `useCatalogStatus` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/metric-catalog-provider/hooks/use-catalog-status/use-catalog-status.ts:18` |
| `retry` | 1 | `setAttempt(…)` | `projects/caelundas/caelundas-web/src/components/metric-catalog-provider/metric-catalog-provider.tsx:48` |
| `answerReload` | 1 | `getCalendarReloadKey` | `projects/caelundas/caelundas-web/src/components/query-bar/calendar-follow.utilities.ts:16` |
| `countActiveEventFilterRules` | 1 | `toEventFilterInput` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-event-filter-tree/use-event-filter-tree.ts:40` |
| `isSameEventFilter` | 1 | `normalizeEventFilter` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-event-filter-tree/use-event-filter-tree.ts:58` |
| `omitDraftRules` | 1 | `omitDrafts` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-event-filter-tree/use-event-filter-tree.ts:71` |
| `omitDrafts` | 1 | `toEventFilterInput` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-event-filter-tree/use-event-filter-tree.ts:78` |
| `search` | 1 | `toFilterSearch` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-query/use-filter-query.ts:74` |
| `search` | 1 | `toFilterSearch` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-query/use-filter-query.ts:88` |
| `listOwnedValues` | 1 | `readOwnedField` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-query/use-filter-query.ts:136` |
| `syncLevel` | 1 | `isSameValues` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-query/use-filter-query.ts:204` |
| `toFilterSearch` | 1 | `syncGrouping` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-query/use-filter-query.ts:230` |
| `useGroupRules` | 1 | `useEventQueryFilterRules` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/hooks/use-group-rules/use-group-rules.ts:25` |
| `listGroupPicks` | 1 | `isPickingLevel` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/hooks/use-group-rules/use-group-rules.ts:125` |
| `useMemo(…)` | 1 | `createEventGroupFields` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/use-group-query.ts:43` |
| `useMemo(…)` | 1 | `pickOfferedGroups` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/use-group-query.ts:45` |
| `onReset` | 1 | `onChange` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/use-group-query.ts:74` |
| `select` | 1 | `toLayoutValue` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query.ts:21` |
| `onReset` | 1 | `onChange` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query.ts:34` |
| `handleDateChange` | 1 | `toDateChange` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-date-filtering/use-date-filtering.ts:35` |
| `select` | 1 | `toDisplayValue` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-display-query/use-display-query.ts:20` |
| `onReset` | 1 | `onChange` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-display-query/use-display-query.ts:33` |
| `useDisplaying` | 1 | `useDisplayQuery` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-displaying/use-displaying.ts:14` |
| `handleAllDayModeChange` | 1 | `toAllDayChange` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-displaying/use-displaying.ts:26` |
| `handleColorsChange` | 1 | `toColorsChange` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-displaying/use-displaying.ts:29` |
| `handleSymbolsChange` | 1 | `toSymbolsChange` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-displaying/use-displaying.ts:32` |
| `toAllDayChange` | 1 | `toAllDaySearch` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-displaying/use-displaying.ts:43` |
| `handleCompareChange` | 1 | `toCompareChange` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout/use-layout.ts:27` |
| `handleDayOpen` | 1 | `toDayOpenChange` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout/use-layout.ts:31` |
| `handleLayoutChange` | 1 | `toLayoutChange` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout/use-layout.ts:38` |
| `handleScaleChange` | 1 | `toScaleChange` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout/use-layout.ts:44` |
| `useMemo(…)` | 1 | `createEventGroupFields` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-query/use-select-query.ts:39` |
| `search` | 1 | `toColumnsSearch` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-query/use-select-query.ts:50` |
| `onReset` | 1 | `onChange` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-query/use-select-query.ts:56` |
| `useSortQuery` | 1 | `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-query/use-sort-query.ts:16` |
| `useMemo(…)` | 1 | `toSortLevels` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-query/use-sort-query.ts:26` |
| `onChange` | 1 | `toUrlSorts` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-query/use-sort-query.ts:29` |
| `onReset` | 1 | `onChange` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-query/use-sort-query.ts:41` |
| `cleanColumns` | 1 | `isSame` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/hooks/use-unoffered-tags/use-unoffered-tags.ts:45` |
| `keepLevel` | 1 | `keepPicks` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/hooks/use-unoffered-tags/use-unoffered-tags.ts:179` |
| `keepRule` | 1 | `keepPicks` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/hooks/use-unoffered-tags/use-unoffered-tags.ts:252` |
| `useSkyfieldControls` | 1 | `useConstellationName` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:17` |
| `listShown` | 1 | `listShownFigures` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:24` |
| `toggle` | 1 | `toggleFigure` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:29` |
| `toResetChange` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:196` |
| `toSkyParameterChange` | 1 | `isDefault` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:204` |
| `useSkyfieldParameters` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-settings/hooks/use-skyfield-parameters/use-skyfield-parameters.ts:14` |
| `search` | 1 | `omitOldSkyKeys` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-settings/hooks/use-skyfield-parameters/use-skyfield-parameters.ts:25` |
| `omitOldSkyKeys` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-settings/hooks/use-skyfield-parameters/use-skyfield-parameters.ts:42` |
| `onPick` | 1 | `pickLeaf` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/use-display-sky.ts:45` |
| `describeFigures` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/use-display-sky.ts:73` |
| `listTicked` | 1 | `describeFigures` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/use-display-sky.ts:84` |
| `pickLeaf` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/use-display-sky.ts:110` |
| `toFigures` | 1 | `toNode` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/use-display-sky.ts:170` |
| `toOptionInput` | 1 | `toSliderInput` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/use-display-sky.ts:219` |
| `toOptionNode` | 1 | `toNode` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/use-display-sky.ts:244` |
| `QueryFacetButton` | 1 | `useQueryFacet` | `projects/caelundas/caelundas-web/src/components/query-bar/components/query-facet-button/query-facet-button.tsx:44` |
| `useQueryStripFacet` | 1 | `useQueryMenuItems` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-strip-facet/use-query-strip-facet.ts:25` |
| `createFacetMenu` | 1 | `toFacetMenu` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-strip-facet/use-query-strip-facet.ts:32` |
| `createTagsMenu` | 1 | `toTagsMenu` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-strip-facet/use-query-strip-facet.ts:36` |
| `onValueChange` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-strip-facet/use-query-strip-facet.ts:85` |
| `QueryFacet` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/components/query-facet/query-facet.tsx:41` |
| `write` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-strip/use-query-strip.ts:49` |
| `onFold` | 1 | `write` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-strip/use-query-strip.ts:59` |
| `onUnfold` | 1 | `write` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-strip/use-query-strip.ts:62` |
| `QueryFacetFoldedButton` | 1 | `useQueryStrip` | `projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/components/query-facet-folded-button/query-facet-folded-button.tsx:31` |
| `useStripLines` | 1 | `useLayoutEffect(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/hooks/use-strip-lines/use-strip-lines.ts:19` |
| `update` | 1 | `markStripLines` | `projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/hooks/use-strip-lines/use-strip-lines.ts:35` |
| `onValueChange` | 1 | `setOpenKey(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/query-strip-view.tsx:61` |
| `anonymous` | 1 | `setOpenKey(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/query-strip-view.tsx:69` |
| `DisplayStrip` | 1 | `useDisplayStrip` | `projects/caelundas/caelundas-web/src/components/query-bar/components/display-strip/display-strip.tsx:18` |
| `createEventFilterFields` | 1 | `toTagField` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-event-filter-fields/use-event-filter-fields.ts:55` |
| `isNumericFacet` | 1 | `every(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-event-filter-fields/use-event-filter-fields.ts:91` |
| `useCallback(…)` | 1 | `createFilterItems` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-cascader/use-filter-cascader.ts:53` |
| `toDraftRules` | 1 | `some(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-cascader/use-filter-cascader.ts:274` |
| `toPickedValues` | 1 | `toRowValue` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-cascader/use-filter-cascader.ts:386` |
| `listMovableSlots` | 1 | `isRequiredRule` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:80` |
| `rewrite(…)` | 1 | `getArity` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:196` |
| `DatePickerFooter` | 1 | `useCalendarDatePicker` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/components/date-picker-footer/date-picker-footer.tsx:28` |
| `handleDayClick` | 1 | `handleCommit` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:82` |
| `anonymous` | 1 | `handleCommit` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:151` |
| `createFieldMenu` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:61` |
| `onPick` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:75` |
| `filter(…)` | 1 | `isOwnedField` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:95` |
| `createFilterFacets` | 1 | `createRuleFacets` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:143` |
| `createEllipsis` | 1 | `toMove` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:172` |
| `useMemo(…)` | 1 | `withoutWeekday` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-opener/use-filter-opener.ts:31` |
| `useFilterValueEditor` | 1 | `useState(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/hooks/use-filter-value-editor/use-filter-value-editor.ts:15` |
| `useState(…)` | 1 | `readTexts` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/hooks/use-filter-value-editor/use-filter-value-editor.ts:21` |
| `handleChange` | 1 | `setTexts(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/hooks/use-filter-value-editor/use-filter-value-editor.ts:26` |
| `setTexts(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/hooks/use-filter-value-editor/use-filter-value-editor.ts:27` |
| `map(…)` | 1 | `toValue` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/hooks/use-filter-value-editor/use-filter-value-editor.ts:32` |
| `handleKeyDown` | 1 | `handleApply` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/hooks/use-filter-value-editor/use-filter-value-editor.ts:43` |
| `createMenu` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:44` |
| `onValueChange` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:63` |
| `createValueSegment` | 1 | `createSegment` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:112` |
| `findIcon` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:162` |
| `FilterStrip` | 1 | `useFilterStrip` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/filter-strip.tsx:32` |
| `useMemo(…)` | 1 | `createEventGroupFields` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/use-facet-tree.ts:58` |
| `keepOfferedFields` | 1 | `isOfferedGroup` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/use-facet-tree.ts:265` |
| `listFields` | 1 | `isSelected` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/use-facet-tree.ts:288` |
| `toFacets` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-facets/hooks/use-locked-facets/use-locked-facets.ts:37` |
| `onPick` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-facets/use-group-facets.ts:77` |
| `onRemove` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-facets/use-group-facets.ts:223` |
| `findRunNodes` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-strip-runs/use-group-strip-runs.ts:138` |
| `GroupStrip` | 1 | `useGroupStrip` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/group-strip.tsx:29` |
| `map(…)` | 1 | `toGroupNode` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-strip/use-layout-strip.ts:59` |
| `onValueChange` | 1 | `toChange` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-strip/use-layout-strip.ts:61` |
| `map(…)` | 1 | `toLayoutNode` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-strip/use-layout-strip.ts:129` |
| `map(…)` | 1 | `toScaleNode` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/hooks/use-layout-strip/use-layout-strip.ts:130` |
| `LayoutStrip` | 1 | `useLayoutStrip` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strip/layout-strip.tsx:19` |
| `search` | 1 | `toLinkedPage` | `projects/caelundas/caelundas-web/src/components/query-bar/components/page-strip/hooks/use-page-strip/hooks/use-page-query/use-page-query.ts:25` |
| `listPages` | 1 | `getPageRange` | `projects/caelundas/caelundas-web/src/components/query-bar/components/page-strip/hooks/use-page-strip/use-page-strip.ts:117` |
| `PageStrip` | 1 | `usePageStrip` | `projects/caelundas/caelundas-web/src/components/query-bar/components/page-strip/page-strip.tsx:38` |
| `useMemo(…)` | 1 | `createColumnItems` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:42` |
| `pick` | 1 | `toColumnIds` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:56` |
| `anonymous` | 1 | `toColumnIds` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:80` |
| `onPick` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:102` |
| `createColumnItems` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:148` |
| `anonymous` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-metrics/use-select-metrics.ts:70` |
| `onValueChange` | 1 | `toMetricList` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-metrics/use-select-metrics.ts:88` |
| `findSortMetric` | 1 | `parseMetrics` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-facets/hooks/use-sort-labels/use-sort-labels.ts:49` |
| `labelKey` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-facets/hooks/use-sort-labels/use-sort-labels.ts:112` |
| `listSortNames` | 1 | `labelSortFacet` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-facets/hooks/use-sort-labels/use-sort-labels.ts:166` |
| `pathSort` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-facets/hooks/use-sort-labels/use-sort-labels.ts:191` |
| `useSortFacets` | 1 | `useSortLabels` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-facets/use-sort-facets.ts:22` |
| `SortStrip` | 1 | `useSortStrip` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/sort-strip.tsx:24` |
| `toSelectionKey` | 1 | `toEventFilterInput` | `projects/caelundas/caelundas-web/src/components/query-bar/components/view-strip/hooks/use-view-strip/use-view-strip.ts:124` |
| `ViewStrip` | 1 | `useViewStrip` | `projects/caelundas/caelundas-web/src/components/query-bar/components/view-strip/view-strip.tsx:20` |
| `select` | 1 | `parseFoldedStrips` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-fold-query/use-fold-query.ts:20` |
| `search` | 1 | `toFoldSearch` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-fold-query/use-fold-query.ts:31` |
| `onReset` | 1 | `onChange` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-fold-query/use-fold-query.ts:34` |
| `useTagIcons` | 1 | `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/tag-icons-provider/hooks/use-tag-icons/use-tag-icons.ts:11` |
| `TagIconsProvider` | 1 | `useTagIcons` | `projects/caelundas/caelundas-web/src/components/tag-icons-provider/tag-icons-provider.tsx:22` |
| `shouldReload` | 1 | `answerReload` | `projects/caelundas/caelundas-web/src/routes/index.tsx:92` |
| `loader` | 1 | `readFollowing` | `projects/caelundas/caelundas-web/src/routes/index.tsx:98` |
| `useMemo(…)` | 1 | `parseCalendarDate` | `projects/caelundas/caelundas-web/src/routes/index.tsx:137` |
| `useMemo(…)` | 1 | `createEventGroupFields` | `projects/caelundas/caelundas-web/src/routes/index.tsx:139` |
| `anonymous` | 1 | `findPagePlace` | `projects/caelundas/caelundas-web/src/routes/index.tsx:198` |
| `IndexEmptiness` | 1 | `useFilterQuery` | `projects/caelundas/caelundas-web/src/routes/index.tsx:238` |
| `useMemo(…)` | 1 | `createEventGroupFields` | `projects/caelundas/caelundas-web/src/routes/index.tsx:320` |
| `useFilterTagEditor` | 1 | `useTagOption` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-tag-editor/use-filter-tag-editor.ts:14` |
| `describeAlsoUnder` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-tag-editor/use-filter-tag-editor.ts:24` |

</details>
<!-- callidescope:end -->
