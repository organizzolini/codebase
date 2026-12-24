<!-- coinagerie:start -->

## 🪙 Coinagerie

The words this project uses, regenerated with this project's `coinagerie-check:write` Nx target.

- **admin**:
- **analytical**: The `caelundas_analytical` schema of DuckLake copies of the events and tags, which the API's calendar reads query and migration `1798100000000` creates.
- **ascension**: Right ascension, a star's east-west sky coordinate in hours, stored on the `Star` entity.
- **average**: The mean span length, the `average-duration` metric: the total duration divided by the number of spans.
- **awk**:
- **benchmark**:
- **century**:
- **collate**: The `COLLATE "C"` the tag-key backfill orders by, so a tie between equally short paths breaks by byte order and the key matches the one `caelundas-cli` computes.
- **constellation**: One of the 88 IAU constellations, the `Constellation` entity, with its figure held as `ConstellationEdge` rows.
- **coordinate**: A latitude or longitude value, stored as `numeric(9,6)`.
- **decade**:
- **declination**: A star's north-south sky coordinate in degrees, stored on the `Star` entity.
- **deferrable**:
- **definer**:
- **degree**: The angle unit of declination, as in `declinationDegrees`.
- **designation**: A constellation's three-letter IAU abbreviation, such as `UMa`, and its primary key.
- **dignity**: Essential dignity tag branch (`sign_dignity`) beneath `Sign`, ranked after `Transit` and `Zodiac` (`1797400000000-migration.ts`).
- **dimension**:
- **du**:
- **ducklake**:
- **ecb**:
- **filetree**: The Mermaid diagram that draws the tag tree as nested, indented entries like a directory listing, chosen with `--diagram filetree` instead of the default flowchart.
- **filterable**:
- **fire**: One of the four sign elements, a tag under `sign_zodiac_element`; the migration tests verify its path `sign_zodiac_element_fire`.
- **groupable**:
- **hipparco**: Stem of Hipparcos, the star catalog whose numbers are `Star.hipparcosNumber`, the key constellation edges refer to.
- **immutable**:
- **ingest**: The `ingest_analytical_data` procedure, scheduled with pg_cron, that copies changed source tables into the analytical ones.
- **initially**:
- **lateral**:
- **latitude**: The observer's north-south position in degrees, part of the natural key of `calendar_events`.
- **longitude**: The observer's east-west position in degrees, part of the natural key of `calendar_events`.
- **magnitude**: A star's apparent visual brightness, where a lower number is brighter, stored on the `Star` entity.
- **migrator**:
- **modality**: Zodiac sign modality tag branch (`sign_zodiac_modality`) migrated beneath `sign_zodiac` (`1797400000000-migration.ts`).
- **ne**:
- **pause**: Deactivating the analytical ingest's pg_cron job, which cancels its current run, before a test runs its command; `pauseCronJob` does it.
- **phase**: A named step of a body's cycle, stored as a child `Tag` beneath a merged synodic stage (`database.module.integration.test.ts`).
- **plpgsql**:
- **polarity**: Zodiac sign polarity tag branch (`sign_zodiac_polarity`) migrated beneath `sign_zodiac` (`1797400000000-migration.ts`).
- **predicate**: The SQL condition a measure's catalog row sets that an event must meet to be counted, such as start equal to end.
- **progressive**:
- **psql**:
- **quarter**:
- **regclass**:
- **rf**:
- **sb**:
- **skyfield**: The tables of the real stars and constellations the backdrop draws.
- **smallint**:
- **star**: A star of the HYG catalog, the `Star` entity, keyed by its Hipparcos number.
- **subscriber**:
- **taurus**:
- **tee**:
- **transit**: Sign transit tag branch (`sign_transit`) seeded beneath `Sign` in migration integration tests (`database.module.integration.test.ts`).
- **updatable**: The `PostgresqlUpdatableEntity` base from `@codebase/persistence`, which gives `calendar_events` its audit columns.
- **upto**:
- **warm**:
- **window**:
- **zodiac**: Boolean on a constellation saying whether the ecliptic crosses it as one of the twelve zodiac signs.

<!-- coinagerie:end -->
