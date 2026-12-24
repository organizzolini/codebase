# 🔭 Caelundas

**Turn the sky into a calendar.**

Caelundas computes planetary positions minute by minute over a date range,
detects the astronomical events in them — aspects, phases, eclipses,
retrogrades, ingresses, solstices, twilights — and stores them in Postgres,
where the API and web app read them.

## Quick Start

```bash
# 1. Download the Swiss Ephemeris data files (one-time, 16 files, about 10 MB)
nx run caelundas-cli:download-ephemeris

# 2. Configure your observer location, date range and database
cp projects/caelundas/caelundas-cli/.env.default projects/caelundas/caelundas-cli/.env

# 3. Start the local Postgres (docker compose); the CLI migrates it when it starts
nx run caelundas-db:migration:run   # optional: the same, by hand

# 4. Detect the events and store them
nx run caelundas-cli:start

# 5. Ingest the stars, constellation figures and borders the web calendar's
#    skyfield draws, downloading them (see "Skyfield" below)
nx run caelundas-cli:start:skyfield
```

The result lands in the `calendar_events` table. The CLI writes nothing to disk
besides the downloaded ephemeris files.

## Configuration

All input comes from environment variables, validated on startup.

```bash
LATITUDE="39.949309"          # Observer latitude, -90 to 90
LONGITUDE="-75.17169"         # Observer longitude, -180 to 180
START_DATE="2026-07-01"       # YYYY-MM-DD
END_DATE="2026-07-31"         # YYYY-MM-DD
```

Every field is optional. Location defaults to Philadelphia, and the date range
to a two-month window centered on today.

The database is the `caelundas` schema of `caelundas_development`, read through
`CAELUNDAS_POSTGRES_*` only (database, host, password, port, schema and
username, each defaulting to the local Docker Postgres, as `.env.default`
lists). The unprefixed `POSTGRES_*` admin login is never read.

The **timezone is derived from your coordinates** rather than configured
separately — a calendar whose location and timezone could disagree is a
calendar with silently wrong sunrise times. Supported dates run from
`1900-01-01` to `2100-12-31`, the span of the ephemeris data.

## Ephemeris

Positions come from the [Swiss Ephemeris](https://www.astro.com/swisseph/)
(`sweph`), computed locally from JPL DE431 data files — no network calls, no
API keys, no rate limits. The data files are not committed; download them once
with `nx run caelundas-cli:download-ephemeris` into `data/ephemeris/`. Without
them the library quietly falls back to a less precise built-in ephemeris, so a
run stops before it starts if any file is missing, and any calculation the
files did not answer is refused, with an error that names that command. Three
files come from the Swiss Ephemeris repository; the thirteen long-range files
for the minor planets come from the host in
`ASTEROID_EPHEMERIS_BASE_URL`.

## Events

Detection runs in two passes.

**Perfective** — the moment something is exact. Ephemerides are computed
day by day and scanned at minute resolution for the instant an aspect
perfects, a planet stations, or a body crosses a sign boundary.
A body's position is computed when a detector first reads it. A pair is
checked for simple aspects, and a body for ingresses, only at the minutes it
could reach a boundary moving at its top speed (`maximumSpeedByBody`), so
checking less never changes an event. A bound that is too low would lose
events: measure one over the whole supported range before adding it.

**Progressive** — the span around it. The same domain services turn those exact
moments into the periods a reader actually wants on a calendar: the days an
aspect is in orb, the weeks a planet is retrograde.

| Family              | Events                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Aspects             | Major (conjunct, opposite, sextile, square, trine), minor, and harmonic aspects among 89 bodies: 29 physical (the Sun, Moon, planets, and 19 minor planets) and 60 points (Lilith, the lunar nodes and apsides, the Earth's apsides, each planet's orbital points, and 12 deep-sky points), in 1,063 tracked pairs; exact moments, and the span from forming to dissolving, through both edges of the window            |
| Declination aspects | Parallels (equal declinations) and contraparallels (equal and opposite) between the 29 physical bodies, 1° orb: exact moments, and the span from forming to dissolving, through both edges of the window                                                                                                                                                                                                                |
| Compound aspects    | Triple (grand trine, hammer, T-square, yod), quadruple (boomerang, butterfly, cradle, grand cross, hourglass, kite, mystic rectangle), pentagram, hexagram, and stelliums of three or more of the 32 compound bodies (the physical bodies, Lilith, the north lunar node, and the lunar apogee), each beginning when the last of its aspects forms and ending when the first dissolves, through both edges of the window |
| Monthly lunar cycle | The eight Moon phases, each as the span until the next                                                                                                                                                                                                                                                                                                                                                                  |
| Planetary phases    | Mercury, Venus, and Mars: rise and set, their conjunctions with the Sun, for Mercury and Venus the greatest elongation and brightest, and for Mars its opposition, with each apparition split into a widening half and a closing half (the brightest instants are the ones stored)                                                                                                                                      |
| Eclipses            | Solar and lunar: the span from begin to end, and the maximum                                                                                                                                                                                                                                                                                                                                                            |
| Retrogrades         | The retrograde and direct periods between the stations, through both edges of the window                                                                                                                                                                                                                                                                                                                                |
| Ingresses           | Each body's stay in a sign, in a decan, and in a half of a sign, through both edges of the window                                                                                                                                                                                                                                                                                                                       |
| Annual solar cycle  | The four seasons, the eight Wheel spans, the halves of the year by light, the sixteen pre- and post- intervals between the points of the year (solstices, equinoxes, cross-quarter days, hexadecans), and the Sun's advancing and retreating between perihelion and aphelion                                                                                                                                            |
| Lunar apsides       | The Moon's advancing and retreating between apogee and perigee, where its radial speed changes sign                                                                                                                                                                                                                                                                                                                     |
| Daily cycles        | Sunrise, sunset, solar zenith and nadir, lunar zenith and nadir, and the span the Moon is up                                                                                                                                                                                                                                                                                                                            |
| Twilights           | The Daylight, twilight, and Night spans, between civil, nautical, and astronomical dawn and dusk                                                                                                                                                                                                                                                                                                                        |

### Which events have a span

A perfective event is an instant: a boundary that starts or ends something, or
a point inside it. A progressive event is the span between a start boundary and
an end boundary. It classifies as `temporality_progressive`, and an instant as
`temporality_perfective`. A progressive event is filed under one unit tag directly beneath `Progressive`, the
largest unit its length reaches (see `DURATION_UNITS` in `tag-dimensions.constants.ts` in `calendar-events/modules/tag-paths/`):
`Minutes` from 1 minute (a shorter span too), `Hours` from 60 minutes, `Days` from 24 hours,
`Weeks` from 7 days, `Months` from 30 days, `Years` from 365 days,
`Decades` from 3,650 days and `Centuries` from 36,500 days; an instant carries none.

| Span                                             | From                                    | To                                 | Window edges |
| ------------------------------------------------ | --------------------------------------- | ---------------------------------- | ------------ |
| Simple aspect in orb                             | Forming                                 | Dissolving                         | Completed    |
| Parallel or contraparallel in orb                | Forming                                 | Dissolving                         | Completed    |
| Compound aspect (triple through stellium)        | Latest forming of its aspects           | Earliest dissolving of its aspects | Completed    |
| Moon phase                                       | A phase                                 | The next phase                     | Completed    |
| Lunar advancing and retreating                   | Apogee or perigee                       | The other                          | Completed    |
| Mercury and Venus morning and evening visibility | Morning or evening rise                 | The matching set                   | Completed    |
| Mercury and Venus widening                       | Rise                                    | Greatest elongation                | Completed    |
| Mercury and Venus closing                        | Greatest elongation                     | Set                                | Completed    |
| Mars widening                                    | Morning rise                            | Opposition                         | Completed    |
| Mars closing                                     | Opposition                              | Evening set                        | Completed    |
| Eclipse, in each frame                           | Begins                                  | Ends                               | Completed    |
| Retrograde period                                | Retrograde station                      | Direct station                     | Completed    |
| Direct period                                    | Direct station                          | Retrograde station                 | Completed    |
| Stay in a sign                                   | A sign ingress                          | The next sign ingress              | Completed    |
| Stay in a decan                                  | A sign or decan ingress                 | The next one                       | Completed    |
| Stay on one side of a sign's peak                | A sign or peak ingress                  | The next one                       | Completed    |
| Season                                           | An equinox or solstice                  | The next one                       | Completed    |
| Pre- and post- interval of the year              | A named point or the hexadecan after it | The next point                     | Completed    |
| Wheel of the year, such as Beltane to Litha      | A named point of the year               | The next named point               | Completed    |
| Brightening and darkening half of the year       | A solstice                              | The other                          | Completed    |
| Brighter and darker half of the year             | An equinox                              | The other                          | Completed    |
| Solar advancing and retreating                   | Aphelion or perihelion                  | The other                          | Completed    |
| Twilight, Daylight, and Night                    | Dawn or dusk                            | The next boundary                  | Completed    |
| Moon up                                          | Moonrise                                | Moonset                            | Completed    |
| Moon down                                        | Moonset                                 | Moonrise                           | Completed    |

#### Which instants are stored

Every instant is stored. An instant a span of its family starts or ends on is
tagged `temporality_perfective_boundary`, as is every station: forming and
dissolving, the moon phases, rise and set, the ingresses, eclipse beginning and
ending, the points of the year, the twilight boundaries and the stations. The
spans show those periods, so the built-in views leave the tag out, and All Events
keeps every instant. Exact aspects, eclipse maxima, sunrise and sunset, and the
other instants no span replaces stay visible. A station is filed under
`planetary_direction_station` as `Retrograde` or `Prograde`, beside the
`Boundary` tag.

The run writes as it goes: each local day's perfective events are stored as the
day is detected, then the progressive events in chunks of 100. The boundary
moments are then stored again with the tag, and the read model is refreshed once
at the end. A run that fails part way keeps what it wrote, and a re-run updates
those rows in place, so a re-run is also how existing rows gain the tag. Nothing is
deleted.

Mars has no greatest elongation, because it reaches 180° from the Sun. Its
apparition runs from its rise in the morning sky, widening from the Sun to
opposition, then closing on it in the evening sky to its set. Opposition is the
minute its longitude gap from the Sun falls through 180°. Mars's rise and set
never pair with each other, since it reaches opposition before it can set into
the Sun's glare, so each half pairs with opposition.

#### Window edges

A run detects only the boundaries inside its window, so a span that began
before the window or ends after it has one boundary missing, and pairing would
drop it. Every row of the table above says Completed: the run finds the missing
boundary and builds the span with its true start or end, even when that lies
outside the window, so two windows that see the same span store the same row.
Each search walks the ephemeris away from the edge a probe at a time, while a
cheap test of the state at each probe holds (the Moon's phase, the Sun's band
of twilight, how far a planet is from the Sun), then bisects the probe step
that held the change down to the minute. It then runs the same detector the
sweep uses on the minutes around that change, so both name the same minute:

- **Aspects**: a quarter-day probe, or a day when both bodies are slow
  (Chiron, Jupiter through Pluto, the outer minor planets, the lunar nodes,
  the outer planets' orbital points, the Earth's apsides, the deep-sky points). It finds the last
  minute the pair is in orb, then asks the aspect detectors for the forming or
  dissolving event they would have given there. An aspect in orb through the
  whole window, such as a slow sextile, gets both: a span from its true
  forming to its true dissolving, however far outside the window they lie.
- **Declination aspects**: an hour-long probe, leaping by the pair's top
  speeds, for a pair in orb at either edge to leave it.
- **Compound aspects**: the window's simple aspects, with the edges just found,
  are replayed in order, and the compound detectors run at each change outside
  the window. A compound therefore begins at the
  latest forming of its aspects and ends at the earliest dissolving, and the
  sweep no longer stamps one already in orb with the window's start.
  A stellium also stops while another body joins it, and that body's
  conjunctions can lie wholly outside the window, so a second search walks from
  the window's edge to the nearest minute a body was conjunct with every member,
  and the replay runs again with that body's conjunctions.
- **Retrograde and direct periods**: a day-long probe for the direction to
  change, then a minute-by-minute scan with the station detection. The search
  gives up after 1,100 days. Lilith, the mean apogee, never stations and is not
  among the bodies that retrograde.
- **Stays in a sign, a decan, and on a side of the peak**, **seasons**, the
  **pre- and post- intervals**, the **Wheel** spans and the **halves of the
  year**: a day-long probe for the slice of the zodiac or of the Sun's
  longitude (30°, 10°, 15°, 90°, 22.5°, 45°, 180°) to change. A span the edge
  points pair up wholly outside the window is left out.
- **Moon phases and lunar apsides**: a six-hour probe for the octant of the
  Moon's elongation, or the sign of its radial speed, to change.
- **Solar apsides**: a day-long probe for the sign of the Sun's radial speed.
- **Twilights, daylight, and night**: a ten-minute probe for the Sun's band
  (below -18°, -18° to -12°, -12° to -6°, above -6°) to change.
- **Moon up and Moon down**: a half-hour probe for the Moon's upper limb to
  clear the horizon or not; the moonrise or moonset it finds completes either.
- **Mercury and Venus**: a twelve-hour probe for the planet to leave or enter
  6° of the Sun, on either side; and for the greatest elongation, the search
  narrows by thirds to where its separation from the Sun peaks between the
  apparition's rise and set.
- **Mars**: the same probe, which also changes at opposition, where the planet
  passes from west of the Sun to east of it; the rise, opposition and set are
  all found by it.
- **Eclipses**: when an eclipse is underway at an edge, the eight hours around
  it are detected again, minute by minute, so its beginning and ending carry
  the type and the minute a window around the whole eclipse would have given.

The searches add about three seconds to a run, whatever its length.

#### Limits

The ephemeris data runs from 1900-01-01 to 2100-12-31. A span whose true
boundary lies past one of those limits is stored with an
[open edge](../caelundas-db/AGENTS.md#open-edges) there. The rule holds for every
family in the table above, whichever window met the span, so two windows that
meet the same span store one row.

An edge is open when it lies at or past a limit's minute (`1900-01-01T00:00Z`,
`2100-12-31T23:59Z`), which `CalendarEventsService.openEdges` decides as it
stores the event. An instant pulled to a limit keeps the limit's minute.

The detectors still work with the limit's minute. The boundary
search clips to it in one place: where a state of the sky still holds at a limit it
walks on, up to 800 days past it, to name the boundary event, then pulls that
event back to the limit. Aspects, whose orbs can outlast any walk, clip with
the detectors as if the aspect changed at the limit, and the stays and the
retrograde and direct periods, whose kind the state gives, use the limit's
minute directly. A window that reaches past a limit, as one in a timezone ahead
of UTC can, detects to its own edge, which is stored open like the limit.

## Conventions

Where astronomy and astrology each have more than one accepted definition,
caelundas picks one. These are the choices, so you can reconcile a caelundas
calendar with another source.

### Moon phases

Every Moon phase is timed by the Moon's apparent geocentric ecliptic longitude
minus the Sun's, E, normalized to [0°, 360°). Positions are Swiss Ephemeris
apparent geocentric values. Illumination is not used:

| Phase           | E    |
| --------------- | ---- |
| New Moon        | 0°   |
| Waxing Crescent | 45°  |
| First Quarter   | 90°  |
| Waxing Gibbous  | 135° |
| Full Moon       | 180° |
| Waning Gibbous  | 225° |
| Last Quarter    | 270° |
| Waning Crescent | 315° |

The four primary phases follow the definition the US Naval Observatory and
the almanacs publish. Each phase is stamped at the whole minute nearest the
crossing, which is how USNO rounds, so primary phases land within two minutes
of its times. The crescent and gibbous phases begin at the octants halfway
between them, so each of the eight phases spans 45° of elongation.
Illumination would put the crescent and gibbous boundaries near 60° and 120°,
not halfway, and its extremes miss New and Full Moon by up to half an hour.

### Lunar points

- **True node.** The north lunar node is Swiss Ephemeris's true (osculating)
  node, not the smoothed mean node. It wobbles by up to about 1.5° around the
  mean node, so it can differ from calendars that use the mean node and
  occasionally turns direct or retrograde on a different day. The south node
  is computed as the opposite point but used in no event, so it appears in no
  aspect or ingress.
- **Lilith and the lunar apogee.** Both are tracked, as separate bodies.
  Lilith is the mean lunar apogee, a smooth average. The lunar apogee is the
  osculating apogee, the instantaneous value, which can stray from the mean by
  tens of degrees. Most astrology software offers one or the other,
  so expect one of the two to match it.

### Declination aspects

A body's declination is its angle north or south of the celestial equator,
worked out from its ecliptic longitude and latitude and the true obliquity of
date. Two physical bodies are parallel while their declinations differ by 1° or
less, and contraparallel while their sum is 1° or less either way. Each is exact
when that difference, or sum, crosses zero. The two are judged independently, so
a pair near the equator can be both at once. No compound pattern is built from
either.

### Stelliums

A stellium is three or more bodies that are all in conjunction with one
another. Conjunction uses the aspect orb, 8°, and every pair must be within
it, not just a chain of neighbors. Detection finds each maximal clique of
pairwise conjunct bodies with three or more members. It ends when a
member leaves or another body joins, which begins a larger stellium.

### Ingresses

- **Decans** are equal 10° thirds of a sign, numbered 1 to 3 from the sign's
  first degree. Decan 1 begins at the sign boundary, which is the sign
  ingress, so a decan ingress into decan 1 appears only when a body moves
  backward from decan 2.
- **Peak ingress** is the moment a body's longitude within its sign reaches
  15°, the midpoint of the sign, in either forward or retrograde direction.
  A retrograde re-entry across a sign boundary does not fire a peak ingress.
- **Sign transit** is a body's stay in one sign, from its sign ingress to the
  next one, named like `Moon in Taurus`. It carries the ingress, sign, and body
  tags, and classifies as `sign_transit_full` and `temporality_progressive`, so filtering by body, sign, or progressive finds it. A
  retrograde re-entry starts a new stay in the sign it left. Every body that has
  sign ingresses gets one, so a body is always in a sign.
- **Decan transit** is a body's stay in one decan, named like `Mars in decan 2
  Aries`, and **peak transit** its stay in the first or second 15° of a sign,
  before or after the peak, named like `Sun in first half of Aries`. A decan
  transit runs between sign and decan ingresses, a peak transit between sign
  and peak ingresses, and each classifies only under its decan, `sign_transit_decan_second-decan`, or its half,
  `sign_transit_half_first-half` or `Second Half`, never `sign_transit_full`. Each slice is read from the ephemeris at
  the change, not from the tags, since a retrograde body leaving a sign enters
  its last decan, and the second half, not the first.
- **Window edges.** See Window edges above: the stay in progress at the window
  start and the last stay both get their true entry and exit minute, or the
  limit when that lies beyond it (see Limits).

### Daily cycles

- **Zenith and nadir** are the highest and lowest altitude the body reaches,
  found as local extrema of its altitude each minute. This is not the
  meridian transit the US Naval Observatory lists: the two differ when the
  body's declination changes, and by most for the Moon.
- **Altitude** is the refracted (apparent) altitude from Swiss Ephemeris,
  not the geometric one: the call passes pressure 0, which Swiss Ephemeris
  estimates from the observer's height (sea level here), and 0 °C.
- **Sunrise, sunset, moonrise, and moonset** are times the body crosses the
  horizon with topocentric parallax, the standard upper-limb altitude for the
  Sun (-0.833°), and the Moon's topocentric semidiameter.

### Twilights

Civil, nautical, and astronomical twilight begin and end when the Sun's
refracted altitude (see Daily cycles) crosses -6°, -12°, and -18°. **Daylight**
runs from civil dawn to civil dusk, so it includes the civil twilights and is
longer than sunrise to sunset. **Night** runs from astronomical dusk to
astronomical dawn.

## Stored events

Each run upserts the events it detects into the `calendar_events` table, in the
`caelundas` schema, and refreshes the read model.

| Column                              | Holds                                                                                         |
| ----------------------------------- | --------------------------------------------------------------------------------------------- |
| `name`, `note`                      | The event's title and detail, which detectors build as `summary` and `description`            |
| `start`, `end`                      | `timestamptz`; equal for an instant                                                           |
| `latitude`, `longitude`             | The `numeric` observer location the event was computed for                                    |
| `timezone`                          | The IANA zone derived from that location, such as `America/New_York`, to render local time in |
| `id`, `created_at`, `updated_at`, … | `uuidv7()` id and audit columns                                                               |

An event is unique on `(name, start, end, latitude, longitude)`:

- Re-running a range updates rows in place. `updated_at` advances; `created_at`
  does not.
- An overlapping range updates the overlap and adds only the new events.
- A run for a second location adds rows of its own.
- An event spanning a range edge, like a retrograde, is stored once, by the
  run whose range holds its start.

An event's tags live in two more tables rather than a column:

| Table                 | Holds                                                                                                                                   |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `tags`                | A graph of labels with many roots, a tag possibly under several parents: a `name`, unique among its siblings                            |
| `tag_edges`           | One `(source_node, target_node)` row per parent and child, generated by `@Graph` on `Tag`                                               |
| `tag_trees`           | A materialized view: one `(ancestor_id, descendant_id)` row per pair over every path of the graph, each tag paired with itself included |
| `calendar_event_tags` | The links between events and tags, keyed on `(calendar_event_id, tag_id)`, with a second index leading with the tag                     |

The upsert classifies each event's raw tags into paths of the tree, inserting
any node that is missing, and replaces the event's links, so a re-run that
drops a tag drops its link. `TagMapService` in `src/modules/calendar-events/modules/tag-paths/modules/tag-map/` turns each raw
tag into one or more paths, implied tags included, and a raw tag the map does
not know falls back to a root of its own. The roots follow the modules of
this project, about ten of them at most, since every filter, group and sort menu opens
on them. A root groups what one module family detects with the attributes that
travel with it, and a tag with several parents is carried as several paths on
the event, not as a node with two parents, so an Aries event carries
`sign_zodiac_aries`, `sign_zodiac_element_fire`, `sign_zodiac_modality_cardinal` and `sign_zodiac_polarity_positive` side by side:

| Root          | Its nodes                                                                                                                                                                                                                                                                                                                                                   |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Sign`        | `Transit`, a body moving through a sign (`Full` for the stay in the whole sign, `Decan` or `Half` for a part of it, each stay under exactly one), `Zodiac` (the twelve signs), `Element`, `Modality`, `Polarity`, and a planet's `Dignity` in the sign it enters                                                                                            |
| `Body`        | Every body under its class: `Luminary`, `Planet` (holding `Inner`, which holds `Personal` and `Social`, then `Outer` and `Polarity`, holding `Benefic` and `Malefic`, and each planet directly), `Asteroid` or `Point`                                                                                                                                      |
| `Aspect`      | `Simple` (`Major`, `Minor`, `Specialty` and `Declination`, the last with no harmonic) and `Compound` (`Triple`, `Quadruple`, `Quintuple`, `Sextuple` and `Stellium`) aspects by name, with their `Nature`, `Harmonic` (`Harmonic 1` to `Harmonic 12`) and `Phase` (`Exact`, the only phase stored); a compound pattern's `Focal Body` sits under `Compound` |
| `Lunar`       | The `Phase`, with the Moon's phases, and its `Apsides`, with `Advancing` and `Retreating`                                                                                                                                                                                                                                                                   |
| `Planetary`   | `Direction` (`Retrograde` and `Prograde`), `Synodic` (`Mercurian`, `Venusian` and `Martian` cycle markers alongside the shared stages `Conjunction`, `Rise and set`, `Visibility`, `Widening`, `Elongation`, `Brightest`, `Opposition` and `Closing`, with each distinct phase beneath its shared stage)                                                    |
| `Daily`       | The `Solar` and `Lunar` cycles of a day, each with its `Rise`, `Set`, `Zenith` and `Nadir` (and the Moon's `Moon Up` and `Moon Down` spans), its `Twilight` events and spans, and its `Daylight` and `Night` (under `Solar`)                                                                                                                                |
| `Yearly`      | The turning points of the Sun's year (`Quarters`, holding the solstices and equinoxes, the `Eighths`, hexadecans, `Helios`, holding the apsides and their spans, the eight `Wheel` spans, the sixteen `Interval`s and the four `Light` halves) and its `Season`                                                                                             |
| `Eclipse`     | `Solar` and `Lunar` by type (`Total`, `Partial`, `Annular`), with their `Frame` (`Geocentric` or `Topocentric`) and `Phase`                                                                                                                                                                                                                                 |
| `Temporality` | `Perfective`, an instant in time, or `Progressive`, progressing over a duration of time, holding `Minutes`, `Hours`, `Days`, `Weeks`, `Months`, `Years`, `Decades` and `Centuries`: the largest unit a span reaches (1 minute, 60 minutes, 24 hours, 7 days, 30 days, 365 days, 3,650 days, 36,500 days), none for an instant                               |

Every passage of a planet past the Sun is filed under `Conjunction`, by its
canonical name: Mercury's and Venus's `Inferior Conjunction` (crossing from
east of the Sun to west, between it and the Earth) and `Superior Conjunction`
(west to east, behind it), and Mars's `Solar Conjunction` (east to west, behind
it). Mars's `Solar Opposition` sits under `Opposition` the same way. These are
synodic events of their own, beside the Sun's conjunction and opposition
aspects. Mars is brightest near opposition, so it has no `Brightest` phase.

A focal body is typed as `Sun Focal`, so no event carries one name twice.

Each node also has an optional `note`, a sentence saying what it means, and
an `icon`, the slug of a lucide icon, both from `calendar-events/modules/tags/modules/tag-metadata/tag-metadata.constants.ts`,
and a `rank`, its place among its siblings from `calendar-events/modules/tag-paths/tag-rank.constants.ts`
(0 when unlisted, sorted first by name). All three are written when a node is
first created.

An event links only to the deepest node of each branch it is classified
under, and carries the nodes above through the tag trees view; a node declared under several parents (`TagParentsService.otherParents`, such as Venus under `body_planet_polarity_benefic` as well as `body_planet_inner_personal`, Aries under Fire, Cardinal and Positive as well as Sign, or a square under Hard and Harmonic 4) is one node with an edge from each, so an event carrying it is under every parent.

Coordinates are `numeric(9, 6)`: the driver returns them as strings, such as
`"39.949309"`, and a number is written fixed to six decimals, so the natural key
compares them exactly. `start` and `end` are `timestamptz`, read back in UTC.
Ids are `uuidv7()` values the database assigns, so a run never derives one.

A run adds to the database, and the same event for the same place updates its
row, through `INSERT … ON CONFLICT (name, start, end, latitude, longitude)
DO UPDATE`, so re-running an ingest never duplicates it. Rows go in batches
sized by their columns to stay under Postgres's 65,535 bind parameters per
statement. The entities, the one migration, and the read model come from the
`caelundas-db` library: apply the migration with
`nx run caelundas-db:migration:run` or let the first run apply it when it starts
(`migration:generate` creates the next one). Every run ends by refreshing the read model
(the `tag_trees` view the API queries) with `CaelundasDatabaseService.refreshViews`, after
the transaction that wrote the events has committed. A failed refresh keeps the events,
and the next run's refresh repairs `tag_trees`. The analytical copies follow through
pg_cron, or `nx run caelundas-db:ingest` from a shell.

Postgres takes concurrent writers, but two runs that insert the same missing
tag at once make the second fail on the tag's unique name; run it again.

## Metric expressions

The `metric-expressions` command draws each
metric's expression tree from the database as a small Mermaid subgraph, grouped by unit, in the marker block of a
Markdown file, with a table of the expressions in infix form. Run it through
`nx run caelundas-db:metric-expressions` (add `:check` to compare without writing), which
writes
[`caelundas-db`'s `metric-expressions.md`](../caelundas-db/documentation/diagrams/metric-expressions.md).

## Skyfield

The `skyfield` command fills the tables the skyfield behind `caelundas-web`
is drawn from, `stars`, `constellations`, `constellation_edges` and `constellation_boundaries`, in the same
database, which the API reads. `caelundas-api` reads them once at startup, so run the command before
starting the API, or restart the API after it. Without it the sky has no stars.
The command replaces what an earlier run wrote, in one transaction:

```bash
nx run caelundas-cli:start:skyfield
```

It downloads its four source files, each pinned to a commit in
`SKYFIELD_SOURCE_URLS`, and holds them in memory without writing them to disk.
To read a local copy or another version instead, pass its path or URL:
`--stars` for the HYG CSV, and `--constellations`, `--lines` and `--borders`
for d3-celestial's `constellations.json`, `constellations.lines.json` and
`constellations.borders.json`.

On the cluster, run the `caelundas-cli` workflow, which needs no sync from your
own machine. It waits for the Job, and the production run then restarts
`caelundas-api` so it reads the new sky:

```bash
gh workflow run caelundas-cli.yml -f ingestion="skyfield into caelundas_staging"
gh workflow run caelundas-cli.yml -f ingestion="skyfield into caelundas_production"
```

It stores the stars to magnitude 6.5 at declination -45 degrees or north,
keyed by Hipparcos number, plus any fainter star a figure joins, each with its
proper `name` where HYG's `proper` column gives one; the 88 IAU
constellations, the twelve of the zodiac flagged (`is_zodiac`); and each figure's segments
between two stored stars. d3-celestial draws its figures by position, so each
vertex is matched to the catalog star within 0.05 degrees of it, and a segment
south of the stored sky is left out. Each border between two constellations
is stored as a polyline in `constellation_boundaries`, its pair sorted
alphabetically and its borders numbered by `sequence`, with every declination
kept, so the borders reach the whole sphere.

The stars are the [HYG star database](https://github.com/astronexus/HYG-Database)
v4.1, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), David
Nash and the HYG contributors; the stored catalog is a derived work under the same license. The constellations and figures are
[d3-celestial](https://github.com/ofrohn/d3-celestial)'s, BSD-3-Clause, Olaf
Frohn, after the IAU's constellation charts, and so are the borders, from
`constellations.borders.json`.

## Image

```bash
IMAGE_TAG=local nx run caelundas-cli:docker:build   # loads the image into the local Docker
nx run caelundas-cli:docker:push                  # tags it with package.json version, skips a tag the registry has
```

The image is `ghcr.io/organizzolini/caelundas-cli:<IMAGE_TAG>` for `linux/amd64`, built from the workspace root with the [application/cli.Dockerfile](../../../infrastructure/docker/application/cli.Dockerfile), through this project's own [docker-compose.yml](infrastructure/docker-compose.yml), which the shared `docker` target in `nx.json` runs. Its Helm values live beside it in [helm-values.yaml](infrastructure/helm-values.yaml), layered over the shared chart's base values. It runs as UID 10001 under `tini` as `node main.js`, which takes the `caelundas` subcommand as its argument (the Job's `args`), the way `nx run caelundas-cli:start` does, reading the environment and writing events to Postgres. It writes nothing to disk, so it runs with a read-only root filesystem. The CLI applies the pending `caelundas-db` migrations when it starts, under a Postgres advisory lock, so a fresh database needs nothing first and a restart applies nothing. The Swiss Ephemeris files are baked in at build time, so a run never downloads them. The image declares no `HEALTHCHECK`: an ingestion Job runs to completion and serves nothing. Set `IMAGE_CA_BUNDLE` to a PEM file to trust a TLS-inspecting proxy during the build.

On the cluster, the `caelundas-cli` workflow runs the image as one Job. Its `ingestion` input picks the command and the database it writes to: `caelundas into caelundas_staging` (the default), `skyfield into caelundas_staging`, or `skyfield into caelundas_production`. Its `environment` input is the dotenv text this CLI reads from `configuration/.env` (pre-filled with the Environment section of [.env.default](configuration/.env.default)); the chart mounts it there and the CLI validates every line. The ConfigMap that carries it is not for secrets, and the Actions string box is a single line, so for several lines run `gh workflow run caelundas-cli.yml -f environment="$(cat my.env)"`. Split a long range into several runs.

Size: 310 MB (310,239,522 bytes; 68 MB compressed) on `gcr.io/distroless/nodejs26-debian13`, down from 506 MB on `node:26.13.1-trixie-slim` and 2.12 GB before the pruning. The build stage bundles the ingest and the ephemeris download with rolldown (`nx run caelundas-cli:bundle`, to `dist/<project>` at the workspace root), one file per module at its source path so the migrations stay files, and the image ships only that output, `tini` and no shell, the ephemeris files, and a `node_modules` of the production packages it imports, `sweph` included and cut to its compiled binding, with no source maps, declarations, or documentation: no transpiler, TypeScript, or test tooling. See [container-images.md](../../../infrastructure/documentation/container-images.md) for where the bytes are.

Measured against a local Postgres 18 with the Job's memory limit and one CPU (`--memory 1536m --cpus 1`; the Job has no CPU limit, and the ingest runs on one thread), one year (`START_DATE=2026-01-01`, `END_DATE=2026-12-31`) stored 50,492 events in 45 minutes and peaked at about 802 MiB, sampled once a second with `docker stats`, well under the Job's 1.5 GiB limit. Node's default heap under that limit is about 760 MB, which the run overran after storing the events, so the image sets `NODE_OPTIONS=--max-old-space-size=1024`.

## Structure

```text
src/
├── caelundas-cli.main.ts    # CommandFactory bootstrap
├── caelundas-cli.constants.ts # Environment schema (Zod)
└── modules/
    ├── input/               # Environment parsing
    ├── boundary-search/     # Walks to the minute a state starts or stops holding
    ├── perfective/          # Exact-moment detection: aspects/, orbital-events/, observational families, calendar/, datetime/
    ├── progressive-utilities/
    ├── ephemeris/           # Swiss Ephemeris access: positions, horizons, phenomena, math/
    ├── ephemeris-download/  # Downloads the Swiss Ephemeris data files
    ├── skyfield/            # Stars and constellation figures for the web's skyfield
    └── calendar-events/     # Upserting stored calendar events; child modules detect-events/, tag-paths/, tags/
```

## Start

Detect and store the events of the configured location and date range:

```bash
nx run caelundas-cli:start
```

## Test

Integration and end-to-end suites start a throwaway Postgres in a Testcontainers
container and run the real migration against it, so Docker must be running.

```bash
nx run caelundas-cli:vitest
```

```bash
nx run caelundas-cli:vitest:unit          # Fast tests only
nx run caelundas-cli:vitest:end-to-end    # Full pipeline, against a Testcontainers Postgres
nx run caelundas-cli:vitest:integration   # Ingest services, against a Testcontainers Postgres
```

## Development

```bash
nx run caelundas-cli:repl                 # NestJS REPL against the graph
nx run caelundas-cli:typecheck
nx run caelundas-cli:lint-code --configuration=write
```

See [AGENTS.md](AGENTS.md) for the astronomical domain concepts, event
detection algorithms, and testing strategy.

## Etymology

**Caelundas** — a portmanteau of _caelum_ (Latin: sky, heavens) and _calendar_.

## License

MIT — see [LICENSE](../../../LICENSE).

## 👔 Conformetry

This project was generated from the [nestjs-command-project](../../../configuration/ic-suite/conformetry-templates/nestjs-command-project) conformetry template.
