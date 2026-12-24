# caelundas-cli

Generate astronomical event calendars with Swiss Ephemeris (Output: rows in the Postgres `calendar_events` table)

- **Database**: Postgres via TypeORM and `caelundas-db`'s `CaelundasDatabaseModule`, which wraps `@codebase/persistence`'s `DatabaseModule` (the `calendar_events`, `tags`, `tag_trees`, and `calendar_event_tags` tables, and the skyfield's)

```text
src/caelundas-cli.main.ts
  └─ CommandFactory.run(MainModule)
       └─ DetectEventsCommand.run()
            ├─ Input (ENV) Validation      ← InputService.parse()
            ├─ Swiss Ephemeris             ← EphemerisService (via Perfective/Progressive)
            ├─ Perfective Event Detection  ← PerfectiveService.detectByDay(), stored a day at a time
            ├─ Progressive Event Synthesis ← ProgressiveService.detect(), stored in chunks
            └─ Store Events                ← CalendarEventsService.upsert(), refreshed once at the end
```

**Project Domain Modules**:

```text
src/modules/
  input/                               # Zod environmentSchema and config parsing
  boundary-search/                     # Walks to the minute a state starts or stops holding
  perfective/                          # Exact moment event detection; child modules: aspects/, orbital-events/, observational families (eclipses/, daily-cycles/, twilights/), calendar/, and datetime/
    modules/aspects/                   # Aspect detection; child modules: major-/minor-/specialty-aspects/, composite-aspects/ (triple through stellium), aspect-edges/, aspects-utilities/
    modules/orbital-events/            # Orbital event detection; child modules: annual-solar-cycle/, ingresses/, monthly-lunar-cycle/, phases/, retrogrades/
  progressive-utilities/               # ProgressiveUtilitiesService, shared by aspects and perfective
  skyfield/                            # The skyfield command: HYG stars and d3-celestial figures
    modules/skyfield-sources/          # Downloads or reads the four source files
    modules/skyfield-rows/             # Parses them into the tables' rows
  calendar-events/                     # Upsert over the calendar_events table
    modules/detect-events/             # The detect-events command, the default way to run caelundas: the detection pipeline over the modules above
      modules/progressive/             # Duration event synthesis; child modules: one edge finder per family (eclipses-edges/, ...), which completes the spans a window cuts off
    modules/metric-expressions/        # The metric-expressions command: draws each metric's expression tree as Mermaid in a Markdown file
    modules/tag-paths/                 # TagPathsService: classifies raw tags into tag-tree paths; child modules: tag-map/ (each raw tag's nodes), tag-parents/ (a tag's other parents)
    modules/tags/                      # Resolving raw tag strings to nodes of the tag tree
  ephemeris/                           # Swiss Ephemeris access; child modules: math/, ephemeris-constants/, and the rest
  ephemeris-download/                  # Downloads the Swiss Ephemeris data files
```

**Key Domain Components**:

- **Input Validation** ([input.constants.ts](src/modules/input/input.constants.ts)): Zod schema for environment variables
- **Shared vocabulary**: bodies, signs, decans and lunar phases live in `ephemeris/` (`modules/ephemeris-constants/symbol-ephemeris.constants.ts`, `ephemeris.types.ts`), aspects in `perfective/modules/aspects/`, the phases and directions of the detectors in `perfective/`, the type-guard predicates in `EphemerisConstantsService` and `AspectsUtilitiesService`, and body classes and top speeds in `modules/ephemeris-constants/ephemeris-bodies.constants.ts`. Each symbol record is typed against a `readonly` tuple of its keys, and `EphemerisConstantsService.bodyDisplayName` names a body
- **Ephemeris Retrieval** ([ephemeris/](src/modules/ephemeris/)): Swiss Ephemeris, computed locally
- **Event Storage** ([calendar-events/](src/modules/calendar-events/)): Upserts detected events into Postgres
- **Event Detection** ([perfective/](src/modules/perfective/) and domain modules): Aspects, phases, eclipses, retrogrades
- **Progressive Synthesis** ([progressive/](src/modules/calendar-events/modules/detect-events/modules/progressive/)): Pairs start/end moments into calendar events, and with the sweep's window completes the spans it cuts off (see [boundary-search/](src/modules/boundary-search/))
- **Instant events** ([calendar/](src/modules/perfective/modules/calendar/)): `CalendarService.buildInstantEvent`, which the daily-cycle and lunar detectors use

## Event Types

- **Aspects**: Conjunctions (0°), oppositions (180°), squares (90°), trines (120°), sextiles (60°)
- **Phases**: New moon, full moon, first/last quarters
- **Retrogrades**: Apparent backward motion of planets
- **Eclipses**: Solar and lunar
- **Ingresses**: Planets entering zodiac signs, and the stay in each sign, decan, and half of a sign (`SignTransitsService` finds the true entry and exit of the stays a window cuts off, so every body always has a sign; `IngressStaysService` builds the decan and half stays)
- **Progressive coverage**: README's "Which events have a span" table lists every span, its boundaries, and whether the run completes it at the window edges. A span is completed by finding the boundary the window cut off with `BoundarySearchService` (aspects: `AspectEdgesService`, and compound aspects by replaying those boundaries in `AspectsService`, with the conjunctions `AspectEdgesService.findJoins` finds of a body that joins a stellium outside the window; retrograde and direct periods: `RetrogradesService`; stays: `SignTransitsService`). Every other family has a `<family>-edges` child module of `progressive/` (in `progressive/modules/`) whose service implements `EdgeEventsFinder` (a cheap state test per probe, plus the family's own detector at the change, through `BoundarySearchService.findEdgeEvents`): `MonthlyLunarCycleEdgesService` (phases and apsides), `AnnualSolarCycleEdgesService` (points of the year, seasons, solar apsides), `TwilightsEdgesService`, `DailyCyclesEdgesService` (moonrise and moonset, completing the Moon Up and Moon Down spans), `PhasesEdgesService` (Mercury and Venus rise, set, greatest elongation), and `EclipsesEdgesService`. `ProgressiveService` collects them through `EDGE_EVENTS_FINDERS_TOKEN` and hands each family's pairing the sweep's events plus the edge events, so a new family registers its finder in `ProgressiveModule`. A new span family wants a row in that table, a tag-map entry with note, icon, and rank, and an edge rule or a stated reason it has none
- **Stored instants**: every perfective instant is stored, each tagged as what it is; nothing is dropped or deleted. An instant a span of its family starts or ends on (`SPAN_BOUNDARY_RULES` in `progressive.constants.ts`: forming and dissolving, moon phases, apsides, rise, set and elongation, eclipse beginning and ending, ingresses, the points of the year, twilight boundaries), and every station (`SPAN_ONLY_INSTANT_TAGS`), is also tagged `temporality_perfective_boundary` (`BOUNDARY_TAG`) by `ProgressiveService.tagSpanBoundaries` once the spans exist; the command stores those copies again, so a re-run backfills the tag. The built-in views exclude the tag (API `views.constants.ts`, web `view-strip.constants.ts`), and All Events does not. A station is filed under `planetary_direction_station`, as `Retrograde` or `Prograde`. The run writes as it goes: each local day's perfective events as the day is detected (`PerfectiveService.detectByDay`), then the progressive events in chunks of `PROGRESSIVE_CHUNK_SIZE`, then the boundary copies, then refreshes the tag trees once (`CalendarEventsService.refreshTagTrees`), so a failure keeps what was written and a re-run updates rows in place.
- **Cycles**: Solstices, equinoxes, moonrise/moonset (and the Moon Up and Moon Down spans), sunrise/sunset, twilights, the pre- and post- intervals between the sixteen points of the Sun's year, and the Moon's advancing and retreating between apsides

## Domain Knowledge

Astronomical concepts, event detection, and storage:

- Swiss Ephemeris computes positions locally from JPL DE431 data files; there are no network calls or rate limits
- Aspects, retrogrades, and phases are detected in two passes: perfective (the exact moment) and progressive (the span around it)
- Detected events are stored in the `calendar_events` table, keyed by name, start, latitude, and longitude, so a re-run updates rows in place and a second location adds its own
- The CLI's only output is the database: it writes no `.ics` or JSON files, and needs no writable directory

1. **Implement the root command** — add logic to `detect-events.command.ts` `run()`, or delegate to injected services.
2. **Add domain command modules** — create `src/modules/<domain>/` with a NestJS module, command, service, types, and constants.
3. **Register in root module** — import the new module in `caelundas-cli.module.ts`.
4. **Validate env vars** — extend `environmentSchema` in `caelundas-cli.constants.ts` with all required environment variables.

### Environment Variables

All optional:

- `START_DATE`, `END_DATE`: YYYY-MM-DD (defaults to a month either side of today)
- `LATITUDE`, `LONGITUDE`: Decimal degrees (defaults to Philadelphia); the timezone is derived from them

Nothing selects event types: a run detects every family.

Full schema: [src/modules/input/input.constants.ts](src/modules/input/input.constants.ts)

### Database

Postgres: the `caelundas` schema of `caelundas_development`, as `caelundas_username`, read through `CAELUNDAS_POSTGRES_*` only (`postgresEnvironmentSchema` from `@codebase/persistence`, in `caelundas-cli.constants.ts`; `.env.default` lists the local values). The unprefixed `POSTGRES_*` admin login is never read. Entities, the one migration, the read model and `CaelundasDatabaseModule` belong to the `caelundas-db` library, which this project imports and has none of its own. The module never migrates on start: run `nx run caelundas-db:migration:run` first. Tables are named by the shared plural snake-case strategy, and the base tables are:

- `calendar_events` (entity `CalendarEvent`): Detected calendar events, extending `PostgresqlUpdatableEntity`. Columns: `name`, `note`, `start`/`end` (`timestamptz`), `latitude` / `longitude` (`numeric(9, 6)`, strings from the driver), and `timezone`, the observer's IANA zone, which `InputService` derives from the coordinates. Unique on `(name, start, end, latitude, longitude)`. Ids are `uuidv7()` values the database assigns; never derive one in the CLI
- `tags` (entity `Tag`): A directed acyclic graph with many roots: a `name`, a `slug` (the name lowercased, runs of non-alphanumerics as one `-`, from `tagSlug` in `tags/tags.utilities.ts`; `TagsService` throws when two siblings would slug alike), an optional `note` and `icon` (a lucide slug) and a `rank` among its siblings, which a tag under several parents keeps once. Its `key` (`tagKey`) is the slugs along its shortest path joined by `_`, the column a cluster merge matches tags on. A tag has no parent column: its parents are rows of `tag_edges`, and the database refuses a cycle and two siblings, or two roots, of one name or slug. A full path is derived by walking the edges; a tag with several parents has a path for each, and its depth is never a column
- `tag_edges` (the generated `TagEdge`, from `@Graph` on `Tag`): `source_node` the parent and `target_node` the child, cascading. Save a `Tag` with its repository, then insert its edges through `manager.getRepository("TagEdge")`, as `TagsService` does
- `tag_trees`: a materialized view of every `(ancestor_id, descendant_id)` pair over all paths, each tag with itself included. Nothing writes it: `CaelundasDatabaseService.refreshViews` refreshes it first, so read it only after a refresh in the same transaction
- `calendar_event_tags` (entity `CalendarEventTag`): The event-tag links, keyed on `(calendar_event_id, tag_id)`, both uuids, cascading from both sides, with the index `calendar_event_tags_tag_id_calendar_event_id` leading with the tag
- `stars`, `constellations`, `constellation_edges`, `constellation_boundaries`: the skyfield the API reads, keyed by Hipparcos number, IAU designation, the constellation with its two stars, and a border's two constellations with its sequence; the command writes them

Detectors build `DetectedCalendarEvent` (`summary`, `description`, `start`, `end`, `tags`), and `CalendarEventsService` maps it to the table's `name` and `note` on the way in. The entity's shape differences from the table are settled in the entity, not at the call sites:

- **Times**: `start` and `end` are `Moment`s, through the column transformer `createMomentTransformer` builds in `caelundas-db`, which writes the instant and reads it back in UTC. A transformer, not a `Date` property, because every detector does moment arithmetic, and retyping would move a conversion into each of them. `CalendarEventsService.openEdges` stores a span's [open edges](../caelundas-db/AGENTS.md#open-edges) as infinities; detectors only see `Moment`s.
- **Coordinates**: `latitude`/`longitude` stay strings, which only `CalendarEventsService` writes. The in-memory `geography`, `url`, `priority`, `color` and `location` fields are gone: no detector set them, and no column stores them.

An `insert().into(Entity, columns).valuesFromSelect(select)` writes its columns in the entity's declared order, not the order of `columns`, so list the select's columns in that order; a mismatch fails at run time with a type error. A column rename must also reach the raw SQL in tests and helpers, which no typecheck covers.

A detected event, which has no id, audit columns, coordinates, or timezone yet, is `DetectedCalendarEvent` in `calendar-events.types.ts`, with its raw `tags: string[]`.

Tags go from raw strings to tree nodes in one place: `TagPathsService.classifyEvent` in `calendar-events/modules/tag-paths/` turns an event's raw tags into the root-to-node paths it is classified under, and `TagsService.resolve` inserts any missing node and edge. `TagMapService` (`calendar-events/modules/tag-paths/modules/tag-map/`) builds the maps it reads: `sharedTagMap` for raw tags that mean the same everywhere (bodies, signs, decans), and `contextTagMaps` keyed by the raw tag that marks a kind of event (`Simple Aspect`, `Ingress`, `Venusian`), so `Inferior Conjunction` is a synodic phase under `Venusian` and `Mercurian` but means nothing under `Martian`. The lookup tables behind the implied tags (element, body class, aspect nature, dignity, synodic stage) live in `calendar-events/modules/tag-paths/tag-dimensions.constants.ts`. Ingress kind, eclipse kind, dignity and temporality need several raw tags or the event's times, so `classifyEvent` derives them. An ingress or stay is filed under `sign_transit`, a structural parent of three kinds: `Full` for the whole sign (`sign_transit_full`, ranked first), otherwise only its decan (`sign_transit_decan_second-decan`) or its half (`sign_transit_half_first-half`, mapped from `Before Peak`), so a filter for whole-sign stays picks `Full` alone and one for `Transit` takes all three. A span of a retrograde or direct period carries `Retrogrades` or `Directs`, which map to `planetary_direction_retrograde` and `Prograde`. A raw tag no map knows falls back to a root of its own, and `Astronomy` and `Astrology` classify nothing. The roots in `TAG_ROOT` follow this project's module families and stay near ten, since the web's filter, group and sort menus open on them; a tag may have several parents, named by `TagParentsService.otherParents` (`calendar-events/modules/tag-paths/modules/tag-parents/`, keyed by the tag's own path and listing the other parents' paths, built from the same dimension tables the maps use so it cannot drift), and `TagsService.resolve` then gives the one node an edge from each, creating a missing parent from its own path and adding a missing edge on a rerun, never a second one. A group lists the members that carry its dimension, and events already carry both, so a group only counts them through its descendants, once however many paths lead to one: a planet sits under `body_planet_inner_personal`, Social or Outer, under Planet itself (the Sun and Moon stay under Luminary) and under `body_planet_polarity_benefic` or Malefic (`Polarity` is a header like the one under `Sign`, the two told apart by their paths), a sign under Sign and under its Element, Modality and Polarity, a simple aspect or compound pattern under its Nature and Harmonic, and a point of the solar year under its Season. Groups whose values only coincide with another dimension (Dignity, a planet's phase marker) are left unlisted. The root of the signs is named `Sign` and holds the twelve signs under `Zodiac` (`sign_zodiac_aries`) beside the other headers (`sign_zodiac_element`), and `Transit` (holding `Decan` and `Half`) is ranked before `Zodiac`. The root of the Sun's year is `Yearly`, holding `Quarters` (the solstices and equinoxes), `Eighths`, `Hexadecan`, `Interval`, `Helios` (the apsides and their spans) and `Season`; the Moon's root is `Lunar`, holding `Phase` and `Apsides`; and the days' cycles are `daily_solar` and `daily_lunar`; `Daylight` and `Night` sit under `Solar`, not `Twilight`, and the twilights' morning and evening tags are not emitted. A span carries one unit tag directly under `temporality_progressive` (`temporality_progressive_hours`), the largest unit of `DURATION_UNITS` it reaches (a span with an open edge has no length, so it carries `temporality_progressive` itself), derived in `classifyEvent`, so every event family gets it, and the stored events were linked by the same function. A synodic phase sits beneath its shared stage directly under `planetary_synodic` (`planetary_synodic_closing_evening-closing`, `planetary_synodic_conjunction_inferior-conjunction`), or would be the stage itself if named alike (Mars's is `planetary_synodic_opposition_solar-opposition`), alongside its cycle marker (`planetary_synodic_venusian`, `Mercurian`, or `Martian`); a compound pattern's focal body is `aspect_compound_focal-body_venus-focal`. An event carries the node once and is under every parent through the closure, so an existing event picks up a new parent without being ingested again. A node's `rank` is its place among its own path's siblings. A node's four menu flags (`is_filterable`, `is_groupable`, `is_sortable`, `is_selectable`, all on unless the path is named) come from `TAG_MENU_EXCLUSIONS` in `calendar-events/modules/tags/modules/tag-metadata/tag-metadata.constants.ts`, keyed by its path like `TAG_METADATA`; `TagsService.resolve` writes them when it creates the node and updates a stored node whose flags differ, so a rerun brings them current (a tag under several parents takes those of its own path, never of an extra parent's). Every tag is groupable, leaves included (the web groups by the tags themselves, `Full` and each body among them); a tag an event carries (a sign, an aspect, a phase) is filterable but not sortable; a structural tag no event carries (Zodiac, Major, the element and modality headers, the roots) is groupable and sortable, and Filter leaves it out unless a view filters by it or the user should (`FILTERED_STRUCTURAL_TAGS`, which includes `temporality_progressive`, so spans can be kept and instants dropped); Dignity's values are grouped and sorted, never filtered, and Sort and Select leave out Benefic and Malefic, which sit under `body_planet_polarity`. A node's `note` and `icon` come from `TAG_METADATA` in `calendar-events/modules/tags/modules/tag-metadata/tag-metadata.constants.ts`, keyed by its path, and are written when `TagsService` first creates the node, with its `rank` from `TAG_CHILD_RANKS` in `calendar-events/modules/tag-paths/tag-rank.constants.ts`. An event links only to the deepest node of each branch and carries the nodes above it through the closure table. A new detector tag should get a map entry, not a new root.

Run the migration with `nx run caelundas-db:migration:run` (`migration:generate` makes the next one). `CalendarEventsService.upsert` runs in one transaction and takes the observer's coordinates and timezone. It writes rows in batches sized by their columns under Postgres's 65,535-parameter limit (`POSTGRES_MAXIMUM_PARAMETERS`, in `caelundas-cli.constants.ts`), uses `INSERT … ON CONFLICT (name, start, end, latitude, longitude) DO UPDATE … RETURNING`, so a re-run updates a row instead of duplicating it and the returned ids need no second read, and replaces each written event's `calendar_event_tags` rows with links to the nodes `classifyEvent` classifies it under. The database assigns `id`, `created_at` and `updated_at`. `TagsService.resolve` takes no lock: two runs inserting the same missing tag at once make the second fail on the unique name, and running it again succeeds.

**Tag trees**: `CalendarEventsService.upsert` ends in `refreshTagTrees` unless `options.refreshTagTrees` is false (the command's chunked writes, which call `CalendarEventsService.refreshTagTrees` once at the end). It runs `CaelundasDatabaseService.refreshViews`, which refreshes the `tag_trees` materialized view of `caelundas-db` concurrently. The metrics facts, their filters and the tag sets view were dropped in `caelundas-db`'s `1798200000000`, so nothing else is rebuilt here.

Inspect: `psql` with the `CAELUNDAS_POSTGRES_*` values, then `set search_path to caelundas`.

**Skyfield tables**: the first migration creates `stars` (keyed by `hipparcos_number`), `constellations` (keyed by IAU designation, with an `is_zodiac` flag) and `constellation_edges` (a figure's segment between two stars, `source_node` and `target_node` by Hipparcos number, generated by `@Graph` on `Constellation`, cascading on delete). The `skyfield` command (`nx run caelundas-cli:start:skyfield`) downloads its four sources through `SkyfieldSourcesService`, from the commit-pinned `SKYFIELD_SOURCE_URLS` unless `--stars`, `--constellations`, `--lines` or `--borders` names another path or URL, and rewrites all four tables in one transaction: it deletes `constellation_boundaries` before `constellations`, then the stars are bulk inserted, batched by columns under the parameter limit, each constellation is saved with its `edges`, so the command never names the edge entity, and the borders are inserted last, after the constellations they join. Keep the attribution with the data: HYG v4.1 is CC BY-SA 4.0 (David Nash and the HYG contributors), so the stored catalog is a derived work under it; d3-celestial is BSD-3-Clause (Olaf Frohn) and its figures follow the IAU's charts rather than any GPL-licensed sky culture. `CAELUNDAS_DATABASE_MIGRATIONS`, from `caelundas-db`, lists the migration the tests' Testcontainers Postgres runs.

**Read model**: a tag's depth, root and path are read from `tags` and `tag_trees` (there are no derived tag tables). `CalendarEventsService.upsert` follows its transaction with `CaelundasDatabaseService.refreshViews` from `caelundas-db`, so a run leaves `tag_trees` current; a failed refresh keeps the committed events, and a later run's refresh repairs `tag_trees`. The analytical copies follow through pg_cron, or `nx run caelundas-db:ingest` from a shell.

**Tests**: integration and end-to-end suites start a Testcontainers Postgres through `startCaelundasDatabase` in `testing/support/database.ts`, which runs the real migration and connects through `CaelundasDatabaseModule` from `CAELUNDAS_POSTGRES_*`. Docker must be running.

## Kubernetes Deployment

Ingestion runs as a **Kubernetes Job**, one range per run, writing events to Postgres and nothing else (no volume is mounted). See
[infrastructure/AGENTS.md](../../../infrastructure/AGENTS.md) for the chart and the cluster.

[infrastructure/helm-values.yaml](infrastructure/helm-values.yaml) layers over the `kubernetes-job` chart's `values/base.yaml` for the ingestion Job: `batch-low` priority, `args: [main.js, caelundas]` (the image runs `node`), the Postgres environment, whose database is the `database` value (`caelundas_staging`), and `envFileMountPath: /app/configuration/.env`, the file the CLI's `ConfigModule` reads relative to its working directory.

**Start a run**: Actions, then **caelundas-cli**, then **Run workflow**. The `ingestion` input picks the command and the database it writes to, `caelundas into caelundas_staging` by default, which the workflow passes to the chart as `args` and `database`. The `environment` input is the CLI's dotenv text, pre-filled with the Environment section of `projects/caelundas/caelundas-cli/configuration/.env.default` (`LATITUDE`, `LONGITUDE`, `START_DATE`, `END_DATE`; a test keeps the two equal). The workflow parses nothing: it writes the input to a file through `env:` and runs `helm install caelundas-cli-<run_id>-<run_attempt>` into the `caelundas` namespace with `--set-file envFile=<file>`, so the chart mounts the text as `/app/configuration/.env` and the CLI's own Zod schema validates every line (a bad line fails the Job's pod with the schema's message in its logs, not the workflow). A new CLI option needs no workflow change. While the image tag in `infrastructure/helm-values.yaml` is empty (no release yet), `helm install` fails with the chart's `image.tag is required (no release of ghcr.io/organizzolini/caelundas-cli yet)`. It authenticates with the `KUBECONFIG` repository secret through `azure/k8s-set-context`, waits for the Job only when it runs `skyfield`, and appends the chart's `NOTES.txt` to the run summary. For calendar events a green run means the Job was created, not that the ingestion finished: follow it with the commands below. The Actions form's string box is a single line, so send multi-line text from the CLI: `gh workflow run caelundas-cli.yml -f environment="$(cat my.env)"`. The Postgres settings and password come from the chart and the `caelundas-postgres` Secret, never from the input, and the ConfigMap holds no secret. One run is one Job, one range: split a long range into several runs (a year takes about 45 minutes).

**Follow it**: the run summary prints these with the release name filled in.

```bash
kubectl get jobs -n caelundas
kubectl get pods -n caelundas -l job-name=<release-name>
kubectl logs -n caelundas -l job-name=<release-name> --prefix --tail=50
```

**Clean up**: Argo CD never tracks the release, so it neither prunes nor reports it. The Job's `ttlSecondsAfterFinished` (86400) removes it a day after it finishes; `helm uninstall <release-name> -n caelundas` tidies the release record.

**Duration**: one year takes about 45 minutes on 1 CPU at about 800 MiB peak (limit 1.5 GiB), and a failed pod retries up to three more times (`backoffLimit: 3`); the CLI upserts, so a retry repeats no row. The Job requests 1 GiB, so a second ingestion beside the first does not fit on the one 8 GB node (`g6-standard-4`, see the root's `node_type`): the pool is capped there, so its pod stays Pending until the first finishes. Run one ingestion at a time, and not during a release, whose new pods need the same room.

**Load the sky data**: the `stars`, `constellations`, `constellation_edges` and `constellation_boundaries` tables come from the CLI's `skyfield` command, so run it after a migration adds a sky table. Choose `skyfield into caelundas_staging` or `skyfield into caelundas_production` as the workflow's `ingestion`, or run `gh workflow run caelundas-cli.yml -f ingestion="skyfield into caelundas_production"`. The Job downloads its four source files into memory from pinned commits on `raw.githubusercontent.com`, applies any pending migration, and replaces the four tables in one transaction, leaving calendar events alone, so it is safe to run again. The production run goes straight to production because the sky is the same in every database, so no staging sync is needed. Either run waits for the Job and fails when it does not complete within eight minutes. The production run then restarts `caelundas-api`, which reads the sky only as it starts.

## Docker Workflow

```bash
IMAGE_TAG=local nx run caelundas-cli:docker:build   # linux/amd64, from the workspace root
nx run caelundas-cli:docker:push                  # tags it with package.json version, skips a tag the registry has
```

[infrastructure/docker/application/cli.Dockerfile](../../../infrastructure/docker/application/cli.Dockerfile)
builds `ghcr.io/organizzolini/caelundas-cli`, through this project's own [docker-compose.yml](infrastructure/docker-compose.yml). The image is
the ingestion Job (the same command as `nx run caelundas-cli:start`: `node main.js caelundas`, the Job's `args`). It runs as UID
10001, bakes the Swiss Ephemeris files in at build time, and compiles `sweph`
natively. It runs plain JavaScript that `nx run caelundas-cli:bundle`
([configuration/rolldown.config.ts](configuration/rolldown.config.ts)) writes: one
file per module at its source path, so the migrations stay files the database
module's glob finds. Keep `--platform linux/amd64`.

## Performance

**Execution times** (1-year range, all event types):

- About 45 minutes on one CPU in the container image, peaking near 0.8 GiB (see the README's Image section), plus a quick upsert and read back

**Optimization strategies**:

- Temporal margins: Fetch beyond date boundaries to catch edge events
- Lazy evaluation: Minute-resolution only for detected event windows
- Detector families: `PerfectiveService.detect` and `ProgressiveService.detect` both take `options.families`, and a sweep of some families computes only the bodies and features `familyEphemerisNeeds` (`perfective.constants.ts`) names for them, so a new detector adds its inputs to that table. A test harness passes its families to both passes, or the second one does everything.
- Per-minute loops: key an ephemeris with `toEphemerisTimestamp` (`ephemeris-time.service.ts`), never a moment's `toISOString()`, which clones and validates the moment on every call; a sweep makes millions of them, and `EphemerisService` remembers the keys of a few hundred minutes

**Project-Specific Gotchas**:

- Docker platform mismatch (exec format error)
- K8s Job not starting (image pull)

**Project Files**:

- `detect-events.command.ts` includes pipeline orchestration
- `input.constants.ts` includes Zod validation
- `ephemeris.service.ts` includes NASA API client
- `calendar.service.ts` builds instant events
- `infrastructure/helm-values.yaml` holds this project's Helm values over the shared `kubernetes-job` chart
- `infrastructure/docker-compose.yml` configures the container build
