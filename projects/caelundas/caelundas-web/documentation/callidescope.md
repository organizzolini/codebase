<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/caelundas/caelundas-web`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 2382 |
| Files | 895 |
| Calls traced | 2551 |
| Call stacks | 309 |
| Deepest stack | 6 |
| Stacks through recursion | 1 |
| Unfollowable calls | 920 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 6 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `IndexPage`** — depth 6 · declared

```text
🚀 IndexPage(): ReactNode [projects/caelundas/caelundas-web/src/routes/index.tsx:129]
   ↳ Renders the landing page's heading.
  └─> useShownPage(options: Readonly<UseShownPageOptions>): UseShownPageResult [projects/caelundas/caelundas-web/src/components/calendar-page/hooks/use-shown-page/use-shown-page.ts:22]
     ↳ Gives the page to draw: what the load gave, else a page of the link alone, for its controls.
    └─> readWindowDays(linkSearch: CalendarSearch): readonly [string, string] [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/calendar-loader.utilities.ts:155]
       ↳ The days the reads of a link's page cover, first and last.
      └─> resolveWindow(…): { anchor: Date; days: readonly [string, string]; read: DateSpan; search: CalendarSearch; visible: DateSpan; } [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/calendar-loader.utilities.ts:314]
         ↳ The search with the opening layout, the day it anchors on (today if none), and the days it shows and reads around it.
        └─> readOpeningLayout(named: LayoutName | undefined): LayoutName | undefined [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/layout-names.utilities.ts:65]
           ↳ The layout the link names, else the one the page opens on; none without a page to measure.
          └─> readWideViewport(): boolean | undefined [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/use-wide-viewport.utilities.ts:8]
             ↳ Whether the page is tablet-wide; undefined without a page to measure, as on a server.
```

**2. `cutAtSeam`** — depth 6 · orphan-root

```text
🚀 cutAtSeam(…): SkyfieldSeamCut | undefined [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-flat-projection/use-flat-projection.ts:118]
   ↳ Where a line between two places leaves the map and comes back in, if the way round is the shorter.
  └─> crossesSeam(frame: SkyfieldFrame, from: ScreenPoint, to: ScreenPoint): boolean [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-flat-projection/use-flat-projection.ts:109]
     ↳ Whether two places are more than half a turn of longitude apart, so the way round is shorter.
    └─> measureTurn(frame: SkyfieldFrame, point: ScreenPoint): number [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-flat-projection/use-flat-projection.ts:173]
       ↳ A place's longitude from the map's middle, in half turns growing to the right; only Hammer's is uneven across a height.
      └─> measureSide(frame: SkyfieldFrame, { x, y }: ScreenPoint): number [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-flat-projection/use-flat-projection.ts:166]
         ↳ How far toward the edge at its height a place is, from -1 to 1; a pole is on neither side.
        └─> measureHalfWidth(frame: SkyfieldFrame, y: number): number [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-flat-projection/use-flat-projection.ts:142]
           ↳ Pixels from the map's middle to its side edge at a height.
          └─> measureRadian({ projection, scale, standardParallelDegrees, }: SkyfieldFrame): number [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-flat-projection/use-flat-projection.ts:155]
             ↳ Pixels a radian along the center line takes, which the standard parallel narrows on an even grid alone.
```

**3. `blendFrames`** — depth 6 · orphan-root

```text
🚀 blendFrames(transition: SkyfieldTransition | undefined, to: SkyfieldFrame): SkyfieldFrame [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-blend/use-skyfield-blend.ts:39]
   ↳ The view part of the way through a glide, slow at both ends.
  └─> joinMaps(…): SkyfieldFrame [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-blend/use-skyfield-blend.ts:160]
     ↳ A view between maps; a goal on a map already among them moves that one, so that none is there twice.
    └─> map(…)(map: SkyfieldFrameMap): SkyfieldFrameMap [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-blend/use-skyfield-blend.ts:167]
      └─> weighMap(…): SkyfieldFrameMap [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-blend/use-skyfield-blend.ts:348]
         ↳ A map part of the way through a glide, drawing more of the sky past its edge at that edge the less it counts.
        └─> moveView(…): SkyfieldFrame [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-blend/use-skyfield-blend.ts:251]
           ↳ A view some of the way between two of one map, turning the shorter way at the start and keeping to it.
          └─> lookFromPole(from: SkyfieldFrame, to: SkyfieldFrame): SkyfieldFrame [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-blend/use-skyfield-blend.ts:184]
             ↳ The same view as drawn about the pole another looks from, so that a glide between poles starts where it was.
```

<details>
<summary>306 more call stacks</summary>

**4. `SkyfieldCanvas`** — depth ≥ 6 · orphan-root

```text
🚀 SkyfieldCanvas(properties: Readonly<SkyfieldCanvasProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/skyfield-canvas.tsx:31]
   ↳ Draws one instant of the sky on a canvas, hidden from assistive technology.
  └─> useSkyfieldView(properties: Readonly<UseSkyfieldViewProperties>): UseSkyfieldViewResult [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/use-skyfield-view.ts:29]
     ↳ Projects the sky, again only when something that moves it changes.
    └─> useMemo(…)(): SkyfieldView [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/use-skyfield-view.ts:44]
      └─> projectSkyfield(…): SkyfieldView [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/use-skyfield-view.ts:263]
         ↳ The whole sky as it falls on the screen.
        └─> projectChords(…): SkyfieldChord<Row>[] [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/use-skyfield-view.ts:156]
           ↳ The straight line of each row whose two bodies both show; a row naming none, an eclipse, joins the Sun to the Moon.
          └─> joinPlaces(…): Pick<SkyfieldChord<unknown>, "middle" | "runs"> [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/use-skyfield-view.ts:100]
             ↳ The straight line between two places, in two where a map's side edges cut it.
```

**5. `advanceSkyfieldPlayback`** — depth ≥ 6 · orphan-root

```text
🚀 advanceSkyfieldPlayback(elapsedSeconds: number): void [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:46]
  └─> advancePlayback(sync: Readonly<DetailsSync>, elapsedSeconds: number): void [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:85]
     ↳ Advances Skyfield playback by `elapsedSeconds` at constant speed, clamping to contiguous buffered keyframes.
    └─> finishPlaybackRange(state: Readonly<SkyfieldPlaybackState>, sync: Readonly<DetailsSync>): void [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:155]
       ↳ Handles reaching the end of the playback range (stopping or looping cleanly from range start).
      └─> syncLiveBodyDetails(…): void [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:451]
         ↳ Publishes interpolated body details for `timeMs` keeping the constellations and star metadata.
        └─> interpolateBodyDetails(…): SkyfieldBodyDetail[] [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:226]
           ↳ Linearly interpolates body metadata between two bracket keyframes at `timeMs`.
          └─> map(…)(body: SkyfieldBodyDetail): [string, SkyfieldBodyDetail] [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:238]
```

**6. `frameSkyfieldTarget`** — depth ≥ 6 · orphan-root

```text
🚀 frameSkyfieldTarget(…): SkyfieldCameraPose | undefined [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/hooks/use-skyfield-framing/use-skyfield-framing.ts:75]
  └─> frameTarget(…): SkyfieldCameraPose | undefined [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/hooks/use-skyfield-framing/use-skyfield-framing.ts:107]
     ↳ The camera pose centering a target, or nothing when it is not on the sky.
    └─> locateTarget(…): { plane: SkyfieldFrame; points: readonly SkyfieldBodyPoint[]; } | undefined [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/hooks/use-skyfield-framing/use-skyfield-framing.ts:220]
       ↳ A target's points and the plane they are on, or nothing unless all of it is there.
      └─> listFixedPoints(…): readonly SkyfieldEquatorialPoint[] [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/hooks/use-skyfield-framing/use-skyfield-framing.ts:195]
         ↳ The sky points of a target that does not move among the stars.
        └─> find(…)({ name }: SkyfieldConstellationDetail): boolean [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/hooks/use-skyfield-framing/use-skyfield-framing.ts:209]
          └─> normalizeSlug(name: string): string [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-overrides/skyfield-geometry.utilities.ts:4]
             ↳ Normalizes a name or attribute to a lowercase ASCII underscore slug (`"Boötes"` → `"bootes"`).
```

**7. `Skyfield`** — depth ≥ 6 · orphan-root

```text
🚀 Skyfield(properties: Readonly<SkyfieldProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/skyfield/skyfield.tsx:20]
   ↳ Loads the link's sky and moves its camera. Only the animation inside renders each frame.
  └─> useSkyfield(): UseSkyfieldResult [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/use-skyfield.ts:23]
     ↳ Asks the API for the sky behind the page, keeping the last one, in either layout, until the next arrives.
    └─> useSkyfieldLink(): UseSkyfieldLinkResult [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-link/use-skyfield-link.ts:34]
       ↳ Reads how the link draws the sky, warning once of each thing it cannot.
      └─> useEffect(…)(): void [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-link/use-skyfield-link.ts:62]
        └─> describeSkyfieldProblems(…): string[] [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-link/use-skyfield-link.ts:83]
           ↳ What the link asks for that cannot be drawn: unread keys and unknown figures.
          └─> map(…)(key: string): string [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-link/use-skyfield-link.ts:89]
```

**8. `EventMenuItems`** — depth ≥ 6 · orphan-root

```text
🚀 EventMenuItems(properties: Readonly<EventMenuItemsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/components/event-menu-items/event-menu-items.tsx:29]
   ↳ Renders the choices of an event's menu, Group by, Sort by and Filter by, for a menu whose box something else draws.
  └─> useEventQueryFilter(): UseEventQueryFilterResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-filter/use-event-query-filter.ts:25]
     ↳ Builds an event's Filter by choices from its attributes and timings, and says which attributes can be filtered.
    └─> useTimingPicks(): UseTimingPicksResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-filter/hooks/use-timing-picks/use-timing-picks.ts:18]
       ↳ Lists the timing rules an event can be filtered to: days, start weekday and hour, duration.
      └─> useEventFormat(): UseEventFormatResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/use-event-format.ts:21]
         ↳ Writes event times, spans and durations, and the full description screen readers get.
        └─> useEventStamps(): UseEventStampsResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:15]
           ↳ Gives the writers of an instant in a zone: its year, its time of day, and its day and time.
          └─> useCallback(…)(date: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:24]
```

**9. `LayoutTimelineSkeleton`** — depth ≥ 6 · orphan-root

```text
🚀 LayoutTimelineSkeleton(properties: Readonly<LayoutTimelineSkeletonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-timeline-skeleton/layout-timeline-skeleton.tsx:33]
   ↳ Draws the timeline's dates over a list of groups with their counts, a bar beside each.
  └─> useTimelineAxis(days: Readonly<SkeletonDays>): UseTimelineAxisResult [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-timeline-skeleton/hooks/use-timeline-axis/use-timeline-axis.ts:30]
     ↳ Names the columns of a timeline's header as the Gantt does, from its days alone.
    └─> useMemo(…)(…): { center: number; headings: { key: string; span: number; label: string | undefined; }[][]; units: { key: string; span: number; isToday: boolean; label: string | undefined; }[]; width: string; } [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-timeline-skeleton/hooks/use-timeline-axis/use-timeline-axis.ts:39]
      └─> listColumns(…): TimelineAxisPart[] [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-timeline-skeleton/hooks/use-timeline-axis/use-timeline-axis.ts:111]
         ↳ The columns of a scale: a day's quarter hours, a year's months, else days.
        └─> listQuarterHours(): TimelineAxisPart[] [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-timeline-skeleton/hooks/use-timeline-axis/use-timeline-axis.ts:159]
           ↳ The columns of a day, each named by its clock time.
          └─> from(…)(_: unknown, index: number): { key: string; label: string; span: number; } [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-timeline-skeleton/hooks/use-timeline-axis/use-timeline-axis.ts:162]
```

**10. `SkyfieldHoverCard`** — depth ≥ 6 · orphan-root

```text
🚀 SkyfieldHoverCard(properties: Readonly<SkyfieldHoverCardProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/components/skyfield-hover-card/skyfield-hover-card.tsx:43]
   ↳ Renders an event-style floating hover card for an aspect, constellation, star, or celestial body on the skyfield.
  └─> useSkyfieldHoverCardView(): UseSkyfieldHoverCardViewResult [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-hover-card-view/use-skyfield-hover-card-view.ts:25]
     ↳ Gives the display lines of a hovered body, star or constellation.
    └─> useCallback(…)(target: Readonly<SkyfieldHoverCardTarget>): SkyfieldHoverCardView | undefined [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-hover-card-view/use-skyfield-hover-card-view.ts:36]
      └─> formatCard(…): SkyfieldHoverCardView | undefined [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-hover-card-view/use-skyfield-hover-card-view.ts:96]
         ↳ Builds structured display lines for a hovered body, star, or constellation.
        └─> formatBodyCard(…): SkyfieldHoverCardView [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-hover-card-view/use-skyfield-hover-card-view.ts:58]
           ↳ Formats a body hover card view, including active `calendarEvents` badges for that body.
          └─> map(…)(entry: SkyfieldBodyEventDetail): string [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-hover-card-view/use-skyfield-hover-card-view.ts:65]
```

**11. `LayoutSkyfield`** — depth ≥ 6 · orphan-root

```text
🚀 LayoutSkyfield(properties: Readonly<LayoutSkyfieldProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/layout-skyfield.tsx:41]
   ↳ Renders the full-viewport interactive skyfield surface and drives range playback.
  └─> useSkyfieldExplorer(readHit: UseSkyfieldHitIndexResult["readHit"]): UseSkyfieldExplorerResult [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/use-skyfield-explorer.ts:19]
     ↳ Handles pointer drag panning, wheel scrolling, pinch/wheel zooming, and hover inspection in the Skyfield layout.
    └─> useSkyfieldPendingWrite(…): UseSkyfieldPendingWriteResult [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-pending-write/use-skyfield-pending-write.ts:28]
       ↳ Holds the gesture in progress, and drops its delayed write once the focus changes elsewhere.
      └─> useEffect(…)(): () => void [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-pending-write/use-skyfield-pending-write.ts:71]
        └─> subscribeLiveSkyfieldCamera(…)(_pose: SkyfieldCameraPose, gesture: SkyfieldCameraGesture | undefined): void [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-pending-write/use-skyfield-pending-write.ts:79]
          └─> cancelPendingWrite(state: SkyfieldExplorerState): void [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-pending-write/use-skyfield-pending-write.ts:99]
             ↳ Drops the write a gesture is waiting to make.
```

**12. `CalendarPeriodBand`** — depth ≥ 6 · orphan-root

```text
🚀 CalendarPeriodBand(properties: Readonly<CalendarPeriodBandProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/components/calendar-period-band/calendar-period-band.tsx:47]
   ↳ A bar of the groups of events running through every day of its span, placeholders until they are counted.
  └─> useSpanGroups(options: Readonly<SpanGroupsOptions>): UseSpanGroupsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-span-groups/use-span-groups.ts:18]
     ↳ Gives the groups a bar or an all-day column draws of those running through its span, and a cell of the rest.
    └─> usePlacedGroups(): UsePlacedGroupsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-open-groups/hooks/use-placed-groups/use-placed-groups.ts:20]
       ↳ Gives a place's groups as its pills and cards.
      └─> useCallback(…)(…): EventGroupNode[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-open-groups/hooks/use-placed-groups/use-placed-groups.ts:26]
        └─> toPlacedNode(…): EventGroupNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-open-groups/hooks/use-placed-groups/use-placed-groups.ts:118]
           ↳ A group as the place draws it, its subgroups still to be added.
          └─> isOpenAt(open: ReadonlySet<string>, place: string, groupId: string): boolean [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities.ts:25]
             ↳ Whether a group is open in a place: by its own choice there, else its facet's, else the whole place's, else…
```

**13. `CalendarMonthCell`** — depth ≥ 6 · orphan-root

```text
🚀 CalendarMonthCell(properties: Readonly<CalendarMonthCellProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/components/calendar-month-cell/calendar-month-cell.tsx:50]
   ↳ Renders a day cell: its date, a button opening and closing its groups, over those groups, which open in place,…
  └─> useSpanGroups(options: Readonly<SpanGroupsOptions>): UseSpanGroupsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-span-groups/use-span-groups.ts:18]
     ↳ Gives the groups a bar or an all-day column draws of those running through its span, and a cell of the rest.
    └─> usePlacedGroups(): UsePlacedGroupsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-open-groups/hooks/use-placed-groups/use-placed-groups.ts:20]
       ↳ Gives a place's groups as its pills and cards.
      └─> useCallback(…)(…): EventGroupNode[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-open-groups/hooks/use-placed-groups/use-placed-groups.ts:26]
        └─> toPlacedNode(…): EventGroupNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-open-groups/hooks/use-placed-groups/use-placed-groups.ts:118]
           ↳ A group as the place draws it, its subgroups still to be added.
          └─> isOpenAt(open: ReadonlySet<string>, place: string, groupId: string): boolean [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities.ts:25]
             ↳ Whether a group is open in a place: by its own choice there, else its facet's, else the whole place's, else…
```

**14. `CalendarMonthGrid`** — depth ≥ 6 · orphan-root

```text
🚀 CalendarMonthGrid(properties: Readonly<CalendarMonthGridProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/calendar-month-grid.tsx:37]
   ↳ Renders the month: an All month bar, a weekday header, then each week's bar over its day cells, which draw that day's…
  └─> useSpanGroups(options: Readonly<SpanGroupsOptions>): UseSpanGroupsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-span-groups/use-span-groups.ts:18]
     ↳ Gives the groups a bar or an all-day column draws of those running through its span, and a cell of the rest.
    └─> usePlacedGroups(): UsePlacedGroupsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-open-groups/hooks/use-placed-groups/use-placed-groups.ts:20]
       ↳ Gives a place's groups as its pills and cards.
      └─> useCallback(…)(…): EventGroupNode[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-open-groups/hooks/use-placed-groups/use-placed-groups.ts:26]
        └─> toPlacedNode(…): EventGroupNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-open-groups/hooks/use-placed-groups/use-placed-groups.ts:118]
           ↳ A group as the place draws it, its subgroups still to be added.
          └─> isOpenAt(open: ReadonlySet<string>, place: string, groupId: string): boolean [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities.ts:25]
             ↳ Whether a group is open in a place: by its own choice there, else its facet's, else the whole place's, else…
```

**15. `CalendarHourGrid`** — depth ≥ 6 · orphan-root

```text
🚀 CalendarHourGrid(properties: Readonly<CalendarHourGridProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/calendar-hour-grid.tsx:65]
   ↳ Draws the period's hours and those of the weeks around it, each day divided by its groups, under headings that scroll…
  └─> useHourDays(properties: Readonly<UseHourDaysProperties>): UseHourDaysResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/hooks/use-hour-days/use-hour-days.ts:41]
     ↳ Builds each day of the hour grid: whole, or divided into a column for each of its groups.
    └─> useKeyedGroups(): UseKeyedGroupsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-keyed-groups/use-keyed-groups.ts:30]
       ↳ Groups events on the client by the keys each carries.
      └─> useCallback(…)(…): EventGroupNode[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-keyed-groups/use-keyed-groups.ts:38]
        └─> splitKeyed(…): KeyedParent[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-keyed-groups/use-keyed-groups.ts:190]
           ↳ Splits a parent's events into the groups of a facet, adding them to the parent; none when the facet leaves it whole.
          └─> collectKeyed(…): KeyedBucket[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-keyed-groups/use-keyed-groups.ts:89]
             ↳ The events of a parent with a key at a facet, each with its group; those with none last, under "Other".
```

**16. `CalendarYearCell`** — depth ≥ 6 · orphan-root

```text
🚀 CalendarYearCell(properties: Readonly<CalendarYearCellProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/layout-calendar-frame/components/calendar-year-grid/components/calendar-year-cell/calendar-year-cell.tsx:39]
   ↳ Renders a month of the year: a button opening and closing its groups, over the groups, which open in place,…
  └─> useSpanGroups(options: Readonly<SpanGroupsOptions>): UseSpanGroupsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-span-groups/use-span-groups.ts:18]
     ↳ Gives the groups a bar or an all-day column draws of those running through its span, and a cell of the rest.
    └─> usePlacedGroups(): UsePlacedGroupsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-open-groups/hooks/use-placed-groups/use-placed-groups.ts:20]
       ↳ Gives a place's groups as its pills and cards.
      └─> useCallback(…)(…): EventGroupNode[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-open-groups/hooks/use-placed-groups/use-placed-groups.ts:26]
        └─> toPlacedNode(…): EventGroupNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-open-groups/hooks/use-placed-groups/use-placed-groups.ts:118]
           ↳ A group as the place draws it, its subgroups still to be added.
          └─> isOpenAt(open: ReadonlySet<string>, place: string, groupId: string): boolean [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities.ts:25]
             ↳ Whether a group is open in a place: by its own choice there, else its facet's, else the whole place's, else…
```

**17. `CalendarYearGrid`** — depth ≥ 6 · orphan-root

```text
🚀 CalendarYearGrid(properties: Readonly<CalendarYearGridProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/layout-calendar-frame/components/calendar-year-grid/calendar-year-grid.tsx:37]
   ↳ Renders the year: its bar, then each half's over its quarters', each quarter's over its three months.
  └─> useSpanGroups(options: Readonly<SpanGroupsOptions>): UseSpanGroupsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-span-groups/use-span-groups.ts:18]
     ↳ Gives the groups a bar or an all-day column draws of those running through its span, and a cell of the rest.
    └─> usePlacedGroups(): UsePlacedGroupsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-open-groups/hooks/use-placed-groups/use-placed-groups.ts:20]
       ↳ Gives a place's groups as its pills and cards.
      └─> useCallback(…)(…): EventGroupNode[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-open-groups/hooks/use-placed-groups/use-placed-groups.ts:26]
        └─> toPlacedNode(…): EventGroupNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-open-groups/hooks/use-placed-groups/use-placed-groups.ts:118]
           ↳ A group as the place draws it, its subgroups still to be added.
          └─> isOpenAt(open: ReadonlySet<string>, place: string, groupId: string): boolean [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities.ts:25]
             ↳ Whether a group is open in a place: by its own choice there, else its facet's, else the whole place's, else…
```

**18. `LayoutCalendarFrame`** — depth ≥ 6 · orphan-root

```text
🚀 LayoutCalendarFrame(properties: Readonly<LayoutCalendarFrameProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/layout-calendar-frame/layout-calendar-frame.tsx:34]
   ↳ Computes the calendar frame and renders the year, month or week grid.
  └─> useLayoutCalendar(properties: Readonly<UseLayoutCalendarProperties>): UseLayoutCalendarResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/use-layout-calendar.ts:20]
     ↳ Gives what the calendar layouts share: the frame, blocks and renderer.
    └─> useHourBlocks(properties: Readonly<UseHourBlocksProperties>): UseHourBlocksResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-hour-blocks/use-hour-blocks.ts:20]
       ↳ Gives the blocks the hours draw, none in a layout without hours; a long event's blocks hold the event.
      └─> useWeekEdges(): UseWeekEdgesResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-week-edges/use-week-edges.ts:26]
         ↳ Adds blocks marking where an event over several days starts and ends, and tells those blocks' ids apart.
        └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:34]
           ↳ Writes zoned midnights, tells a whole month, and frames the dates a layout shows.
          └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:39]
```

**19. `LayoutCalendar`** — depth ≥ 6 · orphan-root

```text
🚀 LayoutCalendar(properties: Readonly<LayoutCalendarProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/layout-calendar.tsx:35]
   ↳ Renders the year, month, week or day in the vendored event calendar; its cells draw the loader's groups as pills.
  └─> useNearWeeks(properties: Readonly<UseNearWeeksProperties>): UseNearWeeksResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-near-weeks/use-near-weeks.ts:26]
     ↳ Reads the week shown and the weeks on either side, so the hour layouts scroll past their period without a wait.
    └─> useMemo(…)(): QueryFilterNode | null [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-near-weeks/use-near-weeks.ts:34]
      └─> toEventFilterInput(filter: readonly QueryFilterRule[] | undefined): null | QueryFilterNode [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/calendar-events-api.utilities.ts:151]
         ↳ Writes the link's rules as the reads' filter, leaving out its days and unfinished rules; none answers `null`.
        └─> toQueryInput(state: QueryState, pageSizes?: readonly number[]): QueryInputShape [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:68]
           ↳ The query as the API takes it: no layout or display, the page named, and the slices copied as plain mutable lists.
          └─> listSortFacets(facets: readonly QuerySortFacet[], isScored: boolean): QuerySortFacet[] [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:44]
             ↳ The sort facets, less relevance while nothing is scored.
```

**20. `LayoutDatabaseCharts`** — depth ≥ 6 · orphan-root

```text
🚀 LayoutDatabaseCharts(properties: Readonly<LayoutDatabaseChartsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-charts/layout-database-charts.tsx:29]
   ↳ Renders a bar chart per metric: a bar per group shown.
  └─> useLayoutOpen(drawn?: DrawnPlaces): UseLayoutOpenResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open.ts:22]
     ↳ A layout's open groups, shared or its own, those to read (a drawn kind of place's too), and what drops ids no facet…
    └─> useLayoutGroupsState(): UseLayoutGroupsStateResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/use-layout-groups-state.ts:18]
       ↳ Reduces the shared group state: toggles, collapse actions and id comparison, unchanged when nothing changes.
      └─> useExpandedGroupChanges(): UseExpandedGroupChangesResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:17]
         ↳ Gives what changes which groups are open: collapse actions, opening or closing facets, toggling and the groups picked…
        └─> useCallback(…)(…): LayoutGroupsState [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:70]
          └─> nextExpansion(…): ExpansionRequest | null [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:134]
             ↳ The last Expand all, with a new serial for another one; a Collapse all takes its facets from it.
```

**21. `EventGroupDatabaseTotals`** — depth ≥ 6 · orphan-root

```text
🚀 EventGroupDatabaseTotals(properties: Readonly<EventGroupDatabaseTotalsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/components/event-group-database-totals/event-group-database-totals.tsx:43]
   ↳ Renders a group as a nested card: swatch, name, compact value, share and change; a button when it has subgroups.
  └─> useTotalsSubtotal(): UseTotalsSubtotalResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/components/event-group-database-totals/hooks/use-totals-subtotal/use-totals-subtotal.ts:16]
     ↳ Reads a group's number for a metric, the previous period's, and its share of the whole.
    └─> useTotals(): UseTotalsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/hooks/use-totals/use-totals.ts:20]
       ↳ Pairs each total with its metric, and finds each group's value, color and share of the whole.
      └─> useMetricValues(): UseMetricValuesResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-values/use-metric-values.ts:22]
         ↳ Reads and writes metric values and changes: a value as text, and how it moved from the previous period.
        └─> useDurationSpan(): UseDurationSpanResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-duration-span/use-duration-span.ts:20]
           ↳ Writes a duration in minutes as its largest units, such as `8 years, 11 months` or `3 h 20 min`.
          └─> useCallback(…)(minutes: number, options?: Readonly<DurationSpanOptions> | undefined): string [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-duration-span/use-duration-span.ts:27]
```

**22. `LayoutDatabaseTotals`** — depth ≥ 6 · orphan-root

```text
🚀 LayoutDatabaseTotals(properties: Readonly<LayoutDatabaseTotalsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/layout-database-totals.tsx:28]
   ↳ Renders a card for each metric with its total and change against the period before, and the groups it breaks down into.
  └─> useLayoutOpen(drawn?: DrawnPlaces): UseLayoutOpenResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open.ts:22]
     ↳ A layout's open groups, shared or its own, those to read (a drawn kind of place's too), and what drops ids no facet…
    └─> useLayoutGroupsState(): UseLayoutGroupsStateResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/use-layout-groups-state.ts:18]
       ↳ Reduces the shared group state: toggles, collapse actions and id comparison, unchanged when nothing changes.
      └─> useExpandedGroupChanges(): UseExpandedGroupChangesResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:17]
         ↳ Gives what changes which groups are open: collapse actions, opening or closing facets, toggling and the groups picked…
        └─> useCallback(…)(…): LayoutGroupsState [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:70]
          └─> nextExpansion(…): ExpansionRequest | null [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:134]
             ↳ The last Expand all, with a new serial for another one; a Collapse all takes its facets from it.
```

**23. `LayoutDatabaseTable`** — depth ≥ 6 · orphan-root

```text
🚀 LayoutDatabaseTable(properties: Readonly<LayoutDatabaseTableProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/layout-database-table.tsx:29]
   ↳ Renders the events as a table, a row each with the columns picked, nested under groups that open and close.
  └─> useLayoutOpen(drawn?: DrawnPlaces): UseLayoutOpenResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open.ts:22]
     ↳ A layout's open groups, shared or its own, those to read (a drawn kind of place's too), and what drops ids no facet…
    └─> useLayoutGroupsState(): UseLayoutGroupsStateResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/use-layout-groups-state.ts:18]
       ↳ Reduces the shared group state: toggles, collapse actions and id comparison, unchanged when nothing changes.
      └─> useExpandedGroupChanges(): UseExpandedGroupChangesResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:17]
         ↳ Gives what changes which groups are open: collapse actions, opening or closing facets, toggling and the groups picked…
        └─> useCallback(…)(…): LayoutGroupsState [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:70]
          └─> nextExpansion(…): ExpansionRequest | null [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:134]
             ↳ The last Expand all, with a new serial for another one; a Collapse all takes its facets from it.
```

**24. `LayoutDatabaseCards`** — depth ≥ 6 · orphan-root

```text
🚀 LayoutDatabaseCards(properties: Readonly<LayoutDatabaseCardsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-cards/layout-database-cards.tsx:33]
   ↳ Renders the events as cards, each with the columns picked, nested in cards of their groups that open and close.
  └─> useLayoutOpen(drawn?: DrawnPlaces): UseLayoutOpenResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open.ts:22]
     ↳ A layout's open groups, shared or its own, those to read (a drawn kind of place's too), and what drops ids no facet…
    └─> useLayoutGroupsState(): UseLayoutGroupsStateResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/use-layout-groups-state.ts:18]
       ↳ Reduces the shared group state: toggles, collapse actions and id comparison, unchanged when nothing changes.
      └─> useExpandedGroupChanges(): UseExpandedGroupChangesResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:17]
         ↳ Gives what changes which groups are open: collapse actions, opening or closing facets, toggling and the groups picked…
        └─> useCallback(…)(…): LayoutGroupsState [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:70]
          └─> nextExpansion(…): ExpansionRequest | null [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:134]
             ↳ The last Expand all, with a new serial for another one; a Collapse all takes its facets from it.
```

**25. `LayoutTimeline`** — depth ≥ 6 · orphan-root

```text
🚀 LayoutTimeline(properties: Readonly<LayoutTimelineProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/layout-timeline.tsx:102]
   ↳ Renders the events as a Gantt timeline: a row per group, instants as circles, spans as true-length bars, and clustered…
  └─> useLayoutOpen(drawn?: DrawnPlaces): UseLayoutOpenResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open.ts:22]
     ↳ A layout's open groups, shared or its own, those to read (a drawn kind of place's too), and what drops ids no facet…
    └─> useLayoutGroupsState(): UseLayoutGroupsStateResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/use-layout-groups-state.ts:18]
       ↳ Reduces the shared group state: toggles, collapse actions and id comparison, unchanged when nothing changes.
      └─> useExpandedGroupChanges(): UseExpandedGroupChangesResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:17]
         ↳ Gives what changes which groups are open: collapse actions, opening or closing facets, toggling and the groups picked…
        └─> useCallback(…)(…): LayoutGroupsState [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:70]
          └─> nextExpansion(…): ExpansionRequest | null [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:134]
             ↳ The last Expand all, with a new serial for another one; a Collapse all takes its facets from it.
```

**26. `Layouts`** — depth ≥ 6 · orphan-root

```text
🚀 Layouts(properties: Readonly<LayoutsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/layouts.tsx:168]
   ↳ Renders one toolbar row over the picked layout: the timeline as a Gantt, the table as rows, every other layout in the…
  └─> useLayoutToolbar(properties: Readonly<UseLayoutToolbarProperties>): UseLayoutToolbarResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-layout-toolbar/use-layout-toolbar.ts:17]
     ↳ Coordinates toolbar navigation, date-range filter controls, and layout sizing.
    └─> useToolbarNavigation(…): UseToolbarNavigationResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-layout-toolbar/hooks/use-toolbar-navigation/use-toolbar-navigation.ts:19]
       ↳ Holds the toolbar's navigation in one place above every layout, so switching layouts keeps the focus on its layout…
      └─> useCallback(…)(…): boolean [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-layout-toolbar/hooks/use-toolbar-navigation/use-toolbar-navigation.ts:32]
        └─> getLayoutDays(…): LayoutDays [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities.ts:104]
           ↳ The layout's days as UTC midnights, and the period read around them. With no layout, both width defaults are covered.
          └─> joinSpans(left: DateSpan, right: DateSpan): DateSpan [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities.ts:381]
             ↳ The smallest period holding two.
```

**27. `anonymous`** — depth ≥ 6 · orphan-root

```text
🚀 anonymous(listener: () => void): (() => void) [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-viewed-settings/use-skyfield-viewed-settings.ts:38]
  └─> subscribeThrottledCameraPose(…): () => void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-viewed-settings/use-skyfield-viewed-settings.ts:121]
     ↳ Tells of a displayed pose change at once, then at most once an interval.
    └─> subscribeSkyfieldCameraPose(…)(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-viewed-settings/use-skyfield-viewed-settings.ts:146]
      └─> redraw(): void (cycle) [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-viewed-settings/use-skyfield-viewed-settings.ts:134]
        └─> setTimeout(…)(): void (cycle) [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-viewed-settings/use-skyfield-viewed-settings.ts:138]
          └─> readDisplayedCameraPose(wrapLongitude: (degrees: number) => number): SkyfieldDrawnPose | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-viewed-settings/use-skyfield-viewed-settings.ts:94]
             ↳ The camera's pose rounded for display, the same object until a rounded value changes.
```

**28. `SkyfieldPanel`** — depth ≥ 6 · orphan-root

```text
🚀 SkyfieldPanel(properties: Readonly<SkyfieldPanelProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/skyfield-panel.tsx:27]
   ↳ Renders the skyfield's controls in few enough rows to leave the sky in view above them.
  └─> useSkyfieldStrips(): UseSkyfieldStripsResult [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/use-skyfield-strips.ts:19]
     ↳ Composes the Altitude, Longitude, Zoom, Focus, and Play strips for the Skyfield toolbar.
    └─> useSkyfieldFocusMenu(…): UseSkyfieldFocusMenuResult [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-focus-menu/use-skyfield-focus-menu.ts:41]
       ↳ Builds the Focus menu's rows from what the sky has loaded, hidden ones marked.
      └─> useMemo(…)(): { details: Readonly<SkyfieldDetailsSnapshot>; items: QueryMenuNode[]; } [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-focus-menu/use-skyfield-focus-menu.ts:50]
        └─> buildConstellationsBranch(…): QueryMenuNode [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-focus-menu/use-skyfield-focus-menu.ts:188]
           ↳ Builds the Constellations folder grouped by sky region.
          └─> normalizeSlug(name: string): string [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-overrides/skyfield-geometry.utilities.ts:4]
             ↳ Normalizes a name or attribute to a lowercase ASCII underscore slug (`"Boötes"` → `"bootes"`).
```

**29. `SkyfieldStrips`** — depth ≥ 6 · orphan-root

```text
🚀 SkyfieldStrips(properties: Readonly<SkyfieldStripsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/skyfield-strips.tsx:21]
   ↳ Renders Skyfield toolbar strips: Altitude, Longitude, Zoom, Focus, and Play.
  └─> useSkyfieldStrips(): UseSkyfieldStripsResult [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/use-skyfield-strips.ts:19]
     ↳ Composes the Altitude, Longitude, Zoom, Focus, and Play strips for the Skyfield toolbar.
    └─> useSkyfieldFocusMenu(…): UseSkyfieldFocusMenuResult [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-focus-menu/use-skyfield-focus-menu.ts:41]
       ↳ Builds the Focus menu's rows from what the sky has loaded, hidden ones marked.
      └─> useMemo(…)(): { details: Readonly<SkyfieldDetailsSnapshot>; items: QueryMenuNode[]; } [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-focus-menu/use-skyfield-focus-menu.ts:50]
        └─> buildConstellationsBranch(…): QueryMenuNode [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-focus-menu/use-skyfield-focus-menu.ts:188]
           ↳ Builds the Constellations folder grouped by sky region.
          └─> normalizeSlug(name: string): string [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-overrides/skyfield-geometry.utilities.ts:4]
             ↳ Normalizes a name or attribute to a lowercase ASCII underscore slug (`"Boötes"` → `"bootes"`).
```

**30. `exportEvents`** — depth ≥ 6 · orphan-root

```text
🚀 exportEvents(…): Promise<number> [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-export-rows/hooks/use-events-export/use-events-export.ts:37]
  └─> readPages(…): AsyncGenerator<ExportPage, void, void> [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-export-rows/hooks/use-events-export/use-events-export.ts:131]
     ↳ Every page in order, a few read at a time.
    └─> from(…)(_: unknown, index: number): Promise<ExportPage> [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-export-rows/hooks/use-events-export/use-events-export.ts:142]
      └─> readPage(client: QueryClient, query: EventsReadQuery, page: number): Promise<ExportPage> [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-export-rows/hooks/use-events-export/use-events-export.ts:108]
         ↳ One file's events, not kept once read, as a year's are many megabytes.
        └─> toCalendarEventsInput(query: CalendarEventsInputQuery): CalendarEventsVariables [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/calendar-events-api.utilities.ts:123]
           ↳ Turns the strips' state into the `calendarEvents` variables, built as the shared bar builds them.
          └─> readColumnsAndMeasures(query: CalendarEventsInputQuery): { columns: string[]; measures: string[]; } [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/calendar-events-api.utilities.ts:253]
             ↳ Reads deduplicated event columns, and the metrics to measure, as selection names.
```

**31. `QueryBar`** — depth ≥ 6 · orphan-root

```text
🚀 QueryBar(properties: Readonly<QueryBarProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/query-bar.tsx:52]
   ↳ Renders the shared query bar over the calendar's link, with the sky's own rows and strips.
  └─> useCalendarQuery(properties: Readonly<UseCalendarQueryProperties>): UseCalendarQueryResult [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/use-calendar-query.ts:30]
     ↳ Reads the link as the shared strips' state and writes their changes, all but the display as history entries.
    └─> useMemo(…)(…): { attributes: readonly AttributeFieldsFragment[]; fields: EventGroupField[]; layout: "calendar-day" | "calendar-month" | "calendar-week" | "calendar-year" | ... 6 more ... | "totals"; metricCatalog: MetricCatalog; views: readonly ViewLink[]; } [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/use-calendar-query.ts:53]
      └─> listKnownViews(…): ViewLink[] [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/use-calendar-query.utilities.ts:43]
         ↳ Each view naming only attributes the database has, as the API refuses others, and each required filter; one matching…
        └─> toKnownQuery(…): Pick<QueryState, "filtering" | "grouping" | "sorting"> | undefined [projects/common/presentation/src/components/querying/query-link/query-rules.utilities.ts:147]
           ↳ A preset query naming only the attributes there are; none when nothing could meet its rules.
          └─> toKnownRules(…): QueryFilterRule[] | undefined [projects/common/presentation/src/components/querying/query-link/query-rules.utilities.ts:181]
             ↳ The rules naming only known attributes; none when nothing could meet them.
```

**32. `LayoutGroupsProvider`** — depth ≥ 6 · orphan-root

```text
🚀 LayoutGroupsProvider(properties: Readonly<LayoutGroupsProviderProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/layout-groups-provider.tsx:27]
   ↳ Holds the table's closed groups and pages, so the table and the toolbar's strips agree.
  └─> useLayoutGroupExpansion(initialOpen?: readonly string[]): UseLayoutGroupExpansionResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.ts:17]
     ↳ Gives the page's shared open and loaded groups with what changes them, seeded from the link; a layout's own state…
    └─> useLayoutGroupsState(): UseLayoutGroupsStateResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/use-layout-groups-state.ts:18]
       ↳ Reduces the shared group state: toggles, collapse actions and id comparison, unchanged when nothing changes.
      └─> useExpandedGroupChanges(): UseExpandedGroupChangesResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:17]
         ↳ Gives what changes which groups are open: collapse actions, opening or closing facets, toggling and the groups picked…
        └─> useCallback(…)(…): LayoutGroupsState [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:70]
          └─> nextExpansion(…): ExpansionRequest | null [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:134]
             ↳ The last Expand all, with a new serial for another one; a Collapse all takes its facets from it.
```

**33. `CalendarProviders`** — depth 6 · orphan-root

```text
🚀 CalendarProviders(properties: Readonly<CalendarProvidersProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/calendar-providers.tsx:45]
   ↳ Wraps the calendar in icon, group, and query providers.
  └─> useOpenQuery(): UseOpenQueryResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/use-open-query.ts:14]
     ↳ Reads the open groups from the link and writes them in place, so opening one neither fills the history nor scrolls the…
    └─> useCallback(…)(open: readonly string[]): void [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/use-open-query.ts:27]
      └─> keepOpenGroups(ids: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-groups.utilities.ts:31]
         ↳ The ids whose parent is open in the same place, the top facet always; what a place closes stays.
        └─> capOpenGroups(ids: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-groups.utilities.ts:9]
           ↳ At most the most ids the link keeps, shallowest first then in order, so a parent outlasts its children.
          └─> map(…)({ position }: { depth: number; position: number; }): number [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-groups.utilities.ts:22]
```

**34. `IndexCalendar`** — depth ≥ 6 · orphan-root

```text
🚀 IndexCalendar(properties: Readonly<IndexCalendarProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/index-calendar.tsx:43]
   ↳ Renders the calendar with its providers, query controls, and emptiness status notice.
  └─> useCalendarQuery(properties: Readonly<UseCalendarQueryProperties>): UseCalendarQueryResult [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/use-calendar-query.ts:30]
     ↳ Reads the link as the shared strips' state and writes their changes, all but the display as history entries.
    └─> useMemo(…)(…): { attributes: readonly AttributeFieldsFragment[]; fields: EventGroupField[]; layout: "calendar-day" | "calendar-month" | "calendar-week" | "calendar-year" | ... 6 more ... | "totals"; metricCatalog: MetricCatalog; views: readonly ViewLink[]; } [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/use-calendar-query.ts:53]
      └─> listKnownViews(…): ViewLink[] [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/use-calendar-query.utilities.ts:43]
         ↳ Each view naming only attributes the database has, as the API refuses others, and each required filter; one matching…
        └─> toKnownQuery(…): Pick<QueryState, "filtering" | "grouping" | "sorting"> | undefined [projects/common/presentation/src/components/querying/query-link/query-rules.utilities.ts:147]
           ↳ A preset query naming only the attributes there are; none when nothing could meet its rules.
          └─> toKnownRules(…): QueryFilterRule[] | undefined [projects/common/presentation/src/components/querying/query-link/query-rules.utilities.ts:181]
             ↳ The rules naming only known attributes; none when nothing could meet them.
```

**35. `CalendarPage`** — depth ≥ 6 · orphan-root

```text
🚀 CalendarPage(properties: Readonly<CalendarPageProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-page/calendar-page.tsx:28]
   ↳ Resolves the default layout and time zone around the calendar view.
  └─> useLayoutParameters(timeZone: string): UseLayoutParametersResult [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/use-layout-parameters.ts:11]
     ↳ Composes the layout's handlers, and gives the page the layout's keys.
    └─> useLayout(timeZone: string): UseLayoutResult [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout/use-layout.ts:11]
       ↳ Writes the changes of the layout and its days, each a new history entry.
      └─> useLayoutQuery(): UseLayoutQueryResult [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query.ts:43]
         ↳ Reads the link's layout keys, shared structurally so a change to the sky alone does not render the page again, and…
        └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:34]
           ↳ Writes zoned midnights, tells a whole month, and frames the dates a layout shows.
          └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:39]
```

**36. `queryFn`** — depth 6 · orphan-root

```text
🚀 queryFn(…): Promise<CalendarData> [projects/caelundas/caelundas-web/src/components/calendar-page/calendar-page-query.utilities.ts:46]
  └─> loadCalendar(…): Promise<CalendarData> [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/calendar-loader.utilities.ts:65]
     ↳ Reads what the link's layout draws: events, groups, metrics and the empty notice; rejects, reading no more, once…
    └─> readBasics(…): Promise<{ anchor: Date; attributes: AttributeFieldsFragment[]; catalog: MetricCatalog; chosen: ChosenMetrics | null; read: DateSpan; search: CalendarSearch; timezone: string; valuedAttributes: ValuedAttribute[]; visible: DateSpan; }> [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/calendar-loader.utilities.ts:214]
       ↳ Resolves the link's days, then reads the attributes and metric catalog, and refuses a link whose names they cannot…
      └─> resolveWindow(…): { anchor: Date; days: readonly [string, string]; read: DateSpan; search: CalendarSearch; visible: DateSpan; } [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/calendar-loader.utilities.ts:314]
         ↳ The search with the opening layout, the day it anchors on (today if none), and the days it shows and reads around it.
        └─> readOpeningLayout(named: LayoutName | undefined): LayoutName | undefined [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/layout-names.utilities.ts:65]
           ↳ The layout the link names, else the one the page opens on; none without a page to measure.
          └─> readWideViewport(): boolean | undefined [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/use-wide-viewport.utilities.ts:8]
             ↳ Whether the page is tablet-wide; undefined without a page to measure, as on a server.
```

**37. `beforeLoad`** — depth 6 · orphan-root

```text
🚀 beforeLoad(…): void [projects/caelundas/caelundas-web/src/routes/index.tsx:37]
  └─> readOpeningView(client: QueryClient, search: CalendarSearch): undefined | ViewSearch [projects/caelundas/caelundas-web/src/components/calendar-page/calendar-page-query.utilities.ts:83]
     ↳ The opening view, in the attributes the database has: whole while they are unread, none where it has none.
    └─> readWindowDays(linkSearch: CalendarSearch): readonly [string, string] [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/calendar-loader.utilities.ts:155]
       ↳ The days the reads of a link's page cover, first and last.
      └─> resolveWindow(…): { anchor: Date; days: readonly [string, string]; read: DateSpan; search: CalendarSearch; visible: DateSpan; } [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/calendar-loader.utilities.ts:314]
         ↳ The search with the opening layout, the day it anchors on (today if none), and the days it shows and reads around it.
        └─> readOpeningLayout(named: LayoutName | undefined): LayoutName | undefined [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/layout-names.utilities.ts:65]
           ↳ The layout the link names, else the one the page opens on; none without a page to measure.
          └─> readWideViewport(): boolean | undefined [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/use-wide-viewport.utilities.ts:8]
             ↳ Whether the page is tablet-wide; undefined without a page to measure, as on a server.
```

**38. `projectCurve`** — depth ≥ 5 · orphan-root

```text
🚀 projectCurve(…): ScreenPoint[][] [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-blend/use-skyfield-blend.ts:75]
  └─> splitRuns(map: SingleMap, layers: readonly MapLayer[]): ScreenPoint[][] [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-blend/use-skyfield-blend.ts:312]
     ↳ Screen places split where the sky is not drawn, and cut at any map's side edges; a lone point is no run.
    └─> cutBetween(…): SkyfieldSeamCut | undefined [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-blend/use-skyfield-blend.ts:81]
       ↳ Where a line is cut if any map cuts it; the others cut it at the same part, leaving no gap.
      └─> findCut(…): SkyfieldSeamCut | undefined [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-blend/use-skyfield-blend.ts:138]
         ↳ The first cut a map makes in the line between a place and the next.
        └─> readPlace(places: Float64Array, index: number): ScreenPoint [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-blend/use-skyfield-blend.ts:307]
           ↳ The place at an index of interleaved ones.
```

**39. `readSkyfieldOverrides`** — depth ≥ 5 · orphan-root

```text
🚀 readSkyfieldOverrides(search: Readonly<Record<string, unknown>>): SkyfieldOverrides [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:36]
  └─> readStrokes(…): Pick<SkyfieldOverrides, "boundaryColor" | "boundaryOpacity" | "boundaryWidth" | "eclipticColor" | "eclipticOpacity" | "eclipticWidth" | "lineColor" | "lineOpacity" | "lineWidth" | "rejectedKeys"> [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:245]
     ↳ Reads how the figures, the ecliptic and the boundaries are stroked, naming every key the link gives a value it cannot…
    └─> readStroke(…): { color: string; opacity: number; rejected: string[]; width: number; } [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:211]
       ↳ Reads one stroke from the link: `<prefix>Color`, `Opacity` and `Width`, clamped; an unreadable key falls back and is…
      └─> normalizeHexadecimalColor(value: unknown, fallback: string): string [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:164]
         ↳ Reads a three or six digit hexadecimal color as lowercase `#rrggbb`, or the fallback; a number is never read.
        └─> from(…)(digit: string): string [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:172]
```

**40. `resetSkyfieldPlayback`** — depth ≥ 5 · orphan-root

```text
🚀 resetSkyfieldPlayback(): void [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:49]
  └─> resetPlayback(sync: Readonly<DetailsSync>): void [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:335]
     ↳ Resets Skyfield playback to the start of the active date range and pauses.
    └─> syncLiveBodyDetails(…): void [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:451]
       ↳ Publishes interpolated body details for `timeMs` keeping the constellations and star metadata.
      └─> interpolateBodyDetails(…): SkyfieldBodyDetail[] [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:226]
         ↳ Linearly interpolates body metadata between two bracket keyframes at `timeMs`.
        └─> map(…)(body: SkyfieldBodyDetail): [string, SkyfieldBodyDetail] [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:238]
```

**41. `toggleSkyfieldPlayback`** — depth ≥ 5 · orphan-root

```text
🚀 toggleSkyfieldPlayback(): void [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:52]
  └─> togglePlayback(sync: Readonly<DetailsSync>): void [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:472]
     ↳ Toggles Skyfield playback between playing and paused (restarting from start if at end).
    └─> syncLiveBodyDetails(…): void [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:451]
       ↳ Publishes interpolated body details for `timeMs` keeping the constellations and star metadata.
      └─> interpolateBodyDetails(…): SkyfieldBodyDetail[] [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:226]
         ↳ Linearly interpolates body metadata between two bracket keyframes at `timeMs`.
        └─> map(…)(body: SkyfieldBodyDetail): [string, SkyfieldBodyDetail] [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:238]
```

**42. `locateSkyfieldTarget`** — depth ≥ 5 · orphan-root

```text
🚀 locateSkyfieldTarget(…): readonly SkyfieldBodyPoint[] | undefined [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/hooks/use-skyfield-framing/use-skyfield-framing.ts:80]
  └─> locateTarget(…): { plane: SkyfieldFrame; points: readonly SkyfieldBodyPoint[]; } | undefined [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/hooks/use-skyfield-framing/use-skyfield-framing.ts:220]
     ↳ A target's points and the plane they are on, or nothing unless all of it is there.
    └─> listFixedPoints(…): readonly SkyfieldEquatorialPoint[] [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/hooks/use-skyfield-framing/use-skyfield-framing.ts:195]
       ↳ The sky points of a target that does not move among the stars.
      └─> find(…)({ name }: SkyfieldConstellationDetail): boolean [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/hooks/use-skyfield-framing/use-skyfield-framing.ts:209]
        └─> normalizeSlug(name: string): string [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-overrides/skyfield-geometry.utilities.ts:4]
           ↳ Normalizes a name or attribute to a lowercase ASCII underscore slug (`"Boötes"` → `"bootes"`).
```

**43. `superRefine(…)`** — depth 5 · orphan-root

```text
🚀 superRefine(…)(…): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:96]
  └─> findRuleFault(rule: z.infer<typeof filterRuleSchema>): string | undefined [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:284]
     ↳ Why a rule is none the strips can draw, or nothing.
    └─> findDaysFault(rule: z.infer<typeof filterRuleSchema>): string | undefined [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:228]
       ↳ Why a rule holds the wrong number of values: the days are one word or two dates.
      └─> some(…)(value: string): value is "this-month" | "this-week" | "this-year" [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:233]
        └─> isRelativePeriod(value: string): value is RelativePeriod [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/date-picker.utilities.ts:10]
           ↳ Whether a value names a current period.
```

**44. `superRefine(…)`** — depth 5 · orphan-root

```text
🚀 superRefine(…)(…): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:205]
  └─> findLayoutFaults(…): { message: string; path: string; }[] [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:247]
     ↳ What the link holds that its layout cannot draw.
    └─> isDrawnSpan(…): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:329]
       ↳ Whether a layout can draw the days a filter names: the table, Charts and Totals a year at most.
      └─> readDates(…): readonly [string, string] | undefined [projects/common/presentation/src/components/querying/query-link/query-rules.utilities.ts:111]
         ↳ The days a filter holds, a word standing for its period around the reader's day.
        └─> isRelativePeriod(value: string): value is RelativePeriod [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/date-picker.utilities.ts:10]
           ↳ Whether a value names a current period.
```

**45. `queryFn`** — depth 5 · orphan-root

```text
🚀 queryFn(…): Promise<CalendarEventsRead> [projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:85]
  └─> mapCalendarEventsResult(raw: CalendarEventsResultFieldsFragment): CalendarEventsRead [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/calendar-events-api.utilities.ts:65]
     ↳ Maps one raw `calendarEvents` GraphQL fragment into `CalendarEventsRead`.
    └─> mapGroupPage(…): Pick<CalendarEventsRead, "groupPage" | "values"> [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/calendar-events-api.utilities.ts:234]
       ↳ Maps the groups; the whole set, measured, is one group of no facets, whose values are the answer's.
      └─> mapGroup({ facets, values, }: CalendarGroupFieldsFragment): CalendarGroupRead [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/calendar-events-api.utilities.ts:214]
         ↳ Maps one raw group: its facet's key and label, any periods, and values by the web's names.
        └─> toMetricName(field: string): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/calendar-events-api.utilities.ts:309]
           ↳ The web's name of an answered value: the duration metric is asked apart from the column.
```

**46. `search`** — depth ≥ 5 · orphan-root

```text
🚀 search(…): { filtering?: undefined | { rules: readonly QueryFilterRule[]; } | undefined; selecting?: undefined | { attributes: readonly string[]; metrics?: readonly string[] | undefined; } | undefined; ... 38 more ...; pagination: { ...; } | undefined; } [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query.ts:67]
  └─> toDaysSearch(…): CalendarSearch [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query.ts:105]
     ↳ The link showing the days asked for or the period of a day, else its own snapped to a new layout.
    └─> toPeriodSearch(…): CalendarSearch [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query.ts:199]
       ↳ The link showing a day's period in the layout given, else the one shown, at a timeline scale when given.
      └─> readOpeningLayout(named: LayoutName | undefined): LayoutName | undefined [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/layout-names.utilities.ts:65]
         ↳ The layout the link names, else the one the page opens on; none without a page to measure.
        └─> readWideViewport(): boolean | undefined [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/use-wide-viewport.utilities.ts:8]
           ↳ Whether the page is tablet-wide; undefined without a page to measure, as on a server.
```

**47. `EventGlyphs`** — depth ≥ 5 · orphan-root

```text
🚀 EventGlyphs(properties: Readonly<EventGlyphsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-glyphs/event-glyphs.tsx:28]
   ↳ Draws an event's symbols as icons, one per symbol in order; a symbol with no icon is drawn as written.
  └─> useEventIcons(): UseEventIconsResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-glyphs/hooks/use-event-icons/use-event-icons.ts:18]
     ↳ Splits an event's symbols into icons, one per symbol in order, and text for what has no icon.
    └─> useSymbolIcons(): UseSymbolIconsResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-glyphs/hooks/use-event-icons/hooks/use-symbol-icons/use-symbol-icons.ts:24]
       ↳ Finds the icon files a symbol is drawn with, and the icons they make.
      └─> useCallback(…)(…): { files: readonly (string | undefined)[]; length: number; } [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-glyphs/hooks/use-event-icons/hooks/use-symbol-icons/use-symbol-icons.ts:29]
        └─> toNamedFiles(…): readonly (string | undefined)[] [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-glyphs/hooks/use-event-icons/hooks/use-symbol-icons/use-symbol-icons.ts:109]
           ↳ The files a shared symbol takes from the event's name, else the ones given.
```

**48. `togglePick`** — depth 5 · orphan-root

```text
🚀 togglePick(…): QueryFilterRule[] [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-filter/hooks/use-event-query-filter-rules/use-event-query-filter-rules.ts:95]
   ↳ The filter with a pick added, or removed when on: values join the field's rule.
  └─> isPickOn(filter: readonly QueryFilterRule[], pick: Readonly<EventQueryPick>): boolean [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-filter/hooks/use-event-query-filter-rules/use-event-query-filter-rules.ts:55]
     ↳ Whether the filter already holds the pick: the value in the field's rule.
    └─> findTarget(…): QueryFilterRule | undefined [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-filter/hooks/use-event-query-filter-rules/use-event-query-filter-rules.ts:28]
       ↳ The rule the pick joins: the field's of its operator, or any for a one-value pick.
      └─> isNumbers(values: readonly string[]): boolean [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-filter/hooks/use-event-query-filter-rules/use-event-query-filter-rules.ts:48]
         ↳ Whether values are all numbers, such as minutes.
        └─> every(…)(value: string): boolean [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-filter/hooks/use-event-query-filter-rules/use-event-query-filter-rules.ts:49]
```

**49. `LayoutCalendarYearSkeleton`** — depth ≥ 5 · orphan-root

```text
🚀 LayoutCalendarYearSkeleton(properties: Readonly<LayoutCalendarYearSkeletonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-body/components/layout-calendar-year-skeleton/layout-calendar-year-skeleton.tsx:31]
   ↳ Draws the bars of the year, its halves and quarters over their months, all named, with pills for the groups to come.
  └─> map(…)(half: YearHalf): JSX.Element [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-body/components/layout-calendar-year-skeleton/layout-calendar-year-skeleton.tsx:63]
    └─> map(…)(quarter: YearQuarter): JSX.Element [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-body/components/layout-calendar-year-skeleton/layout-calendar-year-skeleton.tsx:69]
      └─> map(…)(month: string): JSX.Element [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-body/components/layout-calendar-year-skeleton/layout-calendar-year-skeleton.tsx:76]
        └─> toLabel(label: string): string | undefined [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-body/components/layout-calendar-year-skeleton/layout-calendar-year-skeleton.tsx:44]
```

**50. `SkeletonColumns`** — depth ≥ 5 · orphan-root

```text
🚀 SkeletonColumns(properties: Readonly<SkeletonColumnsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-body/components/skeleton-columns/skeleton-columns.tsx:41]
   ↳ Draws the week's pills over a named column for each day: its all-day pills, then events down ruled hours beside their…
  └─> useAllDay(): UseAllDayResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/hooks/use-all-day/use-all-day.ts:13]
     ↳ Names the all-day row's days and its week.
    └─> useWeekNumber(): UseWeekNumberResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-week-number/use-week-number.ts:16]
       ↳ Gives the week number function.
      └─> useCallback(…)(sunday: string): number [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-week-number/use-week-number.ts:25]
        └─> addCalendarDays(day: string, count: number): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities.ts:33]
           ↳ The calendar day a number of days after a `YYYY-MM-DD` one, or before it for a negative number.
```

**51. `previewZoom`** — depth ≥ 5 · orphan-root

```text
🚀 previewZoom(fieldOfViewDegrees: number, context: Readonly<ZoomContext>): void [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-gesture-preview/use-skyfield-gesture-preview.ts:73]
  └─> zoomPreview(…): void [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-gesture-preview/use-skyfield-gesture-preview.ts:263]
     ↳ Previews a zoom about the center, which keeps the focus.
    └─> startPreview(…): void [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-gesture-preview/use-skyfield-gesture-preview.ts:187]
       ↳ Publishes a 60fps live camera preview and schedules a debounced URL commit; an ellipse an upright drag leaves as it was…
      └─> gestureStart(…): SkyfieldViewPosition [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-gesture-preview/use-skyfield-gesture-preview.ts:125]
         ↳ Where a gesture moves from: an unwritten pan, else the pose on screen.
        └─> hasPendingPan(state: Readonly<SkyfieldExplorerState>): boolean [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-gesture-preview/use-skyfield-gesture-preview.ts:152]
           ↳ Whether a pan is previewed and not yet written.
```

**52. `queryFn`** — depth 5 · orphan-root

```text
🚀 queryFn({ signal }: { signal: AbortSignal; }): Promise<GroupBatchRead> [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-group-page-options/use-group-page-options.ts:50]
  └─> readGroupBatch(…): Promise<GroupBatchRead> [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/group-pages-api.utilities.ts:74]
     ↳ Reads pages of group facets, with what each group counts, and of open groups' events, together.
    └─> readFacet(…): Promise<GroupPageRead> [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/group-pages-api.utilities.ts:38]
       ↳ Reads one page of the groups beneath a parent, with the period before when compared, and their counts.
      └─> toCalendarEventsInput(query: CalendarEventsInputQuery): CalendarEventsVariables [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/calendar-events-api.utilities.ts:123]
         ↳ Turns the strips' state into the `calendarEvents` variables, built as the shared bar builds them.
        └─> readColumnsAndMeasures(query: CalendarEventsInputQuery): { columns: string[]; measures: string[]; } [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/calendar-events-api.utilities.ts:253]
           ↳ Reads deduplicated event columns, and the metrics to measure, as selection names.
```

**53. `findGroupPages`** — depth 5 · orphan-root

```text
🚀 findGroupPages(…): Promise<GroupPageRead[]> [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-group-page-walk/use-group-page-walk.ts:36]
   ↳ Reads groups beneath each parent, opening `depth` facets, each facet's together.
  └─> readGroupBatch(…): Promise<GroupBatchRead> [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/group-pages-api.utilities.ts:74]
     ↳ Reads pages of group facets, with what each group counts, and of open groups' events, together.
    └─> readFacet(…): Promise<GroupPageRead> [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/group-pages-api.utilities.ts:38]
       ↳ Reads one page of the groups beneath a parent, with the period before when compared, and their counts.
      └─> toCalendarEventsInput(query: CalendarEventsInputQuery): CalendarEventsVariables [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/calendar-events-api.utilities.ts:123]
         ↳ Turns the strips' state into the `calendarEvents` variables, built as the shared bar builds them.
        └─> readColumnsAndMeasures(query: CalendarEventsInputQuery): { columns: string[]; measures: string[]; } [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/calendar-events-api.utilities.ts:253]
           ↳ Reads deduplicated event columns, and the metrics to measure, as selection names.
```

**54. `CalendarAllDay`** — depth ≥ 5 · orphan-root

```text
🚀 CalendarAllDay(properties: Readonly<CalendarAllDayProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/calendar-all-day.tsx:34]
   ↳ Renders the row of what runs through each whole day, beside its button.
  └─> useAllDay(): UseAllDayResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/hooks/use-all-day/use-all-day.ts:13]
     ↳ Names the all-day row's days and its week.
    └─> useWeekNumber(): UseWeekNumberResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-week-number/use-week-number.ts:16]
       ↳ Gives the week number function.
      └─> useCallback(…)(sunday: string): number [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-week-number/use-week-number.ts:25]
        └─> addCalendarDays(day: string, count: number): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities.ts:33]
           ↳ The calendar day a number of days after a `YYYY-MM-DD` one, or before it for a negative number.
```

**55. `CalendarAllWeek`** — depth ≥ 5 · orphan-root

```text
🚀 CalendarAllWeek(properties: Readonly<CalendarAllWeekProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/components/calendar-all-week/calendar-all-week.tsx:41]
   ↳ Renders the row of what runs through each whole week, beside its button; none when nothing does.
  └─> useAllDay(): UseAllDayResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/hooks/use-all-day/use-all-day.ts:13]
     ↳ Names the all-day row's days and its week.
    └─> useWeekNumber(): UseWeekNumberResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-week-number/use-week-number.ts:16]
       ↳ Gives the week number function.
      └─> useCallback(…)(sunday: string): number [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-week-number/use-week-number.ts:25]
        └─> addCalendarDays(day: string, count: number): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities.ts:33]
           ↳ The calendar day a number of days after a `YYYY-MM-DD` one, or before it for a negative number.
```

**56. `ChartBarTooltip`** — depth ≥ 5 · orphan-root

```text
🚀 ChartBarTooltip(properties: Readonly<ChartBarTooltipProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/chart-plot/components/chart-bar-tooltip/chart-bar-tooltip.tsx:29]
   ↳ Renders the hovered group's label and change, then its value and share, and the previous period's.
  └─> useCharts(): UseChartsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-charts/use-charts.ts:15]
     ↳ Builds each chart's bars, series, paint and notice, and cycles its metric sort.
    └─> useChartColors(): UseChartColorsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-charts/hooks/use-chart-colors/use-chart-colors.ts:14]
       ↳ Colors every metric group by id: an attribute's own color, else a shade near its parent's.
      └─> useColorDerive(): UseColorDeriveResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-color-derive/use-color-derive.ts:11]
         ↳ Derives a child's color from its parent's, spreading hue across siblings, and reads `#rrggbb` or oklch colors.
        └─> useCallback(…)(…): string [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-color-derive/use-color-derive.ts:17]
```

**57. `ChartPlot`** — depth ≥ 5 · orphan-root

```text
🚀 ChartPlot(properties: Readonly<ChartPlotProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/chart-plot/chart-plot.tsx:41]
   ↳ Renders a column for each group, with the previous period's beside it and a tooltip.
  └─> useCharts(): UseChartsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-charts/use-charts.ts:15]
     ↳ Builds each chart's bars, series, paint and notice, and cycles its metric sort.
    └─> useChartColors(): UseChartColorsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-charts/hooks/use-chart-colors/use-chart-colors.ts:14]
       ↳ Colors every metric group by id: an attribute's own color, else a shade near its parent's.
      └─> useColorDerive(): UseColorDeriveResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-color-derive/use-color-derive.ts:11]
         ↳ Derives a child's color from its parent's, spreading hue across siblings, and reads `#rrggbb` or oklch colors.
        └─> useCallback(…)(…): string [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-color-derive/use-color-derive.ts:17]
```

**58. `TotalsChange`** — depth ≥ 5 · orphan-root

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

**59. `TotalsGroupList`** — depth ≥ 5 · orphan-root

```text
🚀 TotalsGroupList(properties: Readonly<TotalsGroupListProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/components/event-database-totals/components/totals-group-list/totals-group-list.tsx:42]
   ↳ Renders groups as cards that open into their subgroups' cards.
  └─> useTotals(): UseTotalsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/hooks/use-totals/use-totals.ts:20]
     ↳ Pairs each total with its metric, and finds each group's value, color and share of the whole.
    └─> useMetricValues(): UseMetricValuesResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-values/use-metric-values.ts:22]
       ↳ Reads and writes metric values and changes: a value as text, and how it moved from the previous period.
      └─> useDurationSpan(): UseDurationSpanResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-duration-span/use-duration-span.ts:20]
         ↳ Writes a duration in minutes as its largest units, such as `8 years, 11 months` or `3 h 20 min`.
        └─> useCallback(…)(minutes: number, options?: Readonly<DurationSpanOptions> | undefined): string [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-duration-span/use-duration-span.ts:27]
```

**60. `EventDatabaseTotals`** — depth ≥ 5 · orphan-root

```text
🚀 EventDatabaseTotals(properties: Readonly<EventDatabaseTotalsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/components/event-database-totals/event-database-totals.tsx:42]
   ↳ Renders a metric's total, change and meter, holding a nested card per group's subtotal.
  └─> useTotals(): UseTotalsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/hooks/use-totals/use-totals.ts:20]
     ↳ Pairs each total with its metric, and finds each group's value, color and share of the whole.
    └─> useMetricValues(): UseMetricValuesResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-values/use-metric-values.ts:22]
       ↳ Reads and writes metric values and changes: a value as text, and how it moved from the previous period.
      └─> useDurationSpan(): UseDurationSpanResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-duration-span/use-duration-span.ts:20]
         ↳ Writes a duration in minutes as its largest units, such as `8 years, 11 months` or `3 h 20 min`.
        └─> useCallback(…)(minutes: number, options?: Readonly<DurationSpanOptions> | undefined): string [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-duration-span/use-duration-span.ts:27]
```

**61. `TableColumnHead`** — depth ≥ 5 · orphan-root

```text
🚀 TableColumnHead(properties: Readonly<TableColumnHeadProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-column-head/table-column-head.tsx:29]
   ↳ Renders what heads a column: its name, how it is sorted, and the menu that sorts, moves or removes it.
  └─> useTableColumnHeads(): UseTableColumnHeadsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-column-head/hooks/use-table-column-heads/use-table-column-heads.ts:23]
     ↳ Gives what a table's column heads read and write of its sorts, and the actions of each header's menu.
    └─> useSortColumns(): UseSortColumnsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-column-head/hooks/use-sort-columns/use-sort-columns.ts:20]
       ↳ Reads and writes the sorts a table's columns order by, and gives each column's sort actions.
      └─> useCallback(…)(…): SortingFacetInput[] | undefined [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-column-head/hooks/use-sort-columns/use-sort-columns.ts:53]
        └─> filter(…)(entry: SortingFacetInput): boolean [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-column-head/hooks/use-sort-columns/use-sort-columns.ts:61]
```

**62. `TimelinePeriodRow`** — depth ≥ 5 · orphan-root

```text
🚀 TimelinePeriodRow(properties: Readonly<TimelinePeriodRowProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/timeline-period-row/timeline-period-row.tsx:27]
   ↳ The month above a timeline's weeks, or the year and its halves above its quarters, in the Gantt's own header.
  └─> useTimelinePeriods(properties: Readonly<UseTimelinePeriodsProperties>): UseTimelinePeriodsResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/timeline-period-row/hooks/use-timeline-periods/use-timeline-periods.ts:16]
     ↳ Gives the months over a week's or month's days, or the year and its halves over the quarters.
    └─> useMemo(…)(): TimelinePeriod[][] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/timeline-period-row/hooks/use-timeline-periods/use-timeline-periods.ts:27]
      └─> split(…)(moment: Date): string [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/timeline-period-row/hooks/use-timeline-periods/use-timeline-periods.ts:64]
        └─> toMonth(moment: Date): string [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/timeline-period-row/hooks/use-timeline-periods/use-timeline-periods.ts:58]
```

**63. `toEventFile`** — depth 5 · orphan-root

```text
🚀 toEventFile(…): string [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-export-rows/hooks/use-events-export/hooks/use-event-files/use-event-files.ts:137]
   ↳ The events as they are, each in the format asked for.
  └─> toSpreadsheetFile(…): string [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-export-rows/hooks/use-events-export/hooks/use-event-files/use-event-files.ts:174]
     ↳ The events as CSV: a row each, and a column for each attribute.
    └─> map(…)(row: string[]): string [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-export-rows/hooks/use-events-export/hooks/use-event-files/use-event-files.ts:195]
      └─> map(…)(cell: string): string [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-export-rows/hooks/use-events-export/hooks/use-event-files/use-event-files.ts:195]
        └─> toCell(text: string): string [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-export-rows/hooks/use-events-export/hooks/use-event-files/use-event-files.ts:132]
           ↳ A spreadsheet's cell, quoted where its text would end it.
```

**64. `onPress`** — depth ≥ 5 · orphan-root

```text
🚀 onPress(): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-export-rows/use-export-rows.ts:107]
  └─> save(format: ExportFormat): Promise<void> [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-export-rows/use-export-rows.ts:56]
    └─> toEventFilterInput(filter: readonly QueryFilterRule[] | undefined): null | QueryFilterNode [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/calendar-events-api.utilities.ts:151]
       ↳ Writes the link's rules as the reads' filter, leaving out its days and unfinished rules; none answers `null`.
      └─> toQueryInput(state: QueryState, pageSizes?: readonly number[]): QueryInputShape [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:68]
         ↳ The query as the API takes it: no layout or display, the page named, and the slices copied as plain mutable lists.
        └─> listSortFacets(facets: readonly QuerySortFacet[], isScored: boolean): QuerySortFacet[] [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:44]
           ↳ The sort facets, less relevance while nothing is scored.
```

**65. `onPick`** — depth ≥ 5 · orphan-root

```text
🚀 onPick(slugs: readonly string[]): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-sky-rows/hooks/use-skyfield-display/use-skyfield-display.ts:79]
  └─> pickRows(…): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-sky-rows/hooks/use-skyfield-display/use-skyfield-display.ts:373]
     ↳ Turns the rows beneath a press: its figures together, else its one other row.
    └─> compactConstellationSelection(names: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-sky-rows/hooks/use-skyfield-display/use-skyfield-display.ts:317]
       ↳ Converts a selected constellation name list into the compact URL keyword or slug list.
      └─> map(…)(name: string): string [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-sky-rows/hooks/use-skyfield-display/use-skyfield-display.ts:337]
        └─> normalizeSlug(name: string): string [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-overrides/skyfield-geometry.utilities.ts:4]
           ↳ Normalizes a name or attribute to a lowercase ASCII underscore slug (`"Boötes"` → `"bootes"`).
```

**66. `LayoutsSkeleton`** — depth ≥ 5 · orphan-root

```text
🚀 LayoutsSkeleton(properties: Readonly<LayoutsSkeletonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts-skeleton/layouts-skeleton.tsx:43]
   ↳ Renders the shape of the layout the page opens on, shown while the events load, with the dates the link already names.
  └─> useSkeletonDays(options: Readonly<UseSkeletonDaysOptions>): UseSkeletonDaysResult [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-skeleton-days/use-skeleton-days.ts:23]
     ↳ Reads the days a layout opens on from the link alone, before any event is read.
    └─> useMemo(…)(…): { anchor: Date; scale: "day" | "month" | "week" | "year"; today: undefined; } | { anchor: Date; scale: "day" | "month" | "week" | "year"; today: string; } [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-skeleton-days/use-skeleton-days.ts:31]
      └─> readDateView(…): Readonly<{ day?: string; lastDay?: string; scale?: TimelineScale; }> [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout/date-rules.utilities.ts:12]
         ↳ What a shown layout takes of the link's days: the day it opens on, a range's last and scale.
        └─> framedDay([first, last]: readonly [string, string]): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities.ts:81]
           ↳ The day a range of dates is about: a whole month grid's month, else its first.
```

**67. `loader`** — depth 5 · orphan-root

```text
🚀 loader(…): void [projects/caelundas/caelundas-web/src/routes/index.tsx:71]
  └─> calendarPageOptions(…): ReadOptions<CalendarData> & { retry: false; retryOnMount: false; } [projects/caelundas/caelundas-web/src/components/calendar-page/calendar-page-query.utilities.ts:34]
     ↳ The page a link names, keyed by what its layout reads and the day it anchors on.
    └─> getCalendarReloadKey(search: Readonly<CalendarSearch>): string [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:151]
       ↳ The route reloads for what the layout it opens on reads of the search, not for a sky or strip change, or a look.
      └─> readCalendarSearch(search: Readonly<CalendarSearch>): CalendarSearch [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:181]
         ↳ The link's search less the backdrop's keys, so a sky change does not re-render the page.
        └─> filter(…)(…): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:185]
```

**68. `cutAtSeam`** — depth ≥ 4 · orphan-root

```text
🚀 cutAtSeam(…): SkyfieldSeamCut | undefined [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-blend/use-skyfield-blend.ts:65]
  └─> cutBetween(…): SkyfieldSeamCut | undefined [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-blend/use-skyfield-blend.ts:81]
     ↳ Where a line is cut if any map cuts it; the others cut it at the same part, leaving no gap.
    └─> findCut(…): SkyfieldSeamCut | undefined [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-blend/use-skyfield-blend.ts:138]
       ↳ The first cut a map makes in the line between a place and the next.
      └─> readPlace(places: Float64Array, index: number): ScreenPoint [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-blend/use-skyfield-blend.ts:307]
         ↳ The place at an index of interleaved ones.
```

**69. `easeMotion`** — depth ≥ 4 · orphan-root

```text
🚀 easeMotion(motion: SkyfieldMotionState, seconds: number): boolean [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/hooks/use-skyfield-easing/use-skyfield-easing.ts:54]
  └─> easeView(…): boolean [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/hooks/use-skyfield-easing/use-skyfield-easing.ts:179]
     ↳ Eases the camera and the sky one damped step, saying whether both have arrived.
    └─> advanceSidereal(motion: SkyfieldMotionState, alpha: number): boolean [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/hooks/use-skyfield-easing/use-skyfield-easing.ts:109]
       ↳ Advances sidereal rotation one damped step along the shortest arc and reports whether settled.
      └─> shortestAngleDelta(from: number, to: number): number [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/hooks/use-skyfield-easing/use-skyfield-easing.ts:244]
         ↳ Shortest signed angle difference from `from` to `to`, in (-180, 180].
```

**70. `select`** — depth ≥ 4 · orphan-root

```text
🚀 select(…): SkyfieldOptions [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-link/use-skyfield-link.ts:41]
  └─> toSkyfieldOptions(…): SkyfieldOptions [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-link/use-skyfield-link.ts:127]
     ↳ The link's settings but its opacities, which the page applies, so an opacity change leaves the sky as it is.
    └─> readDates(…): readonly [string, string] | undefined [projects/common/presentation/src/components/querying/query-link/query-rules.utilities.ts:111]
       ↳ The days a filter holds, a word standing for its period around the reader's day.
      └─> isRelativePeriod(value: string): value is RelativePeriod [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/date-picker.utilities.ts:10]
         ↳ Whether a value names a current period.
```

**71. `drainSkyfieldQueue`** — depth ≥ 4 · orphan-root

```text
🚀 drainSkyfieldQueue(…): Promise<void> [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-queue/use-skyfield-queue.ts:136]
  └─> drainQueue(…): Promise<void> [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-queue/use-skyfield-queue.ts:152]
     ↳ Drains queued skyfield queries one at a time, discarding any response from a superseded generation.
    └─> isSettledRequest(…): boolean [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-queue/use-skyfield-queue.ts:309]
       ↳ Whether a queued request is superseded, or its keyframe arrived while it waited.
      └─> some(…)(frame: SkyfieldPlaybackKeyframe): boolean [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-queue/use-skyfield-queue.ts:317]
```

**72. `recordBodyEvents`** — depth 4 · orphan-root

```text
🚀 recordBodyEvents(…): void [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-almanac/hooks/use-skyfield-almanac-records/use-skyfield-almanac-records.ts:168]
   ↳ Records planetary motion, synodic, and dignity overlays for one event.
  └─> toBodyEvents(…): Pick<SkyfieldBodyEventDetail, "kind" | "slug">[] [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-almanac/hooks/use-skyfield-almanac-records/use-skyfield-almanac-records.ts:338]
     ↳ The motion, synodic phase and dignity an event gives its bodies.
    └─> flatMap(…)(…): { kind: "dignity" | "motion" | "synodic"; slug: string; }[] [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-almanac/hooks/use-skyfield-almanac-records/use-skyfield-almanac-records.ts:352]
      └─> map(…)(…): { kind: "dignity" | "motion" | "synodic"; slug: string; } [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-almanac/hooks/use-skyfield-almanac-records/use-skyfield-almanac-records.ts:355]
```

**73. `anonymous`** — depth ≥ 4 · orphan-root

```text
🚀 anonymous(…): { aspects: SkyfieldAlmanacAspect[]; bodies: string[]; bodyEvents: Map<string, SkyfieldBodyEventDetail[]>; eclipses: SkyfieldAlmanacEclipse[]; signs: string[]; wheel: string[]; } [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-almanac/use-skyfield-almanac.ts:82]
  └─> initializeScanState(filter?: readonly QueryFilterRule[]): SkyfieldAlmanacScanState [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-almanac/use-skyfield-almanac.ts:158]
     ↳ Collects filter hints, creates the mutable scan state, and seeds reference layers.
    └─> listPortionSlugs(included: readonly string[], excluded: readonly string[]): string[] [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-almanac/use-skyfield-almanac.ts:207]
       ↳ The decans and halves a filter names and does not rule out, as the sky's `signs` spells them.
      └─> map(…)(key: string): string [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-almanac/use-skyfield-almanac.ts:217]
```

**74. `queryFn`** — depth 4 · orphan-root

```text
🚀 queryFn(…): Promise<AttributeAnswer> [projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:50]
  └─> toValuedAttributes(rows: readonly AttributeFieldsFragment[]): ValuedAttribute[] [projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:200]
     ↳ Folds the answer's flat rows into each attribute with its values, then each date's groups.
    └─> toAttributeValue(row: AttributeFieldsFragment, isGroupable: boolean): AttributeValue [projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:243]
       ↳ A row in the shape menus read a value in: its attribute groups by it.
      └─> toSharedFields(row: AttributeFieldsFragment): Omit<AttributeValue, "count"> [projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:319]
         ↳ What a field and a value alike take from their row.
```

**75. `queryFn`** — depth 4 · orphan-root

```text
🚀 queryFn(…): Promise<CalendarEventRecord[]> [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/calendar-events.utilities.ts:126]
  └─> readEveryEvent(…): Promise<CalendarEventRecord[]> [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/calendar-events.utilities.ts:30]
     ↳ Reads every page of a query's events, flat, those after the first side by side; rejects, reading no more, once the…
    └─> readCalendarEvents(…): Promise<CalendarEventsRead[]> [projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:153]
       ↳ Reads each `calendarEvents` call through the client, together.
      └─> readShared(…): Promise<TData> [projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:169]
         ↳ Fetches through the client; an abort leaves the query, whose fetch stops when nothing else waits.
```

**76. `queryFn`** — depth 4 · orphan-root

```text
🚀 queryFn(…): Promise<SkyfieldOverlays> [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-request-input/hooks/use-skyfield-overlays/use-skyfield-overlays.ts:60]
  └─> toEventFilterInput(filter: readonly QueryFilterRule[] | undefined): null | QueryFilterNode [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/calendar-events-api.utilities.ts:151]
     ↳ Writes the link's rules as the reads' filter, leaving out its days and unfinished rules; none answers `null`.
    └─> toQueryInput(state: QueryState, pageSizes?: readonly number[]): QueryInputShape [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:68]
       ↳ The query as the API takes it: no layout or display, the page named, and the slices copied as plain mutable lists.
      └─> listSortFacets(facets: readonly QuerySortFacet[], isScored: boolean): QuerySortFacet[] [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:44]
         ↳ The sort facets, less relevance while nothing is scored.
```

**77. `snapLinkDays`** — depth 4 · orphan-root

```text
🚀 snapLinkDays(layout: LayoutName, days: LinkDays): LinkDays [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:166]
   ↳ A link's days as a layout draws them: a word kept where it draws that period.
  └─> snapDates(…): readonly [string, string] [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:146]
     ↳ The dates a layout shows of a range: a calendar's period, else the range itself, the table's, Charts' and Totals' at…
    └─> periodDates(…): readonly [string, string] [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:114]
       ↳ The days a layout shows by default around a day: its period, else the month.
      └─> getGridDays(anchor: Date): DateSpan [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:99]
         ↳ The weeks a month's grid draws, from UTC midnight to UTC midnight.
```

**78. `AttributeLead`** — depth 4 · orphan-root

```text
🚀 AttributeLead(properties: Readonly<AttributeLeadProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/attribute-lead/attribute-lead.tsx:32]
   ↳ Renders the symbol that leads a name: its glyph or emoji by the calendar's setting, else its icon, else the generic…
  └─> useAttributeLead(icon: string | undefined, label: string, id?: string): UseAttributeLeadResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/attribute-lead/hooks/use-attribute-lead/use-attribute-lead.ts:18]
     ↳ Gives what leads a name: its symbol, else the icon its name implies, else its icon, else the generic attribute icon.
    └─> useAttributeGlyph(label: string, id?: string): UseAttributeGlyphResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/attribute-lead/hooks/use-attribute-lead/hooks/use-attribute-glyph/use-attribute-glyph.ts:20]
       ↳ Gives the symbol of an attribute by its id, which tells same-named attributes apart, else by its label.
      └─> findByNames(…): string | undefined [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/attribute-lead/hooks/use-attribute-lead/hooks/use-attribute-glyph/use-attribute-glyph.ts:50]
         ↳ What a map holds for the last two names of a path, else of its last, or of the body for "Sun Focal".
```

**79. `AttributePills`** — depth ≥ 4 · orphan-root

```text
🚀 AttributePills(properties: Readonly<AttributePillsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/attribute-pills/attribute-pills.tsx:24]
   ↳ Draws each attribute as a pill tinted in its field's color.
  └─> usePill(): UsePillResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-pill/use-pill.ts:20]
     ↳ Gives the properties that set a pill to draw a group or an attribute.
    └─> useNameTint(): UseNameTintResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-name-tint/use-name-tint.ts:13]
       ↳ Gives a colored event's name tint, as the calendar's pills draw it.
      └─> useCallback(…)(color: null | string, percent?: number): CSSProperties | undefined [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-name-tint/use-name-tint.ts:18]
```

**80. `EventCard`** — depth ≥ 4 · orphan-root

```text
🚀 EventCard(properties: Readonly<EventCardProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/event-card/event-card.tsx:26]
   ↳ Renders an event's hover card: its symbols, English name, when it is, and attributes as pills, laid out by the card it…
  └─> useEventFormat(): UseEventFormatResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/use-event-format.ts:21]
     ↳ Writes event times, spans and durations, and the full description screen readers get.
    └─> useEventStamps(): UseEventStampsResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:15]
       ↳ Gives the writers of an instant in a zone: its year, its time of day, and its day and time.
      └─> useCallback(…)(date: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:24]
```

**81. `anonymous`** — depth ≥ 4 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-group/use-event-query-group.ts:48]
  └─> onGroupingChange(…)(held: { facets: readonly string[]; }): { facets: readonly string[]; } [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-group/use-event-query-group.ts:49]
    └─> moveToEnd({ facets }: FacetsGrouping, id: string): FacetsGrouping [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-group/use-event-query-group.ts:117]
       ↳ The grouping with a facet made the innermost.
      └─> filter(…)(held: string): boolean [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-group/use-event-query-group.ts:118]
```

**82. `EventMenuSubmenu`** — depth ≥ 4 · orphan-root

```text
🚀 EventMenuSubmenu(properties: Readonly<EventMenuSubmenuProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/components/event-menu-submenu/event-menu-submenu.tsx:37]
   ↳ Renders one submenu of the event menu, its attributes then its timings; with nothing to offer it renders nothing.
  └─> useEventMenuSubmenu(): UseEventMenuSubmenuResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/components/event-menu-submenu/hooks/use-event-menu-submenu/use-event-menu-submenu.ts:18]
     ↳ Gives the event submenu's fields and values, attribute change diffing, and timing item renderer.
    └─> useEventAttributeChanges(): UseEventAttributeChangesResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/components/event-menu-submenu/hooks/use-event-attribute-changes/use-event-attribute-changes.ts:11]
       ↳ Gives the diff of an attribute picker's selection against an event menu's rows.
      └─> useCallback(…)(…): { checked: boolean; id: string; }[] [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/components/event-menu-submenu/hooks/use-event-attribute-changes/use-event-attribute-changes.ts:18]
```

**83. `LayoutDatabaseTableSkeleton`** — depth 4 · orphan-root

```text
🚀 LayoutDatabaseTableSkeleton(properties: Readonly<LayoutDatabaseTableSkeletonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-database-table-skeleton/layout-database-table-skeleton.tsx:29]
   ↳ Draws column heads, then group rows with count pills and event rows with name and time pills.
  └─> useListKeys(prefix: string, count: number): UseListKeysResult [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:10]
     ↳ Names the items of a list that never reorders, so each can be a key.
    └─> useMemo(…)(): string[] [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:15]
      └─> from(…)(_: unknown, index: number): string [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:16]
```

**84. `SkeletonChartCard`** — depth 4 · orphan-root

```text
🚀 SkeletonChartCard(properties: Readonly<SkeletonChartCardProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-skeleton/components/skeleton-chart-card/skeleton-chart-card.tsx:24]
   ↳ Draws a chart: its icon, name and sort button, a note, and a plot of ruled columns of varied height with axis labels.
  └─> useListKeys(prefix: string, count: number): UseListKeysResult [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:10]
     ↳ Names the items of a list that never reorders, so each can be a key.
    └─> useMemo(…)(): string[] [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:15]
      └─> from(…)(_: unknown, index: number): string [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:16]
```

**85. `SkeletonTotalCard`** — depth 4 · orphan-root

```text
🚀 SkeletonTotalCard(properties: Readonly<SkeletonTotalCardProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-skeleton/components/skeleton-total-card/skeleton-total-card.tsx:23]
   ↳ Draws a Totals card: its icon and name, a large value, a note, and a bordered subtotal for each group with a share bar.
  └─> useListKeys(prefix: string, count: number): UseListKeysResult [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:10]
     ↳ Names the items of a list that never reorders, so each can be a key.
    └─> useMemo(…)(): string[] [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:15]
      └─> from(…)(_: unknown, index: number): string [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:16]
```

**86. `LayoutSkeleton`** — depth 4 · orphan-root

```text
🚀 LayoutSkeleton(properties: Readonly<LayoutSkeletonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-skeleton/layout-skeleton.tsx:35]
   ↳ Renders the grid of blocks a metric layout shows while it loads: the Charts' chart cards or the Totals' cards.
  └─> useListKeys(prefix: string, count: number): UseListKeysResult [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:10]
     ↳ Names the items of a list that never reorders, so each can be a key.
    └─> useMemo(…)(): string[] [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:15]
      └─> from(…)(_: unknown, index: number): string [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:16]
```

**87. `SkeletonPills`** — depth 4 · orphan-root

```text
🚀 SkeletonPills(properties: Readonly<SkeletonPillsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-pills/skeleton-pills.tsx:26]
   ↳ Draws the pills a loaded calendar shows for unread groups, silent as what holds them says it is busy.
  └─> useListKeys(prefix: string, count: number): UseListKeysResult [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:10]
     ↳ Names the items of a list that never reorders, so each can be a key.
    └─> useMemo(…)(): string[] [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:15]
      └─> from(…)(_: unknown, index: number): string [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:16]
```

**88. `LayoutCalendarSkeleton`** — depth ≥ 4 · orphan-root

```text
🚀 LayoutCalendarSkeleton(properties: Readonly<LayoutCalendarSkeletonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-body/components/layout-calendar-skeleton/layout-calendar-skeleton.tsx:33]
   ↳ Draws the month's bar, then each week's over its days, all named, with pills for the groups to come.
  └─> useWeekNumber(): UseWeekNumberResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-week-number/use-week-number.ts:16]
     ↳ Gives the week number function.
    └─> useCallback(…)(sunday: string): number [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-week-number/use-week-number.ts:25]
      └─> addCalendarDays(day: string, count: number): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities.ts:33]
         ↳ The calendar day a number of days after a `YYYY-MM-DD` one, or before it for a negative number.
```

**89. `LayoutDatabaseCardsSkeleton`** — depth 4 · orphan-root

```text
🚀 LayoutDatabaseCardsSkeleton(properties: Readonly<LayoutDatabaseCardsSkeletonProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-body/components/layout-database-cards-skeleton/layout-database-cards-skeleton.tsx:24]
   ↳ Draws closed group cards, in a column or a grid.
  └─> useListKeys(prefix: string, count: number): UseListKeysResult [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:10]
     ↳ Names the items of a list that never reorders, so each can be a key.
    └─> useMemo(…)(): string[] [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:15]
      └─> from(…)(_: unknown, index: number): string [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:16]
```

**90. `SkeletonHours`** — depth 4 · orphan-root

```text
🚀 SkeletonHours(properties: Readonly<SkeletonHoursProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-body/components/skeleton-columns/components/skeleton-hours/skeleton-hours.tsx:28]
   ↳ Rules each day's hours beside their labels, with events to come down them.
  └─> map(…)(day: string, column: number): JSX.Element [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-body/components/skeleton-columns/components/skeleton-hours/skeleton-hours.tsx:78]
    └─> map(…)(…): JSX.Element [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-body/components/skeleton-columns/components/skeleton-hours/skeleton-hours.tsx:84]
      └─> map(…)(slot: SkeletonSlot): JSX.Element [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-body/components/skeleton-columns/components/skeleton-hours/skeleton-hours.tsx:92]
```

**91. `RangeNavigation`** — depth ≥ 4 · orphan-root

```text
🚀 RangeNavigation(properties: Readonly<RangeNavigationProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-loading/components/range-navigation/range-navigation.tsx:20]
   ↳ Reports how a range of days moves to the toolbar while no layout lists it, and draws nothing visible.
  └─> useRangeNavigation(options: Readonly<UseRangeNavigationOptions>): UseRangeNavigationResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:19]
     ↳ Tells the toolbar how to step by the days the layout lists, each time they change.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:34]
       ↳ Writes zoned midnights, tells a whole month, and frames the dates a layout shows.
      └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:39]
```

**92. `schedulePreview`** — depth ≥ 4 · orphan-root

```text
🚀 schedulePreview(…): void [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-gesture-preview/use-skyfield-gesture-preview.ts:81]
  └─> startPreview(…): void [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-gesture-preview/use-skyfield-gesture-preview.ts:187]
     ↳ Publishes a 60fps live camera preview and schedules a debounced URL commit; an ellipse an upright drag leaves as it was…
    └─> gestureStart(…): SkyfieldViewPosition [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-gesture-preview/use-skyfield-gesture-preview.ts:125]
       ↳ Where a gesture moves from: an unwritten pan, else the pose on screen.
      └─> hasPendingPan(state: Readonly<SkyfieldExplorerState>): boolean [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-gesture-preview/use-skyfield-gesture-preview.ts:152]
         ↳ Whether a pan is previewed and not yet written.
```

**93. `EventCalendarList`** — depth ≥ 4 · orphan-root

```text
🚀 EventCalendarList(properties: Readonly<EventCalendarListProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-calendar/components/event-calendar-list/event-calendar-list.tsx:29]
   ↳ Draws an event as a row of its time, its pill and the hover card, under a right click menu.
  └─> useEventFormat(): UseEventFormatResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/use-event-format.ts:21]
     ↳ Writes event times, spans and durations, and the full description screen readers get.
    └─> useEventStamps(): UseEventStampsResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:15]
       ↳ Gives the writers of an instant in a zone: its year, its time of day, and its day and time.
      └─> useCallback(…)(date: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:24]
```

**94. `isCounted`** — depth 4 · orphan-root

```text
🚀 isCounted(…): boolean [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-grid-views/use-grid-views.ts:75]
   ↳ Whether the groups read counted every span wanted: another layout's tree may still be on screen.
  └─> every(…)(span: EventSpan): boolean [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-grid-views/use-grid-views.ts:79]
    └─> findSpanIndex(…): number [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-grid-views/use-grid-views.ts:63]
       ↳ Where a span is among those counted, or -1.
      └─> findIndex(…)(span: EventSpan): boolean [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-grid-views/use-grid-views.ts:68]
```

**95. `countOf`** — depth 4 · orphan-root

```text
🚀 countOf(group: LoadedGroup): number [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-grid-views/use-grid-views.ts:124]
  └─> countSpan(…): number [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-grid-views/use-grid-views.ts:52]
     ↳ How many events of a group run through a span, none when the API was not asked for it.
    └─> findSpanIndex(…): number [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-grid-views/use-grid-views.ts:63]
       ↳ Where a span is among those counted, or -1.
      └─> findIndex(…)(span: EventSpan): boolean [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-grid-views/use-grid-views.ts:68]
```

**96. `countOf`** — depth 4 · orphan-root

```text
🚀 countOf(group: LoadedGroup): number [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-grid-views/use-grid-views.ts:144]
  └─> countSpan(…): number [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-grid-views/use-grid-views.ts:52]
     ↳ How many events of a group run through a span, none when the API was not asked for it.
    └─> findSpanIndex(…): number [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-grid-views/use-grid-views.ts:63]
       ↳ Where a span is among those counted, or -1.
      └─> findIndex(…)(span: EventSpan): boolean [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-grid-views/use-grid-views.ts:68]
```

**97. `LayoutGroupPlaceholder`** — depth 4 · orphan-root

```text
🚀 LayoutGroupPlaceholder(properties: Readonly<LayoutGroupPlaceholderProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-group-placeholder/layout-group-placeholder.tsx:28]
   ↳ Draws `count` skeletons of a shape while a group's contents load, announced as a loading status.
  └─> useListKeys(prefix: string, count: number): UseListKeysResult [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:10]
     ↳ Names the items of a list that never reorders, so each can be a key.
    └─> useMemo(…)(): string[] [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:15]
      └─> from(…)(_: unknown, index: number): string [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:16]
```

**98. `EventGroupCalendarCard`** — depth ≥ 4 · orphan-root

```text
🚀 EventGroupCalendarCard(properties: Readonly<EventGroupCalendarCardProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-open-groups/components/event-group-calendar-card/event-group-calendar-card.tsx:36]
   ↳ Draws a group as its pill; open, the pill heads a card of what it holds.
  └─> useOpenGroups(): UseOpenGroupsResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-open-groups/use-open-groups.ts:16]
     ↳ Decides which group cards start open, how a card is classed and tinted, and how opening toggles.
    └─> useNameTint(): UseNameTintResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-name-tint/use-name-tint.ts:13]
       ↳ Gives a colored event's name tint, as the calendar's pills draw it.
      └─> useCallback(…)(color: null | string, percent?: number): CSSProperties | undefined [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-name-tint/use-name-tint.ts:18]
```

**99. `map(…)`** — depth 4 · orphan-root

```text
🚀 map(…)(…): { children: QueryCatalogOption[]; defaultOpen: true; folder: true; icon: FunctionComponentElement<Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>> | ReactNode; name: string; note: string; slug: "calendar" | ... 2 more ... | "timeline"; } [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/hooks/use-calendar-catalog/calendar-layouts.constants.ts:183]
  └─> toBranchOptions(row: (typeof LAYOUT_MENU)[number]): QueryCatalogOption[] [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/hooks/use-calendar-catalog/calendar-layouts.constants.ts:169]
     ↳ The rows beneath a branch of the Layout menu.
    └─> map(…)(scale: "day" | "month" | "week" | "year"): QueryCatalogOption [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/hooks/use-calendar-catalog/calendar-layouts.constants.ts:172]
      └─> toScaleOption(scale: (typeof TIMELINE_SCALES)[number]): QueryCatalogOption [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/hooks/use-calendar-catalog/calendar-layouts.constants.ts:139]
         ↳ A timeline scale as a row of the Layout menu.
```

**100. `CalendarDayHeading`** — depth ≥ 4 · orphan-root

```text
🚀 CalendarDayHeading(properties: Readonly<CalendarDayHeadingProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/components/calendar-day-heading/calendar-day-heading.tsx:25]
   ↳ Heads a day of the hour grid with the button that opens and closes its all-day column.
  └─> usePlaceOpening(drawn: readonly DrawnPlace[]): UsePlaceOpeningResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-place-opening/use-place-opening.ts:17]
     ↳ Tells whether every group a button heads is open, and opens or closes them all.
    └─> areGroupsOpen(…): boolean [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-place-opening/use-place-opening.ts:56]
       ↳ Whether every group is open in a place, and every subgroup in it, so a click on one partly open opens the rest.
      └─> isOpenAt(open: ReadonlySet<string>, place: string, groupId: string): boolean [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities.ts:25]
         ↳ Whether a group is open in a place: by its own choice there, else its facet's, else the whole place's, else…
```

**101. `CalendarGroupHeading`** — depth ≥ 4 · orphan-root

```text
🚀 CalendarGroupHeading(properties: Readonly<CalendarGroupHeadingProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/components/calendar-grid-headings/components/calendar-group-heading/calendar-group-heading.tsx:22]
   ↳ Heads a group's columns with its name and count, which stay on screen as the columns scroll beneath.
  └─> usePill(): UsePillResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-pill/use-pill.ts:20]
     ↳ Gives the properties that set a pill to draw a group or an attribute.
    └─> useNameTint(): UseNameTintResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-name-tint/use-name-tint.ts:13]
       ↳ Gives a colored event's name tint, as the calendar's pills draw it.
      └─> useCallback(…)(color: null | string, percent?: number): CSSProperties | undefined [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-name-tint/use-name-tint.ts:18]
```

**102. `readGroupKeys`** — depth ≥ 4 · orphan-root

```text
🚀 readGroupKeys(…): string[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/hooks/use-event-group-keys/use-event-group-keys.ts:160]
   ↳ Computes an event's group keys at a single normalized grouping facet.
  └─> readSingleAttributeKey(…): string[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/hooks/use-event-group-keys/use-event-group-keys.ts:175]
     ↳ Resolves a single attribute entry: a field's values, else the value itself.
    └─> readChildrenKeys(…): string[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/hooks/use-event-group-keys/use-event-group-keys.ts:136]
       ↳ The values of a field that an event carries, in rank order.
      └─> closeEventAttributes(event: CalendarEventRecord, attributes: AttributeIndex): Set<string> [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/hooks/use-event-group-keys/use-event-group-keys.ts:39]
         ↳ Every attribute key an event carries, and the field of each value.
```

**103. `TableAttributeCell`** — depth ≥ 4 · orphan-root

```text
🚀 TableAttributeCell(properties: Readonly<TableAttributeCellProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/event-database/components/table-attribute-cell/table-attribute-cell.tsx:23]
   ↳ Renders the values an event has of a field, each as an opaque pill of its icon or symbol and its name.
  └─> useTable(): UseTableResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table/use-table.ts:19]
     ↳ Resolves the table's columns, and writes each event's cell text, time and day listing.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:34]
       ↳ Writes zoned midnights, tells a whole month, and frames the dates a layout shows.
      └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:39]
```

**104. `EventDatabase`** — depth ≥ 4 · orphan-root

```text
🚀 EventDatabase(properties: Readonly<EventDatabaseProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/event-database/event-database.tsx:28]
   ↳ Renders what a column shows of an event, in a cell of its row.
  └─> useTable(): UseTableResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table/use-table.ts:19]
     ↳ Resolves the table's columns, and writes each event's cell text, time and day listing.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:34]
       ↳ Writes zoned midnights, tells a whole month, and frames the dates a layout shows.
      └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:39]
```

**105. `EventGroupDatabase`** — depth ≥ 4 · orphan-root

```text
🚀 EventGroupDatabase(properties: Readonly<EventGroupDatabaseProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/event-group-database/event-group-database.tsx:37]
   ↳ Renders what a column shows of a group, in a cell of its row.
  └─> useTableGroupRow(): UseTableGroupRowResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table-group-row/use-table-group-row.ts:20]
     ↳ Gives each group row its color and its name's tint.
    └─> useColorDerive(): UseColorDeriveResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-color-derive/use-color-derive.ts:11]
       ↳ Derives a child's color from its parent's, spreading hue across siblings, and reads `#rrggbb` or oklch colors.
      └─> useCallback(…)(…): string [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-color-derive/use-color-derive.ts:17]
```

**106. `TableHeaderCell`** — depth ≥ 4 · orphan-root

```text
🚀 TableHeaderCell(properties: Readonly<TableHeaderCellProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-column-head/components/table-header-cell/table-header-cell.tsx:43]
   ↳ Renders a column's name as a pill with its sort arrow and a menu to sort, move, or deselect it.
  └─> useTable(): UseTableResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table/use-table.ts:19]
     ↳ Resolves the table's columns, and writes each event's cell text, time and day listing.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:34]
       ↳ Writes zoned midnights, tells a whole month, and frames the dates a layout shows.
      └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:39]
```

**107. `DatabaseGroupCard`** — depth ≥ 4 · orphan-root

```text
🚀 DatabaseGroupCard(properties: Readonly<DatabaseGroupCardProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-cards/components/database-card-nodes/components/database-group-card/database-group-card.tsx:30]
   ↳ Renders a group as a card tinted by its color, which opens on what it holds.
  └─> useTableGroupRow(): UseTableGroupRowResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table-group-row/use-table-group-row.ts:20]
     ↳ Gives each group row its color and its name's tint.
    └─> useColorDerive(): UseColorDeriveResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-color-derive/use-color-derive.ts:11]
       ↳ Derives a child's color from its parent's, spreading hue across siblings, and reads `#rrggbb` or oklch colors.
      └─> useCallback(…)(…): string [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-color-derive/use-color-derive.ts:17]
```

**108. `EventDatabaseCard`** — depth ≥ 4 · orphan-root

```text
🚀 EventDatabaseCard(properties: Readonly<EventDatabaseCardProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-cards/components/database-card-nodes/components/event-database-card/event-database-card.tsx:27]
   ↳ Renders an event as a card: its name, then each other column picked that it has a value for, by its label.
  └─> useTable(): UseTableResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table/use-table.ts:19]
     ↳ Resolves the table's columns, and writes each event's cell text, time and day listing.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:34]
       ↳ Writes zoned midnights, tells a whole month, and frames the dates a layout shows.
      └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:39]
```

**109. `TimelineDateMenu`** — depth ≥ 4 · orphan-root

```text
🚀 TimelineDateMenu(properties: Readonly<TimelineDateMenuProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/timeline-date-menu/timeline-date-menu.tsx:30]
   ↳ A right-click menu on the dates above the timeline alone, showing the day clicked at another scale.
  └─> useAxisDay(timeZone: string): UseAxisDayResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/timeline-date-menu/hooks/use-axis-day/use-axis-day.ts:14]
     ↳ Gives the day under a press on the timeline's dates, which the Gantt draws with no slot of the app's.
    └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:34]
       ↳ Writes zoned midnights, tells a whole month, and frames the dates a layout shows.
      └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:39]
```

**110. `EventGroupTimeline`** — depth ≥ 4 · orphan-root

```text
🚀 EventGroupTimeline(properties: Readonly<EventGroupTimelineProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/event-group-timeline/event-group-timeline.tsx:46]
   ↳ Renders a timeline row's name, led by its own symbol and tinted with its group's color; a lane with no name stays blank.
  └─> useEventGroupTimeline(): UseEventGroupTimelineResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/event-group-timeline/hooks/use-event-group-timeline/use-event-group-timeline.ts:15]
     ↳ Draws a group row's caret and its name pill's class and tint.
    └─> useNameTint(): UseNameTintResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-name-tint/use-name-tint.ts:13]
       ↳ Gives a colored event's name tint, as the calendar's pills draw it.
      └─> useCallback(…)(color: null | string, percent?: number): CSSProperties | undefined [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-name-tint/use-name-tint.ts:18]
```

**111. `EventRow`** — depth ≥ 4 · orphan-root

```text
🚀 EventRow(properties: Readonly<EventRowProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/event-row-list/components/event-row/event-row.tsx:34]
   ↳ Renders one event as a list row: time, color, symbols, name, then its duration and attributes as pills.
  └─> useEventFormat(): UseEventFormatResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/use-event-format.ts:21]
     ↳ Writes event times, spans and durations, and the full description screen readers get.
    └─> useEventStamps(): UseEventStampsResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:15]
       ↳ Gives the writers of an instant in a zone: its year, its time of day, and its day and time.
      └─> useCallback(…)(date: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:24]
```

**112. `VirtualList`** — depth ≥ 4 · orphan-root

```text
🚀 VirtualList<Row>(properties: Readonly<VirtualListProperties<Row>>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/event-row-list/components/virtual-list/virtual-list.tsx:44]
   ↳ Renders a vertical list drawing only the rows in view plus a few on each side, with a spacer keeping the scrollbar true.
  └─> useViewportSize(viewport: HTMLElement | null): UseViewportSizeResult [projects/caelundas/caelundas-web/src/components/layouts/components/event-row-list/components/virtual-list/hooks/use-viewport-size/use-viewport-size.ts:15]
     ↳ Gives the size of an element, as often as it changes; a phone's screen of rows until it is measured.
    └─> useEffect(…)(): () => void [projects/caelundas/caelundas-web/src/components/layouts/components/event-row-list/components/virtual-list/hooks/use-viewport-size/use-viewport-size.ts:29]
      └─> anonymous(entries: ResizeObserverEntry[]): void [projects/caelundas/caelundas-web/src/components/layouts/components/event-row-list/components/virtual-list/hooks/use-viewport-size/use-viewport-size.ts:30]
```

**113. `setSummaryTime`** — depth ≥ 4 · orphan-root

```text
🚀 setSummaryTime(time: string | null): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notification-choice/use-notification-choice.ts:70]
  └─> change(next: NotificationChoice): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notification-choice/use-notification-choice.ts:49]
    └─> stop(kept: NotificationChoice): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notification-choice/use-notification-choice.ts:45]
      └─> end(): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notification-choice/use-notification-choice.ts:41]
```

**114. `toggleMoment`** — depth ≥ 4 · orphan-root

```text
🚀 toggleMoment(moment: NotificationMoment): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notification-choice/use-notification-choice.ts:86]
  └─> change(next: NotificationChoice): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notification-choice/use-notification-choice.ts:49]
    └─> stop(kept: NotificationChoice): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notification-choice/use-notification-choice.ts:45]
      └─> end(): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notification-choice/use-notification-choice.ts:41]
```

**115. `isCurrent`** — depth 4 · orphan-root

```text
🚀 isCurrent(subscription: NotificationSubscriptionFieldsFragment): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notification-query/use-notification-query.ts:35]
  └─> readLinkFiltering(link: string): QueryInputShape["filtering"] [projects/common/presentation/src/components/querying/query-link/components/query-language/query-language.utilities.ts:11]
     ↳ The filter a query string holds, less a current period's days; nothing when it has none besides days, or cannot be read.
    └─> toQueryInput(state: QueryState, pageSizes?: readonly number[]): QueryInputShape [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:68]
       ↳ The query as the API takes it: no layout or display, the page named, and the slices copied as plain mutable lists.
      └─> listSortFacets(facets: readonly QuerySortFacet[], isScored: boolean): QuerySortFacet[] [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:44]
         ↳ The sort facets, less relevance while nothing is scored.
```

**116. `EventQueryProvider`** — depth 4 · orphan-root

```text
🚀 EventQueryProvider(properties: Readonly<EventQueryProviderProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/components/event-query-provider/event-query-provider.tsx:43]
   ↳ Resolves the active grouping and provides the shared event query context.
  └─> useGroupQuery(…): UseGroupQueryResult [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-group-query/use-group-query.ts:18]
     ↳ Reads the link's grouping, its roots written out as the layout offers them.
    └─> expandGrouping(…): { facets: string[]; } | undefined [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/attribute-index.utilities.ts:50]
       ↳ The grouping with each root written out as its attributes; none where nothing is left.
      └─> expandFacets(…): string[] [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/attribute-index.utilities.ts:9]
         ↳ A grouping's facets or a sort's fields as the APIs count them: a root as its attributes, disabled too, each once.
```

**117. `handleFilterChange`** — depth ≥ 4 · orphan-root

```text
🚀 handleFilterChange(rules: QueryFilterRule[]): void [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-index-calendar/use-index-calendar.ts:79]
  └─> toFilterEdit(…): Readonly<{ dates: null | readonly [string, string]; rules: QueryFilterRule[]; }> [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-index-calendar/use-index-calendar.ts:174]
     ↳ A link's rules apart from its days, and the days, for the strips' writer.
    └─> readDates(…): readonly [string, string] | undefined [projects/common/presentation/src/components/querying/query-link/query-rules.utilities.ts:111]
       ↳ The days a filter holds, a word standing for its period around the reader's day.
      └─> isRelativePeriod(value: string): value is RelativePeriod [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/date-picker.utilities.ts:10]
         ↳ Whether a value names a current period.
```

**118. `SkeletonToolbar`** — depth 4 · orphan-root

```text
🚀 SkeletonToolbar(properties: Readonly<SkeletonToolbarProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-toolbar/skeleton-toolbar.tsx:25]
   ↳ Draws the toolbar's valuedAttributes, wrapped into the rows its width and layout give it, none on a phone.
  └─> useListKeys(prefix: string, count: number): UseListKeysResult [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:10]
     ↳ Names the items of a list that never reorders, so each can be a key.
    └─> useMemo(…)(): string[] [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:15]
      └─> from(…)(_: unknown, index: number): string [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:16]
```

**119. `IndexError`** — depth 3 · declared

```text
🚀 IndexError(properties: Readonly<Pick<ErrorComponentProps, "error" | "reset">>): ReactNode [projects/caelundas/caelundas-web/src/routes/index.tsx:88]
   ↳ Renders a link that cannot be read, else a failed load with a retry.
  └─> useLinkError(error: unknown): UseLinkErrorResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/layout-error/hooks/use-link-error/use-link-error.ts:10]
     ↳ Reads where a failed load's link is wrong.
    └─> describeLinkError(error: unknown): string | undefined [projects/caelundas/caelundas-web/src/components/calendar-page/components/layout-error/hooks/use-link-error/use-link-error.ts:27]
       ↳ Where a link is wrong and why; nothing for another failure.
```

**120. `computeShapesReach`** — depth 3 · orphan-root

```text
🚀 computeShapesReach(radius: number, events: readonly SkyfieldBodyEventDetail[]): number [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-bodies/hooks/use-skyfield-rings/use-skyfield-rings.ts:48]
   ↳ How far right of a body its outline and other shapes reach.
  └─> resolveSkyfieldOutline(events: readonly SkyfieldBodyEventDetail[]): SkyfieldBodyOutline [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-bodies/hooks/use-skyfield-rings/use-skyfield-rings.ts:67]
     ↳ Finds the dignity and the most momentary synodic stage among a body's active events.
    └─> some(…)(phase: string): boolean [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-bodies/hooks/use-skyfield-rings/use-skyfield-rings.ts:86]
```

**121. `shapeOutline`** — depth 3 · orphan-root

```text
🚀 shapeOutline(radius: number, events: readonly SkyfieldBodyEventDetail[]): SkyfieldPath[] [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-bodies/hooks/use-skyfield-rings/use-skyfield-rings.ts:222]
   ↳ A dignity's soft glow, then the synodic stage's polygon in its color.
  └─> resolveSkyfieldOutline(events: readonly SkyfieldBodyEventDetail[]): SkyfieldBodyOutline [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-bodies/hooks/use-skyfield-rings/use-skyfield-rings.ts:67]
     ↳ Finds the dignity and the most momentary synodic stage among a body's active events.
    └─> some(…)(phase: string): boolean [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-bodies/hooks/use-skyfield-rings/use-skyfield-rings.ts:86]
```

**122. `projectOntoEllipse`** — depth 3 · orphan-root

```text
🚀 projectOntoEllipse(…): Float64Array<ArrayBufferLike> [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-flat-projection/use-flat-projection.ts:216]
   ↳ Each hour and degree pair's x and y.
  └─> readLevels(…): Float64Array<ArrayBufferLike> [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-flat-projection/use-flat-projection.ts:251]
     ↳ How wide and how high an ellipse is at each point's latitude, worked out once: Mollweide's takes several steps to solve.
    └─> solveMollweideGap(latitude: number): number [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-flat-projection/use-flat-projection.ts:286]
       ↳ How far from the pole a latitude's Mollweide angle t is, where 2t + sin 2t = π sin(latitude).
```

**123. `unprojectFromCylinder`** — depth 3 · orphan-root

```text
🚀 unprojectFromCylinder(frame: SkyfieldFrame, point: ScreenPoint): SkyPoint | undefined [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-flat-projection/use-flat-projection.ts:360]
   ↳ The point of the sky drawn at a place on the screen, if any.
  └─> computeRectangleEdge(frame: SkyfieldFrame): SkyfieldMapEdge [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-flat-projection/use-flat-projection.ts:98]
     ↳ The rectangle the map fills.
    └─> readOuterDegrees(projection: SkyfieldFrame["projection"]): number [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-flat-projection/use-flat-projection.ts:281]
       ↳ How far from its center line a map is drawn.
```

**124. `computeMapEdge`** — depth ≥ 3 · orphan-root

```text
🚀 computeMapEdge(frame: SkyfieldFrame): SkyfieldMapEdge [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-blend/use-skyfield-blend.ts:58]
  └─> mixOutlines(…): ScreenPoint[] [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-blend/use-skyfield-blend.ts:198]
     ↳ The line around the sky between maps, from an ellipse's to a rectangle's.
    └─> map(…)(…): { edge: SkyfieldMapEdge; origin: ScreenPoint; weight: number; } [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-blend/use-skyfield-blend.ts:203]
```

**125. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(…): void [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-paint/hooks/use-skyfield-painter/use-skyfield-painter.ts:65]
  └─> paintGlows(context: CanvasRenderingContext2D, { circles }: SkyfieldGlows): void [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-paint/hooks/use-skyfield-painter/use-skyfield-painter.ts:208]
     ↳ The glow image, drawn over each circle.
    └─> renderGlow(): HTMLCanvasElement | undefined [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-paint/hooks/use-skyfield-painter/use-skyfield-painter.ts:354]
       ↳ Draws the glow once: a pale blue fading out from the middle.
```

**126. `driftSidereal`** — depth ≥ 3 · orphan-root

```text
🚀 driftSidereal(motion: SkyfieldMotionState, seconds: number): boolean [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/hooks/use-skyfield-easing/use-skyfield-easing.ts:52]
  └─> driftBackdrop(…): boolean [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/hooks/use-skyfield-easing/use-skyfield-easing.ts:146]
     ↳ Turns the backdrop along the ecliptic at the link's speed, saying whether it stays still instead.
    └─> prefersReducedMotion(): boolean [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/hooks/use-skyfield-easing/use-skyfield-easing.ts:239]
       ↳ Whether the user prefers reduced motion.
```

**127. `sampleAndApplyPlaybackFrame`** — depth ≥ 3 · orphan-root

```text
🚀 sampleAndApplyPlaybackFrame(motion: SkyfieldMotionState): boolean [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/hooks/use-skyfield-motion-targets/use-skyfield-motion-targets.ts:32]
  └─> sampleFrame(…): boolean [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/hooks/use-skyfield-motion-targets/use-skyfield-motion-targets.ts:139]
     ↳ Samples linearly interpolated body positions between two playback keyframes.
    └─> interpolateBracketBodies(…): Map<string, SkyPoint> [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/hooks/use-skyfield-motion-targets/use-skyfield-motion-targets.ts:59]
       ↳ Linearly interpolates each body's `(RA, Dec)` between two keyframes.
```

**128. `receiveMap`** — depth ≥ 3 · orphan-root

```text
🚀 receiveMap(…): void [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-incoming/use-skyfield-incoming.ts:41]
  └─> glideToMap(…): void [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-incoming/use-skyfield-incoming.ts:119]
     ↳ Starts a glide from the map on screen to another, the camera already where the link puts it there.
    └─> startGlide(…): SkyfieldTransition | undefined [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-incoming/use-skyfield-incoming.ts:198]
       ↳ A glide from the view on screen, if there is one.
```

**129. `receiveSky`** — depth ≥ 3 · orphan-root

```text
🚀 receiveSky(…): boolean [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-incoming/use-skyfield-incoming.ts:52]
  └─> glideFrom(…): void [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-incoming/use-skyfield-incoming.ts:102]
     ↳ Starts a glide from the view on screen when the sky changes layouts, or the backdrop opens on another point.
    └─> isNewView(last: Readonly<SkyfieldCommitted>, next: Readonly<SkyfieldCommitted>): boolean [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-incoming/use-skyfield-incoming.ts:148]
       ↳ Whether a sky is another layout's, or the backdrop's opened on another point.
```

**130. `mergeSkyfieldChange`** — depth 3 · orphan-root

```text
🚀 mergeSkyfieldChange(…): Partial<SkyfieldParameters> [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/hooks/use-skyfield-target-links/use-skyfield-target-links.ts:79]
   ↳ The link after a change: while focused, a pan releases the focus where the view is, and a zoom is always written.
  └─> isFocused(search: Readonly<Partial<SkyfieldParameters> & { layout?: unknown; }>): boolean [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/hooks/use-skyfield-target-links/use-skyfield-target-links.ts:52]
     ↳ Whether the link is in the Skyfield layout and names a target.
    └─> parseSkyfieldTarget(value: unknown): SkyfieldTarget | undefined [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/skyfield-target.utilities.ts:8]
       ↳ Reads a `skyfield.focus` value, or nothing when it names no known target.
```

**131. `toLayoutViewSearch`** — depth 3 · orphan-root

```text
🚀 toLayoutViewSearch(from: unknown, to: unknown): Partial<SkyfieldParameters> [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/hooks/use-skyfield-target-links/use-skyfield-target-links.ts:142]
   ↳ The link change into or out of the Skyfield layout: the whole ecliptic on the way in, the default drift on the way out.
  └─> toTargetSearch(target: SkyfieldTarget | undefined): Partial<SkyfieldParameters> [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/hooks/use-skyfield-target-links/use-skyfield-target-links.ts:170]
     ↳ Writes a target as link keys, or none, leaving the view to it.
    └─> formatSkyfieldTarget(target: SkyfieldTarget): string [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/hooks/use-skyfield-target-links/use-skyfield-target-links.ts:41]
       ↳ Writes a target as its `skyfield.focus` value.
```

**132. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(elapsedSeconds: number | undefined): void [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/hooks/use-skyfield-motion-loop/use-skyfield-motion-loop.ts:262]
  └─> applyFramedPose(…): void [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/hooks/use-skyfield-motion-loop/use-skyfield-motion-loop.ts:151]
     ↳ Makes the framed pose the camera's goal, moving with it during playback; unframed holds position.
    └─> holdCamera(…): SkyfieldCameraState [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/hooks/use-skyfield-motion-loop/use-skyfield-motion-loop.ts:350]
       ↳ The camera where it is, brought onto this map if another left it off, its zoom the user's to change.
```

**133. `step`** — depth ≥ 3 · orphan-root

```text
🚀 step(now: number): void [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/hooks/use-skyfield-motion-loop/use-skyfield-motion-loop.ts:308]
  └─> applyFramedPose(…): void [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/hooks/use-skyfield-motion-loop/use-skyfield-motion-loop.ts:151]
     ↳ Makes the framed pose the camera's goal, moving with it during playback; unframed holds position.
    └─> holdCamera(…): SkyfieldCameraState [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/hooks/use-skyfield-motion-loop/use-skyfield-motion-loop.ts:350]
       ↳ The camera where it is, brought onto this map if another left it off, its zoom the user's to change.
```

**134. `readSkyfieldPeriod`** — depth 3 · orphan-root

```text
🚀 readSkyfieldPeriod(…): SkyfieldPeriod [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-link/hooks/use-skyfield-period/use-skyfield-period.ts:37]
   ↳ The window the page reads, and the first day filtered, else of the period: a month's own, not its grid's.
  └─> readOpeningLayout(named: LayoutName | undefined): LayoutName | undefined [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/layout-names.utilities.ts:65]
     ↳ The layout the link names, else the one the page opens on; none without a page to measure.
    └─> readWideViewport(): boolean | undefined [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/use-wide-viewport.utilities.ts:8]
       ↳ Whether the page is tablet-wide; undefined without a page to measure, as on a server.
```

**135. `enqueueLookaheadKeyframes`** — depth ≥ 3 · orphan-root

```text
🚀 enqueueLookaheadKeyframes(…): void [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-queue/use-skyfield-queue.ts:139]
  └─> enqueueLookahead(…): void [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-queue/use-skyfield-queue.ts:189]
     ↳ Enqueues up to twelve lightweight ephemeris keyframes (current bracket + lookahead) during playback.
    └─> some(…)(frame: SkyfieldPlaybackKeyframe): boolean [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-queue/use-skyfield-queue.ts:218]
```

**136. `enqueuePrimarySkyfieldRequest`** — depth ≥ 3 · orphan-root

```text
🚀 enqueuePrimarySkyfieldRequest(state: SkyfieldRequestState, context: Readonly<PrimaryRequest>): void [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-queue/use-skyfield-queue.ts:145]
  └─> enqueuePrimary(…): void [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-queue/use-skyfield-queue.ts:240]
     ↳ Enqueues a full sky update when base inputs or paused time change, advancing generation on supersession.
    └─> resolveActiveRequestTime(…): { activeTime: string | undefined; timeMs: number | undefined; } [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-queue/use-skyfield-queue.ts:373]
       ↳ Resolves the active epoch timestamp and ISO string for a primary skyfield query.
```

**137. `readTimelineScale`** — depth 3 · orphan-root

```text
🚀 readTimelineScale(filter: readonly QueryFilterRule[] | undefined): TimelineScale [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:135]
   ↳ The timeline's scale over the link's days.
  └─> readDates(…): readonly [string, string] | undefined [projects/common/presentation/src/components/querying/query-link/query-rules.utilities.ts:111]
     ↳ The days a filter holds, a word standing for its period around the reader's day.
    └─> isRelativePeriod(value: string): value is RelativePeriod [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/date-picker.utilities.ts:10]
       ↳ Whether a value names a current period.
```

**138. `AttributeIcon`** — depth 3 · orphan-root

```text
🚀 AttributeIcon(properties: Readonly<AttributeIconProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/attribute-icon/attribute-icon.tsx:22]
   ↳ Draws an attribute's lucide icon by its slug, or nothing when lucide has no icon of that name.
  └─> useIconName(name: string | undefined): UseIconNameResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/attribute-icon/hooks/use-icon-name/use-icon-name.ts:10]
     ↳ Finds the lucide icon of a name, when lucide has one.
    └─> find(…)(…): boolean [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/attribute-icon/hooks/use-icon-name/use-icon-name.ts:14]
```

**139. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-sort/use-event-query-sort.ts:54]
  └─> onSortChange(…)(held: readonly SortingFacetInput[]): SortingFacetInput[] [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-sort/use-event-query-sort.ts:55]
    └─> findIndex(…)({ field }: SortingFacetInput): boolean [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-sort/use-event-query-sort.ts:57]
```

**140. `EventMenuContent`** — depth 3 · orphan-root

```text
🚀 EventMenuContent(properties: Readonly<EventMenuContentProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/components/event-menu-content/event-menu-content.tsx:26]
   ↳ Renders an event's menu of Group by, Sort by and Filter by, built when it opens.
  └─> useMenuClick(): UseMenuClickResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-menu-click/use-menu-click.ts:11]
     ↳ Gives the handlers that keep a click from the event beneath, and typing from the menu.
    └─> useCallback(…)(event: MouseEvent): void [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-menu-click/use-menu-click.ts:17]
```

**141. `EventPill`** — depth ≥ 3 · orphan-root

```text
🚀 EventPill(properties: Readonly<EventPillProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-calendar/components/event-pill/event-pill.tsx:31]
   ↳ Draws an event as its glyphs; a screen reader gets the name and description in full.
  └─> useEventLabel(): UseEventLabelResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-event-label/use-event-label.ts:17]
     ↳ Splits an event's name into symbols and English words, starting where its note says.
    └─> useCallback(…)(event: CalendarEventRecord): EventLabel [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-event-label/use-event-label.ts:22]
```

**142. `CalendarDayName`** — depth ≥ 3 · orphan-root

```text
🚀 CalendarDayName(properties: Readonly<CalendarDayNameProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/components/calendar-month-cell/components/calendar-day-name/calendar-day-name.tsx:20]
   ↳ Names a month's day by its weekday and number, the weekday in two letters on a phone, whose cells are narrow.
  └─> useDayFormat(): UseDayFormatResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-day-format/use-day-format.ts:10]
     ↳ Writes a day as its short heading and as its name in full.
    └─> useCallback(…)(day: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-day-format/use-day-format.ts:20]
```

**143. `YearNavigation`** — depth ≥ 3 · orphan-root

```text
🚀 YearNavigation(properties: Readonly<YearNavigationProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-loading/components/year-navigation/year-navigation.tsx:25]
   ↳ Reports how the year moves to the toolbar while no year is drawn, and draws nothing visible.
  └─> useYearNavigation(properties: Readonly<UseYearNavigationProperties>): UseYearNavigationResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/layout-calendar-frame/components/layout-calendar-year/hooks/use-year-navigation/use-year-navigation.ts:13]
     ↳ Titles the year, and steps to the first day of the one beside it.
    └─> useMemo(…)(): { next: () => void; prev: () => void; title: string; today: () => void; } [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/layout-calendar-frame/components/layout-calendar-year/hooks/use-year-navigation/use-year-navigation.ts:23]
```

**144. `LayoutLoading`** — depth ≥ 3 · orphan-root

```text
🚀 LayoutLoading(properties: Readonly<LayoutLoadingProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-loading/layout-loading.tsx:48]
   ↳ Renders the skeleton of a layout whose events load, under a toolbar that moves its days as the layout's own will.
  └─> useCalendarDays(): UseCalendarDaysResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:34]
     ↳ Writes zoned midnights, tells a whole month, and frames the dates a layout shows.
    └─> useCallback(…)(at: number, timeZone: string): number [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:39]
```

**145. `selectAspectEvents`** — depth 3 · orphan-root

```text
🚀 selectAspectEvents({ eventPage, }: CalendarEventsRead): CalendarEventRecord[] [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-aspect-event/use-skyfield-aspect-event.ts:268]
   ↳ Keeps a day's aspect and eclipse events.
  └─> filter(…)(item: CalendarEventRecord): boolean [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-aspect-event/use-skyfield-aspect-event.ts:272]
    └─> hasAspectOrEclipseAttribute(attributes: readonly { path: string; }[]): boolean [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-aspect-event/use-skyfield-aspect-event.ts:151]
       ↳ Whether an attribute list includes any aspect or eclipse attribute.
```

**146. `findSkyfieldHit`** — depth 3 · orphan-root

```text
🚀 findSkyfieldHit(…): SkyfieldHitItem | undefined [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hit-index/hooks/use-skyfield-hit-search/use-skyfield-hit-search.ts:108]
   ↳ What a point lands on, within each kind's reach and no farther than the radius: bodies, then labels, stars, aspects and…
  └─> listCandidates(…): number[] [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hit-index/hooks/use-skyfield-hit-search/use-skyfield-hit-search.ts:176]
     ↳ The dots in the cells within a radius, and every box and line, in order.
    └─> toCellKey(column: number, row: number): number [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hit-index/hooks/use-skyfield-hit-search/use-skyfield-hit-search.ts:326]
       ↳ One number for a grid cell.
```

**147. `readSkyfieldHitTarget`** — depth 3 · orphan-root

```text
🚀 readSkyfieldHitTarget(item: SkyfieldHitItem): SkyfieldTarget | undefined [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hit-index/hooks/use-skyfield-hit-search/use-skyfield-hit-search.ts:319]
   ↳ The `skyfield.focus` target a click on an item names, if it names one.
  └─> formatFocus(item: SkyfieldHitItem): string [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hit-index/hooks/use-skyfield-hit-search/use-skyfield-hit-search.ts:144]
     ↳ An item's `skyfield.focus` value, unchecked.
    └─> normalizeSlug(name: string): string [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-overrides/skyfield-geometry.utilities.ts:4]
       ↳ Normalizes a name or attribute to a lowercase ASCII underscore slug (`"Boötes"` → `"bootes"`).
```

**148. `computePanPosition`** — depth ≥ 3 · orphan-root

```text
🚀 computePanPosition(…): SkyfieldViewPosition [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-gesture-preview/use-skyfield-gesture-preview.ts:67]
  └─> panPosition(…): SkyfieldViewPosition [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-gesture-preview/use-skyfield-gesture-preview.ts:157]
     ↳ Computes a panned camera position from pixel deltas, turning a polar map the way the sky under the pointer runs.
    └─> turnDirection(…): number [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-gesture-preview/use-skyfield-gesture-preview.ts:220]
       ↳ How a drag to the right turns the sky under the pointer: 1, or -1 past a pole, through 0 at it.
```

**149. `readGestureStart`** — depth ≥ 3 · orphan-root

```text
🚀 readGestureStart(state: Readonly<SkyfieldExplorerState>): SkyfieldViewPosition [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-gesture-preview/use-skyfield-gesture-preview.ts:79]
  └─> gestureStart(…): SkyfieldViewPosition [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-gesture-preview/use-skyfield-gesture-preview.ts:125]
     ↳ Where a gesture moves from: an unwritten pan, else the pose on screen.
    └─> hasPendingPan(state: Readonly<SkyfieldExplorerState>): boolean [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-gesture-preview/use-skyfield-gesture-preview.ts:152]
       ↳ Whether a pan is previewed and not yet written.
```

**150. `cancelDrag`** — depth ≥ 3 · orphan-root

```text
🚀 cancelDrag(event: PointerEvent<HTMLDivElement>): void [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-surface-gestures/use-skyfield-surface-gestures.ts:206]
  └─> finishPointerDrag(…): { moved: boolean; pointerId: number; x: number; y: number; } | null [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-surface-gestures/use-skyfield-surface-gestures.ts:265]
     ↳ Ends the pointer's drag, writing what it moved, and returns where it started.
    └─> lift(…)(): void [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-surface-gestures/use-skyfield-surface-gestures.ts:276]
```

**151. `endDrag`** — depth ≥ 3 · orphan-root

```text
🚀 endDrag(event: PointerEvent<HTMLDivElement>): void [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-surface-gestures/use-skyfield-surface-gestures.ts:209]
  └─> finishPointerDrag(…): { moved: boolean; pointerId: number; x: number; y: number; } | null [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-surface-gestures/use-skyfield-surface-gestures.ts:265]
     ↳ Ends the pointer's drag, writing what it moved, and returns where it started.
    └─> lift(…)(): void [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-surface-gestures/use-skyfield-surface-gestures.ts:276]
```

**152. `pruneOpenIds`** — depth 3 · orphan-root

```text
🚀 pruneOpenIds(open: ReadonlySet<string>, facets: GroupFacetsStore["facets"]): string[] [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-facet-merging/use-facet-merging.ts:69]
   ↳ The open ids a complete facet still holds; a facet with unread pages keeps its ids, which may sit on those.
  └─> pruneOpenChildren(…): string[] [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-facet-merging/use-facet-merging.ts:48]
     ↳ The open ids once a parent's page has loaded: those under it that its loaded children lack are dropped, in every place.
    └─> toGroupId(id: string): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities.ts:116]
       ↳ A group's own id, without the place a year's read keeps before it.
```

**153. `EventTooltip`** — depth ≥ 3 · orphan-root

```text
🚀 EventTooltip(properties: Readonly<EventTooltipProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-calendar/components/event-hover-overlay/components/event-tooltip/event-tooltip.tsx:34]
   ↳ Wraps an event's glyphs in a tooltip a hover or a tap opens, showing its name in English and its attributes as pills.
  └─> useTapTooltip(): UseTapTooltipResult [projects/common/presentation/src/components/querying/query-strip/components/query-facet/components/query-facet-locked/hooks/use-tap-tooltip/use-tap-tooltip.ts:16]
     ↳ Lets a tap open and close a tooltip, which by itself answers only a mouse and the keyboard.
    └─> useCallback(…)(next: boolean, { reason }: { reason: string; }): void [projects/common/presentation/src/components/querying/query-strip/components/query-facet/components/query-facet-locked/hooks/use-tap-tooltip/use-tap-tooltip.ts:29]
```

**154. `holds`** — depth 3 · orphan-root

```text
🚀 holds(event: CalendarEventRecord): boolean [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-grid-views/use-grid-views.ts:128]
  └─> isOnDay(event: CalendarEventRecord, day: string, timeZone: string): boolean [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-grid-views/use-grid-views.ts:85]
     ↳ Whether an event is on a day, `2026-03-15`, or in a month, `2026-03`, as the zone has it.
    └─> formatCalendarDate(date: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities.ts:66]
       ↳ Writes the zone's calendar day for an instant as `YYYY-MM-DD`, the search parameter's form.
```

**155. `holds`** — depth 3 · orphan-root

```text
🚀 holds(event: CalendarEventRecord): boolean [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-grid-views/use-grid-views.ts:149]
  └─> isThrough(…): boolean [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-grid-views/use-grid-views.ts:99]
     ↳ Whether an event runs through a span, as the API counts it.
    └─> formatCalendarDate(date: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities.ts:66]
       ↳ Writes the zone's calendar day for an instant as `YYYY-MM-DD`, the search parameter's form.
```

**156. `CalendarGroupList`** — depth ≥ 3 · orphan-root

```text
🚀 CalendarGroupList(properties: Readonly<CalendarGroupListProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-open-groups/components/calendar-group-list/calendar-group-list.tsx:29]
   ↳ Lists a group's events as outlined pills that fill in and wrap, every one of them.
  └─> useNameTint(): UseNameTintResult [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-name-tint/use-name-tint.ts:13]
     ↳ Gives a colored event's name tint, as the calendar's pills draw it.
    └─> useCallback(…)(color: null | string, percent?: number): CSSProperties | undefined [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-name-tint/use-name-tint.ts:18]
```

**157. `CalendarGridHeadings`** — depth 3 · orphan-root

```text
🚀 CalendarGridHeadings(properties: Readonly<CalendarGridHeadingsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/components/calendar-grid-headings/calendar-grid-headings.tsx:36]
   ↳ Heads the hour grid: a row of days, then one of groups for each facet that divides them.
  └─> map(…)(…): { facet: string; label: string; spans: readonly HeadingSpan[]; } [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/components/calendar-grid-headings/calendar-grid-headings.tsx:55]
    └─> find(…)({ id }: EventGroupField): boolean [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/components/calendar-grid-headings/calendar-grid-headings.tsx:57]
```

**158. `CalendarHourColumn`** — depth ≥ 3 · orphan-root

```text
🚀 CalendarHourColumn(properties: Readonly<CalendarHourColumnProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/components/calendar-grid-hours/components/calendar-hour-column/calendar-hour-column.tsx:43]
   ↳ Draws a column's events over its hours, side by side where they overlap.
  └─> useDayFormat(): UseDayFormatResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-day-format/use-day-format.ts:10]
     ↳ Writes a day as its short heading and as its name in full.
    └─> useCallback(…)(day: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-day-format/use-day-format.ts:20]
```

**159. `LayoutCalendarYear`** — depth ≥ 3 · orphan-root

```text
🚀 LayoutCalendarYear(properties: Readonly<LayoutCalendarYearProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/layout-calendar-frame/components/layout-calendar-year/layout-calendar-year.tsx:39]
   ↳ Renders the app's own grid of month cells in the vendored event calendar, which has no year, so moves and titles it…
  └─> useYearNavigation(properties: Readonly<UseYearNavigationProperties>): UseYearNavigationResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/layout-calendar-frame/components/layout-calendar-year/hooks/use-year-navigation/use-year-navigation.ts:13]
     ↳ Titles the year, and steps to the first day of the one beside it.
    └─> useMemo(…)(): { next: () => void; prev: () => void; title: string; today: () => void; } [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/layout-calendar-frame/components/layout-calendar-year/hooks/use-year-navigation/use-year-navigation.ts:23]
```

**160. `TableNameCell`** — depth ≥ 3 · orphan-root

```text
🚀 TableNameCell(properties: Readonly<TableNameCellProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/event-database/components/table-name-cell/table-name-cell.tsx:25]
   ↳ Renders an event's name, led by its symbols as icons or as emojis, whichever the calendar's setting says.
  └─> useEventLabel(): UseEventLabelResult [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-event-label/use-event-label.ts:17]
     ↳ Splits an event's name into symbols and English words, starting where its note says.
    └─> useCallback(…)(event: CalendarEventRecord): EventLabel [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-event-label/use-event-label.ts:22]
```

**161. `EventsTable`** — depth ≥ 3 · orphan-root

```text
🚀 EventsTable(properties: Readonly<EventsTableProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/events-table/events-table.tsx:47]
   ↳ Renders the shared table, each row a group, a button that loads more, or an event.
  └─> useTableRow(): UseTableRowResult [projects/common/presentation/src/components/querying/query-results/components/results-table/hooks/use-table-row/use-table-row.ts:16]
     ↳ Places a table's rows: in by their depth, which a row header takes itself, and stuck when pinned.
    └─> useResultFormat(): UseResultFormatResult [projects/common/presentation/src/components/querying/query-results/hooks/use-result-format/use-result-format.ts:14]
       ↳ Words and lays out what the results draw.
```

**162. `EventRowList`** — depth ≥ 3 · orphan-root

```text
🚀 EventRowList(properties: Readonly<EventRowListProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/event-row-list/event-row-list.tsx:31]
   ↳ Renders a virtualized list of event rows sized by their attribute count.
  └─> useEventRowHeight(): UseEventRowHeightResult [projects/caelundas/caelundas-web/src/components/layouts/components/event-row-list/hooks/use-event-row-height/use-event-row-height.ts:21]
     ↳ Gives the height of an event row, its name and duration plus a line per wrapped attribute line.
    └─> useCallback(…)(attributes: readonly EventAttributeFieldsFragment[], width: number): number [projects/caelundas/caelundas-web/src/components/layouts/components/event-row-list/hooks/use-event-row-height/use-event-row-height.ts:28]
```

**163. `EventClusterDialog`** — depth 3 · orphan-root

```text
🚀 EventClusterDialog(properties: Readonly<EventClusterDialogProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/event-cluster-dialog/event-cluster-dialog.tsx:41]
   ↳ Renders the events a cluster stands for, in order of start, as a list that draws only the rows on screen.
  └─> useMemo(…)(): { record: CalendarEventRecord; }[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/event-cluster-dialog/event-cluster-dialog.tsx:48]
    └─> map(…)(record: CalendarEventRecord): { record: CalendarEventRecord; } [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/event-cluster-dialog/event-cluster-dialog.tsx:48]
```

**164. `toDisplaySearch`** — depth ≥ 3 · orphan-root

```text
🚀 toDisplaySearch(…): ("colors" | "compact" | "compare" | "emojis" | "icons")[] | undefined [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/hooks/use-query-link/hooks/use-display-link/use-display-link.ts:46]
   ↳ The link's `display` after the strip's change; what the layout hides stays.
  └─> expandGrouping(…): { facets: string[]; } | undefined [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/attribute-index.utilities.ts:50]
     ↳ The grouping with each root written out as its attributes; none where nothing is left.
    └─> expandFacets(…): string[] [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/attribute-index.utilities.ts:9]
       ↳ A grouping's facets or a sort's fields as the APIs count them: a root as its attributes, disabled too, each once.
```

**165. `isKeptSort`** — depth 3 · orphan-root

```text
🚀 isKeptSort(field: string): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/hooks/use-query-link/use-query-link.ts:116]
  └─> isKeptSort(field: string, catalog: Readonly<MetricCatalog>): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/hooks/use-query-link/use-query-link.ts:216]
     ↳ Whether a sort needs no column: a root's sorts by whatever of its attributes the table shows.
    └─> isMetricName(catalog: Readonly<MetricCatalog>, name: string): boolean [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog.utilities.ts:67]
       ↳ Whether a link's name is a metric's, by the catalog; `duration` is the column, its metric named in full.
```

**166. `markHiddenSkyfieldRows`** — depth ≥ 3 · orphan-root

```text
🚀 markHiddenSkyfieldRows(…): QueryMenuNode[] [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-hidden-rows/use-skyfield-hidden-rows.ts:47]
  └─> findReason(…): "filter" | "sky" | undefined [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-hidden-rows/use-skyfield-hidden-rows.ts:31]
    └─> isMissingFromSky(…): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-hidden-rows/use-skyfield-hidden-rows.ts:92]
       ↳ Whether the committed sky leaves out what the target draws.
```

**167. `SkyfieldPlayer`** — depth 3 · orphan-root

```text
🚀 SkyfieldPlayer(properties: Readonly<SkyfieldPlayerProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/components/skyfield-player/skyfield-player.tsx:30]
   ↳ Renders playback's controls in one row: play, the time, speed, loop, and reset.
  └─> useSkyfieldPlayback(): UseSkyfieldPlaybackResult [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:31]
     ↳ Holds range playback's clock, keyframes, controls and subscriptions.
    └─> useSkyfieldGeometry(): UseSkyfieldGeometryResult [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry.ts:21]
       ↳ Gives the angle, clamping and screen geometry the skyfield's code shares.
```

**168. `SkyfieldPresetSelect`** — depth 3 · orphan-root

```text
🚀 SkyfieldPresetSelect(properties: Readonly<SkyfieldPresetSelectProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/components/skyfield-preset-select/skyfield-preset-select.tsx:19]
   ↳ Renders a select of the camera's ready-made views, which a pick goes to.
  └─> flatMap(…)(…): { label: string; menu: QueryMenuModel; value: string; }[] [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/components/skyfield-preset-select/skyfield-preset-select.tsx:27]
    └─> flatMap(…)(…): { label: string; menu: QueryMenuModel; value: string; }[] [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/components/skyfield-preset-select/skyfield-preset-select.tsx:28]
```

**169. `select`** — depth 3 · orphan-root

```text
🚀 select(…): readonly [string, string] | undefined [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-export-rows/use-export-rows.ts:43]
  └─> readDates(…): readonly [string, string] | undefined [projects/common/presentation/src/components/querying/query-link/query-rules.utilities.ts:111]
     ↳ The days a filter holds, a word standing for its period around the reader's day.
    └─> isRelativePeriod(value: string): value is RelativePeriod [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/date-picker.utilities.ts:10]
       ↳ Whether a value names a current period.
```

**170. `toggle`** — depth ≥ 3 · orphan-root

```text
🚀 toggle(): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notification-choice/use-notification-choice.ts:77]
  └─> stop(kept: NotificationChoice): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notification-choice/use-notification-choice.ts:45]
    └─> end(): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notification-choice/use-notification-choice.ts:41]
```

**171. `listExtensions`** — depth ≥ 3 · orphan-root

```text
🚀 listExtensions(…): NotificationExtension[] [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notification-query/use-notification-query.ts:39]
  └─> replaceDays(search: CalendarSearch, days: readonly [string, string]): unknown [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notification-query/use-notification-query.ts:125]
     ↳ A link's search with other days, its other rules kept.
    └─> map(…)(rule: QueryFilterRule): QueryFilterRule [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notification-query/use-notification-query.ts:132]
```

**172. `isSignedWith`** — depth 3 · orphan-root

```text
🚀 isSignedWith(serverKey: null | string): Promise<boolean> [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notifications/hooks/use-push-browser/use-push-browser.ts:38]
   ↳ Whether the address, if any, was made with a server key, as far as the browser tells.
  └─> findSubscription(): Promise<null | PushSubscription> [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notifications/hooks/use-push-browser/use-push-browser.ts:29]
     ↳ The browser's subscription, if its service worker has one.
    └─> readSupport(): PushSupport [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notifications/hooks/use-push-browser/use-push-browser.ts:60]
       ↳ Whether this browser takes notifications.
```

**173. `readEndpoint`** — depth 3 · orphan-root

```text
🚀 readEndpoint(): Promise<null | string> [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notifications/hooks/use-push-browser/use-push-browser.ts:53]
   ↳ The address this browser was given, if it has one.
  └─> findSubscription(): Promise<null | PushSubscription> [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notifications/hooks/use-push-browser/use-push-browser.ts:29]
     ↳ The browser's subscription, if its service worker has one.
    └─> readSupport(): PushSupport [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notifications/hooks/use-push-browser/use-push-browser.ts:60]
       ↳ Whether this browser takes notifications.
```

**174. `unsubscribe`** — depth 3 · orphan-root

```text
🚀 unsubscribe(): Promise<void> [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notifications/hooks/use-push-browser/use-push-browser.ts:111]
   ↳ Gives the address up, so nothing can reach it.
  └─> findSubscription(): Promise<null | PushSubscription> [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notifications/hooks/use-push-browser/use-push-browser.ts:29]
     ↳ The browser's subscription, if its service worker has one.
    └─> readSupport(): PushSupport [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notifications/hooks/use-push-browser/use-push-browser.ts:60]
       ↳ Whether this browser takes notifications.
```

**175. `onPick`** — depth ≥ 3 · orphan-root

```text
🚀 onPick(slugs: readonly string[]): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/use-notifications-row.ts:113]
  └─> handlePick(slug: string): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/use-notifications-row.ts:81]
    └─> find(…)(entry: { label: string; moment: NotificationMoment; }): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/use-notifications-row.ts:83]
```

**176. `AttributeIconsProvider`** — depth 3 · orphan-root

```text
🚀 AttributeIconsProvider(properties: Readonly<AttributeIconsProviderProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/components/attribute-icons-provider/attribute-icons-provider.tsx:22]
   ↳ Passes each attribute's icon, read once from the attributes, to every pill beneath it, so no view threads them through.
  └─> useAttributeIcons(valuedAttributes: readonly ValuedAttribute[]): UseAttributeIconsResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/components/attribute-icons-provider/hooks/use-attribute-icons/use-attribute-icons.ts:11]
     ↳ Maps each field and value with an icon, by its id, across the attributes.
    └─> useMemo(…)(): Map<string, string> [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/components/attribute-icons-provider/hooks/use-attribute-icons/use-attribute-icons.ts:15]
```

**177. `OutsideDataset`** — depth ≥ 3 · orphan-root

```text
🚀 OutsideDataset(properties: Readonly<OutsideDatasetProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-empty/components/outside-dataset/outside-dataset.tsx:34]
   ↳ Names the dates the data covers and offers to jump to the nearest of them.
  └─> useOutsideDataset(timeZone: string): UseOutsideDatasetResult [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-empty/components/outside-dataset/hooks/use-outside-dataset/use-outside-dataset.ts:10]
     ↳ Gives the outside dataset the dates it names, in the data's own time zone.
    └─> useCallback(…)(date: Date): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-empty/components/outside-dataset/hooks/use-outside-dataset/use-outside-dataset.ts:20]
```

**178. `handleGroupingChange`** — depth ≥ 3 · orphan-root

```text
🚀 handleGroupingChange(field: string, write: (grouping: FacetsGrouping) => FacetsGrouping): void [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-index-calendar/use-index-calendar.ts:88]
  └─> toLayoutAttributes(…): Attribute[] [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/hooks/use-calendar-catalog/calendar-attributes.utilities.ts:22]
     ↳ The API's attributes as a layout offers them, with the table's name column.
    └─> isPagedLayout(layout: LayoutName | undefined): layout is PagedLayoutName [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/layout-names.utilities.ts:53]
       ↳ Whether a layout lists its events a page at a time: the table, the list and the grid.
```

**179. `handleSortChange`** — depth ≥ 3 · orphan-root

```text
🚀 handleSortChange(…): void [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-index-calendar/use-index-calendar.ts:103]
  └─> toLayoutAttributes(…): Attribute[] [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/hooks/use-calendar-catalog/calendar-attributes.utilities.ts:22]
     ↳ The API's attributes as a layout offers them, with the table's name column.
    └─> isPagedLayout(layout: LayoutName | undefined): layout is PagedLayoutName [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/layout-names.utilities.ts:53]
       ↳ Whether a layout lists its events a page at a time: the table, the list and the grid.
```

**180. `toOwnEventDays`** — depth 3 · orphan-root

```text
🚀 toOwnEventDays(event: CalendarEventRecord): [string, string] [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-empty/calendar-emptiness.utilities.ts:196]
   ↳ An event's first and last days, in its own zone.
  └─> toEventDays(…): [string, string] [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities.ts:326]
     ↳ The first and last local days an event covers in a zone: one ending at a midnight is last on the day before.
    └─> formatCalendarDate(date: Date, timeZone: string): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities.ts:66]
       ↳ Writes the zone's calendar day for an instant as `YYYY-MM-DD`, the search parameter's form.
```

**181. `IndexPending`** — depth 2 · declared

```text
🚀 IndexPending(): ReactNode [projects/caelundas/caelundas-web/src/routes/index.tsx:203]
   ↳ Renders the skeleton of the layout the link names while the page's own code loads.
  └─> readDisplay(…): { colors: boolean; compact: boolean; compare: boolean; icons: boolean; symbols: CalendarSymbols; } [projects/caelundas/caelundas-web/src/components/query-bar/query-string.utilities.ts:61]
     ↳ How the link says the page looks.
```

**182. `findSkyfieldStar`** — depth 2 · orphan-root

```text
🚀 findSkyfieldStar(hipparcosNumber: number): SkyfieldEquatorialPoint | undefined [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-store/use-skyfield-store.ts:69]
   ↳ A star's position by Hipparcos number: constellation figures, named stars, then the drawn sky.
  └─> find(…)(entry: SkyfieldNamedStar): boolean [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-store/use-skyfield-store.ts:76]
```

**183. `subscribeLiveSkyfieldCamera`** — depth 2 · orphan-root

```text
🚀 subscribeLiveSkyfieldCamera(…): () => void [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-store/use-skyfield-store.ts:218]
   ↳ Subscribes to live skyfield camera preview updates.
  └─> subscribeSet<T>(set: Set<T>, listener: T): () => void [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-store/use-skyfield-store.ts:225]
     ↳ Adds a listener to a subscription set and returns an unsubscribe callback.
```

**184. `subscribeSkyfieldAlmanac`** — depth 2 · orphan-root

```text
🚀 subscribeSkyfieldAlmanac(listener: () => void): () => void [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-store/use-skyfield-store.ts:234]
   ↳ Subscribes to scanned almanac snapshot updates.
  └─> subscribeSet<T>(set: Set<T>, listener: T): () => void [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-store/use-skyfield-store.ts:225]
     ↳ Adds a listener to a subscription set and returns an unsubscribe callback.
```

**185. `subscribeSkyfieldCameraPose`** — depth 2 · orphan-root

```text
🚀 subscribeSkyfieldCameraPose(listener: () => void): () => void [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-store/use-skyfield-store.ts:239]
   ↳ Subscribes to camera poses, for `useSyncExternalStore` with the displayed one.
  └─> subscribeSet<T>(set: Set<T>, listener: T): () => void [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-store/use-skyfield-store.ts:225]
     ↳ Adds a listener to a subscription set and returns an unsubscribe callback.
```

**186. `subscribeSkyfieldDetails`** — depth 2 · orphan-root

```text
🚀 subscribeSkyfieldDetails(listener: () => void): () => void [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-store/use-skyfield-store.ts:244]
   ↳ Subscribes to skyfield detail updates for `useSyncExternalStore`.
  └─> subscribeSet<T>(set: Set<T>, listener: T): () => void [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-store/use-skyfield-store.ts:225]
     ↳ Adds a listener to a subscription set and returns an unsubscribe callback.
```

**187. `subscribeSkyfieldDrawing`** — depth 2 · orphan-root

```text
🚀 subscribeSkyfieldDrawing(listener: () => void): () => void [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-store/use-skyfield-store.ts:249]
   ↳ Subscribes to new drawings, for `useSyncExternalStore`.
  └─> subscribeSet<T>(set: Set<T>, listener: T): () => void [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-store/use-skyfield-store.ts:225]
     ↳ Adds a listener to a subscription set and returns an unsubscribe callback.
```

**188. `subscribeSkyfieldEvents`** — depth 2 · orphan-root

```text
🚀 subscribeSkyfieldEvents(listener: () => void): () => void [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-store/use-skyfield-store.ts:254]
   ↳ Subscribes to `calendarEvents` updates for `useSyncExternalStore`.
  └─> subscribeSet<T>(set: Set<T>, listener: T): () => void [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-store/use-skyfield-store.ts:225]
     ↳ Adds a listener to a subscription set and returns an unsubscribe callback.
```

**189. `subscribeSkyfieldHighlight`** — depth 2 · orphan-root

```text
🚀 subscribeSkyfieldHighlight(listener: () => void): () => void [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-store/use-skyfield-store.ts:259]
   ↳ Subscribes to the brightened mark, for `useSyncExternalStore`.
  └─> subscribeSet<T>(set: Set<T>, listener: T): () => void [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-store/use-skyfield-store.ts:225]
     ↳ Adds a listener to a subscription set and returns an unsubscribe callback.
```

**190. `scaleStroke`** — depth 2 · orphan-root

```text
🚀 scaleStroke(stroke: SkyfieldStroke, scale: number): SkyfieldStroke [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-marks/use-skyfield-marks.ts:90]
   ↳ A stroke with its width and dash scaled.
  └─> map(…)(dash: number): number [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-marks/use-skyfield-marks.ts:93]
```

**191. `shapeEvent`** — depth 2 · orphan-root

```text
🚀 shapeEvent(…): SkyfieldPath[] [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-bodies/hooks/use-skyfield-rings/use-skyfield-rings.ts:114]
   ↳ The shape one event draws about a body; dignity and stage share the outline.
  └─> shapeHeliosRing(radius: number, slug: string): SkyfieldPath [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-bodies/hooks/use-skyfield-rings/use-skyfield-rings.ts:141]
     ↳ The Sun's ring, warm at perihelion and cool at aphelion.
```

**192. `projectOntoCylinder`** — depth 2 · orphan-root

```text
🚀 projectOntoCylinder(frame: SkyfieldFrame, coordinates: Float64Array): Float64Array [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-flat-projection/use-flat-projection.ts:187]
   ↳ Each hour and degree pair's x and y; NaN where not drawn.
  └─> readOuterDegrees(projection: SkyfieldFrame["projection"]): number [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-flat-projection/use-flat-projection.ts:281]
     ↳ How far from its center line a map is drawn.
```

**193. `unprojectFromEllipse`** — depth 2 · orphan-root

```text
🚀 unprojectFromEllipse(…): SkyPoint | undefined [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-flat-projection/use-flat-projection.ts:398]
   ↳ The point of the sky drawn at a place on the screen, if any.
  └─> toHammerLongitude(across: number, rise: number): number [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-flat-projection/use-flat-projection.ts:304]
     ↳ The longitude drawn at parts of the way to a Hammer map's edge, across and up.
```

**194. `equirectangular`** — depth 2 · orphan-root

```text
🚀 equirectangular(…): number [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-backdrop/skyfield-backdrop.constants.ts:45]
  └─> fitCylinder(scale: number, least: number, zoom: number): number [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-backdrop/skyfield-backdrop.constants.ts:25]
     ↳ A cylinder's scale; zooming out stops where it just covers the window.
```

**195. `mercator`** — depth 2 · orphan-root

```text
🚀 mercator({ height, width, zoom }: Readonly<BackdropFit>): number [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-backdrop/skyfield-backdrop.constants.ts:58]
  └─> fitCylinder(scale: number, least: number, zoom: number): number [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-backdrop/skyfield-backdrop.constants.ts:25]
     ↳ A cylinder's scale; zooming out stops where it just covers the window.
```

**196. `computeBackdropView`** — depth ≥ 2 · orphan-root

```text
🚀 computeBackdropView(settings: BackdropSettings, viewport: Viewport): SkyfieldFrame [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-backdrop/use-skyfield-backdrop.ts:53]
   ↳ The stereographic close-up, or another map with the ecliptic along its equator, opening on the same point.
  └─> computeDomeBackdrop(settings: BackdropSettings, viewport: Viewport): SkyfieldFrame [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-backdrop/use-skyfield-backdrop.ts:104]
     ↳ The stereographic backdrop: the window's height spans the field of view about the ecliptic, which it follows as the sky…
```

**197. `projectCoordinates`** — depth ≥ 2 · orphan-root

```text
🚀 projectCoordinates(…): Float64Array<ArrayBufferLike> [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-blend/use-skyfield-blend.ts:71]
  └─> mixPlaces(layers: readonly MapLayer[]): Float64Array [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-blend/use-skyfield-blend.ts:231]
     ↳ Each place as far between the maps as they count; NaN where any does not draw it.
```

**198. `aimVectors`** — depth 2 · orphan-root

```text
🚀 aimVectors(frame: SkyfieldFrame, coordinates: Float64Array): Float64Array [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-orientation/use-skyfield-orientation.ts:45]
   ↳ Each point's part toward the window's bottom, east and north of a polar map aimed off its pole.
  └─> aimAt({ aimDegrees, pole, rotationDegrees }: SkyfieldFrame): SkyTurn [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-orientation/use-skyfield-orientation.ts:37]
     ↳ The turn that brings what is aimed at, below the pole on screen, to the pole.
```

**199. `restorePoint`** — depth 2 · orphan-root

```text
🚀 restorePoint(frame: SkyfieldFrame, point: SkyPoint): SkyPoint [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-orientation/use-skyfield-orientation.ts:98]
   ↳ The sky point a map reads at a place.
  └─> aimAt({ aimDegrees, pole, rotationDegrees }: SkyfieldFrame): SkyTurn [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-orientation/use-skyfield-orientation.ts:37]
     ↳ The turn that brings what is aimed at, below the pole on screen, to the pole.
```

**200. `tiltCoordinates`** — depth 2 · orphan-root

```text
🚀 tiltCoordinates({ tiltDegrees }: SkyfieldFrame, coordinates: Float64Array): Float64Array [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-orientation/use-skyfield-orientation.ts:118]
   ↳ The sky tilted about the equinoxes, kept while the tilt stays: a drift only turns it.
  └─> turnSky(…): Float64Array<ArrayBufferLike> [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-orientation/use-skyfield-orientation.ts:144]
     ↳ Hour and degree pairs after a turn.
```

**201. `projectOntoMap`** — depth ≥ 2 · orphan-root

```text
🚀 projectOntoMap(…): Float64Array<ArrayBufferLike> [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection.ts:79]
  └─> isPolar(projection: SkyfieldProjectionName): projection is SkyfieldPolarProjectionName [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection.ts:329]
     ↳ Whether a map is drawn about a pole.
```

**202. `computeMapEdge`** — depth ≥ 2 · orphan-root

```text
🚀 computeMapEdge(frame: SkyfieldFrame): SkyfieldMapEdge [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection.ts:96]
  └─> isPolar(projection: SkyfieldProjectionName): projection is SkyfieldPolarProjectionName [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection.ts:329]
     ↳ Whether a map is drawn about a pole.
```

**203. `cutAtSeam`** — depth ≥ 2 · orphan-root

```text
🚀 cutAtSeam(…): SkyfieldSeamCut | undefined [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection.ts:100]
  └─> isPolar(projection: SkyfieldProjectionName): projection is SkyfieldPolarProjectionName [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection.ts:329]
     ↳ Whether a map is drawn about a pole.
```

**204. `computeCameraView`** — depth ≥ 2 · orphan-root

```text
🚀 computeCameraView(…): SkyfieldFrame [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection.ts:107]
  └─> isPolar(projection: SkyfieldProjectionName): projection is SkyfieldPolarProjectionName [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection.ts:329]
     ↳ Whether a map is drawn about a pole.
```

**205. `unprojectScreenPoint`** — depth ≥ 2 · orphan-root

```text
🚀 unprojectScreenPoint(frame: SkyfieldFrame, point: ScreenPoint): SkyPoint | undefined [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection.ts:122]
  └─> isPolar(projection: SkyfieldProjectionName): projection is SkyfieldPolarProjectionName [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection.ts:329]
     ↳ Whether a map is drawn about a pole.
```

**206. `centerPlaneFrame`** — depth 2 · orphan-root

```text
🚀 centerPlaneFrame(plane: SkyfieldFrame, points: readonly SkyPoint[]): SkyfieldFrame [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection.ts:207]
   ↳ A polar plane aimed at some sky points' middle, or a flat one turned to the first, and centered on it if cylindrical.
  └─> isPolar(projection: SkyfieldProjectionName): projection is SkyfieldPolarProjectionName [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection.ts:329]
     ↳ Whether a map is drawn about a pole.
```

**207. `subscribePixelRatio`** — depth 2 · orphan-root

```text
🚀 subscribePixelRatio(listener: () => void): () => void [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-paint/use-skyfield-paint.ts:62]
   ↳ Calls back when the pixel ratio changes, watching the new one each time.
  └─> watch(): void [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-paint/use-skyfield-paint.ts:65]
```

**208. `change`** — depth ≥ 2 · orphan-root

```text
🚀 change(): void [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-paint/use-skyfield-paint.ts:72]
  └─> watch(): void [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-paint/use-skyfield-paint.ts:65]
```

**209. `SkyfieldAnimation`** — depth 2 · orphan-root

```text
🚀 SkyfieldAnimation(properties: Readonly<SkyfieldAnimationProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-animation/skyfield-animation.tsx:20]
   ↳ Renders again for each frame the camera publishes, drawing it on the canvas.
  └─> useSkyfieldStore(): UseSkyfieldStoreResult [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-store/use-skyfield-store.ts:27]
     ↳ Reads, publishes and subscribes to what the skyfield's parts share.
```

**210. `computeSunAscensionDegrees`** — depth 2 · orphan-root

```text
🚀 computeSunAscensionDegrees(timeMs: number): number [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry.ts:78]
   ↳ The Sun's right ascension in degrees, to about a hundredth of one.
  └─> eclipticToEquatorial(…): { declinationDegrees: number; rightAscensionHours: number; } [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry.ts:93]
     ↳ Converts a tropical ecliptic longitude (degrees) to equatorial coordinates.
```

**211. `toPoseSearch`** — depth 2 · orphan-root

```text
🚀 toPoseSearch(pose: Readonly<SkyfieldDrawnPose>): Partial<SkyfieldParameters> [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry.ts:123]
   ↳ Writes a camera pose as link keys, leaving a default out.
  └─> roundAngle(value: number): number [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry.ts:116]
     ↳ Rounds an angle to one decimal place for compact URL parameters.
```

**212. `setSkyfieldPlaybackRange`** — depth ≥ 2 · orphan-root

```text
🚀 setSkyfieldPlaybackRange(rangeStartMs: number, rangeEndMs: number): void [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:370]
   ↳ Updates the active Skyfield playback range and resets the clock to its start.
  └─> setPlayback(next: SkyfieldPlaybackState): void [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:359]
     ↳ Stores a new playback snapshot and notifies all playback subscribers.
```

**213. `setSkyfieldPlaybackSpeed`** — depth ≥ 2 · orphan-root

```text
🚀 setSkyfieldPlaybackSpeed(speed: SkyfieldPlaybackSpeed): void [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:393]
   ↳ Sets the Skyfield playback speed (simulated time per real second).
  └─> setPlayback(next: SkyfieldPlaybackState): void [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:359]
     ↳ Stores a new playback snapshot and notifies all playback subscribers.
```

**214. `toggleSkyfieldPlaybackLoop`** — depth ≥ 2 · orphan-root

```text
🚀 toggleSkyfieldPlaybackLoop(): void [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:498]
   ↳ Toggles whether Skyfield playback loops when it reaches the end of the range.
  └─> setPlayback(next: SkyfieldPlaybackState): void [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:359]
     ↳ Stores a new playback snapshot and notifies all playback subscribers.
```

**215. `map(…)`** — depth 2 · orphan-root

```text
🚀 map(…)({ name }: ConstellationListing): [string, string] [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/use-skyfield-target.constants.ts:134]
  └─> normalizeSlug(name: string): string [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-overrides/skyfield-geometry.utilities.ts:4]
     ↳ Normalizes a name or attribute to a lowercase ASCII underscore slug (`"Boötes"` → `"bootes"`).
```

**216. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(motion: SkyfieldMotionState, fromPlayback?: boolean): void [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/hooks/use-skyfield-motion-loop/use-skyfield-motion-loop.ts:197]
  └─> readDrawable(…): { options: SkyfieldOptions; sky: SkyfieldCommitted; viewport: NonNullable<SkyfieldMotionState["viewport"]>; } | null | undefined [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/hooks/use-skyfield-motion-loop/use-skyfield-motion-loop.ts:407]
     ↳ What the motion has to draw: null while the last drawing is to be held.
```

**217. `select`** — depth ≥ 2 · orphan-root

```text
🚀 select(…): SkyfieldLinkCamera [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/use-skyfield-camera.ts:41]
  └─> readTargetCamera(…): SkyfieldLinkCamera [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/use-skyfield-camera.ts:88]
     ↳ Reads the target Skyfield camera pose from router search parameters.
```

**218. `selectCalendarSymbols`** — depth 2 · orphan-root

```text
🚀 selectCalendarSymbols(…): CalendarSymbols [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/use-skyfield-camera.ts:128]
   ↳ Reads the active calendar symbol mode (`"glyphs"` or `"emojis"`) from router state.
  └─> toSymbols(display: unknown): CalendarSymbols [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/use-skyfield-camera.ts:136]
     ↳ The symbols a link's `display` names.
```

**219. `transform(…)`** — depth 2 · orphan-root

```text
🚀 transform(…)(…): (Omit<{ either?: string | undefined; field: string; negated?: boolean | undefined; operator: "ALL_OF" | "ANY" | "AT_LEAST" | "AT_MOST" | "BETWEEN" | "CONTAINS" | "GREATER_THAN" | "IS" | "LESS_THAN"; values: string[]; }, "negated"> & { ...; })[] [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:110]
  └─> toStatedRules(…): (Omit<TRule, "negated"> & { negated?: true; })[] [projects/common/presentation/src/components/querying/query-link/query-rules.utilities.ts:166]
     ↳ The rules as a link writes them, `negated: false` left out.
```

**220. `refine(…)`** — depth 2 · orphan-root

```text
🚀 refine(…)(value: string): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:139]
  └─> parseSkyfieldTarget(value: unknown): SkyfieldTarget | undefined [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/skyfield-target.utilities.ts:8]
     ↳ Reads a `skyfield.focus` value, or nothing when it names no known target.
```

**221. `recordAspectChords`** — depth 2 · orphan-root

```text
🚀 recordAspectChords(…): void [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-almanac/hooks/use-skyfield-almanac-records/use-skyfield-almanac-records.ts:127]
   ↳ Records simple and compound aspect chords from one matched event.
  └─> getAllowedAspectPair(…): readonly [string, string] | undefined [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-almanac/hooks/use-skyfield-almanac-records/use-skyfield-almanac-records.ts:104]
     ↳ Returns the first two body slugs when every body in the aspect is allowed.
```

**222. `recordLuminaryEvents`** — depth 2 · orphan-root

```text
🚀 recordLuminaryEvents(state: SkyfieldAlmanacScanState, event: Readonly<CalendarEventRecord>): void [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-almanac/hooks/use-skyfield-almanac-records/use-skyfield-almanac-records.ts:252]
   ↳ Records lunar phase/apsis, solar helios, and solar/lunar eclipse attributes for one event.
  └─> addAllowedBodySlugs(state: SkyfieldAlmanacScanState, slugs: readonly string[]): void [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-almanac/hooks/use-skyfield-almanac-records/use-skyfield-almanac-records.ts:45]
     ↳ Adds each slug to `state.bodySlugs` when allowed by active Body filters.
```

**223. `recordSignAndWheelAttributes`** — depth 2 · orphan-root

```text
🚀 recordSignAndWheelAttributes(state: SkyfieldAlmanacScanState, event: Readonly<CalendarEventRecord>): void [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-almanac/hooks/use-skyfield-almanac-records/use-skyfield-almanac-records.ts:292]
   ↳ Records zodiac signs, decans/halves, and Wheel of the Year tokens from one event.
  └─> recordYearlyToken(state: SkyfieldAlmanacScanState, attributeId: string): void [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-almanac/hooks/use-skyfield-almanac-records/use-skyfield-almanac-records.ts:312]
     ↳ Applies one year attribute key onto `state.wheelTokens`.
```

**224. `readLayoutOption`** — depth 2 · orphan-root

```text
🚀 readLayoutOption(slug: string): LayoutPick [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-layout-names/use-layout-names.ts:48]
   ↳ What a row of the Layout menu shows: a layout, the timeline at a scale, the skyfield in a projection.
  └─> toLayoutOptionSlug({ layout, projection, scale, }: LayoutPick & { layout: LayoutName; }): string [projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-layout-names/use-layout-names.ts:74]
     ↳ The row of the Layout menu ticked for a layout: the timeline's by its scale, the skyfield's by its projection.
```

**225. `select`** — depth 2 · orphan-root

```text
🚀 select(…): LayoutQueryValue [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query.ts:53]
  └─> toLayoutValue(parameters: LayoutQueryValue): LayoutQueryValue [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query.ts:167]
     ↳ The layout keys a parsed link names, none being absent rather than undefined.
```

**226. `WeekNavigation`** — depth ≥ 2 · orphan-root

```text
🚀 WeekNavigation(properties: Readonly<WeekNavigationProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/layout-calendar-frame/components/week-navigation/week-navigation.tsx:26]
   ↳ Reports the event calendar's own navigation, which only a child of the calendar can read, to the toolbar above it, and…
  └─> useLayoutEffect(…)(): void [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/layout-calendar-frame/components/week-navigation/week-navigation.tsx:42]
```

**227. `TimelineNavigation`** — depth ≥ 2 · orphan-root

```text
🚀 TimelineNavigation(properties: Readonly<TimelineNavigationProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/timeline-navigation/timeline-navigation.tsx:26]
   ↳ Reports the timeline's own navigation, which only a child of the Gantt can read, to the toolbar above it, and draws…
  └─> useLayoutEffect(…)(): void [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/timeline-navigation/timeline-navigation.tsx:42]
```

**228. `formatDrawnTimes`** — depth 2 · orphan-root

```text
🚀 formatDrawnTimes(start: Date, end: Date): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/calendar-format.utilities.ts:25]
   ↳ Writes the two times of a drawn bar, an instant's once, in the reader's zone.
  └─> formatDrawnTime(date: Date): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/calendar-format.utilities.ts:36]
     ↳ Writes one side of a drawn bar, such as "Mar 4, 10:20 AM".
```

**229. `flatMap(…)`** — depth 2 · orphan-root

```text
🚀 flatMap(…)(…): [string, string][] [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/attribute-lead/attribute-lead-icons.constants.ts:168]
  └─> map(…)([point, mark]: [string, "◉" | "☊" | "☋" | "❄️" | "🔥"]): [string, string] [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/attribute-lead/attribute-lead-icons.constants.ts:169]
```

**230. `buildAttributeItems`** — depth ≥ 2 · orphan-root

```text
🚀 buildAttributeItems(…): EventQueryItem[] [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-attributes/use-event-query-attributes.ts:29]
   ↳ The event's attributes as menu rows; the rule's others are grayed.
  └─> map(…)(…): { checked: boolean; count?: undefined | { picked: number; total: number; } | undefined; direction?: SortOrder | undefined; id: string; onSelect: () => void; depth: number; disabled: boolean; icon: ReactNode; label: string; } [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-attributes/use-event-query-attributes.ts:33]
```

**231. `day`** — depth 2 · orphan-root

```text
🚀 day(day: string): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/event-menu.constants.ts:27]
  └─> formatShortDay(day: string): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/event-menu.constants.ts:13]
     ↳ Writes a `YYYY-MM-DD` day at noon UTC as a short date.
```

**232. `week`** — depth 2 · orphan-root

```text
🚀 week(day: string): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/event-menu.constants.ts:38]
  └─> formatShortDay(day: string): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/event-menu.constants.ts:13]
     ↳ Writes a `YYYY-MM-DD` day at noon UTC as a short date.
```

**233. `listEventAttributes`** — depth 2 · orphan-root

```text
🚀 listEventAttributes(…): EventQueryAttribute[] [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-menu/use-event-query-menu.ts:77]
   ↳ The attributes an event carries, each attribute field first and its values in rank order.
  └─> toQueryAttribute(field: EventGroupField, value: AttributeValue): EventQueryAttribute [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-menu/use-event-query-menu.ts:130]
     ↳ One attribute as a menu offers it, with its lead symbol.
```

**234. `listTimingPicks`** — depth ≥ 2 · orphan-root

```text
🚀 listTimingPicks(…): { detail: string; icon: string; id: string; label: string; pick: EventQueryPick; }[] [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-filter/hooks/use-timing-picks/use-timing-picks.ts:30]
   ↳ The timing rules an event can be filtered to: days, start weekday and hour, duration.
  └─> range(day: string): EventQueryPick [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-filter/hooks/use-timing-picks/use-timing-picks.ts:42]
```

**235. `describe`** — depth ≥ 2 · orphan-root

```text
🚀 describe(…): { checked: boolean; id: string; onSelect: () => void; } [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-filter/use-event-query-filter.ts:49]
  └─> toAttributePick(attribute: Readonly<EventQueryAttribute>): EventQueryPick [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-filter/use-event-query-filter.ts:107]
     ↳ The rule that adds the attribute to its field's values.
```

**236. `describe`** — depth 2 · orphan-root

```text
🚀 describe(…): { checked: boolean; id: string; onSelect: () => void; } [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-group/use-event-query-group.ts:57]
  └─> select(id: string): () => void [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-group/use-event-query-group.ts:48]
```

**237. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(next: string[]): void [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/components/event-menu-submenu/event-menu-submenu.tsx:93]
  └─> find(…)(item: EventQueryItem): boolean [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/components/event-menu-submenu/event-menu-submenu.tsx:99]
```

**238. `toFullDay`** — depth 2 · orphan-root

```text
🚀 toFullDay(day: string): Omit<TimelineAxisPart, "span"> [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-timeline-skeleton/hooks/use-timeline-axis/use-timeline-axis.ts:178]
   ↳ The day itself, in full: `Wednesday, December 30, 2026`.
  └─> formatDay(day: string, options: Intl.DateTimeFormatOptions): string [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-timeline-skeleton/hooks/use-timeline-axis/use-timeline-axis.ts:78]
     ↳ Writes a `YYYY-MM-DD` day.
```

**239. `toFullMonth`** — depth 2 · orphan-root

```text
🚀 toFullMonth(day: string): Omit<TimelineAxisPart, "span"> [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-timeline-skeleton/hooks/use-timeline-axis/use-timeline-axis.ts:193]
   ↳ The month a day is in, in full: `December 2026`.
  └─> formatDay(day: string, options: Intl.DateTimeFormatOptions): string [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-timeline-skeleton/hooks/use-timeline-axis/use-timeline-axis.ts:78]
     ↳ Writes a `YYYY-MM-DD` day.
```

**240. `toMonth`** — depth 2 · orphan-root

```text
🚀 toMonth(day: string): Omit<TimelineAxisPart, "span"> [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-timeline-skeleton/hooks/use-timeline-axis/use-timeline-axis.ts:212]
   ↳ The month a day is in: `Dec`.
  └─> formatDay(day: string, options: Intl.DateTimeFormatOptions): string [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-timeline-skeleton/hooks/use-timeline-axis/use-timeline-axis.ts:78]
     ↳ Writes a `YYYY-MM-DD` day.
```

**241. `toWeek`** — depth 2 · orphan-root

```text
🚀 toWeek(day: string): Omit<TimelineAxisPart, "span"> [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-timeline-skeleton/hooks/use-timeline-axis/use-timeline-axis.ts:243]
   ↳ The week a day is in: `W50 Dec 6 - 12`, numbered from the week holding January 1, not as ISO weeks are.
  └─> addCalendarDays(day: string, count: number): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities.ts:33]
     ↳ The calendar day a number of days after a `YYYY-MM-DD` one, or before it for a negative number.
```

**242. `SkeletonBody`** — depth ≥ 2 · orphan-root

```text
🚀 SkeletonBody(properties: Readonly<SkeletonBodyProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-body/skeleton-body.tsx:31]
   ↳ Draws the body of the skeleton for one layout.
  └─> isMetricLayout(layout: LayoutName | undefined): layout is MetricLayoutName [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/layout-names.utilities.ts:41]
     ↳ Whether a layout measures the events, drawing metrics and not the events.
```

**243. `next`** — depth ≥ 2 · orphan-root

```text
🚀 next(): void [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:101]
  └─> apply(range: { first: string; last: string; }): void [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:96]
```

**244. `prev`** — depth ≥ 2 · orphan-root

```text
🚀 prev(): void [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:104]
  └─> apply(range: { first: string; last: string; }): void [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:96]
```

**245. `today`** — depth ≥ 2 · orphan-root

```text
🚀 today(): void [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:108]
  └─> apply(range: { first: string; last: string; }): void [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:96]
```

**246. `SkyfieldHoverAttributes`** — depth 2 · orphan-root

```text
🚀 SkyfieldHoverAttributes(properties: Readonly<SkyfieldHoverAttributesProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/components/skyfield-hover-card/components/skyfield-hover-attributes/skyfield-hover-attributes.tsx:19]
   ↳ Names a body's skyfield attributes: its dignity beside a dot of its color, and its phase beside an outline of its shape.
  └─> map(…)({ color, points, text }: SkyfieldHoverCardAttribute): JSX.Element [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/components/skyfield-hover-card/components/skyfield-hover-attributes/skyfield-hover-attributes.tsx:41]
```

**247. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(…): SkyfieldHitItem[] [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hit-index/hooks/use-skyfield-hit-items/use-skyfield-hit-items.ts:66]
  └─> listChordItems({ aspects, eclipses, }: SkyfieldView): SkyfieldHitChord[] [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hit-index/hooks/use-skyfield-hit-items/use-skyfield-hit-items.ts:96]
     ↳ The aspect chords, then each eclipse's from the Sun to the Moon.
```

**248. `buildSkyfieldHitIndex`** — depth 2 · orphan-root

```text
🚀 buildSkyfieldHitIndex(items: readonly SkyfieldHitItem[], cellSize: number): SkyfieldHitIndex [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hit-index/hooks/use-skyfield-hit-search/use-skyfield-hit-search.ts:52]
   ↳ Buckets the dots by cell; boxes and lines, being few, are all read.
  └─> toCellKey(column: number, row: number): number [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hit-index/hooks/use-skyfield-hit-search/use-skyfield-hit-search.ts:326]
     ↳ One number for a grid cell.
```

**249. `select`** — depth 2 · orphan-root

```text
🚀 select(…): SkyfieldTarget | undefined [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/use-skyfield-target.ts:24]
  └─> parseSkyfieldTarget(value: unknown): SkyfieldTarget | undefined [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/skyfield-target.utilities.ts:8]
     ↳ Reads a `skyfield.focus` value, or nothing when it names no known target.
```

**250. `writePending`** — depth ≥ 2 · orphan-root

```text
🚀 writePending(…): void [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-pending-write/use-skyfield-pending-write.ts:105]
   ↳ Writes what a gesture previewed now, rather than when its wait ends.
  └─> cancelPendingWrite(state: SkyfieldExplorerState): void [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-pending-write/use-skyfield-pending-write.ts:99]
     ↳ Drops the write a gesture is waiting to make.
```

**251. `move`** — depth ≥ 2 · orphan-root

```text
🚀 move(…): boolean [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-pinch/use-skyfield-pinch.ts:54]
  └─> measureSpread(fingers: ReadonlyMap<number, Readonly<{ x: number; y: number; }>>): number [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-pinch/use-skyfield-pinch.ts:100]
     ↳ The distance between the first two fingers down.
```

**252. `press`** — depth ≥ 2 · orphan-root

```text
🚀 press(event: PointerEvent<HTMLDivElement>, readFieldOfView: () => number): boolean [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-pinch/use-skyfield-pinch.ts:71]
  └─> measureSpread(fingers: ReadonlyMap<number, Readonly<{ x: number; y: number; }>>): number [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-pinch/use-skyfield-pinch.ts:100]
     ↳ The distance between the first two fingers down.
```

**253. `listener`** — depth ≥ 2 · orphan-root

```text
🚀 listener(event: WheelEvent): void [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-surface-gestures/use-skyfield-surface-gestures.ts:119]
  └─> handleWheelGesture(…): void [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-surface-gestures/use-skyfield-surface-gestures.ts:339]
     ↳ Handles wheel/pinch zoom and two-finger wheel panning.
```

**254. `onPointerDown`** — depth ≥ 2 · orphan-root

```text
🚀 onPointerDown(event: PointerEvent<HTMLDivElement>): void [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-surface-gestures/use-skyfield-surface-gestures.ts:219]
  └─> press(…)(): number [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-surface-gestures/use-skyfield-surface-gestures.ts:228]
```

**255. `onPointerMove`** — depth ≥ 2 · orphan-root

```text
🚀 onPointerMove(event: PointerEvent<HTMLDivElement>): void [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-surface-gestures/use-skyfield-surface-gestures.ts:246]
  └─> move(…)(degrees: number): void [projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-surface-gestures/use-skyfield-surface-gestures.ts:247]
```

**256. `week`** — depth 2 · orphan-root

```text
🚀 week(key: string): string [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.constants.ts:32]
  └─> formatCalendarDay(day: string): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/calendar-format.utilities.ts:11]
     ↳ Writes a `YYYY-MM-DD` day in full, such as "Wednesday, March 4, 2026".
```

**257. `applyEvents`** — depth 2 · orphan-root

```text
🚀 applyEvents(…): GroupFacetsStore [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-group-facet-store/calendar-group-store.utilities.ts:25]
   ↳ The store with a page of a group's events added: a later page follows the events kept; any other changes nothing.
  └─> mergeEvents(…): GroupFacetsStore [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-group-facet-store/calendar-group-store.utilities.ts:115]
     ↳ The store with a page of a group's events added, on the same query: a page that is not later changes nothing.
```

**258. `mergeFacets`** — depth 2 · orphan-root

```text
🚀 mergeFacets(…): GroupFacetsStore [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-facet-merging/use-facet-merging.ts:32]
   ↳ The store with the facets of every read made since added.
  └─> mergePages(store: GroupFacetsStore, pages: readonly GroupPageRead[]): GroupFacetsStore [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-group-facet-store/calendar-group-store.utilities.ts:142]
     ↳ The store with pages added: a later page of a facet follows those kept, an older one changes nothing, and events keep…
```

**259. `combineReads`** — depth 2 · orphan-root

```text
🚀 combineReads(…): { errors: (Error | null)[]; reads: GroupBatchRead[]; } [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-open-group-reads/use-open-group-reads.ts:109]
   ↳ The pages answered, and each query's error unless it is being sent again.
  └─> map(…)(result: UseQueryResult<GroupBatchRead>): Error | null [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-open-group-reads/use-open-group-reads.ts:114]
```

**260. `indexPlacedEvents`** — depth 2 · orphan-root

```text
🚀 indexPlacedEvents(store: GroupFacetsStore): Map<string, Map<string, LoadedEvents>> [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/use-group-facets.ts:95]
   ↳ The events read for one place alone, by group and then by place.
  └─> toGroupId(id: string): string [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities.ts:116]
     ↳ A group's own id, without the place a year's read keeps before it.
```

**261. `CalendarOpenGroups`** — depth 2 · orphan-root

```text
🚀 CalendarOpenGroups(properties: Readonly<CalendarOpenGroupsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-open-groups/calendar-open-groups.tsx:45]
   ↳ Draws a day's groups as pills, placeholders while unread; an open one, by its place's state, is a tinted card of what…
  └─> isOpenAt(open: ReadonlySet<string>, place: string, groupId: string): boolean [projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities.ts:25]
     ↳ Whether a group is open in a place: by its own choice there, else its facet's, else the whole place's, else…
```

**262. `OpenLayoutOptions`** — depth 2 · orphan-root

```text
🚀 OpenLayoutOptions(properties: Readonly<OpenLayoutOptionsProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/open-layout-options/open-layout-options.tsx:31]
   ↳ A right-click menu's options opening a day in the day, week, month or year, the one on screen left out.
  └─> filter(…)(level: "day" | "month" | "week" | "year"): boolean [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/open-layout-options/open-layout-options.tsx:39]
```

**263. `CalendarGridRow`** — depth ≥ 2 · orphan-root

```text
🚀 CalendarGridRow(properties: Readonly<CalendarGridRowProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/components/calendar-grid-row/calendar-grid-row.tsx:43]
   ↳ Draws a row above the hours, which scrolls sideways with the others, and of its cells only those near the screen.
  └─> map(…)({ index, span }: { index: number; span: GridSpan; }): JSX.Element [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/components/calendar-grid-row/calendar-grid-row.tsx:91]
```

**264. `CalendarGridHours`** — depth 2 · orphan-root

```text
🚀 CalendarGridHours(properties: Readonly<CalendarGridHoursProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/components/calendar-grid-hours/calendar-grid-hours.tsx:33]
   ↳ Draws the hours of every day beside their labels, with the present's line over them.
  └─> flatMap(…)(this: undefined, day: HourDay): readonly HourColumn[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/components/calendar-grid-hours/calendar-grid-hours.tsx:48]
```

**265. `createAttributeIndex`** — depth 2 · orphan-root

```text
🚀 createAttributeIndex(fields: readonly EventGroupField[]): AttributeIndex [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/hooks/use-attribute-index/use-attribute-index.ts:29]
   ↳ Indexes the event group fields: each attribute field, over its values, in rank order.
  └─> indexFieldAttributes(…): void [projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/hooks/use-attribute-index/use-attribute-index.ts:47]
     ↳ Records one attribute field and its values, which arrive in rank order.
```

**266. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(_data: unknown, index: number): void [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/chart-plot/chart-plot.tsx:121]
  └─> handleClick(index: number): void [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/chart-plot/chart-plot.tsx:59]
```

**267. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(_data: unknown, index: number): void [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/chart-plot/chart-plot.tsx:137]
  └─> handleClick(index: number): void [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/chart-plot/chart-plot.tsx:59]
```

**268. `MetricChart`** — depth 2 · orphan-root

```text
🚀 MetricChart(properties: Readonly<MetricChartProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-charts/components/metric-chart/metric-chart.tsx:36]
   ↳ Renders a metric's chart: its icon, name and sort button, a column per group, and the groups as buttons.
  └─> map(…)(bar: ChartBar): JSX.Element [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-charts/components/metric-chart/metric-chart.tsx:93]
```

**269. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-charts/hooks/use-layout-database-charts/hooks/use-chart-list/use-chart-list.ts:59]
  └─> onSortChange(…)(held: readonly SortingFacetInput[]): SortingFacetInput[] | undefined [projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-charts/hooks/use-layout-database-charts/hooks/use-chart-list/use-chart-list.ts:60]
```

**270. `moveListItem`** — depth 2 · orphan-root

```text
🚀 moveListItem<Item>(list: readonly Item[], index: number, step: -1 | 1): Item[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-column-head/hooks/use-facet-menu/use-facet-menu.ts:32]
   ↳ The list with the item at an index moved one place left or right; unchanged when the move would leave it.
  └─> filter(…)(_: Item, position: number): boolean [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-column-head/hooks/use-facet-menu/use-facet-menu.ts:44]
```

**271. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-column-head/hooks/use-sort-columns/use-sort-columns.ts:107]
  └─> onSortChange(…)(held: readonly SortingFacetInput[]): SortingFacetInput[] | undefined [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-column-head/hooks/use-sort-columns/use-sort-columns.ts:108]
```

**272. `onSort`** — depth ≥ 2 · orphan-root

```text
🚀 onSort(direction: SortOrder): void [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-column-head/hooks/use-sort-columns/use-sort-columns.ts:113]
  └─> onSortChange(…)(held: readonly SortingFacetInput[]): SortingFacetInput[] [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-column-head/hooks/use-sort-columns/use-sort-columns.ts:114]
```

**273. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-column-head/hooks/use-table-column-heads/use-table-column-heads.ts:64]
  └─> filter(…)(id: string): boolean [projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-column-head/hooks/use-table-column-heads/use-table-column-heads.ts:65]
```

**274. `colorOf`** — depth 2 · orphan-root

```text
🚀 colorOf(event: CalendarEventRecord): string | null [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/hooks/use-paint-attributes/use-paint-attributes.ts:41]
  └─> find(…)(color: string | undefined): color is string [projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/hooks/use-paint-attributes/use-paint-attributes.ts:44]
```

**275. `onChange`** — depth 2 · orphan-root

```text
🚀 onChange(…): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/use-calendar-query.ts:81]
  └─> toEntry({ filtering, grouping, selecting, sorting, viewing, }: QueryState): unknown[] [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/use-calendar-query.ts:157]
     ↳ What of a state, when it changes, is a new history entry.
```

**276. `onPageChange`** — depth 2 · orphan-root

```text
🚀 onPageChange({ page, size, }: { page: number; size: number; }): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/use-calendar-query.ts:96]
  └─> defaultPage(): { page: number; size: number; } [projects/caelundas/caelundas-web/src/components/query-bar/query-string.utilities.ts:39]
     ↳ The table's page and size a link naming neither stands for.
```

**277. `search`** — depth 2 · orphan-root

```text
🚀 search(…): { filtering?: undefined | { rules: readonly QueryFilterRule[]; } | undefined; selecting?: undefined | { attributes: readonly string[]; metrics?: readonly string[] | undefined; } | undefined; ... 38 more ...; pagination: { ...; } | undefined; } [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/use-calendar-query.ts:104]
  └─> find(…)(offered: 100 | 250 | 500 | 1000): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/use-calendar-query.ts:112]
```

**278. `onPress`** — depth ≥ 2 · orphan-root

```text
🚀 onPress(): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/use-calendar-query.ts:178]
  └─> filter(…)(slug: string): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/use-calendar-query.ts:182]
```

**279. `listShown`** — depth ≥ 2 · orphan-root

```text
🚀 listShown(…): Set<string> [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-sky-rows/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:24]
  └─> listShownFigures(…): Set<string> [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-sky-rows/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:61]
     ↳ The names of the constellations a choice of figures draws.
```

**280. `toResetChange`** — depth 2 · orphan-root

```text
🚀 toResetChange(): SkySearchChange [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-sky-rows/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:131]
   ↳ The change the Default button makes: every key the menu sets, removed.
  └─> map(…)(key: keyof SkyfieldParameters): [keyof SkyfieldParameters, undefined] [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-sky-rows/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:132]
```

**281. `toSkyParameterChange`** — depth 2 · orphan-root

```text
🚀 toSkyParameterChange(key: SkyParameterKey, value: number | string): SkySearchChange [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-sky-rows/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:139]
   ↳ The change that writes one setting, or removes it when it is set back to its default, so a link names only what differs.
  └─> isDefault(key: SkyParameterKey, value: number | string): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-sky-rows/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:50]
     ↳ Whether a value is its key's default, a color in any case.
```

**282. `onValueChange`** — depth ≥ 2 · orphan-root

```text
🚀 onValueChange(next: string[]): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-focus/use-skyfield-focus.ts:67]
  └─> parseSkyfieldTarget(value: unknown): SkyfieldTarget | undefined [projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/skyfield-target.utilities.ts:8]
     ↳ Reads a `skyfield.focus` value, or nothing when it names no known target.
```

**283. `onPick`** — depth ≥ 2 · orphan-root

```text
🚀 onPick(picked: string): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:155]
  └─> toCenterChange(…): Partial<Pick<SkyfieldParameters, keyof SkyfieldParameters>> [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:444]
     ↳ The change that centers a map's pole or equator; none on an ellipse.
```

**284. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:165]
  └─> stepAltitude(delta: number): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:135]
```

**285. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:171]
  └─> stepAltitude(delta: number): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:135]
```

**286. `onValueChange`** — depth ≥ 2 · orphan-root

```text
🚀 onValueChange(next: string[]): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:257]
  └─> find(…)(item: string): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:258]
```

**287. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:380]
  └─> stepZoom(factor: number): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:312]
```

**288. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:386]
  └─> stepZoom(factor: number): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:312]
```

**289. `PanelSelect`** — depth 2 · orphan-root

```text
🚀 PanelSelect(properties: Readonly<PanelSelectProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/components/panel-select/panel-select.tsx:23]
   ↳ Renders the device's own select, with its arrow inset as the buttons' icons are.
  └─> map(…)(option: Readonly<{ label: string; value: string; }>): JSX.Element [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/components/panel-select/panel-select.tsx:62]
```

**290. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(next: string): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/components/skyfield-player/skyfield-player.tsx:72]
  └─> find(…)(…): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/components/skyfield-player/skyfield-player.tsx:74]
```

**291. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(next: string): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/components/skyfield-preset-select/skyfield-preset-select.tsx:47]
  └─> find(…)({ value }: { label: string; menu: QueryMenuModel; value: string; }): boolean [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/components/skyfield-preset-select/skyfield-preset-select.tsx:49]
```

**292. `onValueChange`** — depth ≥ 2 · orphan-root

```text
🚀 onValueChange(value: number): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/hooks/use-skyfield-dials/use-skyfield-dials.ts:58]
  └─> pan(moved: Partial<SkyfieldViewPosition>): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/hooks/use-skyfield-dials/use-skyfield-dials.ts:43]
```

**293. `onValueChange`** — depth ≥ 2 · orphan-root

```text
🚀 onValueChange(value: number): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/hooks/use-skyfield-dials/use-skyfield-dials.ts:70]
  └─> pan(moved: Partial<SkyfieldViewPosition>): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/hooks/use-skyfield-dials/use-skyfield-dials.ts:43]
```

**294. `onValueChange`** — depth ≥ 2 · orphan-root

```text
🚀 onValueChange(value: number): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/hooks/use-skyfield-dials/use-skyfield-dials.ts:81]
  └─> toFieldOfView(place: number): number [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/hooks/use-skyfield-dials/use-skyfield-dials.ts:110]
     ↳ The field of view at a place on the zoom slider.
```

**295. `toText`** — depth ≥ 2 · orphan-root

```text
🚀 toText(value: number): string [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/hooks/use-skyfield-dials/use-skyfield-dials.ts:88]
  └─> toFieldOfView(place: number): number [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/hooks/use-skyfield-dials/use-skyfield-dials.ts:110]
     ↳ The field of view at a place on the zoom slider.
```

**296. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(event: KeyboardEvent<HTMLDivElement>): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/skyfield-panel.tsx:76]
  └─> closeChoices(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/skyfield-panel.tsx:44]
```

**297. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(next: string[]): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/skyfield-panel.tsx:90]
  └─> closeChoices(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/skyfield-panel.tsx:44]
```

**298. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(attribute: Attribute): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/hooks/use-calendar-catalog/use-calendar-catalog.ts:132]
  └─> toGlyph({ icon, name, slug }: Attribute, parent: Attribute | undefined): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/hooks/use-calendar-catalog/use-calendar-catalog.ts:201]
     ↳ An attribute's glyph: a root's heads its attributes, a value's is its own.
```

**299. `NotificationEstimate`** — depth 2 · orphan-root

```text
🚀 NotificationEstimate(properties: Readonly<NotificationEstimateProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/notification-estimate/notification-estimate.tsx:18]
   ↳ Renders how many notifications a query would send, counted only while drawn.
  └─> useNotificationEstimate(…): UseNotificationEstimateResult [projects/caelundas/caelundas-web/src/components/query-bar/components/notification-estimate/hooks/use-notification-estimate/use-notification-estimate.ts:16]
     ↳ Asks how many notifications a query would send in its first 30 days from now on.
```

**300. `SummaryTime`** — depth 2 · orphan-root

```text
🚀 SummaryTime(properties: Readonly<SummaryTimeProperties>): ReactNode [projects/caelundas/caelundas-web/src/components/query-bar/components/summary-time/summary-time.tsx:25]
   ↳ Renders the daily summary's time field, told of as it is left or Enter is pressed, since a browser reports each digit.
  └─> useEffect(…)(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/summary-time/summary-time.tsx:46]
```

**301. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous({ key }: KeyboardEvent<HTMLInputElement>): void [projects/caelundas/caelundas-web/src/components/query-bar/components/summary-time/summary-time.tsx:74]
  └─> commit(): void [projects/caelundas/caelundas-web/src/components/query-bar/components/summary-time/summary-time.tsx:37]
```

**302. `search`** — depth ≥ 2 · orphan-root

```text
🚀 search(…): { filtering?: undefined | { rules: readonly QueryFilterRule[]; } | undefined; pagination?: undefined | { page: number; size: number; } | undefined; selecting?: undefined | { attributes: readonly string[]; metrics?: readonly string[] | undefined; } | undefined; ... 37 more ...; layout?: "calendar-day" | ... 10 more .... [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notification-query/use-notification-query.ts:86]
  └─> toLink(next: CalendarSearch): string [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notification-query/use-notification-query.ts:29]
```

**303. `subscribe`** — depth 2 · orphan-root

```text
🚀 subscribe(serverKey: string): Promise<PushAddress> [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notifications/hooks/use-push-browser/use-push-browser.ts:90]
   ↳ Asks the person's permission, and the push service for an address.
  └─> requestAddress(serverKey: string): Promise<PushSubscription> [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notifications/hooks/use-push-browser/use-push-browser.ts:72]
     ↳ Asks the push service for an address, in place of one made with an earlier server key.
```

**304. `onSuccess`** — depth ≥ 2 · orphan-root

```text
🚀 onSuccess(…): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notifications/use-notifications.ts:87]
  └─> keep(next: NotificationsQuery["notifications"]["subscription"]): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notifications/use-notifications.ts:53]
```

**305. `onExtend`** — depth ≥ 2 · orphan-root

```text
🚀 onExtend(request: NotificationRequest): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/use-notifications-row.ts:68]
  └─> send(…)(): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/use-notifications-row.ts:72]
```

**306. `onPick`** — depth ≥ 2 · orphan-root

```text
🚀 onPick(leaf: string): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-sky-rows/hooks/use-display-sky/hooks/use-display-projection/use-display-projection.ts:63]
  └─> find(…)(…): boolean [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-sky-rows/hooks/use-display-sky/hooks/use-display-projection/use-display-projection.ts:65]
```

**307. `onPick`** — depth ≥ 2 · orphan-root

```text
🚀 onPick(leaf: string): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-sky-rows/hooks/use-display-sky/use-display-sky.ts:42]
  └─> pickLeaf(leaf: string, tools: SkyTools): void [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-sky-rows/hooks/use-display-sky/use-display-sky.ts:66]
     ↳ Writes a pick of a switch to the link.
```

**308. `findPagePlace`** — depth 2 · orphan-root

```text
🚀 findPagePlace(…): PageData | null [projects/caelundas/caelundas-web/src/components/calendar-page/hooks/use-loaded-read/use-loaded-read.ts:45]
   ↳ Where the table stands among its pages: its events' page, or its top facet's when it is grouped and the load was for it.
  └─> isPagedLayout(layout: LayoutName | undefined): layout is PagedLayoutName [projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/layout-names.utilities.ts:53]
     ↳ Whether a layout lists its events a page at a time: the table, the list and the grid.
```

**309. `getRouter`** — depth 2 · orphan-root

```text
🚀 getRouter(): Router<typeof routeTree, "never", true> [projects/caelundas/caelundas-web/src/router.tsx:13]
   ↳ Creates the application router, which TanStack Start calls once per request on the server and once on the client.
  └─> createQueryClient(): QueryClient [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:51]
     ↳ Makes the client that keeps each read, shares those in flight and retries what may pass.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `SkyfieldCanvas` | 8 | `useSkyfieldStore`, `useSkyfieldView`, `useSkyfieldWheel`, `useSkyfieldBodies`, `useSkyfieldShapes`, `useSkyfieldPaint`, `useLayoutEffect(…)`, `useLayoutEffect(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/skyfield-canvas.tsx:31` |
| `useSkyfieldMotionLoop` | 8 | `useSkyfieldEasing`, `useSkyfieldMotionTargets`, `useSkyfieldFraming`, `useSkyfieldProjection`, `useSkyfieldPlayback`, `useSkyfieldGeometry`, `useSkyfieldStore`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/hooks/use-skyfield-motion-loop/use-skyfield-motion-loop.ts:51` |
| `queryFn` | 8 | `toEventFilterInput`, `findValuedAttributes`, `readEveryEvent`, `addCalendarDays`, `readCalendarEvents`, `toCalendarEventsInput`, `withoutHorizon`, `listBodySlugs` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-request-input/hooks/use-skyfield-overlays/use-skyfield-overlays.ts:60` |

<details>
<summary>998 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `useSkyfield` | 8 | `useSkyfieldLink`, `useSkyfieldGeometry`, `useSkyfieldPlayback`, `useSkyfieldQueue`, `useSkyfieldRequestInput`, `useMemo(…)`, `useEffect(…)`, `useSkyfieldRequests` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/use-skyfield.ts:23` |
| `useSkyfieldAspectEvent` | 8 | `readActiveTimeMs`, `formatCalendarDay`, `useSkyfieldGeometry`, `useSkyfieldStore`, `useMemo(…)`, `calendarEventsOptions`, `toCalendarEventsInput`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-aspect-event/use-skyfield-aspect-event.ts:31` |
| `findSkyfieldHit` | 8 | `listCandidates`, `measureDistance`, `readReach`, `parseSkyfieldTarget`, `formatFocus`, `readMagnitude`, `readRank`, `pickByRank` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hit-index/hooks/use-skyfield-hit-search/use-skyfield-hit-search.ts:108` |
| `useSkyfieldSurfaceGestures` | 8 | `useSkyfieldGesturePreview`, `useSkyfieldTargetLinks`, `useSkyfieldPinch`, `useMemo(…)`, `useMemo(…)`, `useEffect(…)`, `useEffect(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-surface-gestures/use-skyfield-surface-gestures.ts:27` |
| `LayoutSkyfield` | 8 | `useSkyfieldStore`, `useSkyfieldPlayback`, `useRangeDates`, `useRangeNavigation`, `useSkyfieldHitIndex`, `useSkyfieldExplorer`, `useEffect(…)`, `useSkyfieldRangePlayback` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/layout-skyfield.tsx:41` |
| `useOpenGroupReads` | 8 | `useFacetMerging`, `usePageQueries`, `useMemo(…)`, `withOpened`, `useMemo(…)`, `useCallback(…)`, `useCallback(…)`, `find(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-open-group-reads/use-open-group-reads.ts:26` |
| `useGridScroll` | 8 | `useEffectEvent(…)`, `useEffectEvent(…)`, `useEffectEvent(…)`, `useEffectEvent(…)`, `useLayoutEffect(…)`, `useEffect(…)`, `useEffect(…)`, `toPeriodWindow` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/hooks/use-grid-scroll/use-grid-scroll.ts:37` |
| `useHourDays` | 8 | `useCalendarDays`, `useKeyedGroups`, `useOpenPlaces`, `useMemo(…)`, `useMemo(…)`, `useCallback(…)`, `useMemo(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/hooks/use-hour-days/use-hour-days.ts:41` |
| `useNearWeeks` | 8 | `useMemo(…)`, `listWeeks`, `map(…)`, `map(…)`, `useMemo(…)`, `filter(…)`, `useMemo(…)`, `find(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-near-weeks/use-near-weeks.ts:26` |
| `useRowLayout` | 8 | `useTableGroupRow`, `useEventLabel`, `usePendingContents`, `useEventColors`, `useGanttEvents`, `useUngroupedRows`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-rows/hooks/use-row-layout/use-row-layout.ts:35` |
| `LayoutTimeline` | 8 | `useMemo(…)`, `useLayoutOpen`, `useGroupFacets`, `useLayoutSync`, `useLayoutPaging`, `useLayoutTimelineRows`, `useLayoutTimeline`, `useLayoutTimelineTree` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/layout-timeline.tsx:102` |
| `useQueryLink` | 8 | `useStatedQuery`, `useShownView`, `useDateRules`, `useCalendarDays`, `useDisplayLink`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/hooks/use-query-link/use-query-link.ts:62` |
| `useCallback(…)` | 8 | `listMissingRules`, `toStripFilter`, `readDates`, `toStatedSearch`, `resolveMetrics`, `readSelectedMetrics`, `toSelectSearch`, `toSelecting` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/hooks/use-query-link/use-query-link.ts:124` |
| `useCalendarQuery` | 8 | `useMetricCatalog`, `useMemo(…)`, `useQueryLink`, `useCalendarDays`, `useLayoutNames`, `readLayoutColumns`, `defaultPage`, `toSymbolsFacet` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/use-calendar-query.ts:30` |
| `useSkyfieldNavigation` | 8 | `useSkyfieldGeometry`, `useSkyfieldPlayback`, `useStepperStrip`, `buildPlaybackStrip`, `buildAltitudeStrip`, `buildLongitudeStrip`, `buildZoomStrip`, `formatPlaybackTimestamp` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:59` |
| `useSkyfieldStrips` | 8 | `useSkyfieldSettings`, `useSkyfieldControls`, `useSkyfieldTarget`, `useSkyfieldStripSources`, `useSkyfieldFocusMenu`, `useSkyfieldFocus`, `useSkyfieldViewedSettings`, `useSkyfieldNavigation` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/use-skyfield-strips.ts:19` |
| `QueryBar` | 8 | `useCalendarQuery`, `useCalendarCatalog`, `useHiddenStrips`, `useNotificationsRow`, `useSkyRows`, `useExportRows`, `useGroupCapabilities`, `useLayoutQuery` | `projects/caelundas/caelundas-web/src/components/query-bar/query-bar.tsx:52` |
| `useIndexCalendar` | 8 | `readOpeningLayout`, `readDay`, `useAttributeIndex`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)`, `readDisplay` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-index-calendar/use-index-calendar.ts:41` |
| `readEvents` | 8 | `readEveryEvent`, `isLoadedWithoutEvents`, `isPagedLayout`, `findEventPage`, `toDays`, `toPageQuery`, `isHourLayout`, `readHourEvents` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/calendar-reads.utilities.ts:69` |
| `loadCalendar` | 8 | `readBasics`, `resolveQueries`, `resolveTreeInputs`, `planGroupTree`, `readGroupTree`, `readEvents`, `readLayoutMetrics`, `describeLoad` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/calendar-loader.utilities.ts:65` |
| `projectSkyfield` | 7 | `projectMarks`, `projectChords`, `projectCurves`, `selectBorders`, `wrapCurves`, `computeMoonPhase`, `projectStars` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/use-skyfield-view.ts:263` |
| `useSkyfieldCamera` | 7 | `useSkyfieldOverrides`, `useSkyfieldGeometry`, `useSkyfieldIncoming`, `useSkyfieldMotionLoop`, `useSkyfieldMotion`, `useSkyfieldCameraRedraw`, `useSkyfieldCameraFollow` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/use-skyfield-camera.ts:32` |
| `initializeScanState` | 7 | `listWideAlternatives`, `readFilterHints`, `filter(…)`, `listPortionSlugs`, `expandBodyHint`, `seedDomainHint`, `seedSignHint` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-almanac/use-skyfield-almanac.ts:158` |
| `toCalendarEventsInput` | 7 | `readColumnsAndMeasures`, `listSelectedAttributes`, `shiftPreviousDays`, `toDayClauses`, `listClauses`, `toGroupingPart`, `toPagination` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/calendar-events-api.utilities.ts:123` |
| `useMemo(…)` | 7 | `getTimelineDays`, `listDays`, `listColumns`, `toOpening`, `map(…)`, `listHeadings`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-timeline-skeleton/hooks/use-timeline-axis/use-timeline-axis.ts:39` |
| `LayoutTimelineSkeleton` | 7 | `useListKeys`, `useTimelineAxis`, `useLayoutEffect(…)`, `map(…)`, `map(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-timeline-skeleton/layout-timeline-skeleton.tsx:33` |
| `useSkyfieldHover` | 7 | `useSkyfieldStore`, `useSkyfieldHitItems`, `useSkyfieldHitSearch`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hover/use-skyfield-hover.ts:26` |
| `useSkyfieldPendingWrite` | 7 | `useSkyfieldParameters`, `useSkyfieldTargetLinks`, `useSkyfieldGeometry`, `useSkyfieldStore`, `useCallback(…)`, `useCallback(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-pending-write/use-skyfield-pending-write.ts:28` |
| `toGroupPage` | 7 | `createEmptyMetricMap`, `readPreviousByKey`, `readEventCounts`, `readColumnCountsEntry`, `readMetricValuesEntry`, `findInsertIndex`, `buildCompareOnlyNode` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/use-group-facets.utilities.ts:33` |
| `readFacet` | 7 | `toCalendarEventsInput`, `toOpenGroupCall`, `toCountCalls`, `readCountRows`, `readCalendarEvents`, `toGroupPage`, `applyCounts` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/group-pages-api.utilities.ts:38` |
| `useGroupFacets` | 7 | `useOpenGroupReads`, `useExpandAllRead`, `useGroupFacetStore`, `useMemo(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/use-group-facets.ts:28` |
| `LayoutCalendar` | 7 | `useNearWeeks`, `useLayoutOpen`, `useGroupFacets`, `useLayoutPaging`, `useLayoutCalendarGroups`, `useNamedGroups`, `useLayoutSync` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/layout-calendar.tsx:35` |
| `useLayoutMetricGroups` | 7 | `useMetricCatalog`, `usePendingContents`, `useKeptGroups`, `useMetricTree`, `useMemo(…)`, `useMetricExpansion`, `useMetricGroupRows` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-layout-metric-groups/use-layout-metric-groups.ts:31` |
| `LayoutDatabaseTotals` | 7 | `useLayoutOpen`, `useRangeNavigation`, `useGroupFacets`, `useLayoutSync`, `useLayoutMetricGroups`, `useLayoutDatabaseTotals`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/layout-database-totals.tsx:28` |
| `toLayoutAttributes` | 7 | `isPagedLayout`, `isMetricLayout`, `getSelectedColumnIds`, `isOfferedGroup`, `toLayoutAttribute`, `isSortableOn`, `toNameColumn` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/hooks/use-calendar-catalog/calendar-attributes.utilities.ts:22` |
| `toDisplaySearch` | 7 | `expandGrouping`, `toLayoutAttributes`, `toShownDisplay`, `isSame`, `toDisplayValue`, `defaultDisplay`, `toKnownSlugs` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/hooks/use-query-link/hooks/use-display-link/use-display-link.ts:46` |
| `useCallback(…)` | 7 | `toSelecting`, `resolveMetrics`, `readSelectedMetrics`, `expandGrouping`, `toLayoutAttributes`, `readRules`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/hooks/use-query-link/use-query-link.ts:73` |
| `useMemo(…)` | 7 | `buildBodiesBranch`, `buildSignsBranch`, `buildConstellationsBranch`, `buildStarsBranch`, `buildAspectsBranch`, `buildEclipsesBranch`, `buildSeasonsBranch` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-focus-menu/use-skyfield-focus-menu.ts:50` |
| `useGroupCapabilities` | 7 | `useLayoutQuery`, `useCalendarDays`, `useMemo(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-group-capabilities/use-group-capabilities.ts:27` |
| `listRows` | 7 | `toContentRow`, `listOtherRows`, `toToggleNote`, `map(…)`, `toSummaryBranch`, `listSubscribedRows`, `toWords` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/use-notifications-row.ts:162` |
| `useSkyfieldDisplay` | 7 | `useSkyfieldSettings`, `useSkyfieldControls`, `buildDisplayItems`, `buildBackdropBranch`, `listBranchLeaves`, `buildDisplayValues`, `every(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-sky-rows/hooks/use-skyfield-display/use-skyfield-display.ts:37` |
| `resolveTableInputs` | 7 | `readSelectedColumns`, `readDisplay`, `readDateView`, `readDates`, `toPageQuery`, `resolveColumns`, `createEventGroupFields` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/calendar-reads.utilities.ts:277` |
| `toQueries` | 7 | `dropMetricSorts`, `toDays`, `toQueriedGrouping`, `isPagedLayout`, `toEventSelectInput`, `readSelectedColumns`, `readDisplay` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/calendar-reads.utilities.ts:330` |
| `readBasics` | 7 | `resolveWindow`, `findAttributes`, `readMetricCatalog`, `expandSearch`, `toCompleteLink`, `refuseBrokenLink`, `chooseMetrics` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/calendar-loader.utilities.ts:214` |
| `anonymous` | 6 | `prepareCanvas`, `paintDots`, `paintGlows`, `paintMark`, `paintPath`, `paintTuning` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-paint/hooks/use-skyfield-painter/use-skyfield-painter.ts:65` |
| `readStroke` | 6 | `isHexadecimalColor`, `isFiniteNumber`, `normalizeHexadecimalColor`, `clampNumber`, `map(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:211` |
| `useSkyfieldCameraFollow` | 6 | `useSkyfieldGeometry`, `useSkyfieldStore`, `useSkyfieldPlayback`, `useSkyfieldEasing`, `useEffect(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-camera-follow/use-skyfield-camera-follow.ts:27` |
| `readSkyfieldPeriod` | 6 | `readOpeningLayout`, `readDateView`, `parseCalendarDate`, `toDays`, `getLayoutDays`, `getRangeDays` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-link/hooks/use-skyfield-period/use-skyfield-period.ts:37` |
| `drainQueue` | 6 | `isStillMounted`, `isSettledRequest`, `fetchSkyfieldFrame`, `isCurrentRequest`, `bufferPlaybackFrame`, `commitSkyfieldFrame` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-queue/use-skyfield-queue.ts:152` |
| `toCompleteLink` | 6 | `hashView`, `toKnownQuery`, `listAttributeKeys`, `listRules`, `listMissingRules`, `toShownFilter` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/use-calendar-query.utilities.ts:75` |
| `useEventIcons` | 6 | `useSymbolIcons`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-glyphs/hooks/use-event-icons/use-event-icons.ts:18` |
| `SkeletonColumns` | 6 | `useDayFormat`, `useAllDay`, `useMemo(…)`, `toLabel`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-body/components/skeleton-columns/skeleton-columns.tsx:41` |
| `useRangeNavigation` | 6 | `useCalendarDays`, `useRangeDates`, `useCallback(…)`, `useCallback(…)`, `useMemo(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:19` |
| `useSkyfieldTarget` | 6 | `useSkyfieldParameters`, `useSkyfieldStore`, `useSkyfieldTargetLinks`, `useSkyfieldGeometry`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/use-skyfield-target.ts:21` |
| `useSpanGroups` | 6 | `useGridViews`, `usePlacedGroups`, `useMemo(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-span-groups/use-span-groups.ts:18` |
| `CalendarMonthGrid` | 6 | `useCalendarDays`, `useWeekNumber`, `useMemo(…)`, `useMemo(…)`, `useSpanGroups`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/calendar-month-grid.tsx:37` |
| `CalendarAllDay` | 6 | `useAllDay`, `filter(…)`, `usePlaceOpening`, `map(…)`, `flatMap(…)`, `some(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/calendar-all-day.tsx:34` |
| `CalendarHourGrid` | 6 | `useMemo(…)`, `useHourDays`, `useGridWidth`, `useGridGeometry`, `useGridScroll`, `useLabelPlace` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/calendar-hour-grid.tsx:65` |
| `CalendarYearGrid` | 6 | `useCalendarDays`, `useYearPeriods`, `useMemo(…)`, `useSpanGroups`, `toBand`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/layout-calendar-frame/components/calendar-year-grid/calendar-year-grid.tsx:37` |
| `getCalendarReloadKey` | 6 | `toSorted(…)`, `readCalendarSearch`, `readOpeningLayout`, `isPagedLayout`, `isMetricLayout`, `readDisplay` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:151` |
| `LayoutDatabaseCharts` | 6 | `useLayoutOpen`, `useRangeNavigation`, `useGroupFacets`, `useLayoutSync`, `useLayoutMetricGroups`, `useLayoutDatabaseCharts` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-charts/layout-database-charts.tsx:29` |
| `useTableRows` | 6 | `useEventColors`, `useFacetIcons`, `usePendingContents`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table-rows/use-table-rows.ts:27` |
| `LayoutDatabaseTable` | 6 | `useTableColumns`, `useLayoutOpen`, `useGroupFacets`, `useLayoutSync`, `useTableRows`, `useLayoutDatabaseTable` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/layout-database-table.tsx:29` |
| `LayoutDatabaseCards` | 6 | `useTableColumns`, `useLayoutOpen`, `useGroupFacets`, `useLayoutSync`, `useTableRows`, `useLayoutDatabaseCards` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-cards/layout-database-cards.tsx:33` |
| `usePaintValues` | 6 | `useEventGroupLabels`, `useEventGroupKeys`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/hooks/use-paint-values/use-paint-values.ts:25` |
| `Layouts` | 6 | `useState(…)`, `useLayoutToolbar`, `useGroupColorings`, `isPagedLayout`, `isMetricLayout`, `isComparing` | `projects/caelundas/caelundas-web/src/components/layouts/layouts.tsx:168` |
| `useSkyfieldDials` | 6 | `useSkyfieldGeometry`, `useSkyfieldTarget`, `useSkyfieldPendingWrite`, `useSkyfieldGesturePreview`, `toZoomPlace`, `flatMap(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/hooks/use-skyfield-dials/use-skyfield-dials.ts:26` |
| `toCalendarCatalog` | 6 | `isMetricLayout`, `toStandingSorts`, `toMetricSorts`, `toDisplayOptions`, `toMetrics`, `toAttributeIcon` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/hooks/use-calendar-catalog/use-calendar-catalog.ts:142` |
| `toCalendarFile` | 6 | `toKnownDate`, `toCalendarTime`, `readAttributeNames`, `map(…)`, `toCalendarText`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-export-rows/hooks/use-events-export/hooks/use-event-files/use-event-files.ts:80` |
| `save` | 6 | `expandSorting`, `toLayoutAttributes`, `map(…)`, `filter(…)`, `toEventFilterInput`, `dropMetricSorts` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-export-rows/use-export-rows.ts:56` |
| `useNotificationsRow` | 6 | `useNotifications`, `useNotificationQuery`, `useNotificationDays`, `useNotificationChoice`, `toNotificationsBranch`, `listPicked` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/use-notifications-row.ts:36` |
| `resolveQueries` | 6 | `readRules`, `toEventFilterInput`, `resolveGrouping`, `refuseWideFilter`, `refuseRepeatedGroup`, `toQueries` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/calendar-reads.utilities.ts:135` |
| `describeEmptiness` | 6 | `toDays`, `hasShown`, `describeDataset`, `readCalendarEvents`, `toCalendarEventsInput`, `readProbeEvents` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-empty/calendar-emptiness.utilities.ts:114` |
| `toCalendarInputQuery` | 6 | `getLayoutDays`, `toDays`, `toGroupFacetsQuery`, `toYearSpans`, `toMonthSpans`, `getMonthGrid` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/calendar-group-queries.utilities.ts:34` |
| `planGroupTree` | 6 | `isUngrouped`, `toCalendarInputQuery`, `toTimelineInputQuery`, `isPagedLayout`, `toTableQuery`, `toMetricInputQuery` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-open-group-reads/calendar-group-plan.utilities.ts:22` |
| `resolveWindow` | 6 | `readOpeningLayout`, `readDateView`, `readDates`, `parseCalendarDate`, `getLayoutDays`, `toDays` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/calendar-loader.utilities.ts:314` |
| `splitRuns` | 5 | `mixPlaces`, `some(…)`, `readPlace`, `cutBetween`, `extendRun` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-blend/use-skyfield-blend.ts:312` |
| `useSkyfieldProjection` | 5 | `useSkyfieldBackdrop`, `useSkyfieldBlend`, `useSkyfieldOrientation`, `useFlatProjection`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection.ts:49` |
| `readSkyfieldOverrides` | 5 | `normalizeHexadecimalColor`, `readNumber`, `readConstellationNames`, `readStrokes`, `clampNumber` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:36` |
| `advancePlayback` | 5 | `getPlaybackKeyframeStepMs`, `readBufferedCeiling`, `releaseSkyfieldPlaybackFrames`, `finishPlaybackRange`, `commitPlaybackClock` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:85` |
| `useSkyfieldCameraRedraw` | 5 | `useSkyfieldStore`, `useWindowSize`, `useSyncEffect(…)`, `useSyncEffect(…)`, `useSyncEffect(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-camera-redraw/use-skyfield-camera-redraw.ts:23` |
| `takeSky` | 5 | `map(…)`, `openBackdrop`, `updateTargetSidereal`, `applyIncomingTargets`, `seedNewBodies` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-incoming/use-skyfield-incoming.ts:207` |
| `frameTarget` | 5 | `locateTarget`, `middle`, `map(…)`, `map(…)`, `zoomFor` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/hooks/use-skyfield-framing/use-skyfield-framing.ts:107` |
| `getLayoutDays` | 5 | `joinSpans`, `getTimelineDays`, `getRangeDays`, `getVisibleDays`, `shiftDays` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities.ts:104` |
| `useSkyfieldLink` | 5 | `useConstellationName`, `useSkyfieldOverrides`, `useSkyfieldTargetLinks`, `useSkyfieldPeriod`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-link/use-skyfield-link.ts:34` |
| `useLayoutQuery` | 5 | `useMetricCatalog`, `useSkyfieldTargetLinks`, `useQueryCatalog`, `useDateRules`, `useCalendarDays` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query.ts:43` |
| `useEventFormat` | 5 | `useEventStamps`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/use-event-format.ts:21` |
| `useCallback(…)` | 5 | `defaultGroup`, `filter(…)`, `isOfferedGroup`, `detailDerivedGroup`, `select` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-group/use-event-query-group.ts:35` |
| `EventMenuSubmenu` | 5 | `useMenuClick`, `useEventMenuSubmenu`, `filter(…)`, `flatMap(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/components/event-menu-submenu/event-menu-submenu.tsx:37` |
| `SkeletonChartCard` | 5 | `useListKeys`, `map(…)`, `map(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-skeleton/components/skeleton-chart-card/skeleton-chart-card.tsx:24` |
| `useSkyfieldHoverCardView` | 5 | `useSkyfieldGeometry`, `useSkyfieldStore`, `useSkyfieldRings`, `useSkyfieldMarks`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-hover-card-view/use-skyfield-hover-card-view.ts:25` |
| `useSkyfieldHitIndex` | 5 | `useSkyfieldStore`, `useSkyfieldHitItems`, `useSkyfieldHitSearch`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hit-index/use-skyfield-hit-index.ts:27` |
| `useSkyfieldExplorer` | 5 | `useSkyfieldTarget`, `useSkyfieldOverrides`, `useSkyfieldPendingWrite`, `useSkyfieldHover`, `useSkyfieldSurfaceGestures` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/use-skyfield-explorer.ts:19` |
| `useExpandAllRead` | 5 | `useGroupPageOptions`, `useGroupPageWalk`, `useCallback(…)`, `useCallback(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-expand-all-read/use-expand-all-read.ts:19` |
| `withOpened` | 5 | `findMissing`, `dropEmptyPlaces`, `filter(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-open-group-reads/use-open-group-reads.ts:120` |
| `useExpandedGroupChanges` | 5 | `useOpenPlaces`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:17` |
| `useGroupOpening` | 5 | `useOpenPlaces`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-group-opening/use-group-opening.ts:20` |
| `useWeekEdges` | 5 | `useCalendarDays`, `useEdgeSpans`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-week-edges/use-week-edges.ts:26` |
| `useHourBlocks` | 5 | `useWeekEdges`, `useCalendarLoader`, `isHourLayout`, `useMemo(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-hour-blocks/use-hour-blocks.ts:20` |
| `useLayoutCalendar` | 5 | `useLayoutNames`, `useHourBlocks`, `useCalendarGridRenderers`, `useMemo(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/use-layout-calendar.ts:20` |
| `CalendarAllWeek` | 5 | `useAllDay`, `toSunday`, `findIndex(…)`, `usePlaceOpening`, `some(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/components/calendar-all-week/calendar-all-week.tsx:41` |
| `useMemo(…)` | 5 | `from(…)`, `getStretch`, `getColumnWidth`, `addHeadings`, `joinWeeks` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/hooks/use-grid-geometry/use-grid-geometry.ts:30` |
| `splitKeyed` | 5 | `collectKeyed`, `toKeyedNode`, `readOrder`, `sort(…)`, `linkKeyed` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-keyed-groups/use-keyed-groups.ts:190` |
| `useLayoutCalendarGroups` | 5 | `useKeptGroups`, `useMemo(…)`, `useCallback(…)`, `useCallback(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.ts:16` |
| `useMetricValues` | 5 | `useDurationSpan`, `useMetricFormats`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-values/use-metric-values.ts:22` |
| `useMetricTree` | 5 | `useEventGroupOrder`, `useMetricValues`, `useMetricCompare`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-tree/use-metric-tree.ts:20` |
| `useChartDrawing` | 5 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-charts/hooks/use-chart-drawing/use-chart-drawing.ts:21` |
| `useCharts` | 5 | `useChartColors`, `useMetricValues`, `useChartBars`, `useChartDrawing`, `useChartState` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-charts/use-charts.ts:15` |
| `useChartsAxis` | 5 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/chart-plot/hooks/use-charts-axis/use-charts-axis.ts:24` |
| `useTotals` | 5 | `useMetricValues`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/hooks/use-totals/use-totals.ts:20` |
| `useTableCells` | 5 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table/hooks/use-table-cells/use-table-cells.ts:23` |
| `useTable` | 5 | `useCalendarDays`, `useDurationSpan`, `useTableCells`, `useTableCellText`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table/use-table.ts:19` |
| `useTableGroupRow` | 5 | `useColorDerive`, `useNameTint`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table-group-row/use-table-group-row.ts:20` |
| `useSortColumns` | 5 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-column-head/hooks/use-sort-columns/use-sort-columns.ts:20` |
| `useTableColumnHeads` | 5 | `useFacetMenu`, `useSortColumns`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-column-head/hooks/use-table-column-heads/use-table-column-heads.ts:23` |
| `useTreeWidth` | 5 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-tree/hooks/use-tree-width/use-tree-width.ts:30` |
| `useLayoutTimelineWindow` | 5 | `useWindowRows`, `useViewportReaders`, `useVisibleRows`, `useMemo(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-window/use-layout-timeline-window.ts:15` |
| `useVirtualList` | 5 | `useVirtualWindow`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-row-list/components/virtual-list/hooks/use-virtual-list/use-virtual-list.ts:17` |
| `useLayoutTimelineBarDialog` | 5 | `useEventLabel`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline/hooks/use-layout-timeline-bar-dialog/use-layout-timeline-bar-dialog.ts:19` |
| `useLayoutTimeline` | 5 | `useLayoutTimelineScale`, `useLayoutTimelineClusters`, `useLayoutTimelineLanes`, `useLayoutTimelineWindow`, `useLayoutTimelineBarDialog` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline/use-layout-timeline.ts:18` |
| `useGroupColorings` | 5 | `useEventColors`, `useColorSchemes`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/use-group-colorings.ts:18` |
| `useSkyfieldFocus` | 5 | `useSkyfieldTargetLinks`, `useSkyfieldHiddenRows`, `nameFocus`, `useEffect(…)`, `symbol` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-focus/use-skyfield-focus.ts:33` |
| `useCalendarCatalog` | 5 | `useMetricCatalog`, `useLoadingCatalog`, `useMemo(…)`, `useMemo(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/hooks/use-calendar-catalog/use-calendar-catalog.ts:52` |
| `toSpreadsheetFile` | 5 | `readAttributeNames`, `toSpreadsheetTime`, `toKnownDate`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-export-rows/hooks/use-events-export/hooks/use-event-files/use-event-files.ts:174` |
| `exportEvents` | 5 | `readPage`, `addCalendarDays`, `readPages`, `saveFile`, `packFiles` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-export-rows/hooks/use-events-export/use-events-export.ts:37` |
| `listExtensions` | 5 | `formatCalendarDate`, `laterDay`, `replaceDays`, `addMonths`, `toLink` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notification-query/use-notification-query.ts:39` |
| `IndexCalendar` | 5 | `useCalendarQuery`, `useIndexCalendar`, `useLoadedRead`, `readDateView`, `readDates` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/index-calendar.tsx:43` |
| `chooseMetrics` | 5 | `isMetricLayout`, `readSelectedMetrics`, `resolveMetrics`, `listReadMetrics`, `isZeroIfEmptyMetric` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-values/calendar-metrics.utilities.ts:28` |
| `readLayoutMetrics` | 5 | `isComparing`, `toCalendarEventsInput`, `shiftPreviousDays`, `readCalendarEvents`, `toShownTotals` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-values/calendar-metrics.utilities.ts:58` |
| `refuseBrokenLink` | 5 | `findUnknownColumn`, `findUnknownMetric`, `refuseLink`, `isMetricLayout`, `dropMetricSorts` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/calendar-loader.utilities.ts:285` |
| `calendarPageOptions` | 5 | `readDateView`, `readDates`, `readOpeningLayout`, `parseCalendarDate`, `getCalendarReloadKey` | `projects/caelundas/caelundas-web/src/components/calendar-page/calendar-page-query.utilities.ts:34` |
| `IndexPage` | 5 | `useIndexParts`, `calendarPageOptions`, `useShownPage`, `useCompleteLink`, `readDisplay` | `projects/caelundas/caelundas-web/src/routes/index.tsx:129` |
| `shapeEvent` | 4 | `shapeHeliosRing`, `shapeApsisRing`, `shapePhase`, `shapeMotion` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-bodies/hooks/use-skyfield-rings/use-skyfield-rings.ts:114` |
| `projectOntoCylinder` | 4 | `readOuterDegrees`, `measureRadian`, `turnToCenter`, `toHeight` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-flat-projection/use-flat-projection.ts:187` |
| `projectOntoMap` | 4 | `isPolar`, `mapOf`, `projectAboutPole`, `projectAimed` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection.ts:79` |
| `paintPath` | 4 | `traceArcs`, `traceRuns`, `fillPath`, `strokePath` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-paint/hooks/use-skyfield-painter/use-skyfield-painter.ts:263` |
| `useMemo(…)` | 4 | `signMarks`, `shapeSpokes`, `seasonMarks`, `shapeApsides` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-wheel/use-skyfield-wheel.ts:51` |
| `finishPlaybackRange` | 4 | `retainRangeStartKeyframe`, `syncLiveBodyDetails`, `setPlayback`, `notifyPlaybackFrames` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:155` |
| `togglePlayback` | 4 | `retainRangeStartKeyframe`, `syncLiveBodyDetails`, `releaseSkyfieldPlaybackFrames`, `setPlayback` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:472` |
| `easeView` | 4 | `advanceSidereal`, `advanceBodies`, `interpolateCamera`, `isCameraSettled` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/hooks/use-skyfield-easing/use-skyfield-easing.ts:179` |
| `useSkyfieldIncoming` | 4 | `useSkyfieldStore`, `useSkyfieldMotionTargets`, `useSkyfieldEasing`, `useSkyfieldPlayback` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-incoming/use-skyfield-incoming.ts:26` |
| `useSkyfieldFraming` | 4 | `useSkyfieldGeometry`, `useSkyfieldProjection`, `useSkyfieldTargetLinks`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/hooks/use-skyfield-framing/use-skyfield-framing.ts:50` |
| `listEclipticLongitudes` | 4 | `map(…)`, `filter(…)`, `find(…)`, `from(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/hooks/use-skyfield-framing/use-skyfield-framing.ts:164` |
| `useSkyfieldMotion` | 4 | `useSkyfieldStore`, `createInitialMotionState`, `useEffect(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/use-skyfield-motion.ts:21` |
| `findRuleFault` | 4 | `findDateRuleFault`, `findValueFault`, `findDaysFault`, `findOrderFailure` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:284` |
| `recordAspectChords` | 4 | `getAllowedAspectPair`, `find(…)`, `recordCompoundAspectChords`, `findSimpleAspectStyle` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-almanac/hooks/use-skyfield-almanac-records/use-skyfield-almanac-records.ts:127` |
| `toValuedAttributes` | 4 | `toAttributeValue`, `isEventAttribute`, `toValuedAttribute`, `toDateAttributes` | `projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:200` |
| `readHourEvents` | 4 | `toSunday`, `weekEventsOptions`, `readShared`, `toEventDays` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/calendar-events.utilities.ts:67` |
| `listKnownViews` | 4 | `listAttributeKeys`, `toKnownQuery`, `listRules`, `listMissingRules` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/use-calendar-query.utilities.ts:43` |
| `useSkyfieldRequestInput` | 4 | `useSkyfieldStore`, `useSkyfieldOverlays`, `useSkyfieldAlmanac`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-request-input/use-skyfield-request-input.ts:22` |
| `useSkyfieldRequests` | 4 | `useSkyfieldStore`, `useSkyfieldQueue`, `useEffect(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-requests/use-skyfield-requests.ts:17` |
| `periodDates` | 4 | `getGridDays`, `getVisibleDays`, `getTimelineDays`, `toDays` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:114` |
| `snapDates` | 4 | `periodDates`, `framedDay`, `addCalendarDays`, `isDatabaseLayout` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:146` |
| `useEventQueryFilter` | 4 | `useTimingPicks`, `useEventQueryMenu`, `useEventQueryAttributes`, `useEventQueryFilterRules` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-filter/use-event-query-filter.ts:25` |
| `toEventSelectInput` | 4 | `getSelectedColumnIds`, `map(…)`, `filter(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/query-string.utilities.ts:106` |
| `useEventQuerySort` | 4 | `useEventQueryAttributes`, `useEventQueryMenu`, `useEventFormat`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-sort/use-event-query-sort.ts:34` |
| `EventMenuItems` | 4 | `useEventQueryFilter`, `useMenuClick`, `useEventQueryGroup`, `useEventQuerySort` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/components/event-menu-items/event-menu-items.tsx:29` |
| `LayoutCalendarSkeleton` | 4 | `useWeekNumber`, `useMemo(…)`, `toLabel`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-body/components/layout-calendar-skeleton/layout-calendar-skeleton.tsx:33` |
| `LayoutCalendarYearSkeleton` | 4 | `useYearPeriods`, `useMemo(…)`, `toLabel`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-body/components/layout-calendar-year-skeleton/layout-calendar-year-skeleton.tsx:31` |
| `SkyfieldHoverCard` | 4 | `useSkyfieldHoverCardView`, `useSkyfieldAspectEvent`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/components/skyfield-hover-card/skyfield-hover-card.tsx:43` |
| `useSkyfieldParameters` | 4 | `useSkyfieldStore`, `useSkyfieldTargetLinks`, `useSkyfieldGeometry`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-parameters/use-skyfield-parameters.ts:18` |
| `useSkyfieldGesturePreview` | 4 | `useSkyfieldGeometry`, `useSkyfieldStore`, `useSkyfieldProjection`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-gesture-preview/use-skyfield-gesture-preview.ts:41` |
| `zoomPreview` | 4 | `startPreview`, `gestureStart`, `clampFieldOfView`, `hasPendingPan` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-gesture-preview/use-skyfield-gesture-preview.ts:263` |
| `applyCounts` | 4 | `indexRows`, `listPeriods`, `countSpans`, `toPeriodCounts` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-open-group-reads/calendar-group-extras.utilities.ts:22` |
| `toCountCalls` | 4 | `toCountCall`, `toSpanningFilter`, `listNarrowest`, `listClauses` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-open-group-reads/calendar-group-extras.utilities.ts:86` |
| `toOpenGroupCall` | 4 | `parseGroupPath`, `toPathSlugs`, `assembleOpenCall`, `toCountedMetrics` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/group-pages-api.utilities.ts:105` |
| `readOpenEvents` | 4 | `toCalendarEventsInput`, `toPlacedRead`, `readCalendarEvents`, `toOpenGroupCall` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/group-pages-api.utilities.ts:184` |
| `findGroupPages` | 4 | `from(…)`, `readGroupBatch`, `from(…)`, `flatMap(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-group-page-walk/use-group-page-walk.ts:36` |
| `capOpenGroups` | 4 | `map(…)`, `toSorted(…)`, `map(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-groups.utilities.ts:9` |
| `dropEmptyPlaces` | 4 | `indexNodes`, `toGroupId`, `listHoldingCounts`, `countMonth` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-group-facet-store/calendar-group-store.utilities.ts:47` |
| `findMissing` | 4 | `indexNodes`, `filter(…)`, `toGroupId`, `inferHasChildren` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-group-facet-store/calendar-group-store.utilities.ts:87` |
| `useGroupFacetStore` | 4 | `useFacetMerging`, `useMemo(…)`, `useEffectEvent(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-group-facet-store/use-group-facet-store.ts:19` |
| `useGroupsRegistry` | 4 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-groups-registry/use-groups-registry.ts:14` |
| `useLayoutGroupsState` | 4 | `useGroupsRegistry`, `useExpandedGroupChanges`, `useGroupOpening`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/use-layout-groups-state.ts:18` |
| `useLayoutOpen` | 4 | `useLayoutGroupsState`, `useMemo(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open.ts:22` |
| `useCallback(…)` | 4 | `formatCalendarDate`, `toLastInstant`, `isShown`, `addCalendarDays` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-week-edges/use-week-edges.ts:59` |
| `useCallback(…)` | 4 | `map(…)`, `toPlacedNode`, `isOpenAt`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-open-groups/hooks/use-placed-groups/use-placed-groups.ts:26` |
| `useOpenGroups` | 4 | `useNameTint`, `useEventOutline`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-open-groups/use-open-groups.ts:16` |
| `CalendarPeriodBand` | 4 | `useSpanGroups`, `useOpenPlaces`, `useMemo(…)`, `usePlaceOpening` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/components/calendar-period-band/calendar-period-band.tsx:47` |
| `CalendarMonthCell` | 4 | `useDayFormat`, `useSpanGroups`, `useMemo(…)`, `usePlaceOpening` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/components/calendar-month-cell/calendar-month-cell.tsx:50` |
| `useEffectEvent(…)` | 4 | `isWithin`, `findPlace`, `openHours`, `alignRows` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/hooks/use-grid-scroll/use-grid-scroll.ts:103` |
| `useKeyedGroups` | 4 | `useAttributeIndex`, `useEventGroupKeys`, `useEventGroupTime`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-keyed-groups/use-keyed-groups.ts:30` |
| `useMemo(…)` | 4 | `addCalendarDays`, `toSegments`, `divideDay`, `toColumn` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/hooks/use-hour-days/use-hour-days.ts:79` |
| `placeEvents` | 4 | `addCalendarDays`, `toSunday`, `placeEvent`, `toEventDays` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/hooks/use-hour-days/use-hour-days.ts:253` |
| `useLabelPlace` | 4 | `useCallback(…)`, `useLayoutEffect(…)`, `useEffect(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/hooks/use-label-place/use-label-place.ts:20` |
| `createEventGroupFields` | 4 | `describeField`, `createFieldIcon`, `toMenus`, `createAttributeOptions` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:82` |
| `listWeeks` | 4 | `toDays`, `getLayoutDays`, `toSunday`, `addCalendarDays` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-near-weeks/use-near-weeks.ts:109` |
| `useMetricFormats` | 4 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-values/hooks/use-metric-formats/use-metric-formats.ts:16` |
| `useMetricCompare` | 4 | `useMetricCatalog`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-tree/hooks/use-metric-compare/use-metric-compare.ts:20` |
| `useChartBars` | 4 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-charts/hooks/use-chart-bars/use-chart-bars.ts:24` |
| `EventGroupDatabaseTotals` | 4 | `useMetricCompact`, `useMetricValues`, `useTotalsSubtotal`, `useOpenGroups` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/components/event-group-database-totals/event-group-database-totals.tsx:43` |
| `TableColumnHead` | 4 | `useTable`, `useTableColumnHeads`, `map(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-column-head/table-column-head.tsx:29` |
| `toFacetRows` | 4 | `map(…)`, `toGroupNode`, `listChildren`, `listEvents` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table-rows/use-table-rows.ts:183` |
| `EventDatabaseCard` | 4 | `useTable`, `find(…)`, `filter(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-cards/components/database-card-nodes/components/event-database-card/event-database-card.tsx:27` |
| `useLayoutDatabaseCards` | 4 | `useTableGroupRow`, `useRangeNavigation`, `useMemo(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-cards/hooks/use-layout-database-cards/use-layout-database-cards.ts:18` |
| `useMemo(…)` | 4 | `split(…)`, `split`, `split(…)`, `split(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/timeline-period-row/hooks/use-timeline-periods/use-timeline-periods.ts:27` |
| `useGanttEvents` | 4 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-rows/hooks/use-gantt-events/use-gantt-events.ts:22` |
| `useGanttGroups` | 4 | `useFacetIcons`, `useMemo(…)`, `useCollapsedGroups`, `useRowLabels` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-tree/hooks/use-gantt-groups/use-gantt-groups.ts:17` |
| `useBarClustering` | 4 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-clusters/hooks/use-bar-clustering/use-bar-clustering.ts:21` |
| `useWindowRows` | 4 | `useVirtualWindow`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-window/hooks/use-window-rows/use-window-rows.ts:20` |
| `useColorSchemes` | 4 | `usePaintValues`, `usePaintAttributes`, `useEventColors`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/use-color-schemes.ts:22` |
| `useToolbarNavigation` | 4 | `useCalendarDays`, `useCallback(…)`, `useMemo(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-layout-toolbar/hooks/use-toolbar-navigation/use-toolbar-navigation.ts:19` |
| `toStatedSearch` | 4 | `defaultGroup`, `isHourLayout`, `isGroupingCleared`, `hasDateGroup` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/hooks/use-query-link/use-query-link.ts:298` |
| `buildZoomStrip` | 4 | `toCenterChange`, `createSliderMenu`, `formatZoom`, `toSliderNodes` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:298` |
| `useSkyfieldViewedSettings` | 4 | `useSkyfieldGeometry`, `useSkyfieldStore`, `useMemo(…)`, `useSyncExternalStore(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-viewed-settings/use-skyfield-viewed-settings.ts:27` |
| `useMemo(…)` | 4 | `createEventGroupFields`, `defaultGroup`, `toViewOptions`, `listKnownViews` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/hooks/use-calendar-catalog/use-calendar-catalog.ts:67` |
| `useExportRows` | 4 | `useMetricCatalog`, `useCalendarDays`, `useEventsExport`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-export-rows/use-export-rows.ts:30` |
| `useDisplaySky` | 4 | `useSkyfieldSettings`, `useSkyfieldControls`, `useDisplayProjection`, `toOptions` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-sky-rows/hooks/use-display-sky/use-display-sky.ts:25` |
| `buildDisplayItems` | 4 | `buildConstellationsBranch`, `buildCardsBranch`, `map(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-sky-rows/hooks/use-skyfield-display/use-skyfield-display.ts:226` |
| `compactConstellationSelection` | 4 | `map(…)`, `filter(…)`, `every(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-sky-rows/hooks/use-skyfield-display/use-skyfield-display.ts:317` |
| `resolveTreeInputs` | 4 | `isLinkComparing`, `toDayInputs`, `dropMetricSorts`, `resolveTableInputs` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/calendar-reads.utilities.ts:172` |
| `describeLoad` | 4 | `toEventFilterInput`, `listMissingRules`, `describeEmptiness`, `isMetricLayout` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-empty/calendar-emptiness.utilities.ts:38` |
| `readOpeningView` | 4 | `attributesOptions`, `readWindowDays`, `listKnownViews`, `find(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/calendar-page-query.utilities.ts:83` |
| `useShownPage` | 4 | `attributesOptions`, `readWindowDays`, `metricCatalogOptions`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/hooks/use-shown-page/use-shown-page.ts:22` |
| `useMemo(…)` | 4 | `readDateView`, `readDates`, `parseCalendarDate`, `formatCalendarDate` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-skeleton-days/use-skeleton-days.ts:31` |
| `LayoutsSkeleton` | 4 | `useWideViewport`, `useSkeletonWidth`, `useLayoutNames`, `useSkeletonDays` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/layouts-skeleton.tsx:43` |
| `beforeLoad` | 4 | `readOpeningView`, `calendarPageOptions`, `primeCalendarPage`, `dropHiddenPages` | `projects/caelundas/caelundas-web/src/routes/index.tsx:37` |
| `useSkyfieldBodies` | 3 | `useSkyfieldMarks`, `useSkyfieldRings`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-bodies/use-skyfield-bodies.ts:41` |
| `computeRectangleEdge` | 3 | `readOuterDegrees`, `toHeight`, `measureRadian` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-flat-projection/use-flat-projection.ts:98` |
| `cutAtSeam` | 3 | `crossesSeam`, `measureSide`, `measureHalfWidth` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-flat-projection/use-flat-projection.ts:118` |
| `joinMaps` | 3 | `map(…)`, `some(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-blend/use-skyfield-blend.ts:160` |
| `computeMapEdge` | 3 | `isPolar`, `computeCircleEdge`, `mapOf` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection.ts:96` |
| `unprojectScreenPoint` | 3 | `isPolar`, `unprojectAboutPole`, `mapOf` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection.ts:122` |
| `useSkyfieldPainter` | 3 | `useSkyfieldProjection`, `useSkyfieldIcons`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-paint/hooks/use-skyfield-painter/use-skyfield-painter.ts:38` |
| `paintTuning` | 3 | `drawStarRings`, `drawWindow`, `drawPole` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-paint/hooks/use-skyfield-painter/use-skyfield-painter.ts:314` |
| `useSkyfieldPaint` | 3 | `useSkyfieldIcons`, `useSkyfieldPainter`, `useLayoutEffect(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-paint/use-skyfield-paint.ts:20` |
| `useSkyfieldShapes` | 3 | `useSkyfieldMarks`, `useSkyfieldProjection`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-shapes/use-skyfield-shapes.ts:31` |
| `useMemo(…)` | 3 | `groundShapes`, `figureShapes`, `starShapes` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-shapes/use-skyfield-shapes.ts:39` |
| `starShapes` | 3 | `shapeGlows`, `groupByColor`, `shapeColor` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-shapes/use-skyfield-shapes.ts:348` |
| `signMarks` | 3 | `map(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-wheel/use-skyfield-wheel.ts:282` |
| `useSkyfieldPlayback` | 3 | `useSkyfieldGeometry`, `useSkyfieldStore`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:31` |
| `commitPlaybackClock` | 3 | `syncLiveBodyDetails`, `flushSync(…)`, `notifyPlaybackFrames` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:124` |
| `resetPlayback` | 3 | `retainRangeStartKeyframe`, `syncLiveBodyDetails`, `setPlayback` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:335` |
| `listFixedPoints` | 3 | `find(…)`, `map(…)`, `listEclipticLongitudes` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/hooks/use-skyfield-framing/use-skyfield-framing.ts:195` |
| `locateTarget` | 3 | `flatMap(…)`, `map(…)`, `listFixedPoints` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/hooks/use-skyfield-framing/use-skyfield-framing.ts:220` |
| `measureReach` | 3 | `map(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/hooks/use-skyfield-framing/use-skyfield-framing.ts:264` |
| `useMemo(…)` | 3 | `createFrameRenderer`, `createLoopStarter`, `createListenerFactory` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/hooks/use-skyfield-motion-loop/use-skyfield-motion-loop.ts:82` |
| `applyFramedPose` | 3 | `holdCamera`, `keepPoleSide`, `shiftCamera` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/hooks/use-skyfield-motion-loop/use-skyfield-motion-loop.ts:151` |
| `step` | 3 | `skipsFrame`, `readFollowed`, `applyFramedPose` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/hooks/use-skyfield-motion-loop/use-skyfield-motion-loop.ts:308` |
| `findDaysFault` | 3 | `some(…)`, `isCounted`, `findCountFailure` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:228` |
| `findLayoutFaults` | 3 | `some(…)`, `findUnofferedPeriod`, `isDrawnSpan` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:247` |
| `isDrawnSpan` | 3 | `readDates`, `isDatabaseLayout`, `addCalendarDays` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:329` |
| `describeSkyfieldProblems` | 3 | `map(…)`, `map(…)`, `findUnknownConstellationNames` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-link/use-skyfield-link.ts:83` |
| `toSkyfieldOptions` | 3 | `readDates`, `readRules`, `parseSkyfieldTarget` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-link/use-skyfield-link.ts:127` |
| `useSkyfieldQueue` | 3 | `useSkyfieldPlayback`, `useSkyfieldStore`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-queue/use-skyfield-queue.ts:34` |
| `commitSkyfieldFrame` | 3 | `listDrawnNames`, `normalizeSlug`, `listDrawnStars` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-queue/use-skyfield-queue.ts:88` |
| `recordBodyEvents` | 3 | `toBodyEvents`, `addAllowedBodySlugs`, `attachBodyEvent` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-almanac/hooks/use-skyfield-almanac-records/use-skyfield-almanac-records.ts:168` |
| `recordLuminaryEvents` | 3 | `addAllowedBodySlugs`, `attachBodyEvent`, `recordEclipseAttribute` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-almanac/hooks/use-skyfield-almanac-records/use-skyfield-almanac-records.ts:252` |
| `useSkyfieldAlmanac` | 3 | `useSkyfieldPlayback`, `useSkyfieldAlmanacRecords`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-almanac/use-skyfield-almanac.ts:29` |
| `toShownFilter` | 3 | `listRules`, `readRules`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/use-calendar-query.utilities.ts:132` |
| `Skyfield` | 3 | `useSkyfield`, `useSkyfieldOpacity`, `useSkyfieldCamera` | `projects/caelundas/caelundas-web/src/components/skyfield/skyfield.tsx:20` |
| `useCalendarDays` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:34` |
| `search` | 3 | `toDaysSearch`, `toScaleSearch`, `toLayoutDrawing` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query.ts:67` |
| `toLayoutDrawing` | 3 | `isMetricLayout`, `dropMetricSorts`, `toOfferedGrouping` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query.ts:147` |
| `toPeriodSearch` | 3 | `readOpeningLayout`, `readDates`, `fitScale` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query.ts:199` |
| `toScaleSearch` | 3 | `readDates`, `parseCalendarDate`, `framedDay` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query.ts:226` |
| `useSymbolIcons` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-glyphs/hooks/use-event-icons/hooks/use-symbol-icons/use-symbol-icons.ts:24` |
| `useEventStamps` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/hooks/use-event-stamps/use-event-stamps.ts:15` |
| `AttributePills` | 3 | `useAttributeColors`, `usePill`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/attribute-pills/attribute-pills.tsx:24` |
| `EventCard` | 3 | `useEventFormat`, `useEventLabel`, `useCardGlyphs` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-card/event-card.tsx:26` |
| `togglePick` | 3 | `findTarget`, `nextValues`, `isPickOn` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-filter/hooks/use-event-query-filter-rules/use-event-query-filter-rules.ts:95` |
| `useTimingPicks` | 3 | `useCalendarDays`, `useEventFormat`, `useEventQueryMenu` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-filter/hooks/use-timing-picks/use-timing-picks.ts:18` |
| `useEventQueryGroup` | 3 | `useEventQueryAttributes`, `useEventQueryMenu`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-group/use-event-query-group.ts:26` |
| `useEventMenuSubmenu` | 3 | `useEventAttributeChanges`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/components/event-menu-submenu/hooks/use-event-menu-submenu/use-event-menu-submenu.ts:18` |
| `LayoutDatabaseTableSkeleton` | 3 | `useListKeys`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-database-table-skeleton/layout-database-table-skeleton.tsx:29` |
| `LayoutSkeleton` | 3 | `useListKeys`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-skeleton/layout-skeleton.tsx:35` |
| `listColumns` | 3 | `listQuarterHours`, `joinDays`, `joinDays(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-timeline-skeleton/hooks/use-timeline-axis/use-timeline-axis.ts:111` |
| `listReadGroups` | 3 | `readOpenEntry`, `isReadPlace`, `listEntryGroups` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities.ts:79` |
| `useAllDay` | 3 | `useWeekNumber`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/hooks/use-all-day/use-all-day.ts:13` |
| `SkeletonHours` | 3 | `map(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-body/components/skeleton-columns/components/skeleton-hours/skeleton-hours.tsx:28` |
| `useMemo(…)` | 3 | `toDays`, `getVisibleDays`, `from(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-body/components/skeleton-columns/skeleton-columns.tsx:56` |
| `LayoutLoading` | 3 | `useCalendarDays`, `useLayoutNames`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-loading/layout-loading.tsx:48` |
| `formatCard` | 3 | `formatBodyCard`, `formatStarCard`, `formatConstellationCard` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-hover-card-view/use-skyfield-hover-card-view.ts:96` |
| `useSkyfieldRangePlayback` | 3 | `useSkyfieldPlayback`, `useEffect(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-range-playback/use-skyfield-range-playback.ts:15` |
| `filter(…)` | 3 | `readOpenEntry`, `parentOfGroupId`, `isOpenAt` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-groups.utilities.ts:35` |
| `useExpandAllAnswer` | 3 | `useExpandDepth`, `useEffectEvent(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-expand-all-answer/use-expand-all-answer.ts:16` |
| `useCalendarGridRenderers` | 3 | `useEventFormat`, `useWeekEdges`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-calendar-grid-renderers/use-calendar-grid-renderers.ts:19` |
| `toPlacedNode` | 3 | `isOpenAt`, `readPlaceEvents`, `listPlacedEvents` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-open-groups/hooks/use-placed-groups/use-placed-groups.ts:118` |
| `CalendarGroupList` | 3 | `useNameTint`, `useEventOutline`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-open-groups/components/calendar-group-list/calendar-group-list.tsx:29` |
| `toBranchOptions` | 3 | `map(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/hooks/use-calendar-catalog/calendar-layouts.constants.ts:169` |
| `CalendarDayHeading` | 3 | `useDayFormat`, `useMemo(…)`, `usePlaceOpening` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/components/calendar-day-heading/calendar-day-heading.tsx:25` |
| `CalendarHourColumn` | 3 | `useDayFormat`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/components/calendar-grid-hours/components/calendar-hour-column/calendar-hour-column.tsx:43` |
| `CalendarGridHours` | 3 | `flatMap(…)`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/components/calendar-grid-hours/calendar-grid-hours.tsx:33` |
| `useEffectEvent(…)` | 3 | `findSpan`, `toWindow`, `setScrolled(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/hooks/use-grid-scroll/use-grid-scroll.ts:67` |
| `CalendarYearCell` | 3 | `useSpanGroups`, `useMemo(…)`, `usePlaceOpening` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/layout-calendar-frame/components/calendar-year-grid/components/calendar-year-cell/calendar-year-cell.tsx:39` |
| `LayoutCalendarFrame` | 3 | `useLayoutCalendar`, `toDays`, `getLayoutDays` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/layout-calendar-frame/layout-calendar-frame.tsx:34` |
| `toMetricGroups` | 3 | `map(…)`, `toPendingField`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-layout-metric-groups/use-layout-metric-groups.ts:86` |
| `useChartState` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-charts/hooks/use-chart-state/use-chart-state.ts:14` |
| `ChartPlot` | 3 | `useChartsAxis`, `useCharts`, `some(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/chart-plot/chart-plot.tsx:41` |
| `useMetricCompact` | 3 | `useMetricValues`, `useDurationSpan`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-compact/use-metric-compact.ts:15` |
| `useChartList` | 3 | `useMetricCatalog`, `useMemo(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-charts/hooks/use-layout-database-charts/hooks/use-chart-list/use-chart-list.ts:17` |
| `useLayoutDatabaseCharts` | 3 | `useCharts`, `useMetricCompact`, `useChartList` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-charts/hooks/use-layout-database-charts/use-layout-database-charts.ts:17` |
| `useTotalsSubtotal` | 3 | `useMetricValues`, `useTotals`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/components/event-group-database-totals/hooks/use-totals-subtotal/use-totals-subtotal.ts:16` |
| `EventDatabaseTotals` | 3 | `useMetricValues`, `useTotals`, `useOpenGroups` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/components/event-database-totals/event-database-totals.tsx:42` |
| `TableAttributeCell` | 3 | `useTable`, `usePill`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/event-database/components/table-attribute-cell/table-attribute-cell.tsx:23` |
| `EventsTable` | 3 | `useTableRow`, `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/events-table/events-table.tsx:47` |
| `useLayoutDatabaseTable` | 3 | `useTableGroupRow`, `useRangeNavigation`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-database-table/use-layout-database-table.ts:17` |
| `useEventColors` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-event-colors/use-event-colors.ts:14` |
| `useAxisDay` | 3 | `useCalendarDays`, `useDayFormat`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/timeline-date-menu/hooks/use-axis-day/use-axis-day.ts:14` |
| `TimelinePeriodRow` | 3 | `useTimelinePeriods`, `useLayoutEffect(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/timeline-period-row/timeline-period-row.tsx:27` |
| `useLayoutTimelineRows` | 3 | `useKeptGroups`, `useRowLayout`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-rows/use-layout-timeline-rows.ts:17` |
| `useCollapsedGroups` | 3 | `useMemo(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-tree/hooks/use-collapsed-groups/use-collapsed-groups.ts:12` |
| `useEventGroupTimeline` | 3 | `useNameTint`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/event-group-timeline/hooks/use-event-group-timeline/use-event-group-timeline.ts:15` |
| `useTreePanelFit` | 3 | `useTreeWidth`, `useMemo(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-tree/hooks/use-tree-panel-fit/use-tree-panel-fit.ts:14` |
| `useClusterRun` | 3 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-clusters/hooks/use-cluster-run/use-cluster-run.ts:15` |
| `useLanePacking` | 3 | `useCallback(…)`, `useCallback(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-lanes/hooks/use-lane-packing/use-lane-packing.ts:13` |
| `VirtualList` | 3 | `useViewportSize`, `useVirtualList`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-row-list/components/virtual-list/virtual-list.tsx:44` |
| `EventRowList` | 3 | `useEventRowHeight`, `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-row-list/event-row-list.tsx:31` |
| `useCallback(…)` | 3 | `toDays`, `getRangeDays`, `getLayoutDays` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-layouts/use-layouts.ts:29` |
| `useLayoutToolbar` | 3 | `useToolbarNavigation`, `useLayouts`, `useToolbarFilters` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-layout-toolbar/use-layout-toolbar.ts:17` |
| `toShownDisplay` | 3 | `isComparable`, `filter(…)`, `defaultDisplay` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/hooks/use-query-link/hooks/use-display-link/use-display-link.ts:86` |
| `toSelecting` | 3 | `isMetricLayout`, `isPagedLayout`, `readSelectedColumns` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/hooks/use-query-link/use-query-link.ts:249` |
| `toSelectSearch` | 3 | `isMetricLayout`, `toMetricsSelect`, `readSelectedColumns` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/hooks/use-query-link/use-query-link.ts:264` |
| `useSkyfieldFocusMenu` | 3 | `useSkyfieldTargetLinks`, `useSkyfieldHiddenRows`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-focus-menu/use-skyfield-focus-menu.ts:41` |
| `buildAspectsBranch` | 3 | `listHeldAspects`, `parseSkyfieldTarget`, `drawAspectIcon` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-focus-menu/use-skyfield-focus-menu.ts:100` |
| `buildAltitudeStrip` | 3 | `createSliderMenu`, `toSliderNodes`, `formatDegrees` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:107` |
| `buildLongitudeStrip` | 3 | `createSliderMenu`, `toSliderNodes`, `formatDegrees` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:182` |
| `useSkyfieldStripSources` | 3 | `useSkyfieldStore`, `useSyncExternalStore(…)`, `useSkyfieldPlayback` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-strip-sources/use-skyfield-strip-sources.ts:14` |
| `SkyfieldPanel` | 3 | `useSkyfieldStrips`, `useSkyfieldDials`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/skyfield-panel.tsx:27` |
| `useMemo(…)` | 3 | `expandGrouping`, `toCalendarCatalog`, `isComparable` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/hooks/use-calendar-catalog/use-calendar-catalog.ts:85` |
| `toEventFile` | 3 | `toCalendarFile`, `toSpreadsheetFile`, `toJsonFile` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-export-rows/hooks/use-events-export/hooks/use-event-files/use-event-files.ts:137` |
| `useNotificationChoice` | 3 | `isAskedFor`, `toChoice`, `isNothing` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notification-choice/use-notification-choice.ts:16` |
| `change` | 3 | `isNothing`, `stop`, `send` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notification-choice/use-notification-choice.ts:49` |
| `toggle` | 3 | `stop`, `send(…)`, `send` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notification-choice/use-notification-choice.ts:77` |
| `useLayoutGroupExpansion` | 3 | `useLayoutGroupsState`, `useReducer(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.ts:17` |
| `LayoutGroupsProvider` | 3 | `useLayoutGroupExpansion`, `keepOpenGroups`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/layout-groups-provider.tsx:27` |
| `handleSortChange` | 3 | `toLayoutAttributes`, `splitSort(…)`, `splitSort` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-index-calendar/use-index-calendar.ts:103` |
| `CalendarPage` | 3 | `useIndexParts`, `useLayoutParameters`, `useLoadedRead` | `projects/caelundas/caelundas-web/src/components/calendar-page/calendar-page.tsx:28` |
| `refuseWideFilter` | 3 | `countSentNodes`, `listClauses`, `refuseLink` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/calendar-reads.utilities.ts:253` |
| `resolveGrouping` | 3 | `defaultGroup`, `createEventGroupFields`, `isDefaultGroup` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/calendar-reads.utilities.ts:263` |
| `toDayInputs` | 3 | `readDateView`, `readDates`, `toRangeDates` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/calendar-reads.utilities.ts:297` |
| `describeDataset` | 3 | `readShared`, `calendarEventsOptions`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-empty/calendar-emptiness.utilities.ts:79` |
| `readGroupTree` | 3 | `readFacet`, `applyPages`, `emptyStore` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/calendar-group-reads.utilities.ts:21` |
| `toTableQuery` | 3 | `toRangeDates`, `toGroupFacetsQuery`, `toEventSelectInput` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/calendar-group-queries.utilities.ts:117` |
| `toTimelineInputQuery` | 3 | `getLayoutDays`, `toGroupFacetsQuery`, `toDays` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/calendar-group-queries.utilities.ts:144` |
| `expandSearch` | 3 | `toLayoutAttributes`, `expandGrouping`, `expandSorting` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/calendar-loader.utilities.ts:164` |
| `readMetricCatalog` | 3 | `buildMetricCatalog`, `readShared`, `metricCatalogOptions` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/calendar-loader.utilities.ts:273` |
| `loader` | 3 | `primeCalendarPage`, `calendarPageOptions`, `validateCalendarSearch` | `projects/caelundas/caelundas-web/src/routes/index.tsx:71` |
| `findSkyfieldStar` | 2 | `find(…)`, `find(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-store/use-skyfield-store.ts:69` |
| `shapeOutline` | 2 | `resolveSkyfieldOutline`, `map(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-bodies/hooks/use-skyfield-rings/use-skyfield-rings.ts:222` |
| `useMemo(…)` | 2 | `chordShapesOf`, `bodyShapesOf` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-bodies/use-skyfield-bodies.ts:55` |
| `measureTurn` | 2 | `measureSide`, `toHammerLongitude` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-flat-projection/use-flat-projection.ts:173` |
| `projectOntoEllipse` | 2 | `turnToCenter`, `readLevels` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-flat-projection/use-flat-projection.ts:216` |
| `blendFrames` | 2 | `moveView`, `joinMaps` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-blend/use-skyfield-blend.ts:39` |
| `cutAtSeam` | 2 | `cutBetween`, `projectLayers` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-blend/use-skyfield-blend.ts:65` |
| `projectCoordinates` | 2 | `mixPlaces`, `projectLayers` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-blend/use-skyfield-blend.ts:71` |
| `projectCurve` | 2 | `splitRuns`, `projectLayers` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-blend/use-skyfield-blend.ts:75` |
| `cutBetween` | 2 | `findCut`, `cutWhole` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-blend/use-skyfield-blend.ts:81` |
| `aimVectors` | 2 | `aimAt`, `readVectors` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-orientation/use-skyfield-orientation.ts:45` |
| `restorePoint` | 2 | `aimAt`, `turnSky` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-orientation/use-skyfield-orientation.ts:98` |
| `computeCameraView` | 2 | `isPolar`, `computePolarView` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection.ts:107` |
| `centerPlaneFrame` | 2 | `isPolar`, `aimPlaneFrame` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection.ts:207` |
| `figureShapes` | 2 | `filter(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-shapes/use-skyfield-shapes.ts:79` |
| `useSkyfieldView` | 2 | `useSkyfieldProjection`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/use-skyfield-view.ts:29` |
| `computeMoonPhase` | 2 | `find(…)`, `find(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/use-skyfield-view.ts:82` |
| `useSkyfieldWheel` | 2 | `useSkyfieldMarks`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-wheel/use-skyfield-wheel.ts:38` |
| `shapeSpokes` | 2 | `map(…)`, `createDivisionMark` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-wheel/use-skyfield-wheel.ts:229` |
| `toPoseSearch` | 2 | `roundAngle`, `wrapLongitude` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry.ts:123` |
| `readConstellationNames` | 2 | `filter(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:181` |
| `interpolateBodyDetails` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:226` |
| `syncLiveBodyDetails` | 2 | `getSkyfieldPlaybackBracket`, `interpolateBodyDetails` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:451` |
| `useSkyfieldEasing` | 2 | `useSkyfieldProjection`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/hooks/use-skyfield-easing/use-skyfield-easing.ts:32` |
| `useSkyfieldMotionTargets` | 2 | `useSkyfieldPlayback`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/hooks/use-skyfield-motion-targets/use-skyfield-motion-targets.ts:19` |
| `receiveSky` | 2 | `glideFrom`, `takeSky` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-incoming/use-skyfield-incoming.ts:52` |
| `glideFrom` | 2 | `isNewView`, `startGlide` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-incoming/use-skyfield-incoming.ts:102` |
| `anonymous` | 2 | `readDrawable`, `listDrawnBodies` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/hooks/use-skyfield-motion-loop/use-skyfield-motion-loop.ts:197` |
| `anonymous` | 2 | `readFollowed`, `applyFramedPose` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/hooks/use-skyfield-motion-loop/use-skyfield-motion-loop.ts:262` |
| `toEventDays` | 2 | `formatCalendarDate`, `toLastInstant` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities.ts:326` |
| `toRangeDates` | 2 | `getRangeDays`, `shiftDays` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities.ts:348` |
| `isDatabaseLayout` | 2 | `isPagedLayout`, `isMetricLayout` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/layout-names.utilities.ts:25` |
| `readOpeningLayout` | 2 | `readWideViewport`, `getDefaultLayout` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/layout-names.utilities.ts:65` |
| `superRefine(…)` | 2 | `findRuleFault`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:96` |
| `readDateView` | 2 | `framedDay`, `fitScale` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout/date-rules.utilities.ts:12` |
| `enqueueLookahead` | 2 | `some(…)`, `some(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-queue/use-skyfield-queue.ts:189` |
| `toBodyEvents` | 2 | `some(…)`, `flatMap(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-almanac/hooks/use-skyfield-almanac-records/use-skyfield-almanac-records.ts:338` |
| `flatMap(…)` | 2 | `map(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-almanac/hooks/use-skyfield-almanac-records/use-skyfield-almanac-records.ts:352` |
| `anonymous` | 2 | `initializeScanState`, `extractBodySlugs` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-almanac/use-skyfield-almanac.ts:82` |
| `extractBodySlugs` | 2 | `some(…)`, `expandBodyHint` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-almanac/use-skyfield-almanac.ts:133` |
| `listPortionSlugs` | 2 | `map(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-almanac/use-skyfield-almanac.ts:207` |
| `mapCalendarEventsResult` | 2 | `mapEventPage`, `mapGroupPage` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/calendar-events-api.utilities.ts:65` |
| `toEventFilterInput` | 2 | `readRules`, `toQueryInput` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/calendar-events-api.utilities.ts:151` |
| `mapGroup` | 2 | `toMetricName`, `toPeriodPart` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/calendar-events-api.utilities.ts:214` |
| `mapGroupPage` | 2 | `mapGroup`, `toPageData` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/calendar-events-api.utilities.ts:234` |
| `findAttributes` | 2 | `readShared`, `attributesOptions` | `projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:102` |
| `findEventPage` | 2 | `readCalendarEvents`, `toCalendarEventsInput` | `projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:111` |
| `readCalendarEvents` | 2 | `readShared`, `calendarEventsOptions` | `projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:153` |
| `toDateAttributes` | 2 | `toEventField`, `toDateAttribute` | `projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:283` |
| `toValuedAttribute` | 2 | `toSharedFields`, `toEventField` | `projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:337` |
| `readEveryEvent` | 2 | `readCalendarEvents`, `toCalendarEventsInput` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/calendar-events.utilities.ts:30` |
| `withoutHorizon` | 2 | `listAttributeKeys`, `listClauses` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-request-input/hooks/use-skyfield-overlays/use-skyfield-overlays.ts:126` |
| `useMemo(…)` | 2 | `resolveSkyfieldTimeMs`, `toSkyfieldInput` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-request-input/use-skyfield-request-input.ts:39` |
| `useWideViewport` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/use-wide-viewport.ts:13` |
| `useIndexParts` | 2 | `useWideViewport`, `useLayoutNames` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/use-index-parts.ts:11` |
| `readTimelineScale` | 2 | `readDates`, `fitScale` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:135` |
| `snapLinkDays` | 2 | `snapDates`, `toRelativeRange` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.ts:166` |
| `resolveMetrics` | 2 | `isMetricLayout`, `listChartMetrics` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog.utilities.ts:102` |
| `toOfferedGrouping` | 2 | `isOfferedGroup`, `isHourLayout` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query.ts:180` |
| `useLayout` | 2 | `useLayoutQuery`, `useCalendarDays` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout/use-layout.ts:11` |
| `useLayoutParameters` | 2 | `useLayoutQuery`, `useLayout` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/use-layout-parameters.ts:11` |
| `EventGlyphs` | 2 | `useEventIcons`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-glyphs/event-glyphs.tsx:28` |
| `useAttributeLead` | 2 | `useAttributeGlyph`, `useIconName` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/attribute-lead/hooks/use-attribute-lead/use-attribute-lead.ts:18` |
| `AttributeLead` | 2 | `useAttributeLead`, `useLeadMode` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/attribute-lead/attribute-lead.tsx:32` |
| `week` | 2 | `formatShortDay`, `addCalendarDays` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/event-menu.constants.ts:38` |
| `isPickOn` | 2 | `findTarget`, `every(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-filter/hooks/use-event-query-filter-rules/use-event-query-filter-rules.ts:55` |
| `nextValues` | 2 | `filter(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-filter/hooks/use-event-query-filter-rules/use-event-query-filter-rules.ts:73` |
| `listTimingPicks` | 2 | `range`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-filter/hooks/use-timing-picks/use-timing-picks.ts:30` |
| `useCallback(…)` | 2 | `map(…)`, `listTimingChoices` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-sort/use-event-query-sort.ts:44` |
| `onSortChange(…)` | 2 | `findIndex(…)`, `flip` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-sort/use-event-query-sort.ts:55` |
| `listTimingChoices` | 2 | `listSortOptions`, `describeTiming` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-sort/use-event-query-sort.ts:112` |
| `useMenuClick` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-menu-click/use-menu-click.ts:11` |
| `SkeletonTotalCard` | 2 | `useListKeys`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-skeleton/components/skeleton-total-card/skeleton-total-card.tsx:23` |
| `useDayFormat` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-day-format/use-day-format.ts:10` |
| `useTimelineAxis` | 2 | `useDayFormat`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-timeline-skeleton/hooks/use-timeline-axis/use-timeline-axis.ts:30` |
| `listDays` | 2 | `toDays`, `addCalendarDays` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-timeline-skeleton/hooks/use-timeline-axis/use-timeline-axis.ts:128` |
| `toWeek` | 2 | `addCalendarDays`, `formatDay` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-timeline-skeleton/hooks/use-timeline-axis/use-timeline-axis.ts:243` |
| `SkeletonPills` | 2 | `useListKeys`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-pills/skeleton-pills.tsx:26` |
| `map(…)` | 2 | `toLabel`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-body/components/layout-calendar-skeleton/layout-calendar-skeleton.tsx:75` |
| `toPlacedRead` | 2 | `toMonthsSpan`, `listClauses` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities.ts:136` |
| `useYearPeriods` | 2 | `useOpenPlaces`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/layout-calendar-frame/hooks/use-year-periods/use-year-periods.ts:18` |
| `map(…)` | 2 | `toLabel`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-body/components/layout-calendar-year-skeleton/layout-calendar-year-skeleton.tsx:63` |
| `map(…)` | 2 | `toLabel`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-body/components/layout-calendar-year-skeleton/layout-calendar-year-skeleton.tsx:69` |
| `LayoutDatabaseCardsSkeleton` | 2 | `useListKeys`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-body/components/layout-database-cards-skeleton/layout-database-cards-skeleton.tsx:24` |
| `useCallback(…)` | 2 | `flatMap(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/hooks/use-all-day/use-all-day.ts:24` |
| `map(…)` | 2 | `map(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-body/components/skeleton-columns/components/skeleton-hours/skeleton-hours.tsx:84` |
| `YearNavigation` | 2 | `useYearNavigation`, `useLayoutEffect(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-loading/components/year-navigation/year-navigation.tsx:25` |
| `useMemo(…)` | 2 | `matchAspectEvent`, `buildFallbackAspectEvent` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-aspect-event/use-skyfield-aspect-event.ts:76` |
| `scoreAspectEvent` | 2 | `inspectEventAttributes`, `distanceToWindow` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-aspect-event/use-skyfield-aspect-event.ts:236` |
| `formatBodyCard` | 2 | `map(…)`, `formatSigned` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-hover-card-view/use-skyfield-hover-card-view.ts:58` |
| `useSkyfieldHitItems` | 2 | `useSkyfieldProjection`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hit-index/hooks/use-skyfield-hit-items/use-skyfield-hit-items.ts:24` |
| `anonymous` | 2 | `listChordItems`, `listFigureItems` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hit-index/hooks/use-skyfield-hit-items/use-skyfield-hit-items.ts:66` |
| `listCandidates` | 2 | `toCellKey`, `toSorted(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hit-index/hooks/use-skyfield-hit-search/use-skyfield-hit-search.ts:176` |
| `pickByRank` | 2 | `pickNearest`, `toSorted(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hit-index/hooks/use-skyfield-hit-search/use-skyfield-hit-search.ts:236` |
| `readSkyfieldHitTarget` | 2 | `parseSkyfieldTarget`, `formatFocus` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hit-index/hooks/use-skyfield-hit-search/use-skyfield-hit-search.ts:319` |
| `readCard` | 2 | `readBodyCard`, `readStarCard` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hover/use-skyfield-hover.ts:106` |
| `useEffect(…)` | 2 | `cancelPendingWrite`, `subscribeLiveSkyfieldCamera(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-pending-write/use-skyfield-pending-write.ts:71` |
| `gestureStart` | 2 | `hasPendingPan`, `clampFieldOfView` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-gesture-preview/use-skyfield-gesture-preview.ts:125` |
| `startPreview` | 2 | `gestureStart`, `setTimeout(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-gesture-preview/use-skyfield-gesture-preview.ts:187` |
| `endDrag` | 2 | `finishPointerDrag`, `clickTarget` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-surface-gestures/use-skyfield-surface-gestures.ts:209` |
| `onPointerMove` | 2 | `move(…)`, `handlePointerMove` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-surface-gestures/use-skyfield-surface-gestures.ts:246` |
| `readGroupBatch` | 2 | `readFacet`, `readOpenEvents` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/group-pages-api.utilities.ts:74` |
| `readCountRows` | 2 | `readShared`, `calendarEventsOptions` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/group-pages-api.utilities.ts:159` |
| `keepOpenGroups` | 2 | `capOpenGroups`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-groups.utilities.ts:31` |
| `applyEvents` | 2 | `mergeEvents`, `emptyStore` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-group-facet-store/calendar-group-store.utilities.ts:25` |
| `applyPages` | 2 | `mergePages`, `emptyStore` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-group-facet-store/calendar-group-store.utilities.ts:36` |
| `pruneOpenChildren` | 2 | `toGroupId`, `parentOfGroupId` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-facet-merging/use-facet-merging.ts:48` |
| `pruneOpenIds` | 2 | `pruneOpenChildren`, `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-facet-merging/use-facet-merging.ts:69` |
| `useMemo(…)` | 2 | `emptyStore`, `mergeEvents` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-group-facet-store/use-group-facet-store.ts:26` |
| `usePageQueries` | 2 | `useGroupPageOptions`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-page-queries/use-page-queries.ts:24` |
| `combineReads` | 2 | `map(…)`, `flatMap(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-open-group-reads/use-open-group-reads.ts:109` |
| `useMemo(…)` | 2 | `toLoadedGroups`, `toPages` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/use-group-facets.ts:43` |
| `useCallback(…)` | 2 | `toGroupId`, `readOpenEntry` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open.ts:51` |
| `useEffect(…)` | 2 | `readOnFacets`, `readOnLeaves` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-paging/use-layout-paging.ts:28` |
| `useGroupRegistration` | 2 | `useMemo(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-group-registration/use-group-registration.ts:14` |
| `useLayoutSync` | 2 | `useGroupRegistration`, `useExpandAllAnswer` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/use-layout-sync.ts:14` |
| `useEdgeSpans` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-week-edges/hooks/use-edge-spans/use-edge-spans.ts:12` |
| `useCalendarLoader` | 2 | `useEventLabel`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-hour-blocks/hooks/use-calendar-loader/use-calendar-loader.ts:15` |
| `countOf` | 2 | `countInPeriod`, `countSpan` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-grid-views/use-grid-views.ts:124` |
| `holds` | 2 | `isOnDay`, `isThrough` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-grid-views/use-grid-views.ts:128` |
| `usePlacedGroups` | 2 | `usePendingContents`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-open-groups/hooks/use-placed-groups/use-placed-groups.ts:20` |
| `usePlaceOpening` | 2 | `areGroupsOpen`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-place-opening/use-place-opening.ts:17` |
| `LayoutGroupPlaceholder` | 2 | `useListKeys`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-group-placeholder/layout-group-placeholder.tsx:28` |
| `EventGroupCalendarCard` | 2 | `useOpenGroups`, `usePill` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-open-groups/components/event-group-calendar-card/event-group-calendar-card.tsx:36` |
| `CalendarOpenGroups` | 2 | `isOpenAt`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-open-groups/calendar-open-groups.tsx:45` |
| `OpenLayoutOptions` | 2 | `filter(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/open-layout-options/open-layout-options.tsx:31` |
| `toMonthSpans` | 2 | `toGridSpan`, `toWeekSpan` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/calendar-month-grid.utilities.ts:19` |
| `useMemo(…)` | 2 | `toGridSpan`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/calendar-month-grid.tsx:53` |
| `map(…)` | 2 | `find(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/calendar-month-grid.tsx:95` |
| `CalendarGridHeadings` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/components/calendar-grid-headings/calendar-grid-headings.tsx:36` |
| `useEffectEvent(…)` | 2 | `findSpan`, `isWithin` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/hooks/use-grid-scroll/use-grid-scroll.ts:55` |
| `useEffectEvent(…)` | 2 | `alignRows`, `setTimeout(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/hooks/use-grid-scroll/use-grid-scroll.ts:83` |
| `matchTimeEntry` | 2 | `readCachedHour`, `readCachedDay` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/hooks/use-event-group-keys/use-event-group-keys.ts:61` |
| `readGroupKeys` | 2 | `readSingleAttributeKey`, `matchTimeEntry` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/hooks/use-event-group-keys/use-event-group-keys.ts:160` |
| `readSingleAttributeKey` | 2 | `readChildrenKeys`, `closeEventAttributes` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/hooks/use-event-group-keys/use-event-group-keys.ts:175` |
| `useEventGroupTime` | 2 | `useEventGroupKeys`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/hooks/use-event-group-time/use-event-group-time.ts:14` |
| `useCallback(…)` | 2 | `describeKeys`, `splitKeyed` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-keyed-groups/use-keyed-groups.ts:38` |
| `useMemo(…)` | 2 | `addCalendarDays`, `toSunday` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/hooks/use-hour-days/use-hour-days.ts:115` |
| `divideDay` | 2 | `listPaths`, `toColumn` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/hooks/use-hour-days/use-hour-days.ts:148` |
| `map(…)` | 2 | `toBand`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/layout-calendar-frame/components/calendar-year-grid/calendar-year-grid.tsx:85` |
| `map(…)` | 2 | `toBand`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/layout-calendar-frame/components/calendar-year-grid/calendar-year-grid.tsx:92` |
| `LayoutCalendarYear` | 2 | `useYearNavigation`, `useLayoutEffect(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/layout-calendar-frame/components/layout-calendar-year/layout-calendar-year.tsx:39` |
| `useNamedGroups` | 2 | `useKeyedGroups`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-named-groups/use-named-groups.ts:22` |
| `useMemo(…)` | 2 | `isHourLayout`, `listWeekly` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-named-groups/use-named-groups.ts:42` |
| `listWeekly` | 2 | `toEventDays`, `addCalendarDays` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-named-groups/use-named-groups.ts:84` |
| `map(…)` | 2 | `weekEventsOptions`, `isHourLayout` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-near-weeks/use-near-weeks.ts:42` |
| `useCallback(…)` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-tree/use-metric-tree.ts:36` |
| `useCallback(…)` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-tree/use-metric-tree.ts:76` |
| `useMetricExpansion` | 2 | `usePickedGroup`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-layout-metric-groups/hooks/use-metric-expansion/use-metric-expansion.ts:14` |
| `useMemo(…)` | 2 | `toMetricGroups`, `toMetricSort` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-layout-metric-groups/use-layout-metric-groups.ts:48` |
| `useColorDerive` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-color-derive/use-color-derive.ts:11` |
| `useChartColors` | 2 | `useColorDerive`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-charts/hooks/use-chart-colors/use-chart-colors.ts:14` |
| `useCallback(…)` | 2 | `seedPending`, `queueColored` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-charts/hooks/use-chart-colors/use-chart-colors.ts:21` |
| `useCallback(…)` | 2 | `map(…)`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-charts/hooks/use-chart-state/use-chart-state.ts:39` |
| `ChartBarTooltip` | 2 | `useCharts`, `find(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/chart-plot/components/chart-bar-tooltip/chart-bar-tooltip.tsx:29` |
| `TotalsChange` | 2 | `useMetricCompact`, `useMetricValues` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/components/totals-change/totals-change.tsx:28` |
| `TotalsGroupList` | 2 | `useTotals`, `useCardState` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/components/event-database-totals/components/totals-group-list/totals-group-list.tsx:42` |
| `useLayoutDatabaseTotals` | 2 | `useTotals`, `useMetricCatalog` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-totals/hooks/use-layout-database-totals/use-layout-database-totals.ts:14` |
| `useTableCellText` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table/hooks/use-table-cell-text/use-table-cell-text.ts:18` |
| `TableNameCell` | 2 | `useEventLabel`, `useNameTint` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/event-database/components/table-name-cell/table-name-cell.tsx:25` |
| `TableHeaderCell` | 2 | `useTable`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-column-head/components/table-header-cell/table-header-cell.tsx:43` |
| `useMemo(…)` | 2 | `toFlatRows`, `toFacetRows` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table-rows/use-table-rows.ts:48` |
| `useTableColumns` | 2 | `useTable`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table-columns/use-table-columns.ts:19` |
| `useTimelinePeriods` | 2 | `useCalendarDays`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/timeline-period-row/hooks/use-timeline-periods/use-timeline-periods.ts:16` |
| `map(…)` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/timeline-period-row/timeline-period-row.tsx:71` |
| `useUngroupedRows` | 2 | `useEventLabel`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-rows/hooks/use-ungrouped-rows/use-ungrouped-rows.ts:20` |
| `useRowLabels` | 2 | `useCallback(…)`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-tree/hooks/use-row-labels/use-row-labels.ts:21` |
| `useCallback(…)` | 2 | `map(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-tree/hooks/use-tree-width/use-tree-width.ts:67` |
| `useLayoutTimelineTree` | 2 | `useGanttGroups`, `useTreePanelFit` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-tree/use-layout-timeline-tree.ts:16` |
| `useLayoutTimelineClusters` | 2 | `useClusterRun`, `useBarClustering` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-clusters/use-layout-timeline-clusters.ts:14` |
| `useViewportReaders` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-window/hooks/use-viewport-readers/use-viewport-readers.ts:11` |
| `useVirtualWindow` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-row-list/components/virtual-list/hooks/use-virtual-window/use-virtual-window.ts:14` |
| `EventRow` | 2 | `useEventFormat`, `useEventLabel` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-row-list/components/event-row/event-row.tsx:34` |
| `colorOf` | 2 | `find(…)`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/hooks/use-paint-attributes/use-paint-attributes.ts:41` |
| `useLayouts` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-layouts/use-layouts.ts:20` |
| `toDisplayValue` | 2 | `isSame`, `defaultDisplay` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/hooks/use-query-link/hooks/use-display-link/use-display-link.ts:69` |
| `toStripFilter` | 2 | `readRules`, `toStatedRules` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/hooks/use-query-link/use-query-link.ts:344` |
| `useMemo(…)` | 2 | `createEventGroupFields`, `listKnownViews` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/use-calendar-query.ts:53` |
| `readLayoutColumns` | 2 | `isPagedLayout`, `readSelectedColumns` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/use-calendar-query.ts:149` |
| `useSkyfieldSettings` | 2 | `useSkyfieldOverrides`, `useSkyfieldParameters` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-sky-rows/hooks/use-display-sky/hooks/use-skyfield-settings/use-skyfield-settings.ts:13` |
| `useSkyfieldHiddenRows` | 2 | `useSkyfieldTargetLinks`, `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-hidden-rows/use-skyfield-hidden-rows.ts:20` |
| `markHiddenSkyfieldRows` | 2 | `parseSkyfieldTarget`, `findReason` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-hidden-rows/use-skyfield-hidden-rows.ts:47` |
| `buildConstellationsBranch` | 2 | `normalizeSlug`, `isFilteredOut` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-focus-menu/use-skyfield-focus-menu.ts:188` |
| `buildPlaybackStrip` | 2 | `formatPlaybackTimestamp`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:225` |
| `onValueChange` | 2 | `find(…)`, `find(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:257` |
| `subscribeThrottledCameraPose` | 2 | `readDisplayedCameraPose`, `subscribeSkyfieldCameraPose(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-viewed-settings/use-skyfield-viewed-settings.ts:121` |
| `redraw` | 2 | `readDisplayedCameraPose`, `setTimeout(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-viewed-settings/use-skyfield-viewed-settings.ts:134` |
| `subscribeSkyfieldCameraPose(…)` | 2 | `readDisplayedCameraPose`, `redraw` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-viewed-settings/use-skyfield-viewed-settings.ts:146` |
| `SkyfieldPlayer` | 2 | `useSkyfieldPlayback`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/components/skyfield-player/skyfield-player.tsx:30` |
| `SkyfieldStrips` | 2 | `useSkyfieldStrips`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/skyfield-strips.tsx:21` |
| `map(…)` | 2 | `readAttributeNames`, `toKnownDate` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-export-rows/hooks/use-events-export/hooks/use-event-files/use-event-files.ts:151` |
| `useEventsExport` | 2 | `useCalendarDays`, `useEventFiles` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-export-rows/hooks/use-events-export/use-events-export.ts:29` |
| `readPage` | 2 | `calendarEventsOptions`, `toCalendarEventsInput` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-export-rows/hooks/use-events-export/use-events-export.ts:108` |
| `useMemo(…)` | 2 | `map(…)`, `toFacets` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-group-capabilities/use-group-capabilities.ts:39` |
| `useHiddenStrips` | 2 | `isDatabaseLayout`, `isPagedLayout` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-hidden-strips/use-hidden-strips.ts:15` |
| `SummaryTime` | 2 | `useEffect(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/summary-time/summary-time.tsx:25` |
| `toggleMoment` | 2 | `change`, `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notification-choice/use-notification-choice.ts:86` |
| `useNotificationQuery` | 2 | `toLink`, `readLinkFiltering` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notification-query/use-notification-query.ts:22` |
| `useNotifications` | 2 | `usePushBrowser`, `formatCalendarDate` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notifications/use-notifications.ts:28` |
| `listSubscribedRows` | 2 | `toRunNote`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/use-notifications-row.ts:217` |
| `listUnavailableRows` | 2 | `toContentRow`, `toWords` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/use-notifications-row.ts:258` |
| `toNotificationsBranch` | 2 | `listRows`, `listUnavailableRows` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/use-notifications-row.ts:286` |
| `toSummaryBranch` | 2 | `toContentRow`, `toZoneName` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/use-notifications-row.ts:312` |
| `useDisplayProjection` | 2 | `useSkyfieldTargetLinks`, `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-sky-rows/hooks/use-display-sky/hooks/use-display-projection/use-display-projection.ts:18` |
| `toOptionNode` | 2 | `toNode`, `toSliderInput` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-sky-rows/hooks/use-display-sky/use-display-sky.ts:127` |
| `pickRows` | 2 | `filter(…)`, `compactConstellationSelection` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-sky-rows/hooks/use-skyfield-display/use-skyfield-display.ts:373` |
| `useSkyRows` | 2 | `useDisplaySky`, `useSkyfieldDisplay` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-sky-rows/use-sky-rows.ts:14` |
| `useGroupQuery` | 2 | `expandGrouping`, `toLayoutAttributes` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-group-query/use-group-query.ts:18` |
| `EventQueryProvider` | 2 | `useGroupQuery`, `listChosenRules` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/components/event-query-provider/event-query-provider.tsx:43` |
| `handleGroupingChange` | 2 | `toLayoutAttributes`, `defaultGroup` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-index-calendar/use-index-calendar.ts:88` |
| `expandSort` | 2 | `expandSorting`, `toLayoutAttributes` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-index-calendar/use-index-calendar.ts:137` |
| `readDay` | 2 | `readDateView`, `readDates` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-index-calendar/use-index-calendar.ts:150` |
| `toFilterEdit` | 2 | `readDates`, `readRules` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-index-calendar/use-index-calendar.ts:174` |
| `isGroupedLayout` | 2 | `isPagedLayout`, `isMetricLayout` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/calendar-reads.utilities.ts:202` |
| `isLoadedWithoutEvents` | 2 | `isGroupedLayout`, `isMetricLayout` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/calendar-reads.utilities.ts:218` |
| `refuseRepeatedGroup` | 2 | `createEventGroupFields`, `refuseLink` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/calendar-reads.utilities.ts:226` |
| `toQueriedGrouping` | 2 | `isPagedLayout`, `isMetricLayout` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/calendar-reads.utilities.ts:313` |
| `useCompleteLink` | 2 | `useMemo(…)`, `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/hooks/use-complete-link/use-complete-link.ts:16` |
| `SkeletonToolbar` | 2 | `useListKeys`, `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-toolbar/skeleton-toolbar.tsx:25` |
| `subscribeLiveSkyfieldCamera` | 1 | `subscribeSet` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-store/use-skyfield-store.ts:218` |
| `subscribeSkyfieldAlmanac` | 1 | `subscribeSet` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-store/use-skyfield-store.ts:234` |
| `subscribeSkyfieldCameraPose` | 1 | `subscribeSet` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-store/use-skyfield-store.ts:239` |
| `subscribeSkyfieldDetails` | 1 | `subscribeSet` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-store/use-skyfield-store.ts:244` |
| `subscribeSkyfieldDrawing` | 1 | `subscribeSet` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-store/use-skyfield-store.ts:249` |
| `subscribeSkyfieldEvents` | 1 | `subscribeSet` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-store/use-skyfield-store.ts:254` |
| `subscribeSkyfieldHighlight` | 1 | `subscribeSet` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-store/use-skyfield-store.ts:259` |
| `scaleStroke` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-marks/use-skyfield-marks.ts:90` |
| `computeShapesReach` | 1 | `resolveSkyfieldOutline` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-bodies/hooks/use-skyfield-rings/use-skyfield-rings.ts:48` |
| `resolveSkyfieldOutline` | 1 | `some(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-bodies/hooks/use-skyfield-rings/use-skyfield-rings.ts:67` |
| `bodyShapesOf` | 1 | `shapeBody` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-bodies/use-skyfield-bodies.ts:99` |
| `chordShapesOf` | 1 | `shapeBadge` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-bodies/use-skyfield-bodies.ts:143` |
| `shapeBadge` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-bodies/use-skyfield-bodies.ts:236` |
| `shapeBody` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-bodies/use-skyfield-bodies.ts:292` |
| `crossesSeam` | 1 | `measureTurn` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-flat-projection/use-flat-projection.ts:109` |
| `measureHalfWidth` | 1 | `measureRadian` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-flat-projection/use-flat-projection.ts:142` |
| `measureSide` | 1 | `measureHalfWidth` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-flat-projection/use-flat-projection.ts:166` |
| `readLevels` | 1 | `solveMollweideGap` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-flat-projection/use-flat-projection.ts:251` |
| `unprojectFromCylinder` | 1 | `computeRectangleEdge` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-flat-projection/use-flat-projection.ts:360` |
| `unprojectFromEllipse` | 1 | `toHammerLongitude` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-flat-projection/use-flat-projection.ts:398` |
| `equirectangular` | 1 | `fitCylinder` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-backdrop/skyfield-backdrop.constants.ts:45` |
| `mercator` | 1 | `fitCylinder` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-backdrop/skyfield-backdrop.constants.ts:58` |
| `computeBackdropView` | 1 | `computeDomeBackdrop` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-backdrop/use-skyfield-backdrop.ts:53` |
| `computeMapEdge` | 1 | `mixOutlines` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-blend/use-skyfield-blend.ts:58` |
| `cutWhole` | 1 | `readPlace` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-blend/use-skyfield-blend.ts:109` |
| `findCut` | 1 | `readPlace` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-blend/use-skyfield-blend.ts:138` |
| `map(…)` | 1 | `weighMap` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-blend/use-skyfield-blend.ts:167` |
| `mixOutlines` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-blend/use-skyfield-blend.ts:198` |
| `moveView` | 1 | `lookFromPole` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-blend/use-skyfield-blend.ts:251` |
| `weighMap` | 1 | `moveView` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-blend/use-skyfield-blend.ts:348` |
| `tiltCoordinates` | 1 | `turnSky` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/hooks/use-skyfield-orientation/use-skyfield-orientation.ts:118` |
| `cutAtSeam` | 1 | `isPolar` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection.ts:100` |
| `useMemo(…)` | 1 | `canvasPainter` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-paint/hooks/use-skyfield-painter/use-skyfield-painter.ts:47` |
| `paintGlows` | 1 | `renderGlow` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-paint/hooks/use-skyfield-painter/use-skyfield-painter.ts:208` |
| `paintMark` | 1 | `paintTexts` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-paint/hooks/use-skyfield-painter/use-skyfield-painter.ts:226` |
| `subscribePixelRatio` | 1 | `watch` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-paint/use-skyfield-paint.ts:62` |
| `change` | 1 | `watch` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-paint/use-skyfield-paint.ts:72` |
| `groundShapes` | 1 | `outlineMap` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-shapes/use-skyfield-shapes.ts:119` |
| `shapeColor` | 1 | `computeStarRadius` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-shapes/use-skyfield-shapes.ts:258` |
| `shapeGlows` | 1 | `computeStarRadius` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-shapes/use-skyfield-shapes.ts:318` |
| `useMemo(…)` | 1 | `projectSkyfield` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/use-skyfield-view.ts:44` |
| `projectChords` | 1 | `joinPlaces` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/use-skyfield-view.ts:156` |
| `projectCurves` | 1 | `meetsCanvas` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/use-skyfield-view.ts:202` |
| `selectBorders` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/use-skyfield-view.ts:335` |
| `SkyfieldAnimation` | 1 | `useSkyfieldStore` | `projects/caelundas/caelundas-web/src/components/skyfield/components/skyfield-animation/skyfield-animation.tsx:20` |
| `computeSunAscensionDegrees` | 1 | `eclipticToEquatorial` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry.ts:78` |
| `useSkyfieldOverrides` | 1 | `useConstellationName` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:29` |
| `clampNumber` | 1 | `isFiniteNumber` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:136` |
| `normalizeHexadecimalColor` | 1 | `from(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:164` |
| `readStrokes` | 1 | `readStroke` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides.ts:245` |
| `advanceSkyfieldPlayback` | 1 | `advancePlayback` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:46` |
| `resetSkyfieldPlayback` | 1 | `resetPlayback` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:49` |
| `toggleSkyfieldPlayback` | 1 | `togglePlayback` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:52` |
| `flushSync(…)` | 1 | `setPlayback` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:146` |
| `releaseSkyfieldPlaybackFrames` | 1 | `notifyPlaybackFrames` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:327` |
| `retainRangeStartKeyframe` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:350` |
| `setSkyfieldPlaybackRange` | 1 | `setPlayback` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:370` |
| `setSkyfieldPlaybackSpeed` | 1 | `setPlayback` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:393` |
| `toggleSkyfieldPlaybackLoop` | 1 | `setPlayback` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.ts:498` |
| `driftSidereal` | 1 | `driftBackdrop` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/hooks/use-skyfield-easing/use-skyfield-easing.ts:52` |
| `easeMotion` | 1 | `easeView` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/hooks/use-skyfield-easing/use-skyfield-easing.ts:54` |
| `advanceBodies` | 1 | `stepBody` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/hooks/use-skyfield-easing/use-skyfield-easing.ts:83` |
| `advanceSidereal` | 1 | `shortestAngleDelta` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/hooks/use-skyfield-easing/use-skyfield-easing.ts:109` |
| `driftBackdrop` | 1 | `prefersReducedMotion` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/hooks/use-skyfield-easing/use-skyfield-easing.ts:146` |
| `interpolateCamera` | 1 | `shortestAngleDelta` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/hooks/use-skyfield-easing/use-skyfield-easing.ts:200` |
| `isCameraSettled` | 1 | `shortestAngleDelta` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/hooks/use-skyfield-easing/use-skyfield-easing.ts:224` |
| `useEffect(…)` | 1 | `subscribeLiveSkyfieldCamera(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-camera-follow/use-skyfield-camera-follow.ts:51` |
| `subscribeLiveSkyfieldCamera(…)` | 1 | `applyLivePose` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-camera-follow/use-skyfield-camera-follow.ts:54` |
| `map(…)` | 1 | `normalizeSlug` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/use-skyfield-target.constants.ts:134` |
| `useWindowSize` | 1 | `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-window-size/use-window-size.ts:12` |
| `useEffect(…)` | 1 | `measure` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-window-size/use-window-size.ts:21` |
| `useSyncEffect(…)` | 1 | `followLink` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-camera-redraw/use-skyfield-camera-redraw.ts:55` |
| `useSyncEffect(…)` | 1 | `turnByLongitude` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-camera-redraw/use-skyfield-camera-redraw.ts:60` |
| `followLink` | 1 | `parseSkyfieldTarget` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-camera-redraw/use-skyfield-camera-redraw.ts:98` |
| `sampleAndApplyPlaybackFrame` | 1 | `sampleFrame` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/hooks/use-skyfield-motion-targets/use-skyfield-motion-targets.ts:32` |
| `sampleFrame` | 1 | `interpolateBracketBodies` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-motion/hooks/use-skyfield-motion-targets/use-skyfield-motion-targets.ts:139` |
| `receiveMap` | 1 | `glideToMap` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-incoming/use-skyfield-incoming.ts:41` |
| `glideToMap` | 1 | `startGlide` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/hooks/use-skyfield-incoming/use-skyfield-incoming.ts:119` |
| `isFocused` | 1 | `parseSkyfieldTarget` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/hooks/use-skyfield-target-links/use-skyfield-target-links.ts:52` |
| `mergeSkyfieldChange` | 1 | `isFocused` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/hooks/use-skyfield-target-links/use-skyfield-target-links.ts:79` |
| `toLayoutViewSearch` | 1 | `toTargetSearch` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/hooks/use-skyfield-target-links/use-skyfield-target-links.ts:142` |
| `toTargetSearch` | 1 | `formatSkyfieldTarget` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/hooks/use-skyfield-target-links/use-skyfield-target-links.ts:170` |
| `frameSkyfieldTarget` | 1 | `frameTarget` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/hooks/use-skyfield-framing/use-skyfield-framing.ts:75` |
| `locateSkyfieldTarget` | 1 | `locateTarget` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/hooks/use-skyfield-framing/use-skyfield-framing.ts:80` |
| `find(…)` | 1 | `normalizeSlug` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/hooks/use-skyfield-framing/use-skyfield-framing.ts:209` |
| `zoomFor` | 1 | `measureReach` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/hooks/use-skyfield-framing/use-skyfield-framing.ts:289` |
| `select` | 1 | `readTargetCamera` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/use-skyfield-camera.ts:41` |
| `selectCalendarSymbols` | 1 | `toSymbols` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-camera/use-skyfield-camera.ts:128` |
| `useSkyfieldOpacity` | 1 | `useSkyfieldOverrides` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-opacity/use-skyfield-opacity.ts:11` |
| `getMonthGrid` | 1 | `addCalendarDays` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities.ts:149` |
| `parseCalendarDate` | 1 | `anchorDay` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities.ts:296` |
| `toSunday` | 1 | `addCalendarDays` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities.ts:364` |
| `findUnofferedPeriod` | 1 | `isOfferedGroup` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-group-query/event-group-layouts.utilities.ts:12` |
| `isComparing` | 1 | `isComparable` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-group-query/event-group-layouts.utilities.ts:47` |
| `isLinkComparing` | 1 | `isComparable` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-group-query/event-group-layouts.utilities.ts:55` |
| `transform(…)` | 1 | `toStatedRules` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:110` |
| `refine(…)` | 1 | `parseSkyfieldTarget` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:139` |
| `superRefine(…)` | 1 | `findLayoutFaults` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:205` |
| `some(…)` | 1 | `isRelativePeriod` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:233` |
| `findValueFault` | 1 | `some(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts:299` |
| `select` | 1 | `toSkyfieldOptions` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-link/use-skyfield-link.ts:41` |
| `useEffect(…)` | 1 | `describeSkyfieldProblems` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-link/use-skyfield-link.ts:62` |
| `useMemo(…)` | 1 | `createQueue` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-queue/use-skyfield-queue.ts:47` |
| `drainSkyfieldQueue` | 1 | `drainQueue` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-queue/use-skyfield-queue.ts:136` |
| `enqueueLookaheadKeyframes` | 1 | `enqueueLookahead` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-queue/use-skyfield-queue.ts:139` |
| `enqueuePrimarySkyfieldRequest` | 1 | `enqueuePrimary` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-queue/use-skyfield-queue.ts:145` |
| `enqueuePrimary` | 1 | `resolveActiveRequestTime` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-queue/use-skyfield-queue.ts:240` |
| `isCurrentRequest` | 1 | `isStillMounted` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-queue/use-skyfield-queue.ts:301` |
| `isSettledRequest` | 1 | `some(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-queue/use-skyfield-queue.ts:309` |
| `recordSignAndWheelAttributes` | 1 | `recordYearlyToken` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-almanac/hooks/use-skyfield-almanac-records/use-skyfield-almanac-records.ts:292` |
| `useMemo(…)` | 1 | `eventScanner` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-almanac/use-skyfield-almanac.ts:44` |
| `mapEventPage` | 1 | `toPageData` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/calendar-events-api.utilities.ts:187` |
| `queryFn` | 1 | `toValuedAttributes` | `projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:50` |
| `queryFn` | 1 | `mapCalendarEventsResult` | `projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:85` |
| `findValuedAttributes` | 1 | `findAttributes` | `projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:130` |
| `toAttributeValue` | 1 | `toSharedFields` | `projects/caelundas/caelundas-web/src/components/calendar-frame/events-api.utilities.ts:243` |
| `weekEventsOptions` | 1 | `addCalendarDays` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/calendar-events.utilities.ts:118` |
| `queryFn` | 1 | `readEveryEvent` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/calendar-events.utilities.ts:126` |
| `hashView` | 1 | `readRules` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/use-calendar-query.utilities.ts:114` |
| `useSkyfieldOverlays` | 1 | `some(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/hooks/use-skyfield-request-input/hooks/use-skyfield-overlays/use-skyfield-overlays.ts:37` |
| `useMemo(…)` | 1 | `fitSkyfield` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/use-skyfield.ts:54` |
| `fitSkyfield` | 1 | `some(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield/use-skyfield.ts:103` |
| `readLayoutOption` | 1 | `toLayoutOptionSlug` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-layout-names/use-layout-names.ts:48` |
| `useCallback(…)` | 1 | `readWideViewport` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/use-wide-viewport.ts:23` |
| `dropMetricSorts` | 1 | `isMetricName` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog.utilities.ts:50` |
| `select` | 1 | `toLayoutValue` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query.ts:53` |
| `toDaysSearch` | 1 | `toPeriodSearch` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query.ts:105` |
| `WeekNavigation` | 1 | `useLayoutEffect(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/layout-calendar-frame/components/week-navigation/week-navigation.tsx:26` |
| `TimelineNavigation` | 1 | `useLayoutEffect(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/timeline-navigation/timeline-navigation.tsx:26` |
| `formatDrawnTimes` | 1 | `formatDrawnTime` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/calendar-format.utilities.ts:25` |
| `useCallback(…)` | 1 | `toNamedFiles` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-glyphs/hooks/use-event-icons/hooks/use-symbol-icons/use-symbol-icons.ts:29` |
| `useCallback(…)` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-glyphs/hooks/use-event-icons/use-event-icons.ts:60` |
| `useCallback(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-event-format/use-event-format.ts:60` |
| `useIconName` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/attribute-icon/hooks/use-icon-name/use-icon-name.ts:10` |
| `AttributeIcon` | 1 | `useIconName` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/attribute-icon/attribute-icon.tsx:22` |
| `flatMap(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/attribute-lead/attribute-lead-icons.constants.ts:168` |
| `useAttributeGlyph` | 1 | `findByNames` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/attribute-lead/hooks/use-attribute-lead/hooks/use-attribute-glyph/use-attribute-glyph.ts:20` |
| `useNameTint` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-name-tint/use-name-tint.ts:13` |
| `usePill` | 1 | `useNameTint` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-pill/use-pill.ts:20` |
| `useEventLabel` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-event-label/use-event-label.ts:17` |
| `buildAttributeItems` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-attributes/use-event-query-attributes.ts:29` |
| `day` | 1 | `formatShortDay` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/event-menu.constants.ts:27` |
| `useEventQueryMenu` | 1 | `useCalendarDays` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-menu/use-event-query-menu.ts:28` |
| `listEventAttributes` | 1 | `toQueryAttribute` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-menu/use-event-query-menu.ts:77` |
| `findTarget` | 1 | `isNumbers` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-filter/hooks/use-event-query-filter-rules/use-event-query-filter-rules.ts:28` |
| `isNumbers` | 1 | `every(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-filter/hooks/use-event-query-filter-rules/use-event-query-filter-rules.ts:48` |
| `describe` | 1 | `toAttributePick` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-filter/use-event-query-filter.ts:49` |
| `anonymous` | 1 | `onGroupingChange(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-group/use-event-query-group.ts:48` |
| `onGroupingChange(…)` | 1 | `moveToEnd` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-group/use-event-query-group.ts:49` |
| `describe` | 1 | `select` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-group/use-event-query-group.ts:57` |
| `moveToEnd` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-group/use-event-query-group.ts:117` |
| `anonymous` | 1 | `onSortChange(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-sort/use-event-query-sort.ts:54` |
| `listSortOptions` | 1 | `listEventFieldOptions` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-sort/use-event-query-sort.ts:191` |
| `useEventAttributeChanges` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/components/event-menu-submenu/hooks/use-event-attribute-changes/use-event-attribute-changes.ts:11` |
| `useCallback(…)` | 1 | `toEventAttributeNode` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/components/event-menu-submenu/hooks/use-event-menu-submenu/use-event-menu-submenu.ts:55` |
| `map(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/components/event-menu-submenu/event-menu-submenu.tsx:80` |
| `anonymous` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/components/event-menu-submenu/event-menu-submenu.tsx:93` |
| `EventMenuContent` | 1 | `useMenuClick` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/event-menu/components/event-menu-content/event-menu-content.tsx:26` |
| `EventPill` | 1 | `useEventLabel` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-calendar/components/event-pill/event-pill.tsx:31` |
| `useListKeys` | 1 | `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:10` |
| `useMemo(…)` | 1 | `from(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-list-keys/use-list-keys.ts:15` |
| `map(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-timeline-skeleton/hooks/use-timeline-axis/use-timeline-axis.ts:50` |
| `map(…)` | 1 | `toLabel` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-timeline-skeleton/hooks/use-timeline-axis/use-timeline-axis.ts:51` |
| `map(…)` | 1 | `toLabel` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-timeline-skeleton/hooks/use-timeline-axis/use-timeline-axis.ts:56` |
| `listHeadings` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-timeline-skeleton/hooks/use-timeline-axis/use-timeline-axis.ts:142` |
| `map(…)` | 1 | `joinDays` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-timeline-skeleton/hooks/use-timeline-axis/use-timeline-axis.ts:153` |
| `listQuarterHours` | 1 | `from(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-timeline-skeleton/hooks/use-timeline-axis/use-timeline-axis.ts:159` |
| `toFullDay` | 1 | `formatDay` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-timeline-skeleton/hooks/use-timeline-axis/use-timeline-axis.ts:178` |
| `toFullMonth` | 1 | `formatDay` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-timeline-skeleton/hooks/use-timeline-axis/use-timeline-axis.ts:193` |
| `toMonth` | 1 | `formatDay` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-timeline-skeleton/hooks/use-timeline-axis/use-timeline-axis.ts:212` |
| `map(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-timeline-skeleton/layout-timeline-skeleton.tsx:98` |
| `CalendarDayName` | 1 | `useDayFormat` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/components/calendar-month-cell/components/calendar-day-name/calendar-day-name.tsx:20` |
| `useWeekNumber` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-week-number/use-week-number.ts:16` |
| `useCallback(…)` | 1 | `addCalendarDays` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-week-number/use-week-number.ts:25` |
| `useMemo(…)` | 1 | `getMonthGrid` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-body/components/layout-calendar-skeleton/layout-calendar-skeleton.tsx:44` |
| `listEntryGroups` | 1 | `isOpenAt` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities.ts:184` |
| `useCallback(…)` | 1 | `toMonthsSpan` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/layout-calendar-frame/hooks/use-year-periods/use-year-periods.ts:24` |
| `map(…)` | 1 | `toLabel` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-body/components/layout-calendar-year-skeleton/layout-calendar-year-skeleton.tsx:76` |
| `useCallback(…)` | 1 | `toSunday` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/hooks/use-all-day/use-all-day.ts:48` |
| `map(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-body/components/skeleton-columns/components/skeleton-hours/skeleton-hours.tsx:78` |
| `from(…)` | 1 | `addCalendarDays` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-body/components/skeleton-columns/skeleton-columns.tsx:59` |
| `map(…)` | 1 | `toLabel` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-body/components/skeleton-columns/skeleton-columns.tsx:99` |
| `SkeletonBody` | 1 | `isMetricLayout` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/skeleton-body/skeleton-body.tsx:31` |
| `useCallback(…)` | 1 | `addCalendarDays` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:38` |
| `useCallback(…)` | 1 | `addCalendarDays` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:72` |
| `next` | 1 | `apply` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:101` |
| `prev` | 1 | `apply` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:104` |
| `today` | 1 | `apply` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-range-navigation/use-range-navigation.ts:108` |
| `RangeNavigation` | 1 | `useRangeNavigation` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/components/layout-loading/components/range-navigation/range-navigation.tsx:20` |
| `useYearNavigation` | 1 | `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/layout-calendar-frame/components/layout-calendar-year/hooks/use-year-navigation/use-year-navigation.ts:13` |
| `SkyfieldHoverAttributes` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/components/skyfield-hover-card/components/skyfield-hover-attributes/skyfield-hover-attributes.tsx:19` |
| `useMemo(…)` | 1 | `matchAspectEvent` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-aspect-event/use-skyfield-aspect-event.ts:51` |
| `buildFallbackAspectEvent` | 1 | `readBodyInfo` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-aspect-event/use-skyfield-aspect-event.ts:97` |
| `matchAspectEvent` | 1 | `scoreAspectEvent` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-aspect-event/use-skyfield-aspect-event.ts:192` |
| `selectAspectEvents` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-aspect-event/use-skyfield-aspect-event.ts:268` |
| `filter(…)` | 1 | `hasAspectOrEclipseAttribute` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-aspect-event/use-skyfield-aspect-event.ts:272` |
| `useCallback(…)` | 1 | `formatCard` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-hover-card-view/use-skyfield-hover-card-view.ts:36` |
| `formatConstellationCard` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-hover-card-view/use-skyfield-hover-card-view.ts:116` |
| `formatStarCard` | 1 | `formatSigned` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-hover-card-view/use-skyfield-hover-card-view.ts:151` |
| `useMemo(…)` | 1 | `hitListOn` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hit-index/hooks/use-skyfield-hit-items/use-skyfield-hit-items.ts:32` |
| `buildSkyfieldHitIndex` | 1 | `toCellKey` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hit-index/hooks/use-skyfield-hit-search/use-skyfield-hit-search.ts:52` |
| `formatFocus` | 1 | `normalizeSlug` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hit-index/hooks/use-skyfield-hit-search/use-skyfield-hit-search.ts:144` |
| `measureDistance` | 1 | `distanceToSegment` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hit-index/hooks/use-skyfield-hit-search/use-skyfield-hit-search.ts:203` |
| `useCallback(…)` | 1 | `measureLabels` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hit-index/use-skyfield-hit-index.ts:43` |
| `measureLabels` | 1 | `measureMark` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hit-index/use-skyfield-hit-index.ts:109` |
| `select` | 1 | `parseSkyfieldTarget` | `projects/caelundas/caelundas-web/src/components/skyfield/hooks/use-skyfield-target/use-skyfield-target.ts:24` |
| `useCallback(…)` | 1 | `readCard` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hover/use-skyfield-hover.ts:53` |
| `subscribeLiveSkyfieldCamera(…)` | 1 | `cancelPendingWrite` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-pending-write/use-skyfield-pending-write.ts:79` |
| `writePending` | 1 | `cancelPendingWrite` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-pending-write/use-skyfield-pending-write.ts:105` |
| `computePanPosition` | 1 | `panPosition` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-gesture-preview/use-skyfield-gesture-preview.ts:67` |
| `previewZoom` | 1 | `zoomPreview` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-gesture-preview/use-skyfield-gesture-preview.ts:73` |
| `readGestureStart` | 1 | `gestureStart` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-gesture-preview/use-skyfield-gesture-preview.ts:79` |
| `schedulePreview` | 1 | `startPreview` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-gesture-preview/use-skyfield-gesture-preview.ts:81` |
| `panPosition` | 1 | `turnDirection` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-gesture-preview/use-skyfield-gesture-preview.ts:157` |
| `move` | 1 | `measureSpread` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-pinch/use-skyfield-pinch.ts:54` |
| `press` | 1 | `measureSpread` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-pinch/use-skyfield-pinch.ts:71` |
| `useMemo(…)` | 1 | `createPointerHandlers` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-surface-gestures/use-skyfield-surface-gestures.ts:60` |
| `listener` | 1 | `handleWheelGesture` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-surface-gestures/use-skyfield-surface-gestures.ts:119` |
| `cancelDrag` | 1 | `finishPointerDrag` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-surface-gestures/use-skyfield-surface-gestures.ts:206` |
| `onPointerDown` | 1 | `press(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-surface-gestures/use-skyfield-surface-gestures.ts:219` |
| `finishPointerDrag` | 1 | `lift(…)` | `projects/caelundas/caelundas-web/src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-surface-gestures/use-skyfield-surface-gestures.ts:265` |
| `week` | 1 | `formatCalendarDay` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.constants.ts:32` |
| `queryFn` | 1 | `readGroupBatch` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-group-page-options/use-group-page-options.ts:50` |
| `mergeFacets` | 1 | `mergePages` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-facet-merging/use-facet-merging.ts:32` |
| `useMemo(…)` | 1 | `listPageReads` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-page-queries/use-page-queries.ts:36` |
| `useMemo(…)` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-open-group-reads/use-open-group-reads.ts:61` |
| `useCallback(…)` | 1 | `setKept(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-open-group-reads/use-open-group-reads.ts:67` |
| `indexPlacedEvents` | 1 | `toGroupId` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/use-group-facets.ts:95` |
| `toLoadedGroup` | 1 | `toLoadedGroups` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/use-group-facets.ts:117` |
| `toLoadedGroups` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/use-group-facets.ts:147` |
| `map(…)` | 1 | `toLoadedGroup` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/use-group-facets.ts:159` |
| `useCallback(…)` | 1 | `nextExpansion` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-expanded-group-changes/use-expanded-group-changes.ts:70` |
| `useCallback(…)` | 1 | `isOpenAt` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/hooks/use-group-opening/use-group-opening.ts:91` |
| `useMemo(…)` | 1 | `listReadGroups` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open.ts:38` |
| `useLayoutPaging` | 1 | `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-paging/use-layout-paging.ts:16` |
| `readOnLeaves` | 1 | `listUnfinished` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-paging/use-layout-paging.ts:77` |
| `useEffectEvent(…)` | 1 | `then(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-expand-all-answer/use-expand-all-answer.ts:32` |
| `then(…)` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-expand-all-answer/use-expand-all-answer.ts:44` |
| `useMemo(…)` | 1 | `listLoadedGroups` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-group-registration/use-group-registration.ts:24` |
| `EventTooltip` | 1 | `useTapTooltip` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-calendar/components/event-hover-overlay/components/event-tooltip/event-tooltip.tsx:34` |
| `EventCalendarList` | 1 | `useEventFormat` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/event-calendar/components/event-calendar-list/event-calendar-list.tsx:29` |
| `countSpan` | 1 | `findSpanIndex` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-grid-views/use-grid-views.ts:52` |
| `findSpanIndex` | 1 | `findIndex(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-grid-views/use-grid-views.ts:63` |
| `isCounted` | 1 | `every(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-grid-views/use-grid-views.ts:75` |
| `every(…)` | 1 | `findSpanIndex` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-grid-views/use-grid-views.ts:79` |
| `isOnDay` | 1 | `formatCalendarDate` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-grid-views/use-grid-views.ts:85` |
| `isThrough` | 1 | `formatCalendarDate` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-grid-views/use-grid-views.ts:99` |
| `countOf` | 1 | `countSpan` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-grid-views/use-grid-views.ts:144` |
| `holds` | 1 | `isThrough` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/hooks/use-grid-views/use-grid-views.ts:149` |
| `areGroupsOpen` | 1 | `isOpenAt` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-place-opening/use-place-opening.ts:56` |
| `useEventOutline` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-open-groups/hooks/use-event-outline/use-event-outline.ts:11` |
| `map(…)` | 1 | `toScaleOption` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/hooks/use-calendar-catalog/calendar-layouts.constants.ts:172` |
| `map(…)` | 1 | `toProjectionOption` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/hooks/use-calendar-catalog/calendar-layouts.constants.ts:175` |
| `map(…)` | 1 | `toLayoutOption` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/hooks/use-calendar-catalog/calendar-layouts.constants.ts:176` |
| `map(…)` | 1 | `toBranchOptions` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/hooks/use-calendar-catalog/calendar-layouts.constants.ts:183` |
| `useMemo(…)` | 1 | `getMonthGrid` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/calendar-month-grid.tsx:51` |
| `map(…)` | 1 | `toWeekSpan` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-month-grid/calendar-month-grid.tsx:55` |
| `CalendarGridRow` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/components/calendar-grid-row/calendar-grid-row.tsx:43` |
| `flatMap(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-all-day/calendar-all-day.tsx:60` |
| `CalendarGroupHeading` | 1 | `usePill` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/components/calendar-grid-headings/components/calendar-group-heading/calendar-group-heading.tsx:22` |
| `map(…)` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/components/calendar-grid-headings/calendar-grid-headings.tsx:55` |
| `useGridGeometry` | 1 | `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/hooks/use-grid-geometry/use-grid-geometry.ts:22` |
| `getStretch` | 1 | `getColumnWidth` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/hooks/use-grid-geometry/use-grid-geometry.ts:107` |
| `useEffect(…)` | 1 | `subscribe(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/hooks/use-grid-scroll/use-grid-scroll.ts:133` |
| `openHours` | 1 | `alignRows` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/hooks/use-grid-scroll/use-grid-scroll.ts:234` |
| `useGridWidth` | 1 | `useLayoutEffect(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/hooks/use-grid-width/use-grid-width.ts:16` |
| `useLayoutEffect(…)` | 1 | `measure` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/hooks/use-grid-width/use-grid-width.ts:27` |
| `createAttributeIndex` | 1 | `indexFieldAttributes` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/hooks/use-attribute-index/use-attribute-index.ts:29` |
| `readChildrenKeys` | 1 | `closeEventAttributes` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/hooks/use-event-group-keys/use-event-group-keys.ts:136` |
| `useMemo(…)` | 1 | `placeEvents` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/hooks/use-hour-days/use-hour-days.ts:63` |
| `useMemo(…)` | 1 | `placeBlocks` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/hooks/use-hour-days/use-hour-days.ts:67` |
| `useCallback(…)` | 1 | `toSunday` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/hooks/use-hour-days/use-hour-days.ts:72` |
| `listPaths` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/hooks/use-hour-days/use-hour-days.ts:192` |
| `placeBlocks` | 1 | `formatCalendarDate` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/hooks/use-hour-days/use-hour-days.ts:211` |
| `placeEvent` | 1 | `isThrough` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/hooks/use-hour-days/use-hour-days.ts:234` |
| `toColumn` | 1 | `toSorted(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/calendar-hour-grid/hooks/use-hour-days/use-hour-days.ts:286` |
| `readCalendarSearch` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities.ts:181` |
| `useMemo(…)` | 1 | `createEventGroupFields` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.ts:35` |
| `useMemo(…)` | 1 | `toEventFilterInput` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-near-weeks/use-near-weeks.ts:34` |
| `useMemo(…)` | 1 | `joinEvents` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/hooks/use-near-weeks/use-near-weeks.ts:49` |
| `useDurationSpan` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-duration-span/use-duration-span.ts:20` |
| `useCallback(…)` | 1 | `getSortMetric` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-tree/hooks/use-metric-compare/use-metric-compare.ts:47` |
| `usePickedGroup` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-layout-metric-groups/hooks/use-metric-expansion/hooks/use-picked-group/use-picked-group.ts:11` |
| `useMetricGroupRows` | 1 | `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-layout-metric-groups/hooks/use-metric-group-rows/use-metric-group-rows.ts:12` |
| `toMetricSort` | 1 | `findIndex(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-layout-metric-groups/use-layout-metric-groups.ts:133` |
| `findIndex(…)` | 1 | `isMetricName` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-layout-metric-groups/use-layout-metric-groups.ts:139` |
| `useCallback(…)` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-charts/hooks/use-chart-state/use-chart-state.ts:26` |
| `useCallback(…)` | 1 | `findLast(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/chart-plot/hooks/use-charts-axis/use-charts-axis.ts:30` |
| `useCallback(…)` | 1 | `from(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/chart-plot/hooks/use-charts-axis/use-charts-axis.ts:55` |
| `anonymous` | 1 | `handleClick` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/chart-plot/chart-plot.tsx:121` |
| `anonymous` | 1 | `handleClick` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/chart-plot/chart-plot.tsx:137` |
| `MetricChart` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-charts/components/metric-chart/metric-chart.tsx:36` |
| `anonymous` | 1 | `onSortChange(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/components/layout-database-charts/hooks/use-layout-database-charts/hooks/use-chart-list/use-chart-list.ts:59` |
| `resolveColumns` | 1 | `findColumn` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table/use-table.utilities.ts:45` |
| `EventDatabase` | 1 | `useTable` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/event-database/event-database.tsx:28` |
| `EventGroupDatabase` | 1 | `useTableGroupRow` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/event-group-database/event-group-database.tsx:37` |
| `moveListItem` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-column-head/hooks/use-facet-menu/use-facet-menu.ts:32` |
| `useCallback(…)` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-column-head/hooks/use-sort-columns/use-sort-columns.ts:53` |
| `useCallback(…)` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-column-head/hooks/use-sort-columns/use-sort-columns.ts:70` |
| `anonymous` | 1 | `onSortChange(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-column-head/hooks/use-sort-columns/use-sort-columns.ts:107` |
| `onSort` | 1 | `onSortChange(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-column-head/hooks/use-sort-columns/use-sort-columns.ts:113` |
| `anonymous` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/table-column-head/hooks/use-table-column-heads/use-table-column-heads.ts:64` |
| `map(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/components/events-table/events-table.tsx:100` |
| `useFacetIcons` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-facet-icons/use-facet-icons.ts:15` |
| `toGroupNode` | 1 | `toNode` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table-rows/use-table-rows.ts:272` |
| `useMemo(…)` | 1 | `createEventGroupFields` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-table/hooks/use-table-columns/use-table-columns.ts:46` |
| `DatabaseGroupCard` | 1 | `useTableGroupRow` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-cards/components/database-card-nodes/components/database-group-card/database-group-card.tsx:30` |
| `useMemo(…)` | 1 | `nestRows` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-database-cards/hooks/use-layout-database-cards/use-layout-database-cards.ts:46` |
| `useCallback(…)` | 1 | `readAxisDate` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/timeline-date-menu/hooks/use-axis-day/use-axis-day.ts:24` |
| `TimelineDateMenu` | 1 | `useAxisDay` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/timeline-date-menu/timeline-date-menu.tsx:30` |
| `split(…)` | 1 | `toMonth` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/timeline-period-row/hooks/use-timeline-periods/use-timeline-periods.ts:64` |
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
| `useViewportSize` | 1 | `useEffect(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-row-list/components/virtual-list/hooks/use-viewport-size/use-viewport-size.ts:15` |
| `useEffect(…)` | 1 | `anonymous` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-row-list/components/virtual-list/hooks/use-viewport-size/use-viewport-size.ts:29` |
| `useMemo(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-row-list/components/virtual-list/hooks/use-virtual-list/use-virtual-list.ts:30` |
| `useCallback(…)` | 1 | `setAnswered(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-row-list/components/virtual-list/hooks/use-virtual-list/use-virtual-list.ts:51` |
| `useEventRowHeight` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/event-row-list/hooks/use-event-row-height/use-event-row-height.ts:21` |
| `EventClusterDialog` | 1 | `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/event-cluster-dialog/event-cluster-dialog.tsx:41` |
| `useMemo(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/components/event-cluster-dialog/event-cluster-dialog.tsx:48` |
| `useLayoutTimelineScale` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline/hooks/use-layout-timeline-scale/use-layout-timeline-scale.ts:13` |
| `useMemo(…)` | 1 | `formatCalendarDate` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/components/layout-timeline/layout-timeline.tsx:123` |
| `usePaintAttributes` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/hooks/use-paint-attributes/use-paint-attributes.ts:17` |
| `useCallback(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/hooks/use-color-schemes/use-color-schemes.ts:32` |
| `useMemo(…)` | 1 | `createEventGroupFields` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/use-group-colorings.ts:34` |
| `useMemo(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-group-colorings/use-group-colorings.ts:38` |
| `useCallback(…)` | 1 | `getLayoutDays` | `projects/caelundas/caelundas-web/src/components/layouts/hooks/use-layout-toolbar/hooks/use-toolbar-navigation/use-toolbar-navigation.ts:32` |
| `isKeptSort` | 1 | `isKeptSort` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/hooks/use-query-link/use-query-link.ts:116` |
| `isKeptSort` | 1 | `isMetricName` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/hooks/use-query-link/use-query-link.ts:216` |
| `onChange` | 1 | `toEntry` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/use-calendar-query.ts:81` |
| `onPageChange` | 1 | `defaultPage` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/use-calendar-query.ts:96` |
| `search` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/use-calendar-query.ts:104` |
| `onPress` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/use-calendar-query.ts:178` |
| `useSkyfieldControls` | 1 | `useConstellationName` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-sky-rows/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:17` |
| `listShown` | 1 | `listShownFigures` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-sky-rows/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:24` |
| `toResetChange` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-sky-rows/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:131` |
| `toSkyParameterChange` | 1 | `isDefault` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-sky-rows/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls.ts:139` |
| `findReason` | 1 | `isMissingFromSky` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-hidden-rows/use-skyfield-hidden-rows.ts:31` |
| `buildStarsBranch` | 1 | `sort(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-focus-menu/use-skyfield-focus-menu.ts:406` |
| `onValueChange` | 1 | `parseSkyfieldTarget` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-focus/use-skyfield-focus.ts:67` |
| `nameFocus` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-focus/use-skyfield-focus.ts:148` |
| `onPick` | 1 | `toCenterChange` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:155` |
| `anonymous` | 1 | `stepAltitude` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:165` |
| `anonymous` | 1 | `stepAltitude` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:171` |
| `anonymous` | 1 | `stepZoom` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:380` |
| `anonymous` | 1 | `stepZoom` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-navigation/use-skyfield-navigation.ts:386` |
| `anonymous` | 1 | `subscribeThrottledCameraPose` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-viewed-settings/use-skyfield-viewed-settings.ts:38` |
| `useSyncExternalStore(…)` | 1 | `readDisplayedCameraPose` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-viewed-settings/use-skyfield-viewed-settings.ts:44` |
| `setTimeout(…)` | 1 | `redraw` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-strips/hooks/use-skyfield-strips/hooks/use-skyfield-viewed-settings/use-skyfield-viewed-settings.ts:138` |
| `PanelSelect` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/components/panel-select/panel-select.tsx:23` |
| `anonymous` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/components/skyfield-player/skyfield-player.tsx:72` |
| `SkyfieldPresetSelect` | 1 | `flatMap(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/components/skyfield-preset-select/skyfield-preset-select.tsx:19` |
| `flatMap(…)` | 1 | `flatMap(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/components/skyfield-preset-select/skyfield-preset-select.tsx:27` |
| `anonymous` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/components/skyfield-preset-select/skyfield-preset-select.tsx:47` |
| `onValueChange` | 1 | `pan` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/hooks/use-skyfield-dials/use-skyfield-dials.ts:58` |
| `onValueChange` | 1 | `pan` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/hooks/use-skyfield-dials/use-skyfield-dials.ts:70` |
| `onValueChange` | 1 | `toFieldOfView` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/hooks/use-skyfield-dials/use-skyfield-dials.ts:81` |
| `toText` | 1 | `toFieldOfView` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/hooks/use-skyfield-dials/use-skyfield-dials.ts:88` |
| `anonymous` | 1 | `closeChoices` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/skyfield-panel.tsx:76` |
| `anonymous` | 1 | `closeChoices` | `projects/caelundas/caelundas-web/src/components/query-bar/components/skyfield-panel/skyfield-panel.tsx:90` |
| `useMemo(…)` | 1 | `toLayoutAttributes` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/hooks/use-calendar-catalog/use-calendar-catalog.ts:78` |
| `anonymous` | 1 | `toGlyph` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/hooks/use-calendar-catalog/use-calendar-catalog.ts:132` |
| `toStandingSorts` | 1 | `isPagedLayout` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-calendar-query/hooks/use-calendar-catalog/use-calendar-catalog.ts:280` |
| `map(…)` | 1 | `toCalendarText` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-export-rows/hooks/use-events-export/hooks/use-event-files/use-event-files.ts:97` |
| `map(…)` | 1 | `foldLine` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-export-rows/hooks/use-events-export/hooks/use-event-files/use-event-files.ts:116` |
| `toJsonFile` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-export-rows/hooks/use-events-export/hooks/use-event-files/use-event-files.ts:149` |
| `map(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-export-rows/hooks/use-events-export/hooks/use-event-files/use-event-files.ts:195` |
| `map(…)` | 1 | `toCell` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-export-rows/hooks/use-events-export/hooks/use-event-files/use-event-files.ts:195` |
| `packFiles` | 1 | `anonymous` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-export-rows/hooks/use-events-export/use-events-export.ts:77` |
| `readPages` | 1 | `from(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-export-rows/hooks/use-events-export/use-events-export.ts:131` |
| `from(…)` | 1 | `readPage` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-export-rows/hooks/use-events-export/use-events-export.ts:142` |
| `saveFile` | 1 | `setTimeout(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-export-rows/hooks/use-events-export/use-events-export.ts:150` |
| `select` | 1 | `readDates` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-export-rows/use-export-rows.ts:43` |
| `onPress` | 1 | `save` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-export-rows/use-export-rows.ts:107` |
| `toFacets` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-group-capabilities/use-group-capabilities.ts:45` |
| `map(…)` | 1 | `toWord` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-group-capabilities/use-group-capabilities.ts:46` |
| `NotificationEstimate` | 1 | `useNotificationEstimate` | `projects/caelundas/caelundas-web/src/components/query-bar/components/notification-estimate/notification-estimate.tsx:18` |
| `anonymous` | 1 | `commit` | `projects/caelundas/caelundas-web/src/components/query-bar/components/summary-time/summary-time.tsx:74` |
| `stop` | 1 | `end` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notification-choice/use-notification-choice.ts:45` |
| `setSummaryTime` | 1 | `change` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notification-choice/use-notification-choice.ts:70` |
| `useNotificationDays` | 1 | `formatDay` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notification-days/use-notification-days.ts:11` |
| `isCurrent` | 1 | `readLinkFiltering` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notification-query/use-notification-query.ts:35` |
| `search` | 1 | `toLink` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notification-query/use-notification-query.ts:86` |
| `replaceDays` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notification-query/use-notification-query.ts:125` |
| `usePushBrowser` | 1 | `readSupport` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notifications/hooks/use-push-browser/use-push-browser.ts:12` |
| `findSubscription` | 1 | `readSupport` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notifications/hooks/use-push-browser/use-push-browser.ts:29` |
| `isSignedWith` | 1 | `findSubscription` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notifications/hooks/use-push-browser/use-push-browser.ts:38` |
| `readEndpoint` | 1 | `findSubscription` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notifications/hooks/use-push-browser/use-push-browser.ts:53` |
| `subscribe` | 1 | `requestAddress` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notifications/hooks/use-push-browser/use-push-browser.ts:90` |
| `unsubscribe` | 1 | `findSubscription` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notifications/hooks/use-push-browser/use-push-browser.ts:111` |
| `onSuccess` | 1 | `keep` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/hooks/use-notifications/use-notifications.ts:87` |
| `onExtend` | 1 | `send(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/use-notifications-row.ts:68` |
| `handlePick` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/use-notifications-row.ts:81` |
| `onPick` | 1 | `handlePick` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/use-notifications-row.ts:113` |
| `listOtherRows` | 1 | `toRunNote` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/use-notifications-row.ts:127` |
| `listPicked` | 1 | `map(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-notifications-row/use-notifications-row.ts:150` |
| `onPick` | 1 | `find(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-sky-rows/hooks/use-display-sky/hooks/use-display-projection/use-display-projection.ts:63` |
| `onPick` | 1 | `pickLeaf` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-sky-rows/hooks/use-display-sky/use-display-sky.ts:42` |
| `toOptions` | 1 | `toOptionNode` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-sky-rows/hooks/use-display-sky/use-display-sky.ts:157` |
| `onPick` | 1 | `pickRows` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-sky-rows/hooks/use-skyfield-display/use-skyfield-display.ts:79` |
| `buildBackdropBranch` | 1 | `filter(…)` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-sky-rows/hooks/use-skyfield-display/use-skyfield-display.ts:101` |
| `map(…)` | 1 | `normalizeSlug` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-sky-rows/hooks/use-skyfield-display/use-skyfield-display.ts:337` |
| `listBranchLeaves` | 1 | `listLeafValues` | `projects/caelundas/caelundas-web/src/components/query-bar/hooks/use-sky-rows/hooks/use-skyfield-display/use-skyfield-display.ts:341` |
| `findPagePlace` | 1 | `isPagedLayout` | `projects/caelundas/caelundas-web/src/components/calendar-page/hooks/use-loaded-read/use-loaded-read.ts:45` |
| `useAttributeIcons` | 1 | `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/components/attribute-icons-provider/hooks/use-attribute-icons/use-attribute-icons.ts:11` |
| `AttributeIconsProvider` | 1 | `useAttributeIcons` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/components/attribute-icons-provider/attribute-icons-provider.tsx:22` |
| `useOpenQuery` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/use-open-query.ts:14` |
| `useCallback(…)` | 1 | `keepOpenGroups` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/use-open-query.ts:27` |
| `CalendarProviders` | 1 | `useOpenQuery` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/calendar-providers/calendar-providers.tsx:45` |
| `useOutsideDataset` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-empty/components/outside-dataset/hooks/use-outside-dataset/use-outside-dataset.ts:10` |
| `OutsideDataset` | 1 | `useOutsideDataset` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-empty/components/outside-dataset/outside-dataset.tsx:34` |
| `useMemo(…)` | 1 | `parseCalendarDate` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-index-calendar/use-index-calendar.ts:57` |
| `useMemo(…)` | 1 | `createEventGroupFields` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-index-calendar/use-index-calendar.ts:59` |
| `useMemo(…)` | 1 | `expandSort` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-index-calendar/use-index-calendar.ts:67` |
| `handleFilterChange` | 1 | `toFilterEdit` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/hooks/use-index-calendar/use-index-calendar.ts:79` |
| `listReadMetrics` | 1 | `getSortMetric` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-database-metrics/hooks/use-metric-values/calendar-metrics.utilities.ts:117` |
| `toPageQuery` | 1 | `defaultPage` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-sections/calendar-reads.utilities.ts:308` |
| `toOwnEventDays` | 1 | `toEventDays` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-empty/calendar-emptiness.utilities.ts:196` |
| `toYearSpans` | 1 | `toMonthsSpan` | `projects/caelundas/caelundas-web/src/components/layouts/components/layout-calendar/components/layout-calendar-frame/components/calendar-year-grid/calendar-year-grid.utilities.ts:12` |
| `toMetricInputQuery` | 1 | `toGroupFacetsQuery` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/calendar-group-queries.utilities.ts:87` |
| `isUngrouped` | 1 | `isHourLayout` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-open-group-reads/calendar-group-plan.utilities.ts:90` |
| `readWindowDays` | 1 | `resolveWindow` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/calendar-loader.utilities.ts:155` |
| `findUnknownColumn` | 1 | `listAttributeKeys` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/calendar-loader.utilities.ts:182` |
| `findUnknownMetric` | 1 | `isMetricName` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/index-calendar/calendar-loader.utilities.ts:199` |
| `queryFn` | 1 | `loadCalendar` | `projects/caelundas/caelundas-web/src/components/calendar-page/calendar-page-query.utilities.ts:46` |
| `useLinkError` | 1 | `describeLinkError` | `projects/caelundas/caelundas-web/src/components/calendar-page/components/layout-error/hooks/use-link-error/use-link-error.ts:10` |
| `useMemo(…)` | 1 | `toCompleteLink` | `projects/caelundas/caelundas-web/src/components/calendar-page/hooks/use-complete-link/use-complete-link.ts:26` |
| `useMemo(…)` | 1 | `buildMetricCatalog` | `projects/caelundas/caelundas-web/src/components/calendar-page/hooks/use-shown-page/use-shown-page.ts:39` |
| `useSkeletonDays` | 1 | `useMemo(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-skeleton-days/use-skeleton-days.ts:23` |
| `useSkeletonWidth` | 1 | `useCallback(…)` | `projects/caelundas/caelundas-web/src/components/layouts-skeleton/hooks/use-skeleton-width/use-skeleton-width.ts:10` |
| `IndexError` | 1 | `useLinkError` | `projects/caelundas/caelundas-web/src/routes/index.tsx:88` |
| `IndexPending` | 1 | `readDisplay` | `projects/caelundas/caelundas-web/src/routes/index.tsx:203` |
| `getRouter` | 1 | `createQueryClient` | `projects/caelundas/caelundas-web/src/router.tsx:13` |

</details>
<!-- callidescope:end -->
