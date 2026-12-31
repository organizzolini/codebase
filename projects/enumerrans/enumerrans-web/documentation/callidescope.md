<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/enumerrans/enumerrans-web`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 89 |
| Files | 45 |
| Calls traced | 66 |
| Call stacks | 19 |
| Deepest stack | 5 |
| Stacks through recursion | 0 |
| Unfollowable calls | 18 |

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
  └─> useNumbersQuery(…): UseNumbersQueryResult [projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-query/use-numbers-query.ts:22]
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
🚀 toShown(…): { columns: Columns; defaults: QueryDefaults; headers: QueryCatalogOption[]; shown: QueryState; } [projects/enumerrans/enumerrans-web/src/components/numbers-page/components/numbers-query-bar/hooks/use-numbers-shape/use-numbers-shape.ts:81]
   ↳ The query drawn and read, its defaults filled in, and its columns.
  └─> toQueryDefaults(catalog: NumbersCatalog, value: QueryState): QueryDefaults [projects/enumerrans/enumerrans-web/src/components/numbers-page/components/numbers-query-bar/hooks/use-numbers-shape/use-numbers-shape.ts:66]
     ↳ The facets and selection a query takes, its view's before the defaults.
    └─> toGroupingFacets(catalog: NumbersCatalog, value: QueryState): readonly string[] [projects/enumerrans/enumerrans-web/src/components/numbers-page/components/numbers-query-bar/hooks/use-numbers-shape/use-numbers-shape.ts:54]
       ↳ The facets headings nest by: the query's own, else its view's, as the API resolves them.
      └─> find(…)(view: NumbersCatalogView): boolean [projects/enumerrans/enumerrans-web/src/components/numbers-page/components/numbers-query-bar/hooks/use-numbers-shape/use-numbers-shape.ts:60]
```

**3. `readFacet`** — depth 4 · orphan-root

```text
🚀 readFacet(…): Promise<QueryFacetAnswer> [projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-reads/use-numbers-reads.ts:39]
   ↳ One page of the headings at a path, with the metrics selected.
  └─> toApiQuery(views: readonly NumbersCatalogView[], state: QueryState): QueryInput [projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-reads/use-numbers-reads.ts:104]
     ↳ The API's query for a page: the state without layout or display, and what its view sets resolved.
    └─> toQueryInput(state: QueryState, pageSizes?: readonly number[]): QueryInputShape [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:68]
       ↳ The query as the API takes it: no layout or display, the page named, and the slices copied as plain mutable lists.
      └─> listSortFacets(facets: readonly QuerySortFacet[], isScored: boolean): QuerySortFacet[] [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:44]
         ↳ The sort facets, less relevance while nothing is scored.
```

<details>
<summary>16 more call stacks</summary>

**4. `readRows`** — depth 4 · orphan-root

```text
🚀 readRows(…): Promise<QueryRowsAnswer<{ tags: Array<string>; value: number; fields: Array<{ slug: string; value: number | null; }>; }>> [projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-reads/use-numbers-reads.ts:66]
   ↳ One page of the numbers at a path.
  └─> toApiQuery(views: readonly NumbersCatalogView[], state: QueryState): QueryInput [projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-reads/use-numbers-reads.ts:104]
     ↳ The API's query for a page: the state without layout or display, and what its view sets resolved.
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

**6. `NumberEntry`** — depth ≥ 3 · orphan-root

```text
🚀 NumberEntry(properties: Readonly<NumberEntryProperties>): ReactNode [projects/enumerrans/enumerrans-web/src/components/numbers-page/components/number-entry/number-entry.tsx:40]
   ↳ Renders a number as a table row's cells, or as a card, with its fields and tags.
  └─> map(…)(slug: string): JSX.Element [projects/enumerrans/enumerrans-web/src/components/numbers-page/components/number-entry/number-entry.tsx:73]
    └─> find(…)(field: { slug: string; value: number | null; }): boolean [projects/enumerrans/enumerrans-web/src/components/numbers-page/components/number-entry/number-entry.tsx:79]
```

**7. `IndexPage`** — depth ≥ 3 · orphan-root

```text
🚀 IndexPage(): ReactNode [projects/enumerrans/enumerrans-web/src/routes/index.tsx:59]
   ↳ Renders the landing page's heading.
  └─> useCatalogQuery(…): TCatalog [projects/common/presentation/src/components/querying/query-link/hooks/use-catalog-query/use-catalog-query.ts:13]
     ↳ The bar's catalog: what the query names until the attributes are read, then all. Throws a failed read to the route.
    └─> useLoadingCatalog(): UseLoadingCatalogResult [projects/common/presentation/src/components/querying/query-link/hooks/use-loading-catalog/use-loading-catalog.ts:32]
       ↳ Makes the catalog of a query whose attributes are unread, so that its bar shows and changes it meanwhile.
```

**8. `NumberSequence`** — depth ≥ 3 · orphan-root

```text
🚀 NumberSequence(properties: Readonly<NumberSequenceProperties>): ReactNode [projects/enumerrans/enumerrans-web/src/components/number-page/components/number-sequence/number-sequence.tsx:24]
   ↳ Renders one sequence: its terms in order, each stored term linked to its page, and how it ends.
  └─> map(…)(term: number, index: number): { isLast: boolean; key: string; term: number; } [projects/enumerrans/enumerrans-web/src/components/number-page/components/number-sequence/number-sequence.tsx:34]
    └─> filter(…)(earlier: number): boolean [projects/enumerrans/enumerrans-web/src/components/number-page/components/number-sequence/number-sequence.tsx:36]
```

**9. `NumberPage`** — depth ≥ 3 · orphan-root

```text
🚀 NumberPage(properties: Readonly<NumberPageProperties>): ReactNode [projects/enumerrans/enumerrans-web/src/components/number-page/number-page.tsx:36]
   ↳ Renders one number: its fields in the API's order with their notes, its tags, divisors, sequences and partners.
  └─> map(…)(…): JSX.Element | null [projects/enumerrans/enumerrans-web/src/components/number-page/number-page.tsx:71]
    └─> find(…)(option: { slug: string; value: number | null; }): boolean [projects/enumerrans/enumerrans-web/src/components/number-page/number-page.tsx:78]
```

**10. `loader`** — depth 3 · orphan-root

```text
🚀 loader(…): Promise<{ attributes: NumberAttributesQuery["attributes"]["attributes"]; page: NumberQuery["number"]; }> [projects/enumerrans/enumerrans-web/src/routes/numbers/$value.tsx:27]
  └─> readNumberPage(…): Promise<{ attributes: NumberAttributesQuery["attributes"]["attributes"]; page: NumberQuery["number"]; }> [projects/enumerrans/enumerrans-web/src/components/number-page/number-page.utilities.ts:32]
     ↳ The number's page and the attributes, read together. Unknown numbers are not found; unknown attributes are an error.
    └─> then(…)(…): { divisors: Array<number>; partners: Array<number>; tags: Array<string>; value: number; fields: Array<{ slug: string; value: number | null; }>; sequences: Array<{ ending: string; kind: string; terms: Array<number>; }>; } [projects/enumerrans/enumerrans-web/src/components/number-page/number-page.utilities.ts:46]
```

**11. `orderFields`** — depth 2 · orphan-root

```text
🚀 orderFields(…): readonly TField[] [projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-field-order/use-field-order.ts:24]
   ↳ A card's fields, in the selection's order when there is one.
  └─> toSorted(…)(left: TField, right: TField): number [projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-field-order/use-field-order.ts:31]
```

**12. `NumberFields`** — depth ≥ 2 · orphan-root

```text
🚀 NumberFields(properties: Readonly<NumberFieldsProperties>): ReactNode [projects/enumerrans/enumerrans-web/src/components/numbers-page/components/number-entry/components/number-fields/number-fields.tsx:28]
   ↳ Renders a card's fields, each by its name, in the selection's order.
  └─> useResultFormat(): UseResultFormatResult [projects/common/presentation/src/components/querying/query-results/hooks/use-result-format/use-result-format.ts:11]
     ↳ Words and lays out what the results draw.
```

**13. `toUnknownError`** — depth ≥ 2 · orphan-root

```text
🚀 toUnknownError(…): ApiError | undefined [projects/enumerrans/enumerrans-web/src/components/numbers-page/components/numbers-query-bar/hooks/use-numbers-shape/use-numbers-shape.ts:125]
   ↳ A slug the query names that the catalog lacks, as the API's error.
  └─> some(…)({ slug }: NumbersCatalogView): boolean [projects/enumerrans/enumerrans-web/src/components/numbers-page/components/numbers-query-bar/hooks/use-numbers-shape/use-numbers-shape.ts:132]
```

**14. `RouteFailure`** — depth ≥ 2 · orphan-root

```text
🚀 RouteFailure(properties: Readonly<RouteFailureProperties>): ReactNode [projects/enumerrans/enumerrans-web/src/components/route-failure/route-failure.tsx:22]
   ↳ Renders why a route's read failed.
  └─> useNumbersFailure(): UseNumbersFailureResult [projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-failure/use-numbers-failure.ts:15]
     ↳ Words an unknown number read and offers a way back.
```

**15. `loader`** — depth 2 · orphan-root

```text
🚀 loader(…): void [projects/enumerrans/enumerrans-web/src/routes/index.tsx:36]
  └─> catch(…)(): void [projects/enumerrans/enumerrans-web/src/routes/index.tsx:38]
```

**16. `NumberList`** — depth 2 · orphan-root

```text
🚀 NumberList(properties: Readonly<NumberListProperties>): ReactNode [projects/enumerrans/enumerrans-web/src/components/number-page/components/number-list/number-list.tsx:20]
   ↳ Renders numbers as a row of links.
  └─> map(…)(value: number): JSX.Element [projects/enumerrans/enumerrans-web/src/components/number-page/components/number-list/number-list.tsx:42]
```

**17. `failMissingNumber`** — depth 2 · orphan-root

```text
🚀 failMissingNumber(error: unknown): never [projects/enumerrans/enumerrans-web/src/components/number-page/number-page.utilities.ts:83]
   ↳ Turns a failed number read into not found when the API does not know the number, and rethrows anything else.
  └─> failNotFound(): never [projects/enumerrans/enumerrans-web/src/components/number-page/number-page.utilities.ts:24]
     ↳ Makes the router answer not found, so the route renders its not-found view.
```

**18. `NumberNotFound`** — depth 2 · orphan-root

```text
🚀 NumberNotFound(): ReactNode [projects/enumerrans/enumerrans-web/src/routes/numbers/$value.tsx:38]
   ↳ Renders why the page is not found: the number is outside the stored range or the API does not know it.
  └─> toNumberValue(parameter: string): number | undefined [projects/enumerrans/enumerrans-web/src/components/number-page/number-page.utilities.ts:70]
     ↳ The number a route's parameter names, or undefined when it names none the page serves.
```

**19. `getRouter`** — depth 2 · orphan-root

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
| `useNumbersQuery` | 5 | `useQueryCatalog`, `useQuerySlices`, `useNumbersShape`, `useResults`, `useOpenPaths` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-query/use-numbers-query.ts:22` |
| `NumberPage` | 5 | `useResultFormat`, `useQueryCatalog`, `map(…)`, `map(…)`, `map(…)` | `projects/enumerrans/enumerrans-web/src/components/number-page/number-page.tsx:36` |
| `NumberFields` | 4 | `useResultFormat`, `useQueryCatalog`, `useFieldOrder`, `map(…)` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/components/number-entry/components/number-fields/number-fields.tsx:28` |

<details>
<summary>28 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `NumberEntry` | 4 | `useResultFormat`, `useQueryCatalog`, `map(…)`, `map(…)` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/components/number-entry/number-entry.tsx:40` |
| `toQueryDefaults` | 3 | `find(…)`, `expandFacets`, `toGroupingFacets` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/components/numbers-query-bar/hooks/use-numbers-shape/use-numbers-shape.ts:66` |
| `toShown` | 3 | `toQueryDefaults`, `toColumns`, `toTableColumns` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/components/numbers-query-bar/hooks/use-numbers-shape/use-numbers-shape.ts:81` |
| `NumbersPage` | 3 | `useNumbersFailure`, `useNumbersReads`, `useNumbersQuery` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/numbers-page.tsx:37` |
| `validateNumbersSearch` | 3 | `readQuery`, `map(…)`, `latestSortFacets` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/numbers-page.utilities.ts:38` |
| `latestSortFacets` | 3 | `findLastIndex(…)`, `findLastIndex(…)`, `filter(…)` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/numbers-page.utilities.ts:54` |
| `NumberSequence` | 3 | `useStoredNumber`, `map(…)`, `map(…)` | `projects/enumerrans/enumerrans-web/src/components/number-page/components/number-sequence/number-sequence.tsx:24` |
| `toUnknownError` | 2 | `some(…)`, `ApiError.constructor` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/components/numbers-query-bar/hooks/use-numbers-shape/use-numbers-shape.ts:125` |
| `toApiQuery` | 2 | `toQueryInput`, `resolveView` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-reads/use-numbers-reads.ts:104` |
| `RouteFailure` | 2 | `useNumbersFailure`, `toError` | `projects/enumerrans/enumerrans-web/src/components/route-failure/route-failure.tsx:22` |
| `loader` | 2 | `catch(…)`, `toCatalogOptions` | `projects/enumerrans/enumerrans-web/src/routes/index.tsx:36` |
| `IndexPage` | 2 | `useCatalogQuery`, `toCatalogOptions` | `projects/enumerrans/enumerrans-web/src/routes/index.tsx:59` |
| `readNumberPage` | 2 | `then(…)`, `then(…)` | `projects/enumerrans/enumerrans-web/src/components/number-page/number-page.utilities.ts:32` |
| `readValueParameter` | 2 | `toNumberValue`, `failNotFound` | `projects/enumerrans/enumerrans-web/src/components/number-page/number-page.utilities.ts:63` |
| `failMissingNumber` | 2 | `failNotFound`, `toError` | `projects/enumerrans/enumerrans-web/src/components/number-page/number-page.utilities.ts:83` |
| `loader` | 2 | `readNumberPage`, `readValueParameter` | `projects/enumerrans/enumerrans-web/src/routes/numbers/$value.tsx:27` |
| `orderFields` | 1 | `toSorted(…)` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-field-order/use-field-order.ts:24` |
| `map(…)` | 1 | `find(…)` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/components/number-entry/number-entry.tsx:73` |
| `toGroupingFacets` | 1 | `find(…)` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/components/numbers-query-bar/hooks/use-numbers-shape/use-numbers-shape.ts:54` |
| `toTableColumns` | 1 | `map(…)` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/components/numbers-query-bar/hooks/use-numbers-shape/use-numbers-shape.ts:109` |
| `readFacet` | 1 | `toApiQuery` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-reads/use-numbers-reads.ts:39` |
| `readRows` | 1 | `toApiQuery` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-reads/use-numbers-reads.ts:66` |
| `resolveView` | 1 | `find(…)` | `projects/enumerrans/enumerrans-web/src/components/numbers-page/hooks/use-numbers-reads/use-numbers-reads.ts:84` |
| `NumberList` | 1 | `map(…)` | `projects/enumerrans/enumerrans-web/src/components/number-page/components/number-list/number-list.tsx:20` |
| `map(…)` | 1 | `filter(…)` | `projects/enumerrans/enumerrans-web/src/components/number-page/components/number-sequence/number-sequence.tsx:34` |
| `map(…)` | 1 | `find(…)` | `projects/enumerrans/enumerrans-web/src/components/number-page/number-page.tsx:71` |
| `NumberNotFound` | 1 | `toNumberValue` | `projects/enumerrans/enumerrans-web/src/routes/numbers/$value.tsx:38` |
| `getRouter` | 1 | `createQueryClient` | `projects/enumerrans/enumerrans-web/src/router.tsx:12` |

</details>
<!-- callidescope:end -->
