<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/lexico/lexico-cli`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 704 |
| Files | 149 |
| Calls traced | 766 |
| Call stacks | 34 |
| Deepest stack | 17 |
| Stacks through recursion | 3 |
| Unfollowable calls | 106 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `LexicoIngestionCommand.ingest`** — depth ≥ 17 · orphan-root

```text
🚀 LexicoIngestionCommand.ingest(): Promise<never[]> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/lexico-ingestion.command.ts:84]
  └─> DictionaryCommand.run(_arguments: string[], options: DictionaryCommandOptions): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:415]
     ↳ Runs full dictionary ingestion for the selected word range, then applies manual entries.
    └─> DictionaryCommand.ingestAll(start?: string, end?: string): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:296]
       ↳ Ingests every stored page from `start` to `end`, both included, loading one page at a time.
      └─> DictionaryCommand.processWord(word: string, current: number, total: number): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:242]
         ↳ Processes one workflow step for dictionary ingestion.
        └─> DictionaryCommand.ingestLexeme(…): Promise<void> (cycle) [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:332]
           ↳ Ingests one lemma by parsing its Wiktionary HTML into lexemes, saving relations, and recursively resolving…
          └─> DictionaryCommand.ingestReferencedWord(word: string): Promise<void> (cycle) [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:106]
             ↳ Ingests a new word another names; its failure spares that one.
            └─> LexemesService.parseLexemes(…): Promise<Lexeme[]> [projects/lexico/lexico-cli/src/modules/lexemes/lexemes.service.ts:332]
               ↳ Parses one Wiktionary page into lexemes by iterating `p:has(strong.Latn.headword)` sections and enriching each accepted…
              └─> LexemesService.parseLexemeFromElement(…): Promise<Lexeme | null> [projects/lexico/lexico-cli/src/modules/lexemes/lexemes.service.ts:146]
                 ↳ Parses and normalizes inputs for lexeme parsing and persistence.
                └─> LexemesService.enrichLexeme(…): Promise<void> [projects/lexico/lexico-cli/src/modules/lexemes/lexemes.service.ts:73]
                   ↳ Handles an internal workflow step for lexeme parsing and persistence.
                  └─> PronunciationService.parse($: cheerio.CheerioAPI, elt: AnyNode, macronizedWord: string): Pronunciation[] [projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/pronunciation.service.ts:183]
                     ↳ Parses pronunciation from a Wiktionary element, one `Pronunciation` per variant.
                    └─> PronunciationService.getEcclesiasticalPronunciations(word: string): string[] [projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/pronunciation.service.ts:151]
                       ↳ Gets ecclesiastical pronunciations used by pronunciation parsing.
                      └─> PronunciationService.getEcclesiasticalPhonemes(wordString: string): PronunciationPhoneme[] [projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/pronunciation.service.ts:125]
                         ↳ Gets ecclesiastical phonemes used by pronunciation parsing.
                        └─> PronunciationClassifierService.processEcclesiasticalCharacter(args: PronunciationEcclesiasticalCharacterContext): number [projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-classifier/pronunciation-classifier.service.ts:132]
                           ↳ Processes one ecclesiastical-character position and returns the next index.
                          └─> PronunciationEcclesiasticalService.processEcclesiasticalCharacter(args: PronunciationEcclesiasticalCharacterContext): number [projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-ecclesiastical/pronunciation-ecclesiastical.service.ts:201]
                             ↳ Processes one ecclesiastical-character position and returns the next index.
                            └─> PronunciationEcclesiasticalService.classifyEcclesiasticalI(…): void [projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-ecclesiastical/pronunciation-ecclesiastical.service.ts:51]
                               ↳ Classifies ecclesiastical i for pronunciation parsing.
                              └─> PronunciationEcclesiasticalService.isEcclesiasticalVocalI(index: number, word: string[], isVowel: (letter: string) => boolean): boolean [projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-ecclesiastical/pronunciation-ecclesiastical.service.ts:127]
                                 ↳ Checks whether ecclesiastical vocal i in pronunciation parsing logic.
                                └─> PronunciationEcclesiasticalService.isInitialVocalI(index: number, word: string[], isVowel: (letter: string) => boolean): boolean [projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-ecclesiastical/pronunciation-ecclesiastical.service.ts:141]
                                   ↳ Checks whether initial vocal i in pronunciation parsing logic.
```

**2. `DictionaryCommand.run`** — depth ≥ 16 · decorated-method

```text
🚀 DictionaryCommand.run(_arguments: string[], options: DictionaryCommandOptions): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:415]
   ↳ Runs full dictionary ingestion for the selected word range, then applies manual entries.
  └─> DictionaryCommand.ingestAll(start?: string, end?: string): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:296]
     ↳ Ingests every stored page from `start` to `end`, both included, loading one page at a time.
    └─> DictionaryCommand.processWord(word: string, current: number, total: number): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:242]
       ↳ Processes one workflow step for dictionary ingestion.
      └─> DictionaryCommand.ingestLexeme(…): Promise<void> (cycle) [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:332]
         ↳ Ingests one lemma by parsing its Wiktionary HTML into lexemes, saving relations, and recursively resolving…
        └─> DictionaryCommand.ingestReferencedWord(word: string): Promise<void> (cycle) [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:106]
           ↳ Ingests a new word another names; its failure spares that one.
          └─> LexemesService.parseLexemes(…): Promise<Lexeme[]> [projects/lexico/lexico-cli/src/modules/lexemes/lexemes.service.ts:332]
             ↳ Parses one Wiktionary page into lexemes by iterating `p:has(strong.Latn.headword)` sections and enriching each accepted…
            └─> LexemesService.parseLexemeFromElement(…): Promise<Lexeme | null> [projects/lexico/lexico-cli/src/modules/lexemes/lexemes.service.ts:146]
               ↳ Parses and normalizes inputs for lexeme parsing and persistence.
              └─> LexemesService.enrichLexeme(…): Promise<void> [projects/lexico/lexico-cli/src/modules/lexemes/lexemes.service.ts:73]
                 ↳ Handles an internal workflow step for lexeme parsing and persistence.
                └─> PronunciationService.parse($: cheerio.CheerioAPI, elt: AnyNode, macronizedWord: string): Pronunciation[] [projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/pronunciation.service.ts:183]
                   ↳ Parses pronunciation from a Wiktionary element, one `Pronunciation` per variant.
                  └─> PronunciationService.getEcclesiasticalPronunciations(word: string): string[] [projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/pronunciation.service.ts:151]
                     ↳ Gets ecclesiastical pronunciations used by pronunciation parsing.
                    └─> PronunciationService.getEcclesiasticalPhonemes(wordString: string): PronunciationPhoneme[] [projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/pronunciation.service.ts:125]
                       ↳ Gets ecclesiastical phonemes used by pronunciation parsing.
                      └─> PronunciationClassifierService.processEcclesiasticalCharacter(args: PronunciationEcclesiasticalCharacterContext): number [projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-classifier/pronunciation-classifier.service.ts:132]
                         ↳ Processes one ecclesiastical-character position and returns the next index.
                        └─> PronunciationEcclesiasticalService.processEcclesiasticalCharacter(args: PronunciationEcclesiasticalCharacterContext): number [projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-ecclesiastical/pronunciation-ecclesiastical.service.ts:201]
                           ↳ Processes one ecclesiastical-character position and returns the next index.
                          └─> PronunciationEcclesiasticalService.classifyEcclesiasticalI(…): void [projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-ecclesiastical/pronunciation-ecclesiastical.service.ts:51]
                             ↳ Classifies ecclesiastical i for pronunciation parsing.
                            └─> PronunciationEcclesiasticalService.isEcclesiasticalVocalI(index: number, word: string[], isVowel: (letter: string) => boolean): boolean [projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-ecclesiastical/pronunciation-ecclesiastical.service.ts:127]
                               ↳ Checks whether ecclesiastical vocal i in pronunciation parsing logic.
                              └─> PronunciationEcclesiasticalService.isInitialVocalI(index: number, word: string[], isVowel: (letter: string) => boolean): boolean [projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-ecclesiastical/pronunciation-ecclesiastical.service.ts:141]
                                 ↳ Checks whether initial vocal i in pronunciation parsing logic.
```

**3. `LibraryCommand.run`** — depth ≥ 12 · decorated-method

```text
🚀 LibraryCommand.run(_arguments: string[], options: LibraryCommandOptions): Promise<void> [projects/lexico/lexico-cli/src/modules/library/library.command.ts:325]
   ↳ Orchestrates provider execution with optional author/text scoping and progress logging.
  └─> LibraryCommand.loadSources(options: LibraryCommandOptions): Promise<string[]> [projects/lexico/lexico-cli/src/modules/library/library.command.ts:216]
     ↳ Loads and stores each chosen source, going past one that fails to load.
    └─> LibraryCommand.processProvider(…): Promise<boolean> [projects/lexico/lexico-cli/src/modules/library/library.command.ts:146]
       ↳ Loads and stores one source, keeping its texts if loading fails.
      └─> LatinLibraryProviderService.ingest(…): Promise<Author[]> [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-provider.service.ts:417]
         ↳ Fetch authors and works, and load their markdown texts.
        └─> LatinLibraryProviderService.writeAuthorTexts(…): Promise<void> [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-provider.service.ts:344]
           ↳ Persists generated output for Latin Library provider ingestion.
          └─> LatinLibraryProviderService.processWork(…): Promise<void> [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-provider.service.ts:265]
             ↳ Processes one workflow step for Latin Library provider ingestion.
            └─> LatinLibraryProviderService.writeWorkText(…): Promise<boolean> [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-provider.service.ts:374]
               ↳ Persists generated output for Latin Library provider ingestion.
              └─> LatinLibraryBuilderService.parseWorkParagraphs($work: cheerio.CheerioAPI): string[] [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:398]
                 ↳ Extracts cleaned, line-normalized paragraph content from a work document.
                └─> LatinLibraryBuilderService.each(…)(this: Element, _index: number, paragraphElement: Element): void [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:405]
                  └─> LatinLibraryBuilderService.extractLinesFromParagraph(paragraphElement: AnyNode, $work: cheerio.CheerioAPI): string[] [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:65]
                     ↳ Extracts normalized content for Latin Library document normalization.
                    └─> LatinLibraryBuilderService.parseParagraphHtml(paraHtml: string): string [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:130]
                       ↳ Parses and normalizes inputs for Latin Library document normalization.
                      └─> LatinLibraryBuilderService.each(…)(this: AnyNode, _index: number, node: AnyNode): void [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:136]
```

<details>
<summary>31 more call stacks</summary>

**4. `LiteratureService.ingestText`** — depth 12 · orphan-root

```text
🚀 LiteratureService.ingestText(ingestArguments: IngestTextArguments): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:280]
  └─> LiteratureService.ingestText(args: IngestTextArguments): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:233]
     ↳ Ingests text in the literature ingestion pipeline.
    └─> LiteratureService.transaction(…)(manager: EntityManager): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:250]
      └─> LiteratureService.ingestLines(text: Text, ast: Root, manager: EntityManager): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:187]
         ↳ Ingests lines in the literature ingestion pipeline.
        └─> LiteratureService.extractTokensFromLine(…): _QueryDeepPartialEntity<Token>[] [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:105]
           ↳ Extracts tokens from line from literature ingestion input.
          └─> LiteratureService.map(…)(…): { author: { id: string; }; data: string; index: number; isPunctuation: boolean; line: { id: string; }; text: { id: string; }; word: { id: string; } | null; } [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:111]
            └─> LiteratureWordLinkingService.resolve(token: string, words: ReadonlyMap<string, string>): null | string [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-word-linking/literature-word-linking.service.ts:206]
               ↳ Resolves a literature word to a dictionary word id, or null when nothing in the dictionary is a defensible spelling of…
              └─> LiteratureWordLinkingService.resolveWithoutEnclitic(folded: string, index: WordIndex): null | string [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-word-linking/literature-word-linking.service.ts:153]
                 ↳ Looks a word up again with its -que, -ve or -ne taken off.
                └─> LiteratureWordLinkingService.resolveFolded(normalized: string, folded: string, index: WordIndex): null | string [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-word-linking/literature-word-linking.service.ts:144]
                   ↳ Looks a normalized word up by its folded spelling.
                  └─> LiteratureWordLinkingService.pickClosest(candidates: [string, string][] | undefined, target: string): null | string [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-word-linking/literature-word-linking.service.ts:123]
                     ↳ Chooses the candidate spelled closest to the target, the alphabetically first among equals.
                    └─> LiteratureWordLinkingService.toSorted(…)(first: [string, string], second: [string, string]): number [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-word-linking/literature-word-linking.service.ts:128]
                      └─> LiteratureWordLinkingService.distance(spelling: string, target: string): number [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-word-linking/literature-word-linking.service.ts:72]
                         ↳ How far a spelling is from the target: length difference first, then differing letters.
```

**5. `LexicoIngestionCommand.ingest`** — depth ≥ 12 · orphan-root

```text
🚀 LexicoIngestionCommand.ingest(): Promise<string[]> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/lexico-ingestion.command.ts:93]
  └─> LexicoIngestionCommand.downloadLibrarySources(): Promise<string[]> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/lexico-ingestion.command.ts:121]
     ↳ Runs every source command, so one refused site never costs the others.
    └─> LatinLibraryCommand.run(_arguments?: string[], options?: LibrarySourceRange): Promise<void> [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:386]
       ↳ Stores the author listing, then everything linked from each author page from `start` to `end`, in path order.
      └─> LatinLibraryCommand.crawlAuthor(…): Promise<void> [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:77]
         ↳ Fetches and stores every author page and all it links to, one level of links at a time.
        └─> LatinLibraryCommand.map(…)(url: string): Promise<void> [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:100]
          └─> LatinLibraryCommand.processQueueUrl(…): Promise<void> [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:321]
             ↳ Processes one workflow step for Latin Library source crawling.
            └─> LatinLibraryCommand.parseHtmlForLinks(html: string, baseUrl: string, enqueue: (url: string) => void): void [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:251]
               ↳ Parses and normalizes inputs for Latin Library source crawling.
              └─> LatinLibraryCommand.each(…)(this: Element, _index: number, a: Element): void [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:258]
                └─> LatinLibraryCommand.processLink(href: string, baseUrl: string, enqueue: (url: string) => void): void [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:300]
                   ↳ Processes one workflow step for Latin Library source crawling.
                  └─> LatinLibraryCrawlService.shouldSkipLink(href: string): boolean [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/modules/latin-library-crawl/latin-library-crawl.service.ts:118]
                     ↳ Whether a link leads to nothing worth crawling.
                    └─> LatinLibraryCrawlService.isIgnoredLinkFileName(href: string): boolean [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/modules/latin-library-crawl/latin-library-crawl.service.ts:22]
                       ↳ Whether the link is to a listing page.
                      └─> LatinLibraryCrawlService.some(…)(f: string): boolean [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/modules/latin-library-crawl/latin-library-crawl.service.ts:32]
```

**6. `LexicoIngestionCommand.ingest`** — depth ≥ 12 · orphan-root

```text
🚀 LexicoIngestionCommand.ingest(): Promise<string[]> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/lexico-ingestion.command.ts:99]
  └─> LibraryCommand.loadSources(options: LibraryCommandOptions): Promise<string[]> [projects/lexico/lexico-cli/src/modules/library/library.command.ts:216]
     ↳ Loads and stores each chosen source, going past one that fails to load.
    └─> LibraryCommand.processProvider(…): Promise<boolean> [projects/lexico/lexico-cli/src/modules/library/library.command.ts:146]
       ↳ Loads and stores one source, keeping its texts if loading fails.
      └─> LatinLibraryProviderService.ingest(…): Promise<Author[]> [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-provider.service.ts:417]
         ↳ Fetch authors and works, and load their markdown texts.
        └─> LatinLibraryProviderService.writeAuthorTexts(…): Promise<void> [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-provider.service.ts:344]
           ↳ Persists generated output for Latin Library provider ingestion.
          └─> LatinLibraryProviderService.processWork(…): Promise<void> [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-provider.service.ts:265]
             ↳ Processes one workflow step for Latin Library provider ingestion.
            └─> LatinLibraryProviderService.writeWorkText(…): Promise<boolean> [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-provider.service.ts:374]
               ↳ Persists generated output for Latin Library provider ingestion.
              └─> LatinLibraryBuilderService.parseWorkParagraphs($work: cheerio.CheerioAPI): string[] [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:398]
                 ↳ Extracts cleaned, line-normalized paragraph content from a work document.
                └─> LatinLibraryBuilderService.each(…)(this: Element, _index: number, paragraphElement: Element): void [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:405]
                  └─> LatinLibraryBuilderService.extractLinesFromParagraph(paragraphElement: AnyNode, $work: cheerio.CheerioAPI): string[] [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:65]
                     ↳ Extracts normalized content for Latin Library document normalization.
                    └─> LatinLibraryBuilderService.parseParagraphHtml(paraHtml: string): string [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:130]
                       ↳ Parses and normalizes inputs for Latin Library document normalization.
                      └─> LatinLibraryBuilderService.each(…)(this: AnyNode, _index: number, node: AnyNode): void [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:136]
```

**7. `LexicoIngestionCommand.ingest`** — depth ≥ 12 · orphan-root

```text
🚀 LexicoIngestionCommand.ingest(): Promise<never[]> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/lexico-ingestion.command.ts:105]
  └─> LiteratureCommand.run(_arguments: string[], options: LiteratureCommandOptions): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:347]
     ↳ Runs literature ingestion for the selected provider/author/text scope, or only relinks ingested words under `--relink`.
    └─> LiteratureCommand.ingest(options: LiteratureCommandOptions): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:139]
       ↳ Ingests the texts selected by the provider, author and text options.
      └─> LiteratureCommand.ingestSelectedTexts(texts: LibraryEntry[]): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:188]
         ↳ Ingests the selected texts, dates their authors, then recounts lemma frequencies.
        └─> LiteratureAuthorEraService.dateAuthors(): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-author-era/literature-author-era.service.ts:194]
           ↳ Dates each author that has no years, then derives every dated author's era.
          └─> LiteratureAuthorEraService.resolveYears(author: Author): Promise<Partial<AuthorYears>> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-author-era/literature-author-era.service.ts:178]
             ↳ Keeps the years the source gave, else Wikidata's, else the committed table's.
            └─> LiteratureAuthorEraService.lookupAuthor(author: Author): Promise<AuthorYears | undefined> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-author-era/literature-author-era.service.ts:110]
               ↳ Looks the author up on Wikidata by PHI number; a failure is logged and skipped.
              └─> LiteratureAuthorEraService.queryWikidata(phiNumber: string): Promise<AuthorYears | undefined> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-author-era/literature-author-era.service.ts:158]
                 ↳ Asks Wikidata for the years of the author with this PHI number; nothing if it has none.
                └─> LiteratureAuthorEraService.pickWikidataYears(…): AuthorYears | undefined [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-author-era/literature-author-era.service.ts:144]
                   ↳ Takes an author's earliest Wikidata birth and death, else the earliest floruit if they are missing or contradict; a…
                  └─> LiteratureAuthorEraService.earliestYear(…): number | undefined [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-author-era/literature-author-era.service.ts:65]
                     ↳ The earliest usable year among a field's values in every row.
                    └─> LiteratureAuthorEraService.map(…)(…): number | undefined [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-author-era/literature-author-era.service.ts:70]
                      └─> LiteratureAuthorEraService.parseWikidataYear(value: string | undefined, precision: string | undefined): number | undefined [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-author-era/literature-author-era.service.ts:131]
                         ↳ Reads a Wikidata date as a year, negative for BCE; coarser dates name none, and 31 December counts toward the next year.
```

**8. `LiteratureCommand.run`** — depth ≥ 11 · decorated-method

```text
🚀 LiteratureCommand.run(_arguments: string[], options: LiteratureCommandOptions): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:347]
   ↳ Runs literature ingestion for the selected provider/author/text scope, or only relinks ingested words under `--relink`.
  └─> LiteratureCommand.ingest(options: LiteratureCommandOptions): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:139]
     ↳ Ingests the texts selected by the provider, author and text options.
    └─> LiteratureCommand.ingestSelectedTexts(texts: LibraryEntry[]): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:188]
       ↳ Ingests the selected texts, dates their authors, then recounts lemma frequencies.
      └─> LiteratureAuthorEraService.dateAuthors(): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-author-era/literature-author-era.service.ts:194]
         ↳ Dates each author that has no years, then derives every dated author's era.
        └─> LiteratureAuthorEraService.resolveYears(author: Author): Promise<Partial<AuthorYears>> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-author-era/literature-author-era.service.ts:178]
           ↳ Keeps the years the source gave, else Wikidata's, else the committed table's.
          └─> LiteratureAuthorEraService.lookupAuthor(author: Author): Promise<AuthorYears | undefined> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-author-era/literature-author-era.service.ts:110]
             ↳ Looks the author up on Wikidata by PHI number; a failure is logged and skipped.
            └─> LiteratureAuthorEraService.queryWikidata(phiNumber: string): Promise<AuthorYears | undefined> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-author-era/literature-author-era.service.ts:158]
               ↳ Asks Wikidata for the years of the author with this PHI number; nothing if it has none.
              └─> LiteratureAuthorEraService.pickWikidataYears(…): AuthorYears | undefined [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-author-era/literature-author-era.service.ts:144]
                 ↳ Takes an author's earliest Wikidata birth and death, else the earliest floruit if they are missing or contradict; a…
                └─> LiteratureAuthorEraService.earliestYear(…): number | undefined [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-author-era/literature-author-era.service.ts:65]
                   ↳ The earliest usable year among a field's values in every row.
                  └─> LiteratureAuthorEraService.map(…)(…): number | undefined [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-author-era/literature-author-era.service.ts:70]
                    └─> LiteratureAuthorEraService.parseWikidataYear(value: string | undefined, precision: string | undefined): number | undefined [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-author-era/literature-author-era.service.ts:131]
                       ↳ Reads a Wikidata date as a year, negative for BCE; coarser dates name none, and 31 December counts toward the next year.
```

**9. `EmbeddingsCommand.run`** — depth ≥ 11 · decorated-method

```text
🚀 EmbeddingsCommand.run(): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/embeddings/embeddings.command.ts:50]
   ↳ Embeds what has no current vector, refusing to start without both variables.
  └─> EmbeddingsService.embed(model: string): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/embeddings/embeddings.service.ts:194]
     ↳ Embeds every stale lemma with `model`, saving each batch. A spent daily quota ends it early; any other failure throws.
    └─> EmbeddingsService.embedWithinQuota(…): Promise<boolean> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/embeddings/embeddings.service.ts:79]
       ↳ Embeds one batch; false once the day's requests are spent.
      └─> EmbeddingsService.embedBatch(ids: string[], model: string): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/embeddings/embeddings.service.ts:48]
         ↳ Embeds these lemmas in one request and saves their vectors.
        └─> InferenceService.embed(…): Promise<InferenceResult<EmbeddingResult>> [projects/common/inference/src/modules/inference/inference.service.ts:263]
           ↳ Embeds texts in order, in batches of 500 that halve on a 5xx.
          └─> InferenceService.embedBatch(…): Promise<InferenceResult<EmbeddingResult>> [projects/common/inference/src/modules/inference/inference.service.ts:107]
             ↳ Embeds one batch through the retry loop.
            └─> InferenceService.withRetries(…)(): Promise<InferenceResult<EmbeddingResult>> [projects/common/inference/src/modules/inference/inference.service.ts:113]
              └─> EmbeddingsService.request(…): Promise<InferenceResult<EmbeddingResult>> [projects/common/inference/src/modules/embeddings/embeddings.service.ts:99]
                 ↳ Waits for the limiter, makes one request, and returns vectors in order.
                └─> RateLimiterService.acquire(signal?: AbortSignal): Promise<void> [projects/common/inference/src/modules/rate-limiter/rate-limiter.service.ts:93]
                   ↳ Resolves when a request may go out, in order; an aborted caller spends nothing.
                  └─> RateLimiterService.take(previous: Promise<void>, signal: AbortSignal | undefined): Promise<void> [projects/common/inference/src/modules/rate-limiter/rate-limiter.service.ts:57]
                     ↳ Waits for the caller before and for a free token, then spends it and records the request.
                    └─> RateLimiterService.refill(): void [projects/common/inference/src/modules/rate-limiter/rate-limiter.service.ts:44]
                       ↳ Tops the bucket up for the time since the last refill.
```

**10. `PerseusLibraryService.readTexts`** — depth ≥ 11 · orphan-root

```text
🚀 PerseusLibraryService.readTexts(file: TeiFile): TeiText[] [projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library.service.ts:68]
  └─> PerseusLibraryService.splitTexts({ $, title, titleSlug }: TeiFile): TeiText[] [projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library.service.ts:41]
     ↳ One text for each part of the file that holds paragraphs.
    └─> PerseusLibraryTextExtractionService.extractChildTextParts(…): void (cycle) [projects/lexico/lexico-cli/src/modules/library/modules/perseus/modules/perseus-library-text-extraction/perseus-library-text-extraction.service.ts:43]
       ↳ Visits nested Perseus `textpart` children and extracts eligible sections.
      └─> PerseusLibraryTextExtractionService.each(…)(_index: number, child: AnyNode): void (cycle) [projects/lexico/lexico-cli/src/modules/library/modules/perseus/modules/perseus-library-text-extraction/perseus-library-text-extraction.service.ts:52]
        └─> PerseusLibraryTextExtractionService.processTextPartChildren(…): void (cycle) [projects/lexico/lexico-cli/src/modules/library/modules/perseus/modules/perseus-library-text-extraction/perseus-library-text-extraction.service.ts:120]
           ↳ Recurses into child text parts and writes direct child paragraphs.
          └─> PerseusLibraryTextExtractionService.extractTextNodes(…): void (cycle) [projects/lexico/lexico-cli/src/modules/library/modules/perseus/modules/perseus-library-text-extraction/perseus-library-text-extraction.service.ts:202]
             ↳ Adds the texts of nested Perseus `textpart` elements.
            └─> PerseusLibraryTextExtractionService.processLeafTextPart(…): void [projects/lexico/lexico-cli/src/modules/library/modules/perseus/modules/perseus-library-text-extraction/perseus-library-text-extraction.service.ts:96]
               ↳ Adds the text of a part that holds no other part.
              └─> PerseusLibraryTextExtractionService.collectParagraphsFromElements(elements: cheerio.Cheerio<AnyNode>, $: cheerio.CheerioAPI): string[] [projects/lexico/lexico-cli/src/modules/library/modules/perseus/modules/perseus-library-text-extraction/perseus-library-text-extraction.service.ts:30]
                 ↳ Collects normalized paragraph text from Perseus XML elements.
                └─> PerseusLibraryTextExtractionService.map(…)(element: AnyNode): string [projects/lexico/lexico-cli/src/modules/library/modules/perseus/modules/perseus-library-text-extraction/perseus-library-text-extraction.service.ts:36]
                  └─> PerseusLibraryTextExtractionService.readText($element: cheerio.Cheerio<AnyNode>, number?: string): string [projects/lexico/lexico-cli/src/modules/library/modules/perseus/modules/perseus-library-text-extraction/perseus-library-text-extraction.service.ts:167]
                     ↳ Reads an element's words without its notes, after its number if it has one.
                    └─> LibraryService.formatLineNumber(line: string): string [projects/lexico/lexico-cli/src/modules/library/library.service.ts:46]
                       ↳ Format line numbers consistently.
```

**11. `LexicoIngestionCommand.ingest`** — depth ≥ 11 · orphan-root

```text
🚀 LexicoIngestionCommand.ingest(): Promise<never[]> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/lexico-ingestion.command.ts:75]
  └─> WiktionaryCommand.run(_arguments?: string[], options?: WiktionaryCommandOptions): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:408]
     ↳ Runs the Wiktionary ingestion pipeline.
    └─> WiktionaryCommand.ingestWiktionary(start?: string, end?: string): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:370]
       ↳ Scrapes every Latin category into `wiktionary_pages`, from `start` to `end` when given, both `<category>/<word>` or a…
      └─> WiktionaryCommand.ingestCategory(category?: Category, startPath?: string, endLemma?: string): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:135]
         ↳ Ingests category in the Wiktionary ingestion pipeline.
        └─> WiktionaryCommand.ingestListedWords(…): Promise<boolean> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:170]
           ↳ Ingests the words one listing page names, and says whether it reached the end bound.
          └─> WiktionaryCommand.processWiktionaryCategoryLink(a: Element, $: cheerio.CheerioAPI, category: string): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:310]
             ↳ Processes wiktionary category link during Wiktionary ingestion.
            └─> WiktionaryCommand.ingestWord(word: string, urlPath: string, category: string): Promise<boolean> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:189]
               ↳ Fetches one word's page and stores it. A failed fetch keeps the stored row.
              └─> WiktionaryCommand.tryParseLatinSection(…): Promise<{ $: cheerio.CheerioAPI; section: cheerio.Cheerio<AnyNode>; } | null | undefined> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:344]
                 ↳ The page's Latin section, `null` without one, `undefined` on failure.
                └─> WiktionaryCommand.parseLatinSection(…): Promise<{ $: cheerio.CheerioAPI; section: cheerio.Cheerio<AnyNode>; } | null> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:244]
                   ↳ Parses latin section during Wiktionary ingestion.
                  └─> WiktionaryCommand.fetchWithRetry(url: string, retries?: number): Promise<Response> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:80]
                     ↳ Fetch with retry for Wiktionary ingestion.
                    └─> WiktionaryCommand.anonymous(resolve: (value: unknown) => void): void [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:100]
```

**12. `LatinLibraryCommand.run`** — depth ≥ 10 · decorated-method

```text
🚀 LatinLibraryCommand.run(_arguments?: string[], options?: LibrarySourceRange): Promise<void> [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:386]
   ↳ Stores the author listing, then everything linked from each author page from `start` to `end`, in path order.
  └─> LatinLibraryCommand.crawlAuthor(…): Promise<void> [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:77]
     ↳ Fetches and stores every author page and all it links to, one level of links at a time.
    └─> LatinLibraryCommand.map(…)(url: string): Promise<void> [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:100]
      └─> LatinLibraryCommand.processQueueUrl(…): Promise<void> [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:321]
         ↳ Processes one workflow step for Latin Library source crawling.
        └─> LatinLibraryCommand.parseHtmlForLinks(html: string, baseUrl: string, enqueue: (url: string) => void): void [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:251]
           ↳ Parses and normalizes inputs for Latin Library source crawling.
          └─> LatinLibraryCommand.each(…)(this: Element, _index: number, a: Element): void [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:258]
            └─> LatinLibraryCommand.processLink(href: string, baseUrl: string, enqueue: (url: string) => void): void [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:300]
               ↳ Processes one workflow step for Latin Library source crawling.
              └─> LatinLibraryCrawlService.shouldSkipLink(href: string): boolean [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/modules/latin-library-crawl/latin-library-crawl.service.ts:118]
                 ↳ Whether a link leads to nothing worth crawling.
                └─> LatinLibraryCrawlService.isIgnoredLinkFileName(href: string): boolean [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/modules/latin-library-crawl/latin-library-crawl.service.ts:22]
                   ↳ Whether the link is to a listing page.
                  └─> LatinLibraryCrawlService.some(…)(f: string): boolean [projects/lexico/lexico-cli/src/modules/library/modules/latin-library/modules/latin-library-crawl/latin-library-crawl.service.ts:32]
```

**13. `WiktionaryCommand.run`** — depth ≥ 10 · decorated-method

```text
🚀 WiktionaryCommand.run(_arguments?: string[], options?: WiktionaryCommandOptions): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:408]
   ↳ Runs the Wiktionary ingestion pipeline.
  └─> WiktionaryCommand.ingestWiktionary(start?: string, end?: string): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:370]
     ↳ Scrapes every Latin category into `wiktionary_pages`, from `start` to `end` when given, both `<category>/<word>` or a…
    └─> WiktionaryCommand.ingestCategory(category?: Category, startPath?: string, endLemma?: string): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:135]
       ↳ Ingests category in the Wiktionary ingestion pipeline.
      └─> WiktionaryCommand.ingestListedWords(…): Promise<boolean> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:170]
         ↳ Ingests the words one listing page names, and says whether it reached the end bound.
        └─> WiktionaryCommand.processWiktionaryCategoryLink(a: Element, $: cheerio.CheerioAPI, category: string): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:310]
           ↳ Processes wiktionary category link during Wiktionary ingestion.
          └─> WiktionaryCommand.ingestWord(word: string, urlPath: string, category: string): Promise<boolean> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:189]
             ↳ Fetches one word's page and stores it. A failed fetch keeps the stored row.
            └─> WiktionaryCommand.tryParseLatinSection(…): Promise<{ $: cheerio.CheerioAPI; section: cheerio.Cheerio<AnyNode>; } | null | undefined> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:344]
               ↳ The page's Latin section, `null` without one, `undefined` on failure.
              └─> WiktionaryCommand.parseLatinSection(…): Promise<{ $: cheerio.CheerioAPI; section: cheerio.Cheerio<AnyNode>; } | null> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:244]
                 ↳ Parses latin section during Wiktionary ingestion.
                └─> WiktionaryCommand.fetchWithRetry(url: string, retries?: number): Promise<Response> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:80]
                   ↳ Fetch with retry for Wiktionary ingestion.
                  └─> WiktionaryCommand.anonymous(resolve: (value: unknown) => void): void [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:100]
```

**14. `PartOfSpeechService.generic`** — depth ≥ 7 · orphan-root

```text
🚀 PartOfSpeechService.generic(): unknown [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:406]
  └─> PartOfSpeechFormsService.parseGenericForms(args: { $: cheerio.CheerioAPI; elt: AnyNode; lexeme: Lexeme; }): unknown [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:417]
     ↳ Parses non-verb inflection table forms into nested identifiers.
    └─> PartOfSpeechFormsService.processGenericFormCell(…): void [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:231]
       ↳ Collects the words of one cell under each place it stands for.
      └─> PartOfSpeechFormsService.findGenericIdentifiers(…): string[][] [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:58]
         ↳ Names a cell's place in the table, once per gender its column stands for.
        └─> PartOfSpeechFormsService.collectTableIdentifiers(index: number, index_: number, table_: string[][]): Set<string> [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:37]
           ↳ Collects table identifiers required by part-of-speech parsing.
          └─> PartOfSpeechFormsService.scanTableAxis(…): { finalIndex: number; identifiers: Set<string>; } [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:339]
             ↳ Scans table axis for part-of-speech parsing context.
            └─> PartOfSpeechFormsService.isGenericFormCell(cell: string): boolean [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:127]
               ↳ Checks whether generic form cell in part-of-speech parsing logic.
```

**15. `CorpusScriptorumEcclesiasticorumLatinorumCommand.run`** — depth ≥ 6 · decorated-method

```text
🚀 CorpusScriptorumEcclesiasticorumLatinorumCommand.run(_arguments?: string[], options?: LibrarySourceRange): Promise<void> [projects/lexico/lexico-cli/src/modules/library/modules/corpus-scriptorum-ecclesiasticorum-latinorum/corpus-scriptorum-ecclesiasticorum-latinorum.command.ts:62]
   ↳ Stores every eligible CSEL Latin XML file from `start` to `end`, in path order.
  └─> TeiSourcesService.download(corpus: TeiCorpus, range: LibrarySourceRange): Promise<void> [projects/lexico/lexico-cli/src/modules/library/modules/tei-sources/tei-sources.service.ts:250]
     ↳ Stores every text of the corpus from `start` to `end`, in path order.
    └─> TeiSourcesService.downloadFile(corpus: TeiCorpus, xmlPath: string): Promise<boolean> [projects/lexico/lexico-cli/src/modules/library/modules/tei-sources/tei-sources.service.ts:48]
       ↳ Fetches one file and stores it. A failed fetch keeps the stored row.
      └─> TeiSourcesService.fetchFile(corpus: TeiCorpus, xmlPath: string): Promise<null | string> [projects/lexico/lexico-cli/src/modules/library/modules/tei-sources/tei-sources.service.ts:65]
         ↳ The file's XML, or `null` when it cannot be fetched.
        └─> IngestionRunService.describeError(error: unknown, seen?: Set<unknown>): string [projects/lexico/lexico-cli/src/modules/ingestion-run/ingestion-run.service.ts:68]
           ↳ An error's stack, or else message, then each cause's.
          └─> IngestionRunService.isAggregate(error: Error): error is Error & { errors: unknown[]; } [projects/lexico/lexico-cli/src/modules/ingestion-run/ingestion-run.service.ts:33]
             ↳ Whether the error gathers several, typed as unknowns rather than `any`.
```

**16. `PerseusCommand.run`** — depth ≥ 6 · decorated-method

```text
🚀 PerseusCommand.run(_arguments?: string[], options?: LibrarySourceRange): Promise<void> [projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus.command.ts:60]
   ↳ Stores every eligible Perseus XML file from `start` to `end`, in path order.
  └─> TeiSourcesService.download(corpus: TeiCorpus, range: LibrarySourceRange): Promise<void> [projects/lexico/lexico-cli/src/modules/library/modules/tei-sources/tei-sources.service.ts:250]
     ↳ Stores every text of the corpus from `start` to `end`, in path order.
    └─> TeiSourcesService.downloadFile(corpus: TeiCorpus, xmlPath: string): Promise<boolean> [projects/lexico/lexico-cli/src/modules/library/modules/tei-sources/tei-sources.service.ts:48]
       ↳ Fetches one file and stores it. A failed fetch keeps the stored row.
      └─> TeiSourcesService.fetchFile(corpus: TeiCorpus, xmlPath: string): Promise<null | string> [projects/lexico/lexico-cli/src/modules/library/modules/tei-sources/tei-sources.service.ts:65]
         ↳ The file's XML, or `null` when it cannot be fetched.
        └─> IngestionRunService.describeError(error: unknown, seen?: Set<unknown>): string [projects/lexico/lexico-cli/src/modules/ingestion-run/ingestion-run.service.ts:68]
           ↳ An error's stack, or else message, then each cause's.
          └─> IngestionRunService.isAggregate(error: Error): error is Error & { errors: unknown[]; } [projects/lexico/lexico-cli/src/modules/ingestion-run/ingestion-run.service.ts:33]
             ↳ Whether the error gathers several, typed as unknowns rather than `any`.
```

**17. `PartOfSpeechService.verb`** — depth ≥ 6 · orphan-root

```text
🚀 PartOfSpeechService.verb(): unknown [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:408]
  └─> PartOfSpeechFormsService.parseVerbForms(args: { $: cheerio.CheerioAPI; elt: AnyNode; }): unknown [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:450]
     ↳ Parses verb inflection table forms into nested identifiers.
    └─> PartOfSpeechFormsService.processVerbFormRow(…): void [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:265]
       ↳ Processes verb form row during part-of-speech parsing.
      └─> PartOfSpeechFormsService.findVerbIdentifiers(index: number, index_: number, table_: string[][]): string[] [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:90]
         ↳ Finds verb identifiers for part-of-speech parsing workflows.
        └─> PartOfSpeechFormsService.scanVerbHeader(…): { finalIndex: number; identifiers: Set<string>; } [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:357]
           ↳ Scans verb header for part-of-speech parsing context.
          └─> PartOfSpeechFormsService.isVerbFormCell(cell: string): boolean [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:146]
             ↳ Checks whether verb form cell in part-of-speech parsing logic.
```

**18. `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.readTexts`** — depth ≥ 5 · orphan-root

```text
🚀 CorpusScriptorumEcclesiasticorumLatinorumLibraryService.readTexts(file: TeiFile): TeiText[] [projects/lexico/lexico-cli/src/modules/library/modules/corpus-scriptorum-ecclesiasticorum-latinorum/corpus-scriptorum-ecclesiasticorum-latinorum-library.service.ts:83]
  └─> CorpusScriptorumEcclesiasticorumLatinorumLibraryService.readTexts({ $, title, titleSlug }: TeiFile): TeiText[] [projects/lexico/lexico-cli/src/modules/library/modules/corpus-scriptorum-ecclesiasticorum-latinorum/corpus-scriptorum-ecclesiasticorum-latinorum-library.service.ts:63]
     ↳ The file's one text, or none when it holds no word.
    └─> CorpusScriptorumEcclesiasticorumLatinorumLibraryService.extractParagraphs($: TeiFile["$"]): string[] [projects/lexico/lexico-cli/src/modules/library/modules/corpus-scriptorum-ecclesiasticorum-latinorum/corpus-scriptorum-ecclesiasticorum-latinorum-library.service.ts:33]
       ↳ The body's paragraphs and verse lines, without their notes.
      └─> CorpusScriptorumEcclesiasticorumLatinorumLibraryService.each(…)(this: Element, _index: number, element: Element): void [projects/lexico/lexico-cli/src/modules/library/modules/corpus-scriptorum-ecclesiasticorum-latinorum/corpus-scriptorum-ecclesiasticorum-latinorum-library.service.ts:37]
        └─> LibraryService.formatLineNumber(line: string): string [projects/lexico/lexico-cli/src/modules/library/library.service.ts:46]
           ↳ Format line numbers consistently.
```

**19. `PartOfSpeechService.adjective`** — depth ≥ 5 · orphan-root

```text
🚀 PartOfSpeechService.adjective(): Inflection [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:381]
  └─> PartOfSpeechService.ingestAdjectiveInflection($: cheerio.CheerioAPI, elt: AnyNode): Inflection [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:177]
     ↳ Ingests adjective inflection in the part-of-speech parsing pipeline.
    └─> PartOfSpeechService.readDeclension($: cheerio.CheerioAPI, elt: AnyNode, dropped: RegExp): string | undefined [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:317]
       ↳ Reads the text under an entry's declension heading, without some words.
      └─> PartOfSpeechFormsService.findEntryElements($: cheerio.CheerioAPI, elt: AnyNode): cheerio.Cheerio<AnyNode> [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:401]
         ↳ The elements between a headword and the next entry's. Headwords of one section share what follows them.
        └─> PartOfSpeechFormsService.findIndex(…)(node: Element): boolean [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:406]
```

**20. `PartOfSpeechService.noun`** — depth ≥ 5 · orphan-root

```text
🚀 PartOfSpeechService.noun(): Inflection [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:383]
  └─> PartOfSpeechService.ingestNounInflection($: cheerio.CheerioAPI, elt: AnyNode): Inflection [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:215]
     ↳ Ingests noun inflection in the part-of-speech parsing pipeline.
    └─> PartOfSpeechService.readDeclension($: cheerio.CheerioAPI, elt: AnyNode, dropped: RegExp): string | undefined [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:317]
       ↳ Reads the text under an entry's declension heading, without some words.
      └─> PartOfSpeechFormsService.findEntryElements($: cheerio.CheerioAPI, elt: AnyNode): cheerio.Cheerio<AnyNode> [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:401]
         ↳ The elements between a headword and the next entry's. Headwords of one section share what follows them.
        └─> PartOfSpeechFormsService.findIndex(…)(node: Element): boolean [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:406]
```

**21. `PartOfSpeechService.pronoun`** — depth ≥ 5 · orphan-root

```text
🚀 PartOfSpeechService.pronoun(): Inflection [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:385]
  └─> PartOfSpeechService.ingestPronounInflection($: cheerio.CheerioAPI, elt: AnyNode): Inflection [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:264]
     ↳ Ingests pronoun inflection in the part-of-speech parsing pipeline.
    └─> PartOfSpeechService.buildAdjectiveInflection(declension: string): AdjectiveInflection [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:137]
       ↳ Builds adjective inflection for part-of-speech parsing.
      └─> PartOfSpeechService.matchValue(…): ValueType | undefined [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:127]
         ↳ Returns the value a pattern finds in some text.
        └─> PartOfSpeechService.find(…)(value: ValueType): boolean [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:133]
```

**22. `EpigraphikDatenbankClaussSlabyCommand.run`** — depth 4 · decorated-method

```text
🚀 EpigraphikDatenbankClaussSlabyCommand.run(_arguments?: string[], { end, start }?: EdcsRange): Promise<void> [projects/lexico/lexico-cli/src/modules/library/modules/epigraphik-datenbank-clauss-slaby/epigraphik-datenbank-clauss-slaby.command.ts:146]
   ↳ Stores the chunks holding the records from `start` to `end`.
  └─> EpigraphikDatenbankClaussSlabyCommand.downloadChunk(start: number): Promise<"end" | boolean> [projects/lexico/lexico-cli/src/modules/library/modules/epigraphik-datenbank-clauss-slaby/epigraphik-datenbank-clauss-slaby.command.ts:55]
     ↳ Stores one chunk; failure keeps its row.
    └─> IngestionRunService.describeError(error: unknown, seen?: Set<unknown>): string [projects/lexico/lexico-cli/src/modules/ingestion-run/ingestion-run.service.ts:68]
       ↳ An error's stack, or else message, then each cause's.
      └─> IngestionRunService.isAggregate(error: Error): error is Error & { errors: unknown[]; } [projects/lexico/lexico-cli/src/modules/ingestion-run/ingestion-run.service.ts:33]
         ↳ Whether the error gathers several, typed as unknowns rather than `any`.
```

**23. `LexicoIngestionCommand.run`** — depth ≥ 4 · decorated-method

```text
🚀 LexicoIngestionCommand.run(…): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/lexico-ingestion.command.ts:246]
   ↳ Runs every stage but those turned off.
  └─> LexicoIngestionCommand.runStages(stages: LexicoIngestionStage[]): Promise<string[]> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/lexico-ingestion.command.ts:158]
     ↳ Runs the enabled stages in order, going past one that fails.
    └─> IngestionRunService.describeError(error: unknown, seen?: Set<unknown>): string [projects/lexico/lexico-cli/src/modules/ingestion-run/ingestion-run.service.ts:68]
       ↳ An error's stack, or else message, then each cause's.
      └─> IngestionRunService.isAggregate(error: Error): error is Error & { errors: unknown[]; } [projects/lexico/lexico-cli/src/modules/ingestion-run/ingestion-run.service.ts:33]
         ↳ Whether the error gathers several, typed as unknowns rather than `any`.
```

**24. `PartOfSpeechService.preposition`** — depth ≥ 4 · orphan-root

```text
🚀 PartOfSpeechService.preposition(): Inflection [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:384]
  └─> PartOfSpeechService.ingestPrepositionInflection($: cheerio.CheerioAPI, elt: AnyNode): Inflection [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:240]
     ↳ Ingests preposition inflection in the part-of-speech parsing pipeline.
    └─> PartOfSpeechService.matchValue(…): ValueType | undefined [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:127]
       ↳ Returns the value a pattern finds in some text.
      └─> PartOfSpeechService.find(…)(value: ValueType): boolean [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:133]
```

**25. `PartOfSpeechService.verb`** — depth ≥ 4 · orphan-root

```text
🚀 PartOfSpeechService.verb(): Inflection [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:387]
  └─> PartOfSpeechService.ingestVerbInflection($: cheerio.CheerioAPI, elt: AnyNode): Inflection [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:289]
     ↳ Ingests verb inflection in the part-of-speech parsing pipeline.
    └─> PartOfSpeechService.matchValue(…): ValueType | undefined [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:127]
       ↳ Returns the value a pattern finds in some text.
      └─> PartOfSpeechService.find(…)(value: ValueType): boolean [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:133]
```

**26. `ClearCommand.run`** — depth 3 · decorated-method

```text
🚀 ClearCommand.run(_passedParameters: string[], options: ClearCommandOptions): Promise<void> [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/clear/clear.command.ts:144]
   ↳ Runs the clear pipeline for the options provided. If no options are specified, it prompts the user.
  └─> IngestionOptionsService.requireTerminal(flags: string[]): void [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/ingestion-options/ingestion-options.service.ts:65]
     ↳ Stops a run that would have to ask for what `flags` answer.
    └─> IngestionOptionsService.isInteractiveTerminal(): boolean [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/ingestion-options/ingestion-options.service.ts:42]
       ↳ Whether standard input is a terminal, so an interactive prompt can be answered.
```

**27. `PartOfSpeechService.adverb`** — depth 3 · orphan-root

```text
🚀 PartOfSpeechService.adverb(): unknown [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:405]
  └─> PartOfSpeechService.ingestAdverbForms(principalParts: PrincipalPart[]): unknown [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:192]
     ↳ Ingests adverb forms in the part-of-speech parsing pipeline.
    └─> PartOfSpeechService.getTextOrEmpty(part: PrincipalPart | undefined): string[] [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:172]
       ↳ Gets text or empty used by part-of-speech parsing.
```

**28. `LiteratureCommand.listChoices`** — depth 3 · orphan-root

```text
🚀 LiteratureCommand.listChoices(): CommandOptionChoice[] [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:149]
  └─> LiteratureCommand.getProviderChoices(library: LibraryEntry[]): CommandOptionChoice[] [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:105]
     ↳ Gets provider choices used by literature ingestion.
    └─> LiteratureCommand.map(…)(entry: LibraryEntry): string [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:107]
```

**29. `LiteratureCommand.listChoices`** — depth 3 · orphan-root

```text
🚀 LiteratureCommand.listChoices(): CommandOptionChoice[] [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:156]
  └─> LiteratureCommand.getAuthorChoices(library: LibraryEntry[], provider?: string): CommandOptionChoice[] [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:89]
     ↳ Gets author choices used by literature ingestion.
    └─> LiteratureCommand.filter(…)(entry: LibraryEntry): boolean [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:94]
```

**30. `LiteratureCommand.listChoices`** — depth 3 · orphan-root

```text
🚀 LiteratureCommand.listChoices(): CommandOptionChoice[] [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:163]
  └─> LiteratureCommand.getTextChoices(…): CommandOptionChoice[] [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:115]
     ↳ Gets text choices used by literature ingestion.
    └─> LiteratureCommand.filter(…)(entry: LibraryEntry): boolean [projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:122]
```

**31. `main`** — depth 2 · module-bootstrap

```text
🚀 main(): Promise<void> [projects/lexico/lexico-cli/src/lexico-cli.main.ts:11]
   ↳ nest-commander's default handler exits 0 on a failed command, so this one logs the error and sets a non-zero exit code.
  └─> createCommandFactoryOptions(options?: CommandLoggingOptions): CommandFactoryOptions [projects/common/observability/src/modules/logger/logger.utilities.ts:15]
     ↳ Builds the options a command line's main file gives `CommandFactory.run`.
```

**32. `PerseusLibraryService.readAttributes`** — depth 2 · orphan-root

```text
🚀 PerseusLibraryService.readAttributes({ path }: TeiFile): { workIdentifier: string | undefined; } [projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library.service.ts:65]
  └─> PerseusLibraryService.readWorkIdentifier(path: string): string | undefined [projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library.service.ts:35]
     ↳ The CTS URN the file's path holds.
```

**33. `matchAny`** — depth 2 · orphan-root

```text
🚀 matchAny(values: readonly string[]): RegExp [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.constants.ts:14]
   ↳ Matches any of an attribute's values, leaving out a blank one.
  └─> filter(…)(value: string): boolean [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.constants.ts:15]
```

**34. `PartOfSpeechService.adverb`** — depth 2 · orphan-root

```text
🚀 PartOfSpeechService.adverb(): Inflection [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:382]
  └─> PartOfSpeechService.ingestAdverbInflection(principalParts: PrincipalPart[]): Inflection [projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:206]
     ↳ Ingests adverb inflection in the part-of-speech parsing pipeline.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `LibraryCommand.processProvider` | 8 | `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.ingest`, `EpigraphikDatenbankClaussSlabyLibraryService.ingest`, `LatinLibraryProviderService.ingest`, `OpenGreekAndLatinService.ingest`, `PerseusLibraryService.ingest`, `IngestionRunService.isDatabaseFailure`, `IngestionRunService.describeError`, `LibraryTextsService.replace` | `projects/lexico/lexico-cli/src/modules/library/library.command.ts:146` |
| `LatinLibraryProviderService.ingest` | 8 | `LatinLibraryProviderService.readStoredPage`, `LatinLibraryBuilderService.buildRootAuthors`, `LatinLibraryProviderService.expandCategoryAuthors`, `LatinLibraryProviderService.sort(…)`, `LatinLibraryProviderService.filter(…)`, `LatinLibraryProviderService.processAuthorPage`, `LatinLibraryProviderService.writeAuthorTexts`, `LatinLibraryProviderService.forEach(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-provider.service.ts:417` |
| `DictionaryCommand.ingestLexeme` | 8 | `DictionaryCommand.findPage`, `LexemesService.parseLexemes`, `DictionaryCommand.getDisambiguatorOffset`, `TranslationsService.extractTranslationReferences`, `DictionaryCommand.flatMap(…)`, `DictionaryCommand.ingestReferencedWord`, `DictionaryCommand.transaction(…)`, `LexemesService.transaction` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:332` |

<details>
<summary>339 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `LibraryTextsService.replace` | 7 | `LibraryTextsService.toStoredKeys`, `LibraryTextsService.findStaleTexts`, `LibraryTextsService.orderTexts`, `LibraryTextsService.save`, `LibraryTextsService.flatMap(…)`, `LibraryTextsService.remove`, `LibraryTextsService.filter(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/library-texts/library-texts.service.ts:212` |
| `LibraryCommand.parseIngestOptions` | 7 | `LibraryCommand.getProviderChoices`, `IngestionOptionsService.getOptionText`, `IngestionOptionsService.requireChoice`, `LibraryCommand.selectMissing(…)`, `LibraryCommand.selectMissing`, `LibraryCommand.selectMissing(…)`, `LibraryCommand.selectMissing(…)` | `projects/lexico/lexico-cli/src/modules/library/library.command.ts:110` |
| `LexemesService.enrichLexeme` | 7 | `PrincipalPartsService.parsePrincipalParts`, `PartOfSpeechService.ingestInflection`, `TranslationsService.parseTranslations`, `EtymologyService.parse`, `PronunciationService.parse`, `PartOfSpeechService.parseForms`, `FormsBuilderService.buildFormsForPartOfSpeech` | `projects/lexico/lexico-cli/src/modules/lexemes/lexemes.service.ts:73` |
| `LexemesService.saveLexemeRelations` | 7 | `LexemesService.saveInflection`, `PrincipalPartsService.ingestLexemePrincipalParts`, `PronunciationService.ingestLexemePronunciations`, `LexemesService.saveTranslations`, `WordsService.unlinkLexemeWords`, `FormsService.ingestLexemeForms`, `WordsService.ingestLexemeWords` | `projects/lexico/lexico-cli/src/modules/lexemes/lexemes.service.ts:230` |
| `LiteratureService.ingestLines` | 7 | `LiteratureService.getWordsCache`, `LiteratureService.filter(…)`, `LiteratureService.map(…)`, `LiteratureService.upsertAndFetchLines`, `LiteratureService.extractTokensFromLine`, `LiteratureService.upsertTokens`, `LiteratureAttributesService.countTokens` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:187` |
| `LatinLibraryProviderService.processTextLink` | 6 | `LatinLibraryBuilderService.isSkippedHref`, `LatinLibraryBuilderService.isTextFileHref`, `LatinLibraryBuilderService.isExternalOrSelfLink`, `LatinLibraryBuilderService.findRawBookHeading`, `LatinLibraryBuilderService.buildTextEntityForLink`, `LatinLibraryProviderService.addTextToBook` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-provider.service.ts:228` |
| `LatinLibraryProviderService.writeWorkText` | 6 | `LatinLibraryProviderService.getMetadataString`, `LatinLibraryProviderService.toKey`, `LatinLibraryProviderService.readStoredPage`, `LatinLibraryBuilderService.parseWorkParagraphs`, `LibraryService.hasValidTextContent`, `LatinLibraryBuilderService.buildWorkMarkdownContent` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-provider.service.ts:374` |
| `FormsService.ingestLexemeForms` | 6 | `FormsService.findExistingFormsByLexemeId`, `FormsService.preserveMatchingExistingFormIdentity`, `FormsService.map(…)`, `FormsService.saveFormsForLexeme`, `FormsService.buildFormsByNormalizedWordMap`, `WordsService.upsertWordsAndJunctions` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/forms.service.ts:126` |
| `PronunciationEcclesiasticalService.processEcclesiasticalCharacter` | 6 | `PronunciationEcclesiasticalService.classifyPalatalized`, `PronunciationEcclesiasticalService.classifyEcclesiasticalH`, `PronunciationEcclesiasticalService.classifyEcclesiasticalI`, `PronunciationEcclesiasticalService.classifySibilant`, `PronunciationEcclesiasticalService.classifyEcclesiasticalT`, `PronunciationEcclesiasticalService.lookupMultiCharacterPhoneme` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-ecclesiastical/pronunciation-ecclesiastical.service.ts:201` |
| `LiteratureWordLinkingService.resolve` | 6 | `LiteratureWordNormalizationService.normalize`, `LiteratureWordLinkingService.getIndex`, `LiteratureWordNormalizationService.fold`, `LiteratureWordLinkingService.resolveFolded`, `LiteratureWordLinkingService.resolveWithoutEnclitic`, `LiteratureWordLinkingService.resolveDiphthongs` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-word-linking/literature-word-linking.service.ts:206` |
| `LiteratureCommand.selectTextsToIngest` | 6 | `LiteratureCommand.filter(…)`, `LiteratureCommand.filter(…)`, `LiteratureCommand.filter(…)`, `LiteratureCommand.selectRange(…)`, `IngestionRunService.selectRange`, `LiteratureCommand.deduplicateByProvider` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:238` |
| `WordsService.ingestLexemeWords` | 5 | `WordsService.getLexemeWords`, `WordsService.filter(…)`, `WordsService.map(…)`, `WordsService.map(…)`, `WordsService.map(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/words/words.service.ts:122` |
| `WordsService.upsertWordsAndJunctions` | 5 | `WordsService.map(…)`, `WordsService.map(…)`, `WordsService.map(…)`, `WordsService.insertWordFormChunks`, `WordsService.buildWordFormValues` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/words/words.service.ts:184` |
| `LibraryTextsService.findStaleTexts` | 5 | `LibraryTextsService.listPaths`, `LibraryTextsService.map(…)`, `LibraryTextsService.filter(…)`, `LibraryTextsService.map(…)`, `LibraryTextsService.filter(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/library-texts/library-texts.service.ts:49` |
| `LibraryCommand.loadSources` | 5 | `LibraryCommand.parseIngestOptions`, `LibraryCommand.buildIngestParameters`, `LibraryCommand.toSorted(…)`, `LibraryCommand.filter(…)`, `LibraryCommand.processProvider` | `projects/lexico/lexico-cli/src/modules/library/library.command.ts:216` |
| `TeiSourcesService.download` | 5 | `TeiSourcesService.selectRange(…)`, `IngestionRunService.selectRange`, `TeiSourcesService.fetchTextPaths`, `TeiSourcesService.downloadFile`, `IngestionRunService.assertAnyStored` | `projects/lexico/lexico-cli/src/modules/library/modules/tei-sources/tei-sources.service.ts:250` |
| `EpigraphikDatenbankClaussSlabyLibraryService.processSourceChunkFile` | 5 | `LibrarySourcesService.readContent`, `EpigraphikDatenbankClaussSlabyLibraryService.parse(…)`, `EpigraphikDatenbankClaussSlabyLibraryService.processEdcsRecord`, `EpigraphikDatenbankClaussSlabyLibraryService.map(…)`, `IngestionRunService.isDatabaseFailure` | `projects/lexico/lexico-cli/src/modules/library/modules/epigraphik-datenbank-clauss-slaby/epigraphik-datenbank-clauss-slaby-library.service.ts:171` |
| `LatinLibraryProviderService.processWork` | 5 | `LatinLibraryBuilderService.getTextSlug`, `LatinLibraryProviderService.writeWorkText`, `IngestionRunService.isDatabaseFailure`, `LatinLibraryProviderService.toKey`, `IngestionRunService.describeError` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-provider.service.ts:265` |
| `LatinLibraryCommand.processQueueUrl` | 5 | `LatinLibraryCommand.fetchAndStorePage`, `LatinLibraryCrawlService.isParsableHtmlExtension`, `LatinLibraryCommand.parseHtmlForLinks`, `LatinLibraryCrawlService.getBaseUrl`, `IngestionRunService.describeError` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:321` |
| `LatinLibraryCommand.run` | 5 | `LatinLibraryCommand.listAuthorPages`, `LatinLibraryCommand.selectRange(…)`, `IngestionRunService.selectRange`, `LatinLibraryCommand.crawlAuthor`, `IngestionRunService.assertAnyStored` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:386` |
| `ManualService.ingestManual` | 5 | `ManualService.deleteManual`, `ManualService.createManual`, `ManualService.buildDeclinedLexeme`, `ManualService.ingestPraenomenAbbreviations`, `ManualService.ingestRomanNumerals` | `projects/lexico/lexico-cli/src/modules/manual/manual.service.ts:231` |
| `PartOfSpeechFormsService.findGenericIdentifiers` | 5 | `PartOfSpeechFormsService.collectTableIdentifiers`, `PartOfSpeechFormsService.filter(…)`, `PartOfSpeechFormsService.find(…)`, `PartOfSpeechFormsService.find(…)`, `PartOfSpeechFormsService.map(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:58` |
| `PronunciationClassicalService.processClassicalCharacter` | 5 | `PronunciationClassicalService.classifyClassicalH`, `PronunciationClassicalService.classifyClassicalI`, `PronunciationClassicalService.classifyClassicalJ`, `PronunciationClassicalService.classifyClassicalN`, `PronunciationClassicalService.lookupMultiCharacterPhoneme` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-classical/pronunciation-classical.service.ts:115` |
| `DictionaryCommand.ingestReferencedWord` | 5 | `LexemesService.existsByLemma`, `DictionaryCommand.findPage`, `DictionaryCommand.ingestLexeme`, `IngestionRunService.isDatabaseFailure`, `DictionaryCommand.logFailure` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:106` |
| `DictionaryCommand.run` | 5 | `DictionaryCommand.resolveStart`, `DictionaryCommand.resolveEnd`, `DictionaryCommand.ingestAll`, `ManualService.ingestManual`, `LexemeFrequencyService.refresh` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:415` |
| `LiteratureService.ingestText` | 5 | `LibraryTextsService.readContent`, `LiteratureService.parseFrontmatter`, `LiteratureAttributesService.isRecord`, `LiteratureAttributesService.mergeAuthor`, `LiteratureService.transaction(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:233` |
| `LexicoIngestionCommand.downloadLibrarySources` | 5 | `CorpusScriptorumEcclesiasticorumLatinorumCommand.run`, `EpigraphikDatenbankClaussSlabyCommand.run`, `LatinLibraryCommand.run`, `PerseusCommand.run`, `IngestionRunService.describeError` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/lexico-ingestion.command.ts:121` |
| `ClearCommand.run` | 5 | `IngestionOptionsService.requireTerminal`, `ClearCommand.parsePromptResponse`, `ClearCommand.clearLiterature`, `ClearCommand.clearDictionary`, `LexemeFrequencyService.refresh` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/clear/clear.command.ts:144` |
| `EmbeddingsService.embedBatch` | 5 | `EmbeddingsService.readLemmas`, `EmbeddingsService.map(…)`, `InferenceService.embed`, `EmbeddingsService.find(…)`, `EmbeddingsService.map(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/embeddings/embeddings.service.ts:48` |
| `LibraryCommand.getTextChoices` | 4 | `LibraryTextsService.listPaths`, `LibraryCommand.filter(…)`, `LibraryCommand.map(…)`, `LibraryCommand.map(…)` | `projects/lexico/lexico-cli/src/modules/library/library.command.ts:93` |
| `TeiSourcesService.readFrontmatter` | 4 | `TeiSourcesService.map(…)`, `TeiSourcesService.readFirst`, `TeiSourcesService.omitBy(…)`, `TeiSourcesService.buildFileUrl` | `projects/lexico/lexico-cli/src/modules/library/modules/tei-sources/tei-sources.service.ts:189` |
| `EpigraphikDatenbankClaussSlabyLibraryService.ingest` | 4 | `EpigraphikDatenbankClaussSlabyLibraryService.readSourceChunkFiles`, `EpigraphikDatenbankClaussSlabyLibraryService.createSourceAuthor`, `EpigraphikDatenbankClaussSlabyLibraryService.processSourceChunkStage`, `EpigraphikDatenbankClaussSlabyLibraryService.reportAttributeCoverage` | `projects/lexico/lexico-cli/src/modules/library/modules/epigraphik-datenbank-clauss-slaby/epigraphik-datenbank-clauss-slaby-library.service.ts:284` |
| `LatinLibraryProviderService.collectAuthorTexts` | 4 | `LatinLibraryProviderService.processTextLink`, `LatinLibraryProviderService.addFallbackText`, `LatinLibraryBuilderService.parseWorkParagraphs`, `LibraryService.hasValidTextContent` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-provider.service.ts:108` |
| `LatinLibraryProviderService.processAuthorPage` | 4 | `LatinLibraryProviderService.getMetadataString`, `LatinLibraryProviderService.readStoredPage`, `LatinLibraryBuilderService.extractAuthorPageMetadata`, `LatinLibraryProviderService.collectAuthorTexts` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-provider.service.ts:192` |
| `EpigraphikDatenbankClaussSlabyCommand.downloadChunk` | 4 | `EpigraphikDatenbankClaussSlabyCommand.fetchChunk`, `IngestionRunService.describeError`, `LibrarySourcesService.save`, `EpigraphikDatenbankClaussSlabyCommand.anonymous` | `projects/lexico/lexico-cli/src/modules/library/modules/epigraphik-datenbank-clauss-slaby/epigraphik-datenbank-clauss-slaby.command.ts:55` |
| `LatinLibraryCommand.listAuthorPages` | 4 | `LatinLibraryCommand.fetchListingPage`, `LatinLibraryCommand.getFinalAuthorUrls`, `LatinLibraryCommand.getAuthorUrls`, `LatinLibraryCommand.map(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:228` |
| `PartOfSpeechFormsService.findVerbIdentifiers` | 4 | `PartOfSpeechFormsService.scanVerbHeader(…)`, `PartOfSpeechFormsService.scanVerbHeader`, `PartOfSpeechFormsService.scanVerbHeader(…)`, `PartOfSpeechFormsService.map(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:90` |
| `PartOfSpeechFormsService.parseFormTable` | 4 | `PartOfSpeechFormsService.findEntryElements`, `PartOfSpeechFormsService.filter(…)`, `PartOfSpeechFormsService.map(…)`, `PartOfSpeechFormsService.map(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:174` |
| `PronunciationService.parse` | 4 | `PronunciationService.buildDefaultPronunciation`, `PronunciationService.getClassicalPhonemes`, `PronunciationService.getEcclesiasticalPronunciations`, `PronunciationClassifierService.applyWiktionaryPronunciations` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/pronunciation.service.ts:183` |
| `TranslationsService.parseTranslations` | 4 | `TranslationsService.capitalizeFirstLetter`, `TranslationsService.map(…)`, `Translation.constructor`, `TranslationsService.filter(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/translations/translations.service.ts:100` |
| `LexemesService.parseLexemeFromElement` | 4 | `PartOfSpeechService.getPartOfSpeech`, `PartOfSpeechService.getFirstPrincipalPartName`, `LexemesService.buildLexeme`, `LexemesService.enrichLexeme` | `projects/lexico/lexico-cli/src/modules/lexemes/lexemes.service.ts:146` |
| `DictionaryCommand.ingestTranslationReference` | 4 | `DictionaryCommand.expandMarkers`, `DictionaryCommand.filter(…)`, `TranslationsService.saveTranslations`, `TranslationsService.deleteTranslation` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:125` |
| `DictionaryCommand.processTranslationMatch` | 4 | `LexemesService.findLexemesByLemmaWithTranslations`, `DictionaryCommand.normalize`, `DictionaryCommand.find(…)`, `DictionaryCommand.map(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:188` |
| `LiteratureTextIngestionService.ingestTextWithLogging` | 4 | `LiteratureTextIngestionService.resolveParentText`, `LiteratureTextIngestionService.buildHierarchyPrefix`, `IngestionRunService.isDatabaseFailure`, `IngestionRunService.describeError` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-text-ingestion/literature-text-ingestion.service.ts:61` |
| `LiteratureWordLinkingService.relinkTokens` | 4 | `LiteratureWordLinkingService.loadWords`, `LiteratureWordLinkingService.linkChunk`, `LiteratureWordLinkingService.map(…)`, `LiteratureWordLinkingService.countRecognisedWords` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-word-linking/literature-word-linking.service.ts:173` |
| `LiteratureCommand.getTextChoices` | 4 | `LiteratureCommand.filter(…)`, `LiteratureCommand.filter(…)`, `LiteratureCommand.map(…)`, `LiteratureCommand.map(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:115` |
| `LiteratureCommand.ingest` | 4 | `LiteratureService.scanLibrary`, `LiteratureCommand.resolveFilter`, `LiteratureCommand.selectTextsToIngest`, `LiteratureCommand.ingestSelectedTexts` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:139` |
| `LiteratureCommand.resolveFilter` | 4 | `IngestionOptionsService.getOptionText`, `IngestionOptionsService.isInteractiveTerminal`, `IngestionOptionsService.requireChoice`, `IngestionOptionsService.selectChoice` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:207` |
| `WiktionaryCommand.ingestWiktionary` | 4 | `WiktionaryCommand.parsePosition`, `WiktionaryCommand.planRanges`, `WiktionaryCommand.ingestCategory`, `IngestionRunService.assertAnyStored` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:370` |
| `LibraryCommand.getAuthorChoices` | 3 | `LibraryTextsService.listPaths`, `LibraryCommand.map(…)`, `LibraryCommand.map(…)` | `projects/lexico/lexico-cli/src/modules/library/library.command.ts:74` |
| `TeiSourcesService.downloadFile` | 3 | `TeiSourcesService.fetchFile`, `LibrarySourcesService.save`, `TeiSourcesService.anonymous` | `projects/lexico/lexico-cli/src/modules/library/modules/tei-sources/tei-sources.service.ts:48` |
| `TeiSourcesService.loadFile` | 3 | `TeiSourcesService.readFile`, `TeiSourcesService.isChosen`, `TeiSourcesService.readFrontmatter` | `projects/lexico/lexico-cli/src/modules/library/modules/tei-sources/tei-sources.service.ts:125` |
| `TeiSourcesService.load` | 3 | `LibrarySourcesService.listPaths`, `TeiSourcesService.filter(…)`, `TeiSourcesService.tryFile` | `projects/lexico/lexico-cli/src/modules/library/modules/tei-sources/tei-sources.service.ts:274` |
| `EpigraphikDatenbankClaussSlabyLibraryService.addEdcsInscription` | 3 | `EpigraphikDatenbankClaussSlabyLibraryService.addBookText`, `EpigraphikDatenbankClaussSlabyLibraryService.toKey`, `EpigraphikDatenbankClaussSlabyLibraryService.omitBy(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/epigraphik-datenbank-clauss-slaby/epigraphik-datenbank-clauss-slaby-library.service.ts:68` |
| `EpigraphikDatenbankClaussSlabyLibraryService.processEdcsRecord` | 3 | `EpigraphikDatenbankClaussSlabyLibraryService.toKey`, `EpigraphikDatenbankClaussSlabyLibraryService.buildEdcsAttributes`, `EpigraphikDatenbankClaussSlabyLibraryService.addEdcsInscription` | `projects/lexico/lexico-cli/src/modules/library/modules/epigraphik-datenbank-clauss-slaby/epigraphik-datenbank-clauss-slaby-library.service.ts:137` |
| `LatinLibraryBuilderService.extractLinesFromParagraph` | 3 | `LibraryService.cleanBoilerplate`, `LatinLibraryBuilderService.parseParagraphHtml`, `LatinLibraryBuilderService.extractParagraphLines` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:65` |
| `LatinLibraryBuilderService.extractParagraphLines` | 3 | `LibraryService.cleanBoilerplate`, `LibraryService.isEnglishBoilerplate`, `LibraryService.formatLineNumber` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:91` |
| `LatinLibraryProviderService.listCategoryAuthors` | 3 | `LatinLibraryProviderService.readStoredPage`, `LatinLibraryProviderService.filter(…)`, `LatinLibraryProviderService.map(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-provider.service.ts:176` |
| `PerseusLibraryTextExtractionService.processLeafTextPart` | 3 | `PerseusLibraryTextExtractionService.collectParagraphsFromElements`, `PerseusLibraryTextExtractionService.pushText`, `PerseusLibraryTextExtractionService.readText` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/modules/perseus-library-text-extraction/perseus-library-text-extraction.service.ts:96` |
| `PerseusLibraryTextExtractionService.processTextPartChildren` | 3 | `PerseusLibraryTextExtractionService.extractChildTextParts`, `PerseusLibraryTextExtractionService.pushText`, `PerseusLibraryTextExtractionService.collectParagraphsFromElements` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/modules/perseus-library-text-extraction/perseus-library-text-extraction.service.ts:120` |
| `LatinLibraryCrawlService.shouldSkipLink` | 3 | `LatinLibraryCrawlService.isIgnoredLinkFileName`, `LatinLibraryCrawlService.isIgnoredProtocol`, `LatinLibraryCrawlService.isInvalidExtension` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/modules/latin-library-crawl/latin-library-crawl.service.ts:118` |
| `LatinLibraryCommand.attemptPage` | 3 | `LatinLibraryCommand.fetchPage`, `LibrarySourcesService.findContent`, `LatinLibraryCommand.storePage` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:53` |
| `LatinLibraryCommand.fetchListingPage` | 3 | `LatinLibraryCommand.fetchPage`, `LatinLibraryCrawlService.getRelativePath`, `LatinLibraryCommand.storePage` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:135` |
| `ManualService.buildDeclinedLexeme` | 3 | `ManualService.buildLexeme`, `ManualService.map(…)`, `FormsBuilderService.buildFormsForPartOfSpeech` | `projects/lexico/lexico-cli/src/modules/manual/manual.service.ts:60` |
| `ManualService.buildPraenomenLexeme` | 3 | `ManualService.buildLexeme`, `ManualService.resolvePraenomenGender`, `ManualService.map(…)` | `projects/lexico/lexico-cli/src/modules/manual/manual.service.ts:101` |
| `ManualService.ingestRomanNumerals` | 3 | `NumeralsService.toRoman`, `ManualService.createManual`, `ManualService.buildLexeme` | `projects/lexico/lexico-cli/src/modules/manual/manual.service.ts:143` |
| `ManualService.createManual` | 3 | `ManualService.deleteManual`, `WordsService.ingestLexemeWords`, `ManualService.linkFormWords` | `projects/lexico/lexico-cli/src/modules/manual/manual.service.ts:200` |
| `PartOfSpeechFormsService.collectTableIdentifiers` | 3 | `PartOfSpeechFormsService.scanTableAxis(…)`, `PartOfSpeechFormsService.scanTableAxis`, `PartOfSpeechFormsService.scanTableAxis(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:37` |
| `PartOfSpeechFormsService.parseGenericForms` | 3 | `PartOfSpeechFormsService.parseFormTable`, `PartOfSpeechFormsService.processGenericFormCell`, `PartOfSpeechFormsService.sortIdentifiers` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:417` |
| `PartOfSpeechFormsService.parseVerbForms` | 3 | `PartOfSpeechFormsService.parseFormTable`, `PartOfSpeechFormsService.processVerbFormRow`, `PartOfSpeechFormsService.sortIdentifiers` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:450` |
| `LexemesService.parseLexemes` | 3 | `LexemesService.each(…)`, `LexemesService.normalize`, `LexemesService.parseLexemeFromElement` | `projects/lexico/lexico-cli/src/modules/lexemes/lexemes.service.ts:332` |
| `LexemesService.saveParsedLexeme` | 3 | `LexemesService.upsertLexeme`, `LexemesService.fetchSavedLexeme`, `LexemesService.saveLexemeRelations` | `projects/lexico/lexico-cli/src/modules/lexemes/lexemes.service.ts:372` |
| `WiktionaryPagesService.findWords` | 3 | `WiktionaryPagesService.selectRange`, `WiktionaryPagesService.whereWord`, `WiktionaryPagesService.map(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary-pages/wiktionary-pages.service.ts:79` |
| `DictionaryCommand.processTranslationReferences` | 3 | `TranslationsService.findTranslationsWithReferences`, `DictionaryCommand.map(…)`, `DictionaryCommand.ingestTranslationReference` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:224` |
| `DictionaryCommand.processWord` | 3 | `DictionaryCommand.ingestLexeme`, `IngestionRunService.isDatabaseFailure`, `DictionaryCommand.logFailure` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:242` |
| `DictionaryCommand.resolveEnd` | 3 | `IngestionOptionsService.getOptionText`, `IngestionOptionsService.selectChoice`, `DictionaryCommand.getWordChoices` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:261` |
| `DictionaryCommand.resolveStart` | 3 | `IngestionOptionsService.getOptionText`, `IngestionOptionsService.selectChoice`, `DictionaryCommand.getWordChoices` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:279` |
| `DictionaryCommand.ingestAll` | 3 | `WiktionaryPagesService.countWords`, `WiktionaryPagesService.findWords`, `DictionaryCommand.processWord` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:296` |
| `LiteratureAttributesService.removeReplacedTexts` | 3 | `LiteratureAttributesService.some(…)`, `LiteratureAttributesService.Raw(…)`, `LiteratureAttributesService.map(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-attributes/literature-attributes.service.ts:102` |
| `LiteratureLibraryScanService.qualifyDuplicateSlugs` | 3 | `LiteratureLibraryScanService.groupBy(…)`, `LiteratureLibraryScanService.mapValues(…)`, `LiteratureLibraryScanService.map(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-text-ingestion/literature-library-scan.service.ts:32` |
| `LiteratureLibraryScanService.scanLibrary` | 3 | `LibraryTextsService.listKeys`, `LiteratureLibraryScanService.qualifyDuplicateSlugs`, `LiteratureLibraryScanService.map(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-text-ingestion/literature-library-scan.service.ts:55` |
| `LiteratureService.ingestAuthorGroup` | 3 | `LiteratureAttributesService.removeReplacedTexts`, `LiteratureService.ensureParentTexts`, `LiteratureService.ingestTextChunks` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:152` |
| `LiteratureCommand.getAuthorChoices` | 3 | `LiteratureCommand.filter(…)`, `LiteratureCommand.map(…)`, `LiteratureCommand.map(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:89` |
| `LiteratureCommand.ingestSelectedTexts` | 3 | `LiteratureService.ingestAllAuthors`, `LiteratureAuthorEraService.dateAuthors`, `LexemeFrequencyService.refresh` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:188` |
| `WiktionaryCommand.ingestCategory` | 3 | `WiktionaryCommand.fetchCategoryPage`, `WiktionaryCommand.ingestListedWords`, `WiktionaryCommand.handleCategoryError` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:135` |
| `LexicoIngestionCommand.run` | 3 | `LexicoIngestionCommand.runStages`, `LexicoIngestionCommand.buildStages`, `LexicoIngestionCommand.assertNoFailures` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/lexico-ingestion.command.ts:246` |
| `EmbeddingsService.findStale` | 3 | `EmbeddingsService.readLemmas`, `EmbeddingsService.hashOf`, `EmbeddingsService.textOf` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/embeddings/embeddings.service.ts:107` |
| `EmbeddingsService.embed` | 3 | `EmbeddingsService.removeOrphans`, `EmbeddingsService.findStale`, `EmbeddingsService.embedWithinQuota` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/embeddings/embeddings.service.ts:194` |
| `IngestionRunService.isDatabaseFailure` | 2 | `IngestionRunService.isQueryFailure`, `IngestionRunService.readProperty` | `projects/lexico/lexico-cli/src/modules/ingestion-run/ingestion-run.service.ts:87` |
| `IngestionRunService.selectRange` | 2 | `IngestionRunService.toSorted(…)`, `IngestionRunService.filter(…)` | `projects/lexico/lexico-cli/src/modules/ingestion-run/ingestion-run.service.ts:106` |
| `WordsService.map(…)` | 2 | `WordsService.escapeCapitals`, `WordsService.normalize` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/words/words.service.ts:134` |
| `LibraryTextsService.orderTexts` | 2 | `LibraryTextsService.selectRange(…)`, `IngestionRunService.selectRange` | `projects/lexico/lexico-cli/src/modules/library/modules/library-texts/library-texts.service.ts:87` |
| `LibraryTextsService.remove` | 2 | `LibraryTextsService.groupBy(…)`, `LibraryTextsService.map(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/library-texts/library-texts.service.ts:100` |
| `LibraryTextsService.map(…)` | 2 | `LibraryTextsService.splitText`, `StoredTextService.stripNulCharacters` | `projects/lexico/lexico-cli/src/modules/library/modules/library-texts/library-texts.service.ts:124` |
| `LibraryCommand.getProviderChoices` | 2 | `LibraryCommand.map(…)`, `LibraryCommand.map(…)` | `projects/lexico/lexico-cli/src/modules/library/library.command.ts:85` |
| `LibraryCommand.selectMissing` | 2 | `IngestionOptionsService.isInteractiveTerminal`, `IngestionOptionsService.selectChoice` | `projects/lexico/lexico-cli/src/modules/library/library.command.ts:196` |
| `TeiSourcesService.fetchFile` | 2 | `TeiSourcesService.buildFileUrl`, `IngestionRunService.describeError` | `projects/lexico/lexico-cli/src/modules/library/modules/tei-sources/tei-sources.service.ts:65` |
| `TeiSourcesService.fetchTextPaths` | 2 | `TeiSourcesService.map(…)`, `TeiSourcesService.filter(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/tei-sources/tei-sources.service.ts:94` |
| `TeiSourcesService.tryFile` | 2 | `TeiSourcesService.loadFile`, `IngestionRunService.isDatabaseFailure` | `projects/lexico/lexico-cli/src/modules/library/modules/tei-sources/tei-sources.service.ts:228` |
| `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.readTexts` | 2 | `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.extractParagraphs`, `LibraryService.hasValidTextContent` | `projects/lexico/lexico-cli/src/modules/library/modules/corpus-scriptorum-ecclesiasticorum-latinorum/corpus-scriptorum-ecclesiasticorum-latinorum-library.service.ts:63` |
| `EpigraphikDatenbankClaussSlabyLibraryService.readSourceChunkFiles` | 2 | `LibrarySourcesService.listPaths`, `EpigraphikDatenbankClaussSlabyLibraryService.filter(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/epigraphik-datenbank-clauss-slaby/epigraphik-datenbank-clauss-slaby-library.service.ts:239` |
| `EpigraphikDatenbankClaussSlabyLibraryService.reportAttributeCoverage` | 2 | `EpigraphikDatenbankClaussSlabyLibraryService.map(…)`, `EpigraphikDatenbankClaussSlabyLibraryService.filter(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/epigraphik-datenbank-clauss-slaby/epigraphik-datenbank-clauss-slaby-library.service.ts:255` |
| `LatinLibraryBuilderService.buildCategoryAuthor` | 2 | `LatinLibraryBuilderService.some(…)`, `LatinLibraryBuilderService.makeAuthor` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:156` |
| `LatinLibraryBuilderService.buildTextEntityForLink` | 2 | `LibraryService.toBoundedTitle`, `LibraryService.toBoundedSlug` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:206` |
| `LatinLibraryBuilderService.getTextSlug` | 2 | `LatinLibraryBuilderService.getMetadataString`, `LibraryService.toBoundedSlug` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:332` |
| `LatinLibraryProviderService.addTextToBook` | 2 | `LibraryService.toBoundedTitle`, `LibraryService.toBoundedSlug` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-provider.service.ts:61` |
| `LatinLibraryProviderService.expandCategoryAuthors` | 2 | `LatinLibraryProviderService.getMetadataString`, `LatinLibraryProviderService.listCategoryAuthors` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-provider.service.ts:133` |
| `LatinLibraryProviderService.writeAuthorTexts` | 2 | `LatinLibraryProviderService.flatMap(…)`, `LatinLibraryProviderService.processWork` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-provider.service.ts:344` |
| `PerseusLibraryTextExtractionService.collectParagraphsFromElements` | 2 | `PerseusLibraryTextExtractionService.filter(…)`, `PerseusLibraryTextExtractionService.map(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/modules/perseus-library-text-extraction/perseus-library-text-extraction.service.ts:30` |
| `PerseusLibraryTextExtractionService.each(…)` | 2 | `PerseusLibraryTextExtractionService.getTextPartDescriptor`, `PerseusLibraryTextExtractionService.extractTextNodes` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/modules/perseus-library-text-extraction/perseus-library-text-extraction.service.ts:52` |
| `PerseusLibraryTextExtractionService.extractTextNodes` | 2 | `PerseusLibraryTextExtractionService.processTextPartChildren`, `PerseusLibraryTextExtractionService.processLeafTextPart` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/modules/perseus-library-text-extraction/perseus-library-text-extraction.service.ts:202` |
| `EpigraphikDatenbankClaussSlabyCommand.run` | 2 | `EpigraphikDatenbankClaussSlabyCommand.downloadChunk`, `IngestionRunService.assertAnyStored` | `projects/lexico/lexico-cli/src/modules/library/modules/epigraphik-datenbank-clauss-slaby/epigraphik-datenbank-clauss-slaby.command.ts:146` |
| `LatinLibraryCommand.crawlAuthor` | 2 | `LatinLibraryCommand.enqueue`, `LatinLibraryCommand.map(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:77` |
| `LatinLibraryCommand.fetchAndStorePage` | 2 | `LatinLibraryCrawlService.getRelativePath`, `LatinLibraryCommand.attemptPage` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:109` |
| `LatinLibraryCommand.processCategoryHref` | 2 | `LatinLibraryCommand.fetchListingPage`, `LatinLibraryCommand.each(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:269` |
| `LatinLibraryCommand.processLink` | 2 | `LatinLibraryCrawlService.shouldSkipLink`, `LatinLibraryCrawlService.isSkipPath` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:300` |
| `LatinLibraryCommand.storePage` | 2 | `LibrarySourcesService.save`, `LatinLibraryCommand.anonymous` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:351` |
| `FormsBuilderService.buildForms` | 2 | `FormsBuilderService.map(…)`, `FormsBuilderService.readPlacedWords` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/modules/forms-builder/forms-builder.service.ts:38` |
| `FormsBuilderService.readPlacedWords` | 2 | `FormsBuilderService.flatMap(…)`, `FormsBuilderService.filter(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/modules/forms-builder/forms-builder.service.ts:53` |
| `FormsBuilderService.flatMap(…)` | 2 | `FormsBuilderService.map(…)`, `FormsBuilderService.readPlacedWords` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/modules/forms-builder/forms-builder.service.ts:70` |
| `FormsBuilderService.buildFormsForPartOfSpeech` | 2 | `FormsBuilderService.buildForms`, `FormsBuilderService.flatMap(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/modules/forms-builder/forms-builder.service.ts:83` |
| `ManualService.buildLexeme` | 2 | `ManualService.map(…)`, `ManualService.map(…)` | `projects/lexico/lexico-cli/src/modules/manual/manual.service.ts:83` |
| `ManualService.ingestPraenomenAbbreviations` | 2 | `ManualService.createManual`, `ManualService.buildPraenomenLexeme` | `projects/lexico/lexico-cli/src/modules/manual/manual.service.ts:128` |
| `ManualService.linkFormWords` | 2 | `FormsTransientWordsService.getTransientWords`, `WordsService.upsertWordsAndJunctions` | `projects/lexico/lexico-cli/src/modules/manual/manual.service.ts:170` |
| `EtymologyService.parse` | 2 | `EtymologyService.filter(…)`, `Translation.constructor` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/etymology/etymology.service.ts:31` |
| `FormsService.findIndex(…)` | 2 | `FormsService.filter(…)`, `FormsService.every(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/forms.service.ts:85` |
| `PartOfSpeechFormsService.processGenericFormCell` | 2 | `PartOfSpeechFormsService.map(…)`, `PartOfSpeechFormsService.findGenericIdentifiers` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:231` |
| `PartOfSpeechFormsService.processVerbFormRow` | 2 | `PartOfSpeechFormsService.findVerbIdentifiers`, `PartOfSpeechFormsService.parseVerbWordCell` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:265` |
| `PartOfSpeechFormsService.resolveVerbSumEntry` | 2 | `PartOfSpeechFormsService.lookupSumEsseFuiEntry`, `PartOfSpeechFormsService.map(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:291` |
| `PartOfSpeechFormsService.findEntryElements` | 2 | `PartOfSpeechFormsService.findIndex(…)`, `PartOfSpeechFormsService.findIndex(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:401` |
| `PartOfSpeechService.ingestAdjectiveInflection` | 2 | `PartOfSpeechService.readDeclension`, `PartOfSpeechService.buildAdjectiveInflection` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:177` |
| `PartOfSpeechService.ingestNounInflection` | 2 | `PartOfSpeechService.readDeclension`, `PartOfSpeechService.buildNounInflection` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:215` |
| `PartOfSpeechService.readDeclension` | 2 | `PartOfSpeechService.filter(…)`, `PartOfSpeechFormsService.findEntryElements` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:317` |
| `PrincipalPartsService.parsePrincipalParts` | 2 | `PrincipalPartsService.map(…)`, `PrincipalPartsService.classifyPrincipalPart` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/principal-parts/principal-parts.service.ts:88` |
| `PronunciationEcclesiasticalService.classifyEcclesiasticalI` | 2 | `PronunciationEcclesiasticalService.isEcclesiasticalVocalI`, `PronunciationPhonemesService.getStringPhoneme` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-ecclesiastical/pronunciation-ecclesiastical.service.ts:51` |
| `PronunciationEcclesiasticalService.isEcclesiasticalVocalI` | 2 | `PronunciationEcclesiasticalService.isInitialVocalI`, `PronunciationEcclesiasticalService.isInterVocalicI` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-ecclesiastical/pronunciation-ecclesiastical.service.ts:127` |
| `PronunciationClassifierService.applyWiktionaryPronunciations` | 2 | `PronunciationClassifierService.filter(…)`, `PronunciationClassifierService.updateVariantPronunciation` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-classifier/pronunciation-classifier.service.ts:89` |
| `PronunciationService.getEcclesiasticalPronunciations` | 2 | `PronunciationService.buildPronunciations`, `PronunciationService.getEcclesiasticalPhonemes` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/pronunciation.service.ts:151` |
| `DictionaryCommand.getDisambiguatorOffset` | 2 | `DictionaryCommand.normalize`, `WiktionaryPagesService.hasPage` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:92` |
| `DictionaryCommand.getWordChoices` | 2 | `WiktionaryPagesService.findWords`, `DictionaryCommand.map(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:100` |
| `DictionaryCommand.transaction(…)` | 2 | `LexemesService.saveParsedLexeme`, `DictionaryCommand.processTranslationReferences` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:370` |
| `LiteratureAttributesService.countTokens` | 2 | `LiteratureAttributesService.filter(…)`, `LiteratureAttributesService.filter(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-attributes/literature-attributes.service.ts:40` |
| `LiteratureLineParsingService.parseLabelFromStrongNode` | 2 | `LiteratureLineParsingService.parseStandardLabel`, `LiteratureLineParsingService.parseNonStandardLabel` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-line-parsing/literature-line-parsing.service.ts:36` |
| `LiteratureWordLinkingService.buildIndex` | 2 | `LiteratureWordNormalizationService.fold`, `LiteratureWordNormalizationService.foldDiphthongs` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-word-linking/literature-word-linking.service.ts:50` |
| `LiteratureWordLinkingService.resolveDiphthongs` | 2 | `LiteratureWordNormalizationService.foldDiphthongs`, `LiteratureWordLinkingService.pickClosest` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-word-linking/literature-word-linking.service.ts:136` |
| `LiteratureService.transaction(…)` | 2 | `LiteratureService.saveTextToDatabase`, `LiteratureService.ingestLines` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:250` |
| `LiteratureService.parseFrontmatter` | 2 | `LiteratureService.find(…)`, `LiteratureAttributesService.isRecord` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:298` |
| `LiteratureService.saveTextToDatabase` | 2 | `LiteratureAttributesService.parseText`, `LiteratureAttributesService.isRecord` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:311` |
| `LiteratureAuthorEraService.earliestYear` | 2 | `LiteratureAuthorEraService.filter(…)`, `LiteratureAuthorEraService.map(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-author-era/literature-author-era.service.ts:65` |
| `LiteratureAuthorEraService.lookupAuthor` | 2 | `LiteratureAuthorEraService.findCatalogueIdentifier`, `LiteratureAuthorEraService.queryWikidata` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-author-era/literature-author-era.service.ts:110` |
| `LiteratureAuthorEraService.queryWikidata` | 2 | `LiteratureAuthorEraService.fetchWikidata`, `LiteratureAuthorEraService.pickWikidataYears` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-author-era/literature-author-era.service.ts:158` |
| `LiteratureAuthorEraService.dateAuthors` | 2 | `LiteratureAuthorEraService.resolveYears`, `LiteratureAuthorEraService.deriveEra` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-author-era/literature-author-era.service.ts:194` |
| `LiteratureAuthorEraService.deriveEra` | 2 | `LiteratureAuthorEraService.filter(…)`, `LiteratureAuthorEraService.findLast(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-author-era/literature-author-era.service.ts:215` |
| `LiteratureCommand.getProviderChoices` | 2 | `LiteratureCommand.map(…)`, `LiteratureCommand.map(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:105` |
| `LiteratureCommand.relink` | 2 | `LiteratureWordLinkingService.relinkTokens`, `LexemeFrequencyService.refresh` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:197` |
| `LiteratureCommand.run` | 2 | `LiteratureCommand.relink`, `LiteratureCommand.ingest` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:347` |
| `WiktionaryCommand.ingestListedWords` | 2 | `WiktionaryCommand.isPastEnd`, `WiktionaryCommand.processWiktionaryCategoryLink` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:170` |
| `WiktionaryCommand.ingestWord` | 2 | `WiktionaryCommand.tryParseLatinSection`, `WiktionaryCommand.saveWiktionaryPage` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:189` |
| `WiktionaryCommand.parseLatinSection` | 2 | `WiktionaryCommand.fetchWithRetry`, `StoredTextService.stripNulCharacters` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:244` |
| `WiktionaryCommand.planRanges` | 2 | `WiktionaryCommand.filter(…)`, `WiktionaryCommand.map(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:288` |
| `WiktionaryCommand.processWiktionaryCategoryLink` | 2 | `WiktionaryCommand.ingestWord`, `WiktionaryCommand.anonymous` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:310` |
| `WiktionaryCommand.tryParseLatinSection` | 2 | `WiktionaryCommand.parseLatinSection`, `IngestionRunService.describeError` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:344` |
| `LexicoIngestionCommand.runStages` | 2 | `LexicoIngestionCommand.filter(…)`, `IngestionRunService.describeError` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/lexico-ingestion.command.ts:158` |
| `EmbeddingsCommand.run` | 2 | `EmbeddingsCommand.require`, `EmbeddingsService.embed` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/embeddings/embeddings.command.ts:50` |
| `IngestionRunService.describeError` | 1 | `IngestionRunService.isAggregate` | `projects/lexico/lexico-cli/src/modules/ingestion-run/ingestion-run.service.ts:68` |
| `IngestionRunService.filter(…)` | 1 | `IngestionRunService.comparePositions` | `projects/lexico/lexico-cli/src/modules/ingestion-run/ingestion-run.service.ts:112` |
| `IngestionRunService.toSorted(…)` | 1 | `IngestionRunService.comparePositions` | `projects/lexico/lexico-cli/src/modules/ingestion-run/ingestion-run.service.ts:120` |
| `WordsService.escapeCapitals` | 1 | `WordsService.replaceAll(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/words/words.service.ts:63` |
| `WordsService.getLexemeWords` | 1 | `WordsService.forEach(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/words/words.service.ts:115` |
| `IngestionOptionsService.requireChoice` | 1 | `IngestionOptionsService.some(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/ingestion-options/ingestion-options.service.ts:51` |
| `IngestionOptionsService.requireTerminal` | 1 | `IngestionOptionsService.isInteractiveTerminal` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/ingestion-options/ingestion-options.service.ts:65` |
| `IngestionOptionsService.selectChoice` | 1 | `IngestionOptionsService.isInteractiveTerminal` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/ingestion-options/ingestion-options.service.ts:75` |
| `LibraryTextsService.map(…)` | 1 | `StoredTextService.stripNulCharacters` | `projects/lexico/lexico-cli/src/modules/library/modules/library-texts/library-texts.service.ts:68` |
| `LibraryTextsService.filter(…)` | 1 | `LibraryTextsService.isKept` | `projects/lexico/lexico-cli/src/modules/library/modules/library-texts/library-texts.service.ts:74` |
| `LibraryTextsService.isKept` | 1 | `LibraryTextsService.some(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/library-texts/library-texts.service.ts:79` |
| `LibraryTextsService.groupBy(…)` | 1 | `LibraryTextsService.splitText` | `projects/lexico/lexico-cli/src/modules/library/modules/library-texts/library-texts.service.ts:101` |
| `LibraryTextsService.map(…)` | 1 | `LibraryTextsService.splitText` | `projects/lexico/lexico-cli/src/modules/library/modules/library-texts/library-texts.service.ts:105` |
| `LibraryTextsService.save` | 1 | `LibraryTextsService.map(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/library-texts/library-texts.service.ts:118` |
| `LibraryTextsService.toStoredKeys` | 1 | `LibraryTextsService.map(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/library-texts/library-texts.service.ts:145` |
| `LibraryTextsService.map(…)` | 1 | `StoredTextService.stripNulCharacters` | `projects/lexico/lexico-cli/src/modules/library/modules/library-texts/library-texts.service.ts:151` |
| `LibraryCommand.buildIngestParameters` | 1 | `LibraryCommand.filter(…)` | `projects/lexico/lexico-cli/src/modules/library/library.command.ts:54` |
| `LibraryCommand.selectMissing(…)` | 1 | `LibraryCommand.getAuthorChoices` | `projects/lexico/lexico-cli/src/modules/library/library.command.ts:130` |
| `LibraryCommand.selectMissing(…)` | 1 | `LibraryCommand.getTextChoices` | `projects/lexico/lexico-cli/src/modules/library/library.command.ts:135` |
| `LibraryCommand.filter(…)` | 1 | `LibraryTextsService.coversSource` | `projects/lexico/lexico-cli/src/modules/library/library.command.ts:235` |
| `LibraryCommand.run` | 1 | `LibraryCommand.loadSources` | `projects/lexico/lexico-cli/src/modules/library/library.command.ts:325` |
| `LibrarySourcesService.listPaths` | 1 | `LibrarySourcesService.map(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/library-sources/library-sources.service.ts:41` |
| `LibrarySourcesService.readContent` | 1 | `LibrarySourcesService.findContent` | `projects/lexico/lexico-cli/src/modules/library/modules/library-sources/library-sources.service.ts:56` |
| `LibrarySourcesService.save` | 1 | `StoredTextService.stripNulCharacters` | `projects/lexico/lexico-cli/src/modules/library/modules/library-sources/library-sources.service.ts:65` |
| `TeiSourcesService.readFile` | 1 | `LibrarySourcesService.readContent` | `projects/lexico/lexico-cli/src/modules/library/modules/tei-sources/tei-sources.service.ts:153` |
| `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.extractParagraphs` | 1 | `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.each(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/corpus-scriptorum-ecclesiasticorum-latinorum/corpus-scriptorum-ecclesiasticorum-latinorum-library.service.ts:33` |
| `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.each(…)` | 1 | `LibraryService.formatLineNumber` | `projects/lexico/lexico-cli/src/modules/library/modules/corpus-scriptorum-ecclesiasticorum-latinorum/corpus-scriptorum-ecclesiasticorum-latinorum-library.service.ts:37` |
| `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.ingest` | 1 | `TeiSourcesService.load` | `projects/lexico/lexico-cli/src/modules/library/modules/corpus-scriptorum-ecclesiasticorum-latinorum/corpus-scriptorum-ecclesiasticorum-latinorum-library.service.ts:72` |
| `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.readTexts` | 1 | `CorpusScriptorumEcclesiasticorumLatinorumLibraryService.readTexts` | `projects/lexico/lexico-cli/src/modules/library/modules/corpus-scriptorum-ecclesiasticorum-latinorum/corpus-scriptorum-ecclesiasticorum-latinorum-library.service.ts:83` |
| `EpigraphikDatenbankClaussSlabyLibraryService.parse(…)` | 1 | `StoredTextService.stripNulCharacters` | `projects/lexico/lexico-cli/src/modules/library/modules/epigraphik-datenbank-clauss-slaby/epigraphik-datenbank-clauss-slaby-library.service.ts:185` |
| `EpigraphikDatenbankClaussSlabyLibraryService.processSourceChunkStage` | 1 | `EpigraphikDatenbankClaussSlabyLibraryService.processSourceChunkFile` | `projects/lexico/lexico-cli/src/modules/library/modules/epigraphik-datenbank-clauss-slaby/epigraphik-datenbank-clauss-slaby-library.service.ts:222` |
| `LatinLibraryBuilderService.extractAuthorDates` | 1 | `LatinLibraryBuilderService.computeYear` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:44` |
| `LatinLibraryBuilderService.parseParagraphHtml` | 1 | `LatinLibraryBuilderService.each(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:130` |
| `LatinLibraryBuilderService.buildRootAuthors` | 1 | `LatinLibraryBuilderService.each(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:181` |
| `LatinLibraryBuilderService.each(…)` | 1 | `LatinLibraryBuilderService.makeAuthor` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:187` |
| `LatinLibraryBuilderService.buildWorkFrontmatter` | 1 | `LatinLibraryBuilderService.getMetadataString` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:228` |
| `LatinLibraryBuilderService.buildWorkMarkdownContent` | 1 | `LatinLibraryBuilderService.buildWorkFrontmatter` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:257` |
| `LatinLibraryBuilderService.extractAuthorPageMetadata` | 1 | `LatinLibraryBuilderService.extractAuthorDates` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:282` |
| `LatinLibraryBuilderService.isSkippedHref` | 1 | `LatinLibraryBuilderService.some(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:354` |
| `LatinLibraryBuilderService.parseWorkParagraphs` | 1 | `LatinLibraryBuilderService.each(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:398` |
| `LatinLibraryBuilderService.each(…)` | 1 | `LatinLibraryBuilderService.extractLinesFromParagraph` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-builder.service.ts:405` |
| `LatinLibraryProviderService.addFallbackText` | 1 | `LatinLibraryProviderService.getMetadataString` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-provider.service.ts:49` |
| `LatinLibraryProviderService.cleanupAuthorMetadata` | 1 | `LatinLibraryProviderService.forEach(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-provider.service.ts:88` |
| `LatinLibraryProviderService.map(…)` | 1 | `LatinLibraryBuilderService.buildCategoryAuthor` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-provider.service.ts:185` |
| `LatinLibraryProviderService.readStoredPage` | 1 | `LibrarySourcesService.findContent` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-provider.service.ts:315` |
| `LatinLibraryProviderService.toKey` | 1 | `LatinLibraryBuilderService.getTextSlug` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-provider.service.ts:336` |
| `LatinLibraryProviderService.sort(…)` | 1 | `LatinLibraryProviderService.getMetadataString` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-provider.service.ts:430` |
| `LatinLibraryProviderService.forEach(…)` | 1 | `LatinLibraryProviderService.cleanupAuthorMetadata` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library-provider.service.ts:449` |
| `OpenGreekAndLatinService.ingest` | 1 | `OpenGreekAndLatinService.isChosen` | `projects/lexico/lexico-cli/src/modules/library/modules/open-greek-and-latin/open-greek-and-latin.service.ts:41` |
| `PerseusLibraryTextExtractionService.map(…)` | 1 | `PerseusLibraryTextExtractionService.readText` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/modules/perseus-library-text-extraction/perseus-library-text-extraction.service.ts:36` |
| `PerseusLibraryTextExtractionService.extractChildTextParts` | 1 | `PerseusLibraryTextExtractionService.each(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/modules/perseus-library-text-extraction/perseus-library-text-extraction.service.ts:43` |
| `PerseusLibraryTextExtractionService.getTextPartDescriptor` | 1 | `PerseusLibraryTextExtractionService.shouldSkipTextPart` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/modules/perseus-library-text-extraction/perseus-library-text-extraction.service.ts:72` |
| `PerseusLibraryTextExtractionService.pushText` | 1 | `LibraryService.hasValidTextContent` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/modules/perseus-library-text-extraction/perseus-library-text-extraction.service.ts:143` |
| `PerseusLibraryTextExtractionService.readText` | 1 | `LibraryService.formatLineNumber` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/modules/perseus-library-text-extraction/perseus-library-text-extraction.service.ts:167` |
| `PerseusLibraryTextExtractionService.shouldSkipTextPart` | 1 | `PerseusLibraryTextExtractionService.some(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/modules/perseus-library-text-extraction/perseus-library-text-extraction.service.ts:180` |
| `PerseusLibraryService.splitTexts` | 1 | `PerseusLibraryTextExtractionService.extractTextNodes` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library.service.ts:41` |
| `PerseusLibraryService.ingest` | 1 | `TeiSourcesService.load` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library.service.ts:57` |
| `PerseusLibraryService.readAttributes` | 1 | `PerseusLibraryService.readWorkIdentifier` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library.service.ts:65` |
| `PerseusLibraryService.readTexts` | 1 | `PerseusLibraryService.splitTexts` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus-library.service.ts:68` |
| `CorpusScriptorumEcclesiasticorumLatinorumCommand.run` | 1 | `TeiSourcesService.download` | `projects/lexico/lexico-cli/src/modules/library/modules/corpus-scriptorum-ecclesiasticorum-latinorum/corpus-scriptorum-ecclesiasticorum-latinorum.command.ts:62` |
| `LatinLibraryCrawlService.isIgnoredLinkFileName` | 1 | `LatinLibraryCrawlService.some(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/modules/latin-library-crawl/latin-library-crawl.service.ts:22` |
| `LatinLibraryCrawlService.isInvalidExtension` | 1 | `LatinLibraryCrawlService.some(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/modules/latin-library-crawl/latin-library-crawl.service.ts:47` |
| `LatinLibraryCrawlService.isSkipPath` | 1 | `LatinLibraryCrawlService.some(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/modules/latin-library-crawl/latin-library-crawl.service.ts:95` |
| `LatinLibraryCommand.map(…)` | 1 | `LatinLibraryCommand.processQueueUrl` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:100` |
| `LatinLibraryCommand.fetchPage` | 1 | `IngestionRunService.describeError` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:156` |
| `LatinLibraryCommand.getAuthorUrls` | 1 | `LatinLibraryCommand.each(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:180` |
| `LatinLibraryCommand.getFinalAuthorUrls` | 1 | `LatinLibraryCommand.processCategoryHref` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:202` |
| `LatinLibraryCommand.map(…)` | 1 | `LatinLibraryCrawlService.getRelativePath` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:237` |
| `LatinLibraryCommand.parseHtmlForLinks` | 1 | `LatinLibraryCommand.each(…)` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:251` |
| `LatinLibraryCommand.each(…)` | 1 | `LatinLibraryCommand.processLink` | `projects/lexico/lexico-cli/src/modules/library/modules/latin-library/latin-library.command.ts:258` |
| `PerseusCommand.run` | 1 | `TeiSourcesService.download` | `projects/lexico/lexico-cli/src/modules/library/modules/perseus/perseus.command.ts:60` |
| `FormsBuilderService.map(…)` | 1 | `FormsTransientWordsService.setTransientWords` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/modules/forms-builder/forms-builder.service.ts:44` |
| `FormsBuilderService.flatMap(…)` | 1 | `FormsBuilderService.buildForms` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/modules/forms-builder/forms-builder.service.ts:109` |
| `NumeralsService.toRoman` | 1 | `NumeralsService.convertDigit` | `projects/lexico/lexico-cli/src/modules/numerals/numerals.service.ts:44` |
| `ManualService.map(…)` | 1 | `Translation.constructor` | `projects/lexico/lexico-cli/src/modules/manual/manual.service.ts:95` |
| `FormsService.preserveMatchingExistingFormIdentity` | 1 | `FormsService.findIndex(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/forms.service.ts:80` |
| `FormsService.map(…)` | 1 | `FormsTransientWordsService.getTransientWords` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/forms.service.ts:144` |
| `matchAny` | 1 | `filter(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.constants.ts:14` |
| `PartOfSpeechFormsService.filter(…)` | 1 | `PartOfSpeechFormsService.some(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:66` |
| `PartOfSpeechFormsService.some(…)` | 1 | `PartOfSpeechFormsService.namesGender` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:67` |
| `PartOfSpeechFormsService.find(…)` | 1 | `PartOfSpeechFormsService.isNumber` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:78` |
| `PartOfSpeechFormsService.find(…)` | 1 | `PartOfSpeechFormsService.isCase` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:79` |
| `PartOfSpeechFormsService.filter(…)` | 1 | `PartOfSpeechFormsService.is(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:183` |
| `PartOfSpeechFormsService.map(…)` | 1 | `PartOfSpeechFormsService.map(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:197` |
| `PartOfSpeechFormsService.map(…)` | 1 | `PartOfSpeechFormsService.map(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:201` |
| `PartOfSpeechFormsService.parseVerbWordCell` | 1 | `PartOfSpeechFormsService.resolveVerbSumEntry` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:215` |
| `PartOfSpeechFormsService.scanTableAxis` | 1 | `PartOfSpeechFormsService.isGenericFormCell` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:339` |
| `PartOfSpeechFormsService.scanVerbHeader` | 1 | `PartOfSpeechFormsService.isVerbFormCell` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:357` |
| `PartOfSpeechFormsService.sortIdentifiers` | 1 | `PartOfSpeechFormsService.isRecord` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech-forms.service.ts:376` |
| `PartOfSpeechService.matchValue` | 1 | `PartOfSpeechService.find(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:127` |
| `PartOfSpeechService.buildAdjectiveInflection` | 1 | `PartOfSpeechService.matchValue` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:137` |
| `PartOfSpeechService.buildNounInflection` | 1 | `PartOfSpeechService.matchValue` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:155` |
| `PartOfSpeechService.ingestAdverbForms` | 1 | `PartOfSpeechService.getTextOrEmpty` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:192` |
| `PartOfSpeechService.ingestPrepositionInflection` | 1 | `PartOfSpeechService.matchValue` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:240` |
| `PartOfSpeechService.ingestPronounInflection` | 1 | `PartOfSpeechService.buildAdjectiveInflection` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:264` |
| `PartOfSpeechService.ingestVerbInflection` | 1 | `PartOfSpeechService.matchValue` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:289` |
| `PartOfSpeechService.getPartOfSpeech` | 1 | `PartOfSpeechService.isPartOfSpeech` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:357` |
| `PartOfSpeechService.adjective` | 1 | `PartOfSpeechService.ingestAdjectiveInflection` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:381` |
| `PartOfSpeechService.adverb` | 1 | `PartOfSpeechService.ingestAdverbInflection` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:382` |
| `PartOfSpeechService.noun` | 1 | `PartOfSpeechService.ingestNounInflection` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:383` |
| `PartOfSpeechService.preposition` | 1 | `PartOfSpeechService.ingestPrepositionInflection` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:384` |
| `PartOfSpeechService.pronoun` | 1 | `PartOfSpeechService.ingestPronounInflection` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:385` |
| `PartOfSpeechService.verb` | 1 | `PartOfSpeechService.ingestVerbInflection` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:387` |
| `PartOfSpeechService.adverb` | 1 | `PartOfSpeechService.ingestAdverbForms` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:405` |
| `PartOfSpeechService.generic` | 1 | `PartOfSpeechFormsService.parseGenericForms` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:406` |
| `PartOfSpeechService.verb` | 1 | `PartOfSpeechFormsService.parseVerbForms` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.service.ts:408` |
| `PrincipalPartsService.ingestLexemePrincipalParts` | 1 | `PrincipalPartsService.find(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/principal-parts/principal-parts.service.ts:66` |
| `PronunciationEcclesiasticalService.classifySibilant` | 1 | `PronunciationEcclesiasticalService.isBetweenVowels` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-ecclesiastical/pronunciation-ecclesiastical.service.ts:92` |
| `PronunciationEcclesiasticalService.lookupMultiCharacterPhoneme` | 1 | `PronunciationPhonemesService.getStringPhoneme` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-ecclesiastical/pronunciation-ecclesiastical.service.ts:170` |
| `PronunciationClassifierService.updateVariantPronunciation` | 1 | `PronunciationClassifierService.parsePhonics` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-classifier/pronunciation-classifier.service.ts:65` |
| `PronunciationClassifierService.processClassicalCharacter` | 1 | `PronunciationClassicalService.processClassicalCharacter` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-classifier/pronunciation-classifier.service.ts:121` |
| `PronunciationClassifierService.processEcclesiasticalCharacter` | 1 | `PronunciationEcclesiasticalService.processEcclesiasticalCharacter` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/modules/pronunciation-classifier/pronunciation-classifier.service.ts:132` |
| `PronunciationService.buildPronunciations` | 1 | `PronunciationService.build` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/pronunciation.service.ts:60` |
| `PronunciationService.getClassicalPhonemes` | 1 | `PronunciationClassifierService.processClassicalCharacter` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/pronunciation.service.ts:91` |
| `PronunciationService.getEcclesiasticalPhonemes` | 1 | `PronunciationClassifierService.processEcclesiasticalCharacter` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/pronunciation.service.ts:125` |
| `PronunciationService.ingestLexemePronunciations` | 1 | `PronunciationService.find(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/pronunciation/pronunciation.service.ts:160` |
| `TranslationsService.map(…)` | 1 | `TranslationsService.normalize` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/translations/translations.service.ts:129` |
| `TranslationsService.prepareTranslationsForSave` | 1 | `TranslationsService.find(…)` | `projects/lexico/lexico-cli/src/modules/lexemes/modules/translations/translations.service.ts:143` |
| `LexemesService.buildLexeme` | 1 | `LexemesService.normalize` | `projects/lexico/lexico-cli/src/modules/lexemes/lexemes.service.ts:58` |
| `LexemesService.saveTranslations` | 1 | `TranslationsService.prepareTranslationsForSave` | `projects/lexico/lexico-cli/src/modules/lexemes/lexemes.service.ts:266` |
| `LexemeFrequencyService.refresh` | 1 | `LexemeFrequencyService.refreshFrequencies` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/lexeme-frequency/lexeme-frequency.service.ts:69` |
| `WiktionaryPagesService.selectRange` | 1 | `WiktionaryPagesService.whereWord` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary-pages/wiktionary-pages.service.ts:33` |
| `WiktionaryPagesService.countWords` | 1 | `WiktionaryPagesService.selectRange` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary-pages/wiktionary-pages.service.ts:59` |
| `DictionaryCommand.expandMarkers` | 1 | `DictionaryCommand.processTranslationMatch` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:63` |
| `DictionaryCommand.findPage` | 1 | `WiktionaryPagesService.findPage` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:84` |
| `DictionaryCommand.logFailure` | 1 | `IngestionRunService.describeError` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:163` |
| `DictionaryCommand.map(…)` | 1 | `Translation.constructor` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/dictionary/dictionary.command.ts:217` |
| `LiteratureAttributesService.mergeAuthor` | 1 | `LiteratureAttributesService.omitBy(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-attributes/literature-attributes.service.ts:61` |
| `LiteratureLineParsingService.parseNonStandardLabel` | 1 | `NumeralsService.toDecimal` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-line-parsing/literature-line-parsing.service.ts:50` |
| `LiteratureLineParsingService.parseStandardLabel` | 1 | `NumeralsService.toDecimal` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-line-parsing/literature-line-parsing.service.ts:72` |
| `LiteratureLineParsingService.buildLineEntityFromParagraph` | 1 | `LiteratureLineParsingService.parseLabelFromStrongNode` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-line-parsing/literature-line-parsing.service.ts:93` |
| `LiteratureLibraryScanService.mapValues(…)` | 1 | `LiteratureLibraryScanService.map(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-text-ingestion/literature-library-scan.service.ts:36` |
| `LiteratureWordNormalizationService.fold` | 1 | `LiteratureWordNormalizationService.normalize` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-word-linking/modules/literature-word-normalization/literature-word-normalization.service.ts:24` |
| `LiteratureWordLinkingService.getIndex` | 1 | `LiteratureWordLinkingService.buildIndex` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-word-linking/literature-word-linking.service.ts:81` |
| `LiteratureWordLinkingService.linkChunk` | 1 | `LiteratureWordLinkingService.resolve` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-word-linking/literature-word-linking.service.ts:91` |
| `LiteratureWordLinkingService.loadWords` | 1 | `LiteratureWordLinkingService.map(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-word-linking/literature-word-linking.service.ts:115` |
| `LiteratureWordLinkingService.pickClosest` | 1 | `LiteratureWordLinkingService.toSorted(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-word-linking/literature-word-linking.service.ts:123` |
| `LiteratureWordLinkingService.toSorted(…)` | 1 | `LiteratureWordLinkingService.distance` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-word-linking/literature-word-linking.service.ts:128` |
| `LiteratureWordLinkingService.resolveFolded` | 1 | `LiteratureWordLinkingService.pickClosest` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-word-linking/literature-word-linking.service.ts:144` |
| `LiteratureWordLinkingService.resolveWithoutEnclitic` | 1 | `LiteratureWordLinkingService.resolveFolded` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-word-linking/literature-word-linking.service.ts:153` |
| `LiteratureService.extractTokensFromLine` | 1 | `LiteratureService.map(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:105` |
| `LiteratureService.map(…)` | 1 | `LiteratureWordLinkingService.resolve` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:111` |
| `LiteratureService.getWordsCache` | 1 | `LiteratureService.map(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:136` |
| `LiteratureService.map(…)` | 1 | `LiteratureLineParsingService.buildLineEntityFromParagraph` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:204` |
| `LiteratureService.ingestTextChunks` | 1 | `LiteratureTextIngestionService.ingestTextWithLogging` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:265` |
| `LiteratureService.ingestText` | 1 | `LiteratureService.ingestText` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:280` |
| `LiteratureService.upsertAndFetchLines` | 1 | `LiteratureService.map(…)` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:359` |
| `LiteratureService.ingestAllAuthors` | 1 | `LiteratureService.ingestAuthorGroup` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:419` |
| `LiteratureService.scanLibrary` | 1 | `LiteratureLibraryScanService.scanLibrary` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.service.ts:442` |
| `LiteratureAuthorEraService.map(…)` | 1 | `LiteratureAuthorEraService.parseWikidataYear` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-author-era/literature-author-era.service.ts:70` |
| `LiteratureAuthorEraService.fetchWikidata` | 1 | `LiteratureAuthorEraService.backoffMilliseconds` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-author-era/literature-author-era.service.ts:81` |
| `LiteratureAuthorEraService.pickWikidataYears` | 1 | `LiteratureAuthorEraService.earliestYear` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-author-era/literature-author-era.service.ts:144` |
| `LiteratureAuthorEraService.resolveYears` | 1 | `LiteratureAuthorEraService.lookupAuthor` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/modules/literature-author-era/literature-author-era.service.ts:178` |
| `LiteratureCommand.listChoices` | 1 | `LiteratureCommand.getProviderChoices` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:149` |
| `LiteratureCommand.listChoices` | 1 | `LiteratureCommand.getAuthorChoices` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:156` |
| `LiteratureCommand.listChoices` | 1 | `LiteratureCommand.getTextChoices` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.command.ts:163` |
| `WiktionaryCommand.fetchCategoryPage` | 1 | `WiktionaryCommand.fetchWithRetry` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:65` |
| `WiktionaryCommand.fetchWithRetry` | 1 | `WiktionaryCommand.anonymous` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:80` |
| `WiktionaryCommand.handleCategoryError` | 1 | `IngestionRunService.describeError` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:117` |
| `WiktionaryCommand.parsePosition` | 1 | `WiktionaryCommand.isCategory` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:271` |
| `WiktionaryCommand.filter(…)` | 1 | `WiktionaryCommand.isCategory` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:289` |
| `WiktionaryCommand.map(…)` | 1 | `WiktionaryCommand.wordFor` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:300` |
| `WiktionaryCommand.saveWiktionaryPage` | 1 | `WiktionaryPagesService.save` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:331` |
| `WiktionaryCommand.run` | 1 | `WiktionaryCommand.ingestWiktionary` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/wiktionary/wiktionary.command.ts:408` |
| `LexicoIngestionCommand.ingest` | 1 | `WiktionaryCommand.run` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/lexico-ingestion.command.ts:75` |
| `LexicoIngestionCommand.ingest` | 1 | `DictionaryCommand.run` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/lexico-ingestion.command.ts:84` |
| `LexicoIngestionCommand.ingest` | 1 | `LexicoIngestionCommand.downloadLibrarySources` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/lexico-ingestion.command.ts:93` |
| `LexicoIngestionCommand.ingest` | 1 | `LibraryCommand.loadSources` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/lexico-ingestion.command.ts:99` |
| `LexicoIngestionCommand.ingest` | 1 | `LiteratureCommand.run` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/lexico-ingestion.command.ts:105` |
| `EmbeddingsService.map(…)` | 1 | `EmbeddingsService.textOf` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/embeddings/embeddings.service.ts:50` |
| `EmbeddingsService.map(…)` | 1 | `EmbeddingsService.hashOf` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/embeddings/embeddings.service.ts:68` |
| `EmbeddingsService.embedWithinQuota` | 1 | `EmbeddingsService.embedBatch` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/embeddings/embeddings.service.ts:79` |
| `EmbeddingsService.readLemmas` | 1 | `EmbeddingsService.tableOf` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/embeddings/embeddings.service.ts:134` |
| `EmbeddingsService.removeOrphans` | 1 | `EmbeddingsService.tableOf` | `projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/embeddings/embeddings.service.ts:157` |
| `main` | 1 | `createCommandFactoryOptions` | `projects/lexico/lexico-cli/src/lexico-cli.main.ts:11` |

</details>
<!-- callidescope:end -->
