<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/affirmancy/affirmancy-db`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 141 |
| Files | 174 |
| Calls traced | 250 |
| Call stacks | 42 |
| Deepest stack | 8 |
| Stacks through recursion | 0 |
| Unfollowable calls | 1 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `AstrologyService.seed`** — depth ≥ 8 · exported

```text
🚀 AstrologyService.seed(entityManager: EntityManager): Promise<void> [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/astrology/astrology.service.ts:229]
   ↳ Loads these subjects in the caller's transaction, after the elements and metals. Idempotent; never deletes.
  └─> AstrologyService.seedChart(…): Promise<void> [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/astrology/astrology.service.ts:77]
     ↳ Seeds the nodes, asteroids and houses, then the aspects.
    └─> AstrologyService.seedAspects(…): Promise<ReadonlyMap<string, AstrologyAspect>> [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/astrology/astrology.service.ts:54]
       ↳ Seeds the aspect subjects with their angle, fraction and class.
      └─> SubjectService.seedSubjects(…): Promise<ReadonlyMap<string, Kind>> [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:236]
         ↳ Makes the kind's table hold `seeds` by slug, writing only differences and never deleting.
        └─> SubjectService.update(row: Subject, seed: SubjectSeed, values: Partial<Subject>): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:65]
           ↳ Writes the seed onto the row; true when any value changed.
          └─> SubjectService.differsFrom(existing: object, values: object): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:140]
             ↳ Whether any field in `values` differs from the same field of `existing`.
            └─> SubjectService.some(…)([field, value]: [string, unknown]): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:145]
              └─> SubjectService.comparable(value: unknown): unknown [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:43]
                 ↳ Reads a relation as the id of the row it points to, and any other value as itself.
```

**2. `HandService.seed`** — depth ≥ 7 · exported

```text
🚀 HandService.seed(entityManager: EntityManager): Promise<void> [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/body/modules/hand/hand.service.ts:95]
   ↳ Loads the hand subjects and the finger lookup in the caller's transaction, after astrology. Idempotent; never deletes.
  └─> HandService.seedRegions(…): Promise<ReadonlyMap<string, HandRegion>> [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/body/modules/hand/hand.service.ts:67]
     ↳ Seeds the region subjects with their finger and planet.
    └─> SubjectService.seedSubjects(…): Promise<ReadonlyMap<string, Kind>> [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:236]
       ↳ Makes the kind's table hold `seeds` by slug, writing only differences and never deleting.
      └─> SubjectService.update(row: Subject, seed: SubjectSeed, values: Partial<Subject>): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:65]
         ↳ Writes the seed onto the row; true when any value changed.
        └─> SubjectService.differsFrom(existing: object, values: object): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:140]
           ↳ Whether any field in `values` differs from the same field of `existing`.
          └─> SubjectService.some(…)([field, value]: [string, unknown]): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:145]
            └─> SubjectService.comparable(value: unknown): unknown [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:43]
               ↳ Reads a relation as the id of the row it points to, and any other value as itself.
```

**3. `CardService.seed`** — depth ≥ 7 · exported

```text
🚀 CardService.seed(entityManager: EntityManager): Promise<void> [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/card/card.service.ts:195]
   ↳ Loads the card subjects and lookups in the caller's transaction, after the element, astrology and kabbalah seeds.
  └─> CardService.seedCardLookups(entityManager: EntityManager, links: CardLinks): Promise<CardLookups> [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/card/card.service.ts:53]
     ↳ Seeds the four lookups, each linking only to earlier rows.
    └─> SubjectService.seedLookups(…): Promise<ReadonlyMap<string, Lookup>> [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:203]
       ↳ Makes `lookupEntity` hold `seeds` by slug, writing only differences and never deleting; returns rows by name.
      └─> SubjectService.updateLookup(…): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:91]
         ↳ Writes the lookup seed onto the row; true when any value changed.
        └─> SubjectService.differsFrom(existing: object, values: object): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:140]
           ↳ Whether any field in `values` differs from the same field of `existing`.
          └─> SubjectService.some(…)([field, value]: [string, unknown]): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:145]
            └─> SubjectService.comparable(value: unknown): unknown [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:43]
               ↳ Reads a relation as the id of the row it points to, and any other value as itself.
```

<details>
<summary>39 more call stacks</summary>

**4. `ChristianityService.seed`** — depth ≥ 7 · exported

```text
🚀 ChristianityService.seed(entityManager: EntityManager): Promise<void> [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/christianity/christianity.service.ts:89]
   ↳ Loads sin, virtue and angelic choir subjects and lookups in the caller's transaction, after the elements.
  └─> ChristianityService.seedSins(entityManager: EntityManager): Promise<ReadonlyMap<string, Sin>> [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/christianity/christianity.service.ts:61]
     ↳ Seeds the virtues, then the sins that each link to one.
    └─> SubjectService.seedSubjects(…): Promise<ReadonlyMap<string, Kind>> [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:236]
       ↳ Makes the kind's table hold `seeds` by slug, writing only differences and never deleting.
      └─> SubjectService.update(row: Subject, seed: SubjectSeed, values: Partial<Subject>): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:65]
         ↳ Writes the seed onto the row; true when any value changed.
        └─> SubjectService.differsFrom(existing: object, values: object): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:140]
           ↳ Whether any field in `values` differs from the same field of `existing`.
          └─> SubjectService.some(…)([field, value]: [string, unknown]): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:145]
            └─> SubjectService.comparable(value: unknown): unknown [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:43]
               ↳ Reads a relation as the id of the row it points to, and any other value as itself.
```

**5. `ElementService.seed`** — depth ≥ 7 · exported

```text
🚀 ElementService.seed(entityManager: EntityManager): Promise<void> [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/element/element.service.ts:159]
   ↳ Loads the lookups and element, color, metal, gemstone and number subjects in the caller's transaction, after the…
  └─> ElementService.seedGemstones(…): Promise<ReadonlyMap<string, Gemstone>> [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/element/element.service.ts:135]
     ↳ Seeds the gemstone subjects with their color and birth month.
    └─> SubjectService.seedSubjects(…): Promise<ReadonlyMap<string, Kind>> [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:236]
       ↳ Makes the kind's table hold `seeds` by slug, writing only differences and never deleting.
      └─> SubjectService.update(row: Subject, seed: SubjectSeed, values: Partial<Subject>): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:65]
         ↳ Writes the seed onto the row; true when any value changed.
        └─> SubjectService.differsFrom(existing: object, values: object): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:140]
           ↳ Whether any field in `values` differs from the same field of `existing`.
          └─> SubjectService.some(…)([field, value]: [string, unknown]): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:145]
            └─> SubjectService.comparable(value: unknown): unknown [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:43]
               ↳ Reads a relation as the id of the row it points to, and any other value as itself.
```

**6. `KabbalahService.seed`** — depth ≥ 7 · exported

```text
🚀 KabbalahService.seed(entityManager: EntityManager): Promise<void> [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/kabbalah/kabbalah.service.ts:120]
   ↳ Loads these subjects and lookups in the caller's transaction, after the worlds, elements, astrology and chakras.
  └─> KabbalahService.seedSefirot(…): Promise<ReadonlyMap<string, Sefirah>> [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/kabbalah/kabbalah.service.ts:90]
     ↳ Seeds the Sefirah subjects with their Hebrew and Latin names, world, color and chakra.
    └─> SubjectService.seedSubjects(…): Promise<ReadonlyMap<string, Kind>> [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:236]
       ↳ Makes the kind's table hold `seeds` by slug, writing only differences and never deleting.
      └─> SubjectService.update(row: Subject, seed: SubjectSeed, values: Partial<Subject>): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:65]
         ↳ Writes the seed onto the row; true when any value changed.
        └─> SubjectService.differsFrom(existing: object, values: object): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:140]
           ↳ Whether any field in `values` differs from the same field of `existing`.
          └─> SubjectService.some(…)([field, value]: [string, unknown]): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:145]
            └─> SubjectService.comparable(value: unknown): unknown [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:43]
               ↳ Reads a relation as the id of the row it points to, and any other value as itself.
```

**7. `MusicService.seed`** — depth ≥ 7 · exported

```text
🚀 MusicService.seed(entityManager: EntityManager): Promise<void> [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/music/music.service.ts:211]
   ↳ Loads the music subjects in the caller's transaction, after the Solfeggio and hand seeds. Idempotent; never deletes.
  └─> MusicService.seedGuidonianHand(…): Promise<ReadonlyMap<string, GuidonianHandPosition>> [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/music/music.service.ts:66]
     ↳ Seeds the positions, then the syllables each takes in each hexachord.
    └─> SubjectService.seedSubjects(…): Promise<ReadonlyMap<string, Kind>> [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:236]
       ↳ Makes the kind's table hold `seeds` by slug, writing only differences and never deleting.
      └─> SubjectService.update(row: Subject, seed: SubjectSeed, values: Partial<Subject>): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:65]
         ↳ Writes the seed onto the row; true when any value changed.
        └─> SubjectService.differsFrom(existing: object, values: object): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:140]
           ↳ Whether any field in `values` differs from the same field of `existing`.
          └─> SubjectService.some(…)([field, value]: [string, unknown]): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:145]
            └─> SubjectService.comparable(value: unknown): unknown [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:43]
               ↳ Reads a relation as the id of the row it points to, and any other value as itself.
```

**8. `GrammarService.seed`** — depth 6 · exported

```text
🚀 GrammarService.seed(entityManager: EntityManager): Promise<void> [projects/affirmancy/affirmancy-db/src/modules/grammar/grammar.service.ts:261]
   ↳ Loads every axis value and grammar in the caller's transaction, so one failure rolls back all.
  └─> GrammarService.seedAxes(entityManager: EntityManager): Promise<GrammaticalAxisRows> [projects/affirmancy/affirmancy-db/src/modules/grammar/grammar.service.ts:91]
     ↳ Seeds the nine axes, each with its values and examples; returns each axis' values by name.
    └─> GrammarService.seedAxis(…): Promise<ReadonlyMap<string, GrammaticalAxis>> [projects/affirmancy/affirmancy-db/src/modules/grammar/grammar.service.ts:110]
       ↳ Seeds one axis' values and their examples, writing only what differs.
      └─> SubjectService.assertDistinct(…): void [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:115]
         ↳ Throws, naming the repeats, when two seeds of one table share a name or a slug.
        └─> SubjectService.map(…)(seed: { readonly name: string; readonly slug?: string; }): string [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:122]
          └─> DatabaseSeedingService.slugify(name: string): string [projects/affirmancy/affirmancy-db/src/modules/database/modules/database-seeding/database-seeding.service.ts:19]
             ↳ Turns a name into its kebab-case slug: ASCII, lower case, hyphen separated.
```

**9. `BodyService.seed`** — depth ≥ 6 · exported

```text
🚀 BodyService.seed(entityManager: EntityManager): Promise<void> [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/body/body.service.ts:35]
   ↳ Loads the body region subjects in the caller's transaction, after astrology. Idempotent; never deletes.
  └─> SubjectService.seedSubjects(…): Promise<ReadonlyMap<string, Kind>> [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:236]
     ↳ Makes the kind's table hold `seeds` by slug, writing only differences and never deleting.
    └─> SubjectService.update(row: Subject, seed: SubjectSeed, values: Partial<Subject>): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:65]
       ↳ Writes the seed onto the row; true when any value changed.
      └─> SubjectService.differsFrom(existing: object, values: object): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:140]
         ↳ Whether any field in `values` differs from the same field of `existing`.
        └─> SubjectService.some(…)([field, value]: [string, unknown]): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:145]
          └─> SubjectService.comparable(value: unknown): unknown [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:43]
             ↳ Reads a relation as the id of the row it points to, and any other value as itself.
```

**10. `ChakraService.seed`** — depth ≥ 6 · exported

```text
🚀 ChakraService.seed(entityManager: EntityManager): Promise<void> [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/body/modules/chakra/chakra.service.ts:37]
   ↳ Loads the chakra subjects in the caller's transaction, after elements and the Solfeggio tones.
  └─> SubjectService.seedSubjects(…): Promise<ReadonlyMap<string, Kind>> [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:236]
     ↳ Makes the kind's table hold `seeds` by slug, writing only differences and never deleting.
    └─> SubjectService.update(row: Subject, seed: SubjectSeed, values: Partial<Subject>): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:65]
       ↳ Writes the seed onto the row; true when any value changed.
      └─> SubjectService.differsFrom(existing: object, values: object): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:140]
         ↳ Whether any field in `values` differs from the same field of `existing`.
        └─> SubjectService.some(…)([field, value]: [string, unknown]): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:145]
          └─> SubjectService.comparable(value: unknown): unknown [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:43]
             ↳ Reads a relation as the id of the row it points to, and any other value as itself.
```

**11. `KabbalahWorldService.seed`** — depth ≥ 6 · exported

```text
🚀 KabbalahWorldService.seed(entityManager: EntityManager): Promise<void> [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/kabbalah/modules/kabbalah-world/kabbalah-world.service.ts:33]
   ↳ Loads the Kabbalah world subjects in the caller's transaction, first of the seeds. Idempotent; never deletes.
  └─> SubjectService.seedSubjects(…): Promise<ReadonlyMap<string, Kind>> [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:236]
     ↳ Makes the kind's table hold `seeds` by slug, writing only differences and never deleting.
    └─> SubjectService.update(row: Subject, seed: SubjectSeed, values: Partial<Subject>): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:65]
       ↳ Writes the seed onto the row; true when any value changed.
      └─> SubjectService.differsFrom(existing: object, values: object): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:140]
         ↳ Whether any field in `values` differs from the same field of `existing`.
        └─> SubjectService.some(…)([field, value]: [string, unknown]): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:145]
          └─> SubjectService.comparable(value: unknown): unknown [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:43]
             ↳ Reads a relation as the id of the row it points to, and any other value as itself.
```

**12. `SolfeggioService.seed`** — depth ≥ 6 · exported

```text
🚀 SolfeggioService.seed(entityManager: EntityManager): Promise<void> [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/music/modules/solfeggio/solfeggio.service.ts:34]
   ↳ Loads the Solfeggio subjects in the caller's transaction, before the chakras. Idempotent; never deletes.
  └─> SubjectService.seedSubjects(…): Promise<ReadonlyMap<string, Kind>> [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:236]
     ↳ Makes the kind's table hold `seeds` by slug, writing only differences and never deleting.
    └─> SubjectService.update(row: Subject, seed: SubjectSeed, values: Partial<Subject>): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:65]
       ↳ Writes the seed onto the row; true when any value changed.
      └─> SubjectService.differsFrom(existing: object, values: object): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:140]
         ↳ Whether any field in `values` differs from the same field of `existing`.
        └─> SubjectService.some(…)([field, value]: [string, unknown]): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:145]
          └─> SubjectService.comparable(value: unknown): unknown [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:43]
             ↳ Reads a relation as the id of the row it points to, and any other value as itself.
```

**13. `RuneService.seed`** — depth ≥ 6 · exported

```text
🚀 RuneService.seed(entityManager: EntityManager): Promise<void> [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/rune/rune.service.ts:32]
   ↳ Loads the aett lookup and the rune subjects in the caller's transaction. Idempotent; never deletes.
  └─> SubjectService.seedLookups(…): Promise<ReadonlyMap<string, Lookup>> [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:203]
     ↳ Makes `lookupEntity` hold `seeds` by slug, writing only differences and never deleting; returns rows by name.
    └─> SubjectService.updateLookup(…): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:91]
       ↳ Writes the lookup seed onto the row; true when any value changed.
      └─> SubjectService.differsFrom(existing: object, values: object): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:140]
         ↳ Whether any field in `values` differs from the same field of `existing`.
        └─> SubjectService.some(…)([field, value]: [string, unknown]): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:145]
          └─> SubjectService.comparable(value: unknown): unknown [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:43]
             ↳ Reads a relation as the id of the row it points to, and any other value as itself.
```

**14. `SubjectService.seedLookups`** — depth 5 · exported

```text
🚀 SubjectService.seedLookups(…): Promise<ReadonlyMap<string, Lookup>> [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:203]
   ↳ Makes `lookupEntity` hold `seeds` by slug, writing only differences and never deleting; returns rows by name.
  └─> SubjectService.updateLookup(…): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:91]
     ↳ Writes the lookup seed onto the row; true when any value changed.
    └─> SubjectService.differsFrom(existing: object, values: object): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:140]
       ↳ Whether any field in `values` differs from the same field of `existing`.
      └─> SubjectService.some(…)([field, value]: [string, unknown]): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:145]
        └─> SubjectService.comparable(value: unknown): unknown [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:43]
           ↳ Reads a relation as the id of the row it points to, and any other value as itself.
```

**15. `SubjectService.seedSubjects`** — depth ≥ 5 · exported

```text
🚀 SubjectService.seedSubjects(…): Promise<ReadonlyMap<string, Kind>> [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:236]
   ↳ Makes the kind's table hold `seeds` by slug, writing only differences and never deleting.
  └─> SubjectService.update(row: Subject, seed: SubjectSeed, values: Partial<Subject>): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:65]
     ↳ Writes the seed onto the row; true when any value changed.
    └─> SubjectService.differsFrom(existing: object, values: object): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:140]
       ↳ Whether any field in `values` differs from the same field of `existing`.
      └─> SubjectService.some(…)([field, value]: [string, unknown]): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:145]
        └─> SubjectService.comparable(value: unknown): unknown [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:43]
           ↳ Reads a relation as the id of the row it points to, and any other value as itself.
```

**16. `GenerationService.addAffirmations`** — depth 4 · exported

```text
🚀 GenerationService.addAffirmations(…): Promise<string[]> [projects/affirmancy/affirmancy-db/src/modules/grammar/modules/generation/generation.service.ts:48]
   ↳ Stores a grammar's passing affirmations for an existing subject and run, ranked from 1, in one statement; returns the…
  └─> GenerationService.assertSubjectExists({ subjectId, subjectType, }: SubjectReference): Promise<void> [projects/affirmancy/affirmancy-db/src/modules/grammar/modules/generation/generation.service.ts:32]
     ↳ Throws unless the table the subject's type names holds the subject.
    └─> SubjectService.subjectEntityOf(subjectType: SubjectType): SubjectEntity [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:269]
       ↳ The entity whose table holds the subjects of `subjectType`.
      └─> SubjectService.find(…)(…): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:271]
```

**17. `MusicService.deriveHexachordSyllables`** — depth 4 · exported

```text
🚀 MusicService.deriveHexachordSyllables(…): HexachordSyllable[] [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/music/music.service.ts:185]
   ↳ Derives the hexachords a pitch sits in across the gamut, and its syllable in each.
  └─> MusicService.flatMap(…)(…): { hexachordName: string; solfeggioName: string; }[] [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/music/music.service.ts:192]
    └─> MusicService.listStartMidiNoteNumbers(startingPitchClass: number | undefined): number[] [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/music/music.service.ts:48]
       ↳ The MIDI note numbers on the gamut where a hexachord on this pitch class can start.
      └─> MusicService.filter(…)(startMidiNoteNumber: number): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/music/music.service.ts:60]
```

**18. `CardService.columnsOf`** — depth 4 · orphan-root

```text
🚀 CardService.columnsOf(…): { chakra: Relation<Chakra>; element: Relation<Element>; latinName: string; modality: Relation<Modality>; planet: null | Relation<AstrologyPlanet>; ... 6 more ...; sefirah: Sefirah; } [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/card/card.service.ts:112]
  └─> CardService.sharedColumns(…): Pick<TarotCard, "chakra" | "element" | "latinName" | "modality" | "planet" | "polarity" | "sign"> [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/card/card.service.ts:164]
     ↳ The columns every card has: its links and its Latin name.
    └─> SubjectService.linkedRow<Row>(rows: ReadonlyMap<string, Row>, name: null | string): null | Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:167]
       ↳ Reads the row a nullable link names, or null when the seed has none.
      └─> SubjectService.requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:192]
         ↳ Reads the row a seed names, throwing when it is missing.
```

**19. `CardService.columnsOf`** — depth 4 · orphan-root

```text
🚀 CardService.columnsOf(…): { chakra: Relation<Chakra>; element: Relation<Element>; latinName: string; modality: Relation<Modality>; planet: null | Relation<AstrologyPlanet>; ... 6 more ...; suit: CardSuit; } [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/card/card.service.ts:142]
  └─> CardService.sharedColumns(…): Pick<TarotCard, "chakra" | "element" | "latinName" | "modality" | "planet" | "polarity" | "sign"> [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/card/card.service.ts:164]
     ↳ The columns every card has: its links and its Latin name.
    └─> SubjectService.linkedRow<Row>(rows: ReadonlyMap<string, Row>, name: null | string): null | Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:167]
       ↳ Reads the row a nullable link names, or null when the seed has none.
      └─> SubjectService.requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:192]
         ↳ Reads the row a seed names, throwing when it is missing.
```

**20. `SubjectService.assertDistinct`** — depth 3 · exported

```text
🚀 SubjectService.assertDistinct(…): void [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:115]
   ↳ Throws, naming the repeats, when two seeds of one table share a name or a slug.
  └─> SubjectService.map(…)(seed: { readonly name: string; readonly slug?: string; }): string [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:122]
    └─> DatabaseSeedingService.slugify(name: string): string [projects/affirmancy/affirmancy-db/src/modules/database/modules/database-seeding/database-seeding.service.ts:19]
       ↳ Turns a name into its kebab-case slug: ASCII, lower case, hyphen separated.
```

**21. `SubjectService.differsFrom`** — depth 3 · exported

```text
🚀 SubjectService.differsFrom(existing: object, values: object): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:140]
   ↳ Whether any field in `values` differs from the same field of `existing`.
  └─> SubjectService.some(…)([field, value]: [string, unknown]): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:145]
    └─> SubjectService.comparable(value: unknown): unknown [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:43]
       ↳ Reads a relation as the id of the row it points to, and any other value as itself.
```

**22. `SubjectService.findSubject`** — depth 3 · exported

```text
🚀 SubjectService.findSubject(…): Promise<Subject> [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:151]
   ↳ Reads the subject a reference names, throwing when its table does not hold it.
  └─> SubjectService.subjectEntityOf(subjectType: SubjectType): SubjectEntity [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:269]
     ↳ The entity whose table holds the subjects of `subjectType`.
    └─> SubjectService.find(…)(…): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:271]
```

**23. `AstrologyService.columnsOf`** — depth 3 · orphan-root

```text
🚀 AstrologyService.columnsOf(seed: AstrologyPlanetSeed): { metal: Metal | null; } [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/astrology/astrology.service.ts:118]
  └─> SubjectService.linkedRow<Row>(rows: ReadonlyMap<string, Row>, name: null | string): null | Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:167]
     ↳ Reads the row a nullable link names, or null when the seed has none.
    └─> SubjectService.requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:192]
       ↳ Reads the row a seed names, throwing when it is missing.
```

**24. `AstrologyService.columnsOf`** — depth 3 · orphan-root

```text
🚀 AstrologyService.columnsOf(…): { detrimentPlanet: AstrologyPlanet | null; domicilePlanet: AstrologyPlanet | null; element: Element | null; exaltationPlanet: AstrologyPlanet | null; fallPlanet: AstrologyPlanet | null; modality: Modality | null; polarity: Polarity | null; } [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/astrology/astrology.service.ts:176]
  └─> SubjectService.linkedRow<Row>(rows: ReadonlyMap<string, Row>, name: null | string): null | Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:167]
     ↳ Reads the row a nullable link names, or null when the seed has none.
    └─> SubjectService.requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:192]
       ↳ Reads the row a seed names, throwing when it is missing.
```

**25. `HandService.columnsOf`** — depth 3 · orphan-root

```text
🚀 HandService.columnsOf(…): { finger: HandFinger; planet: AstrologyPlanet; position: number; sign: AstrologySign | null; } [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/body/modules/hand/hand.service.ts:54]
  └─> SubjectService.linkedRow<Row>(rows: ReadonlyMap<string, Row>, name: null | string): null | Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:167]
     ↳ Reads the row a nullable link names, or null when the seed has none.
    └─> SubjectService.requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:192]
       ↳ Reads the row a seed names, throwing when it is missing.
```

**26. `HandService.columnsOf`** — depth 3 · orphan-root

```text
🚀 HandService.columnsOf(…): { finger: HandFinger | null; planet: AstrologyPlanet | null; } [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/body/modules/hand/hand.service.ts:79]
  └─> SubjectService.linkedRow<Row>(rows: ReadonlyMap<string, Row>, name: null | string): null | Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:167]
     ↳ Reads the row a nullable link names, or null when the seed has none.
    └─> SubjectService.requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:192]
       ↳ Reads the row a seed names, throwing when it is missing.
```

**27. `ElementService.columnsOf`** — depth 3 · orphan-root

```text
🚀 ElementService.columnsOf(…): { direction: Direction | null; operator: ElementOperator | null; season: Season | null; timeOfDay: TimeOfDay | null; world: KabbalahWorld | null; } [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/element/element.service.ts:112]
  └─> SubjectService.linkedRow<Row>(rows: ReadonlyMap<string, Row>, name: null | string): null | Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:167]
     ↳ Reads the row a nullable link names, or null when the seed has none.
    └─> SubjectService.requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:192]
       ↳ Reads the row a seed names, throwing when it is missing.
```

**28. `KabbalahService.columnsOf`** — depth 3 · orphan-root

```text
🚀 KabbalahService.columnsOf(…): { element: Element | null; firstSefirah: Sefirah; governs: GovernedKind; letterClass: HebrewLetterClass; pathNumber: number; planet: AstrologyPlanet | null; secondSefirah: Sefirah; sign: AstrologySign | null; } [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/kabbalah/kabbalah.service.ts:57]
  └─> SubjectService.linkedRow<Row>(rows: ReadonlyMap<string, Row>, name: null | string): null | Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:167]
     ↳ Reads the row a nullable link names, or null when the seed has none.
    └─> SubjectService.requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:192]
       ↳ Reads the row a seed names, throwing when it is missing.
```

**29. `MusicService.columnsOf`** — depth 3 · orphan-root

```text
🚀 MusicService.columnsOf(…): { alternatePitch: Pitch | null; handPhalanx: HandPhalanx; noteName: string; pitch: Pitch; position: number; } [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/music/music.service.ts:84]
  └─> SubjectService.linkedRow<Row>(rows: ReadonlyMap<string, Row>, name: null | string): null | Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:167]
     ↳ Reads the row a nullable link names, or null when the seed has none.
    └─> SubjectService.requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:192]
       ↳ Reads the row a seed names, throwing when it is missing.
```

**30. `SubjectService.linkedRow`** — depth 2 · exported

```text
🚀 SubjectService.linkedRow<Row>(rows: ReadonlyMap<string, Row>, name: null | string): null | Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:167]
   ↳ Reads the row a nullable link names, or null when the seed has none.
  └─> SubjectService.requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:192]
     ↳ Reads the row a seed names, throwing when it is missing.
```

**31. `SubjectService.loadSubjects`** — depth 2 · exported

```text
🚀 SubjectService.loadSubjects(…): Promise<ReadonlyMap<string, Kind>> [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:178]
   ↳ Reads every subject of `entity`'s table by name, so a seed can link to rows an earlier module seeded.
  └─> SubjectService.map(…)(row: Kind): [string, Kind] [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:187]
```

**32. `SubjectService.subjectEntityOf`** — depth 2 · exported

```text
🚀 SubjectService.subjectEntityOf(subjectType: SubjectType): SubjectEntity [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:269]
   ↳ The entity whose table holds the subjects of `subjectType`.
  └─> SubjectService.find(…)(…): boolean [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:271]
```

**33. `AstrologyService.columnsOf`** — depth 2 · orphan-root

```text
🚀 AstrologyService.columnsOf(…): { angle: number; aspectClass: AspectClass; fractionDenominator: number; fractionNumerator: number; } [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/astrology/astrology.service.ts:61]
  └─> SubjectService.requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:192]
     ↳ Reads the row a seed names, throwing when it is missing.
```

**34. `AstrologyService.columnsOf`** — depth 2 · orphan-root

```text
🚀 AstrologyService.columnsOf(…): { astrologyDecan: AstrologyDecan; planet: AstrologyPlanet; sign: AstrologySign; } [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/astrology/astrology.service.ts:144]
  └─> SubjectService.requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:192]
     ↳ Reads the row a seed names, throwing when it is missing.
```

**35. `AstrologyService.columnsOf`** — depth 2 · orphan-root

```text
🚀 AstrologyService.columnsOf(seed: WeekdaySeed): { planet: AstrologyPlanet; } [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/astrology/astrology.service.ts:214]
  └─> SubjectService.requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:192]
     ↳ Reads the row a seed names, throwing when it is missing.
```

**36. `BodyService.columnsOf`** — depth 2 · orphan-root

```text
🚀 BodyService.columnsOf(seed: BodyRegionSeed): { sign: AstrologySign; } [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/body/body.service.ts:44]
  └─> SubjectService.requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:192]
     ↳ Reads the row a seed names, throwing when it is missing.
```

**37. `ChakraService.columnsOf`** — depth 2 · orphan-root

```text
🚀 ChakraService.columnsOf(…): { color: Color; element: Element; petals: number; solfeggio: Solfeggio; syllable: string | null; } [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/body/modules/chakra/chakra.service.ts:51]
  └─> SubjectService.requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:192]
     ↳ Reads the row a seed names, throwing when it is missing.
```

**38. `ChristianityService.columnsOf`** — depth 2 · orphan-root

```text
🚀 ChristianityService.columnsOf(…): { angelicChoirSphere: AngelicChoirSphere; latinName: string; } [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/christianity/christianity.service.ts:47]
  └─> SubjectService.requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:192]
     ↳ Reads the row a seed names, throwing when it is missing.
```

**39. `ChristianityService.columnsOf`** — depth 2 · orphan-root

```text
🚀 ChristianityService.columnsOf(seed: SinSeed): { latinName: string; virtue: Virtue; } [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/christianity/christianity.service.ts:73]
  └─> SubjectService.requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:192]
     ↳ Reads the row a seed names, throwing when it is missing.
```

**40. `ElementService.columnsOf`** — depth 2 · orphan-root

```text
🚀 ElementService.columnsOf(seed: GemstoneSeed): { color: Color; month: number; } [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/element/element.service.ts:142]
  └─> SubjectService.requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:192]
     ↳ Reads the row a seed names, throwing when it is missing.
```

**41. `KabbalahService.columnsOf`** — depth 2 · orphan-root

```text
🚀 KabbalahService.columnsOf(…): { chakra: Chakra; color: Color; hebrewName: string; latinName: string; world: KabbalahWorld; } [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/kabbalah/kabbalah.service.ts:101]
  └─> SubjectService.requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:192]
     ↳ Reads the row a seed names, throwing when it is missing.
```

**42. `RuneService.columnsOf`** — depth 2 · orphan-root

```text
🚀 RuneService.columnsOf(seed: RuneSeed): { aett: RuneAett; letter: string; } [projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/rune/rune.service.ts:42]
  └─> SubjectService.requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row [projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:192]
     ↳ Reads the row a seed names, throwing when it is missing.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `AstrologyService.seed` | 8 | `SubjectService.seedLookups`, `SubjectService.loadSubjects`, `AstrologyService.seedPlanets`, `AstrologyService.seedModalities`, `AstrologyService.seedSigns`, `AstrologyService.seedSignDecans`, `AstrologyService.seedChart`, `AstrologyService.seedWeekdays` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/astrology/astrology.service.ts:229` |
| `GrammarService.seedGrammar` | 6 | `GrammarService.chooseAxisRow`, `GrammarService.matchAxisRow`, `GrammarService.describeGrammarName`, `DatabaseSeedingService.slugify`, `SubjectService.differsFrom`, `GrammarService.seedExamples` | `projects/affirmancy/affirmancy-db/src/modules/grammar/grammar.service.ts:181` |
| `ElementService.seed` | 6 | `SubjectService.seedLookups`, `SubjectService.loadSubjects`, `SubjectService.seedSubjects`, `ElementService.seedGemstones`, `ElementService.seedElements`, `ElementService.seedCompositions` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/element/element.service.ts:159` |

<details>
<summary>83 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `GrammarService.seedAxis` | 5 | `SubjectService.assertDistinct`, `GrammarService.map(…)`, `DatabaseSeedingService.slugify`, `SubjectService.differsFrom`, `GrammarService.seedExamples` | `projects/affirmancy/affirmancy-db/src/modules/grammar/grammar.service.ts:110` |
| `CardService.seedCardLookups` | 5 | `SubjectService.seedLookups`, `CardService.map(…)`, `CardService.map(…)`, `CardService.map(…)`, `CardService.map(…)` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/card/card.service.ts:53` |
| `HandService.seed` | 4 | `SubjectService.seedLookups`, `HandService.seedRegions`, `HandService.seedPhalanges`, `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/body/modules/hand/hand.service.ts:95` |
| `CardService.seed` | 4 | `SubjectService.loadSubjects`, `CardService.seedCardLookups`, `CardService.seedTarotCards`, `CardService.seedLenormandCards` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/card/card.service.ts:195` |
| `MusicService.seedSyllables` | 4 | `SubjectService.requireRow`, `MusicService.flatMap(…)`, `MusicService.deriveHexachordSyllables`, `SubjectService.differsFrom` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/music/music.service.ts:113` |
| `SubjectService.assertDistinct` | 3 | `SubjectService.map(…)`, `SubjectService.map(…)`, `SubjectService.filter(…)` | `projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:115` |
| `SubjectService.seedSubjects` | 3 | `SubjectService.assertDistinct`, `DatabaseSeedingService.slugify`, `SubjectService.update` | `projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:236` |
| `GrammarService.seedGrammars` | 3 | `SubjectService.assertDistinct`, `GrammarService.map(…)`, `GrammarService.seedGrammar` | `projects/affirmancy/affirmancy-db/src/modules/grammar/grammar.service.ts:231` |
| `GenerationService.addAffirmations` | 3 | `GenerationService.assertSubjectExists`, `GenerationService.map(…)`, `GenerationService.map(…)` | `projects/affirmancy/affirmancy-db/src/modules/grammar/modules/generation/generation.service.ts:48` |
| `CardService.columnsOf` | 3 | `CardService.sharedColumns`, `SubjectService.linkedRow`, `SubjectService.requireRow` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/card/card.service.ts:112` |
| `CardService.columnsOf` | 3 | `CardService.sharedColumns`, `SubjectService.linkedRow`, `SubjectService.requireRow` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/card/card.service.ts:142` |
| `KabbalahService.seed` | 3 | `SubjectService.loadSubjects`, `KabbalahService.seedSefirot`, `KabbalahService.seedHebrewLetters` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/kabbalah/kabbalah.service.ts:120` |
| `MusicService.seedGuidonianHand` | 3 | `SubjectService.loadSubjects`, `SubjectService.seedSubjects`, `MusicService.seedSyllables` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/music/music.service.ts:66` |
| `MusicService.seed` | 3 | `SubjectService.seedSubjects`, `PitchService.buildSeeds`, `MusicService.seedGuidonianHand` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/music/music.service.ts:211` |
| `SubjectService.update` | 2 | `SubjectService.differsFrom`, `SubjectService.copySymbolicFields` | `projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:65` |
| `SubjectService.updateLookup` | 2 | `SubjectService.differsFrom`, `SubjectService.copySymbolicFields` | `projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:91` |
| `SubjectService.loadSubjects` | 2 | `SubjectService.map(…)`, `SubjectService.filter(…)` | `projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:178` |
| `SubjectService.seedLookups` | 2 | `DatabaseSeedingService.slugify`, `SubjectService.updateLookup` | `projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:203` |
| `GrammarService.map(…)` | 2 | `GrammarService.describeGrammarName`, `DatabaseSeedingService.slugify` | `projects/affirmancy/affirmancy-db/src/modules/grammar/grammar.service.ts:237` |
| `GrammarService.seed` | 2 | `GrammarService.seedAxes`, `GrammarService.seedGrammars` | `projects/affirmancy/affirmancy-db/src/modules/grammar/grammar.service.ts:261` |
| `AstrologyService.seedChart` | 2 | `SubjectService.seedSubjects`, `AstrologyService.seedAspects` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/astrology/astrology.service.ts:77` |
| `BodyService.seed` | 2 | `SubjectService.loadSubjects`, `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/body/body.service.ts:35` |
| `ChakraService.seed` | 2 | `SubjectService.loadSubjects`, `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/body/modules/chakra/chakra.service.ts:37` |
| `HandService.seedPhalanges` | 2 | `SubjectService.loadSubjects`, `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/body/modules/hand/hand.service.ts:38` |
| `HandService.columnsOf` | 2 | `SubjectService.requireRow`, `SubjectService.linkedRow` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/body/modules/hand/hand.service.ts:54` |
| `HandService.seedRegions` | 2 | `SubjectService.loadSubjects`, `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/body/modules/hand/hand.service.ts:67` |
| `CardService.seedLenormandCards` | 2 | `SubjectService.requireRow`, `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/card/card.service.ts:103` |
| `CardService.seedTarotCards` | 2 | `SubjectService.requireRow`, `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/card/card.service.ts:133` |
| `CardService.sharedColumns` | 2 | `SubjectService.requireRow`, `SubjectService.linkedRow` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/card/card.service.ts:164` |
| `ChristianityService.seedChoirs` | 2 | `SubjectService.seedLookups`, `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/christianity/christianity.service.ts:35` |
| `ChristianityService.seed` | 2 | `ChristianityService.seedSins`, `ChristianityService.seedChoirs` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/christianity/christianity.service.ts:89` |
| `ElementService.seedCompositions` | 2 | `SubjectService.requireRow`, `SubjectService.differsFrom` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/element/element.service.ts:51` |
| `KabbalahService.seedHebrewLetters` | 2 | `SubjectService.seedLookups`, `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/kabbalah/kabbalah.service.ts:39` |
| `KabbalahService.columnsOf` | 2 | `SubjectService.requireRow`, `SubjectService.linkedRow` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/kabbalah/kabbalah.service.ts:57` |
| `PitchService.buildSeed` | 2 | `PitchService.computeFrequencyHertz`, `PitchService.describePitch` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/music/modules/pitch/pitch.service.ts:73` |
| `PitchService.buildSeeds` | 2 | `PitchService.map(…)`, `PitchService.listMidiNoteNumbers` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/music/modules/pitch/pitch.service.ts:115` |
| `MusicService.listStartMidiNoteNumbers` | 2 | `MusicService.filter(…)`, `MusicService.from(…)` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/music/music.service.ts:48` |
| `MusicService.columnsOf` | 2 | `SubjectService.linkedRow`, `SubjectService.requireRow` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/music/music.service.ts:84` |
| `MusicService.flatMap(…)` | 2 | `MusicService.flatMap(…)`, `MusicService.listStartMidiNoteNumbers` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/music/music.service.ts:192` |
| `RuneService.seed` | 2 | `SubjectService.seedLookups`, `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/rune/rune.service.ts:32` |
| `SubjectService.map(…)` | 1 | `DatabaseSeedingService.slugify` | `projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:122` |
| `SubjectService.differsFrom` | 1 | `SubjectService.some(…)` | `projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:140` |
| `SubjectService.some(…)` | 1 | `SubjectService.comparable` | `projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:145` |
| `SubjectService.findSubject` | 1 | `SubjectService.subjectEntityOf` | `projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:151` |
| `SubjectService.linkedRow` | 1 | `SubjectService.requireRow` | `projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:167` |
| `SubjectService.subjectEntityOf` | 1 | `SubjectService.find(…)` | `projects/affirmancy/affirmancy-db/src/modules/subject/subject.service.ts:269` |
| `GrammarService.describeGrammarName` | 1 | `GrammarService.flatMap(…)` | `projects/affirmancy/affirmancy-db/src/modules/grammar/grammar.service.ts:67` |
| `GrammarService.seedAxes` | 1 | `GrammarService.seedAxis` | `projects/affirmancy/affirmancy-db/src/modules/grammar/grammar.service.ts:91` |
| `GrammarService.seedExamples` | 1 | `GrammarService.map(…)` | `projects/affirmancy/affirmancy-db/src/modules/grammar/grammar.service.ts:153` |
| `GenerationService.assertSubjectExists` | 1 | `SubjectService.subjectEntityOf` | `projects/affirmancy/affirmancy-db/src/modules/grammar/modules/generation/generation.service.ts:32` |
| `AstrologyService.seedAspects` | 1 | `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/astrology/astrology.service.ts:54` |
| `AstrologyService.columnsOf` | 1 | `SubjectService.requireRow` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/astrology/astrology.service.ts:61` |
| `AstrologyService.seedModalities` | 1 | `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/astrology/astrology.service.ts:100` |
| `AstrologyService.seedPlanets` | 1 | `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/astrology/astrology.service.ts:111` |
| `AstrologyService.columnsOf` | 1 | `SubjectService.linkedRow` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/astrology/astrology.service.ts:118` |
| `AstrologyService.seedSignDecans` | 1 | `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/astrology/astrology.service.ts:128` |
| `AstrologyService.columnsOf` | 1 | `SubjectService.requireRow` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/astrology/astrology.service.ts:144` |
| `AstrologyService.seedSigns` | 1 | `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/astrology/astrology.service.ts:159` |
| `AstrologyService.columnsOf` | 1 | `SubjectService.linkedRow` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/astrology/astrology.service.ts:176` |
| `AstrologyService.seedWeekdays` | 1 | `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/astrology/astrology.service.ts:207` |
| `AstrologyService.columnsOf` | 1 | `SubjectService.requireRow` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/astrology/astrology.service.ts:214` |
| `BodyService.columnsOf` | 1 | `SubjectService.requireRow` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/body/body.service.ts:44` |
| `ChakraService.columnsOf` | 1 | `SubjectService.requireRow` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/body/modules/chakra/chakra.service.ts:51` |
| `HandService.columnsOf` | 1 | `SubjectService.linkedRow` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/body/modules/hand/hand.service.ts:79` |
| `CardService.map(…)` | 1 | `SubjectService.linkedRow` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/card/card.service.ts:68` |
| `CardService.map(…)` | 1 | `SubjectService.requireRow` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/card/card.service.ts:79` |
| `CardService.map(…)` | 1 | `SubjectService.requireRow` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/card/card.service.ts:90` |
| `ChristianityService.columnsOf` | 1 | `SubjectService.requireRow` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/christianity/christianity.service.ts:47` |
| `ChristianityService.seedSins` | 1 | `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/christianity/christianity.service.ts:61` |
| `ChristianityService.columnsOf` | 1 | `SubjectService.requireRow` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/christianity/christianity.service.ts:73` |
| `ElementService.seedElements` | 1 | `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/element/element.service.ts:99` |
| `ElementService.columnsOf` | 1 | `SubjectService.linkedRow` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/element/element.service.ts:112` |
| `ElementService.seedGemstones` | 1 | `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/element/element.service.ts:135` |
| `ElementService.columnsOf` | 1 | `SubjectService.requireRow` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/element/element.service.ts:142` |
| `KabbalahService.seedSefirot` | 1 | `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/kabbalah/kabbalah.service.ts:90` |
| `KabbalahService.columnsOf` | 1 | `SubjectService.requireRow` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/kabbalah/kabbalah.service.ts:101` |
| `KabbalahWorldService.seed` | 1 | `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/kabbalah/modules/kabbalah-world/kabbalah-world.service.ts:33` |
| `SolfeggioService.seed` | 1 | `SubjectService.seedSubjects` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/music/modules/solfeggio/solfeggio.service.ts:34` |
| `PitchService.map(…)` | 1 | `PitchService.buildSeed` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/music/modules/pitch/pitch.service.ts:116` |
| `PitchService.listMidiNoteNumbers` | 1 | `PitchService.from(…)` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/music/modules/pitch/pitch.service.ts:133` |
| `MusicService.flatMap(…)` | 1 | `SubjectService.requireRow` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/music/music.service.ts:132` |
| `MusicService.deriveHexachordSyllables` | 1 | `MusicService.flatMap(…)` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/music/music.service.ts:185` |
| `RuneService.columnsOf` | 1 | `SubjectService.requireRow` | `projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/modules/rune/rune.service.ts:42` |

</details>
<!-- callidescope:end -->
