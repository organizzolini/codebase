<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/lexico/lexico-web`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 576 |
| Files | 212 |
| Calls traced | 376 |
| Call stacks | 110 |
| Deepest stack | 7 |
| Stacks through recursion | 0 |
| Unfollowable calls | 220 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 9 |
| `maximumCallableBreadth` | 9 |

### Call stacks (depth)

**1. `handler(…)`** — depth 7 · orphan-root

```text
🚀 handler(…)(…): Promise<LexemeResult | null> [projects/lexico/lexico-web/src/components/history/history-lexeme/history-lexeme.constants.ts:17]
  └─> findHistoryLexeme(input: Readonly<HistoryLexemeInput>): Promise<LexemeResult | null> [projects/lexico/lexico-web/src/components/history/history-lexeme/history-lexeme.utilities.ts:20]
     ↳ Finds the lexeme a history entry recorded and shapes it like a search result.
    └─> searchDictionary(query: string): Promise<LexemeResult[]> [projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:80]
       ↳ Searches Latin and English at once, since a query is not labeled with its language, and merges both results, best match…
      └─> map(…)(node: ResultNode): LexemeResult [projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:100]
        └─> toLexemeResult(node: ResultNode, query: string): LexemeResult [projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:148]
           ↳ One result as the page shows it, from one as the API returns it.
          └─> toLexemeForms(lexeme: ResultNode["lexeme"]): LexemeFormRow[] [projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:215]
             ↳ A lexeme's forms with the grammar of each beside its kind.
            └─> map(…)(…): { id: string; kind: string; word: string; number?: string; case?: string; degree?: string; gender?: string; mood?: string; person?: string; tense?: string; voice?: string; } [projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:217]
```

**2. `handler(…)`** — depth 6 · orphan-root

```text
🚀 handler(…)(…): Promise<LexemeResult[]> [projects/lexico/lexico-web/src/components/search/search-results/search.constants.ts:20]
  └─> searchDictionary(query: string): Promise<LexemeResult[]> [projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:80]
     ↳ Searches Latin and English at once, since a query is not labeled with its language, and merges both results, best match…
    └─> map(…)(node: ResultNode): LexemeResult [projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:100]
      └─> toLexemeResult(node: ResultNode, query: string): LexemeResult [projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:148]
         ↳ One result as the page shows it, from one as the API returns it.
        └─> toLexemeForms(lexeme: ResultNode["lexeme"]): LexemeFormRow[] [projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:215]
           ↳ A lexeme's forms with the grammar of each beside its kind.
          └─> map(…)(…): { id: string; kind: string; word: string; number?: string; case?: string; degree?: string; gender?: string; mood?: string; person?: string; tense?: string; voice?: string; } [projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:217]
```

**3. `Reader`** — depth ≥ 6 · orphan-root

```text
🚀 Reader(properties: Readonly<{ text: ReaderText; }>): ReactNode [projects/lexico/lexico-web/src/routes/texts.$slug.tsx:81]
   ↳ One text laid out for reading: header, controls, lines, and adjacent texts, as cells of the page's grid, beside the…
  └─> useReaderHistory(parameters: Readonly<UseReaderHistoryParameters>): UseReaderHistoryResult [projects/lexico/lexico-web/src/hooks/reader/use-reader-history/use-reader-history.ts:22]
     ↳ Keeps the reader's history: records the text and lookups, and opens or focuses an entry.
    └─> useLookupHistory(): UseLookupHistoryResult [projects/lexico/lexico-web/src/hooks/history/use-lookup-history/use-lookup-history.ts:23]
       ↳ The history this browser keeps, newest first, with functions to record a word lookup, a search, or a text opening and…
      └─> useHistoryStore(): UseHistoryStoreResult [projects/lexico/lexico-web/src/hooks/history/use-lookup-history/hooks/use-history-store/use-history-store.ts:21]
         ↳ Reads, records and writes the lookup history in storage.
        └─> useHistoryStorage(): UseHistoryStorageResult [projects/lexico/lexico-web/src/hooks/history/use-lookup-history/hooks/use-history-store/hooks/use-history-storage/use-history-storage.ts:17]
           ↳ Reads and writes the lookup history in browser storage.
          └─> useMemo(…)(…): { readLookupHistory: () => HistoryEntry[]; writeLookupHistory: (entries: readonly HistoryEntry[]) => void; } [projects/lexico/lexico-web/src/hooks/history/use-lookup-history/hooks/use-history-store/hooks/use-history-storage/use-history-storage.ts:23]
```

<details>
<summary>107 more call stacks</summary>

**4. `HistoryPage`** — depth ≥ 5 · declared

```text
🚀 HistoryPage(): ReactNode [projects/lexico/lexico-web/src/routes/history.tsx:36]
   ↳ The history page: every lookup and search, with a way to clear them.
  └─> useLookupHistory(): UseLookupHistoryResult [projects/lexico/lexico-web/src/hooks/history/use-lookup-history/use-lookup-history.ts:23]
     ↳ The history this browser keeps, newest first, with functions to record a word lookup, a search, or a text opening and…
    └─> useHistoryStore(): UseHistoryStoreResult [projects/lexico/lexico-web/src/hooks/history/use-lookup-history/hooks/use-history-store/use-history-store.ts:21]
       ↳ Reads, records and writes the lookup history in storage.
      └─> useHistoryStorage(): UseHistoryStorageResult [projects/lexico/lexico-web/src/hooks/history/use-lookup-history/hooks/use-history-store/hooks/use-history-storage/use-history-storage.ts:17]
         ↳ Reads and writes the lookup history in browser storage.
        └─> useMemo(…)(…): { readLookupHistory: () => HistoryEntry[]; writeLookupHistory: (entries: readonly HistoryEntry[]) => void; } [projects/lexico/lexico-web/src/hooks/history/use-lookup-history/hooks/use-history-store/hooks/use-history-storage/use-history-storage.ts:23]
```

**5. `SearchPage`** — depth ≥ 5 · declared

```text
🚀 SearchPage(): ReactNode [projects/lexico/lexico-web/src/routes/search.tsx:86]
   ↳ The search page: a search bar over either the landing logo or the results.
  └─> useLookupHistory(): UseLookupHistoryResult [projects/lexico/lexico-web/src/hooks/history/use-lookup-history/use-lookup-history.ts:23]
     ↳ The history this browser keeps, newest first, with functions to record a word lookup, a search, or a text opening and…
    └─> useHistoryStore(): UseHistoryStoreResult [projects/lexico/lexico-web/src/hooks/history/use-lookup-history/hooks/use-history-store/use-history-store.ts:21]
       ↳ Reads, records and writes the lookup history in storage.
      └─> useHistoryStorage(): UseHistoryStorageResult [projects/lexico/lexico-web/src/hooks/history/use-lookup-history/hooks/use-history-store/hooks/use-history-storage/use-history-storage.ts:17]
         ↳ Reads and writes the lookup history in browser storage.
        └─> useMemo(…)(…): { readLookupHistory: () => HistoryEntry[]; writeLookupHistory: (entries: readonly HistoryEntry[]) => void; } [projects/lexico/lexico-web/src/hooks/history/use-lookup-history/hooks/use-history-store/hooks/use-history-storage/use-history-storage.ts:23]
```

**6. `nonFiniteSections`** — depth ≥ 5 · orphan-root

```text
🚀 nonFiniteSections(rows: VerbFormRow[]): NonFiniteSection[] [projects/lexico/lexico-web/src/hooks/forms/use-verb-forms/use-verb-forms.ts:68]
   ↳ Groups forms without a person into tables by tense, voice, or case.
  └─> tabulate(…): NonFiniteSection | undefined [projects/lexico/lexico-web/src/hooks/forms/use-verb-forms/use-verb-forms.ts:39]
     ↳ Tables forms by a row key and a column key, keeping the keys the forms use, or nothing when no form is left.
    └─> axis(order: string[], of: typeof keys.row): string[] [projects/lexico/lexico-web/src/hooks/forms/use-verb-forms/use-verb-forms.ts:44]
      └─> filter(…)(key: string): boolean [projects/lexico/lexico-web/src/hooks/forms/use-verb-forms/use-verb-forms.ts:45]
        └─> some(…)(form: VerbFormRow): boolean [projects/lexico/lexico-web/src/hooks/forms/use-verb-forms/use-verb-forms.ts:45]
```

**7. `HistoryCard`** — depth ≥ 4 · orphan-root

```text
🚀 HistoryCard(properties: Readonly<HistoryCardProperties>): ReactNode [projects/lexico/lexico-web/src/components/history/history-card/history-card.tsx:39]
   ↳ One interaction from the reader's history as a card: a word looked up, a search made, or a text opened.
  └─> useHistoryList(): UseHistoryListResult [projects/lexico/lexico-web/src/hooks/history/use-history-list/use-history-list.ts:13]
     ↳ Titles, details and keys a history entry for the list.
    └─> useEntryKind(): UseEntryKindResult [projects/lexico/lexico-web/src/hooks/history/use-entry-kind/use-entry-kind.ts:15]
       ↳ Tells whether a history entry is a lookup or a text opening.
      └─> useMemo(…)(…): { isLookupEntry: (entry: HistoryEntry) => entry is LookupEntry; isTextEntry: (entry: HistoryEntry) => entry is TextEntry; } [projects/lexico/lexico-web/src/hooks/history/use-entry-kind/use-entry-kind.ts:21]
```

**8. `handler(…)`** — depth 4 · orphan-root

```text
🚀 handler(…)(…): Promise<{ totalCount: number; pageCount: number; texts: Array<{ childCount: number; matches: Array<{ field: string; start: number; end: number; }>; text: { id: string; slug: string; title: string; type: string; collection: TextCollection | null; edition: string | null; editors: string | null; findSpot: string | null... [projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-tree.constants.ts:32]
  └─> fetchLibraryWorks(input: Readonly<GetLibraryWorksInput>): Promise<LibraryTextsPage> [projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-tree.utilities.ts:35]
     ↳ Asks the API for one page of an author's top-level works under the library's filters.
    └─> toFilters(input: Readonly<GetLibraryInput>): LibraryFilters [projects/lexico/lexico-web/src/components/library/library-grid/library-grid.utilities.ts:34]
       ↳ The filters the URL names, as the API reads them.
      └─> toRange(minimum: number | undefined, maximum: number | undefined): LibraryRange | null [projects/lexico/lexico-web/src/components/library/library-grid/library-grid.utilities.ts:64]
         ↳ A range with at least one bound, or null when the filter is not set.
```

**9. `LibraryTextChildren`** — depth ≥ 4 · orphan-root

```text
🚀 LibraryTextChildren(properties: Readonly<LibraryTextChildrenProperties>): ReactNode [projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-children.tsx:33]
   ↳ The children of one Text, fetched a page at a time as the Text opens, with a button for the next page when it holds…
  └─> useLibraryTextTree(): UseLibraryTextTreeResult [projects/lexico/lexico-web/src/hooks/library/use-library-text-tree/use-library-text-tree.ts:20]
     ↳ Merges, numbers and splits the levels of the library's text tree.
    └─> useTitleNumerals(): UseTitleNumeralsResult [projects/lexico/lexico-web/src/hooks/library/use-library-text-tree/hooks/use-title-numerals/use-title-numerals.ts:10]
       ↳ Reads the numerals that end a text title.
      └─> useMemo(…)(): { trailingNumerals: (tokens: readonly string[]) => number[]; } [projects/lexico/lexico-web/src/hooks/library/use-library-text-tree/hooks/use-title-numerals/use-title-numerals.ts:16]
```

**10. `LibraryTextTree`** — depth ≥ 4 · orphan-root

```text
🚀 LibraryTextTree(properties: Readonly<LibraryTextTreeProperties>): ReactNode [projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-tree.tsx:33]
   ↳ One level of an author's Texts as a stacked Frame: each a row or an expandable panel, with numbered leaves gathered…
  └─> useLibraryTextTree(): UseLibraryTextTreeResult [projects/lexico/lexico-web/src/hooks/library/use-library-text-tree/use-library-text-tree.ts:20]
     ↳ Merges, numbers and splits the levels of the library's text tree.
    └─> useTitleNumerals(): UseTitleNumeralsResult [projects/lexico/lexico-web/src/hooks/library/use-library-text-tree/hooks/use-title-numerals/use-title-numerals.ts:10]
       ↳ Reads the numerals that end a text title.
      └─> useMemo(…)(): { trailingNumerals: (tokens: readonly string[]) => number[]; } [projects/lexico/lexico-web/src/hooks/library/use-library-text-tree/hooks/use-title-numerals/use-title-numerals.ts:16]
```

**11. `LibraryGrid`** — depth ≥ 4 · orphan-root

```text
🚀 LibraryGrid(properties: Readonly<LibraryGridProperties>): ReactNode [projects/lexico/lexico-web/src/components/library/library-grid/library-grid.tsx:29]
   ↳ The library's Author cards in a grid, expanded when a search is on.
  └─> useLibraryGrid(): UseLibraryGridResult [projects/lexico/lexico-web/src/hooks/library/use-library-grid/use-library-grid.ts:17]
     ↳ Divides the library's authors into headed sections.
    └─> useLibraryGroup(): UseLibraryGroupResult [projects/lexico/lexico-web/src/hooks/library/use-library-group/use-library-group.ts:18]
       ↳ Words, orders and toggles the library's group attributes.
      └─> useMemo(…)(…): { describeGroup: (field: LibraryGroupField) => string; groupHeading: (row: Readonly<LibraryAuthorRow>, groups: readonly LibraryGroupField[]) => null | string; reorderGroups: (groups: readonly LibraryGroupField[], order: readonly string[]) => LibraryGroupField[]; toggleGroup: (groups: readonly LibraryGroupField[], fi... [projects/lexico/lexico-web/src/hooks/library/use-library-group/use-library-group.ts:24]
```

**12. `handler(…)`** — depth 4 · orphan-root

```text
🚀 handler(…)(…): Promise<{ totalCount: number; pageCount: number; authors: Array<{ workCount: number; author: { id: string; slug: string; name: string; fullName: string | null; era: AuthorEra | null; startYear: number | null; endYear: number | null; }; matches: Array<{ field: string; start: number; end: number; }>; works: Array<{ ch... [projects/lexico/lexico-web/src/components/library/library-grid/library-grid.constants.ts:17]
  └─> fetchLibrary(input: Readonly<GetLibraryInput>): Promise<LibraryPageResult> [projects/lexico/lexico-web/src/components/library/library-grid/library-grid.utilities.ts:18]
     ↳ Asks the API for one page of the library and returns what it answers.
    └─> toFilters(input: Readonly<GetLibraryInput>): LibraryFilters [projects/lexico/lexico-web/src/components/library/library-grid/library-grid.utilities.ts:34]
       ↳ The filters the URL names, as the API reads them.
      └─> toRange(minimum: number | undefined, maximum: number | undefined): LibraryRange | null [projects/lexico/lexico-web/src/components/library/library-grid/library-grid.utilities.ts:64]
         ↳ A range with at least one bound, or null when the filter is not set.
```

**13. `createLibraryFilterFields`** — depth 4 · orphan-root

```text
🚀 createLibraryFilterFields(facets: LibraryFacetsResult, used: ReadonlySet<string>): FilterField[] [projects/lexico/lexico-web/src/hooks/library/use-library-toolbar/hooks/use-filter-fields/use-filter-fields.ts:53]
   ↳ The fields the Filter menu offers; fields in use are disabled.
  └─> map(…)(…): FilterField<unknown, unknown> [projects/lexico/lexico-web/src/hooks/library/use-library-toolbar/hooks/use-filter-fields/use-filter-fields.ts:79]
    └─> range(key: LibraryFilterKey, label: string): FilterField [projects/lexico/lexico-web/src/hooks/library/use-library-toolbar/hooks/use-filter-fields/use-filter-fields.ts:57]
      └─> toIcon(key: LibraryFilterKey): ReactNode [projects/lexico/lexico-web/src/hooks/library/use-library-toolbar/hooks/use-filter-fields/use-filter-fields.ts:36]
         ↳ The icon of a filter, the same one its Sort counterpart wears.
```

**14. `LibraryOptionMenu`** — depth ≥ 4 · orphan-root

```text
🚀 LibraryOptionMenu(properties: Readonly<LibraryOptionMenuProperties>): ReactNode [projects/lexico/lexico-web/src/components/library/library-sort/components/library-option-menu/library-option-menu.tsx:46]
   ↳ A button that opens a searchable checklist of options, first in a button group with the chips it is given joined after…
  └─> useLibraryToolbar(): UseLibraryToolbarResult [projects/lexico/lexico-web/src/hooks/library/use-library-toolbar/use-library-toolbar.ts:16]
     ↳ Builds the library toolbar's filter fields, items and queries.
    └─> useFilterFields(): UseFilterFieldsResult [projects/lexico/lexico-web/src/hooks/library/use-library-toolbar/hooks/use-filter-fields/use-filter-fields.ts:26]
       ↳ Builds the fields the library's Filter menu offers.
      └─> useMemo(…)(…): { createLibraryFilterFields: (facets: LibraryFacetsResult, used: ReadonlySet<string>) => FilterField[]; } [projects/lexico/lexico-web/src/hooks/library/use-library-toolbar/hooks/use-filter-fields/use-filter-fields.ts:32]
```

**15. `LibraryToolbar`** — depth ≥ 4 · orphan-root

```text
🚀 LibraryToolbar(properties: Readonly<LibraryToolbarProperties>): ReactNode [projects/lexico/lexico-web/src/components/library/library-toolbar/library-toolbar.tsx:61]
   ↳ A wrapping row of a search box and the Group, Sort, Filter, and Page strips; the search shrinks to its minimum before a…
  └─> useLibraryToolbar(): UseLibraryToolbarResult [projects/lexico/lexico-web/src/hooks/library/use-library-toolbar/use-library-toolbar.ts:16]
     ↳ Builds the library toolbar's filter fields, items and queries.
    └─> useFilterFields(): UseFilterFieldsResult [projects/lexico/lexico-web/src/hooks/library/use-library-toolbar/hooks/use-filter-fields/use-filter-fields.ts:26]
       ↳ Builds the fields the library's Filter menu offers.
      └─> useMemo(…)(…): { createLibraryFilterFields: (facets: LibraryFacetsResult, used: ReadonlySet<string>) => FilterField[]; } [projects/lexico/lexico-web/src/hooks/library/use-library-toolbar/hooks/use-filter-fields/use-filter-fields.ts:32]
```

**16. `FormsTable`** — depth ≥ 4 · orphan-root

```text
🚀 FormsTable(properties: Readonly<FormsTableProperties>): ReactNode [projects/lexico/lexico-web/src/components/forms/forms-table/forms-table.tsx:34]
   ↳ A grid of a lexeme's forms: cases or persons down the side, numbers across the top, each cell holding its word.
  └─> map(…)(row: FormsTableAxis, rowIndex: number): JSX.Element [projects/lexico/lexico-web/src/components/forms/forms-table/forms-table.tsx:57]
    └─> map(…)(column: FormsTableAxis, columnIndex: number): JSX.Element [projects/lexico/lexico-web/src/components/forms/forms-table/forms-table.tsx:62]
      └─> map(…)(word: string): JSX.Element [projects/lexico/lexico-web/src/components/forms/forms-table/forms-table.tsx:95]
```

**17. `LexemeMatchedForms`** — depth ≥ 4 · orphan-root

```text
🚀 LexemeMatchedForms(properties: Readonly<LexemeMatchedFormsProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme/lexeme-matched-forms/lexeme-matched-forms.tsx:26]
   ↳ The searched word as forms of this lexeme in one wrapping row: each matched form in bold, then each of its readings as…
  └─> map(…)({ groups, text }: MatchedForm): JSX.Element [projects/lexico/lexico-web/src/components/lexeme/lexeme-matched-forms/lexeme-matched-forms.tsx:53]
    └─> map(…)(group: string[], position: number): JSX.Element [projects/lexico/lexico-web/src/components/lexeme/lexeme-matched-forms/lexeme-matched-forms.tsx:59]
      └─> map(…)(value: string): JSX.Element [projects/lexico/lexico-web/src/components/lexeme/lexeme-matched-forms/lexeme-matched-forms.tsx:73]
```

**18. `ReaderHeader`** — depth ≥ 4 · orphan-root

```text
🚀 ReaderHeader(properties: Readonly<ReaderHeaderProperties>): ReactNode [projects/lexico/lexico-web/src/components/reader/reader-header/reader-header.tsx:26]
   ↳ The subheader beneath a text's title: its author and parent work, then its era, dates, and other characteristics, all…
  └─> useReaderHeader(): UseReaderHeaderResult [projects/lexico/lexico-web/src/hooks/reader/use-reader-header/use-reader-header.ts:15]
     ↳ Lists the facts a reader's header shows.
    └─> useLibraryAuthorCard(): UseLibraryAuthorCardResult [projects/lexico/lexico-web/src/hooks/library/use-library-author-card/use-library-author-card.ts:21]
       ↳ Writes the lines, counts and years of an author card.
      └─> useMemo(…)(…): { attributeLine: (row: LibraryTextRow) => LibraryJoinedLine; countsOf: (text: LibraryTextRow["text"]) => string; formatYears: (start: null | number, end: null | number) => string; previewOf: (works: readonly LibraryTextRow[], workCount: number) => string; } [projects/lexico/lexico-web/src/hooks/library/use-library-author-card/use-library-author-card.ts:27]
```

**19. `HistoryList`** — depth ≥ 4 · orphan-root

```text
🚀 HistoryList(properties: Readonly<HistoryListProperties>): ReactNode [projects/lexico/lexico-web/src/components/history/history-list/history-list.tsx:30]
   ↳ Lists history entries, newest first, each labelled with where it came from.
  └─> useHistoryList(): UseHistoryListResult [projects/lexico/lexico-web/src/hooks/history/use-history-list/use-history-list.ts:13]
     ↳ Titles, details and keys a history entry for the list.
    └─> useEntryKind(): UseEntryKindResult [projects/lexico/lexico-web/src/hooks/history/use-entry-kind/use-entry-kind.ts:15]
       ↳ Tells whether a history entry is a lookup or a text opening.
      └─> useMemo(…)(…): { isLookupEntry: (entry: HistoryEntry) => entry is LookupEntry; isTextEntry: (entry: HistoryEntry) => entry is TextEntry; } [projects/lexico/lexico-web/src/hooks/history/use-entry-kind/use-entry-kind.ts:21]
```

**20. `handler(…)`** — depth 4 · orphan-root

```text
🚀 handler(…)(…): Promise<{ id: string; slug: string; title: string; type: string; collection: TextCollection | null; edition: string | null; editors: string | null; ... 14 more ...; lines: { edges: Array<{ node: { id: string; index: number; label: string; tokens: { edges: Array<{ node: { id: string; index: number; data: string; isPu... [projects/lexico/lexico-web/src/components/reader/reader-lines/reader-lines.constants.ts:17]
  └─> findText(input: Readonly<GetTextInput>): Promise<null | ReaderText> [projects/lexico/lexico-web/src/components/reader/reader-lines/reader-lines.utilities.ts:28]
     ↳ Finds a text and a page of its lines.
    └─> reaches(lines: LineConnection, line: number): boolean [projects/lexico/lexico-web/src/components/reader/reader-lines/reader-lines.utilities.ts:79]
       ↳ Whether the loaded lines reach the given line index.
      └─> some(…)(…): boolean [projects/lexico/lexico-web/src/components/reader/reader-lines/reader-lines.utilities.ts:80]
```

**21. `ReaderLines`** — depth ≥ 4 · orphan-root

```text
🚀 ReaderLines(properties: Readonly<ReaderLinesProperties>): ReactNode [projects/lexico/lexico-web/src/components/reader/reader-lines/reader-lines.tsx:40]
   ↳ The lines of one text, loading the next page when the reader reaches the end of those shown, and scrolling to the…
  └─> useCallback(…)(): Promise<void> [projects/lexico/lexico-web/src/components/reader/reader-lines/reader-lines.tsx:63]
    └─> setLines(…)(…): { edges: Array<{ node: { id: string; index: number; label: string; tokens: { edges: Array<{ node: { id: string; index: number; data: string; isPunctuation: boolean; }; }>; }; }; }>; pageInfo: { endCursor: string | null; hasNextPage: boolean; }; } [projects/lexico/lexico-web/src/components/reader/reader-lines/reader-lines.tsx:77]
      └─> mergeLines(loaded: LineConnection, next: LineConnection): LineConnection [projects/lexico/lexico-web/src/components/reader/reader-lines/reader-lines.utilities.ts:64]
         ↳ Appends a later page of lines to the lines loaded so far.
```

**22. `LibraryPage`** — depth ≥ 3 · declared

```text
🚀 LibraryPage(): ReactNode [projects/lexico/lexico-web/src/routes/library.tsx:67]
   ↳ The library page: a toolbar of search, filters, and sort over a grid of authors, with numbered pages beneath.
  └─> useLibraryPagination(): UseLibraryPaginationResult [projects/lexico/lexico-web/src/hooks/library/use-library-pagination/use-library-pagination.ts:10]
     ↳ Numbers the pages and words a page past the end.
    └─> useMemo(…)(…): { isPastEnd: (page: number, totalCount: number, pageCount: number) => boolean; pageNumbers: (page: number, pageCount: number) => ("gap" | number)[]; pastEndMessage: (page: number, pageCount: number) => string; } [projects/lexico/lexico-web/src/hooks/library/use-library-pagination/use-library-pagination.ts:16]
```

**23. `recordSearch`** — depth 3 · orphan-root

```text
🚀 recordSearch(…): ({ definition: string | null; form: string; kind: "lookup"; line: number; recordedAt: number; slug: string; token: number; word: string; lexemeId?: string | null | undefined; title?: string | undefined; } | { ...; } | { ...; })[] [projects/lexico/lexico-web/src/hooks/history/use-lookup-history/hooks/use-history-store/use-history-store.ts:67]
   ↳ Puts a search first, replacing an identical one; blank records nothing.
  └─> filter(…)(…): boolean [projects/lexico/lexico-web/src/hooks/history/use-lookup-history/hooks/use-history-store/use-history-store.ts:80]
    └─> isSameSearch(entry: HistoryEntry, draft: SearchDraft): boolean [projects/lexico/lexico-web/src/hooks/history/use-lookup-history/hooks/use-history-store/use-history-store.ts:60]
       ↳ Whether an entry is a search for the same query, ignoring case.
```

**24. `recordLookup`** — depth 3 · orphan-root

```text
🚀 recordLookup(…): ({ definition: string | null; form: string; kind: "lookup"; line: number; recordedAt: number; slug: string; token: number; word: string; lexemeId?: string | null | undefined; title?: string | undefined; } | { ...; } | { ...; })[] [projects/lexico/lexico-web/src/hooks/history/use-lookup-history/hooks/use-history-store/use-history-store.ts:94]
   ↳ Puts a lookup first, replacing the same word's earlier one.
  └─> filter(…)(…): boolean [projects/lexico/lexico-web/src/hooks/history/use-lookup-history/hooks/use-history-store/use-history-store.ts:103]
    └─> isSameWord(entry: HistoryEntry, draft: LookupDraft): boolean [projects/lexico/lexico-web/src/hooks/history/use-lookup-history/hooks/use-history-store/use-history-store.ts:86]
       ↳ Whether an entry is a lookup of the same word in the same text.
```

**25. `Masonry`** — depth ≥ 3 · orphan-root

```text
🚀 Masonry(properties: Readonly<MasonryProperties>): ReactNode [projects/lexico/lexico-web/src/components/layout/masonry/masonry.tsx:25]
   ↳ Cards in columns of their own, so none leaves a gap beside a taller one.
  └─> useMasonryKey(): UseMasonryKeyResult [projects/lexico/lexico-web/src/hooks/layout/use-masonry-key/use-masonry-key.ts:11]
     ↳ Reads the key of a masonry card.
    └─> useMemo(…)(): { keyOf: (card: ReactNode) => string; } [projects/lexico/lexico-web/src/hooks/layout/use-masonry-key/use-masonry-key.ts:17]
```

**26. `formatYears`** — depth 3 · orphan-root

```text
🚀 formatYears(start: null | number, end: null | number): string [projects/lexico/lexico-web/src/hooks/library/use-library-author-card/use-library-author-card.ts:46]
   ↳ A span of years as a card shows it, such as "70 BCE–19 CE".
  └─> map(…)(year: number): string [projects/lexico/lexico-web/src/hooks/library/use-library-author-card/use-library-author-card.ts:49]
    └─> formatYear(year: number): string [projects/lexico/lexico-web/src/hooks/library/use-library-author-card/use-library-author-card.ts:40]
       ↳ A year as the era labels it: BCE for negative years.
```

**27. `attributeLine`** — depth 3 · orphan-root

```text
🚀 attributeLine(row: LibraryTextRow): LibraryJoinedLine [projects/lexico/lexico-web/src/hooks/library/use-library-author-card/use-library-author-card.ts:92]
   ↳ The inscription attributes a search matched, as one line.
  └─> filter(…)(field: "findSpot" | "inscriptionType" | "material" | "province"): boolean [projects/lexico/lexico-web/src/hooks/library/use-library-author-card/use-library-author-card.ts:94]
    └─> some(…)(match: { field: string; start: number; end: number; }): boolean [projects/lexico/lexico-web/src/hooks/library/use-library-author-card/use-library-author-card.ts:95]
```

**28. `LibraryHighlight`** — depth ≥ 3 · orphan-root

```text
🚀 LibraryHighlight(properties: Readonly<LibraryHighlightProperties>): ReactNode [projects/lexico/lexico-web/src/components/library/library-highlight/library-highlight.tsx:27]
   ↳ A field's value with the parts the API matched in bold.
  └─> useLibraryHighlight(): UseLibraryHighlightResult [projects/lexico/lexico-web/src/hooks/library/use-library-highlight/use-library-highlight.ts:12]
     ↳ Splits a value at the ranges a search matched.
    └─> useMemo(…)(…): { highlightSegments: (value: string, field: string, matches: readonly LibraryMatchRow[]) => HighlightSegment[]; } [projects/lexico/lexico-web/src/hooks/library/use-library-highlight/use-library-highlight.ts:18]
```

**29. `trailingNumerals`** — depth 3 · orphan-root

```text
🚀 trailingNumerals(tokens: readonly string[]): number[] [projects/lexico/lexico-web/src/hooks/library/use-library-text-tree/hooks/use-title-numerals/use-title-numerals.ts:55]
   ↳ The values of the numerals that end a title, in order.
  └─> numeralValue(token: string): null | number [projects/lexico/lexico-web/src/hooks/library/use-library-text-tree/hooks/use-title-numerals/use-title-numerals.ts:18]
     ↳ The value of one numeral token, Arabic or Roman.
    └─> romanValue(token: string): null | number [projects/lexico/lexico-web/src/hooks/library/use-library-text-tree/hooks/use-title-numerals/use-title-numerals.ts:29]
       ↳ The value of a Roman numeral in capitals, or null.
```

**30. `splitLevel`** — depth ≥ 3 · orphan-root

```text
🚀 splitLevel(rows: readonly LibraryTextRow[], depth: number): LibraryTextLevel [projects/lexico/lexico-web/src/hooks/library/use-library-text-tree/use-library-text-tree.ts:74]
   ↳ Splits a level of Texts into rows and groups of numbered buttons.
  └─> rangeLabel(items: readonly LibraryNumbered[], isSplit: boolean): string [projects/lexico/lexico-web/src/hooks/library/use-library-text-tree/use-library-text-tree.ts:59]
     ↳ The label of a group of numbered Texts: "Carmina 21–40", or "" when the group is the whole level.
    └─> every(…)(item: LibraryNumbered): boolean [projects/lexico/lexico-web/src/hooks/library/use-library-text-tree/use-library-text-tree.ts:68]
```

**31. `LibraryTextLink`** — depth ≥ 3 · orphan-root

```text
🚀 LibraryTextLink(properties: Readonly<LibraryTextLinkProperties>): ReactNode [projects/lexico/lexico-web/src/components/library/library-author-card/library-text-link.tsx:27]
   ↳ A Text in an Author card as one link into the Reader, showing its title and its line and word counts.
  └─> useLibraryAuthorCard(): UseLibraryAuthorCardResult [projects/lexico/lexico-web/src/hooks/library/use-library-author-card/use-library-author-card.ts:21]
     ↳ Writes the lines, counts and years of an author card.
    └─> useMemo(…)(…): { attributeLine: (row: LibraryTextRow) => LibraryJoinedLine; countsOf: (text: LibraryTextRow["text"]) => string; formatYears: (start: null | number, end: null | number) => string; previewOf: (works: readonly LibraryTextRow[], workCount: number) => string; } [projects/lexico/lexico-web/src/hooks/library/use-library-author-card/use-library-author-card.ts:27]
```

**32. `handler(…)`** — depth 3 · orphan-root

```text
🚀 handler(…)(…): Promise<{ totalCount: number; pageCount: number; texts: Array<{ childCount: number; matches: Array<{ field: string; start: number; end: number; }>; text: { id: string; slug: string; title: string; type: string; collection: TextCollection | null; edition: string | null; editors: string | null; findSpot: string | null... [projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-tree.constants.ts:23]
  └─> fetchLibraryChildren(input: Readonly<GetLibraryChildrenInput>): Promise<LibraryTextsPage> [projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-tree.utilities.ts:22]
     ↳ Asks the API for one page of the Texts under a Text.
    └─> queryApi(…): Promise<TResult> [projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:53]
       ↳ Runs one GraphQL query against the lexico API and returns its data.
```

**33. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(): void [projects/lexico/lexico-web/src/components/library/library-author-card/library-author-texts.tsx:95]
  └─> handleMore(): Promise<void> [projects/lexico/lexico-web/src/components/library/library-author-card/library-author-texts.tsx:52]
    └─> setMore(…)(…): { childCount: number; matches: Array<{ field: string; start: number; end: number; }>; text: { id: string; slug: string; title: string; type: string; collection: TextCollection | null; edition: string | null; editors: string | null; findSpot: string | null; inscriptionType: string | null; material: string | null; pro... [projects/lexico/lexico-web/src/components/library/library-author-card/library-author-texts.tsx:60]
```

**34. `LibraryAuthorCard`** — depth ≥ 3 · orphan-root

```text
🚀 LibraryAuthorCard(properties: Readonly<LibraryAuthorCardProperties>): ReactNode [projects/lexico/lexico-web/src/components/library/library-author-card/library-author-card.tsx:50]
   ↳ One Author in the library: its name, dates, and a bullet-separated preview of its works, which expands into the works'…
  └─> useLibraryAuthorCard(): UseLibraryAuthorCardResult [projects/lexico/lexico-web/src/hooks/library/use-library-author-card/use-library-author-card.ts:21]
     ↳ Writes the lines, counts and years of an author card.
    └─> useMemo(…)(…): { attributeLine: (row: LibraryTextRow) => LibraryJoinedLine; countsOf: (text: LibraryTextRow["text"]) => string; formatYears: (start: null | number, end: null | number) => string; previewOf: (works: readonly LibraryTextRow[], workCount: number) => string; } [projects/lexico/lexico-web/src/hooks/library/use-library-author-card/use-library-author-card.ts:27]
```

**35. `LibraryPagination`** — depth ≥ 3 · orphan-root

```text
🚀 LibraryPagination(properties: Readonly<LibraryPaginationProperties>): ReactNode [projects/lexico/lexico-web/src/components/library/library-pagination/library-pagination.tsx:24]
   ↳ Numbered pages of the library, with previous and next.
  └─> useLibraryPagination(): UseLibraryPaginationResult [projects/lexico/lexico-web/src/hooks/library/use-library-pagination/use-library-pagination.ts:10]
     ↳ Numbers the pages and words a page past the end.
    └─> useMemo(…)(…): { isPastEnd: (page: number, totalCount: number, pageCount: number) => boolean; pageNumbers: (page: number, pageCount: number) => ("gap" | number)[]; pastEndMessage: (page: number, pageCount: number) => string; } [projects/lexico/lexico-web/src/hooks/library/use-library-pagination/use-library-pagination.ts:16]
```

**36. `LibraryPastEnd`** — depth ≥ 3 · orphan-root

```text
🚀 LibraryPastEnd(properties: Readonly<LibraryPastEndProperties>): ReactNode [projects/lexico/lexico-web/src/components/library/library-past-end/library-past-end.tsx:25]
   ↳ What the library shows when the page asked for lies beyond the last: how many pages exist, and a button to the last one.
  └─> useLibraryPagination(): UseLibraryPaginationResult [projects/lexico/lexico-web/src/hooks/library/use-library-pagination/use-library-pagination.ts:10]
     ↳ Numbers the pages and words a page past the end.
    └─> useMemo(…)(…): { isPastEnd: (page: number, totalCount: number, pageCount: number) => boolean; pageNumbers: (page: number, pageCount: number) => ("gap" | number)[]; pastEndMessage: (page: number, pageCount: number) => string; } [projects/lexico/lexico-web/src/hooks/library/use-library-pagination/use-library-pagination.ts:16]
```

**37. `toFilterParameters`** — depth 3 · orphan-root

```text
🚀 toFilterParameters(query: FilterQuery): LibraryFilterParameters [projects/lexico/lexico-web/src/hooks/library/use-library-toolbar/hooks/use-filter-query/use-filter-query.ts:97]
   ↳ Reads the URL's filters from a filter tree, skipping incomplete chips.
  └─> toStrings(value: unknown): string[] [projects/lexico/lexico-web/src/hooks/library/use-library-toolbar/hooks/use-filter-query/use-filter-query.ts:64]
     ↳ Picked values as strings, whatever shape the editor handed over.
    └─> filter(…)(item: unknown): item is string [projects/lexico/lexico-web/src/hooks/library/use-library-toolbar/hooks/use-filter-query/use-filter-query.ts:67]
```

**38. `LibraryGroup`** — depth ≥ 3 · orphan-root

```text
🚀 LibraryGroup(properties: Readonly<LibraryGroupProperties>): ReactNode [projects/lexico/lexico-web/src/components/library/library-group/library-group.tsx:33]
   ↳ The Group button with its searchable checklist of attributes, joined to a chip for each active level in order.
  └─> useLibraryGroup(): UseLibraryGroupResult [projects/lexico/lexico-web/src/hooks/library/use-library-group/use-library-group.ts:18]
     ↳ Words, orders and toggles the library's group attributes.
    └─> useMemo(…)(…): { describeGroup: (field: LibraryGroupField) => string; groupHeading: (row: Readonly<LibraryAuthorRow>, groups: readonly LibraryGroupField[]) => null | string; reorderGroups: (groups: readonly LibraryGroupField[], order: readonly string[]) => LibraryGroupField[]; toggleGroup: (groups: readonly LibraryGroupField[], fi... [projects/lexico/lexico-web/src/hooks/library/use-library-group/use-library-group.ts:24]
```

**39. `LibraryPaging`** — depth ≥ 3 · orphan-root

```text
🚀 LibraryPaging(properties: Readonly<LibraryPagingProperties>): ReactNode [projects/lexico/lexico-web/src/components/library/library-paging/library-paging.tsx:45]
   ↳ The Page button and its menu of authors per page and the page to show, joined to previous and next buttons around the…
  └─> useLibraryPaging(): UseLibraryPagingResult [projects/lexico/lexico-web/src/hooks/library/use-library-paging/use-library-paging.ts:10]
     ↳ Writes the range a page shows and lists the pages.
    └─> useMemo(…)(…): { formatRange: (page: number, limit: number, totalCount: number) => string; listPages: (pageCount: number) => number[]; } [projects/lexico/lexico-web/src/hooks/library/use-library-paging/use-library-paging.ts:16]
```

**40. `LibrarySearch`** — depth ≥ 3 · orphan-root

```text
🚀 LibrarySearch(properties: Readonly<LibrarySearchProperties>): ReactNode [projects/lexico/lexico-web/src/components/library/library-search/library-search.tsx:33]
   ↳ The library's search box.
  └─> useDebounce(): UseDebounceResult [projects/lexico/lexico-web/src/hooks/search/use-debounce/use-debounce.ts:10]
     ↳ Wraps a function so it runs once calls stop.
    └─> useMemo(…)(…): { debounce: <TArgument>(action: (argument: TArgument) => void, delayMilliseconds: number) => { cancel: () => void; } & ((argument: TArgument) => void); } [projects/lexico/lexico-web/src/hooks/search/use-debounce/use-debounce.ts:16]
```

**41. `reorderSorts`** — depth 3 · orphan-root

```text
🚀 reorderSorts(…): LibrarySortEntry[] [projects/lexico/lexico-web/src/hooks/library/use-library-sort/use-library-sort.ts:40]
   ↳ The sorts in the order the fields are given, dropping a sort the order leaves out and a field not sorted.
  └─> flatMap(…)(this: undefined, value: string): LibrarySortEntry[] [projects/lexico/lexico-web/src/hooks/library/use-library-sort/use-library-sort.ts:44]
    └─> find(…)({ field }: LibrarySortEntry): boolean [projects/lexico/lexico-web/src/hooks/library/use-library-sort/use-library-sort.ts:46]
```

**42. `LibrarySort`** — depth ≥ 3 · orphan-root

```text
🚀 LibrarySort(properties: Readonly<LibrarySortProperties>): ReactNode [projects/lexico/lexico-web/src/components/library/library-sort/library-sort.tsx:35]
   ↳ The Sort button with its searchable checklist of attributes, joined to a chip for each active sort in the order they…
  └─> useLibrarySort(): UseLibrarySortResult [projects/lexico/lexico-web/src/hooks/library/use-library-sort/use-library-sort.ts:21]
     ↳ Words, flips, orders and toggles the library's sorts.
    └─> useMemo(…)(…): { describeSort: (sort: LibrarySortField) => LibrarySortDescription; flipSort: (sorts: readonly LibrarySortEntry[], field: LibrarySortField) => LibrarySortEntry[]; reorderSorts: (sorts: readonly LibrarySortEntry[], order: readonly string[]) => LibrarySortEntry[]; toggleSort: (sorts: readonly LibrarySortEntry[], field... [projects/lexico/lexico-web/src/hooks/library/use-library-sort/use-library-sort.ts:27]
```

**43. `handler(…)`** — depth 3 · orphan-root

```text
🚀 handler(…)(): Promise<LibraryFacetsResult> [projects/lexico/lexico-web/src/components/library/library-toolbar/library-toolbar-api.constants.ts:16]
  └─> fetchLibraryFacets(): Promise<LibraryFacetsResult> [projects/lexico/lexico-web/src/components/library/library-toolbar/library-toolbar-api.utilities.ts:11]
     ↳ Asks the API for the values each facet filter can pick from.
    └─> queryApi(…): Promise<TResult> [projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:53]
       ↳ Runs one GraphQL query against the lexico API and returns its data.
```

**44. `SearchBar`** — depth ≥ 3 · orphan-root

```text
🚀 SearchBar(properties: Readonly<SearchBarProperties>): ReactNode [projects/lexico/lexico-web/src/components/search/search-bar/search-bar.tsx:36]
   ↳ The search field. It searches as you type, once typing pauses, and at once when the form is submitted.
  └─> useDebounce(): UseDebounceResult [projects/lexico/lexico-web/src/hooks/search/use-debounce/use-debounce.ts:10]
     ↳ Wraps a function so it runs once calls stop.
    └─> useMemo(…)(…): { debounce: <TArgument>(action: (argument: TArgument) => void, delayMilliseconds: number) => { cancel: () => void; } & ((argument: TArgument) => void); } [projects/lexico/lexico-web/src/hooks/search/use-debounce/use-debounce.ts:16]
```

**45. `InflectionTag`** — depth ≥ 3 · orphan-root

```text
🚀 InflectionTag(properties: Readonly<InflectionTagProperties>): ReactNode [projects/lexico/lexico-web/src/components/forms/inflection-tag/inflection-tag.tsx:25]
   ↳ A grammatical value as a small pill, colored by its category and carrying its full name for hover; solid and bold when…
  └─> useInflectionTag(): UseInflectionTagResult [projects/lexico/lexico-web/src/hooks/forms/use-inflection-tag/use-inflection-tag.ts:17]
     ↳ Describes a grammatical value as a tag.
    └─> useMemo(…)(): { describeTag: (value: string, selected?: boolean) => TagDescription; } [projects/lexico/lexico-web/src/hooks/forms/use-inflection-tag/use-inflection-tag.ts:23]
```

**46. `AdjectiveForms`** — depth 3 · orphan-root

```text
🚀 AdjectiveForms(properties: Readonly<AdjectiveFormsProperties>): ReactNode [projects/lexico/lexico-web/src/components/forms/adjective-forms/adjective-forms.tsx:41]
   ↳ An adjective's declension: a table of its words by case and number for each gender, switched with tabs.
  └─> filter(…)(gender: string): boolean [projects/lexico/lexico-web/src/components/forms/adjective-forms/adjective-forms.tsx:50]
    └─> some(…)(row: AdjectiveFormRow): boolean [projects/lexico/lexico-web/src/components/forms/adjective-forms/adjective-forms.tsx:51]
```

**47. `NounForms`** — depth 3 · orphan-root

```text
🚀 NounForms(properties: Readonly<NounFormsProperties>): ReactNode [projects/lexico/lexico-web/src/components/forms/noun-forms/noun-forms.tsx:27]
   ↳ A noun's declension: its words by case and number. Cases the noun has no form for are left out.
  └─> filter(…)(case_: string): boolean [projects/lexico/lexico-web/src/components/forms/noun-forms/noun-forms.tsx:35]
    └─> some(…)(row: NounFormRow): boolean [projects/lexico/lexico-web/src/components/forms/noun-forms/noun-forms.tsx:35]
```

**48. `narrow`** — depth 3 · orphan-root

```text
🚀 narrow(rows: VerbFormRow[], selection: Selection): Conjugation [projects/lexico/lexico-web/src/hooks/forms/use-verb-forms/use-verb-forms.ts:110]
   ↳ Narrows a conjugation by the chosen voice, mood, and tense, falling back to the first option the rows still offer.
  └─> filter(…)(voice: string): boolean [projects/lexico/lexico-web/src/hooks/forms/use-verb-forms/use-verb-forms.ts:114]
    └─> some(…)(row: VerbFormRow): boolean [projects/lexico/lexico-web/src/hooks/forms/use-verb-forms/use-verb-forms.ts:114]
```

**49. `NonFiniteForms`** — depth ≥ 3 · orphan-root

```text
🚀 NonFiniteForms(properties: Readonly<NonFiniteFormsProperties>): ReactNode [projects/lexico/lexico-web/src/components/forms/verb-forms/non-finite-forms.tsx:23]
   ↳ The forms with no person, stacked as tables under a divider each: infinitives and participles by tense and voice, then…
  └─> useVerbForms(): UseVerbFormsResult [projects/lexico/lexico-web/src/hooks/forms/use-verb-forms/use-verb-forms.ts:29]
     ↳ Narrows verb forms by selection and groups the non-finite ones.
    └─> useMemo(…)(…): { narrow: (rows: VerbFormRow[], selection: Selection) => Conjugation; nonFiniteSections: (rows: VerbFormRow[]) => NonFiniteSection[]; } [projects/lexico/lexico-web/src/hooks/forms/use-verb-forms/use-verb-forms.ts:35]
```

**50. `VerbForms`** — depth ≥ 3 · orphan-root

```text
🚀 VerbForms(properties: Readonly<VerbFormsProperties>): ReactNode [projects/lexico/lexico-web/src/components/forms/verb-forms/verb-forms.tsx:35]
   ↳ Verb conjugation: tabs for voice, mood, and tense over a table of words by person and number, plus a tab for non-person…
  └─> useVerbForms(): UseVerbFormsResult [projects/lexico/lexico-web/src/hooks/forms/use-verb-forms/use-verb-forms.ts:29]
     ↳ Narrows verb forms by selection and groups the non-finite ones.
    └─> useMemo(…)(…): { narrow: (rows: VerbFormRow[], selection: Selection) => Conjugation; nonFiniteSections: (rows: VerbFormRow[]) => NonFiniteSection[]; } [projects/lexico/lexico-web/src/hooks/forms/use-verb-forms/use-verb-forms.ts:35]
```

**51. `handleToggle`** — depth ≥ 3 · orphan-root

```text
🚀 handleToggle(): void [projects/lexico/lexico-web/src/components/lexeme/lexeme-forms/lexeme-forms.tsx:64]
   ↳ Opens or closes the table, loading the forms on the way open.
  └─> load(): void [projects/lexico/lexico-web/src/components/lexeme/lexeme-forms/lexeme-forms.tsx:46]
     ↳ Asks for the forms, unless they are already loaded or on their way.
    └─> catch(…)(): void [projects/lexico/lexico-web/src/components/lexeme/lexeme-forms/lexeme-forms.tsx:56]
```

**52. `LexemeHeader`** — depth ≥ 3 · orphan-root

```text
🚀 LexemeHeader(properties: Readonly<LexemeHeaderProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme/lexeme-header/lexeme-header.tsx:26]
   ↳ A lexeme card's top: its principal parts, or lemma when none were ingested, over its part of speech and inflection.
  └─> useLexemeHeader(): UseLexemeHeaderResult [projects/lexico/lexico-web/src/hooks/lexeme/use-lexeme-header/use-lexeme-header.ts:16]
     ↳ Describes a lexeme's inflection by its part of speech.
    └─> useMemo(…)(…): { describeAdverb: (inflection: LexemeInflection) => (null | string | undefined)[]; describeDeclined: (inflection: LexemeInflection) => (null | string | undefined)[]; describeInflection: (partOfSpeech: string, inflection: LexemeInflection | null | undefined) => string[]; describeNoun: (inflection: LexemeInflection) =... [projects/lexico/lexico-web/src/hooks/lexeme/use-lexeme-header/use-lexeme-header.ts:22]
```

**53. `LexemeMatch`** — depth ≥ 3 · orphan-root

```text
🚀 LexemeMatch(properties: Readonly<LexemeMatchProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme/lexeme-match/lexeme-match.tsx:31]
   ↳ Two icons showing how a search matched: via Latin or English, and whether exact, a prefix, or partial.
  └─> useLexemeMatch(): UseLexemeMatchResult [projects/lexico/lexico-web/src/hooks/lexeme/use-lexeme-match/use-lexeme-match.ts:11]
     ↳ Says how far a lexeme's match is from the query.
    └─> useMemo(…)(): { describeExtent: (match: LexemeMatchInfo) => string; } [projects/lexico/lexico-web/src/hooks/lexeme/use-lexeme-match/use-lexeme-match.ts:17]
```

**54. `LexemeTranslations`** — depth ≥ 3 · orphan-root

```text
🚀 LexemeTranslations(properties: Readonly<LexemeTranslationsProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme/lexeme-translations/lexeme-translations.tsx:29]
   ↳ A lexeme's English translations under a divider that cycles through three states (preview, whole list, closed), or two…
  └─> useClippedCount(): UseClippedCountResult [projects/lexico/lexico-web/src/hooks/lexeme/use-clipped-count/use-clipped-count.ts:10]
     ↳ Counts the translations clipped below a list's first lines.
    └─> useMemo(…)(): { countClipped: (list: HTMLElement) => number; } [projects/lexico/lexico-web/src/hooks/lexeme/use-clipped-count/use-clipped-count.ts:16]
```

**55. `SearchResults`** — depth ≥ 3 · orphan-root

```text
🚀 SearchResults(properties: Readonly<SearchResultsProperties>): ReactNode [projects/lexico/lexico-web/src/components/search/search-results/search-results.tsx:29]
   ↳ The lexemes a query matched, in a masonry of cards. Best matches are dealt round-robin, so top results sit side by side.
  └─> from(…)(_: unknown, column: number): LexemeResult[] [projects/lexico/lexico-web/src/components/search/search-results/search-results.tsx:43]
    └─> filter(…)(_result: LexemeResult, index: number): boolean [projects/lexico/lexico-web/src/components/search/search-results/search-results.tsx:44]
```

**56. `FontSizeControl`** — depth 3 · orphan-root

```text
🚀 FontSizeControl(properties: Readonly<FontSizeControlProperties>): ReactNode [projects/lexico/lexico-web/src/components/reader/font-size-control/font-size-control.tsx:32]
   ↳ The Display button and its menu, which makes the reader's text smaller or larger.
  └─> useFontSize(): UseFontSizeResult [projects/lexico/lexico-web/src/hooks/reader/use-font-size/use-font-size.ts:16]
     ↳ Reads, steps and writes the reader's font size.
    └─> useMemo(…)(…): { readFontSize: () => FontSize | undefined; stepFontSize: (size: FontSize, step: -1 | 1) => FontSize; writeFontSize: (size: FontSize) => void; } [projects/lexico/lexico-web/src/hooks/reader/use-font-size/use-font-size.ts:22]
```

**57. `ReaderHint`** — depth ≥ 3 · orphan-root

```text
🚀 ReaderHint(properties: Readonly<ReaderHintProperties>): ReactNode [projects/lexico/lexico-web/src/components/reader/reader-hint/reader-hint.tsx:29]
   ↳ A one-time note that the words of a text are clickable, remembered per browser once dismissed.
  └─> useReaderHint(): UseReaderHintResult [projects/lexico/lexico-web/src/hooks/reader/use-reader-hint/use-reader-hint.ts:12]
     ↳ Reads and marks the reader's dismissed hint.
    └─> useMemo(…)(): { isHintSeen: () => boolean; markHintSeen: () => void; } [projects/lexico/lexico-web/src/hooks/reader/use-reader-hint/use-reader-hint.ts:18]
```

**58. `HistoryLexeme`** — depth ≥ 3 · orphan-root

```text
🚀 HistoryLexeme(properties: Readonly<HistoryLexemeProperties>): ReactNode [projects/lexico/lexico-web/src/components/history/history-lexeme/history-lexeme.tsx:31]
   ↳ The full dictionary card of the lexeme a history entry recorded, exactly as the search page shows it, loaded when the…
  └─> useEffect(…)(): () => void [projects/lexico/lexico-web/src/components/history/history-lexeme/history-lexeme.tsx:50]
    └─> then(…)(found: LexemeResult | null): void [projects/lexico/lexico-web/src/components/history/history-lexeme/history-lexeme.tsx:62]
```

**59. `ReaderHistory`** — depth ≥ 3 · orphan-root

```text
🚀 ReaderHistory(properties: Readonly<ReaderHistoryProperties>): ReactNode [projects/lexico/lexico-web/src/components/reader/reader-history/reader-history.tsx:46]
   ↳ The history sidebar: a scrolling card on the right edge that opens by pushing the page aside, with no overlay.
  └─> useEntryKind(): UseEntryKindResult [projects/lexico/lexico-web/src/hooks/history/use-entry-kind/use-entry-kind.ts:15]
     ↳ Tells whether a history entry is a lookup or a text opening.
    └─> useMemo(…)(…): { isLookupEntry: (entry: HistoryEntry) => entry is LookupEntry; isTextEntry: (entry: HistoryEntry) => entry is TextEntry; } [projects/lexico/lexico-web/src/hooks/history/use-entry-kind/use-entry-kind.ts:21]
```

**60. `handler(…)`** — depth 3 · orphan-root

```text
🚀 handler(…)(…): Promise<{ definition: string | null; description: string; lemma: string; lexemeId: string; partOfSpeech: string; translations: Array<string>; }[]> [projects/lexico/lexico-web/src/components/reader/word-card/word-card.constants.ts:15]
  └─> findWordCandidates(tokenId: string): Promise<WordCandidate[]> [projects/lexico/lexico-web/src/components/reader/word-card/word-card.utilities.ts:12]
     ↳ Lists the readings a token's word can take, following the token's stored link to its word.
    └─> queryApi(…): Promise<TResult> [projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:53]
       ↳ Runs one GraphQL query against the lexico API and returns its data.
```

**61. `WordCard`** — depth ≥ 3 · orphan-root

```text
🚀 WordCard(properties: Readonly<WordCardProperties>): ReactNode [projects/lexico/lexico-web/src/components/reader/word-card/word-card.tsx:49]
   ↳ A clicked word and the card beside it, which looks the word up the first time the reader opens it: its lemma, form,…
  └─> useWordCard(): UseWordCardResult [projects/lexico/lexico-web/src/hooks/reader/use-word-card/use-word-card.ts:16]
     ↳ Chooses, words and lists the readings of a word card.
    └─> useMemo(…)(…): { chooseCandidate: (candidates: null | WordCandidate[], chosen: null | number) => undefined | WordCandidate; describeStatus: (candidates: null | WordCandidate[], hasFailed: boolean) => null | WordCardStatus; highlightProperties: (isHighlighted: boolean) => { className?: string; "data-highlighted"?: "true"; }; listRe... [projects/lexico/lexico-web/src/hooks/reader/use-word-card/use-word-card.ts:22]
```

**62. `TextsSlugPage`** — depth ≥ 2 · declared

```text
🚀 TextsSlugPage(): ReactNode [projects/lexico/lexico-web/src/routes/texts.$slug.tsx:175]
   ↳ The reader page on a neutral surface, which collapses the application sidebar while it is open and starts over whenever…
  └─> useEffect(…)(): void [projects/lexico/lexico-web/src/routes/texts.$slug.tsx:183]
```

**63. `ApplicationSidebar`** — depth 2 · orphan-root

```text
🚀 ApplicationSidebar(properties: Readonly<ApplicationSidebarProperties>): ReactNode [projects/lexico/lexico-web/src/components/layout/application-sidebar/application-sidebar.tsx:36]
   ↳ Collapsible rail with the brand in its header, labelled navigation, and a collapse toggle in its footer.
  └─> map(…)(item: NavigationItem): JSX.Element [projects/lexico/lexico-web/src/components/layout/application-sidebar/application-sidebar.tsx:93]
```

**64. `readLookupHistory`** — depth 2 · orphan-root

```text
🚀 readLookupHistory(): HistoryEntry[] [projects/lexico/lexico-web/src/hooks/history/use-lookup-history/hooks/use-history-store/hooks/use-history-storage/use-history-storage.ts:25]
   ↳ The stored history, or none when storage is missing or invalid.
  └─> flatMap(…)(…): ({ definition: string | null; form: string; kind: "lookup"; line: number; recordedAt: number; slug: string; token: number; word: string; lexemeId?: string | null | undefined; title?: string | undefined; } | { ...; } | { ...; })[] [projects/lexico/lexico-web/src/hooks/history/use-lookup-history/hooks/use-history-store/hooks/use-history-storage/use-history-storage.ts:36]
```

**65. `recordText`** — depth ≥ 2 · orphan-root

```text
🚀 recordText(…): ({ definition: string | null; form: string; kind: "lookup"; line: number; recordedAt: number; slug: string; token: number; word: string; lexemeId?: string | null | undefined; title?: string | undefined; } | { ...; } | { ...; })[] [projects/lexico/lexico-web/src/hooks/history/use-lookup-history/hooks/use-history-store/use-history-store.ts:38]
   ↳ Puts a text opening first, unless it repeats the newest entry.
  └─> capped(entries: HistoryEntry[]): HistoryEntry[] [projects/lexico/lexico-web/src/hooks/history/use-lookup-history/hooks/use-history-store/use-history-store.ts:34]
     ↳ Keeps the newest entries up to the shared cap.
```

**66. `leavesOf`** — depth 2 · orphan-root

```text
🚀 leavesOf(fields: readonly LibrarySortField[]): LibraryOption[] [projects/lexico/lexico-web/src/components/library/library-sort/library-sort.constants.ts:130]
   ↳ The leaves of one category, in the order given.
  └─> flatMap(…)(this: undefined, field: LibrarySortField): LibraryOption | never[] [projects/lexico/lexico-web/src/components/library/library-sort/library-sort.constants.ts:133]
```

**67. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(…): "Archaic" | "Classical" | "Imperial" | "Late" | "Medieval" | "Neo-Latin" | "No era" [projects/lexico/lexico-web/src/components/library/library-group/library-group.constants.ts:49]
  └─> find(…)(…): boolean [projects/lexico/lexico-web/src/components/library/library-group/library-group.constants.ts:50]
```

**68. `toggleGroup`** — depth 2 · orphan-root

```text
🚀 toggleGroup(…): LibraryGroupField[] [projects/lexico/lexico-web/src/hooks/library/use-library-group/use-library-group.ts:26]
   ↳ Adds an attribute as the innermost group, or removes it.
  └─> filter(…)(_: LibraryGroupField, index: number): boolean [projects/lexico/lexico-web/src/hooks/library/use-library-group/use-library-group.ts:31]
```

**69. `reorderGroups`** — depth 2 · orphan-root

```text
🚀 reorderGroups(…): LibraryGroupField[] [projects/lexico/lexico-web/src/hooks/library/use-library-group/use-library-group.ts:37]
   ↳ The levels in the order the attributes are given, dropping any not grouped.
  └─> flatMap(…)(this: undefined, value: string): LibraryGroupField[] [projects/lexico/lexico-web/src/hooks/library/use-library-group/use-library-group.ts:41]
```

**70. `groupHeading`** — depth ≥ 2 · orphan-root

```text
🚀 groupHeading(…): string | null [projects/lexico/lexico-web/src/hooks/library/use-library-group/use-library-group.ts:48]
   ↳ The heading an author falls under: one value per group.
  └─> map(…)(group: LibraryGroupField): string [projects/lexico/lexico-web/src/hooks/library/use-library-group/use-library-group.ts:54]
```

**71. `previewOf`** — depth 2 · orphan-root

```text
🚀 previewOf(works: readonly LibraryTextRow[], workCount: number): string [projects/lexico/lexico-web/src/hooks/library/use-library-author-card/use-library-author-card.ts:29]
   ↳ A card's works as one bullet-separated line, each title once.
  └─> map(…)(…): string [projects/lexico/lexico-web/src/hooks/library/use-library-author-card/use-library-author-card.ts:33]
```

**72. `countsOf`** — depth 2 · orphan-root

```text
🚀 countsOf(text: LibraryTextRow["text"]): string [projects/lexico/lexico-web/src/hooks/library/use-library-author-card/use-library-author-card.ts:53]
   ↳ A Text's line and word counts as one string.
  └─> filter(…)(part: string): boolean [projects/lexico/lexico-web/src/hooks/library/use-library-author-card/use-library-author-card.ts:58]
```

**73. `highlightSegments`** — depth 2 · orphan-root

```text
🚀 highlightSegments(…): HighlightSegment[] [projects/lexico/lexico-web/src/hooks/library/use-library-highlight/use-library-highlight.ts:20]
   ↳ Splits a value at the match ranges the API reported.
  └─> from(…)(): boolean [projects/lexico/lexico-web/src/hooks/library/use-library-highlight/use-library-highlight.ts:25]
```

**74. `mergeRows`** — depth 2 · orphan-root

```text
🚀 mergeRows(…): { childCount: number; matches: Array<{ field: string; start: number; end: number; }>; text: { id: string; slug: string; title: string; type: string; collection: TextCollection | null; edition: string | null; editors: string | null; findSpot: string | null; inscriptionType: string | null; material: string | null; pro... [projects/lexico/lexico-web/src/hooks/library/use-library-text-tree/use-library-text-tree.ts:108]
   ↳ Appends the rows a page brought, skipping any already held.
  └─> map(…)(…): string [projects/lexico/lexico-web/src/hooks/library/use-library-text-tree/use-library-text-tree.ts:112]
```

**75. `LibraryNumberGrid`** — depth 2 · orphan-root

```text
🚀 LibraryNumberGrid(properties: Readonly<LibraryNumberGridProperties>): ReactNode [projects/lexico/lexico-web/src/components/library/library-text-tree/components/library-number-range/library-number-grid.tsx:24]
   ↳ Numbered Texts as a wrapping grid of small round buttons, each linking to its Text in the Reader.
  └─> map(…)({ label, row }: LibraryNumbered): JSX.Element [projects/lexico/lexico-web/src/components/library/library-text-tree/components/library-number-range/library-number-grid.tsx:46]
```

**76. `LibraryNumberRange`** — depth 2 · orphan-root

```text
🚀 LibraryNumberRange(properties: Readonly<LibraryNumberRangeProperties>): ReactNode [projects/lexico/lexico-web/src/components/library/library-text-tree/components/library-number-range/library-number-range.tsx:32]
   ↳ One range of a long numbered run, such as "Carmina 21–40", that opens into its round buttons.
  └─> some(…)({ row }: LibraryNumbered): boolean [projects/lexico/lexico-web/src/components/library/library-text-tree/components/library-number-range/library-number-range.tsx:40]
```

**77. `handleOpenChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleOpenChange(open: boolean): void [projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-node.tsx:61]
  └─> setHasOpened(…)(opened: boolean): boolean [projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-node.tsx:63]
```

**78. `handleCardClick`** — depth ≥ 2 · orphan-root

```text
🚀 handleCardClick(event: MouseEvent<HTMLElement>): void [projects/lexico/lexico-web/src/components/library/library-author-card/library-author-card.tsx:72]
  └─> setExpanded(…)(open: boolean): boolean [projects/lexico/lexico-web/src/components/library/library-author-card/library-author-card.tsx:80]
```

**79. `pageNumbers`** — depth 2 · orphan-root

```text
🚀 pageNumbers(page: number, pageCount: number): ("gap" | number)[] [projects/lexico/lexico-web/src/hooks/library/use-library-pagination/use-library-pagination.ts:23]
   ↳ The page numbers to offer, with a gap where pages are skipped.
  └─> filter(…)(candidate: number): boolean [projects/lexico/lexico-web/src/hooks/library/use-library-pagination/use-library-pagination.ts:31]
```

**80. `toFilterQuery`** — depth 2 · orphan-root

```text
🚀 toFilterQuery(filters: Readonly<LibraryFilterParameters>): FilterQuery [projects/lexico/lexico-web/src/hooks/library/use-library-toolbar/hooks/use-filter-query/use-filter-query.ts:70]
   ↳ Builds the filter tree the URL's filters describe, one rule each.
  └─> toRule(key: string, operators: readonly FilterOperator[], value: unknown): FilterRule [projects/lexico/lexico-web/src/hooks/library/use-library-toolbar/hooks/use-filter-query/use-filter-query.ts:40]
     ↳ A rule on one field, using that field's only operator.
```

**81. `moveValue`** — depth 2 · orphan-root

```text
🚀 moveValue(values: readonly string[], index: number, offset: -1 | 1): string[] [projects/lexico/lexico-web/src/hooks/library/use-move-value/use-move-value.ts:20]
   ↳ The values with the one at an index moved by an offset, or unchanged when it would leave the list.
  └─> map(…)(value: string, position: number): string [projects/lexico/lexico-web/src/hooks/library/use-move-value/use-move-value.ts:32]
```

**82. `listPages`** — depth 2 · orphan-root

```text
🚀 listPages(pageCount: number): number[] [projects/lexico/lexico-web/src/hooks/library/use-library-paging/use-library-paging.ts:20]
   ↳ The page numbers a library of this many pages offers, at least the first.
  └─> from(…)(_: unknown, index: number): number [projects/lexico/lexico-web/src/hooks/library/use-library-paging/use-library-paging.ts:23]
```

**83. `debounced`** — depth ≥ 2 · orphan-root

```text
🚀 debounced(argument: TArgument): void [projects/lexico/lexico-web/src/hooks/search/use-debounce/use-debounce.ts:23]
  └─> setTimeout(…)(): void [projects/lexico/lexico-web/src/hooks/search/use-debounce/use-debounce.ts:25]
```

**84. `toggleSort`** — depth 2 · orphan-root

```text
🚀 toggleSort(…): LibrarySortEntry[] [projects/lexico/lexico-web/src/hooks/library/use-library-sort/use-library-sort.ts:29]
   ↳ Adds an attribute as the last sort, or removes it.
  └─> some(…)(entry: LibrarySortEntry): boolean [projects/lexico/lexico-web/src/hooks/library/use-library-sort/use-library-sort.ts:33]
```

**85. `flipSort`** — depth 2 · orphan-root

```text
🚀 flipSort(…): LibrarySortEntry[] [projects/lexico/lexico-web/src/hooks/library/use-library-sort/use-library-sort.ts:52]
   ↳ Reverses one attribute's sort direction, leaving the order alone.
  └─> map(…)(entry: LibrarySortEntry): LibrarySortEntry [projects/lexico/lexico-web/src/hooks/library/use-library-sort/use-library-sort.ts:56]
```

**86. `describeSort`** — depth 2 · orphan-root

```text
🚀 describeSort(sort: LibrarySortField): LibrarySortDescription [projects/lexico/lexico-web/src/hooks/library/use-library-sort/use-library-sort.ts:71]
   ↳ The icon and wording of a sort's attribute, wording falling back to the field.
  └─> find(…)({ field }: LibrarySortOption): boolean [projects/lexico/lexico-web/src/hooks/library/use-library-sort/use-library-sort.ts:72]
```

**87. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(value: string): void [projects/lexico/lexico-web/src/components/library/library-sort/library-sort.tsx:68]
  └─> handleToggle(field: LibrarySortField): void [projects/lexico/lexico-web/src/components/library/library-sort/library-sort.tsx:51]
```

**88. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(offset: 1 | -1): void [projects/lexico/lexico-web/src/components/library/library-sort/library-sort.tsx:90]
  └─> map(…)(entry: LibrarySortEntry): LibrarySortField [projects/lexico/lexico-web/src/components/library/library-sort/library-sort.tsx:95]
```

**89. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/lexico/lexico-web/src/components/library/library-sort/library-sort.tsx:102]
  └─> handleToggle(field: LibrarySortField): void [projects/lexico/lexico-web/src/components/library/library-sort/library-sort.tsx:51]
```

**90. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/lexico/lexico-web/src/components/library/library-sort/library-sort.tsx:105]
  └─> handleFlip(field: LibrarySortField): void [projects/lexico/lexico-web/src/components/library/library-sort/library-sort.tsx:48]
```

**91. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(): void [projects/lexico/lexico-web/src/routes/library.tsx:162]
  └─> handleFilters(next: LibraryFilterParameters): void [projects/lexico/lexico-web/src/routes/library.tsx:101]
```

**92. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(): void [projects/lexico/lexico-web/src/routes/library.tsx:169]
  └─> handlePage(nextPage: number): void [projects/lexico/lexico-web/src/routes/library.tsx:127]
```

**93. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(case_: string, number: string): string[] [projects/lexico/lexico-web/src/components/forms/adjective-forms/adjective-forms.tsx:109]
  └─> map(…)(row: AdjectiveFormRow): string [projects/lexico/lexico-web/src/components/forms/adjective-forms/adjective-forms.tsx:112]
```

**94. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(case_: string, number: string): string[] [projects/lexico/lexico-web/src/components/forms/noun-forms/noun-forms.tsx:58]
  └─> map(…)(row: NounFormRow): string [projects/lexico/lexico-web/src/components/forms/noun-forms/noun-forms.tsx:61]
```

**95. `lookup`** — depth ≥ 2 · orphan-root

```text
🚀 lookup(row: string, column: string): string[] [projects/lexico/lexico-web/src/hooks/forms/use-verb-forms/use-verb-forms.ts:54]
  └─> map(…)(form: VerbFormRow): string [projects/lexico/lexico-web/src/hooks/forms/use-verb-forms/use-verb-forms.ts:61]
```

**96. `AxisTabs`** — depth 2 · orphan-root

```text
🚀 AxisTabs(properties: Readonly<AxisTabsProperties>): ReactNode [projects/lexico/lexico-web/src/components/forms/verb-forms/axis-tabs.tsx:26]
   ↳ One row of tabs for a conjugation axis, such as moods, each tab a colored pill and carrying its full name for hover.
  └─> map(…)(option: string): JSX.Element [projects/lexico/lexico-web/src/components/forms/verb-forms/axis-tabs.tsx:58]
```

**97. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(person: string, number: string): string[] [projects/lexico/lexico-web/src/components/forms/verb-forms/verb-forms.tsx:107]
  └─> map(…)(row: VerbFormRow): string [projects/lexico/lexico-web/src/components/forms/verb-forms/verb-forms.tsx:112]
```

**98. `FormsOfKind`** — depth 2 · orphan-root

```text
🚀 FormsOfKind(properties: Readonly<FormsOfKindProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme/lexeme-forms/forms-of-kind.tsx:25]
   ↳ The table for the kind of forms a lexeme turned out to have, or a note that it has none.
  └─> filter(…)(row: LexemeFormRow): boolean [projects/lexico/lexico-web/src/components/lexeme/lexeme-forms/forms-of-kind.tsx:33]
```

**99. `describeInflection`** — depth 2 · orphan-root

```text
🚀 describeInflection(…): string[] [projects/lexico/lexico-web/src/hooks/lexeme/use-lexeme-header/use-lexeme-header.ts:110]
   ↳ What an inflection says about a lexeme, empty fields left out.
  └─> findDescriber(…): (inflection: LexemeInflection) => (null | string | undefined)[] [projects/lexico/lexico-web/src/hooks/lexeme/use-lexeme-header/use-lexeme-header.ts:83]
     ↳ How to describe the inflection of a part of speech, or its plain details when it has no inflection of its own.
```

**100. `collapseMatches`** — depth 2 · orphan-root

```text
🚀 collapseMatches(…): { hidden: string[]; shown: MatchedForm[]; } [projects/lexico/lexico-web/src/hooks/lexeme/use-matched-forms/use-matched-forms.ts:21]
   ↳ Folds readings beyond a maximum away, returning those shown and hidden.
  └─> map(…)(group: string[]): string [projects/lexico/lexico-web/src/hooks/lexeme/use-matched-forms/use-matched-forms.ts:36]
```

**101. `LexemePronunciations`** — depth 2 · orphan-root

```text
🚀 LexemePronunciations(properties: Readonly<LexemePronunciationsProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme/lexeme-pronunciations/lexeme-pronunciations.tsx:25]
   ↳ How a lexeme is pronounced in each variant of Latin that has a transcription, such as classical and ecclesiastical,…
  └─> map(…)({ phonetic, variant }: LexemePronunciation): JSX.Element [projects/lexico/lexico-web/src/components/lexeme/lexeme-pronunciations/lexeme-pronunciations.tsx:58]
```

**102. `countClipped`** — depth 2 · orphan-root

```text
🚀 countClipped(list: HTMLElement): number [projects/lexico/lexico-web/src/hooks/lexeme/use-clipped-count/use-clipped-count.ts:18]
   ↳ How many of a list's items end below its first two lines.
  └─> filter(…)(item: Element): boolean [projects/lexico/lexico-web/src/hooks/lexeme/use-clipped-count/use-clipped-count.ts:24]
```

**103. `readFontSize`** — depth 2 · orphan-root

```text
🚀 readFontSize(): FontSize | undefined [projects/lexico/lexico-web/src/hooks/reader/use-font-size/use-font-size.ts:40]
   ↳ The font size this browser chose, or undefined.
  └─> find(…)(size: FontSize): boolean [projects/lexico/lexico-web/src/hooks/reader/use-font-size/use-font-size.ts:44]
```

**104. `describeFacts`** — depth ≥ 2 · orphan-root

```text
🚀 describeFacts(text: Readonly<ReaderText>): ReaderFact[] [projects/lexico/lexico-web/src/hooks/reader/use-reader-header/use-reader-header.ts:24]
   ↳ The facts the header shows, each left out when empty.
  └─> flatMap(…)(…): { label: string; value: string; }[] [projects/lexico/lexico-web/src/hooks/reader/use-reader-header/use-reader-header.ts:39]
```

**105. `summarizeLookup`** — depth 2 · orphan-root

```text
🚀 summarizeLookup(…): WordCardLookup [projects/lexico/lexico-web/src/hooks/reader/use-word-card/use-word-card.ts:37]
   ↳ What the history keeps of a finished lookup: reading or note.
  └─> chooseCandidate(…): { definition: string | null; description: string; lemma: string; lexemeId: string; partOfSpeech: string; translations: Array<string>; } | undefined [projects/lexico/lexico-web/src/hooks/reader/use-word-card/use-word-card.ts:24]
     ↳ The reading the card shows: the only one, or the chosen.
```

**106. `listReadings`** — depth 2 · orphan-root

```text
🚀 listReadings(candidates: WordCandidate[]): WordCardReading[] [projects/lexico/lexico-web/src/hooks/reader/use-word-card/use-word-card.ts:64]
   ↳ Numbers each reading with its position and a unique key.
  └─> map(…)(…): { candidate: { definition: string | null; description: string; lemma: string; lexemeId: string; partOfSpeech: string; translations: Array<string>; }; key: string; position: number; } [projects/lexico/lexico-web/src/hooks/reader/use-word-card/use-word-card.ts:67]
```

**107. `WordDetail`** — depth 2 · orphan-root

```text
🚀 WordDetail(properties: Readonly<WordDetailProperties>): ReactNode [projects/lexico/lexico-web/src/components/reader/word-card/components/word-detail/word-detail.tsx:20]
   ↳ The lemma, form, translations, and entry link of one candidate reading.
  └─> map(…)(translation: string, position: number): JSX.Element [projects/lexico/lexico-web/src/components/reader/word-card/components/word-detail/word-detail.tsx:53]
```

**108. `ReaderLine`** — depth 2 · orphan-root

```text
🚀 ReaderLine(properties: Readonly<ReaderLineProperties>): ReactNode [projects/lexico/lexico-web/src/components/reader/reader-line/reader-line.tsx:31]
   ↳ One line of a text: its label, then each word as a button that opens its word card and each punctuation mark as plain…
  └─> map(…)(…): { id: string; index: number; data: string; isPunctuation: boolean; } [projects/lexico/lexico-web/src/components/reader/reader-line/reader-line.tsx:45]
```

**109. `textDraft`** — depth 2 · orphan-root

```text
🚀 textDraft(text: Readonly<ReaderText>): TextDraft [projects/lexico/lexico-web/src/hooks/reader/use-reader-lines/use-reader-lines.ts:26]
   ↳ What the history keeps of a text the reader opened.
  └─> describeOrigin(text: Readonly<ReaderText>): string [projects/lexico/lexico-web/src/hooks/reader/use-reader-lines/use-reader-lines.ts:20]
     ↳ Names a text for a history entry: parent work, then title.
```

**110. `loader`** — depth 2 · orphan-root

```text
🚀 loader(…): Promise<{ id: string; slug: string; title: string; type: string; collection: TextCollection | null; edition: string | null; editors: string | null; ... 14 more ...; lines: { edges: Array<{ node: { id: string; index: number; label: string; tokens: { edges: Array<{ node: { id: string; index: number; data: string; isPu... [projects/lexico/lexico-web/src/routes/texts.$slug.tsx:62]
  └─> failNotFound(): never [projects/lexico/lexico-web/src/components/reader/reader-lines/reader-lines.utilities.ts:19]
     ↳ Makes the router answer not found, for a loader that has no text to show.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `narrow` | 8 | `filter(…)`, `filter(…)`, `pick`, `filter(…)`, `filter(…)`, `filter(…)`, `filter(…)`, `filter(…)` | `projects/lexico/lexico-web/src/hooks/forms/use-verb-forms/use-verb-forms.ts:110` |
| `useLookupHistory` | 7 | `useHistoryStore`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useEffect(…)` | `projects/lexico/lexico-web/src/hooks/history/use-lookup-history/use-lookup-history.ts:23` |
| `toLexemeResult` | 7 | `toLexemeForms`, `toLexemeInflection`, `describeMatch`, `matchForms`, `flatMap(…)`, `toPronunciations`, `map(…)` | `projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:148` |

<details>
<summary>204 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `useReaderHistory` | 7 | `useEntryKind`, `useReaderLines`, `useLookupHistory`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useEffect(…)` | `projects/lexico/lexico-web/src/hooks/reader/use-reader-history/use-reader-history.ts:22` |
| `AdjectiveForms` | 6 | `filter(…)`, `filter(…)`, `filter(…)`, `map(…)`, `map(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/forms/adjective-forms/adjective-forms.tsx:41` |
| `Reader` | 6 | `useFontSize`, `useReaderHistory`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useEffect(…)` | `projects/lexico/lexico-web/src/routes/texts.$slug.tsx:81` |
| `HistoryPage` | 5 | `useHistoryList`, `useEntryKind`, `useLookupHistory`, `useCallback(…)`, `map(…)` | `projects/lexico/lexico-web/src/routes/history.tsx:36` |
| `SearchPage` | 5 | `useLookupHistory`, `useMemo(…)`, `useCallback(…)`, `useCallback(…)`, `useEffect(…)` | `projects/lexico/lexico-web/src/routes/search.tsx:86` |
| `Masonry` | 4 | `useMasonryKey`, `from(…)`, `useEffect(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/layout/masonry/masonry.tsx:25` |
| `matchForms` | 4 | `flatMap(…)`, `normalize`, `flatMap(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/lexeme/lexeme-matched-forms/lexeme-matched-forms.utilities.ts:11` |
| `searchDictionary` | 4 | `searchLatin`, `searchEnglish`, `filter(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:80` |
| `LibrarySort` | 4 | `useLibrarySort`, `useMoveValue`, `map(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/library/library-sort/library-sort.tsx:35` |
| `LibraryToolbar` | 4 | `useLibraryToolbar`, `useState(…)`, `map(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/library/library-toolbar/library-toolbar.tsx:61` |
| `LibraryPage` | 4 | `useLibraryPagination`, `some(…)`, `useCallback(…)`, `useCallback(…)` | `projects/lexico/lexico-web/src/routes/library.tsx:67` |
| `WordCard` | 4 | `useWordCard`, `useCallback(…)`, `useEffect(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/reader/word-card/word-card.tsx:49` |
| `ReaderLines` | 4 | `useCallback(…)`, `useEffect(…)`, `useEffect(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/reader/reader-lines/reader-lines.tsx:40` |
| `useHistoryStore` | 3 | `useHistoryStorage`, `useEntryKind`, `useMemo(…)` | `projects/lexico/lexico-web/src/hooks/history/use-lookup-history/hooks/use-history-store/use-history-store.ts:21` |
| `attributeLine` | 3 | `joinFields`, `map(…)`, `filter(…)` | `projects/lexico/lexico-web/src/hooks/library/use-library-author-card/use-library-author-card.ts:92` |
| `splitLevel` | 3 | `numberedOf`, `sort(…)`, `rangeLabel` | `projects/lexico/lexico-web/src/hooks/library/use-library-text-tree/use-library-text-tree.ts:74` |
| `fetchLibrary` | 3 | `queryApi`, `toFilters`, `toSort` | `projects/lexico/lexico-web/src/components/library/library-grid/library-grid.utilities.ts:18` |
| `fetchLibraryWorks` | 3 | `queryApi`, `toFilters`, `toSort` | `projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-tree.utilities.ts:35` |
| `LibraryTextChildren` | 3 | `useLibraryTextTree`, `useCallback(…)`, `useEffect(…)` | `projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-children.tsx:33` |
| `LibraryTextTree` | 3 | `useLibraryTextTree`, `map(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-tree.tsx:33` |
| `pageNumbers` | 3 | `filter(…)`, `from(…)`, `flatMap(…)` | `projects/lexico/lexico-web/src/hooks/library/use-library-pagination/use-library-pagination.ts:23` |
| `createLibraryFilterFields` | 3 | `map(…)`, `list`, `map(…)` | `projects/lexico/lexico-web/src/hooks/library/use-library-toolbar/hooks/use-filter-fields/use-filter-fields.ts:53` |
| `useLibraryToolbar` | 3 | `useFilterFields`, `useFilterQuery`, `useMemo(…)` | `projects/lexico/lexico-web/src/hooks/library/use-library-toolbar/use-library-toolbar.ts:16` |
| `LibraryGroup` | 3 | `useLibraryGroup`, `useMoveValue`, `map(…)` | `projects/lexico/lexico-web/src/components/library/library-group/library-group.tsx:33` |
| `LibraryPaging` | 3 | `useLibraryPaging`, `map(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/library/library-paging/library-paging.tsx:45` |
| `LibrarySearch` | 3 | `useDebounce`, `useMemo(…)`, `useEffect(…)` | `projects/lexico/lexico-web/src/components/library/library-search/library-search.tsx:33` |
| `SearchBar` | 3 | `useDebounce`, `useMemo(…)`, `useEffect(…)` | `projects/lexico/lexico-web/src/components/search/search-bar/search-bar.tsx:36` |
| `NounForms` | 3 | `filter(…)`, `map(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/forms/noun-forms/noun-forms.tsx:27` |
| `tabulate` | 3 | `axis`, `map(…)`, `map(…)` | `projects/lexico/lexico-web/src/hooks/forms/use-verb-forms/use-verb-forms.ts:39` |
| `nonFiniteSections` | 3 | `filter(…)`, `tabulate`, `ofKind` | `projects/lexico/lexico-web/src/hooks/forms/use-verb-forms/use-verb-forms.ts:68` |
| `LexemeTranslations` | 3 | `useClippedCount`, `useCallback(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/lexeme/lexeme-translations/lexeme-translations.tsx:29` |
| `SearchResults` | 3 | `from(…)`, `useEffect(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/search/search-results/search-results.tsx:29` |
| `ReaderHint` | 3 | `useReaderHint`, `useCallback(…)`, `useEffect(…)` | `projects/lexico/lexico-web/src/components/reader/reader-hint/reader-hint.tsx:29` |
| `findHistoryLexeme` | 3 | `searchDictionary`, `queryApi`, `toLexemeResult` | `projects/lexico/lexico-web/src/components/history/history-lexeme/history-lexeme.utilities.ts:20` |
| `HistoryList` | 3 | `useHistoryList`, `useEntryKind`, `map(…)` | `projects/lexico/lexico-web/src/components/history/history-list/history-list.tsx:30` |
| `ReaderHistory` | 3 | `useEntryKind`, `filter(…)`, `filter(…)` | `projects/lexico/lexico-web/src/components/reader/reader-history/reader-history.tsx:46` |
| `findText` | 3 | `queryApi`, `reaches`, `mergeLines` | `projects/lexico/lexico-web/src/components/reader/reader-lines/reader-lines.utilities.ts:28` |
| `useHistoryCard` | 2 | `useEntryKind`, `useMemo(…)` | `projects/lexico/lexico-web/src/hooks/history/use-history-card/use-history-card.ts:13` |
| `useHistoryList` | 2 | `useEntryKind`, `useMemo(…)` | `projects/lexico/lexico-web/src/hooks/history/use-history-list/use-history-list.ts:13` |
| `HistoryCard` | 2 | `useHistoryList`, `useHistoryCard` | `projects/lexico/lexico-web/src/components/history/history-card/history-card.tsx:39` |
| `recordSearch` | 2 | `capped`, `filter(…)` | `projects/lexico/lexico-web/src/hooks/history/use-lookup-history/hooks/use-history-store/use-history-store.ts:67` |
| `recordLookup` | 2 | `capped`, `filter(…)` | `projects/lexico/lexico-web/src/hooks/history/use-lookup-history/hooks/use-history-store/use-history-store.ts:94` |
| `useLibraryGrid` | 2 | `useLibraryGroup`, `useMemo(…)` | `projects/lexico/lexico-web/src/hooks/library/use-library-grid/use-library-grid.ts:17` |
| `formatYears` | 2 | `map(…)`, `filter(…)` | `projects/lexico/lexico-web/src/hooks/library/use-library-author-card/use-library-author-card.ts:46` |
| `LibraryHighlight` | 2 | `useLibraryHighlight`, `map(…)` | `projects/lexico/lexico-web/src/components/library/library-highlight/library-highlight.tsx:27` |
| `useLibraryTextTree` | 2 | `useTitleNumerals`, `useMemo(…)` | `projects/lexico/lexico-web/src/hooks/library/use-library-text-tree/use-library-text-tree.ts:20` |
| `mergeRows` | 2 | `map(…)`, `filter(…)` | `projects/lexico/lexico-web/src/hooks/library/use-library-text-tree/use-library-text-tree.ts:108` |
| `searchEnglish` | 2 | `queryApi`, `searchLanguage` | `projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:106` |
| `searchLatin` | 2 | `queryApi`, `searchLanguage` | `projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:121` |
| `toFilters` | 2 | `toRange`, `orNull` | `projects/lexico/lexico-web/src/components/library/library-grid/library-grid.utilities.ts:34` |
| `LibraryAuthorCard` | 2 | `useLibraryAuthorCard`, `filter(…)` | `projects/lexico/lexico-web/src/components/library/library-author-card/library-author-card.tsx:50` |
| `LibraryGrid` | 2 | `useLibraryGrid`, `map(…)` | `projects/lexico/lexico-web/src/components/library/library-grid/library-grid.tsx:29` |
| `LibraryPagination` | 2 | `useLibraryPagination`, `map(…)` | `projects/lexico/lexico-web/src/components/library/library-pagination/library-pagination.tsx:24` |
| `map(…)` | 2 | `list`, `toFacetOptions` | `projects/lexico/lexico-web/src/hooks/library/use-library-toolbar/hooks/use-filter-fields/use-filter-fields.ts:85` |
| `toFilterParameters` | 2 | `toStrings`, `toBound` | `projects/lexico/lexico-web/src/hooks/library/use-library-toolbar/hooks/use-filter-query/use-filter-query.ts:97` |
| `toggleSort` | 2 | `some(…)`, `filter(…)` | `projects/lexico/lexico-web/src/hooks/library/use-library-sort/use-library-sort.ts:29` |
| `anonymous` | 2 | `map(…)`, `filter(…)` | `projects/lexico/lexico-web/src/components/forms/adjective-forms/adjective-forms.tsx:109` |
| `anonymous` | 2 | `map(…)`, `filter(…)` | `projects/lexico/lexico-web/src/components/forms/noun-forms/noun-forms.tsx:58` |
| `lookup` | 2 | `map(…)`, `filter(…)` | `projects/lexico/lexico-web/src/hooks/forms/use-verb-forms/use-verb-forms.ts:54` |
| `NonFiniteForms` | 2 | `useVerbForms`, `map(…)` | `projects/lexico/lexico-web/src/components/forms/verb-forms/non-finite-forms.tsx:23` |
| `anonymous` | 2 | `map(…)`, `filter(…)` | `projects/lexico/lexico-web/src/components/forms/verb-forms/verb-forms.tsx:107` |
| `FormsOfKind` | 2 | `filter(…)`, `filter(…)` | `projects/lexico/lexico-web/src/components/lexeme/lexeme-forms/forms-of-kind.tsx:25` |
| `load` | 2 | `catch(…)`, `then(…)` | `projects/lexico/lexico-web/src/components/lexeme/lexeme-forms/lexeme-forms.tsx:46` |
| `describeInflection` | 2 | `findDescriber`, `filter(…)` | `projects/lexico/lexico-web/src/hooks/lexeme/use-lexeme-header/use-lexeme-header.ts:110` |
| `LexemeMatchedForms` | 2 | `useMatchedForms`, `map(…)` | `projects/lexico/lexico-web/src/components/lexeme/lexeme-matched-forms/lexeme-matched-forms.tsx:26` |
| `map(…)` | 2 | `map(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/search/search-results/search-results.tsx:79` |
| `useReaderHeader` | 2 | `useLibraryAuthorCard`, `useMemo(…)` | `projects/lexico/lexico-web/src/hooks/reader/use-reader-header/use-reader-header.ts:15` |
| `ReaderHeader` | 2 | `useReaderHeader`, `map(…)` | `projects/lexico/lexico-web/src/components/reader/reader-header/reader-header.tsx:26` |
| `HistoryLexeme` | 2 | `useCallback(…)`, `useEffect(…)` | `projects/lexico/lexico-web/src/components/history/history-lexeme/history-lexeme.tsx:31` |
| `useEffect(…)` | 2 | `then(…)`, `then(…)` | `projects/lexico/lexico-web/src/components/history/history-lexeme/history-lexeme.tsx:50` |
| `useCallback(…)` | 2 | `then(…)`, `then(…)` | `projects/lexico/lexico-web/src/components/reader/word-card/word-card.tsx:68` |
| `ReaderLine` | 2 | `map(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/reader/reader-line/reader-line.tsx:31` |
| `TextsSlugPage` | 2 | `useEffect(…)`, `useEffect(…)` | `projects/lexico/lexico-web/src/routes/texts.$slug.tsx:175` |
| `ApplicationSidebar` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/layout/application-sidebar/application-sidebar.tsx:36` |
| `useEntryKind` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/hooks/history/use-entry-kind/use-entry-kind.ts:15` |
| `useHistoryStorage` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/hooks/history/use-lookup-history/hooks/use-history-store/hooks/use-history-storage/use-history-storage.ts:17` |
| `readLookupHistory` | 1 | `flatMap(…)` | `projects/lexico/lexico-web/src/hooks/history/use-lookup-history/hooks/use-history-store/hooks/use-history-storage/use-history-storage.ts:25` |
| `recordText` | 1 | `capped` | `projects/lexico/lexico-web/src/hooks/history/use-lookup-history/hooks/use-history-store/use-history-store.ts:38` |
| `filter(…)` | 1 | `isSameSearch` | `projects/lexico/lexico-web/src/hooks/history/use-lookup-history/hooks/use-history-store/use-history-store.ts:80` |
| `filter(…)` | 1 | `isSameWord` | `projects/lexico/lexico-web/src/hooks/history/use-lookup-history/hooks/use-history-store/use-history-store.ts:103` |
| `leavesOf` | 1 | `flatMap(…)` | `projects/lexico/lexico-web/src/components/library/library-sort/library-sort.constants.ts:130` |
| `anonymous` | 1 | `find(…)` | `projects/lexico/lexico-web/src/components/library/library-group/library-group.constants.ts:49` |
| `useLibraryGroup` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/hooks/library/use-library-group/use-library-group.ts:18` |
| `toggleGroup` | 1 | `filter(…)` | `projects/lexico/lexico-web/src/hooks/library/use-library-group/use-library-group.ts:26` |
| `reorderGroups` | 1 | `flatMap(…)` | `projects/lexico/lexico-web/src/hooks/library/use-library-group/use-library-group.ts:37` |
| `groupHeading` | 1 | `map(…)` | `projects/lexico/lexico-web/src/hooks/library/use-library-group/use-library-group.ts:48` |
| `useMasonryKey` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/hooks/layout/use-masonry-key/use-masonry-key.ts:11` |
| `from(…)` | 1 | `filter(…)` | `projects/lexico/lexico-web/src/components/layout/masonry/masonry.tsx:40` |
| `map(…)` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/layout/masonry/masonry.tsx:64` |
| `useLibraryAuthorCard` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/hooks/library/use-library-author-card/use-library-author-card.ts:21` |
| `previewOf` | 1 | `map(…)` | `projects/lexico/lexico-web/src/hooks/library/use-library-author-card/use-library-author-card.ts:29` |
| `map(…)` | 1 | `formatYear` | `projects/lexico/lexico-web/src/hooks/library/use-library-author-card/use-library-author-card.ts:49` |
| `countsOf` | 1 | `filter(…)` | `projects/lexico/lexico-web/src/hooks/library/use-library-author-card/use-library-author-card.ts:53` |
| `filter(…)` | 1 | `some(…)` | `projects/lexico/lexico-web/src/hooks/library/use-library-author-card/use-library-author-card.ts:94` |
| `useLibraryHighlight` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/hooks/library/use-library-highlight/use-library-highlight.ts:12` |
| `highlightSegments` | 1 | `from(…)` | `projects/lexico/lexico-web/src/hooks/library/use-library-highlight/use-library-highlight.ts:20` |
| `useTitleNumerals` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/hooks/library/use-library-text-tree/hooks/use-title-numerals/use-title-numerals.ts:10` |
| `numeralValue` | 1 | `romanValue` | `projects/lexico/lexico-web/src/hooks/library/use-library-text-tree/hooks/use-title-numerals/use-title-numerals.ts:18` |
| `trailingNumerals` | 1 | `numeralValue` | `projects/lexico/lexico-web/src/hooks/library/use-library-text-tree/hooks/use-title-numerals/use-title-numerals.ts:55` |
| `rangeLabel` | 1 | `every(…)` | `projects/lexico/lexico-web/src/hooks/library/use-library-text-tree/use-library-text-tree.ts:59` |
| `LibraryNumberGrid` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/library/library-text-tree/components/library-number-range/library-number-grid.tsx:24` |
| `LibraryNumberRange` | 1 | `some(…)` | `projects/lexico/lexico-web/src/components/library/library-text-tree/components/library-number-range/library-number-range.tsx:32` |
| `LibraryTextLink` | 1 | `useLibraryAuthorCard` | `projects/lexico/lexico-web/src/components/library/library-author-card/library-text-link.tsx:27` |
| `map(…)` | 1 | `toLexemeResult` | `projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:100` |
| `searchLanguage` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:191` |
| `toLexemeForms` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:215` |
| `toPronunciations` | 1 | `flatMap(…)` | `projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:230` |
| `fetchLibraryChildren` | 1 | `queryApi` | `projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-tree.utilities.ts:22` |
| `handler(…)` | 1 | `fetchLibraryChildren` | `projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-tree.constants.ts:23` |
| `handler(…)` | 1 | `fetchLibraryWorks` | `projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-tree.constants.ts:32` |
| `useCallback(…)` | 1 | `setRows(…)` | `projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-children.tsx:52` |
| `handleOpenChange` | 1 | `setHasOpened(…)` | `projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-node.tsx:61` |
| `handleMore` | 1 | `setMore(…)` | `projects/lexico/lexico-web/src/components/library/library-author-card/library-author-texts.tsx:52` |
| `anonymous` | 1 | `handleMore` | `projects/lexico/lexico-web/src/components/library/library-author-card/library-author-texts.tsx:95` |
| `handleCardClick` | 1 | `setExpanded(…)` | `projects/lexico/lexico-web/src/components/library/library-author-card/library-author-card.tsx:72` |
| `map(…)` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/library/library-grid/library-grid.tsx:52` |
| `handler(…)` | 1 | `fetchLibrary` | `projects/lexico/lexico-web/src/components/library/library-grid/library-grid.constants.ts:17` |
| `useLibraryPagination` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/hooks/library/use-library-pagination/use-library-pagination.ts:10` |
| `LibraryPastEnd` | 1 | `useLibraryPagination` | `projects/lexico/lexico-web/src/components/library/library-past-end/library-past-end.tsx:25` |
| `useFilterFields` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/hooks/library/use-library-toolbar/hooks/use-filter-fields/use-filter-fields.ts:26` |
| `toFacetOptions` | 1 | `map(…)` | `projects/lexico/lexico-web/src/hooks/library/use-library-toolbar/hooks/use-filter-fields/use-filter-fields.ts:42` |
| `range` | 1 | `toIcon` | `projects/lexico/lexico-web/src/hooks/library/use-library-toolbar/hooks/use-filter-fields/use-filter-fields.ts:57` |
| `list` | 1 | `toIcon` | `projects/lexico/lexico-web/src/hooks/library/use-library-toolbar/hooks/use-filter-fields/use-filter-fields.ts:65` |
| `map(…)` | 1 | `range` | `projects/lexico/lexico-web/src/hooks/library/use-library-toolbar/hooks/use-filter-fields/use-filter-fields.ts:79` |
| `useFilterQuery` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/hooks/library/use-library-toolbar/hooks/use-filter-query/use-filter-query.ts:30` |
| `toStrings` | 1 | `filter(…)` | `projects/lexico/lexico-web/src/hooks/library/use-library-toolbar/hooks/use-filter-query/use-filter-query.ts:64` |
| `toFilterQuery` | 1 | `toRule` | `projects/lexico/lexico-web/src/hooks/library/use-library-toolbar/hooks/use-filter-query/use-filter-query.ts:70` |
| `toCascaderItems` | 1 | `map(…)` | `projects/lexico/lexico-web/src/hooks/library/use-library-toolbar/use-library-toolbar.ts:29` |
| `map(…)` | 1 | `toCascaderItems` | `projects/lexico/lexico-web/src/hooks/library/use-library-toolbar/use-library-toolbar.ts:32` |
| `useMoveValue` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/hooks/library/use-move-value/use-move-value.ts:10` |
| `moveValue` | 1 | `map(…)` | `projects/lexico/lexico-web/src/hooks/library/use-move-value/use-move-value.ts:20` |
| `LibraryOptionMenu` | 1 | `useLibraryToolbar` | `projects/lexico/lexico-web/src/components/library/library-sort/components/library-option-menu/library-option-menu.tsx:46` |
| `useLibraryPaging` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/hooks/library/use-library-paging/use-library-paging.ts:10` |
| `listPages` | 1 | `from(…)` | `projects/lexico/lexico-web/src/hooks/library/use-library-paging/use-library-paging.ts:20` |
| `useDebounce` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/hooks/search/use-debounce/use-debounce.ts:10` |
| `debounced` | 1 | `setTimeout(…)` | `projects/lexico/lexico-web/src/hooks/search/use-debounce/use-debounce.ts:23` |
| `useMemo(…)` | 1 | `debounce(…)` | `projects/lexico/lexico-web/src/components/library/library-search/library-search.tsx:56` |
| `useLibrarySort` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/hooks/library/use-library-sort/use-library-sort.ts:21` |
| `reorderSorts` | 1 | `flatMap(…)` | `projects/lexico/lexico-web/src/hooks/library/use-library-sort/use-library-sort.ts:40` |
| `flatMap(…)` | 1 | `find(…)` | `projects/lexico/lexico-web/src/hooks/library/use-library-sort/use-library-sort.ts:44` |
| `flipSort` | 1 | `map(…)` | `projects/lexico/lexico-web/src/hooks/library/use-library-sort/use-library-sort.ts:52` |
| `describeSort` | 1 | `find(…)` | `projects/lexico/lexico-web/src/hooks/library/use-library-sort/use-library-sort.ts:71` |
| `anonymous` | 1 | `handleToggle` | `projects/lexico/lexico-web/src/components/library/library-sort/library-sort.tsx:68` |
| `anonymous` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/library/library-sort/library-sort.tsx:90` |
| `anonymous` | 1 | `handleToggle` | `projects/lexico/lexico-web/src/components/library/library-sort/library-sort.tsx:102` |
| `anonymous` | 1 | `handleFlip` | `projects/lexico/lexico-web/src/components/library/library-sort/library-sort.tsx:105` |
| `fetchLibraryFacets` | 1 | `queryApi` | `projects/lexico/lexico-web/src/components/library/library-toolbar/library-toolbar-api.utilities.ts:11` |
| `handler(…)` | 1 | `fetchLibraryFacets` | `projects/lexico/lexico-web/src/components/library/library-toolbar/library-toolbar-api.constants.ts:16` |
| `anonymous` | 1 | `handleFilters` | `projects/lexico/lexico-web/src/routes/library.tsx:162` |
| `anonymous` | 1 | `handlePage` | `projects/lexico/lexico-web/src/routes/library.tsx:169` |
| `useInflectionTag` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/hooks/forms/use-inflection-tag/use-inflection-tag.ts:17` |
| `InflectionTag` | 1 | `useInflectionTag` | `projects/lexico/lexico-web/src/components/forms/inflection-tag/inflection-tag.tsx:25` |
| `FormsTable` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/forms/forms-table/forms-table.tsx:34` |
| `map(…)` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/forms/forms-table/forms-table.tsx:57` |
| `map(…)` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/forms/forms-table/forms-table.tsx:62` |
| `filter(…)` | 1 | `some(…)` | `projects/lexico/lexico-web/src/components/forms/adjective-forms/adjective-forms.tsx:50` |
| `filter(…)` | 1 | `some(…)` | `projects/lexico/lexico-web/src/components/forms/adjective-forms/adjective-forms.tsx:57` |
| `filter(…)` | 1 | `some(…)` | `projects/lexico/lexico-web/src/components/forms/noun-forms/noun-forms.tsx:35` |
| `useVerbForms` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/hooks/forms/use-verb-forms/use-verb-forms.ts:29` |
| `axis` | 1 | `filter(…)` | `projects/lexico/lexico-web/src/hooks/forms/use-verb-forms/use-verb-forms.ts:44` |
| `filter(…)` | 1 | `some(…)` | `projects/lexico/lexico-web/src/hooks/forms/use-verb-forms/use-verb-forms.ts:45` |
| `ofKind` | 1 | `filter(…)` | `projects/lexico/lexico-web/src/hooks/forms/use-verb-forms/use-verb-forms.ts:69` |
| `filter(…)` | 1 | `some(…)` | `projects/lexico/lexico-web/src/hooks/forms/use-verb-forms/use-verb-forms.ts:114` |
| `filter(…)` | 1 | `some(…)` | `projects/lexico/lexico-web/src/hooks/forms/use-verb-forms/use-verb-forms.ts:119` |
| `filter(…)` | 1 | `some(…)` | `projects/lexico/lexico-web/src/hooks/forms/use-verb-forms/use-verb-forms.ts:124` |
| `AxisTabs` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/forms/verb-forms/axis-tabs.tsx:26` |
| `VerbForms` | 1 | `useVerbForms` | `projects/lexico/lexico-web/src/components/forms/verb-forms/verb-forms.tsx:35` |
| `handleToggle` | 1 | `load` | `projects/lexico/lexico-web/src/components/lexeme/lexeme-forms/lexeme-forms.tsx:64` |
| `useLexemeHeader` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/hooks/lexeme/use-lexeme-header/use-lexeme-header.ts:16` |
| `LexemeHeader` | 1 | `useLexemeHeader` | `projects/lexico/lexico-web/src/components/lexeme/lexeme-header/lexeme-header.tsx:26` |
| `useLexemeMatch` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/hooks/lexeme/use-lexeme-match/use-lexeme-match.ts:11` |
| `LexemeMatch` | 1 | `useLexemeMatch` | `projects/lexico/lexico-web/src/components/lexeme/lexeme-match/lexeme-match.tsx:31` |
| `useMatchedForms` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/hooks/lexeme/use-matched-forms/use-matched-forms.ts:13` |
| `collapseMatches` | 1 | `map(…)` | `projects/lexico/lexico-web/src/hooks/lexeme/use-matched-forms/use-matched-forms.ts:21` |
| `map(…)` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/lexeme/lexeme-matched-forms/lexeme-matched-forms.tsx:53` |
| `map(…)` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/lexeme/lexeme-matched-forms/lexeme-matched-forms.tsx:59` |
| `LexemePronunciations` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/lexeme/lexeme-pronunciations/lexeme-pronunciations.tsx:25` |
| `useClippedCount` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/hooks/lexeme/use-clipped-count/use-clipped-count.ts:10` |
| `countClipped` | 1 | `filter(…)` | `projects/lexico/lexico-web/src/hooks/lexeme/use-clipped-count/use-clipped-count.ts:18` |
| `useCallback(…)` | 1 | `anonymous` | `projects/lexico/lexico-web/src/components/lexeme/lexeme-translations/lexeme-translations.tsx:57` |
| `from(…)` | 1 | `filter(…)` | `projects/lexico/lexico-web/src/components/search/search-results/search-results.tsx:43` |
| `handler(…)` | 1 | `searchDictionary` | `projects/lexico/lexico-web/src/components/search/search-results/search.constants.ts:20` |
| `useMemo(…)` | 1 | `map(…)` | `projects/lexico/lexico-web/src/routes/search.tsx:96` |
| `useFontSize` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/hooks/reader/use-font-size/use-font-size.ts:16` |
| `readFontSize` | 1 | `find(…)` | `projects/lexico/lexico-web/src/hooks/reader/use-font-size/use-font-size.ts:40` |
| `FontSizeControl` | 1 | `useFontSize` | `projects/lexico/lexico-web/src/components/reader/font-size-control/font-size-control.tsx:32` |
| `describeFacts` | 1 | `flatMap(…)` | `projects/lexico/lexico-web/src/hooks/reader/use-reader-header/use-reader-header.ts:24` |
| `useReaderHint` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/hooks/reader/use-reader-hint/use-reader-hint.ts:12` |
| `handler(…)` | 1 | `findHistoryLexeme` | `projects/lexico/lexico-web/src/components/history/history-lexeme/history-lexeme.constants.ts:17` |
| `useWordCard` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/hooks/reader/use-word-card/use-word-card.ts:16` |
| `summarizeLookup` | 1 | `chooseCandidate` | `projects/lexico/lexico-web/src/hooks/reader/use-word-card/use-word-card.ts:37` |
| `listReadings` | 1 | `map(…)` | `projects/lexico/lexico-web/src/hooks/reader/use-word-card/use-word-card.ts:64` |
| `WordDetail` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/reader/word-card/components/word-detail/word-detail.tsx:20` |
| `findWordCandidates` | 1 | `queryApi` | `projects/lexico/lexico-web/src/components/reader/word-card/word-card.utilities.ts:12` |
| `handler(…)` | 1 | `findWordCandidates` | `projects/lexico/lexico-web/src/components/reader/word-card/word-card.constants.ts:15` |
| `reaches` | 1 | `some(…)` | `projects/lexico/lexico-web/src/components/reader/reader-lines/reader-lines.utilities.ts:79` |
| `handler(…)` | 1 | `findText` | `projects/lexico/lexico-web/src/components/reader/reader-lines/reader-lines.constants.ts:17` |
| `useCallback(…)` | 1 | `setLines(…)` | `projects/lexico/lexico-web/src/components/reader/reader-lines/reader-lines.tsx:63` |
| `setLines(…)` | 1 | `mergeLines` | `projects/lexico/lexico-web/src/components/reader/reader-lines/reader-lines.tsx:77` |
| `useEffect(…)` | 1 | `anonymous` | `projects/lexico/lexico-web/src/components/reader/reader-lines/reader-lines.tsx:92` |
| `useReaderLines` | 1 | `useMemo(…)` | `projects/lexico/lexico-web/src/hooks/reader/use-reader-lines/use-reader-lines.ts:12` |
| `textDraft` | 1 | `describeOrigin` | `projects/lexico/lexico-web/src/hooks/reader/use-reader-lines/use-reader-lines.ts:26` |
| `loader` | 1 | `failNotFound` | `projects/lexico/lexico-web/src/routes/texts.$slug.tsx:62` |
| `useCallback(…)` | 1 | `setIsHistoryOpen(…)` | `projects/lexico/lexico-web/src/routes/texts.$slug.tsx:109` |

</details>
<!-- callidescope:end -->
