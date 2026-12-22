<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/caelundas/caelundas-web`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 2524 |
| Files | 966 |
| Calls traced | 2488 |
| Call stacks | 314 |
| Deepest stack | 6 |
| Stacks through recursion | 1 |
| Unfollowable calls | 873 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 6 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `CalendarFrame`** — depth ≥ 6 · orphan-root

```text
🚀 CalendarFrame(properties: Readonly<CalendarFrameProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-frame/calendar-frame.tsx:24]
   ↳ Mounts the skyfield backdrop behind the active route content.
  └─> useSkyfield(): UseSkyfieldResult [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/use-skyfield.ts:62]
     ↳ Asks the API for the skyfield behind the page as an SVG, keeping the last one until the next arrives.
    └─> useMemo(…)(…): { almanac: SkyfieldAlmanacSnapshot | undefined; baseInput: SkyfieldInput | undefined; } [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/use-skyfield.ts:106]
      └─> scanSkyfieldCalendarEvents(…): SkyfieldAlmanacSnapshot [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/skyfield-almanac.utilities.ts:26]
         ↳ Extracts active celestial bodies, overlays, aspects, eclipses, signs, and wheel divisions from `calendarEvents`.
        └─> initializeScanState(filter?: Readonly<EventFilterQuery>): SkyfieldAlmanacScanState [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/skyfield-almanac.utilities.ts:208]
           ↳ Collects filter hints, creates the mutable scan state, and seeds reference layers.
          └─> collectFilterHints(…): { excluded: string[]; included: string[]; } [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/skyfield-almanac.utilities.ts:110]
             ↳ Separates positive and excluded (`is_none_of`) string tag keys from a filter.
```

**2. `modelOf`** — depth ≥ 6 · orphan-root

```text
🚀 modelOf(row: QueryMenuRow): QueryMenuRowModel [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:117]
  └─> toRowModel(tools: ModelTools, facts: TreeFacts, row: QueryMenuRow): QueryMenuRowModel [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:347]
     ↳ What one row draws beyond its name: its control, its count and its ellipsis.
    └─> toControl(…): QueryMenuRowControl | undefined [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:243]
       ↳ The control at a row's head: a parent's own box, a pick's box or radio, or none.
      └─> toPickedState(…): "checked" | "indeterminate" | "unchecked" [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:322]
         ↳ Checked when the item is picked, indeterminate when only some of the rows beneath a branch are, else unchecked.
        └─> listLeafValues(node: CascaderNode): string[] (cycle) [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:154]
           ↳ The leaves beneath a node, or the node itself when it holds none.
          └─> flatMap(…)(this: undefined, child: CascaderNode<unknown>): string[] (cycle) [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:159]
```

**3. `SkyfieldHoverCard`** — depth ≥ 6 · orphan-root

```text
🚀 SkyfieldHoverCard(properties: Readonly<SkyfieldHoverCardProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/components/skyfield-hover-card/skyfield-hover-card.tsx:43]
   ↳ Renders an event-style floating hover card for an aspect, constellation, star, or celestial body on the skyfield.
  └─> useSkyfieldAspectEvent(…): UseSkyfieldAspectEventResult [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-aspect-event/use-skyfield-aspect-event.ts:33]
     ↳ Resolves a hovered skyfield aspect or eclipse chord to its real `calendarEvents` record.
    └─> useMemo(…)(): CalendarEventRecord | undefined [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-aspect-event/use-skyfield-aspect-event.ts:52]
      └─> matchAspectEvent(…): CalendarEventRecord | undefined [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-aspect-event/use-skyfield-aspect-event.ts:207]
         ↳ Picks the best matching database aspect or eclipse event active at `activeTimeMs`.
        └─> scoreAspectEvent(…): number [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-aspect-event/use-skyfield-aspect-event.ts:288]
           ↳ Evaluates whether a candidate event matches the hovered bodies and aspect/eclipse, returning its score.
          └─> inspectEventTags(…): { bodies: Set<string>; matchesTarget: boolean; } [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-aspect-event/use-skyfield-aspect-event.ts:169]
             ↳ Collects body slugs and whether the hovered aspect/compound/eclipse tag is present.
```

<details>
<summary>311 more call stacks</summary>

**4. `LayoutSkyfield`** — depth ≥ 6 · orphan-root

```text
🚀 LayoutSkyfield(properties: Readonly<LayoutSkyfieldProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/layout-skyfield.tsx:43]
   ↳ Renders the full-viewport interactive skyfield surface and drives range playback.
  └─> useSkyfieldExplorer(): UseSkyfieldExplorerResult [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/use-skyfield-explorer.ts:46]
     ↳ Handles pointer drag panning, wheel scrolling, pinch/wheel zooming, and hover inspection in the Skyfield layout.
    └─> useSkyfieldHover(parameters: Readonly<UseSkyfieldHoverParameters>): UseSkyfieldHoverResult [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hover/use-skyfield-hover.ts:35]
       ↳ Tracks hovered skyfield bodies, stars, and constellations using inverse screen-matrix hit-testing.
      └─> useCallback(…)(x: number, y: number): void [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hover/use-skyfield-hover.ts:73]
        └─> findNearestAspect(…): SkyfieldHoveredAspect | undefined [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hover/use-skyfield-hover.ts:217]
           ↳ Finds the closest aspect polyline within 12 screen pixels of the cursor.
          └─> distanceToPolyline(pointX: number, pointY: number, points: string): number [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hover/use-skyfield-hover.ts:141]
             ↳ Minimum Euclidean distance from `(pointX, pointY)` to any segment of an SVG polyline points string.
```

**5. `tick`** — depth ≥ 6 · orphan-root

```text
🚀 tick(now: number): void [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/layout-skyfield.tsx:108]
  └─> advanceSkyfieldPlayback(elapsedSeconds: number): void [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities.ts:23]
     ↳ Advances Skyfield playback by `elapsedSeconds` at constant speed, clamping to contiguous buffered keyframes.
    └─> finishPlaybackRange(state: Readonly<SkyfieldPlaybackState>): void [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities.ts:259]
       ↳ Handles reaching the end of the playback range (stopping or looping cleanly from range start).
      └─> syncLiveBodyDetails(timeMs: number): void [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities.ts:381]
         ↳ Publishes interpolated body details for `timeMs` without clobbering constellation metadata.
        └─> interpolateBodyDetails(…): SkyfieldBodyDetail[] [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities.ts:274]
           ↳ Linearly interpolates body metadata between two bracket keyframes at `timeMs`.
          └─> clampNumber(value: number, minimum: number, maximum: number): number [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-geometry.utilities.ts:22]
             ↳ Clamps a number to `[minimum, maximum]`.
```

**6. `EventMenuContent`** — depth ≥ 6 · orphan-root

```text
🚀 EventMenuContent(properties: Readonly<EventMenuContentProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/components/event-menu-content/event-menu-content.tsx:31]
   ↳ Renders an event's menu of Group by, Sort by and Filter by, built when it opens.
  └─> useEventQueryFilter(): UseEventQueryFilterResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-filter/use-event-query-filter.ts:27]
     ↳ Builds an event's Filter by choices from its tags and timings, and says which tags can be filtered.
    └─> useTimingPicks(): UseTimingPicksResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-filter/hooks/use-timing-picks/use-timing-picks.ts:20]
       ↳ Lists the timing rules an event can be filtered to: days, start weekday and hour, duration.
      └─> useEventFormat(): UseEventFormatResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/use-event-format.ts:18]
         ↳ Writes event times, ranges, spans and durations, day headings, and the full description screen readers get.
        └─> useEventStamps(): UseEventStampsResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:10]
           ↳ Gives the writers of an instant in a zone: its year, its time of day, and its day and time.
          └─> useCallback(…)(date: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:19]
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
          └─> isOpenAt(open: ReadonlySet<string>, place: string, groupId: string): boolean [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities.ts:79]
             ↳ Whether a group is open in a place: by its own choice there, else its level's, else the whole place's, else…
```

**8. `CalendarAllDay`** — depth ≥ 6 · orphan-root

```text
🚀 CalendarAllDay(properties: Readonly<CalendarAllDayProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/calendar-all-day.tsx:43]
   ↳ Renders the all-day row as Icon pills, Name pills or open Cards, beside its one button; timed events are in the hour…
  └─> useMemo(…)(): AllDayColumn[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/calendar-all-day.tsx:60]
    └─> toKeyedGroups(…): EventGroupNode[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.utilities.ts:36]
       ↳ Groups events by their client-derived keys, a level at a time: every keyed group holds an event, else "Other".
      └─> createTagTree(fields: readonly EventGroupField[]): TagTree [projects/caelundas/caelundas-web/src/components/layouts/event-group-keys.utilities.ts:26]
         ↳ Builds a client `TagTree` from the calendar's event group fields.
        └─> indexFieldTags(…): void [projects/caelundas/caelundas-web/src/components/layouts/event-group-keys.utilities.ts:177]
           ↳ Records one tag root field and its depth-first values into `state`.
          └─> recordTagPlace(…): void [projects/caelundas/caelundas-web/src/components/layouts/event-group-keys.utilities.ts:420]
             ↳ Appends a deduplicated placement onto a tag's metadata entry.
```

**9. `CalendarMonthBand`** — depth ≥ 6 · orphan-root

```text
🚀 CalendarMonthBand(properties: Readonly<CalendarMonthBandProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/components/calendar-month-band/calendar-month-band.tsx:51]
   ↳ A bar of the groups of events running through every day of its span, with the shared state button.
  └─> useMemo(…)(): EventGroupNode[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/components/calendar-month-band/calendar-month-band.tsx:70]
    └─> toKeyedGroups(…): EventGroupNode[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.utilities.ts:36]
       ↳ Groups events by their client-derived keys, a level at a time: every keyed group holds an event, else "Other".
      └─> createTagTree(fields: readonly EventGroupField[]): TagTree [projects/caelundas/caelundas-web/src/components/layouts/event-group-keys.utilities.ts:26]
         ↳ Builds a client `TagTree` from the calendar's event group fields.
        └─> indexFieldTags(…): void [projects/caelundas/caelundas-web/src/components/layouts/event-group-keys.utilities.ts:177]
           ↳ Records one tag root field and its depth-first values into `state`.
          └─> recordTagPlace(…): void [projects/caelundas/caelundas-web/src/components/layouts/event-group-keys.utilities.ts:420]
             ↳ Appends a deduplicated placement onto a tag's metadata entry.
```

**10. `CalendarMonthCell`** — depth ≥ 6 · orphan-root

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
          └─> formatCalendarDate(date: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities.ts:42]
             ↳ Writes the zone's calendar day for an instant as `YYYY-MM-DD`, the search parameter's form.
```

**11. `CalendarMonthGrid`** — depth ≥ 6 · orphan-root

```text
🚀 CalendarMonthGrid(properties: Readonly<CalendarMonthGridProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/calendar-month-grid.tsx:53]
   ↳ Renders the month: an All month bar, a weekday header, then each week's bar over its day cells, which draw that day's…
  └─> useMemo(…)(): Map<string, BandedGroups> [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/calendar-month-grid.tsx:92]
    └─> toKeyedGroups(…): EventGroupNode[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.utilities.ts:36]
       ↳ Groups events by their client-derived keys, a level at a time: every keyed group holds an event, else "Other".
      └─> createTagTree(fields: readonly EventGroupField[]): TagTree [projects/caelundas/caelundas-web/src/components/layouts/event-group-keys.utilities.ts:26]
         ↳ Builds a client `TagTree` from the calendar's event group fields.
        └─> indexFieldTags(…): void [projects/caelundas/caelundas-web/src/components/layouts/event-group-keys.utilities.ts:177]
           ↳ Records one tag root field and its depth-first values into `state`.
          └─> recordTagPlace(…): void [projects/caelundas/caelundas-web/src/components/layouts/event-group-keys.utilities.ts:420]
             ↳ Appends a deduplicated placement onto a tag's metadata entry.
```

**12. `LayoutCalendarFrame`** — depth ≥ 6 · orphan-root

```text
🚀 LayoutCalendarFrame(properties: Readonly<LayoutCalendarFrameProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/layout-calendar-frame/layout-calendar-frame.tsx:28]
   ↳ Computes the calendar frame and renders either the month grid or week grid.
  └─> useLayoutCalendar(properties: Readonly<UseLayoutCalendarProperties>): UseLayoutCalendarResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/use-layout-calendar.ts:23]
     ↳ Gives what the month, week and day layouts share, and picks by scale what differs: the frame, events and merging.
    └─> useEventCalendarEvents(): UseEventCalendarEventsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-event-calendar-events/use-event-calendar-events.ts:17]
       ↳ Gives how the events a layout draws become the event calendar's: none for the month, and a block's long event behind…
      └─> useCalendarLoader(): UseCalendarLoaderResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-event-calendar-events/hooks/use-calendar-loader/use-calendar-loader.ts:16]
         ↳ Maps a database event to the calendar's model, giving instants one minute.
        └─> useEventLabel(): UseEventLabelResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-event-label/use-event-label.ts:17]
           ↳ Splits an event's name into symbols and English words, starting where its note says.
          └─> useCallback(…)(event: CalendarEventRecord): EventLabel [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-event-label/use-event-label.ts:22]
```

**13. `LayoutCalendar`** — depth ≥ 6 · orphan-root

```text
🚀 LayoutCalendar(properties: Readonly<LayoutCalendarProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/layout-calendar.tsx:36]
   ↳ Renders the month, week or day in the vendored event calendar; its cells draw the loader's groups as pills.
  └─> useLayoutOpen(hasDays?: boolean): UseLayoutOpenResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open.ts:20]
     ↳ A layout's open groups, shared or its own, those to read (the days' too when asked), and what drops ids no level holds.
    └─> useLayoutGroupsState(): UseLayoutGroupsStateResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/use-layout-groups-state.ts:18]
       ↳ Reduces the shared group state: toggles, collapse actions and id comparison, unchanged when nothing changes.
      └─> useExpandedGroupChanges(): UseExpandedGroupChangesResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:20]
         ↳ Gives what changes which groups are open: collapse actions, opening or closing levels, toggling and the groups picked…
        └─> useCallback(…)(…): { canCollapse: boolean; canExpand: boolean; } [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:26]
          └─> findPlaces(…): { hasClosed: boolean; hasOpen: boolean; } [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities.ts:49]
             ↳ Whether any place has a choice of its own, open and closed, at some levels.
```

**14. `LayoutDatabaseCharts`** — depth ≥ 6 · orphan-root

```text
🚀 LayoutDatabaseCharts(properties: Readonly<LayoutDatabaseChartsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-charts/layout-database-charts.tsx:29]
   ↳ Renders a bar chart per metric: a bar per group shown, stacked by subgroup where the metric adds up.
  └─> useLayoutOpen(hasDays?: boolean): UseLayoutOpenResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open.ts:20]
     ↳ A layout's open groups, shared or its own, those to read (the days' too when asked), and what drops ids no level holds.
    └─> useLayoutGroupsState(): UseLayoutGroupsStateResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/use-layout-groups-state.ts:18]
       ↳ Reduces the shared group state: toggles, collapse actions and id comparison, unchanged when nothing changes.
      └─> useExpandedGroupChanges(): UseExpandedGroupChangesResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:20]
         ↳ Gives what changes which groups are open: collapse actions, opening or closing levels, toggling and the groups picked…
        └─> useCallback(…)(…): { canCollapse: boolean; canExpand: boolean; } [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:26]
          └─> findPlaces(…): { hasClosed: boolean; hasOpen: boolean; } [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities.ts:49]
             ↳ Whether any place has a choice of its own, open and closed, at some levels.
```

**15. `EventGroupDatabaseTotals`** — depth ≥ 6 · orphan-root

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

**16. `LayoutDatabaseTotals`** — depth ≥ 6 · orphan-root

```text
🚀 LayoutDatabaseTotals(properties: Readonly<LayoutDatabaseTotalsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/layout-database-totals.tsx:28]
   ↳ Renders a card for each metric with its total and change against the period before, and the groups it breaks down into.
  └─> useLayoutOpen(hasDays?: boolean): UseLayoutOpenResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open.ts:20]
     ↳ A layout's open groups, shared or its own, those to read (the days' too when asked), and what drops ids no level holds.
    └─> useLayoutGroupsState(): UseLayoutGroupsStateResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/use-layout-groups-state.ts:18]
       ↳ Reduces the shared group state: toggles, collapse actions and id comparison, unchanged when nothing changes.
      └─> useExpandedGroupChanges(): UseExpandedGroupChangesResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:20]
         ↳ Gives what changes which groups are open: collapse actions, opening or closing levels, toggling and the groups picked…
        └─> useCallback(…)(…): { canCollapse: boolean; canExpand: boolean; } [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:26]
          └─> findPlaces(…): { hasClosed: boolean; hasOpen: boolean; } [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities.ts:49]
             ↳ Whether any place has a choice of its own, open and closed, at some levels.
```

**17. `LayoutDatabaseTable`** — depth ≥ 6 · orphan-root

```text
🚀 LayoutDatabaseTable(properties: Readonly<LayoutDatabaseTableProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/layout-database-table.tsx:30]
   ↳ Renders the events as a table, a row each with the columns picked, nested under groups that open and close.
  └─> useLayoutOpen(hasDays?: boolean): UseLayoutOpenResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open.ts:20]
     ↳ A layout's open groups, shared or its own, those to read (the days' too when asked), and what drops ids no level holds.
    └─> useLayoutGroupsState(): UseLayoutGroupsStateResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/use-layout-groups-state.ts:18]
       ↳ Reduces the shared group state: toggles, collapse actions and id comparison, unchanged when nothing changes.
      └─> useExpandedGroupChanges(): UseExpandedGroupChangesResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:20]
         ↳ Gives what changes which groups are open: collapse actions, opening or closing levels, toggling and the groups picked…
        └─> useCallback(…)(…): { canCollapse: boolean; canExpand: boolean; } [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:26]
          └─> findPlaces(…): { hasClosed: boolean; hasOpen: boolean; } [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities.ts:49]
             ↳ Whether any place has a choice of its own, open and closed, at some levels.
```

**18. `EventMenuItems`** — depth ≥ 6 · orphan-root

```text
🚀 EventMenuItems(properties: Readonly<EventMenuItemsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/event-timeline-menu/components/event-menu-items/event-menu-items.tsx:29]
   ↳ Renders the choices of an event's menu, Group by, Sort by and Filter by, for a menu whose box something else draws.
  └─> useEventQueryFilter(): UseEventQueryFilterResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-filter/use-event-query-filter.ts:27]
     ↳ Builds an event's Filter by choices from its tags and timings, and says which tags can be filtered.
    └─> useTimingPicks(): UseTimingPicksResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-filter/hooks/use-timing-picks/use-timing-picks.ts:20]
       ↳ Lists the timing rules an event can be filtered to: days, start weekday and hour, duration.
      └─> useEventFormat(): UseEventFormatResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/use-event-format.ts:18]
         ↳ Writes event times, ranges, spans and durations, day headings, and the full description screen readers get.
        └─> useEventStamps(): UseEventStampsResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:10]
           ↳ Gives the writers of an instant in a zone: its year, its time of day, and its day and time.
          └─> useCallback(…)(date: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:19]
```

**19. `LayoutTimeline`** — depth ≥ 6 · orphan-root

```text
🚀 LayoutTimeline(properties: Readonly<LayoutTimelineProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/layout-timeline.tsx:90]
   ↳ Renders the events as a Gantt timeline: a row per group, instants as circles, spans as true-length bars, and clustered…
  └─> useLayoutOpen(hasDays?: boolean): UseLayoutOpenResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open.ts:20]
     ↳ A layout's open groups, shared or its own, those to read (the days' too when asked), and what drops ids no level holds.
    └─> useLayoutGroupsState(): UseLayoutGroupsStateResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/use-layout-groups-state.ts:18]
       ↳ Reduces the shared group state: toggles, collapse actions and id comparison, unchanged when nothing changes.
      └─> useExpandedGroupChanges(): UseExpandedGroupChangesResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:20]
         ↳ Gives what changes which groups are open: collapse actions, opening or closing levels, toggling and the groups picked…
        └─> useCallback(…)(…): { canCollapse: boolean; canExpand: boolean; } [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:26]
          └─> findPlaces(…): { hasClosed: boolean; hasOpen: boolean; } [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities.ts:49]
             ↳ Whether any place has a choice of its own, open and closed, at some levels.
```

**20. `Layouts`** — depth ≥ 6 · orphan-root

```text
🚀 Layouts(properties: Readonly<LayoutsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layouts.tsx:149]
   ↳ Renders one toolbar row over the picked layout: the timeline as a Gantt, the table as rows, every other layout in the…
  └─> useLayoutToolbar(properties: Readonly<UseLayoutToolbarProperties>): UseLayoutToolbarResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-layout-toolbar/use-layout-toolbar.ts:17]
     ↳ Coordinates toolbar navigation, date-range filter controls, and layout sizing.
    └─> useToolbarNavigation(…): UseToolbarNavigationResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-layout-toolbar/hooks/use-toolbar-navigation/use-toolbar-navigation.ts:19]
       ↳ Holds the toolbar's navigation in one place above every layout, so switching layouts keeps the focus on its layout…
      └─> useCallback(…)(…): boolean [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-layout-toolbar/hooks/use-toolbar-navigation/use-toolbar-navigation.ts:32]
        └─> getLayoutDays(…): LayoutDays [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities.ts:58]
           ↳ The layout's days as UTC midnights, and the period read around them. With no layout, both width defaults are covered.
          └─> joinSpans(left: DateSpan, right: DateSpan): DateSpan [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities.ts:297]
             ↳ The smallest period holding two.
```

**21. `QueryStrip`** — depth ≥ 6 · orphan-root

```text
🚀 QueryStrip(properties: Readonly<QueryStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/query-strip.tsx:51]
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

**22. `FilterStrip`** — depth ≥ 6 · orphan-root

```text
🚀 FilterStrip(properties: Readonly<FilterStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/filter-strip.tsx:32]
   ↳ Renders the Filter button, opening a tree of values to tick, with one facet per rule.
  └─> useFilterStrip(options: Readonly<UseFilterStripOptions>): UseFilterStripResult [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/use-filter-strip.ts:21]
     ↳ Gives the Filter strip's model: its tree of values to tick and one facet for each rule, finished or not.
    └─> useFilterScope(options: Readonly<UseFilterScopeOptions>): UseFilterScopeResult [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-scope/use-filter-scope.ts:18]
       ↳ Gives the data's fields, all of them whatever the table's columns, and the filter being edited.
      └─> useMemo(…)(): readonly FacetFieldsFragment[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-scope/use-filter-scope.ts:32]
        └─> listCelestialFacets(facets: readonly FacetFieldsFragment[]): FacetFieldsFragment[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-scope/use-filter-scope.ts:51]
           ↳ Keeps all non-daily celestial facets for the Skyfield layout.
          └─> filter(…)(facet: FacetFieldsFragment): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-scope/use-filter-scope.ts:54]
```

**23. `GroupStrip`** — depth ≥ 6 · orphan-root

```text
🚀 GroupStrip(properties: Readonly<GroupStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/group-strip.tsx:29]
   ↳ Renders the Group button, opening a searchable list to group by, with one facet per run of levels.
  └─> useGroupStrip(properties: Readonly<UseGroupStripProperties>): UseGroupStripResult [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/use-group-strip.ts:30]
     ↳ Gives the Group strip's model: its title, tree and one facet for each run of levels, over the link's grouping and the…
    └─> useGroupQuery(…): UseGroupQueryResult [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/use-group-query.ts:29]
       ↳ Reads the link's grouping and writes its changes, mirroring the tags a level picks as filter rules in the same entry.
      └─> useMemo(…)(): EventGroupField[] [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/use-group-query.ts:43]
        └─> createEventGroupFields(facets: readonly FacetFieldsFragment[]): EventGroupField[] [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:47]
           ↳ The fields events group by: one per tag root in facet order, then the start's and the end's periods, derived from each…
          └─> describeRoot(facet: FacetFieldsFragment): string [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:143]
             ↳ What a tag root means: its note from the tag data, or one derived from its name for a root with none.
```

**24. `DisplayStrip`** — depth ≥ 6 · orphan-root

```text
🚀 DisplayStrip(properties: Readonly<DisplayStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/display-strip/display-strip.tsx:18]
   ↳ Renders the Display button, opening a searchable tree of how the calendar looks, with one facet naming the symbols…
  └─> useDisplayStrip(properties: Readonly<UseDisplayStripProperties>): UseDisplayStripResult [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/use-display-strip.ts:43]
     ↳ Gives the Display strip's model, written to the link.
    └─> useGroupQuery(…): UseGroupQueryResult [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/use-group-query.ts:29]
       ↳ Reads the link's grouping and writes its changes, mirroring the tags a level picks as filter rules in the same entry.
      └─> useMemo(…)(): EventGroupField[] [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/use-group-query.ts:43]
        └─> createEventGroupFields(facets: readonly FacetFieldsFragment[]): EventGroupField[] [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:47]
           ↳ The fields events group by: one per tag root in facet order, then the start's and the end's periods, derived from each…
          └─> describeRoot(facet: FacetFieldsFragment): string [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:143]
             ↳ What a tag root means: its note from the tag data, or one derived from its name for a root with none.
```

**25. `LayoutStrip`** — depth 6 · orphan-root

```text
🚀 LayoutStrip(properties: Readonly<LayoutStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/layout-strip.tsx:19]
   ↳ Renders the Layout button, opening a searchable tree of the layouts, with one facet naming the one shown.
  └─> useLayoutStrip(properties: Readonly<UseLayoutStripProperties>): UseLayoutStripResult [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-strip/use-layout-strip.ts:43]
     ↳ Gives the Layout strip's model: the layouts nested under Calendar, Timeline and Database, and the one shown, written to…
    └─> map(…)(group: UseLayoutGroup): CascaderNode<unknown> [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-strip/use-layout-strip.ts:60]
      └─> toGroupNode(group: Readonly<UseLayoutGroup>): CascaderNode [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-strip/use-layout-strip.ts:129]
         ↳ A branch of the menu, its layouts or scales beneath it.
        └─> map(…)(…): CascaderNode<unknown> [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-strip/use-layout-strip.ts:132]
          └─> toLayoutNode(name: LayoutName): CascaderNode [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-strip/use-layout-strip.ts:157]
             ↳ A layout as a row of the menu.
```

**26. `ViewStrip`** — depth 6 · orphan-root

```text
🚀 ViewStrip(properties: Readonly<ViewStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/view-strip/view-strip.tsx:20]
   ↳ Renders the View button, opening a searchable list of view links, with one facet naming the view the link matches, else…
  └─> useViewStrip(properties: Readonly<UseViewStripProperties>): UseViewStripResult [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/view-strip/hooks/use-view-strip/use-view-strip.ts:28]
     ↳ Lists the constant view links and names the one matching the link's filter, group and sort, else Custom.
    └─> toSelectionKey(selection: Readonly<ViewQuery>): string [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/view-strip/hooks/use-view-strip/use-view-strip.ts:124]
       ↳ Serializes a view's filter, group and sort independent of key order.
      └─> toEventFilterInput(…): EventFilterGroupInput | null [projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:267]
         ↳ Writes the filter tree as the API's filter input, leaving out unfinished rules and empty groups; an empty tree answers…
        └─> toRuleInput(…): EventFilterRuleInput | null [projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:468]
           ↳ Writes one rule, or answers `null` while it is not finished: a range needs both ends.
          └─> toRuleValues(value: EventFilterValue | undefined): string[] [projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:498]
             ↳ Writes the values a rule holds as text, dropping the empty ones.
```

**27. `SelectStrip`** — depth ≥ 6 · orphan-root

```text
🚀 SelectStrip(properties: Readonly<SelectStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/select-strip.tsx:25]
   ↳ Renders the Select button, opening a searchable list of the table's columns or the charts' metrics, with one facet for…
  └─> useSelectStrip(properties: Readonly<UseSelectStripProperties>): UseSelectStripResult [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/use-select-strip.ts:21]
     ↳ Gives the Select strip's model: the table's columns or the chart layouts' metrics, by layout.
    └─> useFacetTree(properties: Readonly<UseFacetTreeProperties>): UseFacetTreeResult [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/use-facet-tree.ts:46]
       ↳ Builds the option tree of a menu from the facets, listing the roots and tags the generated flag of its capability…
      └─> useMemo(…)(): EventGroupField[] [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/use-facet-tree.ts:58]
        └─> createEventGroupFields(facets: readonly FacetFieldsFragment[]): EventGroupField[] [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:47]
           ↳ The fields events group by: one per tag root in facet order, then the start's and the end's periods, derived from each…
          └─> describeRoot(facet: FacetFieldsFragment): string [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:143]
             ↳ What a tag root means: its note from the tag data, or one derived from its name for a root with none.
```

**28. `onValueChange`** — depth ≥ 6 · orphan-root

```text
🚀 onValueChange(next: string[]): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-focus/use-skyfield-focus.ts:61]
  └─> applyFocusPick(picked: string, context: Readonly<UseSkyfieldFocusParameters>): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-focus/use-skyfield-focus.ts:90]
     ↳ Applies one Focus menu action button pick to the skyfield camera link parameters.
    └─> focusBody(…): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-focus/use-skyfield-focus.ts:315]
       ↳ Smoothly focuses the camera on a plotted celestial body.
      └─> focusPoint(…): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-focus/use-skyfield-focus.ts:349]
         ↳ Writes focus target camera coordinates to the URL.
        └─> computeFocusTarget(…): SkyfieldFocusTarget [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-geometry.utilities.ts:33]
           ↳ Computes camera link parameters that center an equatorial point in the full-dome skyfield.
          └─> readBaseLocalSiderealDegrees(): number [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-geometry.utilities.ts:98]
             ↳ Reads the base local sidereal angle from the active full-dome SVG, or estimates it from now.
```

**29. `SortStrip`** — depth ≥ 6 · orphan-root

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

**30. `LayoutGroupsProvider`** — depth ≥ 6 · orphan-root

```text
🚀 LayoutGroupsProvider(properties: Readonly<LayoutGroupsProviderProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/layout-groups-provider.tsx:27]
   ↳ Holds the table's closed groups and pages, so the table and the toolbar's strips agree.
  └─> useLayoutGroupExpansion(initialOpen?: readonly string[]): UseLayoutGroupExpansionResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.ts:17]
     ↳ Gives the page's shared open and loaded groups with what changes them, seeded from the link; a layout's own state…
    └─> useLayoutGroupsState(): UseLayoutGroupsStateResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/use-layout-groups-state.ts:18]
       ↳ Reduces the shared group state: toggles, collapse actions and id comparison, unchanged when nothing changes.
      └─> useExpandedGroupChanges(): UseExpandedGroupChangesResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:20]
         ↳ Gives what changes which groups are open: collapse actions, opening or closing levels, toggling and the groups picked…
        └─> useCallback(…)(…): { canCollapse: boolean; canExpand: boolean; } [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:26]
          └─> findPlaces(…): { hasClosed: boolean; hasOpen: boolean; } [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities.ts:49]
             ↳ Whether any place has a choice of its own, open and closed, at some levels.
```

**31. `CalendarProviders`** — depth 6 · orphan-root

```text
🚀 CalendarProviders(properties: Readonly<CalendarProvidersProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/calendar-providers.tsx:37]
   ↳ Wraps the calendar in metric, icon, group, and query providers.
  └─> useOpenQuery(): UseOpenQueryResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/use-open-query.ts:14]
     ↳ Reads the open groups from the link and writes them in place, so opening a group does not fill the history.
    └─> useCallback(…)(open: readonly string[]): void [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/use-open-query.ts:27]
      └─> keepOpenGroups(ids: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-groups.utilities.ts:31]
         ↳ The ids whose parent is open in the same place, the top level always; what a place closes stays.
        └─> capOpenGroups(ids: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-groups.utilities.ts:9]
           ↳ At most the most ids the link keeps, shallowest first then in order, so a parent outlasts its children.
          └─> map(…)({ position }: { depth: number; position: number; }): number [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-groups.utilities.ts:22]
```

**32. `CalendarPage`** — depth ≥ 6 · orphan-root

```text
🚀 CalendarPage(properties: Readonly<CalendarPageProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-page/calendar-page.tsx:38]
   ↳ Resolves default layout, time zone, width reload, and tag pruning around the calendar view.
  └─> useLayoutParameters(timeZone: string): UseLayoutParametersResult [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/use-layout-parameters.ts:16]
     ↳ Composes the layout, date and display handlers over the layout and display query hooks, and gives the page their keys.
    └─> useLayout(): UseLayoutResult [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout/use-layout.ts:14]
       ↳ Writes the changes of the layout, its days and its scale; a day opens as a new history entry, the comparison replaces…
      └─> useCalendarDatePicker(): UseCalendarDatePickerResult [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:37]
         ↳ Gives the date picker's periods, grids, labels and links: what a range, a layout and a mode say.
        └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:13]
           ↳ Writes zoned midnights and tells a whole month.
          └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:18]
```

**33. `read`** — depth ≥ 6 · orphan-root

```text
🚀 read(…): Promise<CalendarData> [projects/caelundas/caelundas-web/src/routes/index.tsx:60]
  └─> loadCalendar(linkSearch: CalendarSearch, wanted?: AbortSignal): Promise<CalendarData> [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/calendar-loader.utilities.ts:45]
     ↳ Reads what the link's layout draws: events, groups, metrics and the empty notice; rejects, reading no more, once…
    └─> readBasics(…): Promise<{ anchor: Date; chosen: ChosenMetrics | null; dataset: EventsDataset | null; facets: FacetFieldsFragment[]; read: DateSpan; search: CalendarSearch; visible: DateSpan; }> [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/calendar-loader.utilities.ts:125]
       ↳ Resolves the link's days, then reads the facets and dataset, and asks the catalog beside them for the layout's metrics.
      └─> resolveWindow(…): { anchor: Date; read: DateSpan; search: CalendarSearch; visible: DateSpan; } [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/calendar-loader.utilities.ts:154]
         ↳ The search with the opening layout, the day it anchors on (today if none), and the days it shows and reads around it.
        └─> readOpeningLayout(named: LayoutName | undefined): LayoutName | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities.ts:54]
           ↳ The layout the link names, else the one the page opens on; none without a page to measure.
          └─> readWideViewport(): boolean | undefined [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/use-wide-viewport.utilities.ts:8]
             ↳ Whether the page is tablet-wide; undefined without a page to measure, as on a server.
```

**34. `IndexPage`** — depth ≥ 5 · declared

```text
🚀 IndexPage(): ReactNode [projects/caelundas/caelundas-web/src/routes/index.tsx:90]
   ↳ Renders the landing page's heading.
  └─> useIndexParts(): UseIndexPartsResult [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/use-index-parts.ts:12]
     ↳ Decides the layout's default, whether the viewport is wide, the render time zone and the viewport subscription.
    └─> useWideViewport(): UseWideViewportResult [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/use-wide-viewport.ts:13]
       ↳ Gives whether the page is as wide as a tablet, and how to watch it cross that width.
      └─> useCallback(…)(): boolean [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/use-wide-viewport.ts:23]
        └─> readWideViewport(): boolean | undefined [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/use-wide-viewport.utilities.ts:8]
           ↳ Whether the page is tablet-wide; undefined without a page to measure, as on a server.
```

**35. `readSkyfieldOverrides`** — depth ≥ 5 · orphan-root

```text
🚀 readSkyfieldOverrides(search: Readonly<Record<string, unknown>>): SkyfieldOverrides [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:29]
  └─> readStrokes(…): Pick<SkyfieldOverrides, "boundaryColor" | "boundaryOpacity" | "boundaryWidth" | "eclipticColor" | "eclipticOpacity" | "eclipticWidth" | "lineColor" | "lineOpacity" | "lineWidth" | "rejectedKeys"> [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:231]
     ↳ Reads how the figures, the ecliptic and the boundaries are stroked, naming every key the link gives a value it cannot…
    └─> readStroke(…): { color: string; opacity: number; rejected: string[]; width: number; } [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:197]
       ↳ Reads one stroke from the link: `<prefix>Color`, `Opacity` and `Width`, clamped; an unreadable key falls back and is…
      └─> normalizeHexadecimalColor(value: unknown, fallback: string): string [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:150]
         ↳ Reads a three or six digit hexadecimal color as lowercase `#rrggbb`, or the fallback; a number is never read.
        └─> from(…)(digit: string): string [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:158]
```

**36. `handleKeyDown`** — depth ≥ 5 · orphan-root

```text
🚀 handleKeyDown(event: KeyboardEvent<HTMLInputElement>): void [projects/caelundas/caelundas-web/src/components/query-menu-tree/query-menu-tree.tsx:77]
  └─> pressKey(kind: "open" | "press", value: string): void [projects/caelundas/caelundas-web/src/components/query-menu-tree/query-menu-tree.tsx:103]
    └─> pressRow(…)(): void [projects/caelundas/caelundas-web/src/components/query-menu-tree/query-menu-tree.tsx:118]
      └─> toggleBranch(value: string): void [projects/caelundas/caelundas-web/src/components/query-menu-tree/query-menu-tree.tsx:74]
        └─> setOpen(…)(previous: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/query-menu-tree/query-menu-tree.tsx:75]
```

**37. `CalendarToolbar`** — depth ≥ 5 · orphan-root

```text
🚀 CalendarToolbar(properties: Readonly<CalendarToolbarProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/calendar-toolbar/calendar-toolbar.tsx:25]
   ↳ Renders the toolbar's controls on one line, wrapping when cramped.
  └─> useToolbarSticky(isEnabled: boolean): UseToolbarStickyResult [projects/caelundas/caelundas-web/src/components/layouts/components/calendar-toolbar/hooks/use-toolbar-sticky/use-toolbar-sticky.ts:12]
     ↳ Pins one strip's height of the toolbar to the top, clipping the layout beneath at its edge.
    └─> useLayoutEffect(…)(): () => void [projects/caelundas/caelundas-web/src/components/layouts/components/calendar-toolbar/hooks/use-toolbar-sticky/use-toolbar-sticky.ts:25]
      └─> anonymous(): void [projects/caelundas/caelundas-web/src/components/layouts/components/calendar-toolbar/hooks/use-toolbar-sticky/use-toolbar-sticky.ts:50]
        └─> measure(): void [projects/caelundas/caelundas-web/src/components/layouts/components/calendar-toolbar/hooks/use-toolbar-sticky/use-toolbar-sticky.ts:35]
```

**38. `summarizeTags`** — depth 5 · orphan-root

```text
🚀 summarizeTags(…): TagSummary [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-group-tags/use-event-group-tags.ts:252]
   ↳ What a facet says of a level's tags: one name, or a count and the nearest shared parent's plural; names for its tooltip.
  └─> labelRows(…): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-group-tags/use-event-group-tags.ts:96]
     ↳ Several tags as a count and their nearest shared tag's plural, out of its leaves, or of their siblings when a parent is…
    └─> listSiblingIds(…): string[] [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-group-tags/use-event-group-tags.ts:195]
       ↳ The ids of the tags beside each row, its own among them: its parent's children, or the root's.
      └─> listChildTags(field: Pick<EventGroupField, "values">, parent?: null | string): string[] [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-group-tags/use-event-group-tags.ts:113]
         ↳ The ids of the tags directly beneath a tag, or beneath the root when none is given.
        └─> listParentRows(…): { depth: number; prefix: string; }[] [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-group-tags/use-event-group-tags.ts:177]
           ↳ The depths and path prefixes of a parent's child rows; a tag under several parents has a row each.
```

**39. `EventGroupCalendarBlock`** — depth ≥ 5 · orphan-root

```text
🚀 EventGroupCalendarBlock(properties: Readonly<EventGroupCalendarBlockProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-group-calendar/components/event-group-calendar-block/event-group-calendar-block.tsx:49]
   ↳ Draws a group's events that run together as the group's card: its pill and, open, a card per event or subgroup.
  └─> toKeyedGroups(…): EventGroupNode[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.utilities.ts:36]
     ↳ Groups events by their client-derived keys, a level at a time: every keyed group holds an event, else "Other".
    └─> createTagTree(fields: readonly EventGroupField[]): TagTree [projects/caelundas/caelundas-web/src/components/layouts/event-group-keys.utilities.ts:26]
       ↳ Builds a client `TagTree` from the calendar's event group fields.
      └─> indexFieldTags(…): void [projects/caelundas/caelundas-web/src/components/layouts/event-group-keys.utilities.ts:177]
         ↳ Records one tag root field and its depth-first values into `state`.
        └─> recordTagPlace(…): void [projects/caelundas/caelundas-web/src/components/layouts/event-group-keys.utilities.ts:420]
           ↳ Appends a deduplicated placement onto a tag's metadata entry.
```

**40. `CalendarAllDayControl`** — depth ≥ 5 · orphan-root

```text
🚀 CalendarAllDayControl(properties: Readonly<CalendarAllDayControlProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/components/calendar-all-day-control/calendar-all-day-control.tsx:49]
   ↳ An "All day" button: a click steps to the next state, a right click lists all three.
  └─> useAllDay(): UseAllDayResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/hooks/use-all-day/use-all-day.ts:16]
     ↳ Decides how many pills fit the all-day row, its next mode, each day's groups as pills or cards, and its label.
    └─> useAllDayGroups(): UseAllDayGroupsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/hooks/use-all-day/hooks/use-all-day-groups/use-all-day-groups.ts:15]
       ↳ Gives all day groups functions.
      └─> useCallback(…)(…): { closed: EventGroupNode[]; opened: EventGroupNode[]; } [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/hooks/use-all-day/hooks/use-all-day-groups/use-all-day-groups.ts:49]
        └─> isOpenAt(open: ReadonlySet<string>, place: string, groupId: string): boolean [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities.ts:79]
           ↳ Whether a group is open in a place: by its own choice there, else its level's, else the whole place's, else…
```

**41. `EventOverflowList`** — depth ≥ 5 · orphan-root

```text
🚀 EventOverflowList(properties: Readonly<EventOverflowListProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-overflow-list/event-overflow-list.tsx:31]
   ↳ Renders a month cell's "+N more" day as a list drawing only the rows on screen.
  └─> useOverflowRows(): UseOverflowRowsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-overflow-list/hooks/use-overflow-rows/use-overflow-rows.ts:18]
     ↳ Gives a busy day's rows: the day's events in order, marked ongoing when begun earlier.
    └─> useTable(): UseTableResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table/use-table.ts:19]
       ↳ Resolves the table's columns and widths, and writes each event's cell text, time and day listing.
      └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:13]
         ↳ Writes zoned midnights and tells a whole month.
        └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:18]
```

**42. `anonymous`** — depth ≥ 5 · orphan-root

```text
🚀 anonymous(event: CalendarEventRecord): readonly CalendarGroupReference[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-layout-calendar-clusters/hooks/use-cluster-input/use-cluster-input.ts:55]
  └─> listGroups(…): CalendarGroupReference[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-layout-calendar-clusters/hooks/use-cluster-input/use-cluster-input.ts:75]
     ↳ The groups of the first level an event falls in, derived on the client, or "Other" when it has none.
    └─> readLevelGroupKeys(…): string[] [projects/caelundas/caelundas-web/src/components/layouts/event-group-keys.utilities.ts:98]
       ↳ Computes an event's group keys for a UI grouping level, preserving depth and explicit picks.
      └─> readChildrenKeys(event: CalendarEventRecord, parentKey: string, tags: TagTree): string[] [projects/caelundas/caelundas-web/src/components/layouts/event-group-keys.utilities.ts:312]
         ↳ Resolves the direct children of `parentKey` that an event carries.
        └─> closeEventTags(event: CalendarEventRecord, tags: TagTree): Set<string> [projects/caelundas/caelundas-web/src/components/layouts/event-group-keys.utilities.ts:135]
           ↳ Every tag key an event carries directly or through its ancestors in `tags`.
```

**43. `ChartBarTooltip`** — depth ≥ 5 · orphan-root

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

**44. `ChartPlot`** — depth ≥ 5 · orphan-root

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

**45. `TotalsChange`** — depth ≥ 5 · orphan-root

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

**46. `TotalsGroupList`** — depth ≥ 5 · orphan-root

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

**47. `EventDatabaseTotals`** — depth ≥ 5 · orphan-root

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

**48. `TableHeadStrip`** — depth ≥ 5 · orphan-root

```text
🚀 TableHeadStrip(properties: Readonly<TableHeadStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-head-strip/table-head-strip.tsx:34]
   ↳ Renders the column heads above the scroll container, so rows never pass behind them; the body's scroll moves it…
  └─> useTableColumnHeads(): UseTableColumnHeadsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-head-strip/hooks/use-table-column-heads/use-table-column-heads.ts:21]
     ↳ Gives what a table's column heads read and write of its sorts, and the actions of each header's menu.
    └─> useSortColumns(): UseSortColumnsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-head-strip/hooks/use-sort-columns/use-sort-columns.ts:18]
       ↳ Reads and writes the sorts a table's columns order by, and gives each column's sort actions.
      └─> useCallback(…)(…): QuerySortLevel[] | undefined [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-head-strip/hooks/use-sort-columns/use-sort-columns.ts:53]
        └─> filter(…)(entry: QuerySortLevel): boolean [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-head-strip/hooks/use-sort-columns/use-sort-columns.ts:61]
```

**49. `colorOf`** — depth ≥ 5 · orphan-root

```text
🚀 colorOf(event: CalendarEventRecord): string | null [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/hooks/use-paint-values/use-paint-values.ts:102]
  └─> readGroupKeys(event: CalendarEventRecord, level: readonly string[], tags: TagTree): string[] [projects/caelundas/caelundas-web/src/components/layouts/event-group-keys.utilities.ts:68]
     ↳ Computes an event's group keys at a single normalized grouping level.
    └─> readSingleTagKey(event: CalendarEventRecord, entry: string, tags: TagTree): string[] [projects/caelundas/caelundas-web/src/components/layouts/event-group-keys.utilities.ts:374]
       ↳ Resolves a single tag entry: direct children for a parent tag, else the leaf tag itself.
      └─> readChildrenKeys(event: CalendarEventRecord, parentKey: string, tags: TagTree): string[] [projects/caelundas/caelundas-web/src/components/layouts/event-group-keys.utilities.ts:312]
         ↳ Resolves the direct children of `parentKey` that an event carries.
        └─> closeEventTags(event: CalendarEventRecord, tags: TagTree): Set<string> [projects/caelundas/caelundas-web/src/components/layouts/event-group-keys.utilities.ts:135]
           ↳ Every tag key an event carries directly or through its ancestors in `tags`.
```

**50. `omitDraftRules`** — depth 5 · orphan-root

```text
🚀 omitDraftRules(group: EventFilterQuery): EventFilterQuery [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-event-filter-tree/use-event-filter-tree.ts:71]
   ↳ The tree with every unfinished rule left out, and every group they empty; the root stays, empty or not.
  └─> omitDrafts(nodes: readonly EventFilterNode[]): EventFilterNode[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-event-filter-tree/use-event-filter-tree.ts:78]
     ↳ The nodes that apply: finished rules, and groups that still hold one.
    └─> toEventFilterInput(…): EventFilterGroupInput | null [projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:267]
       ↳ Writes the filter tree as the API's filter input, leaving out unfinished rules and empty groups; an empty tree answers…
      └─> toRuleInput(…): EventFilterRuleInput | null [projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:468]
         ↳ Writes one rule, or answers `null` while it is not finished: a range needs both ends.
        └─> toRuleValues(value: EventFilterValue | undefined): string[] [projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:498]
           ↳ Writes the values a rule holds as text, dropping the empty ones.
```

**51. `search`** — depth ≥ 5 · orphan-root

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

**52. `search`** — depth ≥ 5 · orphan-root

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

**53. `createValueSegment`** — depth ≥ 5 · orphan-root

```text
🚀 createValueSegment(…): QueryFacetSegmentModel | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:112]
  └─> createSegment(…): QueryFacetSegmentModel [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:77]
    └─> describeValue(…): { icon?: EventFilterOption["icon"]; label: string; title: string; } [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:135]
       ↳ What a rule's value says on its button, and in full.
      └─> nameValue(field: Readonly<EventFilterField>, value: string): string [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:190]
         ↳ One value's name: its option's, else its tag's when the menu leaves it out, else itself.
        └─> find(…)(candidate: EventFilterOption): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:191]
```

**54. `onValueChange`** — depth ≥ 5 · orphan-root

```text
🚀 onValueChange(next: string[]): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-skyfield-display/use-skyfield-display.ts:101]
  └─> handleDisplayChange(…): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-skyfield-display/use-skyfield-display.ts:390]
     ↳ Applies either a multi-constellation branch checkbox toggle or a single leaf pick.
    └─> compactConstellationSelection(names: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-skyfield-display/use-skyfield-display.ts:366]
       ↳ Converts a selected constellation name list into the compact URL keyword or slug list.
      └─> map(…)(name: string): string [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-skyfield-display/use-skyfield-display.ts:386]
        └─> normalizeSlug(name: string): string [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-geometry.utilities.ts:88]
           ↳ Normalizes a name or tag to a lowercase ASCII underscore slug (`"Boötes"` → `"bootes"`).
```

**55. `SkyfieldStrips`** — depth ≥ 5 · orphan-root

```text
🚀 SkyfieldStrips(properties: Readonly<SkyfieldStripsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/skyfield-strips.tsx:19]
   ↳ Renders Skyfield toolbar strips: Altitude, Longitude, Zoom, Focus, and Play.
  └─> useSkyfieldStrips(): UseSkyfieldStripsResult [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/use-skyfield-strips.ts:27]
     ↳ Composes the Altitude, Longitude, Zoom, Focus, and Play strips for the Skyfield toolbar.
    └─> useSkyfieldSettings(): UseSkyfieldSettingsResult [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-settings/use-skyfield-settings.ts:15]
       ↳ The skyfield's settings as the link sets them, and how to change the link; controls and link never disagree.
      └─> useSkyfieldOverrides(): UseSkyfieldOverridesResult [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:22]
         ↳ Gives a reader of the backdrop's settings from the link; a key that does not parse falls back to its default.
        └─> useConstellationName(): UseConstellationNameResult [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-constellation-name/use-constellation-name.ts:10]
           ↳ Gives how a constellation's name is written in a link, so `Boötes` is `bootes` and `Ursa Major` is `ursa_major`.
```

**56. `listSortNames`** — depth 5 · orphan-root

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

**57. `EventQueryProvider`** — depth 5 · orphan-root

```text
🚀 EventQueryProvider(properties: Readonly<EventQueryProviderProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/components/event-query-provider/event-query-provider.tsx:36]
   ↳ Resolves the active grouping and provides the shared event query context.
  └─> useGroupQuery(…): UseGroupQueryResult [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/use-group-query.ts:29]
     ↳ Reads the link's grouping and writes its changes, mirroring the tags a level picks as filter rules in the same entry.
    └─> useMemo(…)(): EventGroupField[] [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/use-group-query.ts:43]
      └─> createEventGroupFields(facets: readonly FacetFieldsFragment[]): EventGroupField[] [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:47]
         ↳ The fields events group by: one per tag root in facet order, then the start's and the end's periods, derived from each…
        └─> describeRoot(facet: FacetFieldsFragment): string [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:143]
           ↳ What a tag root means: its note from the tag data, or one derived from its name for a root with none.
```

**58. `IndexCalendar`** — depth ≥ 5 · orphan-root

```text
🚀 IndexCalendar(properties: Readonly<IndexCalendarProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/index-calendar.tsx:40]
   ↳ Renders the calendar with its providers, query controls, and emptiness status notice.
  └─> useSelectQuery(…): UseSelectQueryResult [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-query/use-select-query.ts:25]
     ↳ Reads the link's columns on the table and its metrics on the other layouts, and writes their changes.
    └─> useMemo(…)(): EventGroupField[] [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-query/use-select-query.ts:39]
      └─> createEventGroupFields(facets: readonly FacetFieldsFragment[]): EventGroupField[] [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:47]
         ↳ The fields events group by: one per tag root in facet order, then the start's and the end's periods, derived from each…
        └─> describeRoot(facet: FacetFieldsFragment): string [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:143]
           ↳ What a tag root means: its note from the tag data, or one derived from its name for a root with none.
```

**59. `shouldReload`** — depth 5 · orphan-root

```text
🚀 shouldReload(…): boolean [projects/caelundas/caelundas-web/src/routes/index.tsx:50]
  └─> answerReload(search: LinkSearch, options: Readonly<{ isPreload: boolean; }>): boolean [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-index-calendar/calendar-follow.utilities.ts:17]
     ↳ Records the link a navigation asked for, and answers whether to reload: for another link, or while a load runs.
    └─> getCalendarReloadKey(search: Readonly<Record<string, unknown>>): string [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:150]
       ↳ The route reloads for what the layout it opens on reads of the search, not for a sky or strip change, or a look.
      └─> readOpeningLayout(named: LayoutName | undefined): LayoutName | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities.ts:54]
         ↳ The layout the link names, else the one the page opens on; none without a page to measure.
        └─> readWideViewport(): boolean | undefined [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/use-wide-viewport.utilities.ts:8]
           ↳ Whether the page is tablet-wide; undefined without a page to measure, as on a server.
```

**60. `loader`** — depth ≥ 5 · orphan-root

```text
🚀 loader(…): Promise<CalendarData> [projects/caelundas/caelundas-web/src/routes/index.tsx:56]
  └─> readFollowing(…): Promise<TLoaded> [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-index-calendar/calendar-follow.utilities.ts:41]
     ↳ Reads the link, then each later link a navigation asked for, until the last read is the last link asked for.
    └─> getCalendarReloadKey(search: Readonly<Record<string, unknown>>): string [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:150]
       ↳ The route reloads for what the layout it opens on reads of the search, not for a sky or strip change, or a look.
      └─> readOpeningLayout(named: LayoutName | undefined): LayoutName | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities.ts:54]
         ↳ The layout the link names, else the one the page opens on; none without a page to measure.
        └─> readWideViewport(): boolean | undefined [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/use-wide-viewport.utilities.ts:8]
           ↳ Whether the page is tablet-wide; undefined without a page to measure, as on a server.
```

**61. `resetSkyfieldPlayback`** — depth ≥ 4 · orphan-root

```text
🚀 resetSkyfieldPlayback(): void [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities.ts:111]
   ↳ Resets Skyfield playback to the start of the active date range and pauses.
  └─> syncLiveBodyDetails(timeMs: number): void [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities.ts:381]
     ↳ Publishes interpolated body details for `timeMs` without clobbering constellation metadata.
    └─> interpolateBodyDetails(…): SkyfieldBodyDetail[] [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities.ts:274]
       ↳ Linearly interpolates body metadata between two bracket keyframes at `timeMs`.
      └─> clampNumber(value: number, minimum: number, maximum: number): number [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-geometry.utilities.ts:22]
         ↳ Clamps a number to `[minimum, maximum]`.
```

**62. `toggleSkyfieldPlayback`** — depth ≥ 4 · orphan-root

```text
🚀 toggleSkyfieldPlayback(): void [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities.ts:209]
   ↳ Toggles Skyfield playback between playing and paused (restarting from start if at end).
  └─> syncLiveBodyDetails(timeMs: number): void [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities.ts:381]
     ↳ Publishes interpolated body details for `timeMs` without clobbering constellation metadata.
    └─> interpolateBodyDetails(…): SkyfieldBodyDetail[] [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities.ts:274]
       ↳ Linearly interpolates body metadata between two bracket keyframes at `timeMs`.
      └─> clampNumber(value: number, minimum: number, maximum: number): number [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-geometry.utilities.ts:22]
         ↳ Clamps a number to `[minimum, maximum]`.
```

**63. `select`** — depth ≥ 4 · orphan-root

```text
🚀 select(…): SkyfieldCameraState [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-camera/use-skyfield-camera.ts:79]
  └─> readTargetCamera(…): SkyfieldCameraState [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-camera/use-skyfield-camera.ts:328]
     ↳ Reads the target Skyfield camera pose from router search parameters.
    └─> parseLayoutName(value: unknown): LayoutName | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities.ts:40]
       ↳ Reads a value as a layout, or nothing; an old link may spell it in capitals.
      └─> toLowerText(value: unknown): unknown [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities.ts:65]
         ↳ A text in lowercase, any other value as it is.
```

**64. `select`** — depth ≥ 4 · orphan-root

```text
🚀 select(…): SkyfieldDrawing [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/use-skyfield.ts:67]
  └─> toSkyfieldDrawing(…): SkyfieldDrawing [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/use-skyfield.ts:341]
     ↳ The link's settings but its opacities, which the page applies, so an opacity change leaves the sky as it is.
    └─> parseLayoutName(value: unknown): LayoutName | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities.ts:40]
       ↳ Reads a value as a layout, or nothing; an old link may spell it in capitals.
      └─> toLowerText(value: unknown): unknown [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities.ts:65]
         ↳ A text in lowercase, any other value as it is.
```

**65. `EventGlyphs`** — depth ≥ 4 · orphan-root

```text
🚀 EventGlyphs(properties: Readonly<EventGlyphsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-glyphs/event-glyphs.tsx:24]
   ↳ Draws an event's symbols as icons, one per symbol in order; a symbol with no icon is drawn as written.
  └─> useEventIcons(): UseEventIconsResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-glyphs/hooks/use-event-icons/use-event-icons.ts:18]
     ↳ Splits an event's symbols into icons, one per symbol in order, and text for what has no icon.
    └─> useSymbolIcons(): UseSymbolIconsResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-glyphs/hooks/use-event-icons/hooks/use-symbol-icons/use-symbol-icons.ts:22]
       ↳ Finds the icon files a symbol is drawn with, and the icons they make.
      └─> useCallback(…)(…): { files: readonly (string | undefined)[]; length: number; } [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-glyphs/hooks/use-event-icons/hooks/use-symbol-icons/use-symbol-icons.ts:27]
```

**66. `TagLead`** — depth 4 · orphan-root

```text
🚀 TagLead(properties: Readonly<TagLeadProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/tag-lead/tag-lead.tsx:31]
   ↳ Renders the symbol that leads a name: its glyph or emoji by the calendar's setting, else its icon, else the generic tag…
  └─> useTagLead(icon: string | undefined, label: string): UseTagLeadResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/tag-lead/hooks/use-tag-lead/use-tag-lead.ts:17]
     ↳ Gives what leads a name: its symbol, else the icon its name implies, else its icon, else the generic tag icon.
    └─> useIconName(name: string | undefined): UseIconNameResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/tag-icon/hooks/use-icon-name/use-icon-name.ts:10]
       ↳ Finds the lucide icon of a name, when lucide has one.
      └─> find(…)(…): boolean [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/tag-icon/hooks/use-icon-name/use-icon-name.ts:14]
```

**67. `createPickModel`** — depth ≥ 4 · orphan-root

```text
🚀 createPickModel(…): PickModel [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:74]
   ↳ How a multi-pick list settles picks: branch boxes pick or clear their rows and show their state; a pick reads as all…
  └─> listBranchTargets(…): Map<string, string[]> [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:161]
     ↳ Each branch above rows that can be picked, with those rows: those that can be picked and hold none that can be…
    └─> listPostOrder(items: readonly CascaderNode[]): CascaderNode[] [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:188]
       ↳ Every node of the trees, each after the nodes beneath it.
      └─> map(…)(…): { node: CascaderNode<unknown>; visited: boolean; } [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:190]
```

**68. `settle`** — depth ≥ 4 · orphan-root

```text
🚀 settle(next: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:101]
  └─> settleFullBranches(…): string[] [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:253]
     ↳ The values to keep after a change: full branches go back out, and a cleared one takes its rows.
    └─> listPostOrder(items: readonly CascaderNode[]): CascaderNode[] [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:188]
       ↳ Every node of the trees, each after the nodes beneath it.
      └─> map(…)(…): { node: CascaderNode<unknown>; visited: boolean; } [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:190]
```

**69. `listRows`** — depth ≥ 4 · orphan-root

```text
🚀 listRows(…): QueryMenuRow[] [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:92]
   ↳ The rows to draw: open branches' rows as a tree, or every kept match flat while searching.
  └─> listMatchRows(…): QueryMenuRow[] [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:50]
     ↳ The rows of each kept match of a search, flat; a name found beneath two branches names its branch.
    └─> matchesQuery(node: CascaderNode, query: string): boolean [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:148]
       ↳ Whether an item's name, note or keywords hold every word of the search.
      └─> every(…)(word: string): boolean [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:157]
```

**70. `pressRow`** — depth ≥ 4 · orphan-root

```text
🚀 pressRow(row: QueryMenuRow, toggleOpen: () => void): void [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:118]
  └─> pickRow(…): void [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:191]
     ↳ Picks a row: several tick it on or off, one replaces the pick.
    └─> toggleValue(value: readonly string[], one: string): string[] [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:272]
       ↳ The values with one added, or taken away when it is there.
      └─> filter(…)(entry: string): boolean [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:274]
```

**71. `QueryMenuTree`** — depth ≥ 4 · orphan-root

```text
🚀 QueryMenuTree(properties: Readonly<QueryMenuTreeProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-menu-tree/query-menu-tree.tsx:45]
   ↳ Renders a searchable tree of options, opened and closed by a caret or the keys, picked by a press or Enter.
  └─> useQueryMenuTree(): UseQueryMenuTreeResult [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:32]
     ↳ Gives how a menu's tree finds, keeps, opens, picks and draws its rows, and what a press or a key does.
    └─> useQueryMenuPress(): UseQueryMenuPressResult [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:18]
       ↳ Gives what a list does when a pick changes, and how its rows, picks and settings are read.
      └─> useQueryMenuItems(): UseQueryMenuItemsResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-query-menu-items/use-query-menu-items.ts:9]
         ↳ Gives how a cascader's rows are found, kept, opened and drawn.
```

**72. `toDateSearch`** — depth ≥ 4 · orphan-root

```text
🚀 toDateSearch(layout: LayoutName, range: DateRangeValue): DateSearch [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:48]
   ↳ The link's window for a range: the first day and last of a range layout, the timeline's fitting scale, or the first day.
  └─> fitScale(range: DateRangeValue): TimelineScale [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:106]
     ↳ The smallest timeline scale whose span, opened on a range's first day, holds it all.
    └─> parseCalendarDate(date: string | undefined, today: Date): Date [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities.ts:164]
       ↳ Reads a `YYYY-MM-DD` search parameter as the day the calendar shows, defaulting to today's date where the page is open.
      └─> anchorDay(year: number, monthIndex: number, day: number): Date [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities.ts:211]
         ↳ Anchors a calendar day at noon UTC, which falls on that same day in every zone from UTC-11 to UTC+11.
```

**73. `getPickerRange`** — depth 4 · orphan-root

```text
🚀 getPickerRange(…): DateRangeValue [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:237]
   ↳ The days a layout shows now, which the picker opens on: the month layout's own month, not its leading and trailing days.
  └─> getPeriod(mode: DatePickerMode, day: string, offset?: number): DateRangeValue [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:212]
     ↳ The span of a mode that holds a day, moved a number of spans along.
    └─> getMonthSpan(day: string, months: number, offset: number): DateRangeValue [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:193]
       ↳ The days from the first of a span's months to the day before the month after the last.
      └─> toDay(instant: number): string [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:372]
         ↳ A UTC instant as its `YYYY-MM-DD` day.
```

**74. `getRangeMode`** — depth 4 · orphan-root

```text
🚀 getRangeMode(range: DateRangeValue): DatePickerMode [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:262]
   ↳ The finest mode whose span the range is, or the day mode for a range that is none of them.
  └─> getPeriod(mode: DatePickerMode, day: string, offset?: number): DateRangeValue [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:212]
     ↳ The span of a mode that holds a day, moved a number of spans along.
    └─> getMonthSpan(day: string, months: number, offset: number): DateRangeValue [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:193]
       ↳ The days from the first of a span's months to the day before the month after the last.
      └─> toDay(instant: number): string [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:372]
         ↳ A UTC instant as its `YYYY-MM-DD` day.
```

**75. `listPeriodCells`** — depth 4 · orphan-root

```text
🚀 listPeriodCells(mode: GridMode, cursor: number): PeriodCell[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:300]
   ↳ The cells of the month or year grid at a cursor: the year, or the first year of twelve.
  └─> getPeriod(mode: DatePickerMode, day: string, offset?: number): DateRangeValue [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:212]
     ↳ The span of a mode that holds a day, moved a number of spans along.
    └─> getMonthSpan(day: string, months: number, offset: number): DateRangeValue [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:193]
       ↳ The days from the first of a span's months to the day before the month after the last.
      └─> toDay(instant: number): string [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:372]
         ↳ A UTC instant as its `YYYY-MM-DD` day.
```

**76. `listWeekCells`** — depth 4 · orphan-root

```text
🚀 listWeekCells(cursor: string): PeriodCell[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:329]
   ↳ The weeks, Sunday to Saturday, that touch the month a cursor opens: one pill each.
  └─> getPeriod(mode: DatePickerMode, day: string, offset?: number): DateRangeValue [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:212]
     ↳ The span of a mode that holds a day, moved a number of spans along.
    └─> getMonthSpan(day: string, months: number, offset: number): DateRangeValue [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:193]
       ↳ The days from the first of a span's months to the day before the month after the last.
      └─> toDay(instant: number): string [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:372]
         ↳ A UTC instant as its `YYYY-MM-DD` day.
```

**77. `shiftMonthCursor`** — depth 4 · orphan-root

```text
🚀 shiftMonthCursor(cursor: string, direction: -1 | 1): string [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:365]
   ↳ Where the arrows move the week grid's cursor: a month.
  └─> getPeriod(mode: DatePickerMode, day: string, offset?: number): DateRangeValue [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:212]
     ↳ The span of a mode that holds a day, moved a number of spans along.
    └─> getMonthSpan(day: string, months: number, offset: number): DateRangeValue [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:193]
       ↳ The days from the first of a span's months to the day before the month after the last.
      └─> toDay(instant: number): string [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:372]
         ↳ A UTC instant as its `YYYY-MM-DD` day.
```

**78. `dropUnofferedTags`** — depth 4 · orphan-root

```text
🚀 dropUnofferedTags(…): Partial<QueryParameters> | undefined [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/hooks/use-unoffered-tags/use-unoffered-tags.ts:104]
   ↳ What the link changes to drop the tags a menu leaves out; nothing when none is named.
  └─> cleanGrouping(…): readonly EventGroupLevelInput[] | undefined [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/hooks/use-unoffered-tags/use-unoffered-tags.ts:62]
     ↳ The grouping without the levels that name an unoffered tag and keep none of their picks; the same list when none was…
    └─> keepLevel(…): EventGroupLevelInput | undefined [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/hooks/use-unoffered-tags/use-unoffered-tags.ts:157]
       ↳ A level without the tags the menu leaves out, or nothing when it names only such tags.
      └─> keepPicks(…): readonly Pick[] [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/hooks/use-unoffered-tags/use-unoffered-tags.ts:184]
         ↳ The picks without the unoffered ones; the same list when none was left out.
```

**79. `TagPills`** — depth ≥ 4 · orphan-root

```text
🚀 TagPills(properties: Readonly<TagPillsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/tag-pills/tag-pills.tsx:24]
   ↳ Draws each tag as a pill tinted in its tree's color, with its path from the root as the title.
  └─> usePill(): UsePillResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-pill/use-pill.ts:20]
     ↳ Gives the properties that set a pill to draw a group or a tag.
    └─> useNameTint(): UseNameTintResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-name-tint/use-name-tint.ts:13]
       ↳ Gives a colored event's name tint, as the calendar's pills draw it.
      └─> useCallback(…)(color: null | string, percent?: number): CSSProperties | undefined [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-name-tint/use-name-tint.ts:18]
```

**80. `EventCard`** — depth ≥ 4 · orphan-root

```text
🚀 EventCard(properties: Readonly<EventCardProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/event-card/event-card.tsx:26]
   ↳ Renders an event's hover card: its symbols, English name, when it is, and tags as pills, laid out by the card it sits…
  └─> useEventFormat(): UseEventFormatResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/use-event-format.ts:18]
     ↳ Writes event times, ranges, spans and durations, day headings, and the full description screen readers get.
    └─> useEventStamps(): UseEventStampsResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:10]
       ↳ Gives the writers of an instant in a zone: its year, its time of day, and its day and time.
      └─> useCallback(…)(date: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:19]
```

**81. `anonymous`** — depth 4 · orphan-root

```text
🚀 anonymous(): Promise<CalendarEventRecord[]> [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-aspect-event/use-skyfield-aspect-event.ts:260]
  └─> findEventPage(query: EventsReadQuery & { page: PageQuery; }): Promise<EventPageRead> [projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:91]
     ↳ Reads one page of events through `calendarEvents`, once per query.
    └─> readCalendarEvents(calls: readonly CalendarEventsCall[]): Promise<CalendarEventsRead[]> [projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:214]
       ↳ Reads one or more `calendarEvents` queries in a single aliased GraphQL HTTP request, coalescing microtask calls and…
      └─> readBatchAlias(…): Promise<CalendarEventsRead> [projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:413]
         ↳ Extracts one alias answer from a batched `calendarEvents` response.
```

**82. `listener`** — depth ≥ 4 · orphan-root

```text
🚀 listener(event: WheelEvent): void [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/use-skyfield-explorer.ts:140]
  └─> handleWheelGesture(…): void [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/use-skyfield-explorer.ts:377]
     ↳ Handles wheel/pinch zoom and two-finger wheel panning.
    └─> schedulePreview(…): void [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/use-skyfield-explorer.ts:421]
       ↳ Publishes a 60fps live camera preview and schedules a debounced URL commit.
      └─> publishLiveSkyfieldCamera(pose: Readonly<SkyfieldCameraPose>): void [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-store.utilities.ts:69]
         ↳ Notifies live camera subscribers immediately during continuous drag/wheel gestures.
```

**83. `endDrag`** — depth ≥ 4 · orphan-root

```text
🚀 endDrag(event: PointerEvent<HTMLDivElement>): void [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/use-skyfield-explorer.ts:239]
  └─> finishPointerDrag(…): void [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/use-skyfield-explorer.ts:271]
     ↳ Completes a pointer drag or triggers click-to-focus on a celestial body.
    └─> computeFocusTarget(…): SkyfieldFocusTarget [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-geometry.utilities.ts:33]
       ↳ Computes camera link parameters that center an equatorial point in the full-dome skyfield.
      └─> readBaseLocalSiderealDegrees(): number [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-geometry.utilities.ts:98]
         ↳ Reads the base local sidereal angle from the active full-dome SVG, or estimates it from now.
```

**84. `onPointerMove`** — depth ≥ 4 · orphan-root

```text
🚀 onPointerMove(event: PointerEvent<HTMLDivElement>): void [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/use-skyfield-explorer.ts:259]
  └─> handlePointerMove(…): void [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/use-skyfield-explorer.ts:327]
     ↳ Handles pointer movement for dragging or hover hit-testing.
    └─> schedulePreview(…): void [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/use-skyfield-explorer.ts:421]
       ↳ Publishes a 60fps live camera preview and schedules a debounced URL commit.
      └─> publishLiveSkyfieldCamera(pose: Readonly<SkyfieldCameraPose>): void [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-store.utilities.ts:69]
         ↳ Notifies live camera subscribers immediately during continuous drag/wheel gestures.
```

**85. `dropHiddenSorts`** — depth 4 · orphan-root

```text
🚀 dropHiddenSorts(…): readonly QuerySortLevel[] | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-query/hooks/use-select-strip-scope/use-select-strip-scope.ts:39]
   ↳ The sorts left once columns are unselected: Tags, Event count and metrics stay, the rest only with their column; none…
  └─> isSortOfColumn(…): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-query/hooks/use-select-strip-scope/use-select-strip-scope.ts:69]
     ↳ Whether a sort needs no column, or the one it orders by is among those offered.
    └─> some(…)(root: EventGroupField): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-query/hooks/use-select-strip-scope/use-select-strip-scope.ts:85]
      └─> some(…)(node: GroupNodeOption): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-query/hooks/use-select-strip-scope/use-select-strip-scope.ts:86]
```

**86. `replaceSortAt`** — depth 4 · orphan-root

```text
🚀 replaceSortAt(…): QuerySortLevel[] [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:256]
   ↳ The sorts after the one at an index is replaced by a picked value, keeping its place and direction.
  └─> parseSortToken(token: string): QuerySortLevel | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:211]
     ↳ The sort a ticked value names, ascending, or nothing for a stale value.
    └─> parseMetrics(value: unknown): string[] | undefined [projects/caelundas/caelundas-web/src/components/query-bar/metric-slugs.utilities.ts:11]
       ↳ Reads a link's metrics, a slug or a list: old names become slugs; non-slugs and repeats are dropped.
      └─> toMetricSlug(value: unknown): string | undefined [projects/caelundas/caelundas-web/src/components/query-bar/metric-slugs.utilities.ts:30]
         ↳ A metric's slug as a link wrote it: a slug, or an old name taken for its slug; nothing for anything else.
```

**87. `toSorts`** — depth 4 · orphan-root

```text
🚀 toSorts(next: readonly string[], previous: readonly QuerySortLevel[]): QuerySortLevel[] [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:366]
   ↳ The sorts after a list click: sorts still ticked keep their place and direction, newly ticked ones follow, ascending;…
  └─> parseSortToken(token: string): QuerySortLevel | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:211]
     ↳ The sort a ticked value names, ascending, or nothing for a stale value.
    └─> parseMetrics(value: unknown): string[] | undefined [projects/caelundas/caelundas-web/src/components/query-bar/metric-slugs.utilities.ts:11]
       ↳ Reads a link's metrics, a slug or a list: old names become slugs; non-slugs and repeats are dropped.
      └─> toMetricSlug(value: unknown): string | undefined [projects/caelundas/caelundas-web/src/components/query-bar/metric-slugs.utilities.ts:30]
         ↳ A metric's slug as a link wrote it: a slug, or an old name taken for its slug; nothing for anything else.
```

**88. `EventMenuSubmenu`** — depth ≥ 4 · orphan-root

```text
🚀 EventMenuSubmenu(properties: Readonly<EventMenuSubmenuProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/components/event-menu-submenu/event-menu-submenu.tsx:37]
   ↳ Renders one submenu of the event menu, its tags then its timings; with nothing to offer it renders nothing.
  └─> useEventMenuSubmenu(): UseEventMenuSubmenuResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/components/event-menu-submenu/hooks/use-event-menu-submenu/use-event-menu-submenu.ts:19]
     ↳ Gives the event submenu's tag tree, tag change diffing, and timing item renderer.
    └─> useEventTagChanges(): UseEventTagChangesResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/components/event-menu-submenu/hooks/use-event-tag-changes/use-event-tag-changes.ts:11]
       ↳ Gives the diff of a tag picker's selection against an event menu's rows.
      └─> useCallback(…)(…): { checked: boolean; id: string; }[] [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/components/event-menu-submenu/hooks/use-event-tag-changes/use-event-tag-changes.ts:18]
```

**89. `EventCalendarBlock`** — depth ≥ 4 · orphan-root

```text
🚀 EventCalendarBlock(properties: Readonly<EventCalendarBlockProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-calendar/components/event-calendar-block/event-calendar-block.tsx:29]
   ↳ Draws one event as a card at its own start, with its times and its right-click menu.
  └─> useEventFormat(): UseEventFormatResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/use-event-format.ts:18]
     ↳ Writes event times, ranges, spans and durations, day headings, and the full description screen readers get.
    └─> useEventStamps(): UseEventStampsResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:10]
       ↳ Gives the writers of an instant in a zone: its year, its time of day, and its day and time.
      └─> useCallback(…)(date: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:19]
```

**90. `EventCalendarList`** — depth ≥ 4 · orphan-root

```text
🚀 EventCalendarList(properties: Readonly<EventCalendarListProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-calendar/components/event-calendar-list/event-calendar-list.tsx:29]
   ↳ Draws an event as a row of its time, its pill and the hover card, under a right click menu.
  └─> useEventFormat(): UseEventFormatResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/use-event-format.ts:18]
     ↳ Writes event times, ranges, spans and durations, day headings, and the full description screen readers get.
    └─> useEventStamps(): UseEventStampsResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:10]
       ↳ Gives the writers of an instant in a zone: its year, its time of day, and its day and time.
      └─> useCallback(…)(date: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:19]
```

**91. `EventGroupCalendarCard`** — depth ≥ 4 · orphan-root

```text
🚀 EventGroupCalendarCard(properties: Readonly<EventGroupCalendarCardProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-group-calendar/components/event-group-calendar-card/event-group-calendar-card.tsx:42]
   ↳ Draws a group as its pill; open, or filling its time, the pill heads a card of what it holds.
  └─> useOpenGroups(): UseOpenGroupsResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-open-groups/use-open-groups.ts:18]
     ↳ Decides which group cards start open, how a card is classed and tinted, and how opening toggles.
    └─> useNameTint(): UseNameTintResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-name-tint/use-name-tint.ts:13]
       ↳ Gives a colored event's name tint, as the calendar's pills draw it.
      └─> useCallback(…)(color: null | string, percent?: number): CSSProperties | undefined [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-name-tint/use-name-tint.ts:18]
```

**92. `CalendarBlockSpans`** — depth ≥ 4 · orphan-root

```text
🚀 CalendarBlockSpans(properties: Readonly<CalendarBlockSpansProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-group-calendar/components/event-group-calendar-block/components/calendar-block-spans/calendar-block-spans.tsx:40]
   ↳ Draws events or subgroups as a time grid: cards at their start and length, in lanes where they overlap, each subgroup's…
  └─> useGroupBlock(): UseGroupBlockResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-group-block/use-group-block.ts:20]
     ↳ Places a group block's subgroup spans as a time grid: each span's range, percent position and lane.
    └─> useBlockSpans(): UseBlockSpansResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-group-block/hooks/use-block-spans/use-block-spans.ts:19]
       ↳ Gives the spans of subgroups, and the style that places a span in its block.
      └─> useCallback(…)(groups: readonly EventGroupNode[]): GroupSpan[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-group-block/hooks/use-block-spans/use-block-spans.ts:29]
```

**93. `TimeLabelMenu`** — depth ≥ 4 · orphan-root

```text
🚀 TimeLabelMenu(properties: Readonly<TimeLabelMenuProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/time-label/components/time-label-menu/time-label-menu.tsx:44]
   ↳ A right-click menu on its children: the levels they open, the current one left out.
  └─> useTimeLabelLevels(): UseTimeLabelLevelsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/time-label/components/time-label-menu/hooks/use-time-label-levels/use-time-label-levels.ts:16]
     ↳ Gives the levels a time label's menu opens, the current one marked.
    └─> useCallback(…)(current: TimeLabelLevel): TimeLabelLevelItem[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/time-label/components/time-label-menu/hooks/use-time-label-levels/use-time-label-levels.ts:21]
      └─> map(…)(…): { Icon: LucideIcon; isCurrent: boolean; label: string; level: "day" | "week" | "month"; } [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/time-label/components/time-label-menu/hooks/use-time-label-levels/use-time-label-levels.ts:22]
```

**94. `EventRow`** — depth ≥ 4 · orphan-root

```text
🚀 EventRow(properties: Readonly<EventRowProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/event-row-list/components/event-row/event-row.tsx:34]
   ↳ Renders one event as a list row: time, color, symbols, name, then its duration and tags as pills.
  └─> useEventFormat(): UseEventFormatResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/use-event-format.ts:18]
     ↳ Writes event times, ranges, spans and durations, day headings, and the full description screen readers get.
    └─> useEventStamps(): UseEventStampsResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:10]
       ↳ Gives the writers of an instant in a zone: its year, its time of day, and its day and time.
      └─> useCallback(…)(date: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:19]
```

**95. `VirtualList`** — depth ≥ 4 · orphan-root

```text
🚀 VirtualList<Row>(properties: Readonly<VirtualListProperties<Row>>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/event-row-list/components/virtual-list/virtual-list.tsx:44]
   ↳ Renders a vertical list drawing only the rows in view plus a few on each side, with a spacer keeping the scrollbar true.
  └─> useViewportSize(viewport: HTMLElement | null): UseViewportSizeResult [projects/caelundas/caelundas-web/src/components/layouts/components/event-row-list/components/virtual-list/hooks/use-viewport-size/use-viewport-size.ts:15]
     ↳ Gives the size of an element, as often as it changes; a phone's screen of rows until it is measured.
    └─> useEffect(…)(): () => void [projects/caelundas/caelundas-web/src/components/layouts/components/event-row-list/components/virtual-list/hooks/use-viewport-size/use-viewport-size.ts:29]
      └─> anonymous(entries: ResizeObserverEntry[]): void [projects/caelundas/caelundas-web/src/components/layouts/components/event-row-list/components/virtual-list/hooks/use-viewport-size/use-viewport-size.ts:30]
```

**96. `SkeletonChartCard`** — depth 4 · orphan-root

```text
🚀 SkeletonChartCard(properties: Readonly<SkeletonChartCardProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-skeleton/components/skeleton-chart-card/skeleton-chart-card.tsx:24]
   ↳ Draws a chart: its icon, name and sort button, a note, and a plot of ruled columns of varied height with axis labels.
  └─> useListKeys(prefix: string, count: number): UseListKeysResult [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:10]
     ↳ Names the items of a list that never reorders, so each can be a key.
    └─> useMemo(…)(): string[] [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:15]
      └─> from(…)(_: unknown, index: number): string [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:16]
```

**97. `SkeletonTotalCard`** — depth 4 · orphan-root

```text
🚀 SkeletonTotalCard(properties: Readonly<SkeletonTotalCardProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-skeleton/components/skeleton-total-card/skeleton-total-card.tsx:23]
   ↳ Draws a Totals card: its icon and name, a large value, a note, and a bordered subtotal for each group with a share bar.
  └─> useListKeys(prefix: string, count: number): UseListKeysResult [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:10]
     ↳ Names the items of a list that never reorders, so each can be a key.
    └─> useMemo(…)(): string[] [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:15]
      └─> from(…)(_: unknown, index: number): string [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:16]
```

**98. `LayoutSkeleton`** — depth 4 · orphan-root

```text
🚀 LayoutSkeleton(properties: Readonly<LayoutSkeletonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-skeleton/layout-skeleton.tsx:35]
   ↳ Renders the grid of blocks a metric layout shows while it loads: the Charts' chart cards or the Totals' cards.
  └─> useListKeys(prefix: string, count: number): UseListKeysResult [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:10]
     ↳ Names the items of a list that never reorders, so each can be a key.
    └─> useMemo(…)(): string[] [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:15]
      └─> from(…)(_: unknown, index: number): string [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:16]
```

**99. `LayoutDatabaseTableSkeleton`** — depth 4 · orphan-root

```text
🚀 LayoutDatabaseTableSkeleton(properties: Readonly<LayoutDatabaseTableSkeletonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-database-table-skeleton/layout-database-table-skeleton.tsx:29]
   ↳ Draws column heads, then group rows with count pills and event rows with name and time pills.
  └─> useListKeys(prefix: string, count: number): UseListKeysResult [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:10]
     ↳ Names the items of a list that never reorders, so each can be a key.
    └─> useMemo(…)(): string[] [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:15]
      └─> from(…)(_: unknown, index: number): string [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:16]
```

**100. `TableTagCell`** — depth ≥ 4 · orphan-root

```text
🚀 TableTagCell(properties: Readonly<TableTagCellProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/event-database/components/table-tag-cell/table-tag-cell.tsx:23]
   ↳ Renders the tags an event has beneath a path, each as an opaque pill of its icon or symbol and its name.
  └─> useTable(): UseTableResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table/use-table.ts:19]
     ↳ Resolves the table's columns and widths, and writes each event's cell text, time and day listing.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:13]
       ↳ Writes zoned midnights and tells a whole month.
      └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:18]
```

**101. `EventDatabase`** — depth ≥ 4 · orphan-root

```text
🚀 EventDatabase(properties: Readonly<EventDatabaseProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/event-database/event-database.tsx:28]
   ↳ Renders what a column shows of an event, in a cell of its row.
  └─> useTable(): UseTableResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table/use-table.ts:19]
     ↳ Resolves the table's columns and widths, and writes each event's cell text, time and day listing.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:13]
       ↳ Writes zoned midnights and tells a whole month.
      └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:18]
```

**102. `EventGroupDatabase`** — depth ≥ 4 · orphan-root

```text
🚀 EventGroupDatabase(properties: Readonly<EventGroupDatabaseProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/event-group-database/event-group-database.tsx:37]
   ↳ Renders what a column shows of a group, in a cell of its row.
  └─> useTableGroupRow(): UseTableGroupRowResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table-group-row/use-table-group-row.ts:22]
     ↳ Places each group row's color, name tint, header height, indent and sticky top.
    └─> useColorDerive(): UseColorDeriveResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-color-derive/use-color-derive.ts:11]
       ↳ Derives a child's color from its parent's, spreading hue across siblings, and reads `#rrggbb` or oklch colors.
      └─> useCallback(…)(…): string [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-color-derive/use-color-derive.ts:17]
```

**103. `TableMoreRow`** — depth ≥ 4 · orphan-root

```text
🚀 TableMoreRow(properties: Readonly<TableMoreRowProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-more-row/table-more-row.tsx:23]
   ↳ Renders one button across its row that loads a list's next page when pressed.
  └─> useTableGroupRow(): UseTableGroupRowResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table-group-row/use-table-group-row.ts:22]
     ↳ Places each group row's color, name tint, header height, indent and sticky top.
    └─> useColorDerive(): UseColorDeriveResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-color-derive/use-color-derive.ts:11]
       ↳ Derives a child's color from its parent's, spreading hue across siblings, and reads `#rrggbb` or oklch colors.
      └─> useCallback(…)(…): string [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-color-derive/use-color-derive.ts:17]
```

**104. `TableBodyRows`** — depth ≥ 4 · orphan-root

```text
🚀 TableBodyRows(properties: Readonly<TableBodyRowsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-body-rows/table-body-rows.tsx:45]
   ↳ Renders each row as a group, a button that loads more, or an event.
  └─> useTable(): UseTableResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table/use-table.ts:19]
     ↳ Resolves the table's columns and widths, and writes each event's cell text, time and day listing.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:13]
       ↳ Writes zoned midnights and tells a whole month.
      └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:18]
```

**105. `TableHeaderCell`** — depth ≥ 4 · orphan-root

```text
🚀 TableHeaderCell(properties: Readonly<TableHeaderCellProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-head-strip/components/table-header-cell/table-header-cell.tsx:43]
   ↳ Renders a column's name as a pill with its sort arrow and a menu to sort, move, or deselect it.
  └─> useTable(): UseTableResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table/use-table.ts:19]
     ↳ Resolves the table's columns and widths, and writes each event's cell text, time and day listing.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:13]
       ↳ Writes zoned midnights and tells a whole month.
      └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:18]
```

**106. `LayoutTimelineSkeleton`** — depth 4 · orphan-root

```text
🚀 LayoutTimelineSkeleton(properties: Readonly<LayoutTimelineSkeletonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-timeline-skeleton/layout-timeline-skeleton.tsx:28]
   ↳ Draws the timeline's list of groups with their counts beside a time scale and a bar on each row.
  └─> useListKeys(prefix: string, count: number): UseListKeysResult [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:10]
     ↳ Names the items of a list that never reorders, so each can be a key.
    └─> useMemo(…)(): string[] [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:15]
      └─> from(…)(_: unknown, index: number): string [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:16]
```

**107. `EventGroupTimeline`** — depth ≥ 4 · orphan-root

```text
🚀 EventGroupTimeline(properties: Readonly<EventGroupTimelineProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/event-group-timeline/event-group-timeline.tsx:46]
   ↳ Renders a timeline row's name, led by its own symbol and tinted with its group's color; a lane with no name stays blank.
  └─> useEventGroupTimeline(): UseEventGroupTimelineResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/event-group-timeline/hooks/use-event-group-timeline/use-event-group-timeline.ts:15]
     ↳ Draws a group row's caret and its name pill's class and tint.
    └─> useNameTint(): UseNameTintResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-name-tint/use-name-tint.ts:13]
       ↳ Gives a colored event's name tint, as the calendar's pills draw it.
      └─> useCallback(…)(color: null | string, percent?: number): CSSProperties | undefined [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-name-tint/use-name-tint.ts:18]
```

**108. `countActiveEventFilterRules`** — depth 4 · orphan-root

```text
🚀 countActiveEventFilterRules(node: EventFilterNode): number [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-event-filter-tree/use-event-filter-tree.ts:40]
   ↳ Counts the rules in a tree that are finished, which are the ones the query applies, however deeply they are nested.
  └─> toEventFilterInput(…): EventFilterGroupInput | null [projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:267]
     ↳ Writes the filter tree as the API's filter input, leaving out unfinished rules and empty groups; an empty tree answers…
    └─> toRuleInput(…): EventFilterRuleInput | null [projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:468]
       ↳ Writes one rule, or answers `null` while it is not finished: a range needs both ends.
      └─> toRuleValues(value: EventFilterValue | undefined): string[] [projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:498]
         ↳ Writes the values a rule holds as text, dropping the empty ones.
```

**109. `search`** — depth ≥ 4 · orphan-root

```text
🚀 search(…): QueryParameters [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-query/use-select-query.ts:50]
  └─> toColumnsSearch(…): QueryParameters [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-query/use-select-query.ts:71]
     ↳ The link after a column change: a column no longer shown keeps no sort, and the first page returns.
    └─> toUrlSorts(levels: readonly QuerySortLevel[] | undefined): undefined | UrlSort[] [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:387]
       ↳ The link's sorts for sort levels; a missing direction is ascending.
      └─> toUrlSort(level: QuerySortLevel): UrlSort [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:407]
         ↳ The link's sort for a level.
```

**110. `createEventFilterFields`** — depth 4 · orphan-root

```text
🚀 createEventFilterFields(facets: readonly FacetFieldsFragment[]): EventFilterField[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-event-filter-fields/use-event-filter-fields.ts:55]
   ↳ Builds the filter fields: one per tag root in the facets, then the derived fields; a root named like one of those is…
  └─> toTagField(facet: FacetFieldsFragment): EventFilterField [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-event-filter-fields/use-event-filter-fields.ts:97]
     ↳ Builds the field for one tag root, its offered tags labeled as the API answers them.
    └─> isNumericFacet(facet: FacetFieldsFragment): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-event-filter-fields/use-event-filter-fields.ts:91]
       ↳ Whether every tag beneath a root ends in a number, such as "Harmonic 6", so the root reads as a number to compare.
      └─> every(…)(…): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-event-filter-fields/use-event-filter-fields.ts:92]
```

**111. `setOperator`** — depth ≥ 4 · orphan-root

```text
🚀 setOperator(…): EventFilterGroup [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:187]
   ↳ The tree with a rule on another operator; its value stays only for an operator that takes the same kind.
  └─> rewrite(…)(…): { operator: string; value: EventFilterValue | undefined; id: string; negated?: boolean; path: string[]; type: "rule"; } [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:196]
    └─> getArity(field: Readonly<EventFilterField>, operator: string): string [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:63]
       ↳ The kind of value an operator takes: none, one, a list, or a range.
      └─> find(…)(candidate: EventFilterOperator): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:65]
```

**112. `DatePickerFooter`** — depth ≥ 4 · orphan-root

```text
🚀 DatePickerFooter(properties: Readonly<DatePickerFooterProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/components/date-picker-footer/date-picker-footer.tsx:28]
   ↳ Renders the range as text with its day count, a hint, and a Go to today button.
  └─> useCalendarDatePicker(): UseCalendarDatePickerResult [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:37]
     ↳ Gives the date picker's periods, grids, labels and links: what a range, a layout and a mode say.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:13]
       ↳ Writes zoned midnights and tells a whole month.
      └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:18]
```

**113. `DatePickerModes`** — depth ≥ 4 · orphan-root

```text
🚀 DatePickerModes(properties: Readonly<DatePickerModesProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/components/date-picker-modes/date-picker-modes.tsx:30]
   ↳ Renders the strip of modes, from Day to Year, that sets how a click picks days.
  └─> useCalendarDatePicker(): UseCalendarDatePickerResult [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:37]
     ↳ Gives the date picker's periods, grids, labels and links: what a range, a layout and a mode say.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:13]
       ↳ Writes zoned midnights and tells a whole month.
      └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:18]
```

**114. `DatePickerPeriods`** — depth ≥ 4 · orphan-root

```text
🚀 DatePickerPeriods(properties: Readonly<DatePickerPeriodsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/components/date-picker-periods/date-picker-periods.tsx:31]
   ↳ Renders a grid of months or years, with arrows between years; a cell picks its span.
  └─> useCalendarDatePicker(): UseCalendarDatePickerResult [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:37]
     ↳ Gives the date picker's periods, grids, labels and links: what a range, a layout and a mode say.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:13]
       ↳ Writes zoned midnights and tells a whole month.
      └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:18]
```

**115. `DatePickerWeeks`** — depth ≥ 4 · orphan-root

```text
🚀 DatePickerWeeks(properties: Readonly<DatePickerWeeksProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/components/date-picker-weeks/date-picker-weeks.tsx:28]
   ↳ Renders a pill for each week touching a month, such as Nov 22 – 28, with arrows between months; a pill picks its week.
  └─> useCalendarDatePicker(): UseCalendarDatePickerResult [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:37]
     ↳ Gives the date picker's periods, grids, labels and links: what a range, a layout and a mode say.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:13]
       ↳ Writes zoned midnights and tells a whole month.
      └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:18]
```

**116. `DatePickerPanel`** — depth ≥ 4 · orphan-root

```text
🚀 DatePickerPanel(properties: Readonly<DatePickerPanelProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:42]
   ↳ Renders mode pills over the calendar, week pills or grid of its mode; every pick applies at once.
  └─> useCalendarDatePicker(): UseCalendarDatePickerResult [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:37]
     ↳ Gives the date picker's periods, grids, labels and links: what a range, a layout and a mode say.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:13]
       ↳ Writes zoned midnights and tells a whole month.
      └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:18]
```

**117. `createFilterFacets`** — depth ≥ 4 · orphan-root

```text
🚀 createFilterFacets(…): QueryFacetModel[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:140]
  └─> createRuleFacets(…): QueryFacetModel[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:90]
    └─> filter(…)(candidate: EventFilterField): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:95]
      └─> isOwnedField(id: string): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:214]
         ↳ Whether the date range facet owns a field: only the date itself.
```

**118. `handleKeyDown`** — depth ≥ 4 · orphan-root

```text
🚀 handleKeyDown(event: KeyboardEvent<HTMLInputElement>): void [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/hooks/use-filter-value-editor/use-filter-value-editor.ts:43]
  └─> handleApply(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/hooks/use-filter-value-editor/use-filter-value-editor.ts:31]
    └─> map(…)(text: string): string | number | null [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/hooks/use-filter-value-editor/use-filter-value-editor.ts:32]
      └─> toValue(…): string | number | null [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/hooks/use-filter-value-editor/use-filter-value-editor.ts:80]
         ↳ What an input's text means: a number within the bounds for a number input, else the text; nothing for a blank.
```

**119. `FilterValueEditor`** — depth 4 · orphan-root

```text
🚀 FilterValueEditor(properties: Readonly<FilterValueEditorProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/filter-value-editor.tsx:45]
   ↳ Renders the input or inputs that set a rule's value; Enter or Apply writes it.
  └─> useFilterValueEditor(options: Readonly<UseFilterValueEditorOptions>): UseFilterValueEditorResult [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/hooks/use-filter-value-editor/use-filter-value-editor.ts:15]
     ↳ Gives the text of a rule's inputs and what typing and applying do: a number input writes a number, a blank nothing.
    └─> useState(…)(): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/hooks/use-filter-value-editor/use-filter-value-editor.ts:21]
      └─> readTexts(value: EventFilterValue | undefined, count: 1 | 2): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/hooks/use-filter-value-editor/use-filter-value-editor.ts:61]
         ↳ The text of each input a value fills.
```

**120. `toggle`** — depth ≥ 4 · orphan-root

```text
🚀 toggle(…): string[] [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:29]
  └─> toggleFigure(…): string[] [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:171]
     ↳ Shows or hides one constellation's figure among those chosen, renaming the choice tersely: `all`, the zodiac plus…
    └─> isZodiacWhole(shown: ReadonlySet<string>, listing: readonly ConstellationListing[]): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:69]
       ↳ Whether every figure of the zodiac is among those shown.
      └─> filter(…)(constellation: ConstellationListing): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:73]
```

**121. `onValueChange`** — depth ≥ 4 · orphan-root

```text
🚀 onValueChange([picked]: string[]): void [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-strip/use-layout-strip.ts:64]
  └─> toChange(picked: string, layout: LayoutName): LayoutQueryChange | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-strip/use-layout-strip.ts:101]
     ↳ What a pick writes: a layout, or a timeline scale with the timeline shown first; nothing otherwise.
    └─> parseLayoutName(value: unknown): LayoutName | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities.ts:40]
       ↳ Reads a value as a layout, or nothing; an old link may spell it in capitals.
      └─> toLowerText(value: unknown): unknown [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities.ts:65]
         ↳ A text in lowercase, any other value as it is.
```

**122. `PageStrip`** — depth 4 · orphan-root

```text
🚀 PageStrip(properties: Readonly<PageStripProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/page-strip/page-strip.tsx:38]
   ↳ Renders the Page button, then arrows around the rows shown, all opening the page sizes and pages.
  └─> usePageStrip(properties: Readonly<UsePageStripProperties>): UsePageStripResult [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/page-strip/hooks/use-page-strip/use-page-strip.ts:25]
     ↳ Gives the Page strip's model: the list of pages and the sizes, the range shown and the steps between pages, written to…
    └─> listPages(page: PageData): CascaderNode[] [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/page-strip/hooks/use-page-strip/use-page-strip.ts:117]
       ↳ A row for each page, with the rows it covers at its right.
      └─> getPageRange(page: number, limit: number, total: number): string [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/page-strip/hooks/use-page-strip/use-page-strip.ts:97]
         ↳ The rows a page covers in the whole list, such as "26–50"; the last page ends where the list does.
```

**123. `onValueChange`** — depth ≥ 4 · orphan-root

```text
🚀 onValueChange(next: string[]): void [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-metrics/use-select-metrics.ts:88]
  └─> toMetricList(next: readonly string[], previous: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-metrics/use-select-metrics.ts:106]
     ↳ The metrics after a list click: ticked ones keep their place, newly ticked ones follow; one always stays, so the last…
    └─> parseMetrics(value: unknown): string[] | undefined [projects/caelundas/caelundas-web/src/components/query-bar/metric-slugs.utilities.ts:11]
       ↳ Reads a link's metrics, a slug or a list: old names become slugs; non-slugs and repeats are dropped.
      └─> toMetricSlug(value: unknown): string | undefined [projects/caelundas/caelundas-web/src/components/query-bar/metric-slugs.utilities.ts:30]
         ↳ A metric's slug as a link wrote it: a slug, or an old name taken for its slug; nothing for anything else.
```

**124. `onReset`** — depth 4 · orphan-root

```text
🚀 onReset(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-query/use-sort-query.ts:41]
  └─> onChange(next: readonly QuerySortLevel[]): void [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-query/use-sort-query.ts:29]
    └─> toUrlSorts(levels: readonly QuerySortLevel[] | undefined): undefined | UrlSort[] [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:387]
       ↳ The link's sorts for sort levels; a missing direction is ascending.
      └─> toUrlSort(level: QuerySortLevel): UrlSort [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:407]
         ↳ The link's sort for a level.
```

**125. `getSortFacetIcon`** — depth 4 · orphan-root

```text
🚀 getSortFacetIcon(…): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-facets/hooks/use-sort-labels/use-sort-labels.ts:61]
   ↳ The symbol that leads a sort's facet: a metric's own icon, else the sort's.
  └─> findSortMetric(…): MetricFieldsFragment | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-facets/hooks/use-sort-labels/use-sort-labels.ts:49]
     ↳ The metric a metric sort orders by, or nothing when the catalog lacks it.
    └─> parseMetrics(value: unknown): string[] | undefined [projects/caelundas/caelundas-web/src/components/query-bar/metric-slugs.utilities.ts:11]
       ↳ Reads a link's metrics, a slug or a list: old names become slugs; non-slugs and repeats are dropped.
      └─> toMetricSlug(value: unknown): string | undefined [projects/caelundas/caelundas-web/src/components/query-bar/metric-slugs.utilities.ts:30]
         ↳ A metric's slug as a link wrote it: a slug, or an old name taken for its slug; nothing for anything else.
```

**126. `SkeletonColumns`** — depth 4 · orphan-root

```text
🚀 SkeletonColumns(properties: Readonly<SkeletonColumnsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-columns/skeleton-columns.tsx:25]
   ↳ Draws a column for each day: its head, an all-day bar, and events down ruled hours, beside a gutter of hour labels.
  └─> useListKeys(prefix: string, count: number): UseListKeysResult [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:10]
     ↳ Names the items of a list that never reorders, so each can be a key.
    └─> useMemo(…)(): string[] [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:15]
      └─> from(…)(_: unknown, index: number): string [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:16]
```

**127. `SkeletonToolbar`** — depth 4 · orphan-root

```text
🚀 SkeletonToolbar(properties: Readonly<SkeletonToolbarProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-toolbar/skeleton-toolbar.tsx:25]
   ↳ Draws the toolbar's facets, wrapped into the rows it holds: six on a phone, three or four on a tablet or wider by…
  └─> useListKeys(prefix: string, count: number): UseListKeysResult [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:10]
     ↳ Names the items of a list that never reorders, so each can be a key.
    └─> useMemo(…)(): string[] [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:15]
      └─> from(…)(_: unknown, index: number): string [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:16]
```

**128. `LayoutsSkeleton`** — depth ≥ 4 · orphan-root

```text
🚀 LayoutsSkeleton(properties: Readonly<LayoutsSkeletonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts-skeleton/layouts-skeleton.tsx:29]
   ↳ Renders the shape of the layout the page opens on, shown while the events load.
  └─> useWideViewport(): UseWideViewportResult [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/use-wide-viewport.ts:13]
     ↳ Gives whether the page is as wide as a tablet, and how to watch it cross that width.
    └─> useCallback(…)(): boolean [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/use-wide-viewport.ts:23]
      └─> readWideViewport(): boolean | undefined [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/use-wide-viewport.utilities.ts:8]
         ↳ Whether the page is tablet-wide; undefined without a page to measure, as on a server.
```

**129. `step`** — depth 3 · orphan-root

```text
🚀 step(now: number): void [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-camera/use-skyfield-camera.ts:437]
  └─> interpolateCamera(…): SkyfieldCameraState [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-camera/use-skyfield-camera.ts:284]
     ↳ Moves camera state one damped step toward the target, wrapping longitude along the shortest arc.
    └─> shortestAngleDelta(from: number, to: number): number [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-camera/use-skyfield-camera.ts:422]
       ↳ Shortest signed angle difference from `from` to `to`, in (-180, 180].
```

**130. `select`** — depth ≥ 3 · orphan-root

```text
🚀 select(state: { location: { search: Readonly<Record<string, unknown>>; }; }): number [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-opacity/use-skyfield-opacity.ts:15]
  └─> parseLayoutName(value: unknown): LayoutName | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities.ts:40]
     ↳ Reads a value as a layout, or nothing; an old link may spell it in capitals.
    └─> toLowerText(value: unknown): unknown [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities.ts:65]
       ↳ A text in lowercase, any other value as it is.
```

**131. `describeDataset`** — depth 3 · orphan-root

```text
🚀 describeDataset(): Promise<EventsDataset | null> [projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:58]
   ↳ Reads the span and zone of the whole dataset through `calendarEvents`, or nothing when empty.
  └─> readCalendarEvents(calls: readonly CalendarEventsCall[]): Promise<CalendarEventsRead[]> [projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:214]
     ↳ Reads one or more `calendarEvents` queries in a single aliased GraphQL HTTP request, coalescing microtask calls and…
    └─> readBatchAlias(…): Promise<CalendarEventsRead> [projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:413]
       ↳ Extracts one alias answer from a batched `calendarEvents` response.
```

**132. `flushPendingBatch`** — depth 3 · orphan-root

```text
🚀 flushPendingBatch(): Promise<Record<string, CalendarEventsRead>> [projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:128]
   ↳ Flushes the active microtask batch as one aliased `calendarEvents` GraphQL HTTP POST request.
  └─> mapCalendarEventsResult(raw: CalendarEventsResultFieldsFragment): CalendarEventsRead [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/calendar-events-api.utilities.ts:35]
     ↳ Maps one raw `calendarEvents` GraphQL fragment into `CalendarEventsRead`.
    └─> mapBatchEventPage(…): EventPageRead [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/calendar-events-api.utilities.ts:115]
       ↳ Maps a raw GraphQL `eventPage` fragment into `CalendarEventsRead["eventPage"]`.
```

**133. `TagIcon`** — depth 3 · orphan-root

```text
🚀 TagIcon(properties: Readonly<TagIconProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/tag-icon/tag-icon.tsx:22]
   ↳ Draws a tag's lucide icon by its slug, or nothing when lucide has no icon of that name.
  └─> useIconName(name: string | undefined): UseIconNameResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/tag-icon/hooks/use-icon-name/use-icon-name.ts:10]
     ↳ Finds the lucide icon of a name, when lucide has one.
    └─> find(…)(…): boolean [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/tag-icon/hooks/use-icon-name/use-icon-name.ts:14]
```

**134. `findLeftTarget`** — depth 3 · orphan-root

```text
🚀 findLeftTarget(…): { parent: string; steps: number; } | undefined [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-keys/use-query-menu-keys.ts:27]
   ↳ What Left does on a row: close it when open, else its parent and the rows up; none at the top.
  └─> listDrawnRows(…): { branch: boolean; parent: string | undefined; value: string; }[] [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-keys/use-query-menu-keys.ts:52]
     ↳ The tree's drawn rows, each with its parent and whether rows lie beneath; open branches only.
    └─> map(…)(…): { node: CascaderNode<unknown>; parent: undefined; } [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-keys/use-query-menu-keys.ts:62]
```

**135. `listBranchRelations`** — depth ≥ 3 · orphan-root

```text
🚀 listBranchRelations(…): Map<string, Record<NodeRelation, string[]>> [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-parent/use-query-menu-parent.ts:31]
   ↳ Each branch's rows that can be picked: its children, every one beneath it, and those with none beneath them.
  └─> listValues(…): string[] [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-parent/use-query-menu-parent.ts:84]
     ↳ The values of the rows that satisfy a test, a tag taken once.
    └─> uniqueByTag(values: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-parent/use-query-menu-parent.ts:135]
       ↳ The row values with a tag that sits beneath several parents taken once.
```

**136. `handleValueChange`** — depth ≥ 3 · orphan-root

```text
🚀 handleValueChange(next: string[]): void [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:44]
  └─> keepPicks(…): string[] [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:151]
     ↳ The picks with each earlier pick of a parent put back: a parent's own box is the only way to change it.
    └─> filter(…)(value: string): boolean [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:162]
```

**137. `keepParentPicks`** — depth ≥ 3 · orphan-root

```text
🚀 keepParentPicks(…): string[] [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:60]
  └─> keepPicks(…): string[] [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:151]
     ↳ The picks with each earlier pick of a parent put back: a parent's own box is the only way to change it.
    └─> filter(…)(value: string): boolean [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:162]
```

**138. `toPickModel`** — depth ≥ 3 · orphan-root

```text
🚀 toPickModel(…): PickModel [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:66]
  └─> buildPickModel(…): PickModel [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:89]
     ↳ How the list reads and settles picks: a branch box as its own tag or its leaves, or plain.
    └─> createTagPickModel(…): PickModel [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:132]
       ↳ How a multi-pick list settles picks when a branch box is its own tag: a press ticks only that row; disabled branches…
```

**139. `readKey`** — depth ≥ 3 · orphan-root

```text
🚀 readKey(…): QueryMenuKeyAction | undefined [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:48]
  └─> pickKeyAction(…): QueryMenuKeyAction | undefined [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:165]
     ↳ What a key does: moves the highlight, presses, opens or closes a row.
    └─> find(…)(entry: QueryMenuRow): boolean [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:182]
```

**140. `listOf`** — depth ≥ 3 · orphan-root

```text
🚀 listOf<Item>(item: z.ZodType<Item>): ReturnType<typeof forgiving<Item[]>> [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:186]
   ↳ A key holding one item or a list of them, read as a list; none when it holds none.
  └─> forgiving(…): z.ZodOptional<z.ZodPipe<z.ZodUnknown, z.ZodTransform<Output | undefined, unknown>>> [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:174]
     ↳ A key read with a parser: what does not parse is forgotten, so a stale link still opens.
    └─> transform(…)(value: unknown): Output | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:179]
```

**141. `forgiving(…)`** — depth 3 · orphan-root

```text
🚀 forgiving(…)(value: unknown): string | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:232]
  └─> parseFoldedStrips(value: unknown): FoldableStrip[] [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:342]
     ↳ The strips a link lists as folded in one comma-separated value, in the strips' order; unknown names, and any other…
    └─> map(…)(name: string): string [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:344]
```

**142. `forgiving(…)`** — depth 3 · orphan-root

```text
🚀 forgiving(…)(value: unknown): string[] | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:245]
  └─> capOpenGroups(ids: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-groups.utilities.ts:9]
     ↳ At most the most ids the link keeps, shallowest first then in order, so a parent outlasts its children.
    └─> map(…)({ position }: { depth: number; position: number; }): number [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-groups.utilities.ts:22]
```

**143. `map(…)`** — depth ≥ 3 · orphan-root

```text
🚀 map(…)(…): ["skyfield.ecliptic" | "skyfield" | "skyfield.altBottom" | "skyfield.bottom" | "skyfield.boundaries" | "skyfield.boundaryColor" | "skyfield.boundaryOpacity" | "skyfield.boundaryWidth" | ... 20 more ... | "skyfield.vFov", z.ZodOptional<...>] [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:272]
  └─> forgiving(…): z.ZodOptional<z.ZodPipe<z.ZodUnknown, z.ZodTransform<Output | undefined, unknown>>> [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:174]
     ↳ A key read with a parser: what does not parse is forgotten, so a stale link still opens.
    └─> transform(…)(value: unknown): Output | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:179]
```

**144. `handleAllDayModeChange`** — depth ≥ 3 · orphan-root

```text
🚀 handleAllDayModeChange(mode: "contracted" | "grouped" | "expanded"): void [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-displaying/use-displaying.ts:26]
  └─> toAllDayChange(mode: AllDayMode): Partial<DisplayQueryValue> [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-displaying/use-displaying.ts:43]
     ↳ The link change for the all-day row: the groups stand for none.
    └─> toAllDaySearch(mode: AllDayMode): "c" | "e" | undefined [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/calendar-all-day.utilities.ts:19]
       ↳ Writes a state as the link's value: the groups are the default, so none.
```

**145. `togglePick`** — depth 3 · orphan-root

```text
🚀 togglePick(…): EventFilterGroup [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/hooks/use-group-rules/hooks/use-event-query-filter-rules/use-event-query-filter-rules.ts:176]
   ↳ The filter with a pick added, or removed when on: values join the field's rule.
  └─> findTarget(…): EventFilterRule | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/hooks/use-group-rules/hooks/use-event-query-filter-rules/use-event-query-filter-rules.ts:69]
     ↳ The rule the pick joins: the field's, if its operator is the pick's or the pick holds one value.
    └─> findRule(…): EventFilterRule | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/hooks/use-group-rules/hooks/use-event-query-filter-rules/use-event-query-filter-rules.ts:49]
       ↳ The top-level rule on a field, if there is one that is not negated.
```

**146. `listEventTags`** — depth 3 · orphan-root

```text
🚀 listEventTags(…): EventQueryTag[] [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-menu/use-event-query-menu.ts:144]
   ↳ The tags an event carries and those above them, each tag root first and its tags in tree order.
  └─> collectFieldTagIds(…): Set<string> | undefined [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-menu/use-event-query-menu.ts:90]
     ↳ The ids of a field's tags the event carries, with the tags above them, or nothing when the event has none of the field.
    └─> findValueIndex(values: readonly FacetValueFieldsFragment[], id: string, path: string): number [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-menu/use-event-query-menu.ts:119]
       ↳ Where a tag sits among a field's values, by id and path; -1 when it is not there.
```

**147. `toGroupingChange`** — depth ≥ 3 · orphan-root

```text
🚀 toGroupingChange(…): EventGroupLevelInput[] [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-strip-replace/hooks/use-group-strip-change/use-group-strip-change.ts:21]
  └─> resolveEventGrouping(…): EventGroupLevelInput[] [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:247]
     ↳ Keeps the levels that make sense: a field the data has, repeating only straight after itself one tag deeper.
    └─> resolveTagLevel(…): ResolvedGroupLevel | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:439]
       ↳ Brings a root or explicit-tags level within its field, keeping only known tags in `level.tags`.
```

**148. `toGrouping`** — depth 3 · orphan-root

```text
🚀 toGrouping(…): EventGroupLevelInput[] [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-strip-replace/hooks/use-group-strip-change/use-group-strip-change.ts:137]
   ↳ The grouping the ticked values mean: kept levels keep their place, new ones follow, senseless ones drop, up to the…
  └─> resolveEventGrouping(…): EventGroupLevelInput[] [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:247]
     ↳ Keeps the levels that make sense: a field the data has, repeating only straight after itself one tag deeper.
    └─> resolveTagLevel(…): ResolvedGroupLevel | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:439]
       ↳ Brings a root or explicit-tags level within its field, keeping only known tags in `level.tags`.
```

**149. `getGroupHint`** — depth 3 · orphan-root

```text
🚀 getGroupHint(layout: LayoutName): string | undefined [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-group-levels/use-group-levels.ts:115]
   ↳ What the strip says where the first group only colors: the month, week and day have no rows to section.
  └─> hasGroupRows(layout: LayoutName): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-group-levels/use-group-levels.ts:122]
     ↳ Whether a layout has groups of rows to open and close: the table, the timeline and the metric layouts.
    └─> isMetricLayout(layout: LayoutName | undefined): layout is MetricLayoutName [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities.ts:28]
       ↳ Whether a layout measures the events, drawing metrics and not the events.
```

**150. `describe`** — depth ≥ 3 · orphan-root

```text
🚀 describe(…): { checked: boolean; count: { picked: number; total: number; } | undefined; id: string; onSelect: () => void; } [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-group/use-event-query-group.ts:94]
  └─> countTag(…): { picked: number; total: number; } | undefined [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-group/use-event-query-group.ts:136]
     ↳ A parent tag's count: how many of the tags beneath it are ticked over all of them; none without tags beneath.
    └─> filter(…)(id: string): boolean [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-group/use-event-query-group.ts:146]
```

**151. `onReverse`** — depth ≥ 3 · orphan-root

```text
🚀 onReverse(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:327]
  └─> flipSortAt(sorts: readonly QuerySortLevel[], index: number): QuerySortLevel[] [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:163]
     ↳ The same sorts with the one at an index turned the other way round.
    └─> map(…)(sort: QuerySortLevel, position: number): QuerySortLevel [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:167]
```

**152. `toSortValue`** — depth 3 · orphan-root

```text
🚀 toSortValue(sorts: readonly QuerySortLevel[]): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:401]
   ↳ The values ticked for sorts: one for each.
  └─> map(…)(sort: QuerySortLevel): string [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:402]
    └─> toSortToken(sort: QuerySortLevel): string [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:388]
       ↳ A sort's token in the list: its key, or the tag a tag sort ranks by after a prefix.
```

**153. `EventPill`** — depth ≥ 3 · orphan-root

```text
🚀 EventPill(properties: Readonly<EventPillProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-calendar/components/event-pill/event-pill.tsx:31]
   ↳ Draws an event as its glyphs; a screen reader gets the name and description in full.
  └─> useEventLabel(): UseEventLabelResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-event-label/use-event-label.ts:17]
     ↳ Splits an event's name into symbols and English words, starting where its note says.
    └─> useCallback(…)(event: CalendarEventRecord): EventLabel [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-event-label/use-event-label.ts:22]
```

**154. `TimeLabel`** — depth ≥ 3 · orphan-root

```text
🚀 TimeLabel(properties: Readonly<TimeLabelProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/time-label/time-label.tsx:47]
   ↳ A period's label: a button opening the layout beside it, and a menu of the levels it opens on a right click.
  └─> useTimeLabel(properties: Readonly<UseTimeLabelProperties>): UseTimeLabelResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/time-label/hooks/use-time-label/use-time-label.ts:16]
     ↳ Gives a time label what a click and its menu open through its opener.
    └─> useCallback(…)(target: TimeLabelLevel): void [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/time-label/hooks/use-time-label/use-time-label.ts:28]
```

**155. `CalendarGroupList`** — depth ≥ 3 · orphan-root

```text
🚀 CalendarGroupList(properties: Readonly<CalendarGroupListProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-open-groups/components/calendar-group-list/calendar-group-list.tsx:33]
   ↳ Lists a group's events as outlined pills that fill in and wrap, every one of them.
  └─> useNameTint(): UseNameTintResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-name-tint/use-name-tint.ts:13]
     ↳ Gives a colored event's name tint, as the calendar's pills draw it.
    └─> useCallback(…)(color: null | string, percent?: number): CSSProperties | undefined [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-name-tint/use-name-tint.ts:18]
```

**156. `EventRowList`** — depth ≥ 3 · orphan-root

```text
🚀 EventRowList(properties: Readonly<EventRowListProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/event-row-list/event-row-list.tsx:31]
   ↳ Renders a virtualized list of event rows sized by their tag count.
  └─> useEventRowHeight(): UseEventRowHeightResult [projects/caelundas/caelundas-web/src/components/layouts/components/event-row-list/hooks/use-event-row-height/use-event-row-height.ts:21]
     ↳ Gives the height of an event row, its name and duration plus a line per wrapped tag line.
    └─> useCallback(…)(tags: readonly EventTagFieldsFragment[], width: number): number [projects/caelundas/caelundas-web/src/components/layouts/components/event-row-list/hooks/use-event-row-height/use-event-row-height.ts:28]
```

**157. `TableNameCell`** — depth ≥ 3 · orphan-root

```text
🚀 TableNameCell(properties: Readonly<TableNameCellProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/event-database/components/table-name-cell/table-name-cell.tsx:25]
   ↳ Renders an event's name, led by its symbols as icons or as emojis, whichever the calendar's setting says.
  └─> useEventLabel(): UseEventLabelResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-event-label/use-event-label.ts:17]
     ↳ Splits an event's name into symbols and English words, starting where its note says.
    └─> useCallback(…)(event: CalendarEventRecord): EventLabel [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-event-label/use-event-label.ts:22]
```

**158. `EventClusterDialog`** — depth 3 · orphan-root

```text
🚀 EventClusterDialog(properties: Readonly<EventClusterDialogProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/event-cluster-dialog/event-cluster-dialog.tsx:41]
   ↳ Renders the events a cluster stands for, in order of start, as a list that draws only the rows on screen.
  └─> useMemo(…)(): { record: CalendarEventRecord; }[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/event-cluster-dialog/event-cluster-dialog.tsx:48]
    └─> map(…)(record: CalendarEventRecord): { record: CalendarEventRecord; } [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/event-cluster-dialog/event-cluster-dialog.tsx:48]
```

**159. `QueryFacetEllipsis`** — depth 3 · orphan-root

```text
🚀 QueryFacetEllipsis(properties: Readonly<QueryFacetEllipsisProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/components/query-facet/components/query-facet-ellipsis/query-facet-ellipsis.tsx:32]
   ↳ Renders the ellipsis button at a facet's right, opening a menu of what the facet can do.
  └─> useQueryFacetEllipsis(…): UseQueryFacetEllipsisResult [projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/components/query-facet/components/query-facet-ellipsis/hooks/use-query-facet-ellipsis/use-query-facet-ellipsis.ts:25]
     ↳ Lists a facet ellipsis's options from its capabilities: some only with a handler, the rest disabled without one.
    └─> filter(…)(option: QueryFacetEllipsisOptionModel): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/components/query-facet/components/query-facet-ellipsis/hooks/use-query-facet-ellipsis/use-query-facet-ellipsis.ts:62]
```

**160. `QueryStripFacet`** — depth ≥ 3 · orphan-root

```text
🚀 QueryStripFacet(properties: Readonly<QueryStripFacetProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/components/query-strip-facet/query-strip-facet.tsx:40]
   ↳ Renders a facet's model: its button and segments, each with its tree, and its ellipsis.
  └─> useQueryStripFacet(): UseQueryStripFacetResult [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-strip-facet/use-query-strip-facet.ts:25]
     ↳ Gives the menus a facet opens: a one-row facet's list with its row picked, and a several-tag facet's with its tags…
    └─> useQueryMenuItems(): UseQueryMenuItemsResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-query-menu-items/use-query-menu-items.ts:9]
       ↳ Gives how a cascader's rows are found, kept, opened and drawn.
```

**161. `onFold`** — depth ≥ 3 · orphan-root

```text
🚀 onFold(): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-strip/use-query-strip.ts:59]
  └─> write(next: boolean): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-strip/use-query-strip.ts:49]
    └─> filter(…)(other: "sort" | "filter" | "group" | "select"): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-strip/use-query-strip.ts:51]
```

**162. `onUnfold`** — depth ≥ 3 · orphan-root

```text
🚀 onUnfold(): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-strip/use-query-strip.ts:62]
  └─> write(next: boolean): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-strip/use-query-strip.ts:49]
    └─> filter(…)(other: "sort" | "filter" | "group" | "select"): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-strip/use-query-strip.ts:51]
```

**163. `toFilterQuery`** — depth 3 · orphan-root

```text
🚀 toFilterQuery(…): EventFilterGroup [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-cascader/use-filter-cascader.ts:299]
   ↳ The filter ticked values mean: one rule per field with picks, all must hold, after the rules the list does not edit.
  └─> keepRules(…): EventFilterRule[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-cascader/use-filter-cascader.ts:137]
     ↳ The rules the list does not edit: not a pick field's own, nor an added field's whose box is clear.
    └─> some(…)(field: EventFilterField): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-cascader/use-filter-cascader.ts:149]
```

**164. `toFilterValue`** — depth 3 · orphan-root

```text
🚀 toFilterValue(fields: readonly EventFilterField[], query: EventFilterQuery): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-cascader/use-filter-cascader.ts:327]
   ↳ What to tick for a filter: each value its rules pick, every row of a tag under several parents.
  └─> toPickedValues(field: EventFilterField, picked: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-cascader/use-filter-cascader.ts:386]
     ↳ The rows to tick for a field's picked tags: every row of each, a bare value for one no row lists.
    └─> toRowValue(field: EventFilterField, option: EventFilterOption): string [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-cascader/use-filter-cascader.ts:412]
       ↳ One row's value: the field and tag ids, plus the path for a tag under several parents.
```

**165. `canMoveRule`** — depth 3 · orphan-root

```text
🚀 canMoveRule(query: EventFilterQuery, id: string, step: -1 | 1): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:49]
   ↳ Whether a top-level rule has a neighbor to swap places with, the date range, which stays first, not counting.
  └─> listMovableSlots(query: EventFilterQuery): number[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:80]
     ↳ The places of the top-level nodes a rule may swap with: all but the date range.
    └─> isRequiredRule(rule: Readonly<EventFilterRule>): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:73]
       ↳ Whether a rule must stay: the date range.
```

**166. `moveRule`** — depth 3 · orphan-root

```text
🚀 moveRule(query: EventFilterQuery, id: string, step: -1 | 1): EventFilterQuery [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:121]
   ↳ The tree with a top-level rule swapped with its neighbor before or after it; unchanged when it has none.
  └─> listMovableSlots(query: EventFilterQuery): number[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:80]
     ↳ The places of the top-level nodes a rule may swap with: all but the date range.
    └─> isRequiredRule(rule: Readonly<EventFilterRule>): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:73]
       ↳ Whether a rule must stay: the date range.
```

**167. `handleChange`** — depth ≥ 3 · orphan-root

```text
🚀 handleChange(index: number, text: string): void [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/hooks/use-filter-value-editor/use-filter-value-editor.ts:26]
  └─> setTexts(…)(previous: string[]): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/hooks/use-filter-value-editor/use-filter-value-editor.ts:27]
    └─> map(…)(entry: string, at: number): string [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/hooks/use-filter-value-editor/use-filter-value-editor.ts:28]
```

**168. `applyGroupRules`** — depth ≥ 3 · orphan-root

```text
🚀 applyGroupRules(…): EventFilterGroup [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/hooks/use-group-rules/use-group-rules.ts:39]
   ↳ The filter with a rule per Group-picked tag root: updated, dropped or added; unchanged when nothing changes.
  └─> listGroupPicks(…): Map<string, string[]> [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/hooks/use-group-rules/use-group-rules.ts:125]
     ↳ The tags each tag root's Group level picks, by root field; no level that picks none or spans every root.
    └─> isPickingLevel(level: Readonly<EventGroupLevelInput>, known: ReadonlySet<string>): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/hooks/use-group-rules/use-group-rules.ts:91]
       ↳ Whether a level picks tags of one tag root the data has.
```

**169. `search`** — depth ≥ 3 · orphan-root

```text
🚀 search(…): QueryParameters [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/use-group-query.ts:58]
  └─> mergeDormantGroups(…): EventGroupLevelInput[] [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-layouts.utilities.ts:59]
     ↳ Puts the layout's unused levels back where they were, dropping them first past three levels.
    └─> isOfferedGroup(field: string, layout: LayoutName): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-layouts.utilities.ts:42]
       ↳ Whether the layout offers a field as a group: every tag, and the date groups it does not divide by.
```

**170. `search`** — depth 3 · orphan-root

```text
🚀 search(…): { skyfield?: SkySearchValue | undefined; "skyfield.altBottom"?: SkySearchValue | undefined; "skyfield.bottom"?: SkySearchValue | undefined; ... 25 more ...; "skyfield.vFov"?: SkySearchValue | undefined; } [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-settings/hooks/use-skyfield-parameters/use-skyfield-parameters.ts:25]
  └─> omitOldSkyKeys(search: Partial<SkyfieldParameters>): Partial<SkyfieldParameters> [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-settings/hooks/use-skyfield-parameters/use-skyfield-parameters.ts:42]
     ↳ A link without the old `sky` spelling of the skyfield keys, so a write leaves only the new.
    └─> filter(…)([key]: [string, SkySearchValue | undefined]): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-settings/hooks/use-skyfield-parameters/use-skyfield-parameters.ts:47]
```

**171. `onPick`** — depth 3 · orphan-root

```text
🚀 onPick(leaf: string): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/use-display-sky.ts:47]
  └─> pickLeaf(leaf: string, tools: SkyTools): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/use-display-sky.ts:120]
     ↳ Writes a pick of a Skyfield row to the link.
    └─> find(…)(…): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/use-display-sky.ts:124]
```

**172. `onValueChange`** — depth ≥ 3 · orphan-root

```text
🚀 onValueChange(next: string[]): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/use-display-strip.ts:135]
  └─> findToggledLeaf(previous: readonly string[], next: readonly string[]): string | undefined [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-geometry.utilities.ts:77]
     ↳ Returns the single menu leaf added or removed between `previous` and `next`.
    └─> find(…)(entry: string): boolean [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-geometry.utilities.ts:82]
```

**173. `pick`** — depth ≥ 3 · orphan-root

```text
🚀 pick(next: readonly string[]): void [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:56]
  └─> toColumnIds(next: readonly string[], previous: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:163]
     ↳ The columns after a list click: columns still ticked keep their place, newly ticked ones follow; none means the…
    └─> filter(…)(id: string): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:167]
```

**174. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:80]
  └─> toColumnIds(next: readonly string[], previous: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:163]
     ↳ The columns after a list click: columns still ticked keep their place, newly ticked ones follow; none means the…
    └─> filter(…)(id: string): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:167]
```

**175. `onRemove`** — depth ≥ 3 · orphan-root

```text
🚀 onRemove(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:83]
  └─> toColumnIds(next: readonly string[], previous: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:163]
     ↳ The columns after a list click: columns still ticked keep their place, newly ticked ones follow; none means the…
    └─> filter(…)(id: string): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:167]
```

**176. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:142]
  └─> stepAltitude(delta: number): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:102]
    └─> clampNumber(value: number, minimum: number, maximum: number): number [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-geometry.utilities.ts:22]
       ↳ Clamps a number to `[minimum, maximum]`.
```

**177. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:148]
  └─> stepAltitude(delta: number): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:102]
    └─> clampNumber(value: number, minimum: number, maximum: number): number [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-geometry.utilities.ts:22]
       ↳ Clamps a number to `[minimum, maximum]`.
```

**178. `onValueChange`** — depth ≥ 3 · orphan-root

```text
🚀 onValueChange(next: string[]): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:257]
  └─> setSkyfieldPlaybackSpeed(speed: SkyfieldPlaybackSpeed): void [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities.ts:149]
     ↳ Sets the Skyfield playback speed (simulated time per real second).
    └─> setPlayback(next: SkyfieldPlaybackState): void [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities.ts:372]
       ↳ Stores a new playback snapshot and notifies all playback subscribers.
```

**179. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:424]
  └─> stepZoom(factor: number): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:350]
    └─> clampNumber(value: number, minimum: number, maximum: number): number [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-geometry.utilities.ts:22]
       ↳ Clamps a number to `[minimum, maximum]`.
```

**180. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:430]
  └─> stepZoom(factor: number): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:350]
    └─> clampNumber(value: number, minimum: number, maximum: number): number [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-geometry.utilities.ts:22]
       ↳ Clamps a number to `[minimum, maximum]`.
```

**181. `select`** — depth 3 · orphan-root

```text
🚀 select(…): ("filter" | "group" | "sort" | "select")[] [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-fold-query/use-fold-query.ts:20]
  └─> parseFoldedStrips(value: unknown): FoldableStrip[] [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:342]
     ↳ The strips a link lists as folded in one comma-separated value, in the strips' order; unknown names, and any other…
    └─> map(…)(name: string): string [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:344]
```

**182. `readMetricCatalog`** — depth 3 · orphan-root

```text
🚀 readMetricCatalog(): Promise<MetricCatalog> [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/components/metric-catalog-provider/hooks/use-catalog-status/use-catalog-status.utilities.ts:47]
   ↳ Reads the catalog, asking the API only the first time.
  └─> askMetricCatalog(): Promise<MetricsQuery["metrics"]> [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/components/metric-catalog-provider/hooks/use-catalog-status/use-catalog-status.utilities.ts:17]
     ↳ Asks the API for the catalog once and keeps the answer; a failed read is forgotten.
    └─> queryApi(…): Promise<TResult> [projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:186]
       ↳ Runs a typed GraphQL operation at `VITE_CAELUNDAS_API_URL`, throwing the first error the API reports.
```

**183. `MetricCatalogProvider`** — depth ≥ 3 · orphan-root

```text
🚀 MetricCatalogProvider(properties: Readonly<MetricCatalogProviderProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/components/metric-catalog-provider/metric-catalog-provider.tsx:27]
   ↳ Reads the API's metric catalog once and passes it, its status and a retry to every component beneath, so none threads…
  └─> useCatalogStatus(): UseCatalogStatusResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/components/metric-catalog-provider/hooks/use-catalog-status/use-catalog-status.ts:18]
     ↳ Reads and forgets the kept metric catalog, asks the API for it, and tells how the read stands.
    └─> useCallback(…)(settled: Readonly<SettledCatalog>): UseMetricCatalogResult["status"] [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/components/metric-catalog-provider/hooks/use-catalog-status/use-catalog-status.ts:24]
```

**184. `TagIconsProvider`** — depth 3 · orphan-root

```text
🚀 TagIconsProvider(properties: Readonly<TagIconsProviderProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/components/tag-icons-provider/tag-icons-provider.tsx:22]
   ↳ Passes each tag's icon, read once from the facets, to every pill beneath it, so no view threads them through.
  └─> useTagIcons(facets: readonly FacetFieldsFragment[]): UseTagIconsResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/components/tag-icons-provider/hooks/use-tag-icons/use-tag-icons.ts:11]
     ↳ Maps each root and tag with an icon, by its id, across the facets.
    └─> useMemo(…)(): Map<string, string> [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/components/tag-icons-provider/hooks/use-tag-icons/use-tag-icons.ts:15]
```

**185. `OutsideDataset`** — depth ≥ 3 · orphan-root

```text
🚀 OutsideDataset(properties: Readonly<OutsideDatasetProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-empty/components/outside-dataset/outside-dataset.tsx:34]
   ↳ Names the dates the data covers and offers to jump to the nearest of them.
  └─> useOutsideDataset(timeZone: string): UseOutsideDatasetResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-empty/components/outside-dataset/hooks/use-outside-dataset/use-outside-dataset.ts:10]
     ↳ Gives the outside dataset the dates it names, in the data's own time zone.
    └─> useCallback(…)(date: Date): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-empty/components/outside-dataset/hooks/use-outside-dataset/use-outside-dataset.ts:20]
```

**186. `LayoutCalendarSkeleton`** — depth 3 · orphan-root

```text
🚀 LayoutCalendarSkeleton(properties: Readonly<LayoutCalendarSkeletonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-calendar-skeleton/layout-calendar-skeleton.tsx:23]
   ↳ Draws the month's weekday heads over six weeks of ruled days, each holding event bars and a day number.
  └─> map(…)(…): React.JSX.Element [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-calendar-skeleton/layout-calendar-skeleton.tsx:54]
    └─> map(…)({ key, width }: { key: string; width: string; }): React.JSX.Element [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-calendar-skeleton/layout-calendar-skeleton.tsx:60]
```

**187. `parseTimelineScale`** — depth 2 · orphan-root

```text
🚀 parseTimelineScale(value: unknown): TimelineScale | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities.ts:47]
   ↳ Reads a value as a timeline scale, or nothing when it names none.
  └─> toLowerText(value: unknown): unknown [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities.ts:65]
     ↳ A text in lowercase, any other value as it is.
```

**188. `subscribeSkyfieldAlmanac`** — depth 2 · orphan-root

```text
🚀 subscribeSkyfieldAlmanac(listener: () => void): () => void [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-store.utilities.ts:126]
   ↳ Subscribes to scanned almanac snapshot updates.
  └─> subscribeSet<T>(set: Set<T>, listener: T): () => void [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-store.utilities.ts:225]
     ↳ Adds a listener to a subscription set and returns an unsubscribe callback.
```

**189. `subscribeSkyfieldDetails`** — depth 2 · orphan-root

```text
🚀 subscribeSkyfieldDetails(listener: () => void): () => void [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-store.utilities.ts:131]
   ↳ Subscribes to skyfield detail updates for `useSyncExternalStore`.
  └─> subscribeSet<T>(set: Set<T>, listener: T): () => void [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-store.utilities.ts:225]
     ↳ Adds a listener to a subscription set and returns an unsubscribe callback.
```

**190. `subscribeSkyfieldEvents`** — depth 2 · orphan-root

```text
🚀 subscribeSkyfieldEvents(listener: () => void): () => void [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-store.utilities.ts:136]
   ↳ Subscribes to `calendarEvents` updates for `useSyncExternalStore`.
  └─> subscribeSet<T>(set: Set<T>, listener: T): () => void [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-store.utilities.ts:225]
     ↳ Adds a listener to a subscription set and returns an unsubscribe callback.
```

**191. `selectCalendarSymbols`** — depth 2 · orphan-root

```text
🚀 selectCalendarSymbols(…): CalendarSymbols [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-camera/use-skyfield-camera.ts:412]
   ↳ Reads the active calendar symbol mode (`"glyphs"` or `"emojis"`) from router state.
  └─> parseCalendarSymbols(value: unknown): "emojis" | undefined [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.utilities.ts:7]
     ↳ Reads the symbols from a link, falling back to the default for a value that is not one.
```

**192. `flatMap(…)`** — depth 2 · orphan-root

```text
🚀 flatMap(…)(…): { description: string; edge: "end" | "start"; icon: string; id: string; label: string; period: DerivedPeriodId; periodLabel: string; }[] [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-groups.constants.ts:156]
  └─> map(…)(…): { description: string; edge: "end" | "start"; icon: string; id: string; label: string; period: DerivedPeriodId; periodLabel: string; } [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-groups.constants.ts:157]
```

**193. `QueryMenuOptionButtonGroup`** — depth 2 · orphan-root

```text
🚀 QueryMenuOptionButtonGroup(properties: Readonly<QueryMenuOptionButtonGroupProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-option-button-group/query-menu-option-button-group.tsx:25]
   ↳ Renders a menu option as a row of buttons, one per choice, the picked one filled.
  └─> map(…)(option: QueryMenuOptionChoice): React.JSX.Element [projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-option-button-group/query-menu-option-button-group.tsx:47]
```

**194. `onChange`** — depth ≥ 2 · orphan-root

```text
🚀 onChange(next: number | readonly number[]): void [projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-option-input/components/query-option-slider/hooks/use-query-menu-slider/use-query-menu-slider.ts:27]
  └─> toStep(…): number [projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-option-input/components/query-option-slider/hooks/use-query-menu-slider/use-query-menu-slider.ts:49]
     ↳ The step of the range nearest a number, to the decimals of the step, so 0.1 times 3 reads 0.3.
```

**195. `QueryOptionSlider`** — depth 2 · orphan-root

```text
🚀 QueryOptionSlider(properties: Readonly<QueryOptionSliderProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-option-input/components/query-option-slider/query-option-slider.tsx:22]
   ↳ Draws a number option as a slider with a readout, written as it is dragged.
  └─> useQueryMenuSlider(input: Readonly<QueryMenuSliderInput>): UseQueryMenuSliderResult [projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-option-input/components/query-option-slider/hooks/use-query-menu-slider/use-query-menu-slider.ts:11]
     ↳ Gives a slider row's number, held while dragged, and writes each step of its declared range as it is reached.
```

**196. `StateBox`** — depth 2 · orphan-root

```text
🚀 StateBox(properties: Readonly<StateBoxProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-list/components/query-option/components/state-box/state-box.tsx:28]
   ↳ Renders the one checkbox every list draws: a tick when all are picked, a dash when some are, empty when none.
  └─> useStateBox(state: BoxState, radio: boolean): UseStateBoxResult [projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-list/components/query-option/components/state-box/hooks/use-state-box/use-state-box.ts:15]
     ↳ Gives the box's classes: its shape, round for a radio, and its fill, solid unless empty.
```

**197. `countPicked`** — depth 2 · orphan-root

```text
🚀 countPicked(tags: readonly string[], value: readonly string[]): number [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-node-menu/use-node-menu.ts:41]
   ↳ How many of some tags are in the picks.
  └─> filter(…)(tag: string): boolean [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-node-menu/use-node-menu.ts:45]
```

**198. `toggleNodeValues`** — depth 2 · orphan-root

```text
🚀 toggleNodeValues(value: readonly string[], tags: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-node-menu/use-node-menu.ts:79]
   ↳ The picks after a menu item is pressed: its tags all cleared when all were picked, else all added.
  └─> toNodeState(value: readonly string[], tags: readonly string[]): NodeState [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-node-menu/use-node-menu.ts:98]
     ↳ How many of a menu item's tags are picked: all, some or none.
```

**199. `toNodeStates`** — depth 2 · orphan-root

```text
🚀 toNodeStates(…): Record<NodeRelation, NodeState> [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-node-menu/use-node-menu.ts:120]
   ↳ The state of each menu item, from the tags each takes and the picks.
  └─> toNodeState(value: readonly string[], tags: readonly string[]): NodeState [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-node-menu/use-node-menu.ts:98]
     ↳ How many of a menu item's tags are picked: all, some or none.
```

**200. `QueryOptionEllipsisButton`** — depth 2 · orphan-root

```text
🚀 QueryOptionEllipsisButton(properties: Readonly<QueryOptionEllipsisButtonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-list/components/query-option/components/query-option-ellipsis/components/query-option-ellipsis-button/query-option-ellipsis-button.tsx:32]
   ↳ Renders the ellipsis button at a row's right, which keeps its presses from reaching the row.
  └─> useNodeMenu(): UseNodeMenuResult [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-node-menu/use-node-menu.ts:13]
     ↳ Gives a tag's menu its pick counts, item states and labels, and the press handlers that keep it from the row beneath.
```

**201. `QueryOptionEllipsisMenu`** — depth 2 · orphan-root

```text
🚀 QueryOptionEllipsisMenu(properties: Readonly<QueryOptionEllipsisMenuProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-list/components/query-option/components/query-option-ellipsis/components/query-option-ellipsis-menu/query-option-ellipsis-menu.tsx:20]
   ↳ Renders the dropdown that lists a row's items, keeping its presses and keys from reaching the row.
  └─> useNodeMenu(): UseNodeMenuResult [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-node-menu/use-node-menu.ts:13]
     ↳ Gives a tag's menu its pick counts, item states and labels, and the press handlers that keep it from the row beneath.
```

**202. `QueryOptionEllipsisOption`** — depth ≥ 2 · orphan-root

```text
🚀 QueryOptionEllipsisOption(properties: Readonly<QueryOptionEllipsisOptionProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-list/components/query-option/components/query-option-ellipsis/components/query-option-ellipsis-option/query-option-ellipsis-option.tsx:35]
   ↳ Renders one item of a row's menu: its icon, its box and what it does with the tags beneath.
  └─> useNodeMenu(): UseNodeMenuResult [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-node-menu/use-node-menu.ts:13]
     ↳ Gives a tag's menu its pick counts, item states and labels, and the press handlers that keep it from the row beneath.
```

**203. `QueryOptionEllipsis`** — depth 2 · orphan-root

```text
🚀 QueryOptionEllipsis(properties: Readonly<QueryOptionEllipsisProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-list/components/query-option/components/query-option-ellipsis/query-option-ellipsis.tsx:39]
   ↳ Renders the ellipsis at a branch row's right, opening a menu to act on its children, descendants or leaves.
  └─> useNodeMenu(): UseNodeMenuResult [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-node-menu/use-node-menu.ts:13]
     ↳ Gives a tag's menu its pick counts, item states and labels, and the press handlers that keep it from the row beneath.
```

**204. `handleClick`** — depth ≥ 2 · orphan-root

```text
🚀 handleClick(event: MouseEvent): void [projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-list/components/query-option/components/query-option-ellipsis/query-option-ellipsis.tsx:53]
  └─> setOpen(…)(previous: boolean): boolean [projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-list/components/query-option/components/query-option-ellipsis/query-option-ellipsis.tsx:59]
```

**205. `QueryMenuList`** — depth ≥ 2 · orphan-root

```text
🚀 QueryMenuList(properties: Readonly<QueryMenuListProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-list/query-menu-list.tsx:34]
   ↳ Renders a tree's rows in a scrolling list, keeping the highlighted row in view.
  └─> useEffect(…)(): void [projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-list/query-menu-list.tsx:56]
```

**206. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-list/query-menu-list.tsx:88]
  └─> pressRow(…)(): void [projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-list/query-menu-list.tsx:89]
```

**207. `findAncestorValues`** — depth 2 · orphan-root

```text
🚀 findAncestorValues(items: readonly CascaderNode[], picked: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-query-menu-items/use-query-menu-items.ts:33]
   ↳ The values of the branches above each picked row, outermost first, so a tree can open to what is picked.
  └─> map(…)(node: CascaderNode<unknown>): { node: CascaderNode<unknown>; path: never[]; } [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-query-menu-items/use-query-menu-items.ts:40]
```

**208. `keepHiddenValues`** — depth 2 · orphan-root

```text
🚀 keepHiddenValues(…): string[] [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-query-menu-items/use-query-menu-items.ts:80]
   ↳ The values after a change, with the earlier ones the list does not offer kept.
  └─> filter(…)(value: string): boolean [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-query-menu-items/use-query-menu-items.ts:93]
```

**209. `toggleParentBox`** — depth ≥ 2 · orphan-root

```text
🚀 toggleParentBox(node: CascaderNode, context: Readonly<ParentContext>): string[] [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-parent/use-query-menu-parent.ts:114]
   ↳ The picks after a press on a parent's box: the parent itself ticked or cleared; a parent that is no pick changes…
  └─> filter(…)(row: string): boolean [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-parent/use-query-menu-parent.ts:126]
```

**210. `findNextRow`** — depth 2 · orphan-root

```text
🚀 findNextRow(…): string | undefined [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:30]
   ↳ The value of the row a step from the highlighted one, skipping disabled rows; the first or last when none is…
  └─> filter(…)(row: QueryMenuRow): boolean [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:35]
```

**211. `toggleOpen`** — depth 2 · orphan-root

```text
🚀 toggleOpen(open: readonly string[], value: string): string[] [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:163]
   ↳ The open branches after one opens or closes.
  └─> filter(…)(entry: string): boolean [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:165]
```

**212. `createTreeModel`** — depth ≥ 2 · orphan-root

```text
🚀 createTreeModel(…): QueryMenuTreeModel [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:44]
  └─> buildTreeModel(…): QueryMenuTreeModel [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:71]
     ↳ What each row draws and what a press does, from the tree's picks.
```

**213. `isPick`** — depth ≥ 2 · orphan-root

```text
🚀 isPick(node: CascaderNode<unknown>): boolean [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:88]
  └─> canPick(selectable: PickModel["selectable"], node: CascaderNode): boolean [projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:135]
     ↳ Whether a row can be picked by pressing it, as the list is told.
```

**214. `transform(…)`** — depth 2 · orphan-root

```text
🚀 transform(…)(metric: unknown): string | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:123]
  └─> toMetricSlug(value: unknown): string | undefined [projects/caelundas/caelundas-web/src/components/query-bar/metric-slugs.utilities.ts:30]
     ↳ A metric's slug as a link wrote it: a slug, or an old name taken for its slug; nothing for anything else.
```

**215. `forgiving(…)`** — depth 2 · orphan-root

```text
🚀 forgiving(…)(value: unknown): "c" | "e" | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:211]
  └─> toAllDaySearch(mode: AllDayMode): "c" | "e" | undefined [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/calendar-all-day.utilities.ts:19]
     ↳ Writes a state as the link's value: the groups are the default, so none.
```

**216. `forgiving(…)`** — depth 2 · orphan-root

```text
🚀 forgiving(…)(value: unknown): EventFilterGroup | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:227]
  └─> normalizeEventFilter(group: LooseEventFilterGroup): EventFilterQuery [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:316]
     ↳ Rebuilds a filter tree with keys in one fixed order and no unset `negated`, so equal trees write equal JSON.
```

**217. `forgiving(…)`** — depth 2 · orphan-root

```text
🚀 forgiving(…)(…): { field: string; depth?: number | undefined; parent?: string | undefined; tags?: string[] | undefined; }[] | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:234]
  └─> flatMap(…)(…): never[] | { field: string; depth?: number | undefined; parent?: string | undefined; tags?: string[] | undefined; } [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:238]
```

**218. `preprocess(…)`** — depth 2 · orphan-root

```text
🚀 preprocess(…)(search: unknown): unknown [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:306]
  └─> withOldSkyKeys(search: unknown): unknown [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:419]
     ↳ The search with each old `sky` key's value under its `skyfield` key, unless that already holds one.
```

**219. `select`** — depth 2 · orphan-root

```text
🚀 select(…): LayoutQueryValue [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query.ts:21]
  └─> toLayoutValue(parameters: LayoutQueryValue): LayoutQueryValue [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query.ts:61]
     ↳ The layout keys a parsed link names, none being absent rather than undefined.
```

**220. `onReset`** — depth 2 · orphan-root

```text
🚀 onReset(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query.ts:34]
  └─> onChange(change: LayoutQueryChange, replace?: boolean): void [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query.ts:28]
```

**221. `handleDateChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleDateChange(date: Date): void [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-date-filtering/use-date-filtering.ts:35]
  └─> toDateChange(date: Date, zone: string): LayoutQueryChange [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-date-filtering/use-date-filtering.ts:24]
     ↳ The link change for a new day, read in the data's zone; a new day is a new list, so its pages start over.
```

**222. `select`** — depth 2 · orphan-root

```text
🚀 select(…): DisplayQueryValue [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-display-query/use-display-query.ts:20]
  └─> toDisplayValue(parameters: DisplayQueryValue): DisplayQueryValue [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-display-query/use-display-query.ts:57]
     ↳ The display keys a parsed link names, none being absent rather than undefined.
```

**223. `onReset`** — depth 2 · orphan-root

```text
🚀 onReset(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-display-query/use-display-query.ts:33]
  └─> onChange(change: Partial<DisplayQueryValue>): void [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-display-query/use-display-query.ts:27]
```

**224. `handleColorsChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleColorsChange(enabled: boolean): void [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-displaying/use-displaying.ts:29]
  └─> toColorsChange(enabled: boolean): Partial<DisplayQueryValue> [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-displaying/use-displaying.ts:50]
     ↳ The link change for the colors: on is the default, so it leaves the key out.
```

**225. `handleSymbolsChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleSymbolsChange(symbols: CalendarSymbols): void [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-displaying/use-displaying.ts:32]
  └─> toSymbolsChange(symbols: CalendarSymbols): Partial<DisplayQueryValue> [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-displaying/use-displaying.ts:57]
     ↳ The link change for the symbols: the icons stand for none.
```

**226. `countRangeDays`** — depth 2 · orphan-root

```text
🚀 countRangeDays(range: DateRangeValue): number [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:97]
   ↳ How many days a range holds, both ends included.
  └─> toUtc(day: string): number [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:398]
     ↳ A `YYYY-MM-DD` day as a UTC midnight.
```

**227. `resolveMode`** — depth 2 · orphan-root

```text
🚀 resolveMode(mode: DatePickerMode, layout: LayoutName): DatePickerMode [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:345]
   ↳ The mode a layout keeps: the one asked for, or the smallest it offers.
  └─> listOfferedModes(layout: LayoutName): DatePickerMode[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:284]
     ↳ The modes a layout can show: none finer than the unit it draws.
```

**228. `handleCompareChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleCompareChange(enabled: boolean): void [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout/use-layout.ts:27]
  └─> toCompareChange(enabled: boolean): LayoutQueryChange [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout/use-layout.ts:55]
     ↳ The link change for the comparison: on is written, off leaves it out.
```

**229. `handleDayOpen`** — depth ≥ 2 · orphan-root

```text
🚀 handleDayOpen(…): void [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout/use-layout.ts:31]
  └─> toDayOpenChange(layout: LayoutName, day: string): LayoutQueryChange [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout/use-layout.ts:62]
     ↳ The link change for opening the layout below a day: its day, with the range's end and pages left behind.
```

**230. `handleLayoutChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleLayoutChange(…): void [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout/use-layout.ts:38]
  └─> toLayoutChange(layout: LayoutName): LayoutQueryChange [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout/use-layout.ts:75]
     ↳ The link change for a layout: the range's end stays behind with it, and the scale with any layout but the timeline.
```

**231. `handleScaleChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleScaleChange(scale: "day" | "week" | "month" | "year"): void [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout/use-layout.ts:44]
  └─> toScaleChange(scale: TimelineScale): LayoutQueryChange [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout/use-layout.ts:88]
     ↳ The link change for the timeline's scale.
```

**232. `next`** — depth ≥ 2 · orphan-root

```text
🚀 next(): void [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:101]
  └─> apply(range: { first: string; last: string; }): void [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:96]
```

**233. `prev`** — depth ≥ 2 · orphan-root

```text
🚀 prev(): void [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:104]
  └─> apply(range: { first: string; last: string; }): void [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:96]
```

**234. `today`** — depth ≥ 2 · orphan-root

```text
🚀 today(): void [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:108]
  └─> apply(range: { first: string; last: string; }): void [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:96]
```

**235. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hover/use-skyfield-hover.ts:123]
  └─> highlightSvgElement(previous: null | string, next: null | string, isAspect: boolean): void [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hover/use-skyfield-hover.ts:387]
     ↳ Highlights a hovered SVG element by selector and clears any previous highlight.
```

**236. `week`** — depth 2 · orphan-root

```text
🚀 week(key: string): string [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.constants.ts:30]
  └─> formatCalendarDay(day: string): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/calendar-format.utilities.ts:6]
     ↳ Writes a `YYYY-MM-DD` day in full, such as "Wednesday, March 4, 2026".
```

**237. `readCoveredDays`** — depth 2 · orphan-root

```text
🚀 readCoveredDays(event: CalendarEventRecord): string[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:197]
   ↳ Lists every `during_day_*` key an event covers.
  └─> readCachedDay(instant: Date, timezone: string): string [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:162]
     ↳ Formats an instant as `YYYY-MM-DD` in `timezone`, caching formatters per zone.
```

**238. `readCoveredMonths`** — depth 2 · orphan-root

```text
🚀 readCoveredMonths(event: CalendarEventRecord): string[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:221]
   ↳ Lists every `during_month_*` key an event covers.
  └─> readCachedDay(instant: Date, timezone: string): string [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:162]
     ↳ Formats an instant as `YYYY-MM-DD` in `timezone`, caching formatters per zone.
```

**239. `readCoveredWeeks`** — depth 2 · orphan-root

```text
🚀 readCoveredWeeks(event: CalendarEventRecord): string[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:245]
   ↳ Lists every `during_week_*` key an event covers.
  └─> readCachedDay(instant: Date, timezone: string): string [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:162]
     ↳ Formats an instant as `YYYY-MM-DD` in `timezone`, caching formatters per zone.
```

**240. `readCoveredYears`** — depth 2 · orphan-root

```text
🚀 readCoveredYears(event: CalendarEventRecord): string[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:275]
   ↳ Lists every `during_year_*` key an event covers.
  └─> readCachedDay(instant: Date, timezone: string): string [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:162]
     ↳ Formats an instant as `YYYY-MM-DD` in `timezone`, caching formatters per zone.
```

**241. `readEndDayKey`** — depth 2 · orphan-root

```text
🚀 readEndDayKey(event: CalendarEventRecord): string[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:313]
   ↳ Reads an event's `end_day_*` key.
  └─> readCachedDay(instant: Date, timezone: string): string [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:162]
     ↳ Formats an instant as `YYYY-MM-DD` in `timezone`, caching formatters per zone.
```

**242. `readEndHourKey`** — depth 2 · orphan-root

```text
🚀 readEndHourKey(event: CalendarEventRecord): string[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:322]
   ↳ Reads an event's `end_hour_*` key.
  └─> readCachedHour(instant: Date, timezone: string): number [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:180]
     ↳ Formats an instant's local hour `0..23` in `timezone`, caching formatters per zone.
```

**243. `readEndMonthKey`** — depth 2 · orphan-root

```text
🚀 readEndMonthKey(event: CalendarEventRecord): string[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:331]
   ↳ Reads an event's `end_month_*` key.
  └─> readCachedDay(instant: Date, timezone: string): string [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:162]
     ↳ Formats an instant as `YYYY-MM-DD` in `timezone`, caching formatters per zone.
```

**244. `readEndWeekdayKey`** — depth 2 · orphan-root

```text
🚀 readEndWeekdayKey(event: CalendarEventRecord): string[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:340]
   ↳ Reads an event's `end_weekday_*` key.
  └─> readCachedDay(instant: Date, timezone: string): string [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:162]
     ↳ Formats an instant as `YYYY-MM-DD` in `timezone`, caching formatters per zone.
```

**245. `readEndWeekKey`** — depth 2 · orphan-root

```text
🚀 readEndWeekKey(event: CalendarEventRecord): string[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:349]
   ↳ Reads an event's `end_week_*` key.
  └─> readCachedDay(instant: Date, timezone: string): string [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:162]
     ↳ Formats an instant as `YYYY-MM-DD` in `timezone`, caching formatters per zone.
```

**246. `readEndYearKey`** — depth 2 · orphan-root

```text
🚀 readEndYearKey(event: CalendarEventRecord): string[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:364]
   ↳ Reads an event's `end_year_*` key.
  └─> readCachedDay(instant: Date, timezone: string): string [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:162]
     ↳ Formats an instant as `YYYY-MM-DD` in `timezone`, caching formatters per zone.
```

**247. `readStartDayKey`** — depth 2 · orphan-root

```text
🚀 readStartDayKey(event: CalendarEventRecord): string[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:371]
   ↳ Reads an event's `day_*` key.
  └─> readCachedDay(instant: Date, timezone: string): string [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:162]
     ↳ Formats an instant as `YYYY-MM-DD` in `timezone`, caching formatters per zone.
```

**248. `readStartHourKey`** — depth 2 · orphan-root

```text
🚀 readStartHourKey(event: CalendarEventRecord): string[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:380]
   ↳ Reads an event's `hour_*` key.
  └─> readCachedHour(instant: Date, timezone: string): number [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:180]
     ↳ Formats an instant's local hour `0..23` in `timezone`, caching formatters per zone.
```

**249. `readStartMonthKey`** — depth 2 · orphan-root

```text
🚀 readStartMonthKey(event: CalendarEventRecord): string[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:390]
   ↳ Reads an event's `month_*` key.
  └─> readCachedDay(instant: Date, timezone: string): string [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:162]
     ↳ Formats an instant as `YYYY-MM-DD` in `timezone`, caching formatters per zone.
```

**250. `readStartWeekdayKey`** — depth 2 · orphan-root

```text
🚀 readStartWeekdayKey(event: CalendarEventRecord): string[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:399]
   ↳ Reads an event's `weekday_*` key.
  └─> readCachedDay(instant: Date, timezone: string): string [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:162]
     ↳ Formats an instant as `YYYY-MM-DD` in `timezone`, caching formatters per zone.
```

**251. `readStartWeekKey`** — depth 2 · orphan-root

```text
🚀 readStartWeekKey(event: CalendarEventRecord): string[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:408]
   ↳ Reads an event's `week_*` key.
  └─> readCachedDay(instant: Date, timezone: string): string [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:162]
     ↳ Formats an instant as `YYYY-MM-DD` in `timezone`, caching formatters per zone.
```

**252. `readStartYearKey`** — depth 2 · orphan-root

```text
🚀 readStartYearKey(event: CalendarEventRecord): string[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:423]
   ↳ Reads an event's `year_*` key.
  └─> readCachedDay(instant: Date, timezone: string): string [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:162]
     ↳ Formats an instant as `YYYY-MM-DD` in `timezone`, caching formatters per zone.
```

**253. `day`** — depth 2 · orphan-root

```text
🚀 day(day: string): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/event-menu.constants.ts:26]
  └─> formatShortDay(day: string): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/event-menu.constants.ts:13]
     ↳ Writes a `YYYY-MM-DD` day at noon UTC as a short date.
```

**254. `week`** — depth 2 · orphan-root

```text
🚀 week(day: string): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/event-menu.constants.ts:36]
  └─> formatShortDay(day: string): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/event-menu.constants.ts:13]
     ↳ Writes a `YYYY-MM-DD` day at noon UTC as a short date.
```

**255. `listTimingPicks`** — depth ≥ 2 · orphan-root

```text
🚀 listTimingPicks(…): { detail: string; icon: string; id: string; label: string; pick: EventQueryPick; }[] [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-filter/hooks/use-timing-picks/use-timing-picks.ts:32]
   ↳ The timing rules an event can be filtered to: days, start weekday and hour, duration.
  └─> range(day: string): EventQueryPick [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-filter/hooks/use-timing-picks/use-timing-picks.ts:44]
```

**256. `describe`** — depth ≥ 2 · orphan-root

```text
🚀 describe(…): { checked: boolean; id: string; onSelect: () => void; } [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-filter/use-event-query-filter.ts:62]
  └─> toTagPick(tag: Readonly<EventQueryTag>): EventQueryPick [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-filter/use-event-query-filter.ts:121]
     ↳ The rule that adds the tag to its root's values.
```

**257. `isTagFilterable`** — depth 2 · orphan-root

```text
🚀 isTagFilterable(tag: Readonly<EventQueryTag>): boolean [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-filter/use-event-query-filter.ts:108]
   ↳ Whether a filter takes the tag: one the event carries, the menu offers, and is no number.
  └─> every(…)(candidate: FacetValueFieldsFragment): boolean [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-filter/use-event-query-filter.ts:112]
```

**258. `labelGroupLevel`** — depth 2 · orphan-root

```text
🚀 labelGroupLevel(level: EventGroupLevelInput, fields: readonly EventGroupField[]): string [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-group-levels/use-group-levels.ts:127]
   ↳ The name a level's facet shows: its field's label, then the tag whose children it groups by when that is not the root's…
  └─> find(…)(candidate: EventGroupField): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-group-levels/use-group-levels.ts:131]
```

**259. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-group/use-event-query-group.ts:75]
  └─> filter(…)(value: string): boolean [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-group/use-event-query-group.ts:86]
```

**260. `moveListItem`** — depth 2 · orphan-root

```text
🚀 moveListItem<Item>(list: readonly Item[], index: number, step: -1 | 1): Item[] [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-menu/use-facet-menu.ts:32]
   ↳ The list with the item at an index moved one place left or right; unchanged when the move would leave it.
  └─> filter(…)(_: Item, position: number): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-menu/use-facet-menu.ts:44]
```

**261. `isPickedRow`** — depth 2 · orphan-root

```text
🚀 isPickedRow(node: Readonly<CascaderNode>): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-group-strip-items/use-group-strip-items.ts:46]
   ↳ Whether a row is a pick: a tag or derived period, not the Tags row or a folder.
  └─> isOfferedRow(node: Readonly<CascaderNode>): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-group-strip-items/use-group-strip-items.ts:39]
     ↳ Whether a row can be ticked: any but a folder, which only opens its tags.
```

**262. `toTaggedIds`** — depth 2 · orphan-root

```text
🚀 toTaggedIds(next: readonly string[], previous: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-group-strip-items/use-group-strip-items.ts:81]
   ↳ The tag ids a click leaves ticked, a tag under several parents being one tag.
  └─> toTagId(value: string): string [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-group-strip-items/use-group-strip-items.ts:109]
     ↳ The tag id a row's value holds.
```

**263. `createMetricSortItems`** — depth 2 · orphan-root

```text
🚀 createMetricSortItems(…): CascaderNode<unknown>[] [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:151]
   ↳ The choices the metric layouts offer: the tag order, then the name and each metric measured beneath Metrics.
  └─> nestMetrics(items: readonly CascaderNode[]): CascaderNode[] [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:181]
     ↳ Moves every key but the tag order beneath a Metrics row, which only opens.
```

**264. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:320]
  └─> filter(…)(_: QuerySortLevel, position: number): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:324]
```

**265. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(next: string[]): void [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/components/event-menu-submenu/event-menu-submenu.tsx:105]
  └─> find(…)(item: EventQueryItem): boolean [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/components/event-menu-submenu/event-menu-submenu.tsx:108]
```

**266. `CalendarOpenGroups`** — depth 2 · orphan-root

```text
🚀 CalendarOpenGroups(properties: Readonly<CalendarOpenGroupsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-open-groups/calendar-open-groups.tsx:47]
   ↳ Draws a day's groups as pills; an open one, by its place's own state, is a tinted card holding its events or subgroups.
  └─> isOpenAt(open: ReadonlySet<string>, place: string, groupId: string): boolean [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities.ts:79]
     ↳ Whether a group is open in a place: by its own choice there, else its level's, else the whole place's, else…
```

**267. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(value: unknown): void [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/components/calendar-all-day-control/calendar-all-day-control.tsx:104]
  └─> find(…)(candidate: "expanded" | "contracted" | "grouped"): boolean [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/components/calendar-all-day-control/calendar-all-day-control.tsx:106]
```

**268. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(next: AllDayMode): void [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-month-bands/use-month-bands.ts:49]
  └─> setBarModes(…)(…): Map<string, "expanded" | "contracted" | "grouped"> [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-month-bands/use-month-bands.ts:50]
```

**269. `WeekNavigation`** — depth ≥ 2 · orphan-root

```text
🚀 WeekNavigation(properties: Readonly<WeekNavigationProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/layout-calendar-frame/components/week-navigation/week-navigation.tsx:24]
   ↳ Reports the event calendar's own navigation, which only a child of the calendar can read, to the toolbar above it, and…
  └─> useLayoutEffect(…)(): void [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/layout-calendar-frame/components/week-navigation/week-navigation.tsx:40]
```

**270. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(_data: unknown, index: number): void [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/chart-plot/chart-plot.tsx:138]
  └─> handleClick(index: number, position?: number): void [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/chart-plot/chart-plot.tsx:64]
```

**271. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(_data: unknown, index: number): void [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/chart-plot/chart-plot.tsx:158]
  └─> handleClick(index: number, position?: number): void [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/chart-plot/chart-plot.tsx:64]
```

**272. `MetricChart`** — depth 2 · orphan-root

```text
🚀 MetricChart(properties: Readonly<MetricChartProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-charts/components/metric-chart/metric-chart.tsx:37]
   ↳ Renders a metric's chart: its icon, name and sort button, a column per group, and the groups as buttons.
  └─> map(…)(bar: ChartBar): React.JSX.Element [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-charts/components/metric-chart/metric-chart.tsx:95]
```

**273. `LayoutDatabaseMetrics`** — depth 2 · orphan-root

```text
🚀 LayoutDatabaseMetrics(properties: Readonly<LayoutDatabaseMetricsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/layout-database-metrics.tsx:37]
   ↳ Renders the Charts or the Totals the layout names, over the days, filter, grouping and metrics, once catalog and load…
  └─> useMetricCatalog(): UseMetricCatalogResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog.ts:12]
     ↳ Reads the API's metric catalog the provider above holds, with its status: loading and empty until it arrives.
```

**274. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-head-strip/hooks/use-table-column-heads/use-table-column-heads.ts:62]
  └─> filter(…)(id: string): boolean [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-head-strip/hooks/use-table-column-heads/use-table-column-heads.ts:63]
```

**275. `TimelineNavigation`** — depth ≥ 2 · orphan-root

```text
🚀 TimelineNavigation(properties: Readonly<TimelineNavigationProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/timeline-navigation/timeline-navigation.tsx:24]
   ↳ Reports the timeline's own navigation, which only a child of the Gantt can read, to the toolbar above it, and draws…
  └─> useLayoutEffect(…)(): void [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/timeline-navigation/timeline-navigation.tsx:40]
```

**276. `readDepth`** — depth 2 · orphan-root

```text
🚀 readDepth(item: EventFilterOption): number [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/hooks/use-tag-option/use-tag-option.ts:57]
   ↳ Reads how deep a tag option sits, 0 for one with no depth.
  └─> readData(item: EventFilterOption): TagOptionData | undefined [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/hooks/use-tag-option/use-tag-option.ts:37]
     ↳ Reads what a tag option carries beyond its label, or nothing for an option of another kind.
```

**277. `readName`** — depth 2 · orphan-root

```text
🚀 readName(item: EventFilterOption): string [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/hooks/use-tag-option/use-tag-option.ts:71]
   ↳ Reads the name a tag's row shows: its own, or its label for an option that carries none.
  └─> readData(item: EventFilterOption): TagOptionData | undefined [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/hooks/use-tag-option/use-tag-option.ts:37]
     ↳ Reads what a tag option carries beyond its label, or nothing for an option of another kind.
```

**278. `isSameEventFilter`** — depth 2 · orphan-root

```text
🚀 isSameEventFilter(…): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-event-filter-tree/use-event-filter-tree.ts:58]
   ↳ Whether two filter trees hold the same content in any key order: a link is parsed into new objects on every navigation.
  └─> normalizeEventFilter(group: LooseEventFilterGroup): EventFilterQuery [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:316]
     ↳ Rebuilds a filter tree with keys in one fixed order and no unset `negated`, so equal trees write equal JSON.
```

**279. `onReset`** — depth 2 · orphan-root

```text
🚀 onReset(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-query/use-select-query.ts:56]
  └─> onChange(next: readonly string[]): void [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-query/use-select-query.ts:45]
```

**280. `QueryFacetButton`** — depth 2 · orphan-root

```text
🚀 QueryFacetButton(properties: Readonly<QueryFacetButtonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/query-facet-button/query-facet-button.tsx:44]
   ↳ Renders a facet as a button of its swatch, icon, label and direction arrow.
  └─> useQueryFacet(label: string, direction: SortDirection | undefined): UseQueryFacetResult [projects/caelundas/caelundas-web/src/components/query-bar/components/query-facet-button/hooks/use-query-facet/use-query-facet.ts:11]
     ↳ Names a facet button's direction: its arrow, label and the direction Reverse turns to; nothing for a facet with none.
```

**281. `createFacetMenu`** — depth ≥ 2 · orphan-root

```text
🚀 createFacetMenu(…): FacetMenu [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-strip-facet/use-query-strip-facet.ts:32]
  └─> toFacetMenu(…): FacetMenu [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-strip-facet/use-query-strip-facet.ts:71]
     ↳ The menu of a one-row facet: the whole list, its row picked, the newly picked row handed on.
```

**282. `createTagsMenu`** — depth ≥ 2 · orphan-root

```text
🚀 createTagsMenu(…): FacetMenu [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-strip-facet/use-query-strip-facet.ts:36]
  └─> toTagsMenu(…): FacetMenu [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-strip-facet/use-query-strip-facet.ts:166]
     ↳ The menu of a several-tag facet: the whole list, its tags ticked, a box press handed on.
```

**283. `onValueChange`** — depth ≥ 2 · orphan-root

```text
🚀 onValueChange(next: string[]): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-strip-facet/use-query-strip-facet.ts:85]
  └─> find(…)(value: string): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-strip-facet/use-query-strip-facet.ts:87]
```

**284. `QueryFacet`** — depth 2 · orphan-root

```text
🚀 QueryFacet(properties: Readonly<QueryFacetProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/components/query-facet/query-facet.tsx:41]
   ↳ Renders one facet as its button and segments joined to an optional ellipsis, each opening its menu.
  └─> map(…)(segment: QueryFacetSegmentProperties): React.JSX.Element [projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/components/query-facet/query-facet.tsx:79]
```

**285. `QueryFacetFoldedButton`** — depth ≥ 2 · orphan-root

```text
🚀 QueryFacetFoldedButton(properties: Readonly<QueryFacetFoldedButtonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/components/query-facet-folded-button/query-facet-folded-button.tsx:31]
   ↳ Renders the second button of a folded strip, counting the facets folded away, which unfolds the strip when pressed.
  └─> useQueryStrip(): UseQueryStripResult [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-query-strip/use-query-strip.ts:14]
     ↳ Gives how the query strips fold: each strip's fold, the count text, whether a strip is attached and the fold it draws.
```

**286. `QueryStripView`** — depth 2 · orphan-root

```text
🚀 QueryStripView(properties: Readonly<QueryStripViewProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/query-strip-view.tsx:43]
   ↳ Renders a strip's model: the opener with its tree, then each facet with its tree and ellipsis.
  └─> toOpenChange(key: string): (open: boolean) => void [projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/query-strip-view.tsx:69]
```

**287. `onValueChange`** — depth ≥ 2 · orphan-root

```text
🚀 onValueChange(next: string[]): void [projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/query-strip-view.tsx:61]
  └─> setOpenKey(…)(current: string | undefined): string | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/query-strip-view.tsx:65]
```

**288. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(open: boolean): void [projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/query-strip-view.tsx:69]
  └─> setOpenKey(…)(current: string | undefined): string | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/query-strip-view.tsx:70]
```

**289. `removeRule`** — depth ≥ 2 · orphan-root

```text
🚀 removeRule(query: EventFilterQuery, id: string): EventFilterQuery [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:148]
   ↳ The tree without the rule, and the groups that leaves empty.
  └─> rewrite(…)(): undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:149]
```

**290. `setValue`** — depth ≥ 2 · orphan-root

```text
🚀 setValue(query: EventFilterQuery, id: string, value: EventFilterValue): EventFilterQuery [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:210]
   ↳ The tree with a rule's value replaced.
  └─> rewrite(…)(…): { value: EventFilterValue; id: string; negated?: boolean; operator: string; path: string[]; type: "rule"; } [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:217]
```

**291. `handleDayClick`** — depth ≥ 2 · orphan-root

```text
🚀 handleDayClick(date: Date): void [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:73]
  └─> handleCommit(next: DateRangeValue): void [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:68]
```

**292. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:140]
  └─> handleCommit(next: DateRangeValue): void [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:68]
```

**293. `moveRuleField`** — depth 2 · orphan-root

```text
🚀 moveRuleField(…): EventFilterGroup [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/hooks/use-filter-field-facet/use-filter-field-facet.ts:85]
   ↳ Moves a rule to another field with that field's operator and no values; no field is filtered twice.
  └─> listRules(nodes: readonly EventFilterNode[]): EventFilterRule[] [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/hooks/use-filter-field-facet/use-filter-field-facet.ts:68]
     ↳ Every rule of a tree, nested ones included.
```

**294. `onPick`** — depth ≥ 2 · orphan-root

```text
🚀 onPick(picked: string): void [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:75]
  └─> find(…)(candidate: EventFilterField): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:77]
```

**295. `onValueChange`** — depth ≥ 2 · orphan-root

```text
🚀 onValueChange(next: string[]): void [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:63]
  └─> map(…)(item: string): string [projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:66]
```

**296. `onReset`** — depth 2 · orphan-root

```text
🚀 onReset(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/use-group-query.ts:74]
  └─> onChange(next: readonly EventGroupLevelInput[]): void [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/use-group-query.ts:55]
```

**297. `onPick`** — depth ≥ 2 · orphan-root

```text
🚀 onPick(next: string[]): void [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-facets/use-group-facets.ts:77]
  └─> filter(…)(id: string): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-facets/use-group-facets.ts:79]
```

**298. `onRemove`** — depth ≥ 2 · orphan-root

```text
🚀 onRemove(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-facets/use-group-facets.ts:223]
  └─> filter(…)(_other: GroupRun, at: number): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-facets/use-group-facets.ts:224]
```

**299. `listShown`** — depth ≥ 2 · orphan-root

```text
🚀 listShown(…): Set<string> [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:24]
  └─> listShownFigures(…): Set<string> [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:84]
     ↳ The names of the constellations a choice of figures draws.
```

**300. `toResetChange`** — depth 2 · orphan-root

```text
🚀 toResetChange(): SkySearchChange [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:212]
   ↳ The change the Default button makes: every key the menu sets, removed.
  └─> map(…)(key: keyof SkyfieldParameters): [keyof SkyfieldParameters, undefined] [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:213]
```

**301. `toSkyParameterChange`** — depth 2 · orphan-root

```text
🚀 toSkyParameterChange(key: SkyParameterKey, value: number | string): SkySearchChange [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:220]
   ↳ The change that writes one setting, or removes it when it is set back to its default, so a link names only what differs.
  └─> isDefault(key: SkyParameterKey, value: number | string): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:58]
     ↳ Whether a value is its key's default, a color in any case.
```

**302. `search`** — depth 2 · orphan-root

```text
🚀 search(…): { page: number | undefined; layout?: "table" | "day" | "week" | "month" | "timeline" | "charts" | "totals" | "skyfield" | undefined; "layout.ad"?: "c" | "e" | undefined | undefined; "layout.colors"?: false | undefined | undefined; ... 41 more ...; "skyfield.vFov"?: SkySearchValue | undefined; } | { ...; } [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/page-strip/hooks/use-page-strip/hooks/use-page-query/use-page-query.ts:25]
  └─> toLinkedPage(page: number): number | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/page-strip/hooks/use-page-strip/hooks/use-page-query/use-page-query.ts:61]
     ↳ The page as the link holds it: the first is the default, so it is left out.
```

**303. `flatMap(…)`** — depth 2 · orphan-root

```text
🚀 flatMap(…)(this: undefined, planet: string): string[] [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/view-strip/view-strip.constants.ts:44]
  └─> map(…)(kind: string): string [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/view-strip/view-strip.constants.ts:45]
```

**304. `onPick`** — depth ≥ 2 · orphan-root

```text
🚀 onPick(picked: string): void [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:102]
  └─> map(…)(id: string): string [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:104]
```

**305. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-metrics/use-select-metrics.ts:70]
  └─> filter(…)(_entry: string, at: number): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-metrics/use-select-metrics.ts:71]
```

**306. `onNext`** — depth ≥ 2 · orphan-root

```text
🚀 onNext(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:207]
  └─> wrapLongitude(degrees: number): number [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-geometry.utilities.ts:130]
     ↳ Wraps an observer longitude into `(-180, 180]`, rounded to one decimal place.
```

**307. `onPrevious`** — depth ≥ 2 · orphan-root

```text
🚀 onPrevious(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:215]
  └─> wrapLongitude(degrees: number): number [projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-geometry.utilities.ts:130]
     ↳ Wraps an observer longitude into `(-180, 180]`, rounded to one decimal place.
```

**308. `pathSort`** — depth 2 · orphan-root

```text
🚀 pathSort(sort: QuerySortLevel, fields: readonly EventGroupField[]): string | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-facets/hooks/use-sort-labels/use-sort-labels.ts:191]
   ↳ The whole name of a tag sort, for its tooltip: its root, then the tag; none for any other sort or a root's own.
  └─> find(…)(candidate: GroupNodeOption): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-facets/hooks/use-sort-labels/use-sort-labels.ts:196]
```

**309. `search`** — depth 2 · orphan-root

```text
🚀 search(…): { fold: string | undefined; layout?: "skyfield" | "month" | "week" | "day" | "timeline" | "table" | "charts" | "totals" | undefined; "layout.ad"?: "c" | "e" | undefined | undefined; "layout.colors"?: false | undefined | undefined; ... 41 more ...; "skyfield.vFov"?: SkySearchValue | undefined; } [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-fold-query/use-fold-query.ts:31]
  └─> toFoldSearch(strips: readonly FoldableStrip[]): string | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:355]
     ↳ The link's value for the folded strips; none when none are folded.
```

**310. `onReset`** — depth 2 · orphan-root

```text
🚀 onReset(): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-fold-query/use-fold-query.ts:34]
  └─> onChange(strips: readonly ("filter" | "group" | "sort" | "select")[]): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-fold-query/use-fold-query.ts:27]
```

**311. `QueryBar`** — depth ≥ 2 · orphan-root

```text
🚀 QueryBar(properties: Readonly<QueryBarProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/query-bar.tsx:37]
   ↳ Renders what asks the calendar a question, in a row: layout, look, view, paging, selecting, grouping, sorting, then…
  └─> useFoldQuery(): UseFoldQueryResult [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-fold-query/use-fold-query.ts:15]
     ↳ Reads the folded strips from the link and writes them in place, so folding does not fill the history.
```

**312. `retry`** — depth ≥ 2 · orphan-root

```text
🚀 retry(): void [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/components/metric-catalog-provider/metric-catalog-provider.tsx:48]
  └─> setAttempt(…)(count: number): number [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/components/metric-catalog-provider/metric-catalog-provider.tsx:51]
```

**313. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(date: FilterDateRange): React.JSX.Element [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/index-calendar.tsx:102]
  └─> findPagePlace(…): PageData | null [projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/page-strip/calendar-page-place.utilities.ts:24]
     ↳ Where the table stands among its pages: its events' page, or its top level's when it is grouped and the load was for it.
```

**314. `map(…)`** — depth 2 · orphan-root

```text
🚀 map(…)(…): { bars: { key: string; width: string; }[]; id: string; } [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-calendar-skeleton/layout-calendar-skeleton.constants.ts:30]
  └─> map(…)(width: string, position: number): { key: string; width: string; } [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-calendar-skeleton/layout-calendar-skeleton.constants.ts:32]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `applySkyfieldAlmanacSvg` | 8 | `createRenderContext`, `createAspectDiff`, `updateAspectPair`, `formatAspectEntry`, `commitAspectsLayer`, `replaceSvgLayer`, `buildEclipsesLayer`, `buildBodyOverlaysLayer` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/components/skyfield-hover-card/skyfield-almanac-svg.utilities.ts:29` |
| `scanSkyfieldCalendarEvents` | 8 | `initializeScanState`, `hasDailyTag`, `extractBodySlugs`, `isEventActiveAt`, `recordBodyEvents`, `recordLuminaryEvents`, `recordSignAndWheelTags`, `recordAspectChords` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/skyfield-almanac.utilities.ts:26` |
| `toCalendarEventsInput` | 8 | `startFilterState`, `toFilterRuleItem`, `pushChildGroups`, `readColumnsAndMetrics`, `pushSelectedTags`, `toGroupingPart`, `toPaginationPart`, `toSortingPart` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/calendar-events-api.utilities.ts:69` |

<details>
<summary>998 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `useSkyfield` | 8 | `useConstellationName`, `useSkyfieldOverrides`, `useWindowSize`, `useSyncExternalStore(…)`, `useMemo(…)`, `useEffect(…)`, `useEffect(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/use-skyfield.ts:62` |
| `createEventGroupFields` | 8 | `describeRoot`, `findDerivedRoot`, `toMenus`, `createRootIcon`, `map(…)`, `listGroupNodes`, `createTagOptions`, `listOfferedValues` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:47` |
| `toGroupPages` | 8 | `createEmptyMetricMap`, `readPreviousByKey`, `readEventsCount`, `nodeHasChildren`, `readColumnCountsEntry`, `readMetricValuesEntry`, `findInsertIndex`, `buildCompareOnlyNode` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.utilities.ts:150` |
| `findGroupPages` | 8 | `initExpandWave`, `toCalendarEventsInput`, `toOpenGroupCall`, `readCalendarEvents`, `toGroupPages`, `buildExtraCalls`, `applyExtraAnswers`, `advanceExpandWave` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/group-pages-api.utilities.ts:37` |
| `readGroupTree` | 8 | `countGroupLevels`, `emptyStore`, `listMissing`, `buildInitialWave`, `readGroupBatch`, `mergeWave`, `buildNextWave`, `holdEmpty` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/calendar-group-reads.utilities.ts:33` |
| `useGroupLevels` | 8 | `useGroupLevelStore`, `usePruneOpenGroups`, `useMemo(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useGroupLevelActions`, `useOpenGroupLoader` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.ts:34` |
| `CalendarMonthGrid` | 8 | `useCalendarDays`, `useMonth`, `useWeekNumber`, `useMemo(…)`, `useMemo(…)`, `useMonthBands`, `useMemo(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/calendar-month-grid.tsx:53` |
| `buildTree` | 8 | `listOfferedValues`, `pickCandidates`, `nestTagItems`, `dropListedRows`, `toTagItemRows`, `describeTagItems`, `toFieldItem`, `attachDateRows` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/use-facet-tree.ts:152` |
| `useGroupStrip` | 8 | `useGroupQuery`, `useFacetTree`, `useEventGroupFields`, `useQueryStripFacet`, `useGroupStripReplace`, `useGroupStripRuns`, `readGrouping`, `useGroupFacets` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/use-group-strip.ts:30` |
| `useDisplaySky` | 8 | `useSkyfieldSettings`, `useSkyfieldControls`, `toSliderInput`, `toOptions`, `toBranch`, `toNode`, `toFigures`, `listTicked` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/use-display-sky.ts:29` |
| `useSelectColumns` | 8 | `useTable`, `useSelectParts`, `useQueryStripFacet`, `useMemo(…)`, `useCallback(…)`, `useMemo(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:31` |
| `useSortStrip` | 8 | `useMetricCatalog`, `useSortLevels`, `useQueryStripFacet`, `useSortQuery`, `useSelectQuery`, `useFacetTree`, `useMemo(…)`, `useSortFacets` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/use-sort-strip.ts:24` |
| `resolveTreeInputs` | 8 | `toRangeDates`, `listPreviewKeys`, `isComparing`, `needsGroupableParents`, `listReadGroups`, `keepOpenGroups`, `resolveSortLevels`, `resolveTableInputs` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/calendar-reads.utilities.ts:171` |
| `loadCalendar` | 8 | `readBasics`, `resolveQueries`, `resolveTreeInputs`, `planGroupTree`, `readGroupTree`, `readEvents`, `readLayoutMetrics`, `describeLoad` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/calendar-loader.utilities.ts:45` |
| `sampleAndApplyPlaybackFrame` | 7 | `findSkyfieldGroups`, `parseCameraMetrics`, `getSkyfieldPlaybackClockMs`, `getSkyfieldPlaybackBracket`, `interpolateBracketBodies`, `getSkyfieldAlmanac`, `replaceAspectsLayer` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-camera/skyfield-camera.utilities.ts:107` |
| `useSkyfieldCamera` | 7 | `useSkyfieldOverrides`, `createInitialMotionState`, `useSyncEffect(…)`, `useSyncEffect(…)`, `useSyncEffect(…)`, `useEffect(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-camera/use-skyfield-camera.ts:71` |
| `useEventFormat` | 7 | `useEventStamps`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/use-event-format.ts:18` |
| `useSkyfieldAspectEvent` | 7 | `readActiveTimeMs`, `formatCalendarDay`, `useState(…)`, `useMemo(…)`, `useMemo(…)`, `clampCardPosition`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-aspect-event/use-skyfield-aspect-event.ts:33` |
| `applyExtraAnswers` | 7 | `applyDayTargets`, `createEmptyMetricMap`, `indexPreviewPrevious`, `readGroupNodes`, `toPreviewNode`, `collectCompareOnlyPreviews`, `insertPreviewSorted` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/calendar-group-extras.utilities.ts:29` |
| `readGroupBatch` | 7 | `toCalendarEventsInput`, `toOpenGroupCall`, `readCalendarEvents`, `toGroupPages`, `buildExtraCalls`, `applyExtraAnswers`, `collectEventPages` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/group-pages-api.utilities.ts:128` |
| `useGroupLevelActions` | 7 | `useGroupLevelFailure`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-actions/use-group-level-actions.ts:17` |
| `togglePick` | 7 | `scopeFilter`, `findTarget`, `isPickOn`, `nextValue`, `createRuleId`, `replaceRule`, `isRemoved` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/hooks/use-group-rules/hooks/use-event-query-filter-rules/use-event-query-filter-rules.ts:176` |
| `labelRows` | 7 | `listLeafIds`, `findCommonPath`, `find(…)`, `every(…)`, `listSiblingIds`, `countTags`, `pluralize` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-group-tags/use-event-group-tags.ts:96` |
| `summarizeTags` | 7 | `pickShortestRows`, `map(…)`, `includeRoot`, `findCommonPath`, `find(…)`, `find(…)`, `labelRows` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-group-tags/use-event-group-tags.ts:252` |
| `useEventQueryGroup` | 7 | `useEventQueryTags`, `useEventQueryMenu`, `useEventGroupFields`, `useEventGroupTags`, `useGroupStripChange`, `useGroupLevels`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-group/use-event-query-group.ts:35` |
| `useSortLevels` | 7 | `useSortParts`, `useMetricOptions`, `useSelectStripScope`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:33` |
| `CalendarAllDay` | 7 | `useCalendarDays`, `useAllDay`, `useMemo(…)`, `usePlaceMode`, `map(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/calendar-all-day.tsx:43` |
| `useLayoutCalendarClusters` | 7 | `useWeekEdges`, `useClusterEvents`, `useGroupBlock`, `getLayoutDays`, `useClusterInput`, `useMemo(…)`, `useOpenBlocks` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-layout-calendar-clusters/use-layout-calendar-clusters.ts:22` |
| `useLayoutCalendar` | 7 | `useEventCalendarEvents`, `useLayoutCalendarScale`, `useLayoutCalendarClusters`, `useCalendarGridRenderers`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/use-layout-calendar.ts:23` |
| `toDayGroups` | 7 | `map(…)`, `countOnDay`, `countBanded`, `isOpenAt`, `colorGroup`, `listDayEvents`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/calendar-month-grid.utilities.ts:34` |
| `LayoutCalendar` | 7 | `useLayoutOpen`, `useGroupLevels`, `useLayoutPaging`, `useLayoutCalendarGroups`, `useMemo(…)`, `useMemo(…)`, `useLayoutSync` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/layout-calendar.tsx:36` |
| `useChartDrawing` | 7 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-charts/hooks/use-chart-drawing/use-chart-drawing.ts:24` |
| `LayoutDatabaseTotals` | 7 | `useLayoutOpen`, `useRangeNavigation`, `useGroupLevels`, `useLayoutSync`, `useLayoutMetricGroups`, `useLayoutDatabaseTotals`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/layout-database-totals.tsx:28` |
| `useRowLayout` | 7 | `useTableGroupRow`, `useEventLabel`, `useEventColors`, `useGanttEvents`, `useUngroupedRows`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-rows/hooks/use-row-layout/use-row-layout.ts:34` |
| `LayoutTimeline` | 7 | `useLayoutOpen`, `useGroupLevels`, `useLayoutSync`, `useLayoutPaging`, `useLayoutTimelineRows`, `useLayoutTimeline`, `useLayoutTimelineTree` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/layout-timeline.tsx:90` |
| `useColorSchemes` | 7 | `usePaintValues`, `usePaintNode`, `usePaintTags`, `usePaintTagRoots`, `useEventColors`, `useTagOption`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/use-color-schemes.ts:26` |
| `createFilterItems` | 7 | `listPickFields`, `toCascaderNode`, `toRowValue`, `nestOptions`, `toFieldNode`, `toAddNodes`, `listAddFields` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-cascader/use-filter-cascader.ts:78` |
| `createRuleFacets` | 7 | `filter(…)`, `find(…)`, `toUnknownFacet`, `toOperationSegment`, `createValueSegment(…)`, `createEllipsis`, `createFieldMenu` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:90` |
| `useGroupFacets` | 7 | `useGroupStripItems`, `useGroupLevels`, `useLockedFacets`, `map(…)`, `toMenu`, `createRunActions`, `createOpenerMenu` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-facets/use-group-facets.ts:38` |
| `useGroupStripRuns` | 7 | `useEventGroupTags`, `useGroupLevels`, `useFacetMenu`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-strip-runs/use-group-strip-runs.ts:22` |
| `CalendarPage` | 7 | `useIndexParts`, `useUnofferedTags`, `useLayoutParameters`, `useWidthReload`, `useMemo(…)`, `useEffect(…)`, `findLoadedFor` | `projects/caelundas/caelundas-web/src/components/calendar-page/calendar-page.tsx:38` |
| `readEvents` | 7 | `readEveryEvent`, `toSpanningQuery`, `isGroupedLayout`, `isMetricLayout`, `findEventPage`, `toDays`, `toPageQuery` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/calendar-reads.utilities.ts:65` |
| `updateBodySymbols` | 6 | `readCachedLabel`, `resolveSkyfieldIconFiles`, `replaceMarkerSymbolGroup`, `appendSvgSymbolIcons`, `ensureSvgTintFilter`, `appendSvgText` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-camera/skyfield-symbols.utilities.ts:295` |
| `updateSignSymbols` | 6 | `readCachedLabel`, `resolveSkyfieldIconFiles`, `replaceMarkerSymbolGroup`, `appendSvgSymbolIcons`, `ensureSvgTintFilter`, `appendSvgText` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-camera/skyfield-symbols.utilities.ts:353` |
| `updateWheelSymbols` | 6 | `readCachedLabel`, `resolveSkyfieldIconFiles`, `replaceMarkerSymbolGroup`, `appendSvgSymbolIcons`, `ensureSvgTintFilter`, `appendSvgText` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-camera/skyfield-symbols.utilities.ts:400` |
| `formatAspectEntry` | 6 | `computeSeparation`, `escapeSvg`, `ensureSvgTintFilter`, `resolveSkyfieldIconFiles`, `formatSvgBadgeMarkup`, `formatAspectStroke` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/components/skyfield-hover-card/skyfield-almanac-svg.utilities.ts:265` |
| `readStroke` | 6 | `isHexadecimalColor`, `isFiniteNumber`, `normalizeHexadecimalColor`, `clampNumber`, `map(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:197` |
| `syncIncomingSky` | 6 | `resetMotionState`, `getSkyfieldPlayback`, `readBodyTargets`, `shouldLockSidereal`, `applyIncomingTargets`, `renderMotionFrame` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-camera/use-skyfield-camera.ts:467` |
| `useEventIcons` | 6 | `useSymbolIcons`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-glyphs/hooks/use-event-icons/use-event-icons.ts:18` |
| `useLayoutParameters` | 6 | `useLayoutQuery`, `useDisplayQuery`, `useDateFiltering`, `useDisplaying`, `useLayout`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/use-layout-parameters.ts:16` |
| `useRangeNavigation` | 6 | `useCalendarDays`, `useRangeDates`, `useCallback(…)`, `useCallback(…)`, `useMemo(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:19` |
| `useSkyfieldExplorer` | 6 | `useSkyfieldOverrides`, `useCallback(…)`, `useSkyfieldHover`, `useMemo(…)`, `useEffect(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/use-skyfield-explorer.ts:46` |
| `LayoutSkyfield` | 6 | `useRangeDates`, `useRangeNavigation`, `useSkyfieldExplorer`, `useEffect(…)`, `useEffect(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/layout-skyfield.tsx:43` |
| `toOpenGroupCall` | 6 | `parseGroupPath`, `resolveRemainingGrouping`, `readNextLevelField`, `assembleOpenCall`, `buildPathFiltering`, `selectOpenItems` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/group-pages-api.utilities.ts:212` |
| `useEffect(…)` | 6 | `toLevelReads`, `findMissing`, `countGroupLevels`, `filter(…)`, `filter(…)`, `settle` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/use-open-group-loader.ts:38` |
| `EventMenuSubmenu` | 6 | `useMenuClick`, `useEventMenuSubmenu`, `filter(…)`, `flatMap(…)`, `flatMap(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/components/event-menu-submenu/event-menu-submenu.tsx:37` |
| `CalendarAllDayIcons` | 6 | `useAllDay`, `usePill`, `useLayoutCalendarFittingCount`, `map(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/components/calendar-all-day-icons/calendar-all-day-icons.tsx:41` |
| `useTable` | 6 | `useCalendarDays`, `useDurationSpan`, `useTableCells`, `useTableColumns`, `useTableCellText`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table/use-table.ts:19` |
| `useCalendarGridRenderers` | 6 | `useCalendarDays`, `useEventFormat`, `useWeekEdges`, `useGridSections`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-calendar-grid-renderers/use-calendar-grid-renderers.ts:24` |
| `useCharts` | 6 | `useChartColors`, `useMetricValues`, `useChartSegments`, `useChartBars`, `useChartDrawing`, `useChartState` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-charts/use-charts.ts:16` |
| `LayoutDatabaseCharts` | 6 | `useLayoutOpen`, `useRangeNavigation`, `useGroupLevels`, `useLayoutSync`, `useLayoutMetricGroups`, `useLayoutDatabaseCharts` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-charts/layout-database-charts.tsx:29` |
| `useTableGroupRow` | 6 | `useColorDerive`, `useNameTint`, `useGroupGeometry`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table-group-row/use-table-group-row.ts:22` |
| `TableHeadStrip` | 6 | `useTable`, `useTableColumnHeads`, `map(…)`, `filter(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-head-strip/table-head-strip.tsx:34` |
| `useTableRows` | 6 | `useEventColors`, `useLevelIcons`, `map(…)`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table-rows/use-table-rows.ts:19` |
| `LayoutDatabaseTable` | 6 | `useTableColumns`, `useLayoutOpen`, `useGroupLevels`, `useLayoutSync`, `useTableRows`, `useLayoutDatabaseTable` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/layout-database-table.tsx:30` |
| `useGroupStripReplace` | 6 | `useEventGroupFields`, `useGroupStripChange`, `useGroupLevels`, `useGroupStripItems`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-strip-replace/use-group-strip-replace.ts:24` |
| `useSkyfieldDisplay` | 6 | `useDisplayQuery`, `useSkyfieldSettings`, `useSkyfieldControls`, `buildDisplayValues`, `buildDisplayItems`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-skyfield-display/use-skyfield-display.ts:46` |
| `handleDisplayChange` | 6 | `map(…)`, `filter(…)`, `sameSet`, `compactConstellationSelection`, `findToggledLeaf`, `applyDisplayPick` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-skyfield-display/use-skyfield-display.ts:390` |
| `useDisplayStrip` | 6 | `useDisplayQuery`, `useLayoutQuery`, `useGroupQuery`, `useDisplaySky`, `useSkyfieldDisplay`, `buildCalendarDisplay` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/use-display-strip.ts:43` |
| `chooseMetrics` | 6 | `isMetricLayout`, `buildMetricCatalog`, `askMetricCatalog`, `resolveMetrics`, `getSortMetric`, `isZeroIfEmptyMetric` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/components/metric-catalog-provider/calendar-metrics.utilities.ts:30` |
| `readBasics` | 6 | `resolveWindow`, `toDays`, `readCached(…)`, `readCached`, `chooseMetrics`, `toSortLevels` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/calendar-loader.utilities.ts:125` |
| `buildEclipsesLayer` | 5 | `splitEventLabelSymbols`, `ensureSvgTintFilter`, `resolveSkyfieldIconFiles`, `formatSvgBadgeMarkup`, `escapeSvg` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/components/skyfield-hover-card/skyfield-body-shapes.utilities.ts:75` |
| `readSkyfieldOverrides` | 5 | `normalizeHexadecimalColor`, `readNumber`, `readConstellationNames`, `readStrokes`, `clampNumber` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:29` |
| `step` | 5 | `interpolateCamera`, `isCameraSettled`, `advanceSidereal`, `advanceBodies`, `renderMotionFrame` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-camera/use-skyfield-camera.ts:437` |
| `drainSkyfieldQueue` | 5 | `isStillMounted`, `fetchSkyfieldFrame`, `isCurrentRequest`, `bufferPlaybackFrame`, `commitSkyfieldFrame` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield-queue.utilities.ts:25` |
| `listBranchRelations` | 5 | `listOffered`, `listValues(…)`, `listValues`, `listValues(…)`, `listValues(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-parent/use-query-menu-parent.ts:31` |
| `useQueryMenuTree` | 5 | `useNodeMenu`, `useQueryMenuItems`, `useQueryMenuKeys`, `useQueryMenuPress`, `useQueryMenuRows` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:32` |
| `getLayoutDays` | 5 | `joinSpans`, `getTimelineDays`, `getRangeDays`, `getVisibleDays`, `shiftDays` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities.ts:58` |
| `useSkyfieldHover` | 5 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hover/use-skyfield-hover.ts:35` |
| `useCallback(…)` | 5 | `readSpinHitContext`, `findNearestBody`, `findNearestAspect`, `findNearestStar`, `findNearestConstellation` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hover/use-skyfield-hover.ts:73` |
| `buildExtraCalls` | 5 | `buildMetricSelection`, `parseGroupPath`, `buildPathFiltering`, `isPreviewTag`, `pushPreviewCall` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/calendar-group-extras.utilities.ts:69` |
| `useExpandedGroupChanges` | 5 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:20` |
| `readLevelGroupKeys` | 5 | `readChildrenKeys`, `readNamedEntries`, `readTagsByDepth`, `ownerOfTimeKey`, `matchTimeEntry` | `projects/caelundas/caelundas-web/src/components/layouts/event-group-keys.utilities.ts:98` |
| `useEventQuerySort` | 5 | `useEventQueryTags`, `useEventQueryMenu`, `useEventFormat`, `useSortLevels`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-sort/use-event-query-sort.ts:30` |
| `splitKeyed` | 5 | `getScope`, `collectKeyed`, `toKeyedNode`, `sort(…)`, `linkKeyed` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.utilities.ts:395` |
| `useOpenGroups` | 5 | `useNameTint`, `useEventOutline`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-open-groups/use-open-groups.ts:18` |
| `useGroupBlock` | 5 | `useBlockSpans`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-group-block/use-group-block.ts:20` |
| `useWeekEdges` | 5 | `useEdgeSpans`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-week-edges/use-week-edges.ts:24` |
| `useAllDay` | 5 | `useAllDayGroups`, `useWeekNumber`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/hooks/use-all-day/use-all-day.ts:16` |
| `useVirtualList` | 5 | `useVirtualWindow`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-row-list/components/virtual-list/hooks/use-virtual-list/use-virtual-list.ts:17` |
| `useTableCells` | 5 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table/hooks/use-table-cells/use-table-cells.ts:17` |
| `useOpenBlocks` | 5 | `useMemo(…)`, `useMemo(…)`, `useCallback(…)`, `useMemo(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-layout-calendar-clusters/hooks/use-open-blocks/use-open-blocks.ts:26` |
| `useMonthFiles` | 5 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-month/hooks/use-month-files/use-month-files.ts:14` |
| `useLayoutCalendarGroups` | 5 | `useKeptGroups`, `useMemo(…)`, `useCallback(…)`, `useCallback(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.ts:16` |
| `useMetricValues` | 5 | `useDurationSpan`, `useMetricFormats`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-values/use-metric-values.ts:22` |
| `useMetricTree` | 5 | `useEventGroupOrder`, `useMetricValues`, `useMetricCompare`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-tree/use-metric-tree.ts:20` |
| `useLayoutMetricGroups` | 5 | `useKeptGroups`, `useMetricTree`, `useMemo(…)`, `useMetricExpansion`, `useMetricGroupRows` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-layout-metric-groups/use-layout-metric-groups.ts:24` |
| `useChartsAxis` | 5 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/chart-plot/hooks/use-charts-axis/use-charts-axis.ts:24` |
| `useTotals` | 5 | `useMetricValues`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/hooks/use-totals/use-totals.ts:22` |
| `SkeletonChartCard` | 5 | `useListKeys`, `map(…)`, `map(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-skeleton/components/skeleton-chart-card/skeleton-chart-card.tsx:24` |
| `TableBodyRows` | 5 | `useTable`, `useEventIndent`, `useTableGroupRow`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-body-rows/table-body-rows.tsx:45` |
| `useSortColumns` | 5 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-head-strip/hooks/use-sort-columns/use-sort-columns.ts:18` |
| `useTableColumnHeads` | 5 | `useFacetMenu`, `useSortColumns`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-head-strip/hooks/use-table-column-heads/use-table-column-heads.ts:21` |
| `useLayoutDatabaseTable` | 5 | `useTableGroupRow`, `useTableSticky`, `useRangeNavigation`, `useMemo(…)`, `useLayoutEffect(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-database-table/use-layout-database-table.ts:19` |
| `useTreeWidth` | 5 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-tree/hooks/use-tree-width/use-tree-width.ts:30` |
| `useLayoutTimelineWindow` | 5 | `useWindowRows`, `useViewportReaders`, `useVisibleRows`, `useMemo(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-window/use-layout-timeline-window.ts:15` |
| `useLayoutTimelineBarDialog` | 5 | `useEventLabel`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline/hooks/use-layout-timeline-bar-dialog/use-layout-timeline-bar-dialog.ts:19` |
| `useLayoutTimeline` | 5 | `useLayoutTimelineScale`, `useLayoutTimelineClusters`, `useLayoutTimelineLanes`, `useLayoutTimelineWindow`, `useLayoutTimelineBarDialog` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline/use-layout-timeline.ts:18` |
| `usePaintValues` | 5 | `useEventGroupLabels`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/hooks/use-paint-values/use-paint-values.ts:25` |
| `useGroupColorings` | 5 | `useEventColors`, `useColorSchemes`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/use-group-colorings.ts:18` |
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
| `buildDisplayItems` | 5 | `filter(…)`, `readBranchChildren`, `filter(…)`, `buildConstellationsBranch`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-skyfield-display/use-skyfield-display.ts:242` |
| `useSelectMetrics` | 5 | `useMetricOptions`, `useMetricCatalog`, `useFacetMenu`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-metrics/use-select-metrics.ts:25` |
| `useSelectStrip` | 5 | `useFacetTree`, `useSelectQuery`, `isMetricLayout`, `useSelectColumns`, `useSelectMetrics` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/use-select-strip.ts:21` |
| `useSkyfieldNavigation` | 5 | `buildAngleSliderInputs`, `buildPlaybackStrip`, `buildAltitudeStrip`, `buildLongitudeStrip`, `buildZoomStrip` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:63` |
| `useIndexCalendar` | 5 | `useSortQuery`, `useMemo(…)`, `useMemo(…)`, `useCallback(…)`, `parseAllDayMode` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-index-calendar/use-index-calendar.ts:20` |
| `toQueries` | 5 | `resolveSortLevels`, `toDays`, `toQueriedGrouping`, `toEventSelectInput`, `resolveSelectableColumnIds` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/calendar-reads.utilities.ts:451` |
| `readLayoutMetrics` | 5 | `isComparing`, `toCalendarEventsInput`, `shiftPreviousDays`, `readCalendarEvents`, `toShownTotals` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/components/metric-catalog-provider/calendar-metrics.utilities.ts:69` |
| `describeEmptiness` | 5 | `hasShown`, `readCalendarEvents`, `toCalendarEventsInput`, `toDays`, `readProbeEvents` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-empty/calendar-emptiness.utilities.ts:56` |
| `SkeletonColumns` | 5 | `useListKeys`, `map(…)`, `map(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-columns/skeleton-columns.tsx:25` |
| `computeFocusTarget` | 4 | `readBaseLocalSiderealDegrees`, `roundAngle`, `wrapLongitude`, `clampNumber` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-geometry.utilities.ts:33` |
| `formatSkyfieldHoverCard` | 4 | `clampCardPosition`, `formatBodyCard`, `formatStarCard`, `formatConstellationCard` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-store.utilities.ts:25` |
| `advanceSkyfieldPlayback` | 4 | `getPlaybackKeyframeStepMs`, `readBufferedCeiling`, `finishPlaybackRange`, `commitPlaybackClock` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities.ts:23` |
| `finishPlaybackRange` | 4 | `retainRangeStartKeyframe`, `syncLiveBodyDetails`, `setPlayback`, `notifyPlaybackFrames` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities.ts:259` |
| `syncLiveBodyDetails` | 4 | `getSkyfieldPlaybackBracket`, `publishSkyfieldDetails`, `interpolateBodyDetails`, `getSkyfieldDetails` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities.ts:381` |
| `useEffect(…)` | 4 | `subscribeLiveSkyfieldCamera(…)`, `subscribeLiveSkyfieldCamera`, `subscribeSkyfieldPlaybackFrame(…)`, `subscribeSkyfieldPlaybackFrame` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-camera/use-skyfield-camera.ts:148` |
| `renderMotionFrame` | 4 | `findSkyfieldGroups`, `parseCameraMetrics`, `updateAspectElements`, `updateUprightMarkers` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-camera/use-skyfield-camera.ts:353` |
| `initializeScanState` | 4 | `collectFilterHints`, `expandBodyHint`, `seedDomainHint`, `seedSignHint` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/skyfield-almanac.utilities.ts:208` |
| `recordAspectChords` | 4 | `getAllowedAspectPair`, `find(…)`, `recordCompoundAspectChords`, `findSimpleAspectStyle` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/skyfield-almanac.utilities.ts:257` |
| `toEventSelectInput` | 4 | `getSelectedColumnIds`, `map(…)`, `filter(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:323` |
| `useEffect(…)` | 4 | `publishSkyfieldAlmanac`, `enqueuePrimarySkyfieldRequest`, `enqueueLookaheadKeyframes`, `drainSkyfieldQueue` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/use-skyfield.ts:151` |
| `capOpenGroups` | 4 | `map(…)`, `toSorted(…)`, `map(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-groups.utilities.ts:9` |
| `findFullBranches` | 4 | `listPostOrder`, `coverOf`, `isBranchBoxExcluded`, `toState` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:117` |
| `listBranchTargets` | 4 | `listPostOrder`, `isBranchBoxExcluded`, `collectChildTargets`, `resolveNodeTargets` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:161` |
| `toPickedState` | 4 | `toPicked`, `isPlainFolder`, `some(…)`, `listLeafValues` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:322` |
| `dropUnofferedTags` | 4 | `cleanGrouping`, `listUnoffered`, `cleanColumns`, `cleanSorts` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/hooks/use-unoffered-tags/use-unoffered-tags.ts:104` |
| `SkyfieldHoverCard` | 4 | `useSkyfieldAspectEvent`, `formatSkyfieldHoverCard`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/components/skyfield-hover-card/skyfield-hover-card.tsx:43` |
| `handleWheelGesture` | 4 | `clampNumber`, `roundAngle`, `schedulePreview`, `computePanPosition` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/use-skyfield-explorer.ts:377` |
| `useCallback(…)` | 4 | `readGroupBatch`, `map(…)`, `map(…)`, `setKept(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.ts:114` |
| `useGroupOpening` | 4 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-group-opening/use-group-opening.ts:23` |
| `useGroupsRegistry` | 4 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-groups-registry/use-groups-registry.ts:14` |
| `useLayoutGroupsState` | 4 | `useGroupsRegistry`, `useExpandedGroupChanges`, `useGroupOpening`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/use-layout-groups-state.ts:18` |
| `useLayoutOpen` | 4 | `useLayoutGroupsState`, `useMemo(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open.ts:20` |
| `readGroupKeys` | 4 | `readNamedEntries`, `readSingleTagKey`, `ownerOfTimeKey`, `matchTimeEntry` | `projects/caelundas/caelundas-web/src/components/layouts/event-group-keys.utilities.ts:68` |
| `readNamedEntries` | 4 | `closeEventTags`, `ownerOfTimeKey`, `matchTimeEntry`, `sortTagKeys` | `projects/caelundas/caelundas-web/src/components/layouts/event-group-keys.utilities.ts:336` |
| `readTagsByDepth` | 4 | `closeEventTags`, `findPlace`, `isEventLeafTag`, `insertSortedTag` | `projects/caelundas/caelundas-web/src/components/layouts/event-group-keys.utilities.ts:389` |
| `isPickOn` | 4 | `findRule`, `scopeFilter`, `toTexts`, `every(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/hooks/use-group-rules/hooks/use-event-query-filter-rules/use-event-query-filter-rules.ts:84` |
| `useEventQueryFilter` | 4 | `useTimingPicks`, `useEventQueryMenu`, `useEventQueryTags`, `useEventQueryFilterRules` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-filter/use-event-query-filter.ts:27` |
| `toGroupingChange` | 4 | `resolveEventGrouping`, `placeLevels`, `wantLevels`, `every(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-strip-replace/hooks/use-group-strip-change/use-group-strip-change.ts:21` |
| `useMetricOptions` | 4 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-options/use-metric-options.ts:22` |
| `useCallback(…)` | 4 | `isMetricLayout`, `nestMetrics`, `addMetricItems`, `createKeyItems` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:49` |
| `toSortItems` | 4 | `createKeyItems`, `nestMetrics`, `find(…)`, `prefixTagItem` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:336` |
| `useEventMenuSubmenu` | 4 | `useNodeMenu`, `useEventTagChanges`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/components/event-menu-submenu/hooks/use-event-menu-submenu/use-event-menu-submenu.ts:19` |
| `EventMenuContent` | 4 | `useEventQueryFilter`, `useMenuClick`, `useEventQueryGroup`, `useEventQuerySort` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/components/event-menu-content/event-menu-content.tsx:31` |
| `toKeyedGroups` | 4 | `createTagTree`, `describeKeys`, `readLevelGroupKeys`, `splitKeyed` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.utilities.ts:36` |
| `useClusterEvents` | 4 | `useMergeRuns`, `useCollectRuns`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-cluster-events/use-cluster-events.ts:25` |
| `useMonthBands` | 4 | `useState(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-month-bands/use-month-bands.ts:14` |
| `useMetricFormats` | 4 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-values/hooks/use-metric-formats/use-metric-formats.ts:16` |
| `ChartPlot` | 4 | `useChartsAxis`, `useCharts`, `some(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/chart-plot/chart-plot.tsx:45` |
| `EventGroupDatabaseTotals` | 4 | `useMetricCompact`, `useMetricValues`, `useTotalsSubtotal`, `useOpenGroups` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/components/event-group-database-totals/event-group-database-totals.tsx:43` |
| `useStickyPlan` | 4 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table-sticky/hooks/use-sticky-plan/use-sticky-plan.ts:19` |
| `toLevelRows` | 4 | `map(…)`, `toGroupNode`, `listChildren`, `listEvents` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table-rows/use-table-rows.utilities.ts:37` |
| `LayoutTimelineSkeleton` | 4 | `useListKeys`, `map(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-timeline-skeleton/layout-timeline-skeleton.tsx:28` |
| `EventMenuItems` | 4 | `useEventQueryFilter`, `useMenuClick`, `useEventQueryGroup`, `useEventQuerySort` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/event-timeline-menu/components/event-menu-items/event-menu-items.tsx:29` |
| `useGanttEvents` | 4 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-rows/hooks/use-gantt-events/use-gantt-events.ts:21` |
| `useGanttGroups` | 4 | `useLevelIcons`, `useMemo(…)`, `useCollapsedGroups`, `useRowLabels` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-tree/hooks/use-gantt-groups/use-gantt-groups.ts:17` |
| `useBarClustering` | 4 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-clusters/hooks/use-bar-clustering/use-bar-clustering.ts:21` |
| `useWindowRows` | 4 | `useVirtualWindow`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-window/hooks/use-window-rows/use-window-rows.ts:20` |
| `usePaintTagRoots` | 4 | `useTagTree`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/hooks/use-paint-tag-roots/use-paint-tag-roots.ts:26` |
| `useToolbarNavigation` | 4 | `useCalendarDays`, `useCallback(…)`, `useMemo(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-layout-toolbar/hooks/use-toolbar-navigation/use-toolbar-navigation.ts:19` |
| `Layouts` | 4 | `useLayoutToolbar`, `useGroupColorings`, `isMetricLayout`, `isComparing` | `projects/caelundas/caelundas-web/src/components/layouts/layouts.tsx:149` |
| `useFilterFacets` | 4 | `useFilterFieldFacet`, `useQueryStripFacet`, `useFilterRules`, `useFilterDateRange` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:40` |
| `useFilterScope` | 4 | `useEventFilterFields`, `useFilterQuery`, `useMemo(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-scope/use-filter-scope.ts:18` |
| `applyGroupRules` | 4 | `listGroupPicks`, `rewriteNodes`, `createOwnedId`, `isSameValues` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/hooks/use-group-rules/use-group-rules.ts:39` |
| `useLockedFacets` | 4 | `useLayoutQuery`, `toFacets`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-facets/hooks/use-locked-facets/use-locked-facets.ts:29` |
| `useCallback(…)` | 4 | `resolveEventGrouping`, `spliceRun`, `map(…)`, `every(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-strip-replace/use-group-strip-replace.ts:35` |
| `useCallback(…)` | 4 | `find(…)`, `map(…)`, `findRunNodes`, `collectRunTags` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-strip-runs/use-group-strip-runs.ts:45` |
| `compactConstellationSelection` | 4 | `map(…)`, `filter(…)`, `every(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-skyfield-display/use-skyfield-display.ts:366` |
| `buildCalendarDisplay` | 4 | `isMetricLayout`, `isComparable`, `map(…)`, `buildCalendarDisplayItems` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/use-display-strip.ts:84` |
| `useLayoutStrip` | 4 | `useLayoutQuery`, `map(…)`, `map(…)`, `toLayoutNode` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-strip/use-layout-strip.ts:43` |
| `usePageStrip` | 4 | `usePageQuery`, `listPages`, `getShownRange`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/page-strip/hooks/use-page-strip/use-page-strip.ts:25` |
| `useSkyfieldFocus` | 4 | `buildBodiesBranch`, `buildSignsBranch`, `buildConstellationsBranch`, `buildStarsBranch` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-focus/use-skyfield-focus.ts:41` |
| `applyFocusPick` | 4 | `focusBody`, `focusSign`, `focusConstellation`, `focusStar` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-focus/use-skyfield-focus.ts:90` |
| `buildAltitudeStrip` | 4 | `buildStepperStrip`, `createSliderMenu`, `toSliderNodes`, `formatDegrees` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:87` |
| `buildLongitudeStrip` | 4 | `buildStepperStrip`, `createSliderMenu`, `toSliderNodes`, `formatDegrees` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:182` |
| `onValueChange` | 4 | `find(…)`, `find(…)`, `setSkyfieldPlaybackSpeed`, `toggleSkyfieldPlaybackLoop` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:257` |
| `buildZoomStrip` | 4 | `buildStepperStrip`, `createSliderMenu`, `toSliderNodes`, `formatZoom` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:342` |
| `useSkyfieldStrips` | 4 | `useSkyfieldSettings`, `useSkyfieldControls`, `useSkyfieldFocus`, `useSkyfieldNavigation` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/use-skyfield-strips.ts:27` |
| `resolveQueries` | 4 | `toEventFilterInput`, `listFacetTags`, `resolveGrouping`, `toQueries` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/calendar-reads.utilities.ts:136` |
| `resolveGrouping` | 4 | `pickOfferedGroups`, `createEventGroupFields`, `resolveEventGrouping`, `getDefaultGrouping` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/calendar-reads.utilities.ts:329` |
| `resolveTableInputs` | 4 | `resolveSelectableColumnIds`, `toPageQuery`, `resolveColumns`, `createEventGroupFields` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/calendar-reads.utilities.ts:402` |
| `planGroupTree` | 4 | `toCalendarInputQuery`, `toTimelineInputQuery`, `toTableQuery`, `toMetricInputQuery` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/calendar-group-plan.utilities.ts:17` |
| `applySkyfieldSymbolMode` | 3 | `updateBodySymbols`, `updateSignSymbols`, `updateWheelSymbols` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-camera/skyfield-symbols.utilities.ts:26` |
| `resetSkyfieldPlayback` | 3 | `retainRangeStartKeyframe`, `syncLiveBodyDetails`, `setPlayback` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities.ts:111` |
| `toggleSkyfieldPlayback` | 3 | `retainRangeStartKeyframe`, `syncLiveBodyDetails`, `setPlayback` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities.ts:209` |
| `commitPlaybackClock` | 3 | `notifyPlaybackFrames`, `syncLiveBodyDetails`, `setPlayback` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities.ts:242` |
| `interpolateBodyDetails` | 3 | `clampNumber`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities.ts:274` |
| `useSyncEffect(…)` | 3 | `findSkyfieldGroups`, `applySkyfieldAlmanacSvg`, `computeUprightSuffix` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-camera/use-skyfield-camera.ts:128` |
| `useEffect(…)` | 3 | `prefersReducedMotion`, `renderMotionFrame`, `startMotionLoop` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-camera/use-skyfield-camera.ts:171` |
| `recordLuminaryEvents` | 3 | `addAllowedBodySlugs`, `attachBodyEvent`, `recordEclipseTag` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/skyfield-almanac.utilities.ts:388` |
| `readCalendarEvents` | 3 | `readBatchAlias`, `appendBatchCall`, `keepInCache` | `projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:214` |
| `toEventFilterInput` | 3 | `toRuleInput`, `pushWritten`, `joinInputs` | `projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:267` |
| `enqueueLookaheadKeyframes` | 3 | `getPlaybackKeyframeStepMs`, `some(…)`, `some(…)` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield-queue.utilities.ts:58` |
| `useMemo(…)` | 3 | `scanSkyfieldCalendarEvents`, `resolveSkyfieldTimeMs`, `toSkyfieldInput` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/use-skyfield.ts:106` |
| `warnSkyfieldProblems` | 3 | `isFieldOfViewCut`, `describeSkyfieldProblems`, `findUnknownConstellationNames` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/use-skyfield.ts:440` |
| `CalendarFrame` | 3 | `useSkyfield`, `useSkyfieldOpacity`, `useSkyfieldCamera` | `projects/caelundas/caelundas-web/src/components/calendar-frame/calendar-frame.tsx:24` |
| `useLayouts` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-layouts/use-layouts.ts:14` |
| `useIndexParts` | 3 | `useWideViewport`, `useLayouts`, `useLayoutNames` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/use-index-parts.ts:12` |
| `useSymbolIcons` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-glyphs/hooks/use-event-icons/hooks/use-symbol-icons/use-symbol-icons.ts:22` |
| `filter(…)` | 3 | `readOpenEntry`, `parentOfGroupId`, `isOpenAt` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-groups.utilities.ts:35` |
| `createPickModel` | 3 | `listBranchTargets`, `flatMap(…)`, `findFullBranches` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:74` |
| `settleBranchPress` | 3 | `flatMap(…)`, `filter(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:230` |
| `settleFullBranches` | 3 | `listPostOrder`, `every(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:253` |
| `useQueryMenuPress` | 3 | `useQueryMenuItems`, `useQueryMenuPicks`, `useQueryMenuParent` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:18` |
| `listMatchRows` | 3 | `map(…)`, `matchesQuery`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:50` |
| `toRowModel` | 3 | `toControl`, `toTrailingText`, `toPicked` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:347` |
| `pressKey` | 3 | `find(…)`, `toggleBranch`, `pressRow(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/query-menu-tree.tsx:103` |
| `getCalendarReloadKey` | 3 | `readCalendarSearch`, `readOpeningLayout`, `isMetricLayout` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:150` |
| `resolveEventGrouping` | 3 | `resolveTagLevel`, `resolveParentLevel`, `isAllowed` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:247` |
| `useCalendarDays` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:13` |
| `fitScale` | 3 | `parseCalendarDate`, `getLayoutDays`, `toUtc` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:106` |
| `getPeriod` | 3 | `addCalendarDays`, `toUtc`, `getMonthSpan` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:212` |
| `getPickerRange` | 3 | `toDay`, `getPeriod`, `getLayoutDays` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:237` |
| `listWeekCells` | 3 | `getPeriod`, `formatWeekLabel`, `addCalendarDays` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:329` |
| `useEventStamps` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:10` |
| `TagPills` | 3 | `useTagColors`, `usePill`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/tag-pills/tag-pills.tsx:24` |
| `EventCard` | 3 | `useEventFormat`, `useEventLabel`, `useCardGlyphs` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-card/event-card.tsx:26` |
| `useEffect(…)` | 3 | `isDayInRetryCooldown`, `then(…)`, `readDayAspectEvents` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-aspect-event/use-skyfield-aspect-event.ts:76` |
| `anonymous` | 3 | `findEventPage`, `filter(…)`, `storeDayCacheEntry` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-aspect-event/use-skyfield-aspect-event.ts:260` |
| `computePanPosition` | 3 | `clampNumber`, `roundAngle`, `wrapLongitude` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/use-skyfield-explorer.ts:178` |
| `useLayoutEffect(…)` | 3 | `anonymous`, `measure`, `clip` | `projects/caelundas/caelundas-web/src/components/layouts/components/calendar-toolbar/hooks/use-toolbar-sticky/use-toolbar-sticky.ts:25` |
| `useGroupLevelFailure` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-failure/use-group-level-failure.ts:21` |
| `useGroupLevelStore` | 3 | `useState(…)`, `startKept`, `useLayoutEffect(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/use-group-level-store.ts:17` |
| `useCallback(…)` | 3 | `findGroupPages`, `toGroupPagesOptions`, `setKept(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.ts:52` |
| `useLayoutSync` | 3 | `useGroupRegistration`, `useExpandAllAnswer`, `countGroupLevels` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/use-layout-sync.ts:15` |
| `useTimingPicks` | 3 | `useCalendarDays`, `useEventFormat`, `useEventQueryMenu` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-filter/hooks/use-timing-picks/use-timing-picks.ts:20` |
| `toGrouping` | 3 | `resolveEventGrouping`, `placeLevels`, `wantLevels` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-strip-replace/hooks/use-group-strip-change/use-group-strip-change.ts:137` |
| `labelGroupLevel` | 3 | `find(…)`, `find(…)`, `nameTags` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-group-levels/use-group-levels.ts:127` |
| `useCallback(…)` | 3 | `isOfferedGroup`, `detailDerivedGroup`, `select` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-group/use-event-query-group.ts:48` |
| `dropHiddenSorts` | 3 | `restrictSortKeys`, `restrictGroupFields`, `isSortOfColumn` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-query/hooks/use-select-strip-scope/use-select-strip-scope.ts:39` |
| `createMetricSortItems` | 3 | `nestMetrics`, `addMetricItems`, `createKeyItems` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:151` |
| `toSorts` | 3 | `filter(…)`, `map(…)`, `parseSortToken` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:366` |
| `EventCalendarBlock` | 3 | `useEventFormat`, `useEventOutline`, `useNameTint` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-calendar/components/event-calendar-block/event-calendar-block.tsx:29` |
| `describeKeys` | 3 | `indexEventTagPaths`, `selectNodePath`, `formatTimeKey` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.utilities.ts:200` |
| `CalendarBlockSpans` | 3 | `useGroupBlock`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-group-calendar/components/event-group-calendar-block/components/calendar-block-spans/calendar-block-spans.tsx:40` |
| `TimeLabelMenu` | 3 | `useTimeLabelLevels`, `map(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/time-label/components/time-label-menu/time-label-menu.tsx:44` |
| `useEdgeSpans` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-week-edges/hooks/use-edge-spans/use-edge-spans.ts:18` |
| `usePlaceMode` | 3 | `useMemo(…)`, `useCallback(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-place-mode/use-place-mode.ts:16` |
| `CalendarGroupList` | 3 | `useNameTint`, `useEventOutline`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-open-groups/components/calendar-group-list/calendar-group-list.tsx:33` |
| `CalendarAllDayControl` | 3 | `useAllDay`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/components/calendar-all-day-control/calendar-all-day-control.tsx:49` |
| `VirtualList` | 3 | `useViewportSize`, `useVirtualList`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-row-list/components/virtual-list/virtual-list.tsx:44` |
| `EventRowList` | 3 | `useEventRowHeight`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-row-list/event-row-list.tsx:31` |
| `useOverflowRows` | 3 | `useTable`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-overflow-list/hooks/use-overflow-rows/use-overflow-rows.ts:18` |
| `EventOverflowList` | 3 | `useOverflowRows`, `useMemo(…)`, `formatCalendarDay` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-overflow-list/event-overflow-list.tsx:31` |
| `useGridSections` | 3 | `useCalendarDays`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-calendar-grid-renderers/hooks/use-grid-sections/use-grid-sections.ts:19` |
| `useCollectRuns` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-cluster-events/hooks/use-collect-runs/use-collect-runs.ts:19` |
| `useMergeRuns` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-cluster-events/hooks/use-merge-runs/use-merge-runs.ts:19` |
| `useClusterInput` | 3 | `useMemo(…)`, `useMemo(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-layout-calendar-clusters/hooks/use-cluster-input/use-cluster-input.ts:24` |
| `useLayoutCalendarScale` | 3 | `useLayoutCalendarMonth`, `useLayoutCalendarWeek`, `useLayoutCalendarDay` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-layout-calendar-scale/use-layout-calendar-scale.ts:15` |
| `CalendarMonthBand` | 3 | `useMemo(…)`, `toPlace`, `usePlaceMode` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/components/calendar-month-band/calendar-month-band.tsx:51` |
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
| `LayoutSkeleton` | 3 | `useListKeys`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-skeleton/layout-skeleton.tsx:35` |
| `LayoutDatabaseTableSkeleton` | 3 | `useListKeys`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-database-table-skeleton/layout-database-table-skeleton.tsx:29` |
| `useGroupGeometry` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table-group-row/hooks/use-group-geometry/use-group-geometry.ts:15` |
| `TableTagCell` | 3 | `useTable`, `usePill`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/event-database/components/table-tag-cell/table-tag-cell.tsx:23` |
| `useCallback(…)` | 3 | `map(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table-sticky/hooks/use-sticky-plan/use-sticky-plan.ts:82` |
| `useTableSticky` | 3 | `useStickyShapes`, `useStickyPlan`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table-sticky/use-table-sticky.ts:16` |
| `useEventColors` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-event-colors/use-event-colors.ts:14` |
| `useLayoutTimelineRows` | 3 | `useKeptGroups`, `useRowLayout`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-rows/use-layout-timeline-rows.ts:17` |
| `useCollapsedGroups` | 3 | `useMemo(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-tree/hooks/use-collapsed-groups/use-collapsed-groups.ts:12` |
| `useEventGroupTimeline` | 3 | `useNameTint`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/event-group-timeline/hooks/use-event-group-timeline/use-event-group-timeline.ts:15` |
| `useRowLabels` | 3 | `map(…)`, `useCallback(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-tree/hooks/use-row-labels/use-row-labels.ts:17` |
| `useTreePanelFit` | 3 | `useTreeWidth`, `useMemo(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-tree/hooks/use-tree-panel-fit/use-tree-panel-fit.ts:14` |
| `useClusterRun` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-clusters/hooks/use-cluster-run/use-cluster-run.ts:15` |
| `useLanePacking` | 3 | `useCallback(…)`, `useCallback(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-lanes/hooks/use-lane-packing/use-lane-packing.ts:13` |
| `useTagTops` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/hooks/use-paint-tags/hooks/use-tag-tops/use-tag-tops.ts:13` |
| `usePaintTags` | 3 | `useTagTops`, `useTagTree`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/hooks/use-paint-tags/use-paint-tags.ts:22` |
| `useLayoutToolbar` | 3 | `useToolbarNavigation`, `useLayouts`, `useToolbarFilters` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-layout-toolbar/use-layout-toolbar.ts:17` |
| `DatePickerModes` | 3 | `useCalendarDatePicker`, `filter(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/components/date-picker-modes/date-picker-modes.tsx:30` |
| `DatePickerPeriods` | 3 | `useCalendarDatePicker`, `useState(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/components/date-picker-periods/date-picker-periods.tsx:31` |
| `DatePickerWeeks` | 3 | `useCalendarDatePicker`, `useState(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/components/date-picker-weeks/date-picker-weeks.tsx:28` |
| `useFilterOpener` | 3 | `useQueryMenuItems`, `useGroupStripItems`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-opener/use-filter-opener.ts:17` |
| `createSegment` | 3 | `describeValue`, `toKind`, `createMenu` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:77` |
| `describeValue` | 3 | `nameValue`, `findIcon`, `labelValue` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:135` |
| `rewriteNodes` | 3 | `readOwnedField`, `isSameValues`, `readValues` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/hooks/use-group-rules/use-group-rules.ts:183` |
| `useGroupQuery` | 3 | `useGroupRules`, `useMemo(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/use-group-query.ts:29` |
| `useCallback(…)` | 3 | `find(…)`, `collectRunTags`, `findRunNodes` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-strip-runs/use-group-strip-runs.ts:32` |
| `toggleFigure` | 3 | `listShownFigures`, `isZodiacWhole`, `nameEach` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:171` |
| `toBranch` | 3 | `toOptionNode`, `toOptionInput`, `toNode` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/use-display-sky.ts:178` |
| `toChange` | 3 | `parseLayoutName`, `toLayoutChange`, `find(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-strip/use-layout-strip.ts:101` |
| `useViewStrip` | 3 | `useViewQuery`, `toSelectionKey`, `deriveViewStrip` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/view-strip/hooks/use-view-strip/use-view-strip.ts:28` |
| `toMetricList` | 3 | `parseMetrics`, `filter(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-metrics/use-select-metrics.ts:106` |
| `focusConstellation` | 3 | `find(…)`, `computeConstellationCenter`, `focusPoint` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-focus/use-skyfield-focus.ts:330` |
| `focusSign` | 3 | `find(…)`, `focusPoint`, `eclipticToEquatorial` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-focus/use-skyfield-focus.ts:364` |
| `buildPlaybackStrip` | 3 | `formatPlaybackTimestamp`, `map(…)`, `buildStepperStrip` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:231` |
| `QueryBar` | 3 | `useFoldQuery`, `useQueryStrip`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/query-bar.tsx:37` |
| `useLayoutGroupExpansion` | 3 | `useLayoutGroupsState`, `useReducer(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.ts:17` |
| `LayoutGroupsProvider` | 3 | `useLayoutGroupExpansion`, `keepOpenGroups`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/layout-groups-provider.tsx:27` |
| `MetricCatalogProvider` | 3 | `useCatalogStatus`, `useMemo(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/components/metric-catalog-provider/metric-catalog-provider.tsx:27` |
| `IndexCalendar` | 3 | `useFilterQuery`, `useSelectQuery`, `useIndexCalendar` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/index-calendar.tsx:40` |
| `toSpanningQuery` | 3 | `toSpanningFilter`, `getMonthGrid`, `toEventGroupingInput` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/calendar-events.utilities.ts:87` |
| `resolveSortLevels` | 3 | `listFacetTags`, `toSortLevels`, `isAllowedSort` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/calendar-reads.utilities.ts:382` |
| `toCalendarInputQuery` | 3 | `getLayoutDays`, `toGroupLevelsQuery`, `toDays` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/calendar-group-queries.utilities.ts:30` |
| `toTableQuery` | 3 | `toRangeDates`, `toGroupLevelsQuery`, `toEventSelectInput` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/calendar-group-queries.utilities.ts:103` |
| `toTimelineInputQuery` | 3 | `getLayoutDays`, `toGroupLevelsQuery`, `toDays` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/calendar-group-queries.utilities.ts:131` |
| `resolveWindow` | 3 | `readOpeningLayout`, `parseCalendarDate`, `getLayoutDays` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/calendar-loader.utilities.ts:154` |
| `LayoutsSkeleton` | 3 | `useWideViewport`, `useSkeletonWidth`, `useLayoutNames` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/layouts-skeleton.tsx:29` |
| `readOpeningLayout` | 2 | `readWideViewport`, `getDefaultLayout` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities.ts:54` |
| `buildBodyOverlaysLayer` | 2 | `computeLunarPhaseDegrees`, `buildOverlaysSignature` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/components/skyfield-hover-card/skyfield-body-shapes.utilities.ts:23` |
| `commitAspectsLayer` | 2 | `ensureAspectsLayer`, `appendAspectMarkup` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/components/skyfield-hover-card/skyfield-almanac-svg.utilities.ts:112` |
| `updateAspectPair` | 2 | `computeSeparation`, `formatUpdatedAspectText` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/components/skyfield-hover-card/skyfield-almanac-svg.utilities.ts:425` |
| `findToggledLeaf` | 2 | `find(…)`, `find(…)` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-geometry.utilities.ts:77` |
| `formatBodyCard` | 2 | `map(…)`, `formatSigned` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-store.utilities.ts:143` |
| `readConstellationNames` | 2 | `filter(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:167` |
| `useSyncEffect(…)` | 2 | `syncIncomingSky`, `startMotionLoop` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-camera/use-skyfield-camera.ts:110` |
| `useSyncEffect(…)` | 2 | `findSkyfieldGroups`, `applySkyfieldSymbolMode` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-camera/use-skyfield-camera.ts:118` |
| `subscribeSkyfieldPlaybackFrame(…)` | 2 | `sampleAndApplyPlaybackFrame`, `renderMotionFrame` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-camera/use-skyfield-camera.ts:157` |
| `applyIncomingTargets` | 2 | `prefersReducedMotion`, `seedNewBodies` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-camera/use-skyfield-camera.ts:247` |
| `readTargetCamera` | 2 | `parseLayoutName`, `clampNumber` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-camera/use-skyfield-camera.ts:328` |
| `recordBodyEvents` | 2 | `addAllowedBodySlugs`, `attachBodyEvent` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/skyfield-almanac.utilities.ts:297` |
| `describeDataset` | 2 | `readCalendarEvents`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:58` |
| `findEventPage` | 2 | `readCalendarEvents`, `toCalendarEventsInput` | `projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:91` |
| `toRuleInput` | 2 | `toRuleValues`, `reconcileRuleInput` | `projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:468` |
| `enqueuePrimarySkyfieldRequest` | 2 | `resolveActiveRequestTime`, `clearSkyfieldPlaybackKeyframes` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield-queue.utilities.ts:104` |
| `bufferPlaybackFrame` | 2 | `storeSkyfieldPlaybackKeyframe`, `extractAspectsMarkup` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield-queue.utilities.ts:150` |
| `buildSkyfieldOverlays` | 2 | `buildSkyfieldFlags`, `buildSkyfieldAlmanacInputs` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/use-skyfield.ts:215` |
| `describeSkyfieldProblems` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/use-skyfield.ts:239` |
| `toSkyfieldDrawing` | 2 | `parseLayoutName`, `isEventFilterQuery` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/use-skyfield.ts:341` |
| `useWideViewport` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/use-wide-viewport.ts:13` |
| `EventGlyphs` | 2 | `useEventIcons`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-glyphs/event-glyphs.tsx:24` |
| `useTagLead` | 2 | `useTagGlyph`, `useIconName` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/tag-lead/hooks/use-tag-lead/use-tag-lead.ts:17` |
| `TagLead` | 2 | `useTagLead`, `useLeadMode` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/tag-lead/tag-lead.tsx:31` |
| `keepOpenGroups` | 2 | `capOpenGroups`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-groups.utilities.ts:31` |
| `toggleNodeValues` | 2 | `toNodeState`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-node-menu/use-node-menu.ts:79` |
| `QueryOptionEllipsisOption` | 2 | `useNodeMenu`, `find(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-list/components/query-option/components/query-option-ellipsis/components/query-option-ellipsis-option/query-option-ellipsis-option.tsx:35` |
| `QueryOptionEllipsis` | 2 | `useNodeMenu`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-list/components/query-option/components/query-option-ellipsis/query-option-ellipsis.tsx:39` |
| `QueryMenuList` | 2 | `useEffect(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/components/query-menu-list/query-menu-list.tsx:34` |
| `findLeftTarget` | 2 | `listDrawnRows`, `findIndex(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-keys/use-query-menu-keys.ts:27` |
| `settle` | 2 | `settleBranchPress`, `settleFullBranches` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:101` |
| `findNextRow` | 2 | `filter(…)`, `findIndex(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:30` |
| `listRows` | 2 | `listTreeRows`, `listMatchRows` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:92` |
| `matchesQuery` | 2 | `every(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:148` |
| `pickKeyAction` | 2 | `find(…)`, `pickRowKey` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:165` |
| `toControl` | 2 | `toParentBoxControl`, `toPickedState` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:243` |
| `QueryMenuTree` | 2 | `useQueryMenuTree`, `useState(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/query-menu-tree.tsx:45` |
| `handleKeyDown` | 2 | `setOpen(…)`, `pressKey` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/query-menu-tree.tsx:77` |
| `listOf` | 2 | `forgiving(…)`, `forgiving` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:186` |
| `forgiving(…)` | 2 | `toAllDaySearch`, `parseAllDayMode` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:211` |
| `forgiving(…)` | 2 | `toFoldSearch`, `parseFoldedStrips` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:232` |
| `map(…)` | 2 | `forgiving(…)`, `forgiving` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:272` |
| `parseFoldedStrips` | 2 | `map(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:342` |
| `getDefaultGrouping` | 2 | `collectGroupableBeneath`, `buildBeneathLevels` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:179` |
| `toRangeDates` | 2 | `getRangeDays`, `shiftDays` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities.ts:194` |
| `useDateFiltering` | 2 | `useCalendarDays`, `useLayoutQuery` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-date-filtering/use-date-filtering.ts:12` |
| `toDateSearch` | 2 | `isMetricLayout`, `fitScale` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:48` |
| `useLayout` | 2 | `useLayoutQuery`, `useCalendarDatePicker` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout/use-layout.ts:14` |
| `cleanGrouping` | 2 | `keepLevel`, `isSame` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/hooks/use-unoffered-tags/use-unoffered-tags.ts:62` |
| `cleanSorts` | 2 | `isUnofferedSort`, `isSame` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/hooks/use-unoffered-tags/use-unoffered-tags.ts:82` |
| `useMemo(…)` | 2 | `matchAspectEvent`, `buildFallbackAspectEvent` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-aspect-event/use-skyfield-aspect-event.ts:59` |
| `scoreAspectEvent` | 2 | `inspectEventTags`, `distanceToWindow` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-aspect-event/use-skyfield-aspect-event.ts:288` |
| `useCallback(…)` | 2 | `aspectLineSelector`, `highlightSvgElement` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hover/use-skyfield-hover.ts:53` |
| `useCallback(…)` | 2 | `readSpinHitContext`, `findNearestBody` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hover/use-skyfield-hover.ts:113` |
| `findNearestAspect` | 2 | `distanceToPolyline`, `readAspectDataset` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hover/use-skyfield-hover.ts:217` |
| `findNearestConstellation` | 2 | `distanceToPolyline`, `find(…)` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hover/use-skyfield-hover.ts:287` |
| `findNearestStar` | 2 | `findClosestStarNode`, `findStarOwnerName` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hover/use-skyfield-hover.ts:327` |
| `handlePointerMove` | 2 | `schedulePreview`, `computePanPosition` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/use-skyfield-explorer.ts:327` |
| `schedulePreview` | 2 | `publishLiveSkyfieldCamera`, `setTimeout(…)` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/use-skyfield-explorer.ts:421` |
| `anonymous` | 2 | `measure`, `clip` | `projects/caelundas/caelundas-web/src/components/layouts/components/calendar-toolbar/hooks/use-toolbar-sticky/use-toolbar-sticky.ts:50` |
| `applyEvents` | 2 | `mergeEvents`, `emptyStore` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-store.utilities.ts:23` |
| `applyPages` | 2 | `mergePages`, `emptyStore` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-store.utilities.ts:34` |
| `findMissing` | 2 | `findMissingRead`, `inferHasChildren` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-store.utilities.ts:61` |
| `toGroupLevelsQuery` | 2 | `toGroupSort`, `toEventGroupingInput` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-store.utilities.ts:161` |
| `keepBatch` | 2 | `mergePages`, `mergeEvents` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.utilities.ts:54` |
| `settle` | 2 | `then(…)`, `then(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/calendar-group-reads.utilities.ts:72` |
| `buildNextWave` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/calendar-group-reads.utilities.ts:138` |
| `mergeWave` | 2 | `applyPages`, `applyEvents` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/calendar-group-reads.utilities.ts:221` |
| `useCallback(…)` | 2 | `filter(…)`, `askAgain` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-failure/use-group-level-failure.ts:79` |
| `readParentsOf` | 2 | `readOpened`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-actions/use-group-level-actions.ts:178` |
| `useCallback(…)` | 2 | `pruneOpenChildren`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-prune-open-groups/use-prune-open-groups.ts:24` |
| `useMemo(…)` | 2 | `toLoadedGroups`, `toPages` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.ts:46` |
| `useCallback(…)` | 2 | `readGroupBatch`, `setKept(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.ts:86` |
| `useCallback(…)` | 2 | `setOpenAt`, `isOpenAt` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-group-opening/use-group-opening.ts:95` |
| `useEffect(…)` | 2 | `readOnLevels`, `readOnLeaves` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-paging/use-layout-paging.ts:27` |
| `useEffect(…)` | 2 | `then(…)`, `expandDepth` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-expand-all-answer/use-expand-all-answer.ts:30` |
| `useGroupRegistration` | 2 | `useMemo(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-group-registration/use-group-registration.ts:15` |
| `createTagTree` | 2 | `indexFieldTags`, `orderPlaces` | `projects/caelundas/caelundas-web/src/components/layouts/event-group-keys.utilities.ts:26` |
| `indexFieldTags` | 2 | `recordTagPlace`, `linkTagChild` | `projects/caelundas/caelundas-web/src/components/layouts/event-group-keys.utilities.ts:177` |
| `readChildrenKeys` | 2 | `closeEventTags`, `sortTagKeys` | `projects/caelundas/caelundas-web/src/components/layouts/event-group-keys.utilities.ts:312` |
| `readSingleTagKey` | 2 | `readChildrenKeys`, `closeEventTags` | `projects/caelundas/caelundas-web/src/components/layouts/event-group-keys.utilities.ts:374` |
| `nextValue` | 2 | `filter(…)`, `toTexts` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/hooks/use-group-rules/hooks/use-event-query-filter-rules/use-event-query-filter-rules.ts:116` |
| `week` | 2 | `formatShortDay`, `addCalendarDays` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/event-menu.constants.ts:36` |
| `collectFieldTagIds` | 2 | `findValueIndex`, `addTagsAbove` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-menu/use-event-query-menu.ts:90` |
| `listEventTags` | 2 | `collectFieldTagIds`, `toQueryTag` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-menu/use-event-query-menu.ts:144` |
| `placeLevels` | 2 | `levelKey`, `lastOfField` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-strip-replace/hooks/use-group-strip-change/use-group-strip-change.ts:108` |
| `listSiblingIds` | 2 | `find(…)`, `listChildTags` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-group-tags/use-event-group-tags.ts:195` |
| `useGroupLevels` | 2 | `useEventGroupTags`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-group-levels/use-group-levels.ts:24` |
| `describe` | 2 | `countTag`, `select` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-group/use-event-query-group.ts:94` |
| `resolveMetrics` | 2 | `isMetricLayout`, `listChartMetrics` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-options/use-metric-options.utilities.ts:34` |
| `useCallback(…)` | 2 | `filter(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-options/use-metric-options.ts:54` |
| `useSortParts` | 2 | `useFacetMenu`, `useGroupStripItems` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/hooks/use-sort-parts/use-sort-parts.ts:11` |
| `parseSortToken` | 2 | `parseMetrics`, `find(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:211` |
| `replaceSortAt` | 2 | `parseSortToken`, `toSortToken` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-levels/use-sort-levels.ts:256` |
| `map(…)` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/components/event-menu-submenu/event-menu-submenu.tsx:96` |
| `collectKeyed` | 2 | `addKeyed`, `addScopedKeyed` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.utilities.ts:154` |
| `selectNodePath` | 2 | `findParentNodePath`, `findDepthNodePath` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.utilities.ts:372` |
| `toKeyedNode` | 2 | `colorEvents`, `pathKeyed` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.utilities.ts:437` |
| `EventGroupCalendarCard` | 2 | `useOpenGroups`, `usePill` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-group-calendar/components/event-group-calendar-card/event-group-calendar-card.tsx:42` |
| `useBlockSpans` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-group-block/hooks/use-block-spans/use-block-spans.ts:19` |
| `EventGroupCalendarBlock` | 2 | `toKeyedGroups`, `toBlockPlace` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-group-calendar/components/event-group-calendar-block/event-group-calendar-block.tsx:49` |
| `useTimeLabel` | 2 | `useCallback(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/time-label/hooks/use-time-label/use-time-label.ts:16` |
| `CalendarOpenGroups` | 2 | `isOpenAt`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-open-groups/calendar-open-groups.tsx:47` |
| `useAllDayGroups` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/hooks/use-all-day/hooks/use-all-day-groups/use-all-day-groups.ts:15` |
| `useLayoutCalendarFittingCount` | 2 | `useAllDay`, `useLayoutEffect(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/components/calendar-all-day-icons/hooks/use-layout-calendar-fitting-count/use-layout-calendar-fitting-count.ts:17` |
| `useMemo(…)` | 2 | `toKeyedGroups`, `toPlace` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/calendar-all-day.tsx:60` |
| `EventRow` | 2 | `useEventFormat`, `useEventLabel` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-row-list/components/event-row/event-row.tsx:34` |
| `useVirtualWindow` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-row-list/components/virtual-list/hooks/use-virtual-window/use-virtual-window.ts:14` |
| `useTableCellText` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table/hooks/use-table-cell-text/use-table-cell-text.ts:17` |
| `useTableColumns` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table/hooks/use-table-columns/use-table-columns.ts:15` |
| `useCalendarLoader` | 2 | `useEventLabel`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-event-calendar-events/hooks/use-calendar-loader/use-calendar-loader.ts:16` |
| `useEventCalendarEvents` | 2 | `useCalendarLoader`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-event-calendar-events/use-event-calendar-events.ts:17` |
| `useCallback(…)` | 2 | `toSorted(…)`, `toSorted(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-cluster-events/use-cluster-events.ts:79` |
| `listGroups` | 2 | `readLevelGroupKeys`, `formatTimeKey` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-layout-calendar-clusters/hooks/use-cluster-input/use-cluster-input.ts:75` |
| `listDayEvents` | 2 | `map(…)`, `isOnDay` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/calendar-month-grid.utilities.ts:149` |
| `CalendarMonthCell` | 2 | `useEventFormat`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/components/calendar-month-cell/calendar-month-cell.tsx:48` |
| `useMonth` | 2 | `useMonthFiles`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-month/use-month.ts:19` |
| `useMemo(…)` | 2 | `toBandedGroups`, `toKeyedGroups` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/calendar-month-grid.tsx:92` |
| `useCallback(…)` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-tree/use-metric-tree.ts:36` |
| `useCallback(…)` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-tree/use-metric-tree.ts:76` |
| `toMetricGroups` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-layout-metric-groups/use-layout-metric-groups.utilities.ts:12` |
| `useMemo(…)` | 2 | `toMetricGroups`, `toMetricSort` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-layout-metric-groups/use-layout-metric-groups.ts:35` |
| `useColorDerive` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-color-derive/use-color-derive.ts:11` |
| `useChartColors` | 2 | `useColorDerive`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-charts/hooks/use-chart-colors/use-chart-colors.ts:15` |
| `useCallback(…)` | 2 | `seedPending`, `queueColored` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-charts/hooks/use-chart-colors/use-chart-colors.ts:22` |
| `useCallback(…)` | 2 | `map(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-charts/hooks/use-chart-state/use-chart-state.ts:38` |
| `ChartBarTooltip` | 2 | `useCharts`, `find(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/chart-plot/components/chart-bar-tooltip/chart-bar-tooltip.tsx:28` |
| `TotalsChange` | 2 | `useMetricCompact`, `useMetricValues` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/components/totals-change/totals-change.tsx:28` |
| `useLayoutDatabaseTotals` | 2 | `useTotals`, `useMetricCatalog` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/hooks/use-layout-database-totals/use-layout-database-totals.ts:14` |
| `SkeletonTotalCard` | 2 | `useListKeys`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-skeleton/components/skeleton-total-card/skeleton-total-card.tsx:23` |
| `TableNameCell` | 2 | `useEventLabel`, `useNameTint` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/event-database/components/table-name-cell/table-name-cell.tsx:25` |
| `map(…)` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-body-rows/table-body-rows.tsx:98` |
| `TableHeaderCell` | 2 | `useTable`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-head-strip/components/table-header-cell/table-header-cell.tsx:43` |
| `useStickyShapes` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table-sticky/hooks/use-sticky-shapes/use-sticky-shapes.ts:16` |
| `useTableColumns` | 2 | `useTable`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table-columns/use-table-columns.ts:19` |
| `useMemo(…)` | 2 | `toFlatRows`, `toLevelRows` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table-rows/use-table-rows.ts:39` |
| `useUngroupedRows` | 2 | `useEventLabel`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-rows/hooks/use-ungrouped-rows/use-ungrouped-rows.ts:20` |
| `useCallback(…)` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-tree/hooks/use-tree-width/use-tree-width.ts:67` |
| `useLayoutTimelineTree` | 2 | `useGanttGroups`, `useTreePanelFit` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-tree/use-layout-timeline-tree.ts:16` |
| `useLayoutTimelineClusters` | 2 | `useClusterRun`, `useBarClustering` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-clusters/use-layout-timeline-clusters.ts:14` |
| `useViewportReaders` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-window/hooks/use-viewport-readers/use-viewport-readers.ts:11` |
| `usePaintNode` | 2 | `useColorDerive`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/hooks/use-paint-node/use-paint-node.ts:17` |
| `useCallback(…)` | 2 | `find(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/use-color-schemes.ts:39` |
| `useFilterQuery` | 2 | `useEventQueryFilterRules`, `useEventFilterTree` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-query/use-filter-query.ts:29` |
| `syncGrouping` | 2 | `listOwnedValues`, `syncLevel` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-query/use-filter-query.ts:173` |
| `useSelectQuery` | 2 | `useSelectStripScope`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-query/use-select-query.ts:25` |
| `toColumnsSearch` | 2 | `toUrlSorts`, `toSortLevels` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-query/use-select-query.ts:71` |
| `useQueryFacetEllipsis` | 2 | `filter(…)`, `toOption` | `projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/components/query-facet/components/query-facet-ellipsis/hooks/use-query-facet-ellipsis/use-query-facet-ellipsis.ts:25` |
| `QueryFacetEllipsis` | 2 | `useQueryFacetEllipsis`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/components/query-facet/components/query-facet-ellipsis/query-facet-ellipsis.tsx:32` |
| `QueryStripFacet` | 2 | `useQueryStripFacet`, `createPanel(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/components/query-strip-facet/query-strip-facet.tsx:40` |
| `useLayoutEffect(…)` | 2 | `getBoxElement`, `update` | `projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/hooks/use-strip-lines/use-strip-lines.ts:28` |
| `QueryStrip` | 2 | `useStripLines`, `useQueryStrip` | `projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/query-strip.tsx:51` |
| `QueryStripView` | 2 | `toOpenChange`, `toMenu` | `projects/caelundas/caelundas-web/src/components/query-bar/components/query-strip/query-strip-view.tsx:43` |
| `keepRules` | 2 | `some(…)`, `some(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-cascader/use-filter-cascader.ts:137` |
| `toPickedRules` | 2 | `map(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-cascader/use-filter-cascader.ts:357` |
| `canMoveRule` | 2 | `listMovableSlots`, `findIndex(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:49` |
| `getArity` | 2 | `find(…)`, `listOperators` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:63` |
| `moveRule` | 2 | `listMovableSlots`, `findIndex(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:121` |
| `removeRule` | 2 | `rewrite(…)`, `rewrite` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:148` |
| `setOperator` | 2 | `rewrite(…)`, `rewrite` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:187` |
| `setValue` | 2 | `rewrite(…)`, `rewrite` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:210` |
| `useFilterFieldFacet` | 2 | `useGroupLevels`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/hooks/use-filter-field-facet/use-filter-field-facet.ts:21` |
| `toOperationSegment` | 2 | `createOperatorItems`, `find(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:236` |
| `handleApply` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/hooks/use-filter-value-editor/use-filter-value-editor.ts:31` |
| `FilterValueEditor` | 2 | `useFilterValueEditor`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/filter-value-editor.tsx:45` |
| `useFacetTree` | 2 | `useMemo(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/use-facet-tree.ts:46` |
| `search` | 2 | `toGroupSearch`, `mergeDormantGroups` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/use-group-query.ts:58` |
| `spliceRun` | 2 | `withJoined`, `withoutAllMoved` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-strip-replace/use-group-strip-replace.ts:115` |
| `readGrouping` | 2 | `getDefaultGrouping`, `resolveEventGrouping` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/use-group-strip.ts:84` |
| `isZodiacWhole` | 2 | `filter(…)`, `every(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:69` |
| `useSkyfieldSettings` | 2 | `useSkyfieldOverrides`, `useSkyfieldParameters` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-settings/use-skyfield-settings.ts:15` |
| `toOptions` | 2 | `toOptionNode`, `toOptionInput` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/use-display-sky.ts:283` |
| `toGroupNode` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-strip/use-layout-strip.ts:129` |
| `useSelectParts` | 2 | `useFacetMenu`, `useGroupStripItems` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/hooks/use-select-parts/use-select-parts.ts:14` |
| `onRemove` | 2 | `toColumnIds`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:83` |
| `toColumnIds` | 2 | `filter(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:163` |
| `SelectStrip` | 2 | `useSelectStrip`, `isMetricLayout` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/select-strip.tsx:25` |
| `focusBody` | 2 | `find(…)`, `focusPoint` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-focus/use-skyfield-focus.ts:315` |
| `focusStar` | 2 | `find(…)`, `focusPoint` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-focus/use-skyfield-focus.ts:380` |
| `stepAltitude` | 2 | `clampNumber`, `roundAngle` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:102` |
| `stepZoom` | 2 | `clampNumber`, `roundAngle` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:350` |
| `SkyfieldStrips` | 2 | `useSkyfieldStrips`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/skyfield-strips.tsx:19` |
| `getSortFacetIcon` | 2 | `getSortIcon`, `findSortMetric` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-facets/hooks/use-sort-labels/use-sort-labels.ts:61` |
| `getSortIcon` | 2 | `find(…)`, `find(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-facets/hooks/use-sort-labels/use-sort-labels.ts:80` |
| `labelSort` | 2 | `labelKey`, `find(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-facets/hooks/use-sort-labels/use-sort-labels.ts:123` |
| `labelSortFacet` | 2 | `labelSort`, `findSortMetric` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-facets/hooks/use-sort-labels/use-sort-labels.ts:151` |
| `readMetricCatalog` | 2 | `buildMetricCatalog`, `askMetricCatalog` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/components/metric-catalog-provider/hooks/use-catalog-status/use-catalog-status.utilities.ts:47` |
| `useEffect(…)` | 2 | `then(…)`, `then(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/components/metric-catalog-provider/metric-catalog-provider.tsx:61` |
| `readEveryEvent` | 2 | `readCalendarEvents`, `toCalendarEventsInput` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/calendar-events.utilities.ts:23` |
| `toQueriedGrouping` | 2 | `isMetricLayout`, `toEventGroupingInput` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/calendar-reads.utilities.ts:432` |
| `describeLoad` | 2 | `describeEmptiness`, `isMetricLayout` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-empty/calendar-emptiness.utilities.ts:24` |
| `readFollowing` | 2 | `getCalendarReloadKey`, `readUntilCurrent` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-index-calendar/calendar-follow.utilities.ts:41` |
| `readUntilCurrent` | 2 | `settleRead`, `findLaterLink` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-index-calendar/calendar-follow.utilities.ts:112` |
| `LayoutCalendarSkeleton` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-calendar-skeleton/layout-calendar-skeleton.tsx:23` |
| `map(…)` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-columns/skeleton-columns.tsx:93` |
| `SkeletonToolbar` | 2 | `useListKeys`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-toolbar/skeleton-toolbar.tsx:25` |
| `read` | 2 | `loadCalendar`, `validateCalendarSearch` | `projects/caelundas/caelundas-web/src/routes/index.tsx:60` |
| `parseLayoutName` | 1 | `toLowerText` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities.ts:40` |
| `parseTimelineScale` | 1 | `toLowerText` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities.ts:47` |
| `replaceSvgLayer` | 1 | `mountSvgLayer` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/components/skyfield-hover-card/skyfield-almanac-svg.utilities.ts:389` |
| `subscribeLiveSkyfieldCamera` | 1 | `subscribeSet` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-store.utilities.ts:119` |
| `subscribeSkyfieldAlmanac` | 1 | `subscribeSet` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-store.utilities.ts:126` |
| `subscribeSkyfieldDetails` | 1 | `subscribeSet` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-store.utilities.ts:131` |
| `subscribeSkyfieldEvents` | 1 | `subscribeSet` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-store.utilities.ts:136` |
| `formatConstellationCard` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-store.utilities.ts:166` |
| `formatStarCard` | 1 | `formatSigned` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-store.utilities.ts:199` |
| `setSkyfieldPlaybackRange` | 1 | `setPlayback` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities.ts:126` |
| `setSkyfieldPlaybackSpeed` | 1 | `setPlayback` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities.ts:149` |
| `toggleSkyfieldPlaybackLoop` | 1 | `setPlayback` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities.ts:233` |
| `retainRangeStartKeyframe` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities.ts:363` |
| `useSkyfieldOverrides` | 1 | `useConstellationName` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:22` |
| `clampNumber` | 1 | `isFiniteNumber` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:122` |
| `normalizeHexadecimalColor` | 1 | `from(…)` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:150` |
| `readStrokes` | 1 | `readStroke` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:231` |
| `select` | 1 | `readTargetCamera` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-camera/use-skyfield-camera.ts:79` |
| `subscribeLiveSkyfieldCamera(…)` | 1 | `renderMotionFrame` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-camera/use-skyfield-camera.ts:151` |
| `advanceSidereal` | 1 | `shortestAngleDelta` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-camera/use-skyfield-camera.ts:226` |
| `interpolateCamera` | 1 | `shortestAngleDelta` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-camera/use-skyfield-camera.ts:284` |
| `isCameraSettled` | 1 | `shortestAngleDelta` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-camera/use-skyfield-camera.ts:308` |
| `selectCalendarSymbols` | 1 | `parseCalendarSymbols` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-camera/use-skyfield-camera.ts:412` |
| `useSkyfieldOpacity` | 1 | `useSkyfieldOverrides` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-opacity/use-skyfield-opacity.ts:11` |
| `select` | 1 | `parseLayoutName` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-opacity/use-skyfield-opacity.ts:15` |
| `extractBodySlugs` | 1 | `expandBodyHint` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/skyfield-almanac.utilities.ts:149` |
| `hasDailyTag` | 1 | `some(…)` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/skyfield-almanac.utilities.ts:203` |
| `recordSignAndWheelTags` | 1 | `recordYearlyToken` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/skyfield-almanac.utilities.ts:426` |
| `useWindowSize` | 1 | `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/hooks/use-window-size/use-window-size.ts:12` |
| `useEffect(…)` | 1 | `measure` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/hooks/use-window-size/use-window-size.ts:21` |
| `mapCalendarEventsResult` | 1 | `mapBatchEventPage` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/calendar-events-api.utilities.ts:35` |
| `findFacets` | 1 | `queryApi` | `projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:106` |
| `flushPendingBatch` | 1 | `mapCalendarEventsResult` | `projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:128` |
| `commitSkyfieldFrame` | 1 | `publishSkyfieldDetails` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield-queue.utilities.ts:164` |
| `fetchSkyfieldFrame` | 1 | `queryApi` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield-queue.utilities.ts:199` |
| `isCurrentRequest` | 1 | `isStillMounted` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield-queue.utilities.ts:217` |
| `select` | 1 | `toSkyfieldDrawing` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/use-skyfield.ts:67` |
| `useEffect(…)` | 1 | `warnSkyfieldProblems` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/use-skyfield.ts:172` |
| `findUnknownConstellationNames` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/use-skyfield.ts:257` |
| `toSkyfieldInput` | 1 | `buildSkyfieldOverlays` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/use-skyfield.ts:384` |
| `useWidthReload` | 1 | `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/hooks/use-width-reload/use-width-reload.ts:14` |
| `useCallback(…)` | 1 | `readWideViewport` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/use-wide-viewport.ts:23` |
| `useIconName` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/tag-icon/hooks/use-icon-name/use-icon-name.ts:10` |
| `TagIcon` | 1 | `useIconName` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/tag-icon/tag-icon.tsx:22` |
| `useCallback(…)` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-glyphs/hooks/use-event-icons/use-event-icons.ts:53` |
| `flatMap(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-groups.constants.ts:156` |
| `listReadGroups` | 1 | `readOpenEntry` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities.ts:106` |
| `pruneOpenChildren` | 1 | `parentOfGroupId` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-groups.utilities.ts:62` |
| `parseMetrics` | 1 | `toMetricSlug` | `projects/caelundas/caelundas-web/src/components/query-bar/metric-slugs.utilities.ts:11` |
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
| `findAncestorValues` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-query-menu-items/use-query-menu-items.ts:33` |
| `keepHiddenValues` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-query-menu-items/use-query-menu-items.ts:80` |
| `listDrawnRows` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-keys/use-query-menu-keys.ts:52` |
| `listValues` | 1 | `uniqueByTag` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-parent/use-query-menu-parent.ts:84` |
| `toggleParentBox` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-parent/use-query-menu-parent.ts:114` |
| `listPostOrder` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/hooks/use-query-menu-picks/use-query-menu-picks.ts:188` |
| `handleValueChange` | 1 | `keepPicks` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:44` |
| `keepParentPicks` | 1 | `keepPicks` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:60` |
| `toPickModel` | 1 | `buildPickModel` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:66` |
| `buildPickModel` | 1 | `createTagPickModel` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:89` |
| `keepPicks` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-press/use-query-menu-press.ts:151` |
| `map(…)` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:70` |
| `listTreeRows` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:108` |
| `toggleOpen` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.ts:163` |
| `createTreeModel` | 1 | `buildTreeModel` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:44` |
| `readKey` | 1 | `pickKeyAction` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:48` |
| `isPick` | 1 | `canPick` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:88` |
| `modelOf` | 1 | `toRowModel` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:117` |
| `pressRow` | 1 | `pickRow` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:118` |
| `listLeafValues` | 1 | `flatMap(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:154` |
| `flatMap(…)` | 1 | `listLeafValues` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:159` |
| `pickRow` | 1 | `toggleValue` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:191` |
| `toggleValue` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.ts:272` |
| `toggleBranch` | 1 | `setOpen(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/query-menu-tree.tsx:74` |
| `setOpen(…)` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/query-menu-tree.tsx:95` |
| `pressRow(…)` | 1 | `toggleBranch` | `projects/caelundas/caelundas-web/src/components/query-menu-tree/query-menu-tree.tsx:118` |
| `transform(…)` | 1 | `toMetricSlug` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:123` |
| `forgiving` | 1 | `transform(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:174` |
| `forgiving(…)` | 1 | `normalizeEventFilter` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:227` |
| `forgiving(…)` | 1 | `flatMap(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:234` |
| `forgiving(…)` | 1 | `capOpenGroups` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:245` |
| `preprocess(…)` | 1 | `withOldSkyKeys` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:306` |
| `toUrlSorts` | 1 | `toUrlSort` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:387` |
| `getMonthGrid` | 1 | `addCalendarDays` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities.ts:102` |
| `parseCalendarDate` | 1 | `anchorDay` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities.ts:164` |
| `select` | 1 | `toLayoutValue` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query.ts:21` |
| `onReset` | 1 | `onChange` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query.ts:34` |
| `handleDateChange` | 1 | `toDateChange` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-date-filtering/use-date-filtering.ts:35` |
| `select` | 1 | `toDisplayValue` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-display-query/use-display-query.ts:20` |
| `onReset` | 1 | `onChange` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-display-query/use-display-query.ts:33` |
| `useDisplaying` | 1 | `useDisplayQuery` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-displaying/use-displaying.ts:14` |
| `handleAllDayModeChange` | 1 | `toAllDayChange` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-displaying/use-displaying.ts:26` |
| `handleColorsChange` | 1 | `toColorsChange` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-displaying/use-displaying.ts:29` |
| `handleSymbolsChange` | 1 | `toSymbolsChange` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-displaying/use-displaying.ts:32` |
| `toAllDayChange` | 1 | `toAllDaySearch` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-displaying/use-displaying.ts:43` |
| `useCalendarDatePicker` | 1 | `useCalendarDays` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:37` |
| `countRangeDays` | 1 | `toUtc` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:97` |
| `getMonthSpan` | 1 | `toDay` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:193` |
| `getRangeMode` | 1 | `getPeriod` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:262` |
| `listPeriodCells` | 1 | `getPeriod` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:300` |
| `resolveMode` | 1 | `listOfferedModes` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:345` |
| `shiftMonthCursor` | 1 | `getPeriod` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.ts:365` |
| `handleCompareChange` | 1 | `toCompareChange` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout/use-layout.ts:27` |
| `handleDayOpen` | 1 | `toDayOpenChange` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout/use-layout.ts:31` |
| `handleLayoutChange` | 1 | `toLayoutChange` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout/use-layout.ts:38` |
| `handleScaleChange` | 1 | `toScaleChange` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout/use-layout.ts:44` |
| `cleanColumns` | 1 | `isSame` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/hooks/use-unoffered-tags/use-unoffered-tags.ts:40` |
| `keepLevel` | 1 | `keepPicks` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/hooks/use-unoffered-tags/use-unoffered-tags.ts:157` |
| `useCallback(…)` | 1 | `addCalendarDays` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:38` |
| `useCallback(…)` | 1 | `addCalendarDays` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:72` |
| `next` | 1 | `apply` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:101` |
| `prev` | 1 | `apply` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:104` |
| `today` | 1 | `apply` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:108` |
| `useCallback(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/use-event-format.ts:55` |
| `useEventLabel` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-event-label/use-event-label.ts:17` |
| `useNameTint` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-name-tint/use-name-tint.ts:13` |
| `usePill` | 1 | `useNameTint` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-pill/use-pill.ts:20` |
| `useMemo(…)` | 1 | `matchAspectEvent` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-aspect-event/use-skyfield-aspect-event.ts:52` |
| `buildFallbackAspectEvent` | 1 | `readBodyInfo` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-aspect-event/use-skyfield-aspect-event.ts:104` |
| `matchAspectEvent` | 1 | `scoreAspectEvent` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-aspect-event/use-skyfield-aspect-event.ts:207` |
| `filter(…)` | 1 | `hasAspectOrEclipseTag` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-aspect-event/use-skyfield-aspect-event.ts:266` |
| `map(…)` | 1 | `splitEventLabelSymbols` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/components/skyfield-hover-card/skyfield-hover-card.tsx:126` |
| `anonymous` | 1 | `highlightSvgElement` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hover/use-skyfield-hover.ts:123` |
| `useMemo(…)` | 1 | `createPointerHandlers` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/use-skyfield-explorer.ts:105` |
| `listener` | 1 | `handleWheelGesture` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/use-skyfield-explorer.ts:140` |
| `endDrag` | 1 | `finishPointerDrag` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/use-skyfield-explorer.ts:239` |
| `onPointerMove` | 1 | `handlePointerMove` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/use-skyfield-explorer.ts:259` |
| `finishPointerDrag` | 1 | `computeFocusTarget` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/use-skyfield-explorer.ts:271` |
| `useEffect(…)` | 1 | `publishSkyfieldEvents` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/layout-skyfield.tsx:92` |
| `useEffect(…)` | 1 | `setSkyfieldPlaybackRange` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/layout-skyfield.tsx:96` |
| `tick` | 1 | `advanceSkyfieldPlayback` | `projects/caelundas/caelundas-web/src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/layout-skyfield.tsx:108` |
| `isComparing` | 1 | `isComparable` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-layouts.utilities.ts:32` |
| `mergeDormantGroups` | 1 | `isOfferedGroup` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-layouts.utilities.ts:59` |
| `pickOfferedGroups` | 1 | `isOfferedGroup` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/event-group-layouts.utilities.ts:89` |
| `useToolbarSticky` | 1 | `useLayoutEffect(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/calendar-toolbar/hooks/use-toolbar-sticky/use-toolbar-sticky.ts:12` |
| `CalendarToolbar` | 1 | `useToolbarSticky` | `projects/caelundas/caelundas-web/src/components/layouts/components/calendar-toolbar/calendar-toolbar.tsx:25` |
| `week` | 1 | `formatCalendarDay` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.constants.ts:30` |
| `keepEvents` | 1 | `mergeEvents` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.utilities.ts:80` |
| `keepPages` | 1 | `mergePages` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.utilities.ts:91` |
| `startKept` | 1 | `emptyStore` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.utilities.ts:140` |
| `toLoadedGroups` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.utilities.ts:231` |
| `map(…)` | 1 | `toLoadedGroup` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.utilities.ts:239` |
| `toLoadedGroup` | 1 | `toLoadedGroups` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.utilities.ts:455` |
| `listMissing` | 1 | `findMissing` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/calendar-group-reads.utilities.ts:201` |
| `useCallback(…)` | 1 | `toError` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-failure/use-group-level-failure.ts:33` |
| `useCallback(…)` | 1 | `setFailure(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-failure/use-group-level-failure.ts:50` |
| `useCallback(…)` | 1 | `readParentsOf` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-actions/use-group-level-actions.ts:36` |
| `useCallback(…)` | 1 | `readOpenOf` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-actions/use-group-level-actions.ts:45` |
| `useCallback(…)` | 1 | `toParents` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-actions/use-group-level-actions.ts:57` |
| `useState(…)` | 1 | `startKept` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/use-group-level-store.ts:23` |
| `useOpenGroupLoader` | 1 | `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/use-open-group-loader.ts:21` |
| `filter(…)` | 1 | `claim` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/use-open-group-loader.ts:67` |
| `filter(…)` | 1 | `claim` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/use-open-group-loader.ts:68` |
| `usePruneOpenGroups` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-prune-open-groups/use-prune-open-groups.ts:14` |
| `setKept(…)` | 1 | `keepPages` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.ts:68` |
| `setKept(…)` | 1 | `keepEvents` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.ts:102` |
| `setKept(…)` | 1 | `keepBatch` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.ts:133` |
| `useCallback(…)` | 1 | `findPlaces` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:26` |
| `useCallback(…)` | 1 | `clearPlaces` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:86` |
| `useCallback(…)` | 1 | `setPlaces` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-group-opening/use-group-opening.ts:81` |
| `useMemo(…)` | 1 | `listReadGroups` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open.ts:36` |
| `useCallback(…)` | 1 | `readOpenEntry` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open.ts:49` |
| `useLayoutPaging` | 1 | `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-paging/use-layout-paging.ts:15` |
| `useExpandAllAnswer` | 1 | `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-expand-all-answer/use-expand-all-answer.ts:16` |
| `then(…)` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-expand-all-answer/use-expand-all-answer.ts:43` |
| `useMemo(…)` | 1 | `listLoadedGroups` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-group-registration/use-group-registration.ts:25` |
| `formatTimeKey` | 1 | `ownerOfTimeKey` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:20` |
| `readCoveredDays` | 1 | `readCachedDay` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:197` |
| `readCoveredMonths` | 1 | `readCachedDay` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:221` |
| `readCoveredWeeks` | 1 | `readCachedDay` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:245` |
| `readCoveredYears` | 1 | `readCachedDay` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:275` |
| `readEndDayKey` | 1 | `readCachedDay` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:313` |
| `readEndHourKey` | 1 | `readCachedHour` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:322` |
| `readEndMonthKey` | 1 | `readCachedDay` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:331` |
| `readEndWeekdayKey` | 1 | `readCachedDay` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:340` |
| `readEndWeekKey` | 1 | `readCachedDay` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:349` |
| `readEndYearKey` | 1 | `readCachedDay` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:364` |
| `readStartDayKey` | 1 | `readCachedDay` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:371` |
| `readStartHourKey` | 1 | `readCachedHour` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:380` |
| `readStartMonthKey` | 1 | `readCachedDay` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:390` |
| `readStartWeekdayKey` | 1 | `readCachedDay` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:399` |
| `readStartWeekKey` | 1 | `readCachedDay` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:408` |
| `readStartYearKey` | 1 | `readCachedDay` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities.ts:423` |
| `createRuleId` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/hooks/use-group-rules/hooks/use-event-query-filter-rules/use-event-query-filter-rules.ts:32` |
| `findTarget` | 1 | `findRule` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/hooks/use-group-rules/hooks/use-event-query-filter-rules/use-event-query-filter-rules.ts:69` |
| `day` | 1 | `formatShortDay` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/event-menu.constants.ts:26` |
| `useEventQueryMenu` | 1 | `useCalendarDays` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-menu/use-event-query-menu.ts:22` |
| `toQueryTag` | 1 | `some(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-menu/use-event-query-menu.ts:194` |
| `useEventQueryTags` | 1 | `useEventQueryMenu` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-tags/use-event-query-tags.ts:12` |
| `listTimingPicks` | 1 | `range` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-filter/hooks/use-timing-picks/use-timing-picks.ts:32` |
| `describe` | 1 | `toTagPick` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-filter/use-event-query-filter.ts:62` |
| `isTagFilterable` | 1 | `every(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-filter/use-event-query-filter.ts:108` |
| `useGroupStripChange` | 1 | `useEventGroupFields` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-strip-replace/hooks/use-group-strip-change/use-group-strip-change.ts:14` |
| `every(…)` | 1 | `levelKey` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-strip-replace/hooks/use-group-strip-change/use-group-strip-change.ts:38` |
| `wantLevels` | 1 | `pickTags` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-strip-replace/hooks/use-group-strip-change/use-group-strip-change.ts:151` |
| `listChildTags` | 1 | `listParentRows` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-group-tags/use-event-group-tags.ts:113` |
| `getGroupHint` | 1 | `hasGroupRows` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-group-levels/use-group-levels.ts:115` |
| `hasGroupRows` | 1 | `isMetricLayout` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-group-levels/use-group-levels.ts:122` |
| `anonymous` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-group/use-event-query-group.ts:75` |
| `countTag` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-group/use-event-query-group.ts:136` |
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
| `useCallback(…)` | 1 | `listTimingChoices` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-sort/use-event-query-sort.ts:41` |
| `listTimingChoices` | 1 | `describeTiming` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-sort/use-event-query-sort.ts:123` |
| `useMenuClick` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-menu-click/use-menu-click.ts:11` |
| `useEventTagChanges` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/components/event-menu-submenu/hooks/use-event-tag-changes/use-event-tag-changes.ts:11` |
| `anonymous` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/components/event-menu-submenu/event-menu-submenu.tsx:105` |
| `useEventOutline` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-open-groups/hooks/use-event-outline/use-event-outline.ts:11` |
| `EventPill` | 1 | `useEventLabel` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-calendar/components/event-pill/event-pill.tsx:31` |
| `EventCalendarList` | 1 | `useEventFormat` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-calendar/components/event-calendar-list/event-calendar-list.tsx:29` |
| `map(…)` | 1 | `isOpenAt` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-group-calendar/components/event-group-calendar-block/components/calendar-block-spans/calendar-block-spans.tsx:74` |
| `useTimeLabelLevels` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/time-label/components/time-label-menu/hooks/use-time-label-levels/use-time-label-levels.ts:16` |
| `useCallback(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/time-label/components/time-label-menu/hooks/use-time-label-levels/use-time-label-levels.ts:21` |
| `TimeLabel` | 1 | `useTimeLabel` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/time-label/time-label.tsx:47` |
| `useCallback(…)` | 1 | `formatCalendarDate` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-week-edges/use-week-edges.ts:56` |
| `useWeekNumber` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-week-number/use-week-number.ts:16` |
| `useCallback(…)` | 1 | `addCalendarDays` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-week-number/use-week-number.ts:25` |
| `useCallback(…)` | 1 | `isOpenAt` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/hooks/use-all-day/hooks/use-all-day-groups/use-all-day-groups.ts:49` |
| `anonymous` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/components/calendar-all-day-control/calendar-all-day-control.tsx:104` |
| `useLayoutEffect(…)` | 1 | `measure` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/components/calendar-all-day-icons/hooks/use-layout-calendar-fitting-count/use-layout-calendar-fitting-count.ts:30` |
| `useViewportSize` | 1 | `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-row-list/components/virtual-list/hooks/use-viewport-size/use-viewport-size.ts:15` |
| `useEffect(…)` | 1 | `anonymous` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-row-list/components/virtual-list/hooks/use-viewport-size/use-viewport-size.ts:29` |
| `useMemo(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-row-list/components/virtual-list/hooks/use-virtual-list/use-virtual-list.ts:30` |
| `useCallback(…)` | 1 | `setAnswered(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-row-list/components/virtual-list/hooks/use-virtual-list/use-virtual-list.ts:51` |
| `useEventRowHeight` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-row-list/hooks/use-event-row-height/use-event-row-height.ts:21` |
| `useDurationSpan` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-duration-span/use-duration-span.ts:20` |
| `resolveColumns` | 1 | `findColumn` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table/hooks/use-table-columns/use-table-columns.utilities.ts:50` |
| `useCallback(…)` | 1 | `addCalendarDays` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-overflow-list/hooks/use-overflow-rows/use-overflow-rows.ts:25` |
| `anonymous` | 1 | `listGroups` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-layout-calendar-clusters/hooks/use-cluster-input/use-cluster-input.ts:55` |
| `useMemo(…)` | 1 | `toBlockPlace` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-layout-calendar-clusters/hooks/use-open-blocks/use-open-blocks.ts:33` |
| `useMemo(…)` | 1 | `isOpenAt` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-layout-calendar-clusters/hooks/use-open-blocks/use-open-blocks.ts:46` |
| `countBanded` | 1 | `isOnDay` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/calendar-month-grid.utilities.ts:102` |
| `isOnDay` | 1 | `formatCalendarDate` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/calendar-month-grid.utilities.ts:135` |
| `useMemo(…)` | 1 | `toKeyedGroups` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/components/calendar-month-band/calendar-month-band.tsx:70` |
| `useMemo(…)` | 1 | `toDayGroups` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/components/calendar-month-cell/calendar-month-cell.tsx:66` |
| `useCallback(…)` | 1 | `toPlace` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-month-bands/use-month-bands.ts:34` |
| `anonymous` | 1 | `setBarModes(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-month-bands/use-month-bands.ts:49` |
| `useCallback(…)` | 1 | `formatCalendarDate` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-month/hooks/use-month-files/use-month-files.ts:104` |
| `map(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/calendar-month-grid.tsx:136` |
| `WeekNavigation` | 1 | `useLayoutEffect(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/layout-calendar-frame/components/week-navigation/week-navigation.tsx:24` |
| `LayoutCalendarFrame` | 1 | `useLayoutCalendar` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/layout-calendar-frame/layout-calendar-frame.tsx:28` |
| `useMemo(…)` | 1 | `createEventGroupFields` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.ts:25` |
| `useMemo(…)` | 1 | `createTagTree` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/layout-calendar.tsx:65` |
| `useMemo(…)` | 1 | `toKeyedGroups` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/layout-calendar.tsx:68` |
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
| `useListKeys` | 1 | `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:10` |
| `useMemo(…)` | 1 | `from(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:15` |
| `LayoutDatabaseMetrics` | 1 | `useMetricCatalog` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/layout-database-metrics.tsx:37` |
| `EventDatabase` | 1 | `useTable` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/event-database/event-database.tsx:28` |
| `EventGroupDatabase` | 1 | `useTableGroupRow` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/event-group-database/event-group-database.tsx:37` |
| `TableMoreRow` | 1 | `useTableGroupRow` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-more-row/table-more-row.tsx:23` |
| `useEventIndent` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-body-rows/hooks/use-event-indent/use-event-indent.ts:13` |
| `useCallback(…)` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-head-strip/hooks/use-sort-columns/use-sort-columns.ts:53` |
| `useCallback(…)` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-head-strip/hooks/use-sort-columns/use-sort-columns.ts:70` |
| `anonymous` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-head-strip/hooks/use-table-column-heads/use-table-column-heads.ts:62` |
| `useCallback(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table-sticky/hooks/use-sticky-plan/use-sticky-plan.ts:27` |
| `useCallback(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table-sticky/use-table-sticky.ts:24` |
| `useMemo(…)` | 1 | `createEventGroupFields` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table-columns/use-table-columns.ts:39` |
| `useLevelIcons` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-level-icons/use-level-icons.ts:12` |
| `toGroupNode` | 1 | `toNode` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table-rows/use-table-rows.utilities.ts:172` |
| `TimelineNavigation` | 1 | `useLayoutEffect(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/timeline-navigation/timeline-navigation.tsx:24` |
| `EventGroupTimeline` | 1 | `useEventGroupTimeline` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/event-group-timeline/event-group-timeline.tsx:46` |
| `useCallback(…)` | 1 | `toSorted(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-clusters/hooks/use-bar-clustering/use-bar-clustering.ts:38` |
| `useMemo(…)` | 1 | `toSorted(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-lanes/hooks/use-lane-packing/use-lane-packing.ts:91` |
| `useLayoutTimelineLanes` | 1 | `useLanePacking` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-lanes/use-layout-timeline-lanes.ts:16` |
| `useVisibleRows` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-window/hooks/use-visible-rows/use-visible-rows.ts:14` |
| `useCallback(…)` | 1 | `attach` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-window/hooks/use-visible-rows/use-visible-rows.ts:29` |
| `useCallback(…)` | 1 | `every(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-window/hooks/use-window-rows/use-window-rows.ts:67` |
| `useCallback(…)` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-window/hooks/use-window-rows/use-window-rows.ts:84` |
| `useEffect(…)` | 1 | `watchVisibleRows(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-window/use-layout-timeline-window.ts:48` |
| `watchVisibleRows(…)` | 1 | `setMeasured(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-window/use-layout-timeline-window.ts:51` |
| `EventClusterDialog` | 1 | `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/event-cluster-dialog/event-cluster-dialog.tsx:41` |
| `useMemo(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/event-cluster-dialog/event-cluster-dialog.tsx:48` |
| `useLayoutTimelineScale` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline/hooks/use-layout-timeline-scale/use-layout-timeline-scale.ts:13` |
| `useTagTree` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/hooks/use-tag-tree/use-tag-tree.ts:12` |
| `colorOf` | 1 | `readGroupKeys` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/hooks/use-paint-values/use-paint-values.ts:102` |
| `readDepth` | 1 | `readData` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/hooks/use-tag-option/use-tag-option.ts:57` |
| `readName` | 1 | `readData` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/hooks/use-tag-option/use-tag-option.ts:71` |
| `useMemo(…)` | 1 | `createEventGroupFields` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/use-group-colorings.ts:29` |
| `useMemo(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/use-group-colorings.ts:33` |
| `useToolbarFilters` | 1 | `useCalendarDatePicker` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-layout-toolbar/hooks/use-toolbar-filters/use-toolbar-filters.ts:13` |
| `useCallback(…)` | 1 | `getLayoutDays` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-layout-toolbar/hooks/use-toolbar-navigation/use-toolbar-navigation.ts:32` |
| `countActiveEventFilterRules` | 1 | `toEventFilterInput` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-event-filter-tree/use-event-filter-tree.ts:40` |
| `isSameEventFilter` | 1 | `normalizeEventFilter` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-event-filter-tree/use-event-filter-tree.ts:58` |
| `omitDraftRules` | 1 | `omitDrafts` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-event-filter-tree/use-event-filter-tree.ts:71` |
| `omitDrafts` | 1 | `toEventFilterInput` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-event-filter-tree/use-event-filter-tree.ts:78` |
| `search` | 1 | `toFilterSearch` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-query/use-filter-query.ts:74` |
| `search` | 1 | `toFilterSearch` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-query/use-filter-query.ts:88` |
| `listOwnedValues` | 1 | `readOwnedField` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-query/use-filter-query.ts:136` |
| `syncLevel` | 1 | `isSameValues` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-query/use-filter-query.ts:204` |
| `toFilterSearch` | 1 | `syncGrouping` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-query/use-filter-query.ts:230` |
| `useMemo(…)` | 1 | `createEventGroupFields` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-query/use-select-query.ts:39` |
| `search` | 1 | `toColumnsSearch` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-query/use-select-query.ts:50` |
| `onReset` | 1 | `onChange` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-query/use-select-query.ts:56` |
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
| `createEventFilterFields` | 1 | `toTagField` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-event-filter-fields/use-event-filter-fields.ts:55` |
| `isNumericFacet` | 1 | `every(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-event-filter-fields/use-event-filter-fields.ts:91` |
| `useCallback(…)` | 1 | `createFilterItems` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-cascader/use-filter-cascader.ts:53` |
| `toDraftRules` | 1 | `some(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-cascader/use-filter-cascader.ts:274` |
| `toPickedValues` | 1 | `toRowValue` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-cascader/use-filter-cascader.ts:386` |
| `listMovableSlots` | 1 | `isRequiredRule` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:80` |
| `rewrite(…)` | 1 | `getArity` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-rules/use-filter-rules.ts:196` |
| `DatePickerFooter` | 1 | `useCalendarDatePicker` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/components/date-picker-footer/date-picker-footer.tsx:28` |
| `handleDayClick` | 1 | `handleCommit` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:73` |
| `anonymous` | 1 | `handleCommit` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/date-picker-panel.tsx:140` |
| `createFieldMenu` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:61` |
| `onPick` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:75` |
| `filter(…)` | 1 | `isOwnedField` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:95` |
| `createFilterFacets` | 1 | `createRuleFacets` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:140` |
| `createEllipsis` | 1 | `toMove` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-facets/use-filter-facets.ts:161` |
| `useMemo(…)` | 1 | `listCelestialFacets` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-scope/use-filter-scope.ts:32` |
| `listCelestialFacets` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-scope/use-filter-scope.ts:51` |
| `useFilterValueEditor` | 1 | `useState(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/hooks/use-filter-value-editor/use-filter-value-editor.ts:15` |
| `useState(…)` | 1 | `readTexts` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/hooks/use-filter-value-editor/use-filter-value-editor.ts:21` |
| `handleChange` | 1 | `setTexts(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/hooks/use-filter-value-editor/use-filter-value-editor.ts:26` |
| `setTexts(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/hooks/use-filter-value-editor/use-filter-value-editor.ts:27` |
| `map(…)` | 1 | `toValue` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/hooks/use-filter-value-editor/use-filter-value-editor.ts:32` |
| `handleKeyDown` | 1 | `handleApply` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/components/filter-value-editor/hooks/use-filter-value-editor/use-filter-value-editor.ts:43` |
| `createMenu` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:44` |
| `onValueChange` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:63` |
| `createValueSegment` | 1 | `createSegment` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:112` |
| `findIcon` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:160` |
| `nameValue` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-value/use-filter-value.ts:190` |
| `FilterStrip` | 1 | `useFilterStrip` | `projects/caelundas/caelundas-web/src/components/query-bar/components/filter-strip/filter-strip.tsx:32` |
| `useMemo(…)` | 1 | `createEventGroupFields` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/use-facet-tree.ts:58` |
| `keepOfferedFields` | 1 | `isOfferedGroup` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/use-facet-tree.ts:265` |
| `listFields` | 1 | `isSelected` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-facet-tree/use-facet-tree.ts:288` |
| `useGroupRules` | 1 | `useEventQueryFilterRules` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/hooks/use-group-rules/use-group-rules.ts:25` |
| `listGroupPicks` | 1 | `isPickingLevel` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/hooks/use-group-rules/use-group-rules.ts:125` |
| `useMemo(…)` | 1 | `createEventGroupFields` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/use-group-query.ts:43` |
| `useMemo(…)` | 1 | `pickOfferedGroups` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/use-group-query.ts:45` |
| `onReset` | 1 | `onChange` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-query/use-group-query.ts:74` |
| `toFacets` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-facets/hooks/use-locked-facets/use-locked-facets.ts:37` |
| `onPick` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-facets/use-group-facets.ts:77` |
| `onRemove` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-facets/use-group-facets.ts:223` |
| `findRunNodes` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-strip-runs/use-group-strip-runs.ts:138` |
| `GroupStrip` | 1 | `useGroupStrip` | `projects/caelundas/caelundas-web/src/components/query-bar/components/group-strip/group-strip.tsx:29` |
| `useSkyfieldControls` | 1 | `useConstellationName` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:17` |
| `listShown` | 1 | `listShownFigures` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:24` |
| `toggle` | 1 | `toggleFigure` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:29` |
| `toResetChange` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:212` |
| `toSkyParameterChange` | 1 | `isDefault` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:220` |
| `useSkyfieldParameters` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-settings/hooks/use-skyfield-parameters/use-skyfield-parameters.ts:14` |
| `search` | 1 | `omitOldSkyKeys` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-settings/hooks/use-skyfield-parameters/use-skyfield-parameters.ts:25` |
| `omitOldSkyKeys` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-settings/hooks/use-skyfield-parameters/use-skyfield-parameters.ts:42` |
| `onPick` | 1 | `pickLeaf` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/use-display-sky.ts:47` |
| `describeFigures` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/use-display-sky.ts:75` |
| `listTicked` | 1 | `describeFigures` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/use-display-sky.ts:86` |
| `pickLeaf` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/use-display-sky.ts:120` |
| `toFigures` | 1 | `toNode` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/use-display-sky.ts:196` |
| `toOptionInput` | 1 | `toSliderInput` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/use-display-sky.ts:249` |
| `toOptionNode` | 1 | `toNode` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/use-display-sky.ts:274` |
| `onValueChange` | 1 | `handleDisplayChange` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-skyfield-display/use-skyfield-display.ts:101` |
| `map(…)` | 1 | `normalizeSlug` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-skyfield-display/use-skyfield-display.ts:386` |
| `sameSet` | 1 | `every(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/hooks/use-skyfield-display/use-skyfield-display.ts:431` |
| `onValueChange` | 1 | `findToggledLeaf` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/use-display-strip.ts:135` |
| `buildCalendarDisplayItems` | 1 | `toNode` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-display-strip/use-display-strip.ts:173` |
| `DisplayStrip` | 1 | `useDisplayStrip` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/display-strip/display-strip.tsx:18` |
| `map(…)` | 1 | `toGroupNode` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-strip/use-layout-strip.ts:60` |
| `onValueChange` | 1 | `toChange` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-strip/use-layout-strip.ts:64` |
| `map(…)` | 1 | `toLayoutNode` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-strip/use-layout-strip.ts:132` |
| `map(…)` | 1 | `toScaleNode` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-strip/use-layout-strip.ts:133` |
| `LayoutStrip` | 1 | `useLayoutStrip` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/layout-strip/layout-strip.tsx:19` |
| `search` | 1 | `toLinkedPage` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/page-strip/hooks/use-page-strip/hooks/use-page-query/use-page-query.ts:25` |
| `listPages` | 1 | `getPageRange` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/page-strip/hooks/use-page-strip/use-page-strip.ts:117` |
| `PageStrip` | 1 | `usePageStrip` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/page-strip/page-strip.tsx:38` |
| `flatMap(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/view-strip/view-strip.constants.ts:44` |
| `toSelectionKey` | 1 | `toEventFilterInput` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/view-strip/hooks/use-view-strip/use-view-strip.ts:124` |
| `ViewStrip` | 1 | `useViewStrip` | `projects/caelundas/caelundas-web/src/components/query-bar/components/layout-strips/components/view-strip/view-strip.tsx:20` |
| `useMemo(…)` | 1 | `createColumnItems` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:42` |
| `pick` | 1 | `toColumnIds` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:56` |
| `anonymous` | 1 | `toColumnIds` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:80` |
| `onPick` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:102` |
| `createColumnItems` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-columns/use-select-columns.ts:148` |
| `anonymous` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-metrics/use-select-metrics.ts:70` |
| `onValueChange` | 1 | `toMetricList` | `projects/caelundas/caelundas-web/src/components/query-bar/components/select-strip/hooks/use-select-strip/hooks/use-select-metrics/use-select-metrics.ts:88` |
| `onValueChange` | 1 | `applyFocusPick` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-focus/use-skyfield-focus.ts:61` |
| `buildBodiesBranch` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-focus/use-skyfield-focus.ts:111` |
| `focusPoint` | 1 | `computeFocusTarget` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-focus/use-skyfield-focus.ts:349` |
| `anonymous` | 1 | `stepAltitude` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:142` |
| `anonymous` | 1 | `stepAltitude` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:148` |
| `onNext` | 1 | `wrapLongitude` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:207` |
| `onPrevious` | 1 | `wrapLongitude` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:215` |
| `anonymous` | 1 | `stepZoom` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:424` |
| `anonymous` | 1 | `stepZoom` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:430` |
| `useSortQuery` | 1 | `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-query/use-sort-query.ts:16` |
| `useMemo(…)` | 1 | `toSortLevels` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-query/use-sort-query.ts:26` |
| `onChange` | 1 | `toUrlSorts` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-query/use-sort-query.ts:29` |
| `onReset` | 1 | `onChange` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-query/use-sort-query.ts:41` |
| `findSortMetric` | 1 | `parseMetrics` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-facets/hooks/use-sort-labels/use-sort-labels.ts:49` |
| `labelKey` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-facets/hooks/use-sort-labels/use-sort-labels.ts:112` |
| `listSortNames` | 1 | `labelSortFacet` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-facets/hooks/use-sort-labels/use-sort-labels.ts:166` |
| `pathSort` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-facets/hooks/use-sort-labels/use-sort-labels.ts:191` |
| `useSortFacets` | 1 | `useSortLabels` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/hooks/use-sort-strip/hooks/use-sort-facets/use-sort-facets.ts:22` |
| `SortStrip` | 1 | `useSortStrip` | `projects/caelundas/caelundas-web/src/components/query-bar/components/sort-strip/sort-strip.tsx:24` |
| `select` | 1 | `parseFoldedStrips` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-fold-query/use-fold-query.ts:20` |
| `search` | 1 | `toFoldSearch` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-fold-query/use-fold-query.ts:31` |
| `onReset` | 1 | `onChange` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-fold-query/use-fold-query.ts:34` |
| `EventQueryProvider` | 1 | `useGroupQuery` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/components/event-query-provider/event-query-provider.tsx:36` |
| `askMetricCatalog` | 1 | `queryApi` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/components/metric-catalog-provider/hooks/use-catalog-status/use-catalog-status.utilities.ts:17` |
| `useCatalogStatus` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/components/metric-catalog-provider/hooks/use-catalog-status/use-catalog-status.ts:18` |
| `retry` | 1 | `setAttempt(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/components/metric-catalog-provider/metric-catalog-provider.tsx:48` |
| `useTagIcons` | 1 | `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/components/tag-icons-provider/hooks/use-tag-icons/use-tag-icons.ts:11` |
| `TagIconsProvider` | 1 | `useTagIcons` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/components/tag-icons-provider/tag-icons-provider.tsx:22` |
| `useOpenQuery` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/use-open-query.ts:14` |
| `useCallback(…)` | 1 | `keepOpenGroups` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/use-open-query.ts:27` |
| `CalendarProviders` | 1 | `useOpenQuery` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/calendar-providers.tsx:37` |
| `useOutsideDataset` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-empty/components/outside-dataset/hooks/use-outside-dataset/use-outside-dataset.ts:10` |
| `OutsideDataset` | 1 | `useOutsideDataset` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-empty/components/outside-dataset/outside-dataset.tsx:34` |
| `useMemo(…)` | 1 | `parseCalendarDate` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-index-calendar/use-index-calendar.ts:28` |
| `useMemo(…)` | 1 | `createEventGroupFields` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-index-calendar/use-index-calendar.ts:29` |
| `anonymous` | 1 | `findPagePlace` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/index-calendar.tsx:102` |
| `useMemo(…)` | 1 | `createEventGroupFields` | `projects/caelundas/caelundas-web/src/components/calendar-page/calendar-page.tsx:67` |
| `toSpanningFilter` | 1 | `toDayRule` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/calendar-events.utilities.ts:56` |
| `isGroupedLayout` | 1 | `isMetricLayout` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/calendar-reads.utilities.ts:261` |
| `listPreviewKeys` | 1 | `collectFacetPreviewKeys` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/calendar-reads.utilities.ts:298` |
| `resolveSelectableColumnIds` | 1 | `listFacetTags` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/calendar-reads.utilities.ts:352` |
| `readCached` | 1 | `catch(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/calendar-cache.utilities.ts:9` |
| `toMetricInputQuery` | 1 | `toGroupLevelsQuery` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/calendar-group-queries.utilities.ts:60` |
| `readCached(…)` | 1 | `findFacets` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/calendar-loader.utilities.ts:137` |
| `answerReload` | 1 | `getCalendarReloadKey` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-index-calendar/calendar-follow.utilities.ts:17` |
| `map(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-calendar-skeleton/layout-calendar-skeleton.constants.ts:30` |
| `map(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-calendar-skeleton/layout-calendar-skeleton.tsx:54` |
| `useSkeletonWidth` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-skeleton-width/use-skeleton-width.ts:10` |
| `shouldReload` | 1 | `answerReload` | `projects/caelundas/caelundas-web/src/routes/index.tsx:50` |
| `loader` | 1 | `readFollowing` | `projects/caelundas/caelundas-web/src/routes/index.tsx:56` |
| `IndexPage` | 1 | `useIndexParts` | `projects/caelundas/caelundas-web/src/routes/index.tsx:90` |

</details>
<!-- callidescope:end -->
