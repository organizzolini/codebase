<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/lexico/lexico-cli`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 651 |
| Files | 104 |
| Calls traced | 736 |
| Call stacks | 27 |
| Deepest stack | 17 |
| Stacks through recursion | 3 |
| Unfollowable calls | 104 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `LexicoIngestionCommand.run`** — depth ≥ 17 · decorated-method

```text
🚀 LexicoIngestionCommand.run(…): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/lexico-ingestion.command.ts:220]
   ↳ Executes the selected stage sequence after prompting for any unspecified toggles.
  └─> LexicoIngestionCommand.executeStages(options: LexicoIngestionCommandOptions): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/lexico-ingestion.command.ts:55]
     ↳ Processes one workflow step for root ingestion pipeline execution.
    └─> DictionaryCommand.ingestAll(startLemma?: string, endLemma?: string): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:378]
       ↳ Iterates cached `data/wiktionary/*.json` pages within an optional lemma range and ingests each file into persisted…
      └─> DictionaryCommand.processFile(file: string, current: number, total: number): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:230]
         ↳ Processes one workflow step for dictionary ingestion.
        └─> DictionaryCommand.ingestLexeme(…): Promise<void> (cycle) [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:412]
           ↳ Ingests one lemma by parsing its Wiktionary HTML into lexemes, saving relations, and recursively resolving…
          └─> DictionaryCommand.processTranslationReferences(saved: Lexeme): Promise<void> (cycle) [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:290]
             ↳ Processes one workflow step for dictionary ingestion.
            └─> LexemesService.parseLexemes(…): Promise<Lexeme[]> [projects/lexico/lexico-cli/src/modules/lexemes/lexemes.service.ts:314]
               ↳ Parses one Wiktionary page into lexemes by iterating `p:has(strong.Latn.headword)` sections and enriching each accepted…
              └─> LexemesService.parseLexemeFromElement(…): Promise<Lexeme | null> [projects/lexico/lexico-cli/src/modules/lexemes/lexemes.service.ts:146]
                 ↳ Parses and normalizes inputs for lexeme parsing and persistence.
                └─> LexemesService.enrichLexeme(…): Promise<void> [projects/lexico/lexico-cli/src/modules/lexemes/lexemes.service.ts:73]
                   ↳ Handles an internal workflow step for lexeme parsing and persistence.
                  └─> PronunciationService.parse($: cheerio.CheerioAPI, elt: AnyNode, macronizedWord: string): Pronunciation[] [projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/pronunciation.service.ts:179]
                     ↳ Parses pronunciation from a Wiktionary element, one `Pronunciation` per variant.
                    └─> PronunciationService.getEcclesiasticalPronunciations(word: string): string[] [projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/pronunciation.service.ts:150]
                       ↳ Gets ecclesiastical pronunciations used by pronunciation parsing.
                      └─> PronunciationService.getEcclesiasticalPhonemes(wordString: string): PronunciationPhoneme[] [projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/pronunciation.service.ts:124]
                         ↳ Gets ecclesiastical phonemes used by pronunciation parsing.
                        └─> PronunciationClassifierService.processEcclesiasticalCharacter(args: PronunciationEcclesiasticalCharacterContext): number [projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-rules/pronunciation-classifier.service.ts:130]
                           ↳ Processes one ecclesiastical-character position and returns the next index.
                          └─> PronunciationEcclesiasticalService.processEcclesiasticalCharacter(args: PronunciationEcclesiasticalCharacterContext): number [projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-rules/pronunciation-ecclesiastical.service.ts:306]
                             ↳ Processes one ecclesiastical-character position and returns the next index.
                            └─> PronunciationEcclesiasticalService.classifyEcclesiasticalI(…): void [projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-rules/pronunciation-ecclesiastical.service.ts:189]
                               ↳ Classifies ecclesiastical i for pronunciation parsing.
                              └─> PronunciationEcclesiasticalService.isEcclesiasticalVocalI(index: number, word: string[], isVowel: (letter: string) => boolean): boolean [projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-rules/pronunciation-ecclesiastical.service.ts:42]
                                 ↳ Checks whether ecclesiastical vocal i in pronunciation parsing logic.
                                └─> PronunciationEcclesiasticalService.isInitialVocalI(index: number, word: string[], isVowel: (letter: string) => boolean): boolean [projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-rules/pronunciation-ecclesiastical.service.ts:56]
                                   ↳ Checks whether initial vocal i in pronunciation parsing logic.
```

**2. `DictionaryCommand.run`** — depth ≥ 16 · decorated-method

```text
🚀 DictionaryCommand.run(_arguments: string[], options: DictionaryCommandOptions): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:485]
   ↳ Runs full dictionary ingestion for the selected lemma range, then applies manual entries.
  └─> DictionaryCommand.ingestAll(startLemma?: string, endLemma?: string): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:378]
     ↳ Iterates cached `data/wiktionary/*.json` pages within an optional lemma range and ingests each file into persisted…
    └─> DictionaryCommand.processFile(file: string, current: number, total: number): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:230]
       ↳ Processes one workflow step for dictionary ingestion.
      └─> DictionaryCommand.ingestLexeme(…): Promise<void> (cycle) [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:412]
         ↳ Ingests one lemma by parsing its Wiktionary HTML into lexemes, saving relations, and recursively resolving…
        └─> DictionaryCommand.processTranslationReferences(saved: Lexeme): Promise<void> (cycle) [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:290]
           ↳ Processes one workflow step for dictionary ingestion.
          └─> LexemesService.parseLexemes(…): Promise<Lexeme[]> [projects/lexico/lexico-cli/src/modules/lexemes/lexemes.service.ts:314]
             ↳ Parses one Wiktionary page into lexemes by iterating `p:has(strong.Latn.headword)` sections and enriching each accepted…
            └─> LexemesService.parseLexemeFromElement(…): Promise<Lexeme | null> [projects/lexico/lexico-cli/src/modules/lexemes/lexemes.service.ts:146]
               ↳ Parses and normalizes inputs for lexeme parsing and persistence.
              └─> LexemesService.enrichLexeme(…): Promise<void> [projects/lexico/lexico-cli/src/modules/lexemes/lexemes.service.ts:73]
                 ↳ Handles an internal workflow step for lexeme parsing and persistence.
                └─> PronunciationService.parse($: cheerio.CheerioAPI, elt: AnyNode, macronizedWord: string): Pronunciation[] [projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/pronunciation.service.ts:179]
                   ↳ Parses pronunciation from a Wiktionary element, one `Pronunciation` per variant.
                  └─> PronunciationService.getEcclesiasticalPronunciations(word: string): string[] [projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/pronunciation.service.ts:150]
                     ↳ Gets ecclesiastical pronunciations used by pronunciation parsing.
                    └─> PronunciationService.getEcclesiasticalPhonemes(wordString: string): PronunciationPhoneme[] [projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/pronunciation.service.ts:124]
                       ↳ Gets ecclesiastical phonemes used by pronunciation parsing.
                      └─> PronunciationClassifierService.processEcclesiasticalCharacter(args: PronunciationEcclesiasticalCharacterContext): number [projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-rules/pronunciation-classifier.service.ts:130]
                         ↳ Processes one ecclesiastical-character position and returns the next index.
                        └─> PronunciationEcclesiasticalService.processEcclesiasticalCharacter(args: PronunciationEcclesiasticalCharacterContext): number [projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-rules/pronunciation-ecclesiastical.service.ts:306]
                           ↳ Processes one ecclesiastical-character position and returns the next index.
                          └─> PronunciationEcclesiasticalService.classifyEcclesiasticalI(…): void [projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-rules/pronunciation-ecclesiastical.service.ts:189]
                             ↳ Classifies ecclesiastical i for pronunciation parsing.
                            └─> PronunciationEcclesiasticalService.isEcclesiasticalVocalI(index: number, word: string[], isVowel: (letter: string) => boolean): boolean [projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-rules/pronunciation-ecclesiastical.service.ts:42]
                               ↳ Checks whether ecclesiastical vocal i in pronunciation parsing logic.
                              └─> PronunciationEcclesiasticalService.isInitialVocalI(index: number, word: string[], isVowel: (letter: string) => boolean): boolean [projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-rules/pronunciation-ecclesiastical.service.ts:56]
                                 ↳ Checks whether initial vocal i in pronunciation parsing logic.
```

**3. `LibraryCommand.run`** — depth ≥ 15 · decorated-method

```text
🚀 LibraryCommand.run(_arguments: string[], options: LibraryCommandOptions): Promise<void> [projects/lexico/lexico-cli/src/modules/library/library.command.ts:423]
   ↳ Orchestrates provider execution with optional author/text scoping and progress logging.
  └─> LibraryCommand.processProvider(…): Promise<void> [projects/lexico/lexico-cli/src/modules/library/library.command.ts:176]
     ↳ Processes one workflow step for library provider orchestration.
    └─> PerseusLibraryService.ingest(options?: { author?: string; text?: string; }): Promise<Author[]> [projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library.service.ts:378]
       ↳ Fetch authors, works, and output markdown files to the data directory.
      └─> PerseusLibraryService.processPerseusFile(…): Promise<void> [projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library.service.ts:177]
         ↳ Processes one workflow step for Perseus XML ingestion.
        └─> PerseusLibraryService.processSourceXmlFile(…): Promise<void> [projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library.service.ts:221]
           ↳ Processes one workflow step for Perseus XML ingestion.
          └─> PerseusLibraryService.writeSourceTextForAuthor(…): Promise<void> [projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library.service.ts:318]
             ↳ Persists generated output for Perseus XML ingestion.
            └─> PerseusLibraryService.writeSourceMarkdownFiles(…): Promise<void> [projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library.service.ts:265]
               ↳ Persists generated output for Perseus XML ingestion.
              └─> PerseusLibraryTextExtractionService.extractTextNodes(…): void (cycle) [projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library-text-extraction.service.ts:207]
                 ↳ Builds markdown file payloads from nested Perseus `textpart` elements.
                └─> PerseusLibraryTextExtractionService.processTextPartChildren(…): void (cycle) [projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library-text-extraction.service.ts:151]
                   ↳ Recurses into child text parts and writes direct child paragraphs.
                  └─> PerseusLibraryTextExtractionService.extractChildTextParts(…): void (cycle) [projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library-text-extraction.service.ts:53]
                     ↳ Visits nested Perseus `textpart` children and extracts eligible sections.
                    └─> PerseusLibraryTextExtractionService.each(…)(_index: number, child: AnyNode): void (cycle) [projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library-text-extraction.service.ts:62]
                      └─> PerseusLibraryTextExtractionService.processLeafTextPart(…): void [projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library-text-extraction.service.ts:106]
                         ↳ Handles leaf nodes that write one markdown text file.
                        └─> PerseusLibraryTextExtractionService.collectParagraphsFromElements(elements: cheerio.Cheerio<AnyNode>, $: cheerio.CheerioAPI): string[] [projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library-text-extraction.service.ts:22]
                           ↳ Collects normalized paragraph text from Perseus XML elements.
                          └─> PerseusLibraryTextExtractionService.each(…)(_index: number, paragraphElement: AnyNode): void [projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library-text-extraction.service.ts:28]
                            └─> LibraryService.formatLineNumber(line: string): string [projects/lexico/lexico-cli/src/modules/library/library.service.ts:48]
                               ↳ Format line numbers consistently.
```

<details>
<summary>24 more call stacks</summary>

**4. `LiteratureCommand.run`** — depth ≥ 11 · decorated-method

```text
🚀 LiteratureCommand.run(_arguments: string[], options: LiteratureCommandOptions): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:297]
   ↳ Runs literature ingestion for the selected provider/author/text scope, or only relinks ingested words under `--relink`.
  └─> LiteratureCommand.ingest(options: LiteratureCommandOptions): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:135]
     ↳ Ingests the texts selected by the provider, author and text options.
    └─> LiteratureCommand.ingestAndDateAuthors(texts: LibraryEntry[]): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:180]
       ↳ Ingests the selected texts, then dates their authors.
      └─> LiteratureAuthorEraService.dateAuthors(): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/author-era/literature-author-era.service.ts:194]
         ↳ Dates each author that has no years, then derives every dated author's era.
        └─> LiteratureAuthorEraService.resolveYears(author: Author): Promise<Partial<AuthorYears>> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/author-era/literature-author-era.service.ts:178]
           ↳ Keeps the years the source gave, else Wikidata's, else the committed table's.
          └─> LiteratureAuthorEraService.lookupAuthor(author: Author): Promise<AuthorYears | undefined> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/author-era/literature-author-era.service.ts:110]
             ↳ Looks the author up on Wikidata by PHI number; a failure is logged and skipped.
            └─> LiteratureAuthorEraService.queryWikidata(phiNumber: string): Promise<AuthorYears | undefined> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/author-era/literature-author-era.service.ts:158]
               ↳ Asks Wikidata for the years of the author with this PHI number; nothing if it has none.
              └─> LiteratureAuthorEraService.pickWikidataYears(…): AuthorYears | undefined [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/author-era/literature-author-era.service.ts:144]
                 ↳ Takes an author's earliest Wikidata birth and death, else the earliest floruit if they are missing or contradict; a…
                └─> LiteratureAuthorEraService.earliestYear(…): number | undefined [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/author-era/literature-author-era.service.ts:65]
                   ↳ The earliest usable year among a field's values in every row.
                  └─> LiteratureAuthorEraService.map(…)(…): number | undefined [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/author-era/literature-author-era.service.ts:70]
                    └─> LiteratureAuthorEraService.parseWikidataYear(value: string | undefined, precision: string | undefined): number | undefined [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/author-era/literature-author-era.service.ts:131]
                       ↳ Reads a Wikidata date as a year, negative for BCE; coarser dates name none, and 31 December counts toward the next year.
```

**5. `LiteratureService.ingestText`** — depth 11 · orphan-root

```text
🚀 LiteratureService.ingestText(ingestArguments: IngestTextArguments): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:314]
  └─> LiteratureService.ingestText(args: IngestTextArguments): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:271]
     ↳ Ingests text in the literature ingestion pipeline.
    └─> LiteratureService.ingestLines(text: Text, ast: Root): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:237]
       ↳ Ingests lines in the literature ingestion pipeline.
      └─> LiteratureService.extractTokensFromLine(…): _QueryDeepPartialEntity<Token>[] [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:155]
         ↳ Extracts tokens from line from literature ingestion input.
        └─> LiteratureService.map(…)(…): { author: { id: string; }; data: string; index: number; isPunctuation: boolean; line: { id: string; }; text: { id: string; }; word: { id: string; } | null; } [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:161]
          └─> LiteratureWordLinkingService.resolve(token: string, words: ReadonlyMap<string, string>): null | string [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature-word-linking.service.ts:205]
             ↳ Resolves a literature word to a dictionary word id, or null when nothing in the dictionary is a defensible spelling of…
            └─> LiteratureWordLinkingService.resolveWithoutEnclitic(folded: string, index: WordIndex): null | string [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature-word-linking.service.ts:152]
               ↳ Looks a word up again with its -que, -ve or -ne taken off.
              └─> LiteratureWordLinkingService.resolveFolded(normalized: string, folded: string, index: WordIndex): null | string [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature-word-linking.service.ts:143]
                 ↳ Looks a normalized word up by its folded spelling.
                └─> LiteratureWordLinkingService.pickClosest(candidates: [string, string][] | undefined, target: string): null | string [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature-word-linking.service.ts:122]
                   ↳ Chooses the candidate spelled closest to the target, the alphabetically first among equals.
                  └─> LiteratureWordLinkingService.toSorted(…)(first: [string, string], second: [string, string]): number [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature-word-linking.service.ts:127]
                    └─> LiteratureWordLinkingService.distance(spelling: string, target: string): number [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature-word-linking.service.ts:71]
                       ↳ How far a spelling is from the target: length difference first, then differing letters.
```

**6. `LatinLibraryCommand.run`** — depth ≥ 10 · decorated-method

```text
🚀 LatinLibraryCommand.run(): Promise<void> [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:381]
   ↳ Crawls The Latin Library and caches discovered HTML pages locally.
  └─> LatinLibraryCommand.from(…)(): Promise<void> [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:428]
    └─> LatinLibraryCommand.worker(): Promise<void> [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:419]
      └─> LatinLibraryCommand.processQueueUrl(urlString: string, host: string, enqueue: (url: string) => void): Promise<void> [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:345]
         ↳ Processes one workflow step for Latin Library source crawling.
        └─> LatinLibraryCommand.parseHtmlForLinks(html: string, baseUrl: string, enqueue: (url: string) => void): void [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:272]
           ↳ Parses and normalizes inputs for Latin Library source crawling.
          └─> LatinLibraryCommand.each(…)(this: Element, _index: number, a: Element): void [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:279]
            └─> LatinLibraryCommand.processLink(href: string, baseUrl: string, enqueue: (url: string) => void): void [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:324]
               ↳ Processes one workflow step for Latin Library source crawling.
              └─> LatinLibraryCommand.shouldSkipLink(href: string): boolean [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:370]
                 ↳ Handles an internal workflow step for Latin Library source crawling.
                └─> LatinLibraryCommand.isIgnoredLinkFileName(href: string): boolean [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:190]
                   ↳ Returns whether the current input should proceed in Latin Library source crawling.
                  └─> LatinLibraryCommand.some(…)(f: string): boolean [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:200]
```

**7. `WiktionaryCommand.run`** — depth ≥ 9 · decorated-method

```text
🚀 WiktionaryCommand.run(_arguments?: string[], options?: WiktionaryCommandOptions): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:363]
   ↳ Runs the Wiktionary ingestion pipeline.
  └─> WiktionaryCommand.ingestWiktionary(startLemma?: string, endLemma?: string): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:321]
     ↳ Scrapes every configured Latin category from Wiktionary, following pagination and storing each article's HTML as JSON…
    └─> WiktionaryCommand.ingestCategory(category?: Category, startPath?: string, endLemma?: string): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:150]
       ↳ Ingests category in the Wiktionary ingestion pipeline.
      └─> WiktionaryCommand.processWiktionaryCategoryLink(a: Element, $: cheerio.CheerioAPI, category: string): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:267]
         ↳ Processes wiktionary category link during Wiktionary ingestion.
        └─> WiktionaryCommand.ingestWord(word: string, urlPath: string, category: string): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:195]
           ↳ Ingests word in the Wiktionary ingestion pipeline.
          └─> WiktionaryCommand.saveWiktionaryEntry(…): void [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:302]
             ↳ Save wiktionary entry for Wiktionary ingestion.
            └─> WiktionaryCommand.getEntryFilePath(word: string): string [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:123]
               ↳ Resolves the cached JSON path for a word so a resumed crawl can skip it.
              └─> WiktionaryCommand.escapeCapitals(word: string): string [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:62]
                 ↳ Escape capitals for Wiktionary ingestion.
                └─> WiktionaryCommand.replaceAll(…)(character: string): string [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:65]
```

**8. `PartOfSpeechService.generic`** — depth ≥ 6 · orphan-root

```text
🚀 PartOfSpeechService.generic(): unknown [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:445]
  └─> PartOfSpeechFormsService.parseGenericForms(args: { $: cheerio.CheerioAPI; elt: AnyNode; lexeme: Lexeme; }): unknown [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:365]
     ↳ Parses non-verb inflection table forms into nested identifiers.
    └─> PartOfSpeechFormsService.findGenericIdentifiers(…): string[] [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:58]
       ↳ Finds generic identifiers for part-of-speech parsing workflows.
      └─> PartOfSpeechFormsService.collectTableIdentifiers(index: number, index_: number, table_: string[][]): Set<string> [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:35]
         ↳ Collects table identifiers required by part-of-speech parsing.
        └─> PartOfSpeechFormsService.scanTableAxis(…): { finalIndex: number; identifiers: Set<string>; } [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:306]
           ↳ Scans table axis for part-of-speech parsing context.
          └─> PartOfSpeechFormsService.isGenericFormCell(cell: string): boolean [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:131]
             ↳ Checks whether generic form cell in part-of-speech parsing logic.
```

**9. `PartOfSpeechService.verb`** — depth ≥ 6 · orphan-root

```text
🚀 PartOfSpeechService.verb(): unknown [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:447]
  └─> PartOfSpeechFormsService.parseVerbForms(args: { $: cheerio.CheerioAPI; elt: AnyNode; }): unknown [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:411]
     ↳ Parses verb inflection table forms into nested identifiers.
    └─> PartOfSpeechFormsService.processVerbFormRow(…): void [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:232]
       ↳ Processes verb form row during part-of-speech parsing.
      └─> PartOfSpeechFormsService.findVerbIdentifiers(index: number, index_: number, table_: string[][]): string[] [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:87]
         ↳ Finds verb identifiers for part-of-speech parsing workflows.
        └─> PartOfSpeechFormsService.scanVerbHeader(…): { finalIndex: number; identifiers: Set<string>; } [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:324]
           ↳ Scans verb header for part-of-speech parsing context.
          └─> PartOfSpeechFormsService.isVerbFormCell(cell: string): boolean [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:150]
             ↳ Checks whether verb form cell in part-of-speech parsing logic.
```

**10. `EpigraphikDatenbankClaussSlabyCommand.run`** — depth 5 · decorated-method

```text
🚀 EpigraphikDatenbankClaussSlabyCommand.run(): Promise<void> [projects/lexico/lexico-cli/src/modules/library/modules/epigraphik-datenbank-clauss-slaby/epigraphik-datenbank-clauss-slaby.command.ts:137]
   ↳ Runs the ingestion of epigraphs by downloading chunks to the filesystem
  └─> EpigraphikDatenbankClaussSlabyCommand.downloadChunkIfMissing(start: number): Promise<boolean> [projects/lexico/lexico-cli/src/modules/library/modules/epigraphik-datenbank-clauss-slaby/epigraphik-datenbank-clauss-slaby.command.ts:75]
     ↳ Handles an internal workflow step for EDCS chunk ingestion.
    └─> EpigraphikDatenbankClaussSlabyCommand.downloadChunkData(start: number, chunkFile: string): Promise<boolean> [projects/lexico/lexico-cli/src/modules/library/modules/epigraphik-datenbank-clauss-slaby/epigraphik-datenbank-clauss-slaby.command.ts:50]
       ↳ Handles an internal workflow step for EDCS chunk ingestion.
      └─> EpigraphikDatenbankClaussSlabyCommand.saveChunkData(start: number, chunkFile: string): Promise<boolean> [projects/lexico/lexico-cli/src/modules/library/modules/epigraphik-datenbank-clauss-slaby/epigraphik-datenbank-clauss-slaby.command.ts:97]
         ↳ Persists generated output for EDCS chunk ingestion.
        └─> EpigraphikDatenbankClaussSlabyCommand.anonymous(resolve: (value: unknown) => void): void [projects/lexico/lexico-cli/src/modules/library/modules/epigraphik-datenbank-clauss-slaby/epigraphik-datenbank-clauss-slaby.command.ts:128]
```

**11. `PartOfSpeechService.adjective`** — depth ≥ 5 · orphan-root

```text
🚀 PartOfSpeechService.adjective(): Inflection [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:418]
  └─> PartOfSpeechService.ingestAdjectiveInflection($: cheerio.CheerioAPI, elt: AnyNode): Inflection [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:187]
     ↳ Ingests adjective inflection in the part-of-speech parsing pipeline.
    └─> PartOfSpeechService.buildAdjectiveInflection(declension: string): AdjectiveInflection [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:142]
       ↳ Builds adjective inflection for part-of-speech parsing.
      └─> PartOfSpeechService.findTypedValue(…): ValueType | undefined [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:129]
         ↳ Returns the first matching typed value from the provided candidate list.
        └─> PartOfSpeechService.find(…)(value: ValueType): value is ValueType [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:133]
```

**12. `PartOfSpeechService.noun`** — depth ≥ 5 · orphan-root

```text
🚀 PartOfSpeechService.noun(): Inflection [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:420]
  └─> PartOfSpeechService.ingestNounInflection($: cheerio.CheerioAPI, elt: AnyNode): Inflection [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:249]
     ↳ Ingests noun inflection in the part-of-speech parsing pipeline.
    └─> PartOfSpeechService.buildNounInflection(declension: string, gender: string): NounInflection [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:161]
       ↳ Builds noun inflection for part-of-speech parsing.
      └─> PartOfSpeechService.findTypedValue(…): ValueType | undefined [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:129]
         ↳ Returns the first matching typed value from the provided candidate list.
        └─> PartOfSpeechService.find(…)(value: ValueType): value is ValueType [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:133]
```

**13. `CorpusScriptorumEcclesiasticorumLatinorumCommand.run`** — depth 4 · decorated-method

```text
🚀 CorpusScriptorumEcclesiasticorumLatinorumCommand.run(): Promise<void> [projects/lexico/lexico-cli/src/modules/library/modules/corpus-scriptorum-ecclesiasticorum-latinorum/corpus-scriptorum-ecclesiasticorum-latinorum.command.ts:127]
   ↳ Downloads all eligible CSEL Latin XML source files into the local cache.
  └─> CorpusScriptorumEcclesiasticorumLatinorumCommand.downloadSourceXmlFileIfMissing(xmlPath: string): Promise<void> [projects/lexico/lexico-cli/src/modules/library/modules/corpus-scriptorum-ecclesiasticorum-latinorum/corpus-scriptorum-ecclesiasticorum-latinorum.command.ts:47]
     ↳ Downloads one XML file unless it is already present in the local source cache.
    └─> CorpusScriptorumEcclesiasticorumLatinorumCommand.fetchAndWriteXmlFile(fileUrl: string, targetPath: string): Promise<void> [projects/lexico/lexico-cli/src/modules/library/modules/corpus-scriptorum-ecclesiasticorum-latinorum/corpus-scriptorum-ecclesiasticorum-latinorum.command.ts:76]
       ↳ Loads source data required by CSEL source ingestion.
      └─> CorpusScriptorumEcclesiasticorumLatinorumCommand.anonymous(resolve: (value: unknown) => void): void [projects/lexico/lexico-cli/src/modules/library/modules/corpus-scriptorum-ecclesiasticorum-latinorum/corpus-scriptorum-ecclesiasticorum-latinorum.command.ts:88]
```

**14. `PerseusCommand.run`** — depth 4 · decorated-method

```text
🚀 PerseusCommand.run(): Promise<void> [projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus.command.ts:133]
   ↳ Discovers eligible Perseus XML files and stores missing files in the local cache.
  └─> PerseusCommand.downloadSourceXmlFileIfMissing(xmlPath: string): Promise<void> [projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus.command.ts:58]
     ↳ Download source xml file if missing for Perseus source ingestion.
    └─> PerseusCommand.fetchAndWriteXmlFile(fileUrl: string, targetPath: string): Promise<void> [projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus.command.ts:81]
       ↳ Fetch and write xml file for Perseus source ingestion.
      └─> PerseusCommand.anonymous(resolve: (value: unknown) => void): void [projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus.command.ts:92]
```

**15. `PartOfSpeechService.preposition`** — depth ≥ 4 · orphan-root

```text
🚀 PartOfSpeechService.preposition(): Inflection [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:422]
  └─> PartOfSpeechService.ingestPrepositionInflection($: cheerio.CheerioAPI, elt: AnyNode): Inflection [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:293]
     ↳ Ingests preposition inflection in the part-of-speech parsing pipeline.
    └─> PartOfSpeechService.findTypedValue(…): ValueType | undefined [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:129]
       ↳ Returns the first matching typed value from the provided candidate list.
      └─> PartOfSpeechService.find(…)(value: ValueType): value is ValueType [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:133]
```

**16. `PartOfSpeechService.pronoun`** — depth ≥ 4 · orphan-root

```text
🚀 PartOfSpeechService.pronoun(): Inflection [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:423]
  └─> PartOfSpeechService.ingestPronounInflection($: cheerio.CheerioAPI, elt: AnyNode): Inflection [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:318]
     ↳ Ingests pronoun inflection in the part-of-speech parsing pipeline.
    └─> PartOfSpeechService.findTypedValue(…): ValueType | undefined [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:129]
       ↳ Returns the first matching typed value from the provided candidate list.
      └─> PartOfSpeechService.find(…)(value: ValueType): value is ValueType [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:133]
```

**17. `PartOfSpeechService.verb`** — depth ≥ 4 · orphan-root

```text
🚀 PartOfSpeechService.verb(): Inflection [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:425]
  └─> PartOfSpeechService.ingestVerbInflection($: cheerio.CheerioAPI, elt: AnyNode): Inflection [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:350]
     ↳ Ingests verb inflection in the part-of-speech parsing pipeline.
    └─> PartOfSpeechService.findTypedValue(…): ValueType | undefined [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:129]
       ↳ Returns the first matching typed value from the provided candidate list.
      └─> PartOfSpeechService.find(…)(value: ValueType): value is ValueType [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:133]
```

**18. `PartOfSpeechService.adverb`** — depth 3 · orphan-root

```text
🚀 PartOfSpeechService.adverb(): unknown [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:444]
  └─> PartOfSpeechService.ingestAdverbForms(principalParts: PrincipalPart[]): unknown [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:221]
     ↳ Ingests adverb forms in the part-of-speech parsing pipeline.
    └─> PartOfSpeechService.getTextOrEmpty(part: PrincipalPart | undefined): string[] [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:182]
       ↳ Gets text or empty used by part-of-speech parsing.
```

**19. `ClearCommand.run`** — depth 2 · decorated-method

```text
🚀 ClearCommand.run(_passedParameters: string[], options: ClearCommandOptions): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/clear/clear.command.ts:138]
   ↳ Runs the clear pipeline for the options provided. If no options are specified, it prompts the user.
  └─> ClearCommand.parsePromptResponse(response: unknown): ClearPromptResponse [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/clear/clear.command.ts:88]
     ↳ Parses prompt output into strongly typed clear options.
```

**20. `FormsService.setTransientWords`** — depth 2 · orphan-root

```text
🚀 FormsService.setTransientWords(form: Form, words: string[]): void [projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/forms.service.ts:148]
   ↳ Sets transient word strings for a Form, used during ingestion to link forms to Word rows but never persisted on the…
  └─> FormsTransientWordsService.setTransientWords(form: Form, words: string[]): void [projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/modules/forms-builder/forms-transient-words.service.ts:34]
     ↳ Associates a list of transient words with a given Form entity.
```

**21. `normalizeStringArray`** — depth 2 · orphan-root

```text
🚀 normalizeStringArray(…): string[] [projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/forms.constants.ts:21]
  └─> isNormalizableStringArray(…): boolean [projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/forms.constants.ts:17]
```

**22. `compactStringValues`** — depth 2 · orphan-root

```text
🚀 compactStringValues(…): string[] [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.constants.ts:17]
  └─> isCompactStringArray(…): boolean [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.constants.ts:13]
```

**23. `PartOfSpeechService.adverb`** — depth 2 · orphan-root

```text
🚀 PartOfSpeechService.adverb(): Inflection [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:419]
  └─> PartOfSpeechService.ingestAdverbInflection(principalParts: PrincipalPart[]): Inflection [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:235]
     ↳ Ingests adverb inflection in the part-of-speech parsing pipeline.
```

**24. `PartOfSpeechService.prefix`** — depth 2 · orphan-root

```text
🚀 PartOfSpeechService.prefix(): Inflection [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:421]
  └─> PartOfSpeechService.ingestPrefixInflection(): Inflection [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:288]
     ↳ Ingests prefix inflection in the part-of-speech parsing pipeline.
```

**25. `PartOfSpeechService.uninflected`** — depth 2 · orphan-root

```text
🚀 PartOfSpeechService.uninflected(): Inflection [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:424]
  └─> PartOfSpeechService.ingestConjunctionInflection(): Inflection [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:244]
     ↳ Ingests conjunction inflection in the part-of-speech parsing pipeline.
```

**26. `PartOfSpeechService.anonymous`** — depth 2 · orphan-root

```text
🚀 PartOfSpeechService.anonymous(): Inflection [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:427]
  └─> PartOfSpeechService.ingestConjunctionInflection(): Inflection [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:244]
     ↳ Ingests conjunction inflection in the part-of-speech parsing pipeline.
```

**27. `LiteratureWordNormalizationService.escapeCapitals`** — depth 2 · orphan-root

```text
🚀 LiteratureWordNormalizationService.escapeCapitals(word: string): string [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/text-ingestion/literature-word-normalization.service.ts:28]
   ↳ Escapes capitals as an underscore and the lowercase letter, matching how the dictionary stores words whose case is…
  └─> LiteratureWordNormalizationService.replaceAll(…)(character: string): string [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/text-ingestion/literature-word-normalization.service.ts:31]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `LatinLibraryService.ingest` | 8 | `LatinLibraryService.readSourceCacheFile`, `LatinLibraryService.buildRootAuthors`, `LatinLibraryService.expandCategoryAuthors`, `LatinLibraryService.sort(…)`, `LatinLibraryService.filter(…)`, `LatinLibraryService.processAuthorPage`, `LatinLibraryService.writeAuthorTexts`, `LatinLibraryService.forEach(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.service.ts:420` |
| `PronunciationEcclesiasticalService.processEcclesiasticalCharacter` | 8 | `PronunciationEcclesiasticalService.classifyEcclesiasticalC`, `PronunciationEcclesiasticalService.classifyEcclesiasticalG`, `PronunciationEcclesiasticalService.classifyEcclesiasticalH`, `PronunciationEcclesiasticalService.classifyEcclesiasticalI`, `PronunciationEcclesiasticalService.classifyEcclesiasticalS`, `PronunciationEcclesiasticalService.classifyEcclesiasticalT`, `PronunciationEcclesiasticalService.classifyEcclesiasticalX`, `PronunciationEcclesiasticalService.lookupMultiCharacterPhoneme` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-rules/pronunciation-ecclesiastical.service.ts:306` |
| `ManualService.ingestManual` | 7 | `ManualService.deleteManual`, `ManualService.createManual`, `ManualService.buildHicTemplate`, `ManualService.buildIlleTemplate`, `ManualService.buildOmnisTemplate`, `ManualService.ingestPraenomenAbbreviations`, `ManualService.ingestRomanNumerals` | `projects/lexico/lexico-cli/src/modules/manual/manual.service.ts:483` |

<details>
<summary>316 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `LexemesService.enrichLexeme` | 7 | `PrincipalPartsService.parsePrincipalParts`, `PartOfSpeechService.ingestInflection`, `TranslationsService.parseTranslations`, `EtymologyService.parse`, `PronunciationService.parse`, `PartOfSpeechService.parseForms`, `FormsBuilderService.buildFormsForPartOfSpeech` | `projects/lexico/lexico-cli/src/modules/lexemes/lexemes.service.ts:73` |
| `LiteratureService.ingestLines` | 7 | `LiteratureService.getWordsCache`, `LiteratureService.filter(…)`, `LiteratureService.map(…)`, `LiteratureService.upsertAndFetchLines`, `LiteratureService.extractTokensFromLine`, `LiteratureService.upsertTokens`, `LiteratureAttributesService.countTokens` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:237` |
| `LiteratureCommand.ingest` | 7 | `LiteratureService.scanLibrary`, `LiteratureCommand.resolveFilter`, `LiteratureCommand.getProviderChoices`, `LiteratureCommand.getAuthorChoices`, `LiteratureCommand.getTextChoices`, `LiteratureCommand.selectTextsToIngest`, `LiteratureCommand.ingestAndDateAuthors` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:135` |
| `LibraryCommand.parseIngestOptions` | 6 | `LibraryCommand.getProviderChoices`, `IngestionOptionsService.getOptionText`, `IngestionOptionsService.requireChoice`, `IngestionOptionsService.selectChoice`, `LibraryCommand.getAuthorChoices`, `LibraryCommand.getTextChoices` | `projects/lexico/lexico-cli/src/modules/library/library.command.ts:138` |
| `LatinLibraryService.processTextLink` | 6 | `LatinLibraryBuilderService.isSkippedHref`, `LatinLibraryBuilderService.isTextFileHref`, `LatinLibraryBuilderService.isExternalOrSelfLink`, `LatinLibraryBuilderService.findRawBookHeading`, `LatinLibraryBuilderService.buildTextEntityForLink`, `LatinLibraryService.addTextToBook` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.service.ts:218` |
| `LatinLibraryService.writeWorkText` | 6 | `LatinLibraryService.getMetadataString`, `LatinLibraryService.readSourceCacheFile`, `LatinLibraryBuilderService.parseWorkParagraphs`, `LibraryService.hasValidTextContent`, `LatinLibraryBuilderService.buildWorkMarkdownContent`, `LatinLibraryService.saveWorkTextMarkdown` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.service.ts:381` |
| `FormsService.ingestLexemeForms` | 6 | `FormsService.findExistingFormsByLexemeId`, `FormsService.preserveMatchingExistingFormIdentity`, `FormsService.map(…)`, `FormsService.saveFormsForLexeme`, `FormsService.buildFormsByNormalizedWordMap`, `WordsService.upsertWordsAndJunctions` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/forms.service.ts:120` |
| `PronunciationClassicalService.processClassicalCharacter` | 6 | `PronunciationClassicalService.classifyClassicalH`, `PronunciationClassicalService.classifyClassicalI`, `PronunciationClassicalService.classifyClassicalJ`, `PronunciationClassicalService.classifyClassicalN`, `PronunciationClassicalService.lookupClassicalDevocalizeCharacter`, `PronunciationClassicalService.lookupMultiCharacterPhoneme` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-rules/pronunciation-classical.service.ts:140` |
| `LexemesService.saveLexemeRelations` | 6 | `LexemesService.saveInflection`, `PrincipalPartsService.ingestLexemePrincipalParts`, `PronunciationService.ingestLexemePronunciations`, `LexemesService.saveTranslations`, `FormsService.ingestLexemeForms`, `WordsService.ingestLexemeWords` | `projects/lexico/lexico-cli/src/modules/lexemes/lexemes.service.ts:225` |
| `LiteratureWordLinkingService.resolve` | 6 | `LiteratureWordNormalizationService.normalize`, `LiteratureWordLinkingService.getIndex`, `LiteratureWordNormalizationService.fold`, `LiteratureWordLinkingService.resolveFolded`, `LiteratureWordLinkingService.resolveWithoutEnclitic`, `LiteratureWordLinkingService.resolveDiphthongs` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature-word-linking.service.ts:205` |
| `WordsService.ingestLexemeWords` | 5 | `WordsService.getLexemeWords`, `WordsService.filter(…)`, `WordsService.map(…)`, `WordsService.map(…)`, `WordsService.map(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/words/words.service.ts:119` |
| `WordsService.upsertWordsAndJunctions` | 5 | `WordsService.map(…)`, `WordsService.map(…)`, `WordsService.map(…)`, `WordsService.insertWordFormChunks`, `WordsService.buildWordFormValues` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/words/words.service.ts:166` |
| `LibraryCommand.getTextChoices` | 5 | `LibraryCommand.scanLibrary`, `LibraryCommand.filter(…)`, `LibraryCommand.filter(…)`, `LibraryCommand.map(…)`, `LibraryCommand.map(…)` | `projects/lexico/lexico-cli/src/modules/library/library.command.ts:105` |
| `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.processSourceXmlFile` | 5 | `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.parseSourceXmlFile`, `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.getOrCreateAuthor`, `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.writeSourceTextForAuthor`, `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.anonymous`, `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.logSourceProgress` | `projects/lexico/lexico-cli/src/modules/library/modules/corpus-scriptorum-ecclesiasticorum-latinorum/corpus-scriptorum-ecclesiasticorum-latinorum-library.service.ts:248` |
| `PerseusLibraryService.processSourceXmlFile` | 5 | `PerseusLibraryService.loadSourceXmlFile`, `PerseusLibraryService.isFilteredOut`, `PerseusLibraryService.extractPerseusMetadata`, `PerseusLibraryService.getOrCreatePerseusAuthor`, `PerseusLibraryService.writeSourceTextForAuthor` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library.service.ts:221` |
| `LatinLibraryCommand.run` | 5 | `LatinLibraryCommand.fetchAndCachePage`, `LatinLibraryCommand.getAuthorUrls`, `LatinLibraryCommand.getFinalAuthorUrls`, `LatinLibraryCommand.enqueueAuthorUrls`, `LatinLibraryCommand.from(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:381` |
| `FormsBuilderVerbService.buildInfinitiveFormsByTense` | 5 | `FormsBuilderGuardsService.isFormNonFiniteTense`, `FormsBuilderGuardsService.isRecord`, `FormsBuilderGuardsService.isFormVoice`, `FormsBuilderGuardsService.isStringArray`, `FormsTransientWordsService.setTransientWords` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/modules/forms-builder/forms-builder-verb.service.ts:148` |
| `FormsBuilderService.buildVerbFormsFromRaw` | 5 | `FormsBuilderGuardsService.isRecord`, `FormsBuilderGuardsService.isFormMood`, `FormsBuilderService.buildFiniteVoiceForms`, `FormsBuilderService.buildVerbNonFiniteForms`, `FormsBuilderService.buildVerbNounForms` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/modules/forms-builder/forms-builder.service.ts:378` |
| `PartOfSpeechFormsService.findGenericIdentifiers` | 5 | `PartOfSpeechFormsService.collectTableIdentifiers`, `PartOfSpeechFormsService.some(…)`, `PartOfSpeechFormsService.find(…)`, `PartOfSpeechFormsService.find(…)`, `PartOfSpeechFormsService.find(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:58` |
| `DictionaryCommand.processTranslationReferences` | 5 | `TranslationsService.extractTranslationReferences`, `LexemesService.existsByLemma`, `DictionaryCommand.ingestLexeme`, `TranslationsService.findTranslationsWithReferences`, `DictionaryCommand.ingestTranslationReference` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:290` |
| `DictionaryCommand.resolveEndLemma` | 5 | `DictionaryCommand.filter(…)`, `DictionaryCommand.getLemmaChoices`, `IngestionOptionsService.getOptionText`, `IngestionOptionsService.requireChoice`, `IngestionOptionsService.selectChoice` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:326` |
| `DictionaryCommand.ingestLexeme` | 5 | `DictionaryCommand.getPageForLexeme`, `LexemesService.parseLexemes`, `DictionaryCommand.getDisambiguatorOffset`, `LexemesService.saveParsedLexeme`, `DictionaryCommand.processTranslationReferences` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:412` |
| `LiteratureService.ingestText` | 5 | `LiteratureService.parseFrontmatter`, `LiteratureAttributesService.isRecord`, `LiteratureAttributesService.mergeAuthor`, `LiteratureService.saveTextToDatabase`, `LiteratureService.ingestLines` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:271` |
| `LiteratureCommand.getTextChoices` | 5 | `LiteratureService.scanLibrary`, `LiteratureCommand.filter(…)`, `LiteratureCommand.filter(…)`, `LiteratureCommand.map(…)`, `LiteratureCommand.map(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:111` |
| `LexicoIngestionCommand.executeStages` | 5 | `WiktionaryCommand.run`, `DictionaryCommand.ingestAll`, `LexicoIngestionCommand.runLibrarySourcesStage`, `LibraryCommand.run`, `LiteratureCommand.run` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/lexico-ingestion.command.ts:55` |
| `LibraryCommand.getAuthorChoices` | 4 | `LibraryCommand.scanLibrary`, `LibraryCommand.filter(…)`, `LibraryCommand.map(…)`, `LibraryCommand.map(…)` | `projects/lexico/lexico-cli/src/modules/library/library.command.ts:83` |
| `LibraryCommand.processProvider` | 4 | `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.ingest`, `EpigraphikDatenbankClaussSlabyLibraryService.ingest`, `LatinLibraryService.ingest`, `PerseusLibraryService.ingest` | `projects/lexico/lexico-cli/src/modules/library/library.command.ts:176` |
| `EpigraphikDatenbankClaussSlabyLibraryService.ingest` | 4 | `EpigraphikDatenbankClaussSlabyLibraryService.readSourceChunkFiles`, `EpigraphikDatenbankClaussSlabyLibraryService.createSourceAuthor`, `EpigraphikDatenbankClaussSlabyLibraryService.processSourceChunkStage`, `EpigraphikDatenbankClaussSlabyLibraryService.reportAttributeCoverage` | `projects/lexico/lexico-cli/src/modules/library/modules/epigraphik-datenbank-clauss-slaby/epigraphik-datenbank-clauss-slaby-library.service.ts:259` |
| `LatinLibraryService.processAuthorPage` | 4 | `LatinLibraryService.getMetadataString`, `LatinLibraryService.readSourceCacheFile`, `LatinLibraryBuilderService.extractAuthorPageMetadata`, `LatinLibraryService.collectAuthorTexts` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.service.ts:181` |
| `PerseusLibraryService.writeSourceMarkdownFiles` | 4 | `LibraryService.splitTextAttributes`, `PerseusLibraryTextExtractionService.extractTextNodes`, `PerseusLibraryService.writeTextFiles`, `PerseusLibraryService.anonymous` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library.service.ts:265` |
| `CorpusScriptorumEcclesiasticorumLatinorumCommand.run` | 4 | `CorpusScriptorumEcclesiasticorumLatinorumCommand.fetchTree`, `CorpusScriptorumEcclesiasticorumLatinorumCommand.map(…)`, `CorpusScriptorumEcclesiasticorumLatinorumCommand.filter(…)`, `CorpusScriptorumEcclesiasticorumLatinorumCommand.downloadSourceXmlFileIfMissing` | `projects/lexico/lexico-cli/src/modules/library/modules/corpus-scriptorum-ecclesiasticorum-latinorum/corpus-scriptorum-ecclesiasticorum-latinorum.command.ts:127` |
| `LatinLibraryCommand.processQueueUrl` | 4 | `LatinLibraryCommand.fetchAndCachePage`, `LatinLibraryCommand.isParsableHtmlExtension`, `LatinLibraryCommand.getBaseUrl`, `LatinLibraryCommand.parseHtmlForLinks` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:345` |
| `ManualService.ingestRomanNumerals` | 4 | `NumeralsService.toRoman`, `ManualService.buildRomanNumeralTemplate`, `Translation.constructor`, `ManualService.createManual` | `projects/lexico/lexico-cli/src/modules/manual/manual.service.ts:330` |
| `FormsBuilderService.buildAdjectivalNumberForms` | 4 | `FormsBuilderGuardsService.isFormCase`, `FormsBuilderGuardsService.isFormNumber`, `FormsBuilderGuardsService.isStringArray`, `FormsBuilderService.createAdjectivalForm` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/modules/forms-builder/forms-builder.service.ts:110` |
| `FormsBuilderService.buildNominalNumberForms` | 4 | `FormsBuilderGuardsService.isFormCase`, `FormsBuilderGuardsService.isFormNumber`, `FormsBuilderGuardsService.isStringArray`, `FormsTransientWordsService.setTransientWords` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/modules/forms-builder/forms-builder.service.ts:314` |
| `FormsBuilderService.buildVerbNonFiniteForms` | 4 | `FormsBuilderGuardsService.isRecord`, `FormsBuilderService.buildInfinitiveForms`, `FormsBuilderService.buildParticipleFormsFromRaw`, `FormsBuilderVerbService.buildInfinitiveFormsByTense` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/modules/forms-builder/forms-builder.service.ts:403` |
| `FormsBuilderService.buildFormsForPartOfSpeech` | 4 | `FormsBuilderService.buildAdjectivalFormsFromRaw`, `FormsBuilderService.buildAdverbFormsFromRaw`, `FormsBuilderService.buildNominalFormsFromRaw`, `FormsBuilderService.buildVerbFormsFromRaw` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/modules/forms-builder/forms-builder.service.ts:471` |
| `PartOfSpeechFormsService.findVerbIdentifiers` | 4 | `PartOfSpeechFormsService.scanVerbHeader(…)`, `PartOfSpeechFormsService.scanVerbHeader`, `PartOfSpeechFormsService.scanVerbHeader(…)`, `PartOfSpeechFormsService.map(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:87` |
| `PartOfSpeechFormsService.parseGenericForms` | 4 | `PartOfSpeechFormsService.parseFormTable`, `PartOfSpeechFormsService.map(…)`, `PartOfSpeechFormsService.findGenericIdentifiers`, `PartOfSpeechFormsService.sortIdentifiers` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:365` |
| `PronunciationService.parse` | 4 | `PronunciationService.buildDefaultPronunciation`, `PronunciationService.getClassicalPhonemes`, `PronunciationService.getEcclesiasticalPronunciations`, `PronunciationClassifierService.applyWiktionaryPronunciations` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/pronunciation.service.ts:179` |
| `TranslationsService.parseTranslations` | 4 | `TranslationsService.capitalizeFirstLetter`, `TranslationsService.map(…)`, `Translation.constructor`, `TranslationsService.filter(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/translations/translations.service.ts:96` |
| `LexemesService.parseLexemeFromElement` | 4 | `PartOfSpeechService.getPartOfSpeech`, `PartOfSpeechService.getFirstPrincipalPartName`, `LexemesService.buildLexeme`, `LexemesService.enrichLexeme` | `projects/lexico/lexico-cli/src/modules/lexemes/lexemes.service.ts:146` |
| `DictionaryCommand.processTranslationMatch` | 4 | `LexemesService.findLexemesByLemmaWithTranslations`, `DictionaryCommand.normalize`, `DictionaryCommand.find(…)`, `DictionaryCommand.map(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:255` |
| `DictionaryCommand.resolveStartLemma` | 4 | `DictionaryCommand.getLemmaChoices`, `IngestionOptionsService.getOptionText`, `IngestionOptionsService.requireChoice`, `IngestionOptionsService.selectChoice` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:353` |
| `DictionaryCommand.run` | 4 | `DictionaryCommand.resolveStartLemma`, `DictionaryCommand.resolveEndLemma`, `DictionaryCommand.ingestAll`, `ManualService.ingestManual` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:485` |
| `LiteratureWordLinkingService.relinkTokens` | 4 | `LiteratureWordLinkingService.loadWords`, `LiteratureWordLinkingService.linkChunk`, `LiteratureWordLinkingService.map(…)`, `LiteratureWordLinkingService.countRecognisedWords` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature-word-linking.service.ts:172` |
| `LiteratureCommand.getAuthorChoices` | 4 | `LiteratureService.scanLibrary`, `LiteratureCommand.filter(…)`, `LiteratureCommand.map(…)`, `LiteratureCommand.map(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:84` |
| `LiteratureCommand.selectTextsToIngest` | 4 | `LiteratureCommand.filter(…)`, `LiteratureCommand.filter(…)`, `LiteratureCommand.filter(…)`, `LiteratureCommand.deduplicateByProvider` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:221` |
| `WiktionaryCommand.ingestCategory` | 4 | `WiktionaryCommand.fetchCategoryPage`, `WiktionaryCommand.isPastEnd`, `WiktionaryCommand.processWiktionaryCategoryLink`, `WiktionaryCommand.handleCategoryError` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:150` |
| `LexicoIngestionCommand.runLibrarySourcesStage` | 4 | `PerseusCommand.run`, `LatinLibraryCommand.run`, `CorpusScriptorumEcclesiasticorumLatinorumCommand.run`, `EpigraphikDatenbankClaussSlabyCommand.run` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/lexico-ingestion.command.ts:150` |
| `LibraryCommand.run` | 3 | `LibraryCommand.parseIngestOptions`, `LibraryCommand.buildIngestParameters`, `LibraryCommand.processProvider` | `projects/lexico/lexico-cli/src/modules/library/library.command.ts:423` |
| `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.writeSourceTextForAuthor` | 3 | `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.createCselTextEntity`, `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.extractParagraphs`, `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.buildCselTextContent` | `projects/lexico/lexico-cli/src/modules/library/modules/corpus-scriptorum-ecclesiasticorum-latinorum/corpus-scriptorum-ecclesiasticorum-latinorum-library.service.ts:351` |
| `LatinLibraryBuilderService.extractLinesFromParagraph` | 3 | `LibraryService.cleanBoilerplate`, `LatinLibraryBuilderService.parseParagraphHtml`, `LatinLibraryBuilderService.extractParagraphLines` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:61` |
| `LatinLibraryBuilderService.extractParagraphLines` | 3 | `LibraryService.cleanBoilerplate`, `LibraryService.isEnglishBoilerplate`, `LibraryService.formatLineNumber` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:87` |
| `LatinLibraryService.expandCategoryAuthors` | 3 | `LatinLibraryService.getMetadataString`, `LatinLibraryService.readSourceCacheFile`, `LatinLibraryService.each(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.service.ts:129` |
| `PerseusLibraryTextExtractionService.processLeafTextPart` | 3 | `PerseusLibraryTextExtractionService.collectParagraphsFromElements`, `LibraryService.formatLineNumber`, `LibraryService.hasValidTextContent` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library-text-extraction.service.ts:106` |
| `PerseusLibraryTextExtractionService.processTextPartChildren` | 3 | `PerseusLibraryTextExtractionService.extractChildTextParts`, `PerseusLibraryTextExtractionService.collectParagraphsFromElements`, `LibraryService.hasValidTextContent` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library-text-extraction.service.ts:151` |
| `LatinLibraryCommand.shouldSkipLink` | 3 | `LatinLibraryCommand.isIgnoredLinkFileName`, `LatinLibraryCommand.isIgnoredProtocol`, `LatinLibraryCommand.isInvalidExtension` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:370` |
| `ManualService.buildHicTemplate` | 3 | `ManualService.buildGenderedPrincipalParts`, `Translation.constructor`, `ManualService.buildAdjectivalForms` | `projects/lexico/lexico-cli/src/modules/manual/manual.service.ts:82` |
| `ManualService.buildIlleTemplate` | 3 | `ManualService.buildGenderedPrincipalParts`, `Translation.constructor`, `ManualService.buildAdjectivalForms` | `projects/lexico/lexico-cli/src/modules/manual/manual.service.ts:136` |
| `ManualService.buildOmnisTemplate` | 3 | `ManualService.buildGenderedPrincipalParts`, `Translation.constructor`, `ManualService.buildAdjectivalForms` | `projects/lexico/lexico-cli/src/modules/manual/manual.service.ts:193` |
| `ManualService.buildPraenomenLexeme` | 3 | `ManualService.buildPraenomenAbbreviationTemplate`, `ManualService.buildPraenomenTranslations`, `ManualService.resolvePraenomenGender` | `projects/lexico/lexico-cli/src/modules/manual/manual.service.ts:246` |
| `ManualService.createManual` | 3 | `ManualService.deleteManual`, `WordsService.ingestLexemeWords`, `ManualService.linkFormWords` | `projects/lexico/lexico-cli/src/modules/manual/manual.service.ts:452` |
| `FormsBuilderVerbService.collectParticipleFormsForTense` | 3 | `FormsBuilderGuardsService.isFormNonFiniteTense`, `FormsBuilderGuardsService.isRecord`, `FormsBuilderGuardsService.isFormGender` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/modules/forms-builder/forms-builder-verb.service.ts:78` |
| `FormsBuilderVerbService.buildFinitePersonForms` | 3 | `FormsBuilderGuardsService.isFormPerson`, `FormsBuilderGuardsService.isStringArray`, `FormsBuilderVerbService.buildFiniteVerbForm` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/modules/forms-builder/forms-builder-verb.service.ts:122` |
| `FormsBuilderVerbService.buildParticipleFormsFromRaw` | 3 | `FormsBuilderGuardsService.isFormNonFiniteTense`, `FormsBuilderVerbService.collectParticipleFormsForTense`, `FormsBuilderVerbService.applyTenseToParticipleForms` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/modules/forms-builder/forms-builder-verb.service.ts:176` |
| `FormsBuilderService.buildAdjectivalCaseForms` | 3 | `FormsBuilderGuardsService.isFormCase`, `FormsBuilderGuardsService.isRecord`, `FormsBuilderService.buildAdjectivalNumberForms` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/modules/forms-builder/forms-builder.service.ts:60` |
| `FormsBuilderService.buildAdjectivalFormsFromRaw` | 3 | `FormsBuilderGuardsService.isRecord`, `FormsBuilderGuardsService.isFormGender`, `FormsBuilderService.buildAdjectivalCaseForms` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/modules/forms-builder/forms-builder.service.ts:89` |
| `FormsBuilderService.buildAdverbFormsFromRaw` | 3 | `FormsBuilderGuardsService.isRecord`, `FormsBuilderGuardsService.isStringArray`, `FormsTransientWordsService.setTransientWords` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/modules/forms-builder/forms-builder.service.ts:144` |
| `FormsBuilderService.buildFiniteNumberForms` | 3 | `FormsBuilderGuardsService.isFormNumber`, `FormsBuilderGuardsService.isRecord`, `FormsBuilderVerbService.buildFinitePersonForms` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/modules/forms-builder/forms-builder.service.ts:162` |
| `FormsBuilderService.buildFiniteTenseForms` | 3 | `FormsBuilderGuardsService.isFormTense`, `FormsBuilderGuardsService.isRecord`, `FormsBuilderService.buildFiniteNumberForms` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/modules/forms-builder/forms-builder.service.ts:192` |
| `FormsBuilderService.buildFiniteVoiceForms` | 3 | `FormsBuilderGuardsService.isFormVoice`, `FormsBuilderGuardsService.isRecord`, `FormsBuilderService.buildFiniteTenseForms` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/modules/forms-builder/forms-builder.service.ts:222` |
| `FormsBuilderService.buildGerundForms` | 3 | `FormsBuilderGuardsService.isGerundCase`, `FormsBuilderGuardsService.isStringArray`, `FormsTransientWordsService.setTransientWords` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/modules/forms-builder/forms-builder.service.ts:248` |
| `FormsBuilderService.buildInfinitiveForms` | 3 | `FormsBuilderGuardsService.isFormNonFiniteTense`, `FormsBuilderGuardsService.isStringArray`, `FormsTransientWordsService.setTransientWords` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/modules/forms-builder/forms-builder.service.ts:269` |
| `FormsBuilderService.buildNominalFormsFromRaw` | 3 | `FormsBuilderGuardsService.isRecord`, `FormsBuilderGuardsService.isFormCase`, `FormsBuilderService.buildNominalNumberForms` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/modules/forms-builder/forms-builder.service.ts:291` |
| `FormsBuilderService.buildSupineForms` | 3 | `FormsBuilderGuardsService.isSupineCase`, `FormsBuilderGuardsService.isStringArray`, `FormsTransientWordsService.setTransientWords` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/modules/forms-builder/forms-builder.service.ts:357` |
| `FormsBuilderService.buildVerbNounForms` | 3 | `FormsBuilderGuardsService.isRecord`, `FormsBuilderService.buildGerundForms`, `FormsBuilderService.buildSupineForms` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/modules/forms-builder/forms-builder.service.ts:430` |
| `PartOfSpeechFormsService.collectTableIdentifiers` | 3 | `PartOfSpeechFormsService.scanTableAxis(…)`, `PartOfSpeechFormsService.scanTableAxis`, `PartOfSpeechFormsService.scanTableAxis(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:35` |
| `PartOfSpeechFormsService.parseFormTable` | 3 | `PartOfSpeechFormsService.filter(…)`, `PartOfSpeechFormsService.map(…)`, `PartOfSpeechFormsService.map(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:173` |
| `PartOfSpeechFormsService.parseVerbForms` | 3 | `PartOfSpeechFormsService.parseFormTable`, `PartOfSpeechFormsService.processVerbFormRow`, `PartOfSpeechFormsService.sortIdentifiers` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:411` |
| `LexemesService.parseLexemes` | 3 | `LexemesService.each(…)`, `LexemesService.normalize`, `LexemesService.parseLexemeFromElement` | `projects/lexico/lexico-cli/src/modules/lexemes/lexemes.service.ts:314` |
| `LexemesService.saveParsedLexeme` | 3 | `LexemesService.upsertLexeme`, `LexemesService.fetchSavedLexeme`, `LexemesService.saveLexemeRelations` | `projects/lexico/lexico-cli/src/modules/lexemes/lexemes.service.ts:354` |
| `DictionaryCommand.ingestAll` | 3 | `DictionaryCommand.filter(…)`, `DictionaryCommand.getLemmaFileRange`, `DictionaryCommand.processFile` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:378` |
| `LiteratureAttributesService.removeReplacedTexts` | 3 | `LiteratureAttributesService.some(…)`, `LiteratureAttributesService.Raw(…)`, `LiteratureAttributesService.map(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/attributes/literature-attributes.service.ts:92` |
| `LiteratureLibraryScanService.qualifyDuplicateSlugs` | 3 | `LiteratureLibraryScanService.groupBy(…)`, `LiteratureLibraryScanService.mapValues(…)`, `LiteratureLibraryScanService.map(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/text-ingestion/literature-library-scan.service.ts:39` |
| `LiteratureLibraryScanService.scanLibrary` | 3 | `LiteratureLibraryScanService.walkLibraryDirectory`, `LiteratureLibraryScanService.isMissingDirectoryError`, `LiteratureLibraryScanService.qualifyDuplicateSlugs` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/text-ingestion/literature-library-scan.service.ts:103` |
| `LiteratureService.ingestAuthorGroup` | 3 | `LiteratureAttributesService.removeReplacedTexts`, `LiteratureService.ensureParentTexts`, `LiteratureService.ingestTextChunks` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:202` |
| `LiteratureCommand.getProviderChoices` | 3 | `LiteratureService.scanLibrary`, `LiteratureCommand.map(…)`, `LiteratureCommand.map(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:100` |
| `LiteratureCommand.resolveFilter` | 3 | `IngestionOptionsService.getOptionText`, `IngestionOptionsService.requireChoice`, `IngestionOptionsService.selectChoice` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:196` |
| `WiktionaryCommand.ingestWord` | 3 | `WiktionaryCommand.getEntryFilePath`, `WiktionaryCommand.parseLatinSection`, `WiktionaryCommand.saveWiktionaryEntry` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:195` |
| `WiktionaryCommand.processWiktionaryCategoryLink` | 3 | `WiktionaryCommand.getEntryFilePath`, `WiktionaryCommand.ingestWord`, `WiktionaryCommand.anonymous` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:267` |
| `ClearCommand.run` | 3 | `ClearCommand.parsePromptResponse`, `ClearCommand.clearLiterature`, `ClearCommand.clearDictionary` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/clear/clear.command.ts:138` |
| `WordsService.map(…)` | 2 | `WordsService.escapeCapitals`, `WordsService.normalize` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/words/words.service.ts:128` |
| `LibraryCommand.getProviderChoices` | 2 | `LibraryCommand.map(…)`, `LibraryCommand.map(…)` | `projects/lexico/lexico-cli/src/modules/library/library.command.ts:97` |
| `LibraryCommand.scanLibrary` | 2 | `LibraryCommand.scanLibraryProvider`, `LibraryCommand.isMissingDirectoryError` | `projects/lexico/lexico-cli/src/modules/library/library.command.ts:246` |
| `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.buildCselTextContent` | 2 | `LibraryService.hasValidTextContent`, `LibraryService.splitTextAttributes` | `projects/lexico/lexico-cli/src/modules/library/modules/corpus-scriptorum-ecclesiasticorum-latinorum/corpus-scriptorum-ecclesiasticorum-latinorum-library.service.ts:29` |
| `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.collectSourceXmlPaths` | 2 | `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.map(…)`, `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.filter(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/corpus-scriptorum-ecclesiasticorum-latinorum/corpus-scriptorum-ecclesiasticorum-latinorum-library.service.ts:78` |
| `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.resolveSourceXmlMetadata` | 2 | `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.getMetadata`, `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.checkTextFilter` | `projects/lexico/lexico-cli/src/modules/library/modules/corpus-scriptorum-ecclesiasticorum-latinorum/corpus-scriptorum-ecclesiasticorum-latinorum-library.service.ts:311` |
| `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.ingest` | 2 | `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.collectSourceXmlPaths`, `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.processSourceXmlFile` | `projects/lexico/lexico-cli/src/modules/library/modules/corpus-scriptorum-ecclesiasticorum-latinorum/corpus-scriptorum-ecclesiasticorum-latinorum-library.service.ts:395` |
| `EpigraphikDatenbankClaussSlabyLibraryService.processEdcsRecord` | 2 | `EpigraphikDatenbankClaussSlabyLibraryService.buildEdcsAttributes`, `EpigraphikDatenbankClaussSlabyLibraryService.saveEdcsInscription` | `projects/lexico/lexico-cli/src/modules/library/modules/epigraphik-datenbank-clauss-slaby/epigraphik-datenbank-clauss-slaby-library.service.ts:79` |
| `EpigraphikDatenbankClaussSlabyLibraryService.processSourceChunkFile` | 2 | `EpigraphikDatenbankClaussSlabyLibraryService.processEdcsRecord`, `EpigraphikDatenbankClaussSlabyLibraryService.map(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/epigraphik-datenbank-clauss-slaby/epigraphik-datenbank-clauss-slaby-library.service.ts:111` |
| `EpigraphikDatenbankClaussSlabyLibraryService.reportAttributeCoverage` | 2 | `EpigraphikDatenbankClaussSlabyLibraryService.map(…)`, `EpigraphikDatenbankClaussSlabyLibraryService.filter(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/epigraphik-datenbank-clauss-slaby/epigraphik-datenbank-clauss-slaby-library.service.ts:191` |
| `EpigraphikDatenbankClaussSlabyLibraryService.saveEdcsInscription` | 2 | `EpigraphikDatenbankClaussSlabyLibraryService.addBookText`, `EpigraphikDatenbankClaussSlabyLibraryService.omitBy(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/epigraphik-datenbank-clauss-slaby/epigraphik-datenbank-clauss-slaby-library.service.ts:209` |
| `LatinLibraryBuilderService.buildCategoryAuthor` | 2 | `LatinLibraryBuilderService.some(…)`, `LatinLibraryBuilderService.makeAuthor` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:152` |
| `LatinLibraryBuilderService.buildTextEntityForLink` | 2 | `LibraryService.toBoundedTitle`, `LibraryService.toBoundedSlug` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:202` |
| `LatinLibraryBuilderService.getTextSlug` | 2 | `LatinLibraryBuilderService.getMetadataString`, `LibraryService.toBoundedSlug` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:328` |
| `LatinLibraryService.addTextToBook` | 2 | `LibraryService.toBoundedTitle`, `LibraryService.toBoundedSlug` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.service.ts:48` |
| `LatinLibraryService.collectAuthorTexts` | 2 | `LatinLibraryService.processTextLink`, `LatinLibraryService.addFallbackText` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.service.ts:112` |
| `LatinLibraryService.processWork` | 2 | `LatinLibraryBuilderService.getTextSlug`, `LatinLibraryService.writeWorkText` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.service.ts:255` |
| `LatinLibraryService.writeAuthorTexts` | 2 | `LatinLibraryService.flatMap(…)`, `LatinLibraryService.processWork` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.service.ts:349` |
| `PerseusLibraryTextExtractionService.each(…)` | 2 | `PerseusLibraryTextExtractionService.getTextPartDescriptor`, `PerseusLibraryTextExtractionService.extractTextNodes` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library-text-extraction.service.ts:62` |
| `PerseusLibraryTextExtractionService.extractTextNodes` | 2 | `PerseusLibraryTextExtractionService.processTextPartChildren`, `PerseusLibraryTextExtractionService.processLeafTextPart` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library-text-extraction.service.ts:207` |
| `PerseusLibraryService.collectSourceXmlPaths` | 2 | `PerseusLibraryService.map(…)`, `PerseusLibraryService.filter(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library.service.ts:55` |
| `PerseusLibraryService.writeSourceTextForAuthor` | 2 | `PerseusLibraryService.addPerseusTextEntity`, `PerseusLibraryService.writeSourceMarkdownFiles` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library.service.ts:318` |
| `PerseusLibraryService.ingest` | 2 | `PerseusLibraryService.collectSourceXmlPaths`, `PerseusLibraryService.processPerseusFile` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library.service.ts:378` |
| `LatinLibraryCommand.fetchAndCachePage` | 2 | `LatinLibraryCommand.getRelativePath`, `LatinLibraryCommand.downloadAndSaveLatinLibraryFile` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:86` |
| `LatinLibraryCommand.processCategoryHref` | 2 | `LatinLibraryCommand.fetchAndCachePage`, `LatinLibraryCommand.each(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:290` |
| `LatinLibraryCommand.processLink` | 2 | `LatinLibraryCommand.shouldSkipLink`, `LatinLibraryCommand.isSkipPath` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:324` |
| `PerseusCommand.downloadSourceXmlFileIfMissing` | 2 | `PerseusCommand.fetchAndWriteXmlFile`, `PerseusCommand.appendSourceDownloadErrorLog` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus.command.ts:58` |
| `PerseusCommand.fetchSourceXmlPaths` | 2 | `PerseusCommand.map(…)`, `PerseusCommand.filter(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus.command.ts:100` |
| `PerseusCommand.run` | 2 | `PerseusCommand.fetchSourceXmlPaths`, `PerseusCommand.downloadSourceXmlFileIfMissing` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus.command.ts:133` |
| `ManualService.ingestPraenomenAbbreviations` | 2 | `ManualService.createManual`, `ManualService.buildPraenomenLexeme` | `projects/lexico/lexico-cli/src/modules/manual/manual.service.ts:315` |
| `EtymologyService.parse` | 2 | `EtymologyService.filter(…)`, `Translation.constructor` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/etymology/etymology.service.ts:31` |
| `FormsService.findIndex(…)` | 2 | `FormsService.filter(…)`, `FormsService.every(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/forms.service.ts:80` |
| `normalizeStringArray` | 2 | `isNormalizableStringArray`, `filter(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/forms.constants.ts:21` |
| `compactStringValues` | 2 | `isCompactStringArray`, `filter(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.constants.ts:17` |
| `PartOfSpeechFormsService.processVerbFormRow` | 2 | `PartOfSpeechFormsService.findVerbIdentifiers`, `PartOfSpeechFormsService.parseVerbWordCell` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:232` |
| `PartOfSpeechFormsService.resolveVerbSumEntry` | 2 | `PartOfSpeechFormsService.lookupSumEsseFuiEntry`, `PartOfSpeechFormsService.map(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:258` |
| `PartOfSpeechService.ingestAdjectiveInflection` | 2 | `PartOfSpeechService.filter(…)`, `PartOfSpeechService.buildAdjectiveInflection` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:187` |
| `PartOfSpeechService.ingestNounInflection` | 2 | `PartOfSpeechService.filter(…)`, `PartOfSpeechService.buildNounInflection` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:249` |
| `PrincipalPartsService.parsePrincipalParts` | 2 | `PrincipalPartsService.map(…)`, `PrincipalPartsService.classifyPrincipalPart` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/principal-parts/principal-parts.service.ts:84` |
| `PronunciationEcclesiasticalService.isEcclesiasticalVocalI` | 2 | `PronunciationEcclesiasticalService.isInitialVocalI`, `PronunciationEcclesiasticalService.isInterVocalicI` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-rules/pronunciation-ecclesiastical.service.ts:42` |
| `PronunciationEcclesiasticalService.classifyEcclesiasticalI` | 2 | `PronunciationEcclesiasticalService.isEcclesiasticalVocalI`, `PronunciationPhonemesService.getStringPhoneme` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-rules/pronunciation-ecclesiastical.service.ts:189` |
| `PronunciationEcclesiasticalService.classifyEcclesiasticalS` | 2 | `PronunciationEcclesiasticalService.isBetweenVowels`, `PronunciationEcclesiasticalService.isScConsonant` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-rules/pronunciation-ecclesiastical.service.ts:208` |
| `PronunciationEcclesiasticalService.classifyEcclesiasticalX` | 2 | `PronunciationEcclesiasticalService.isBetweenVowels`, `PronunciationEcclesiasticalService.isScConsonant` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-rules/pronunciation-ecclesiastical.service.ts:243` |
| `PronunciationClassifierService.applyWiktionaryPronunciations` | 2 | `PronunciationClassifierService.filter(…)`, `PronunciationClassifierService.updateVariantPronunciation` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-rules/pronunciation-classifier.service.ts:87` |
| `PronunciationService.getEcclesiasticalPronunciations` | 2 | `PronunciationService.buildPronunciations`, `PronunciationService.getEcclesiasticalPhonemes` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/pronunciation.service.ts:150` |
| `DictionaryCommand.getLemmaChoices` | 2 | `DictionaryCommand.map(…)`, `DictionaryCommand.filter(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:90` |
| `DictionaryCommand.getLemmaFileRange` | 2 | `DictionaryCommand.findIndex(…)`, `DictionaryCommand.findIndex(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:103` |
| `DictionaryCommand.ingestTranslationReference` | 2 | `DictionaryCommand.processTranslationMatch`, `TranslationsService.saveTranslations` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:174` |
| `DictionaryCommand.loadWiktionaryPageForWord` | 2 | `DictionaryCommand.getWiktionaryFilePathForWord`, `DictionaryCommand.readWiktionaryPageFromFile` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:202` |
| `DictionaryCommand.processFile` | 2 | `DictionaryCommand.readWiktionaryPageFromFile`, `DictionaryCommand.ingestLexeme` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:230` |
| `LiteratureWordLinkingService.buildIndex` | 2 | `LiteratureWordNormalizationService.fold`, `LiteratureWordNormalizationService.foldDiphthongs` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature-word-linking.service.ts:49` |
| `LiteratureWordLinkingService.resolveDiphthongs` | 2 | `LiteratureWordNormalizationService.foldDiphthongs`, `LiteratureWordLinkingService.pickClosest` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature-word-linking.service.ts:135` |
| `LiteratureAttributesService.countTokens` | 2 | `LiteratureAttributesService.filter(…)`, `LiteratureAttributesService.filter(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/attributes/literature-attributes.service.ts:30` |
| `LiteratureTextIngestionService.ingestTextWithLogging` | 2 | `LiteratureTextIngestionService.resolveParentText`, `LiteratureTextIngestionService.buildHierarchyPrefix` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/text-ingestion/literature-text-ingestion.service.ts:57` |
| `LiteratureService.parseFrontmatter` | 2 | `LiteratureService.find(…)`, `LiteratureAttributesService.isRecord` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:333` |
| `LiteratureService.parseLabelFromStrongNode` | 2 | `LiteratureService.parseStandardLabel`, `LiteratureService.parseNonStandardLabel` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:346` |
| `LiteratureService.saveTextToDatabase` | 2 | `LiteratureAttributesService.parseText`, `LiteratureAttributesService.isRecord` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:400` |
| `LiteratureAuthorEraService.earliestYear` | 2 | `LiteratureAuthorEraService.filter(…)`, `LiteratureAuthorEraService.map(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/author-era/literature-author-era.service.ts:65` |
| `LiteratureAuthorEraService.lookupAuthor` | 2 | `LiteratureAuthorEraService.findCatalogueIdentifier`, `LiteratureAuthorEraService.queryWikidata` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/author-era/literature-author-era.service.ts:110` |
| `LiteratureAuthorEraService.queryWikidata` | 2 | `LiteratureAuthorEraService.fetchWikidata`, `LiteratureAuthorEraService.pickWikidataYears` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/author-era/literature-author-era.service.ts:158` |
| `LiteratureAuthorEraService.dateAuthors` | 2 | `LiteratureAuthorEraService.resolveYears`, `LiteratureAuthorEraService.deriveEra` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/author-era/literature-author-era.service.ts:194` |
| `LiteratureAuthorEraService.deriveEra` | 2 | `LiteratureAuthorEraService.filter(…)`, `LiteratureAuthorEraService.findLast(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/author-era/literature-author-era.service.ts:215` |
| `LiteratureCommand.ingestAndDateAuthors` | 2 | `LiteratureService.ingestAllAuthors`, `LiteratureAuthorEraService.dateAuthors` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:180` |
| `LiteratureCommand.run` | 2 | `LiteratureCommand.relink`, `LiteratureCommand.ingest` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:297` |
| `WiktionaryCommand.ingestWiktionary` | 2 | `WiktionaryCommand.filter(…)`, `WiktionaryCommand.ingestCategory` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:321` |
| `LexicoIngestionCommand.run` | 2 | `LexicoIngestionCommand.promptForMissingOptions`, `LexicoIngestionCommand.executeStages` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/lexico-ingestion.command.ts:220` |
| `WordsService.escapeCapitals` | 1 | `WordsService.replaceAll(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/words/words.service.ts:61` |
| `WordsService.getLexemeWords` | 1 | `WordsService.forEach(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/words/words.service.ts:112` |
| `IngestionOptionsService.requireChoice` | 1 | `IngestionOptionsService.some(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/ingestion-options/ingestion-options.service.ts:41` |
| `IngestionOptionsService.selectChoice` | 1 | `IngestionOptionsService.isInteractiveTerminal` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/ingestion-options/ingestion-options.service.ts:55` |
| `LibraryCommand.buildIngestParameters` | 1 | `LibraryCommand.filter(…)` | `projects/lexico/lexico-cli/src/modules/library/library.command.ts:63` |
| `LibraryCommand.scanLibraryAuthor` | 1 | `LibraryCommand.walkLibraryDirectory` | `projects/lexico/lexico-cli/src/modules/library/library.command.ts:290` |
| `LibraryCommand.scanLibraryProvider` | 1 | `LibraryCommand.scanLibraryAuthor` | `projects/lexico/lexico-cli/src/modules/library/library.command.ts:316` |
| `LibraryCommand.walkLibraryDirectory` | 1 | `LibraryCommand.pushTextEntry` | `projects/lexico/lexico-cli/src/modules/library/library.command.ts:345` |
| `LibraryService.splitTextAttributes` | 1 | `LibraryService.omitBy(…)` | `projects/lexico/lexico-cli/src/modules/library/library.service.ts:134` |
| `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.extractParagraphs` | 1 | `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.each(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/corpus-scriptorum-ecclesiasticorum-latinorum/corpus-scriptorum-ecclesiasticorum-latinorum-library.service.ts:118` |
| `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.each(…)` | 1 | `LibraryService.formatLineNumber` | `projects/lexico/lexico-cli/src/modules/library/modules/corpus-scriptorum-ecclesiasticorum-latinorum/corpus-scriptorum-ecclesiasticorum-latinorum-library.service.ts:122` |
| `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.getMetadata` | 1 | `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.map(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/corpus-scriptorum-ecclesiasticorum-latinorum/corpus-scriptorum-ecclesiasticorum-latinorum-library.service.ts:150` |
| `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.parseSourceXmlFile` | 1 | `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.resolveSourceXmlMetadata` | `projects/lexico/lexico-cli/src/modules/library/modules/corpus-scriptorum-ecclesiasticorum-latinorum/corpus-scriptorum-ecclesiasticorum-latinorum-library.service.ts:214` |
| `EpigraphikDatenbankClaussSlabyLibraryService.processSourceChunkStage` | 1 | `EpigraphikDatenbankClaussSlabyLibraryService.processSourceChunkFile` | `projects/lexico/lexico-cli/src/modules/library/modules/epigraphik-datenbank-clauss-slaby/epigraphik-datenbank-clauss-slaby-library.service.ts:153` |
| `EpigraphikDatenbankClaussSlabyLibraryService.readSourceChunkFiles` | 1 | `EpigraphikDatenbankClaussSlabyLibraryService.filter(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/epigraphik-datenbank-clauss-slaby/epigraphik-datenbank-clauss-slaby-library.service.ts:172` |
| `LatinLibraryBuilderService.extractAuthorDates` | 1 | `LatinLibraryBuilderService.computeYear` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:40` |
| `LatinLibraryBuilderService.parseParagraphHtml` | 1 | `LatinLibraryBuilderService.each(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:126` |
| `LatinLibraryBuilderService.buildRootAuthors` | 1 | `LatinLibraryBuilderService.each(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:177` |
| `LatinLibraryBuilderService.each(…)` | 1 | `LatinLibraryBuilderService.makeAuthor` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:183` |
| `LatinLibraryBuilderService.buildWorkFrontmatter` | 1 | `LatinLibraryBuilderService.getMetadataString` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:224` |
| `LatinLibraryBuilderService.buildWorkMarkdownContent` | 1 | `LatinLibraryBuilderService.buildWorkFrontmatter` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:253` |
| `LatinLibraryBuilderService.extractAuthorPageMetadata` | 1 | `LatinLibraryBuilderService.extractAuthorDates` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:278` |
| `LatinLibraryBuilderService.isSkippedHref` | 1 | `LatinLibraryBuilderService.some(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:350` |
| `LatinLibraryBuilderService.parseWorkParagraphs` | 1 | `LatinLibraryBuilderService.each(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:394` |
| `LatinLibraryBuilderService.each(…)` | 1 | `LatinLibraryBuilderService.extractLinesFromParagraph` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:401` |
| `LatinLibraryService.addFallbackText` | 1 | `LatinLibraryService.getMetadataString` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.service.ts:36` |
| `LatinLibraryService.buildCategoryAuthor` | 1 | `LatinLibraryBuilderService.buildCategoryAuthor` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.service.ts:75` |
| `LatinLibraryService.buildRootAuthors` | 1 | `LatinLibraryBuilderService.buildRootAuthors` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.service.ts:85` |
| `LatinLibraryService.cleanupAuthorMetadata` | 1 | `LatinLibraryService.forEach(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.service.ts:92` |
| `LatinLibraryService.each(…)` | 1 | `LatinLibraryService.buildCategoryAuthor` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.service.ts:157` |
| `LatinLibraryService.saveWorkTextMarkdown` | 1 | `LibraryService.toBoundedSlug` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.service.ts:320` |
| `LatinLibraryService.sort(…)` | 1 | `LatinLibraryService.getMetadataString` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.service.ts:429` |
| `LatinLibraryService.forEach(…)` | 1 | `LatinLibraryService.cleanupAuthorMetadata` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.service.ts:450` |
| `PerseusLibraryTextExtractionService.collectParagraphsFromElements` | 1 | `PerseusLibraryTextExtractionService.each(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library-text-extraction.service.ts:22` |
| `PerseusLibraryTextExtractionService.each(…)` | 1 | `LibraryService.formatLineNumber` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library-text-extraction.service.ts:28` |
| `PerseusLibraryTextExtractionService.extractChildTextParts` | 1 | `PerseusLibraryTextExtractionService.each(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library-text-extraction.service.ts:53` |
| `PerseusLibraryTextExtractionService.getTextPartDescriptor` | 1 | `PerseusLibraryTextExtractionService.shouldSkipTextPart` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library-text-extraction.service.ts:82` |
| `PerseusLibraryTextExtractionService.shouldSkipTextPart` | 1 | `PerseusLibraryTextExtractionService.some(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library-text-extraction.service.ts:187` |
| `PerseusLibraryService.extractPerseusMetadata` | 1 | `PerseusLibraryService.map(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library.service.ts:83` |
| `PerseusLibraryService.loadSourceXmlFile` | 1 | `PerseusLibraryService.then(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library.service.ts:160` |
| `PerseusLibraryService.processPerseusFile` | 1 | `PerseusLibraryService.processSourceXmlFile` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library.service.ts:177` |
| `CorpusScriptorumEcclesiasticorumLatinorumCommand.downloadSourceXmlFileIfMissing` | 1 | `CorpusScriptorumEcclesiasticorumLatinorumCommand.fetchAndWriteXmlFile` | `projects/lexico/lexico-cli/src/modules/library/modules/corpus-scriptorum-ecclesiasticorum-latinorum/corpus-scriptorum-ecclesiasticorum-latinorum.command.ts:47` |
| `CorpusScriptorumEcclesiasticorumLatinorumCommand.fetchAndWriteXmlFile` | 1 | `CorpusScriptorumEcclesiasticorumLatinorumCommand.anonymous` | `projects/lexico/lexico-cli/src/modules/library/modules/corpus-scriptorum-ecclesiasticorum-latinorum/corpus-scriptorum-ecclesiasticorum-latinorum.command.ts:76` |
| `EpigraphikDatenbankClaussSlabyCommand.downloadChunkData` | 1 | `EpigraphikDatenbankClaussSlabyCommand.saveChunkData` | `projects/lexico/lexico-cli/src/modules/library/modules/epigraphik-datenbank-clauss-slaby/epigraphik-datenbank-clauss-slaby.command.ts:50` |
| `EpigraphikDatenbankClaussSlabyCommand.downloadChunkIfMissing` | 1 | `EpigraphikDatenbankClaussSlabyCommand.downloadChunkData` | `projects/lexico/lexico-cli/src/modules/library/modules/epigraphik-datenbank-clauss-slaby/epigraphik-datenbank-clauss-slaby.command.ts:75` |
| `EpigraphikDatenbankClaussSlabyCommand.saveChunkData` | 1 | `EpigraphikDatenbankClaussSlabyCommand.anonymous` | `projects/lexico/lexico-cli/src/modules/library/modules/epigraphik-datenbank-clauss-slaby/epigraphik-datenbank-clauss-slaby.command.ts:97` |
| `EpigraphikDatenbankClaussSlabyCommand.run` | 1 | `EpigraphikDatenbankClaussSlabyCommand.downloadChunkIfMissing` | `projects/lexico/lexico-cli/src/modules/library/modules/epigraphik-datenbank-clauss-slaby/epigraphik-datenbank-clauss-slaby.command.ts:137` |
| `LatinLibraryCommand.downloadAndSaveLatinLibraryFile` | 1 | `LatinLibraryCommand.anonymous` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:46` |
| `LatinLibraryCommand.getAuthorUrls` | 1 | `LatinLibraryCommand.each(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:114` |
| `LatinLibraryCommand.getFinalAuthorUrls` | 1 | `LatinLibraryCommand.processCategoryHref` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:149` |
| `LatinLibraryCommand.isIgnoredLinkFileName` | 1 | `LatinLibraryCommand.some(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:190` |
| `LatinLibraryCommand.isInvalidExtension` | 1 | `LatinLibraryCommand.some(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:219` |
| `LatinLibraryCommand.isSkipPath` | 1 | `LatinLibraryCommand.some(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:247` |
| `LatinLibraryCommand.parseHtmlForLinks` | 1 | `LatinLibraryCommand.each(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:272` |
| `LatinLibraryCommand.each(…)` | 1 | `LatinLibraryCommand.processLink` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:279` |
| `LatinLibraryCommand.worker` | 1 | `LatinLibraryCommand.processQueueUrl` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:419` |
| `LatinLibraryCommand.from(…)` | 1 | `LatinLibraryCommand.worker` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:428` |
| `PerseusCommand.fetchAndWriteXmlFile` | 1 | `PerseusCommand.anonymous` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus.command.ts:81` |
| `NumeralsService.toRoman` | 1 | `NumeralsService.convertDigit` | `projects/lexico/lexico-cli/src/modules/numerals/numerals.service.ts:44` |
| `ManualService.buildPraenomenTranslations` | 1 | `Translation.constructor` | `projects/lexico/lexico-cli/src/modules/manual/manual.service.ts:269` |
| `ManualService.linkFormWords` | 1 | `WordsService.upsertWordsAndJunctions` | `projects/lexico/lexico-cli/src/modules/manual/manual.service.ts:358` |
| `ManualService.buildAdjectivalForms` | 1 | `ManualService.flatMap(…)` | `projects/lexico/lexico-cli/src/modules/manual/manual.service.ts:391` |
| `ManualService.flatMap(…)` | 1 | `ManualService.flatMap(…)` | `projects/lexico/lexico-cli/src/modules/manual/manual.service.ts:394` |
| `ManualService.flatMap(…)` | 1 | `ManualService.flatMap(…)` | `projects/lexico/lexico-cli/src/modules/manual/manual.service.ts:395` |
| `ManualService.flatMap(…)` | 1 | `ManualService.createAdjectivalForm` | `projects/lexico/lexico-cli/src/modules/manual/manual.service.ts:396` |
| `FormsService.preserveMatchingExistingFormIdentity` | 1 | `FormsService.findIndex(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/forms.service.ts:75` |
| `FormsService.map(…)` | 1 | `FormsTransientWordsService.getTransientWords` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/forms.service.ts:129` |
| `FormsService.setTransientWords` | 1 | `FormsTransientWordsService.setTransientWords` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/forms.service.ts:148` |
| `FormsBuilderVerbService.buildFiniteVerbForm` | 1 | `FormsTransientWordsService.setTransientWords` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/modules/forms-builder/forms-builder-verb.service.ts:56` |
| `FormsBuilderService.buildParticipleFormsFromRaw` | 1 | `FormsBuilderVerbService.buildParticipleFormsFromRaw` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/modules/forms-builder/forms-builder.service.ts:345` |
| `FormsBuilderService.createAdjectivalForm` | 1 | `FormsTransientWordsService.setTransientWords` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/modules/forms-builder/forms-builder.service.ts:450` |
| `PartOfSpeechFormsService.some(…)` | 1 | `PartOfSpeechFormsService.isGender` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:68` |
| `PartOfSpeechFormsService.find(…)` | 1 | `PartOfSpeechFormsService.isNumber` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:76` |
| `PartOfSpeechFormsService.find(…)` | 1 | `PartOfSpeechFormsService.isCase` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:77` |
| `PartOfSpeechFormsService.find(…)` | 1 | `PartOfSpeechFormsService.isGender` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:78` |
| `PartOfSpeechFormsService.map(…)` | 1 | `PartOfSpeechFormsService.map(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:196` |
| `PartOfSpeechFormsService.map(…)` | 1 | `PartOfSpeechFormsService.map(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:200` |
| `PartOfSpeechFormsService.parseVerbWordCell` | 1 | `PartOfSpeechFormsService.resolveVerbSumEntry` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:214` |
| `PartOfSpeechFormsService.scanTableAxis` | 1 | `PartOfSpeechFormsService.isGenericFormCell` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:306` |
| `PartOfSpeechFormsService.scanVerbHeader` | 1 | `PartOfSpeechFormsService.isVerbFormCell` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:324` |
| `PartOfSpeechFormsService.sortIdentifiers` | 1 | `PartOfSpeechFormsService.isRecord` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:343` |
| `PartOfSpeechService.findTypedValue` | 1 | `PartOfSpeechService.find(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:129` |
| `PartOfSpeechService.buildAdjectiveInflection` | 1 | `PartOfSpeechService.findTypedValue` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:142` |
| `PartOfSpeechService.buildNounInflection` | 1 | `PartOfSpeechService.findTypedValue` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:161` |
| `PartOfSpeechService.ingestAdverbForms` | 1 | `PartOfSpeechService.getTextOrEmpty` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:221` |
| `PartOfSpeechService.ingestPrepositionInflection` | 1 | `PartOfSpeechService.findTypedValue` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:293` |
| `PartOfSpeechService.ingestPronounInflection` | 1 | `PartOfSpeechService.findTypedValue` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:318` |
| `PartOfSpeechService.ingestVerbInflection` | 1 | `PartOfSpeechService.findTypedValue` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:350` |
| `PartOfSpeechService.getPartOfSpeech` | 1 | `PartOfSpeechService.isPartOfSpeech` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:393` |
| `PartOfSpeechService.adjective` | 1 | `PartOfSpeechService.ingestAdjectiveInflection` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:418` |
| `PartOfSpeechService.adverb` | 1 | `PartOfSpeechService.ingestAdverbInflection` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:419` |
| `PartOfSpeechService.noun` | 1 | `PartOfSpeechService.ingestNounInflection` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:420` |
| `PartOfSpeechService.prefix` | 1 | `PartOfSpeechService.ingestPrefixInflection` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:421` |
| `PartOfSpeechService.preposition` | 1 | `PartOfSpeechService.ingestPrepositionInflection` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:422` |
| `PartOfSpeechService.pronoun` | 1 | `PartOfSpeechService.ingestPronounInflection` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:423` |
| `PartOfSpeechService.uninflected` | 1 | `PartOfSpeechService.ingestConjunctionInflection` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:424` |
| `PartOfSpeechService.verb` | 1 | `PartOfSpeechService.ingestVerbInflection` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:425` |
| `PartOfSpeechService.anonymous` | 1 | `PartOfSpeechService.ingestConjunctionInflection` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:427` |
| `PartOfSpeechService.adverb` | 1 | `PartOfSpeechService.ingestAdverbForms` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:444` |
| `PartOfSpeechService.generic` | 1 | `PartOfSpeechFormsService.parseGenericForms` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:445` |
| `PartOfSpeechService.verb` | 1 | `PartOfSpeechFormsService.parseVerbForms` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:447` |
| `PrincipalPartsService.ingestLexemePrincipalParts` | 1 | `PrincipalPartsService.find(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/principal-parts/principal-parts.service.ts:65` |
| `PronunciationEcclesiasticalService.classifyEcclesiasticalC` | 1 | `PronunciationEcclesiasticalService.isPalatalizedCConsonant` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-rules/pronunciation-ecclesiastical.service.ts:121` |
| `PronunciationEcclesiasticalService.classifyEcclesiasticalG` | 1 | `PronunciationEcclesiasticalService.isPalatalizedGConsonant` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-rules/pronunciation-ecclesiastical.service.ts:144` |
| `PronunciationEcclesiasticalService.lookupMultiCharacterPhoneme` | 1 | `PronunciationPhonemesService.getStringPhoneme` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-rules/pronunciation-ecclesiastical.service.ts:265` |
| `PronunciationClassifierService.updateVariantPronunciation` | 1 | `PronunciationClassifierService.parsePhonics` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-rules/pronunciation-classifier.service.ts:63` |
| `PronunciationClassifierService.processClassicalCharacter` | 1 | `PronunciationClassicalService.processClassicalCharacter` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-rules/pronunciation-classifier.service.ts:119` |
| `PronunciationClassifierService.processEcclesiasticalCharacter` | 1 | `PronunciationEcclesiasticalService.processEcclesiasticalCharacter` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-rules/pronunciation-classifier.service.ts:130` |
| `PronunciationService.buildPronunciations` | 1 | `PronunciationService.build` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/pronunciation.service.ts:59` |
| `PronunciationService.getClassicalPhonemes` | 1 | `PronunciationClassifierService.processClassicalCharacter` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/pronunciation.service.ts:90` |
| `PronunciationService.getEcclesiasticalPhonemes` | 1 | `PronunciationClassifierService.processEcclesiasticalCharacter` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/pronunciation.service.ts:124` |
| `PronunciationService.ingestLexemePronunciations` | 1 | `PronunciationService.find(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/pronunciation.service.ts:159` |
| `TranslationsService.map(…)` | 1 | `TranslationsService.normalize` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/translations/translations.service.ts:125` |
| `TranslationsService.prepareTranslationsForSave` | 1 | `TranslationsService.find(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/translations/translations.service.ts:139` |
| `LexemesService.buildLexeme` | 1 | `LexemesService.normalize` | `projects/lexico/lexico-cli/src/modules/lexemes/lexemes.service.ts:58` |
| `LexemesService.saveTranslations` | 1 | `TranslationsService.prepareTranslationsForSave` | `projects/lexico/lexico-cli/src/modules/lexemes/lexemes.service.ts:255` |
| `DictionaryCommand.escapeCapitals` | 1 | `DictionaryCommand.replaceAll(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:73` |
| `DictionaryCommand.getDisambiguatorOffset` | 1 | `DictionaryCommand.normalize` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:81` |
| `DictionaryCommand.getPageForLexeme` | 1 | `DictionaryCommand.loadWiktionaryPageForWord` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:124` |
| `DictionaryCommand.getWiktionaryFilePathForWord` | 1 | `DictionaryCommand.escapeCapitals` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:138` |
| `DictionaryCommand.map(…)` | 1 | `Translation.constructor` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:282` |
| `LiteratureWordNormalizationService.escapeCapitals` | 1 | `LiteratureWordNormalizationService.replaceAll(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/text-ingestion/literature-word-normalization.service.ts:28` |
| `LiteratureWordNormalizationService.fold` | 1 | `LiteratureWordNormalizationService.normalize` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/text-ingestion/literature-word-normalization.service.ts:36` |
| `LiteratureWordLinkingService.getIndex` | 1 | `LiteratureWordLinkingService.buildIndex` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature-word-linking.service.ts:80` |
| `LiteratureWordLinkingService.linkChunk` | 1 | `LiteratureWordLinkingService.resolve` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature-word-linking.service.ts:90` |
| `LiteratureWordLinkingService.loadWords` | 1 | `LiteratureWordLinkingService.map(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature-word-linking.service.ts:114` |
| `LiteratureWordLinkingService.pickClosest` | 1 | `LiteratureWordLinkingService.toSorted(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature-word-linking.service.ts:122` |
| `LiteratureWordLinkingService.toSorted(…)` | 1 | `LiteratureWordLinkingService.distance` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature-word-linking.service.ts:127` |
| `LiteratureWordLinkingService.resolveFolded` | 1 | `LiteratureWordLinkingService.pickClosest` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature-word-linking.service.ts:143` |
| `LiteratureWordLinkingService.resolveWithoutEnclitic` | 1 | `LiteratureWordLinkingService.resolveFolded` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature-word-linking.service.ts:152` |
| `LiteratureAttributesService.mergeAuthor` | 1 | `LiteratureAttributesService.omitBy(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/attributes/literature-attributes.service.ts:51` |
| `LiteratureLibraryScanService.mapValues(…)` | 1 | `LiteratureLibraryScanService.map(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/text-ingestion/literature-library-scan.service.ts:43` |
| `LiteratureService.buildLineEntityFromParagraph` | 1 | `LiteratureService.parseLabelFromStrongNode` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:94` |
| `LiteratureService.extractTokensFromLine` | 1 | `LiteratureService.map(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:155` |
| `LiteratureService.map(…)` | 1 | `LiteratureWordLinkingService.resolve` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:161` |
| `LiteratureService.getWordsCache` | 1 | `LiteratureService.map(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:186` |
| `LiteratureService.map(…)` | 1 | `LiteratureService.buildLineEntityFromParagraph` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:250` |
| `LiteratureService.ingestTextChunks` | 1 | `LiteratureTextIngestionService.ingestTextWithLogging` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:299` |
| `LiteratureService.ingestText` | 1 | `LiteratureService.ingestText` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:314` |
| `LiteratureService.parseNonStandardLabel` | 1 | `NumeralsService.toDecimal` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:360` |
| `LiteratureService.parseStandardLabel` | 1 | `NumeralsService.toDecimal` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:382` |
| `LiteratureService.upsertAndFetchLines` | 1 | `LiteratureService.map(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:445` |
| `LiteratureService.upsertTokens` | 1 | `LiteratureService.map(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:468` |
| `LiteratureService.ingestAllAuthors` | 1 | `LiteratureService.ingestAuthorGroup` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:489` |
| `LiteratureService.scanLibrary` | 1 | `LiteratureLibraryScanService.scanLibrary` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:507` |
| `LiteratureAuthorEraService.map(…)` | 1 | `LiteratureAuthorEraService.parseWikidataYear` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/author-era/literature-author-era.service.ts:70` |
| `LiteratureAuthorEraService.fetchWikidata` | 1 | `LiteratureAuthorEraService.backoffMilliseconds` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/author-era/literature-author-era.service.ts:81` |
| `LiteratureAuthorEraService.pickWikidataYears` | 1 | `LiteratureAuthorEraService.earliestYear` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/author-era/literature-author-era.service.ts:144` |
| `LiteratureAuthorEraService.resolveYears` | 1 | `LiteratureAuthorEraService.lookupAuthor` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/author-era/literature-author-era.service.ts:178` |
| `LiteratureCommand.relink` | 1 | `LiteratureWordLinkingService.relinkTokens` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:188` |
| `WiktionaryCommand.escapeCapitals` | 1 | `WiktionaryCommand.replaceAll(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:62` |
| `WiktionaryCommand.fetchCategoryPage` | 1 | `WiktionaryCommand.fetchWithRetry` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:71` |
| `WiktionaryCommand.fetchWithRetry` | 1 | `WiktionaryCommand.anonymous` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:86` |
| `WiktionaryCommand.getEntryFilePath` | 1 | `WiktionaryCommand.escapeCapitals` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:123` |
| `WiktionaryCommand.parseLatinSection` | 1 | `WiktionaryCommand.fetchWithRetry` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:246` |
| `WiktionaryCommand.saveWiktionaryEntry` | 1 | `WiktionaryCommand.getEntryFilePath` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:302` |
| `WiktionaryCommand.run` | 1 | `WiktionaryCommand.ingestWiktionary` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:363` |
| `LexicoIngestionCommand.promptForMissingOptions` | 1 | `LexicoIngestionCommand.promptOption` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/lexico-ingestion.command.ts:97` |

</details>
<!-- callidescope:end -->
