<!-- coinagerie:start -->

## 🪙 Coinagerie

The words this project uses, regenerated with this project's `coinagerie-measure:write` Nx target.

- **admin**:
- **advisory**: The Postgres advisory lock the column migration takes to hold off the analytical ingest.
- **analytical**: The `caelundas_analytical` schema of DuckLake copies of the events and attributes, which the API's calendar reads query and migration `1798100000000` creates.
- **ascension**: Right ascension, a star's east-west sky coordinate in hours, stored on the `Star` entity.
- **average**: The mean span length, the `average-duration` metric: the total duration divided by the number of spans.
- **beltane**: The cross-quarter day between the spring equinox and the summer solstice, a value of the Year Event attribute.
- **collate**: The `COLLATE "C"` the tag-key backfill orders by, so a tie between equally short paths breaks by byte order and the key matches the one `caelundas-cli` computes.
- **concurrently**: The `REFRESH MATERIALIZED VIEW CONCURRENTLY` option that rebuilds `attribute_trees` while it stays readable.
- **constellation**: One of the 88 IAU constellations, the `Constellation` entity, with its figure held as `ConstellationEdge` rows.
- **coordinate**: A latitude or longitude value, stored as `numeric(9,6)`.
- **declination**: A star's north-south sky coordinate in degrees, stored on the `Star` entity.
- **deferrable**:
- **definer**:
- **degree**: The angle unit of declination, as in `declinationDegrees`.
- **designation**: A constellation's three-letter IAU abbreviation, such as `UMa`, and its primary key.
- **dignity**: Essential dignity tag branch (`sign_dignity`) beneath `Sign`, ranked after `Transit` and `Zodiac` (`1797400000000-migration.ts`).
- **dimension**:
- **division**: A named cut of the Sun's year, from Halves to Sixteenths, held by the Year Division attribute.
- **ducklake**:
- **earth**: The body `body_earth`, linked to the events its turning, orbit, distance or shadow makes, and not to every event seen from it. The element of the same name is another attribute, `element_earth`.
- **ecb**:
- **filetree**: The Mermaid diagram that draws the attribute tree as nested, indented entries like a directory listing, chosen with `--diagram filetree` instead of the default flowchart.
- **filterable**:
- **fire**: One of the four sign elements, and a value of the Element field.
- **groupable**:
- **hashtext**: The Postgres function that turns the analytical schema name into the ingest's advisory lock key.
- **hexadecan**: One of the eight points midway between the year's named points, whose Year Division is Sixteenths.
- **hipparco**: Stem of Hipparcos, the star catalog whose numbers are `Star.hipparcosNumber`, the key constellation edges refer to.
- **immutable**:
- **imply**: To settle one attribute value from another, as a removed value follows from one an event still has when a migration is reverted.
- **ingest**: The `ingest_analytical_data` procedure, scheduled with pg_cron, that copies changed source tables into the analytical ones.
- **initially**:
- **lateral**: The `CROSS JOIN LATERAL` that lets the event move add several rows for each row it reads.
- **latitude**: The observer's north-south position in degrees, part of the natural key of `calendar_events`.
- **longitude**: The observer's east-west position in degrees, part of the natural key of `calendar_events`.
- **magnitude**: A star's apparent visual brightness, where a lower number is brighter, stored on the `Star` entity.
- **mem**: The `work_mem` setting the event move raises for its sorts and joins.
- **migrator**:
- **modality**: The Modality field of signs: cardinal, fixed or mutable; an old tag branch in `1797400000000-migration.ts`.
- **ostara**: The spring equinox by its name on the Wheel of the Year, where the span from Imbolc ends.
- **pause**: Deactivating the analytical ingest's pg_cron job, which cancels its current run, before a test runs its command; `pauseCronJob` does it.
- **phase**: A named step of a body's cycle, stored as a value `Attribute`, as a planet's Synodic Phase and the Moon's Lunar Phase are.
- **planet**: The Body Type `body-type_planet`, of Mercury to Pluto and the Earth. The Sun and Moon are Luminaries, not planets, though astrology often calls them so.
- **plpgsql**:
- **polarity**: The Sign Polarity and Body Polarity fields; an old tag branch in `1797400000000-migration.ts`.
- **portion**: The part of a sign a stay covers, the Sign Portion attribute: Whole Sign, a decan, or a half.
- **predicate**: The SQL condition a measure's catalog row sets that an event must meet to be counted, such as start equal to end.
- **progressive**:
- **quarter**:
- **race**: To settle with whichever comes first, the job runs finishing or a timer, as the attribute rename test does to show the runs are still waiting.
- **regclass**:
- **season**: A `season_<name>` attribute; a span with no other yearly value is that season's Year Event.
- **skyfield**: The tables of the real stars and constellations the backdrop draws.
- **smallint**:
- **star**: A star of the HYG catalog, the `Star` entity, keyed by its Hipparcos number.
- **strpo**: Stem of `strpos`, which the event move uses to tell a field key from a value key by its `_`.
- **subscriber**:
- **substr**: The Postgres function the roots migration uses to rename a key's prefix while keeping its value's slug.
- **taurus**:
- **temporality**: The attribute classing an event as Perfective, Boundary or Progressive, which tells a station from the period it starts.
- **transit**: Sign transit tag branch (`sign_transit`) seeded beneath `Sign` in migration integration tests (`database.module.integration.test.ts`).
- **trine**: The 120° aspect, the `simple-aspect_trine` value the event move test carries a stored trine to.
- **under**: Beneath in the attribute graph: an attribute sits under a root, and a value under an attribute.
- **updatable**: The `PostgresqlUpdatableEntity` base from `@codebase/persistence`, which gives `calendar_events` its audit columns.
- **window**:
- **xact**: Transaction, as in `pg_advisory_xact_lock`, a lock held until commit.
- **zodiac**: Boolean on a constellation saying whether the ecliptic crosses it as one of the twelve zodiac signs.

<!-- coinagerie:end -->
