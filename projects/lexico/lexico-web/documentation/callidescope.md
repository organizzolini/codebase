<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/lexico/lexico-web`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 446 |
| Files | 174 |
| Calls traced | 335 |
| Call stacks | 86 |
| Deepest stack | 7 |
| Stacks through recursion | 0 |
| Unfollowable calls | 166 |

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
<summary>83 more call stacks</summary>

**4. `ReaderHeader`** — depth ≥ 6 · orphan-root

```text
🚀 ReaderHeader(properties: Readonly<ReaderHeaderProperties>): ReactNode [projects/lexico/lexico-web/src/components/reader/components/reader-header/reader-header.tsx:28]
   ↳ The subheader beneath a text's title: its author and parent work, then its era, dates, and other characteristics, all…
  └─> toLibrarySearch(text: string): QueryState [projects/lexico/lexico-web/src/components/library-page/library-page.utilities.ts:101]
     ↳ The query of a search, as the search box writes it.
    └─> validateLibrarySearch(search: Record<string, unknown>): QueryState [projects/lexico/lexico-web/src/components/library-page/library-page.utilities.ts:112]
       ↳ The query a link's search holds; an old link's holds none.
      └─> readQuery(…): QueryState [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:36]
         ↳ Reads the query out of a link's search, dropping what is invalid or too long.
        └─> fitOpen(value: QueryState): QueryState [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:14]
           ↳ The query with only the first open paths the link has room for.
          └─> toEncodedLength(text: string): number [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:116]
             ↳ How long text is once written into a link's search.
```

**5. `ReaderLines`** — depth ≥ 6 · orphan-root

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

**6. `Reader`** — depth ≥ 6 · orphan-root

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

**7. `RoutePage`** — depth ≥ 5 · declared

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

**8. `LibraryPage`** — depth ≥ 5 · declared

```text
🚀 LibraryPage(properties: Readonly<LibraryPageProperties>): ReactNode [projects/lexico/lexico-web/src/components/library-page/library-page.tsx:44]
   ↳ Renders the query bar over the texts it describes, under lazy headings of their authors and works unless grouped…
  └─> useLibraryQuery(properties: Readonly<UseLibraryQueryOptions>): UseLibraryQueryResult [projects/lexico/lexico-web/src/components/library-page/hooks/use-library-query/use-library-query.ts:27]
     ↳ The link's query as the page shows it, and a change to it as the link keeps it.
    └─> useResults(noun: string, value: QueryState): UseResultsResult [projects/common/presentation/src/components/querying/query-results/hooks/use-results/use-results.ts:19]
       ↳ What a page of results remembers, and the total of the query it shows: on the first drawing too, if the client holds it.
      └─> toQueryInput(state: QueryState, pageSizes?: readonly number[]): QueryInputShape [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:68]
         ↳ The query as the API takes it: no layout or display, the page named, and the slices copied as plain mutable lists.
        └─> listSortFacets(facets: readonly QuerySortFacet[], isScored: boolean): QuerySortFacet[] [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:44]
           ↳ The sort facets, less relevance while nothing is scored.
```

**9. `beforeLoad`** — depth 5 · orphan-root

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

**10. `nonFiniteSections`** — depth ≥ 5 · orphan-root

```text
🚀 nonFiniteSections(rows: VerbFormRow[]): NonFiniteSection[] [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:68]
   ↳ Groups forms without a person into tables by tense, voice, or case.
  └─> tabulate(…): NonFiniteSection | undefined [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:39]
     ↳ Tables forms by a row key and a column key, keeping the keys the forms use, or nothing when no form is left.
    └─> axis(order: string[], of: typeof keys.row): string[] [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:44]
      └─> filter(…)(key: string): boolean [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:45]
        └─> some(…)(form: VerbFormRow): boolean [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:45]
```

**11. `LexemeHeader`** — depth ≥ 5 · orphan-root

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

**12. `LemmaHeading`** — depth ≥ 5 · orphan-root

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

**13. `anonymous`** — depth ≥ 5 · orphan-root

```text
🚀 anonymous({ next, search }: SearchMiddlewareContext<QueryState>): QueryState [projects/lexico/lexico-web/src/routes/library/route.tsx:59]
  └─> validateLibrarySearch(search: Record<string, unknown>): QueryState [projects/lexico/lexico-web/src/components/library-page/library-page.utilities.ts:112]
     ↳ The query a link's search holds; an old link's holds none.
    └─> readQuery(…): QueryState [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:36]
       ↳ Reads the query out of a link's search, dropping what is invalid or too long.
      └─> fitOpen(value: QueryState): QueryState [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:14]
         ↳ The query with only the first open paths the link has room for.
        └─> toEncodedLength(text: string): number [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:116]
           ↳ How long text is once written into a link's search.
```

**14. `loader`** — depth ≥ 5 · orphan-root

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

**15. `queryFn`** — depth ≥ 4 · orphan-root

```text
🚀 queryFn(…): Promise<{ attributes: Array<{ isDisabled: boolean; isFilterable: boolean; isFilteringRequired: boolean; isGroupable: boolean; isMultivalued: boolean; isSelectable: boolean; isSelectingDefault: boolean; isSortable: boolean; isSortingDefault: boolean; name: string; note: string; operators: Array<ConditionOperator>; se... [projects/lexico/lexico-web/src/components/dictionary-page/dictionary-page.utilities.ts:55]
  └─> readApi(…): Promise<TResult> [projects/lexico/lexico-web/src/components/lexeme-card/lexeme-card.utilities.ts:12]
     ↳ Reads the lexico API within a time limit, failing in words a reader may see.
    └─> toReaderError(error: unknown, subject: string, isLate: boolean): Error [projects/lexico/lexico-web/src/components/lexeme-card/lexeme-card.utilities.ts:40]
       ↳ A refusal as it is; any other failure in words that name no host.
      └─> isPassingFailure(error: unknown): boolean [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:71]
         ↳ Whether reading again may work: a network failure or a server error, never a refusal.
```

**16. `FormsTable`** — depth ≥ 4 · orphan-root

```text
🚀 FormsTable(properties: Readonly<FormsTableProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/forms-table/forms-table.tsx:34]
   ↳ A grid of a lexeme's forms: cases or persons down the side, numbers across the top, each cell holding its word.
  └─> map(…)(row: FormsTableAxis, rowIndex: number): JSX.Element [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/forms-table/forms-table.tsx:57]
    └─> map(…)(column: FormsTableAxis, columnIndex: number): JSX.Element [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/forms-table/forms-table.tsx:62]
      └─> map(…)(word: string): JSX.Element [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/forms-table/forms-table.tsx:95]
```

**17. `LexemeMatchedForms`** — depth ≥ 4 · orphan-root

```text
🚀 LexemeMatchedForms(properties: Readonly<LexemeMatchedFormsProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-matched-forms/lexeme-matched-forms.tsx:27]
   ↳ The searched word as forms of this lexeme in one wrapping row: each matched form in bold, then each of its readings as…
  └─> map(…)({ groups, text }: MatchedForm): JSX.Element [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-matched-forms/lexeme-matched-forms.tsx:54]
    └─> map(…)(group: string[], position: number): JSX.Element [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-matched-forms/lexeme-matched-forms.tsx:60]
      └─> map(…)(value: string): JSX.Element [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-matched-forms/lexeme-matched-forms.tsx:74]
```

**18. `readFacet`** — depth ≥ 4 · orphan-root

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

**19. `HistoryCard`** — depth ≥ 4 · orphan-root

```text
🚀 HistoryCard(properties: Readonly<HistoryCardProperties>): ReactNode [projects/lexico/lexico-web/src/components/history-card/history-card.tsx:39]
   ↳ One interaction from the reader's history as a card: a word looked up, a search made, or a text opened.
  └─> useHistoryList(): UseHistoryListResult [projects/lexico/lexico-web/src/components/reader/components/reader-history/components/history-list/hooks/use-history-list/use-history-list.ts:13]
     ↳ Titles, details and keys a history entry for the list.
    └─> useEntryKind(): UseEntryKindResult [projects/lexico/lexico-web/src/components/reader/hooks/use-entry-kind/use-entry-kind.ts:15]
       ↳ Tells whether a history entry is a lookup or a text opening.
      └─> useMemo(…)(…): { isLookupEntry: (entry: HistoryEntry) => entry is LookupEntry; isTextEntry: (entry: HistoryEntry) => entry is TextEntry; } [projects/lexico/lexico-web/src/components/reader/hooks/use-entry-kind/use-entry-kind.ts:21]
```

**20. `toValueText`** — depth ≥ 4 · orphan-root

```text
🚀 toValueText(…): string [projects/lexico/lexico-web/src/components/library-page/hooks/use-library-values/use-library-values.ts:21]
  └─> formatYears(start: null | number, end: null | number): string [projects/lexico/lexico-web/src/components/library-page/hooks/use-library-values/use-library-values.ts:78]
     ↳ A span of years, the unknown left out.
    └─> map(…)(year: number): string [projects/lexico/lexico-web/src/components/library-page/hooks/use-library-values/use-library-values.ts:81]
      └─> formatYear(year: number): string [projects/lexico/lexico-web/src/components/library-page/hooks/use-library-values/use-library-values.ts:73]
         ↳ A year as the era labels it: BCE for negative years.
```

**21. `queryFn`** — depth ≥ 4 · orphan-root

```text
🚀 queryFn(…): Promise<{ attributes: Array<{ isDisabled: boolean; isFilterable: boolean; isFilteringRequired: boolean; isGroupable: boolean; isGroupingDefault: boolean; isMultivalued: boolean; isSelectable: boolean; isSelectingDefault: boolean; isSortable: boolean; isSortingDefault: boolean; name: string; note: string; operators: ... [projects/lexico/lexico-web/src/components/library-page/library-page.utilities.ts:86]
  └─> readApi(…): Promise<TResult> [projects/lexico/lexico-web/src/components/lexeme-card/lexeme-card.utilities.ts:12]
     ↳ Reads the lexico API within a time limit, failing in words a reader may see.
    └─> toReaderError(error: unknown, subject: string, isLate: boolean): Error [projects/lexico/lexico-web/src/components/lexeme-card/lexeme-card.utilities.ts:40]
       ↳ A refusal as it is; any other failure in words that name no host.
      └─> isPassingFailure(error: unknown): boolean [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:71]
         ↳ Whether reading again may work: a network failure or a server error, never a refusal.
```

**22. `readFacet`** — depth ≥ 4 · orphan-root

```text
🚀 readFacet(…): Promise<QueryFacetAnswer> [projects/lexico/lexico-web/src/components/library-page/hooks/use-library-reads/use-library-reads.ts:42]
   ↳ One page of the headings at a path.
  └─> readApi(…): Promise<TResult> [projects/lexico/lexico-web/src/components/lexeme-card/lexeme-card.utilities.ts:12]
     ↳ Reads the lexico API within a time limit, failing in words a reader may see.
    └─> toReaderError(error: unknown, subject: string, isLate: boolean): Error [projects/lexico/lexico-web/src/components/lexeme-card/lexeme-card.utilities.ts:40]
       ↳ A refusal as it is; any other failure in words that name no host.
      └─> isPassingFailure(error: unknown): boolean [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:71]
         ↳ Whether reading again may work: a network failure or a server error, never a refusal.
```

**23. `readRows`** — depth ≥ 4 · orphan-root

```text
🚀 readRows(…): Promise<QueryRowsAnswer<{ slug: string; title: string; matches: Array<{ end: number; field: string; start: number; }>; properties: Array<{ slug: string; values: Array<string>; }>; }>> [projects/lexico/lexico-web/src/components/library-page/hooks/use-library-reads/use-library-reads.ts:80]
   ↳ One page of the texts at a path.
  └─> readApi(…): Promise<TResult> [projects/lexico/lexico-web/src/components/lexeme-card/lexeme-card.utilities.ts:12]
     ↳ Reads the lexico API within a time limit, failing in words a reader may see.
    └─> toReaderError(error: unknown, subject: string, isLate: boolean): Error [projects/lexico/lexico-web/src/components/lexeme-card/lexeme-card.utilities.ts:40]
       ↳ A refusal as it is; any other failure in words that name no host.
      └─> isPassingFailure(error: unknown): boolean [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:71]
         ↳ Whether reading again may work: a network failure or a server error, never a refusal.
```

**24. `HistoryList`** — depth ≥ 4 · orphan-root

```text
🚀 HistoryList(properties: Readonly<HistoryListProperties>): ReactNode [projects/lexico/lexico-web/src/components/reader/components/reader-history/components/history-list/history-list.tsx:31]
   ↳ Lists history entries, newest first, each labelled with where it came from.
  └─> useHistoryList(): UseHistoryListResult [projects/lexico/lexico-web/src/components/reader/components/reader-history/components/history-list/hooks/use-history-list/use-history-list.ts:13]
     ↳ Titles, details and keys a history entry for the list.
    └─> useEntryKind(): UseEntryKindResult [projects/lexico/lexico-web/src/components/reader/hooks/use-entry-kind/use-entry-kind.ts:15]
       ↳ Tells whether a history entry is a lookup or a text opening.
      └─> useMemo(…)(…): { isLookupEntry: (entry: HistoryEntry) => entry is LookupEntry; isTextEntry: (entry: HistoryEntry) => entry is TextEntry; } [projects/lexico/lexico-web/src/components/reader/hooks/use-entry-kind/use-entry-kind.ts:21]
```

**25. `getWordCandidates`** — depth ≥ 4 · orphan-root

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

**26. `RootComponent`** — depth ≥ 3 · declared

```text
🚀 RootComponent(): ReactNode [projects/lexico/lexico-web/src/routes/__root.tsx:93]
   ↳ Renders the layout every page sits in: the sidebar, and the matched route inside the main region beside it.
  └─> useEffect(…)(): () => void [projects/lexico/lexico-web/src/routes/__root.tsx:107]
    └─> subscribe(…)({ pathChanged }: { pathChanged: boolean; }): void [projects/lexico/lexico-web/src/routes/__root.tsx:108]
```

**27. `LexemeMatch`** — depth ≥ 3 · orphan-root

```text
🚀 LexemeMatch(properties: Readonly<LexemeMatchProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-header/components/lexeme-match/lexeme-match.tsx:30]
   ↳ Two icons showing how a search matched: via Latin or English, and whether exact, a prefix, or partial.
  └─> useLexemeMatch(): UseLexemeMatchResult [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-header/components/lexeme-match/hooks/use-lexeme-match/use-lexeme-match.ts:11]
     ↳ Says how far a lexeme's match is from the query.
    └─> useMemo(…)(): { describeExtent: (match: LexemeMatchInfo) => string; } [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-header/components/lexeme-match/hooks/use-lexeme-match/use-lexeme-match.ts:17]
```

**28. `InflectionTag`** — depth ≥ 3 · orphan-root

```text
🚀 InflectionTag(properties: Readonly<InflectionTagProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme-card/components/inflection-tag/inflection-tag.tsx:25]
   ↳ A grammatical value as a small pill, colored by its category and carrying its full name for hover; solid and bold when…
  └─> useInflectionTag(): UseInflectionTagResult [projects/lexico/lexico-web/src/components/lexeme-card/components/inflection-tag/hooks/use-inflection-tag/use-inflection-tag.ts:17]
     ↳ Describes a grammatical value as a tag.
    └─> useMemo(…)(): { describeTag: (value: string, selected?: boolean) => TagDescription; } [projects/lexico/lexico-web/src/components/lexeme-card/components/inflection-tag/hooks/use-inflection-tag/use-inflection-tag.ts:23]
```

**29. `AdjectiveForms`** — depth 3 · orphan-root

```text
🚀 AdjectiveForms(properties: Readonly<AdjectiveFormsProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/adjective-forms/adjective-forms.tsx:41]
   ↳ An adjective's declension: a table of its words by case and number for each gender, switched with tabs.
  └─> filter(…)(gender: string): boolean [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/adjective-forms/adjective-forms.tsx:50]
    └─> some(…)(row: AdjectiveFormRow): boolean [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/adjective-forms/adjective-forms.tsx:51]
```

**30. `NounForms`** — depth 3 · orphan-root

```text
🚀 NounForms(properties: Readonly<NounFormsProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/noun-forms/noun-forms.tsx:27]
   ↳ A noun's declension: its words by case and number. Cases the noun has no form for are left out.
  └─> filter(…)(case_: string): boolean [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/noun-forms/noun-forms.tsx:35]
    └─> some(…)(row: NounFormRow): boolean [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/noun-forms/noun-forms.tsx:35]
```

**31. `narrow`** — depth 3 · orphan-root

```text
🚀 narrow(rows: VerbFormRow[], selection: Selection): Conjugation [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:110]
   ↳ Narrows a conjugation by the chosen voice, mood, and tense, falling back to the first option the rows still offer.
  └─> filter(…)(voice: string): boolean [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:114]
    └─> some(…)(row: VerbFormRow): boolean [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:114]
```

**32. `NonFiniteForms`** — depth ≥ 3 · orphan-root

```text
🚀 NonFiniteForms(properties: Readonly<NonFiniteFormsProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/components/non-finite-forms/non-finite-forms.tsx:23]
   ↳ The forms with no person, stacked as tables under a divider each: infinitives and participles by tense and voice, then…
  └─> useVerbForms(): UseVerbFormsResult [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:29]
     ↳ Narrows verb forms by selection and groups the non-finite ones.
    └─> useMemo(…)(…): { narrow: (rows: VerbFormRow[], selection: Selection) => Conjugation; nonFiniteSections: (rows: VerbFormRow[]) => NonFiniteSection[]; } [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:35]
```

**33. `VerbForms`** — depth ≥ 3 · orphan-root

```text
🚀 VerbForms(properties: Readonly<VerbFormsProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/verb-forms.tsx:35]
   ↳ Verb conjugation: tabs for voice, mood, and tense over a table of words by person and number, plus a tab for non-person…
  └─> useVerbForms(): UseVerbFormsResult [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:29]
     ↳ Narrows verb forms by selection and groups the non-finite ones.
    └─> useMemo(…)(…): { narrow: (rows: VerbFormRow[], selection: Selection) => Conjugation; nonFiniteSections: (rows: VerbFormRow[]) => NonFiniteSection[]; } [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:35]
```

**34. `handleToggle`** — depth ≥ 3 · orphan-root

```text
🚀 handleToggle(): void [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/lexeme-forms.tsx:67]
   ↳ Opens or closes the table, loading the forms on the way open.
  └─> load(): void [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/lexeme-forms.tsx:48]
     ↳ Asks for the forms, unless they are already loaded or on their way.
    └─> catch(…)(): void [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/lexeme-forms.tsx:59]
```

**35. `LexemeTranslations`** — depth ≥ 3 · orphan-root

```text
🚀 LexemeTranslations(properties: Readonly<LexemeTranslationsProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-sections/components/lexeme-translations/lexeme-translations.tsx:29]
   ↳ A lexeme's English translations under a divider that cycles through three states (preview, whole list, closed), or two…
  └─> useClippedCount(): UseClippedCountResult [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-sections/components/lexeme-translations/hooks/use-clipped-count/use-clipped-count.ts:10]
     ↳ Counts the translations clipped below a list's first lines.
    └─> useMemo(…)(): { countClipped: (list: HTMLElement) => number; } [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-sections/components/lexeme-translations/hooks/use-clipped-count/use-clipped-count.ts:16]
```

**36. `recordSearch`** — depth 3 · orphan-root

```text
🚀 recordSearch(…): ({ definition: string | null; form: string; kind: "lookup"; lexemeId?: string | null | undefined; line: number; recordedAt: number; slug: string; title?: string | undefined; token: number; word: string; } | { ...; } | { ...; })[] [projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/hooks/use-history-store/use-history-store.ts:67]
   ↳ Puts a search first, replacing an identical one; blank records nothing.
  └─> filter(…)(…): boolean [projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/hooks/use-history-store/use-history-store.ts:80]
    └─> isSameSearch(entry: HistoryEntry, draft: SearchDraft): boolean [projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/hooks/use-history-store/use-history-store.ts:60]
       ↳ Whether an entry is a search for the same query, ignoring case.
```

**37. `recordLookup`** — depth 3 · orphan-root

```text
🚀 recordLookup(…): ({ definition: string | null; form: string; kind: "lookup"; lexemeId?: string | null | undefined; line: number; recordedAt: number; slug: string; title?: string | undefined; token: number; word: string; } | { ...; } | { ...; })[] [projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/hooks/use-history-store/use-history-store.ts:94]
   ↳ Puts a lookup first, replacing the same word's earlier one.
  └─> filter(…)(…): boolean [projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/hooks/use-history-store/use-history-store.ts:103]
    └─> isSameWord(entry: HistoryEntry, draft: LookupDraft): boolean [projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/hooks/use-history-store/use-history-store.ts:86]
       ↳ Whether an entry is a lookup of the same word in the same text.
```

**38. `toLexemeResult`** — depth 3 · orphan-root

```text
🚀 toLexemeResult(node: ResultNode, query: string): LexemeResult [projects/lexico/lexico-web/src/components/lexeme-card/hooks/use-lexeme-results/use-lexeme-results.ts:120]
   ↳ One result as the page shows it, from one as the API returns it.
  └─> toLexemeForms(lexeme: Pick<ResultNode["lexeme"], "wordForms">): LexemeFormRow[] [projects/lexico/lexico-web/src/components/lexeme-card/hooks/use-lexeme-results/use-lexeme-results.ts:103]
     ↳ A lexeme's forms with the grammar of each beside its kind.
    └─> map(…)(…): { case?: string; degree?: string; gender?: string; mood?: string; number?: string; person?: string; tense?: string; voice?: string; id: string; kind: string; word: string; } [projects/lexico/lexico-web/src/components/lexeme-card/hooks/use-lexeme-results/use-lexeme-results.ts:107]
```

**39. `toCells`** — depth 3 · orphan-root

```text
🚀 toCells(…): { slug: string; text: string | undefined; }[] [projects/lexico/lexico-web/src/components/dictionary-page/hooks/use-lemma-cells/use-lemma-cells.ts:25]
  └─> map(…)(slug: string): { slug: string; text: string | undefined; } [projects/lexico/lexico-web/src/components/dictionary-page/hooks/use-lemma-cells/use-lemma-cells.ts:26]
    └─> joinTranslations({ translations }: LexemeResult, isOpen: boolean): string [projects/lexico/lexico-web/src/components/dictionary-page/hooks/use-lemma-cells/use-lemma-cells.ts:45]
       ↳ The translations on one line; an open row's section says them instead.
```

**40. `head`** — depth 3 · orphan-root

```text
🚀 head(…): { meta: ({ content?: never; name?: never; title: string; } | { title?: never; content: string; name: string; })[]; } [projects/lexico/lexico-web/src/routes/dictionary/route.tsx:33]
  └─> findSearch({ filtering, }: Pick<QueryState, "filtering">): string [projects/lexico/lexico-web/src/components/dictionary-page/dictionary-page.utilities.ts:28]
     ↳ The text a query searches for, or none.
    └─> filter(…)({ negated, operator }: QueryFilterRule): boolean [projects/lexico/lexico-web/src/components/dictionary-page/dictionary-page.utilities.ts:33]
```

**41. `RoutePage`** — depth ≥ 3 · orphan-root

```text
🚀 RoutePage(): ReactNode [projects/lexico/lexico-web/src/routes/dictionary/route.tsx:75]
   ↳ The dictionary, over the query its link holds.
  └─> useCatalogQuery(…): TCatalog [projects/common/presentation/src/components/querying/query-link/hooks/use-catalog-query/use-catalog-query.ts:13]
     ↳ The bar's catalog: what the query names until the attributes are read, then all. Throws a failed read to the route.
    └─> useLoadingCatalog(): UseLoadingCatalogResult [projects/common/presentation/src/components/querying/query-link/hooks/use-loading-catalog/use-loading-catalog.ts:34]
       ↳ Makes the catalog of a query whose attributes are unread, so that its bar shows and changes it meanwhile.
```

**42. `LibraryHighlight`** — depth ≥ 3 · orphan-root

```text
🚀 LibraryHighlight(properties: Readonly<LibraryHighlightProperties>): ReactNode [projects/lexico/lexico-web/src/components/library-page/components/library-highlight/library-highlight.tsx:27]
   ↳ A field's value with the parts the API matched in bold.
  └─> useLibraryHighlight(): UseLibraryHighlightResult [projects/lexico/lexico-web/src/components/library-page/components/library-highlight/hooks/use-library-highlight/use-library-highlight.ts:12]
     ↳ Splits a value at the ranges a search matched.
    └─> useMemo(…)(…): { highlightSegments: (value: string, field: string, matches: readonly LibraryMatchRow[]) => HighlightSegment[]; } [projects/lexico/lexico-web/src/components/library-page/components/library-highlight/hooks/use-library-highlight/use-library-highlight.ts:18]
```

**43. `findMatches`** — depth 3 · orphan-root

```text
🚀 findMatches(…): { end: number; field: string; start: number; }[] [projects/lexico/lexico-web/src/components/library-page/hooks/use-library-values/use-library-values.ts:47]
   ↳ The places of each search in a property that a search looks in.
  └─> flatMap(…)(…): { end: number; field: string; start: number; }[] [projects/lexico/lexico-web/src/components/library-page/hooks/use-library-values/use-library-values.ts:57]
    └─> map(…)(…): { end: number; field: string; start: number; } [projects/lexico/lexico-web/src/components/library-page/hooks/use-library-values/use-library-values.ts:64]
```

**44. `LibraryTextEntry`** — depth ≥ 3 · orphan-root

```text
🚀 LibraryTextEntry(properties: Readonly<LibraryTextEntryProperties>): ReactNode [projects/lexico/lexico-web/src/components/library-page/components/library-text-entry/library-text-entry.tsx:38]
   ↳ Renders a text as a table row's cells, or as a card, its title a link to the Reader.
  └─> useLibraryValues(): UseLibraryValuesResult [projects/lexico/lexico-web/src/components/library-page/hooks/use-library-values/use-library-values.ts:13]
     ↳ Words what the library knows of a text or an author.
    └─> useQueryCatalog(): UseQueryCatalogResult [projects/common/presentation/src/components/querying/query-link/hooks/use-query-catalog/use-query-catalog.ts:38]
       ↳ Reads the catalog and writes slices of the query.
```

**45. `head`** — depth 3 · orphan-root

```text
🚀 head(…): { meta: ({ content?: never; name?: never; title: string; } | { title?: never; content: string; name: string; })[]; } [projects/lexico/lexico-web/src/routes/library/route.tsx:31]
  └─> listLibrarySearches({ filtering, }: Pick<QueryState, "filtering">): string[] [projects/lexico/lexico-web/src/components/library-page/library-page.utilities.ts:25]
     ↳ The texts a query searches every field for, the search box's first.
    └─> filter(…)({ field, negated }: QueryFilterRule): boolean [projects/lexico/lexico-web/src/components/library-page/library-page.utilities.ts:29]
```

**46. `RoutePage`** — depth ≥ 3 · orphan-root

```text
🚀 RoutePage(): ReactNode [projects/lexico/lexico-web/src/routes/library/route.tsx:71]
   ↳ The library, over the query its link holds.
  └─> useCatalogQuery(…): TCatalog [projects/common/presentation/src/components/querying/query-link/hooks/use-catalog-query/use-catalog-query.ts:13]
     ↳ The bar's catalog: what the query names until the attributes are read, then all. Throws a failed read to the route.
    └─> useLoadingCatalog(): UseLoadingCatalogResult [projects/common/presentation/src/components/querying/query-link/hooks/use-loading-catalog/use-loading-catalog.ts:34]
       ↳ Makes the catalog of a query whose attributes are unread, so that its bar shows and changes it meanwhile.
```

**47. `FontSizeControl`** — depth 3 · orphan-root

```text
🚀 FontSizeControl(properties: Readonly<FontSizeControlProperties>): ReactNode [projects/lexico/lexico-web/src/components/reader/components/font-size-control/font-size-control.tsx:32]
   ↳ The Settings button and its menu, which makes the reader's text smaller or larger.
  └─> useFontSize(): UseFontSizeResult [projects/lexico/lexico-web/src/components/reader/hooks/use-font-size/use-font-size.ts:13]
     ↳ Reads, steps and writes the reader's font size.
    └─> useMemo(…)(…): { readFontSize: () => FontSize | undefined; stepFontSize: (size: FontSize, step: -1 | 1) => FontSize; writeFontSize: (size: FontSize) => void; } [projects/lexico/lexico-web/src/components/reader/hooks/use-font-size/use-font-size.ts:19]
```

**48. `ReaderHint`** — depth ≥ 3 · orphan-root

```text
🚀 ReaderHint(properties: Readonly<ReaderHintProperties>): ReactNode [projects/lexico/lexico-web/src/components/reader/components/reader-hint/reader-hint.tsx:29]
   ↳ A one-time note that the words of a text are clickable, remembered per browser once dismissed.
  └─> useReaderHint(): UseReaderHintResult [projects/lexico/lexico-web/src/components/reader/components/reader-hint/hooks/use-reader-hint/use-reader-hint.ts:12]
     ↳ Reads and marks the reader's dismissed hint.
    └─> useMemo(…)(): { isHintSeen: () => boolean; markHintSeen: () => void; } [projects/lexico/lexico-web/src/components/reader/components/reader-hint/hooks/use-reader-hint/use-reader-hint.ts:18]
```

**49. `ReaderHistory`** — depth ≥ 3 · orphan-root

```text
🚀 ReaderHistory(properties: Readonly<ReaderHistoryProperties>): ReactNode [projects/lexico/lexico-web/src/components/reader/components/reader-history/reader-history.tsx:47]
   ↳ The history sidebar: a scrolling card on the right edge that opens by pushing the page aside, with no overlay.
  └─> useEntryKind(): UseEntryKindResult [projects/lexico/lexico-web/src/components/reader/hooks/use-entry-kind/use-entry-kind.ts:15]
     ↳ Tells whether a history entry is a lookup or a text opening.
    └─> useMemo(…)(…): { isLookupEntry: (entry: HistoryEntry) => entry is LookupEntry; isTextEntry: (entry: HistoryEntry) => entry is TextEntry; } [projects/lexico/lexico-web/src/components/reader/hooks/use-entry-kind/use-entry-kind.ts:21]
```

**50. `WordCard`** — depth ≥ 3 · orphan-root

```text
🚀 WordCard(properties: Readonly<WordCardProperties>): ReactNode [projects/lexico/lexico-web/src/components/reader/components/reader-lines/components/reader-line/components/word-card/word-card.tsx:43]
   ↳ A clicked word and the card beside it, which looks the word up the first time the reader opens it: its lemma, form,…
  └─> useWordCard(): UseWordCardResult [projects/lexico/lexico-web/src/components/reader/components/reader-lines/components/reader-line/components/word-card/hooks/use-word-card/use-word-card.ts:16]
     ↳ Chooses, words and lists the readings of a word card.
    └─> useMemo(…)(…): { chooseCandidate: (candidates: null | WordCandidate[], chosen: null | number) => undefined | WordCandidate; describeStatus: (candidates: null | WordCandidate[], hasFailed: boolean) => null | WordCardStatus; highlightProperties: (isHighlighted: boolean) => { className?: string; "data-highlighted"?: "true"; }; listRe... [projects/lexico/lexico-web/src/components/reader/components/reader-lines/components/reader-line/components/word-card/hooks/use-word-card/use-word-card.ts:22]
```

**51. `SlugPage`** — depth ≥ 2 · declared

```text
🚀 SlugPage(): ReactNode [projects/lexico/lexico-web/src/routes/texts/$slug.tsx:64]
   ↳ The reader page on a neutral surface, which collapses the application sidebar while it is open and starts over whenever…
  └─> useEffect(…)(): void [projects/lexico/lexico-web/src/routes/texts/$slug.tsx:77]
```

**52. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/lexico/lexico-web/configuration/vite.config.mts:41]
  └─> use(…)(…): void [projects/lexico/lexico-web/configuration/vite.config.mts:48]
```

**53. `ApplicationSidebar`** — depth 2 · orphan-root

```text
🚀 ApplicationSidebar(properties: Readonly<ApplicationSidebarProperties>): ReactNode [projects/lexico/lexico-web/src/components/application-sidebar/application-sidebar.tsx:36]
   ↳ Collapsible rail with the brand in its header, labelled navigation, and a collapse toggle in its footer.
  └─> map(…)(item: NavigationItem): JSX.Element [projects/lexico/lexico-web/src/components/application-sidebar/application-sidebar.tsx:93]
```

**54. `listSections`** — depth 2 · orphan-root

```text
🚀 listSections(result: LexemeResult, parts: ReadonlySet<string>): LexemePart[] [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-sections/hooks/use-lexeme-sections/use-lexeme-sections.ts:29]
   ↳ The selected sections the lexeme has something to show in, in the card's order.
  └─> map(…)([part]: [LexemePart, boolean]): LexemePart [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-sections/hooks/use-lexeme-sections/use-lexeme-sections.ts:42]
```

**55. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(case_: string, number: string): string[] [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/adjective-forms/adjective-forms.tsx:109]
  └─> map(…)(row: AdjectiveFormRow): string [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/adjective-forms/adjective-forms.tsx:112]
```

**56. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(case_: string, number: string): string[] [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/noun-forms/noun-forms.tsx:58]
  └─> map(…)(row: NounFormRow): string [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/noun-forms/noun-forms.tsx:61]
```

**57. `AxisTabs`** — depth 2 · orphan-root

```text
🚀 AxisTabs(properties: Readonly<AxisTabsProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/components/axis-tabs/axis-tabs.tsx:26]
   ↳ One row of tabs for a conjugation axis, such as moods, each tab a colored pill and carrying its full name for hover.
  └─> map(…)(option: string): JSX.Element [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/components/axis-tabs/axis-tabs.tsx:58]
```

**58. `lookup`** — depth ≥ 2 · orphan-root

```text
🚀 lookup(row: string, column: string): string[] [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:54]
  └─> map(…)(form: VerbFormRow): string [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:61]
```

**59. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(person: string, number: string): string[] [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/verb-forms.tsx:107]
  └─> map(…)(row: VerbFormRow): string [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/verb-forms.tsx:112]
```

**60. `FormsOfKind`** — depth 2 · orphan-root

```text
🚀 FormsOfKind(properties: Readonly<FormsOfKindProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/forms-of-kind.tsx:25]
   ↳ The table for the kind of forms a lexeme turned out to have, or a note that it has none.
  └─> filter(…)(row: LexemeFormRow): boolean [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/forms-of-kind.tsx:33]
```

**61. `LexemeForms`** — depth 2 · orphan-root

```text
🚀 LexemeForms(properties: Readonly<LexemeFormsProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/lexeme-forms.tsx:31]
   ↳ A lexeme's declension or conjugation, folded away until opened; its forms load on first open through the route's loader.
  └─> useEffect(…)(): () => void | undefined [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/lexeme-forms.tsx:76]
```

**62. `LexemePronunciations`** — depth 2 · orphan-root

```text
🚀 LexemePronunciations(properties: Readonly<LexemePronunciationsProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-sections/components/lexeme-pronunciations/lexeme-pronunciations.tsx:25]
   ↳ How a lexeme is pronounced in each variant of Latin that has a transcription, such as classical and ecclesiastical,…
  └─> map(…)({ phonetic, variant }: LexemePronunciation): JSX.Element [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-sections/components/lexeme-pronunciations/lexeme-pronunciations.tsx:58]
```

**63. `countClipped`** — depth 2 · orphan-root

```text
🚀 countClipped(list: HTMLElement): number [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-sections/components/lexeme-translations/hooks/use-clipped-count/use-clipped-count.ts:18]
   ↳ How many of a list's items end below its first two lines.
  └─> filter(…)(item: Element): boolean [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-sections/components/lexeme-translations/hooks/use-clipped-count/use-clipped-count.ts:24]
```

**64. `LexemeSections`** — depth ≥ 2 · orphan-root

```text
🚀 LexemeSections(properties: Readonly<LexemeSectionsProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-sections/lexeme-sections.tsx:34]
   ↳ The sections below a lexeme's heading: meaning, inflected forms, pronunciation, and origin, each only when selected and…
  └─> useLexemeSections(): UseLexemeSectionsResult [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-sections/hooks/use-lexeme-sections/use-lexeme-sections.ts:11]
     ↳ Says which sections sit below a lexeme card's heading, so whatever draws them and whatever opens onto them agree.
```

**65. `collapseMatches`** — depth 2 · orphan-root

```text
🚀 collapseMatches(…): { hidden: string[]; shown: MatchedForm[]; } [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-matched-forms/hooks/use-matched-forms/use-matched-forms.ts:21]
   ↳ Folds readings beyond a maximum away, returning those shown and hidden.
  └─> map(…)(group: string[]): string [projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-matched-forms/hooks/use-matched-forms/use-matched-forms.ts:36]
```

**66. `LexemeCard`** — depth ≥ 2 · orphan-root

```text
🚀 LexemeCard(properties: Readonly<LexemeCardProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme-card/lexeme-card.tsx:31]
   ↳ One dictionary entry: its parts, inflection, pronunciation, meaning, and origin, plus the inflected forms the search…
  └─> useLexemeWords(): UseLexemeWordsResult [projects/lexico/lexico-web/src/components/lexeme-card/hooks/use-lexeme-words/use-lexeme-words.ts:9]
     ↳ Words a lexeme's heading, frequency and part of speech.
```

**67. `readLookupHistory`** — depth 2 · orphan-root

```text
🚀 readLookupHistory(): HistoryEntry[] [projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/hooks/use-history-store/hooks/use-history-storage/use-history-storage.ts:25]
   ↳ The stored history, or none when storage is missing or invalid.
  └─> flatMap(…)(…): ({ definition: string | null; form: string; kind: "lookup"; lexemeId?: string | null | undefined; line: number; recordedAt: number; slug: string; title?: string | undefined; token: number; word: string; } | { ...; } | { ...; })[] [projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/hooks/use-history-store/hooks/use-history-storage/use-history-storage.ts:36]
```

**68. `recordText`** — depth ≥ 2 · orphan-root

```text
🚀 recordText(…): ({ definition: string | null; form: string; kind: "lookup"; lexemeId?: string | null | undefined; line: number; recordedAt: number; slug: string; title?: string | undefined; token: number; word: string; } | { ...; } | { ...; })[] [projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/hooks/use-history-store/use-history-store.ts:38]
   ↳ Puts a text opening first, unless it repeats the newest entry.
  └─> capped(entries: HistoryEntry[]): HistoryEntry[] [projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/hooks/use-history-store/use-history-store.ts:34]
     ↳ Keeps the newest entries up to the shared cap.
```

**69. `toResultsShape`** — depth ≥ 2 · orphan-root

```text
🚀 toResultsShape(…): { depth: number; headers: { name: string; slug: string; }[]; } [projects/lexico/lexico-web/src/components/dictionary-page/hooks/use-results-shape/use-results-shape.ts:19]
  └─> expandFacets(…): string[] [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/attribute-index.utilities.ts:9]
     ↳ A grouping's facets or a sort's fields as the APIs count them: a root as its attributes, disabled too, each once.
```

**70. `toUnknownError`** — depth ≥ 2 · orphan-root

```text
🚀 toUnknownError(…): ApiError | undefined [projects/lexico/lexico-web/src/components/dictionary-page/hooks/use-results-shape/use-results-shape.ts:55]
   ↳ A slug the query names that the catalog lacks, as the API's error.
  └─> ApiError.constructor(message: string, code: string | undefined, status?: number): ApiError [projects/common/presentation/src/components/querying/query-client/query-client.constants.ts:9]
```

**71. `toLine`** — depth 2 · orphan-root

```text
🚀 toLine(result: LexemeResult, isOpen: boolean): string | undefined [projects/lexico/lexico-web/src/components/dictionary-page/hooks/use-lemma-cells/use-lemma-cells.ts:33]
  └─> joinTranslations({ translations }: LexemeResult, isOpen: boolean): string [projects/lexico/lexico-web/src/components/dictionary-page/hooks/use-lemma-cells/use-lemma-cells.ts:45]
     ↳ The translations on one line; an open row's section says them instead.
```

**72. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(result: LexemeResult, isOpen: boolean): JSX.Element [projects/lexico/lexico-web/src/components/dictionary-page/dictionary-page.tsx:138]
  └─> map(…)({ slug, text }: { slug: string; text: string | undefined; }): JSX.Element [projects/lexico/lexico-web/src/components/dictionary-page/dictionary-page.tsx:154]
```

**73. `loader`** — depth 2 · orphan-root

```text
🚀 loader(…): void [projects/lexico/lexico-web/src/routes/dictionary/route.tsx:53]
  └─> catch(…)(): void [projects/lexico/lexico-web/src/routes/dictionary/route.tsx:59]
```

**74. `highlightSegments`** — depth 2 · orphan-root

```text
🚀 highlightSegments(…): HighlightSegment[] [projects/lexico/lexico-web/src/components/library-page/components/library-highlight/hooks/use-library-highlight/use-library-highlight.ts:20]
   ↳ Splits a value at the match ranges the API reported.
  └─> from(…)(): boolean [projects/lexico/lexico-web/src/components/library-page/components/library-highlight/hooks/use-library-highlight/use-library-highlight.ts:25]
```

**75. `toLibraryCatalog`** — depth 2 · orphan-root

```text
🚀 toLibraryCatalog(api: ApiLibraryAttributes): LibraryCatalog [projects/lexico/lexico-web/src/components/library-page/library-page.utilities.ts:41]
   ↳ The query bar's catalog: the API's attributes as they are.
  └─> map(…)(…): { isDisabled: boolean; isFilterable: boolean; isFilteringRequired: boolean; isGroupable: boolean; isGroupingDefault: boolean; isMultivalued: boolean; isSelectable: boolean; isSelectingDefault: boolean; ... 8 more ...; valueType: NonNullable<...> | null; } [projects/lexico/lexico-web/src/components/library-page/library-page.utilities.ts:55]
```

**76. `renderProperties`** — depth ≥ 2 · orphan-root

```text
🚀 renderProperties(heading: QueryHeading): ReactNode [projects/lexico/lexico-web/src/components/library-page/library-page.tsx:74]
  └─> filter(…)({ text }: { slug: string; text: string; }): boolean [projects/lexico/lexico-web/src/components/library-page/library-page.tsx:80]
```

**77. `loader`** — depth 2 · orphan-root

```text
🚀 loader(…): void [projects/lexico/lexico-web/src/routes/library/route.tsx:47]
  └─> catch(…)(): void [projects/lexico/lexico-web/src/routes/library/route.tsx:53]
```

**78. `readFontSize`** — depth 2 · orphan-root

```text
🚀 readFontSize(): FontSize | undefined [projects/lexico/lexico-web/src/components/reader/hooks/use-font-size/use-font-size.ts:37]
   ↳ The font size this browser chose, or undefined.
  └─> find(…)(size: FontSize): boolean [projects/lexico/lexico-web/src/components/reader/hooks/use-font-size/use-font-size.ts:41]
```

**79. `describeFacts`** — depth ≥ 2 · orphan-root

```text
🚀 describeFacts(text: Readonly<ReaderText>): ReaderFact[] [projects/lexico/lexico-web/src/components/reader/components/reader-header/hooks/use-reader-header/use-reader-header.ts:25]
   ↳ The facts the header shows, each left out when empty.
  └─> flatMap(…)(…): { label: string; value: string; }[] [projects/lexico/lexico-web/src/components/reader/components/reader-header/hooks/use-reader-header/use-reader-header.ts:40]
```

**80. `WordDetail`** — depth 2 · orphan-root

```text
🚀 WordDetail(properties: Readonly<WordDetailProperties>): ReactNode [projects/lexico/lexico-web/src/components/reader/components/reader-lines/components/reader-line/components/word-card/components/word-detail/word-detail.tsx:21]
   ↳ The lemma, form, translations, and entry link of one candidate reading.
  └─> map(…)(translation: string, position: number): JSX.Element [projects/lexico/lexico-web/src/components/reader/components/reader-lines/components/reader-line/components/word-card/components/word-detail/word-detail.tsx:54]
```

**81. `summarizeLookup`** — depth 2 · orphan-root

```text
🚀 summarizeLookup(…): WordCardLookup [projects/lexico/lexico-web/src/components/reader/components/reader-lines/components/reader-line/components/word-card/hooks/use-word-card/use-word-card.ts:37]
   ↳ What the history keeps of a finished lookup: reading or note.
  └─> chooseCandidate(…): { definition: string | null; description: string; lemma: string; lexemeId: string; partOfSpeech: string; translations: Array<string>; } | undefined [projects/lexico/lexico-web/src/components/reader/components/reader-lines/components/reader-line/components/word-card/hooks/use-word-card/use-word-card.ts:24]
     ↳ The reading the card shows: the only one, or the chosen.
```

**82. `listReadings`** — depth 2 · orphan-root

```text
🚀 listReadings(candidates: WordCandidate[]): WordCardReading[] [projects/lexico/lexico-web/src/components/reader/components/reader-lines/components/reader-line/components/word-card/hooks/use-word-card/use-word-card.ts:64]
   ↳ Numbers each reading with its position and a unique key.
  └─> map(…)(…): { candidate: { definition: string | null; description: string; lemma: string; lexemeId: string; partOfSpeech: string; translations: Array<string>; }; key: string; position: number; } [projects/lexico/lexico-web/src/components/reader/components/reader-lines/components/reader-line/components/word-card/hooks/use-word-card/use-word-card.ts:67]
```

**83. `handleOpenChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleOpenChange(isOpening: boolean): void [projects/lexico/lexico-web/src/components/reader/components/reader-lines/components/reader-line/components/word-card/word-card.tsx:64]
  └─> then(…)(…): void [projects/lexico/lexico-web/src/components/reader/components/reader-lines/components/reader-line/components/word-card/word-card.tsx:78]
```

**84. `ReaderLine`** — depth 2 · orphan-root

```text
🚀 ReaderLine(properties: Readonly<ReaderLineProperties>): ReactNode [projects/lexico/lexico-web/src/components/reader/components/reader-lines/components/reader-line/reader-line.tsx:28]
   ↳ One line of a text: its label, then each word as a button that opens its word card and each punctuation mark as plain…
  └─> map(…)(…): { id: string; index: number; data: string; isPunctuation: boolean; } [projects/lexico/lexico-web/src/components/reader/components/reader-lines/components/reader-line/reader-line.tsx:42]
```

**85. `textDraft`** — depth 2 · orphan-root

```text
🚀 textDraft(text: Readonly<ReaderText>): TextDraft [projects/lexico/lexico-web/src/components/reader/hooks/use-reader-history/hooks/use-reader-lines/use-reader-lines.ts:26]
   ↳ What the history keeps of a text the reader opened.
  └─> describeOrigin(text: Readonly<ReaderText>): string [projects/lexico/lexico-web/src/components/reader/hooks/use-reader-history/hooks/use-reader-lines/use-reader-lines.ts:20]
     ↳ Names a text for a history entry: parent work, then title.
```

**86. `getRouter`** — depth 2 · orphan-root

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
| `useLibraryQuery` | 8 | `useQueryCatalog`, `useQuerySlices`, `useResultsShape`, `useResults`, `useOpenPaths`, `map(…)`, `expandFacets`, `listLibrarySearches` | `projects/lexico/lexico-web/src/components/library-page/hooks/use-library-query/use-library-query.ts:27` |

<details>
<summary>160 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `useLookupHistory` | 7 | `useHistoryStore`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useEffect(…)` | `projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/use-lookup-history.ts:23` |
| `DictionaryPage` | 7 | `useLexemeSections`, `useLexemeWords`, `useFormLoader`, `useQueryFailure`, `useDictionaryReads`, `useDictionaryQuery`, `useLemmaCells` | `projects/lexico/lexico-web/src/components/dictionary-page/dictionary-page.tsx:50` |
| `useReaderHistory` | 7 | `useEntryKind`, `useReaderLines`, `useLookupHistory`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useEffect(…)` | `projects/lexico/lexico-web/src/components/reader/hooks/use-reader-history/use-reader-history.ts:23` |
| `AdjectiveForms` | 6 | `filter(…)`, `filter(…)`, `filter(…)`, `map(…)`, `map(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/adjective-forms/adjective-forms.tsx:41` |
| `toLexemeResult` | 6 | `toLexemeForms`, `describeMatch`, `matchForms`, `flatMap(…)`, `toPronunciations`, `map(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/hooks/use-lexeme-results/use-lexeme-results.ts:120` |
| `ReaderLines` | 6 | `useMergedLines`, `useCallback(…)`, `useEffect(…)`, `useEffect(…)`, `useEffect(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/reader/components/reader-lines/reader-lines.tsx:40` |
| `Reader` | 6 | `useFontSize`, `useReaderHistory`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useEffect(…)` | `projects/lexico/lexico-web/src/components/reader/reader.tsx:36` |
| `RoutePage` | 5 | `useHistoryList`, `useEntryKind`, `useLookupHistory`, `useCallback(…)`, `map(…)` | `projects/lexico/lexico-web/src/routes/history/route.tsx:36` |
| `LibraryTextEntry` | 5 | `useLibraryValues`, `map(…)`, `map(…)`, `some(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-text-entry/library-text-entry.tsx:38` |
| `listLibrarySearches` | 5 | `filter(…)`, `filter(…)`, `map(…)`, `filter(…)`, `filter(…)` | `projects/lexico/lexico-web/src/components/library-page/library-page.utilities.ts:25` |
| `WordCard` | 5 | `useWordCandidates`, `useWordCard`, `useEffect(…)`, `useEffect(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/reader/components/reader-lines/components/reader-line/components/word-card/word-card.tsx:43` |
| `matchForms` | 4 | `flatMap(…)`, `normalize`, `flatMap(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/hooks/use-lexeme-results/use-lexeme-results.ts:59` |
| `useCallback(…)` | 4 | `readApi`, `toApiQuery`, `findSearch`, `map(…)` | `projects/lexico/lexico-web/src/components/dictionary-page/hooks/use-dictionary-reads/use-dictionary-reads.ts:57` |
| `LibraryPage` | 4 | `useQueryFailure`, `useLibraryReads`, `useLibraryValues`, `useLibraryQuery` | `projects/lexico/lexico-web/src/components/library-page/library-page.tsx:44` |
| `findSearch` | 3 | `filter(…)`, `find(…)`, `find(…)` | `projects/lexico/lexico-web/src/components/dictionary-page/dictionary-page.utilities.ts:28` |
| `NounForms` | 3 | `filter(…)`, `map(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/noun-forms/noun-forms.tsx:27` |
| `tabulate` | 3 | `axis`, `map(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:39` |
| `nonFiniteSections` | 3 | `filter(…)`, `tabulate`, `ofKind` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-forms/components/forms-of-kind/components/verb-forms/hooks/use-verb-forms/use-verb-forms.ts:68` |
| `LexemeTranslations` | 3 | `useClippedCount`, `useCallback(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/lexeme-card/components/lexeme-sections/components/lexeme-translations/lexeme-translations.tsx:29` |
| `useHistoryStore` | 3 | `useHistoryStorage`, `useEntryKind`, `useMemo(…)` | `projects/lexico/lexico-web/src/components/reader/hooks/use-lookup-history/hooks/use-history-store/use-history-store.ts:21` |
| `toResultsShape` | 3 | `expandFacets`, `map(…)`, `filter(…)` | `projects/lexico/lexico-web/src/components/dictionary-page/hooks/use-results-shape/use-results-shape.ts:19` |
| `useDictionaryReads` | 3 | `useLexemeResults`, `useCallback(…)`, `useCallback(…)` | `projects/lexico/lexico-web/src/components/dictionary-page/hooks/use-dictionary-reads/use-dictionary-reads.ts:33` |
| `toValueText` | 3 | `find(…)`, `formatYears`, `toYear` | `projects/lexico/lexico-web/src/components/library-page/hooks/use-library-values/use-library-values.ts:21` |
| `findMatches` | 3 | `flatMap(…)`, `filter(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/library-page/hooks/use-library-values/use-library-values.ts:47` |
| `readFacet` | 3 | `readApi`, `toApiQuery`, `map(…)` | `projects/lexico/lexico-web/src/components/library-page/hooks/use-library-reads/use-library-reads.ts:42` |
| `renderProperties` | 3 | `filter(…)`, `map(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/library-page/library-page.tsx:74` |
| `ReaderHeader` | 3 | `useReaderHeader`, `toLibrarySearch`, `map(…)` | `projects/lexico/lexico-web/src/components/reader/components/reader-header/reader-header.tsx:28` |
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
| `LibraryHighlight` | 2 | `useLibraryHighlight`, `map(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-highlight/library-highlight.tsx:27` |
| `useLibraryValues` | 2 | `useQueryCatalog`, `useResultFormat` | `projects/lexico/lexico-web/src/components/library-page/hooks/use-library-values/use-library-values.ts:13` |
| `formatYears` | 2 | `map(…)`, `filter(…)` | `projects/lexico/lexico-web/src/components/library-page/hooks/use-library-values/use-library-values.ts:78` |
| `toLibraryCatalog` | 2 | `map(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/library-page/library-page.utilities.ts:41` |
| `validateLibrarySearch` | 2 | `readQuery`, `map(…)` | `projects/lexico/lexico-web/src/components/library-page/library-page.utilities.ts:112` |
| `map(…)` | 2 | `some(…)`, `filter(…)` | `projects/lexico/lexico-web/src/components/library-page/hooks/use-library-reads/use-library-reads.ts:64` |
| `readRows` | 2 | `readApi`, `toApiQuery` | `projects/lexico/lexico-web/src/components/library-page/hooks/use-library-reads/use-library-reads.ts:80` |
| `loader` | 2 | `catch(…)`, `toLibraryCatalogOptions` | `projects/lexico/lexico-web/src/routes/library/route.tsx:47` |
| `RoutePage` | 2 | `useCatalogQuery`, `toLibraryCatalogOptions` | `projects/lexico/lexico-web/src/routes/library/route.tsx:71` |
| `beforeLoad` | 2 | `readCatalog`, `toSearchQuery` | `projects/lexico/lexico-web/src/routes/search/route.tsx:18` |
| `useReaderHeader` | 2 | `useLibraryValues`, `useMemo(…)` | `projects/lexico/lexico-web/src/components/reader/components/reader-header/hooks/use-reader-header/use-reader-header.ts:16` |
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
| `useLibraryHighlight` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-highlight/hooks/use-library-highlight/use-library-highlight.ts:12` |
| `highlightSegments` | 1 | `from(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-highlight/hooks/use-library-highlight/use-library-highlight.ts:20` |
| `flatMap(…)` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/library-page/hooks/use-library-values/use-library-values.ts:57` |
| `map(…)` | 1 | `formatYear` | `projects/lexico/lexico-web/src/components/library-page/hooks/use-library-values/use-library-values.ts:81` |
| `map(…)` | 1 | `find(…)` | `projects/lexico/lexico-web/src/components/library-page/components/library-text-entry/library-text-entry.tsx:61` |
| `queryFn` | 1 | `readApi` | `projects/lexico/lexico-web/src/components/library-page/library-page.utilities.ts:86` |
| `toLibrarySearch` | 1 | `validateLibrarySearch` | `projects/lexico/lexico-web/src/components/library-page/library-page.utilities.ts:101` |
| `toApiQuery` | 1 | `toQueryInput` | `projects/lexico/lexico-web/src/components/library-page/hooks/use-library-reads/use-library-reads.ts:101` |
| `head` | 1 | `listLibrarySearches` | `projects/lexico/lexico-web/src/routes/library/route.tsx:31` |
| `anonymous` | 1 | `validateLibrarySearch` | `projects/lexico/lexico-web/src/routes/library/route.tsx:59` |
| `useFontSize` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/components/reader/hooks/use-font-size/use-font-size.ts:13` |
| `readFontSize` | 1 | `find(…)` | `projects/lexico/lexico-web/src/components/reader/hooks/use-font-size/use-font-size.ts:37` |
| `FontSizeControl` | 1 | `useFontSize` | `projects/lexico/lexico-web/src/components/reader/components/font-size-control/font-size-control.tsx:32` |
| `describeFacts` | 1 | `flatMap(…)` | `projects/lexico/lexico-web/src/components/reader/components/reader-header/hooks/use-reader-header/use-reader-header.ts:25` |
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
