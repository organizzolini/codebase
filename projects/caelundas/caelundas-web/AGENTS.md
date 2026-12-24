# caelundas-web

**Build**: Fully static, in TanStack Start's single-page mode: the build
renders one shell page ahead of time, every route renders in the browser, and
there are no server functions. All data comes from the `caelundas-api` GraphQL
API, which the browser calls directly

**Purpose**: Browse the astronomical events `caelundas-cli` calculates, as a
calendar over the `caelundas-api` GraphQL API, which reads the Caelundas
Postgres

Start the web app, API, and local Postgres together with
`pnpm exec nx run caelundas-web:start`. PostgreSQL must have been migrated and
ingested separately:

```bash
nx run caelundas-db:migration:run   # Local Postgres and its schema
nx run caelundas-cli:start          # Ingest events (see caelundas-cli)
nx run caelundas-web:start          # Web, API, and healthy local Postgres
```

The app reads the API at `VITE_CAELUNDAS_API_URL`, `http://localhost:6173/graphql`
when unset. The API must allow this app's origin (CORS), as the browser calls it
directly.
Set `CAELUNDAS_API_PORT` in the shell when using a non-default API port so the
Nx health check uses the same port.
Never start `caelundas-api:start` first: `caelundas-web:start` already starts it,
and the second start fails on the busy port. A database holding hundreds of
thousands of events needs `NODE_OPTIONS=--max-old-space-size=4096`, or the API
runs out of memory near 2 GB and the browser reports "Load failed".

## Data Pipeline

Nothing is bundled and nothing is built from data: `build` runs Vite, while
`start` also starts its API and database dependencies. The project holds no
schema, seed, or database. The data
flows one way:

1. `caelundas-cli` ingests events into the Caelundas Postgres and rewrites its
   read model; `caelundas-db` owns the schema.
2. `caelundas-api` answers GraphQL over that read model through five queries: `calendarEvents` (filtered, grouped, sorted, selected, and paged events or groups at every grouping level asked, with metrics), `tags` (facets), `metrics` (the metric and measure catalog), `skyfield`, and `health`; views are client constants in `view-strip.constants.ts`. Filters, groupings, sorts, selections, and pages are evaluated there, not here.
3. The browser sends `tags`, `metrics`, and `skyfield` through `queryApi`, and sends each `calendarEvents` call (including `describeDataset` via `events`, `first-start`, and `last-start`, plus opening groups by filter and reading metric totals/previews) as a request of its own via `readCalendarEvents`. Every read but the sky's goes through the router's TanStack Query client (see Reads below). The client holds only what the API cannot know: lane packing, clustering, event group keys computed locally via `readGroupKeys`/`readLevelGroupKeys`, and the tree of groups a layout draws.

Tests answer GraphQL through a typed `graphql.link` in `testing/`: `caelundasApi`
in `testing/api/caelundas-api.ts` is the link to the API's URL, and `serveGraphqlApi(...handlers)`
from `@codebase/interface/testing` serves handlers on it; importing that registers the shared server for `@codebase/testing/react/setup` to run around each test file. The server then runs for later files in the same worker, when `isolate` is false, until one resets the registry. A test file that reaches the API must import it. A test gets its own query client from `testing/api/query-client.tsx` (retrying at once), and each rendered route its own. Fixtures come from `testing/calendar/calendar-api/calendar-api.ts`.

## GraphQL Code Generation

The web app reads the `caelundas-api` schema through typed operations, as
`lexico-web` does. `codegen.ts` reads the four documents in `src/graphql/operations/`
(`calendar-events.graphql`, `tags.graphql`, `metrics.graphql`, and `skyfield.graphql`) and writes `operations.ts` (the types and typed documents) to
`src/graphql/generated/`. The generated file is
committed and never edited. It does not use `@codebase/interface/client`'s
shared configuration, which also emits the schema's own types and Zod
validators: those redeclare the enums and inputs these operations take.

```bash
nx run caelundas-web:codegen          # Regenerate from the API's schema
nx run caelundas-web:codegen:check    # Fail when a committed file is stale
nx run caelundas-web:codegen-watch    # Regenerate on change
```

The schema is the committed `caelundas-api/src/schema.gql`, so codegen needs no running API. After changing the API's resolvers or types, regenerate it with `nx run caelundas-api:graphql-schema:write`.

**Reads.** `getRouter` makes one `QueryClient` per router (`createQueryClient`), puts
it in the router context and provides it to the tree. It never reads an answer twice
while it keeps it (30 minutes unused; a reload of the page reads again), shares
identical reads in flight, keeps no failed read, and sends again, at most twice, after
a network failure or an HTTP 5xx, never after an error the API reports. `events-api.utilities.ts`
holds the `queryOptions` factories (`calendarEventsOptions`, `metricCatalogOptions`,
and the facets'), each passing its `signal` to `fetch` in `queryApi`. A function that
reads takes the client and calls `readShared`, through which an aborted caller leaves
the query, whose fetch stops once nothing else waits on it; a component uses `useQuery`.
The sky's frames are queued by `useSkyfield` and are not queries.
`calendar-events-api.utilities.ts` builds `calendarEvents` variables
(`toCalendarEventsInput`, `shiftPreviousDays`). The API's address is the
`VITE_CAELUNDAS_API_URL` build variable, `http://localhost:6173/graphql` when unset.

- **Calendar**: the vendored ReUI event calendar from `@codebase/presentation`, composed here and never edited.

The layouts add their data layer. A component folder is a conformetry instance
(`<component>.tsx` with a `div` root that takes a `className`, and a
`<component>.unit.test.tsx` whose first case checks it). A unit nests under what
renders or calls it: a component renders its children from
`<component>/components/<child>/`, and a component or hook calls its hooks from
`<unit>/hooks/<use-child>/`. A unit several others share sits at their nearest
shared owner, and a hook the route calls sits with the component that most owns its
concept (`use-filter-query` in the filter strip, `use-layout-parameters` in the layout
strip). A hook never owns a component, and there are no topic folders: `src/` has no
`hooks/` folder.

```text
src/
  components/                    # What the routes render, each with its own tree beneath it
    calendar-frame/              # The root document shell wrapping routes over the skyfield, and events-api
    skyfield/                    # The sky behind the calendar and the Skyfield layout
    calendar-page/               # The `/` page wrapper and its index-calendar/ subtree:
                                 # loader (calendar-loader), providers (calendar-providers,
                                 # layout-groups-provider), emptiness notice (layout-empty), and shared
                                 # primitives (event-glyphs, event-menu, tag-icon, tag-lead), and layout-error/
    layouts/                     # The routed layout switcher and toolbar; its components/ hold
                                 # calendar-toolbar, layout-calendar, layout-database-metrics,
                                 # layout-sections (layout-database-table, layout-timeline, calendar-reads),
                                 # event-card, event-row-list, pill, and tag-pills
    layouts-skeleton/            # The skeleton each layout shows while it loads
    page-not-found/
    query-bar/                   # The query bar: layout-strips (layout, display, view, page),
                                 # filter, group, select, sort, query-strip and query-facet-button
    query-menu-tree/             # The tag tree every strip and the event menu share
  graphql/
    operations/                  # One .graphql document per query
    generated/                   # Generated typed documents
testing/
  api/                           # The typed link (caelundas-api.ts) and each test's query client (query-client.tsx)
  calendar/calendar-api/calendar-api.ts, calendar/calendar-fixture.ts
                                 # Fixtures the mocked API answers with
  calendar/calendar-api/index-route/
                                 # Most of the `/` route's integration tests
  render-with-search.tsx
                                 # Renders a component on a memory router: its hooks read and write a real link
```

### Conventions

- **Hooks.** A hook file has no private module functions. Each piece of logic
  becomes a `useMemo` or `useCallback` member, so results stay stable.
  Callidescope counts a member as a frame under its hook and as one callee toward
  its breadth (limits: depth 6, breadth 8). A member that calls another member of
  the same hook, a property it received, or a destructured result adds neither.
  When a hook has no frame left, flatten its chain: the caller calls the sub-hook
  and passes the result down as an argument, instead of the hook calling it. This
  trades depth for breadth. A function with one user lives in that user; it
  becomes its own sub-hook only as a separate concern. A sub-hook lives at
  `use-*/hooks/use-*/` beneath its caller (or, when several hooks share it,
  beneath one of them, and the others import it from there), and a component's
  hooks sit in its own `hooks/` folder. Where nesting would pass the folder depth
  ceiling, it sits beside its caller, and it may import its parent's constants.
- **Non-React code** (the loader, the API client, the search schema reader, route test
  helpers) lives only in `*.utilities.ts` files, next to `*.constants.ts`,
  `*.schemas.ts` and `*.types.ts`.
- **The vendored calendar** is imported as `ReuiEventCalendar`.
- **The timeline's scales** are Day, Week, Month and Year.

### Skyfield Data

The app draws the skyfield (the star-field behind the calendar) on a canvas. The API's `skyfield` query reads the `stars`,
`constellations` and `constellation_edges` tables that `caelundas-cli`'s
`skyfield` command fills and returns the sky's coordinates, which `useSkyfield` asks for.
`useSkyfieldCamera` runs the one animation loop, which eases the Skyfield layout's camera and
drifts the backdrop behind the others, gliding between the two as the layout changes (`blendFrames`), over the last sky until the
layout's own arrives (`carrySkyfield`), and publishing a `{ background, frame, options, scene }` drawing each frame;
`SkyfieldCanvas` projects and paints it, and hover and click read the published view.
`skyfield-projection.utilities.ts` alone holds the projection. The stars are the HYG star database v4.1 (CC BY-SA 4.0, David Nash
and the HYG contributors, <https://github.com/astronexus/HYG-Database>), stored
to magnitude 6.5 and declination -45 degrees or north; the stored catalog is a
derived work under the same license, so keep this credit wherever it is
documented. The figures and borders are d3-celestial's (BSD-3-Clause, Olaf Frohn,
<https://github.com/ofrohn/d3-celestial>). The 88 constellations the menu
lists are a constant in `skyfield.constants.ts`. This app owns the link:
`readSkyfieldOverrides` reads `skyfield.*` keys, reading a color like `skyfield.top`,
clamping the opacity to 0-1 and the width to 0-10 pixels, and falling back to
the `DEFAULT_OPTIONS` default with one console warning for a value it cannot
read, as for an unknown constellation name; `toSkyfieldInput` sends the API the few it
answers by, and the canvas draws with the rest, so a new color or view asks for nothing. `skyfield.constellations` (the zodiac when absent, none for `none`
or empty) selects the figures, `skyfield.lines` (drawn unless `false`, which the link
writes when hidden) their lines, `skyfield.boundaries` (off by default) the constellation borders
with `skyfield.boundaryColor`, `skyfield.boundaryOpacity` and `skyfield.boundaryWidth`
(`ffffff`, `0.24`, `0.8`), and `skyfield.ecliptic` with its three style keys
the ecliptic, all drawn on the canvas. The skyfield controls (`src/components/query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/`)
are in the query bar's Display strip (`useDisplayStrip`), under its Skyfield branch: each
number is a slider over the range its control declares (`minimum`, `maximum`, `step`; the
opacities step by 0.05), each color the ReUI color picker writing the same six-digit
hexadecimal the link always held, and each option's label says what it sets ("Skyfield
top color", "Star drift speed", "Ecliptic line width"). An absent `skyfield.constellations`
is the zodiac everywhere: `useSkyfieldSettings` reads the keys through
`readSkyfieldOverrides` and writes them with `navigate({ replace: true })`, the
`use-skyfield-controls` mappings remove a key set back to its default, and the
Default skyfield row removes them all but `skyfield.debug`. The strip's rows are
data (`use-display-strip.constants.ts`): checkbox, button group, slider or color
picker, drawn by the query menu tree's input parts and written to the link as a
drag or pick goes, a slider on each step its thumb reaches.

**Focus.** `skyfield.focus` in the link (`body:mars`, `star:32349`,
`aspect:trine:mars:venus`) is the only record of what the view is centered on;
`use-skyfield-target` parses, names, writes and clears it. A click on the sky or
a pick in the Focus strip sets it, and the camera then follows it each frame
without writing the link. The strip names the target alone (`Skyfield` when
there is none), marks a hidden one (`findSkyfieldHiddenReason`, which the menu
shares to disable its rows: a body the filter leaves out or the sky cannot
draw, or a star or constellation figure the drawn sky lacks), lists the aspects
and eclipses held now, and clears it with × or Escape (an open menu or dialog,
or a text field, takes Escape first). While focused the Altitude, Longitude and Zoom strips read
the camera on screen and step from it: a pan releases the focus, a zoom keeps it.
A layout change that enters or leaves the Skyfield layout (`toLayoutViewSearch`)
resets the view's keys: `sky:whole` on the way in, none on the way out.

The calendar's tests call `renderCalendarRoute` from `testing/render-route.tsx`,
which first serves the mocked calendar API, or the one a test passes, and then
renders through that same function.

The layouts' route tests live in `src/components/layouts/layouts.integration.test.tsx`, beside
the route's own, only to keep each file under the line limit; shared steps
live in `testing/calendar/calendar-page.ts`.

Most of the `/` route's integration tests live in
`testing/calendar/calendar-api/index-route/`, because every `*.integration.test.tsx`
in `src/routes` is checked as a route instance, so new ones go there.

## Layout

The page is the calendar across the whole viewport (a wide screen's page is
exactly the window's height, the month too: its weeks split what the toolbar
leaves, each day row never under 6rem, so only a window or phone too short for
that scrolls the page) under a toolbar of two
rows: today, previous and next and the
period's title at the right; then the query bar, whose strips are Layout, Display, View,
Page, Select, Group, Sort and Filter, each a labelled row of facets (the
Layout strip lists the layouts). The menus' triggers carry an icon and no arrow. Times render in the zone the dataset's events carry.

- The layouts are month, week, day, timeline, table, charts and totals, listed in
  `src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.constants.ts`; the app owns that list, so a
  layout is added or cut there. The `layout` search parameter holds the one picked.
  Without it, the layout follows the width: the table below 768 pixels, the
  month above, read synchronously so the first render is already right.
- Charts and Totals measure the events of the table's days (`layout.date` and `layout.end`,
  the same days and the same filter and grouping) instead of listing them. `calendarEvents`
  returns one level of their groups (`CalendarGroup`), the only level a read sends, so the same grouping gives the labels the tree has, and a
  compare-only group exists even with no current event.
  The page load reads the `metrics` catalog query (`chooseMetrics` picks the metrics, from the catalog,
  and `readLayoutMetrics` reads their whole-set numbers via `calendarEvents`, reading a second time on `shiftPreviousDays(days)` when comparing) and the groups of the same
  days and filter (`toMetricInputQuery`), so the layouts draw what the load passes down: `loadedMetrics`
  holds the totals and `tree` the groups. `layout.compare` and `select.metrics` load the page anew.
  Each layout's top hook draws those groups through `useGroupLevels`: a closed group draws its own
  bar or card from its `values`, stacked by the child tags `buildExtraCalls` fetches as `previews`, and opening it
  (`LayoutGroupsContext`, written to the link's `open`, so groups open everywhere carry across every
  layout) shows its subgroups, which `useLayoutMetricGroups` takes in the group's place, reading any
  the load did not. A group the API has no values for draws as having no data. The loader reads no
  events for a grouped Charts or Totals.
  The metric
  catalog is not in this app: `MetricCatalogProvider` (mounted on the page beside
  the other providers) reads the API's `metrics` query once, keeps it in
  memory, and `useMetricCatalog()` hands every consumer `{ catalog, error, retry,
  status }`, where `catalog` holds `metrics` in the order the API returns them (the picker's order), `bySlug`, the
  `measures` and each layout's `defaults`, the web's `DEFAULT_METRICS` kept to those the catalog has. Until it is `ready` the metric layouts
  show a skeleton, or the error with Retry, and ask for nothing. The `select.metrics`
  search parameter lists metric slugs (`total-duration`), and so does a `metric`
  sort; `parseMetrics` maps an old enum name through `OLD_METRIC_ALIASES`
  (`TOTAL_DURATION_MINUTES`) and drops what is no slug, and `resolveMetrics` drops
  the slugs the loaded catalog lacks, falling back to the layout's defaults.
  `layout.compare` adds a second `calendarEvents` call for the period before (`shiftPreviousDays`), except while the grouping is by a date
  that splits the period (see Date groups below). No group is ever hidden: every layout
  draws its groups from the loaded tree, which the client builds one level at a time via `calendarEvents` calls, so a group
  exists only if an event in the days shown has its key, while the metric layouts
  also synthesize compare-only nodes (`buildCompareOnlyNode`) for previous-period groups with no current event (a link still carrying the
  removed `hideEmpty` is read and the parameter ignored). A Group level that
  picks tags narrows the events through a real Filter rule instead (see below),
  never by pruning. Colors are shaped from the groups loaded; a total is its own read with no grouping, never the visible groups' sum. The
  clustering of crowded hours in the day and week views is always on (the retired
  `clusters` parameter is ignored and dropped from a rewritten link). A metric's unit drives its formatting in
  `formatMetricValue`, `formatMetricValueCompact` and `formatMetricChange`
  (`src/components/layouts/components/layout-database-metrics/`): `DURATION` is minutes
  written as years down to minutes, `COUNT` a separated number (a change names the
  metric's lowercased name, singular for one), `NONE` a percent on a 0 to 100 scale (a change in points) and
  `INSTANT` epoch milliseconds as a date and time in the dataset's zone. The picker
  groups metrics by unit (Counts, Durations, Share of time, Times); the Charts hide
  the `INSTANT` ones; `additive` says a stack adds up to its bar. For Charts, `buildExtraCalls` builds
  child-tag `calendarEvents` calls (`grouping: [[key]]`) to attach `previews` onto parent tag groups, so a closed bar stacks
  by them; a preview is data of its parent, never a group of the table, so
  the shared open groups gain no id. Their Select strip
  lists metrics, there is no Page strip, and Sort may order by a metric (`key:
  "metric"`).
- **Group levels own Filter rules.** A level that picks tags of one tag root
  (`{ field: "tag:<root>", tags }`, what the Group menu and the event menu's
  Group by write) is mirrored as a top-level Filter rule `is_any_of` (the
  union of the picks, an event falls in every group it matches) on that root, id `group:<field>`, valued with the tags, so events
  outside the picked tags are excluded for real and the rule shows as a facet the
  user may edit or remove. The default (no `group`, or every root with no picked tags), an empty
  grouping, and a `tag:*` level own no rule. Both directions are in
  `useGroupQuery` (its `useGroupRules`), in the same `navigate`
  call as the edit: `useGroupQuery`'s `onChange` runs `applyGroupRules` over the link's
  filter (or the default view's when the link has none), rewriting, adding or
  removing the owned rules, one per root, in the same history entry;
  `useFilterQuery`'s `onChange` syncs the grouping, so a changed owned rule
  moves its level's tags and a removed or emptied one makes the level pick the
  whole root. A rule is owned while its id begins `group:` and it is a plain
  not-negated "is any of" on one tag root, at the top level
  of an AND (an OR is wrapped in an AND first); edit it into anything else and it is an ordinary rule.
  The View strip's views set filter and group together and bypass this.
- **One strip, one facet.** Select, Group, Sort and Filter are all drawn by
  `QueryStripView` over the model `useQueryStrip` builds (its button, facets
  and fold, wrapped as one by `useStripLines`) with `QueryFacet` as the facet:
  connected buttons of field, operator or value, and an ellipsis menu. A strip's facets flow beside its button and
  wrap like text rather than taking a line each.
- **One row size.** Every strip's menu (Layout, Display, View, Page, Select,
  Group, Sort, Filter) draws its rows with the one `QueryOption`, which alone
  sets the row (at least 2.75rem high, 0.5rem of padding), its 16px icon (the
  symbol's `[&_svg]:size-4`), the name in `text-sm` and the note in `text-xs`;
  no menu passes its own classes. A slider, color or button group sits at the
  row's right, so no row is taller for its input.
- **Tag glyphs.** A tag with an astrological symbol leads with it, from
  `GLYPH_BY_TAG_NAME` (`tag-lead-icons.constants.ts`). `FILE_BY_TAG_NAME` names the artwork
  of a tag whose symbol is shared or missing (Forming, Season, Decan, Hours); with no emoji
  it is drawn under the emojis setting too. Any other tag (Dignity, Interval) keeps a plain icon. A point that belongs to a body joins
  the two symbols, as in ♂☊ for Mars's north node. `useTagGlyph` reads the tag's key before
  its label, as same-named tags differ only by key: a transit's Full is not the Full Moon.
- **Shared event symbols.** Events that share a symbol are told apart by name:
  `FILE_BY_EVENT_NAME` draws a one-symbol event (Winter, Post-Beltane), and
  `FILES_BY_NAMED_SYMBOL` picks a symbol's files by words in the name (1️⃣ "in decan" is a stay,
  not an ingress). `FILE_BY_ECLIPSE` gives a typed eclipse one icon, in place of its luminary
  and dragon, on events, tags and the skyfield. The Wheel spans, the light halves of the year, and
  the parallel and contraparallel (∥, ⋕) each have their own artwork. Artwork no event or tag uses waits in `src/assets/icons/unused/`.
- **Node menus.** In the Group, Sort and Filter pickers every row reads, left
  to right: a caret (a tag with tags beneath it), a box (a tag that can be
  picked), the tag's icon and name with its note beneath, the count of its
  descendants picked over all of them ("3/12", hidden at 0), and, for a tag
  with tags beneath it, a ⋮ button (`useNodeMenu`, drawn by the query option's ellipsis menu)
  with Group, Sort or Filter "by descendants", then "by children" and "by leaves" indented beneath it
  (the graph repository's `getChildren`, `getDescendants` and `getLeaves`),
  each with an icon (a network for descendants) and a box: checked when all of
  its tags are picked, dashed when some are, empty when none (`toNodeStates`,
  `role="menuitemcheckbox"`). Pressing an item adds its tags to the picks, or
  clears them all when all were picked (`toggleNodeValues`), so a menu both
  selects and unselects a whole level. Rows come from `listBranchRelations` in
  `useQueryMenuTree`, skipping folders and taking a shared tag once. Group and Sort
  facet menus and the Filter value editor use the same branch actions. A Sort
  facet's single-row pick still replaces that sort, while its branch actions
  update the full sort list and preserve the other sorts' order and directions.
  The Filter field-name menu selects one field and has no bulk actions. The list's
  row cancels every pointer-down inside it (to keep focus in the search box),
  so a browser sends the ⋮ no mouse-down, which is what opens a menu: the
  button opens its menu on click as well, and stops presses and keys, its
  portaled menu's too, from reaching the row beneath. It must still let the real
  click through: a menu item that runs on a synthetic click and again on the real
  one undoes itself, so "by children" does nothing from empty.
- The Select, Group, Sort and Filter strips fold: the Fold item in any facet's
  menu leaves the strip's title button and a `<N> Facets` button that unfolds
  it. `fold=select,group` in the link lists the folded strips (unknown names
  are ignored, `getCalendarReloadKey` leaves it out, so folding never reloads).
  A strip with no facet to fold stays plain. Unselecting a table column also
  drops the sorts that need it (`dropHiddenSorts`), and, like a new range, takes
  the page back to the first.
- **Deviations from the query spec (#2755).** The `selection` argument is sent only
  for the table layout (`toQueries`), since month, week and timeline need
  names, times and tags whatever the Select strip says. A `metric` sort is applied
  only on the metric layouts: `toQueriedSort` leaves catalog `METRIC` levels out of
  event and non-metric group reads, while `toGroupSort` drops leading catalog `METRIC`
  levels when building `calendarEvents` group queries so `toMetricSort` can sort them client-side. The Sort strip offers a metric sort only on the metric layouts
  (charts, totals), never on those three; a link carrying one keeps it in the
  link and the facet, and it takes effect on a metric layout. A month cell's
  "+N more" list keeps the order the events arrive in, which is the Sort
  strip's, or start then name when none is set.
- Three widths are told apart, in `useWideViewport` (`src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/`): a
  phone below 768 pixels, a tablet from 768, and a desktop from 1024. Below a
  desktop the view selector is a menu, as five buttons do not fit beside the
  other controls. On a phone the week also scrolls sideways with a sticky
  hour column (the time grid in page scroll mode inside a scrolling content
  area), the query strips wrap onto more rows with the date navigator joined to the
  Filter button.
- One toolbar sits above every view and is never remounted by a change of
  view, so the focus on its view selector survives it: each view reports how
  it moves (`onNavigationChange`), because only a child of the vendored
  calendar or Gantt can read that, and the toolbar calls the latest report.
- A busy `+N more` list is the app's own, windowed by
  `VirtualList` over the window hook
  `useVirtualWindow`. An event is listed once, on
  the day it begins, or on the first day for one already under way. An open
  group's list (`CalendarGroupList`) has no cap and no "+N more": it shows every
  event, wrapping inline, so the all-day row scrolls within `ALL_DAY_MAX_HEIGHT`
  and a month cell or bar scrolls or grows rather than truncating.
- The month is drawn by the app (`LayoutCalendarMonth`), not the vendored calendar,
  which is handed no events for it. An "All month" bar above the weekday
  header draws the groups of the events running through every day of the drawn grid, its first cell to its last; the
  day cells do not repeat them. An All week bar above each week draws those running through its whole Sunday to Saturday, less the month's, which its day cells do not repeat either (a month-long event is in All month alone, and a week with none has no bar). The bars and cells read no events while closed: every figure is a `spanCounts` entry of the month's group reads (`toMonthSpans`: the grid and its weeks). A level read counts a span by reading the same groups filtered by a `date` rule on its first day and one on its last, a group missing from that read counting 0, and counts days by reading them grouped by `during_day` too. Those count reads go out with the level's (`appendCountCalls`), every later page of one beside the previews. "Runs through A and B" covers the first day of A to the last of B, an event ending at a midnight counting that day, as the API does. So the month bar counts the grid; a week bar the week's span less the grid's (`toBandView`); and a day cell its `dayCounts` entry less the week bar's figure (`toCellView`), which holds the month bar's. An open group in a bar lists only the events that run through its span. While the month's counts are unread, each bar draws three placeholder pills, and one with nothing in it then disappears. The weeks share the height there is, each cell scrolling inside itself rather than into the next; the bars' one button is the all-day row's, and the one `layout.ad` state is every bar's. A weekday name opens the week of the month's first day, and its menu the first date of that weekday in the month or that date's week. The week
  and day views keep the vendored time grid and replace its all-day row
  (`CalendarAllDay`) and day headings through its render props.
- Busy cells show **facet groups**, never per-event bars or kind counters.
  Every layout groups its events consistently: the table, timeline and
  metric layouts, the month's cells and bars and the week and day's all-day row draw the group tree the page load read (see
  below), while an hour-grid block
  groups the events it holds on the client with `readGroupKeys` /
  `readLevelGroupKeys` (`event-group-keys.utilities.ts`) and `toKeyedGroups` (in `use-layout-calendar-groups.utilities.ts`), and, save for which block holds it (below), an event falls in
  every group it has a key for, so a pill's count is its group's distinct events
  and counts across pills can add up to more than the events. With no grouping in the link the default is every tag
  root, Body and Temporality included, and a pill opens one tag depth at a time.
  An event with no key at a level is drawn in an "Other" group, as the table does.
  Every layout orders groups the same way, the Sort in the link and then tag
  rank: `calendarEvents` orders each level a group page returns, and an hour-grid block
  ranks the groups it builds itself (`rankKeyed`); no layout reads
  a whole group tree. A group takes the scheme's color for its
  key (`groupColors`), else its parent's, and none when neither has one. Pills show the group's icon, name and count
  and open in place, each card on its own: an entry of the link's `open` names the place it is open
  in (`open-places.utilities.ts`), a month's day (`2026-12-15`), a column of the all-day row
  (`a2026-12-15`), an hour-grid block (`b` and its first event's id), a week's bar (`w` and its Sunday) or the month's (`m` and its first day), then the
  group, with `!` before one closed there, `/*` for the whole place and `/1:*` for one level of it. An entry with no place, as
  Expand all and the other layouts write, is open everywhere a place has no choice of its own.
  Expand all and Collapse all are in each Group facet's menu in every layout, for that facet's level:
  a layout registers the groups it draws (`useLayoutSync`), and the menu offers what those allow, so no layout is named there.
  Each column of the week and day's all-day row draws the groups with events running through its whole day: it began
  before that day and its last day is after it, an event ending at a midnight being last on the day it ends. The counts
  are `spanCounts`, one span per day shown (`toCalendarInputQuery`, `toColumnView`), and a closed group
  reads no events. An open one reads those overlapping both ends of a span (the query's `leaf` filter), and each column keeps its
  own day's. The read covers groups open everywhere or in a column, never those open only in an hour-grid block.
  While the top level is unread each column draws three placeholder pills, and an open group's card draws one for its
  unread contents, as a month cell does.
  The row
  has three states, kept in the `layout.ad` link parameter (`c` Icon, one slim row of
  icon and count pills; none Name, pills with icon, name and count; `e` Card,
  every group open as a card), which a reload ignores and a change of layout drops, so every layout opens in Name. One "All day" button
  draws the icon of the state the row is in; a click steps to the next (Icon to
  Name to Card and back), a right click lists the three with the current one
  checked, and its label says both; on a month bar the menu also has "Set all to" Icon, Name or Card, which sets every bar of the month at once. A click or a menu pick resets every card of its bar (`usePlaceMode`), open in Card and closed in Icon and Name, whatever was opened one by one; a bar that arrives in Card, from a link or a step to another week, opens only the places with no choice of their own. In Icon a pill that is pressed opens its
  group one level, as in Name (`CalendarOpenGroups` with `initialOpen`), the row
  staying Icon; pills that do not fit the column end in a "+N" button whose
  popover lists them the same way (`useLayoutCalendarFittingCount`, `getFittingCount`). Nested
  subgroup cards flow inline and wrap, an open card sized to its content and never wider than about six 14rem columns of subgroup cards (`getCardClassName`), so only the outermost list is a container a pill hides its name by; every open card, group block card and pill
  shares one outline, the foreground at 22% alpha (`getEventOutline`), so the
  starfield shows through it in light and dark, while its fill keeps its color. A group
  of exactly one event is drawn as a group like any other, with its pill or card and a count of
  one. Each group is colored by its own tag in the scheme (`createColorScheme`; a level
  under a `parent` gives each child of that tag a palette color), nothing when
  `layout.colors=false`.
- Everything a mouse can do on an event, a finger can too. A tap opens and closes the hover card
  (`useTapTooltip`, which the locked facets share), since the vendored tooltip answers only a mouse and the
  keyboard; a long press opens the right-click menu and no card; and a swipe that starts on an event
  scrolls, as `SCROLLABLE_EVENTS_CLASS_NAME` and the Gantt's `ganttBars` hooks undo the `touch-action: none` the
  vendored grids set for a drag, which is off here. A timeline bar's tap opens its dialog in place of a card.
- Right clicking an event (a pill, a list row, a timeline instant) opens a
  menu of Group by, Sort by and Filter by, each listing only what that event
  has: its tags with the tags above them, then its timings. `EventMenu`
  (`src/components/calendar-page/components/index-calendar/components/event-menu/`) wraps each event in a
  `display: contents` box, whose trigger box (`triggerClassName`) must fill the
  whole surface the event is drawn on (a grid event's button, a pill's padding),
  as a right click outside it opens nothing, and reads the link's query from `EventQueryContext`,
  which `EventQueryProvider` provides; with no provider it only holds its
  children, so tests and standalone uses are unchanged. Group appends the item
  as the innermost level through `toGroupingChange` (one already grouped moves
  to the end), Sort appends an ascending sort or flips one, and Filter adds the
  tag to the root's `is_any_of` rule, or removes it when it is ticked. Timings
  group by every start and end period; sort by Start, End and Duration; and
  filter only by the day (the Date rule, overlapping), the start's weekday and
  hour, and the duration, as the other periods have no filter field. Hover
  cards are not wrapped, so each event has one menu. The menu also opens from
  a right click anywhere on an event's box: the week and day grid's event box
  (its box is wrapped whole), an open group block's event cards
  (`CalendarBlockSpans`), and every single-event timeline bar, through the
  Gantt's `renderEventMenu` slot (`EventTimelineMenu`, the same choices as
  `EventMenuItems`). A box inside another's menu adds none
  (`EventQueryNestedContext`), so a right click on a pill in a box opens one
  menu. A group's own block or card, a count marker and a row title stand for
  no single event, so they have none. All three submenus use `QueryMenuTree`
  for the event's tag tree, built by `buildTagItems`: each root and the tags
  the event carries, with their ancestors. Branch actions select only offered
  tags in that event's tree and update the query once; tag picks stay open for
  further editing. Ineligible rows have no checkbox. Group
  enables every tag its flags offer, Sort a root with tags beneath or a tag with
  some beneath it, Filter a carried tag that is no number (a root is a
  folder). The menu draws every tag at its depth from the API's tag tree (with Element, Modality and Polarity sitting beneath Zodiac in the data). Timings follow; the submenu scrolls within `SUBMENU_CLASS_NAME`.
- The hour grid groups its events only where they are crowded, a day at a time
  (`useClusterEvents`): where more than `CROWDING_LIMITS` (4 in the week and on a
  phone's day, 12 in the day) stand side by side, edge blocks included and each at
  least as long as it is drawn (`CLUSTER_MINIMUM_MILLISECONDS`), that time is
  crowded. Events that only touch are not side by side. Every event overlapping a
  crowded time joins its stretch, and stretches sharing an event are one. In a
  stretch each event falls under one group, the first it matches in the group
  tree's order (`useClusterInput`); two or more of a group are one block from the
  earliest start to the latest end, labeled with the group pill, and a lone one
  stays as itself, as do the events outside every stretch. Open
  in place (`EventGroupCalendarBlock`; closed is the default, and the link's `open` keeps it as `b` and its first event's id), its events are drawn as a
  time grid draws them (`placeSpans`): each card at its own start and as tall as
  it runs, in lanes side by side where they overlap, clipped to the block, text
  truncated, with the start and end in the card when it fits and always in its
  title. The block and each subgroup in it are the all-day row's card
  (`EventGroupCalendarCard` with a `box`): each opens by its own caret, starts closed, and is
  kept in `open` at the block's place. Their pills press as spans (`PillInlineButton`), since the
  vendored block is a button already. A subgroup's card spans its events' time, open or closed. The block grows downward
  only by what a legible card (1.5rem) and its header need, never past ten hours
  or its day. Its color is the same closed, open and clicked
  (`GROUP_BLOCK_CLASS_NAMES`); only a closed block brightens under the pointer.
- An event that starts and ends on different days draws, in the hour grid, a block from its
  start to the next midnight on its first day and one from midnight to its end on its last
  (`addEdgeBlocks`), in the data's zone, so a daylight-saving day splits at its real midnight; one ending at a midnight is last
  on the day before. The blocks replace the event, which the grid is never handed beside
  them, however short it is. The days between show it in the all-day row alone. The
  clipped side of a block is squared off, with no marker.
- Only a day's number opens the view below it: a month's day number opens its
  week, a week's day heading its day (`onDayOpen`), keeping every other link
  parameter; the day view's heading opens its week.
- Each load reads only the days the view shows plus a day either side
  (a week's or day's events excepted, which start or end on the days shown alone; `getLayoutDays` in `src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities.ts`), each read
  kept by what it sends. The table, Charts and Totals show the whole month
  of the date, or from the date through the day the `layout.end` search
  parameter holds, up to 366 days; the toolbar's arrows step a whole month, or
  a range by its own length.
- The table loads one page at a time, with the API doing the sort, select and page (the client no longer sorts or trims columns): the loader asks for the top-level page of its groups (`page` from 1 and `limit`, default 100, in the link), the API pages the top-level rows after filter, sort and group, and the Page strip (beside the View strip, in the table only) steps between pages; a change of filter, group, sort, view, layout or day returns to the first. The table asks for its days as the data's zone midnights (`getZonedMidnight`), not UTC's, and the client no longer filters them again, so the API's total, page and rows agree. Its headers and Show more rows show the API's counts; an open group's children and events are read when it opens, and a group's own Show more row loads its events at the link's `limit`.
- **The loader reads the group tree.** The tree's code lives under `layout-groups-provider`, beside the hooks that fill and sync it (`use-open-group-reads`, `use-layout-sync`, and `use-group-level-store`), and calls no hook. `planGroupTree` (`src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-reads/calendar-group-plan.utilities.ts`) plans
  the query each layout's tree is read by, and none for an ungrouped load: the
  month's, week's and day's are read every page (`toCalendarInputQuery`), the month's with its days'
  counts and its bars' span counts (`toMonthSpans`), the week's and day's with each day's span count; the timeline's every
  page (`toTimelineInputQuery`); the table's only its top-level page (`toTableQuery`); the metric
  layouts' only their first pages, once the catalog names their metrics (`toMetricInputQuery`); all
  four are in `src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/calendar-group-queries.utilities.ts`. The
  layouts build no query of their own: their requests come from `tree.query`. `readGroupTree`
  (`src/components/calendar-page/components/index-calendar/components/layout-groups-provider/calendar-group-reads.utilities.ts`) reads the top level, the children of each open group the link's
  `open` names, and the events of each open leaf by sending each wave's `calendarEvents` calls together (`readGroupBatch`), opening each group by filter (`toOpenGroupCall` / `buildPathFiltering` drop one level from `grouping` and append its key to `filtering`, sending only the next level, using `{ operator: "IS_ANY_OF", values: levelEntries, negated: true }` for `Other`); further pages of any multi-page list follow in subsequent waves until nothing a group needs is missing. A page of groups and a page of
  events are each read via `readCalendarEvents`, which `useGroupLevels` uses too. The tree's
  `store` shape, and its pure functions, are in `calendar-group-store.utilities.ts` (`use-group-level-store/`).
- `useGroupLevels` (`src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/`) draws that tree, and the client reads
  only what a user asks for. Nothing read is copied into state: what is drawn is the load's tree
  with its open groups' queries merged in (`useGroupLevelStore`). Each open group the tree lacks, and
  each later page Show more asks for, is a query of its own (`useOpenGroupReads`, keyed by
  `toPageQuery` on the tree's query, parent and page), so a group read before draws at once, a
  closed group's read still running is dropped, and a failed one is not sent again until Retry or
  until the group is asked for again. The hook holds only which pages were asked, and starts over on
  another query. Expand all (`useExpandAllRead`, a mutation) walks every level beneath the top in
  waves of `calendarEvents` calls and leaves each page under its group's query key; `useExpandAllAnswer`
  opens what it brought, and Collapse all aborts it. Moving the Page strip loads another page query.
  The open ids live in `LayoutGroupsContext`, shared by every layout (`useLayoutOpen`), and those no
  level holds are dropped from it. The failed parents are `failed`, `LayoutGroupsError` shows the
  first failure over what is drawn, and an open group whose contents are still unread shows one placeholder sized and placed as its first child would be
  (`getPendingContents`, then `LayoutGroupPlaceholder`): a group or an event row, a subgroup or an event pill as wide as the
  open card, or a card as wide as the list, none for a failed read.
  A month cell and an all-day column draw the same for an open group (`toPlacedGroups` sets `pending` on the place's node,
  before its fallbacks, from the place's own count, a cell's net of what the bars draw): one placeholder inside the open card,
  shaped as its unread events or subgroups. An opened card's title stays where its closed pill drew it. Placeholders are part of their node, so they never
  add to the `MONTH_GROUP_CAP` "+N more" count.
  Totals and Charts draw the same from `toMetricGroups`, which sets `pending` on each metric group the same way:
  an open totals card shows one card placeholder, as wide as the subgroups' list, for unread subgroups and none for a failed read, while a chart
  keeps an open group's own bar and pulses it (`findBarClassName`, `animate-pulse`) until its subgroups replace it.
  The top level's page is the Page strip's (`findPagePlace`).
- **One load reads the period.** `loadCalendar` (`src/components/calendar-page/components/index-calendar/calendar-loader.utilities.ts`) starts every
  read through the router's query client, reading `tags` facets, dataset span (`describeDataset` via `calendarEvents` with `events`, `first-start`, and `last-start`), and the `metrics` catalog beside them, and reads, for
  the layout the link names, what that layout draws (`readEvents` in `src/components/layouts/components/layout-sections/calendar-reads.utilities.ts`, using `readEveryEvent` in `src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/calendar-events.utilities.ts`): the month, week, day and timeline their group tree; the
  table its top-level page of groups over the table's days, or its page of events when nothing is
  grouped; the week and day every page of the events starting or ending on the days shown (`edgesOnly`, which keeps an event whose first or last day is one of them: one ending at a midnight is last on the day before), with the events running through them left to their groups; the
  charts and totals their metrics and groups, and no events. `describeLoad` gives the empty notice. When a tree was read (a grouped layout), a grouped week or day shows it only when no kept edge event is loaded and no top-level group has a positive span count (`hasGroupedEvents`, `hasRunThrough`), since the groups' date counts include an event ending at the opening midnight; any other grouped layout shows it only when its top-level total is zero. An ungrouped week or day, with no kept edge event, reads one row running through its days (`readShownEventDays`) before it shows the notice, and any other ungrouped layout judges the events read; an ungrouped metric layout has none.
- **The page is a query.** `calendarPageOptions` (`calendar-page-query.utilities.ts`) keys it by
  `getCalendarReloadKey` and the day it anchors on (so a link with no `layout.date` loads anew on
  another day). The key is the link's calendar search with `layout` as the layout the page opens
  on, without what that layout's load does not read. Never in it: `fold`, `layout.ad`,
  `layout.symbols` and `open` (a load reads the open groups, but a change to `open` alone loads
  nothing; `useGroupLevels` reads those). Only on the table: `layout.colors`, `select.columns`,
  `page` and `limit`. Only on the timeline: `layout.scale`. Only on Charts and Totals:
  `layout.compare` and `select.metrics`. With no window to measure, the link reads as the month.
  With no `layout` in the link, a width change that changes the layout it opens on changes the key.
- `routes/index.tsx` draws it with `useQuery` and the previous answer as placeholder, so that stays,
  `aria-busy`, while another loads (a failed link shows the skeleton on Retry instead), and one
  already read shows at once. The loader only awaits it,
  for the router's skeleton on the first load; except on a preload,
  `beforeLoad` starts it (`primeCalendarPage`), as the router runs no loader for a link that arrives
  during the first load, and cancels the page loads nothing shows (`dropHiddenPages`). The page
  query never retries (each read does), and a failed page on screen is read again only by Retry.
- A load nobody waits for stops. The query's `signal`, aborted when nothing observes its key or it is
  cancelled, goes to `loadCalendar`, which adds one aborted when any of its reads fails. `readShared`
  sends nothing once it is aborted and aborts the fetches nothing else waits on.

- Every layout groups its events through the Group strip's
  facets: an ordered list of up to three levels, each laid
  out like a filter rule, a field and what to group it by. A tag root opens
  the filter's own tag tree (the shared query menu tree), and
  each tag ticked becomes a group of the events under it, so several tags are
  one pick; with none ticked it groups by the root's first level, and a link
  from before tags could be picked still names a `depth`. A level may instead
  be a date group (see Date groups below). The menu lists them as During, Start and End
  folders in a Date row at the top of the menu (`useGroupStripItems`). They are computed
  by the API, never tag links; how long an event lasts is the unit tags beneath `temporality_progressive` (Minutes to Centuries), picked like any tag, and a link from before that names the retired duration bucket field has the level dropped.
  `toCalendarEventsInput` in `calendar-events-api.utilities.ts` turns a grouping
  into `calendarEvents`'s `grouping` input (`[[String!]!]`), and the client computes each event's group keys
  locally via `readGroupKeys` and `readLevelGroupKeys` (`event-group-keys.utilities.ts`) for the hour grid and timeline bars; the groups themselves come from the loaded tree, which `useGroupLevels` draws. An event
  falls in every group of a level it has a key for, so an event of two
  planets is listed under both, and a group counts its distinct events. A
  tag above the chosen depth stands for itself, and events with no key at a
  level, or under none of the tags ticked, gather in a last "Other" group.
- Without a `group` search parameter, or with an empty or unparsable one,
  every view groups by Tags: every tag root, in order, one "Tags" facet
  whose menu cannot remove it. Removing the last facet, or clearing every
  root, returns to it, and the link drops the parameter. The sort follows
  the same rule: an empty `sort` is the "Tags" sort, which cannot be
  removed. Levels that do not parse or name a field the data lacks are
  dropped one by one.
- **Date groups.** The During, Start and End folders each list the periods of an
  event's time, from `DERIVED_GROUPS` in `event-groups.constants.ts`. During lists
  Year, Month, Week and Day, the periods it covers; Start and End list Year, Month,
  Week, Day, Weekday and Hour, of one moment each. A start period keeps its bare id
  (`month`, as links made before the end existed name it), an end period is
  `end-month` and a During period is `during-month`; facets read `Start / Month`,
  `End / Month` and `During / Month`. A field's `edge` and `period` come from
  `DERIVED_GROUPS_BY_ID`, never from parsing its id. During puts an event in every
  period it covers, and weeks run Sunday to Saturday, keyed by their Sunday.
  `useGroupQuery(facets, { layout })` keeps only the levels the layout offers
  (`pickOfferedGroups`, `isOfferedGroup`): every tag field, no date group in Month,
  Week or Day, which already divide by date, only Start and End Weekday and Hour in
  the timeline, and every date group in Table, Charts and Totals. A level the layout
  does not offer is dormant: it stays in the link with no effect, and
  `mergeDormantGroups` puts it back where it was when the grouping changes, dropping
  the last dormant level first when more than three would remain.
  The Group strip also shows the facets a layout sets itself (`useLockedFacets`, from
  `LOCKED_CALENDAR_GROUPS` and `LOCKED_TIMELINE_GROUPS`): a calendar's come before the
  user's groups, the timeline's after. Month shows Month, Week and Day; Week shows Week
  and Day; Day shows Day; the timeline shows Year and Month at the year scale, Month and
  Day at the month scale, Week and Day at the week scale, and Day at the day scale. Each
  reads `Set by the <layout label> layout` as its tooltip, and none reaches the link or a query.
  While the grouping has a Year, Month, Week or Day of During, Start or End, comparing
  is disabled: `isComparable` is false for such a level. Weekday, Hour and tag levels
  stay comparable, as every period has the same weekdays and hours. The Display strip's
  Compare to previous period row then shows with no tick and disabled, with its note, and
  `layout.compare` stays as the link has it, so the comparison returns when the date
  group goes. `Layouts` passes `compare` to the metric layouts only when `isComparing`
  finds a comparable `loaded.grouping`, so no comparison is requested either.
- Events are colored by a level picked the way a grouping's level is: the
  `color` search parameter holds one, a field and, for a tag root, the tags or
  the depth of its tree, from the same fields the filters and the grouping
  offer, and the Color menu's panel picks it, under its Color events switch, with the same field
  picker and tag tree. The client evaluates each event's color keys locally with `readGroupKeys` / `readLevelGroupKeys` (and `usePaintValues` for derived fields);
  `createColorScheme` (`useColorSchemes`) turns
  them into colors, handing out the palette in the tree's order, from the
  weekdays, hours and durations known ahead, or from a key's own text for a
  period. An event with several values, such as an aspect between two planets,
  takes the first in the legend's order; one with none keeps the color of its
  kind, the API storing no color of its own. With no `color`, events are colored by type, kind by kind
  (`EVENT_COLOR_RULES`); `layout.colors=false` draws none.
- The timeline is the vendored ReUI Gantt, composed in `LayoutTimeline`:
  one row per group of the tree, nested only under its parent group and
  collapsible, so a tag with no group of its own has no row, and a column counting each
  row's events. The `layout.scale` search parameter holds the span it shows, from a
  day in fifteen-minute columns (zoomed up to fifteen times, so minutes read
  apart) to a year in months, and a load reads only the span the scale shows.
  A grouped timeline's rows come from the loaded tree, which reads every page of every level over
  the span the scale shows and no flat page: a closed group is its title and count with no bars, and
  an open leaf's events are all read before the load lands. While an open group's subgroups or events
  are still unread, its row beneath is one placeholder row in place of the blank one (`placeGroupRow` with
  `getPendingContents`, drawn by `LayoutGroupPlaceholder`
  in the label cell, with no count, menu or bar); a failed group keeps its blank row.
  Instants are drawn as circles, and a cluster of them as a circle holding its count, at their moment, spans as bars of their
  true length, and markers closer than one marker's width at the scale and
  zoom shown are clustered into a count
  (`useLayoutTimelineClusters`, over `use-bar-clustering` and `use-cluster-run`). Bars that still overlap
  are packed into lanes (`useLayoutTimelineLanes`, over `use-lane-packing`): a row that needs more
  than one gets a row without a title beneath it for each further lane, so
  nothing is drawn over anything else. Lanes are packed over every bar of the
  row, not only those on screen, so scrolling never moves a row.
- The Gantt draws every row and bar it is handed, windowing neither, so the
  timeline hands bars only to the rows scrolled into view and a few beyond
  (`useLayoutTimelineWindow`). Rows keep one track
  each, so a row's height stays put as its bars come and go; overlapping
  bars in one row are drawn over each other rather than stacked.

- The Filter button opens a searchable tree of every offered field's values
  (the shared query menu), ticking a value adds it to that field's rule. Each
  rule is one facet drawn by the shared parts (`useFilterStrip` builds the model,
  `QueryStripView` draws it): its field button, an operation button and a value
  button, then an ellipsis with Fold and Remove. The facets wrap onto more rows
  at every width, a phone's too, and the date navigator is joined to the Filter
  button as everywhere.
- The Filter menu also lists the fields with no set of values to pick (Hour,
  Duration, Text) as rows that add a draft rule on that field; the date range
  and weekday stay in the date menu. Clearing the row's box removes the rule.
- A rule whose field is picked but has no value yet is a draft: `useFilterQuery`
  holds it in state and writes the link only when the finished rules change, so
  a draft does not reload the calendar and never reaches the URL
  (`omitDraftRules`, `toEventFilterInput` leaves unfinished rules out). A rule
  naming a field the data lacks keeps a plain button that can be removed.
- A filter facet's field button opens the list of every offered field, tag
  roots under a Tag row, with round radios and the rule's field picked.
  Picking one switches the rule to that field with its default operator and no
  values; a rule already on that field moves to this spot with its own operator
  and values and is removed from its old one (`moveRuleField`). The operation
  button is a flat searchable menu of the field's operators with icons (the
  generated `FilterOperator` enum's), and the value button a tree searched as
  "Search signs..." or an input panel for a number, text or day. The date range
  is pinned: it shows while the strip is folded and cannot be folded or removed.
- The View strip's views (`view-strip.constants.ts`: Aspects,
  Signs, Retrogrades, Solar, Terrestrial, Lunar, Synodic, Eclipses,
  All Events) are constant links in `_`-joined tag keys (`search: { filter, group, sort }`,
  typed with `calendar-search.schemas.ts`), and each menu item is a TanStack
  Router `<Link>` to the current location with `filter`, `group` and `sort`
  replaced by the view's. Every view is always listed. Every view but All Events
  also omits the boundary moments (`tag:temporality` `is_none_of`
  `temporality_perfective_boundary`, a moment a span starts or ends on, and each
  station), ANDed beside its kept tags. Signs groups by each sign
  (`sign_zodiac_*`) then each body (`body_*`), Aspects by each pattern leaf then
  each body, and Synodic by each stage (`planetary_synodic_*`, in cycle order)
  then each body, sorted by their tag orders. The date, layout and display are
  untouched; a menu item is active and the facet shows its name while the link's
  three equal the view's, else Custom. A link with none of `filter`, `group` and
  `sort` redirects in place to Signs (`OPENING_VIEW_SEARCH`) inside the route's
  `beforeLoad`, with no wait for facets; an omitted `filter` when
  `group` or `sort` is set means unfiltered.
- Tags are named by their `_`-joined key everywhere in the link (`tag:<root>`
  fields, filter values, `group` `parent` and `tags`, `sort` `tag`,
  `select.columns` and `open` group ids), and display `name`s come from the
  API's facets (which name same-named tags apart, such as "Synodic Conjunction"
  and "Major Conjunction", drawn as given by the menus). A tag field's value
  button opens the same tree as the
  Filter menu, scoped to that field. Picking a parent selects that tag alone,
  not its descendants; a branch's ellipsis can pick its children, descendants,
  or leaves. Non-filterable folders have no checkbox. A tag under two parents
  (the API lists it once a path, with the same key and count, and `parents`
  naming its other parents) is a row under each, with "also Benefic" under its
  name; ticking it anywhere ticks it everywhere, and the rule's facet carries a
  link mark. Event pills show it once. The Filter menu's tree (`use-filter-cascader.ts`, under `useQueryMenuTree`) gives every tag `key@@path` row values, a click on any row ticking or clearing it everywhere. Like Group and Sort, each branch has an ellipsis menu to tick or clear its filterable descendants, children or leaves; a filterable tag root or parent has its own box, while a non-filterable folder has none. The Group menu lists the groupable tags, leaves too,
  and a shared tag is a row under each parent with "also Benefic" in its description and one key
  (the menu tree holds one row to a value, so every row's value is `key@@path`, not only a
  shared tag's: a tag with one parent repeats too when that parent is shared, as the
  body counts under Stellium are, and rows with one value duplicate and trap the scroll;
  `toTaggedIds` and `toRowValues` make a click on any row tick or clear the tag everywhere).
  Every tag ticked in the Group list or a Group facet's menu, a tag with tags beneath it too, is one group of one level of its tag root (`tags` on the level), with no depth and no parent or child implied: an event falls in every group of the ticked tags it carries (or sits beneath), so with Inner and Jupiter both ticked it shows under both at that level, and the web never removes the duplicate. In the Group, Sort and Filter lists and the facets' menus (the query menu tree's parent boxes), pressing a parent row anywhere but its box, a tag root and the Tag row too, only opens or closes it and never changes a pick; only a leaf's press picks it. Every parent has a box at the head of its row (`role="checkbox"`): a parent that is a pick has an interactive box, focusable by Tab and pressed by Enter or Space, that ticks or clears that tag alone, and a parent that cannot be picked (the Tag row, a folder, or a tag the facet does not offer: the menu's `isFilterable`, `isGroupable` or `isSortable` flag says which) has no box, only its caret, icon and label, in full text color like any row, so the box marks exactly the rows a press can pick. A box means that tag alone and has two states, ticked or empty, never a dash. A root tag is a pick in its own right; the default grouping of its children does not tick that root's box. The Filter list opens as wide as the Group and Sort lists. Only a ticked box is a solid fill, and no state changes its fill under the pointer. Left on an open parent row closes that row and keeps focus on it; on a leaf or a closed parent it closes the parent above and moves to it (`findLeftTarget`). Enter on the highlighted parent row opens or closes it, as the list's focus stays in its search box. A leaf that cannot be picked has no box (`createTagPickModel`, `branchTags` and `branchBoxes`). The facet menus open up to 32rem wide, bounded by the screen, and the list grows to 40rem or 75% of the screen's height before it scrolls; the box and the icon sit apart with a gap. The box of a parent that can be picked is that tag alone (one group; the API matches events that carry it or sit beneath it). Every parent row with a descendant picked also shows a muted pill at its right (`data-slot="branch-count"`, a `trailing` node on the row) of picked descendants over all its descendants, "3/12", in tabular numerals that never squeeze the name, which truncates first; it is hidden at 0, and the event menu's Group by rows carry it too (`countTag`). The Group, Sort and Filter lists draw tags strictly from their depths in the API's tag tree (where Element, Modality and Polarity sit under Zodiac after its twelve signs; a sign that sits beneath Zodiac more than once counts once in a parent's total and picked count, `listBranchRelations`). A level of one root is one facet: a tag picked in another facet's menu from a root the grouping already holds joins that root's level (`replaceGroupRun`). A facet of several tags is a count, as the plural of the nearest tag above them all (`summarizeTags`): of every leaf beneath it when only leaves are picked ("12 Lunars" when every leaf beneath is picked, "3 of 12 Lunars" when some are, M counting leaves, never the tags between), else of the tags beside the picked ones, their parents' children (the Aspects kinds read "8 Aspects"), through each tag's shortest path, or the root's plural when no tag is above them. Every tag is named in its tooltip, and one tag says its own name. A link from before (`parent`, or a root alone) still parses and groups as it did; its menu ticks the tags it groups by. Each tag has four
  flags the API passes on (`isFilterable`, `isGroupable`, `isSelectable`, `isSortable`; absent
  means on) and each menu offers only its own: Filter's value picker, Group's levels, Sort's
  tag order and Select's columns. Group offers every tag, leaves included (`isGroupable` is on for all); Sort and Select keep their own. A tag a menu leaves out stays as a folder, a row that only
  opens, when a tag beneath it is offered, and goes with none, so no folder is empty.
  `caelundas-api` rejects a tag that `isGroupable`, `isSortable` or `isSelectable` keeps out with a 400
  error, so a direct link naming one in `group` fails the page load and shows `LayoutError`.
  `isFilterable` is menu-only: `filter` keeps every pick, a group level's too, and the menu only hides
  the tag, a pick of which is still named (`valueNames`). Once a page's facets have loaded,
  `dropUnofferedTags` (`useUnofferedTags`) rewrites the link in place without unoffered tags in group
  levels, sorts and columns.
  The table's Select button and its facet buttons use the same tree and branch
  actions: a facet pick replaces that facet, while its branch actions add or
  remove selections without replacing the facet or unrelated selections.
  A search lists every match flat, folders left out. Each tag's count is of the events in the days the view
  shows (the facets are read for those days and kept per range of days), not of
  the whole dataset.
- Each facet is an OR within itself, and facets are ANDed: a tag rule is `is_any_of` (any listed tag) or `is_none_of` (none). An intersection is a second facet.
- The fields come from the data: one per tag root, offering every tag beneath
  it, so a new root needs no code change. A root whose tags all end in a
  number, such as Aspect Harmonic, offers comparisons (equals, greater and
  less than, between) on that number instead of a pick list. Date range,
  weekday, hour, duration in minutes, temporality, and text
  search follow them; a tag root
  named like one of those is left to the derived field.
- Date, weekday, and hour are read in each event's own zone by the API, from
  the read model's `start_local_day` and `start_local_hour`.
- An [open edge](../caelundas-db/AGENTS.md#open-edges) reaches the web as null, and
  `mapEventPage` alone turns it into `OPEN_START` or `OPEN_END`, days outside
  any event, with an infinite duration. Views then draw, sort and cluster it like
  any other date. What writes a time asks `OPEN_EDGE_TIMES`, to write `∞`
  (`OPEN_EDGE_LABEL`) in its place, and `matchTimeEntry` and `useTimingPicks` ask
  it because an open edge is on no day to group or filter by. "Ongoing" is another thing: a list row that
  began before the first day shown.

- While the API answers, `LayoutSkeleton` stands in for the page: a
  grid of days from a tablet's width, a list of rows on a phone, which opens
  on the table.
- A failed load, including an API that cannot be reached, shows
  `LayoutError`, announced as an alert, with Retry. An answer that is not GraphQL, such as a gateway's
  error page, is named by its HTTP status (`queryApi`). A read that fails in a page load fails the
  page, and Retry reads the page query again, asking again only for the reads that failed.
- Days with no events keep the calendar and lay `LayoutEmpty` over it:
  "No events yet" for an empty dataset, "Outside the data" with a jump to the
  first covered day, or "No events this month" (or week, or day) inside the
  covered dates. It is announced as a status. When the filters are what
  emptied the period, "No events match the filters" offers Clear filters.
  While a reload runs the page is marked busy and the notice waits.
- **The period is a filter.** The web has no period input: `toCalendarEventsInput` and
  `findFacets` place the required date rule (`field: "date"`, `operator: "BETWEEN"`, the first
  and last local day) first in `filtering`, so `calendarEvents` and `tags` receive the visible window via `filtering` (and `metrics` takes no arguments). The
  days come from the layout, `layout.date`, `layout.end` and `layout.scale`,
  worked out here by `getLayoutDays`, a day wider either side. The date
  control beside the strip opens the date picker that sets them. A `date` rule in a
  link's own `filter` is left out of the read (`toCalendarEventsInput`): the layout's days
  stand in its place, as the control shows them.
- The `layout.date` search parameter (`YYYY-MM-DD`) holds the day the view opens on;
  one that does not parse falls back to today.
- The `filter` search parameter holds the ReUI filter tree as JSON, validated
  by the schemas in `src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas.ts`; one that does not parse is
  dropped. `toEventFilterInput` in `events-api.utilities.ts` turns it into the
  query's filter input, leaving out unfinished rules, and a
  month the filters empty says so apart from one with no events at all.

### Link keys

Each key is named for the strip or area it drives, read by one hook:
`useLayoutParameters` owns `layout` and `layout.*` (`date`, `days`, `scale`,
`compare`, `colors`, `symbols`, `ad`), the `use*Query` hooks own the strips'
keys (`filter`, `group`, `sort`, `select.columns`, `select.metrics`, `fold`,
`page`, `limit`; a view is the strips' keys set together) and
`useSkyfieldParameters` owns `skyfield.*`. Wherever a link names a tag (a
`tag:<root>` field, filter values, `group` `parent` or `tags`, `sort` `tag`,
`select.columns`, or `open` group paths), it uses the tag's `_`-joined key
(such as `sign_zodiac_aries` or `planetary_synodic_conjunction`), never a
database UUID. Old links need not keep working,
apart from the retired layouts above. Sort, select and page are answered by
`calendarEvents`; a sort by a catalog metric stays in the web for the metric layouts
(`toMetricSort`, while `toQueriedSort` and `toGroupSort` omit it from API calls even though `calendarEvents` accepts catalog metrics on grouped queries). The link and the strips
keep the sort keys `order`, `name`, `count`, `duration`, `start`, `end`, `tag` and
`metric`, so old links parse unchanged; `toCalendarEventsInput` (`toSortingPart`) writes them as the
API's two keys: `order` is a tag sort with no tag, and `name`, `count`,
`duration`, `start` and `end` are metric sorts of the same slug.

### Verified at each width

Checked by hand in the browser against a seeded local API, at 320 and 375 pixels
(a phone), 768 and 800 (a tablet), and 1024 and 1280 (a desktop). At each,
the toolbar's buttons sit inside the width, the page never scrolls sideways,
and the title shows whole, save a day's long title at 320, which is cut short. A facet too long for
the strip cuts its labels short instead of widening the page: a page wider than the phone places
every menu off the screen. The Filter button opens its menu as a popover at each width, and a menu
is never taller than the room beside its button, a phone on its side included; it scrolls instead.

| View     | Phone (375)                                    | Tablet (800) | Desktop (1280) |
| -------- | ---------------------------------------------- | ------------ | -------------- |
| Month    | Works                                          | Works        | Works          |
| Week     | Works; the grid scrolls sideways, hours fixed  | Works        | Works          |
| Day      | Works                                          | Works        | Works          |
| Table    | Works; it is the default                       | Works        | Works          |
| Timeline | Works, tight: about three days beside the rows | Works        | Works          |

No view is withheld at any width. One that stops working at some width is
cut by deleting it from `LAYOUT_NAMES` and the records keyed by it in
`src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.constants.ts`, which the compiler then follows to
every other place that names it. Not checked: the "+N more" list of a busy
month, as the seeded data holds no busy day, and keyboard-only scrolling of the
table and the timeline in browsers that do not make a scrollable region
focusable by themselves.

### Checking a refactor against main

A refactor should change nothing on screen, so compare it with `main` tab by
tab. Run `main` from a detached worktree on other ports against the same
database: its API with `CAELUNDAS_API_PORT`, its own Lightship port and
`CAELUNDAS_API_CORS_ORIGINS` naming the second web port, and its web app with
`VITE_CAELUNDAS_API_URL` pointing there. Open the same link in both, wait until
the text holds still with nothing `aria-busy`, and compare a hash of
`document.body.innerText` and every `aria-label`. Bring each tab to the front
before measuring: a background tab windows the timeline differently.

## Unit tests share a module registry

Follow the [shared registry rules](../../common/testing/AGENTS.md#shared-module-registry).
Here, restore stores such as Skyfield playback, clear a query client kept across
tests, and in a file that resets, do not call
`setViewportWidth` from a static import of `testing/viewport`.

## Key files

- [src/components/calendar-frame/events-api.types.ts](src/components/calendar-frame/events-api.types.ts): The event, facet, dataset and `calendarEvents` types the views share
- [src/components/calendar-frame/events-api.utilities.ts](src/components/calendar-frame/events-api.utilities.ts): `createQueryClient`, the query options, `queryApi`, `readShared`, `readCalendarEvents`, `findFacets`, `findEventPage`, and `describeDataset`
- [src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/calendar-events-api.utilities.ts](src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/calendar-events-api.utilities.ts): `toCalendarEventsInput` and `shiftPreviousDays`
- [configuration/codegen.ts](configuration/codegen.ts): GraphQL Code Generator configuration
- [src/routes/index.tsx](src/routes/index.tsx): The calendar page
