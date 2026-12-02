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
The slug and the name are unique within a category, and so is the order,
though the order is checked at commit (a deferrable constraint), so a seed in
a transaction may shift or swap orders. `seedSubjects` throws on two seeds that
share a name or a slug, and `seedDetail` throws when the subject belongs to
another category than the one `SUBJECT_DETAIL_CATEGORY_SLUGS` gives the entity.
Each category later gets its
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
  null, so a seed states the whole row. A lookup that adds
  columns or links of its own states every one of them in each seed's
  `columns`: the existing row is read with its links as ids, as `seedDetail`
  does, so a link left out would be saved as an id. `SubjectService.seed` loads the 29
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

## Kabbalah, chakras and runes

`src/modules/kabbalah` holds the 1:1 tables of the Solfeggio, chakra,
Sefirah, Hebrew letter and rune categories, and the lookups
`hebrew_letter_classes` (Mother, Double, Simple) and `rune_aetts`.
`KabbalahService.seed(entityManager)` goes through `SubjectService` like every
other module, and the seed modules were generated from the specification's
data (keep emoji, Hebrew letters and rune glyphs byte-exact). The module is
named for its largest part; it also owns chakras, Solfeggio and runes.

- Table names come from the naming strategy, which pluralizes every name:
  `sefirahs` (not `sefirot`), `solfeggios`, `chakras`, `hebrew_letters`, `runes`.
  The subject category of the Sefirot is still `sephiroth`, the slug
  `subjects.py` gave it.
- Subject names and slugs are the `subjects.py` ones ("Kether (Crown)",
  "Root Chakra (Muladhara)", "Fehu (Wealth)", and the letters He, Tet, Kaf,
  Tsadi, Qof, Tav); the workbook's spellings (Heh, Teth, Kaph, Tzaddi, Qoph, Tau)
  were matched by order. The Hebrew letter glyph and the rune glyph are the
  subject's `symbol`.
- A Sefirah links to a Kabbalah world, a color and a chakra (all not null).
  The Sefirah to chakra column is the owner's, with no authoritative source.
  A chakra links to a color, an element (Space, Energy and Time are the
  compound elements) and a Solfeggio tone.
- Solfeggio is the tone: pitch, interval, ratio (numerator and denominator),
  mode and function are typed columns of `solfeggios` (named `pitch`,
  `interval_name`, `ratio_numerator`, `ratio_denominator`, `mode_name`,
  `tonal_function`, with `interval_emoji`; `interval`, `mode` and `function`
  are SQL keywords). There is no tone table.
- A rune links to its aett. The aett lookup keeps the workbook's whole cell as
  its name ("First: Creation (Frey and Freja)"), so no workbook text is lost.
  The rune's Latin transliteration is `letter` ("J/Y" for Jera).
- Design call, what a Hebrew letter governs: a letter has three nullable
  foreign keys, `element_id`, `planet_id` and `sign_id`, and the database ties
  them to its class. The class lookup carries `governs` (`element`, `planet` or
  `sign`, checked) and a unique `(id, governs)`; the letter repeats `governs`
  and its class link is the composite foreign key `(class_id, governs)`, so a
  letter's `governs` can only be its class's. The check
  `hebrew_letter_governed_link` then allows exactly the one link that `governs`
  names (Mother to an element, Double to a planet, Simple to a sign) and no
  other. This puts the rule in the schema without a trigger; a plain check
  cannot read the class row, and "exactly one link set" alone would let a Mother
  letter govern a planet. `KabbalahService` copies `governs` from the class row
  it links. Changing a class's `governs` while letters use it is refused.
- A letter is one path of the Tree: `first_sefirah_id` and `second_sefirah_id`
  (not null, different, unique as a pair) and `path_number` (unique, checked 11
  to 32, alphabet order). The 22 paths are the standard ones; `first` is the
  higher of the two on the Tree.
- Golden Dawn sources. The letter table is verified: all 22 letter, trump and
  path-number rows match a
  [Liber 777-based table](https://globalspiritualstudies.com/liber-777-correspondences/),
  and all 22 letter-to-element, planet or sign attributions match a
  [Golden Dawn attribution page](https://globalspiritualstudies.com/kabbalah-planetary-zodiac-correspondences/).
  Strength is Leo and Justice is Libra, per the
  [Major Arcana](https://en.wikipedia.org/wiki/Major_Arcana) page, and the
  mother, double and simple groups match
  [Sefer Yetzirah](https://en.wikipedia.org/wiki/Sefer_Yetzirah). Both table
  pages are one secondary site that transcribes Liber 777 and the Golden Dawn;
  no primary text was read. Crowley's Thoth deck swaps Heh and Tzaddi, and the
  Sefer Yetzirah manuscripts order the doubles' planets differently; the Golden
  Dawn versions are used (Heh is Aries, Tzaddi is Aquarius).
- Seeding order: see "Seeding order" below; the Hebrew letters read planets and
  signs, so `AstrologyService.seed` must run first.
- `SubjectService.seedLookups` takes an optional `columns` object on each
  `LookupSeed`, for a lookup that adds columns of its own (here `governs`); it is
  compared and written like the symbolic fields.

## Tarot and Lenormand cards

`src/modules/card` holds the 1:1 tables `tarot_cards` and `lenormand_cards`
and the lookups `card_decks`, `card_suits` (the four suits and the Major
Arcana), `playing_card_suits`, `card_ranks` and `decans`.
`CardService.seed(entityManager)` goes through `SubjectService` like every
other module; the seed modules were generated from the specification's data
(keep emoji, including variation selectors and joiners, byte-exact). It reads
elements, signs, planets, asteroids, modalities, polarities, chakras, Sefirot
and Hebrew letters by name with `loadDetails` and never imports their modules.

- Names, slugs and order are the `subjects.py` ones: majors 0 to 21, then the
  minors 22 to 77 (Wands, Cups, Swords, Pentacles; "The Ace of Wands"), and the
  Lenormand cards 1 to 38 with the workbook's Way as "Crossroads" and the Man,
  Gentleman, Woman, Lady order of `subjects.py`. Judgment keeps that spelling.
  Workbook rows were matched by suit and rank, by number, or by name.
- Every card stores its own element, modality, polarity and chakra (not null,
  RESTRICT), and a Latin name. Derive these by join, never store them: tone
  (chakra to Solfeggio); world, season, time of day and direction (element);
  a minor tarot card's Sefirah (rank) and the element of its suit (suit); a
  Lenormand card's tarot suit (playing-card suit). A card's modality and
  polarity do not follow its sign on pips, which is why they are stored.
- The Jack and the Page are two ranks ("Improbus" and "Pagus", both XI and
  Malkuth), because the workbook lists them as two emoji rows and one Latin
  row; the Knight is XI with Tiphareth. The 15 ranks carry the Latin names with
  Quattuor, Octo and Novem. The playing-card suit to tarot suit mapping is the
  owner's, not the Etteilla one: Hearts to Wands, Clubs to Cups, Diamonds to
  Swords, Spades to Pentacles.
- A card links to its deck as well (`deck_id`, not null), so queries can span
  both card tables; nothing in the schema stops a Tarot card naming the
  Lenormand deck, the seed tests assert it.
- Where a tarot card's sign and planet come from, and what a major arcana
  derives, depends on its kind, and the check `tarot_card_shape` allows exactly
  three shapes: a major arcana has a Hebrew letter and no rank, decan, sign or
  planet; a pip card (two to ten) has a rank and a decan and no sign or planet;
  an ace or court card has a rank and its own sign and planet. A card's decan
  and letter are each unique, and so is a suit and rank pair. The check cannot
  read the rank, so the seed tests assert that the pips are exactly ranks two
  to ten.
- A major arcana links to its Hebrew letter and its element, planet or sign is
  whatever the letter's class governs (Mother an element, Double a planet,
  Simple a sign), reached through the letter. The workbook's sign and planet
  for majors (the Fool as Aquarius and Uranus) are not stored: the Golden Dawn
  letter link replaces them, so the Fool maps to Aleph, which is Air, and no
  outer-planet sign is stored. The card's own element, modality, polarity and
  chakra are stored as the workbook gives them. Golden Dawn sources: see
  "Kabbalah, chakras and runes".
- A pip card links to a decan, and its sign and planet are the decan's. The 36
  decans (three per sign, `position` 1 to 3, unique with the sign) are the
  Golden Dawn ones and match the Chaldean order computation; every pip's
  workbook sign and planet equals its decan's. `decans` is a lookup named
  "First Decan of Aries" and so on, and its sign and planet are not null.
- Design call, the Lenormand sign and ruler: a Lenormand card has a nullable
  `sign_id`, a nullable `planet_id` and a nullable `asteroid_id`, and the check
  `lenormand_card_planet_or_asteroid` allows at most one of the planet and the
  asteroid. The ruler is a planet (Mercury) or an asteroid (Lilith, Chiron), and
  both already are subjects in their own tables, so each stays a real foreign
  key and a join away; a jsonb value or a polymorphic id and kind pair has no
  foreign key, and a ruler supertype table would need a new table over two
  seeded categories and a change to the astrology module. At most one, not
  exactly one, is the owner's ruling (the check mirrors the "exactly the
  matching link" pattern of the Hebrew letters, but looser), and the seed tests
  assert that all 38 cards have exactly one. The sign is null only for the Cross,
  whose workbook cell reads Lilith, which is not a sign, so only its planet link
  is kept. Every Lenormand card also stores its Sefirah, and a playing card (a
  suit and a rank, the Ace to Ten, Jack, Queen and King of its suit).
- The Man and the Gentleman, and the Woman and the Lady, are separate cards
  with the same playing card and opposite polarity, as the workbook has them.
- Seeding order: `CardService.seed` runs after the Kabbalah step (see "Seeding
  order"); inside it the lookups come first (suit, playing-card suit, rank,
  decan), then the tarot cards, then the Lenormand cards
  (`card-seeding-order.service.integration.test.ts` covers seeding it before
  the elements and before the kabbalah tables).

## Body, hand and Christianity

Three small modules hold the last seven subject categories, none of which is
in `subjects.py`: the seed data (checked against the sources named below) is
their whole source, and the seed modules were generated from it with a
throwaway script (keep emoji and variation selectors byte-exact). Every
subject row also has the four symbolic columns from `SymbolicEntity`; the
workbook has no meanings or links for these sheets, so they are null, and so
is any blank cell.

- `src/modules/body`: `body_regions` (12 regions of the zodiac man). A region
  links to the sign that rules it (not null, unique, RESTRICT): Aries head,
  Taurus neck, Gemini arms, Cancer chest, Leo heart, Virgo stomach, Libra lower
  back, Scorpio genitals, Sagittarius thighs, Capricorn knees, Aquarius ankles,
  Pisces feet. Each is a primary or secondary association of its sign in the
  [Zodiac Man](https://en.wikipedia.org/wiki/Zodiac_Man) table; the workbook's
  regions 5 and 6 were swapped, and this is the corrected order. Regions have
  no Latin name, so the table has no such column. `BodyService.seed` reads the
  signs with `loadDetails` and never imports the astrology module.
- `src/modules/hand`: `hand_regions`, `hand_phalanxes`, `palm_lines` and the
  `hand_fingers` lookup (Thumb, Pointer, Middle, Ring, Pinky). A region has a
  nullable finger and a nullable planet, each unique: the five mounts have both
  (Thumb Venus, Pointer Jupiter, Middle Saturn, Ring the Sun, Pinky Mercury),
  the Side (the outer edge opposite the thumb, the Mount of Luna) has the Moon
  and no finger, and the Palm and the Back have neither. Standard palmistry
  guides give these mount planets; one disagrees on where Apollo sits. A
  phalanx is a finger plus a `position` of 1 to 3 (checked, unique with the
  finger), named "First Pointer Phalanx". The thumb has two phalanges and is
  omitted, so no phalanx row names it (a test asserts that), and the workbook
  has no emoji for phalanges or palm lines. `HandService.seed` reads planets
  with `loadDetails`.
- `src/modules/christianity`: `sins`, `virtues`, `angelic_choirs` and the
  `choir_spheres` lookup (First, Second, Third). A sin links to its virtue (not
  null, unique), and the pairs are the usual ones: Pride and Humility, Envy and
  Kindness, Wrath and Patience, Sloth and Diligence, Greed and Charity, Gluttony
  and Temperance, Lust and Chastity. The workbook paired Envy with Patience and
  Wrath with Kindness; each emoji stays with its own sin or virtue (Envy keeps
  the eyes, Wrath the anger symbol) and the Latin names carry the three
  corrected spellings. A choir has a Latin name and a sphere, in
  Pseudo-Dionysius order: the subject `order` runs 9 (Seraphim) down to 1
  (Angels), three to a sphere (First 9 to 7, Second 6 to 4, Third 3 to 1). The
  workbook's Ophanim is the Thrones, so both names are kept ("Ophanim
  (Thrones)"), as are Authorities (Powers) and Principals (Principalities).
  Sins, choirs and virtues deliberately link to no planet, chakra or Sefirah:
  traditions disagree. `ChristianityService.seed` links only within its own
  tables and needs nothing but `SubjectService.seed`.
- Design calls. The one-to-one links (sign, virtue, finger, planet) are
  unique, so a plain update can never point two rows at one target. A seed
  repairs drift row by row, so a seed correction that swaps two such links
  (as Leo and Virgo, or Envy and Wrath, were swapped in the workbook) has to
  go in a migration, not in a reseed. The Side's planet is the Moon, and
  `hand_regions.planet_id` is unique, so Luna sits on exactly one region. Table
  names: `hand_phalanxes` (the naming strategy pluralizes `phalanx` that way).

## Generation runs

`src/modules/generation` holds what the pipeline stores: `models`,
`generation_runs`, `run_sources`, `run_documents`, `language_model_calls`, `affirmations`
and `affirmation_validations`. `GenerationService` is the only way the graphs and
commands write them: inject it (through `GenerationModule`, which
`DatabaseModule` exports) and never write the tables with repositories. Its
inputs are plain objects, every method returns a row id and no entity leaves it.
Each write commits on its own, so a run that fails halfway keeps everything it
stored before; do not wrap a whole run in one transaction.

- Flow: `createRun({ kind, subjectId })`, then `addSource`, `addDocument`,
  `addCall`, `addAffirmation` and `addValidation` as the graph runs, then
  `completeRun(runId)` or `failRun(runId, message)`. Both finish methods throw
  when the run is not `running`, so a run is finished once. A re-run calls
  `createRun` again: nothing is overwritten, and the runs of a subject are its
  history.
- Enumerations are real Postgres enums (`generation_run_kind`,
  `generation_run_status`, `run_document_kind`, `language_model_call_stage`,
  `language_model_call_tier`, `affirmation_validation_criterion`), with their values in
  `generation.constants.ts` and a test that reads them back from the database.
  The tier names repeat `@codebase/inference` (validator, analytical,
  generative, creative) because this project does not depend on it; the stages
  are the Python pipeline's node names. Adding a value takes a migration
  (`ALTER TYPE ... ADD VALUE`).
- Design call, one table per source and no shared page: a `run_sources` row
  holds the url, title, extracted text and extractor, and belongs to one run.
  The extracted text is that run's snapshot, and a re-run fetches again, so a
  shared `sources` table would only save duplicated text at the price of a
  second table and a question of when a page is stale. Position is unique within
  the run.
- Design call, documents: `run_documents.kind` is `affirmations` (the
  reference document of an affirmations run), `semantic`, and the two analyses
  the Python pipeline produces, `source_analysis` and `document_analysis`. A run has at
  most one of each kind.
- Design call, the state of a run: `status` is `running`, `succeeded` or
  `failed`; the creation time is the start. Two checks tie the columns
  together: `finished_at` is set exactly when the run is no longer running,
  and `failure_message` exactly when it failed. A run that fails before it
  stores anything is still stored.
- Design call, rejected affirmations stay. An `affirmations` row is one
  generated text for a grammatical combination, with a `position` that counts
  the combination's affirmations across all attempts, so it never repeats in a
  run. An `affirmation_validations` row is one verdict: the generation
  `attempt` (from 1), the `criterion` (`grammar` or `subject`, the Python pipeline's two
  validators), `valid` and an optional `reason`. An affirmation is kept when it
  has verdicts and every one is valid; there is no stored flag, so nothing can
  disagree with the verdicts. Verdicts are never updated, so that table has no
  `updated_at` or `updated_by` (the other tables do; the longest base comment
  line also would have broken the 120-character sqlfluff limit there).
- `language_model_calls` has the stage, the tier, a model and the temperature, and the
  three token counts as the inference service reports them (`total_tokens` is
  not forced to equal the sum, since a provider may count reasoning tokens
  apart). Calls of a run sort by `id`, a uuidv7. `addCall` takes the model id as
  OpenRouter names it and adds the `models` row the first time.
- A run points at the `subjects` supertype with one `subject_id` (RESTRICT), an
  affirmation at its `grammatical_combinations` row (RESTRICT) and a call at its
  model (RESTRICT). A run's own rows go with it (CASCADE).
- Migration enum types are schema-qualified (`"affirmancy"."language_model_call_tier"`),
  which is what the TypeORM generator writes. Keep it when you regenerate.

## Seeding order

Foreign keys point backwards, but the astrology tables gained links to
elements and metals later, so the seed order is not the module order. Every
module's service has a public `seed(entityManager)`, and the CLI seed command
runs all nine in one transaction, in this order (the full-database test
`full-seeding.service.integration.test.ts` runs exactly this twice and
compares every table):

1. `SubjectService.seed` (the categories).
2. `ElementService.seed` (lookups, worlds, colors, metals, numbers, gemstones,
   elements and their compositions).
3. `AstrologyService.seed` (planets with their metal, signs with their element).
4. `KabbalahService.seed` (Solfeggio, chakras, Sefirot, Hebrew letters, runes;
   reads colors, elements and worlds from step 2 and planets and signs from
   step 3).
5. `CardService.seed` (suits, ranks and decans, tarot and Lenormand cards; reads
   elements from step 2, signs, planets, asteroids, modalities and polarities
   from step 3, and chakras, Sefirot and Hebrew letters from step 4).
6. `BodyService.seed` (body regions; reads signs from step 3).
7. `HandService.seed` (fingers, hand regions, phalanges, palm lines; reads
   planets from step 3).
8. `ChristianityService.seed` (spheres, sins, virtues, choirs; reads nothing
   outside its own tables).
9. `GrammarService.seed` (independent of every other module).

Steps 6 to 9 need only steps 1 to 3 (8 and 9 need only step 1), so their
relative order is free; steps 1 to 5 must stay as listed.

`AstrologyService` reads elements and metals by name with
`SubjectService.loadDetails` and never imports `ElementModule`, so there is no
module cycle; seeding it first fails naming the missing row
(`element-seeding-order.service.integration.test.ts`). A later module whose
table links to an earlier module's rows follows the same rule: seed the target
first, read it with `loadDetails`, and add the module to this list.

Inside `KabbalahService.seed` the order is explicit and has no cycle: Solfeggio
tones, then chakras (which link to a tone), then Sefirot (which link to a
chakra), then Hebrew letters (which link to two Sefirot), then runes
(`kabbalah-seeding-order.service.integration.test.ts` covers seeding it before
the elements and before astrology).
