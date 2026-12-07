<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/affirmancy/affirmancy-db`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 142 |
| Files | 201 |
| Calls traced | 255 |
| Call stacks | 36 |
| Deepest stack | 7 |
| Stacks through recursion | 0 |
| Unfollowable calls | 1 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | none |

### Call stacks (depth)

**1. `AstrologyService.seed`** — depth ≥ 7 · orphan-root

```text
🚀 AstrologyService.seed(entityManager: EntityManager): Promise<void> [projects/affirmancy/affirmancy-db/src/modules/astrology/astrology.service.ts:179]
   ↳ Loads these subjects in the caller's transaction, after the elements and metals. Idempotent; never deletes.
  └─> AstrologyService.seedPlanets(…): Promise<ReadonlyMap<string, AstrologyPlanet>> [projects/affirmancy/affirmancy-db/src/modules/astrology/astrology.service.ts:86]
     ↳ Seeds the planet subjects with their metal, where they have one.
    └─> SubjectService.seedSubjects(…): Promise<ReadonlyMap<string, Kind>> [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:145]
       ↳ Makes the kind's table hold `seeds` by slug, writing only differences and never deleting.
      └─> SubjectService.update(row: Subject, seed: SubjectSeed, values: Partial<Subject>): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:48]
         ↳ Writes the seed onto the row; true when any value changed.
        └─> differsFrom(existing: object, values: object): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:39]
           ↳ Whether any field in `values` differs from the same field of `existing`.
          └─> some(…)([field, value]: [string, unknown]): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:44]
            └─> comparable(value: unknown): unknown [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:103]
               ↳ Reads a relation as the id of the row it points to, and any other value as itself.
```

**2. `HandService.seed`** — depth ≥ 7 · orphan-root

```text
🚀 HandService.seed(entityManager: EntityManager): Promise<void> [projects/affirmancy/affirmancy-db/src/modules/body/modules/hand/hand.service.ts:96]
   ↳ Loads the hand subjects and the finger lookup in the caller's transaction, after astrology. Idempotent; never deletes.
  └─> HandService.seedRegions(…): Promise<ReadonlyMap<string, HandRegion>> [projects/affirmancy/affirmancy-db/src/modules/body/modules/hand/hand.service.ts:68]
     ↳ Seeds the region subjects with their finger and planet.
    └─> SubjectService.seedSubjects(…): Promise<ReadonlyMap<string, Kind>> [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:145]
       ↳ Makes the kind's table hold `seeds` by slug, writing only differences and never deleting.
      └─> SubjectService.update(row: Subject, seed: SubjectSeed, values: Partial<Subject>): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:48]
         ↳ Writes the seed onto the row; true when any value changed.
        └─> differsFrom(existing: object, values: object): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:39]
           ↳ Whether any field in `values` differs from the same field of `existing`.
          └─> some(…)([field, value]: [string, unknown]): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:44]
            └─> comparable(value: unknown): unknown [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:103]
               ↳ Reads a relation as the id of the row it points to, and any other value as itself.
```

**3. `CardService.seed`** — depth ≥ 7 · orphan-root

```text
🚀 CardService.seed(entityManager: EntityManager): Promise<void> [projects/affirmancy/affirmancy-db/src/modules/card/card.service.ts:171]
   ↳ Loads the card subjects and lookups in the caller's transaction, after the element, astrology and kabbalah seeds.
  └─> CardService.seedCardLookups(entityManager: EntityManager, links: CardLinks): Promise<CardLookups> [projects/affirmancy/affirmancy-db/src/modules/card/card.service.ts:54]
     ↳ Seeds the four lookups, each linking only to earlier rows.
    └─> SubjectService.seedLookups(…): Promise<ReadonlyMap<string, Lookup>> [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:112]
       ↳ Makes `lookupEntity` hold `seeds` by slug, writing only differences and never deleting; returns rows by name.
      └─> SubjectService.updateLookup(row: LookupBase, seed: LookupSeed): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:74]
         ↳ Writes the lookup seed onto the row; true when any value changed.
        └─> differsFrom(existing: object, values: object): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:39]
           ↳ Whether any field in `values` differs from the same field of `existing`.
          └─> some(…)([field, value]: [string, unknown]): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:44]
            └─> comparable(value: unknown): unknown [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:103]
               ↳ Reads a relation as the id of the row it points to, and any other value as itself.
```

<details>
<summary>33 more call stacks</summary>

**4. `ChristianityService.seed`** — depth ≥ 7 · orphan-root

```text
🚀 ChristianityService.seed(entityManager: EntityManager): Promise<void> [projects/affirmancy/affirmancy-db/src/modules/christianity/christianity.service.ts:87]
   ↳ Loads sin, virtue and angelic choir subjects and lookups in the caller's transaction, after the elements.
  └─> ChristianityService.seedSins(entityManager: EntityManager): Promise<ReadonlyMap<string, Sin>> [projects/affirmancy/affirmancy-db/src/modules/christianity/christianity.service.ts:59]
     ↳ Seeds the virtues, then the sins that each link to one.
    └─> SubjectService.seedSubjects(…): Promise<ReadonlyMap<string, Kind>> [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:145]
       ↳ Makes the kind's table hold `seeds` by slug, writing only differences and never deleting.
      └─> SubjectService.update(row: Subject, seed: SubjectSeed, values: Partial<Subject>): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:48]
         ↳ Writes the seed onto the row; true when any value changed.
        └─> differsFrom(existing: object, values: object): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:39]
           ↳ Whether any field in `values` differs from the same field of `existing`.
          └─> some(…)([field, value]: [string, unknown]): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:44]
            └─> comparable(value: unknown): unknown [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:103]
               ↳ Reads a relation as the id of the row it points to, and any other value as itself.
```

**5. `ElementService.seed`** — depth ≥ 7 · orphan-root

```text
🚀 ElementService.seed(entityManager: EntityManager): Promise<void> [projects/affirmancy/affirmancy-db/src/modules/element/element.service.ts:140]
   ↳ Loads the lookups and element, color, metal, gemstone and number subjects in the caller's transaction, after the…
  └─> ElementService.seedGemstones(…): Promise<ReadonlyMap<string, Gemstone>> [projects/affirmancy/affirmancy-db/src/modules/element/element.service.ts:116]
     ↳ Seeds the gemstone subjects with their color and birth month.
    └─> SubjectService.seedSubjects(…): Promise<ReadonlyMap<string, Kind>> [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:145]
       ↳ Makes the kind's table hold `seeds` by slug, writing only differences and never deleting.
      └─> SubjectService.update(row: Subject, seed: SubjectSeed, values: Partial<Subject>): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:48]
         ↳ Writes the seed onto the row; true when any value changed.
        └─> differsFrom(existing: object, values: object): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:39]
           ↳ Whether any field in `values` differs from the same field of `existing`.
          └─> some(…)([field, value]: [string, unknown]): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:44]
            └─> comparable(value: unknown): unknown [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:103]
               ↳ Reads a relation as the id of the row it points to, and any other value as itself.
```

**6. `KabbalahService.seed`** — depth ≥ 7 · orphan-root

```text
🚀 KabbalahService.seed(entityManager: EntityManager): Promise<void> [projects/affirmancy/affirmancy-db/src/modules/kabbalah/kabbalah.service.ts:109]
   ↳ Loads these subjects and lookups in the caller's transaction, after the worlds, elements, astrology and chakras.
  └─> KabbalahService.seedSefirot(…): Promise<ReadonlyMap<string, Sefirah>> [projects/affirmancy/affirmancy-db/src/modules/kabbalah/kabbalah.service.ts:79]
     ↳ Seeds the Sefirah subjects with their Hebrew and Latin names, world, color and chakra.
    └─> SubjectService.seedSubjects(…): Promise<ReadonlyMap<string, Kind>> [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:145]
       ↳ Makes the kind's table hold `seeds` by slug, writing only differences and never deleting.
      └─> SubjectService.update(row: Subject, seed: SubjectSeed, values: Partial<Subject>): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:48]
         ↳ Writes the seed onto the row; true when any value changed.
        └─> differsFrom(existing: object, values: object): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:39]
           ↳ Whether any field in `values` differs from the same field of `existing`.
          └─> some(…)([field, value]: [string, unknown]): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:44]
            └─> comparable(value: unknown): unknown [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:103]
               ↳ Reads a relation as the id of the row it points to, and any other value as itself.
```

**7. `MusicService.seed`** — depth ≥ 7 · orphan-root

```text
🚀 MusicService.seed(entityManager: EntityManager): Promise<void> [projects/affirmancy/affirmancy-db/src/modules/music/music.service.ts:142]
   ↳ Loads the music subjects in the caller's transaction, after the Solfeggio and hand seeds. Idempotent; never deletes.
  └─> MusicService.seedGuidonianHand(…): Promise<ReadonlyMap<string, GuidonianHandPosition>> [projects/affirmancy/affirmancy-db/src/modules/music/music.service.ts:43]
     ↳ Seeds the positions, then the syllables each takes in each hexachord.
    └─> SubjectService.seedSubjects(…): Promise<ReadonlyMap<string, Kind>> [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:145]
       ↳ Makes the kind's table hold `seeds` by slug, writing only differences and never deleting.
      └─> SubjectService.update(row: Subject, seed: SubjectSeed, values: Partial<Subject>): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:48]
         ↳ Writes the seed onto the row; true when any value changed.
        └─> differsFrom(existing: object, values: object): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:39]
           ↳ Whether any field in `values` differs from the same field of `existing`.
          └─> some(…)([field, value]: [string, unknown]): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:44]
            └─> comparable(value: unknown): unknown [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:103]
               ↳ Reads a relation as the id of the row it points to, and any other value as itself.
```

**8. `BodyService.seed`** — depth ≥ 6 · orphan-root

```text
🚀 BodyService.seed(entityManager: EntityManager): Promise<void> [projects/affirmancy/affirmancy-db/src/modules/body/body.service.ts:36]
   ↳ Loads the body region subjects in the caller's transaction, after astrology. Idempotent; never deletes.
  └─> SubjectService.seedSubjects(…): Promise<ReadonlyMap<string, Kind>> [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:145]
     ↳ Makes the kind's table hold `seeds` by slug, writing only differences and never deleting.
    └─> SubjectService.update(row: Subject, seed: SubjectSeed, values: Partial<Subject>): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:48]
       ↳ Writes the seed onto the row; true when any value changed.
      └─> differsFrom(existing: object, values: object): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:39]
         ↳ Whether any field in `values` differs from the same field of `existing`.
        └─> some(…)([field, value]: [string, unknown]): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:44]
          └─> comparable(value: unknown): unknown [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:103]
             ↳ Reads a relation as the id of the row it points to, and any other value as itself.
```

**9. `ChakraService.seed`** — depth ≥ 6 · orphan-root

```text
🚀 ChakraService.seed(entityManager: EntityManager): Promise<void> [projects/affirmancy/affirmancy-db/src/modules/body/modules/chakra/chakra.service.ts:38]
   ↳ Loads the chakra subjects in the caller's transaction, after elements and the Solfeggio tones.
  └─> SubjectService.seedSubjects(…): Promise<ReadonlyMap<string, Kind>> [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:145]
     ↳ Makes the kind's table hold `seeds` by slug, writing only differences and never deleting.
    └─> SubjectService.update(row: Subject, seed: SubjectSeed, values: Partial<Subject>): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:48]
       ↳ Writes the seed onto the row; true when any value changed.
      └─> differsFrom(existing: object, values: object): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:39]
         ↳ Whether any field in `values` differs from the same field of `existing`.
        └─> some(…)([field, value]: [string, unknown]): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:44]
          └─> comparable(value: unknown): unknown [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:103]
             ↳ Reads a relation as the id of the row it points to, and any other value as itself.
```

**10. `GrammarService.seed`** — depth 6 · orphan-root

```text
🚀 GrammarService.seed(entityManager: EntityManager): Promise<void> [projects/affirmancy/affirmancy-db/src/modules/grammar/grammar.service.ts:234]
   ↳ Loads every axis value and grammar in the caller's transaction, so one failure rolls back all.
  └─> GrammarService.seedAxes(entityManager: EntityManager): Promise<GrammaticalAxisRows> [projects/affirmancy/affirmancy-db/src/modules/grammar/grammar.service.ts:67]
     ↳ Seeds the nine axes, each with its values and examples; returns each axis' values by name.
    └─> GrammarService.seedAxis(…): Promise<ReadonlyMap<string, GrammaticalAxis>> [projects/affirmancy/affirmancy-db/src/modules/grammar/grammar.service.ts:86]
       ↳ Seeds one axis' values and their examples, writing only what differs.
      └─> assertDistinct(…): void [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:16]
         ↳ Throws, naming the repeats, when two seeds of one table share a name or a slug.
        └─> map(…)(seed: { readonly name: string; readonly slug?: string; }): string [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:22]
          └─> slugify(name: string): string [projects/affirmancy/affirmancy-db/src/modules/database/database.utilities.ts:6]
             ↳ Turns a name into its kebab-case slug: ASCII, lower case, hyphen separated.
```

**11. `KabbalahWorldService.seed`** — depth ≥ 6 · orphan-root

```text
🚀 KabbalahWorldService.seed(entityManager: EntityManager): Promise<void> [projects/affirmancy/affirmancy-db/src/modules/kabbalah/modules/kabbalah-world/kabbalah-world.service.ts:33]
   ↳ Loads the Kabbalah world subjects in the caller's transaction, first of the seeds. Idempotent; never deletes.
  └─> SubjectService.seedSubjects(…): Promise<ReadonlyMap<string, Kind>> [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:145]
     ↳ Makes the kind's table hold `seeds` by slug, writing only differences and never deleting.
    └─> SubjectService.update(row: Subject, seed: SubjectSeed, values: Partial<Subject>): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:48]
       ↳ Writes the seed onto the row; true when any value changed.
      └─> differsFrom(existing: object, values: object): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:39]
         ↳ Whether any field in `values` differs from the same field of `existing`.
        └─> some(…)([field, value]: [string, unknown]): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:44]
          └─> comparable(value: unknown): unknown [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:103]
             ↳ Reads a relation as the id of the row it points to, and any other value as itself.
```

**12. `SolfeggioService.seed`** — depth ≥ 6 · orphan-root

```text
🚀 SolfeggioService.seed(entityManager: EntityManager): Promise<void> [projects/affirmancy/affirmancy-db/src/modules/music/modules/solfeggio/solfeggio.service.ts:34]
   ↳ Loads the Solfeggio subjects in the caller's transaction, before the chakras. Idempotent; never deletes.
  └─> SubjectService.seedSubjects(…): Promise<ReadonlyMap<string, Kind>> [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:145]
     ↳ Makes the kind's table hold `seeds` by slug, writing only differences and never deleting.
    └─> SubjectService.update(row: Subject, seed: SubjectSeed, values: Partial<Subject>): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:48]
       ↳ Writes the seed onto the row; true when any value changed.
      └─> differsFrom(existing: object, values: object): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:39]
         ↳ Whether any field in `values` differs from the same field of `existing`.
        └─> some(…)([field, value]: [string, unknown]): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:44]
          └─> comparable(value: unknown): unknown [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:103]
             ↳ Reads a relation as the id of the row it points to, and any other value as itself.
```

**13. `RuneService.seed`** — depth ≥ 6 · orphan-root

```text
🚀 RuneService.seed(entityManager: EntityManager): Promise<void> [projects/affirmancy/affirmancy-db/src/modules/rune/rune.service.ts:33]
   ↳ Loads the aett lookup and the rune subjects in the caller's transaction. Idempotent; never deletes.
  └─> SubjectService.seedLookups(…): Promise<ReadonlyMap<string, Lookup>> [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:112]
     ↳ Makes `lookupEntity` hold `seeds` by slug, writing only differences and never deleting; returns rows by name.
    └─> SubjectService.updateLookup(row: LookupBase, seed: LookupSeed): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:74]
       ↳ Writes the lookup seed onto the row; true when any value changed.
      └─> differsFrom(existing: object, values: object): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:39]
         ↳ Whether any field in `values` differs from the same field of `existing`.
        └─> some(…)([field, value]: [string, unknown]): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:44]
          └─> comparable(value: unknown): unknown [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:103]
             ↳ Reads a relation as the id of the row it points to, and any other value as itself.
```

**14. `toTitleCase`** — depth 5 · orphan-root

```text
🚀 toTitleCase(name: string): string [projects/affirmancy/affirmancy-db/src/modules/database/database.utilities.ts:16]
   ↳ Puts a name in Title Case, minor words lower except first and last; acronyms, numerals and proper nouns stay as given.
  └─> map(…)(word: string, wordIndex: number): string [projects/affirmancy/affirmancy-db/src/modules/database/database.utilities.ts:21]
    └─> capitalizeWord(word: string): string [projects/affirmancy/affirmancy-db/src/modules/database/database.utilities.ts:34]
       ↳ Capitalizes the first lower-case letter of each hyphen-joined part of a word.
      └─> map(…)(part: string): string [projects/affirmancy/affirmancy-db/src/modules/database/database.utilities.ts:37]
        └─> replace(…)(_match: string, prefix: string, letter: string): string [projects/affirmancy/affirmancy-db/src/modules/database/database.utilities.ts:40]
```

**15. `AstrologyService.columnsOf`** — depth 3 · orphan-root

```text
🚀 AstrologyService.columnsOf(seed: AstrologyPlanetSeed): { metal: Metal | null; } [projects/affirmancy/affirmancy-db/src/modules/astrology/astrology.service.ts:93]
  └─> linkedRow<Row>(rows: ReadonlyMap<string, Row>, name: null | string): null | Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:66]
     ↳ Reads the row a nullable link names, or null when the seed has none.
    └─> requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:74]
       ↳ Reads the row a seed names, throwing when it is missing.
```

**16. `AstrologyService.columnsOf`** — depth 3 · orphan-root

```text
🚀 AstrologyService.columnsOf(…): { detrimentPlanet: AstrologyPlanet | null; domicilePlanet: AstrologyPlanet | null; element: Element | null; exaltationPlanet: AstrologyPlanet | null; fallPlanet: AstrologyPlanet | null; modality: Modality | null; polarity: Polarity | null; } [projects/affirmancy/affirmancy-db/src/modules/astrology/astrology.service.ts:141]
  └─> linkedRow<Row>(rows: ReadonlyMap<string, Row>, name: null | string): null | Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:66]
     ↳ Reads the row a nullable link names, or null when the seed has none.
    └─> requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:74]
       ↳ Reads the row a seed names, throwing when it is missing.
```

**17. `HandService.columnsOf`** — depth 3 · orphan-root

```text
🚀 HandService.columnsOf(…): { finger: HandFinger; planet: AstrologyPlanet; position: number; sign: AstrologySign | null; } [projects/affirmancy/affirmancy-db/src/modules/body/modules/hand/hand.service.ts:55]
  └─> linkedRow<Row>(rows: ReadonlyMap<string, Row>, name: null | string): null | Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:66]
     ↳ Reads the row a nullable link names, or null when the seed has none.
    └─> requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:74]
       ↳ Reads the row a seed names, throwing when it is missing.
```

**18. `HandService.columnsOf`** — depth 3 · orphan-root

```text
🚀 HandService.columnsOf(…): { finger: HandFinger | null; planet: AstrologyPlanet | null; } [projects/affirmancy/affirmancy-db/src/modules/body/modules/hand/hand.service.ts:80]
  └─> linkedRow<Row>(rows: ReadonlyMap<string, Row>, name: null | string): null | Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:66]
     ↳ Reads the row a nullable link names, or null when the seed has none.
    └─> requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:74]
       ↳ Reads the row a seed names, throwing when it is missing.
```

**19. `CardService.columnsOf`** — depth 3 · orphan-root

```text
🚀 CardService.columnsOf(…): { asteroid: AstrologyAsteroid | null; cardRank: CardRank; chakra: Chakra; deck: CardDeck; element: Element; latinName: string; ... 5 more ...; sign: AstrologySign | null; } [projects/affirmancy/affirmancy-db/src/modules/card/card.service.ts:107]
  └─> linkedRow<Row>(rows: ReadonlyMap<string, Row>, name: null | string): null | Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:66]
     ↳ Reads the row a nullable link names, or null when the seed has none.
    └─> requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:74]
       ↳ Reads the row a seed names, throwing when it is missing.
```

**20. `CardService.columnsOf`** — depth 3 · orphan-root

```text
🚀 CardService.columnsOf(…): { cardRank: CardRank | null; chakra: Chakra; astrologySignDecan: AstrologySignDecan | null; deck: CardDeck; element: Element; ... 6 more ...; suit: CardSuit; } [projects/affirmancy/affirmancy-db/src/modules/card/card.service.ts:140]
  └─> linkedRow<Row>(rows: ReadonlyMap<string, Row>, name: null | string): null | Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:66]
     ↳ Reads the row a nullable link names, or null when the seed has none.
    └─> requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:74]
       ↳ Reads the row a seed names, throwing when it is missing.
```

**21. `ElementService.columnsOf`** — depth 3 · orphan-root

```text
🚀 ElementService.columnsOf(…): { direction: Direction | null; operator: ElementOperator | null; season: Season | null; timeOfDay: TimeOfDay | null; world: KabbalahWorld | null; } [projects/affirmancy/affirmancy-db/src/modules/element/element.service.ts:102]
  └─> linkedRow<Row>(rows: ReadonlyMap<string, Row>, name: null | string): null | Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:66]
     ↳ Reads the row a nullable link names, or null when the seed has none.
    └─> requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:74]
       ↳ Reads the row a seed names, throwing when it is missing.
```

**22. `KabbalahService.columnsOf`** — depth 3 · orphan-root

```text
🚀 KabbalahService.columnsOf(…): { element: Element | null; firstSefirah: Sefirah; governs: GovernedKind; letterClass: HebrewLetterClass; pathNumber: number; planet: AstrologyPlanet | null; secondSefirah: Sefirah; sign: AstrologySign | null; } [projects/affirmancy/affirmancy-db/src/modules/kabbalah/kabbalah.service.ts:58]
  └─> linkedRow<Row>(rows: ReadonlyMap<string, Row>, name: null | string): null | Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:66]
     ↳ Reads the row a nullable link names, or null when the seed has none.
    └─> requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:74]
       ↳ Reads the row a seed names, throwing when it is missing.
```

**23. `map(…)`** — depth 3 · orphan-root

```text
🚀 map(…)(midiNoteNumber: number): PitchSeed [projects/affirmancy/affirmancy-db/src/modules/music/modules/pitch/pitch.constants.ts:11]
  └─> buildPitchSeed(midiNoteNumber: number): PitchSeed [projects/affirmancy/affirmancy-db/src/modules/music/music.utilities.ts:25]
     ↳ Builds the pitch of one MIDI note number, from C-1 (0) to G9 (127).
    └─> computeFrequencyHertz(midiNoteNumber: number): number [projects/affirmancy/affirmancy-db/src/modules/music/music.utilities.ts:67]
       ↳ The 12-tone equal temperament frequency, A4 = 440 hertz, to four decimals.
```

**24. `MusicService.columnsOf`** — depth 3 · orphan-root

```text
🚀 MusicService.columnsOf(…): { alternatePitch: Pitch | null; handPhalanx: HandPhalanx; noteName: string; pitch: Pitch; position: number; } [projects/affirmancy/affirmancy-db/src/modules/music/music.service.ts:61]
  └─> linkedRow<Row>(rows: ReadonlyMap<string, Row>, name: null | string): null | Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:66]
     ↳ Reads the row a nullable link names, or null when the seed has none.
    └─> requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:74]
       ↳ Reads the row a seed names, throwing when it is missing.
```

**25. `AstrologyService.columnsOf`** — depth 2 · orphan-root

```text
🚀 AstrologyService.columnsOf(…): { angle: number; aspectClass: AspectClass; fractionDenominator: number; fractionNumerator: number; } [projects/affirmancy/affirmancy-db/src/modules/astrology/astrology.service.ts:62]
  └─> requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:74]
     ↳ Reads the row a seed names, throwing when it is missing.
```

**26. `AstrologyService.columnsOf`** — depth 2 · orphan-root

```text
🚀 AstrologyService.columnsOf(…): { astrologyDecan: AstrologyDecan; planet: AstrologyPlanet; sign: AstrologySign; } [projects/affirmancy/affirmancy-db/src/modules/astrology/astrology.service.ts:117]
  └─> requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:74]
     ↳ Reads the row a seed names, throwing when it is missing.
```

**27. `AstrologyService.columnsOf`** — depth 2 · orphan-root

```text
🚀 AstrologyService.columnsOf(seed: WeekdaySeed): { planet: AstrologyPlanet; } [projects/affirmancy/affirmancy-db/src/modules/astrology/astrology.service.ts:164]
  └─> requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:74]
     ↳ Reads the row a seed names, throwing when it is missing.
```

**28. `BodyService.columnsOf`** — depth 2 · orphan-root

```text
🚀 BodyService.columnsOf(seed: BodyRegionSeed): { sign: AstrologySign; } [projects/affirmancy/affirmancy-db/src/modules/body/body.service.ts:45]
  └─> requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:74]
     ↳ Reads the row a seed names, throwing when it is missing.
```

**29. `ChakraService.columnsOf`** — depth 2 · orphan-root

```text
🚀 ChakraService.columnsOf(…): { color: Color; element: Element; petals: number; solfeggio: Solfeggio; syllable: string | null; } [projects/affirmancy/affirmancy-db/src/modules/body/modules/chakra/chakra.service.ts:52]
  └─> requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:74]
     ↳ Reads the row a seed names, throwing when it is missing.
```

**30. `ChristianityService.columnsOf`** — depth 2 · orphan-root

```text
🚀 ChristianityService.columnsOf(…): { angelicChoirSphere: AngelicChoirSphere; latinName: string; } [projects/affirmancy/affirmancy-db/src/modules/christianity/christianity.service.ts:48]
  └─> requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:74]
     ↳ Reads the row a seed names, throwing when it is missing.
```

**31. `ChristianityService.columnsOf`** — depth 2 · orphan-root

```text
🚀 ChristianityService.columnsOf(seed: SinSeed): { latinName: string; virtue: Virtue; } [projects/affirmancy/affirmancy-db/src/modules/christianity/christianity.service.ts:71]
  └─> requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:74]
     ↳ Reads the row a seed names, throwing when it is missing.
```

**32. `ElementService.columnsOf`** — depth 2 · orphan-root

```text
🚀 ElementService.columnsOf(seed: GemstoneSeed): { color: Color; month: number; } [projects/affirmancy/affirmancy-db/src/modules/element/element.service.ts:123]
  └─> requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:74]
     ↳ Reads the row a seed names, throwing when it is missing.
```

**33. `GenerationService.findTexts`** — depth 2 · orphan-root

```text
🚀 GenerationService.findTexts(threadId: string, grammarId: string): Promise<string[]> [projects/affirmancy/affirmancy-db/src/modules/grammar/modules/generation/generation.service.ts:67]
   ↳ The texts a run stored for a grammar, in rank order.
  └─> GenerationService.map(…)({ text }: Affirmation): string [projects/affirmancy/affirmancy-db/src/modules/grammar/modules/generation/generation.service.ts:79]
```

**34. `KabbalahService.columnsOf`** — depth 2 · orphan-root

```text
🚀 KabbalahService.columnsOf(…): { chakra: Chakra; color: Color; hebrewName: string; latinName: string; world: KabbalahWorld; } [projects/affirmancy/affirmancy-db/src/modules/kabbalah/kabbalah.service.ts:90]
  └─> requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:74]
     ↳ Reads the row a seed names, throwing when it is missing.
```

**35. `listMidiNoteNumbers`** — depth 2 · orphan-root

```text
🚀 listMidiNoteNumbers(): number[] [projects/affirmancy/affirmancy-db/src/modules/music/music.utilities.ts:116]
   ↳ The MIDI note numbers of every pitch, C-1 to G9.
  └─> from(…)(_unused: unknown, offset: number): number [projects/affirmancy/affirmancy-db/src/modules/music/music.utilities.ts:119]
```

**36. `RuneService.columnsOf`** — depth 2 · orphan-root

```text
🚀 RuneService.columnsOf(seed: RuneSeed): { aett: RuneAett; letter: string; } [projects/affirmancy/affirmancy-db/src/modules/rune/rune.service.ts:43]
  └─> requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:74]
     ↳ Reads the row a seed names, throwing when it is missing.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `AstrologyService.seed` | 9 | `SubjectService.seedLookups`, `SubjectService.loadSubjects`, `AstrologyService.seedPlanets`, `AstrologyService.seedModalities`, `SubjectService.seedSubjects`, `AstrologyService.seedSigns`, `AstrologyService.seedSignDecans`, `AstrologyService.seedAspects`, `AstrologyService.seedWeekdays` | `projects/affirmancy/affirmancy-db/src/modules/astrology/astrology.service.ts:179` |
| `ElementService.seed` | 6 | `SubjectService.seedLookups`, `SubjectService.loadSubjects`, `SubjectService.seedSubjects`, `ElementService.seedGemstones`, `ElementService.seedElements`, `ElementService.seedCompositions` | `projects/affirmancy/affirmancy-db/src/modules/element/element.service.ts:140` |
| `GrammarService.seedGrammar` | 6 | `GrammarService.chooseAxisRow`, `GrammarService.matchAxisRow`, `describeGrammarName`, `describeGrammarSlug`, `differsFrom`, `GrammarService.seedExamples` | `projects/affirmancy/affirmancy-db/src/modules/grammar/grammar.service.ts:154` |

<details>
<summary>85 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `CardService.seedCardLookups` | 5 | `SubjectService.seedLookups`, `CardService.map(…)`, `CardService.map(…)`, `CardService.map(…)`, `CardService.map(…)` | `projects/affirmancy/affirmancy-db/src/modules/card/card.service.ts:54` |
| `GrammarService.seedAxis` | 5 | `assertDistinct`, `GrammarService.map(…)`, `slugify`, `differsFrom`, `GrammarService.seedExamples` | `projects/affirmancy/affirmancy-db/src/modules/grammar/grammar.service.ts:86` |
| `HandService.seed` | 4 | `SubjectService.seedLookups`, `HandService.seedRegions`, `HandService.seedPhalanges`, `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/body/modules/hand/hand.service.ts:96` |
| `CardService.seed` | 4 | `SubjectService.loadSubjects`, `CardService.seedCardLookups`, `CardService.seedTarotCards`, `CardService.seedLenormandCards` | `projects/affirmancy/affirmancy-db/src/modules/card/card.service.ts:171` |
| `MusicService.seedSyllables` | 4 | `requireRow`, `MusicService.flatMap(…)`, `deriveHexachordSyllables`, `differsFrom` | `projects/affirmancy/affirmancy-db/src/modules/music/music.service.ts:84` |
| `assertDistinct` | 3 | `map(…)`, `map(…)`, `filter(…)` | `projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:16` |
| `SubjectService.seedSubjects` | 3 | `assertDistinct`, `slugify`, `SubjectService.update` | `projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:145` |
| `GrammarService.seedGrammars` | 3 | `assertDistinct`, `GrammarService.map(…)`, `GrammarService.seedGrammar` | `projects/affirmancy/affirmancy-db/src/modules/grammar/grammar.service.ts:204` |
| `GenerationService.addAffirmations` | 3 | `GenerationService.assertSubjectExists`, `GenerationService.map(…)`, `GenerationService.map(…)` | `projects/affirmancy/affirmancy-db/src/modules/grammar/modules/generation/generation.service.ts:45` |
| `KabbalahService.seed` | 3 | `SubjectService.loadSubjects`, `KabbalahService.seedSefirot`, `KabbalahService.seedHebrewLetters` | `projects/affirmancy/affirmancy-db/src/modules/kabbalah/kabbalah.service.ts:109` |
| `flatMap(…)` | 3 | `flatMap(…)`, `filter(…)`, `from(…)` | `projects/affirmancy/affirmancy-db/src/modules/music/music.utilities.ts:87` |
| `MusicService.seedGuidonianHand` | 3 | `SubjectService.loadSubjects`, `SubjectService.seedSubjects`, `MusicService.seedSyllables` | `projects/affirmancy/affirmancy-db/src/modules/music/music.service.ts:43` |
| `SubjectService.update` | 2 | `differsFrom`, `SubjectService.copySymbolicFields` | `projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:48` |
| `SubjectService.updateLookup` | 2 | `differsFrom`, `SubjectService.copySymbolicFields` | `projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:74` |
| `SubjectService.loadSubjects` | 2 | `SubjectService.map(…)`, `SubjectService.filter(…)` | `projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:98` |
| `SubjectService.seedLookups` | 2 | `slugify`, `SubjectService.updateLookup` | `projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:112` |
| `BodyService.seed` | 2 | `SubjectService.loadSubjects`, `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/body/body.service.ts:36` |
| `ChakraService.seed` | 2 | `SubjectService.loadSubjects`, `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/body/modules/chakra/chakra.service.ts:38` |
| `HandService.seedPhalanges` | 2 | `SubjectService.loadSubjects`, `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/body/modules/hand/hand.service.ts:39` |
| `HandService.columnsOf` | 2 | `requireRow`, `linkedRow` | `projects/affirmancy/affirmancy-db/src/modules/body/modules/hand/hand.service.ts:55` |
| `HandService.seedRegions` | 2 | `SubjectService.loadSubjects`, `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/body/modules/hand/hand.service.ts:68` |
| `CardService.seedLenormandCards` | 2 | `requireRow`, `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/card/card.service.ts:98` |
| `CardService.columnsOf` | 2 | `linkedRow`, `requireRow` | `projects/affirmancy/affirmancy-db/src/modules/card/card.service.ts:107` |
| `CardService.seedTarotCards` | 2 | `requireRow`, `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/card/card.service.ts:131` |
| `CardService.columnsOf` | 2 | `linkedRow`, `requireRow` | `projects/affirmancy/affirmancy-db/src/modules/card/card.service.ts:140` |
| `ChristianityService.seedChoirs` | 2 | `SubjectService.seedLookups`, `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/christianity/christianity.service.ts:36` |
| `ChristianityService.seed` | 2 | `ChristianityService.seedSins`, `ChristianityService.seedChoirs` | `projects/affirmancy/affirmancy-db/src/modules/christianity/christianity.service.ts:87` |
| `ElementService.seedCompositions` | 2 | `requireRow`, `differsFrom` | `projects/affirmancy/affirmancy-db/src/modules/element/element.service.ts:56` |
| `GrammarService.map(…)` | 2 | `describeGrammarName`, `describeGrammarSlug` | `projects/affirmancy/affirmancy-db/src/modules/grammar/grammar.service.ts:210` |
| `GrammarService.seed` | 2 | `GrammarService.seedAxes`, `GrammarService.seedGrammars` | `projects/affirmancy/affirmancy-db/src/modules/grammar/grammar.service.ts:234` |
| `KabbalahService.seedHebrewLetters` | 2 | `SubjectService.seedLookups`, `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/kabbalah/kabbalah.service.ts:40` |
| `KabbalahService.columnsOf` | 2 | `requireRow`, `linkedRow` | `projects/affirmancy/affirmancy-db/src/modules/kabbalah/kabbalah.service.ts:58` |
| `buildPitchSeed` | 2 | `computeFrequencyHertz`, `describePitch` | `projects/affirmancy/affirmancy-db/src/modules/music/music.utilities.ts:25` |
| `MusicService.columnsOf` | 2 | `linkedRow`, `requireRow` | `projects/affirmancy/affirmancy-db/src/modules/music/music.service.ts:61` |
| `MusicService.seed` | 2 | `SubjectService.seedSubjects`, `MusicService.seedGuidonianHand` | `projects/affirmancy/affirmancy-db/src/modules/music/music.service.ts:142` |
| `RuneService.seed` | 2 | `SubjectService.seedLookups`, `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/rune/rune.service.ts:33` |
| `toTitleCase` | 1 | `map(…)` | `projects/affirmancy/affirmancy-db/src/modules/database/database.utilities.ts:16` |
| `map(…)` | 1 | `capitalizeWord` | `projects/affirmancy/affirmancy-db/src/modules/database/database.utilities.ts:21` |
| `capitalizeWord` | 1 | `map(…)` | `projects/affirmancy/affirmancy-db/src/modules/database/database.utilities.ts:34` |
| `map(…)` | 1 | `replace(…)` | `projects/affirmancy/affirmancy-db/src/modules/database/database.utilities.ts:37` |
| `map(…)` | 1 | `slugify` | `projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:22` |
| `differsFrom` | 1 | `some(…)` | `projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:39` |
| `some(…)` | 1 | `comparable` | `projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:44` |
| `findSubject` | 1 | `subjectEntityOf` | `projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:50` |
| `linkedRow` | 1 | `requireRow` | `projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:66` |
| `subjectEntityOf` | 1 | `find(…)` | `projects/affirmancy/affirmancy-db/src/modules/subject/subject.utilities.ts:88` |
| `AstrologyService.seedAspects` | 1 | `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/astrology/astrology.service.ts:55` |
| `AstrologyService.columnsOf` | 1 | `requireRow` | `projects/affirmancy/affirmancy-db/src/modules/astrology/astrology.service.ts:62` |
| `AstrologyService.seedModalities` | 1 | `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/astrology/astrology.service.ts:75` |
| `AstrologyService.seedPlanets` | 1 | `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/astrology/astrology.service.ts:86` |
| `AstrologyService.columnsOf` | 1 | `linkedRow` | `projects/affirmancy/affirmancy-db/src/modules/astrology/astrology.service.ts:93` |
| `AstrologyService.seedSignDecans` | 1 | `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/astrology/astrology.service.ts:101` |
| `AstrologyService.columnsOf` | 1 | `requireRow` | `projects/affirmancy/affirmancy-db/src/modules/astrology/astrology.service.ts:117` |
| `AstrologyService.seedSigns` | 1 | `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/astrology/astrology.service.ts:129` |
| `AstrologyService.columnsOf` | 1 | `linkedRow` | `projects/affirmancy/affirmancy-db/src/modules/astrology/astrology.service.ts:141` |
| `AstrologyService.seedWeekdays` | 1 | `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/astrology/astrology.service.ts:157` |
| `AstrologyService.columnsOf` | 1 | `requireRow` | `projects/affirmancy/affirmancy-db/src/modules/astrology/astrology.service.ts:164` |
| `BodyService.columnsOf` | 1 | `requireRow` | `projects/affirmancy/affirmancy-db/src/modules/body/body.service.ts:45` |
| `ChakraService.columnsOf` | 1 | `requireRow` | `projects/affirmancy/affirmancy-db/src/modules/body/modules/chakra/chakra.service.ts:52` |
| `HandService.columnsOf` | 1 | `linkedRow` | `projects/affirmancy/affirmancy-db/src/modules/body/modules/hand/hand.service.ts:80` |
| `CardService.map(…)` | 1 | `linkedRow` | `projects/affirmancy/affirmancy-db/src/modules/card/card.service.ts:69` |
| `CardService.map(…)` | 1 | `requireRow` | `projects/affirmancy/affirmancy-db/src/modules/card/card.service.ts:77` |
| `CardService.map(…)` | 1 | `requireRow` | `projects/affirmancy/affirmancy-db/src/modules/card/card.service.ts:85` |
| `ChristianityService.columnsOf` | 1 | `requireRow` | `projects/affirmancy/affirmancy-db/src/modules/christianity/christianity.service.ts:48` |
| `ChristianityService.seedSins` | 1 | `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/christianity/christianity.service.ts:59` |
| `ChristianityService.columnsOf` | 1 | `requireRow` | `projects/affirmancy/affirmancy-db/src/modules/christianity/christianity.service.ts:71` |
| `ElementService.seedElements` | 1 | `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/element/element.service.ts:89` |
| `ElementService.columnsOf` | 1 | `linkedRow` | `projects/affirmancy/affirmancy-db/src/modules/element/element.service.ts:102` |
| `ElementService.seedGemstones` | 1 | `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/element/element.service.ts:116` |
| `ElementService.columnsOf` | 1 | `requireRow` | `projects/affirmancy/affirmancy-db/src/modules/element/element.service.ts:123` |
| `describeGrammarName` | 1 | `flatMap(…)` | `projects/affirmancy/affirmancy-db/src/modules/grammar/grammar.utilities.ts:13` |
| `describeGrammarSlug` | 1 | `slugify` | `projects/affirmancy/affirmancy-db/src/modules/grammar/grammar.utilities.ts:30` |
| `GrammarService.seedAxes` | 1 | `GrammarService.seedAxis` | `projects/affirmancy/affirmancy-db/src/modules/grammar/grammar.service.ts:67` |
| `GrammarService.seedExamples` | 1 | `GrammarService.map(…)` | `projects/affirmancy/affirmancy-db/src/modules/grammar/grammar.service.ts:126` |
| `GenerationService.assertSubjectExists` | 1 | `subjectEntityOf` | `projects/affirmancy/affirmancy-db/src/modules/grammar/modules/generation/generation.service.ts:29` |
| `GenerationService.findTexts` | 1 | `GenerationService.map(…)` | `projects/affirmancy/affirmancy-db/src/modules/grammar/modules/generation/generation.service.ts:67` |
| `KabbalahService.seedSefirot` | 1 | `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/kabbalah/kabbalah.service.ts:79` |
| `KabbalahService.columnsOf` | 1 | `requireRow` | `projects/affirmancy/affirmancy-db/src/modules/kabbalah/kabbalah.service.ts:90` |
| `KabbalahWorldService.seed` | 1 | `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/kabbalah/modules/kabbalah-world/kabbalah-world.service.ts:33` |
| `SolfeggioService.seed` | 1 | `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/music/modules/solfeggio/solfeggio.service.ts:34` |
| `deriveHexachordSyllables` | 1 | `flatMap(…)` | `projects/affirmancy/affirmancy-db/src/modules/music/music.utilities.ts:80` |
| `listMidiNoteNumbers` | 1 | `from(…)` | `projects/affirmancy/affirmancy-db/src/modules/music/music.utilities.ts:116` |
| `map(…)` | 1 | `buildPitchSeed` | `projects/affirmancy/affirmancy-db/src/modules/music/modules/pitch/pitch.constants.ts:11` |
| `MusicService.flatMap(…)` | 1 | `requireRow` | `projects/affirmancy/affirmancy-db/src/modules/music/music.service.ts:100` |
| `RuneService.columnsOf` | 1 | `requireRow` | `projects/affirmancy/affirmancy-db/src/modules/rune/rune.service.ts:43` |

</details>
<!-- callidescope:end -->
