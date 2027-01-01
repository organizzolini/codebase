<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/meanderaw/meanderaw-web`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 85 |
| Files | 40 |
| Calls traced | 62 |
| Call stacks | 18 |
| Deepest stack | 5 |
| Stacks through recursion | 0 |
| Unfollowable calls | 17 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 6 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `IndexPage`** — depth ≥ 5 · declared

```text
🚀 IndexPage(): ReactNode [projects/meanderaw/meanderaw-web/src/routes/index.tsx:81]
   ↳ Renders the landing page's heading.
  └─> useMeandersQuery(…): UseMeandersQueryResult [projects/meanderaw/meanderaw-web/src/components/meanders-page/hooks/use-meanders-query/use-meanders-query.ts:25]
     ↳ The link's query as the page shows it, and a change to it as the link keeps it.
    └─> useResults(noun: string, value: QueryState): UseResultsResult [projects/common/presentation/src/components/querying/query-results/hooks/use-results/use-results.ts:19]
       ↳ What a page of results remembers, and the total of the query it shows: on the first drawing too, if the client holds it.
      └─> toQueryInput(state: QueryState, pageSizes?: readonly number[]): QueryInputShape [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:68]
         ↳ The query as the API takes it: no layout or display, the page named, and the slices copied as plain mutable lists.
        └─> listSortFacets(facets: readonly QuerySortFacet[], isScored: boolean): QuerySortFacet[] [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:44]
           ↳ The sort facets, less relevance while nothing is scored.
```

**2. `readFacet`** — depth 4 · orphan-root

```text
🚀 readFacet(…): Promise<QueryFacetAnswer> [projects/meanderaw/meanderaw-web/src/components/meanders-page/hooks/use-meanders-reads/use-meanders-reads.ts:39]
   ↳ One page of the headings at a path.
  └─> toApiQuery(state: QueryState): QueryInput [projects/meanderaw/meanderaw-web/src/components/meanders-page/hooks/use-meanders-reads/use-meanders-reads.ts:76]
     ↳ The API's query for a page: the state less what only the site keeps.
    └─> toQueryInput(state: QueryState, pageSizes?: readonly number[]): QueryInputShape [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:68]
       ↳ The query as the API takes it: no layout or display, the page named, and the slices copied as plain mutable lists.
      └─> listSortFacets(facets: readonly QuerySortFacet[], isScored: boolean): QuerySortFacet[] [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:44]
         ↳ The sort facets, less relevance while nothing is scored.
```

**3. `readRows`** — depth 4 · orphan-root

```text
🚀 readRows(…): Promise<QueryRowsAnswer<{ code: string; columns: number; id: string; repeats: number; rows: number; svg: string; attributes: Array<{ slug: string; values: Array<string>; }>; }>> [projects/meanderaw/meanderaw-web/src/components/meanders-page/hooks/use-meanders-reads/use-meanders-reads.ts:59]
   ↳ One page of the meanders at a path.
  └─> toApiQuery(state: QueryState): QueryInput [projects/meanderaw/meanderaw-web/src/components/meanders-page/hooks/use-meanders-reads/use-meanders-reads.ts:76]
     ↳ The API's query for a page: the state less what only the site keeps.
    └─> toQueryInput(state: QueryState, pageSizes?: readonly number[]): QueryInputShape [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:68]
       ↳ The query as the API takes it: no layout or display, the page named, and the slices copied as plain mutable lists.
      └─> listSortFacets(facets: readonly QuerySortFacet[], isScored: boolean): QuerySortFacet[] [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:44]
         ↳ The sort facets, less relevance while nothing is scored.
```

<details>
<summary>15 more call stacks</summary>

**4. `toQueryCatalog`** — depth 4 · orphan-root

```text
🚀 toQueryCatalog(api: ApiAttributes): MeandersCatalog [projects/meanderaw/meanderaw-web/src/components/meanders-page/meanders-page.utilities.ts:36]
   ↳ The query bar's catalog from the API's rows.
  └─> toDefaults({ attributes }: ApiAttributes): MeandersDefaults [projects/meanderaw/meanderaw-web/src/components/meanders-page/meanders-page.utilities.ts:71]
     ↳ What the API's flags select, group and sort by.
    └─> slugsOf(…): string[] [projects/meanderaw/meanderaw-web/src/components/meanders-page/meanders-page.utilities.ts:73]
      └─> map(…)(…): string [projects/meanderaw/meanderaw-web/src/components/meanders-page/meanders-page.utilities.ts:75]
```

**5. `validateMeandersSearch`** — depth 4 · orphan-root

```text
🚀 validateMeandersSearch(search: Record<string, unknown>): QueryState [projects/meanderaw/meanderaw-web/src/components/meanders-page/meanders-page.utilities.ts:59]
   ↳ Reads the query out of a link's search.
  └─> readQuery(…): QueryState [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:36]
     ↳ Reads the query out of a link's search, dropping what is invalid or too long.
    └─> fitOpen(value: QueryState): QueryState [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:14]
       ↳ The query with only the first open paths the link has room for.
      └─> toEncodedLength(text: string): number [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:116]
         ↳ How long text is once written into a link's search.
```

**6. `MeanderEntry`** — depth ≥ 3 · orphan-root

```text
🚀 MeanderEntry(properties: Readonly<MeanderEntryProperties>): ReactNode [projects/meanderaw/meanderaw-web/src/components/meanders-page/components/meander-entry/meander-entry.tsx:30]
   ↳ Renders a meander as a table row's cells, or as a card: its drawing, code and fields.
  └─> useMeanderDrawing(…): UseMeanderDrawingResult [projects/meanderaw/meanderaw-web/src/components/meanders-page/hooks/use-meander-drawing/use-meander-drawing.ts:7]
     ↳ A meander's one repeat from the API, tiled into an image.
    └─> from(…)(_: unknown, index: number): string [projects/meanderaw/meanderaw-web/src/components/meanders-page/hooks/use-meander-drawing/use-meander-drawing.ts:25]
```

**7. `MeanderSample`** — depth 3 · orphan-root

```text
🚀 MeanderSample(properties: Readonly<MeanderSampleProperties>): ReactNode [projects/meanderaw/meanderaw-web/src/components/meanders-page/components/meander-results/components/meander-sample/meander-sample.tsx:26]
   ↳ Renders the first meander a heading holds as a small picture of them all, blank until it is read.
  └─> useMeanderDrawing(…): UseMeanderDrawingResult [projects/meanderaw/meanderaw-web/src/components/meanders-page/hooks/use-meander-drawing/use-meander-drawing.ts:7]
     ↳ A meander's one repeat from the API, tiled into an image.
    └─> from(…)(_: unknown, index: number): string [projects/meanderaw/meanderaw-web/src/components/meanders-page/hooks/use-meander-drawing/use-meander-drawing.ts:25]
```

**8. `EquationTerm`** — depth ≥ 3 · orphan-root

```text
🚀 EquationTerm(properties: Readonly<EquationTermProperties>): ReactNode [projects/meanderaw/meanderaw-web/src/components/meanders-page/components/meander-results/components/pattern-equation/components/equation-term/equation-term.tsx:27]
   ↳ Renders an attribute an equation names, which says what it is when pointed at, focused or tapped.
  └─> useTapTooltip(): UseTapTooltipResult [projects/common/presentation/src/components/querying/query-strip/components/query-facet/components/query-facet-locked/hooks/use-tap-tooltip/use-tap-tooltip.ts:16]
     ↳ Lets a tap open and close a tooltip, which by itself answers only a mouse and the keyboard.
    └─> useCallback(…)(next: boolean, { reason }: { reason: string; }): void [projects/common/presentation/src/components/querying/query-strip/components/query-facet/components/query-facet-locked/hooks/use-tap-tooltip/use-tap-tooltip.ts:29]
```

**9. `PatternEquation`** — depth 3 · orphan-root

```text
🚀 PatternEquation(properties: Readonly<PatternEquationProperties>): ReactNode [projects/meanderaw/meanderaw-web/src/components/meanders-page/components/meander-results/components/pattern-equation/pattern-equation.tsx:31]
   ↳ Renders the conditions a meander meets to hold a pattern, read once drawn.
  └─> map(…)(…): JSX.Element [projects/meanderaw/meanderaw-web/src/components/meanders-page/components/meander-results/components/pattern-equation/pattern-equation.tsx:78]
    └─> map(…)({ text }: { attribute: string | null; text: string; }): string [projects/meanderaw/meanderaw-web/src/components/meanders-page/components/meander-results/components/pattern-equation/pattern-equation.tsx:80]
```

**10. `toViews`** — depth 3 · orphan-root

```text
🚀 toViews(catalog: MeandersCatalog, value: QueryState): QueryCatalogOption[] [projects/meanderaw/meanderaw-web/src/components/meanders-page/hooks/use-meanders-views/use-meanders-views.ts:48]
   ↳ A view per value of the viewed attribute, in its order: its filter replaced, everything else in the query kept.
  └─> toViewAttribute({ attributes, defaults, }: MeandersCatalog): Attribute | undefined [projects/meanderaw/meanderaw-web/src/components/meanders-page/hooks/use-meanders-views/use-meanders-views.ts:35]
     ↳ The attribute whose values are the views: the one grouped by unpicked.
    └─> find(…)({ slug }: Attribute): boolean [projects/meanderaw/meanderaw-web/src/components/meanders-page/hooks/use-meanders-views/use-meanders-views.ts:41]
```

**11. `MeanderResults`** — depth ≥ 2 · orphan-root

```text
🚀 MeanderResults(properties: Readonly<MeanderResultsProperties>): ReactNode [projects/meanderaw/meanderaw-web/src/components/meanders-page/components/meander-results/meander-results.tsx:33]
   ↳ Renders what a query finds, under its headings, or why its link cannot be read.
  └─> useMeandersFailure(): UseMeandersFailureResult [projects/meanderaw/meanderaw-web/src/components/meanders-page/hooks/use-meanders-failure/use-meanders-failure.ts:15]
     ↳ Words a refused meanders query and offers a way back.
```

**12. `readRepeats`** — depth 2 · orphan-root

```text
🚀 readRepeats(display: readonly string[]): number [projects/meanderaw/meanderaw-web/src/components/meanders-page/hooks/use-repeats/use-repeats.ts:28]
   ↳ The repeats a link's display names, or the default.
  └─> find(…)(entry: string): boolean [projects/meanderaw/meanderaw-web/src/components/meanders-page/hooks/use-repeats/use-repeats.ts:29]
```

**13. `toDisplay`** — depth 2 · orphan-root

```text
🚀 toDisplay(display: readonly string[], repeats: number): string[] [projects/meanderaw/meanderaw-web/src/components/meanders-page/hooks/use-repeats/use-repeats.ts:41]
   ↳ A link's display at some repeats, the default left out.
  └─> filter(…)(entry: string): boolean [projects/meanderaw/meanderaw-web/src/components/meanders-page/hooks/use-repeats/use-repeats.ts:42]
```

**14. `toResultsShape`** — depth ≥ 2 · orphan-root

```text
🚀 toResultsShape(…): { depth: number; headers: QueryCatalogOption[]; } [projects/meanderaw/meanderaw-web/src/components/meanders-page/hooks/use-results-shape/use-results-shape.ts:33]
   ↳ The table's columns after the carets', and the facets of headings.
  └─> expandFacets(…): string[] [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/attribute-index.utilities.ts:9]
     ↳ A grouping's facets or a sort's fields as the APIs count them: a root as its attributes, disabled too, each once.
```

**15. `toUnknownError`** — depth ≥ 2 · orphan-root

```text
🚀 toUnknownError(…): ApiError | undefined [projects/meanderaw/meanderaw-web/src/components/meanders-page/hooks/use-results-shape/use-results-shape.ts:60]
   ↳ A slug the query names that the catalog lacks, as the API's error.
  └─> some(…)({ slug }: QueryCatalogOption): boolean [projects/meanderaw/meanderaw-web/src/components/meanders-page/hooks/use-results-shape/use-results-shape.ts:67]
```

**16. `handleRepeats`** — depth ≥ 2 · orphan-root

```text
🚀 handleRepeats(next: number): void [projects/meanderaw/meanderaw-web/src/components/meanders-page/hooks/use-meanders-query/use-meanders-query.ts:68]
  └─> handleChange(next: QueryState, options?: QueryNavigationOptions): void [projects/meanderaw/meanderaw-web/src/components/meanders-page/hooks/use-meanders-query/use-meanders-query.ts:58]
```

**17. `loader`** — depth 2 · orphan-root

```text
🚀 loader(…): void [projects/meanderaw/meanderaw-web/src/routes/index.tsx:41]
  └─> catch(…)(): void [projects/meanderaw/meanderaw-web/src/routes/index.tsx:43]
```

**18. `getRouter`** — depth 2 · orphan-root

```text
🚀 getRouter(): Router<typeof routeTree> [projects/meanderaw/meanderaw-web/src/router.tsx:12]
   ↳ Creates the application router, which TanStack Start calls once per request on the server and once on the client.
  └─> createQueryClient(): QueryClient [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:51]
     ↳ Makes the client that keeps each read, shares those in flight and retries what may pass.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `useMeandersQuery` | 7 | `useQueryCatalog`, `useRepeats`, `useQuerySlices`, `useResultsShape`, `useMeandersViews`, `useResults`, `useOpenPaths` | `projects/meanderaw/meanderaw-web/src/components/meanders-page/hooks/use-meanders-query/use-meanders-query.ts:25` |
| `toViews` | 6 | `toViewAttribute`, `findIndex(…)`, `filter(…)`, `map(…)`, `toSorted(…)`, `flatMap(…)` | `projects/meanderaw/meanderaw-web/src/components/meanders-page/hooks/use-meanders-views/use-meanders-views.ts:48` |
| `MeanderEntry` | 5 | `useQueryCatalog`, `useMeanderDrawing`, `map(…)`, `map(…)`, `map(…)` | `projects/meanderaw/meanderaw-web/src/components/meanders-page/components/meander-entry/meander-entry.tsx:30` |

<details>
<summary>24 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `IndexPage` | 4 | `useCatalogQuery`, `toCatalogOptions`, `useMeandersQuery(…)`, `useMeandersQuery` | `projects/meanderaw/meanderaw-web/src/routes/index.tsx:81` |
| `toQueryCatalog` | 3 | `map(…)`, `flatMap(…)`, `toDefaults` | `projects/meanderaw/meanderaw-web/src/components/meanders-page/meanders-page.utilities.ts:36` |
| `toDefaults` | 3 | `filter(…)`, `slugsOf`, `map(…)` | `projects/meanderaw/meanderaw-web/src/components/meanders-page/meanders-page.utilities.ts:71` |
| `map(…)` | 2 | `find(…)`, `map(…)` | `projects/meanderaw/meanderaw-web/src/components/meanders-page/components/meander-entry/meander-entry.tsx:42` |
| `MeanderSample` | 2 | `useMeandersReads`, `useMeanderDrawing` | `projects/meanderaw/meanderaw-web/src/components/meanders-page/components/meander-results/components/meander-sample/meander-sample.tsx:26` |
| `PatternEquation` | 2 | `map(…)`, `map(…)` | `projects/meanderaw/meanderaw-web/src/components/meanders-page/components/meander-results/components/pattern-equation/pattern-equation.tsx:31` |
| `map(…)` | 2 | `map(…)`, `map(…)` | `projects/meanderaw/meanderaw-web/src/components/meanders-page/components/meander-results/components/pattern-equation/pattern-equation.tsx:78` |
| `MeanderResults` | 2 | `useMeandersFailure`, `useMeandersReads` | `projects/meanderaw/meanderaw-web/src/components/meanders-page/components/meander-results/meander-results.tsx:33` |
| `flatMap(…)` | 2 | `map(…)`, `filter(…)` | `projects/meanderaw/meanderaw-web/src/components/meanders-page/hooks/use-meanders-views/use-meanders-views.ts:67` |
| `toResultsShape` | 2 | `expandFacets`, `map(…)` | `projects/meanderaw/meanderaw-web/src/components/meanders-page/hooks/use-results-shape/use-results-shape.ts:33` |
| `toUnknownError` | 2 | `some(…)`, `ApiError.constructor` | `projects/meanderaw/meanderaw-web/src/components/meanders-page/hooks/use-results-shape/use-results-shape.ts:60` |
| `validateMeandersSearch` | 2 | `readQuery`, `map(…)` | `projects/meanderaw/meanderaw-web/src/components/meanders-page/meanders-page.utilities.ts:59` |
| `slugsOf` | 2 | `map(…)`, `filter(…)` | `projects/meanderaw/meanderaw-web/src/components/meanders-page/meanders-page.utilities.ts:73` |
| `loader` | 2 | `catch(…)`, `toCatalogOptions` | `projects/meanderaw/meanderaw-web/src/routes/index.tsx:41` |
| `readFacet` | 1 | `toApiQuery` | `projects/meanderaw/meanderaw-web/src/components/meanders-page/hooks/use-meanders-reads/use-meanders-reads.ts:39` |
| `readRows` | 1 | `toApiQuery` | `projects/meanderaw/meanderaw-web/src/components/meanders-page/hooks/use-meanders-reads/use-meanders-reads.ts:59` |
| `toApiQuery` | 1 | `toQueryInput` | `projects/meanderaw/meanderaw-web/src/components/meanders-page/hooks/use-meanders-reads/use-meanders-reads.ts:76` |
| `useMeanderDrawing` | 1 | `from(…)` | `projects/meanderaw/meanderaw-web/src/components/meanders-page/hooks/use-meander-drawing/use-meander-drawing.ts:7` |
| `EquationTerm` | 1 | `useTapTooltip` | `projects/meanderaw/meanderaw-web/src/components/meanders-page/components/meander-results/components/pattern-equation/components/equation-term/equation-term.tsx:27` |
| `toViewAttribute` | 1 | `find(…)` | `projects/meanderaw/meanderaw-web/src/components/meanders-page/hooks/use-meanders-views/use-meanders-views.ts:35` |
| `readRepeats` | 1 | `find(…)` | `projects/meanderaw/meanderaw-web/src/components/meanders-page/hooks/use-repeats/use-repeats.ts:28` |
| `toDisplay` | 1 | `filter(…)` | `projects/meanderaw/meanderaw-web/src/components/meanders-page/hooks/use-repeats/use-repeats.ts:41` |
| `handleRepeats` | 1 | `handleChange` | `projects/meanderaw/meanderaw-web/src/components/meanders-page/hooks/use-meanders-query/use-meanders-query.ts:68` |
| `getRouter` | 1 | `createQueryClient` | `projects/meanderaw/meanderaw-web/src/router.tsx:12` |

</details>
<!-- callidescope:end -->
