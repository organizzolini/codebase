# caelundas-web

**Build**: Fully static, in TanStack Start's single-page mode: the build
renders one shell page ahead of time, every route renders in the browser, and
there are no server functions. All data comes from the `caelundas-api` GraphQL
API, which the browser calls directly

The shell page is drawn with no link, and React keeps its inline styles while
hydrating. A style read from the link must wait for `useHydrated`, or a refresh
keeps the shell's value; the dev and preview servers do not show this, so serve
`dist/client` from a static file server to check it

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
2. `caelundas-api` answers GraphQL over that read model through eight queries: `calendarEvents` (filtered, grouped, sorted, selected, and paged events or groups at every grouping facet asked, with metrics), `calendarEventsByPath` (the same for a list of opened paths, the one this site sends), `attributes` (every attribute and value a query can name, as flat rows), `metrics` (the metric and measure catalog), `skyfield`, and `health`, and two for [Notifications](#notifications); views are client constants in `calendar-views.constants.ts`. Filters, groupings, sorts, selections, and pages are evaluated there, not here.
3. The browser sends `attributes`, `metrics`, and `skyfield` through `queryApi`, and sends every `calendarEvents` call through `readCalendarEvents`, as `calendarEventsByPath` with the call's one path (`[]` at the top level). `queryApi` merges those started within a few milliseconds of each other and alike but for their path ([Presentation](../../common/presentation/AGENTS.md#query-client)), so the groups of one depth opened together, by a link, Expand all or several presses, are one operation. Each call keeps its own answer, error and abort. Every read but the sky's goes through the router's TanStack Query client (see Reads below). The client holds only what the API cannot know: lane packing, clustering, event group keys computed locally via `readGroupKeys`, and the tree of groups a layout draws.

Tests answer GraphQL through a typed `graphql.link` in `testing/`: `caelundasApi`
in `testing/api/caelundas-api.ts` is the link to the API's URL, and `serveCaelundasApi(...handlers)`
beside it serves handlers on it, answering each path of a `calendarEventsByPath` as a call of its own; importing it registers the shared server for `@codebase/testing/react/setup` to run around each test file. The server then runs for later files in the same worker, when `isolate` is false, until one resets the registry. A test file that reaches the API must import it. A test gets its own query client from `testing/api/query-client.tsx` (retrying at once), and each rendered route its own. Fixtures come from `testing/calendar/calendar-api/calendar-api.ts`, whose `calendar-request.ts` reads each query back into the flat rules the mock answers and tests assert.

## GraphQL Code Generation

The web app reads the `caelundas-api` schema through typed operations, as
`lexico-web` does. `codegen.ts` reads the five documents in `src/graphql/operations/`
(`calendar-events.graphql`, `attributes.graphql`, `metrics.graphql`, `notifications.graphql`, and `skyfield.graphql`) and writes `operations.ts` (the types and typed documents) to
`src/graphql/generated/`. The generated file is
committed and never edited. It does not use `@codebase/interface/client`'s
shared configuration, which also emits the schema's own types and Zod
validators: those redeclare the enums and inputs these operations take.

```bash
nx run caelundas-web:codegen          # Regenerate from the API's schema
nx run caelundas-web:codegen:check    # Fail when a committed file is stale
nx run caelundas-web:codegen-watch    # Regenerate on change
```

The schema is the committed `caelundas-api/src/schema.gql`, so codegen needs no running API. After changing the API's resolvers or types, regenerate it with `nx run caelundas-api:graphql-schema:write`. Running `oxfmt` over `src` reformats `operations.ts`, which fails `codegen:check`: run `codegen` again after it.

**Reads.** `getRouter` makes one `QueryClient` per router (`createQueryClient`), puts
it in the router context and provides it to the tree. It never reads an answer twice
while it keeps it (30 minutes unused; a reload of the page reads again), shares
identical reads in flight, keeps no failed read, and sends again, at most twice, after
a network failure, an HTTP 5xx or an `INTERNAL_SERVER_ERROR`, never what the API refuses. `events-api.utilities.ts`
holds the `queryOptions` factories (`calendarEventsOptions`, `metricCatalogOptions`,
and the attributes'), each passing its `signal` to `fetch` in `queryApi`. A function that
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
concept (`use-calendar-query` in the query bar, beside `use-layout-parameters`). A hook never owns a component, and there are no topic folders: `src/` has no
`hooks/` folder.

```text
src/
  components/                    # What the routes render, each with its own tree beneath it
    calendar-frame/              # The root document shell wrapping routes over the skyfield, and events-api
    skyfield/                    # The sky behind the calendar and the Skyfield layout
    calendar-page/               # The `/` page wrapper and its index-calendar/ subtree:
                                 # loader (calendar-loader), providers (calendar-providers,
                                 # layout-groups-provider), emptiness notice (layout-empty), and shared
                                 # primitives (event-glyphs, event-menu, attribute-icon, attribute-lead), and layout-error/
    layouts/                     # The routed layout switcher and toolbar; its components/ hold
                                 # calendar-toolbar, layout-calendar, layout-database-metrics,
                                 # layout-sections (layout-database-cards, layout-database-table,
                                 # layout-timeline, calendar-reads),
                                 # event-card, event-row-list, pill, and attribute-pills
    layouts-skeleton/            # The skeleton each layout shows while it loads, and layout-loading, which draws it under the toolbar
    page-not-found/
    query-bar/                   # The query bar: presentation's over the calendar's catalog, the sky's strips
                                 # (components/) and the link's hooks (hooks/)
  graphql/
    operations/                  # One .graphql document per query
    generated/                   # Generated typed documents
testing/
  api/                           # The typed link (caelundas-api.ts), the notification operations answered
                                 # (notifications-api.ts), and each test's query client (query-client.tsx)
  browser/push-browser.ts        # A push service for jsdom, which has none
  calendar/calendar-api/calendar-api.ts, calendar/calendar-fixture.ts
                                 # Fixtures the mocked API answers with
  calendar/calendar-api/index-route/
                                 # Most of the `/` route's integration tests
  render-with-search.tsx
                                 # Renders a component on a memory router: its hooks read and write a real link
```

### Conventions

- **Hooks.** A pure function is a private function below its hook, which
  returns it by name when others need it; logic that closes over state or
  properties becomes a `useMemo` or `useCallback` member, so results stay stable.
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
  helpers) lives in `*.utilities.ts` files, and nothing a component or hook
  alone calls does: that is a hook's. The files sit next to `*.constants.ts`,
  `*.schemas.ts` and `*.types.ts`.
- **The vendored calendar** is imported as `ReuiEventCalendar`.
- **The timeline's scales** are Day, Week, Month and Year.

### Skyfield Data

The app draws the skyfield (the star-field behind the calendar) on a canvas. The API's `skyfield` query reads the `stars`,
`constellations` and `constellation_edges` tables that `caelundas-cli`'s
`skyfield` command fills and returns the sky's coordinates, which `useSkyfield` asks for.
`useSkyfieldCamera` runs the one animation loop, which eases the Skyfield layout's camera and
drifts the backdrop behind the others, gliding as the layout or the map changes, over the last sky until the
layout's own arrives, and publishing a `{ background, frame, options, scene }` drawing each frame;
`SkyfieldCanvas` projects and paints it, and hover and click read the published view.
The `use-skyfield-projection` hook alone holds the projection. Its `use-skyfield-blend` draws a glide:
the frame carries every map it is between (`maps`, more than two once interrupted), and every coordinate lands part way between where each puts it,
so draw through `projectCoordinates`, `projectCurve` and `cutAtSeam` and nothing is left behind. Sky one of the maps
lacks comes and goes by that map's edge (`spillShare`). The stars are the HYG star database v4.1 (CC BY-SA 4.0, David Nash
and the HYG contributors, <https://github.com/astronexus/HYG-Database>), stored
from pole to pole to magnitude 6.5; the stored catalog is a
derived work under the same license, so keep this credit wherever it is
documented. The figures and borders are d3-celestial's (BSD-3-Clause, Olaf Frohn,
<https://github.com/ofrohn/d3-celestial>). The 88 constellations the menu
lists are a constant in `skyfield.constants.ts`. This app owns the link:
`readSkyfieldOverrides` reads `skyfield.*` keys, reading a color like `skyfield.top`,
clamping the opacity to 0-1 and the width to 0-10 pixels, and falling back to
the `DEFAULT_OPTIONS` default with one console warning for a value it cannot
read, as for an unknown constellation name; `useSkyfieldRequestInput` sends the API the few it
answers by, and the canvas draws with the rest, so a new color or view asks for nothing. `skyfield.constellations` (the zodiac when absent, none for `none`
or empty) selects the figures, `skyfield.lines` (drawn unless `false`, which the link
writes when hidden) their lines, `skyfield.boundaries` (likewise) the constellation borders
with `skyfield.boundaryColor`, `skyfield.boundaryOpacity` and `skyfield.boundaryWidth`
(`ffffff`, `0.24`, `0.8`), and `skyfield.ecliptic` with its three style keys
the ecliptic, all drawn on the canvas. The skyfield controls (`src/components/query-bar/hooks/use-sky-rows/hooks/use-display-sky/hooks/use-skyfield-controls/`)
are in the query bar's Settings strip (`useSkyRows`), in its Skyfield section, a row for each part of the sky with its options beneath: each
number is a slider over the range its control declares (`minimum`, `maximum`, `step`; the
opacities step by 0.05), each color the ReUI color picker writing the same six-digit
hexadecimal the link always held, and each option's label says what it sets ("Skyfield
top color", "Star drift speed", "Ecliptic line width"). An absent `skyfield.constellations`
is the zodiac everywhere: `useSkyfieldSettings` reads the keys through
`readSkyfieldOverrides` and writes them with `navigate({ replace: true })`, the
`use-skyfield-controls` mappings remove a key set back to its default, and the
Default skyfield row removes them all but `skyfield.debug`. The strip's rows are
data (`use-sky-rows.constants.ts`): slider or color
picker, drawn by the shared query menu tree's input parts and written to the link as a
drag or pick goes, a slider on each step its thumb reaches.

**Projections.** `skyfield.projection` holds a map's id, listed in menu order in
`SKYFIELD_PROJECTION_NAMES`, and `SKYFIELD_PROJECTIONS` (`layout-names.constants.ts`) the label
(what it keeps true or where it is seen from, then its class, as Conformal azimuthal), formal name, note and `shape`, the header
every menu lists it under, which its family settles. `projection-tables.constants.ts` says how far each map
can zoom and tilt, and its family (`SKYFIELD_PROJECTION_FAMILIES`): polar, drawn in the Skyfield layout
about whatever is in the middle of the window (`aimDegrees`), with the pole `skyfield.pole` picks up; cylindrical, whose altitude is a declination and
whose `equirectangular` alone reads `skyfield.standardParallel`; and ellipse, which has no
altitude. `toProjectionSearch` writes a pick for both menus, dropping `skyfield.altBottom`
between families. The Settings menu hides a pole that only wheels use there (`SKYFIELD_WHEELS`), and in
the Skyfield layout shows a map's own settings but no picker, which is the Layout menu's.

A filter also shapes the sky (`initializeScanState` in `use-skyfield-almanac`): its bodies, signs, wheel and,
for `sign-portion`, each decan or half it names (`first_decan` in the query's `signs`), whose glyph places are
`signPortionLabels`. An event under way in a decan or half adds only that kind's ticks.

**Backdrop.** Behind every other layout the same sky is drawn with the bodies, signs, aspects and
eclipses the Skyfield layout would show for the link's filter, less its cards, focus and playback.
`readSkyfieldPeriod` dates it at the first day of the date rule, else of the layout's period, and only
the stars drift: the date stays. Every map keeps to the ecliptic (`computeBackdropView` in
`use-skyfield-backdrop`) and opens on the Sun, or on the first body kept when the filter leaves the Sun out.
The stereographic map is a close-up about 30 degrees tall. The others are the same maps with the sky turned first
(`use-skyfield-orientation`): `tiltDegrees`, the obliquity, makes the ecliptic the map's equator, so that
drifting is only a turn, and `aimDegrees`, 90 for the orthographic and gnomonic, moves a polar map's middle from its pole to
the ecliptic. In the Skyfield layout the tilt is 0 and the aim follows the camera's altitude, and a glide blends
them. Sizes are in `skyfield-backdrop.constants.ts`; `measurePixelsPerRadian` turns the drift speed, in
pixels, into degrees for each map. A tilted sky, its vectors and an ellipse's latitudes are kept in weak maps
by coordinate array, so never change such an array in place. `skyfield.debug` zooms out the stereographic alone.
A chord across a flat map's side edges is cut in two (`cutAtSeam`), and one with an end on the far side of
the orthographic or gnomonic is not drawn.
A new date or first body glides it back there, and `skyfield.lon` turns it at once. `useSkyfieldOverlays` reads
the events its lines come from, and the period's bodies, once the page's own query has settled, so the
backdrop never slows a page. The Settings strip shows both layouts the same star, constellation, ecliptic and
color rows; the backdrop adds Backdrop (its switch, over Opacity, Star drift speed, Longitude and Zoom),
Projection and Default skyfield. `skyfield.altBottom`
does nothing behind a layout. While a filter that names no body
waits for those of its events, the last sky stays, so the view never swings to the Sun in between.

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

It waits for the first load unless passed `waitForLoad: false`. A test that opens a facet's menu there must
send no event after picking from it: the document is drawn inside a `<div>` in its own `<body>`, in which React's
event walk never ends once a menu has drawn in the body.

A test never sleeps. It calls `installPageClock` from `testing/browser/page-clock.ts`
before it renders, then `runPageClock(milliseconds)` where it would have waited: that
runs the page's timers and animation frames ahead and waits for any request they sent.
Between calls the clock keeps real time, so `findBy*` and `waitFor` work as usual.

The layouts' route tests live in `src/components/layouts/layouts.integration.test.tsx`, beside
the route's own, only to keep each file under the line limit; shared steps
live in `testing/calendar/calendar-page.ts`.

Most of the `/` route's integration tests live in
`testing/calendar/calendar-api/index-route/`, because every `*.integration.test.tsx`
in `src/routes` is checked as a route instance, so new ones go there.

## Layout

The page is the calendar across the whole viewport (a wide screen's page, unless its query controls are compact, is
exactly the window's height, the month too: its weeks split what the toolbar
leaves, each day row never under 6rem, so only a window or phone too short for
that scrolls the page) under a toolbar of two
rows: today, previous and next and the
period's title at the right; then the query bar, whose strips are Settings, Layout, View,
Select, Group, Sort, Filter and Page, each a labelled row of facets (the
Layout strip lists the layouts). A phone, or Compact query controls, has the sheet
instead (see **The bar and the sheet** below). Times render in the zone the dataset's events carry.

- The layouts are year, month, week, day, timeline, table, list, grid, charts and totals, listed in
  `src/components/query-bar/hooks/use-layout-parameters/layout-names.constants.ts`; the app owns that list, so a
  layout is added or cut there. A map keyed by layout then fails to compile until it has the new one, but a
  list or a comparison (`layout === "calendar-month"`) misses it in silence, so search for a similar layout's
  name and decide each place. The `layout` search parameter holds the one picked.
  Their icons and the menu's rows are in the catalog's `calendar-layouts.constants.ts`: Year, Month, Week
  and Day draw their period's artwork, in the Layout strip and the date labels' menu alike.
  The Layout menu draws Calendar, Timeline, Database and Skyfield in one column and the rows of the open one in the next
  (presentation's `columns`), and a sheet draws them all as a tree, which is what `defaultOpen` is for.
  Its Timeline branch holds Year, Month, Week and Day (`timeline-week`), which are rows and not
  layouts: a pick writes `timeline` and that period's days (`readLayoutOption`), and the row ticked is read back
  from the days (`toLayoutOptionSlug`), so the link has no key for it.
  Its Skyfield branch holds the nine projections (`skyfield-mercator`) the same way: a pick writes `skyfield`
  and `skyfield.projection` at once, and a `skyfield` link without that key is Conformal azimuthal.
  Without it, the layout follows the width: the table below 768 pixels, the
  month above, read synchronously so the first render is already right.
- The List and the Grid (`LayoutDatabaseCards`) draw the table's rows (`useTableRows`) as cards nested by depth, group
  cards being presentation's `HeadingItem` and an event's card showing the Select strip's columns, so they read, page,
  sort and open groups exactly as the table does. Presentation's `ResultCards` lays the cards out, the Grid's packed
  into columns. `isPagedLayout` is true for the three: what this file says the table or the List reads, selects,
  pages or offers holds for the Grid as well.
- The Table (`LayoutDatabaseTable`) is presentation's `ResultsTable` with pinned headings. `EventsTable` gives it each
  row's cells and each column's width and head (`TableColumnHead`, whose menu sorts, moves and removes it).
- Charts and Totals measure the events of the table's days (the date rule's,
  the same days and the same filter and grouping) instead of listing them. `calendarEvents`
  returns one facet of their groups (`CalendarGroup`), the only facet a read sends, so the same grouping gives the labels the tree has, and a
  compare-only group exists even with no current event.
  The page load reads the `metrics` catalog query (`chooseMetrics` picks the metrics, from the catalog,
  and `readLayoutMetrics` reads their whole-set numbers via `calendarEvents`, reading a second time on `shiftPreviousDays(days)` when comparing) and the groups of the same
  days and filter (`toMetricInputQuery`), so the layouts draw what the load passes down: `loadedMetrics`
  holds the totals and `tree` the groups. `compare` in `display` and the metrics in `selecting` load the page anew.
  Each layout's top hook draws those groups through `useGroupFacets`: a closed group draws its own
  bar or card from its `values`, stacked by any subgroups read, and opening it
  (`LayoutGroupsContext`, written to the link's `open`, so groups open everywhere carry across every
  layout) shows its subgroups, which `useLayoutMetricGroups` takes in the group's place, reading any
  the load did not. A group the API has no values for draws as having no data. The loader reads no
  events for a grouped Charts or Totals.
  The metric
  catalog is not in this app: every page load reads the API's `metrics` query beside its attributes, so one that cannot be read
  fails the load on any layout, with Retry. The route hands the loaded `catalog` to `MetricCatalogContext`, and `useMetricCatalog()`
  gives it to every consumer: `metrics` in the order the API returns them (the picker's order), `bySlug`, the
  `measures` and each layout's `defaults`, the web's `DEFAULT_METRICS` kept to those the catalog has. The `selecting`
  search parameter names metrics by slug (`average-duration`); the loader refuses a name no column, attribute or metric has (`refuseBrokenLink`).
  `compare` adds a second `calendarEvents` call for the period before (`shiftPreviousDays`), except while the grouping is by a date
  that splits the period (see Date groups below). No group is ever hidden: every layout
  draws its groups from the loaded tree, which the client builds one facet at a time via `calendarEvents` calls, so a group
  exists only if an event in the days shown has its key, while the metric layouts
  also synthesize compare-only nodes (`buildCompareOnlyNode`) for previous-period groups with no current event.
  A Group facet
  never narrows the events: those with no value at it show under Other. Colors are shaped from the groups loaded; a total is its own read with no grouping, never the visible groups' sum. A metric's unit drives its formatting in
  `formatMetricValue`, `formatMetricValueCompact` and `formatMetricChange`
  (`src/components/layouts/components/layout-database-metrics/`): `DURATION` is minutes
  written as years down to minutes, `COUNT` a separated number (a change names the
  metric's lowercased name, singular for one), `NONE` a percent on a 0 to 100 scale (a change in points) and
  `INSTANT` epoch milliseconds as a date and time in the dataset's zone. The picker
  groups metrics by unit (Counts, Durations, Share of time, Times); the Charts hide
  the `INSTANT` ones; `additive` says a stack adds up to its bar. Their Select strip
  lists metrics, there is no Page strip, and Sort may order by a metric (its
  slug as the sort's `field`).
- **Group and Filter are unlinked.** Grouping writes `grouping` alone and
  filtering writes `filtering` alone; an event with no value at a facet shows
  under Other. A view names in its own filter what it narrows to.
- **The bar is presentation's.** `QueryBar` is the shared one of
  [`@codebase/presentation`](../../common/presentation/AGENTS.md) over the
  calendar's catalog (`useCalendarCatalog`) and query state (`useCalendarQuery`).
  Strip order, icons, menus, search keys and facets are as that file says. Here
  are only what the site adds, through the shared bar's properties: the days, the sky's rows,
  the symbols facet, the layout's locked facets, the strips a layout has no use for
  (`useHiddenStrips`) and `SkyfieldStrips`. What a strip lacks is added there, not here.
- **History.** Through the bar, a new layout, view, selection, filter, grouping, sort, page or range of
  days is a history entry, and `display` is written in place. A change that leaves the reader on the same
  events (`open`, `display`, the columns, the sky's keys) also passes `resetScroll: false`, as the router
  otherwise scrolls the page to its top. The View menu's links are built as it opens
  (`toHref`), so the bar never subscribes to the sky's keys.
- **The Settings strip** `display` names what is ticked
  (`colors`, `compare`, `emojis`, `icons`), absent for colors alone and `[]` for none. Each layout offers its own
  (`OFFERED_DISPLAYS`) and keeps the rest in the link; the sky's rows write `skyfield.*`.
  Its sections are the same on every layout: Display, Skyfield, Notifications and Export events. None opens past a third
  column, so constellations are listed by region beside the sky's other rows, not beneath one of them.
  Its one facet names the symbols drawn, Glyphs or Emojis, and a press switches them.
- **Export events** (`useExportRows`) is a section of the Settings strip that opens a column of ICS, CSV and JSON. It
  reads every event of the days and filters shown, not the page or the groups, in the browser. One page of the API
  is one file, as Google Calendar is said to refuse an ICS file over 1 MB. Every export, one file or many, is one
  ZIP (`fflate`), as a browser asks before, or blocks, several downloads from one press. Each file stands on its own, and
  an event's `UID` is its id, so importing again updates it. An event the dataset has no start or end for
  is cut at the days exported and says so.
- **Attribute glyphs.** An attribute with an astrological symbol leads with it, from
  `GLYPH_BY_ATTRIBUTE_NAME` (`attribute-lead-icons.constants.ts`). `FILE_BY_ATTRIBUTE_NAME` names the artwork
  of an attribute whose symbol or lucide icon is shared or missing (Forming, Season, Eclipse, Hours); with no emoji
  it is drawn under the emojis setting too. Any other attribute (Dignity, Duration) keeps a plain icon, and no lucide icon leads two attributes. A point that belongs to a body joins
  the two symbols, as in ♂☊ for Mars's north node. Both maps key by name, or by `Field / Value`
  where a name alone is ambiguous (`Lunar Apsides / Advancing`). `useAttributeGlyph` reads the
  attribute's key before its label.
- **Shared event symbols.** Events that share a symbol are told apart by name:
  `FILE_BY_EVENT_NAME` draws a one-symbol event (Winter, Post-Beltane), and
  `FILES_BY_NAMED_SYMBOL` picks a symbol's files by words in the name (1️⃣ "in decan" is a stay,
  not an ingress). `FILE_BY_ECLIPSE` gives a typed eclipse one icon, in place of its luminary
  and dragon, on events, attributes and the skyfield. The Wheel spans, the light halves of the year, and
  the parallel and contraparallel (∥, ⋕) each have their own artwork. Artwork no event or attribute uses waits in `src/assets/icons/unused/`.
- **Roots, attributes and values.** An attribute (Body) holds values (Mars, keyed `body-mars`), and a root
  (`root-body`) heads attributes. The menus draw the `attributes` query's rows as they are; the site adds only
  glyphs and, on the table, the `name` column. A root ticked in Group or Sort stays in the link and the
  strip; the shared `expandGrouping` and `expandSorting` write it out as the attributes the layout offers (`toLayoutAttributes`) before
  anything reads facets or sorts, so the API never sees a root there, and sends at most 8 sorts. The event
  menu, column headers and chart sort buttons instead change the link's own facets (`GroupingWrite`,
  `SortWrite`), writing out only a root that holds the pick (`useAttributeIndex`'s `splitFacets`). Filter sends a root as it is.
- Unselecting a table column also drops the sorts that need it (presentation's `useStatedQuery`), and, like a new range, takes the page
  back to the first.
- **The bar and the sheet.** Below 768 pixels, and on a desktop with Compact query controls (`display`
  `compact`), the shared bar floats at the bottom and draws its sheet, with the date range
  first in Filter. Neither has a toolbar above the layout: a phone draws the bar after it, and a desktop only orders its
  toolbar last (`filtersBelow`), since a bar drawn again elsewhere would lose the focus. Either way the page scrolls, never a layout within it, so that
  the layout runs behind the bar and its end clears it (`isPageScrolling`); the week and day hold their day and group headings
  at the top, solid, and open at midnight, as their skeleton does unless it is `data-contained`, while the
  table's headings and the timeline's dates scroll away with the page, as on a phone. The sky covers the screen. The skyfield layout
  has no Group or Sort. Its own controls are `SkyfieldPanel` there and `SkyfieldStrips` on a wide desktop, both from
  `useSkyfieldStrips`. The panel stays short enough to leave the sky's center in view, and its sliders move the
  sky live and write the link once they rest, as a drag does (`useSkyfieldDials`). The closing button reads "Show N results" on every layout: `findTotal` counts the
  groups of the load's top facet, or its events when it read no groups.
- **Deviations from the query spec (#2755).** `selecting` and `metrics` are sent only for the table layout (`toQueries`), since month, week and timeline need
  names, times and attributes whatever the Select strip says. A metric sort is applied
  only on the metric layouts: `dropMetricSorts` leaves metric sorts out of the
  events read (`toQueries`) and the group reads (`resolveTreeInputs`), so `toMetricSort` can sort by them client-side. The Sort strip offers a metric sort only on the metric layouts
  (charts, totals), never on those three; the loader refuses a link carrying one on another layout (`refuseBrokenLink`), which shows the error screen. A month cell's
  "+N more" list keeps the order the events arrive in, which is the Sort
  strip's, or start then name when none is set.
- Three widths are told apart, in `useWideViewport` (`src/components/layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/`): a
  phone below 768 pixels, a tablet from 768, and a desktop from 1024. Below a
  desktop the view selector is a menu, as five buttons do not fit beside the
  other controls. On a phone the week's days are never narrower than a 672 pixel
  week (`PHONE_WEEK_WIDTH`), and the query bar ends the page, below the layout.
  A layout under a floating bar has only a minimum height (`PAGE_SCROLLING_CLASS_NAME`), so a
  child's percentage height, such as `size-full`, resolves to 0 there: give it
  a box of its own, and measure it in a browser, since jsdom has no layout.
- One toolbar sits above every view and is never remounted by a change of
  view, so the focus on its view selector survives it: each view reports how
  it moves (`onNavigationChange`), because only a child of the vendored
  calendar or Gantt can read that, and the toolbar calls the latest report.
- A busy `+N more` list is the app's own, windowed by
  `VirtualList` over the window hook
  `useVirtualWindow`. An event is listed once, on
  the day it begins, or on the first day for one already under way. An open
  group's list (`CalendarGroupList`) has no cap and no "+N more": it shows every
  event, wrapping inline, so an all-day cell scrolls within its row's height
  and a month cell or bar scrolls or grows rather than truncating.
- The month is drawn by the app (`LayoutCalendarMonth`), not the vendored calendar,
  which is handed no events for it. An "All month" bar above the weekday
  header draws the groups of the events running through every day of the drawn grid, its first cell to its last; the
  day cells do not repeat them. An All week bar above each week draws those running through its whole Sunday to Saturday, less the month's, which its day cells do not repeat either (a month-long event is in All month alone, and a week with none has no bar). The bars and cells read no events while closed: every figure is a `spanCounts` entry of the month's group reads (`toMonthSpans`: the grid and its weeks). One count read gives them all: the same groups by the `day` and the `end-day` of their events (`toCountCalls`). A day's or a span's events are those started by its first day and not ended before its last (`countSpans`). It goes out with the facet's read. "Runs through A and B" covers the first day of A to the last of B, an event ending at a midnight counting that day, as the API does. So the month bar counts the grid; a week bar the week's span less the grid's (`toSpanView`); and a day cell its `periodCounts` entry less the week bar's figure (`toCellView`), which holds the month bar's. An open group in a bar lists only the events that run through its span. While the month's counts are unread, the grid is `aria-busy` and each bar and each day cell draws three silent placeholder pills (`SkeletonPills`), and a bar with nothing in it then disappears. A day's button (`CalendarDayName`) writes its weekday in two letters below 768 pixels, where three are cut off. The weeks share the height there is, each cell scrolling inside itself rather than into the next; each bar's button is the all-day row's, and each day's date is that button too, over its own cell.
- The week and day are drawn by the app too (`CalendarHourGrid`), inside the vendored calendar, which
  steps through the dates and draws each event's box. One column of labels stands before rows that
  scroll sideways as one (`useGridScroll`), from the one that changes least on the way: All week (`CalendarAllWeek`), the days' headings, one row per grouping facet, All day and the hours.
  Under its heading each day is **divided by the link's facets**, in their order: a
  column for each innermost group, headed by its group at each facet (`CalendarGroupHeading`), which holds that group's
  events, timed in the hours and running through the day in the All day row. An event of two groups is in both
  columns, and a day with no event keeps one empty column. `useHourDays` builds the days from the events alone, as no group tree is read. A link whose
  `grouping` has no facets leaves each day whole (`isDivided` on the load), in one column with no group heading; its all-day
  cells hold groups that open, all by the default grouping.
  - **Every event is drawn**: the hours never merge events into a group or a count, however many overlap. They stand side by side
    and their column widens, for the grid scrolls sideways.
  - **Width** (`useGridGeometry`): a day is at least its share of the page, and wider where its
    columns need it: 56 pixels for each event side by side, and at least 120 for a column a group heads. Only the cells and lanes near the screen are in the page.
  - **A scrolling page**: under the floating query bar, and on a phone, the page scrolls the hours and the headings stay at its top, the All week row above them scrolling away.
    The hours' own sideways scroller would hold an event's sticky label still, so `useLabelPlace` sets each label's `top` to how much
    of the hours the headings cover. Never pass that through an inherited property: each scroll would restyle the whole grid.
  - **Scrolling past the period**: the week shown and the one on either side are read (`useNearWeeks`) and drawn.
    Once scrolling rests with a day outside the period in the middle, the link takes that day's
    period in the same history entry (`handleDayScroll`), and the day on screen stays where it was while the next week loads
    beside it. The router restores every scroller's old place after a navigation, so the grid puts its own back (`onRendered`).
- The year is drawn by the app too (`LayoutCalendarYear`): three columns by four rows of months, with
  the month's bars (`CalendarPeriodBand`) for the year, each half and each quarter above the rows they
  span. A bar draws the groups of the events running through its whole span, less those a wider bar
  draws, and one with none disappears. A month's cell (`CalendarYearCell`) draws every other event it
  holds, with no bar for one running through the month alone, so an event crossing months counts in
  each. Unread, each bar and month draws three placeholder pills, as the month layout's do. The figures are `spanCounts` (`toYearSpans`) and `periodCounts` keyed by month, counted from
  `month` and `end-month` as the month layout counts days, and its bars from a second read by day, of the
  events running through a quarter alone.
  A group's facets are read once for every place, but its events for the place it is open in alone
  (`toPlacedRead`, kept in `placeEvents`), so opening one in March reads March and not the year;
  `dropEmptyPlaces` asks for none where the counts leave the place nothing to draw. Only Expand all, which is
  open everywhere, reads a group's events for the whole year. The vendored calendar has no year view,
  so `useYearNavigation` titles it and steps it.
- Busy cells show **facet groups**, never per-event bars or kind counters.
  Every layout groups its events consistently: the table, list, timeline and
  metric layouts and the month's cells and bars draw the group tree the page load read (see
  below), while the week and day group the events they hold on the client with `readGroupKeys`
  (`useEventGroupKeys`) and `toKeyedGroups` (`useKeyedGroups`), and an event falls in every group it has a key for, so a pill's count is its group's distinct events
  and counts across pills can add up to more than the events. With no grouping in the link the default is Kind. Taking the last facet off the week or day writes an empty `facets`, which divides nothing; elsewhere it writes the default.
  An event with no key at a facet is drawn in an "Other" group, as the table does.
  Every layout orders groups the same way, the Sort in the link and then attribute
  rank: `calendarEvents` orders each facet a group page returns, and the week and day
  order the groups they build themselves (`splitKeyed`); no layout reads
  a whole group tree. A group takes the scheme's color for its
  key (`groupColors`), else its parent's, and none when neither has one. Pills show the group's icon, name and count
  and open in place, each card on its own: an entry of the link's `open` names the place it is open
  in (`open-places.utilities.ts`), a month's day (`2026-12-15`), a column of the all-day row
  (`a2026-12-15`), a week's bar or row (`w` and its Sunday), the month's (`m` and its first day), a year's month (`2026-12`) or the year's, a half's or a quarter's bar (`y`, `h` or `q` and its first day), then the
  group, with `!` before one closed there, `/*` for the whole place and `/1:*` for one facet of it. An entry with no place, as
  Expand all and the other layouts write, is open everywhere a place has no choice of its own.
  Expand all and Collapse all are in each Group facet's menu in every layout, for that facet:
  a layout registers the groups it draws (`useLayoutSync`), and the menu offers what those allow, so no layout is named there.
  Each whole day's all-day cell draws the groups with events running through its whole day: it began
  before that day and its last day is after it, an event ending at a midnight being last on the day it ends; a divided day's lists
  those events in its groups' columns. Above the
  days' headings, in the week and the day view, an All week row draws, once, the groups with events running so through all seven days, which no column
  repeats; the row goes when no week drawn has any. It is stricter than the month's All week bar: an
  event starting on the Sunday is in the hour grid that day, so its other days stay in their columns.
  While a week is unread, its cells draw three placeholder pills, and so do the period's while the page is still the last
  link's (`isStale`); one whose read failed draws none, under the error and its Retry.
  A closed card is a pill of its icon, name and count, or with `icons` in `display` of its icon and count alone, on every calendar
  layout (`EventGroupCalendarCard`); an open one always shows its name, and a month's cell of icons has no cap. The days' button names its days (`Dec 13-19`,
  `Dec 15` in the day view) and the All week row's names the week (`W51`). A click on a button
  opens every group of its row, subgroups too, or closes them all when each is open already, so one partly open opens the rest. A button holds no state: it reads the link's `open`
  (`usePlaceOpening`), so a card opened by hand, Expand all and Collapse all move it too. Nested
  subgroup cards flow inline and wrap, an open card sized to its content and never wider than about six 14rem columns of subgroup cards (`getCardClassName`), so only the outermost list is a container a pill hides its name by; every open card and pill
  shares one outline, the foreground at 22% alpha (`getEventOutline`), so the
  starfield shows through it in light and dark, while its fill keeps its color. A group
  of exactly one event is drawn as a group like any other, with its pill or card and a count of
  one. Each group is colored by its own key in the scheme (`createColorScheme`; a
  field that is a facet's only entry gives each value a palette color), nothing when
  `display` lacks `colors`.
- Everything a mouse can do on an event, a finger can too. A tap opens and closes the hover card
  (presentation's `useTapTooltip`, which its locked facets use too), since the vendored tooltip answers only a mouse and the
  keyboard; a long press opens the right-click menu and no card; and a swipe that starts on an event
  scrolls, as `SCROLLABLE_EVENTS_CLASS_NAME` and the Gantt's `ganttBars` hooks undo the `touch-action: none` the
  vendored grids set for a drag, which is off here. A timeline bar's tap opens its dialog in place of a card.
- Right clicking an event (a pill, a list row, a timeline instant) opens a
  menu of Group by, Sort by and Filter by, each listing only what that event
  has: its fields, with their values under them in Sort by and Filter by, then its timings. `EventMenu`
  (`src/components/calendar-page/components/index-calendar/components/event-menu/`) wraps each event in a
  `display: contents` box, whose trigger box (`triggerClassName`) must fill the
  whole surface the event is drawn on (a grid event's button, a pill's padding),
  as a right click outside it opens nothing, and reads the link's query from `EventQueryContext`,
  which `EventQueryProvider` provides; with no provider it only holds its
  children, so tests and standalone uses are unchanged. Group appends the item
  as the innermost facet through `moveToEnd` (one already grouped moves
  to the end), Sort appends an ascending sort or flips one, and Filter adds the
  value to its field's `IS_ANY_OF` rule, or removes it when it is ticked. The bodies'
  default is no pick (`listChosenRules`), so the first body picked replaces it. Timings
  group by every start and end period; sort by Start, End and Duration; and
  filter only by the day (the Date rule, overlapping), the start's weekday and
  hour, and the duration, as the other periods have no filter field. Hover
  cards are not wrapped, so each event has one menu. The menu also opens from
  a right click anywhere on an event's box: the week and day grid's event box
  (its box is wrapped whole) and every single-event timeline bar, through the
  Gantt's `renderEventMenu` slot (`EventTimelineMenu`, the same choices as
  `EventMenuItems`). A box inside another's menu adds none
  (`EventQueryNestedContext`), so a right click on a pill in a box opens one
  menu. A group's own card, a count marker and a row title stand for
  no single event, so they have none. All three submenus use presentation's
  `QueryMenuTree` over the event's fields and values (`buildAttributeItems`), every
  field open. The search box takes the focus as the submenu opens; the menu
  never reads its keys (`keepMenuKeys`). Group offers fields alone, as a facet is
  a whole attribute, Sort fields, Filter a field's values, and a row that cannot
  be picked is grayed. Timings follow;
  the submenu scrolls within `SUBMENU_CLASS_NAME`.
- An event that starts and ends on different days draws, in the hour grid, a block from its
  start to the next midnight on its first day and one from midnight to its end on its last
  (`addEdgeBlocks`), in the data's zone, so a daylight-saving day splits at its real midnight; one ending at a midnight is last
  on the day before. The blocks replace the event, which the hours never draw beside
  them, however short it is. The days between show it in the all-day row alone, or in the All week row where it runs through the whole week. The
  clipped side of a block is squared off, with no marker.
- Every date is the row button above (`CalendarPeriodButton`) for its own groups: a month's day, a year's month
  and a week's or day's heading (`CalendarDayHeading`), which opens its all-day cell where the day is whole.
- Every date's and every bar's or row's menu ends in Open day, week, month and year (`OpenLayoutOptions`), less the
  one on screen, at its first day, or a month's first week at the month's (`onDayOpen`), keeping every other link parameter. The timeline's dates have the same menu
  (`TimelineDateMenu`), which stays in the timeline and changes its scale; a click there does nothing, as its groups open by
  row and not by date. The Gantt has no slot for its dates, so `useAxisDay` reads the day under the pointer from its axis.
- The timeline's header stacks each period under the one that holds it: days under weeks under months at the week and month
  scales, and months under quarters under halves under the year at the year's. The Gantt draws the lower two, so `TimelinePeriodRow` adds the rest to its header; the day scale has none.
- Each load reads only the days the view shows plus a day either side
  (a week's or day's excepted, whose whole weeks are read; `getLayoutDays` in `src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities.ts`), each read
  kept by what it sends. The table, List, Grid, Charts and Totals show the date rule's days,
  else the month holding today, up to 366 days; the arrows step a whole month, or
  a range by its own length.
- The table loads one page at a time, with the API doing the sort, select and page (the client no longer sorts or trims columns): the loader asks for the top-level page of its groups (`pagination`, a page from 1 and a size, default 100, in the link), the API pages the top-level rows after filter, sort and group, and the Page strip (last, in the table, the List and the Grid only) steps between pages; a change of filter, group, sort, view, layout or day returns to the first. The table asks for its days as the data's zone midnights (`getZonedMidnight`), not UTC's, and the client no longer filters them again, so the API's total, page and rows agree. Its headers and Show more rows show the API's counts; an open group's children and events are read when it opens, and a group's own Show more row loads its events at the link's page size.
- **The loader reads the group tree.** The tree's code lives under `layout-groups-provider`, beside the hooks that fill and sync it (`use-open-group-reads`, `use-layout-sync`, and `use-group-facet-store`), and calls no hook. `planGroupTree` (`src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-open-group-reads/calendar-group-plan.utilities.ts`) plans
  the query each layout's tree is read by, and none for an ungrouped load or the week and day, whose events name their groups: the
  year's and month's are read every page (`toCalendarInputQuery`), with their
  cells' counts and their bars' span counts (`toYearSpans`, `toMonthSpans`); the timeline's every
  page (`toTimelineInputQuery`); the table's only its top-level page (`toTableQuery`); the metric
  layouts' only their first pages, once the catalog names their metrics (`toMetricInputQuery`); all
  four are in `src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/calendar-group-queries.utilities.ts`. The
  layouts build no query of their own: their requests come from `tree.query`. `readGroupTree`
  (`src/components/calendar-page/components/index-calendar/components/layout-groups-provider/calendar-group-reads.utilities.ts`) reads the top facet alone, every page of it for the layouts above that draw them all. The
  groups the link's `open` names are read once the page shows, as any opened group is (`useOpenGroupReads`),
  each by path (`toOpenGroupCall` / `toPathSlugs` send `path`, a `facet/key` or `facet/other` per opened heading, with only the next facet after it). A page of groups and a page of
  events are each read via `readCalendarEvents`, by the load and `useGroupFacets` alike. The tree's
  `store` shape, and the pure functions that fill it, are in `calendar-group-store.utilities.ts` (`use-group-facet-store/`); `mergeFacets` and `pruneOpenIds` are in `useFacetMerging`.
- `useGroupFacets` (`src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/`) draws that tree, and the client reads
  only what a user asks for. Nothing read is copied into state: what is drawn is the load's tree
  with its open groups' queries merged in (`useGroupFacetStore`). Each open group the tree lacks, and
  each later page Show more asks for, is a query of its own (`useOpenGroupReads`, keyed by
  `toPageQuery` on the tree's query, parent and page), so a group read before draws at once, a
  closed group's read still running is dropped, and a failed one is not sent again until Retry or
  until the group is asked for again. The hook holds only which pages were asked, and starts over on
  another query. Expand all (`useExpandAllRead`, a mutation) walks every facet beneath the top in
  waves of `calendarEvents` calls and leaves each page under its group's query key; `useExpandAllAnswer`
  opens what it brought, and Collapse all aborts it. Moving the Page strip loads another page query.
  The open ids live in `LayoutGroupsContext`, shared by every layout (`useLayoutOpen`), and those no
  facet holds are dropped from it. The failed parents are `failed`, `LayoutGroupsError` shows the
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
  The top facet's page is the Page strip's (`findPagePlace`).
- **One load reads the period.** `loadCalendar` (`src/components/calendar-page/components/index-calendar/calendar-loader.utilities.ts`) starts every
  read through the router's query client, reading `attributes` (folded into valued attributes by `toValuedAttributes`, with the data's `timezone`) and the `metrics` catalog beside them, and reads, for
  the layout the link names, what that layout draws (`readEvents` in `src/components/layouts/components/layout-sections/calendar-reads.utilities.ts`, using `readEveryEvent` in `src/components/layouts/components/layout-calendar/hooks/use-layout-calendar/calendar-events.utilities.ts`): the year, month and timeline their group tree; the
  table its top-level page of groups over the table's days, or its page of events when nothing is
  grouped; the week and day every event of their whole Sunday-to-Saturday week (`weekEventsOptions`, kept by its Sunday, filter and sort), and of it the load holds those on the days shown (`keepShownEvents`, an event ending at a midnight being last on the day before); the
  charts and totals their metrics and groups, and no events. `describeLoad` gives the empty notice, and only then reads the dataset's span (`describeDataset`). A layout whose tree was read shows it when the top-level total is zero, and any other judges the events read; an ungrouped metric layout has none.
- **The page is a query.** `calendarPageOptions` (`calendar-page-query.utilities.ts`) keys it by
  `getCalendarReloadKey` and the day it anchors on (so a link with no date rule loads anew on
  another day). The key is the link's calendar search with `layout` as the layout the page opens
  on, without what that layout's load does not read. Never in it: `display`
  and `open` (a load reads no open group; `useGroupFacets` reads those). Only on the table, the List and the Grid: whether `display` has `colors`, the columns in `selecting`,
  and `pagination`. Only on Charts and Totals:
  whether `display` has `compare`, and the metrics in `selecting`. With no window to measure, the link reads as the month.
  With no `layout` in the link, a width change that changes the layout it opens on changes the key.
- `routes/index.tsx` draws it with `useQuery` and the previous answer as placeholder, so that stays,
  `aria-busy`, while another loads (a failed link shows the skeleton on Retry instead), and one
  already read shows at once. The loader starts it and awaits nothing, so the page and its controls
  show at once; except on a preload,
  `beforeLoad` starts it (`primeCalendarPage`), as the router runs no loader for a link that arrives
  during the first load, and cancels the page loads nothing shows (`dropHiddenPages`). The page
  query never retries (each read does), and a failed page on screen is read again only by Retry.
- A load nobody waits for stops. The query's `signal`, aborted when nothing observes its key or it is
  cancelled, goes to `loadCalendar`, which adds one aborted when any of its reads fails. `readShared`
  sends nothing once it is aborted and aborts the fetches nothing else waits on.

- Every layout groups its events through the Group strip's
  facets, an ordered list, each an attribute's slug or a step of one (Start's Month is `month`,
  End's `end-month`). How long an event lasts is the Duration attribute. `toCalendarEventsInput` in
  `calendar-events-api.utilities.ts` turns a grouping into the shared query's `grouping`, and the client
  computes each event's group keys locally via `readGroupKeys`
  (`useEventGroupKeys`) for the hour grid and timeline bars; the groups themselves come from
  the loaded tree, which `useGroupFacets` draws. An event falls in every group of a facet it has a key for,
  so an event of two planets is listed under both, and a group counts its distinct events. Events with no
  key at a facet gather in a last "Other" group.
- Without a `grouping` search parameter,
  every view groups by the default fields (`defaultGroup`: Kind, then Body), drawn as ordinary
  facets: adding a facet replaces them, and removing the last returns to them and drops the parameter.
  The sort follows the same rule: no `sorting` is the "Attribute order" sort. A `grouping` or `sorting`
  that does not parse is a bad link, and the API refuses a name it does not know.
- **Date groups.** `toValuedAttributes` makes one date group of each grouping step of a `DATE` row whose slug
  `PERIODS_BY_SLUG` can key (Century, Decade, Year, Month, Week, Day, Weekday and Hour), and skips any
  other. How they are drawn (`DERIVED_PERIOD_ICONS`, `DERIVED_PERIOD_DESCRIPTIONS`, `EVENT_TIME_LOOKS`,
  `DERIVED_KEY_FORMATS`) is keyed by slug or period. The Group strip leads each with its artwork from
  `FILE_BY_ATTRIBUTE_NAME`, and Weekday, which has none, with its lucide icon. A decade or century is named by its first year, and
  weeks run Sunday to Saturday, keyed by their Sunday. A layout offers only some (`isOfferedGroup`): no date
  group in Year, Month, Week or Day, which already divide by date, only Start and End Weekday and Hour in
  the timeline, and every one in Table, List, Grid, Charts and Totals. A facet the layout does not offer is left out of
  its reads. The Group strip also draws, locked, the facets a layout sets itself (`useGroupCapabilities`,
  from `LOCKED_CALENDAR_GROUPS` and `LOCKED_TIMELINE_GROUPS`): a calendar's come before the user's groups,
  the timeline's after; none reaches the link or a query. While the grouping has a Century, Decade, Year,
  Month, Week or Day of Start or End, comparing is disabled (`isComparable`); `compare` stays in the link's
  `display`, so the comparison returns when the date group goes. `Layouts` passes `compare` to the metric
  layouts only when `isComparing` finds a comparable grouping.
- Events are colored by a facet picked the way a grouping's facet is: the
  `color` search parameter holds one, a field and, for an attribute field, the values,
  from the same fields the filters and the grouping offer, and the Color menu's
  panel picks it, under its Color events switch, with the same picker. The client evaluates each event's color keys locally with `readGroupKeys` (and `usePaintValues` for derived fields);
  `createColorScheme` (`useColorSchemes`) turns
  them into colors, handing out the palette in the field's order, from the
  weekdays, hours and durations known ahead, or from a key's own text for a
  period. An event with several values, such as an aspect between two planets,
  takes the first in the legend's order; one with none keeps the color of its
  kind, the API storing no color of its own. With no `color`, events are colored by the rules
  of `EVENT_COLOR_RULES`; a `display` without `colors` draws none.
- The timeline is the vendored ReUI Gantt, composed in `LayoutTimeline`:
  one row per group of the tree, nested only under its parent group and
  collapsible, so an attribute with no group of its own has no row, and a column counting each
  row's events. The span it shows comes from the date rule, from a
  day in fifteen-minute columns (zoomed up to fifteen times, so minutes read
  apart) to a year in months, and a load reads only that span.
  A grouped timeline's rows come from the loaded tree, which reads every page of its top facet over
  the span the scale shows and no flat page: a closed group is its title and count with no bars, and
  an open leaf's events are read once the page shows, page after page (`useLayoutPaging`). While an open group's subgroups or events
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
  timeline hands bars only to the rows the window shows, whether it or the page scrolls, and a few beyond
  (`useLayoutTimelineWindow`). Rows keep one track
  each, so a row's height stays put as its bars come and go; overlapping
  bars in one row are drawn over each other rather than stacked.

- The Select, Group, Sort and Filter strips are the shared bar's over `useCalendarCatalog`, with
  the date range first in Filter. A rule with no value yet is kept in the link and not sent. Hour, Weekday
  and Text are rows of `attributes` only Filter takes.
- The View strip's views (`calendar-views.constants.ts`: Aspects,
  Signs, Retrogrades, Solar, Terrestrial, Lunar, Synodic, Eclipses,
  All Events) are constant links (`search: { filtering, grouping, sorting }`, the
  filter naming no days, so a pick keeps them). A view shows only the attributes the
  database has, and a view whose kept attributes it lacks is not offered
  (`listKnownViews`). Every view but All Events also omits
  `temporality-boundary`, a moment a span starts or ends on. Signs keeps whole
  transits (`sign-portion-whole-sign`) and groups by Sign, then Body. Aspects
  holds simple and compound aspects alike, omits asteroids, points and the Moon and groups by Aspect Type, then
  Body; Synodic by Synodic Phase, then Body; Solar by Year Division and Lunar by Lunar Phase, their apsides under Other. Each sorts by the fields it groups
  by, but Aspects by Aspect Type alone: an aspect has several bodies, and a sort by Body would place each body's group by the others. The date, layout and display are untouched; the strip says Custom once
  the three differ from every view. A link with none of `filtering`, `grouping` and
  `sorting` redirects in place to Signs inside the route's `beforeLoad` (`readOpeningView`),
  which waits for no read: while the attributes are unread the link takes the whole view, the loader reads what
  the database has of it (`toCompleteLink`), and `useCompleteLink` then rewrites the link in place. A link edited before then is the reader's own and is not trimmed, so it is refused where it names an attribute the database lacks. An omitted `filtering` when `grouping` or
  `sorting` is set means the required filters alone.
- **The bodies are always filtered**, as the days are. `attributes` marks Body with
  `isFilteringRequired` and a `defaultFilter`, the Sun, Moon and planets. `toCompleteLink` gives a
  link that has no rule on Body that default, in the loader's reads and then, by `useCompleteLink`,
  in the link, so whatever reads the link agrees; the layouts show their skeleton until it does.
  `listKnownViews` gives it to each view but Aspects, whose rule on the Moon counts, and
  `toQueryString` to whatever a strip, menu or Clear filters writes. Only a plain, finished rule on
  Body itself counts, "is any" and a negated one included; Body Type and Body Class do not.
  The Skyfield draws the bodies it names, and all the signs and the wheel unless another rule names something.
- A link holds keys, a root's, an attribute's or a value's, everywhere (filter fields and
  values, `grouping`, `sorting` `field`, `selecting` and `open` group ids), and display
  `name`s come from the API. `caelundas-api` rejects an attribute that
  `isGroupable`, `isSortable` or `isSelectable` keeps out with a 400 error, so a
  direct link naming one in `grouping` fails the page load and shows `LayoutError`.
  Each attribute's count is of the events in the days the view shows (the attributes are read for those days
  and kept per range of days), not of the whole dataset.
- Each facet is an OR within itself, and facets are ANDed, save those joined by "or" (rules sharing an
  `either`). A picking rule is any of (`IS`), all of (`ALL_OF`) or any value except (`ANY`); a number
  (Hour, and Duration in minutes) is compared, and Text contains. Duration's units are ticked under its
  minutes, as values of it in the index; both may filter at once, each a rule of its own.
- Date, weekday, and hour are read in each event's own zone by the API, from
  the read model's `start_local_day` and `start_local_hour`.
- An [open edge](../caelundas-db/AGENTS.md#open-edges) reaches the web as null, and
  `mapEventPage` alone turns it into `OPEN_START` or `OPEN_END`, days outside
  any event, with an infinite duration. Views then draw, sort and cluster it like
  any other date. What writes a time asks `OPEN_EDGE_TIMES`, to write `∞`
  (`OPEN_EDGE_LABEL`) in its place, and `matchTimeEntry` and `useTimingPicks` ask
  it because an open edge is on no day to group or filter by. "Ongoing" is another thing: a list row that
  began before the first day shown.

- **The controls never wait for the events.** Until the first load lands, `useShownPage` gives the page
  a stand-in of the link alone, with the attributes and metrics once both are read, so the toolbar and
  the query bar are the loaded page's own, never remounted, and an edit changes the query being loaded. Until the
  attributes are read, the bar names the link's facets by presentation's `toLoadingCatalog`, offers
  every view, and Charts and Totals select `UNREAD_CATALOG`'s defaults; a pager with no count reads "Page 1".
- `LayoutLoading` draws the layout's skeleton under that toolbar, and mounts the layout's own navigation empty
  and hidden, so the title and arrows work meanwhile. The skyfield draws itself and has no skeleton.
  `LayoutsSkeleton` stands in for the whole page only while the route's code loads, and in the build's shell.
  Neither knows the events, but both know the dates, so the year, month, week, day and timeline write
  theirs (`useSkeletonDays` reads the link's date rule) and draw blocks only for events. The build's
  shell names no dates, as its day is not the reader's: they appear once the page hydrates.
  `LayoutTimelineSkeleton` also stands in a loaded timeline whose tree is unread. It writes the Gantt's
  header itself (`useTimelineAxis`), since importing the Gantt would put it in the first load.
- A failed load, including an API that cannot be reached, shows
  `LayoutError`, announced as an alert, with Retry. An answer that is not GraphQL, such as a gateway's
  error page, is named by its HTTP status (`queryApi`). A read that fails in a page load fails the
  page, and Retry reads the page query again, asking again only for the reads that failed.
- Days with no events keep the calendar and lay `LayoutEmpty` over it:
  "No events yet" for an empty dataset, "Outside the data" with a jump to the
  first covered day, or "No events this month" (or week, or day) inside the
  covered dates. It is announced as a status. When the filters are what
  emptied the period, "No events match the filters" offers Clear filters,
  which leaves the days and the default bodies; the notice asks whether those hold an event.
  While a reload runs the page is marked busy and the notice waits.
- **The period is a filter.** The link's one `date` rule names the days shown: there
  is no other date key. With none, the layout's period holding today is shown and no
  rule is written. Calendar layouts snap the rule to their period when the layout
  changes or the days are edited (`useCalendarDays`' `snapDates`); the table, List, Grid, Charts, Totals, timeline
  and skyfield keep the range. The table, List, Grid, Charts and Totals take at most 366 days
  (`isDatabaseLayout`): `snapDates` caps what a control writes, and the schema refuses a longer
  link. No click may write a link the schema refuses, so no control writes days without that
  cap. The timeline's
  scale is the smallest that covers the range (`fitScale`). The date facet, in the Filter
  strip, holds the picker and the arrows: the shared bar's, from `date`. `calendarEvents` and `attributes` receive the visible
  window, a day wider either side, as a `date` condition first in `filtering`.
  The date rule's `values` may instead be one word (`this-week`, `this-month`,
  `this-year`). `readDates` (presentation) turns it into days around the
  reader's local day (never the dataset's zone), so layouts, the loader, query keys and
  the API only see days; read the link's days through it. A writer that leaves the days
  alone keeps the word (presentation's `useDateRules`, `useCalendarDays`' `snapLinkDays`): strips, the event menu, views,
  and a layout that draws the same period. A calendar layout that does not draw the word
  (week draws `this-week`, month `this-month`, year `this-year`, day none) writes fixed days.
- The `filtering` search parameter holds the shared query's rules, validated
  by `filteringSchema` in `calendar-search.schemas.ts`: a value that fails shows the error
  screen, and nothing is dropped or translated. `toEventFilterInput` in `calendar-events-api.utilities.ts` sends them into the shared filter tree with `toQueryInput`, leaving out the date rule and unfinished rules. The API takes 256 filter nodes, so `refuseBrokenLink` refuses a filter of more than `FILTER_NODE_LIMIT` (233), leaving room for the days and a week's spans, and the Filter strip stops there. A month the filters empty says so apart from one with no events at all.

### Link keys

Each key is named for the strip or area it drives, read by one hook (`compact` is one of `display`'s):
`useLayoutParameters` owns `layout` and `display`, the `use*Query` hooks own the strips'
keys (`filtering`, `grouping`, `sorting`, `selecting`,
`pagination`; a view is the strips' keys set together) and
`useSkyfieldParameters` owns `skyfield.*`. `useNotificationsRow` owns `notifications`. Wherever a link names an attribute, it
uses the field's or value's key (such as `sign`, `sign-aries` or
`synodic-phase-morning-rise`), never a
database UUID. Old links are not translated. Sort, select and page are answered by
`calendarEvents`; a sort by a catalog metric stays in the web for the metric layouts
(`toMetricSort`, while `dropMetricSorts` omits it from API calls). The link's `sorting.facets` are the API's own
`{ field, order }` facets (`group` is the attribute order, an attribute key sorts by that attribute), written by the shared Sort strip
through `useQueryLink`'s `toCalendarQuery` and `toQueryString` and offered by `useCalendarCatalog`; any other spelling is a bad link.

`selecting` serves the table, the List, the Grid and the metric layouts: `attributes` holds column names
and attribute keys, `metrics` metric slugs, each in the order shown. A layout reads
only its own kind and shows its defaults when the link names none. **The metrics table alone says what
is a metric**: `isMetricName` asks the catalog the API reads from it, and nothing
guesses by the shape of a name, as attribute keys such as `sign-portion` are hyphenated
too. The duration metric is written `total-duration`, since `duration` is the
column.

The table's Select menu lists the columns, then the attributes under their roots, and its facets and the
table heads keep the link's one order. The metric layouts list unit headings whose boxes tick their metrics,
and the last metric cannot be removed.

### Notifications

The Settings menu's Notifications branch subscribes this browser to the page's query, one query a
browser ([API](../caelundas-api/AGENTS.md#notifications)). Its options are columns beside it, as
nodes from `useNotificationsRow`; there is no dialog. The link key `notifications=open` opens the
menu at that branch, in a phone's sheet too, so a warning can open the query and its options
together; closing the menu clears it, and changing it reads nothing again.

- **Ticks save at once** while the page's query is on, as every other menu's do. While it is off they
  are a choice kept until it is ticked (`useNotificationChoice`). Changes are sent one at a time, and
  the time field tells of a time only as it is left, since a browser reports each digit.
- **The subscribed query is always one press away.** While the page shows another, the branch's note
  says so and its first row goes there, as a visit Back returns from. On that query, its tick says so.
- **The estimate is a component of its own row**, so it is asked for only while that row is drawn.

- **The browser's side** is `usePushBrowser`, and `useNotifications` joins it to the API. The row
  hides where the browser or the server cannot notify, and loses its tick once the last day is over. An
  address made with an earlier server key counts as not subscribed. An iPhone or iPad takes notifications only in
  a Home Screen app, so there the branch says how to install one. `public/manifest.json` has no
  `start_url` on purpose: the app then opens the query it was installed from.
- **What is sent** is the page's link alone (`useNotificationQuery`), which the API reads with
  `readLinkFiltering` too. A word such as `this-month` counts as no days, so it never runs out.
- **The daily summary** is sent at the time entered in the browser's own time zone, which goes with it
  (`useNotificationChoice`). In another zone the branch offers to use that zone.
- **Extending** subscribes again with a later last day, counted from the last one or from today
  once it is past. The page's own link follows when it is the subscribed query.
- **`public/service-worker.js`** only shows what the API sends and opens it when pressed. It caches
  nothing and handles no `fetch`. A browser with Declarative Web Push shows the same message without it.

### Verified at each width

Checked by hand in the browser against a seeded local API, at 320 and 375 pixels
(a phone), 768 and 800 (a tablet), and 1024 and 1280 (a desktop). At each,
the toolbar's buttons sit inside the width, the page never scrolls sideways,
and the title shows whole, save a day's long title at 320, which is cut short. A facet too long for
the strip cuts its labels short instead of widening the page: a page wider than the phone places
every menu off the screen. From 768 pixels a strip's menu is a popover, and it
is never taller than the room beside its button, a phone on its side included; it scrolls instead.

| View     | Phone (375)                                    | Tablet (800) | Desktop (1280) |
| -------- | ---------------------------------------------- | ------------ | -------------- |
| Year     | Works; three columns, pills icon and count     | Works        | Works          |
| Month    | Works                                          | Works        | Works          |
| Week     | Works; the days scroll sideways, hours fixed   | Works        | Works          |
| Day      | Works; grouped columns scroll sideways         | Works        | Works          |
| Table    | Works; it is the default                       | Works        | Works          |
| List     | Works; one card across                         | Works        | Works          |
| Grid     | Not offered; a link to it opens the List       | Works        | Works          |
| Timeline | Works, tight: about three days beside the rows | Works        | Works          |

Only the Grid is withheld at a width, by presentation's query bar. One that stops working at some width is
cut by deleting it from `LAYOUT_NAMES` and the records keyed by it in
`src/components/query-bar/hooks/use-layout-parameters/layout-names.constants.ts`, which the compiler then follows to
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

- [src/components/calendar-frame/events-api.types.ts](src/components/calendar-frame/events-api.types.ts): The event, attribute, dataset and `calendarEvents` types the views share
- [src/components/calendar-frame/events-api.utilities.ts](src/components/calendar-frame/events-api.utilities.ts): the query options, `readShared`, `readCalendarEvents`, `findValuedAttributes`, and `findEventPage`
- [src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/calendar-events-api.utilities.ts](src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/calendar-events-api.utilities.ts): `toCalendarEventsInput`, `toEventFilterInput` and `shiftPreviousDays`
- [configuration/codegen.ts](configuration/codegen.ts): GraphQL Code Generator configuration
- [src/routes/index.tsx](src/routes/index.tsx): The calendar page
