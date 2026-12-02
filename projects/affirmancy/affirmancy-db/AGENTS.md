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
- `SubjectService` also holds the helpers for a category's typed rows, so no
  module writes its own: `seedDetail` (one typed row, links stated in `values`;
  a link left out would be saved as an id), `seedPlainCategory` (subjects plus
  an empty typed row each) and `loadDetails` (the typed rows of an earlier
  module, by subject name, to link to). `requireRow` and `linkedRow` in
  `subject.utilities.ts` read a named row from the maps these return.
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

- A sign links to an element, a modality, a polarity and four planets (domicile,
  exaltation, detriment, fall); all seven are nullable because Ophiuchus has
  none. A planet links to a metal (nullable: Uranus, Neptune and Pluto have none). The
  exaltation and detriment columns are the corrected ones (the workbook labels
  were swapped); Gemini's exaltation, the outer-planet cells and Sagittarius are
  imported as given, not from a traditional table. The sign to element and planet
  to metal links point at rows `ElementService.seed` creates, so it must run first
  (see Seeding order).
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

## Elements, colors and materials

`src/modules/element` holds the 1:1 tables of the element, color, metal,
gemstone, number and Kabbalah world categories, the lookups `seasons`,
`time_of_days` (the naming strategy pluralizes `time_of_day`), `directions` and
`element_operators`, and `element_compositions`.
`ElementService.seed(entityManager)` goes through `SubjectService` like every
other module. The seed modules were generated from the specification's data;
keep emoji and symbols byte-exact.

- Only the four primary elements link to a season, time of day, direction, world
  and operator (the workbook's "dignity" word). A compound element links only
  to a festival season (Energy, Time, Space and Matter) and has one
  `element_compositions` row: its two primaries and an operator. The operator
  lookup carries the sign (`*` strengthen, `-` weaken, `+` support, `/` neutral).
- Design calls: the compound elements are orders 5 to 20, after the four
  `subjects.py` elements; Aqua and Purple are colors 13 and 14, because the
  workbook's links use them, and the workbook's Grey is Gray; the number table
  is the class `NumberSubject`, so it does not shadow the global `Number`;
  a gemstone's order is its birth month, and `month` is checked 1 to 12; the
  Sand symbol is stored as the workbook gives it (`🜁🜃`, with no operator).
- Kabbalah worlds keep the `subjects.py` names ("Atziluth (Emanation)").
  Pink, Indigo, Violet, the gemstones and the numbers have no emoji in the
  workbook, so they store none.

## Seeding order

Foreign keys point backwards, but the astrology tables (Task 7) gained links to
elements and metals later, so the seed order is not the module order. The CLI
seed command runs every module's `seed` in one transaction, in this order:

1. `SubjectService.seed` (the categories).
2. `ElementService.seed` (lookups, worlds, colors, metals, numbers, gemstones,
   elements and their compositions).
3. `AstrologyService.seed` (planets with their metal, signs with their element).
4. `GrammarService.seed` (independent; any position).

`AstrologyService` reads elements and metals by name with
`SubjectService.loadDetails` and never imports `ElementModule`, so there is no
module cycle; seeding it first fails naming the missing row
(`element-seeding-order.service.integration.test.ts`). A later module whose
table links to an earlier module's rows follows the same rule: seed the target
first, read it with `loadDetails`, and add the module to this list.
