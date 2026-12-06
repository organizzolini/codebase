<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/lexico/lexico-web`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 512 |
| Files | 221 |
| Calls traced | 391 |
| Call stacks | 80 |
| Deepest stack | 7 |
| Stacks through recursion | 1 |
| Unfollowable calls | 123 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 9 |
| `maximumCallableBreadth` | 9 |

### Call stacks (depth)

**1. `handler(…)`** — depth 7 · orphan-root

```text
🚀 handler(…)(…): Promise<LexemeResult | null> [projects/lexico/lexico-web/src/components/history/history-lexeme/history-lexeme.constants.ts:15]
  └─> findHistoryLexeme(input: Readonly<HistoryLexemeInput>): Promise<LexemeResult | null> [projects/lexico/lexico-web/src/components/history/history-lexeme/history-lexeme.utilities.ts:22]
     ↳ Finds the lexeme a history entry recorded and shapes it like a search result.
    └─> searchDictionary(query: string): Promise<LexemeResult[]> [projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:80]
       ↳ Searches Latin and English at once, since a query is not labeled with its language, and merges both results, best match…
      └─> map(…)(node: ResultNode): LexemeResult [projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:100]
        └─> toLexemeResult(node: ResultNode, query: string): LexemeResult [projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:148]
           ↳ One result as the page shows it, from one as the API returns it.
          └─> toLexemeForms(lexeme: ResultNode["lexeme"]): LexemeFormRow[] [projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:213]
             ↳ A lexeme's forms with the grammar of each beside its kind.
            └─> map(…)(…): { id: string; kind: string; word: string; number?: string; case?: string; degree?: string; gender?: string; mood?: string; person?: string; tense?: string; voice?: string; } [projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:215]
```

**2. `HistoryPage`** — depth ≥ 6 · declared

```text
🚀 HistoryPage(): ReactNode [projects/lexico/lexico-web/src/routes/history.tsx:39]
   ↳ The history page: every lookup and search, with a way to clear them.
  └─> useLookupHistory(): UseLookupHistoryResult [projects/lexico/lexico-web/src/hooks/use-lookup-history/use-lookup-history.ts:29]
     ↳ The history this browser keeps, newest first, with functions to record a word lookup, a search, or a text opening and…
    └─> useCallback(…)(draft: LookupDraft): void [projects/lexico/lexico-web/src/hooks/use-lookup-history/use-lookup-history.ts:44]
      └─> recordLookup(…): ({ definition: string | null; form: string; kind: "lookup"; line: number; recordedAt: number; slug: string; token: number; word: string; lexemeId?: string | null | undefined; title?: string | undefined; } | { ...; } | { ...; })[] [projects/lexico/lexico-web/src/hooks/use-lookup-history/use-lookup-history.utilities.ts:62]
         ↳ Puts a lookup at the top, replacing an earlier lookup of the same word in the same text, and drops the oldest entries…
        └─> filter(…)(…): boolean [projects/lexico/lexico-web/src/hooks/use-lookup-history/use-lookup-history.utilities.ts:69]
          └─> isSameWord(entry: HistoryEntry, draft: LookupDraft): boolean [projects/lexico/lexico-web/src/hooks/use-lookup-history/use-lookup-history.utilities.ts:153]
             ↳ Whether an entry is a lookup of the same word in the same text.
```

**3. `SearchPage`** — depth ≥ 6 · declared

```text
🚀 SearchPage(): ReactNode [projects/lexico/lexico-web/src/routes/search.tsx:86]
   ↳ The search page: a search bar over either the landing logo or the results.
  └─> useLookupHistory(): UseLookupHistoryResult [projects/lexico/lexico-web/src/hooks/use-lookup-history/use-lookup-history.ts:29]
     ↳ The history this browser keeps, newest first, with functions to record a word lookup, a search, or a text opening and…
    └─> useCallback(…)(draft: LookupDraft): void [projects/lexico/lexico-web/src/hooks/use-lookup-history/use-lookup-history.ts:44]
      └─> recordLookup(…): ({ definition: string | null; form: string; kind: "lookup"; line: number; recordedAt: number; slug: string; token: number; word: string; lexemeId?: string | null | undefined; title?: string | undefined; } | { ...; } | { ...; })[] [projects/lexico/lexico-web/src/hooks/use-lookup-history/use-lookup-history.utilities.ts:62]
         ↳ Puts a lookup at the top, replacing an earlier lookup of the same word in the same text, and drops the oldest entries…
        └─> filter(…)(…): boolean [projects/lexico/lexico-web/src/hooks/use-lookup-history/use-lookup-history.utilities.ts:69]
          └─> isSameWord(entry: HistoryEntry, draft: LookupDraft): boolean [projects/lexico/lexico-web/src/hooks/use-lookup-history/use-lookup-history.utilities.ts:153]
             ↳ Whether an entry is a lookup of the same word in the same text.
```

<details>
<summary>77 more call stacks</summary>

**4. `LibraryTextTree`** — depth 6 · orphan-root

```text
🚀 LibraryTextTree(properties: Readonly<LibraryTextTreeProperties>): ReactNode [projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-tree.tsx:32]
   ↳ One level of an author's Texts as a stacked Frame: each a row or an expandable panel, with numbered leaves gathered…
  └─> splitLevel(rows: readonly LibraryTextRow[], depth: number): LibraryTextLevel [projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-tree.utilities.ts:102]
     ↳ Splits a level of Texts into rows and groups of numbered buttons.
    └─> numberedOf(row: LibraryTextRow): LibraryNumbered | null [projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-tree.utilities.ts:68]
       ↳ Reads a title that ends in a number or a two-number range.
      └─> trailingNumerals(tokens: readonly string[]): number[] [projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-tree.utilities.ts:191]
         ↳ The values of the numeral tokens that end a title, in reading order.
        └─> numeralValue(token: string): null | number [projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-tree.utilities.ts:136]
           ↳ The value of one numeral token.
          └─> romanValue(token: string): null | number [projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-tree.utilities.ts:164]
             ↳ The value of a Roman numeral written in capitals, or null when it is not one.
```

**5. `NonFiniteForms`** — depth ≥ 6 · orphan-root

```text
🚀 NonFiniteForms(properties: Readonly<NonFiniteFormsProperties>): ReactNode [projects/lexico/lexico-web/src/components/forms/verb-forms/non-finite-forms.tsx:24]
   ↳ The forms with no person, stacked as tables under a divider each: infinitives and participles by tense and voice, then…
  └─> nonFiniteSections(rows: VerbFormRow[]): NonFiniteSection[] [projects/lexico/lexico-web/src/components/forms/verb-forms/verb-forms.utilities.ts:62]
     ↳ Groups the forms without a person into tables: infinitives and participles by tense and voice, gerund and supine by…
    └─> tabulate(…): NonFiniteSection | undefined [projects/lexico/lexico-web/src/components/forms/verb-forms/verb-forms.utilities.ts:100]
       ↳ Tables forms by a row key and a column key, keeping the keys the forms use, or nothing when no form is left.
      └─> axis(order: string[], of: typeof keys.row): string[] [projects/lexico/lexico-web/src/components/forms/verb-forms/verb-forms.utilities.ts:105]
        └─> filter(…)(key: string): boolean [projects/lexico/lexico-web/src/components/forms/verb-forms/verb-forms.utilities.ts:106]
          └─> some(…)(form: VerbFormRow): boolean [projects/lexico/lexico-web/src/components/forms/verb-forms/verb-forms.utilities.ts:106]
```

**6. `handler(…)`** — depth 6 · orphan-root

```text
🚀 handler(…)(…): Promise<LexemeResult[]> [projects/lexico/lexico-web/src/components/search/search-results/search.constants.ts:18]
  └─> searchDictionary(query: string): Promise<LexemeResult[]> [projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:80]
     ↳ Searches Latin and English at once, since a query is not labeled with its language, and merges both results, best match…
    └─> map(…)(node: ResultNode): LexemeResult [projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:100]
      └─> toLexemeResult(node: ResultNode, query: string): LexemeResult [projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:148]
         ↳ One result as the page shows it, from one as the API returns it.
        └─> toLexemeForms(lexeme: ResultNode["lexeme"]): LexemeFormRow[] [projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:213]
           ↳ A lexeme's forms with the grammar of each beside its kind.
          └─> map(…)(…): { id: string; kind: string; word: string; number?: string; case?: string; degree?: string; gender?: string; mood?: string; person?: string; tense?: string; voice?: string; } [projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:215]
```

**7. `Reader`** — depth ≥ 6 · orphan-root

```text
🚀 Reader(properties: Readonly<{ text: ReaderText; }>): ReactNode [projects/lexico/lexico-web/src/routes/texts.$slug.tsx:96]
   ↳ One text laid out for reading: header, controls, lines, and adjacent texts, as cells of the page's grid, beside the…
  └─> useLookupHistory(): UseLookupHistoryResult [projects/lexico/lexico-web/src/hooks/use-lookup-history/use-lookup-history.ts:29]
     ↳ The history this browser keeps, newest first, with functions to record a word lookup, a search, or a text opening and…
    └─> useCallback(…)(draft: LookupDraft): void [projects/lexico/lexico-web/src/hooks/use-lookup-history/use-lookup-history.ts:44]
      └─> recordLookup(…): ({ definition: string | null; form: string; kind: "lookup"; line: number; recordedAt: number; slug: string; token: number; word: string; lexemeId?: string | null | undefined; title?: string | undefined; } | { ...; } | { ...; })[] [projects/lexico/lexico-web/src/hooks/use-lookup-history/use-lookup-history.utilities.ts:62]
         ↳ Puts a lookup at the top, replacing an earlier lookup of the same word in the same text, and drops the oldest entries…
        └─> filter(…)(…): boolean [projects/lexico/lexico-web/src/hooks/use-lookup-history/use-lookup-history.utilities.ts:69]
          └─> isSameWord(entry: HistoryEntry, draft: LookupDraft): boolean [projects/lexico/lexico-web/src/hooks/use-lookup-history/use-lookup-history.utilities.ts:153]
             ↳ Whether an entry is a lookup of the same word in the same text.
```

**8. `LibraryTextChildren`** — depth ≥ 5 · orphan-root

```text
🚀 LibraryTextChildren(properties: Readonly<LibraryTextChildrenProperties>): ReactNode [projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-children.tsx:32]
   ↳ The children of one Text, fetched a page at a time as the Text opens, with a button for the next page when it holds…
  └─> useCallback(…)(nextPage: number): Promise<void> [projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-children.tsx:49]
    └─> setRows(…)(…): { childCount: number; matches: Array<{ field: string; start: number; end: number; }>; text: { id: string; slug: string; title: string; type: string; collection: TextCollection | null; edition: string | null; editors: string | null; findSpot: string | null; inscriptionType: string | null; material: string | null; pro... [projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-children.tsx:57]
      └─> mergeRows(…): { childCount: number; matches: Array<{ field: string; start: number; end: number; }>; text: { id: string; slug: string; title: string; type: string; collection: TextCollection | null; edition: string | null; editors: string | null; findSpot: string | null; inscriptionType: string | null; material: string | null; pro... [projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-tree.utilities.ts:56]
         ↳ Appends the rows a page brought, leaving out any the level already holds.
        └─> map(…)(…): string [projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-tree.utilities.ts:60]
```

**9. `LibraryToolbar`** — depth ≥ 5 · orphan-root

```text
🚀 LibraryToolbar(properties: Readonly<LibraryToolbarProperties>): ReactNode [projects/lexico/lexico-web/src/components/library/library-toolbar/library-toolbar.tsx:66]
   ↳ A wrapping row of a search box and the Group, Sort, Filter, and Page strips; the search shrinks to its minimum before a…
  └─> createLibraryFilterFields(facets: LibraryFacetsResult, used: ReadonlySet<string>): FilterField[] [projects/lexico/lexico-web/src/components/library/library-toolbar/library-toolbar.utilities.ts:43]
     ↳ The fields the Filter menu offers; a field already in use is disabled so each filter appears once.
    └─> map(…)(…): FilterField<unknown, unknown> [projects/lexico/lexico-web/src/components/library/library-toolbar/library-toolbar.utilities.ts:69]
      └─> range(key: LibraryFilterKey, label: string): FilterField [projects/lexico/lexico-web/src/components/library/library-toolbar/library-toolbar.utilities.ts:47]
        └─> toIcon(key: LibraryFilterKey): ReactNode [projects/lexico/lexico-web/src/components/library/library-toolbar/library-toolbar.utilities.ts:181]
           ↳ The icon of a filter, the same one its Sort counterpart wears.
```

**10. `LexemeTranslations`** — depth ≥ 5 · orphan-root

```text
🚀 LexemeTranslations(properties: Readonly<LexemeTranslationsProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme/lexeme-translations/lexeme-translations.tsx:29]
   ↳ A lexeme's English translations under a divider that cycles through three states (preview, whole list, closed), or two…
  └─> useCallback(…)(node: HTMLUListElement | null): () => void [projects/lexico/lexico-web/src/components/lexeme/lexeme-translations/lexeme-translations.tsx:54]
    └─> anonymous(): void [projects/lexico/lexico-web/src/components/lexeme/lexeme-translations/lexeme-translations.tsx:58]
      └─> countClipped(list: HTMLElement): number [projects/lexico/lexico-web/src/components/lexeme/lexeme-translations/lexeme-translations.utilities.ts:8]
         ↳ How many of a list's items end below its first two lines, whatever its state.
        └─> filter(…)(item: Element): boolean [projects/lexico/lexico-web/src/components/lexeme/lexeme-translations/lexeme-translations.utilities.ts:14]
```

**11. `ReaderHeader`** — depth 5 · orphan-root

```text
🚀 ReaderHeader(properties: Readonly<ReaderHeaderProperties>): ReactNode [projects/lexico/lexico-web/src/components/reader/reader-header/reader-header.tsx:26]
   ↳ The subheader beneath a text's title: its author and parent work, then its era, dates, and other characteristics, all…
  └─> describeFacts(text: Readonly<ReaderText>): ReaderFact[] [projects/lexico/lexico-web/src/components/reader/reader-header/reader-header.utilities.ts:15]
     ↳ The characteristics a reader can filter the library by, such as the author's era and the text's dates, each left out…
    └─> formatYears(start: null | number, end: null | number): string [projects/lexico/lexico-web/src/components/library/library-author-card/library-author-card.utilities.ts:41]
       ↳ A span of years as a card shows it, such as "70 BCE–19 CE".
      └─> map(…)(year: number): string [projects/lexico/lexico-web/src/components/library/library-author-card/library-author-card.utilities.ts:44]
        └─> formatYear(year: number): string [projects/lexico/lexico-web/src/components/library/library-author-card/library-author-card.utilities.ts:62]
           ↳ A year as the era labels it: BCE for negative years.
```

**12. `WordCard`** — depth ≥ 5 · orphan-root

```text
🚀 WordCard(properties: Readonly<WordCardProperties>): ReactNode [projects/lexico/lexico-web/src/components/reader/word-card/word-card.tsx:54]
   ↳ A clicked word and the card beside it, which looks the word up the first time the reader opens it: its lemma, form,…
  └─> useCallback(…)(isOpening: boolean): void [projects/lexico/lexico-web/src/components/reader/word-card/word-card.tsx:71]
    └─> then(…)(…): void [projects/lexico/lexico-web/src/components/reader/word-card/word-card.tsx:83]
      └─> summarizeLookup(…): WordCardLookup [projects/lexico/lexico-web/src/components/reader/word-card/word-card.utilities.ts:101]
         ↳ What the card shows for a finished lookup, as the history keeps it: the reading in view, or a note when there is none…
        └─> chooseCandidate(…): { definition: string | null; description: string; lemma: string; lexemeId: string; partOfSpeech: string; translations: Array<string>; } | undefined [projects/lexico/lexico-web/src/components/reader/word-card/word-card.utilities.ts:19]
           ↳ The reading the card shows: the only one when there is one, otherwise the one the reader chose.
```

**13. `Masonry`** — depth ≥ 4 · orphan-root

```text
🚀 Masonry(properties: Readonly<MasonryProperties>): ReactNode [projects/lexico/lexico-web/src/components/layout/masonry/masonry.tsx:25]
   ↳ Cards in columns of their own, so none leaves a gap beside a taller one.
  └─> map(…)(…): JSX.Element [projects/lexico/lexico-web/src/components/layout/masonry/masonry.tsx:62]
    └─> map(…)(…): string [projects/lexico/lexico-web/src/components/layout/masonry/masonry.tsx:64]
      └─> keyOf(card: ReactNode): string [projects/lexico/lexico-web/src/components/layout/masonry/masonry.utilities.ts:10]
         ↳ The key of a card, empty for text.
```

**14. `LibraryTextLink`** — depth 4 · orphan-root

```text
🚀 LibraryTextLink(properties: Readonly<LibraryTextLinkProperties>): ReactNode [projects/lexico/lexico-web/src/components/library/library-author-card/library-text-link.tsx:27]
   ↳ A Text in an Author card as one link into the Reader, showing its title and its line and word counts.
  └─> attributeLine(row: LibraryTextRow): LibraryJoinedLine [projects/lexico/lexico-web/src/components/library/library-author-card/library-author-card.utilities.ts:19]
     ↳ The inscription attributes a search matched, as one line.
    └─> filter(…)(field: "findSpot" | "inscriptionType" | "material" | "province"): boolean [projects/lexico/lexico-web/src/components/library/library-author-card/library-author-card.utilities.ts:21]
      └─> some(…)(match: { field: string; start: number; end: number; }): boolean [projects/lexico/lexico-web/src/components/library/library-author-card/library-author-card.utilities.ts:22]
```

**15. `handler(…)`** — depth 4 · orphan-root

```text
🚀 handler(…)(…): Promise<{ totalCount: number; pageCount: number; texts: Array<{ childCount: number; matches: Array<{ field: string; start: number; end: number; }>; text: { id: string; slug: string; title: string; type: string; collection: TextCollection | null; edition: string | null; editors: string | null; findSpot: string | null... [projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-tree.constants.ts:30]
  └─> fetchLibraryWorks(input: Readonly<GetLibraryWorksInput>): Promise<LibraryTextsPage> [projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-tree.utilities.ts:41]
     ↳ Asks the API for one page of an author's top-level works under the library's filters.
    └─> toFilters(input: Readonly<GetLibraryInput>): LibraryFilters [projects/lexico/lexico-web/src/components/library/library-grid/library-grid.utilities.ts:65]
       ↳ The filters the URL names, as the API reads them.
      └─> toRange(minimum: number | undefined, maximum: number | undefined): LibraryRange | null [projects/lexico/lexico-web/src/components/library/library-grid/library-grid.utilities.ts:95]
         ↳ A range with at least one bound, or null when the filter is not set.
```

**16. `LibraryAuthorCard`** — depth 4 · orphan-root

```text
🚀 LibraryAuthorCard(properties: Readonly<LibraryAuthorCardProperties>): ReactNode [projects/lexico/lexico-web/src/components/library/library-author-card/library-author-card.tsx:50]
   ↳ One Author in the library: its name, dates, and a bullet-separated preview of its works, which expands into the works'…
  └─> formatYears(start: null | number, end: null | number): string [projects/lexico/lexico-web/src/components/library/library-author-card/library-author-card.utilities.ts:41]
     ↳ A span of years as a card shows it, such as "70 BCE–19 CE".
    └─> map(…)(year: number): string [projects/lexico/lexico-web/src/components/library/library-author-card/library-author-card.utilities.ts:44]
      └─> formatYear(year: number): string [projects/lexico/lexico-web/src/components/library/library-author-card/library-author-card.utilities.ts:62]
         ↳ A year as the era labels it: BCE for negative years.
```

**17. `LibraryGrid`** — depth ≥ 4 · orphan-root

```text
🚀 LibraryGrid(properties: Readonly<LibraryGridProperties>): ReactNode [projects/lexico/lexico-web/src/components/library/library-grid/library-grid.tsx:29]
   ↳ The library's Author cards in a grid, expanded when a search is on.
  └─> sectionsOf(…): LibrarySection[] [projects/lexico/lexico-web/src/components/library/library-grid/library-grid.utilities.ts:44]
     ↳ The authors in runs that share a heading, one section each, or a single headless section when nothing is grouped.
    └─> groupHeading(…): string | null [projects/lexico/lexico-web/src/components/library/library-group/library-group.utilities.ts:23]
       ↳ The heading an author falls under, one value per group joined with a slash, or null when nothing is grouped.
      └─> map(…)(group: LibraryGroupField): string [projects/lexico/lexico-web/src/components/library/library-group/library-group.utilities.ts:29]
```

**18. `handler(…)`** — depth 4 · orphan-root

```text
🚀 handler(…)(…): Promise<{ totalCount: number; pageCount: number; authors: Array<{ workCount: number; author: { id: string; slug: string; name: string; fullName: string | null; era: AuthorEra | null; startYear: number | null; endYear: number | null; }; matches: Array<{ field: string; start: number; end: number; }>; works: Array<{ ch... [projects/lexico/lexico-web/src/components/library/library-grid/library-grid.constants.ts:15]
  └─> fetchLibrary(input: Readonly<GetLibraryInput>): Promise<LibraryPageResult> [projects/lexico/lexico-web/src/components/library/library-grid/library-grid.utilities.ts:25]
     ↳ Asks the API for one page of the library and returns what it answers.
    └─> toFilters(input: Readonly<GetLibraryInput>): LibraryFilters [projects/lexico/lexico-web/src/components/library/library-grid/library-grid.utilities.ts:65]
       ↳ The filters the URL names, as the API reads them.
      └─> toRange(minimum: number | undefined, maximum: number | undefined): LibraryRange | null [projects/lexico/lexico-web/src/components/library/library-grid/library-grid.utilities.ts:95]
         ↳ A range with at least one bound, or null when the filter is not set.
```

**19. `LibrarySort`** — depth 4 · orphan-root

```text
🚀 LibrarySort(properties: Readonly<LibrarySortProperties>): ReactNode [projects/lexico/lexico-web/src/components/library/library-sort/library-sort.tsx:40]
   ↳ The Sort button with its searchable checklist of attributes, joined to a chip for each active sort in the order they…
  └─> map(…)({ direction, field }: LibrarySortEntry, index: number): JSX.Element [projects/lexico/lexico-web/src/components/library/library-sort/library-sort.tsx:80]
    └─> describeSort(sort: LibrarySortField): LibrarySortDescription [projects/lexico/lexico-web/src/components/library/library-sort/library-sort.utilities.ts:19]
       ↳ The icon and wording of a sort's attribute, wording falling back to the field.
      └─> find(…)({ field }: LibrarySortOption): boolean [projects/lexico/lexico-web/src/components/library/library-sort/library-sort.utilities.ts:20]
```

**20. `anonymous`** — depth ≥ 4 · orphan-root

```text
🚀 anonymous(value: string): void [projects/lexico/lexico-web/src/components/library/library-sort/library-sort.tsx:70]
  └─> handleToggle(field: LibrarySortField): void [projects/lexico/lexico-web/src/components/library/library-sort/library-sort.tsx:53]
    └─> toggleSort(…): LibrarySortEntry[] [projects/lexico/lexico-web/src/components/library/library-sort/library-sort.utilities.ts:57]
       ↳ Adds an attribute as the last sort, ascending, or removes it when it is already one.
      └─> some(…)(entry: LibrarySortEntry): boolean [projects/lexico/lexico-web/src/components/library/library-sort/library-sort.utilities.ts:61]
```

**21. `anonymous`** — depth ≥ 4 · orphan-root

```text
🚀 anonymous(offset: 1 | -1): void [projects/lexico/lexico-web/src/components/library/library-sort/library-sort.tsx:92]
  └─> reorderSorts(…): LibrarySortEntry[] [projects/lexico/lexico-web/src/components/library/library-sort/library-sort.utilities.ts:44]
     ↳ The sorts in the order the fields are given, dropping a sort the order leaves out and a field not sorted.
    └─> flatMap(…)(this: undefined, value: string): LibrarySortEntry[] [projects/lexico/lexico-web/src/components/library/library-sort/library-sort.utilities.ts:48]
      └─> find(…)({ field }: LibrarySortEntry): boolean [projects/lexico/lexico-web/src/components/library/library-sort/library-sort.utilities.ts:50]
```

**22. `anonymous`** — depth ≥ 4 · orphan-root

```text
🚀 anonymous(): void [projects/lexico/lexico-web/src/components/library/library-sort/library-sort.tsx:104]
  └─> handleToggle(field: LibrarySortField): void [projects/lexico/lexico-web/src/components/library/library-sort/library-sort.tsx:53]
    └─> toggleSort(…): LibrarySortEntry[] [projects/lexico/lexico-web/src/components/library/library-sort/library-sort.utilities.ts:57]
       ↳ Adds an attribute as the last sort, ascending, or removes it when it is already one.
      └─> some(…)(entry: LibrarySortEntry): boolean [projects/lexico/lexico-web/src/components/library/library-sort/library-sort.utilities.ts:61]
```

**23. `anonymous`** — depth ≥ 4 · orphan-root

```text
🚀 anonymous(): void [projects/lexico/lexico-web/src/components/library/library-sort/library-sort.tsx:107]
  └─> handleFlip(field: LibrarySortField): void [projects/lexico/lexico-web/src/components/library/library-sort/library-sort.tsx:50]
    └─> flipSort(…): LibrarySortEntry[] [projects/lexico/lexico-web/src/components/library/library-sort/library-sort.utilities.ts:26]
       ↳ Reverses the direction of one attribute's sort, leaving the order alone.
      └─> map(…)(entry: LibrarySortEntry): LibrarySortEntry [projects/lexico/lexico-web/src/components/library/library-sort/library-sort.utilities.ts:30]
```

**24. `handleQueryChange`** — depth ≥ 4 · orphan-root

```text
🚀 handleQueryChange(next: FilterQuery): void [projects/lexico/lexico-web/src/components/library/library-toolbar/library-toolbar.tsx:106]
  └─> toFilterParameters(query: FilterQuery): LibraryFilterParameters [projects/lexico/lexico-web/src/components/library/library-toolbar/library-toolbar.utilities.ts:109]
     ↳ Reads the URL's filters from a filter tree, skipping chips still missing their condition or value.
    └─> toStrings(value: unknown): string[] [projects/lexico/lexico-web/src/components/library/library-toolbar/library-toolbar.utilities.ts:200]
       ↳ Picked values as strings, whatever shape the editor handed over.
      └─> filter(…)(item: unknown): item is string [projects/lexico/lexico-web/src/components/library/library-toolbar/library-toolbar.utilities.ts:203]
```

**25. `FormsTable`** — depth ≥ 4 · orphan-root

```text
🚀 FormsTable(properties: Readonly<FormsTableProperties>): ReactNode [projects/lexico/lexico-web/src/components/forms/forms-table/forms-table.tsx:34]
   ↳ A grid of a lexeme's forms: cases or persons down the side, numbers across the top, each cell holding its word.
  └─> map(…)(row: FormsTableAxis, rowIndex: number): JSX.Element [projects/lexico/lexico-web/src/components/forms/forms-table/forms-table.tsx:57]
    └─> map(…)(column: FormsTableAxis, columnIndex: number): JSX.Element [projects/lexico/lexico-web/src/components/forms/forms-table/forms-table.tsx:62]
      └─> map(…)(word: string): JSX.Element [projects/lexico/lexico-web/src/components/forms/forms-table/forms-table.tsx:95]
```

**26. `VerbForms`** — depth 4 · orphan-root

```text
🚀 VerbForms(properties: Readonly<VerbFormsProperties>): ReactNode [projects/lexico/lexico-web/src/components/forms/verb-forms/verb-forms.tsx:35]
   ↳ Verb conjugation: tabs for voice, mood, and tense over a table of words by person and number, plus a tab for non-person…
  └─> narrow(rows: VerbFormRow[], selection: Selection): Conjugation [projects/lexico/lexico-web/src/components/forms/verb-forms/verb-forms.utilities.ts:26]
     ↳ Narrows a conjugation by the chosen voice, mood, and tense, falling back to the first option the rows still offer.
    └─> filter(…)(voice: string): boolean [projects/lexico/lexico-web/src/components/forms/verb-forms/verb-forms.utilities.ts:30]
      └─> some(…)(row: VerbFormRow): boolean [projects/lexico/lexico-web/src/components/forms/verb-forms/verb-forms.utilities.ts:30]
```

**27. `LexemeMatchedForms`** — depth 4 · orphan-root

```text
🚀 LexemeMatchedForms(properties: Readonly<LexemeMatchedFormsProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme/lexeme-matched-forms/lexeme-matched-forms.tsx:27]
   ↳ The searched word as forms of this lexeme in one wrapping row: each matched form in bold, then each of its readings as…
  └─> map(…)({ groups, text }: MatchedForm): JSX.Element [projects/lexico/lexico-web/src/components/lexeme/lexeme-matched-forms/lexeme-matched-forms.tsx:53]
    └─> map(…)(group: string[], position: number): JSX.Element [projects/lexico/lexico-web/src/components/lexeme/lexeme-matched-forms/lexeme-matched-forms.tsx:59]
      └─> map(…)(value: string): JSX.Element [projects/lexico/lexico-web/src/components/lexeme/lexeme-matched-forms/lexeme-matched-forms.tsx:73]
```

**28. `HistoryList`** — depth 4 · orphan-root

```text
🚀 HistoryList(properties: Readonly<HistoryListProperties>): ReactNode [projects/lexico/lexico-web/src/components/history/history-list/history-list.tsx:36]
   ↳ Lists history entries, newest first, each labelled with where it came from.
  └─> map(…)(…): JSX.Element [projects/lexico/lexico-web/src/components/history/history-list/history-list.tsx:68]
    └─> entryKey(entry: HistoryEntry): string [projects/lexico/lexico-web/src/components/history/history-list/history-list.utilities.ts:22]
       ↳ A key that is unique among history entries.
      └─> isLookupEntry(entry: HistoryEntry): entry is LookupEntry [projects/lexico/lexico-web/src/hooks/use-lookup-history/use-lookup-history.utilities.ts:22]
         ↳ Whether a history entry is a word lookup, narrowing its type.
```

**29. `handler(…)`** — depth 4 · orphan-root

```text
🚀 handler(…)(…): Promise<{ id: string; slug: string; title: string; type: string; collection: TextCollection | null; edition: string | null; editors: string | null; ... 14 more ...; lines: { edges: Array<{ node: { id: string; index: number; label: string; tokens: { edges: Array<{ node: { id: string; index: number; data: string; isPu... [projects/lexico/lexico-web/src/components/reader/reader-lines/reader-lines.constants.ts:15]
  └─> findText(input: Readonly<GetTextInput>): Promise<null | ReaderText> [projects/lexico/lexico-web/src/components/reader/reader-lines/reader-lines.utilities.ts:40]
     ↳ Finds a text and a page of its lines.
    └─> reaches(lines: LineConnection, line: number): boolean [projects/lexico/lexico-web/src/components/reader/reader-lines/reader-lines.utilities.ts:101]
       ↳ Whether the loaded lines reach the given line index.
      └─> some(…)(…): boolean [projects/lexico/lexico-web/src/components/reader/reader-lines/reader-lines.utilities.ts:102]
```

**30. `ReaderLines`** — depth ≥ 4 · orphan-root

```text
🚀 ReaderLines(properties: Readonly<ReaderLinesProperties>): ReactNode [projects/lexico/lexico-web/src/components/reader/reader-lines/reader-lines.tsx:40]
   ↳ The lines of one text, loading the next page when the reader reaches the end of those shown, and scrolling to the…
  └─> useCallback(…)(): Promise<void> [projects/lexico/lexico-web/src/components/reader/reader-lines/reader-lines.tsx:63]
    └─> setLines(…)(…): { edges: Array<{ node: { id: string; index: number; label: string; tokens: { edges: Array<{ node: { id: string; index: number; data: string; isPunctuation: boolean; }; }>; }; }; }>; pageInfo: { endCursor: string | null; hasNextPage: boolean; }; } [projects/lexico/lexico-web/src/components/reader/reader-lines/reader-lines.tsx:77]
      └─> mergeLines(loaded: LineConnection, next: LineConnection): LineConnection [projects/lexico/lexico-web/src/components/reader/reader-lines/reader-lines.utilities.ts:76]
         ↳ Appends a later page of lines to the lines loaded so far.
```

**31. `HistoryCard`** — depth 3 · orphan-root

```text
🚀 HistoryCard(properties: Readonly<HistoryCardProperties>): ReactNode [projects/lexico/lexico-web/src/components/history/history-card/history-card.tsx:42]
   ↳ One interaction from the reader's history as a card: a word looked up, a search made, or a text opened.
  └─> entryTitle(entry: HistoryEntry): string [projects/lexico/lexico-web/src/components/history/history-list/history-list.utilities.ts:47]
     ↳ The bold line an entry shows: the word looked up, the search query, or the title of the text opened.
    └─> isLookupEntry(entry: HistoryEntry): entry is LookupEntry [projects/lexico/lexico-web/src/hooks/use-lookup-history/use-lookup-history.utilities.ts:22]
       ↳ Whether a history entry is a word lookup, narrowing its type.
```

**32. `LibraryHighlight`** — depth 3 · orphan-root

```text
🚀 LibraryHighlight(properties: Readonly<LibraryHighlightProperties>): ReactNode [projects/lexico/lexico-web/src/components/library/library-highlight/library-highlight.tsx:27]
   ↳ A field's value with the parts the API matched in bold.
  └─> highlightSegments(…): HighlightSegment[] [projects/lexico/lexico-web/src/components/library/library-highlight/library-highlight.utilities.ts:12]
     ↳ Splits a value at the match ranges the API reported for one field.
    └─> from(…)(): boolean [projects/lexico/lexico-web/src/components/library/library-highlight/library-highlight.utilities.ts:17]
```

**33. `handler(…)`** — depth 3 · orphan-root

```text
🚀 handler(…)(…): Promise<{ totalCount: number; pageCount: number; texts: Array<{ childCount: number; matches: Array<{ field: string; start: number; end: number; }>; text: { id: string; slug: string; title: string; type: string; collection: TextCollection | null; edition: string | null; editors: string | null; findSpot: string | null... [projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-tree.constants.ts:21]
  └─> fetchLibraryChildren(input: Readonly<GetLibraryChildrenInput>): Promise<LibraryTextsPage> [projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-tree.utilities.ts:28]
     ↳ Asks the API for one page of the Texts under a Text.
    └─> queryApi(…): Promise<TResult> [projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:53]
       ↳ Runs one GraphQL query against the lexico API and returns its data.
```

**34. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(): void [projects/lexico/lexico-web/src/components/library/library-author-card/library-author-texts.tsx:95]
  └─> handleMore(): Promise<void> [projects/lexico/lexico-web/src/components/library/library-author-card/library-author-texts.tsx:52]
    └─> setMore(…)(…): { childCount: number; matches: Array<{ field: string; start: number; end: number; }>; text: { id: string; slug: string; title: string; type: string; collection: TextCollection | null; edition: string | null; editors: string | null; findSpot: string | null; inscriptionType: string | null; material: string | null; pro... [projects/lexico/lexico-web/src/components/library/library-author-card/library-author-texts.tsx:60]
```

**35. `LibraryPagination`** — depth 3 · orphan-root

```text
🚀 LibraryPagination(properties: Readonly<LibraryPaginationProperties>): ReactNode [projects/lexico/lexico-web/src/components/library/library-pagination/library-pagination.tsx:24]
   ↳ Numbered pages of the library, with previous and next.
  └─> pageNumbers(page: number, pageCount: number): ("gap" | number)[] [projects/lexico/lexico-web/src/components/library/library-pagination/library-pagination.utilities.ts:18]
     ↳ The page numbers to offer: the first, the last, and the pages around the current one, with a gap wherever pages are…
    └─> filter(…)(candidate: number): boolean [projects/lexico/lexico-web/src/components/library/library-pagination/library-pagination.utilities.ts:26]
```

**36. `LibraryOptionMenu`** — depth 3 · orphan-root

```text
🚀 LibraryOptionMenu(properties: Readonly<LibraryOptionMenuProperties>): ReactNode [projects/lexico/lexico-web/src/components/library/library-toolbar/library-option-menu.tsx:46]
   ↳ A button that opens a searchable checklist of options, first in a button group with the chips it is given joined after…
  └─> toCascaderItems(options: readonly LibraryOption[]): CascaderNode[] (cycle) [projects/lexico/lexico-web/src/components/library/library-toolbar/library-toolbar.utilities.ts:93]
     ↳ The options as the cascader's nodes, an option's icon drawn as its node's.
    └─> map(…)(…): { children?: CascaderNode<unknown>[]; icon: FunctionComponentElement<Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>>; label: string; value: string; } (cycle) [projects/lexico/lexico-web/src/components/library/library-toolbar/library-toolbar.utilities.ts:96]
```

**37. `LibraryGroup`** — depth 3 · orphan-root

```text
🚀 LibraryGroup(properties: Readonly<LibraryGroupProperties>): ReactNode [projects/lexico/lexico-web/src/components/library/library-group/library-group.tsx:37]
   ↳ The Group button with its searchable checklist of attributes, joined to a chip for each active level in order.
  └─> map(…)(field: LibraryGroupField, index: number): JSX.Element [projects/lexico/lexico-web/src/components/library/library-group/library-group.tsx:71]
    └─> describeGroup(field: LibraryGroupField): string [projects/lexico/lexico-web/src/components/library/library-group/library-group.utilities.ts:15]
       ↳ The wording of a group attribute, falling back to the field.
```

**38. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(value: string): void [projects/lexico/lexico-web/src/components/library/library-group/library-group.tsx:61]
  └─> toggleGroup(…): LibraryGroupField[] [projects/lexico/lexico-web/src/components/library/library-group/library-group.utilities.ts:45]
     ↳ Adds an attribute as the innermost group, or removes it when it is one already.
    └─> filter(…)(_: LibraryGroupField, index: number): boolean [projects/lexico/lexico-web/src/components/library/library-group/library-group.utilities.ts:50]
```

**39. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(offset: 1 | -1): void [projects/lexico/lexico-web/src/components/library/library-group/library-group.tsx:81]
  └─> reorderGroups(…): LibraryGroupField[] [projects/lexico/lexico-web/src/components/library/library-group/library-group.utilities.ts:33]
     ↳ The levels in the order the attributes are given, dropping any not grouped.
    └─> flatMap(…)(this: undefined, value: string): LibraryGroupField[] [projects/lexico/lexico-web/src/components/library/library-group/library-group.utilities.ts:37]
```

**40. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(): void [projects/lexico/lexico-web/src/components/library/library-group/library-group.tsx:86]
  └─> toggleGroup(…): LibraryGroupField[] [projects/lexico/lexico-web/src/components/library/library-group/library-group.utilities.ts:45]
     ↳ Adds an attribute as the innermost group, or removes it when it is one already.
    └─> filter(…)(_: LibraryGroupField, index: number): boolean [projects/lexico/lexico-web/src/components/library/library-group/library-group.utilities.ts:50]
```

**41. `LibraryPaging`** — depth 3 · orphan-root

```text
🚀 LibraryPaging(properties: Readonly<LibraryPagingProperties>): ReactNode [projects/lexico/lexico-web/src/components/library/library-paging/library-paging.tsx:45]
   ↳ The Page button and its menu of authors per page and the page to show, joined to previous and next buttons around the…
  └─> listPages(pageCount: number): number[] [projects/lexico/lexico-web/src/components/library/library-paging/library-paging.utilities.ts:27]
     ↳ The page numbers a library of this many pages offers, at least the first.
    └─> from(…)(_: unknown, index: number): number [projects/lexico/lexico-web/src/components/library/library-paging/library-paging.utilities.ts:30]
```

**42. `LibrarySearch`** — depth ≥ 3 · orphan-root

```text
🚀 LibrarySearch(properties: Readonly<LibrarySearchProperties>): ReactNode [projects/lexico/lexico-web/src/components/library/library-search/library-search.tsx:33]
   ↳ The library's search box.
  └─> useMemo(…)(): { cancel: () => void; } & ((argument: string) => void) [projects/lexico/lexico-web/src/components/library/library-search/library-search.tsx:54]
    └─> debounce(…)(value: string): void [projects/lexico/lexico-web/src/components/library/library-search/library-search.tsx:55]
```

**43. `handler(…)`** — depth 3 · orphan-root

```text
🚀 handler(…)(): Promise<LibraryFacetsResult> [projects/lexico/lexico-web/src/components/library/library-toolbar/library-toolbar-api.constants.ts:14]
  └─> fetchLibraryFacets(): Promise<LibraryFacetsResult> [projects/lexico/lexico-web/src/components/library/library-toolbar/library-toolbar-api.utilities.ts:11]
     ↳ Asks the API for the values each facet filter can pick from.
    └─> queryApi(…): Promise<TResult> [projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:53]
       ↳ Runs one GraphQL query against the lexico API and returns its data.
```

**44. `SearchBar`** — depth 3 · orphan-root

```text
🚀 SearchBar(properties: Readonly<SearchBarProperties>): ReactNode [projects/lexico/lexico-web/src/components/search/search-bar/search-bar.tsx:35]
   ↳ The search field. It searches as you type, once typing pauses, and at once when the form is submitted.
  └─> useMemo(…)(): { cancel: () => void; } & ((argument: string) => void) [projects/lexico/lexico-web/src/components/search/search-bar/search-bar.tsx:50]
    └─> debounce(…): { cancel: () => void; } & ((argument: TArgument) => void) [projects/lexico/lexico-web/src/components/search/search-bar/search-bar.utilities.ts:8]
       ↳ Wraps a function so it runs once calls stop for the given delay, with a way to cancel the pending call.
```

**45. `AdjectiveForms`** — depth 3 · orphan-root

```text
🚀 AdjectiveForms(properties: Readonly<AdjectiveFormsProperties>): ReactNode [projects/lexico/lexico-web/src/components/forms/adjective-forms/adjective-forms.tsx:41]
   ↳ An adjective's declension: a table of its words by case and number for each gender, switched with tabs.
  └─> filter(…)(gender: string): boolean [projects/lexico/lexico-web/src/components/forms/adjective-forms/adjective-forms.tsx:50]
    └─> some(…)(row: AdjectiveFormRow): boolean [projects/lexico/lexico-web/src/components/forms/adjective-forms/adjective-forms.tsx:51]
```

**46. `NounForms`** — depth 3 · orphan-root

```text
🚀 NounForms(properties: Readonly<NounFormsProperties>): ReactNode [projects/lexico/lexico-web/src/components/forms/noun-forms/noun-forms.tsx:27]
   ↳ A noun's declension: its words by case and number. Cases the noun has no form for are left out.
  └─> filter(…)(case_: string): boolean [projects/lexico/lexico-web/src/components/forms/noun-forms/noun-forms.tsx:35]
    └─> some(…)(row: NounFormRow): boolean [projects/lexico/lexico-web/src/components/forms/noun-forms/noun-forms.tsx:35]
```

**47. `handleToggle`** — depth ≥ 3 · orphan-root

```text
🚀 handleToggle(): void [projects/lexico/lexico-web/src/components/lexeme/lexeme-forms/lexeme-forms.tsx:64]
   ↳ Opens or closes the table, loading the forms on the way open.
  └─> load(): void [projects/lexico/lexico-web/src/components/lexeme/lexeme-forms/lexeme-forms.tsx:46]
     ↳ Asks for the forms, unless they are already loaded or on their way.
    └─> catch(…)(): void [projects/lexico/lexico-web/src/components/lexeme/lexeme-forms/lexeme-forms.tsx:56]
```

**48. `LexemeHeader`** — depth 3 · orphan-root

```text
🚀 LexemeHeader(properties: Readonly<LexemeHeaderProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme/lexeme-header/lexeme-header.tsx:26]
   ↳ A lexeme card's top: its principal parts, or lemma when none were ingested, over its part of speech and inflection.
  └─> describeInflection(…): string[] [projects/lexico/lexico-web/src/components/lexeme/lexeme-header/lexeme-header.utilities.ts:37]
     ↳ What an inflection says about a lexeme, as the fields its part of speech fills, with the empty ones left out.
    └─> findDescriber(…): (inflection: LexemeInflection) => (null | string | undefined)[] [projects/lexico/lexico-web/src/components/lexeme/lexeme-header/lexeme-header.utilities.ts:102]
       ↳ How to describe the inflection of a part of speech, or its plain details when it has no inflection of its own.
```

**49. `SearchResults`** — depth ≥ 3 · orphan-root

```text
🚀 SearchResults(properties: Readonly<SearchResultsProperties>): ReactNode [projects/lexico/lexico-web/src/components/search/search-results/search-results.tsx:29]
   ↳ The lexemes a query matched, in a masonry of cards. Best matches are dealt round-robin, so top results sit side by side.
  └─> from(…)(_: unknown, column: number): LexemeResult[] [projects/lexico/lexico-web/src/components/search/search-results/search-results.tsx:43]
    └─> filter(…)(_result: LexemeResult, index: number): boolean [projects/lexico/lexico-web/src/components/search/search-results/search-results.tsx:44]
```

**50. `ReaderHint`** — depth ≥ 3 · orphan-root

```text
🚀 ReaderHint(properties: Readonly<ReaderHintProperties>): ReactNode [projects/lexico/lexico-web/src/components/reader/reader-hint/reader-hint.tsx:29]
   ↳ A one-time note that the words of a text are clickable, remembered per browser once dismissed.
  └─> useCallback(…)(): void [projects/lexico/lexico-web/src/components/reader/reader-hint/reader-hint.tsx:40]
    └─> markHintSeen(): void [projects/lexico/lexico-web/src/components/reader/reader-hint/reader-hint.utilities.ts:21]
       ↳ Remembers in this browser that the hint was dismissed, if storage allows.
```

**51. `HistoryLexeme`** — depth ≥ 3 · orphan-root

```text
🚀 HistoryLexeme(properties: Readonly<HistoryLexemeProperties>): ReactNode [projects/lexico/lexico-web/src/components/history/history-lexeme/history-lexeme.tsx:31]
   ↳ The full dictionary card of the lexeme a history entry recorded, exactly as the search page shows it, loaded when the…
  └─> useEffect(…)(): () => void [projects/lexico/lexico-web/src/components/history/history-lexeme/history-lexeme.tsx:50]
    └─> then(…)(found: LexemeResult | null): void [projects/lexico/lexico-web/src/components/history/history-lexeme/history-lexeme.tsx:62]
```

**52. `ReaderHistory`** — depth 3 · orphan-root

```text
🚀 ReaderHistory(properties: Readonly<ReaderHistoryProperties>): ReactNode [projects/lexico/lexico-web/src/components/reader/reader-history/reader-history.tsx:49]
   ↳ The history sidebar: a scrolling card on the right edge that opens by pushing the page aside, with no overlay.
  └─> filter(…)(…): boolean [projects/lexico/lexico-web/src/components/reader/reader-history/reader-history.tsx:66]
    └─> isTextEntry(entry: HistoryEntry): entry is TextEntry [projects/lexico/lexico-web/src/hooks/use-lookup-history/use-lookup-history.utilities.ts:29]
       ↳ Whether a history entry is the opening of a text, narrowing its type.
```

**53. `handler(…)`** — depth 3 · orphan-root

```text
🚀 handler(…)(…): Promise<{ definition: string | null; description: string; lemma: string; lexemeId: string; partOfSpeech: string; translations: Array<string>; }[]> [projects/lexico/lexico-web/src/components/reader/word-card/word-card.constants.ts:13]
  └─> findWordCandidates(tokenId: string): Promise<WordCandidate[]> [projects/lexico/lexico-web/src/components/reader/word-card/word-card.utilities.ts:56]
     ↳ Lists the readings a token's word can take, following the token's stored link to its word.
    └─> queryApi(…): Promise<TResult> [projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:53]
       ↳ Runs one GraphQL query against the lexico API and returns its data.
```

**54. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(): void [projects/lexico/lexico-web/src/components/reader/word-card/word-card.tsx:135]
  └─> summarizeLookup(…): WordCardLookup [projects/lexico/lexico-web/src/components/reader/word-card/word-card.utilities.ts:101]
     ↳ What the card shows for a finished lookup, as the history keeps it: the reading in view, or a note when there is none…
    └─> chooseCandidate(…): { definition: string | null; description: string; lemma: string; lexemeId: string; partOfSpeech: string; translations: Array<string>; } | undefined [projects/lexico/lexico-web/src/components/reader/word-card/word-card.utilities.ts:19]
       ↳ The reading the card shows: the only one when there is one, otherwise the one the reader chose.
```

**55. `LibraryPage`** — depth 2 · declared

```text
🚀 LibraryPage(): ReactNode [projects/lexico/lexico-web/src/routes/library.tsx:67]
   ↳ The library page: a toolbar of search, filters, and sort over a grid of authors, with numbered pages beneath.
  └─> some(…)(…): boolean [projects/lexico/lexico-web/src/routes/library.tsx:82]
```

**56. `TextsSlugPage`** — depth ≥ 2 · declared

```text
🚀 TextsSlugPage(): ReactNode [projects/lexico/lexico-web/src/routes/texts.$slug.tsx:227]
   ↳ The reader page on a neutral surface, which collapses the application sidebar while it is open and starts over whenever…
  └─> useEffect(…)(): void [projects/lexico/lexico-web/src/routes/texts.$slug.tsx:235]
```

**57. `ApplicationSidebar`** — depth 2 · orphan-root

```text
🚀 ApplicationSidebar(properties: Readonly<ApplicationSidebarProperties>): ReactNode [projects/lexico/lexico-web/src/components/layout/application-sidebar/application-sidebar.tsx:36]
   ↳ Collapsible rail with the brand in its header, labelled navigation, and a collapse toggle in its footer.
  └─> map(…)(item: NavigationItem): JSX.Element [projects/lexico/lexico-web/src/components/layout/application-sidebar/application-sidebar.tsx:93]
```

**58. `LibraryNumberGrid`** — depth 2 · orphan-root

```text
🚀 LibraryNumberGrid(properties: Readonly<LibraryNumberGridProperties>): ReactNode [projects/lexico/lexico-web/src/components/library/library-text-tree/components/library-number-range/library-number-grid.tsx:24]
   ↳ Numbered Texts as a wrapping grid of small round buttons, each linking to its Text in the Reader.
  └─> map(…)({ label, row }: LibraryNumbered): JSX.Element [projects/lexico/lexico-web/src/components/library/library-text-tree/components/library-number-range/library-number-grid.tsx:46]
```

**59. `LibraryNumberRange`** — depth 2 · orphan-root

```text
🚀 LibraryNumberRange(properties: Readonly<LibraryNumberRangeProperties>): ReactNode [projects/lexico/lexico-web/src/components/library/library-text-tree/components/library-number-range/library-number-range.tsx:32]
   ↳ One range of a long numbered run, such as "Carmina 21–40", that opens into its round buttons.
  └─> some(…)({ row }: LibraryNumbered): boolean [projects/lexico/lexico-web/src/components/library/library-text-tree/components/library-number-range/library-number-range.tsx:40]
```

**60. `leavesOf`** — depth 2 · orphan-root

```text
🚀 leavesOf(fields: readonly LibrarySortField[]): LibraryOption[] [projects/lexico/lexico-web/src/components/library/library-sort/library-sort.constants.ts:128]
   ↳ The leaves of one category, in the order given.
  └─> flatMap(…)(this: undefined, field: LibrarySortField): never[] | LibraryOption [projects/lexico/lexico-web/src/components/library/library-sort/library-sort.constants.ts:129]
```

**61. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(…): "Archaic" | "Classical" | "Imperial" | "Late" | "Medieval" | "Neo-Latin" | "No era" [projects/lexico/lexico-web/src/components/library/library-group/library-group.constants.ts:47]
  └─> find(…)(…): boolean [projects/lexico/lexico-web/src/components/library/library-group/library-group.constants.ts:48]
```

**62. `handleOpenChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleOpenChange(open: boolean): void [projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-node.tsx:61]
  └─> setHasOpened(…)(opened: boolean): boolean [projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-node.tsx:63]
```

**63. `handleCardClick`** — depth ≥ 2 · orphan-root

```text
🚀 handleCardClick(event: MouseEvent<HTMLElement>): void [projects/lexico/lexico-web/src/components/library/library-author-card/library-author-card.tsx:70]
  └─> setExpanded(…)(open: boolean): boolean [projects/lexico/lexico-web/src/components/library/library-author-card/library-author-card.tsx:78]
```

**64. `LibraryPastEnd`** — depth 2 · orphan-root

```text
🚀 LibraryPastEnd(properties: Readonly<LibraryPastEndProperties>): ReactNode [projects/lexico/lexico-web/src/components/library/library-past-end/library-past-end.tsx:25]
   ↳ What the library shows when the page asked for lies beyond the last: how many pages exist, and a button to the last one.
  └─> pastEndMessage(page: number, pageCount: number): string [projects/lexico/lexico-web/src/components/library/library-pagination/library-pagination.utilities.ts:41]
     ↳ Tells a reader the page they asked for does not exist, and how many do.
```

**65. `debounced`** — depth ≥ 2 · orphan-root

```text
🚀 debounced(argument: TArgument): void [projects/lexico/lexico-web/src/components/search/search-bar/search-bar.utilities.ts:13]
  └─> setTimeout(…)(): void [projects/lexico/lexico-web/src/components/search/search-bar/search-bar.utilities.ts:15]
```

**66. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(): void [projects/lexico/lexico-web/src/routes/library.tsx:160]
  └─> handleFilters(next: LibraryFilterParameters): void [projects/lexico/lexico-web/src/routes/library.tsx:99]
```

**67. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(): void [projects/lexico/lexico-web/src/routes/library.tsx:167]
  └─> handlePage(nextPage: number): void [projects/lexico/lexico-web/src/routes/library.tsx:125]
```

**68. `InflectionTag`** — depth 2 · orphan-root

```text
🚀 InflectionTag(properties: Readonly<InflectionTagProperties>): ReactNode [projects/lexico/lexico-web/src/components/forms/inflection-tag/inflection-tag.tsx:25]
   ↳ A grammatical value as a small pill, colored by its category and carrying its full name for hover; solid and bold when…
  └─> describeTag(value: string, selected?: boolean): TagDescription [projects/lexico/lexico-web/src/components/forms/inflection-tag/inflection-tag.utilities.ts:16]
     ↳ Describes a grammatical value such as "nominative": its short label, spoken name, and its category's badge color, solid…
```

**69. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(case_: string, number: string): string[] [projects/lexico/lexico-web/src/components/forms/adjective-forms/adjective-forms.tsx:109]
  └─> map(…)(row: AdjectiveFormRow): string [projects/lexico/lexico-web/src/components/forms/adjective-forms/adjective-forms.tsx:112]
```

**70. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(case_: string, number: string): string[] [projects/lexico/lexico-web/src/components/forms/noun-forms/noun-forms.tsx:58]
  └─> map(…)(row: NounFormRow): string [projects/lexico/lexico-web/src/components/forms/noun-forms/noun-forms.tsx:61]
```

**71. `AxisTabs`** — depth 2 · orphan-root

```text
🚀 AxisTabs(properties: Readonly<AxisTabsProperties>): ReactNode [projects/lexico/lexico-web/src/components/forms/verb-forms/axis-tabs.tsx:26]
   ↳ One row of tabs for a conjugation axis, such as moods, each tab a colored pill and carrying its full name for hover.
  └─> map(…)(option: string): JSX.Element [projects/lexico/lexico-web/src/components/forms/verb-forms/axis-tabs.tsx:58]
```

**72. `lookup`** — depth ≥ 2 · orphan-root

```text
🚀 lookup(row: string, column: string): string[] [projects/lexico/lexico-web/src/components/forms/verb-forms/verb-forms.utilities.ts:115]
  └─> map(…)(form: VerbFormRow): string [projects/lexico/lexico-web/src/components/forms/verb-forms/verb-forms.utilities.ts:122]
```

**73. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(person: string, number: string): string[] [projects/lexico/lexico-web/src/components/forms/verb-forms/verb-forms.tsx:105]
  └─> map(…)(row: VerbFormRow): string [projects/lexico/lexico-web/src/components/forms/verb-forms/verb-forms.tsx:110]
```

**74. `FormsOfKind`** — depth 2 · orphan-root

```text
🚀 FormsOfKind(properties: Readonly<FormsOfKindProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme/lexeme-forms/forms-of-kind.tsx:25]
   ↳ The table for the kind of forms a lexeme turned out to have, or a note that it has none.
  └─> filter(…)(row: LexemeFormRow): boolean [projects/lexico/lexico-web/src/components/lexeme/lexeme-forms/forms-of-kind.tsx:33]
```

**75. `LexemeMatch`** — depth 2 · orphan-root

```text
🚀 LexemeMatch(properties: Readonly<LexemeMatchProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme/lexeme-match/lexeme-match.tsx:30]
   ↳ Two icons showing how a search matched: via Latin or English, and whether exact, a prefix, or partial.
  └─> describeExtent(match: LexemeMatchInfo): string [projects/lexico/lexico-web/src/components/lexeme/lexeme-match/lexeme-match.utilities.ts:13]
     ↳ Says how far a match is from the query: its edit distance when fuzzy, or the letters a lemma has beyond it.
```

**76. `LexemePronunciations`** — depth 2 · orphan-root

```text
🚀 LexemePronunciations(properties: Readonly<LexemePronunciationsProperties>): ReactNode [projects/lexico/lexico-web/src/components/lexeme/lexeme-pronunciations/lexeme-pronunciations.tsx:25]
   ↳ How a lexeme is pronounced in each variant of Latin that has a transcription, such as classical and ecclesiastical,…
  └─> map(…)({ phonetic, variant }: LexemePronunciation): JSX.Element [projects/lexico/lexico-web/src/components/lexeme/lexeme-pronunciations/lexeme-pronunciations.tsx:58]
```

**77. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/lexico/lexico-web/src/components/reader/font-size-control/font-size-control.tsx:69]
  └─> stepFontSize(size: FontSize, step: -1 | 1): FontSize [projects/lexico/lexico-web/src/components/reader/font-size-control/font-size-control.utilities.ts:25]
     ↳ The size one step up or down, staying at the end of the range.
```

**78. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/lexico/lexico-web/src/components/reader/font-size-control/font-size-control.tsx:78]
  └─> stepFontSize(size: FontSize, step: -1 | 1): FontSize [projects/lexico/lexico-web/src/components/reader/font-size-control/font-size-control.utilities.ts:25]
     ↳ The size one step up or down, staying at the end of the range.
```

**79. `ReaderLine`** — depth 2 · orphan-root

```text
🚀 ReaderLine(properties: Readonly<ReaderLineProperties>): ReactNode [projects/lexico/lexico-web/src/components/reader/reader-line/reader-line.tsx:31]
   ↳ One line of a text: its label, then each word as a button that opens its word card and each punctuation mark as plain…
  └─> map(…)(…): { id: string; index: number; data: string; isPunctuation: boolean; } [projects/lexico/lexico-web/src/components/reader/reader-line/reader-line.tsx:45]
```

**80. `loader`** — depth 2 · orphan-root

```text
🚀 loader(…): Promise<{ id: string; slug: string; title: string; type: string; collection: TextCollection | null; edition: string | null; editors: string | null; ... 14 more ...; lines: { edges: Array<{ node: { id: string; index: number; label: string; tokens: { edges: Array<{ node: { id: string; index: number; data: string; isPu... [projects/lexico/lexico-web/src/routes/texts.$slug.tsx:77]
  └─> failNotFound(): never [projects/lexico/lexico-web/src/components/reader/reader-lines/reader-lines.utilities.ts:29]
     ↳ Makes the router answer not found, for a loader that has no text to show.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `Reader` | 9 | `useLookupHistory`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useEffect(…)`, `useEffect(…)` | `projects/lexico/lexico-web/src/routes/texts.$slug.tsx:96` |
| `narrow` | 8 | `filter(…)`, `filter(…)`, `pick`, `filter(…)`, `filter(…)`, `filter(…)`, `filter(…)`, `filter(…)` | `projects/lexico/lexico-web/src/components/forms/verb-forms/verb-forms.utilities.ts:26` |
| `WordCard` | 8 | `describeStatus`, `chooseCandidate`, `useCallback(…)`, `useEffect(…)`, `highlightProperties`, `map(…)`, `listReadings`, `map(…)` | `projects/lexico/lexico-web/src/components/reader/word-card/word-card.tsx:54` |

<details>
<summary>213 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `toLexemeResult` | 7 | `toLexemeForms`, `toLexemeInflection`, `describeMatch`, `matchForms`, `flatMap(…)`, `toPronunciations`, `map(…)` | `projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:148` |
| `LibraryToolbar` | 7 | `useState(…)`, `isSameFilters`, `toFilterParameters`, `toFilterQuery`, `map(…)`, `createLibraryFilterFields`, `map(…)` | `projects/lexico/lexico-web/src/components/library/library-toolbar/library-toolbar.tsx:66` |
| `useLookupHistory` | 6 | `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useCallback(…)`, `useEffect(…)` | `projects/lexico/lexico-web/src/hooks/use-lookup-history/use-lookup-history.ts:29` |
| `AdjectiveForms` | 6 | `filter(…)`, `filter(…)`, `filter(…)`, `map(…)`, `map(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/forms/adjective-forms/adjective-forms.tsx:41` |
| `SearchPage` | 5 | `useLookupHistory`, `useMemo(…)`, `useCallback(…)`, `useCallback(…)`, `useEffect(…)` | `projects/lexico/lexico-web/src/routes/search.tsx:86` |
| `map(…)` | 5 | `entryKey`, `entryTitle`, `entryDetail`, `isLookupEntry`, `entryOrigin` | `projects/lexico/lexico-web/src/components/history/history-list/history-list.tsx:68` |
| `HistoryCard` | 4 | `entryTitle`, `entryDetail`, `formatRecordedAt`, `cardSummary` | `projects/lexico/lexico-web/src/components/history/history-card/history-card.tsx:42` |
| `matchForms` | 4 | `flatMap(…)`, `normalize`, `flatMap(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/lexeme/lexeme-matched-forms/lexeme-matched-forms.utilities.ts:42` |
| `searchDictionary` | 4 | `searchLatin`, `searchEnglish`, `filter(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:80` |
| `LibraryPaging` | 4 | `listPages`, `map(…)`, `map(…)`, `formatRange` | `projects/lexico/lexico-web/src/components/library/library-paging/library-paging.tsx:45` |
| `LibraryPage` | 4 | `some(…)`, `isPastEnd`, `useCallback(…)`, `useCallback(…)` | `projects/lexico/lexico-web/src/routes/library.tsx:67` |
| `ReaderLines` | 4 | `useCallback(…)`, `useEffect(…)`, `useEffect(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/reader/reader-lines/reader-lines.tsx:40` |
| `HistoryPage` | 3 | `useLookupHistory`, `useCallback(…)`, `map(…)` | `projects/lexico/lexico-web/src/routes/history.tsx:39` |
| `Masonry` | 3 | `from(…)`, `useEffect(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/layout/masonry/masonry.tsx:25` |
| `attributeLine` | 3 | `joinFields`, `map(…)`, `filter(…)` | `projects/lexico/lexico-web/src/components/library/library-author-card/library-author-card.utilities.ts:19` |
| `fetchLibrary` | 3 | `queryApi`, `toFilters`, `toSort` | `projects/lexico/lexico-web/src/components/library/library-grid/library-grid.utilities.ts:25` |
| `fetchLibraryWorks` | 3 | `queryApi`, `toFilters`, `toSort` | `projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-tree.utilities.ts:41` |
| `splitLevel` | 3 | `numberedOf`, `sort(…)`, `rangeLabel` | `projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-tree.utilities.ts:102` |
| `LibraryTextTree` | 3 | `splitLevel`, `map(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-tree.tsx:32` |
| `LibraryAuthorCard` | 3 | `previewOf`, `formatYears`, `filter(…)` | `projects/lexico/lexico-web/src/components/library/library-author-card/library-author-card.tsx:50` |
| `pageNumbers` | 3 | `filter(…)`, `from(…)`, `flatMap(…)` | `projects/lexico/lexico-web/src/components/library/library-pagination/library-pagination.utilities.ts:18` |
| `createLibraryFilterFields` | 3 | `map(…)`, `list`, `map(…)` | `projects/lexico/lexico-web/src/components/library/library-toolbar/library-toolbar.utilities.ts:43` |
| `anonymous` | 3 | `reorderSorts`, `moveValue`, `map(…)` | `projects/lexico/lexico-web/src/components/library/library-sort/library-sort.tsx:92` |
| `NounForms` | 3 | `filter(…)`, `map(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/forms/noun-forms/noun-forms.tsx:27` |
| `nonFiniteSections` | 3 | `filter(…)`, `tabulate`, `ofKind` | `projects/lexico/lexico-web/src/components/forms/verb-forms/verb-forms.utilities.ts:62` |
| `tabulate` | 3 | `axis`, `map(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/forms/verb-forms/verb-forms.utilities.ts:100` |
| `SearchResults` | 3 | `from(…)`, `useEffect(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/search/search-results/search-results.tsx:29` |
| `findHistoryLexeme` | 3 | `searchDictionary`, `queryApi`, `toLexemeResult` | `projects/lexico/lexico-web/src/components/history/history-lexeme/history-lexeme.utilities.ts:22` |
| `useCallback(…)` | 3 | `summarizeLookup`, `then(…)`, `then(…)` | `projects/lexico/lexico-web/src/components/reader/word-card/word-card.tsx:71` |
| `findText` | 3 | `queryApi`, `reaches`, `mergeLines` | `projects/lexico/lexico-web/src/components/reader/reader-lines/reader-lines.utilities.ts:40` |
| `recordLookup` | 2 | `capped`, `filter(…)` | `projects/lexico/lexico-web/src/hooks/use-lookup-history/use-lookup-history.utilities.ts:62` |
| `recordSearch` | 2 | `capped`, `filter(…)` | `projects/lexico/lexico-web/src/hooks/use-lookup-history/use-lookup-history.utilities.ts:78` |
| `recordText` | 2 | `isTextEntry`, `capped` | `projects/lexico/lexico-web/src/hooks/use-lookup-history/use-lookup-history.utilities.ts:99` |
| `entryKey` | 2 | `isLookupEntry`, `isTextEntry` | `projects/lexico/lexico-web/src/components/history/history-list/history-list.utilities.ts:22` |
| `entryOrigin` | 2 | `isLookupEntry`, `isTextEntry` | `projects/lexico/lexico-web/src/components/history/history-list/history-list.utilities.ts:35` |
| `entryTitle` | 2 | `isLookupEntry`, `isTextEntry` | `projects/lexico/lexico-web/src/components/history/history-list/history-list.utilities.ts:47` |
| `useCallback(…)` | 2 | `isTextEntry`, `isLookupEntry` | `projects/lexico/lexico-web/src/routes/history.tsx:48` |
| `LibraryHighlight` | 2 | `highlightSegments`, `map(…)` | `projects/lexico/lexico-web/src/components/library/library-highlight/library-highlight.tsx:27` |
| `formatYears` | 2 | `map(…)`, `filter(…)` | `projects/lexico/lexico-web/src/components/library/library-author-card/library-author-card.utilities.ts:41` |
| `LibraryTextLink` | 2 | `attributeLine`, `countsOf` | `projects/lexico/lexico-web/src/components/library/library-author-card/library-text-link.tsx:27` |
| `searchEnglish` | 2 | `queryApi`, `searchLanguage` | `projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:106` |
| `searchLatin` | 2 | `queryApi`, `searchLanguage` | `projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:121` |
| `toFilters` | 2 | `toRange`, `orNull` | `projects/lexico/lexico-web/src/components/library/library-grid/library-grid.utilities.ts:65` |
| `mergeRows` | 2 | `map(…)`, `filter(…)` | `projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-tree.utilities.ts:56` |
| `LibraryTextChildren` | 2 | `useCallback(…)`, `useEffect(…)` | `projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-children.tsx:32` |
| `LibraryGrid` | 2 | `sectionsOf`, `map(…)` | `projects/lexico/lexico-web/src/components/library/library-grid/library-grid.tsx:29` |
| `LibraryPagination` | 2 | `pageNumbers`, `map(…)` | `projects/lexico/lexico-web/src/components/library/library-pagination/library-pagination.tsx:24` |
| `map(…)` | 2 | `list`, `toFacetOptions` | `projects/lexico/lexico-web/src/components/library/library-toolbar/library-toolbar.utilities.ts:75` |
| `toFilterParameters` | 2 | `toStrings`, `toBound` | `projects/lexico/lexico-web/src/components/library/library-toolbar/library-toolbar.utilities.ts:109` |
| `anonymous` | 2 | `reorderGroups`, `moveValue` | `projects/lexico/lexico-web/src/components/library/library-group/library-group.tsx:81` |
| `LibrarySearch` | 2 | `useMemo(…)`, `useEffect(…)` | `projects/lexico/lexico-web/src/components/library/library-search/library-search.tsx:33` |
| `useMemo(…)` | 2 | `debounce(…)`, `debounce` | `projects/lexico/lexico-web/src/components/library/library-search/library-search.tsx:54` |
| `toggleSort` | 2 | `some(…)`, `filter(…)` | `projects/lexico/lexico-web/src/components/library/library-sort/library-sort.utilities.ts:57` |
| `LibrarySort` | 2 | `map(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/library/library-sort/library-sort.tsx:40` |
| `handleQueryChange` | 2 | `toFilterParameters`, `isSameFilters` | `projects/lexico/lexico-web/src/components/library/library-toolbar/library-toolbar.tsx:106` |
| `SearchBar` | 2 | `useMemo(…)`, `useEffect(…)` | `projects/lexico/lexico-web/src/components/search/search-bar/search-bar.tsx:35` |
| `anonymous` | 2 | `map(…)`, `filter(…)` | `projects/lexico/lexico-web/src/components/forms/adjective-forms/adjective-forms.tsx:109` |
| `anonymous` | 2 | `map(…)`, `filter(…)` | `projects/lexico/lexico-web/src/components/forms/noun-forms/noun-forms.tsx:58` |
| `lookup` | 2 | `map(…)`, `filter(…)` | `projects/lexico/lexico-web/src/components/forms/verb-forms/verb-forms.utilities.ts:115` |
| `NonFiniteForms` | 2 | `nonFiniteSections`, `map(…)` | `projects/lexico/lexico-web/src/components/forms/verb-forms/non-finite-forms.tsx:24` |
| `anonymous` | 2 | `map(…)`, `filter(…)` | `projects/lexico/lexico-web/src/components/forms/verb-forms/verb-forms.tsx:105` |
| `FormsOfKind` | 2 | `filter(…)`, `filter(…)` | `projects/lexico/lexico-web/src/components/lexeme/lexeme-forms/forms-of-kind.tsx:25` |
| `load` | 2 | `catch(…)`, `then(…)` | `projects/lexico/lexico-web/src/components/lexeme/lexeme-forms/lexeme-forms.tsx:46` |
| `describeInflection` | 2 | `findDescriber`, `filter(…)` | `projects/lexico/lexico-web/src/components/lexeme/lexeme-header/lexeme-header.utilities.ts:37` |
| `LexemeMatchedForms` | 2 | `collapseMatches`, `map(…)` | `projects/lexico/lexico-web/src/components/lexeme/lexeme-matched-forms/lexeme-matched-forms.tsx:27` |
| `LexemeTranslations` | 2 | `useCallback(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/lexeme/lexeme-translations/lexeme-translations.tsx:29` |
| `useCallback(…)` | 2 | `anonymous`, `countClipped` | `projects/lexico/lexico-web/src/components/lexeme/lexeme-translations/lexeme-translations.tsx:54` |
| `map(…)` | 2 | `map(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/search/search-results/search-results.tsx:79` |
| `describeFacts` | 2 | `formatYears`, `flatMap(…)` | `projects/lexico/lexico-web/src/components/reader/reader-header/reader-header.utilities.ts:15` |
| `ReaderHeader` | 2 | `describeFacts`, `map(…)` | `projects/lexico/lexico-web/src/components/reader/reader-header/reader-header.tsx:26` |
| `ReaderHint` | 2 | `useCallback(…)`, `useEffect(…)` | `projects/lexico/lexico-web/src/components/reader/reader-hint/reader-hint.tsx:29` |
| `HistoryLexeme` | 2 | `useCallback(…)`, `useEffect(…)` | `projects/lexico/lexico-web/src/components/history/history-lexeme/history-lexeme.tsx:31` |
| `useEffect(…)` | 2 | `then(…)`, `then(…)` | `projects/lexico/lexico-web/src/components/history/history-lexeme/history-lexeme.tsx:50` |
| `ReaderHistory` | 2 | `filter(…)`, `filter(…)` | `projects/lexico/lexico-web/src/components/reader/reader-history/reader-history.tsx:49` |
| `ReaderLine` | 2 | `map(…)`, `map(…)` | `projects/lexico/lexico-web/src/components/reader/reader-line/reader-line.tsx:31` |
| `useCallback(…)` | 2 | `isTextEntry`, `isLookupEntry` | `projects/lexico/lexico-web/src/routes/texts.$slug.tsx:144` |
| `TextsSlugPage` | 2 | `useEffect(…)`, `useEffect(…)` | `projects/lexico/lexico-web/src/routes/texts.$slug.tsx:227` |
| `ApplicationSidebar` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/layout/application-sidebar/application-sidebar.tsx:36` |
| `readLookupHistory` | 1 | `flatMap(…)` | `projects/lexico/lexico-web/src/hooks/use-lookup-history/use-lookup-history.utilities.ts:36` |
| `filter(…)` | 1 | `isSameWord` | `projects/lexico/lexico-web/src/hooks/use-lookup-history/use-lookup-history.utilities.ts:69` |
| `filter(…)` | 1 | `isSameSearch` | `projects/lexico/lexico-web/src/hooks/use-lookup-history/use-lookup-history.utilities.ts:91` |
| `entryDetail` | 1 | `isLookupEntry` | `projects/lexico/lexico-web/src/components/history/history-list/history-list.utilities.ts:15` |
| `cardSummary` | 1 | `isLookupEntry` | `projects/lexico/lexico-web/src/components/history/history-card/history-card.utilities.ts:13` |
| `useCallback(…)` | 1 | `writeLookupHistory` | `projects/lexico/lexico-web/src/hooks/use-lookup-history/use-lookup-history.ts:37` |
| `useCallback(…)` | 1 | `recordLookup` | `projects/lexico/lexico-web/src/hooks/use-lookup-history/use-lookup-history.ts:44` |
| `useCallback(…)` | 1 | `recordSearch` | `projects/lexico/lexico-web/src/hooks/use-lookup-history/use-lookup-history.ts:51` |
| `useCallback(…)` | 1 | `recordText` | `projects/lexico/lexico-web/src/hooks/use-lookup-history/use-lookup-history.ts:58` |
| `useEffect(…)` | 1 | `readLookupHistory` | `projects/lexico/lexico-web/src/hooks/use-lookup-history/use-lookup-history.ts:69` |
| `map(…)` | 1 | `entryKey` | `projects/lexico/lexico-web/src/routes/history.tsx:91` |
| `from(…)` | 1 | `filter(…)` | `projects/lexico/lexico-web/src/components/layout/masonry/masonry.tsx:38` |
| `map(…)` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/layout/masonry/masonry.tsx:62` |
| `map(…)` | 1 | `keyOf` | `projects/lexico/lexico-web/src/components/layout/masonry/masonry.tsx:64` |
| `highlightSegments` | 1 | `from(…)` | `projects/lexico/lexico-web/src/components/library/library-highlight/library-highlight.utilities.ts:12` |
| `filter(…)` | 1 | `some(…)` | `projects/lexico/lexico-web/src/components/library/library-author-card/library-author-card.utilities.ts:21` |
| `countsOf` | 1 | `filter(…)` | `projects/lexico/lexico-web/src/components/library/library-author-card/library-author-card.utilities.ts:31` |
| `map(…)` | 1 | `formatYear` | `projects/lexico/lexico-web/src/components/library/library-author-card/library-author-card.utilities.ts:44` |
| `previewOf` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/library/library-author-card/library-author-card.utilities.ts:52` |
| `LibraryNumberGrid` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/library/library-text-tree/components/library-number-range/library-number-grid.tsx:24` |
| `LibraryNumberRange` | 1 | `some(…)` | `projects/lexico/lexico-web/src/components/library/library-text-tree/components/library-number-range/library-number-range.tsx:32` |
| `collapseMatches` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/lexeme/lexeme-matched-forms/lexeme-matched-forms.utilities.ts:14` |
| `map(…)` | 1 | `toLexemeResult` | `projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:100` |
| `searchLanguage` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:189` |
| `toLexemeForms` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:213` |
| `toPronunciations` | 1 | `flatMap(…)` | `projects/lexico/lexico-web/src/components/search/search-results/search.utilities.ts:228` |
| `leavesOf` | 1 | `flatMap(…)` | `projects/lexico/lexico-web/src/components/library/library-sort/library-sort.constants.ts:128` |
| `anonymous` | 1 | `find(…)` | `projects/lexico/lexico-web/src/components/library/library-group/library-group.constants.ts:47` |
| `groupHeading` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/library/library-group/library-group.utilities.ts:23` |
| `reorderGroups` | 1 | `flatMap(…)` | `projects/lexico/lexico-web/src/components/library/library-group/library-group.utilities.ts:33` |
| `toggleGroup` | 1 | `filter(…)` | `projects/lexico/lexico-web/src/components/library/library-group/library-group.utilities.ts:45` |
| `sectionsOf` | 1 | `groupHeading` | `projects/lexico/lexico-web/src/components/library/library-grid/library-grid.utilities.ts:44` |
| `fetchLibraryChildren` | 1 | `queryApi` | `projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-tree.utilities.ts:28` |
| `numberedOf` | 1 | `trailingNumerals` | `projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-tree.utilities.ts:68` |
| `numeralValue` | 1 | `romanValue` | `projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-tree.utilities.ts:136` |
| `rangeLabel` | 1 | `every(…)` | `projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-tree.utilities.ts:148` |
| `trailingNumerals` | 1 | `numeralValue` | `projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-tree.utilities.ts:191` |
| `handler(…)` | 1 | `fetchLibraryChildren` | `projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-tree.constants.ts:21` |
| `handler(…)` | 1 | `fetchLibraryWorks` | `projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-tree.constants.ts:30` |
| `useCallback(…)` | 1 | `setRows(…)` | `projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-children.tsx:49` |
| `setRows(…)` | 1 | `mergeRows` | `projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-children.tsx:57` |
| `handleOpenChange` | 1 | `setHasOpened(…)` | `projects/lexico/lexico-web/src/components/library/library-text-tree/library-text-node.tsx:61` |
| `handleMore` | 1 | `setMore(…)` | `projects/lexico/lexico-web/src/components/library/library-author-card/library-author-texts.tsx:52` |
| `anonymous` | 1 | `handleMore` | `projects/lexico/lexico-web/src/components/library/library-author-card/library-author-texts.tsx:95` |
| `handleCardClick` | 1 | `setExpanded(…)` | `projects/lexico/lexico-web/src/components/library/library-author-card/library-author-card.tsx:70` |
| `map(…)` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/library/library-grid/library-grid.tsx:51` |
| `handler(…)` | 1 | `fetchLibrary` | `projects/lexico/lexico-web/src/components/library/library-grid/library-grid.constants.ts:15` |
| `LibraryPastEnd` | 1 | `pastEndMessage` | `projects/lexico/lexico-web/src/components/library/library-past-end/library-past-end.tsx:25` |
| `moveValue` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/library-strip/library-chip/library-chip.utilities.ts:6` |
| `range` | 1 | `toIcon` | `projects/lexico/lexico-web/src/components/library/library-toolbar/library-toolbar.utilities.ts:47` |
| `list` | 1 | `toIcon` | `projects/lexico/lexico-web/src/components/library/library-toolbar/library-toolbar.utilities.ts:55` |
| `map(…)` | 1 | `range` | `projects/lexico/lexico-web/src/components/library/library-toolbar/library-toolbar.utilities.ts:69` |
| `toCascaderItems` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/library/library-toolbar/library-toolbar.utilities.ts:93` |
| `map(…)` | 1 | `toCascaderItems` | `projects/lexico/lexico-web/src/components/library/library-toolbar/library-toolbar.utilities.ts:96` |
| `toFilterQuery` | 1 | `toRule` | `projects/lexico/lexico-web/src/components/library/library-toolbar/library-toolbar.utilities.ts:133` |
| `toFacetOptions` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/library/library-toolbar/library-toolbar.utilities.ts:169` |
| `toStrings` | 1 | `filter(…)` | `projects/lexico/lexico-web/src/components/library/library-toolbar/library-toolbar.utilities.ts:200` |
| `LibraryOptionMenu` | 1 | `toCascaderItems` | `projects/lexico/lexico-web/src/components/library/library-toolbar/library-option-menu.tsx:46` |
| `LibraryGroup` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/library/library-group/library-group.tsx:37` |
| `anonymous` | 1 | `toggleGroup` | `projects/lexico/lexico-web/src/components/library/library-group/library-group.tsx:61` |
| `map(…)` | 1 | `describeGroup` | `projects/lexico/lexico-web/src/components/library/library-group/library-group.tsx:71` |
| `anonymous` | 1 | `toggleGroup` | `projects/lexico/lexico-web/src/components/library/library-group/library-group.tsx:86` |
| `listPages` | 1 | `from(…)` | `projects/lexico/lexico-web/src/components/library/library-paging/library-paging.utilities.ts:27` |
| `debounced` | 1 | `setTimeout(…)` | `projects/lexico/lexico-web/src/components/search/search-bar/search-bar.utilities.ts:13` |
| `describeSort` | 1 | `find(…)` | `projects/lexico/lexico-web/src/components/library/library-sort/library-sort.utilities.ts:19` |
| `flipSort` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/library/library-sort/library-sort.utilities.ts:26` |
| `reorderSorts` | 1 | `flatMap(…)` | `projects/lexico/lexico-web/src/components/library/library-sort/library-sort.utilities.ts:44` |
| `flatMap(…)` | 1 | `find(…)` | `projects/lexico/lexico-web/src/components/library/library-sort/library-sort.utilities.ts:48` |
| `handleFlip` | 1 | `flipSort` | `projects/lexico/lexico-web/src/components/library/library-sort/library-sort.tsx:50` |
| `handleToggle` | 1 | `toggleSort` | `projects/lexico/lexico-web/src/components/library/library-sort/library-sort.tsx:53` |
| `anonymous` | 1 | `handleToggle` | `projects/lexico/lexico-web/src/components/library/library-sort/library-sort.tsx:70` |
| `map(…)` | 1 | `describeSort` | `projects/lexico/lexico-web/src/components/library/library-sort/library-sort.tsx:80` |
| `anonymous` | 1 | `handleToggle` | `projects/lexico/lexico-web/src/components/library/library-sort/library-sort.tsx:104` |
| `anonymous` | 1 | `handleFlip` | `projects/lexico/lexico-web/src/components/library/library-sort/library-sort.tsx:107` |
| `useState(…)` | 1 | `toFilterQuery` | `projects/lexico/lexico-web/src/components/library/library-toolbar/library-toolbar.tsx:89` |
| `fetchLibraryFacets` | 1 | `queryApi` | `projects/lexico/lexico-web/src/components/library/library-toolbar/library-toolbar-api.utilities.ts:11` |
| `handler(…)` | 1 | `fetchLibraryFacets` | `projects/lexico/lexico-web/src/components/library/library-toolbar/library-toolbar-api.constants.ts:14` |
| `anonymous` | 1 | `handleFilters` | `projects/lexico/lexico-web/src/routes/library.tsx:160` |
| `anonymous` | 1 | `handlePage` | `projects/lexico/lexico-web/src/routes/library.tsx:167` |
| `useMemo(…)` | 1 | `debounce` | `projects/lexico/lexico-web/src/components/search/search-bar/search-bar.tsx:50` |
| `InflectionTag` | 1 | `describeTag` | `projects/lexico/lexico-web/src/components/forms/inflection-tag/inflection-tag.tsx:25` |
| `FormsTable` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/forms/forms-table/forms-table.tsx:34` |
| `map(…)` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/forms/forms-table/forms-table.tsx:57` |
| `map(…)` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/forms/forms-table/forms-table.tsx:62` |
| `filter(…)` | 1 | `some(…)` | `projects/lexico/lexico-web/src/components/forms/adjective-forms/adjective-forms.tsx:50` |
| `filter(…)` | 1 | `some(…)` | `projects/lexico/lexico-web/src/components/forms/adjective-forms/adjective-forms.tsx:57` |
| `filter(…)` | 1 | `some(…)` | `projects/lexico/lexico-web/src/components/forms/noun-forms/noun-forms.tsx:35` |
| `AxisTabs` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/forms/verb-forms/axis-tabs.tsx:26` |
| `filter(…)` | 1 | `some(…)` | `projects/lexico/lexico-web/src/components/forms/verb-forms/verb-forms.utilities.ts:30` |
| `filter(…)` | 1 | `some(…)` | `projects/lexico/lexico-web/src/components/forms/verb-forms/verb-forms.utilities.ts:35` |
| `filter(…)` | 1 | `some(…)` | `projects/lexico/lexico-web/src/components/forms/verb-forms/verb-forms.utilities.ts:40` |
| `ofKind` | 1 | `filter(…)` | `projects/lexico/lexico-web/src/components/forms/verb-forms/verb-forms.utilities.ts:63` |
| `axis` | 1 | `filter(…)` | `projects/lexico/lexico-web/src/components/forms/verb-forms/verb-forms.utilities.ts:105` |
| `filter(…)` | 1 | `some(…)` | `projects/lexico/lexico-web/src/components/forms/verb-forms/verb-forms.utilities.ts:106` |
| `VerbForms` | 1 | `narrow` | `projects/lexico/lexico-web/src/components/forms/verb-forms/verb-forms.tsx:35` |
| `handleToggle` | 1 | `load` | `projects/lexico/lexico-web/src/components/lexeme/lexeme-forms/lexeme-forms.tsx:64` |
| `LexemeHeader` | 1 | `describeInflection` | `projects/lexico/lexico-web/src/components/lexeme/lexeme-header/lexeme-header.tsx:26` |
| `LexemeMatch` | 1 | `describeExtent` | `projects/lexico/lexico-web/src/components/lexeme/lexeme-match/lexeme-match.tsx:30` |
| `map(…)` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/lexeme/lexeme-matched-forms/lexeme-matched-forms.tsx:53` |
| `map(…)` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/lexeme/lexeme-matched-forms/lexeme-matched-forms.tsx:59` |
| `LexemePronunciations` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/lexeme/lexeme-pronunciations/lexeme-pronunciations.tsx:25` |
| `countClipped` | 1 | `filter(…)` | `projects/lexico/lexico-web/src/components/lexeme/lexeme-translations/lexeme-translations.utilities.ts:8` |
| `anonymous` | 1 | `countClipped` | `projects/lexico/lexico-web/src/components/lexeme/lexeme-translations/lexeme-translations.tsx:58` |
| `from(…)` | 1 | `filter(…)` | `projects/lexico/lexico-web/src/components/search/search-results/search-results.tsx:43` |
| `handler(…)` | 1 | `searchDictionary` | `projects/lexico/lexico-web/src/components/search/search-results/search.constants.ts:18` |
| `useMemo(…)` | 1 | `map(…)` | `projects/lexico/lexico-web/src/routes/search.tsx:96` |
| `readFontSize` | 1 | `find(…)` | `projects/lexico/lexico-web/src/components/reader/font-size-control/font-size-control.utilities.ts:12` |
| `anonymous` | 1 | `stepFontSize` | `projects/lexico/lexico-web/src/components/reader/font-size-control/font-size-control.tsx:69` |
| `anonymous` | 1 | `stepFontSize` | `projects/lexico/lexico-web/src/components/reader/font-size-control/font-size-control.tsx:78` |
| `useCallback(…)` | 1 | `markHintSeen` | `projects/lexico/lexico-web/src/components/reader/reader-hint/reader-hint.tsx:40` |
| `useEffect(…)` | 1 | `isHintSeen` | `projects/lexico/lexico-web/src/components/reader/reader-hint/reader-hint.tsx:46` |
| `handler(…)` | 1 | `findHistoryLexeme` | `projects/lexico/lexico-web/src/components/history/history-lexeme/history-lexeme.constants.ts:15` |
| `HistoryList` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/history/history-list/history-list.tsx:36` |
| `filter(…)` | 1 | `isTextEntry` | `projects/lexico/lexico-web/src/components/reader/reader-history/reader-history.tsx:66` |
| `filter(…)` | 1 | `isLookupEntry` | `projects/lexico/lexico-web/src/components/reader/reader-history/reader-history.tsx:68` |
| `findWordCandidates` | 1 | `queryApi` | `projects/lexico/lexico-web/src/components/reader/word-card/word-card.utilities.ts:56` |
| `listReadings` | 1 | `map(…)` | `projects/lexico/lexico-web/src/components/reader/word-card/word-card.utilities.ts:81` |
| `summarizeLookup` | 1 | `chooseCandidate` | `projects/lexico/lexico-web/src/components/reader/word-card/word-card.utilities.ts:101` |
| `handler(…)` | 1 | `findWordCandidates` | `projects/lexico/lexico-web/src/components/reader/word-card/word-card.constants.ts:13` |
| `then(…)` | 1 | `summarizeLookup` | `projects/lexico/lexico-web/src/components/reader/word-card/word-card.tsx:83` |
| `then(…)` | 1 | `summarizeLookup` | `projects/lexico/lexico-web/src/components/reader/word-card/word-card.tsx:87` |
| `anonymous` | 1 | `summarizeLookup` | `projects/lexico/lexico-web/src/components/reader/word-card/word-card.tsx:135` |
| `textDraft` | 1 | `describeOrigin` | `projects/lexico/lexico-web/src/components/reader/reader-lines/reader-lines.utilities.ts:90` |
| `reaches` | 1 | `some(…)` | `projects/lexico/lexico-web/src/components/reader/reader-lines/reader-lines.utilities.ts:101` |
| `handler(…)` | 1 | `findText` | `projects/lexico/lexico-web/src/components/reader/reader-lines/reader-lines.constants.ts:15` |
| `useCallback(…)` | 1 | `setLines(…)` | `projects/lexico/lexico-web/src/components/reader/reader-lines/reader-lines.tsx:63` |
| `setLines(…)` | 1 | `mergeLines` | `projects/lexico/lexico-web/src/components/reader/reader-lines/reader-lines.tsx:77` |
| `useEffect(…)` | 1 | `anonymous` | `projects/lexico/lexico-web/src/components/reader/reader-lines/reader-lines.tsx:92` |
| `loader` | 1 | `failNotFound` | `projects/lexico/lexico-web/src/routes/texts.$slug.tsx:77` |
| `useCallback(…)` | 1 | `writeFontSize` | `projects/lexico/lexico-web/src/routes/texts.$slug.tsx:110` |
| `useCallback(…)` | 1 | `setIsHistoryOpen(…)` | `projects/lexico/lexico-web/src/routes/texts.$slug.tsx:120` |
| `useCallback(…)` | 1 | `describeOrigin` | `projects/lexico/lexico-web/src/routes/texts.$slug.tsx:126` |
| `useCallback(…)` | 1 | `isLookupEntry` | `projects/lexico/lexico-web/src/routes/texts.$slug.tsx:133` |
| `useEffect(…)` | 1 | `readFontSize` | `projects/lexico/lexico-web/src/routes/texts.$slug.tsx:163` |
| `useEffect(…)` | 1 | `textDraft` | `projects/lexico/lexico-web/src/routes/texts.$slug.tsx:167` |

</details>
<!-- callidescope:end -->
