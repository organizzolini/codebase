# AffirmancyDb: NestJS Database Project

## Database source

- Keep one TypeORM entity per `*.entity.ts` file under `src/`.
- Register entities in `DATABASE_ENTITIES` in
  `src/modules/database/data-source.constants.ts`.
- Keep project migrations under `migrations/`; the runtime never runs or
  synchronizes them.
- Preserve project-specific entities and migrations when updating shared
  configuration.

## Entity relationship diagram

Run `nx run affirmancy-db:erd:write` to update
`documentation/entity-relationship-diagram.md`. Run
`nx run affirmancy-db:erd:check` to verify it. Do not edit the generated
content between the PostgreSQL entity relationship diagram markers.

## Grammar

`src/modules/grammar` holds the nine grammatical axis tables, each with an
`<axis>_example` child table, and `grammatical_combinations`, which chooses one
value or none on each axis. `GrammarService.seed(entityManager)` fills them from the
`*.constants.ts` seed modules, exported from the Python `grammars.py`. It runs
in the caller's transaction and writes only what differs, so a second run changes
nothing, and it never deletes.

TypeORM cannot declare `NULLS NOT DISTINCT`, so the combination unique
constraint in the migration carries it by hand, along with the lock and
statement timeouts squawk wants. Keep both edits when you regenerate a
migration, and keep the `grammar.service.integration.test.ts` cases that prove
them.

## Subjects

`src/modules/subject` holds `subject_categories` and the `subjects` supertype: one
row per subject of any category, so a generation run needs a single subject id.
The slug and the order are unique within a category. Each category later gets its
own 1:1 table with the typed columns of its subjects: extend `SubjectDetail`,
which declares the unique `subject` foreign key (`ON DELETE CASCADE`) once, and
add only the category's own columns and links. Never extend `SubjectBase` there.

- `SymbolicEntity` declares the four nullable columns `emoji`, `symbol`,
  `meaning` and `link`, once. `SubjectBase` (extended by `Subject` only) and
  `LookupBase` (extended by every lookup table: season, suit, rank and the
  rest, which add nothing but a unique `name`) both extend it. Put the four
  columns on those bases, never per table. Values are stored exactly as given,
  variation selectors included, and `link` is the full URL.
- Seed through `SubjectService`, never with a second helper. A category's seed
  module builds typed rows and calls, inside the caller's transaction:
  - `seedSubjects(entityManager, categorySlug, seeds)` with `SubjectSeed` rows
    (`name`, `slug`, `order`, optional `emoji`, `symbol`, `meaning`, `link`);
    returns the rows by name, so the category's own table can link to them.
  - `seedLookups(entityManager, LookupEntity, seeds)` with `LookupSeed` rows
    (`name`, same optional four); returns the rows by name.
  Both match an existing row (subjects by category and slug, lookups by name),
  write only what differs, never delete, and treat an omitted symbolic field as
  null, so a seed states the whole row. `SubjectService.seed` loads the 29
  categories, so run it first; `seedSubjects` throws on an unknown category.
- Register new entities in `DATABASE_ENTITIES` and each new migration in
  `AFFIRMANCY_DATABASE_MIGRATIONS`.
- Tests start from `testing/affirmancy-database.fixture.ts`:
  `startAffirmancyDatabase({ extraEntities, extraProviders })` returns the
  migrated `DatabaseTestingModule` with `SubjectService` resolvable. Mirror
  `subject.service.integration.test.ts`: seed twice and compare every row, drift
  repair, and the uniqueness constraints.

## Astrology

`src/modules/astrology` holds the 1:1 tables of the astrology sign, planet, node,
asteroid, aspect and house categories, and of the modality, polarity and weekday
categories, plus the `aspect_classes` lookup (Major, Minor).
`AstrologyService.seed(entityManager)` runs after `SubjectService.seed`, in the
caller's transaction, and goes through `SubjectService.seedSubjects` and
`seedLookups`. Each `*.constants.ts` seed module was generated from the
specification's workbook data, so keep emoji and symbols byte-exact (variation
selectors included).

- A sign links to a modality, a polarity and four planets (domicile, exaltation,
  detriment, fall); all six are nullable because Ophiuchus has none. The
  exaltation and detriment columns are the corrected ones (the workbook labels
  were swapped); Gemini's exaltation, the outer-planet cells and Sagittarius are
  imported as given, not from a traditional table. The sign to element link
  belongs to the elements commit, which adds the column.
- Design call: the workbook's polarity names are Active and Passive, while
  `subjects.py` names Positive (order 1) and Negative (order 0). The Python rows
  stay, and Active maps to Positive, Passive to Negative: the seeds carry the
  workbook's emoji and meaning on those two rows.
- An aspect holds `angle` (numeric, two places) and the fraction of a circle as
  numerator and denominator (checked positive; the angle is checked below 360).
  `subjects.py` lists a second Tredecile (order 17, a duplicate slug, with the angle of a
  3/7 aspect); it is dropped, and Decile and Undecile take orders 17 and 18.
- Nodes come from `ASTROLOGY_NODES`, which `subjects.py` leaves out of its
  `SUBJECTS` list. The workbook's Rising and Falling points are not imported.
- Each house keeps the name `subjects.py` gives it (such as "First House
  (Ascendant)"); the workbook rows were matched by order.
- `seedDetail` reads an existing typed row with its links as ids and compares
  them to the seed, so a typed row's every link must be stated in its `values`.
