<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/lexico/lexico-web`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 629 |
| Files | 231 |
| Calls traced | 422 |
| Call stacks | 124 |
| Deepest stack | 7 |
| Stacks through recursion | 0 |
| Unfollowable calls | 251 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 9 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `HistoryLexeme`** — depth ≥ 7 · orphan-root

```text
🚀 HistoryLexeme(properties: Readonly<HistoryLexemeProperties>): ReactNode [projects/lexico/lexico-web/src/components/reader/components/reader-history/components/history-list/components/history-lexeme/history-lexeme.tsx:29]
   ↳ The full dictionary card of the lexeme a history entry recorded, exactly as the dictionary shows it, loaded when the…
  └─> useHistoryLexeme(): UseHistoryLexemeResult [projects/lexico/lexico-web/src/components/reader/components/reader-history/components/history-list/components/history-lexeme/hooks/use-history-lexeme/use-history-lexeme.ts:25]
     ↳ Reads the lexeme a looked up word belongs to.
    └─> useCallback(…)(…): Promise<LexemeResult | null> [projects/lexico/lexico-web/src/components/reader/components/reader-history/components/history-list/components/history-lexeme/hooks/use-history-lexeme/use-history-lexeme.ts:33]
      └─> findBestLemma(…): Promise<{ id: string; match: null | Omit<ResultNode, "lexeme">; } | undefined> [projects/lexico/lexico-web/src/components/reader/components/reader-history/components/history-list/components/history-lexeme/hooks/use-history-lexeme/use-history-lexeme.ts:80]
         ↳ The lemma that best matches a word, and how, or none.
        └─> readApi(…): Promise<TResult> [projects/lexico/lexico-web/src/components/lexeme-card/lexeme-card.utilities.ts:12]
           ↳ Reads the lexico API within a time limit, failing in words a reader may see.
          └─> toReaderError(error: unknown, subject: string, isLate: boolean): Error [projects/lexico/lexico-web/src/components/lexeme-card/lexeme-card.utilities.ts:40]
             ↳ A refusal as it is; any other failure in words that name no host.
            └─> isPassingFailure(error: unknown): boolean [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:71]
               ↳ Whether reading again may work: a network failure or a server error, never a refusal.
```

**2. `DictionaryPage`** — depth ≥ 6 · orphan-root

```text
🚀 DictionaryPage(properties: Readonly<DictionaryPageProperties>): ReactNode [projects/lexico/lexico-web/src/components/dictionary-page/dictionary-page.tsx:50]
   ↳ Renders the query bar over one table, or cards, of the lemmas it describes, under lazy headings when grouped.
  └─> useFormLoader(): UseFormLoaderResult [projects/lexico/lexico-web/src/components/dictionary-page/hooks/use-form-loader/use-form-loader.ts:20]
     ↳ Reads a lemma's inflected forms.
    └─> useCallback(…)(id: string, signal?: AbortSignal): Promise<LexemeFormRow[]> [projects/lexico/lexico-web/src/components/dictionary-page/hooks/use-form-loader/use-form-loader.ts:28]
      └─> readApi(…): Promise<TResult> [projects/lexico/lexico-web/src/components/lexeme-card/lexeme-card.utilities.ts:12]
         ↳ Reads the lexico API within a time limit, failing in words a reader may see.
        └─> toReaderError(error: unknown, subject: string, isLate: boolean): Error [projects/lexico/lexico-web/src/components/lexeme-card/lexeme-card.utilities.ts:40]
           ↳ A refusal as it is; any other failure in words that name no host.
          └─> isPassingFailure(error: unknown): boolean [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:71]
             ↳ Whether reading again may work: a network failure or a server error, never a refusal.
```

**3. `beforeLoad`** — depth 6 · orphan-root

```text
🚀 beforeLoad(…): Promise<void> [projects/lexico/lexico-web/src/routes/search/route.tsx:18]
  └─> toSearchQuery({ search }: DictionaryCatalog, text: string): QueryState [projects/lexico/lexico-web/src/components/dictionary-page/dictionary-page.utilities.ts:103]
     ↳ The query of a search, as the search box writes it.
    └─> validateDictionarySearch(search: Record<string, unknown>): QueryState [projects/lexico/lexico-web/src/components/dictionary-page/dictionary-page.utilities.ts:125]
       ↳ The query a link's search holds.
      └─> readQuery(…): QueryState [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:36]
         ↳ Reads the query out of a link's search, dropping what is invalid or too long.
        └─> fitOpen(value: QueryState): QueryState [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:14]
           ↳ The query with only the first open paths the link has room for.
          └─> toEncodedLength(text: string): number [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:116]
             ↳ How long text is once written into a link's search.
```

<details>
<summary>121 more call stacks</summary>

**4. `ReaderLines`** — depth ≥ 6 · orphan-root

```text
🚀 ReaderLines(properties: Readonly<ReaderLinesProperties>): ReactNode [projects/lexico/lexico-web/src/components/reader/components/reader-lines/reader-lines.tsx:40]
   ↳ The lines of one text, loading the next page when the reader reaches the end of those shown, and scrolling to the…
  └─> useCallback(…)(): Promise<void> [projects/lexico/lexico-web/src/components/reader/components/reader-lines/reader-lines.tsx:66]
    └─> getText(…): Promise<{ id: string; slug: string; title: string; type: string; collection: TextCollection | null; edition: string | null; editors: string | null; ... 14 more ...; lines: { edges: Array<{ node: { id: string; index: number; label: string; tokens: { edges: Array<{ node: { id: string; index: number; data: string; isPu... [projects/lexico/lexico-web/src/components/reader/reader.utilities.ts:23]
       ↳ Reads a text and a page of its lines, or null for an unknown text.
      └─> readApi(…): Promise<TResult> [projects/lexico/lexico-web/src/components/lexeme-card/lexeme-card.utilities.ts:12]
         ↳ Reads the lexico API within a time limit, failing in words a reader may see.
        └─> toReaderError(error: unknown, subject: string, isLate: boolean): Error [projects/lexico/lexico-web/src/components/lexeme-card/lexeme-card.utilities.ts:40]
           ↳ A refusal as it is; any other failure in words that name no host.
          └─> isPassingFailure(error: unknown): boolean [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:71]
             ↳ Whether reading again may work: a network failure or a server error, never a refusal.
```

**5. `Reader`** — depth ≥ 6 · orphan-root

```text
🚀 Reader(properties: Readonly<ReaderProperties>): ReactNode [projects/lexico/lexico-web/src/components/reader/reader.tsx:36]
   ↳ One text laid out for reading: header, controls, lines, and adjacent texts, as cells of the page's grid, beside the…
  └─> useReaderHistory(parameters: Readonly<UseReaderHistoryParameters>): UseReaderHistoryResult [projects/lexico/lexico-web/src/components/reader/hooks/use-reader-history/use-reader-history.ts:23]
     ↳ Keeps the reader's history: records the text and lookups, and opens or focuses an entry.
    └─> useLookupHistory(): UseLookupHistoryResult [projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/use-lookup-history.ts:23]
       ↳ The history this browser keeps, newest first, with functions to record a word lookup, a search, or a text opening and…
      └─> useHistoryStore(): UseHistoryStoreResult [projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/hooks/use-history-store/use-history-store.ts:21]
         ↳ Reads, records and writes the lookup history in storage.
        └─> useHistoryStorage(): UseHistoryStorageResult [projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/hooks/use-history-store/hooks/use-history-storage/use-history-storage.ts:17]
           ↳ Reads and writes the lookup history in browser storage.
          └─> useMemo(…)(…): { readLookupHistory: () => HistoryEntry[]; writeLookupHistory: (entries: readonly HistoryEntry[]) => void; } [projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/hooks/use-history-store/hooks/use-history-storage/use-history-storage.ts:23]
```

**6. `RoutePage`** — depth ≥ 5 · declared

```text
🚀 RoutePage(): ReactNode [projects/lexico/lexico-web/src/routes/history/route.tsx:36]
   ↳ The history page: every lookup and search, with a way to clear them.
  └─> useLookupHistory(): UseLookupHistoryResult [projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/use-lookup-history.ts:23]
     ↳ The history this browser keeps, newest first, with functions to record a word lookup, a search, or a text opening and…
    └─> useHistoryStore(): UseHistoryStoreResult [projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/hooks/use-history-store/use-history-store.ts:21]
       ↳ Reads, records and writes the lookup history in storage.
      └─> useHistoryStorage(): UseHistoryStorageResult [projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/hooks/use-history-store/hooks/use-history-storage/use-history-storage.ts:17]
         ↳ Reads and writes the lookup history in browser storage.
        └─> useMemo(…)(…): { readLookupHistory: () => HistoryEntry[]; writeLookupHistory: (entries: readonly HistoryEntry[]) => void; } [projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/hooks/use-history-store/hooks/use-history-storage/use-history-storage.ts:23]
```

**7. `beforeLoad`** — depth 5 · orphan-root

```text
🚀 beforeLoad(): void [projects/lexico/lexico-web/src/routes/index.tsx:13]
  └─> validateDictionarySearch(search: Record<string, unknown>): QueryState [projects/lexico/lexico-web/src/components/dictionary-page/dictionary-page.utilities.ts:125]
     ↳ The query a link's search holds.
    └─> readQuery(…): QueryState [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:36]
       ↳ Reads the query out of a link's search, dropping what is invalid or too long.
      └─> fitOpen(value: QueryState): QueryState [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:14]
         ↳ The query with only the first open paths the link has room for.
        └─> toEncodedLength(text: string): number [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:116]
           ↳ How long text is once written into a link's search.
```

**8. `nonFiniteSections`** — depth ≥ 5 · orphan-root

```text
🚀 nonFiniteSections(rows: VerbFormRow[]): NonFiniteSection[] [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:68]
   ↳ Groups forms without a person into tables by tense, voice, or case.
  └─> tabulate(…): NonFiniteSection | undefined [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:39]
     ↳ Tables forms by a row key and a column key, keeping the keys the forms use, or nothing when no form is left.
    └─> axis(order: string[], of: typeof keys.row): string[] [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:44]
      └─> filter(…)(key: string): boolean [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:45]
        └─> some(…)(form: VerbFormRow): boolean [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:45]
```

**9. `LexemeHeader`** — depth ≥ 5 · orphan-root

```text
🚀 LexemeHeader(properties: Readonly<LexemeHeaderProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-header/lexeme-header.tsx:31]
   ↳ A lexeme card's top: its principal parts or lemma over its part of speech and inflection, beside how a search matched,…
  └─> useLexemeHeader(): UseLexemeHeaderResult [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-header/hooks/use-lexeme-header/use-lexeme-header.ts:21]
     ↳ Words a lexeme's heading, and its inflection by its part of speech.
    └─> useCallback(…)(…): LexemeHeadingWords [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-header/hooks/use-lexeme-header/use-lexeme-header.ts:29]
      └─> describeInflection(…): string[] [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-header/hooks/use-lexeme-header/use-lexeme-header.ts:86]
         ↳ What an inflection says about a lexeme, empty fields left out.
        └─> findDescriber(…): (inflection: LexemeInflection) => (null | string | undefined)[] [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-header/hooks/use-lexeme-header/use-lexeme-header.ts:147]
           ↳ How to describe the inflection of a part of speech, or its plain details when it has no inflection of its own.
```

**10. `LemmaHeading`** — depth ≥ 5 · orphan-root

```text
🚀 LemmaHeading(properties: Readonly<LemmaHeadingProperties>): ReactNode [projects/lexico/lexico-web/src/components/dictionary-page/components/lemma-heading/lemma-heading.tsx:26]
   ↳ Renders what a lemma's row header holds, in the words of its card's heading.
  └─> useLexemeHeader(): UseLexemeHeaderResult [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-header/hooks/use-lexeme-header/use-lexeme-header.ts:21]
     ↳ Words a lexeme's heading, and its inflection by its part of speech.
    └─> useCallback(…)(…): LexemeHeadingWords [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-header/hooks/use-lexeme-header/use-lexeme-header.ts:29]
      └─> describeInflection(…): string[] [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-header/hooks/use-lexeme-header/use-lexeme-header.ts:86]
         ↳ What an inflection says about a lexeme, empty fields left out.
        └─> findDescriber(…): (inflection: LexemeInflection) => (null | string | undefined)[] [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-header/hooks/use-lexeme-header/use-lexeme-header.ts:147]
           ↳ How to describe the inflection of a part of speech, or its plain details when it has no inflection of its own.
```

**11. `loader`** — depth ≥ 5 · orphan-root

```text
🚀 loader(…): Promise<{ facets: { provinces: Array<{ value: string; count: number; }>; inscriptionTypes: Array<{ value: string; count: number; }>; materials: Array<{ value: string; count: number; }>; }; library: { ...; }; }> [projects/lexico/lexico-web/src/routes/library/route.tsx:37]
  └─> getLibraryFacets(signal?: AbortSignal): Promise<LibraryFacetsResult> [projects/lexico/lexico-web/src/components/library-page/library-page.utilities.ts:45]
     ↳ Reads the provinces, inscription types, and materials the library offers.
    └─> readApi(…): Promise<TResult> [projects/lexico/lexico-web/src/components/lexeme-card/lexeme-card.utilities.ts:12]
       ↳ Reads the lexico API within a time limit, failing in words a reader may see.
      └─> toReaderError(error: unknown, subject: string, isLate: boolean): Error [projects/lexico/lexico-web/src/components/lexeme-card/lexeme-card.utilities.ts:40]
         ↳ A refusal as it is; any other failure in words that name no host.
        └─> isPassingFailure(error: unknown): boolean [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:71]
           ↳ Whether reading again may work: a network failure or a server error, never a refusal.
```

**12. `loader`** — depth ≥ 5 · orphan-root

```text
🚀 loader(…): Promise<{ id: string; slug: string; title: string; type: string; collection: TextCollection | null; edition: string | null; editors: string | null; ... 14 more ...; lines: { edges: Array<{ node: { id: string; index: number; label: string; tokens: { edges: Array<{ node: { id: string; index: number; data: string; isPu... [projects/lexico/lexico-web/src/routes/texts/$slug.tsx:42]
  └─> getText(…): Promise<{ id: string; slug: string; title: string; type: string; collection: TextCollection | null; edition: string | null; editors: string | null; ... 14 more ...; lines: { edges: Array<{ node: { id: string; index: number; label: string; tokens: { edges: Array<{ node: { id: string; index: number; data: string; isPu... [projects/lexico/lexico-web/src/components/reader/reader.utilities.ts:23]
     ↳ Reads a text and a page of its lines, or null for an unknown text.
    └─> readApi(…): Promise<TResult> [projects/lexico/lexico-web/src/components/lexeme-card/lexeme-card.utilities.ts:12]
       ↳ Reads the lexico API within a time limit, failing in words a reader may see.
      └─> toReaderError(error: unknown, subject: string, isLate: boolean): Error [projects/lexico/lexico-web/src/components/lexeme-card/lexeme-card.utilities.ts:40]
         ↳ A refusal as it is; any other failure in words that name no host.
        └─> isPassingFailure(error: unknown): boolean [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:71]
           ↳ Whether reading again may work: a network failure or a server error, never a refusal.
```

**13. `queryFn`** — depth ≥ 4 · orphan-root

```text
🚀 queryFn(…): Promise<{ attributes: Array<{ isDisabled: boolean; isFilterable: boolean; isFilteringRequired: boolean; isGroupable: boolean; isMultivalued: boolean; isSelectable: boolean; isSelectingDefault: boolean; isSortable: boolean; isSortingDefault: boolean; name: string; note: string; operators: Array<ConditionOperator>; se... [projects/lexico/lexico-web/src/components/dictionary-page/dictionary-page.utilities.ts:55]
  └─> readApi(…): Promise<TResult> [projects/lexico/lexico-web/src/components/lexeme-card/lexeme-card.utilities.ts:12]
     ↳ Reads the lexico API within a time limit, failing in words a reader may see.
    └─> toReaderError(error: unknown, subject: string, isLate: boolean): Error [projects/lexico/lexico-web/src/components/lexeme-card/lexeme-card.utilities.ts:40]
       ↳ A refusal as it is; any other failure in words that name no host.
      └─> isPassingFailure(error: unknown): boolean [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:71]
         ↳ Whether reading again may work: a network failure or a server error, never a refusal.
```

**14. `FormsTable`** — depth ≥ 4 · orphan-root

```text
🚀 FormsTable(properties: Readonly<FormsTableProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/forms-table/forms-table.tsx:34]
   ↳ A grid of a lexeme's forms: cases or persons down the side, numbers across the top, each cell holding its word.
  └─> map(…)(row: FormsTableAxis, rowIndex: number): JSX.Element [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/forms-table/forms-table.tsx:57]
    └─> map(…)(column: FormsTableAxis, columnIndex: number): JSX.Element [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/forms-table/forms-table.tsx:62]
      └─> map(…)(word: string): JSX.Element [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/forms-table/forms-table.tsx:95]
```

**15. `LexemeMatchedForms`** — depth ≥ 4 · orphan-root

```text
🚀 LexemeMatchedForms(properties: Readonly<LexemeMatchedFormsProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-matched-forms/lexeme-matched-forms.tsx:27]
   ↳ The searched word as forms of this lexeme in one wrapping row: each matched form in bold, then each of its readings as…
  └─> map(…)({ groups, text }: MatchedForm): JSX.Element [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-matched-forms/lexeme-matched-forms.tsx:54]
    └─> map(…)(group: string[], position: number): JSX.Element [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-matched-forms/lexeme-matched-forms.tsx:60]
      └─> map(…)(value: string): JSX.Element [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-matched-forms/lexeme-matched-forms.tsx:74]
```

**16. `readFacet`** — depth ≥ 4 · orphan-root

```text
🚀 readFacet(…): Promise<QueryFacetAnswer> [projects/lexico/lexico-web/src/components/dictionary-page/hooks/use-dictionary-reads/use-dictionary-reads.ts:88]
   ↳ One page of the headings at a path.
  └─> readApi(…): Promise<TResult> [projects/lexico/lexico-web/src/components/lexeme-card/lexeme-card.utilities.ts:12]
     ↳ Reads the lexico API within a time limit, failing in words a reader may see.
    └─> toReaderError(error: unknown, subject: string, isLate: boolean): Error [projects/lexico/lexico-web/src/components/lexeme-card/lexeme-card.utilities.ts:40]
       ↳ A refusal as it is; any other failure in words that name no host.
      └─> isPassingFailure(error: unknown): boolean [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:71]
         ↳ Whether reading again may work: a network failure or a server error, never a refusal.
```

**17. `HistoryCard`** — depth ≥ 4 · orphan-root

```text
🚀 HistoryCard(properties: Readonly<HistoryCardProperties>): ReactNode [projects/lexico/lexico-web/src/components/history-card/history-card.tsx:39]
   ↳ One interaction from the reader's history as a card: a word looked up, a search made, or a text opened.
  └─> useHistoryList(): UseHistoryListResult [projects/lexico/lexico-web/src/components/reader/components/reader-history/components/history-list/hooks/use-history-list/use-history-list.ts:13]
     ↳ Titles, details and keys a history entry for the list.
    └─> useEntryKind(): UseEntryKindResult [projects/lexico/lexico-web/src/components/reader/hooks/use-entry-kind/use-entry-kind.ts:15]
       ↳ Tells whether a history entry is a lookup or a text opening.
      └─> useMemo(…)(…): { isLookupEntry: (entry: HistoryEntry) => entry is LookupEntry; isTextEntry: (entry: HistoryEntry) => entry is TextEntry; } [projects/lexico/lexico-web/src/components/reader/hooks/use-entry-kind/use-entry-kind.ts:21]
```

**18. `getLibraryChildren`** — depth ≥ 4 · orphan-root

```text
🚀 getLibraryChildren(…): Promise<{ totalCount: number; pageCount: number; texts: Array<{ childCount: number; matches: Array<{ field: string; start: number; end: number; }>; text: { id: string; slug: string; title: string; type: string; collection: TextCollection | null; edition: string | null; editors: string | null; findSpot: string | null... [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/hooks/use-library-texts/use-library-texts.ts:41]
   ↳ Reads one page of the Texts under a Text, for an expanded work.
  └─> readApi(…): Promise<TResult> [projects/lexico/lexico-web/src/components/lexeme-card/lexeme-card.utilities.ts:12]
     ↳ Reads the lexico API within a time limit, failing in words a reader may see.
    └─> toReaderError(error: unknown, subject: string, isLate: boolean): Error [projects/lexico/lexico-web/src/components/lexeme-card/lexeme-card.utilities.ts:40]
       ↳ A refusal as it is; any other failure in words that name no host.
      └─> isPassingFailure(error: unknown): boolean [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:71]
         ↳ Whether reading again may work: a network failure or a server error, never a refusal.
```

**19. `getLibraryWorks`** — depth ≥ 4 · orphan-root

```text
🚀 getLibraryWorks(…): Promise<{ totalCount: number; pageCount: number; texts: Array<{ childCount: number; matches: Array<{ field: string; start: number; end: number; }>; text: { id: string; slug: string; title: string; type: string; collection: TextCollection | null; edition: string | null; editors: string | null; findSpot: string | null... [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/hooks/use-library-texts/use-library-texts.ts:60]
   ↳ Reads one page of an author's top-level works, for a card's load more.
  └─> readApi(…): Promise<TResult> [projects/lexico/lexico-web/src/components/lexeme-card/lexeme-card.utilities.ts:12]
     ↳ Reads the lexico API within a time limit, failing in words a reader may see.
    └─> toReaderError(error: unknown, subject: string, isLate: boolean): Error [projects/lexico/lexico-web/src/components/lexeme-card/lexeme-card.utilities.ts:40]
       ↳ A refusal as it is; any other failure in words that name no host.
      └─> isPassingFailure(error: unknown): boolean [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:71]
         ↳ Whether reading again may work: a network failure or a server error, never a refusal.
```

**20. `LibraryTextChildren`** — depth ≥ 4 · orphan-root

```text
🚀 LibraryTextChildren(properties: Readonly<LibraryTextChildrenProperties>): ReactNode [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/components/library-text-children/library-text-children.tsx:37]
   ↳ The children of one Text, fetched a page at a time as the Text opens, with a button for the next page when it holds…
  └─> useLibraryTextTree(): UseLibraryTextTreeResult [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/hooks/use-library-text-tree/use-library-text-tree.ts:19]
     ↳ Merges, numbers and splits the levels of the library's text tree.
    └─> useTitleNumerals(): UseTitleNumeralsResult [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/hooks/use-title-numerals/use-title-numerals.ts:10]
       ↳ Reads the numerals that end a text title.
      └─> useMemo(…)(): { trailingNumerals: (tokens: readonly string[]) => number[]; } [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/hooks/use-title-numerals/use-title-numerals.ts:16]
```

**21. `LibraryTextTree`** — depth ≥ 4 · orphan-root

```text
🚀 LibraryTextTree(properties: Readonly<LibraryTextTreeProperties>): ReactNode [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/library-text-tree.tsx:32]
   ↳ One level of an author's Texts as a stacked Frame: each a row or an expandable panel, with numbered leaves gathered…
  └─> useLibraryTextTree(): UseLibraryTextTreeResult [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/hooks/use-library-text-tree/use-library-text-tree.ts:19]
     ↳ Merges, numbers and splits the levels of the library's text tree.
    └─> useTitleNumerals(): UseTitleNumeralsResult [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/hooks/use-title-numerals/use-title-numerals.ts:10]
       ↳ Reads the numerals that end a text title.
      └─> useMemo(…)(): { trailingNumerals: (tokens: readonly string[]) => number[]; } [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/hooks/use-title-numerals/use-title-numerals.ts:16]
```

**22. `LibraryGrid`** — depth ≥ 4 · orphan-root

```text
🚀 LibraryGrid(properties: Readonly<LibraryGridProperties>): ReactNode [projects/lexico/lexico-web/src/components/library-page/components/library-grid/library-grid.tsx:31]
   ↳ The library's Author cards in a grid, expanded when a search is on.
  └─> useLibraryGrid(): UseLibraryGridResult [projects/lexico/lexico-web/src/components/library-page/components/library-grid/hooks/use-library-grid/use-library-grid.ts:17]
     ↳ Divides the library's authors into headed sections.
    └─> useLibraryGroup(): UseLibraryGroupResult [projects/lexico/lexico-web/src/components/library-page/hooks/use-library-group/use-library-group.ts:18]
       ↳ Words, orders and toggles the library's group attributes.
      └─> useMemo(…)(…): { describeGroup: (field: LibraryGroupField) => string; groupHeading: (row: Readonly<LibraryAuthorRow>, groups: readonly LibraryGroupField[]) => null | string; reorderGroups: (groups: readonly LibraryGroupField[], order: readonly string[]) => LibraryGroupField[]; toggleGroup: (groups: readonly LibraryGroupField[], fi... [projects/lexico/lexico-web/src/components/library-page/hooks/use-library-group/use-library-group.ts:24]
```

**23. `createLibraryFilterFields`** — depth 4 · orphan-root

```text
🚀 createLibraryFilterFields(facets: LibraryFacetsResult, used: ReadonlySet<string>): FilterField[] [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/hooks/use-library-toolbar/hooks/use-filter-fields/use-filter-fields.ts:53]
   ↳ The fields the Filter menu offers; fields in use are disabled.
  └─> map(…)(…): FilterField<unknown, unknown> [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/hooks/use-library-toolbar/hooks/use-filter-fields/use-filter-fields.ts:79]
    └─> range(key: LibraryFilterKey, label: string): FilterField [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/hooks/use-library-toolbar/hooks/use-filter-fields/use-filter-fields.ts:57]
      └─> toIcon(key: LibraryFilterKey): ReactNode [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/hooks/use-library-toolbar/hooks/use-filter-fields/use-filter-fields.ts:36]
         ↳ The icon of a filter, the same one its Sort counterpart wears.
```

**24. `LibraryOptionMenu`** — depth ≥ 4 · orphan-root

```text
🚀 LibraryOptionMenu(properties: Readonly<LibraryOptionMenuProperties>): ReactNode [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-option-menu/library-option-menu.tsx:46]
   ↳ A button that opens a searchable checklist of options, first in a button group with the chips it is given joined after…
  └─> useLibraryToolbar(): UseLibraryToolbarResult [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/hooks/use-library-toolbar/use-library-toolbar.ts:16]
     ↳ Builds the library toolbar's filter fields, items and queries.
    └─> useFilterFields(): UseFilterFieldsResult [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/hooks/use-library-toolbar/hooks/use-filter-fields/use-filter-fields.ts:26]
       ↳ Builds the fields the library's Filter menu offers.
      └─> useMemo(…)(…): { createLibraryFilterFields: (facets: LibraryFacetsResult, used: ReadonlySet<string>) => FilterField[]; } [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/hooks/use-library-toolbar/hooks/use-filter-fields/use-filter-fields.ts:32]
```

**25. `LibraryToolbar`** — depth ≥ 4 · orphan-root

```text
🚀 LibraryToolbar(properties: Readonly<LibraryToolbarProperties>): ReactNode [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/library-toolbar.tsx:62]
   ↳ A wrapping row of a search box and the Group, Sort, Filter, and Page strips; the search shrinks to its minimum before a…
  └─> useLibraryToolbar(): UseLibraryToolbarResult [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/hooks/use-library-toolbar/use-library-toolbar.ts:16]
     ↳ Builds the library toolbar's filter fields, items and queries.
    └─> useFilterFields(): UseFilterFieldsResult [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/hooks/use-library-toolbar/hooks/use-filter-fields/use-filter-fields.ts:26]
       ↳ Builds the fields the library's Filter menu offers.
      └─> useMemo(…)(…): { createLibraryFilterFields: (facets: LibraryFacetsResult, used: ReadonlySet<string>) => FilterField[]; } [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/hooks/use-library-toolbar/hooks/use-filter-fields/use-filter-fields.ts:32]
```

**26. `ReaderHeader`** — depth ≥ 4 · orphan-root

```text
🚀 ReaderHeader(properties: Readonly<ReaderHeaderProperties>): ReactNode [projects/lexico/lexico-web/src/components/reader/components/reader-header/reader-header.tsx:26]
   ↳ The subheader beneath a text's title: its author and parent work, then its era, dates, and other characteristics, all…
  └─> useReaderHeader(): UseReaderHeaderResult [projects/lexico/lexico-web/src/components/reader/components/reader-header/hooks/use-reader-header/use-reader-header.ts:15]
     ↳ Lists the facts a reader's header shows.
    └─> useLibraryAuthorCard(): UseLibraryAuthorCardResult [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/hooks/use-library-author-card/use-library-author-card.ts:23]
       ↳ Writes the lines, counts and years of an author card.
      └─> useMemo(…)(…): { attributeLine: (row: LibraryTextRow) => LibraryJoinedLine; countsOf: (text: LibraryTextRow["text"]) => string; formatYears: (start: null | number, end: null | number) => string; previewOf: (works: readonly LibraryTextRow[], workCount: number) => string; } [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/hooks/use-library-author-card/use-library-author-card.ts:29]
```

**27. `HistoryList`** — depth ≥ 4 · orphan-root

```text
🚀 HistoryList(properties: Readonly<HistoryListProperties>): ReactNode [projects/lexico/lexico-web/src/components/reader/components/reader-history/components/history-list/history-list.tsx:31]
   ↳ Lists history entries, newest first, each labelled with where it came from.
  └─> useHistoryList(): UseHistoryListResult [projects/lexico/lexico-web/src/components/reader/components/reader-history/components/history-list/hooks/use-history-list/use-history-list.ts:13]
     ↳ Titles, details and keys a history entry for the list.
    └─> useEntryKind(): UseEntryKindResult [projects/lexico/lexico-web/src/components/reader/hooks/use-entry-kind/use-entry-kind.ts:15]
       ↳ Tells whether a history entry is a lookup or a text opening.
      └─> useMemo(…)(…): { isLookupEntry: (entry: HistoryEntry) => entry is LookupEntry; isTextEntry: (entry: HistoryEntry) => entry is TextEntry; } [projects/lexico/lexico-web/src/components/reader/hooks/use-entry-kind/use-entry-kind.ts:21]
```

**28. `getWordCandidates`** — depth ≥ 4 · orphan-root

```text
🚀 getWordCandidates(tokenId: string, signal?: AbortSignal): Promise<WordCandidate[]> [projects/lexico/lexico-web/src/components/reader/components/reader-lines/components/reader-line/components/word-card/hooks/use-word-candidates/use-word-candidates.ts:32]
   ↳ Lists the readings a token's word can take, following the token's stored link to its word.
  └─> readApi(…): Promise<TResult> [projects/lexico/lexico-web/src/components/lexeme-card/lexeme-card.utilities.ts:12]
     ↳ Reads the lexico API within a time limit, failing in words a reader may see.
    └─> toReaderError(error: unknown, subject: string, isLate: boolean): Error [projects/lexico/lexico-web/src/components/lexeme-card/lexeme-card.utilities.ts:40]
       ↳ A refusal as it is; any other failure in words that name no host.
      └─> isPassingFailure(error: unknown): boolean [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:71]
         ↳ Whether reading again may work: a network failure or a server error, never a refusal.
```

**29. `RootComponent`** — depth ≥ 3 · declared

```text
🚀 RootComponent(): ReactNode [projects/lexico/lexico-web/src/routes/__root.tsx:93]
   ↳ Renders the layout every page sits in: the sidebar, and the matched route inside the main region beside it.
  └─> useEffect(…)(): () => void [projects/lexico/lexico-web/src/routes/__root.tsx:107]
    └─> subscribe(…)({ pathChanged }: { pathChanged: boolean; }): void [projects/lexico/lexico-web/src/routes/__root.tsx:108]
```

**30. `LibraryPage`** — depth ≥ 3 · declared

```text
🚀 LibraryPage(properties: Readonly<LibraryPageProperties>): ReactNode [projects/lexico/lexico-web/src/components/library-page/library-page.tsx:36]
   ↳ The library page's body: a toolbar of search, filters, and sort over a grid of authors, with numbered pages beneath.
  └─> useLibraryPagination(): UseLibraryPaginationResult [projects/lexico/lexico-web/src/components/library-page/hooks/use-library-pagination/use-library-pagination.ts:10]
     ↳ Numbers the pages and words a page past the end.
    └─> useMemo(…)(…): { isPastEnd: (page: number, totalCount: number, pageCount: number) => boolean; pageNumbers: (page: number, pageCount: number) => ("gap" | number)[]; pastEndMessage: (page: number, pageCount: number) => string; } [projects/lexico/lexico-web/src/components/library-page/hooks/use-library-pagination/use-library-pagination.ts:16]
```

**31. `LexemeMatch`** — depth ≥ 3 · orphan-root

```text
🚀 LexemeMatch(properties: Readonly<LexemeMatchProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-header/components/lexeme-match/lexeme-match.tsx:30]
   ↳ Two icons showing how a search matched: via Latin or English, and whether exact, a prefix, or partial.
  └─> useLexemeMatch(): UseLexemeMatchResult [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-header/components/lexeme-match/hooks/use-lexeme-match/use-lexeme-match.ts:11]
     ↳ Says how far a lexeme's match is from the query.
    └─> useMemo(…)(): { describeExtent: (match: LexemeMatchInfo) => string; } [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-header/components/lexeme-match/hooks/use-lexeme-match/use-lexeme-match.ts:17]
```

**32. `InflectionTag`** — depth ≥ 3 · orphan-root

```text
🚀 InflectionTag(properties: Readonly<InflectionTagProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme-card/components/inflection-tag/inflection-tag.tsx:25]
   ↳ A grammatical value as a small pill, colored by its category and carrying its full name for hover; solid and bold when…
  └─> useInflectionTag(): UseInflectionTagResult [projects/lexico/lexico-web/src/components/lexeme-card/components/inflection-tag/hooks/use-inflection-tag/use-inflection-tag.ts:17]
     ↳ Describes a grammatical value as a tag.
    └─> useMemo(…)(): { describeTag: (value: string, selected?: boolean) => TagDescription; } [projects/lexico/lexico-web/src/components/lexeme-card/components/inflection-tag/hooks/use-inflection-tag/use-inflection-tag.ts:23]
```

**33. `AdjectiveForms`** — depth 3 · orphan-root

```text
🚀 AdjectiveForms(properties: Readonly<AdjectiveFormsProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/adjective-forms/adjective-forms.tsx:41]
   ↳ An adjective's declension: a table of its words by case and number for each gender, switched with tabs.
  └─> filter(…)(gender: string): boolean [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/adjective-forms/adjective-forms.tsx:50]
    └─> some(…)(row: AdjectiveFormRow): boolean [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/adjective-forms/adjective-forms.tsx:51]
```

**34. `NounForms`** — depth 3 · orphan-root

```text
🚀 NounForms(properties: Readonly<NounFormsProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/noun-forms/noun-forms.tsx:27]
   ↳ A noun's declension: its words by case and number. Cases the noun has no form for are left out.
  └─> filter(…)(case_: string): boolean [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/noun-forms/noun-forms.tsx:35]
    └─> some(…)(row: NounFormRow): boolean [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/noun-forms/noun-forms.tsx:35]
```

**35. `narrow`** — depth 3 · orphan-root

```text
🚀 narrow(rows: VerbFormRow[], selection: Selection): Conjugation [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:110]
   ↳ Narrows a conjugation by the chosen voice, mood, and tense, falling back to the first option the rows still offer.
  └─> filter(…)(voice: string): boolean [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:114]
    └─> some(…)(row: VerbFormRow): boolean [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:114]
```

**36. `NonFiniteForms`** — depth ≥ 3 · orphan-root

```text
🚀 NonFiniteForms(properties: Readonly<NonFiniteFormsProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/components/non-finite-forms/non-finite-forms.tsx:23]
   ↳ The forms with no person, stacked as tables under a divider each: infinitives and participles by tense and voice, then…
  └─> useVerbForms(): UseVerbFormsResult [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:29]
     ↳ Narrows verb forms by selection and groups the non-finite ones.
    └─> useMemo(…)(…): { narrow: (rows: VerbFormRow[], selection: Selection) => Conjugation; nonFiniteSections: (rows: VerbFormRow[]) => NonFiniteSection[]; } [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:35]
```

**37. `VerbForms`** — depth ≥ 3 · orphan-root

```text
🚀 VerbForms(properties: Readonly<VerbFormsProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/verb-forms.tsx:35]
   ↳ Verb conjugation: tabs for voice, mood, and tense over a table of words by person and number, plus a tab for non-person…
  └─> useVerbForms(): UseVerbFormsResult [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:29]
     ↳ Narrows verb forms by selection and groups the non-finite ones.
    └─> useMemo(…)(…): { narrow: (rows: VerbFormRow[], selection: Selection) => Conjugation; nonFiniteSections: (rows: VerbFormRow[]) => NonFiniteSection[]; } [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:35]
```

**38. `handleToggle`** — depth ≥ 3 · orphan-root

```text
🚀 handleToggle(): void [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/lexeme-forms.tsx:67]
   ↳ Opens or closes the table, loading the forms on the way open.
  └─> load(): void [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/lexeme-forms.tsx:48]
     ↳ Asks for the forms, unless they are already loaded or on their way.
    └─> catch(…)(): void [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/lexeme-forms.tsx:59]
```

**39. `LexemeTranslations`** — depth ≥ 3 · orphan-root

```text
🚀 LexemeTranslations(properties: Readonly<LexemeTranslationsProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-sections/components/lexeme-translations/lexeme-translations.tsx:29]
   ↳ A lexeme's English translations under a divider that cycles through three states (preview, whole list, closed), or two…
  └─> useClippedCount(): UseClippedCountResult [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-sections/components/lexeme-translations/hooks/use-clipped-count/use-clipped-count.ts:10]
     ↳ Counts the translations clipped below a list's first lines.
    └─> useMemo(…)(): { countClipped: (list: HTMLElement) => number; } [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-sections/components/lexeme-translations/hooks/use-clipped-count/use-clipped-count.ts:16]
```

**40. `recordSearch`** — depth 3 · orphan-root

```text
🚀 recordSearch(…): ({ definition: string | null; form: string; kind: "lookup"; lexemeId?: string | null | undefined; line: number; recordedAt: number; slug: string; title?: string | undefined; token: number; word: string; } | { ...; } | { ...; })[] [projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/hooks/use-history-store/use-history-store.ts:67]
   ↳ Puts a search first, replacing an identical one; blank records nothing.
  └─> filter(…)(…): boolean [projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/hooks/use-history-store/use-history-store.ts:80]
    └─> isSameSearch(entry: HistoryEntry, draft: SearchDraft): boolean [projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/hooks/use-history-store/use-history-store.ts:60]
       ↳ Whether an entry is a search for the same query, ignoring case.
```

**41. `recordLookup`** — depth 3 · orphan-root

```text
🚀 recordLookup(…): ({ definition: string | null; form: string; kind: "lookup"; lexemeId?: string | null | undefined; line: number; recordedAt: number; slug: string; title?: string | undefined; token: number; word: string; } | { ...; } | { ...; })[] [projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/hooks/use-history-store/use-history-store.ts:94]
   ↳ Puts a lookup first, replacing the same word's earlier one.
  └─> filter(…)(…): boolean [projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/hooks/use-history-store/use-history-store.ts:103]
    └─> isSameWord(entry: HistoryEntry, draft: LookupDraft): boolean [projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/hooks/use-history-store/use-history-store.ts:86]
       ↳ Whether an entry is a lookup of the same word in the same text.
```

**42. `toLexemeResult`** — depth 3 · orphan-root

```text
🚀 toLexemeResult(node: ResultNode, query: string): LexemeResult [projects/lexico/lexico-web/src/components/lexeme-card/hooks/use-lexeme-results/use-lexeme-results.ts:120]
   ↳ One result as the page shows it, from one as the API returns it.
  └─> toLexemeForms(lexeme: Pick<ResultNode["lexeme"], "wordForms">): LexemeFormRow[] [projects/lexico/lexico-web/src/components/lexeme-card/hooks/use-lexeme-results/use-lexeme-results.ts:103]
     ↳ A lexeme's forms with the grammar of each beside its kind.
    └─> map(…)(…): { case?: string; degree?: string; gender?: string; mood?: string; number?: string; person?: string; tense?: string; voice?: string; id: string; kind: string; word: string; } [projects/lexico/lexico-web/src/components/lexeme-card/hooks/use-lexeme-results/use-lexeme-results.ts:107]
```

**43. `toCells`** — depth 3 · orphan-root

```text
🚀 toCells(…): { slug: string; text: string | undefined; }[] [projects/lexico/lexico-web/src/components/dictionary-page/hooks/use-lemma-cells/use-lemma-cells.ts:25]
  └─> map(…)(slug: string): { slug: string; text: string | undefined; } [projects/lexico/lexico-web/src/components/dictionary-page/hooks/use-lemma-cells/use-lemma-cells.ts:26]
    └─> joinTranslations({ translations }: LexemeResult, isOpen: boolean): string [projects/lexico/lexico-web/src/components/dictionary-page/hooks/use-lemma-cells/use-lemma-cells.ts:45]
       ↳ The translations on one line; an open row's section says them instead.
```

**44. `head`** — depth 3 · orphan-root

```text
🚀 head(…): { meta: ({ content?: never; name?: never; title: string; } | { title?: never; content: string; name: string; })[]; } [projects/lexico/lexico-web/src/routes/dictionary/route.tsx:33]
  └─> findSearch({ filtering, }: Pick<QueryState, "filtering">): string [projects/lexico/lexico-web/src/components/dictionary-page/dictionary-page.utilities.ts:28]
     ↳ The text a query searches for, or none.
    └─> filter(…)({ negated, operator }: QueryFilterRule): boolean [projects/lexico/lexico-web/src/components/dictionary-page/dictionary-page.utilities.ts:33]
```

**45. `RoutePage`** — depth ≥ 3 · orphan-root

```text
🚀 RoutePage(): ReactNode [projects/lexico/lexico-web/src/routes/dictionary/route.tsx:75]
   ↳ The dictionary, over the query its link holds.
  └─> useCatalogQuery(…): TCatalog [projects/common/presentation/src/components/querying/query-link/hooks/use-catalog-query/use-catalog-query.ts:13]
     ↳ The bar's catalog: what the query names until the attributes are read, then all. Throws a failed read to the route.
    └─> useLoadingCatalog(): UseLoadingCatalogResult [projects/common/presentation/src/components/querying/query-link/hooks/use-loading-catalog/use-loading-catalog.ts:32]
       ↳ Makes the catalog of a query whose attributes are unread, so that its bar shows and changes it meanwhile.
```

**46. `LibraryHighlight`** — depth ≥ 3 · orphan-root

```text
🚀 LibraryHighlight(properties: Readonly<LibraryHighlightProperties>): ReactNode [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-highlight/library-highlight.tsx:27]
   ↳ A field's value with the parts the API matched in bold.
  └─> useLibraryHighlight(): UseLibraryHighlightResult [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-highlight/hooks/use-library-highlight/use-library-highlight.ts:12]
     ↳ Splits a value at the ranges a search matched.
    └─> useMemo(…)(…): { highlightSegments: (value: string, field: string, matches: readonly LibraryMatchRow[]) => HighlightSegment[]; } [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-highlight/hooks/use-library-highlight/use-library-highlight.ts:18]
```

**47. `formatYears`** — depth 3 · orphan-root

```text
🚀 formatYears(start: null | number, end: null | number): string [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/hooks/use-library-author-card/use-library-author-card.ts:48]
   ↳ A span of years as a card shows it, such as "70 BCE–19 CE".
  └─> map(…)(year: number): string [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/hooks/use-library-author-card/use-library-author-card.ts:51]
    └─> formatYear(year: number): string [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/hooks/use-library-author-card/use-library-author-card.ts:42]
       ↳ A year as the era labels it: BCE for negative years.
```

**48. `attributeLine`** — depth 3 · orphan-root

```text
🚀 attributeLine(row: LibraryTextRow): LibraryJoinedLine [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/hooks/use-library-author-card/use-library-author-card.ts:94]
   ↳ The inscription attributes a search matched, as one line.
  └─> filter(…)(field: "findSpot" | "inscriptionType" | "material" | "province"): boolean [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/hooks/use-library-author-card/use-library-author-card.ts:96]
    └─> some(…)(match: { field: string; start: number; end: number; }): boolean [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/hooks/use-library-author-card/use-library-author-card.ts:97]
```

**49. `trailingNumerals`** — depth 3 · orphan-root

```text
🚀 trailingNumerals(tokens: readonly string[]): number[] [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/hooks/use-title-numerals/use-title-numerals.ts:55]
   ↳ The values of the numerals that end a title, in order.
  └─> numeralValue(token: string): null | number [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/hooks/use-title-numerals/use-title-numerals.ts:18]
     ↳ The value of one numeral token, Arabic or Roman.
    └─> romanValue(token: string): null | number [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/hooks/use-title-numerals/use-title-numerals.ts:29]
       ↳ The value of a Roman numeral in capitals, or null.
```

**50. `splitLevel`** — depth ≥ 3 · orphan-root

```text
🚀 splitLevel(rows: readonly LibraryTextRow[], depth: number): LibraryTextLevel [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/hooks/use-library-text-tree/use-library-text-tree.ts:73]
   ↳ Splits a level of Texts into rows and groups of numbered buttons.
  └─> rangeLabel(items: readonly LibraryNumbered[], isSplit: boolean): string [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/hooks/use-library-text-tree/use-library-text-tree.ts:58]
     ↳ The label of a group of numbered Texts: "Carmina 21–40", or "" when the group is the whole level.
    └─> every(…)(item: LibraryNumbered): boolean [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/hooks/use-library-text-tree/use-library-text-tree.ts:67]
```

**51. `LibraryTextLink`** — depth ≥ 3 · orphan-root

```text
🚀 LibraryTextLink(properties: Readonly<LibraryTextLinkProperties>): ReactNode [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/components/library-text-link/library-text-link.tsx:26]
   ↳ A Text in an Author card as one link into the Reader, showing its title and its line and word counts.
  └─> useLibraryAuthorCard(): UseLibraryAuthorCardResult [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/hooks/use-library-author-card/use-library-author-card.ts:23]
     ↳ Writes the lines, counts and years of an author card.
    └─> useMemo(…)(…): { attributeLine: (row: LibraryTextRow) => LibraryJoinedLine; countsOf: (text: LibraryTextRow["text"]) => string; formatYears: (start: null | number, end: null | number) => string; previewOf: (works: readonly LibraryTextRow[], workCount: number) => string; } [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/hooks/use-library-author-card/use-library-author-card.ts:29]
```

**52. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(): void [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/library-author-texts.tsx:111]
  └─> handleMore(): Promise<void> [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/library-author-texts.tsx:54]
    └─> setMore(…)(…): { childCount: number; matches: Array<{ field: string; start: number; end: number; }>; text: { id: string; slug: string; title: string; type: string; collection: TextCollection | null; edition: string | null; editors: string | null; findSpot: string | null; inscriptionType: string | null; material: string | null; pro... [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/library-author-texts.tsx:65]
```

**53. `LibraryAuthorCard`** — depth ≥ 3 · orphan-root

```text
🚀 LibraryAuthorCard(properties: Readonly<LibraryAuthorCardProperties>): ReactNode [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/library-author-card.tsx:49]
   ↳ One Author in the library: its name, dates, and a bullet-separated preview of its works, which expands into the works'…
  └─> useLibraryAuthorCard(): UseLibraryAuthorCardResult [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/hooks/use-library-author-card/use-library-author-card.ts:23]
     ↳ Writes the lines, counts and years of an author card.
    └─> useMemo(…)(…): { attributeLine: (row: LibraryTextRow) => LibraryJoinedLine; countsOf: (text: LibraryTextRow["text"]) => string; formatYears: (start: null | number, end: null | number) => string; previewOf: (works: readonly LibraryTextRow[], workCount: number) => string; } [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/hooks/use-library-author-card/use-library-author-card.ts:29]
```

**54. `Masonry`** — depth ≥ 3 · orphan-root

```text
🚀 Masonry(properties: Readonly<MasonryProperties>): ReactNode [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/masonry/masonry.tsx:25]
   ↳ Cards in columns of their own, so none leaves a gap beside a taller one.
  └─> useMasonryKey(): UseMasonryKeyResult [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/masonry/hooks/use-masonry-key/use-masonry-key.ts:11]
     ↳ Reads the key of a masonry card.
    └─> useMemo(…)(): { keyOf: (card: ReactNode) => string; } [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/masonry/hooks/use-masonry-key/use-masonry-key.ts:17]
```

**55. `LibraryPagination`** — depth ≥ 3 · orphan-root

```text
🚀 LibraryPagination(properties: Readonly<LibraryPaginationProperties>): ReactNode [projects/lexico/lexico-web/src/components/library-page/components/library-pagination/library-pagination.tsx:24]
   ↳ Numbered pages of the library, with previous and next.
  └─> useLibraryPagination(): UseLibraryPaginationResult [projects/lexico/lexico-web/src/components/library-page/hooks/use-library-pagination/use-library-pagination.ts:10]
     ↳ Numbers the pages and words a page past the end.
    └─> useMemo(…)(…): { isPastEnd: (page: number, totalCount: number, pageCount: number) => boolean; pageNumbers: (page: number, pageCount: number) => ("gap" | number)[]; pastEndMessage: (page: number, pageCount: number) => string; } [projects/lexico/lexico-web/src/components/library-page/hooks/use-library-pagination/use-library-pagination.ts:16]
```

**56. `LibraryPastEnd`** — depth ≥ 3 · orphan-root

```text
🚀 LibraryPastEnd(properties: Readonly<LibraryPastEndProperties>): ReactNode [projects/lexico/lexico-web/src/components/library-page/components/library-past-end/library-past-end.tsx:25]
   ↳ What the library shows when the page asked for lies beyond the last: how many pages exist, and a button to the last one.
  └─> useLibraryPagination(): UseLibraryPaginationResult [projects/lexico/lexico-web/src/components/library-page/hooks/use-library-pagination/use-library-pagination.ts:10]
     ↳ Numbers the pages and words a page past the end.
    └─> useMemo(…)(…): { isPastEnd: (page: number, totalCount: number, pageCount: number) => boolean; pageNumbers: (page: number, pageCount: number) => ("gap" | number)[]; pastEndMessage: (page: number, pageCount: number) => string; } [projects/lexico/lexico-web/src/components/library-page/hooks/use-library-pagination/use-library-pagination.ts:16]
```

**57. `toFilterParameters`** — depth 3 · orphan-root

```text
🚀 toFilterParameters(query: FilterQuery): LibraryFilterParameters [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/hooks/use-library-toolbar/hooks/use-filter-query/use-filter-query.ts:97]
   ↳ Reads the URL's filters from a filter tree, skipping incomplete chips.
  └─> toStrings(value: unknown): string[] [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/hooks/use-library-toolbar/hooks/use-filter-query/use-filter-query.ts:64]
     ↳ Picked values as strings, whatever shape the editor handed over.
    └─> filter(…)(item: unknown): item is string [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/hooks/use-library-toolbar/hooks/use-filter-query/use-filter-query.ts:67]
```

**58. `LibraryGroup`** — depth ≥ 3 · orphan-root

```text
🚀 LibraryGroup(properties: Readonly<LibraryGroupProperties>): ReactNode [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-group/library-group.tsx:33]
   ↳ The Group button with its searchable checklist of attributes, joined to a chip for each active facet in order.
  └─> useLibraryGroup(): UseLibraryGroupResult [projects/lexico/lexico-web/src/components/library-page/hooks/use-library-group/use-library-group.ts:18]
     ↳ Words, orders and toggles the library's group attributes.
    └─> useMemo(…)(…): { describeGroup: (field: LibraryGroupField) => string; groupHeading: (row: Readonly<LibraryAuthorRow>, groups: readonly LibraryGroupField[]) => null | string; reorderGroups: (groups: readonly LibraryGroupField[], order: readonly string[]) => LibraryGroupField[]; toggleGroup: (groups: readonly LibraryGroupField[], fi... [projects/lexico/lexico-web/src/components/library-page/hooks/use-library-group/use-library-group.ts:24]
```

**59. `LibraryPaging`** — depth ≥ 3 · orphan-root

```text
🚀 LibraryPaging(properties: Readonly<LibraryPagingProperties>): ReactNode [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-paging/library-paging.tsx:45]
   ↳ The Page button and its menu of authors per page and the page to show, joined to previous and next buttons around the…
  └─> useLibraryPaging(): UseLibraryPagingResult [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-paging/hooks/use-library-paging/use-library-paging.ts:10]
     ↳ Writes the range a page shows and lists the pages.
    └─> useMemo(…)(…): { formatRange: (page: number, limit: number, totalCount: number) => string; listPages: (pageCount: number) => number[]; } [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-paging/hooks/use-library-paging/use-library-paging.ts:16]
```

**60. `LibrarySearch`** — depth ≥ 3 · orphan-root

```text
🚀 LibrarySearch(properties: Readonly<LibrarySearchProperties>): ReactNode [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-search/library-search.tsx:33]
   ↳ The library's search box.
  └─> useDebounce(): UseDebounceResult [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-search/hooks/use-debounce/use-debounce.ts:10]
     ↳ Wraps a function so it runs once calls stop.
    └─> useMemo(…)(…): { debounce: <TArgument>(action: (argument: TArgument) => void, delayMilliseconds: number) => { cancel: () => void; } & ((argument: TArgument) => void); } [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-search/hooks/use-debounce/use-debounce.ts:16]
```

**61. `reorderSorts`** — depth 3 · orphan-root

```text
🚀 reorderSorts(…): LibrarySortEntry[] [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-sort/hooks/use-library-sort/use-library-sort.ts:38]
   ↳ The sorts in the order the fields are given, dropping a sort the order leaves out and a field not sorted.
  └─> flatMap(…)(this: undefined, value: string): LibrarySortEntry[] [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-sort/hooks/use-library-sort/use-library-sort.ts:42]
    └─> find(…)({ field }: LibrarySortEntry): boolean [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-sort/hooks/use-library-sort/use-library-sort.ts:44]
```

**62. `LibrarySort`** — depth ≥ 3 · orphan-root

```text
🚀 LibrarySort(properties: Readonly<LibrarySortProperties>): ReactNode [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-sort/library-sort.tsx:35]
   ↳ The Sort button with its searchable checklist of attributes, joined to a chip for each active sort in the order they…
  └─> useLibrarySort(): UseLibrarySortResult [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-sort/hooks/use-library-sort/use-library-sort.ts:19]
     ↳ Words, flips, orders and toggles the library's sorts.
    └─> useMemo(…)(…): { describeSort: (sort: LibrarySortField) => LibrarySortDescription; flipSort: (sorts: readonly LibrarySortEntry[], field: LibrarySortField) => LibrarySortEntry[]; reorderSorts: (sorts: readonly LibrarySortEntry[], order: readonly string[]) => LibrarySortEntry[]; toggleSort: (sorts: readonly LibrarySortEntry[], field... [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-sort/hooks/use-library-sort/use-library-sort.ts:25]
```

**63. `FontSizeControl`** — depth 3 · orphan-root

```text
🚀 FontSizeControl(properties: Readonly<FontSizeControlProperties>): ReactNode [projects/lexico/lexico-web/src/components/reader/components/font-size-control/font-size-control.tsx:32]
   ↳ The Display button and its menu, which makes the reader's text smaller or larger.
  └─> useFontSize(): UseFontSizeResult [projects/lexico/lexico-web/src/components/reader/hooks/use-font-size/use-font-size.ts:13]
     ↳ Reads, steps and writes the reader's font size.
    └─> useMemo(…)(…): { readFontSize: () => FontSize | undefined; stepFontSize: (size: FontSize, step: -1 | 1) => FontSize; writeFontSize: (size: FontSize) => void; } [projects/lexico/lexico-web/src/components/reader/hooks/use-font-size/use-font-size.ts:19]
```

**64. `ReaderHint`** — depth ≥ 3 · orphan-root

```text
🚀 ReaderHint(properties: Readonly<ReaderHintProperties>): ReactNode [projects/lexico/lexico-web/src/components/reader/components/reader-hint/reader-hint.tsx:29]
   ↳ A one-time note that the words of a text are clickable, remembered per browser once dismissed.
  └─> useReaderHint(): UseReaderHintResult [projects/lexico/lexico-web/src/components/reader/components/reader-hint/hooks/use-reader-hint/use-reader-hint.ts:12]
     ↳ Reads and marks the reader's dismissed hint.
    └─> useMemo(…)(): { isHintSeen: () => boolean; markHintSeen: () => void; } [projects/lexico/lexico-web/src/components/reader/components/reader-hint/hooks/use-reader-hint/use-reader-hint.ts:18]
```

**65. `ReaderHistory`** — depth ≥ 3 · orphan-root

```text
🚀 ReaderHistory(properties: Readonly<ReaderHistoryProperties>): ReactNode [projects/lexico/lexico-web/src/components/reader/components/reader-history/reader-history.tsx:47]
   ↳ The history sidebar: a scrolling card on the right edge that opens by pushing the page aside, with no overlay.
  └─> useEntryKind(): UseEntryKindResult [projects/lexico/lexico-web/src/components/reader/hooks/use-entry-kind/use-entry-kind.ts:15]
     ↳ Tells whether a history entry is a lookup or a text opening.
    └─> useMemo(…)(…): { isLookupEntry: (entry: HistoryEntry) => entry is LookupEntry; isTextEntry: (entry: HistoryEntry) => entry is TextEntry; } [projects/lexico/lexico-web/src/components/reader/hooks/use-entry-kind/use-entry-kind.ts:21]
```

**66. `WordCard`** — depth ≥ 3 · orphan-root

```text
🚀 WordCard(properties: Readonly<WordCardProperties>): ReactNode [projects/lexico/lexico-web/src/components/reader/components/reader-lines/components/reader-line/components/word-card/word-card.tsx:43]
   ↳ A clicked word and the card beside it, which looks the word up the first time the reader opens it: its lemma, form,…
  └─> useWordCard(): UseWordCardResult [projects/lexico/lexico-web/src/components/reader/components/reader-lines/components/reader-line/components/word-card/hooks/use-word-card/use-word-card.ts:16]
     ↳ Chooses, words and lists the readings of a word card.
    └─> useMemo(…)(…): { chooseCandidate: (candidates: null | WordCandidate[], chosen: null | number) => undefined | WordCandidate; describeStatus: (candidates: null | WordCandidate[], hasFailed: boolean) => null | WordCardStatus; highlightProperties: (isHighlighted: boolean) => { className?: string; "data-highlighted"?: "true"; }; listRe... [projects/lexico/lexico-web/src/components/reader/components/reader-lines/components/reader-line/components/word-card/hooks/use-word-card/use-word-card.ts:22]
```

**67. `SlugPage`** — depth ≥ 2 · declared

```text
🚀 SlugPage(): ReactNode [projects/lexico/lexico-web/src/routes/texts/$slug.tsx:64]
   ↳ The reader page on a neutral surface, which collapses the application sidebar while it is open and starts over whenever…
  └─> useEffect(…)(): void [projects/lexico/lexico-web/src/routes/texts/$slug.tsx:77]
```

**68. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/lexico/lexico-web/configuration/vite.config.mts:41]
  └─> use(…)(…): void [projects/lexico/lexico-web/configuration/vite.config.mts:48]
```

**69. `ApplicationSidebar`** — depth 2 · orphan-root

```text
🚀 ApplicationSidebar(properties: Readonly<ApplicationSidebarProperties>): ReactNode [projects/lexico/lexico-web/src/components/application-sidebar/application-sidebar.tsx:36]
   ↳ Collapsible rail with the brand in its header, labelled navigation, and a collapse toggle in its footer.
  └─> map(…)(item: NavigationItem): JSX.Element [projects/lexico/lexico-web/src/components/application-sidebar/application-sidebar.tsx:93]
```

**70. `listSections`** — depth 2 · orphan-root

```text
🚀 listSections(result: LexemeResult, parts: ReadonlySet<string>): LexemePart[] [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-sections/hooks/use-lexeme-sections/use-lexeme-sections.ts:29]
   ↳ The selected sections the lexeme has something to show in, in the card's order.
  └─> map(…)([part]: [LexemePart, boolean]): LexemePart [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-sections/hooks/use-lexeme-sections/use-lexeme-sections.ts:42]
```

**71. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(case_: string, number: string): string[] [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/adjective-forms/adjective-forms.tsx:109]
  └─> map(…)(row: AdjectiveFormRow): string [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/adjective-forms/adjective-forms.tsx:112]
```

**72. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(case_: string, number: string): string[] [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/noun-forms/noun-forms.tsx:58]
  └─> map(…)(row: NounFormRow): string [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/noun-forms/noun-forms.tsx:61]
```

**73. `AxisTabs`** — depth 2 · orphan-root

```text
🚀 AxisTabs(properties: Readonly<AxisTabsProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/components/axis-tabs/axis-tabs.tsx:26]
   ↳ One row of tabs for a conjugation axis, such as moods, each tab a colored pill and carrying its full name for hover.
  └─> map(…)(option: string): JSX.Element [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/components/axis-tabs/axis-tabs.tsx:58]
```

**74. `lookup`** — depth ≥ 2 · orphan-root

```text
🚀 lookup(row: string, column: string): string[] [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:54]
  └─> map(…)(form: VerbFormRow): string [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:61]
```

**75. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(person: string, number: string): string[] [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/verb-forms.tsx:107]
  └─> map(…)(row: VerbFormRow): string [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/verb-forms.tsx:112]
```

**76. `FormsOfKind`** — depth 2 · orphan-root

```text
🚀 FormsOfKind(properties: Readonly<FormsOfKindProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/forms-of-kind.tsx:25]
   ↳ The table for the kind of forms a lexeme turned out to have, or a note that it has none.
  └─> filter(…)(row: LexemeFormRow): boolean [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/forms-of-kind.tsx:33]
```

**77. `LexemeForms`** — depth 2 · orphan-root

```text
🚀 LexemeForms(properties: Readonly<LexemeFormsProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/lexeme-forms.tsx:31]
   ↳ A lexeme's declension or conjugation, folded away until opened; its forms load on first open through the route's loader.
  └─> useEffect(…)(): () => void | undefined [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/lexeme-forms.tsx:76]
```

**78. `LexemePronunciations`** — depth 2 · orphan-root

```text
🚀 LexemePronunciations(properties: Readonly<LexemePronunciationsProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-sections/components/lexeme-pronunciations/lexeme-pronunciations.tsx:25]
   ↳ How a lexeme is pronounced in each variant of Latin that has a transcription, such as classical and ecclesiastical,…
  └─> map(…)({ phonetic, variant }: LexemePronunciation): JSX.Element [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-sections/components/lexeme-pronunciations/lexeme-pronunciations.tsx:58]
```

**79. `countClipped`** — depth 2 · orphan-root

```text
🚀 countClipped(list: HTMLElement): number [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-sections/components/lexeme-translations/hooks/use-clipped-count/use-clipped-count.ts:18]
   ↳ How many of a list's items end below its first two lines.
  └─> filter(…)(item: Element): boolean [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-sections/components/lexeme-translations/hooks/use-clipped-count/use-clipped-count.ts:24]
```

**80. `LexemeSections`** — depth ≥ 2 · orphan-root

```text
🚀 LexemeSections(properties: Readonly<LexemeSectionsProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-sections/lexeme-sections.tsx:34]
   ↳ The sections below a lexeme's heading: meaning, inflected forms, pronunciation, and origin, each only when selected and…
  └─> useLexemeSections(): UseLexemeSectionsResult [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-sections/hooks/use-lexeme-sections/use-lexeme-sections.ts:11]
     ↳ Says which sections sit below a lexeme card's heading, so whatever draws them and whatever opens onto them agree.
```

**81. `collapseMatches`** — depth 2 · orphan-root

```text
🚀 collapseMatches(…): { hidden: string[]; shown: MatchedForm[]; } [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-matched-forms/hooks/use-matched-forms/use-matched-forms.ts:21]
   ↳ Folds readings beyond a maximum away, returning those shown and hidden.
  └─> map(…)(group: string[]): string [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-matched-forms/hooks/use-matched-forms/use-matched-forms.ts:36]
```

**82. `LexemeCard`** — depth ≥ 2 · orphan-root

```text
🚀 LexemeCard(properties: Readonly<LexemeCardProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme-card/lexeme-card.tsx:31]
   ↳ One dictionary entry: its parts, inflection, pronunciation, meaning, and origin, plus the inflected forms the search…
  └─> useLexemeWords(): UseLexemeWordsResult [projects/lexico/lexico-web/src/components/lexeme-card/hooks/use-lexeme-words/use-lexeme-words.ts:9]
     ↳ Words a lexeme's heading, frequency and part of speech.
```

**83. `readLookupHistory`** — depth 2 · orphan-root

```text
🚀 readLookupHistory(): HistoryEntry[] [projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/hooks/use-history-store/hooks/use-history-storage/use-history-storage.ts:25]
   ↳ The stored history, or none when storage is missing or invalid.
  └─> flatMap(…)(…): ({ definition: string | null; form: string; kind: "lookup"; lexemeId?: string | null | undefined; line: number; recordedAt: number; slug: string; title?: string | undefined; token: number; word: string; } | { ...; } | { ...; })[] [projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/hooks/use-history-store/hooks/use-history-storage/use-history-storage.ts:36]
```

**84. `recordText`** — depth ≥ 2 · orphan-root

```text
🚀 recordText(…): ({ definition: string | null; form: string; kind: "lookup"; lexemeId?: string | null | undefined; line: number; recordedAt: number; slug: string; title?: string | undefined; token: number; word: string; } | { ...; } | { ...; })[] [projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/hooks/use-history-store/use-history-store.ts:38]
   ↳ Puts a text opening first, unless it repeats the newest entry.
  └─> capped(entries: HistoryEntry[]): HistoryEntry[] [projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/hooks/use-history-store/use-history-store.ts:34]
     ↳ Keeps the newest entries up to the shared cap.
```

**85. `toResultsShape`** — depth ≥ 2 · orphan-root

```text
🚀 toResultsShape(…): { depth: number; headers: { name: string; slug: string; }[]; } [projects/lexico/lexico-web/src/components/dictionary-page/hooks/use-results-shape/use-results-shape.ts:19]
  └─> expandFacets(…): string[] [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/attribute-index.utilities.ts:9]
     ↳ A grouping's facets or a sort's fields as the APIs count them: a root as its attributes, disabled too, each once.
```

**86. `toUnknownError`** — depth ≥ 2 · orphan-root

```text
🚀 toUnknownError(…): ApiError | undefined [projects/lexico/lexico-web/src/components/dictionary-page/hooks/use-results-shape/use-results-shape.ts:55]
   ↳ A slug the query names that the catalog lacks, as the API's error.
  └─> ApiError.constructor(message: string, code: string | undefined, status?: number): ApiError [projects/common/presentation/src/components/querying/query-client/query-client.constants.ts:9]
```

**87. `toLine`** — depth 2 · orphan-root

```text
🚀 toLine(result: LexemeResult, isOpen: boolean): string | undefined [projects/lexico/lexico-web/src/components/dictionary-page/hooks/use-lemma-cells/use-lemma-cells.ts:33]
  └─> joinTranslations({ translations }: LexemeResult, isOpen: boolean): string [projects/lexico/lexico-web/src/components/dictionary-page/hooks/use-lemma-cells/use-lemma-cells.ts:45]
     ↳ The translations on one line; an open row's section says them instead.
```

**88. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(result: LexemeResult, isOpen: boolean): JSX.Element [projects/lexico/lexico-web/src/components/dictionary-page/dictionary-page.tsx:138]
  └─> map(…)({ slug, text }: { slug: string; text: string | undefined; }): JSX.Element [projects/lexico/lexico-web/src/components/dictionary-page/dictionary-page.tsx:154]
```

**89. `loader`** — depth 2 · orphan-root

```text
🚀 loader(…): void [projects/lexico/lexico-web/src/routes/dictionary/route.tsx:53]
  └─> catch(…)(): void [projects/lexico/lexico-web/src/routes/dictionary/route.tsx:59]
```

**90. `highlightSegments`** — depth 2 · orphan-root

```text
🚀 highlightSegments(…): HighlightSegment[] [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-highlight/hooks/use-library-highlight/use-library-highlight.ts:20]
   ↳ Splits a value at the match ranges the API reported.
  └─> from(…)(): boolean [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-highlight/hooks/use-library-highlight/use-library-highlight.ts:25]
```

**91. `previewOf`** — depth 2 · orphan-root

```text
🚀 previewOf(works: readonly LibraryTextRow[], workCount: number): string [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/hooks/use-library-author-card/use-library-author-card.ts:31]
   ↳ A card's works as one bullet-separated line, each title once.
  └─> map(…)(…): string [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/hooks/use-library-author-card/use-library-author-card.ts:35]
```

**92. `countsOf`** — depth 2 · orphan-root

```text
🚀 countsOf(text: LibraryTextRow["text"]): string [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/hooks/use-library-author-card/use-library-author-card.ts:55]
   ↳ A Text's line and word counts as one string.
  └─> filter(…)(part: string): boolean [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/hooks/use-library-author-card/use-library-author-card.ts:60]
```

**93. `LibraryNumberGrid`** — depth 2 · orphan-root

```text
🚀 LibraryNumberGrid(properties: Readonly<LibraryNumberGridProperties>): ReactNode [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/components/library-number-range/library-number-grid.tsx:24]
   ↳ Numbered Texts as a wrapping grid of small round buttons, each linking to its Text in the Reader.
  └─> map(…)({ label, row }: LibraryNumbered): JSX.Element [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/components/library-number-range/library-number-grid.tsx:46]
```

**94. `LibraryNumberRange`** — depth 2 · orphan-root

```text
🚀 LibraryNumberRange(properties: Readonly<LibraryNumberRangeProperties>): ReactNode [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/components/library-number-range/library-number-range.tsx:32]
   ↳ One range of a long numbered run, such as "Carmina 21–40", that opens into its round buttons.
  └─> some(…)({ row }: LibraryNumbered): boolean [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/components/library-number-range/library-number-range.tsx:40]
```

**95. `mergeRows`** — depth 2 · orphan-root

```text
🚀 mergeRows(…): { childCount: number; matches: Array<{ field: string; start: number; end: number; }>; text: { id: string; slug: string; title: string; type: string; collection: TextCollection | null; edition: string | null; editors: string | null; findSpot: string | null; inscriptionType: string | null; material: string | null; pro... [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/hooks/use-library-text-tree/use-library-text-tree.ts:107]
   ↳ Appends the rows a page brought, skipping any already held.
  └─> map(…)(…): string [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/hooks/use-library-text-tree/use-library-text-tree.ts:111]
```

**96. `handleOpenChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleOpenChange(open: boolean): void [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/components/library-text-node/library-text-node.tsx:60]
  └─> setHasOpened(…)(opened: boolean): boolean [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/components/library-text-node/library-text-node.tsx:62]
```

**97. `LibraryAuthorTexts`** — depth 2 · orphan-root

```text
🚀 LibraryAuthorTexts(properties: Readonly<LibraryAuthorTextsProperties>): ReactNode [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/library-author-texts.tsx:34]
   ↳ The works an expanded Author card lists as a hierarchy, with a button that pages in the author's remaining works when…
  └─> useLibraryTexts(): UseLibraryTextsResult [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/hooks/use-library-texts/use-library-texts.ts:25]
     ↳ Reads an author's works and a work's parts.
```

**98. `handleCardClick`** — depth ≥ 2 · orphan-root

```text
🚀 handleCardClick(event: MouseEvent<HTMLElement>): void [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/library-author-card.tsx:71]
  └─> setExpanded(…)(open: boolean): boolean [projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/library-author-card.tsx:79]
```

**99. `[LibraryGroupField.Era]`** — depth 2 · orphan-root

```text
🚀 [LibraryGroupField.Era](…): "Archaic" | "Classical" | "Imperial" | "Late" | "Medieval" | "Neo-Latin" | "No era" [projects/lexico/lexico-web/src/components/library-page/hooks/use-library-group/use-library-group.constants.ts:42]
  └─> find(…)(…): boolean [projects/lexico/lexico-web/src/components/library-page/hooks/use-library-group/use-library-group.constants.ts:43]
```

**100. `toggleGroup`** — depth 2 · orphan-root

```text
🚀 toggleGroup(…): LibraryGroupField[] [projects/lexico/lexico-web/src/components/library-page/hooks/use-library-group/use-library-group.ts:26]
   ↳ Adds an attribute as the innermost group, or removes it.
  └─> filter(…)(_: LibraryGroupField, index: number): boolean [projects/lexico/lexico-web/src/components/library-page/hooks/use-library-group/use-library-group.ts:31]
```

**101. `reorderGroups`** — depth 2 · orphan-root

```text
🚀 reorderGroups(…): LibraryGroupField[] [projects/lexico/lexico-web/src/components/library-page/hooks/use-library-group/use-library-group.ts:37]
   ↳ The facets in the order the attributes are given, dropping any not grouped.
  └─> flatMap(…)(this: undefined, value: string): LibraryGroupField[] [projects/lexico/lexico-web/src/components/library-page/hooks/use-library-group/use-library-group.ts:41]
```

**102. `groupHeading`** — depth ≥ 2 · orphan-root

```text
🚀 groupHeading(…): string | null [projects/lexico/lexico-web/src/components/library-page/hooks/use-library-group/use-library-group.ts:48]
   ↳ The heading an author falls under: one value per group.
  └─> map(…)(group: LibraryGroupField): string [projects/lexico/lexico-web/src/components/library-page/hooks/use-library-group/use-library-group.ts:54]
```

**103. `pageNumbers`** — depth 2 · orphan-root

```text
🚀 pageNumbers(page: number, pageCount: number): ("gap" | number)[] [projects/lexico/lexico-web/src/components/library-page/hooks/use-library-pagination/use-library-pagination.ts:23]
   ↳ The page numbers to offer, with a gap where pages are skipped.
  └─> filter(…)(candidate: number): boolean [projects/lexico/lexico-web/src/components/library-page/hooks/use-library-pagination/use-library-pagination.ts:31]
```

**104. `moveValue`** — depth 2 · orphan-root

```text
🚀 moveValue(values: readonly string[], index: number, offset: -1 | 1): string[] [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/hooks/use-move-value/use-move-value.ts:20]
   ↳ The values with the one at an index moved by an offset, or unchanged when it would leave the list.
  └─> map(…)(value: string, position: number): string [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/hooks/use-move-value/use-move-value.ts:32]
```

**105. `toFilterQuery`** — depth 2 · orphan-root

```text
🚀 toFilterQuery(filters: Readonly<LibraryFilterParameters>): FilterQuery [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/hooks/use-library-toolbar/hooks/use-filter-query/use-filter-query.ts:70]
   ↳ Builds the filter tree the URL's filters describe, one rule each.
  └─> toRule(key: string, operators: readonly FilterOperator[], value: unknown): FilterRule [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/hooks/use-library-toolbar/hooks/use-filter-query/use-filter-query.ts:40]
     ↳ A rule on one field, using that field's only operator.
```

**106. `listPages`** — depth 2 · orphan-root

```text
🚀 listPages(pageCount: number): number[] [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-paging/hooks/use-library-paging/use-library-paging.ts:20]
   ↳ The page numbers a library of this many pages offers, at least the first.
  └─> from(…)(_: unknown, index: number): number [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-paging/hooks/use-library-paging/use-library-paging.ts:23]
```

**107. `debounced`** — depth ≥ 2 · orphan-root

```text
🚀 debounced(argument: TArgument): void [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-search/hooks/use-debounce/use-debounce.ts:23]
  └─> setTimeout(…)(): void [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-search/hooks/use-debounce/use-debounce.ts:25]
```

**108. `leavesOf`** — depth 2 · orphan-root

```text
🚀 leavesOf(fields: readonly LibrarySortField[]): LibraryOption[] [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-sort/library-sort.constants.ts:89]
   ↳ The leaves of one category, in the order given.
  └─> flatMap(…)(this: undefined, field: LibrarySortField): never[] | LibraryOption [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-sort/library-sort.constants.ts:92]
```

**109. `toggleSort`** — depth 2 · orphan-root

```text
🚀 toggleSort(…): LibrarySortEntry[] [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-sort/hooks/use-library-sort/use-library-sort.ts:27]
   ↳ Adds an attribute as the last sort, or removes it.
  └─> some(…)(entry: LibrarySortEntry): boolean [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-sort/hooks/use-library-sort/use-library-sort.ts:31]
```

**110. `flipSort`** — depth 2 · orphan-root

```text
🚀 flipSort(…): LibrarySortEntry[] [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-sort/hooks/use-library-sort/use-library-sort.ts:50]
   ↳ Reverses one attribute's sort direction, leaving the order alone.
  └─> map(…)(entry: LibrarySortEntry): LibrarySortEntry [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-sort/hooks/use-library-sort/use-library-sort.ts:54]
```

**111. `describeSort`** — depth 2 · orphan-root

```text
🚀 describeSort(sort: LibrarySortField): LibrarySortDescription [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-sort/hooks/use-library-sort/use-library-sort.ts:69]
   ↳ The icon and wording of a sort's attribute, wording falling back to the field.
  └─> find(…)({ field }: LibrarySortOption): boolean [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-sort/hooks/use-library-sort/use-library-sort.ts:70]
```

**112. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(value: string): void [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-sort/library-sort.tsx:68]
  └─> handleToggle(field: LibrarySortField): void [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-sort/library-sort.tsx:51]
```

**113. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(offset: -1 | 1): void [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-sort/library-sort.tsx:90]
  └─> map(…)(entry: LibrarySortEntry): LibrarySortField [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-sort/library-sort.tsx:95]
```

**114. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-sort/library-sort.tsx:102]
  └─> handleToggle(field: LibrarySortField): void [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-sort/library-sort.tsx:51]
```

**115. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-sort/library-sort.tsx:105]
  └─> handleFlip(field: LibrarySortField): void [projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-sort/library-sort.tsx:48]
```

**116. `readFontSize`** — depth 2 · orphan-root

```text
🚀 readFontSize(): FontSize | undefined [projects/lexico/lexico-web/src/components/reader/hooks/use-font-size/use-font-size.ts:37]
   ↳ The font size this browser chose, or undefined.
  └─> find(…)(size: FontSize): boolean [projects/lexico/lexico-web/src/components/reader/hooks/use-font-size/use-font-size.ts:41]
```

**117. `describeFacts`** — depth ≥ 2 · orphan-root

```text
🚀 describeFacts(text: Readonly<ReaderText>): ReaderFact[] [projects/lexico/lexico-web/src/components/reader/components/reader-header/hooks/use-reader-header/use-reader-header.ts:24]
   ↳ The facts the header shows, each left out when empty.
  └─> flatMap(…)(…): { label: string; value: string; }[] [projects/lexico/lexico-web/src/components/reader/components/reader-header/hooks/use-reader-header/use-reader-header.ts:39]
```

**118. `WordDetail`** — depth 2 · orphan-root

```text
🚀 WordDetail(properties: Readonly<WordDetailProperties>): ReactNode [projects/lexico/lexico-web/src/components/reader/components/reader-lines/components/reader-line/components/word-card/components/word-detail/word-detail.tsx:21]
   ↳ The lemma, form, translations, and entry link of one candidate reading.
  └─> map(…)(translation: string, position: number): JSX.Element [projects/lexico/lexico-web/src/components/reader/components/reader-lines/components/reader-line/components/word-card/components/word-detail/word-detail.tsx:54]
```

**119. `summarizeLookup`** — depth 2 · orphan-root

```text
🚀 summarizeLookup(…): WordCardLookup [projects/lexico/lexico-web/src/components/reader/components/reader-lines/components/reader-line/components/word-card/hooks/use-word-card/use-word-card.ts:37]
   ↳ What the history keeps of a finished lookup: reading or note.
  └─> chooseCandidate(…): { definition: string | null; description: string; lemma: string; lexemeId: string; partOfSpeech: string; translations: Array<string>; } | undefined [projects/lexico/lexico-web/src/components/reader/components/reader-lines/components/reader-line/components/word-card/hooks/use-word-card/use-word-card.ts:24]
     ↳ The reading the card shows: the only one, or the chosen.
```

**120. `listReadings`** — depth 2 · orphan-root

```text
🚀 listReadings(candidates: WordCandidate[]): WordCardReading[] [projects/lexico/lexico-web/src/components/reader/components/reader-lines/components/reader-line/components/word-card/hooks/use-word-card/use-word-card.ts:64]
   ↳ Numbers each reading with its position and a unique key.
  └─> map(…)(…): { candidate: { definition: string | null; description: string; lemma: string; lexemeId: string; partOfSpeech: string; translations: Array<string>; }; key: string; position: number; } [projects/lexico/lexico-web/src/components/reader/components/reader-lines/components/reader-line/components/word-card/hooks/use-word-card/use-word-card.ts:67]
```

**121. `handleOpenChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleOpenChange(isOpening: boolean): void [projects/lexico/lexico-web/src/components/reader/components/reader-lines/components/reader-line/components/word-card/word-card.tsx:64]
  └─> then(…)(…): void [projects/lexico/lexico-web/src/components/reader/components/reader-lines/components/reader-line/components/word-card/word-card.tsx:78]
```

**122. `ReaderLine`** — depth 2 · orphan-root

```text
🚀 ReaderLine(properties: Readonly<ReaderLineProperties>): ReactNode [projects/lexico/lexico-web/src/components/reader/components/reader-lines/components/reader-line/reader-line.tsx:28]
   ↳ One line of a text: its label, then each word as a button that opens its word card and each punctuation mark as plain…
  └─> map(…)(…): { id: string; index: number; data: string; isPunctuation: boolean; } [projects/lexico/lexico-web/src/components/reader/components/reader-lines/components/reader-line/reader-line.tsx:42]
```

**123. `textDraft`** — depth 2 · orphan-root

```text
🚀 textDraft(text: Readonly<ReaderText>): TextDraft [projects/lexico/lexico-web/src/components/reader/hooks/use-reader-history/hooks/use-reader-lines/use-reader-lines.ts:26]
   ↳ What the history keeps of a text the reader opened.
  └─> describeOrigin(text: Readonly<ReaderText>): string [projects/lexico/lexico-web/src/components/reader/hooks/use-reader-history/hooks/use-reader-lines/use-reader-lines.ts:20]
     ↳ Names a text for a history entry: parent work, then title.
```

**124. `getRouter`** — depth 2 · orphan-root

```text
🚀 getRouter(): Router<typeof routeTree> [projects/lexico/lexico-web/src/router.tsx:13]
   ↳ Creates the application router, which TanStack Start calls once per request on the server and once on the client.
  └─> createQueryClient(): QueryClient [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:51]
     ↳ Makes the client that keeps each read, shares those in flight and retries what may pass.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `narrow` | 8 | `filter(…)`, `filter(…)`, `pick`, `filter(…)`, `filter(…)`, `filter(…)`, `filter(…)`, `filter(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:110` |
| `useDictionaryQuery` | 8 | `useQueryCatalog`, `useQuerySlices`, `useResultsShape`, `useResults`, `useOpenPaths`, `useLookupHistory`, `findSearch`, `useEffect(…)` | `projects/lexico/lexico-web/src/components/dictionary-page/hooks/use-dictionary-query/use-dictionary-query.ts:29` |
| `useLookupHistory` | 7 | `useHistoryStore`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useEffect(…)` | `projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/use-lookup-history.ts:23` |

<details>
<summary>224 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `DictionaryPage` | 7 | `useLexemeSections`, `useLexemeWords`, `useFormLoader`, `useDictionaryFailure`, `useDictionaryReads`, `useDictionaryQuery`, `useLemmaCells` | `projects/lexico/lexico-web/src/components/dictionary-page/dictionary-page.tsx:50` |
| `useReaderHistory` | 7 | `useEntryKind`, `useReaderLines`, `useLookupHistory`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useEffect(…)` | `projects/lexico/lexico-web/src/components/reader/hooks/use-reader-history/use-reader-history.ts:23` |
| `AdjectiveForms` | 6 | `filter(…)`, `filter(…)`, `filter(…)`, `map(…)`, `map(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/adjective-forms/adjective-forms.tsx:41` |
| `toLexemeResult` | 6 | `toLexemeForms`, `describeMatch`, `matchForms`, `flatMap(…)`, `toPronunciations`, `map(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/hooks/use-lexeme-results/use-lexeme-results.ts:120` |
| `ReaderLines` | 6 | `useMergedLines`, `useCallback(…)`, `useEffect(…)`, `useEffect(…)`, `useEffect(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/reader/components/reader-lines/reader-lines.tsx:40` |
| `Reader` | 6 | `useFontSize`, `useReaderHistory`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useEffect(…)` | `projects/lexico/lexico-web/src/components/reader/reader.tsx:36` |
| `RoutePage` | 5 | `useHistoryList`, `useEntryKind`, `useLookupHistory`, `useCallback(…)`, `map(…)` | `projects/lexico/lexico-web/src/routes/history/route.tsx:36` |
| `WordCard` | 5 | `useWordCandidates`, `useWordCard`, `useEffect(…)`, `useEffect(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/reader/components/reader-lines/components/reader-line/components/word-card/word-card.tsx:43` |
| `matchForms` | 4 | `flatMap(…)`, `normalize`, `flatMap(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/hooks/use-lexeme-results/use-lexeme-results.ts:59` |
| `useCallback(…)` | 4 | `readApi`, `toApiQuery`, `findSearch`, `map(…)` | `projects/lexico/lexico-web/src/components/dictionary-page/hooks/use-dictionary-reads/use-dictionary-reads.ts:57` |
| `LibraryTextChildren` | 4 | `useLibraryTexts`, `useLibraryTextTree`, `useCallback(…)`, `useEffect(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/components/library-text-children/library-text-children.tsx:37` |
| `Masonry` | 4 | `useMasonryKey`, `from(…)`, `useEffect(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/masonry/masonry.tsx:25` |
| `LibrarySort` | 4 | `useLibrarySort`, `useMoveValue`, `map(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-sort/library-sort.tsx:35` |
| `LibraryToolbar` | 4 | `useLibraryToolbar`, `useState(…)`, `map(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/library-toolbar.tsx:62` |
| `findSearch` | 3 | `filter(…)`, `find(…)`, `find(…)` | `projects/lexico/lexico-web/src/components/dictionary-page/dictionary-page.utilities.ts:28` |
| `NounForms` | 3 | `filter(…)`, `map(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/noun-forms/noun-forms.tsx:27` |
| `tabulate` | 3 | `axis`, `map(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:39` |
| `nonFiniteSections` | 3 | `filter(…)`, `tabulate`, `ofKind` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:68` |
| `LexemeTranslations` | 3 | `useClippedCount`, `useCallback(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-sections/components/lexeme-translations/lexeme-translations.tsx:29` |
| `useHistoryStore` | 3 | `useHistoryStorage`, `useEntryKind`, `useMemo(…)` | `projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/hooks/use-history-store/use-history-store.ts:21` |
| `toResultsShape` | 3 | `expandFacets`, `map(…)`, `filter(…)` | `projects/lexico/lexico-web/src/components/dictionary-page/hooks/use-results-shape/use-results-shape.ts:19` |
| `useDictionaryReads` | 3 | `useLexemeResults`, `useCallback(…)`, `useCallback(…)` | `projects/lexico/lexico-web/src/components/dictionary-page/hooks/use-dictionary-reads/use-dictionary-reads.ts:33` |
| `attributeLine` | 3 | `joinFields`, `map(…)`, `filter(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/hooks/use-library-author-card/use-library-author-card.ts:94` |
| `getLibrary` | 3 | `readApi`, `toFilters`, `toSort` | `projects/lexico/lexico-web/src/components/library-page/library-page.utilities.ts:24` |
| `getLibraryWorks` | 3 | `readApi`, `toFilters`, `toSort` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/hooks/use-library-texts/use-library-texts.ts:60` |
| `splitLevel` | 3 | `numberedOf`, `sort(…)`, `rangeLabel` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/hooks/use-library-text-tree/use-library-text-tree.ts:73` |
| `LibraryTextTree` | 3 | `useLibraryTextTree`, `map(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/library-text-tree.tsx:32` |
| `pageNumbers` | 3 | `filter(…)`, `from(…)`, `flatMap(…)` | `projects/lexico/lexico-web/src/components/library-page/hooks/use-library-pagination/use-library-pagination.ts:23` |
| `createLibraryFilterFields` | 3 | `map(…)`, `list`, `map(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/hooks/use-library-toolbar/hooks/use-filter-fields/use-filter-fields.ts:53` |
| `useLibraryToolbar` | 3 | `useFilterFields`, `useFilterQuery`, `useMemo(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/hooks/use-library-toolbar/use-library-toolbar.ts:16` |
| `LibraryGroup` | 3 | `useLibraryGroup`, `useMoveValue`, `map(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-group/library-group.tsx:33` |
| `LibraryPaging` | 3 | `useLibraryPaging`, `map(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-paging/library-paging.tsx:45` |
| `LibrarySearch` | 3 | `useDebounce`, `useMemo(…)`, `useEffect(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-search/library-search.tsx:33` |
| `LibraryPage` | 3 | `useLibraryPagination`, `some(…)`, `useLibraryPage` | `projects/lexico/lexico-web/src/components/library-page/library-page.tsx:36` |
| `ReaderHint` | 3 | `useReaderHint`, `useCallback(…)`, `useEffect(…)` | `projects/lexico/lexico-web/src/components/reader/components/reader-hint/reader-hint.tsx:29` |
| `HistoryLexeme` | 3 | `useHistoryLexeme`, `useCallback(…)`, `useEffect(…)` | `projects/lexico/lexico-web/src/components/reader/components/reader-history/components/history-list/components/history-lexeme/history-lexeme.tsx:29` |
| `HistoryList` | 3 | `useHistoryList`, `useEntryKind`, `map(…)` | `projects/lexico/lexico-web/src/components/reader/components/reader-history/components/history-list/history-list.tsx:31` |
| `ReaderHistory` | 3 | `useEntryKind`, `filter(…)`, `filter(…)` | `projects/lexico/lexico-web/src/components/reader/components/reader-history/reader-history.tsx:47` |
| `toReaderError` | 2 | `isPassingFailure`, `ApiError.constructor` | `projects/lexico/lexico-web/src/components/lexeme-card/lexeme-card.utilities.ts:40` |
| `toSearchQuery` | 2 | `validateDictionarySearch`, `map(…)` | `projects/lexico/lexico-web/src/components/dictionary-page/dictionary-page.utilities.ts:103` |
| `validateDictionarySearch` | 2 | `readQuery`, `map(…)` | `projects/lexico/lexico-web/src/components/dictionary-page/dictionary-page.utilities.ts:125` |
| `listSections` | 2 | `map(…)`, `filter(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-sections/hooks/use-lexeme-sections/use-lexeme-sections.ts:29` |
| `anonymous` | 2 | `map(…)`, `filter(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/adjective-forms/adjective-forms.tsx:109` |
| `anonymous` | 2 | `map(…)`, `filter(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/noun-forms/noun-forms.tsx:58` |
| `lookup` | 2 | `map(…)`, `filter(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:54` |
| `NonFiniteForms` | 2 | `useVerbForms`, `map(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/components/non-finite-forms/non-finite-forms.tsx:23` |
| `anonymous` | 2 | `map(…)`, `filter(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/verb-forms.tsx:107` |
| `FormsOfKind` | 2 | `filter(…)`, `filter(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/forms-of-kind.tsx:25` |
| `load` | 2 | `catch(…)`, `then(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/lexeme-forms.tsx:48` |
| `LexemeSections` | 2 | `useLexemeSections`, `map(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-sections/lexeme-sections.tsx:34` |
| `useLexemeHeader` | 2 | `useLexemeWords`, `useCallback(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-header/hooks/use-lexeme-header/use-lexeme-header.ts:21` |
| `describeInflection` | 2 | `findDescriber`, `filter(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-header/hooks/use-lexeme-header/use-lexeme-header.ts:86` |
| `LexemeMatchedForms` | 2 | `useMatchedForms`, `map(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-matched-forms/lexeme-matched-forms.tsx:27` |
| `LemmaHeading` | 2 | `useLexemeHeader`, `useLexemeWords` | `projects/lexico/lexico-web/src/components/dictionary-page/components/lemma-heading/lemma-heading.tsx:26` |
| `recordSearch` | 2 | `capped`, `filter(…)` | `projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/hooks/use-history-store/use-history-store.ts:67` |
| `recordLookup` | 2 | `capped`, `filter(…)` | `projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/hooks/use-history-store/use-history-store.ts:94` |
| `readFacet` | 2 | `readApi`, `toApiQuery` | `projects/lexico/lexico-web/src/components/dictionary-page/hooks/use-dictionary-reads/use-dictionary-reads.ts:88` |
| `toApiQuery` | 2 | `toQueryInput`, `filter(…)` | `projects/lexico/lexico-web/src/components/dictionary-page/hooks/use-dictionary-reads/use-dictionary-reads.ts:108` |
| `useFormLoader` | 2 | `useLexemeResults`, `useCallback(…)` | `projects/lexico/lexico-web/src/components/dictionary-page/hooks/use-form-loader/use-form-loader.ts:20` |
| `loader` | 2 | `catch(…)`, `toCatalogOptions` | `projects/lexico/lexico-web/src/routes/dictionary/route.tsx:53` |
| `RoutePage` | 2 | `useCatalogQuery`, `toCatalogOptions` | `projects/lexico/lexico-web/src/routes/dictionary/route.tsx:75` |
| `useHistoryList` | 2 | `useEntryKind`, `useMemo(…)` | `projects/lexico/lexico-web/src/components/reader/components/reader-history/components/history-list/hooks/use-history-list/use-history-list.ts:13` |
| `useHistoryCard` | 2 | `useEntryKind`, `useMemo(…)` | `projects/lexico/lexico-web/src/components/history-card/hooks/use-history-card/use-history-card.ts:13` |
| `HistoryCard` | 2 | `useHistoryList`, `useHistoryCard` | `projects/lexico/lexico-web/src/components/history-card/history-card.tsx:39` |
| `LibraryHighlight` | 2 | `useLibraryHighlight`, `map(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-highlight/library-highlight.tsx:27` |
| `formatYears` | 2 | `map(…)`, `filter(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/hooks/use-library-author-card/use-library-author-card.ts:48` |
| `toFilters` | 2 | `toRange`, `orNull` | `projects/lexico/lexico-web/src/components/library-page/library-page.utilities.ts:58` |
| `useLibraryTextTree` | 2 | `useTitleNumerals`, `useMemo(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/hooks/use-library-text-tree/use-library-text-tree.ts:19` |
| `mergeRows` | 2 | `map(…)`, `filter(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/hooks/use-library-text-tree/use-library-text-tree.ts:107` |
| `LibraryAuthorTexts` | 2 | `useLibraryTexts`, `useEffect(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/library-author-texts.tsx:34` |
| `LibraryAuthorCard` | 2 | `useLibraryAuthorCard`, `filter(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/library-author-card.tsx:49` |
| `useLibraryGrid` | 2 | `useLibraryGroup`, `useMemo(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/hooks/use-library-grid/use-library-grid.ts:17` |
| `LibraryGrid` | 2 | `useLibraryGrid`, `map(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/library-grid.tsx:31` |
| `LibraryPagination` | 2 | `useLibraryPagination`, `map(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-pagination/library-pagination.tsx:24` |
| `map(…)` | 2 | `list`, `toFacetOptions` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/hooks/use-library-toolbar/hooks/use-filter-fields/use-filter-fields.ts:85` |
| `toFilterParameters` | 2 | `toStrings`, `toBound` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/hooks/use-library-toolbar/hooks/use-filter-query/use-filter-query.ts:97` |
| `toggleSort` | 2 | `some(…)`, `filter(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-sort/hooks/use-library-sort/use-library-sort.ts:27` |
| `useLibraryPage` | 2 | `useCallback(…)`, `useCallback(…)` | `projects/lexico/lexico-web/src/components/library-page/hooks/use-library-page/use-library-page.ts:17` |
| `loader` | 2 | `getLibraryFacets`, `getLibrary` | `projects/lexico/lexico-web/src/routes/library/route.tsx:37` |
| `beforeLoad` | 2 | `readCatalog`, `toSearchQuery` | `projects/lexico/lexico-web/src/routes/search/route.tsx:18` |
| `useReaderHeader` | 2 | `useLibraryAuthorCard`, `useMemo(…)` | `projects/lexico/lexico-web/src/components/reader/components/reader-header/hooks/use-reader-header/use-reader-header.ts:15` |
| `ReaderHeader` | 2 | `useReaderHeader`, `map(…)` | `projects/lexico/lexico-web/src/components/reader/components/reader-header/reader-header.tsx:26` |
| `useHistoryLexeme` | 2 | `useLexemeResults`, `useCallback(…)` | `projects/lexico/lexico-web/src/components/reader/components/reader-history/components/history-list/components/history-lexeme/hooks/use-history-lexeme/use-history-lexeme.ts:25` |
| `useCallback(…)` | 2 | `findBestLemma`, `readApi` | `projects/lexico/lexico-web/src/components/reader/components/reader-history/components/history-list/components/history-lexeme/hooks/use-history-lexeme/use-history-lexeme.ts:33` |
| `useEffect(…)` | 2 | `then(…)`, `then(…)` | `projects/lexico/lexico-web/src/components/reader/components/reader-history/components/history-list/components/history-lexeme/history-lexeme.tsx:49` |
| `handleOpenChange` | 2 | `then(…)`, `then(…)` | `projects/lexico/lexico-web/src/components/reader/components/reader-lines/components/reader-line/components/word-card/word-card.tsx:64` |
| `ReaderLine` | 2 | `map(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/reader/components/reader-lines/components/reader-line/reader-line.tsx:28` |
| `useCallback(…)` | 2 | `getText`, `setLines(…)` | `projects/lexico/lexico-web/src/components/reader/components/reader-lines/reader-lines.tsx:66` |
| `loader` | 2 | `getText`, `failNotFound` | `projects/lexico/lexico-web/src/routes/texts/$slug.tsx:42` |
| `SlugPage` | 2 | `useEffect(…)`, `useEffect(…)` | `projects/lexico/lexico-web/src/routes/texts/$slug.tsx:64` |
| `anonymous` | 1 | `use(…)` | `projects/lexico/lexico-web/configuration/vite.config.mts:41` |
| `ApplicationSidebar` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/application-sidebar/application-sidebar.tsx:36` |
| `RootComponent` | 1 | `useEffect(…)` | `projects/lexico/lexico-web/src/routes/__root.tsx:93` |
| `useEffect(…)` | 1 | `subscribe(…)` | `projects/lexico/lexico-web/src/routes/__root.tsx:107` |
| `readApi` | 1 | `toReaderError` | `projects/lexico/lexico-web/src/components/lexeme-card/lexeme-card.utilities.ts:12` |
| `readCatalog` | 1 | `toCatalogOptions` | `projects/lexico/lexico-web/src/components/dictionary-page/dictionary-page.utilities.ts:43` |
| `queryFn` | 1 | `readApi` | `projects/lexico/lexico-web/src/components/dictionary-page/dictionary-page.utilities.ts:55` |
| `beforeLoad` | 1 | `validateDictionarySearch` | `projects/lexico/lexico-web/src/routes/index.tsx:13` |
| `useLexemeMatch` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-header/components/lexeme-match/hooks/use-lexeme-match/use-lexeme-match.ts:11` |
| `LexemeMatch` | 1 | `useLexemeMatch` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-header/components/lexeme-match/lexeme-match.tsx:30` |
| `useInflectionTag` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/inflection-tag/hooks/use-inflection-tag/use-inflection-tag.ts:17` |
| `InflectionTag` | 1 | `useInflectionTag` | `projects/lexico/lexico-web/src/components/lexeme-card/components/inflection-tag/inflection-tag.tsx:25` |
| `FormsTable` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/forms-table/forms-table.tsx:34` |
| `map(…)` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/forms-table/forms-table.tsx:57` |
| `map(…)` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/forms-table/forms-table.tsx:62` |
| `filter(…)` | 1 | `some(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/adjective-forms/adjective-forms.tsx:50` |
| `filter(…)` | 1 | `some(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/adjective-forms/adjective-forms.tsx:57` |
| `filter(…)` | 1 | `some(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/noun-forms/noun-forms.tsx:35` |
| `AxisTabs` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/components/axis-tabs/axis-tabs.tsx:26` |
| `useVerbForms` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:29` |
| `axis` | 1 | `filter(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:44` |
| `filter(…)` | 1 | `some(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:45` |
| `ofKind` | 1 | `filter(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:69` |
| `filter(…)` | 1 | `some(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:114` |
| `filter(…)` | 1 | `some(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:119` |
| `filter(…)` | 1 | `some(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:124` |
| `VerbForms` | 1 | `useVerbForms` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/verb-forms.tsx:35` |
| `LexemeForms` | 1 | `useEffect(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/lexeme-forms.tsx:31` |
| `handleToggle` | 1 | `load` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/lexeme-forms.tsx:67` |
| `LexemePronunciations` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-sections/components/lexeme-pronunciations/lexeme-pronunciations.tsx:25` |
| `useClippedCount` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-sections/components/lexeme-translations/hooks/use-clipped-count/use-clipped-count.ts:10` |
| `countClipped` | 1 | `filter(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-sections/components/lexeme-translations/hooks/use-clipped-count/use-clipped-count.ts:18` |
| `useCallback(…)` | 1 | `anonymous` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-sections/components/lexeme-translations/lexeme-translations.tsx:57` |
| `useCallback(…)` | 1 | `describeInflection` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-header/hooks/use-lexeme-header/use-lexeme-header.ts:29` |
| `LexemeHeader` | 1 | `useLexemeHeader` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-header/lexeme-header.tsx:31` |
| `useMatchedForms` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-matched-forms/hooks/use-matched-forms/use-matched-forms.ts:13` |
| `collapseMatches` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-matched-forms/hooks/use-matched-forms/use-matched-forms.ts:21` |
| `map(…)` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-matched-forms/lexeme-matched-forms.tsx:54` |
| `map(…)` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-matched-forms/lexeme-matched-forms.tsx:60` |
| `LexemeCard` | 1 | `useLexemeWords` | `projects/lexico/lexico-web/src/components/lexeme-card/lexeme-card.tsx:31` |
| `useEntryKind` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/components/reader/hooks/use-entry-kind/use-entry-kind.ts:15` |
| `useHistoryStorage` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/hooks/use-history-store/hooks/use-history-storage/use-history-storage.ts:17` |
| `readLookupHistory` | 1 | `flatMap(…)` | `projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/hooks/use-history-store/hooks/use-history-storage/use-history-storage.ts:25` |
| `recordText` | 1 | `capped` | `projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/hooks/use-history-store/use-history-store.ts:38` |
| `filter(…)` | 1 | `isSameSearch` | `projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/hooks/use-history-store/use-history-store.ts:80` |
| `filter(…)` | 1 | `isSameWord` | `projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/hooks/use-history-store/use-history-store.ts:103` |
| `toUnknownError` | 1 | `ApiError.constructor` | `projects/lexico/lexico-web/src/components/dictionary-page/hooks/use-results-shape/use-results-shape.ts:55` |
| `toLexemeForms` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/hooks/use-lexeme-results/use-lexeme-results.ts:103` |
| `toPronunciations` | 1 | `flatMap(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/hooks/use-lexeme-results/use-lexeme-results.ts:153` |
| `useCallback(…)` | 1 | `toResultNode` | `projects/lexico/lexico-web/src/components/dictionary-page/hooks/use-dictionary-reads/use-dictionary-reads.ts:41` |
| `useCallback(…)` | 1 | `readApi` | `projects/lexico/lexico-web/src/components/dictionary-page/hooks/use-form-loader/use-form-loader.ts:28` |
| `useLemmaCells` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/dictionary-page/hooks/use-lemma-cells/use-lemma-cells.ts:12` |
| `toCells` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/dictionary-page/hooks/use-lemma-cells/use-lemma-cells.ts:25` |
| `map(…)` | 1 | `joinTranslations` | `projects/lexico/lexico-web/src/components/dictionary-page/hooks/use-lemma-cells/use-lemma-cells.ts:26` |
| `toLine` | 1 | `joinTranslations` | `projects/lexico/lexico-web/src/components/dictionary-page/hooks/use-lemma-cells/use-lemma-cells.ts:33` |
| `anonymous` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/dictionary-page/dictionary-page.tsx:138` |
| `head` | 1 | `findSearch` | `projects/lexico/lexico-web/src/routes/dictionary/route.tsx:33` |
| `useLibraryHighlight` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-highlight/hooks/use-library-highlight/use-library-highlight.ts:12` |
| `highlightSegments` | 1 | `from(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-highlight/hooks/use-library-highlight/use-library-highlight.ts:20` |
| `useLibraryAuthorCard` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/hooks/use-library-author-card/use-library-author-card.ts:23` |
| `previewOf` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/hooks/use-library-author-card/use-library-author-card.ts:31` |
| `map(…)` | 1 | `formatYear` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/hooks/use-library-author-card/use-library-author-card.ts:51` |
| `countsOf` | 1 | `filter(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/hooks/use-library-author-card/use-library-author-card.ts:55` |
| `filter(…)` | 1 | `some(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/hooks/use-library-author-card/use-library-author-card.ts:96` |
| `getLibraryFacets` | 1 | `readApi` | `projects/lexico/lexico-web/src/components/library-page/library-page.utilities.ts:45` |
| `getLibraryChildren` | 1 | `readApi` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/hooks/use-library-texts/use-library-texts.ts:41` |
| `LibraryNumberGrid` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/components/library-number-range/library-number-grid.tsx:24` |
| `LibraryNumberRange` | 1 | `some(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/components/library-number-range/library-number-range.tsx:32` |
| `useTitleNumerals` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/hooks/use-title-numerals/use-title-numerals.ts:10` |
| `numeralValue` | 1 | `romanValue` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/hooks/use-title-numerals/use-title-numerals.ts:18` |
| `trailingNumerals` | 1 | `numeralValue` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/hooks/use-title-numerals/use-title-numerals.ts:55` |
| `rangeLabel` | 1 | `every(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/hooks/use-library-text-tree/use-library-text-tree.ts:58` |
| `useCallback(…)` | 1 | `setRows(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/components/library-text-children/library-text-children.tsx:58` |
| `LibraryTextLink` | 1 | `useLibraryAuthorCard` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/components/library-text-link/library-text-link.tsx:26` |
| `handleOpenChange` | 1 | `setHasOpened(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/components/library-text-tree/components/library-text-node/library-text-node.tsx:60` |
| `handleMore` | 1 | `setMore(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/library-author-texts.tsx:54` |
| `anonymous` | 1 | `handleMore` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/library-author-texts.tsx:111` |
| `handleCardClick` | 1 | `setExpanded(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/library-author-card/library-author-card.tsx:71` |
| `useMasonryKey` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/masonry/hooks/use-masonry-key/use-masonry-key.ts:11` |
| `from(…)` | 1 | `filter(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/masonry/masonry.tsx:40` |
| `map(…)` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/components/masonry/masonry.tsx:64` |
| `[LibraryGroupField.Era]` | 1 | `find(…)` | `projects/lexico/lexico-web/src/components/library-page/hooks/use-library-group/use-library-group.constants.ts:42` |
| `useLibraryGroup` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/components/library-page/hooks/use-library-group/use-library-group.ts:18` |
| `toggleGroup` | 1 | `filter(…)` | `projects/lexico/lexico-web/src/components/library-page/hooks/use-library-group/use-library-group.ts:26` |
| `reorderGroups` | 1 | `flatMap(…)` | `projects/lexico/lexico-web/src/components/library-page/hooks/use-library-group/use-library-group.ts:37` |
| `groupHeading` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/library-page/hooks/use-library-group/use-library-group.ts:48` |
| `map(…)` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-grid/library-grid.tsx:54` |
| `useLibraryPagination` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/components/library-page/hooks/use-library-pagination/use-library-pagination.ts:10` |
| `LibraryPastEnd` | 1 | `useLibraryPagination` | `projects/lexico/lexico-web/src/components/library-page/components/library-past-end/library-past-end.tsx:25` |
| `useMoveValue` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/hooks/use-move-value/use-move-value.ts:10` |
| `moveValue` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/hooks/use-move-value/use-move-value.ts:20` |
| `useFilterFields` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/hooks/use-library-toolbar/hooks/use-filter-fields/use-filter-fields.ts:26` |
| `toFacetOptions` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/hooks/use-library-toolbar/hooks/use-filter-fields/use-filter-fields.ts:42` |
| `range` | 1 | `toIcon` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/hooks/use-library-toolbar/hooks/use-filter-fields/use-filter-fields.ts:57` |
| `list` | 1 | `toIcon` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/hooks/use-library-toolbar/hooks/use-filter-fields/use-filter-fields.ts:65` |
| `map(…)` | 1 | `range` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/hooks/use-library-toolbar/hooks/use-filter-fields/use-filter-fields.ts:79` |
| `useFilterQuery` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/hooks/use-library-toolbar/hooks/use-filter-query/use-filter-query.ts:30` |
| `toStrings` | 1 | `filter(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/hooks/use-library-toolbar/hooks/use-filter-query/use-filter-query.ts:64` |
| `toFilterQuery` | 1 | `toRule` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/hooks/use-library-toolbar/hooks/use-filter-query/use-filter-query.ts:70` |
| `toCascaderItems` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/hooks/use-library-toolbar/use-library-toolbar.ts:29` |
| `map(…)` | 1 | `toCascaderItems` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/hooks/use-library-toolbar/use-library-toolbar.ts:32` |
| `LibraryOptionMenu` | 1 | `useLibraryToolbar` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-option-menu/library-option-menu.tsx:46` |
| `useLibraryPaging` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-paging/hooks/use-library-paging/use-library-paging.ts:10` |
| `listPages` | 1 | `from(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-paging/hooks/use-library-paging/use-library-paging.ts:20` |
| `useDebounce` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-search/hooks/use-debounce/use-debounce.ts:10` |
| `debounced` | 1 | `setTimeout(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-search/hooks/use-debounce/use-debounce.ts:23` |
| `useMemo(…)` | 1 | `debounce(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-search/library-search.tsx:56` |
| `leavesOf` | 1 | `flatMap(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-sort/library-sort.constants.ts:89` |
| `useLibrarySort` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-sort/hooks/use-library-sort/use-library-sort.ts:19` |
| `reorderSorts` | 1 | `flatMap(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-sort/hooks/use-library-sort/use-library-sort.ts:38` |
| `flatMap(…)` | 1 | `find(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-sort/hooks/use-library-sort/use-library-sort.ts:42` |
| `flipSort` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-sort/hooks/use-library-sort/use-library-sort.ts:50` |
| `describeSort` | 1 | `find(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-sort/hooks/use-library-sort/use-library-sort.ts:69` |
| `anonymous` | 1 | `handleToggle` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-sort/library-sort.tsx:68` |
| `anonymous` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-sort/library-sort.tsx:90` |
| `anonymous` | 1 | `handleToggle` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-sort/library-sort.tsx:102` |
| `anonymous` | 1 | `handleFlip` | `projects/lexico/lexico-web/src/components/library-page/components/library-toolbar/components/library-sort/library-sort.tsx:105` |
| `useFontSize` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/components/reader/hooks/use-font-size/use-font-size.ts:13` |
| `readFontSize` | 1 | `find(…)` | `projects/lexico/lexico-web/src/components/reader/hooks/use-font-size/use-font-size.ts:37` |
| `FontSizeControl` | 1 | `useFontSize` | `projects/lexico/lexico-web/src/components/reader/components/font-size-control/font-size-control.tsx:32` |
| `describeFacts` | 1 | `flatMap(…)` | `projects/lexico/lexico-web/src/components/reader/components/reader-header/hooks/use-reader-header/use-reader-header.ts:24` |
| `useReaderHint` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/components/reader/components/reader-hint/hooks/use-reader-hint/use-reader-hint.ts:12` |
| `findBestLemma` | 1 | `readApi` | `projects/lexico/lexico-web/src/components/reader/components/reader-history/components/history-list/components/history-lexeme/hooks/use-history-lexeme/use-history-lexeme.ts:80` |
| `getText` | 1 | `readApi` | `projects/lexico/lexico-web/src/components/reader/reader.utilities.ts:23` |
| `WordDetail` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/reader/components/reader-lines/components/reader-line/components/word-card/components/word-detail/word-detail.tsx:21` |
| `getWordCandidates` | 1 | `readApi` | `projects/lexico/lexico-web/src/components/reader/components/reader-lines/components/reader-line/components/word-card/hooks/use-word-candidates/use-word-candidates.ts:32` |
| `useWordCard` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/components/reader/components/reader-lines/components/reader-line/components/word-card/hooks/use-word-card/use-word-card.ts:16` |
| `summarizeLookup` | 1 | `chooseCandidate` | `projects/lexico/lexico-web/src/components/reader/components/reader-lines/components/reader-line/components/word-card/hooks/use-word-card/use-word-card.ts:37` |
| `listReadings` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/reader/components/reader-lines/components/reader-line/components/word-card/hooks/use-word-card/use-word-card.ts:64` |
| `useEffect(…)` | 1 | `anonymous` | `projects/lexico/lexico-web/src/components/reader/components/reader-lines/reader-lines.tsx:106` |
| `useReaderLines` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/components/reader/hooks/use-reader-history/hooks/use-reader-lines/use-reader-lines.ts:12` |
| `textDraft` | 1 | `describeOrigin` | `projects/lexico/lexico-web/src/components/reader/hooks/use-reader-history/hooks/use-reader-lines/use-reader-lines.ts:26` |
| `useCallback(…)` | 1 | `setIsHistoryOpen(…)` | `projects/lexico/lexico-web/src/components/reader/reader.tsx:63` |
| `getRouter` | 1 | `createQueryClient` | `projects/lexico/lexico-web/src/router.tsx:13` |

</details>
<!-- callidescope:end -->
