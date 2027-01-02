<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/enumerrans/enumerrans-web`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 90 |
| Files | 45 |
| Calls traced | 69 |
| Call stacks | 20 |
| Deepest stack | 5 |
| Stacks through recursion | 0 |
| Unfollowable calls | 24 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 6 |
| `maximumCallableBreadth` | 5 |

### Call stacks (depth)

**1. `NumbersPage`** — depth ≥ 5 · orphan-root

```text
🚀 NumbersPage(properties: Readonly<NumbersPageProperties>): ReactNode [projects/enumerrans/enumerrans-web/src/components/numbers-page/numbers-page.tsx:37]
   ↳ Renders the query bar over one table, or cards, of the numbers it describes, under lazy headings when grouped.
  └─> useNumbersQuery(…): UseNumbersQueryResult [projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-query/use-numbers-query.ts:21]
     ↳ The link's query as the page shows it, and a change to it as the link keeps it.
    └─> useResults(noun: string, value: QueryState): UseResultsResult [projects/common/presentation/src/components/querying/query-results/hooks/use-results/use-results.ts:19]
       ↳ What a page of results remembers, and the total of the query it shows: on the first drawing too, if the client holds it.
      └─> toQueryInput(state: QueryState, pageSizes?: readonly number[]): QueryInputShape [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:68]
         ↳ The query as the API takes it: no layout or display, the page named, and the slices copied as plain mutable lists.
        └─> listSortFacets(facets: readonly QuerySortFacet[], isScored: boolean): QuerySortFacet[] [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:44]
           ↳ The sort facets, less relevance while nothing is scored.
```

**2. `toShown`** — depth ≥ 4 · orphan-root

```text
🚀 toShown(…): { columns: Columns; depth: number; headers: QueryCatalogOption[]; shown: QueryState; } [projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-shape/use-numbers-shape.ts:47]
  └─> toShown(…): { columns: Columns; depth: number; headers: QueryCatalogOption[]; shown: QueryState; } [projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-shape/use-numbers-shape.ts:99]
     ↳ The query drawn and read, its defaults filled in, and its columns.
    └─> toViewed(views: NumbersCatalog["views"], value: QueryState): QueryState [projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-shape/use-numbers-shape.ts:160]
       ↳ The link's query, with what its view sets where it names nothing itself.
      └─> find(…)({ slug }: QueryCatalogOption): boolean [projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-shape/use-numbers-shape.ts:164]
```

**3. `readFacet`** — depth 4 · orphan-root

```text
🚀 readFacet(…): Promise<QueryFacetAnswer> [projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-reads/use-numbers-reads.ts:39]
   ↳ One page of the headings at a path, with the metrics selected.
  └─> toApiQuery({ viewing: _viewing, ...state }: QueryState): QueryInput [projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-reads/use-numbers-reads.ts:82]
     ↳ The API's query for a page: the state without its view, layout or display.
    └─> toQueryInput(state: QueryState, pageSizes?: readonly number[]): QueryInputShape [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:68]
       ↳ The query as the API takes it: no layout or display, the page named, and the slices copied as plain mutable lists.
      └─> listSortFacets(facets: readonly QuerySortFacet[], isScored: boolean): QuerySortFacet[] [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:44]
         ↳ The sort facets, less relevance while nothing is scored.
```

<details>
<summary>17 more call stacks</summary>

**4. `readRows`** — depth 4 · orphan-root

```text
🚀 readRows(…): Promise<QueryRowsAnswer<{ tags: Array<string>; value: number; fields: Array<{ slug: string; value: number | null; }>; }>> [projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-reads/use-numbers-reads.ts:65]
   ↳ One page of the numbers at a path.
  └─> toApiQuery({ viewing: _viewing, ...state }: QueryState): QueryInput [projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-reads/use-numbers-reads.ts:82]
     ↳ The API's query for a page: the state without its view, layout or display.
    └─> toQueryInput(state: QueryState, pageSizes?: readonly number[]): QueryInputShape [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:68]
       ↳ The query as the API takes it: no layout or display, the page named, and the slices copied as plain mutable lists.
      └─> listSortFacets(facets: readonly QuerySortFacet[], isScored: boolean): QuerySortFacet[] [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:44]
         ↳ The sort facets, less relevance while nothing is scored.
```

**5. `validateNumbersSearch`** — depth 4 · orphan-root

```text
🚀 validateNumbersSearch(search: Record<string, unknown>): QueryState [projects/enumerrans/enumerrans-web/src/components/numbers-page/numbers-page.utilities.ts:38]
   ↳ Reads the query out of a link's search, with one count sort and one sort of the numbers at most, the latest of each.
  └─> readQuery(…): QueryState [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:36]
     ↳ Reads the query out of a link's search, dropping what is invalid or too long.
    └─> fitOpen(value: QueryState): QueryState [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:14]
       ↳ The query with only the first open paths the link has room for.
      └─> toEncodedLength(text: string): number [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:116]
         ↳ How long text is once written into a link's search.
```

**6. `handleLinked`** — depth ≥ 3 · orphan-root

```text
🚀 handleLinked(catalog: NumbersCatalog, next: QueryState): QueryState [projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-shape/use-numbers-shape.ts:32]
  └─> keepViewOrQuery(…): QueryState [projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-shape/use-numbers-shape.ts:57]
     ↳ A changed query as the link keeps it: its view alone while it shows all the view sets, else no view.
    └─> find(…)({ slug }: QueryCatalogOption): boolean [projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-shape/use-numbers-shape.ts:63]
```

**7. `toUnknownError`** — depth ≥ 3 · orphan-root

```text
🚀 toUnknownError(catalog: NumbersCatalog, value: QueryState): ApiError | undefined [projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-shape/use-numbers-shape.ts:48]
  └─> toUnknownError(…): ApiError | undefined [projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-shape/use-numbers-shape.ts:142]
     ↳ A slug the query names that the catalog lacks, as the API's error.
    └─> some(…)({ slug }: QueryCatalogOption): boolean [projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-shape/use-numbers-shape.ts:149]
```

**8. `NumberEntry`** — depth ≥ 3 · orphan-root

```text
🚀 NumberEntry(properties: Readonly<NumberEntryProperties>): ReactNode [projects/enumerrans/enumerrans-web/src/components/numbers-page/components/number-entry/number-entry.tsx:40]
   ↳ Renders a number as a table row's cells, or as a card, with its fields and tags.
  └─> map(…)(slug: string): JSX.Element [projects/enumerrans/enumerrans-web/src/components/numbers-page/components/number-entry/number-entry.tsx:73]
    └─> find(…)(field: { slug: string; value: number | null; }): boolean [projects/enumerrans/enumerrans-web/src/components/numbers-page/components/number-entry/number-entry.tsx:79]
```

**9. `IndexPage`** — depth ≥ 3 · orphan-root

```text
🚀 IndexPage(): ReactNode [projects/enumerrans/enumerrans-web/src/routes/index.tsx:61]
   ↳ Renders the landing page's heading.
  └─> useNumbersShape(): UseNumbersShapeResult [projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-shape/use-numbers-shape.ts:23]
     ↳ Shapes what the numbers' results read and show.
    └─> useQueryCatalog(): UseQueryCatalogResult [projects/common/presentation/src/components/querying/query-link/hooks/use-query-catalog/use-query-catalog.ts:38]
       ↳ Reads the catalog and writes slices of the query.
```

**10. `NumberSequence`** — depth ≥ 3 · orphan-root

```text
🚀 NumberSequence(properties: Readonly<NumberSequenceProperties>): ReactNode [projects/enumerrans/enumerrans-web/src/components/number-page/components/number-sequence/number-sequence.tsx:24]
   ↳ Renders one sequence: its terms in order, each stored term linked to its page, and how it ends.
  └─> map(…)(term: number, index: number): { isLast: boolean; key: string; term: number; } [projects/enumerrans/enumerrans-web/src/components/number-page/components/number-sequence/number-sequence.tsx:34]
    └─> filter(…)(earlier: number): boolean [projects/enumerrans/enumerrans-web/src/components/number-page/components/number-sequence/number-sequence.tsx:36]
```

**11. `NumberPage`** — depth ≥ 3 · orphan-root

```text
🚀 NumberPage(properties: Readonly<NumberPageProperties>): ReactNode [projects/enumerrans/enumerrans-web/src/components/number-page/number-page.tsx:36]
   ↳ Renders one number: its fields in the API's order with their notes, its tags, divisors, sequences and partners.
  └─> map(…)(…): JSX.Element | null [projects/enumerrans/enumerrans-web/src/components/number-page/number-page.tsx:71]
    └─> find(…)(option: { slug: string; value: number | null; }): boolean [projects/enumerrans/enumerrans-web/src/components/number-page/number-page.tsx:78]
```

**12. `loader`** — depth 3 · orphan-root

```text
🚀 loader(…): Promise<{ attributes: NumberAttributesQuery["attributes"]["attributes"]; page: NumberQuery["number"]; }> [projects/enumerrans/enumerrans-web/src/routes/numbers/$value.tsx:27]
  └─> readNumberPage(…): Promise<{ attributes: NumberAttributesQuery["attributes"]["attributes"]; page: NumberQuery["number"]; }> [projects/enumerrans/enumerrans-web/src/components/number-page/number-page.utilities.ts:32]
     ↳ The number's page and the attributes, read together. Unknown numbers are not found; unknown attributes are an error.
    └─> then(…)(…): { divisors: Array<number>; partners: Array<number>; tags: Array<string>; value: number; fields: Array<{ slug: string; value: number | null; }>; sequences: Array<{ ending: string; kind: string; terms: Array<number>; }>; } [projects/enumerrans/enumerrans-web/src/components/number-page/number-page.utilities.ts:46]
```

**13. `orderFields`** — depth 2 · orphan-root

```text
🚀 orderFields(…): readonly TField[] [projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-field-order/use-field-order.ts:24]
   ↳ A card's fields, in the selection's order when there is one.
  └─> toSorted(…)(left: TField, right: TField): number [projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-field-order/use-field-order.ts:31]
```

**14. `NumberFields`** — depth ≥ 2 · orphan-root

```text
🚀 NumberFields(properties: Readonly<NumberFieldsProperties>): ReactNode [projects/enumerrans/enumerrans-web/src/components/numbers-page/components/number-entry/components/number-fields/number-fields.tsx:28]
   ↳ Renders a card's fields, each by its name, in the selection's order.
  └─> useResultFormat(): UseResultFormatResult [projects/common/presentation/src/components/querying/query-results/hooks/use-result-format/use-result-format.ts:14]
     ↳ Words and lays out what the results draw.
```

**15. `RouteFailure`** — depth ≥ 2 · orphan-root

```text
🚀 RouteFailure(properties: Readonly<RouteFailureProperties>): ReactNode [projects/enumerrans/enumerrans-web/src/components/route-failure/route-failure.tsx:22]
   ↳ Renders why a route's read failed.
  └─> useNumbersFailure(): UseNumbersFailureResult [projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-failure/use-numbers-failure.ts:15]
     ↳ Words an unknown number read and offers a way back.
```

**16. `loader`** — depth 2 · orphan-root

```text
🚀 loader(…): void [projects/enumerrans/enumerrans-web/src/routes/index.tsx:38]
  └─> catch(…)(): void [projects/enumerrans/enumerrans-web/src/routes/index.tsx:40]
```

**17. `NumberList`** — depth 2 · orphan-root

```text
🚀 NumberList(properties: Readonly<NumberListProperties>): ReactNode [projects/enumerrans/enumerrans-web/src/components/number-page/components/number-list/number-list.tsx:20]
   ↳ Renders numbers as a row of links.
  └─> map(…)(value: number): JSX.Element [projects/enumerrans/enumerrans-web/src/components/number-page/components/number-list/number-list.tsx:42]
```

**18. `failMissingNumber`** — depth 2 · orphan-root

```text
🚀 failMissingNumber(error: unknown): never [projects/enumerrans/enumerrans-web/src/components/number-page/number-page.utilities.ts:83]
   ↳ Turns a failed number read into not found when the API does not know the number, and rethrows anything else.
  └─> failNotFound(): never [projects/enumerrans/enumerrans-web/src/components/number-page/number-page.utilities.ts:24]
     ↳ Makes the router answer not found, so the route renders its not-found view.
```

**19. `NumberNotFound`** — depth 2 · orphan-root

```text
🚀 NumberNotFound(): ReactNode [projects/enumerrans/enumerrans-web/src/routes/numbers/$value.tsx:38]
   ↳ Renders why the page is not found: the number is outside the stored range or the API does not know it.
  └─> toNumberValue(parameter: string): number | undefined [projects/enumerrans/enumerrans-web/src/components/number-page/number-page.utilities.ts:70]
     ↳ The number a route's parameter names, or undefined when it names none the page serves.
```

**20. `getRouter`** — depth 2 · orphan-root

```text
🚀 getRouter(): Router<typeof routeTree> [projects/enumerrans/enumerrans-web/src/router.tsx:12]
   ↳ Creates the application router, which TanStack Start calls once per request on the server and once on the client.
  └─> createQueryClient(): QueryClient [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:51]
     ↳ Makes the client that keeps each read, shares those in flight and retries what may pass.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `NumberPage` | 5 | `useResultFormat`, `useQueryCatalog`, `map(…)`, `map(…)`, `map(…)` | `projects/enumerrans/enumerrans-web/src/components/number-page/number-page.tsx:36` |
| `toShown` | 4 | `toViewed`, `toColumns`, `expandFacets`, `toTableColumns` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-shape/use-numbers-shape.ts:99` |
| `NumberFields` | 4 | `useResultFormat`, `useQueryCatalog`, `useFieldOrder`, `map(…)` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/components/number-entry/components/number-fields/number-fields.tsx:28` |

<details>
<summary>31 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `NumberEntry` | 4 | `useResultFormat`, `useQueryCatalog`, `map(…)`, `map(…)` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/components/number-entry/number-entry.tsx:40` |
| `useNumbersQuery` | 4 | `useQuerySlices`, `useNumbersShape`, `useResults`, `useOpenPaths` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-query/use-numbers-query.ts:21` |
| `useNumbersShape` | 3 | `useQueryCatalog`, `useQuerySlices`, `useShownView` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-shape/use-numbers-shape.ts:23` |
| `NumbersPage` | 3 | `useNumbersFailure`, `useNumbersReads`, `useNumbersQuery` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/numbers-page.tsx:37` |
| `validateNumbersSearch` | 3 | `readQuery`, `map(…)`, `latestSortFacets` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/numbers-page.utilities.ts:38` |
| `latestSortFacets` | 3 | `findLastIndex(…)`, `findLastIndex(…)`, `filter(…)` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/numbers-page.utilities.ts:54` |
| `IndexPage` | 3 | `useNumbersShape`, `useCatalogQuery`, `toCatalogOptions` | `projects/enumerrans/enumerrans-web/src/routes/index.tsx:61` |
| `NumberSequence` | 3 | `useStoredNumber`, `map(…)`, `map(…)` | `projects/enumerrans/enumerrans-web/src/components/number-page/components/number-sequence/number-sequence.tsx:24` |
| `toUnknownError` | 2 | `some(…)`, `ApiError.constructor` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-shape/use-numbers-shape.ts:142` |
| `RouteFailure` | 2 | `useNumbersFailure`, `toError` | `projects/enumerrans/enumerrans-web/src/components/route-failure/route-failure.tsx:22` |
| `loader` | 2 | `catch(…)`, `toCatalogOptions` | `projects/enumerrans/enumerrans-web/src/routes/index.tsx:38` |
| `readNumberPage` | 2 | `then(…)`, `then(…)` | `projects/enumerrans/enumerrans-web/src/components/number-page/number-page.utilities.ts:32` |
| `readValueParameter` | 2 | `toNumberValue`, `failNotFound` | `projects/enumerrans/enumerrans-web/src/components/number-page/number-page.utilities.ts:63` |
| `failMissingNumber` | 2 | `failNotFound`, `toError` | `projects/enumerrans/enumerrans-web/src/components/number-page/number-page.utilities.ts:83` |
| `loader` | 2 | `readNumberPage`, `readValueParameter` | `projects/enumerrans/enumerrans-web/src/routes/numbers/$value.tsx:27` |
| `handleLinked` | 1 | `keepViewOrQuery` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-shape/use-numbers-shape.ts:32` |
| `toShown` | 1 | `toShown` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-shape/use-numbers-shape.ts:47` |
| `toUnknownError` | 1 | `toUnknownError` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-shape/use-numbers-shape.ts:48` |
| `keepViewOrQuery` | 1 | `find(…)` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-shape/use-numbers-shape.ts:57` |
| `toTableColumns` | 1 | `map(…)` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-shape/use-numbers-shape.ts:126` |
| `toViewed` | 1 | `find(…)` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-shape/use-numbers-shape.ts:160` |
| `orderFields` | 1 | `toSorted(…)` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-field-order/use-field-order.ts:24` |
| `map(…)` | 1 | `find(…)` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/components/number-entry/number-entry.tsx:73` |
| `readFacet` | 1 | `toApiQuery` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-reads/use-numbers-reads.ts:39` |
| `readRows` | 1 | `toApiQuery` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-reads/use-numbers-reads.ts:65` |
| `toApiQuery` | 1 | `toQueryInput` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-reads/use-numbers-reads.ts:82` |
| `NumberList` | 1 | `map(…)` | `projects/enumerrans/enumerrans-web/src/components/number-page/components/number-list/number-list.tsx:20` |
| `map(…)` | 1 | `filter(…)` | `projects/enumerrans/enumerrans-web/src/components/number-page/components/number-sequence/number-sequence.tsx:34` |
| `map(…)` | 1 | `find(…)` | `projects/enumerrans/enumerrans-web/src/components/number-page/number-page.tsx:71` |
| `NumberNotFound` | 1 | `toNumberValue` | `projects/enumerrans/enumerrans-web/src/routes/numbers/$value.tsx:38` |
| `getRouter` | 1 | `createQueryClient` | `projects/enumerrans/enumerrans-web/src/router.tsx:12` |

</details>
<!-- callidescope:end -->
