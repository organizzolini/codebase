# AffirmancyDb: NestJS Database Project

## Database source

- Keep each TypeORM entity in its own `<entity>.entities.ts` file under `src/`, with a
  table name, a table comment and a `<table>_natural_key` unique constraint.
- Register entities in `DATABASE_ENTITIES` in
  `src/modules/database/data-source.constants.ts`.
- Keep project migrations under `migrations/`; the runtime never runs or
  synchronizes them.
- Preserve project-specific entities and migrations when updating shared
  configuration.

## Module layout

Every folder directly under `src/modules` is a domain with its own Nest module,
service, constants, types and service unit test, because the conformetry
`nestjs-service-module` template reads each one as a module instance and the
`nestjs-database-project` template fixes `database` and its data source file.
A domain nests the domains and entities that belong to it under its own
`modules` folder, one level at a time, and an entity folder holds
`<name>.entities.ts` as the `nestjs-entity-module` template writes it. There
are no grouping folders: nest a unit under the one that uses it, within the
default codometer Directory Breadth limit of eight entries, and keep unit and
integration tests co-located beside the service they test. The domains are:

- `database`: the data source, the number transformers and the nested
  `database-seeding` module (`DatabaseSeedingService.slugify`).
- `grammar`: the grammars, `grammatical-axis` (the
  `GrammaticalAxis` and `GrammaticalExample` bases and the seed constants, with
  each axis nested in its own folder beside its example table), and the nested
  `generation` domain, the affirmations, because an affirmation is generated in
  one grammar. The form holds the mood, because only a finite form takes one;
  the form and the other seven axes sit side by side.
- `subject`: the `Subject` base, `SubjectService` (`findSubject`,
  `subjectEntityOf` and the seeding helpers), the subject type list and the
  lookup base, with the eight subject domains nested under
  `subject/modules/subject/modules`:
  - `astrology`: its entities, each nested under the one that uses it: the
    sign holds the modalities, polarities and sign decans (which co-locate the
    decans), the planet holds the weekdays, and the aspect holds the aspect
    classes, beside the asteroids, nodes and houses.
  - `body`, with the nested `hand` and `chakra` domains.
  - `card`: the tarot and Lenormand cards and their lookups. It sits beside the
    other subject domains, not under astrology, because it links to astrology,
    Kabbalah and the chakras and is none of their parts.
  - `christianity`: sins, virtues and the angelic choirs.
  - `element`: the element holds its compositions and operators, and the color
    holds the gemstones, beside the directions, seasons, times of day, metals
    and the number subject.
  - `kabbalah`: the Sefirot, the Hebrew letters and their classes, with the
    nested `kabbalah-world` domain, because the elements link to the worlds.
  - `music`: pitches, hexachords and the Guidonian hand, with the nested
    `solfeggio` domain, because the Solfeggio tones are musical.
  - `rune`: the runes, with the nested `rune` and `rune-aett` domains.

`src/modules` holds `database`, `grammar` and `subject`, plus its `.gitkeep`,
which the template requires.

## Natural keys

Every table declares `@Unique("<table>_natural_key", …)` on its own class, and
`database.service.unit.test.ts` fails when one does not. The key says which row
is the same in two databases, so it never names the random `id`:

- A subject, lookup or grammatical axis: `slug`. `Subject`, `LookupBase` and
  `GrammaticalAxis` pass `unique: false` to `Sluggable`, because a base cannot
  name its subclass' table, so a new subclass must declare the key itself.
- An example: its parent and `rank`.
- `grammars`: the nine axis links, which is how the seed finds a grammar.
- `element_compositions`: the element. A link unique on its own is a
  `@ManyToOne` with `@Unique`, since `@OneToOne` adds a second, unnamed one.
- `guidonian_hand_position_syllables`: the position and the hexachord.
- `affirmations`: the thread, the grammar and the `rank`. Never merge this table
  between databases seeded apart: `subject_id` has no foreign key, so a merge
  copies it untranslated.

## Entity relationship diagram

Run `nx run affirmancy-db:erd:write` to update
`documentation/entity-relationship-diagram.md`. Run
`nx run affirmancy-db:erd:check` to verify it. Do not edit the generated
content between the PostgreSQL entity relationship diagram markers.

## Grammar

`src/modules/grammar` holds the nine grammatical axis tables and their
`<axis>_examples` child tables (each pair in its axis' folder under
`src/modules/grammar/modules/grammatical-axis/modules`, extending the
`GrammaticalAxis` and `GrammaticalExample` bases), and `grammars`, which chooses one
value or none on each axis. An axis row has a Title Case `name` ("Future in the
Past"), a kebab `slug` that the seed derives from it, and a `note` saying what the
value means; an example is ranked from 1 within its value. `GrammarService.seed(entityManager)` fills them from the
`*.constants.ts` seed modules, exported from the Python `grammars.py`. It runs
in the caller's transaction and writes only what differs, so a second run changes
nothing, and it never deletes.

A `grammars` row has a Title Case `name` and a unique kebab `slug` too, built at
seed time by `GrammarService.describeGrammarName` (a column cannot
read other tables, so it is not a generated column). It joins the chosen values
in the order of `GRAMMAR_NAME_ORDER` (person, number, polarity, deixis, tense,
aspect, voice, mood, form), says "First Person" for the person, and drops
"Finite" when a mood is set: "First Person Singular Present Simple Active
Indicative". The example tables, `element_compositions` and `affirmations` have
no name: each is identified by its parent and a rank or a position, and a name
would only repeat them.

TypeORM cannot declare `NULLS NOT DISTINCT`, so the `grammars_natural_key`
constraint in the initial migration carries it by hand, along with the lock and
statement timeouts squawk wants. Repeat both edits in any migration that touches
it, and keep the `grammar.service.integration.test.ts` cases that prove
them.

Databases hold affirmations that must survive, so never regenerate a migration:
when the schema changes, add one with `affirmancy-db:migration:generate` against a
scratch database, never `affirmancy_development`. Setting
`AFFIRMANCY_POSTGRES_DATABASE` points the command at the scratch database. The
generate target also runs `eslint --fix` over the project; format the migration by
hand instead, then run `sqlfluff-format:write` for the extracted SQL.

`1798863600000` only names the natural keys: it renames 60 constraints and adopts
ten unique indexes, so it reads no row. It locks every table for a moment, and
gives up after 10 seconds behind a running generation. `database.service.integration.test.ts`
runs every migration up and down, proves the rows of four tables survive, and fails when the
entities would change anything.

## Subjects

A subject is a thing the affirmations are about: a tarot card, a rune, a chakra.
Every kind of subject is its own table (TypeORM concrete table inheritance):
the abstract `Subject` in `src/modules/subject/modules/subject/subject.entities.ts`
is not an entity, it only declares the shared columns (`name`, `rank`, `slug`,
and the symbolic ones, one of which, `emoji`, is required), and each kind extends it with `@Entity` and adds
only its own columns and links. There is no `subjects` table and no categories
table, so a link from one subject kind to another is a real foreign key to the
target's own table, and shows in the diagram. In each table the slug and the name
are unique, and so is the `rank` (a deferrable constraint, checked at commit, so
a seed in a transaction may shift or swap ranks). The `emoji` is not null and
unique in each table the same way. No emoji repeats across subject tables either:
a database constraint cannot span tables, so
`testing/database-seeding.integration.test.ts` asserts it over every seeded subject
(ignoring the variation selector U+FE0F), and that every subject has a non-empty
emoji and `note`. Where Unicode has no spare emoji, a subject uses a pair (a
keycap digit pair for numbers 11 to 32, a suit emoji and a keycap for the minor
arcana, a finger and a keycap for the phalanges, an octave keycap and a clock
face for the 128 pitches, a clock and a digit for the minor aspects). `seedSubjects` throws on two seeds that share a name or a slug.

The list of subject types comes from the code: `SUBJECT_ENTITIES` in
`subject.constants.ts` names every concrete class that extends `Subject`, and
each class states `static readonly subjectType`, its kebab case singular name
(`tarot-card`, `sefirah`; the number class `NumberSubject` is `number`).
`SUBJECT_TYPES` and the `SubjectType` union follow from it. The type list drives
the seeding order, the CLI `--type` flag, the address `<type>/<slug>`, the
prompts and the thread metadata `subjectType`. A new kind of subject is a new
class that extends `Subject`, listed in `SUBJECT_ENTITIES` and
`DATABASE_ENTITIES`; `subject.service.unit.test.ts` fails when the two lists
disagree.

- `SymbolicEntity` declares the nullable columns `note` and `symbol`,
  once. `Subject` adds a required `emoji` and `LookupBase` an optional one;
  `Subject` and `LookupBase` (extended by every
  lookup table: season, suit, rank and the rest, which add nothing but a unique
  `name` and a unique kebab `slug`) both extend it. Put these columns on those
  bases, never per table. A subject's `note` is one or two short sentences saying
  what the subject is, and every seeded subject states one: a sentence of at least
  four words that ends in a full stop. Values are stored exactly as given, variation
  selectors included. A `symbol` is a text character, never an emoji: it carries no
  U+FE0F, and a character that shows as an emoji by default (the zodiac glyphs) is
  followed by U+FE0E (U+2648 to U+2653 and U+26CE, Ophiuchus, are such glyphs: the
  text selector is the only way to ask for text, and no other zodiac code points
  exist). It is null where Unicode has no real character for the subject;
  `testing/database-seeding.integration.test.ts` asserts all of this over every table
  with a `symbol`, lookups included, not only the subject tables. A coloured circle or
  square is an emoji only for a color, never for a weekday or anything else.
- Postgres checks the text columns, declared with `@Check` on the base classes so
  each concrete table gets its own copy of the constraint (same name in each table).
  The patterns are in `database.constants.ts`. `slug_kebab_case`:
  `^[a-z0-9]+(-[a-z0-9]+)*$`, on `Subject`, `LookupBase`, `GrammaticalAxis` and `Grammar`.
  `emoji_characters`: one or more units, each a keycap (`[0-9#*]` U+FE0F U+20E3) or pictographs
  (U+1F000 to U+1FAFF without the alchemical U+1F700 to U+1F77F, the U+2600 to U+27BF,
  U+2300 to U+23FF and U+2B00 to U+2BFF blocks, some arrows, and a few single code
  points), each with optional U+FE0F and skin tones, joined by U+200D; flags are two
  regional indicators. It is on `Subject`, `LookupBase`, `Grammar` and `Solfeggio`'s
  `interval_emoji` (null passes). The block ranges let through some non-emoji
  pictographs such as the planet glyphs; the check blocks letters, digits, white
  space and punctuation, not every text glyph. `symbol_text_characters`: one or
  more characters, none white space, U+FE0F or in U+1F300 to U+1F6FF and U+1F780 to
  U+1FAFF (null passes); ASCII letters and digits stay legal, because aspect symbols
  such as `N2` and the number symbols are ASCII. A bare default-emoji code point such
  as U+2648 without U+FE0E is not caught by the check, only by the seeded symbol test.
  `symbolic.entities.integration.test.ts` inserts accepted and rejected values.
- Seed through `SubjectService`, never with a second helper. A module's seed
  builds its rows and calls, inside the caller's transaction:
  - `seedSubjects(entityManager, SubjectEntity, seeds, columnsOf)` with
    `SubjectSeed` rows (`name`, `rank`, optional `slug`, required `emoji` and `note`,
    optional `symbol`); `columnsOf(seed)` states every column of the kind, links
    included. It returns the rows by name, so a later seed can link to them.
  - `seedLookups(entityManager, LookupEntity, seeds)` with `LookupSeed` rows
    (`name`, optional `emoji`, `note` and `symbol`); returns the rows by name.
  - `loadSubjects(entityManager, SubjectEntity)` reads an earlier module's
    subjects by name, to link to. `SubjectService.requireRow` and `linkedRow`
    read a named row from the maps these return.
  A `name` is a Title Case display name (a, an, and, as, at, but, by, for, in, nor,
  of, on, or, the, to and up stay lower case unless first or last), and the slug is
  `slugify(name)` unless a subject seed states one, as the houses, choirs, worlds,
  chakras, runes and sefirot do to keep a short slug. `toTitleCase` in `testing/title-case.ts`
  checks Title Case and `DatabaseSeedingService.slugify` derives slugs; `testing/database-seeding.integration.test.ts` fails
  on a name that is not Title Case, unless the allow-list there gives a reason.
  Both match an existing row (subjects by slug within their table, lookups by
  slug), write only what differs, never delete, and treat an omitted symbolic
  field as null, so a seed states the whole row. The existing row is read with
  its links as ids, so `columnsOf` and a lookup's `columns` state every link: one
  left out would be saved as an id.
- Register new entities in `DATABASE_ENTITIES`; migrations load from the
  `migrations/` folder.
- Tests start from `testing/affirmancy-database.fixture.ts`:
  `startAffirmancyDatabase({ extraEntities, extraProviders })` returns the
  migrated `DatabaseTestingModule` with `SubjectService` resolvable, and
  `findSubjectNamed(database, subjectType, name)` reads a subject. Mirror
  `subject.service.integration.test.ts`: seed twice and compare every row, drift
  repair, and the uniqueness constraints.

## Astrology

`src/modules/subject/modules/subject/modules/astrology` holds the tables of the astrology sign, planet, node,
asteroid, aspect and house subjects, and of the modality, polarity and weekday
subjects, plus the `aspect_classes` lookup (Major, Minor), and of the
`astrology_decans` (the First, Second and Third Decan) and `astrology_sign_decans`
(36 rows, each joining a sign, a decan and a ruling planet) subjects.
`AstrologyService.seed(entityManager)` runs after `ElementService.seed`, in the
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
  `subjects.py` names Positive (rank 1) and Negative (rank 0). The Python rows
  stay, and Active maps to Positive, Passive to Negative: the seeds carry the
  workbook's emoji and note on those two rows.
- An aspect holds `angle` (numeric, two places) and the fraction of a circle as
  numerator and denominator (checked positive; the angle is checked below 360).
  `subjects.py` lists a second Tredecile (rank 17, a duplicate slug, with the angle of a
  3/7 aspect); it is dropped, and Decile and Undecile take ranks 17 and 18.
- Nodes come from `ASTROLOGY_NODES`, which `subjects.py` leaves out of its
  `SUBJECTS` list. The workbook's Rising and Falling points are not imported.
- Each house keeps the name `subjects.py` gives it (such as "First House
  (Ascendant)"); the workbook rows were matched by rank.

## Elements, colors and materials

`src/modules/subject/modules/subject/modules/element` holds the tables of the element, color, metal,
gemstone and number subjects, the lookups `seasons`,
`time_of_days`, `directions` and
`element_operators`, and `element_compositions`.
`ElementService.seed(entityManager)` goes through `SubjectService` like every
other module. The seed modules were generated from the specification's data;
keep emoji and symbols byte-exact.

- Only the four primary elements link to a season, time of day, direction, world
  and operator (the workbook's "dignity" word). A compound element links only
  to a festival season (Energy, Time, Space and Matter) and has one
  `element_compositions` row: its two primaries and an operator. The operator
  lookup carries the sign (`*` strengthen, `-` weaken, `+` support, `/` neutral).
- Design calls: the compound elements are ranks 5 to 20, after the four
  `subjects.py` elements; Aqua and Purple are colors 13 and 14, because the
  workbook's links use them, and the workbook's Grey is Gray; the number table
  is the class `NumberSubject`, so it does not shadow the global `Number`;
  a gemstone's rank is its birth month, and `month` is checked 1 to 12; the
  Sand symbol is stored as the workbook gives it (`🜁🜃`, with no operator).
- Kabbalah worlds keep the `subjects.py` names ("Atziluth (Emanation)").
  Pink, Indigo, Violet, the gemstones and the numbers have no emoji in the
  workbook, so the seeds choose one (every subject needs a distinct one).

## Kabbalah, chakras, Solfeggio and runes

Five domains hold these tables, each with its own service and the same
`seed(entityManager)` that goes through `SubjectService` like every other
module; the seed modules were generated from the specification's data (keep
emoji, Hebrew letters and rune glyphs byte-exact):

- `src/modules/subject/modules/subject/modules/kabbalah` holds the Sefirah and Hebrew letter subjects and the
  lookup `hebrew_letter_classes` (Mother, Double, Simple), and nests
  `kabbalah-world` (`KabbalahWorldService`), whose four worlds the elements
  link to, so it seeds first.
- `src/modules/subject/modules/subject/modules/body/modules/chakra` holds the chakras (`ChakraService`).
- `src/modules/subject/modules/subject/modules/music/modules/solfeggio` holds the Solfeggio tones
  (`SolfeggioService`); the chakras link to them.
- `src/modules/subject/modules/subject/modules/rune` holds the runes and the lookup `rune_aetts`
  (`RuneService`), nested as `rune` and `rune-aett`.

- Table names come from the naming strategy, which pluralizes every name:
  `sefirahs` (not `sefirot`), `solfeggios`, `chakras`, `hebrew_letters`, `runes`.
  The subject type of the Sefirot is `sefirah`.
- Subject names and slugs are the `subjects.py` ones ("Kether (Crown)",
  "Root Chakra (Muladhara)", "Fehu (Wealth)", and the letters He, Tet, Kaf,
  Tsadi, Qof, Tav); the workbook's spellings (Heh, Teth, Kaph, Tzaddi, Qoph, Tau)
  were matched by rank. The Hebrew letter glyph and the rune glyph are the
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

`src/modules/subject/modules/subject/modules/card` holds the tables `tarot_cards` and `lenormand_cards`
and the lookups `card_decks`, `card_suits` (the four suits and the Major
Arcana), `playing_card_suits` and `card_ranks`; the decan subjects
they link to live in the astrology module (see "Astrology").
`CardService.seed(entityManager)` goes through `SubjectService` like every
other module; the seed modules were generated from the specification's data
(keep emoji, including variation selectors and joiners, byte-exact). It reads
elements, signs, planets, asteroids, modalities, polarities, chakras, Sefirot
and Hebrew letters by name with `loadSubjects` and never imports their modules.

- Names, slugs and rank are the `subjects.py` ones: majors 0 to 21, then the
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
  three shapes: a major arcana has a Hebrew letter and no rank, sign decan, sign or
  planet; a pip card (two to ten) has a rank and a sign decan and no sign or planet;
  an ace or court card has a rank and its own sign and planet. A card's sign decan
  and letter are each unique, and so is a suit and card rank pair. A card links its `CardRank` through `cardRank` (column `card_rank_id`), so a subject `rank` is never ambiguous. The check cannot
  read the rank, so the seed tests assert that the pips are exactly ranks two
  to ten.
- A major arcana links to its Hebrew letter and its element, planet or sign is
  whatever the letter's class governs (Mother an element, Double a planet,
  Simple a sign), reached through the letter. The workbook's sign and planet
  for majors (the Fool as Aquarius and Uranus) are not stored: the Golden Dawn
  letter link replaces them, so the Fool maps to Aleph, which is Air, and no
  outer-planet sign is stored. The card's own element, modality, polarity and
  chakra are stored as the workbook gives them. Golden Dawn sources: see
  "Kabbalah, chakras, Solfeggio and runes".
- A pip card links to an astrology sign decan (`astrology_sign_decan_id`), and its
  sign and planet are the sign decan's. There are only three astrology decans: the
  First, Second and Third Decan (`astrology_decans`, ranked 1 to 3, roughly days 1
  to 10, 11 to 20 and 21 to 30 of a sign), and they live in
  `src/modules/subject/modules/subject/modules/astrology/modules/astrology-sign/modules/astrology-sign-decan` alongside the 36 astrology sign decans (`astrology_sign_decans`,
  named "First Decan of Aries" and so on, ranked 1 to 36 in zodiac order). A sign
  decan joins a sign, an astrology decan (`astrology_decan_id`) and a ruling planet,
  all not null, and a sign and a decan are unique together. They are the Golden Dawn
  ones and match the Chaldean order computation; every pip's workbook sign and planet
  equals its sign decan's.
- Design call, the Lenormand sign and ruler: a Lenormand card has a nullable
  `sign_id`, a nullable `planet_id` and a nullable `asteroid_id`, and the check
  `lenormand_card_planet_or_asteroid` allows at most one of the planet and the
  asteroid. The ruler is a planet (Mercury) or an asteroid (Lilith, Chiron), and
  both already are subjects in their own tables, so each stays a real foreign
  key and a join away; a jsonb value or a polymorphic id and kind pair has no
  foreign key, and a ruler supertype table would need a new table over two
  seeded subject types and a change to the astrology module. At most one, not
  exactly one, is the owner's ruling (the check mirrors the "exactly the
  matching link" pattern of the Hebrew letters, but looser), and the seed tests
  assert that all 38 cards have exactly one. The sign is null only for the Cross,
  whose workbook cell reads Lilith, which is not a sign, so only its planet link
  is kept. Every Lenormand card also stores its Sefirah, and a playing card (a
  suit and a rank, the Ace to Ten, Jack, Queen and King of its suit).
- The Man and the Gentleman, and the Woman and the Lady, are separate cards
  with the same playing card and opposite polarity, as the workbook has them.
- Seeding order: `CardService.seed` runs after the Kabbalah step (see "Seeding
  order"); inside it the lookups come first (suit, playing-card suit, rank;
  the astrology sign decans are already seeded by `AstrologyService`), then the tarot cards, then the Lenormand cards
  (`card-seeding-order.service.integration.test.ts` covers seeding it before
  the elements and before the kabbalah tables).

## Body, hand and Christianity

Three small modules hold the last seven kinds of subject, none of which is
in `subjects.py`: the seed data (checked against the sources named below) is
their whole source, and the seed modules were generated from it with a
throwaway script (keep emoji and variation selectors byte-exact). Every
subject row also has the symbolic columns from `SymbolicEntity`; the
workbook has no notes for these sheets, so the notes and
any missing emoji are written for this project.

- `src/modules/subject/modules/subject/modules/body`: `body_regions` (12 regions of the zodiac man). A region
  links to the sign that rules it (not null, unique, RESTRICT): Aries head,
  Taurus neck, Gemini arms, Cancer chest, Leo heart, Virgo stomach, Libra lower
  back, Scorpio genitals, Sagittarius thighs, Capricorn knees, Aquarius ankles,
  Pisces feet. Each is a primary or secondary association of its sign in the
  [Zodiac Man](https://en.wikipedia.org/wiki/Zodiac_Man) table; the workbook's
  regions 5 and 6 were swapped, and this is the corrected order. Regions have
  no Latin name, so the table has no such column. `BodyService.seed` reads the
  signs with `loadSubjects` and never imports the astrology module.
- `src/modules/subject/modules/subject/modules/body/modules/hand`: `hand_regions`, `hand_phalanxes`, `palm_lines` and the
  `hand_fingers` lookup (Thumb, Pointer, Middle, Ring, Pinky). `palm_lines` holds
  the 17 traditional lines (Life, Head and Heart first, then Fate, Sun, Mercury and
  the minor lines), ranked in that order. A region has a
  nullable finger and a nullable planet, each unique: the five mounts have both
  (Thumb Venus, Pointer Jupiter, Middle Saturn, Ring the Sun, Pinky Mercury),
  the Side (the outer edge opposite the thumb, the Mount of Luna) has the Moon
  and no finger, and the Palm and the Back have neither. Standard palmistry
  guides give these mount planets; one disagrees on where Apollo sits. A
  phalanx is a finger plus a `position` of 1 to 3 (a joint along the finger, so not a `rank`) (checked, unique with the
  finger), named "First Pointer Phalanx". Position 1 is the tip of the finger and
  3 the base. The hand has 15 phalanges: the thumb gets three too (will, logic and
  love), the third being the base over the first metacarpal, which the Thumb Mount
  region covers on the palm. Each phalanx has a required `planet` (`planet_id`,
  RESTRICT), the traditional finger ruler (Pointer Jupiter, Middle Saturn, Ring the
  Sun, Pinky Mercury, Thumb Venus), and a nullable `sign` (`sign_id`, RESTRICT), a
  modern correspondence, not an ancient one: tips are cardinal signs (Aries, Cancer,
  Libra, Capricorn for pointer to pinky), middles fixed (Taurus, Leo, Scorpio,
  Aquarius) and bases mutable (Gemini, Virgo, Sagittarius, Pisces); the thumb has
  no sign. The workbook has no emoji for phalanges or palm lines, so the seeds
  choose them. `HandService.seed` reads planets and signs with `loadSubjects`.
- `src/modules/subject/modules/subject/modules/christianity`: `sins`, `virtues`, `angelic_choirs` and the
  `angelic_choir_spheres` lookup (First, Second, Third). A sin links to its virtue (not
  null, unique), and the pairs are the usual ones: Pride and Humility, Envy and
  Kindness, Wrath and Patience, Sloth and Diligence, Greed and Charity, Gluttony
  and Temperance, Lust and Chastity. The workbook paired Envy with Patience and
  Wrath with Kindness; each emoji stays with its own sin or virtue (Envy keeps
  the eyes, Wrath the anger symbol) and the Latin names carry the three
  corrected spellings. A choir has a Latin name and a sphere, in
  Pseudo-Dionysius order: the subject `rank` runs 9 (Seraphim) down to 1
  (Angels), three to a sphere (First 9 to 7, Second 6 to 4, Third 3 to 1). The
  workbook's Ophanim is the Thrones, so both names are kept ("Ophanim
  (Thrones)"), as are Authorities (Powers) and Principals (Principalities).
  Sins, choirs and virtues deliberately link to no planet, chakra or Sefirah:
  traditions disagree. `ChristianityService.seed` links only within its own
  tables and needs nothing from another module.
- `src/modules/subject/modules/subject/modules/music`: `pitches`, `hexachords`, `guidonian_hand_positions` and the
  join `guidonian_hand_position_syllables`, which is not a subject and is not in
  `SUBJECT_ENTITIES`. `pitches` has 128 rows, one per MIDI note number from 0
  (C-1) to 127 (G9), the standard scale: it covers the piano (A0 to C8), the
  whole flute family (piccolo to the contrabass and hyperbass flutes) and the
  pipe organ, including the 32-foot (C0) and 64-foot (C-1) ranks. Pitches 0 to
  15 sound below 20 hertz and are infrasonic; their notes say so.
  Columns: `midi_note_number` (unique), `pitch_class` 0 to 11,
  `octave` (scientific pitch notation, -1 to 9), `letter`, `sharp_name` and `flat_name`
  (equal on a natural), and `frequency_hertz`, the 12-tone equal temperament value
  `440 * 2^((midi - 69) / 12)` to four decimals (C-1 8.1758, A0 27.5, C4 261.6256,
  A4 440, C8 4186.009, G9 12543.854). Sharps and flats are columns, not rows; `symbol` is the sharp or
  flat glyph where the row has one. Every row needs a distinct emoji and 128 do not
  exist, so the scheme is the octave as a keycap digit and the pitch class as a
  clock face (C4 is a 4 keycap and the twelve o'clock face); octave -1 has no digit
  keycap, so it is a minus sign and a 1 keycap (C-1 is `➖1️⃣🕛`), and its slugs
  read `c-minus-1` so they cannot meet the slugs of octave 1. Pitches carry no
  fixed-do syllable: the solfege is moveable, with Do, Re, Mi, Fa, Sol, La and Ti,
  and Guido of Arezzo's "ut" is today's Do. `hexachords` has three rows (Natural
  on C, Hard on G, Soft on F; the traditional names are naturale, durum and
  molle). The syllable a position takes in a hexachord is derived in code from
  the hexachord's starting letter and stored in the join, unique on position and
  hexachord (C is Fa in the Soft and Do in the Natural hexachord); a unit and an integration
  test check every position against the syllables of its medieval name in the
  Wikipedia hexachord table. Guido never used Ti. `guidonian_hand_positions` has
  all 20 positions of the traditional hand, Gamma ut (G2, MIDI 43) to ee (E5, MIDI
  76); a position names its pitch and the phalanx it sits on, with an optional
  `alternate_pitch` for the two b positions (B natural, with B flat as the alternate).
  Wikipedia is the only source. It places positions 1 to 4 (thumb tip, thumb
  knuckle, thumb base, index base), position 19 (dd, the middle joint of the middle
  finger) and position 20 (ee, the back of that joint), and says the notes
  spiral counterclockwise and that placement varies between sources. Positions 5
  to 18 follow the standard diagram reading of that spiral, and several positions
  share a phalanx because the hand has fewer phalanges than notes; each such
  note says so. The hand names relative notes, so nothing ties its
  syllables to the modern "Solfeggio frequencies" popularly attached to Do, Re and
  Mi; those stay on no table here and carry a different provenance.
  `MusicService.seed` reads phalanges and the Solfeggio with `loadSubjects`.
- Design calls. The one-to-one links (sign, virtue, finger, planet) are
  unique, so a plain update can never point two rows at one target. A seed
  repairs drift row by row, so a seed correction that swaps two such links
  (as Leo and Virgo, or Envy and Wrath, were swapped in the workbook) has to
  go in a migration, not in a reseed. The Side's planet is the Moon, and
  `hand_regions.planet_id` is unique, so Luna sits on exactly one region. Table
  names: `hand_phalanxes` (the naming strategy pluralizes `phalanx` that way).

## Affirmations and runs

`src/modules/grammar/modules/generation` holds the only table the pipeline writes:
`affirmations`, the sentences that passed validation. Nothing else about a run is
stored in a table. A run is one LangGraph thread, and its sources, documents, model
messages, failed attempts, verdicts and token usage live in the LangGraph
Postgres checkpoints, found by the run's `thread_id` (a UUID the caller
generates). The tables LangGraph creates for its checkpoints stay out of the entities and the diagram.

`GenerationService` is the only way the graphs write `affirmations`: inject it
(through `GenerationModule`, which `DatabaseModule` exports) and never write the
table with a repository.

- `addAffirmations({ subjectId, subjectType }, threadId, { grammarId, texts })`
  first checks that the table `subjectType` names holds `subjectId`, throwing
  when it does not, then stores one grammar's passing texts in a single statement, numbering them
  from 1 in the order given, and returns the new ids. An empty `texts` stores
  nothing. Call it once per grammar and run: a second call for the same
  thread and grammar repeats ranks 1 and fails on the unique constraint.
- An affirmation has `subject_type` and `subject_id` (a plain `uuid`), `grammar_id`
  (RESTRICT) and `thread_id`, a plain `uuid` column with no foreign key because
  it names a checkpoint thread, not a row. `subject_type` is the Postgres enum
  `affirmation_subject_type`, built from `SUBJECT_TYPES`, so an unknown type is
  rejected (`22P02`). `subject_id` has no foreign
  key either: it points into a different table for each type, and a database
  foreign key cannot choose its table. `GenerationService.addAffirmations`
  checks the subject exists, and deleting a subject does not stop at its
  affirmations, so delete through code that also removes them. Unique
  `affirmations_natural_key` is `(thread_id, grammar_id, rank)`, and `rank` is checked
  `>= 1`. `(subject_type, subject_id)` is indexed; the unique constraint's
  index serves `thread_id`.
- The earlier design stored runs, sources, documents, model calls, models and
  verdicts in six tables with six enumerations; they are gone, and only passing
  texts are kept. `database.service.integration.test.ts` checks the
  `affirmations` columns and constraints.
- Migration enum types are schema-qualified (`"affirmancy"."name"`), which is what
  the TypeORM generator writes.

## Seeding order

Foreign keys point backwards, but the elements link to the Kabbalah worlds, the
astrology tables link to elements and metals, and the chakras link to the
Solfeggio tones, so the seed order is not the module order. Every module's
service has a public `seed(entityManager)`, and the CLI seed command runs all
thirteen in one transaction, in this order (the full-database test
`testing/database-seeding.integration.test.ts` runs exactly this twice and
compares every table):

1. `KabbalahWorldService.seed` (the four worlds; reads nothing).
2. `ElementService.seed` (lookups, colors, metals, numbers, gemstones,
   elements and their compositions; reads the worlds from step 1).
3. `AstrologyService.seed` (planets with their metal, signs with their element,
   astrology decans and sign decans).
4. `SolfeggioService.seed` (the tones; reads nothing).
5. `ChakraService.seed` (chakras; reads colors and elements from step 2 and the
   tones from step 4).
6. `KabbalahService.seed` (Sefirot and Hebrew letters; reads colors and
   elements from step 2, planets and signs from step 3 and chakras from step 5).
7. `RuneService.seed` (rune aetts and runes; reads nothing).
8. `CardService.seed` (suits, ranks, tarot and Lenormand cards; reads
   elements from step 2, signs, planets, asteroids, modalities and polarities
   from step 3, and chakras, Sefirot and Hebrew letters from steps 5 and 6).
9. `BodyService.seed` (body regions; reads signs from step 3).
10. `HandService.seed` (fingers, hand regions, phalanges, palm lines; reads
    planets from step 3).
11. `ChristianityService.seed` (angelic choir spheres, sins, virtues, angelic
    choirs; reads nothing outside its own tables).
12. `MusicService.seed` (pitches, hexachords, Guidonian hand positions and
    their syllables; reads the tones from step 4 and the phalanges from
    step 10).
13. `GrammarService.seed` (independent of every other module).

Steps 7 and 9 to 13 need only the steps they read, so their relative order is
free except that step 12 follows 4 and 10; steps 1 to 6 and 8 must stay as
listed.

`AstrologyService` reads elements and metals by name with
`SubjectService.loadSubjects` and never imports `ElementModule`, so there is no
module cycle; seeding it first fails naming the missing row
(`element-seeding-order.service.integration.test.ts`). A later module whose
table links to an earlier module's rows follows the same rule: seed the target
first, read it with `loadSubjects`, and add the module to this list
(`kabbalah-seeding-order.service.integration.test.ts` covers seeding the
Sefirot before the elements and before astrology).

## The seeding contract

Every seeding service, and `GrammarService` with them, has the same shape:

- One public `seed(entityManager): Promise<void>`, which runs in the caller's
  transaction, adds and updates but never deletes, and writes only what
  differs, so a second run changes nothing.
- One private method per table, named `seed<Plural>` after the table (a lookup
  or a subject alike), that takes `(entityManager, links)`. `links` is one
  object of the `ReadonlyMap`s of rows by name that the table links to, named
  for them, and is left out when the table links to nothing. The method
  returns the rows it seeded by name, for whatever links to them next; a
  join table nothing links to returns nothing.
- Rows another domain seeded are read with `SubjectService.loadSubjects`,
  never by importing that domain's module.
- Seeds go through `SubjectService.seedSubjects` and `seedLookups`, which
  compare with `differsFrom` and check the seeds with `assertDistinct` (no two
  share a name or a slug). A table that is neither a subject nor a lookup (the
  grammar axes, the grammars, the join tables) uses the same two helpers.
- A missing link fails with `requireRow` (or `linkedRow` for a nullable one),
  naming the row.
