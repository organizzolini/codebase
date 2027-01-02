<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/common/presentation`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 967 |
| Files | 309 |
| Calls traced | 735 |
| Call stacks | 220 |
| Deepest stack | 3 |
| Stacks through recursion | 0 |
| Unfollowable calls | 491 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 3 |
| `maximumCallableBreadth` | 7 |

### Call stacks (depth)

**1. `QueryMenuTree`** — depth ≥ 3 · exported

```text
🚀 QueryMenuTree(properties: Readonly<QueryMenuTreeProperties>): ReactNode [projects/common/presentation/src/components/querying/query-menu-tree/query-menu-tree.tsx:66]
   ↳ Renders a searchable tree of options: a press picks or runs a leaf, or opens a branch.
  └─> useQueryMenuColumns(…): UseQueryMenuColumnsResult [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-query-menu-columns/use-query-menu-columns.ts:14]
     ↳ Holds the one branch open in each column: at first the pick's, else one open by default, else the first there is.
    └─> useMenuRows(): UseMenuRowsResult [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-rows/use-menu-rows.ts:20]
       ↳ Lists and nests a menu tree's rows.
```

**2. `readQuery`** — depth 3 · exported

```text
🚀 readQuery(…): QueryState [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:36]
   ↳ Reads the query out of a link's search, dropping what is invalid or too long.
  └─> fitOpen(value: QueryState): QueryState [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:14]
     ↳ The query with only the first open paths the link has room for.
    └─> toEncodedLength(text: string): number [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:116]
       ↳ How long text is once written into a link's search.
```

**3. `QueryPager`** — depth 3 · exported

```text
🚀 QueryPager(properties: Readonly<QueryPagerProperties>): ReactNode [projects/common/presentation/src/components/querying/query-pager/query-pager.tsx:38]
   ↳ Renders a pager as one facet: a step back, the rows shown, opening the sizes and pages, and a step on.
  └─> toStep(name: string, arrow: string, next: number | undefined): ReactElement [projects/common/presentation/src/components/querying/query-pager/query-pager.tsx:58]
    └─> toPart(button: ReactElement): ReactElement [projects/common/presentation/src/components/querying/query-pager/query-pager.tsx:49]
```

<details>
<summary>217 more call stacks</summary>

**4. `QueryStrip`** — depth ≥ 3 · exported

```text
🚀 QueryStrip(properties: Readonly<QueryStripProperties>): ReactNode [projects/common/presentation/src/components/querying/query-strip/query-strip.tsx:58]
   ↳ Renders a strip: an opener with its menu, joined to a button per facet.
  └─> useFacetKeys(ids: readonly string[]): UseFacetKeysResult [projects/common/presentation/src/components/querying/query-strip/hooks/use-facet-keys/use-facet-keys.ts:12]
     ↳ Keys facets so that one moved or replaced stays mounted, keeping its focus.
    └─> every(…)(id: string, index: number): boolean [projects/common/presentation/src/components/querying/query-strip/hooks/use-facet-keys/use-facet-keys.ts:19]
```

**5. `QueryBar`** — depth ≥ 3 · exported

```text
🚀 QueryBar(properties: Readonly<QueryBarProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/query-bar.tsx:101]
   ↳ Renders the query bar: a search box, then the strips over one query, or a sheet in their place.
  └─> useSheetCatalog(options: Readonly<UseSheetCatalogOptions>): UseSheetCatalogResult [projects/common/presentation/src/components/querying/query-bar/components/arrangement-sheet/hooks/use-sheet-catalog/use-sheet-catalog.ts:15]
     ↳ What the screen has room to offer, and whether a phone, or Compact query controls, draws the sheet in the strips' place.
    └─> withoutGrid(layouts: readonly QueryCatalogOption[]): QueryCatalogOption[] [projects/common/presentation/src/components/querying/query-bar/components/arrangement-sheet/hooks/use-sheet-catalog/use-sheet-catalog.ts:49]
       ↳ The layouts but the grid, in whichever branch it is.
```

**6. `readLinkFiltering`** — depth 3 · exported

```text
🚀 readLinkFiltering(link: string): QueryInputShape["filtering"] [projects/common/presentation/src/components/querying/query-link/components/query-language/query-language.utilities.ts:11]
   ↳ The filter a query string holds, less a current period's days; nothing when it has none besides days, or cannot be read.
  └─> toQueryInput(state: QueryState, pageSizes?: readonly number[]): QueryInputShape [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:68]
     ↳ The query as the API takes it: no layout or display, the page named, and the slices copied as plain mutable lists.
    └─> listSortFacets(facets: readonly QuerySortFacet[], isScored: boolean): QuerySortFacet[] [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:44]
       ↳ The sort facets, less relevance while nothing is scored.
```

**7. `useStatedQuery`** — depth ≥ 3 · exported

```text
🚀 useStatedQuery(): UseStatedQueryResult [projects/common/presentation/src/components/querying/query-link/hooks/use-stated-query/use-stated-query.ts:13]
   ↳ Writes a query as a link states it: defaults and empty parts left out.
  └─> useCallback(…)(…): { pagination: { page: number; size: TSize; } | undefined; selecting: { attributes: readonly string[]; metrics?: readonly string[] | undefined; } | undefined; sorting: { facets: QuerySortFacet[]; } | undefined; } [projects/common/presentation/src/components/querying/query-link/hooks/use-stated-query/use-stated-query.ts:44]
    └─> filter(…)({ field }: QuerySortFacet): boolean [projects/common/presentation/src/components/querying/query-link/hooks/use-stated-query/use-stated-query.ts:48]
```

**8. `useResults`** — depth ≥ 3 · exported

```text
🚀 useResults(noun: string, value: QueryState): UseResultsResult [projects/common/presentation/src/components/querying/query-results/hooks/use-results/use-results.ts:19]
   ↳ What a page of results remembers, and the total of the query it shows: on the first drawing too, if the client holds it.
  └─> toQueryInput(state: QueryState, pageSizes?: readonly number[]): QueryInputShape [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:68]
     ↳ The query as the API takes it: no layout or display, the page named, and the slices copied as plain mutable lists.
    └─> listSortFacets(facets: readonly QuerySortFacet[], isScored: boolean): QuerySortFacet[] [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:44]
       ↳ The sort facets, less relevance while nothing is scored.
```

**9. `QueryResults`** — depth ≥ 3 · exported

```text
🚀 QueryResults<TRow>(properties: Readonly<QueryResultsProperties<TRow>>): ReactNode [projects/common/presentation/src/components/querying/query-results/query-results.tsx:43]
   ↳ Renders the results of a query as one table, or cards, under lazy headings when grouped.
  └─> toQueryInput(state: QueryState, pageSizes?: readonly number[]): QueryInputShape [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:68]
     ↳ The query as the API takes it: no layout or display, the page named, and the slices copied as plain mutable lists.
    └─> listSortFacets(facets: readonly QuerySortFacet[], isScored: boolean): QuerySortFacet[] [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:44]
       ↳ The sort facets, less relevance while nothing is scored.
```

**10. `listRows`** — depth 3 · orphan-root

```text
🚀 listRows(…): QueryMenuDrawn [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-rows/use-menu-rows.ts:216]
   ↳ The rows to draw: open branches as a tree, or a search's first matches.
  └─> listOpenRows(items: readonly QueryMenuNode[], open: readonly string[]): QueryMenuRow[] [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-rows/use-menu-rows.ts:144]
     ↳ A row per node, followed by its children's while it is open.
    └─> toHeaded(nodes: readonly QueryMenuNode[]): Pick<QueryMenuRow, "heading" | "node">[] [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-rows/use-menu-rows.ts:294]
       ↳ Neighbors, each with the heading it is the first under.
```

**11. `QueryOptionLine`** — depth ≥ 3 · orphan-root

```text
🚀 QueryOptionLine(properties: Readonly<QueryOptionLineProperties>): ReactNode [projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/components/query-option-line/query-option-line.tsx:40]
   ↳ Renders a row's own line: its mark, icon, name, note, input, trailing text or count, and links.
  └─> useInputTabStop(isTabbable: boolean): UseInputTabStopResult [projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/components/query-option-line/hooks/use-input-tab-stop/use-input-tab-stop.ts:10]
     ↳ Returns the ref of a row's controls, which join the tab order only while tabbable.
    └─> useEffect(…)(): void [projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/components/query-option-line/hooks/use-input-tab-stop/use-input-tab-stop.ts:23]
```

**12. `readColumnKey`** — depth ≥ 3 · orphan-root

```text
🚀 readColumnKey(…): QueryMenuColumnAction | undefined [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-keys/use-menu-keys.ts:106]
   ↳ What a key does on a row of a column: Up and Down stay in it, Right and Left leave it.
  └─> toColumnStep(…): string | undefined [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-keys/use-menu-keys.ts:175]
     ↳ The row a key moves to in its column, or out to the branch it belongs to.
    └─> filter(…)({ parent }: QueryMenuRow): boolean [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-keys/use-menu-keys.ts:180]
```

**13. `QueryOption`** — depth ≥ 3 · orphan-root

```text
🚀 QueryOption(properties: Readonly<QueryOptionProperties>): ReactNode [projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/query-option.tsx:34]
   ↳ Renders one row of a menu's tree, then the rows beneath it when it is open, as its group.
  └─> useQueryOptionHandlers(…): UseQueryOptionHandlersResult [projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/hooks/use-query-option-handlers/use-query-option-handlers.ts:22]
     ↳ Tells a row's own clicks, focus and keys from those of what it holds.
    └─> useMenuKeys(): UseMenuKeysResult [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-keys/use-menu-keys.ts:21]
       ↳ Reads what a key or press does to a menu row.
```

**14. `QueryMenuColumns`** — depth ≥ 3 · orphan-root

```text
🚀 QueryMenuColumns(properties: Readonly<QueryMenuColumnsProperties>): ReactNode [projects/common/presentation/src/components/querying/query-menu-tree/components/query-menu-columns/query-menu-columns.tsx:28]
   ↳ Renders a menu's rows in columns, each open branch's beside it, sharing a narrow menu's width so that it never scrolls…
  └─> map(…)({ branch, rows: column }: QueryMenuColumn): JSX.Element [projects/common/presentation/src/components/querying/query-menu-tree/components/query-menu-columns/query-menu-columns.tsx:56]
    └─> map(…)(row: QueryMenuRow): JSX.Element [projects/common/presentation/src/components/querying/query-menu-tree/components/query-menu-columns/query-menu-columns.tsx:65]
```

**15. `toLinkedViews`** — depth ≥ 3 · orphan-root

```text
🚀 toLinkedViews(…): QueryCatalogNodeOption[] [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/view-strip/hooks/use-shown-view/use-shown-view.ts:121]
   ↳ The views, each row drawn as a link where one is given.
  └─> toViewed(…): QueryState [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/view-strip/hooks/use-shown-view/use-shown-view.ts:212]
     ↳ The query with a view's slices in place of its own, but for required rules the view names none of.
    └─> listOwnRules(…): QueryFilterRule[] [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/view-strip/hooks/use-shown-view/use-shown-view.ts:80]
       ↳ The required rules on attributes a view has no rule of its own on.
```

**16. `findUnknownSlug`** — depth 3 · orphan-root

```text
🚀 findUnknownSlug(catalog: QueryCatalog, value: QueryState): QueryUnknownSlug | undefined [projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:86]
   ↳ The first slug the query names that the catalog lacks, so that no read is made for it.
  └─> listNamedSlugs(…): { kind: string; known: readonly QueryCatalogOption[]; slugs: readonly string[]; }[] [projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:143]
     ↳ Every slug the query names, by the kind of catalog option it must be.
    └─> toOffered(…): Record<"filter" | "group" | "select" | "sort", QueryCatalogOption[]> [projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:237]
       ↳ What each strip offers: its attributes, and for sorting the extra sorts.
```

**17. `toChosen`** — depth 3 · orphan-root

```text
🚀 toChosen(…): QueryState [projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:178]
   ↳ A changed query less the defaults drawn with it, if read; a view's removed sort becomes no facets.
  └─> toUnreadChosen(next: QueryState, previous: QueryState): QueryState [projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:298]
     ↳ A changed query whose defaults are unread: an empty slice says something was removed only where the link named it.
    └─> isRanked({ sorting }: QueryState): boolean [projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:118]
       ↳ Whether relevance alone sorts a query.
```

**18. `withRequiredFilters`** — depth ≥ 3 · orphan-root

```text
🚀 withRequiredFilters(…): QueryState [projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:340]
   ↳ The query with each required filter's default it lacks, else itself. Without its own filter, it starts from its view's.
  └─> listMissingRules(…): QueryFilterRule[] [projects/common/presentation/src/components/querying/query-link/query-rules.utilities.ts:90]
     ↳ The default of each required filter these rules lack.
    └─> isRequiredRule(rule: QueryFilterRule, attributes: readonly RequiredFilter[]): boolean [projects/common/presentation/src/components/querying/query-link/query-rules.utilities.ts:50]
       ↳ Whether a rule meets a required filter: on its attribute, no alternative, finished.
```

**19. `QueryPagerMenu`** — depth ≥ 3 · orphan-root

```text
🚀 QueryPagerMenu(properties: Readonly<QueryPagerMenuProperties>): ReactNode [projects/common/presentation/src/components/querying/query-pager/components/query-pager-menu/query-pager-menu.tsx:34]
   ↳ Renders a pager's menu: the page sizes, then every page, searchable, in branches when many.
  └─> toItems(…): QueryMenuNode[] [projects/common/presentation/src/components/querying/query-pager/components/query-pager-menu/query-pager-menu.tsx:109]
     ↳ Every page, or branches of them, since thousands of rows freeze a browser.
    └─> toLabel(first: number, last: number): string [projects/common/presentation/src/components/querying/query-pager/components/query-pager-menu/query-pager-menu.tsx:144]
       ↳ The rows from one to another, as a menu says them.
```

**20. `FacetActions`** — depth ≥ 3 · orphan-root

```text
🚀 FacetActions(properties: Readonly<FacetActionsProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/facet-actions/facet-actions.tsx:48]
   ↳ Renders the actions of a facet of any attribute strip. A required facet has no Remove, and a required filter no Or….
  └─> toItems(…): (FacetMenuItem | undefined)[] [projects/common/presentation/src/components/querying/query-bar/components/facet-actions/facet-actions.tsx:97]
     ↳ The menu's rows, in order.
    └─> to(next: QueryState): (() => void) | undefined [projects/common/presentation/src/components/querying/query-bar/components/facet-actions/facet-actions.tsx:114]
```

**21. `QueryFacetLocked`** — depth ≥ 3 · orphan-root

```text
🚀 QueryFacetLocked(properties: Readonly<QueryFacetLockedProperties>): ReactNode [projects/common/presentation/src/components/querying/query-strip/components/query-facet/components/query-facet-locked/query-facet-locked.tsx:34]
   ↳ Renders a facet as a button that opens nothing, a tooltip saying why it is locked.
  └─> useTapTooltip(): UseTapTooltipResult [projects/common/presentation/src/components/querying/query-strip/components/query-facet/components/query-facet-locked/hooks/use-tap-tooltip/use-tap-tooltip.ts:16]
     ↳ Lets a tap open and close a tooltip, which by itself answers only a mouse and the keyboard.
    └─> useCallback(…)(next: boolean, { reason }: { reason: string; }): void [projects/common/presentation/src/components/querying/query-strip/components/query-facet/components/query-facet-locked/hooks/use-tap-tooltip/use-tap-tooltip.ts:29]
```

**22. `QueryFacet`** — depth 3 · orphan-root

```text
🚀 QueryFacet(properties: Readonly<QueryFacetProperties>): ReactNode [projects/common/presentation/src/components/querying/query-strip/components/query-facet/query-facet.tsx:35]
   ↳ Renders one facet as joined buttons, each opening a menu; one with actions opens them from its name.
  └─> map(…)(…): ReactElement<unknown, string | JSXElementConstructor<any>> [projects/common/presentation/src/components/querying/query-strip/components/query-facet/query-facet.tsx:147]
    └─> toButton(segment: QueryFacetSegmentModel, arrow?: ReactNode): ReactElement [projects/common/presentation/src/components/querying/query-strip/components/query-facet/query-facet.tsx:52]
```

**23. `observeStripLines`** — depth 3 · orphan-root

```text
🚀 observeStripLines(root: HTMLDivElement): () => void [projects/common/presentation/src/components/querying/query-strip/hooks/use-strip-lines/use-strip-lines.ts:62]
   ↳ Marks which items begin and end a line, again on changes, until unmounted.
  └─> markStripLines(root: HTMLElement): void [projects/common/presentation/src/components/querying/query-strip/hooks/use-strip-lines/use-strip-lines.ts:47]
     ↳ Flags the items that open and close a line, until no opener moves: flagging one drops its join, which can push items…
    └─> setLineFlags(items: readonly HTMLElement[]): boolean [projects/common/presentation/src/components/querying/query-strip/hooks/use-strip-lines/use-strip-lines.ts:87]
       ↳ Writes each item's flags from its top edge; whether any opener changed.
```

**24. `update`** — depth 3 · orphan-root

```text
🚀 update(): void [projects/common/presentation/src/components/querying/query-strip/hooks/use-strip-lines/use-strip-lines.ts:63]
  └─> markStripLines(root: HTMLElement): void [projects/common/presentation/src/components/querying/query-strip/hooks/use-strip-lines/use-strip-lines.ts:47]
     ↳ Flags the items that open and close a line, until no opener moves: flagging one drops its join, which can push items…
    └─> setLineFlags(items: readonly HTMLElement[]): boolean [projects/common/presentation/src/components/querying/query-strip/hooks/use-strip-lines/use-strip-lines.ts:87]
       ↳ Writes each item's flags from its top edge; whether any opener changed.
```

**25. `toRows`** — depth ≥ 3 · orphan-root

```text
🚀 toRows(…): AttributeRowModel[] [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-row/hooks/use-attribute-rows/use-attribute-rows.ts:186]
   ↳ Each node's row: its box, what is picked, and why it cannot be.
  └─> headSections(rows: readonly AttributeRowModel[]): AttributeRowModel[] [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-row/hooks/use-attribute-rows/use-attribute-rows.ts:46]
     ↳ Rows with a heading on each value that starts a section.
    └─> map(…)({ attribute, path, trail }: AttributeRowModel): string | undefined [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-row/hooks/use-attribute-rows/use-attribute-rows.ts:48]
```

**26. `AttributeRow`** — depth ≥ 3 · orphan-root

```text
🚀 AttributeRow(properties: Readonly<AttributeRowProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-row/attribute-row.tsx:57]
   ↳ Renders a row, blocked when ticking it would pass a limit, as a tree item unless drawn another way.
  └─> useBlockedRow(): UseBlockedRowResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-row/hooks/use-blocked-row/use-blocked-row.ts:16]
     ↳ Blocks a row whose tick would pass a limit.
    └─> useQueryCatalog(): UseQueryCatalogResult [projects/common/presentation/src/components/querying/query-link/hooks/use-query-catalog/use-query-catalog.ts:38]
       ↳ Reads the catalog and writes slices of the query.
```

**27. `SheetRow`** — depth ≥ 3 · orphan-root

```text
🚀 SheetRow(properties: Readonly<SheetRowProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/attribute-list/components/sheet-row/sheet-row.tsx:36]
   ↳ Renders a finger-tall row of the sheet: box, name, note, link, count, picks beneath, place and any reason it is blocked.
  └─> map(…)(reference: { href: string; label: string; spoken: string; }): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/attribute-list/components/sheet-row/sheet-row.tsx:150]
    └─> toLink(…): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/attribute-list/components/sheet-row/sheet-row.tsx:183]
       ↳ One of the attribute's references.
```

**28. `DateRow`** — depth ≥ 3 · orphan-root

```text
🚀 DateRow(properties: Readonly<DateRowProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/components/date-row/date-row.tsx:24]
   ↳ Renders the date range as a row: back, its title, forward and Today, the picker opening in place.
  └─> map(…)(part: QueryFacetSegmentModel): JSX.Element [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/components/date-row/date-row.tsx:63]
    └─> map(…)(day: string, at: number): JSX.Element [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/components/date-row/date-row.tsx:88]
```

**29. `PickedList`** — depth ≥ 3 · orphan-root

```text
🚀 PickedList(properties: Readonly<PickedListProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/picked-list.tsx:56]
   ↳ Renders what is picked in order: names open actions, beside operators and values, the parts of an "or" together.
  └─> toGroups(…): { key: string; picks: SheetPick[]; }[] [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/picked-list.tsx:225]
     ↳ The picks, with the parts of each "or" where its first one is.
    └─> toPicks(rules: readonly { either?: string | undefined; field: string; }[]): SheetPick[] [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/picked-list.tsx:268]
       ↳ Each rule or facet as a pick, keyed so that moving keeps it.
```

**30. `SheetAttributes`** — depth ≥ 3 · orphan-root

```text
🚀 SheetAttributes(properties: Readonly<SheetAttributesProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/sheet-attributes.tsx:35]
   ↳ Renders a tab of the sheet: search, what is picked in order, then every attribute under its root's heading.
  └─> useMenuNavigation(…): UseMenuNavigationResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-menu-navigation/use-menu-navigation.ts:24]
     ↳ Keeps what a menu has open and searched, and where the focus goes next.
    └─> useColumnFocus(): UseColumnFocusResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-menu-navigation/hooks/use-column-focus/use-column-focus.ts:15]
       ↳ Moves focus between an attribute menu's columns with the keyboard.
```

**31. `QuerySheet`** — depth ≥ 3 · orphan-root

```text
🚀 QuerySheet(properties: Readonly<QuerySheetProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/query-sheet.tsx:62]
   ↳ Renders the strips as buttons that open a sheet, and a phone's ellipsis that lists them all.
  └─> useSheetRows(): UseSheetRowsResult [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/hooks/use-sheet-rows/use-sheet-rows.ts:16]
     ↳ Puts the attribute strips and the entries in one order, the reverse of the strips'.
    └─> usePickedCount(): UsePickedCountResult [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/hooks/use-picked-count/use-picked-count.ts:10]
       ↳ Counts what the query has picked.
```

**32. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(next: QuerySheetView, button: HTMLElement): void [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/query-sheet.tsx:116]
  └─> toShown(…): Readonly<{ entry?: QuerySheetEntry | undefined; held: string | undefined; }> [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/query-sheet.tsx:234]
     ↳ The entry a view draws, and the name of the button that opens it.
    └─> find(…)({ strip }: QuerySheetRow): boolean [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/query-sheet.tsx:242]
```

**33. `AttributeMenu`** — depth ≥ 3 · orphan-root

```text
🚀 AttributeMenu(properties: Readonly<AttributeMenuProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/attribute-menu.tsx:64]
   ↳ Renders attributes in columns, searched and ticked by pointer or keyboard: roots, their attributes and, in Filter and…
  └─> useMenuNavigation(…): UseMenuNavigationResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-menu-navigation/use-menu-navigation.ts:24]
     ↳ Keeps what a menu has open and searched, and where the focus goes next.
    └─> useColumnFocus(): UseColumnFocusResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-menu-navigation/hooks/use-column-focus/use-column-focus.ts:15]
       ↳ Moves focus between an attribute menu's columns with the keyboard.
```

**34. `AttributeQueryStrip`** — depth ≥ 3 · orphan-root

```text
🚀 AttributeQueryStrip(properties: Readonly<AttributeQueryStripProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/attribute-query-strip.tsx:56]
   ↳ Renders a group, select, sort or filter strip over the attributes: the opener opens their menu, each facet its actions,…
  └─> useStripDrawing(): UseStripDrawingResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-strip-drawing/use-strip-drawing.ts:21]
     ↳ Works out what a strip draws of its catalog and query.
    └─> useQuerySlices(): UseQuerySlicesResult [projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:31]
       ↳ Reads and fills in what a query's slices name.
```

**35. `OptionGroups`** — depth ≥ 3 · orphan-root

```text
🚀 OptionGroups(properties: Readonly<OptionGroupsProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/components/option-groups/option-groups.tsx:38]
   ↳ Renders an attribute's own values, then each step's ready-made ranges, as rows to tick in named groups that open and…
  └─> useOptionGroups(properties: Readonly<UseOptionGroupsProperties>): UseOptionGroupsResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/components/option-groups/hooks/use-option-groups/use-option-groups.ts:30]
     ↳ Gives the groups to tick under an attribute's inputs: its own values, then one for each step that has ready-made ranges.
    └─> toValuesGroup(…): OptionGroupBinding | undefined [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/components/option-groups/hooks/use-option-groups/use-option-groups.ts:254]
       ↳ The group of the attribute's own values, where it lists any.
```

**36. `SearchBox`** — depth ≥ 3 · orphan-root

```text
🚀 SearchBox(properties: Readonly<SearchBoxProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/search-box/search-box.tsx:26]
   ↳ Renders the search box, which writes a rule for each way it searches, any of which may match.
  └─> listWritten(…): ReadonlySet<QueryFilterRule> [projects/common/presentation/src/components/querying/query-bar/components/search-box/search-box.tsx:134]
     ↳ The rules the box writes: its own, less any moved to another attribute.
    └─> map(…)({ field }: QuerySearchWay): string [projects/common/presentation/src/components/querying/query-bar/components/search-box/search-box.tsx:138]
```

**37. `write`** — depth ≥ 3 · orphan-root

```text
🚀 write(typed: string): string | undefined [projects/common/presentation/src/components/querying/query-bar/components/search-box/search-box.tsx:48]
  └─> toSearchRules(…): readonly QueryFilterRule[] [projects/common/presentation/src/components/querying/query-bar/components/search-box/search-box.tsx:164]
     ↳ The rules after a search, or the same ones when it changes nothing.
    └─> findSearchText(written: ReadonlySet<QueryFilterRule>): string [projects/common/presentation/src/components/querying/query-bar/components/search-box/search-box.tsx:123]
       ↳ What the box shows: the first text of the rules it writes.
```

**38. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(…): Promise<TRead> [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:39]
  └─> postOperation(…): Promise<Record<string, unknown>> [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:134]
     ↳ Posts one operation, for its data.
    └─> ApiError.constructor(message: string, code: string | undefined, status?: number): ApiError [projects/common/presentation/src/components/querying/query-client/query-client.constants.ts:9]
```

**39. `toLoadingCatalog`** — depth 3 · orphan-root

```text
🚀 toLoadingCatalog(…): TCatalog [projects/common/presentation/src/components/querying/query-link/hooks/use-loading-catalog/use-loading-catalog.ts:94]
   ↳ The catalog with what the query names in place of the attributes and metrics unread.
  └─> toNamedAttributes(named: NamedPicks): Attribute[] [projects/common/presentation/src/components/querying/query-link/hooks/use-loading-catalog/use-loading-catalog.ts:121]
     ↳ The slugs as attributes, each offered only where it is picked.
    └─> toWords(slug: string): string [projects/common/presentation/src/components/querying/query-link/hooks/use-loading-catalog/use-loading-catalog.ts:176]
       ↳ A slug in words, such as "Event type" for `event-type`.
```

**40. `toDatesSearch`** — depth 3 · orphan-root

```text
🚀 toDatesSearch(…): TSearch [projects/common/presentation/src/components/querying/query-link/hooks/use-date-rules/use-date-rules.ts:67]
   ↳ The link showing these days.
  └─> toDatedRules(…): QueryFilterRule[] [projects/common/presentation/src/components/querying/query-link/hooks/use-date-rules/use-date-rules.ts:53]
     ↳ The rules with the days' one in place of any there was, last; none for no days.
    └─> readRules(filter: readonly QueryFilterRule[] | undefined): QueryFilterRule[] [projects/common/presentation/src/components/querying/query-link/query-rules.utilities.ts:133]
       ↳ A filter's rules but the days: what the strips and the reads take.
```

**41. `changeQuery`** — depth ≥ 3 · orphan-root

```text
🚀 changeQuery(next: QueryState, options: QueryNavigationOptions | undefined): void [projects/common/presentation/src/components/querying/query-link/hooks/use-open-paths/use-open-paths.ts:39]
  └─> fitOpen(value: QueryState): QueryState [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:14]
     ↳ The query with only the first open paths the link has room for.
    └─> toEncodedLength(text: string): number [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:116]
       ↳ How long text is once written into a link's search.
```

**42. `expandAll`** — depth ≥ 3 · orphan-root

```text
🚀 expandAll(level: number): void [projects/common/presentation/src/components/querying/query-link/hooks/use-open-paths/use-open-paths.ts:49]
  └─> fitOpen(value: QueryState): QueryState [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:14]
     ↳ The query with only the first open paths the link has room for.
    └─> toEncodedLength(text: string): number [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:116]
       ↳ How long text is once written into a link's search.
```

**43. `HeadingFacts`** — depth ≥ 3 · orphan-root

```text
🚀 HeadingFacts(properties: Readonly<HeadingFactsProperties>): ReactNode [projects/common/presentation/src/components/querying/query-results/components/heading-facet/components/heading-item/components/heading-facts/heading-facts.tsx:39]
   ↳ Renders what a heading stands for, then its metrics, as words in its button.
  └─> useHeadingProperties(): UseHeadingPropertiesResult [projects/common/presentation/src/components/querying/query-results/components/heading-facet/components/heading-item/components/heading-facts/hooks/use-heading-properties/use-heading-properties.ts:17]
     ↳ Words the properties of what a heading stands for.
    └─> useFacetName(): UseFacetNameResult [projects/common/presentation/src/components/querying/query-bar/components/facet-actions/components/facet-name/hooks/use-facet-name/use-facet-name.ts:27]
       ↳ Words a facet for strips, menus and sheets, and typed values anywhere.
```

**44. `onPointerDown`** — depth ≥ 3 · orphan-root

```text
🚀 onPointerDown(event: PointerEvent<HTMLElement>): void [projects/common/presentation/src/components/querying/query-results/components/result-cards/hooks/use-card-widths/use-card-widths.ts:40]
  └─> findRowEnd(handle: HTMLElement, height: number): HTMLElement | undefined [projects/common/presentation/src/components/querying/query-results/components/result-cards/hooks/use-card-widths/use-card-widths.ts:97]
     ↳ The handle of the card across a handle's gap, at a height, if that card ends its row.
    └─> readColumns(handle: HTMLElement): { gap: number; step: number; } [projects/common/presentation/src/components/querying/query-results/components/result-cards/hooks/use-card-widths/use-card-widths.ts:121]
       ↳ The gap between the columns of a handle's grid, and how far apart they begin.
```

**45. `packResized`** — depth 3 · orphan-root

```text
🚀 packResized(changes: readonly ResizeObserverEntry[]): void [projects/common/presentation/src/components/querying/query-results/components/result-cards/hooks/use-masonry/use-masonry.ts:120]
   ↳ Packs each grid of the cards that changed, and those around it, whose cards grow with it.
  └─> packCards(grid: Element): void [projects/common/presentation/src/components/querying/query-results/components/result-cards/hooks/use-masonry/use-masonry.ts:92]
     ↳ Packs one grid: its cards share a row, each pushed below those above it in its columns.
    └─> measureCards(…): { card: HTMLElement; height: number; width: number; }[] [projects/common/presentation/src/components/querying/query-results/components/result-cards/hooks/use-masonry/use-masonry.ts:71]
       ↳ Each card's width in columns, and how tall it is at that width.
```

**46. `follow`** — depth 3 · orphan-root

```text
🚀 follow({ currentTarget }: Event): void [projects/common/presentation/src/components/querying/query-results/components/results-table/hooks/use-table-sticky/use-table-sticky.ts:51]
   ↳ Moves the header sideways with the rows, and clips them where they are.
  └─> clipRows(body: HTMLElement): void [projects/common/presentation/src/components/querying/query-results/components/results-table/hooks/use-table-sticky/use-table-sticky.ts:30]
     ↳ Hides what of each row is under the headings stuck over it.
    └─> readRows(elements: readonly HTMLElement[], bodyTop: number): StickyRow[] [projects/common/presentation/src/components/querying/query-results/components/results-table/hooks/use-table-sticky/use-table-sticky.ts:76]
       ↳ Where each row is, and the depth of those that are headings.
```

**47. `keepClipped`** — depth 3 · orphan-root

```text
🚀 keepClipped(body: HTMLElement): () => void [projects/common/presentation/src/components/querying/query-results/components/results-table/hooks/use-table-sticky/use-table-sticky.ts:61]
   ↳ Clips a box's rows as they scroll and as they change, until detached.
  └─> clipRows(body: HTMLElement): void [projects/common/presentation/src/components/querying/query-results/components/results-table/hooks/use-table-sticky/use-table-sticky.ts:30]
     ↳ Hides what of each row is under the headings stuck over it.
    └─> readRows(elements: readonly HTMLElement[], bodyTop: number): StickyRow[] [projects/common/presentation/src/components/querying/query-results/components/results-table/hooks/use-table-sticky/use-table-sticky.ts:76]
       ↳ Where each row is, and the depth of those that are headings.
```

**48. `look`** — depth 3 · orphan-root

```text
🚀 look(): void [projects/common/presentation/src/components/querying/query-results/hooks/use-results/hooks/use-held-reads/use-held-reads.ts:61]
   ↳ Scrolls once the heading is settled, or the wait is up.
  └─> findHeadings(kept: string): HTMLElement[] [projects/common/presentation/src/components/querying/query-results/hooks/use-results/hooks/use-held-reads/use-held-reads.ts:31]
     ↳ Every drawing of a path key's heading.
    └─> filter(…)(heading: HTMLElement): boolean [projects/common/presentation/src/components/querying/query-results/hooks/use-results/hooks/use-held-reads/use-held-reads.ts:37]
```

**49. `FacetSkeleton`** — depth ≥ 3 · orphan-root

```text
🚀 FacetSkeleton(properties: Readonly<FacetSkeletonProperties>): ReactNode [projects/common/presentation/src/components/querying/query-results/components/facet-skeleton/facet-skeleton.tsx:47]
   ↳ Renders the shape of a page not yet read, as table rows or cards, hidden from assistive technology.
  └─> map(…)(place: number): JSX.Element [projects/common/presentation/src/components/querying/query-results/components/facet-skeleton/facet-skeleton.tsx:82]
    └─> from(…)(_: unknown, column: number): JSX.Element [projects/common/presentation/src/components/querying/query-results/components/facet-skeleton/facet-skeleton.tsx:103]
```

**50. `FacetFooter`** — depth ≥ 3 · orphan-root

```text
🚀 FacetFooter<TRow>(properties: Readonly<FacetFooterProperties<TRow>>): ReactNode [projects/common/presentation/src/components/querying/query-results/components/facet-footer/facet-footer.tsx:49]
   ↳ Renders what ends a facet: skeletons until read, empty or failed, or an opened heading's pager.
  └─> useHeadingPaging(properties: Readonly<UseHeadingPagingProperties>): UseHeadingPagingResult [projects/common/presentation/src/components/querying/query-link/hooks/use-heading-paging/use-heading-paging.ts:14]
     ↳ Pages an opened heading, telling of a size change so that it can be kept in view.
    └─> useOpenFacets(): UseOpenFacetsResult [projects/common/presentation/src/components/querying/query-link/hooks/use-open-paths/hooks/use-open-facets/use-open-facets.ts:13]
       ↳ Opens, collapses and lists the headings drawn.
```

**51. `ResultsRow`** — depth ≥ 3 · orphan-root

```text
🚀 ResultsRow<TRow>(properties: Readonly<ResultsRowProperties<TRow>>): ReactNode [projects/common/presentation/src/components/querying/query-results/components/results-view/components/results-entries/components/results-row/results-row.tsx:32]
   ↳ Renders one result as a table's row, and what it opens into as a second row.
  └─> useTableRow(): UseTableRowResult [projects/common/presentation/src/components/querying/query-results/components/results-table/hooks/use-table-row/use-table-row.ts:16]
     ↳ Places a table's rows: in by their depth, which a row header takes itself, and stuck when pinned.
    └─> useResultFormat(): UseResultFormatResult [projects/common/presentation/src/components/querying/query-results/hooks/use-result-format/use-result-format.ts:14]
       ↳ Words and lays out what the results draw.
```

**52. `ResultsEntries`** — depth ≥ 3 · orphan-root

```text
🚀 ResultsEntries<TRow>(properties: Readonly<ResultsEntriesProperties<TRow>>): ReactNode [projects/common/presentation/src/components/querying/query-results/components/results-view/components/results-entries/results-entries.tsx:27]
   ↳ Renders a page of rows as the application's cells in table rows, or as its cards.
  └─> map(…)(row: TRow): { key: string; node: ReactNode; } [projects/common/presentation/src/components/querying/query-results/components/results-view/components/results-entries/results-entries.tsx:60]
    └─> toPathKey(path: readonly string[]): string [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:78]
       ↳ The name a heading's path goes by in the query's `open`.
```

**53. `ResultsView`** — depth ≥ 3 · orphan-root

```text
🚀 ResultsView<TRow>(properties: Readonly<ResultsViewProperties<TRow>>): ReactNode [projects/common/presentation/src/components/querying/query-results/components/results-view/results-view.tsx:32]
   ↳ Reads the rows at a path, and draws them as table rows or cards.
  └─> useQueryRead(…): UseQueryReadResult<TAnswer> [projects/common/presentation/src/components/querying/query-results/hooks/use-query-read/use-query-read.ts:15]
     ↳ Reads through the query client. Another page keeps the total while its own answer is awaited.
    └─> useFacetReads(): UseFacetReadsResult [projects/common/presentation/src/components/querying/query-results/hooks/use-query-read/hooks/use-facet-reads/use-facet-reads.ts:15]
       ↳ Finds the total a page's read holds.
```

**54. `HeadingList`** — depth ≥ 3 · orphan-root

```text
🚀 HeadingList<TRow>(properties: Readonly<HeadingListProperties<TRow>>): ReactNode [projects/common/presentation/src/components/querying/query-results/components/heading-facet/components/heading-list/heading-list.tsx:43]
   ↳ Renders the headings read, noting which are drawn, and what ends the facet.
  └─> map(…)(entry: HeadingEntry): { key: string; node: JSX.Element; } [projects/common/presentation/src/components/querying/query-results/components/heading-facet/components/heading-list/heading-list.tsx:66]
    └─> toPathKey(path: readonly string[]): string [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:78]
       ↳ The name a heading's path goes by in the query's `open`.
```

**55. `HeadingFacet`** — depth ≥ 3 · orphan-root

```text
🚀 HeadingFacet<TRow>(properties: Readonly<HeadingFacetProperties<TRow>>): ReactNode [projects/common/presentation/src/components/querying/query-results/components/heading-facet/heading-facet.tsx:32]
   ↳ Reads one grouping facet's headings; an open one draws the next facet, or the rows at the last.
  └─> useQueryRead(…): UseQueryReadResult<TAnswer> [projects/common/presentation/src/components/querying/query-results/hooks/use-query-read/use-query-read.ts:15]
     ↳ Reads through the query client. Another page keeps the total while its own answer is awaited.
    └─> useFacetReads(): UseFacetReadsResult [projects/common/presentation/src/components/querying/query-results/hooks/use-query-read/hooks/use-facet-reads/use-facet-reads.ts:15]
       ↳ Finds the total a page's read holds.
```

**56. `value`** — depth 3 · orphan-root

```text
🚀 value(…): Attribute [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/attribute-menu.fixtures.ts:27]
  └─> toSample(…): Attribute [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/attribute-menu.fixtures.ts:12]
     ↳ An attribute or value that Filter, Group and Sort all offer.
    └─> map(…)([parent, order]: readonly [string, number]): { order: number; slug: string; } [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/attribute-menu.fixtures.ts:22]
```

**57. `toFacetOptions`** — depth 3 · orphan-root

```text
🚀 toFacetOptions(…): QueryPageRead<QueryFacetAnswer> [projects/common/presentation/src/components/querying/query-results/query-results.fixtures.ts:171]
   ↳ Reads one page of the headings at a path as the drawn results do.
  └─> toQueryInput(state: QueryState, pageSizes?: readonly number[]): QueryInputShape [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:68]
     ↳ The query as the API takes it: no layout or display, the page named, and the slices copied as plain mutable lists.
    └─> listSortFacets(facets: readonly QuerySortFacet[], isScored: boolean): QuerySortFacet[] [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:44]
       ↳ The sort facets, less relevance while nothing is scored.
```

**58. `toRowsOptions`** — depth 3 · orphan-root

```text
🚀 toRowsOptions(…): QueryPageRead<QueryRowsAnswer<TRow>> [projects/common/presentation/src/components/querying/query-results/query-results.fixtures.ts:196]
   ↳ Reads one page of the rows at a path as the drawn results do.
  └─> toQueryInput(state: QueryState, pageSizes?: readonly number[]): QueryInputShape [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:68]
     ↳ The query as the API takes it: no layout or display, the page named, and the slices copied as plain mutable lists.
    └─> listSortFacets(facets: readonly QuerySortFacet[], isScored: boolean): QuerySortFacet[] [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:44]
       ↳ The sort facets, less relevance while nothing is scored.
```

**59. `toSettings`** — depth 3 · orphan-root

```text
🚀 toSettings(…): QueryResultsSettings<Item> [projects/common/presentation/src/components/querying/query-results/query-results.fixtures.ts:211]
   ↳ What a facet is drawn with, over fake reads.
  └─> toQueryInput(state: QueryState, pageSizes?: readonly number[]): QueryInputShape [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:68]
     ↳ The query as the API takes it: no layout or display, the page named, and the slices copied as plain mutable lists.
    └─> listSortFacets(facets: readonly QuerySortFacet[], isScored: boolean): QuerySortFacet[] [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:44]
       ↳ The sort facets, less relevance while nothing is scored.
```

**60. `expandGrouping`** — depth 2 · exported

```text
🚀 expandGrouping(…): { facets: string[]; } | undefined [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/attribute-index.utilities.ts:50]
   ↳ The grouping with each root written out as its attributes; none where nothing is left.
  └─> expandFacets(…): string[] [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/attribute-index.utilities.ts:9]
     ↳ A grouping's facets or a sort's fields as the APIs count them: a root as its attributes, disabled too, each once.
```

**61. `expandSorting`** — depth 2 · exported

```text
🚀 expandSorting(…): { facets: TFacet[]; } | undefined [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/attribute-index.utilities.ts:68]
   ↳ The sort with each root written out as its attributes, each once and no more than a sort takes; none where nothing is…
  └─> expandFacets(…): string[] [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/attribute-index.utilities.ts:9]
     ↳ A grouping's facets or a sort's fields as the APIs count them: a root as its attributes, disabled too, each once.
```

**62. `toQueryInput`** — depth 2 · exported

```text
🚀 toQueryInput(state: QueryState, pageSizes?: readonly number[]): QueryInputShape [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:68]
   ↳ The query as the API takes it: no layout or display, the page named, and the slices copied as plain mutable lists.
  └─> listSortFacets(facets: readonly QuerySortFacet[], isScored: boolean): QuerySortFacet[] [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:44]
     ↳ The sort facets, less relevance while nothing is scored.
```

**63. `listChosenRules`** — depth 2 · exported

```text
🚀 listChosenRules(…): QueryFilterRule[] [projects/common/presentation/src/components/querying/query-link/query-rules.utilities.ts:69]
   ↳ The rules a reader chose: all but a required filter's still on its default.
  └─> toRuleKey({ either, field, negated, operator, values, }: QueryFilterRule): string [projects/common/presentation/src/components/querying/query-link/query-rules.utilities.ts:205]
     ↳ What a rule asks, as one key.
```

**64. `listMissingRules`** — depth 2 · exported

```text
🚀 listMissingRules(…): QueryFilterRule[] [projects/common/presentation/src/components/querying/query-link/query-rules.utilities.ts:90]
   ↳ The default of each required filter these rules lack.
  └─> isRequiredRule(rule: QueryFilterRule, attributes: readonly RequiredFilter[]): boolean [projects/common/presentation/src/components/querying/query-link/query-rules.utilities.ts:50]
     ↳ Whether a rule meets a required filter: on its attribute, no alternative, finished.
```

**65. `readDates`** — depth 2 · exported

```text
🚀 readDates(…): readonly [string, string] | undefined [projects/common/presentation/src/components/querying/query-link/query-rules.utilities.ts:111]
   ↳ The days a filter holds, a word standing for its period around the reader's day.
  └─> isRelativePeriod(value: string): value is RelativePeriod [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/date-picker.utilities.ts:10]
     ↳ Whether a value names a current period.
```

**66. `toKnownQuery`** — depth 2 · exported

```text
🚀 toKnownQuery(…): Pick<QueryState, "filtering" | "grouping" | "sorting"> | undefined [projects/common/presentation/src/components/querying/query-link/query-rules.utilities.ts:147]
   ↳ A preset query naming only the attributes there are; none when nothing could meet its rules.
  └─> toKnownRules(…): QueryFilterRule[] | undefined [projects/common/presentation/src/components/querying/query-link/query-rules.utilities.ts:181]
     ↳ The rules naming only known attributes; none when nothing could meet them.
```

**67. `useTapTooltip`** — depth ≥ 2 · exported

```text
🚀 useTapTooltip(): UseTapTooltipResult [projects/common/presentation/src/components/querying/query-strip/components/query-facet/components/query-facet-locked/hooks/use-tap-tooltip/use-tap-tooltip.ts:16]
   ↳ Lets a tap open and close a tooltip, which by itself answers only a mouse and the keyboard.
  └─> useCallback(…)(next: boolean, { reason }: { reason: string; }): void [projects/common/presentation/src/components/querying/query-strip/components/query-facet/components/query-facet-locked/hooks/use-tap-tooltip/use-tap-tooltip.ts:29]
```

**68. `createApiReader`** — depth 2 · exported

```text
🚀 createApiReader({ name, url, }: Readonly<{ name?: string; url: string; }>): QueryApi [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:32]
   ↳ Makes the request function for the GraphQL API at `url`.
  └─> createBatch(api: Api): (read: Omit<WaitingRead, "reject" | "resolve">) => Promise<unknown> [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:81]
     ↳ Makes what reads one path, in one operation with the reads alike started at about the same time.
```

**69. `useCatalogQuery`** — depth ≥ 2 · exported

```text
🚀 useCatalogQuery(…): TCatalog [projects/common/presentation/src/components/querying/query-link/hooks/use-catalog-query/use-catalog-query.ts:13]
   ↳ The bar's catalog: what the query names until the attributes are read, then all. Throws a failed read to the route.
  └─> useLoadingCatalog(): UseLoadingCatalogResult [projects/common/presentation/src/components/querying/query-link/hooks/use-loading-catalog/use-loading-catalog.ts:34]
     ↳ Makes the catalog of a query whose attributes are unread, so that its bar shows and changes it meanwhile.
```

**70. `useOpenPaths`** — depth ≥ 2 · exported

```text
🚀 useOpenPaths(properties: Readonly<UseOpenPathsProperties>): UseOpenPathsResult [projects/common/presentation/src/components/querying/query-link/hooks/use-open-paths/use-open-paths.ts:19]
   ↳ Opens and closes headings as far as the link has room for, saying when it has none left.
  └─> useOpenFacets(): UseOpenFacetsResult [projects/common/presentation/src/components/querying/query-link/hooks/use-open-paths/hooks/use-open-facets/use-open-facets.ts:13]
     ↳ Opens, collapses and lists the headings drawn.
```

**71. `HeadingItem`** — depth ≥ 2 · exported

```text
🚀 HeadingItem(properties: Readonly<HeadingItemProperties>): ReactNode [projects/common/presentation/src/components/querying/query-results/components/heading-facet/components/heading-item/heading-item.tsx:60]
   ↳ Renders one heading, a row or a card; only an open one draws what it holds.
  └─> useResultFormat(): UseResultFormatResult [projects/common/presentation/src/components/querying/query-results/hooks/use-result-format/use-result-format.ts:14]
     ↳ Words and lays out what the results draw.
```

**72. `ResultCards`** — depth ≥ 2 · exported

```text
🚀 ResultCards(properties: Readonly<ResultCardsProperties>): ReactNode [projects/common/presentation/src/components/querying/query-results/components/result-cards/result-cards.tsx:36]
   ↳ Renders the cards of one facet, in rows as a list or packed into columns as a grid.
  └─> useResultFormat(): UseResultFormatResult [projects/common/presentation/src/components/querying/query-results/hooks/use-result-format/use-result-format.ts:14]
     ↳ Words and lays out what the results draw.
```

**73. `useTableRow`** — depth 2 · exported

```text
🚀 useTableRow(): UseTableRowResult [projects/common/presentation/src/components/querying/query-results/components/results-table/hooks/use-table-row/use-table-row.ts:16]
   ↳ Places a table's rows: in by their depth, which a row header takes itself, and stuck when pinned.
  └─> useResultFormat(): UseResultFormatResult [projects/common/presentation/src/components/querying/query-results/hooks/use-result-format/use-result-format.ts:14]
     ↳ Words and lays out what the results draw.
```

**74. `ResultsTable`** — depth 2 · exported

```text
🚀 ResultsTable(properties: Readonly<ResultsTableProperties>): ReactNode [projects/common/presentation/src/components/querying/query-results/components/results-table/results-table.tsx:50]
   ↳ Renders the one table of the results under a header that stays. It scrolls in its own box.
  └─> map(…)(column: ResultsTableColumn | { name: JSX.Element; slug: string; }): JSX.Element [projects/common/presentation/src/components/querying/query-results/components/results-table/results-table.tsx:74]
```

**75. `countFilterNodes`** — depth 2 · orphan-root

```text
🚀 countFilterNodes(rules: readonly QueryFilterRule[]): number [projects/common/presentation/src/components/querying/query-link/hooks/use-query-catalog/use-query-catalog.ts:68]
   ↳ The nodes the API counts against its cap: the tree's, and each value but a range's.
  └─> toSentValues({ operator, values }: QueryFilterRule): string[] [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:123]
     ↳ A finished rule's values, less blank ones; a range keeps both places.
```

**76. `setSlice`** — depth 2 · orphan-root

```text
🚀 setSlice(…): QueryState [projects/common/presentation/src/components/querying/query-link/hooks/use-query-catalog/use-query-catalog.ts:185]
   ↳ The query with one slice set or removed, returning pages to the first and closing headings the change redraws.
  └─> toFirstPage(…): { page: number; size: TSize; } | undefined [projects/common/presentation/src/components/querying/query-link/hooks/use-query-catalog/use-query-catalog.ts:248]
     ↳ The first page at the size held; none for the standard size, where one is given.
```

**77. `toOverReason`** — depth 2 · orphan-root

```text
🚀 toOverReason(…): string | undefined [projects/common/presentation/src/components/querying/query-link/hooks/use-query-catalog/use-query-catalog.ts:258]
   ↳ Why a toggled query passes a limit by growing; clears never do.
  └─> toFilterLimitReason(maximum: number): string [projects/common/presentation/src/components/querying/query-link/hooks/use-query-catalog/use-query-catalog.ts:243]
     ↳ Why a change may not grow the filter past its cap.
```

**78. `toRankedQuery`** — depth 2 · orphan-root

```text
🚀 toRankedQuery(next: QueryState): QueryState [projects/common/presentation/src/components/querying/query-link/hooks/use-query-catalog/use-query-catalog.ts:318]
   ↳ The query less a relevance sort that nothing scores for.
  └─> hasScoredRule(value: QueryState): boolean [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:20]
     ↳ Whether a finished rule scores its matches, so relevance can sort.
```

**79. `onOpenChange`** — depth 2 · orphan-root

```text
🚀 onOpenChange(open: boolean): void [projects/common/presentation/src/components/querying/query-strip/hooks/use-strip-menu/use-strip-menu.ts:23]
  └─> setOpenId(…)(current: string | undefined): string | undefined [projects/common/presentation/src/components/querying/query-strip/hooks/use-strip-menu/use-strip-menu.ts:24]
```

**80. `indexAttributes`** — depth 2 · orphan-root

```text
🚀 indexAttributes(attributes: readonly MenuAttribute[]): AttributeIndex [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index.ts:44]
   ↳ Looks the attributes up once, for every row and tick that follows.
  └─> toChildren(attributes: readonly Attribute[]): Map<string, Attribute[]> [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index.ts:148]
     ↳ Each parent's children, in the order of their link to it.
```

**81. `splitFacets`** — depth 2 · orphan-root

```text
🚀 splitFacets(…): string[] [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index.ts:116]
   ↳ The facets, writing out any root that holds an attribute or its step, so that a change to it leaves the root's others.
  └─> expandFacets(…): string[] [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/attribute-index.utilities.ts:9]
     ↳ A grouping's facets or a sort's fields as the APIs count them: a root as its attributes, disabled too, each once.
```

**82. `findTypedRule`** — depth ≥ 2 · orphan-root

```text
🚀 findTypedRule(…): QueryFilterRule | undefined [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/hooks/use-value-comparisons/use-value-comparisons.ts:44]
   ↳ The rule typing an attribute's value, in the filter named.
  └─> find(…)(rule: QueryFilterRule): boolean [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/hooks/use-value-comparisons/use-value-comparisons.ts:59]
```

**83. `listChoices`** — depth ≥ 2 · orphan-root

```text
🚀 listChoices(…): FacetChoice[] [projects/common/presentation/src/components/querying/query-bar/components/facet-actions/components/facet-operator/hooks/use-operator-choices/use-operator-choices.ts:45]
   ↳ What a filter can compare by, or a group facet step by, each with the query it would make.
  └─> listSteps(…): FacetChoice[] [projects/common/presentation/src/components/querying/query-bar/components/facet-actions/components/facet-operator/hooks/use-operator-choices/use-operator-choices.ts:91]
     ↳ A group facet's steps, each grouping by it in place of the old one.
```

**84. `FacetOperator`** — depth ≥ 2 · orphan-root

```text
🚀 FacetOperator(properties: Readonly<FacetOperatorProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/facet-actions/components/facet-operator/facet-operator.tsx:45]
   ↳ Renders a filter's operator, or a group facet's step, opening the list of those it can change to.
  └─> useAttributeIndex(): UseAttributeIndexResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index.ts:22]
     ↳ Indexes the catalog's attributes and counts their facets.
```

**85. `listColumns`** — depth 2 · orphan-root

```text
🚀 listColumns(rows: readonly QueryMenuRow[]): QueryMenuColumn[] [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-rows/use-menu-rows.ts:43]
   ↳ The rows a column for each depth, as one branch at most is open in each.
  └─> find(…)({ key }: QueryMenuRow): boolean [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-rows/use-menu-rows.ts:48]
```

**86. `toChecked`** — depth 2 · orphan-root

```text
🚀 toChecked(…): "mixed" | boolean [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-values/use-menu-values.ts:93]
   ↳ A row's box: its own pick, or how many of the leaves it stands for are.
  └─> toPickState(values: readonly string[], picked: readonly string[]): "mixed" | boolean [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-values/use-menu-values.ts:160]
     ↳ Whether all, some or none of some values are picked.
```

**87. `toCounts`** — depth 2 · orphan-root

```text
🚀 toCounts(node: QueryMenuNode, picked: readonly string[]): string | undefined [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-values/use-menu-values.ts:114]
   ↳ How many of a branch's options and checkable branches are picked, as `picked/total`, or nothing when none are.
  └─> listValues(nodes: readonly QueryMenuNode[]): string[] [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-values/use-menu-values.ts:82]
     ↳ The distinct values of some nodes.
```

**88. `toggleAll`** — depth ≥ 2 · orphan-root

```text
🚀 toggleAll(…): string[] | undefined [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-values/use-menu-values.ts:130]
   ↳ The picks with values all added, or cleared when all were; nothing when none or capped.
  └─> filter(…)(value: string): boolean [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-values/use-menu-values.ts:139]
```

**89. `QueryOptionBox`** — depth 2 · orphan-root

```text
🚀 QueryOptionBox(properties: Readonly<QueryOptionBoxProperties>): ReactNode [projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/components/query-option-box/query-option-box.tsx:23]
   ↳ Renders a row's box: a tick when checked, a dash when mixed, else empty.
  └─> toState(checked: "mixed" | boolean): string [projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/components/query-option-box/query-option-box.tsx:63]
     ↳ What a box's state is named.
```

**90. `QueryOptionButtons`** — depth 2 · orphan-root

```text
🚀 QueryOptionButtons(properties: Readonly<QueryOptionButtonsProperties>): ReactNode [projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/components/query-option-line/components/query-option-buttons/query-option-buttons.tsx:20]
   ↳ Renders one button per choice, the picked one filled.
  └─> map(…)(option: QueryMenuInputOption): JSX.Element [projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/components/query-option-line/components/query-option-buttons/query-option-buttons.tsx:43]
```

**91. `onChange`** — depth ≥ 2 · orphan-root

```text
🚀 onChange(next: number | readonly number[]): void [projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/components/query-option-line/components/query-option-slider/hooks/use-query-option-slider/use-query-option-slider.ts:31]
  └─> toStep(…): number [projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/components/query-option-line/components/query-option-slider/hooks/use-query-option-slider/use-query-option-slider.ts:51]
     ↳ The nearest step of the range, to the step's decimals, so 0.1 thrice reads 0.3.
```

**92. `QueryOptionSlider`** — depth ≥ 2 · orphan-root

```text
🚀 QueryOptionSlider(properties: Readonly<QueryOptionSliderProperties>): ReactNode [projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/components/query-option-line/components/query-option-slider/query-option-slider.tsx:22]
   ↳ Draws a number as a slider with a readout, written as it is dragged.
  └─> useQueryOptionSlider(input: Readonly<QueryMenuSliderInput>): UseQueryOptionSliderResult [projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/components/query-option-line/components/query-option-slider/hooks/use-query-option-slider/use-query-option-slider.ts:11]
     ↳ Gives a slider's number, held while dragged, writing each step as it is reached.
```

**93. `pressInputOrLink`** — depth 2 · orphan-root

```text
🚀 pressInputOrLink(element: Element, row: QueryMenuRow, event: Readonly<Modifiers>): boolean [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-keys/use-menu-keys.ts:82]
   ↳ Focuses a row's input or follows its link, and says whether it had either.
  └─> focusInput(slot: Element | null): void [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-keys/use-menu-keys.ts:54]
     ↳ Focuses the picked control of a row's input, else its first.
```

**94. `readKey`** — depth ≥ 2 · orphan-root

```text
🚀 readKey(…): QueryMenuKeyAction | undefined [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-keys/use-menu-keys.ts:133]
   ↳ What a key does on the row at an index, if anything: arrows move, Enter and Space press.
  └─> toStep(key: string, rows: readonly QueryMenuRow[], index: number): string | undefined [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-keys/use-menu-keys.ts:203]
     ↳ The row Down or Up moves to.
```

**95. `onKeyDown`** — depth ≥ 2 · orphan-root

```text
🚀 onKeyDown(event: KeyboardEvent<HTMLElement>): void [projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/hooks/use-query-option-handlers/use-query-option-handlers.ts:66]
  └─> leaveInput(event: KeyboardEvent<HTMLElement>): void [projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/hooks/use-query-option-handlers/use-query-option-handlers.ts:94]
     ↳ Takes Escape from a row's input back to the row, keeping the menu open.
```

**96. `QueryMenuList`** — depth ≥ 2 · orphan-root

```text
🚀 QueryMenuList(properties: Readonly<QueryMenuListProperties>): ReactNode [projects/common/presentation/src/components/querying/query-menu-tree/components/query-menu-list/query-menu-list.tsx:28]
   ↳ Renders a menu's rows in one list, each open branch's nested under it.
  └─> useMenuRows(): UseMenuRowsResult [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-rows/use-menu-rows.ts:20]
     ↳ Lists and nests a menu tree's rows.
```

**97. `QuerySearch`** — depth 2 · orphan-root

```text
🚀 QuerySearch(properties: Readonly<QuerySearchProperties>): ReactNode [projects/common/presentation/src/components/querying/query-menu-tree/components/query-search/query-search.tsx:35]
   ↳ Renders a menu's search box, a combobox which keeps the focus over its tree.
  └─> useEffect(…)(): void [projects/common/presentation/src/components/querying/query-menu-tree/components/query-search/query-search.tsx:58]
```

**98. `enterColumns`** — depth ≥ 2 · orphan-root

```text
🚀 enterColumns(…): void [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-query-menu-focus/use-query-menu-focus.ts:63]
  └─> moveTo(key: string): void [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-query-menu-focus/use-query-menu-focus.ts:38]
```

**99. `followKey`** — depth ≥ 2 · orphan-root

```text
🚀 followKey(…): void [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-query-menu-focus/use-query-menu-focus.ts:74]
  └─> readAction(…): QueryMenuColumnAction | undefined [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-query-menu-focus/use-query-menu-focus.ts:49]
```

**100. `onRowFocus`** — depth ≥ 2 · orphan-root

```text
🚀 onRowFocus(key: string): void [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-query-menu-highlight/use-query-menu-highlight.ts:51]
  └─> clear(): void [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-query-menu-highlight/use-query-menu-highlight.ts:47]
```

**101. `onKeyDown`** — depth ≥ 2 · orphan-root

```text
🚀 onKeyDown(event: KeyboardEvent<HTMLInputElement>): void [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-query-menu-highlight/use-query-menu-highlight.ts:55]
  └─> toEndMove(key: string, rows: readonly QueryMenuRow[]): QueryMenuKeyAction | undefined [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-query-menu-highlight/use-query-menu-highlight.ts:137]
     ↳ Where Down or Up comes in while no row is highlighted.
```

**102. `onCheck`** — depth ≥ 2 · orphan-root

```text
🚀 onCheck(checked: QueryMenuRow): void [projects/common/presentation/src/components/querying/query-menu-tree/query-menu-tree.tsx:140]
  └─> handlePress(row: QueryMenuRow, isCheck?: boolean): void [projects/common/presentation/src/components/querying/query-menu-tree/query-menu-tree.tsx:113]
```

**103. `findMatchingView`** — depth 2 · orphan-root

```text
🚀 findMatchingView(…): string | undefined [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/view-strip/hooks/use-shown-view/use-shown-view.ts:39]
   ↳ The first view the query filters, groups and sorts as, whichever was picked.
  └─> isSame(left: unknown, right: unknown, only?: ReadonlySet<string>): boolean [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/view-strip/hooks/use-shown-view/use-shown-view.ts:52]
     ↳ Whether two values hold the same, an absent key as good as undefined.
```

**104. `toShownView`** — depth ≥ 2 · orphan-root

```text
🚀 toShownView(…): string | undefined [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/view-strip/hooks/use-shown-view/use-shown-view.ts:173]
   ↳ The picked view, unless the query no longer matches what it sets.
  └─> listOwnRules(…): QueryFilterRule[] [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/view-strip/hooks/use-shown-view/use-shown-view.ts:80]
     ↳ The required rules on attributes a view has no rule of its own on.
```

**105. `lenient`** — depth 2 · orphan-root

```text
🚀 lenient(…): z.ZodOptional<z.ZodPipe<z.ZodUnknown, z.ZodTransform<z.output<TSchema> | undefined, unknown>>> [projects/common/presentation/src/components/querying/query-link/query-link.constants.ts:18]
   ↳ Drops an invalid part of the search instead of failing it.
  └─> transform(…)(value: unknown): z.core.output<TSchema> | undefined [projects/common/presentation/src/components/querying/query-link/query-link.constants.ts:25]
```

**106. `transform(…)`** — depth 2 · orphan-root

```text
🚀 transform(…)(…): { rules: QueryFilterRule[]; } | undefined [projects/common/presentation/src/components/querying/query-link/query-link.constants.ts:94]
  └─> filter(…)(rule: QueryFilterRule | undefined): rule is QueryFilterRule [projects/common/presentation/src/components/querying/query-link/query-link.constants.ts:95]
```

**107. `findRequired`** — depth 2 · orphan-root

```text
🚀 findRequired(…): { only: Set<QueryFilterRule>; required: Set<QueryFilterRule>; } [projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:65]
   ↳ The rules meeting a required filter, and those that alone meet theirs.
  └─> isRequiredRule(rule: QueryFilterRule, attributes: readonly RequiredFilter[]): boolean [projects/common/presentation/src/components/querying/query-link/query-rules.utilities.ts:50]
     ↳ Whether a rule meets a required filter: on its attribute, no alternative, finished.
```

**108. `withOpen`** — depth 2 · orphan-root

```text
🚀 withOpen(value: QueryState, path: readonly string[], isOpen: boolean): QueryState [projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:323]
   ↳ Opens a heading at its first page, or closes it and what it holds.
  └─> toPathKey(path: readonly string[]): string [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:78]
     ↳ The name a heading's path goes by in the query's `open`.
```

**109. `QueryMenuPopover`** — depth ≥ 2 · orphan-root

```text
🚀 QueryMenuPopover(properties: Readonly<QueryMenuPopoverProperties>): ReactNode [projects/common/presentation/src/components/querying/query-strip/components/query-menu-popover/query-menu-popover.tsx:39]
   ↳ Renders a trigger that opens a tree, or a panel, in a popover.
  └─> useStripMenu(): UseStripMenuResult [projects/common/presentation/src/components/querying/query-strip/hooks/use-strip-menu/use-strip-menu.ts:12]
     ↳ Holds one menu's open state, so that opening it closes the strip's others; alone, its own.
```

**110. `handleValueChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleValueChange(next: string[]): void [projects/common/presentation/src/components/querying/query-strip/components/query-menu-popover/query-menu-popover.tsx:56]
  └─> close(): void [projects/common/presentation/src/components/querying/query-strip/components/query-menu-popover/query-menu-popover.tsx:53]
```

**111. `toCallerMenu`** — depth 2 · orphan-root

```text
🚀 toCallerMenu(…): Pick<QueryMenuModel, "items" | "onValueChange" | "value"> [projects/common/presentation/src/components/querying/query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes.ts:49]
   ↳ A menu ticking the caller's rows after the catalog's, valued apart, each change handed to whose rows it toggles.
  └─> map(…)(entry: string): string [projects/common/presentation/src/components/querying/query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes.ts:63]
```

**112. `onValueChange`** — depth ≥ 2 · orphan-root

```text
🚀 onValueChange(next: string[]): void [projects/common/presentation/src/components/querying/query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes.ts:68]
  └─> splitCallerValues(values: readonly string[]): Record<"catalog" | "own", string[]> [projects/common/presentation/src/components/querying/query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes.ts:29]
     ↳ A menu's values apart: the caller's as they gave them, then the catalog's.
```

**113. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/common/presentation/src/components/querying/query-pager/components/query-pager-menu/query-pager-menu.tsx:79]
  └─> goTo(next: { page: number; size: number; }): void [projects/common/presentation/src/components/querying/query-pager/components/query-pager-menu/query-pager-menu.tsx:55]
```

**114. `toPager`** — depth 2 · orphan-root

```text
🚀 toPager(…): Omit<QueryPagerProperties, "className"> [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/page-strip/hooks/use-pager/use-pager.ts:27]
   ↳ What pages the results: the page and size shown, and how to move.
  └─> toDefaultPageSize(sizes?: readonly number[]): number [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:58]
     ↳ The default page size where offered, else the first size offered.
```

**115. `pickedSlugs`** — depth 2 · orphan-root

```text
🚀 pickedSlugs(…): ReadonlySet<string> [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-attribute-picks/use-attribute-picks.ts:85]
   ↳ What the query ticks: values in Filter, from the filter named or from those that must all match; attributes in the…
  └─> readRules(…): { required: ReadonlySet<QueryFilterRule>; ticks: ReadonlyMap<QueryFilterRule, readonly string[]>; } [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-attribute-picks/use-attribute-picks.ts:110]
     ↳ What each rule of picked values ticks, and the rules that must stay.
```

**116. `toggleFilter`** — depth 2 · orphan-root

```text
🚀 toggleFilter(…): QueryState [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-attribute-picks/use-attribute-picks.ts:251]
   ↳ Ticks or clears a box in Filter. Gives the query itself when nothing may change.
  └─> readRules(…): { required: ReadonlySet<QueryFilterRule>; ticks: ReadonlyMap<QueryFilterRule, readonly string[]>; } [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-attribute-picks/use-attribute-picks.ts:110]
     ↳ What each rule of picked values ticks, and the rules that must stay.
```

**117. `toPlaces`** — depth 2 · orphan-root

```text
🚀 toPlaces(…): ReadonlyMap<string, number> [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-attribute-picks/use-attribute-picks.ts:355]
   ↳ Where each picked attribute, and each facet itself, comes in the order.
  └─> toFacets(…): readonly QuerySortFacet[] [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-attribute-picks/use-attribute-picks.ts:231]
     ↳ A query's grouping, selection or sorting facets, shaped alike.
```

**118. `toWrittenQuery`** — depth 2 · orphan-root

```text
🚀 toWrittenQuery(…): QueryState [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-attribute-picks/use-attribute-picks.ts:418]
   ↳ The query with an attribute's rule replaced, added or, with none, removed. A required filter is never removed.
  └─> keepRequired(…): readonly QueryFilterRule[] [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-attribute-picks/use-attribute-picks.ts:47]
     ↳ Changed rules with any required filter they lost put back, else `previous`.
```

**119. `FacetMenu`** — depth 2 · orphan-root

```text
🚀 FacetMenu(properties: Readonly<FacetMenuProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/facet-actions/components/facet-menu/facet-menu.tsx:40]
   ↳ Renders a facet's actions as a menu that hands the focus back to its button.
  └─> useStripMenu(): UseStripMenuResult [projects/common/presentation/src/components/querying/query-strip/hooks/use-strip-menu/use-strip-menu.ts:12]
     ↳ Holds one menu's open state, so that opening it closes the strip's others; alone, its own.
```

**120. `keepOnly`** — depth ≥ 2 · orphan-root

```text
🚀 keepOnly(…): QueryState [projects/common/presentation/src/components/querying/query-bar/components/facet-actions/hooks/use-facet-edits/use-facet-edits.ts:149]
   ↳ The query with one facet and the required ones, else itself. One part of an "or" filter stays alone, as a plain filter.
  └─> keepFilter({ attributes }: AttributeIndex, query: QueryState, at: number): QueryState [projects/common/presentation/src/components/querying/query-bar/components/facet-actions/hooks/use-facet-edits/use-facet-edits.ts:115]
     ↳ The query with one filter, made plain, and the required ones.
```

**121. `moveFacet`** — depth ≥ 2 · orphan-root

```text
🚀 moveFacet(…): QueryState [projects/common/presentation/src/components/querying/query-bar/components/facet-actions/hooks/use-facet-edits/use-facet-edits.ts:180]
   ↳ The query with a facet one place earlier or later, else itself.
  └─> writeFacets(…): QueryState [projects/common/presentation/src/components/querying/query-bar/components/facet-actions/hooks/use-facet-edits/use-facet-edits.ts:311]
     ↳ The query with these facets.
```

**122. `removeFacet`** — depth ≥ 2 · orphan-root

```text
🚀 removeFacet(…): QueryState [projects/common/presentation/src/components/querying/query-bar/components/facet-actions/hooks/use-facet-edits/use-facet-edits.ts:219]
   ↳ The query without a facet, else itself where it is required. An "or" filter left with one part is plain again.
  └─> tidyFilters(query: QueryState): QueryState [projects/common/presentation/src/components/querying/query-bar/components/facet-actions/hooks/use-facet-edits/use-facet-edits.ts:285]
     ↳ Makes each "or" filter of one part plain, bar the search box's. Run as menus close.
```

**123. `onRemove`** — depth ≥ 2 · orphan-root

```text
🚀 onRemove(): void [projects/common/presentation/src/components/querying/query-strip/hooks/use-removal-focus/use-removal-focus.ts:41]
  └─> remember(): void [projects/common/presentation/src/components/querying/query-strip/hooks/use-removal-focus/use-removal-focus.ts:28]
```

**124. `LayoutStrip`** — depth ≥ 2 · orphan-root

```text
🚀 LayoutStrip(…): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/layout-strip/layout-strip.tsx:18]
   ↳ Renders the layout strip: the one layout the results are drawn in.
  └─> useQueryCatalog(): UseQueryCatalogResult [projects/common/presentation/src/components/querying/query-link/hooks/use-query-catalog/use-query-catalog.ts:38]
     ↳ Reads the catalog and writes slices of the query.
```

**125. `SettingsStrip`** — depth ≥ 2 · orphan-root

```text
🚀 SettingsStrip(…): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/settings-strip/settings-strip.tsx:19]
   ↳ Renders the settings strip: how the results are presented, ticked in its menu alone, or nothing when the catalog offers…
  └─> useMenuNodes(): UseMenuNodesResult [projects/common/presentation/src/components/querying/query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes.ts:13]
     ↳ Builds the menu rows of attributes, options and callers.
```

**126. `ViewStrip`** — depth ≥ 2 · orphan-root

```text
🚀 ViewStrip(properties: Readonly<ViewStripProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/view-strip/view-strip.tsx:37]
   ↳ Renders the view strip: a preset view of the query, or Custom while none is picked.
  └─> useMenuKeys(): UseMenuKeysResult [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-keys/use-menu-keys.ts:21]
     ↳ Reads what a key or press does to a menu row.
```

**127. `PresentationStrips`** — depth 2 · orphan-root

```text
🚀 PresentationStrips(properties: Readonly<PresentationStripsProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/presentation-strips.tsx:40]
   ↳ Renders the strips of how results are shown: settings, layout and view.
  └─> isDrawn(name: NonNullable<PresentationStripsProperties["only"]>): boolean [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/presentation-strips.tsx:55]
```

**128. `SheetSetting`** — depth ≥ 2 · orphan-root

```text
🚀 SheetSetting(properties: Readonly<SheetSettingProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/arrangement-sheet/components/sheet-setting/sheet-setting.tsx:30]
   ↳ Renders one listed strip's setting in place: its opener's menu, or the pager.
  └─> useQueryCatalog(): UseQueryCatalogResult [projects/common/presentation/src/components/querying/query-link/hooks/use-query-catalog/use-query-catalog.ts:38]
     ↳ Reads the catalog and writes slices of the query.
```

**129. `toCollapseHandlers`** — depth 2 · orphan-root

```text
🚀 toCollapseHandlers(…): CollapseHandlers [projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-attribute-strip/use-attribute-strip.ts:90]
   ↳ Collapse all and Expand all, which only a grouping's headings take.
  └─> toHandler<Result>(handle: (level: number) => Result): (at: number) => Result [projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-attribute-strip/use-attribute-strip.ts:105]
```

**130. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(at: number): Result [projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-attribute-strip/use-attribute-strip.ts:106]
  └─> expandFacets(…): string[] [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/attribute-index.utilities.ts:9]
     ↳ A grouping's facets or a sort's fields as the APIs count them: a root as its attributes, disabled too, each once.
```

**131. `toDrawing`** — depth ≥ 2 · orphan-root

```text
🚀 toDrawing(…): QueryDrawing [projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-attribute-strip/use-attribute-strip.ts:122]
   ↳ What is drawn of a query: the standing default sort among its facets, and metrics among its selection.
  └─> hasScoredRule(value: QueryState): boolean [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:20]
     ↳ Whether a finished rule scores its matches, so relevance can sort.
```

**132. `toFacets`** — depth ≥ 2 · orphan-root

```text
🚀 toFacets(…): QueryFacetModel[] [projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-attribute-strip/use-attribute-strip.ts:214]
   ↳ The facets: their names, actions, operators or steps, and values.
  └─> toFacetOrder(…): number[] [projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-attribute-strip/use-attribute-strip.ts:183]
     ↳ Each facet's place in the query, in the order drawn: an "or" together.
```

**133. `toWritten`** — depth ≥ 2 · orphan-root

```text
🚀 toWritten(…): QueryState [projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-attribute-strip/use-attribute-strip.ts:417]
   ↳ The caller's query with what a change touched, on page one, never writing a default sort where it would stand.
  └─> toSplitSelection(selecting: QueryState["selecting"]): QueryState["selecting"] [projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-attribute-strip/use-attribute-strip.ts:394]
     ↳ A drawn selection, its metrics apart again.
```

**134. `toMenuAttributes`** — depth 2 · orphan-root

```text
🚀 toMenuAttributes(…): readonly MenuAttribute[] [projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-menu-attributes/use-menu-attributes.ts:78]
   ↳ The menus' attributes: other sorts under Results, metrics under their branches, and what Sort must know of exclusive…
  └─> toWithResults({ attributes, sorts }: QueryCatalog, isScored: boolean): MenuAttribute[] [projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-menu-attributes/use-menu-attributes.ts:186]
     ↳ The attributes, then the sorts that are none of them, under Results.
```

**135. `toggleFacet`** — depth ≥ 2 · orphan-root

```text
🚀 toggleFacet(…): QueryState [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-facet-toggle/use-facet-toggle.ts:79]
   ↳ Ticks or clears a box in Group, Select or Sort. Gives the query itself when nothing may change.
  └─> toggleSelect(…): QueryState [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-facet-toggle/use-facet-toggle.ts:131]
     ↳ Ticks or clears a box in Select, whose root writes out what it holds. The last pick of a required selection stays.
```

**136. `AttributeTree`** — depth ≥ 2 · orphan-root

```text
🚀 AttributeTree(properties: Readonly<AttributeTreeProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-tree/attribute-tree.tsx:46]
   ↳ Renders rows as a tree with one tab stop, moved through by the arrow keys.
  └─> useCallback(…)(item: HTMLDivElement): () => void [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-tree/attribute-tree.tsx:57]
```

**137. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(event: KeyboardEvent<HTMLDivElement>): void [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-tree/attribute-tree.tsx:154]
  └─> handleKeyDown(event: KeyboardEvent<HTMLDivElement>, row: AttributeRowModel): void [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-tree/attribute-tree.tsx:73]
```

**138. `AttributeResults`** — depth ≥ 2 · orphan-root

```text
🚀 AttributeResults(properties: Readonly<AttributeResultsProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-results/attribute-results.tsx:33]
   ↳ Renders a search's matches, each with its path, or that there are none.
  └─> useAttributeRows(): UseAttributeRowsResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-row/hooks/use-attribute-rows/use-attribute-rows.ts:16]
     ↳ Works out what each row of an attribute menu draws and does.
```

**139. `listMatches`** — depth 2 · orphan-root

```text
🚀 listMatches(…): { isCut: boolean; paths: { path: string[]; trail: string; }[]; } [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-state/hooks/use-attribute-matches/use-attribute-matches.ts:34]
   ↳ Every listed node whose name holds the text, in menu order, with the names above it. Cut where a menu search is.
  └─> toListed({ index, strip, }: AttributeView): { above: Attribute[]; node: Attribute; }[] [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-state/hooks/use-attribute-matches/use-attribute-matches.ts:61]
     ↳ Every node a strip lists, depth first, with those above it.
```

**140. `AttributeState`** — depth ≥ 2 · orphan-root

```text
🚀 AttributeState(properties: Readonly<AttributeStateProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-state/attribute-state.tsx:57]
   ↳ Works out once, for a menu or a sheet, what its rows are drawn from and what a tick writes.
  └─> useAttributeMatches(): UseAttributeMatchesResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-state/hooks/use-attribute-matches/use-attribute-matches.ts:15]
     ↳ Lists the attributes and values a menu search matches.
```

**141. `leaveOnKey`** — depth ≥ 2 · orphan-root

```text
🚀 leaveOnKey(…): void [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-menu-navigation/hooks/use-column-focus/use-column-focus.ts:69]
   ↳ Escape closes the menu. Left leaves the inputs, once there is nothing in them or a calendar to move over.
  └─> focusColumn(root: HTMLElement | null, { ifLost, level }: ColumnFocus): void [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-menu-navigation/hooks/use-column-focus/use-column-focus.ts:34]
     ↳ Focuses a column: its tab stop, else its first control.
```

**142. `show`** — depth ≥ 2 · orphan-root

```text
🚀 show(row: AttributeRowModel, byKey: boolean): void [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-menu-navigation/use-menu-navigation.ts:58]
  └─> focus(request: ColumnFocus): void [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-menu-navigation/use-menu-navigation.ts:51]
```

**143. `toFacetName`** — depth ≥ 2 · orphan-root

```text
🚀 toFacetName(…): FacetName [projects/common/presentation/src/components/querying/query-bar/components/facet-actions/components/facet-name/hooks/use-facet-name/use-facet-name.ts:43]
   ↳ A facet in words for strips, menus and sheets; what is not loaded keeps its slug.
  └─> toPicked(…): Pick<FacetName, "operator" | "values"> [projects/common/presentation/src/components/querying/query-bar/components/facet-actions/components/facet-name/hooks/use-facet-name/use-facet-name.ts:134]
     ↳ A filter over picked values in words; any value's are its exceptions.
```

**144. `ScopeNotice`** — depth ≥ 2 · orphan-root

```text
🚀 ScopeNotice(properties: Readonly<ScopeNoticeProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/scope-notice/scope-notice.tsx:26]
   ↳ Renders that one "or" filter alone is edited, naming its parts, with a way back to all filters.
  └─> useAttributeIndex(): UseAttributeIndexResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index.ts:22]
     ↳ Indexes the catalog's attributes and counts their facets.
```

**145. `SheetChip`** — depth ≥ 2 · orphan-root

```text
🚀 SheetChip(properties: Readonly<SheetChipProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/attribute-list/components/sheet-chip/sheet-chip.tsx:25]
   ↳ Renders a value as a chip with its count, then its note, link and why it is blocked.
  └─> useAttributeIndex(): UseAttributeIndexResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index.ts:22]
     ↳ Indexes the catalog's attributes and counts their facets.
```

**146. `AttributeValues`** — depth ≥ 2 · orphan-root

```text
🚀 AttributeValues(properties: Readonly<AttributeValuesProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/attribute-list/components/attribute-values/attribute-values.tsx:33]
   ↳ Renders an open attribute's inputs or its values as chips, or why it has none.
  └─> useAttributePaths(): UseAttributePathsResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-tree/hooks/use-attribute-paths/use-attribute-paths.ts:9]
     ↳ Lists the paths through an attribute tree.
```

**147. `AttributeSection`** — depth ≥ 2 · orphan-root

```text
🚀 AttributeSection(properties: Readonly<AttributeSectionProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/attribute-list/components/attribute-section/attribute-section.tsx:24]
   ↳ Renders a root's heading, with its box, then its attributes.
  └─> useAttributePaths(): UseAttributePathsResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-tree/hooks/use-attribute-paths/use-attribute-paths.ts:9]
     ↳ Lists the paths through an attribute tree.
```

**148. `AttributeList`** — depth ≥ 2 · orphan-root

```text
🚀 AttributeList(properties: Readonly<AttributeListProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/attribute-list/attribute-list.tsx:24]
   ↳ Renders shortcuts to each root, then every attribute under its root's heading; in Filter one opens its values or inputs…
  └─> useAttributePaths(): UseAttributePathsResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-tree/hooks/use-attribute-paths/use-attribute-paths.ts:9]
     ↳ Lists the paths through an attribute tree.
```

**149. `getRangeMode`** — depth 2 · orphan-root

```text
🚀 getRangeMode(range: DateRangeValue): DatePickerMode [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/hooks/use-date-periods/use-date-periods.ts:167]
   ↳ The finest mode whose span the range is, or the day mode for a range that is none of them.
  └─> getPeriod(mode: DatePickerMode, day: string, offset?: number): DateRangeValue [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/hooks/use-date-periods/use-date-periods.ts:125]
     ↳ The span of a mode that holds a day, moved a number of spans along.
```

**150. `listPeriodCells`** — depth 2 · orphan-root

```text
🚀 listPeriodCells(mode: GridMode, cursor: number): PeriodCell[] [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/hooks/use-date-periods/use-date-periods.ts:220]
   ↳ The cells of the month or year grid at a cursor: the year, or the first year of twelve.
  └─> getPeriod(mode: DatePickerMode, day: string, offset?: number): DateRangeValue [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/hooks/use-date-periods/use-date-periods.ts:125]
     ↳ The span of a mode that holds a day, moved a number of spans along.
```

**151. `listWeekCells`** — depth 2 · orphan-root

```text
🚀 listWeekCells(cursor: string): PeriodCell[] [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/hooks/use-date-periods/use-date-periods.ts:249]
   ↳ The weeks, Sunday to Saturday, that touch the month a cursor opens: one pill each.
  └─> getPeriod(mode: DatePickerMode, day: string, offset?: number): DateRangeValue [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/hooks/use-date-periods/use-date-periods.ts:125]
     ↳ The span of a mode that holds a day, moved a number of spans along.
```

**152. `resolveMode`** — depth 2 · orphan-root

```text
🚀 resolveMode(mode: DatePickerMode, smallest?: DatePickerMode): DatePickerMode [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/hooks/use-date-periods/use-date-periods.ts:265]
   ↳ The mode kept: the one asked for, or the smallest offered.
  └─> listOfferedModes(smallest?: DatePickerMode): DatePickerMode[] [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/hooks/use-date-periods/use-date-periods.ts:204]
     ↳ The modes offered: none smaller than the smallest period.
```

**153. `shiftMonthCursor`** — depth 2 · orphan-root

```text
🚀 shiftMonthCursor(cursor: string, direction: -1 | 1): string [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/hooks/use-date-periods/use-date-periods.ts:288]
   ↳ Where the arrows move the week grid's cursor: a month.
  └─> getPeriod(mode: DatePickerMode, day: string, offset?: number): DateRangeValue [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/hooks/use-date-periods/use-date-periods.ts:125]
     ↳ The span of a mode that holds a day, moved a number of spans along.
```

**154. `DatePickerFooter`** — depth ≥ 2 · orphan-root

```text
🚀 DatePickerFooter(properties: Readonly<DatePickerFooterProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/components/date-picker-footer/date-picker-footer.tsx:36]
   ↳ Renders the range as text with its day count, a hint, and a button to the current period.
  └─> useDatePeriods(): UseDatePeriodsResult [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/hooks/use-date-periods/use-date-periods.ts:22]
     ↳ Reads, writes and steps through the date picker's days and periods.
```

**155. `DatePickerModes`** — depth ≥ 2 · orphan-root

```text
🚀 DatePickerModes(properties: Readonly<DatePickerModesProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/components/date-picker-modes/date-picker-modes.tsx:28]
   ↳ Renders the strip of modes, from Day to Year, that sets how a click picks days.
  └─> useDatePeriods(): UseDatePeriodsResult [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/hooks/use-date-periods/use-date-periods.ts:22]
     ↳ Reads, writes and steps through the date picker's days and periods.
```

**156. `DatePickerPeriods`** — depth ≥ 2 · orphan-root

```text
🚀 DatePickerPeriods(properties: Readonly<DatePickerPeriodsProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/components/date-picker-periods/date-picker-periods.tsx:27]
   ↳ Renders a grid of months or years, with arrows between years; a cell picks its span.
  └─> useDatePeriods(): UseDatePeriodsResult [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/hooks/use-date-periods/use-date-periods.ts:22]
     ↳ Reads, writes and steps through the date picker's days and periods.
```

**157. `DatePickerWeeks`** — depth ≥ 2 · orphan-root

```text
🚀 DatePickerWeeks(properties: Readonly<DatePickerWeeksProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/components/date-picker-weeks/date-picker-weeks.tsx:27]
   ↳ Renders a pill for each week touching a month, such as Nov 22 – 28, with arrows between months; a pill picks its week.
  └─> useDatePeriods(): UseDatePeriodsResult [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/hooks/use-date-periods/use-date-periods.ts:22]
     ↳ Reads, writes and steps through the date picker's days and periods.
```

**158. `DatePickerPanel`** — depth ≥ 2 · orphan-root

```text
🚀 DatePickerPanel(properties: Readonly<DatePickerPanelProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/date-picker-panel.tsx:38]
   ↳ Renders mode pills over the calendar, week pills or grid of its mode; every pick applies at once.
  └─> useDatePeriods(): UseDatePeriodsResult [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/hooks/use-date-periods/use-date-periods.ts:22]
     ↳ Reads, writes and steps through the date picker's days and periods.
```

**159. `handleDayClick`** — depth ≥ 2 · orphan-root

```text
🚀 handleDayClick(date: Date): void [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/date-picker-panel.tsx:69]
  └─> handleCommit(next: DateRangeValue): void [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/date-picker-panel.tsx:64]
```

**160. `handleToday`** — depth ≥ 2 · orphan-root

```text
🚀 handleToday(): void [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/date-picker-panel.tsx:85]
  └─> handleCommit(next: DateRangeValue): void [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/date-picker-panel.tsx:64]
```

**161. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(event: KeyboardEvent<HTMLDivElement>): void [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/components/date-row/date-row.tsx:54]
  └─> close(): void [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/components/date-row/date-row.tsx:40]
```

**162. `PickedFacet`** — depth ≥ 2 · orphan-root

```text
🚀 PickedFacet(properties: Readonly<PickedFacetProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/components/picked-facet/picked-facet.tsx:57]
   ↳ Renders one pick: its place, its name opening its actions, its operator or step, and in Filter its values.
  └─> useAttributeIndex(): UseAttributeIndexResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index.ts:22]
     ↳ Indexes the catalog's attributes and counts their facets.
```

**163. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(): void [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/picked-list.tsx:168]
  └─> toNext(drawn: readonly SheetPick[], removed: SheetPick): string [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/picked-list.tsx:259]
     ↳ The one drawn next, or before, by its place once a pick is removed.
```

**164. `goTo`** — depth ≥ 2 · orphan-root

```text
🚀 goTo(path: readonly string[]): void [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/hooks/use-open-attributes/use-open-attributes.ts:26]
  └─> setOpened(…)(last: ReadonlySet<string>): Set<string> [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/hooks/use-open-attributes/use-open-attributes.ts:31]
```

**165. `SheetButtons`** — depth 2 · orphan-root

```text
🚀 SheetButtons(properties: Readonly<SheetButtonsProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-buttons/sheet-buttons.tsx:26]
   ↳ Renders a button per strip, each with a count of what is picked.
  └─> map(…)(row: QuerySheetRow): JSX.Element [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-buttons/sheet-buttons.tsx:48]
```

**166. `SheetBar`** — depth 2 · orphan-root

```text
🚀 SheetBar(properties: Readonly<SheetBarProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-bar/sheet-bar.tsx:29]
   ↳ Renders the buttons that open the sheet: floating at the bottom of the screen.
  └─> filter(…)(row: QuerySheetRow): boolean [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-bar/sheet-bar.tsx:35]
```

**167. `SheetBack`** — depth 2 · orphan-root

```text
🚀 SheetBack(properties: Readonly<SheetBackProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-back/sheet-back.tsx:23]
   ↳ Renders the way back to the list of every strip, taking the focus from the row that led here.
  └─> useEffect(…)(): void [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-back/sheet-back.tsx:37]
```

**168. `SheetList`** — depth ≥ 2 · orphan-root

```text
🚀 SheetList(properties: Readonly<SheetListProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-list/sheet-list.tsx:36]
   ↳ Renders every strip as a list, or the entry picked from it.
  └─> useEffect(…)(): void [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-list/sheet-list.tsx:54]
```

**169. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(event: KeyboardEvent<HTMLDivElement>): void [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-list/sheet-list.tsx:70]
  └─> goBack(): void [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-list/sheet-list.tsx:49]
```

**170. `SheetTabs`** — depth 2 · orphan-root

```text
🚀 SheetTabs(properties: Readonly<SheetTabsProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-tabs/sheet-tabs.tsx:24]
   ↳ Renders the attribute strips as tabs, beside the way back to every strip.
  └─> filter(…)({ view }: QuerySheetRow): boolean [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-tabs/sheet-tabs.tsx:60]
```

**171. `toRows`** — depth ≥ 2 · orphan-root

```text
🚀 toRows(options: Readonly<SheetRowsOptions>): QuerySheetRow[] [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/hooks/use-sheet-rows/use-sheet-rows.ts:21]
  └─> map(…)(…): { count: number; icon: LucideIcon | null | undefined; isListedOnly: boolean; name: string; strip: AttributeStrip; value: string; view: { menu: AttributeStrip; }; } [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/hooks/use-sheet-rows/use-sheet-rows.ts:27]
```

**172. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(isOpen: boolean, details: DrawerRootChangeEventDetails): void [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/query-sheet.tsx:125]
  └─> isElsewhere(…): boolean [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/query-sheet.tsx:194]
     ↳ Whether a sheet beside its page stays open: the bar turns it, and the page keeps its Escapes.
```

**173. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(event: KeyboardEvent<HTMLDivElement>): void [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/query-sheet.tsx:152]
  └─> turnTo(next?: QuerySheetView): void [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/query-sheet.tsx:92]
```

**174. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(next: string | undefined): void [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/query-sheet.tsx:172]
  └─> turnTo(next?: QuerySheetView): void [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/query-sheet.tsx:92]
```

**175. `AttributeColumns`** — depth ≥ 2 · orphan-root

```text
🚀 AttributeColumns(properties: Readonly<AttributeColumnsProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-columns/attribute-columns.tsx:46]
   ↳ Renders the roots, then what each open row holds, scrolling sideways inside itself so the page never does.
  └─> useAttributePaths(): UseAttributePathsResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-tree/hooks/use-attribute-paths/use-attribute-paths.ts:9]
     ↳ Lists the paths through an attribute tree.
```

**176. `RowActions`** — depth 2 · orphan-root

```text
🚀 RowActions(properties: Readonly<RowActionsProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/facet-actions/components/row-actions/row-actions.tsx:32]
   ↳ Renders the "⋮" at the end of an attribute menu's row that has a facet, opening that facet's actions.
  └─> map(…)({ either: held, field }: QueryFilterRule): boolean [projects/common/presentation/src/components/querying/query-bar/components/facet-actions/components/row-actions/row-actions.tsx:52]
```

**177. `SheetStrips`** — depth ≥ 2 · orphan-root

```text
🚀 SheetStrips(properties: Readonly<SheetStripsProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/arrangement-sheet/components/sheet-strips/sheet-strips.tsx:52]
   ↳ Renders the sheet of Select, Group, Sort and Filter over the query as drawn, writing back what it changes.
  └─> useQuerySlices(): UseQuerySlicesResult [projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:31]
     ↳ Reads and fills in what a query's slices name.
```

**178. `toSheetEntries`** — depth ≥ 2 · orphan-root

```text
🚀 toSheetEntries(…): QuerySheetEntry[] [projects/common/presentation/src/components/querying/query-bar/components/arrangement-sheet/hooks/use-sheet-entries/use-sheet-entries.ts:47]
   ↳ The strips drawn in place that the catalog offers, each with its setting.
  └─> flatMap(…)(this: undefined, { name, slug }: QueryCatalogOption): string[] [projects/common/presentation/src/components/querying/query-bar/components/arrangement-sheet/hooks/use-sheet-entries/use-sheet-entries.ts:68]
```

**179. `toStrips`** — depth 2 · orphan-root

```text
🚀 toStrips(hidden: readonly string[]): AttributeStrip[] [projects/common/presentation/src/components/querying/query-bar/components/arrangement-sheet/hooks/use-sheet-entries/use-sheet-entries.ts:104]
   ↳ The attribute strips the sheet draws: all but those the page hides.
  └─> filter(…)(strip: AttributeStrip): boolean [projects/common/presentation/src/components/querying/query-bar/components/arrangement-sheet/hooks/use-sheet-entries/use-sheet-entries.ts:105]
```

**180. `ArrangementSheet`** — depth ≥ 2 · orphan-root

```text
🚀 ArrangementSheet(properties: Readonly<ArrangementSheetProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/arrangement-sheet/arrangement-sheet.tsx:63]
   ↳ Renders the strips' compact form: a sheet of every strip, opened from a bar.
  └─> useQueryCatalog(): UseQueryCatalogResult [projects/common/presentation/src/components/querying/query-link/hooks/use-query-catalog/use-query-catalog.ts:38]
     ↳ Reads the catalog and writes slices of the query.
```

**181. `BoundsForm`** — depth 2 · orphan-root

```text
🚀 BoundsForm(properties: Readonly<BoundsFormProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/components/bounds-form/bounds-form.tsx:34]
   ↳ Renders a filter's number boxes, applied by Enter or Apply.
  └─> map(…)(…): JSX.Element [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/components/bounds-form/bounds-form.tsx:71]
```

**182. `ComparisonSelect`** — depth 2 · orphan-root

```text
🚀 ComparisonSelect(properties: Readonly<ComparisonSelectProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/components/comparison-select/comparison-select.tsx:19]
   ↳ Renders the select of a typed attribute's comparisons.
  └─> map(…)(comparison: AttributeComparison): JSX.Element [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/components/comparison-select/comparison-select.tsx:50]
```

**183. `OptionGroup`** — depth ≥ 2 · orphan-root

```text
🚀 OptionGroup(properties: Readonly<OptionGroupProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/components/option-groups/components/option-group/option-group.tsx:42]
   ↳ Renders a group's name, with how many are picked, over its options as rows to tick.
  └─> useQueryCatalog(): UseQueryCatalogResult [projects/common/presentation/src/components/querying/query-link/hooks/use-query-catalog/use-query-catalog.ts:38]
     ↳ Reads the catalog and writes slices of the query.
```

**184. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/components/option-groups/hooks/use-option-groups/use-option-groups.ts:55]
  └─> toggle(field: string): void [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/components/option-groups/hooks/use-option-groups/use-option-groups.ts:45]
```

**185. `onTick`** — depth ≥ 2 · orphan-root

```text
🚀 onTick(slug: string): void [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/components/option-groups/hooks/use-option-groups/use-option-groups.ts:77]
  └─> toggleOption(…): QueryState [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/components/option-groups/hooks/use-option-groups/use-option-groups.ts:113]
     ↳ The query with an option ticked or cleared: one filter, in the options' order, gone with its last one.
```

**186. `ValuePanel`** — depth ≥ 2 · orphan-root

```text
🚀 ValuePanel(properties: Readonly<ValuePanelProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/value-panel.tsx:45]
   ↳ Renders a comparison and the inputs for a number, duration, text or date, over its own values and any ready-made ranges.
  └─> useAttributePicks(): UseAttributePicksResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-attribute-picks/use-attribute-picks.ts:24]
     ↳ Reads what the query picks, and writes ticks and typed rules, keeping required filters.
```

**187. `write`** — depth ≥ 2 · orphan-root

```text
🚀 write(typed: string | readonly string[]): string | readonly string[] | undefined [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/value-panel.tsx:80]
  └─> toRule(…): QueryFilterRule [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/value-panel.tsx:303]
     ↳ The rule a comparison writes of these values, in the filter named.
```

**188. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/value-panel.tsx:275]
  └─> map(…)(…): string [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/value-panel.tsx:279]
```

**189. `expect`** — depth ≥ 2 · orphan-root

```text
🚀 expect(own: string): void [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/value-panel.tsx:334]
  └─> setState(…)(…): { count: number; seen: string; own: string; } [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/value-panel.tsx:335]
```

**190. `ValueInputs`** — depth ≥ 2 · orphan-root

```text
🚀 ValueInputs(…): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/value-panel.tsx:341]
   ↳ The inputs for the attribute's kind, or why a full filter takes none.
  └─> useQueryCatalog(): UseQueryCatalogResult [projects/common/presentation/src/components/querying/query-link/hooks/use-query-catalog/use-query-catalog.ts:38]
     ↳ Reads the catalog and writes slices of the query.
```

**191. `PageStrip`** — depth ≥ 2 · orphan-root

```text
🚀 PageStrip(properties: Readonly<PageStripProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/page-strip/page-strip.tsx:24]
   ↳ Renders the page strip: the rows shown, a step to the page before or after, and the page sizes and pages.
  └─> useQueryCatalog(): UseQueryCatalogResult [projects/common/presentation/src/components/querying/query-link/hooks/use-query-catalog/use-query-catalog.ts:38]
     ↳ Reads the catalog and writes slices of the query.
```

**192. `onSubmit`** — depth ≥ 2 · orphan-root

```text
🚀 onSubmit(): void [projects/common/presentation/src/components/querying/query-bar/components/search-box/hooks/use-search-text/use-search-text.ts:55]
  └─> setState(…)(…): { seen: string; text: string; isPending: false; sent: readonly string[]; } [projects/common/presentation/src/components/querying/query-bar/components/search-box/hooks/use-search-text/use-search-text.ts:60]
```

**193. `onType`** — depth ≥ 2 · orphan-root

```text
🚀 onType(next: string): void [projects/common/presentation/src/components/querying/query-bar/components/search-box/hooks/use-search-text/use-search-text.ts:69]
  └─> setState(…)(…): { seen: string; sent: readonly string[]; isPending: true; text: string; } [projects/common/presentation/src/components/querying/query-bar/components/search-box/hooks/use-search-text/use-search-text.ts:70]
```

**194. `drawStrips`** — depth ≥ 2 · orphan-root

```text
🚀 drawStrips(properties: BarStripsProperties): ReactNode [projects/common/presentation/src/components/querying/query-bar/query-bar.tsx:232]
  └─> map(…)(name: AttributeStrip): JSX.Element [projects/common/presentation/src/components/querying/query-bar/query-bar.tsx:265]
```

**195. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(read: Omit<WaitingRead, "reject" | "resolve">): Promise<unknown> [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:86]
  └─> anonymous(resolve: (value: unknown) => void, reject: (reason?: any) => void): void [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:95]
```

**196. `isRetried`** — depth 2 · orphan-root

```text
🚀 isRetried(failureCount: number, error: Error): boolean [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:129]
   ↳ Whether to send again: a failure that may pass, up to the limit.
  └─> isPassingFailure(error: unknown): boolean [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:71]
     ↳ Whether reading again may work: a network failure or a server error, never a refusal.
```

**197. `readLinkDays`** — depth 2 · orphan-root

```text
🚀 readLinkDays(filter: readonly QueryFilterRule[] | undefined): LinkDays | undefined [projects/common/presentation/src/components/querying/query-link/hooks/use-date-rules/use-date-rules.ts:36]
   ↳ The link's date rule as written, a word unresolved, or nothing.
  └─> isRelativePeriod(value: string): value is RelativePeriod [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/date-picker.utilities.ts:10]
     ↳ Whether a value names a current period.
```

**198. `collapseFacet`** — depth 2 · orphan-root

```text
🚀 collapseFacet(value: QueryState, level: number): QueryState [projects/common/presentation/src/components/querying/query-link/hooks/use-open-paths/hooks/use-open-facets/use-open-facets.ts:35]
   ↳ Closes every heading of a facet, counted from 0, and what they hold.
  └─> withOpenPaths(value: QueryState, entries: readonly (readonly [string, number])[]): QueryState [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:83]
     ↳ The query with these headings open; none leaves no `open` behind.
```

**199. `expandFacet`** — depth 2 · orphan-root

```text
🚀 expandFacet(value: QueryState, keys: readonly string[]): QueryState [projects/common/presentation/src/components/querying/query-link/hooks/use-open-paths/hooks/use-open-facets/use-open-facets.ts:45]
   ↳ Opens headings, in the order given, each keeping any page it was on.
  └─> withOpenPaths(value: QueryState, entries: readonly (readonly [string, number])[]): QueryState [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:83]
     ↳ The query with these headings open; none leaves no `open` behind.
```

**200. `withHeadingPagination`** — depth 2 · orphan-root

```text
🚀 withHeadingPagination(…): QueryState [projects/common/presentation/src/components/querying/query-link/hooks/use-open-paths/hooks/use-open-facets/use-open-facets.ts:103]
   ↳ Another page of an opened heading, or another size that keeps it drawn.
  └─> toPathKey(path: readonly string[]): string [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:78]
     ↳ The name a heading's path goes by in the query's `open`.
```

**201. `toTickedDisplay`** — depth 2 · orphan-root

```text
🚀 toTickedDisplay(…): TSlug[] [projects/common/presentation/src/components/querying/query-link/hooks/use-stated-query/use-stated-query.ts:103]
   ↳ The display options with a layout's ticks in place of those it shows.
  └─> filter(…)(slug: TSlug): boolean [projects/common/presentation/src/components/querying/query-link/hooks/use-stated-query/use-stated-query.ts:112]
```

**202. `formatMeasure`** — depth 2 · orphan-root

```text
🚀 formatMeasure(value: null | number | undefined): string [projects/common/presentation/src/components/querying/query-results/hooks/use-result-format/use-result-format.ts:30]
   ↳ A measure as text, its digits grouped, or a dash when unknown.
  └─> formatValue(value: null | number | undefined): string [projects/common/presentation/src/components/querying/query-results/hooks/use-result-format/use-result-format.ts:40]
     ↳ A value as text, rounded to four decimals, or a dash when unknown.
```

**203. `onDoubleClick`** — depth ≥ 2 · orphan-root

```text
🚀 onDoubleClick(event: MouseEvent<HTMLElement>): void [projects/common/presentation/src/components/querying/query-results/components/result-cards/hooks/use-card-widths/use-card-widths.ts:20]
  └─> setWidth(…): void [projects/common/presentation/src/components/querying/query-results/components/result-cards/hooks/use-card-widths/use-card-widths.ts:138]
     ↳ Gives a handle's card as many of the wanted columns as there are, and remembers them.
```

**204. `onKeyDown`** — depth ≥ 2 · orphan-root

```text
🚀 onKeyDown(event: KeyboardEvent<HTMLElement>): void [projects/common/presentation/src/components/querying/query-results/components/result-cards/hooks/use-card-widths/use-card-widths.ts:23]
  └─> readWidth(handle: HTMLElement): { columns: number; width: number; } [projects/common/presentation/src/components/querying/query-results/components/result-cards/hooks/use-card-widths/use-card-widths.ts:130]
     ↳ What `useMasonry` told a handle: its card's columns, and the grid's.
```

**205. `keepPacked`** — depth 2 · orphan-root

```text
🚀 keepPacked(grid: HTMLUListElement): () => void [projects/common/presentation/src/components/querying/query-results/components/result-cards/hooks/use-masonry/use-masonry.ts:27]
   ↳ Packs a grid as its cards come, go, move and change size, until detached.
  └─> anonymous(changes: MutationRecord[]): void [projects/common/presentation/src/components/querying/query-results/components/result-cards/hooks/use-masonry/use-masonry.ts:31]
```

**206. `SizedTable`** — depth 2 · orphan-root

```text
🚀 SizedTable(properties: Readonly<SizedTableProperties>): ReactNode [projects/common/presentation/src/components/querying/query-results/components/results-table/components/sized-table/sized-table.tsx:27]
   ↳ Renders a table whose columns keep the widths given, so that two of them line up.
  └─> map(…)({ slug, width }: ResultsTableColumn): JSX.Element [projects/common/presentation/src/components/querying/query-results/components/results-table/components/sized-table/sized-table.tsx:62]
```

**207. `PinnedTable`** — depth 2 · orphan-root

```text
🚀 PinnedTable(properties: Readonly<PinnedTableProperties>): ReactNode [projects/common/presentation/src/components/querying/query-results/components/results-table/components/pinned-table/pinned-table.tsx:26]
   ↳ Renders a table filling its parent, its header and open headings kept over the rows, which never show behind them.
  └─> useTableSticky(): UseTableStickyResult [projects/common/presentation/src/components/querying/query-results/components/results-table/hooks/use-table-sticky/use-table-sticky.ts:14]
     ↳ Keeps a table's header in step with its rows, and hides what of them is under the headings stuck over them.
```

**208. `findHeldTotal`** — depth 2 · orphan-root

```text
🚀 findHeldTotal(…): number | undefined [projects/common/presentation/src/components/querying/query-results/hooks/use-query-read/hooks/use-facet-reads/use-facet-reads.ts:31]
   ↳ The total of the top facet or rows a query shows, from any page held.
  └─> findPageTotal(client: QueryClient, queryKey: QueryReadKey): number | undefined [projects/common/presentation/src/components/querying/query-results/hooks/use-query-read/hooks/use-facet-reads/use-facet-reads.ts:54]
     ↳ The total of a facet or its rows, from any page of it the client holds.
```

**209. `paginate`** — depth ≥ 2 · orphan-root

```text
🚀 paginate(pagination: { page: number; size: number; }): void [projects/common/presentation/src/components/querying/query-link/hooks/use-heading-paging/use-heading-paging.ts:26]
  └─> toPathKey(path: readonly string[]): string [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:78]
     ↳ The name a heading's path goes by in the query's `open`.
```

**210. `turn`** — depth ≥ 2 · orphan-root

```text
🚀 turn(pagination: { page: number; size: number; }): void [projects/common/presentation/src/components/querying/query-results/components/facet-footer/hooks/use-kept-height/use-kept-height.ts:26]
  └─> toRowsHeight(footer: Element, pathKey: string): number [projects/common/presentation/src/components/querying/query-results/components/facet-footer/hooks/use-kept-height/use-kept-height.ts:50]
     ↳ How tall the rows between a facet's heading row and its footer row are.
```

**211. `FooterRow`** — depth ≥ 2 · orphan-root

```text
🚀 FooterRow(…): ReactNode [projects/common/presentation/src/components/querying/query-results/components/facet-footer/facet-footer.tsx:179]
   ↳ The table's row of a facet's status and pager, indented as its facet.
  └─> useResultFormat(): UseResultFormatResult [projects/common/presentation/src/components/querying/query-results/hooks/use-result-format/use-result-format.ts:14]
     ↳ Words and lays out what the results draw.
```

**212. `handlePress`** — depth ≥ 2 · orphan-root

```text
🚀 handlePress(event: MouseEvent<HTMLElement>): void [projects/common/presentation/src/components/querying/query-results/components/results-view/components/results-entries/components/results-row/results-row.tsx:62]
  └─> isOwnPress({ currentTarget, target, }: MouseEvent<HTMLElement>): boolean [projects/common/presentation/src/components/querying/query-results/components/results-view/components/results-entries/components/results-row/results-row.tsx:168]
     ↳ Whether a press is the row's: not a link's or a button's.
```

**213. `HeadingLead`** — depth ≥ 2 · orphan-root

```text
🚀 HeadingLead(properties: Readonly<HeadingLeadProperties>): ReactNode [projects/common/presentation/src/components/querying/query-results/components/heading-facet/components/heading-list/components/heading-lead/heading-lead.tsx:26]
   ↳ Renders what an open heading says before what it holds, as a row of its table.
  └─> useResultFormat(): UseResultFormatResult [projects/common/presentation/src/components/querying/query-results/hooks/use-result-format/use-result-format.ts:14]
     ↳ Words and lays out what the results draw.
```

**214. `toHeadingEntries`** — depth 2 · orphan-root

```text
🚀 toHeadingEntries(…): HeadingEntry[] [projects/common/presentation/src/components/querying/query-results/components/heading-facet/components/heading-list/hooks/use-heading-entries/use-heading-entries.ts:30]
   ↳ Each heading with its path, whether it is open, and what toggles it.
  └─> toPathKey(path: readonly string[]): string [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:78]
     ↳ The name a heading's path goes by in the query's `open`.
```

**215. `toShownColumns`** — depth 2 · orphan-root

```text
🚀 toShownColumns(…): readonly QueryCatalogOption[] [projects/common/presentation/src/components/querying/query-results/hooks/use-shown-columns/use-shown-columns.ts:31]
   ↳ The columns, less each that a facet fixes: one its attribute lists as a property, or is.
  └─> expandFacets(…): string[] [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/attribute-index.utilities.ts:9]
     ↳ A grouping's facets or a sort's fields as the APIs count them: a root as its attributes, disabled too, each once.
```

**216. `writeQuery`** — depth 2 · orphan-root

```text
🚀 writeQuery(query: Partial<QueryState>): Record<string, unknown> [projects/common/presentation/src/components/querying/query-bar/query-bar.fixtures.ts:136]
   ↳ A query as a router writes it into a link, one parameter per part.
  └─> map(…)([key, text]: [string, string]): [string, unknown] [projects/common/presentation/src/components/querying/query-bar/query-bar.fixtures.ts:147]
```

**217. `renderCells`** — depth 2 · orphan-root

```text
🚀 renderCells(…): ReactElement<unknown, string | JSXElementConstructor<any>> [projects/common/presentation/src/components/querying/query-results/query-results.fixtures.ts:97]
   ↳ An item's cells, a row header first, then its weight where that is a column.
  └─> some(…)({ slug }: QueryCatalogOption): boolean [projects/common/presentation/src/components/querying/query-results/query-results.fixtures.ts:106]
```

**218. `readFacet`** — depth 2 · orphan-root

```text
🚀 readFacet(…): Promise<QueryFacetAnswer> [projects/common/presentation/src/components/querying/query-results/query-results.fixtures.ts:130]
  └─> answer<TAnswer>(given: TAnswer): Promise<TAnswer> [projects/common/presentation/src/components/querying/query-results/query-results.fixtures.ts:121]
     ↳ Answers once the gate open when it was asked opens.
```

**219. `readRows`** — depth 2 · orphan-root

```text
🚀 readRows(…): Promise<{ rows: Item[]; total: number; }> [projects/common/presentation/src/components/querying/query-results/query-results.fixtures.ts:135]
  └─> answer<TAnswer>(given: TAnswer): Promise<TAnswer> [projects/common/presentation/src/components/querying/query-results/query-results.fixtures.ts:121]
     ↳ Answers once the gate open when it was asked opens.
```

**220. `hold`** — depth 2 · orphan-root

```text
🚀 hold(): () => void [projects/common/presentation/src/components/querying/query-results/query-results.fixtures.ts:147]
  └─> anonymous(resolve: (value: void | PromiseLike<void>) => void): void [projects/common/presentation/src/components/querying/query-results/query-results.fixtures.ts:149]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `FacetOperator` | 7 | `useAttributeIndex`, `useQueryCatalog`, `useOperatorChoices`, `useValueComparisons`, `useStripMenu`, `find(…)`, `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/facet-actions/components/facet-operator/facet-operator.tsx:45` |
| `QueryMenuTree` | 7 | `useMenuValues`, `useMenuRows`, `useQueryMenuColumns`, `useQueryMenuOpen`, `useQueryMenuFocus`, `useQueryMenuPicks`, `useQueryMenuHighlight` | `projects/common/presentation/src/components/querying/query-menu-tree/query-menu-tree.tsx:66` |
| `toggleFilter` | 7 | `readRules`, `toChange`, `toClearedRules`, `toTickedRules`, `toJoin`, `toJoinedRules`, `keepRequired` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-attribute-picks/use-attribute-picks.ts:251` |

<details>
<summary>296 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `toMenuAttributes` | 7 | `toWithResults`, `toMetricAttributes`, `expandFacets`, `map(…)`, `filter(…)`, `toLoneDefault`, `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-menu-attributes/use-menu-attributes.ts:78` |
| `PickedList` | 7 | `useAttributePicks`, `toGroups`, `flatMap(…)`, `useEffect(…)`, `map(…)`, `map(…)`, `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/picked-list.tsx:56` |
| `useOptionGroups` | 7 | `toValuesGroup`, `toSteps`, `toOpened`, `toToggle`, `findPicks`, `toOptionRows`, `toRulesWithOneMore` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/components/option-groups/hooks/use-option-groups/use-option-groups.ts:30` |
| `ValuePanel` | 7 | `useAttributePicks`, `useValueComparisons`, `useAttributeIndex`, `useRevision`, `find(…)`, `toRule`, `toProbe` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/value-panel.tsx:45` |
| `QueryBar` | 7 | `useQueryCatalog`, `useSheetCatalog`, `usePhoneLayout`, `useCompactFocus`, `useBarStrips`, `useOptionRequests`, `useEffect(…)` | `projects/common/presentation/src/components/querying/query-bar/query-bar.tsx:101` |
| `useResults` | 7 | `useFacetReads`, `useHeldReads`, `useState(…)`, `toRequest`, `toQueryInput`, `useCallback(…)`, `useEffect(…)` | `projects/common/presentation/src/components/querying/query-results/hooks/use-results/use-results.ts:19` |
| `toQueryInput` | 6 | `listSortFacets`, `hasScoredRule`, `toClause`, `toSentValues`, `joinAlternatives`, `toDefaultPageSize` | `projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:68` |
| `indexAttributes` | 6 | `toChildren`, `toSelectable`, `toOffered`, `toDeepestFirst`, `toCovered`, `toRanged` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index.ts:44` |
| `useQueryMenuHighlight` | 6 | `useMenuValues`, `useMenuKeys`, `useMenuRows`, `filter(…)`, `find(…)`, `useEffect(…)` | `projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-query-menu-highlight/use-query-menu-highlight.ts:23` |
| `QueryStrip` | 6 | `useStripLines`, `useMenuNodes`, `useFacetKeys`, `map(…)`, `useRemovalFocus`, `map(…)` | `projects/common/presentation/src/components/querying/query-strip/query-strip.tsx:58` |
| `ViewStrip` | 6 | `useMenuKeys`, `useQueryCatalog`, `useQuerySlices`, `useShownView`, `useMenuNodes`, `toSingle(…)` | `projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/view-strip/view-strip.tsx:37` |
| `toRows` | 6 | `isOpening`, `toWaiting`, `boxState`, `toBox`, `toStandingReason`, `headSections` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-row/hooks/use-attribute-rows/use-attribute-rows.ts:186` |
| `toggleFacet` | 6 | `toggleSelect`, `toFacetMembers`, `every(…)`, `toRemainingFacets`, `toRemovable`, `from(…)` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-facet-toggle/use-facet-toggle.ts:79` |
| `useStripDrawing` | 6 | `useQuerySlices`, `useAttributeIndex`, `useAttributeStrip`, `useMenuAttributes`, `useFacetName`, `useValueComparisons` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-strip-drawing/use-strip-drawing.ts:21` |
| `AttributeQueryStrip` | 6 | `useFacetEdits`, `useQueryCatalog`, `useAttributeStrip`, `useMenuAttributes`, `useStripDrawing`, `useEditedFilter` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/attribute-query-strip.tsx:56` |
| `SheetStrips` | 6 | `useQuerySlices`, `useQueryCatalog`, `useAttributeStrip`, `useAttributeIndex`, `useMenuAttributes`, `filter(…)` | `projects/common/presentation/src/components/querying/query-bar/components/arrangement-sheet/components/sheet-strips/sheet-strips.tsx:52` |
| `ArrangementSheet` | 6 | `useQueryCatalog`, `useQuerySlices`, `useSheetEntries`, `useShownView`, `toSheetEntries(…)`, `find(…)` | `projects/common/presentation/src/components/querying/query-bar/components/arrangement-sheet/arrangement-sheet.tsx:63` |
| `OptionGroups` | 6 | `useAttributePaths`, `useAttributePicks`, `useAttributeRows`, `map(…)`, `useOptionGroups`, `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/components/option-groups/option-groups.tsx:38` |
| `toLoadingCatalog` | 6 | `filter(…)`, `find(…)`, `filter(…)`, `toNamedAttributes`, `listNamed`, `toNamedOptions` | `projects/common/presentation/src/components/querying/query-link/hooks/use-loading-catalog/use-loading-catalog.ts:94` |
| `toOverReason` | 5 | `toFilterLimitReason`, `toSelectingReason`, `expandFacets`, `map(…)`, `map(…)` | `projects/common/presentation/src/components/querying/query-link/hooks/use-query-catalog/use-query-catalog.ts:258` |
| `QueryOptionLine` | 5 | `useMenuValues`, `useInputTabStop`, `toMark`, `toLinks`, `toTrailing` | `projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/components/query-option-line/query-option-line.tsx:40` |
| `QueryOption` | 5 | `useMenuValues`, `useMenuRows`, `useQueryOptionHandlers`, `toAttributes`, `map(…)` | `projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/query-option.tsx:34` |
| `useQueryMenuColumns` | 5 | `useMenuRows`, `toDeepest`, `map(…)`, `listPath`, `findFirstBranch` | `projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-query-menu-columns/use-query-menu-columns.ts:14` |
| `useQueryMenuFocus` | 5 | `useMenuValues`, `useMenuKeys`, `find(…)`, `some(…)`, `useEffect(…)` | `projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-query-menu-focus/use-query-menu-focus.ts:18` |
| `toWritten` | 5 | `toSplitSelection`, `toOwnGrouping`, `toNextFacets`, `toChosenBeside`, `toOwnFacets` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-attribute-strip/use-attribute-strip.ts:417` |
| `useMenuNavigation` | 5 | `useColumnFocus`, `useOpenPath`, `useCallback(…)`, `useEffect(…)`, `useEffect(…)` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-menu-navigation/use-menu-navigation.ts:24` |
| `toFacetName` | 5 | `toPicked`, `find(…)`, `toTyped`, `toStepName`, `toName` | `projects/common/presentation/src/components/querying/query-bar/components/facet-actions/components/facet-name/hooks/use-facet-name/use-facet-name.ts:43` |
| `AttributeMenu` | 5 | `useColumnFocus`, `useAttributeIndex`, `useMenuNavigation`, `toOpeningAttribute`, `useEffect(…)` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/attribute-menu.tsx:64` |
| `RowActions` | 5 | `map(…)`, `map(…)`, `map(…)`, `map(…)`, `useEffect(…)` | `projects/common/presentation/src/components/querying/query-bar/components/facet-actions/components/row-actions/row-actions.tsx:32` |
| `SearchBox` | 5 | `useQueryCatalog`, `listWritten`, `findSearchText`, `toSearchRules`, `useSearchText` | `projects/common/presentation/src/components/querying/query-bar/components/search-box/search-box.tsx:26` |
| `HeadingFacts` | 5 | `useHeadingProperties`, `useQueryCatalog`, `useResultFormat`, `map(…)`, `map(…)` | `projects/common/presentation/src/components/querying/query-results/components/heading-facet/components/heading-item/components/heading-facts/heading-facts.tsx:39` |
| `onPointerDown` | 5 | `readWidth`, `readColumns`, `findRowEnd`, `addEventListener(…)`, `addEventListener(…)` | `projects/common/presentation/src/components/querying/query-results/components/result-cards/hooks/use-card-widths/use-card-widths.ts:40` |
| `FacetFooter` | 5 | `useFacetEnd`, `useHeadingPaging`, `toFacetPage`, `useKeptHeight`, `toPathKey` | `projects/common/presentation/src/components/querying/query-results/components/facet-footer/facet-footer.tsx:49` |
| `HeadingList` | 5 | `useQuerySlices`, `useHeadingEntries`, `map(…)`, `useEffect(…)`, `map(…)` | `projects/common/presentation/src/components/querying/query-results/components/heading-facet/components/heading-list/heading-list.tsx:43` |
| `QueryResults` | 5 | `useShownColumns`, `toDefaultPageSize`, `toLayout`, `toRequest`, `toQueryInput` | `projects/common/presentation/src/components/querying/query-results/query-results.tsx:43` |
| `toFacetOptions` | 5 | `toDefaultPageSize`, `toRequest`, `toQueryInput`, `toFacetPage`, `toFacetRead` | `projects/common/presentation/src/components/querying/query-results/query-results.fixtures.ts:171` |
| `toRowsOptions` | 5 | `toDefaultPageSize`, `toRequest`, `toQueryInput`, `toFacetPage`, `toRowsRead` | `projects/common/presentation/src/components/querying/query-results/query-results.fixtures.ts:196` |
| `toShownView` | 4 | `listOwnRules`, `isSame`, `toFiltering`, `filter(…)` | `projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/view-strip/hooks/use-shown-view/use-shown-view.ts:173` |
| `QueryPagerMenu` | 4 | `useMenuNodes`, `toItems`, `map(…)`, `toSingle(…)` | `projects/common/presentation/src/components/querying/query-pager/components/query-pager-menu/query-pager-menu.tsx:34` |
| `removeFacet` | 4 | `tidyFilters`, `isRequiredFacet`, `isLoneDefault`, `writeFacets` | `projects/common/presentation/src/components/querying/query-bar/components/facet-actions/hooks/use-facet-edits/use-facet-edits.ts:219` |
| `LayoutStrip` | 4 | `useQueryCatalog`, `useMenuNodes`, `some(…)`, `toSingle(…)` | `projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/layout-strip/layout-strip.tsx:18` |
| `toDrawing` | 4 | `hasScoredRule`, `listSortFacets`, `toChosenBeside`, `toSelected` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-attribute-strip/use-attribute-strip.ts:122` |
| `AttributeRow` | 4 | `useAttributeIndex`, `useAttributeRows`, `useBlockedRow`, `toText` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-row/attribute-row.tsx:57` |
| `AttributeTree` | 4 | `useCallback(…)`, `map(…)`, `findIndex(…)`, `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-tree/attribute-tree.tsx:46` |
| `AttributeState` | 4 | `useAttributeMatches`, `useAttributePicks`, `useFacetToggle`, `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-state/attribute-state.tsx:57` |
| `SheetRow` | 4 | `useAttributeIndex`, `toText`, `map(…)`, `toArrow` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/attribute-list/components/sheet-row/sheet-row.tsx:36` |
| `AttributeList` | 4 | `useAttributePaths`, `useAttributeRows`, `map(…)`, `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/attribute-list/attribute-list.tsx:24` |
| `QuerySheet` | 4 | `useFacetEdits`, `useSheetRows`, `useSheetView`, `toShown` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/query-sheet.tsx:62` |
| `AttributeColumns` | 4 | `useAttributePaths`, `useAttributeRows`, `useEffect(…)`, `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-columns/attribute-columns.tsx:46` |
| `sendBatch` | 4 | `addEventListener(…)`, `postOperation`, `toOwnData`, `sendReads` | `projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:174` |
| `readLinkFiltering` | 4 | `parseRules`, `isRelativePeriod`, `toQueryInput`, `some(…)` | `projects/common/presentation/src/components/querying/query-link/components/query-language/query-language.utilities.ts:11` |
| `withHeadingPagination` | 4 | `toPathKey`, `toHeldRows`, `resized`, `withOpenPaths` | `projects/common/presentation/src/components/querying/query-link/hooks/use-open-paths/hooks/use-open-facets/use-open-facets.ts:103` |
| `ResultCards` | 4 | `useResultFormat`, `useMasonry`, `useCardWidths`, `map(…)` | `projects/common/presentation/src/components/querying/query-results/components/result-cards/result-cards.tsx:36` |
| `clipRows` | 4 | `readRows`, `toPushes`, `toStackBottom`, `toPlan` | `projects/common/presentation/src/components/querying/query-results/components/results-table/hooks/use-table-sticky/use-table-sticky.ts:30` |
| `look` | 4 | `findHeadings`, `hasPendingRead`, `stop`, `scrollToHeading` | `projects/common/presentation/src/components/querying/query-results/hooks/use-results/hooks/use-held-reads/use-held-reads.ts:61` |
| `FacetSkeleton` | 4 | `useResultFormat`, `from(…)`, `map(…)`, `map(…)` | `projects/common/presentation/src/components/querying/query-results/components/facet-skeleton/facet-skeleton.tsx:47` |
| `listChoices` | 3 | `listSteps`, `toPickingComparisons`, `toCompared` | `projects/common/presentation/src/components/querying/query-bar/components/facet-actions/components/facet-operator/hooks/use-operator-choices/use-operator-choices.ts:45` |
| `listRows` | 3 | `listOpenRows`, `listMatches`, `noteShared` | `projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-rows/use-menu-rows.ts:216` |
| `toChecked` | 3 | `toPickState`, `listValues`, `listLeaves` | `projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-values/use-menu-values.ts:93` |
| `toCounts` | 3 | `listValues`, `listLeaves`, `filter(…)` | `projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-values/use-menu-values.ts:114` |
| `readColumnKey` | 3 | `toColumnStep`, `isPress`, `toFirstChild` | `projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-keys/use-menu-keys.ts:106` |
| `readKey` | 3 | `toStep`, `toBranchMove`, `isPress` | `projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-keys/use-menu-keys.ts:133` |
| `followKey` | 3 | `readAction`, `moveTo`, `focusSearch` | `projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-query-menu-focus/use-query-menu-focus.ts:74` |
| `onKeyDown` | 3 | `toEndMove`, `isRowKey`, `isBoxKey` | `projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-query-menu-highlight/use-query-menu-highlight.ts:55` |
| `useQueryMenuOpen` | 3 | `useMenuRows`, `filter(…)`, `map(…)` | `projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-query-menu-open/use-query-menu-open.ts:13` |
| `toLinkedViews` | 3 | `toViewed`, `toLink(…)`, `toLink` | `projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/view-strip/hooks/use-shown-view/use-shown-view.ts:121` |
| `toKnownQuery` | 3 | `toKnownRules`, `filter(…)`, `filter(…)` | `projects/common/presentation/src/components/querying/query-link/query-rules.utilities.ts:147` |
| `findUnknownSlug` | 3 | `listFilterSlugs`, `listNamedSlugs`, `find(…)` | `projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:86` |
| `toChosen` | 3 | `toUnreadChosen`, `toChosenGrouping`, `toChosenSorting` | `projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:178` |
| `withOpen` | 3 | `toPathKey`, `filter(…)`, `withOpenPaths` | `projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:323` |
| `QueryPager` | 3 | `toRange`, `toStep`, `toPart` | `projects/common/presentation/src/components/querying/query-pager/query-pager.tsx:38` |
| `pickedSlugs` | 3 | `readRules`, `toFacets`, `toMembers` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-attribute-picks/use-attribute-picks.ts:85` |
| `FacetMenu` | 3 | `useStripMenu`, `map(…)`, `filter(…)` | `projects/common/presentation/src/components/querying/query-bar/components/facet-actions/components/facet-menu/facet-menu.tsx:40` |
| `keepOnly` | 3 | `keepFilter`, `isRequiredFacet`, `writeFacets` | `projects/common/presentation/src/components/querying/query-bar/components/facet-actions/hooks/use-facet-edits/use-facet-edits.ts:149` |
| `FacetActions` | 3 | `useAttributePicks`, `useFacetEdits`, `toItems` | `projects/common/presentation/src/components/querying/query-bar/components/facet-actions/facet-actions.tsx:48` |
| `SettingsStrip` | 3 | `useMenuNodes`, `toDisplayRows`, `some(…)` | `projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/settings-strip/settings-strip.tsx:19` |
| `useBlockedRow` | 3 | `useQueryCatalog`, `useAttributePicks`, `useFacetToggle` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-row/hooks/use-blocked-row/use-blocked-row.ts:16` |
| `ScopeNotice` | 3 | `useAttributeIndex`, `useFacetName`, `useValueComparisons` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/scope-notice/scope-notice.tsx:26` |
| `AttributeValues` | 3 | `useAttributePaths`, `useAttributeRows`, `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/attribute-list/components/attribute-values/attribute-values.tsx:33` |
| `AttributeSection` | 3 | `useAttributePaths`, `useAttributeRows`, `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/attribute-list/components/attribute-section/attribute-section.tsx:24` |
| `DatePickerModes` | 3 | `useDatePeriods`, `filter(…)`, `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/components/date-picker-modes/date-picker-modes.tsx:28` |
| `DatePickerPeriods` | 3 | `useDatePeriods`, `useState(…)`, `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/components/date-picker-periods/date-picker-periods.tsx:27` |
| `DatePickerWeeks` | 3 | `useDatePeriods`, `useState(…)`, `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/components/date-picker-weeks/date-picker-weeks.tsx:27` |
| `DatePickerPanel` | 3 | `useDatePeriods`, `useState(…)`, `useState(…)` | `projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/date-picker-panel.tsx:38` |
| `PickedFacet` | 3 | `useAttributeIndex`, `useFacetName`, `useValueComparisons` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/components/picked-facet/picked-facet.tsx:57` |
| `SheetAttributes` | 3 | `useAttributeIndex`, `useMenuNavigation`, `useOpenAttributes` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/sheet-attributes.tsx:35` |
| `toRows` | 3 | `map(…)`, `map(…)`, `filter(…)` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/hooks/use-sheet-rows/use-sheet-rows.ts:21` |
| `toOpeningAttribute` | 3 | `find(…)`, `map(…)`, `find(…)` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/attribute-menu.tsx:196` |
| `OptionGroup` | 3 | `useQueryCatalog`, `useAttributeIndex`, `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/components/option-groups/components/option-group/option-group.tsx:42` |
| `toSearchRules` | 3 | `findSearchText`, `filter(…)`, `toEditedValues` | `projects/common/presentation/src/components/querying/query-bar/components/search-box/search-box.tsx:164` |
| `anonymous` | 3 | `anonymous`, `then(…)`, `anonymous` | `projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:86` |
| `useStatedQuery` | 3 | `useQueryCatalog`, `useCallback(…)`, `useCallback(…)` | `projects/common/presentation/src/components/querying/query-link/hooks/use-stated-query/use-stated-query.ts:13` |
| `useHeadingProperties` | 3 | `useFacetName`, `useQueryCatalog`, `useResultFormat` | `projects/common/presentation/src/components/querying/query-results/components/heading-facet/components/heading-item/components/heading-facts/hooks/use-heading-properties/use-heading-properties.ts:17` |
| `packCards` | 3 | `measureCards`, `from(…)`, `markCard` | `projects/common/presentation/src/components/querying/query-results/components/result-cards/hooks/use-masonry/use-masonry.ts:92` |
| `useQueryRead` | 3 | `useFacetReads`, `useEffect(…)`, `toError` | `projects/common/presentation/src/components/querying/query-results/hooks/use-query-read/use-query-read.ts:15` |
| `ResultsRow` | 3 | `useTableRow`, `toPathKey`, `useState(…)` | `projects/common/presentation/src/components/querying/query-results/components/results-view/components/results-entries/components/results-row/results-row.tsx:32` |
| `handlePress` | 3 | `isOwnPress`, `isSelecting`, `handleToggle` | `projects/common/presentation/src/components/querying/query-results/components/results-view/components/results-entries/components/results-row/results-row.tsx:62` |
| `ResultsView` | 3 | `useQueryRead`, `toRowsRead`, `toFacetPage` | `projects/common/presentation/src/components/querying/query-results/components/results-view/results-view.tsx:32` |
| `HeadingFacet` | 3 | `useQueryRead`, `toFacetRead`, `toFacetPage` | `projects/common/presentation/src/components/querying/query-results/components/heading-facet/heading-facet.tsx:32` |
| `toSettings` | 3 | `toRequest`, `toQueryInput`, `toMemory` | `projects/common/presentation/src/components/querying/query-results/query-results.fixtures.ts:211` |
| `expandGrouping` | 2 | `expandFacets`, `isRoot` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/attribute-index.utilities.ts:50` |
| `expandSorting` | 2 | `expandFacets`, `isRoot` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/attribute-index.utilities.ts:68` |
| `toRankedQuery` | 2 | `hasScoredRule`, `listSortFacets` | `projects/common/presentation/src/components/querying/query-link/hooks/use-query-catalog/use-query-catalog.ts:318` |
| `toggleAll` | 2 | `filter(…)`, `filter(…)` | `projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-values/use-menu-values.ts:130` |
| `pressInputOrLink` | 2 | `focusInput`, `clickLink` | `projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-keys/use-menu-keys.ts:82` |
| `QueryMenuColumns` | 2 | `useMenuRows`, `map(…)` | `projects/common/presentation/src/components/querying/query-menu-tree/components/query-menu-columns/query-menu-columns.tsx:28` |
| `QueryMenuList` | 2 | `useMenuRows`, `map(…)` | `projects/common/presentation/src/components/querying/query-menu-tree/components/query-menu-list/query-menu-list.tsx:28` |
| `useQueryMenuPicks` | 2 | `useMenuValues`, `filter(…)` | `projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-query-menu-picks/use-query-menu-picks.ts:14` |
| `fitOpen` | 2 | `toEncodedLength`, `withOpenPaths` | `projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:14` |
| `readQuery` | 2 | `fitOpen`, `latestSortFacets` | `projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:36` |
| `readDates` | 2 | `isRelativePeriod`, `toRelativeRange` | `projects/common/presentation/src/components/querying/query-link/query-rules.utilities.ts:111` |
| `findRequired` | 2 | `isRequiredRule`, `filter(…)` | `projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:65` |
| `listNamedSlugs` | 2 | `toOffered`, `canScore` | `projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:143` |
| `toUnreadChosen` | 2 | `isRanked`, `isNaming` | `projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:298` |
| `toCallerMenu` | 2 | `map(…)`, `toCallerNodes` | `projects/common/presentation/src/components/querying/query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes.ts:49` |
| `onValueChange` | 2 | `splitCallerValues`, `toChanges` | `projects/common/presentation/src/components/querying/query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes.ts:68` |
| `toPlaces` | 2 | `toFacets`, `toMembers` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-attribute-picks/use-attribute-picks.ts:355` |
| `useTapTooltip` | 2 | `useCallback(…)`, `useMemo(…)` | `projects/common/presentation/src/components/querying/query-strip/components/query-facet/components/query-facet-locked/hooks/use-tap-tooltip/use-tap-tooltip.ts:16` |
| `QueryFacet` | 2 | `toButton`, `map(…)` | `projects/common/presentation/src/components/querying/query-strip/components/query-facet/query-facet.tsx:35` |
| `useFacetKeys` | 2 | `every(…)`, `toFacetKeys` | `projects/common/presentation/src/components/querying/query-strip/hooks/use-facet-keys/use-facet-keys.ts:12` |
| `useRemovalFocus` | 2 | `map(…)`, `useEffect(…)` | `projects/common/presentation/src/components/querying/query-strip/hooks/use-removal-focus/use-removal-focus.ts:16` |
| `observeStripLines` | 2 | `getBoxElement`, `markStripLines` | `projects/common/presentation/src/components/querying/query-strip/hooks/use-strip-lines/use-strip-lines.ts:62` |
| `SheetSetting` | 2 | `useQueryCatalog`, `usePager` | `projects/common/presentation/src/components/querying/query-bar/components/arrangement-sheet/components/sheet-setting/sheet-setting.tsx:30` |
| `toFacets` | 2 | `toFacetOrder`, `toSegments` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-attribute-strip/use-attribute-strip.ts:214` |
| `headSections` | 2 | `map(…)`, `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-row/hooks/use-attribute-rows/use-attribute-rows.ts:46` |
| `show` | 2 | `focus`, `setSearch` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-menu-navigation/use-menu-navigation.ts:58` |
| `SheetChip` | 2 | `useAttributeIndex`, `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/attribute-list/components/sheet-chip/sheet-chip.tsx:25` |
| `listWeekCells` | 2 | `getPeriod`, `formatWeekLabel` | `projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/hooks/use-date-periods/use-date-periods.ts:249` |
| `handleToday` | 2 | `handleCommit`, `toRelativeRange` | `projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/date-picker-panel.tsx:85` |
| `DateRow` | 2 | `useDateFacet`, `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/components/date-row/date-row.tsx:24` |
| `useEffect(…)` | 2 | `map(…)`, `requestAnimationFrame(…)` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/picked-list.tsx:99` |
| `SheetList` | 2 | `useEffect(…)`, `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-list/sheet-list.tsx:36` |
| `anonymous` | 2 | `turnTo`, `toShown` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/query-sheet.tsx:116` |
| `anonymous` | 2 | `isElsewhere`, `turnTo` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/query-sheet.tsx:125` |
| `toShown` | 2 | `find(…)`, `find(…)` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/query-sheet.tsx:234` |
| `useEditedFilter` | 2 | `useAttributeStrip`, `useEffect(…)` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-edited-filter/use-edited-filter.ts:16` |
| `PageStrip` | 2 | `useQueryCatalog`, `usePager` | `projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/page-strip/page-strip.tsx:24` |
| `useSearchText` | 2 | `useEffect(…)`, `useEffect(…)` | `projects/common/presentation/src/components/querying/query-bar/components/search-box/hooks/use-search-text/use-search-text.ts:15` |
| `listWritten` | 2 | `map(…)`, `filter(…)` | `projects/common/presentation/src/components/querying/query-bar/components/search-box/search-box.tsx:134` |
| `drawStrips` | 2 | `map(…)`, `filter(…)` | `projects/common/presentation/src/components/querying/query-bar/query-bar.tsx:232` |
| `sendReads` | 2 | `toBatches`, `sendBatch` | `projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:214` |
| `listNamed` | 2 | `map(…)`, `toValueType` | `projects/common/presentation/src/components/querying/query-link/hooks/use-loading-catalog/use-loading-catalog.ts:50` |
| `toNamedOptions` | 2 | `map(…)`, `toWords` | `projects/common/presentation/src/components/querying/query-link/hooks/use-loading-catalog/use-loading-catalog.ts:147` |
| `collapseFacet` | 2 | `withOpenPaths`, `filter(…)` | `projects/common/presentation/src/components/querying/query-link/hooks/use-open-paths/hooks/use-open-facets/use-open-facets.ts:35` |
| `changeQuery` | 2 | `fitOpen`, `setRefusal(…)` | `projects/common/presentation/src/components/querying/query-link/hooks/use-open-paths/use-open-paths.ts:39` |
| `expandAll` | 2 | `fitOpen`, `setRefusal(…)` | `projects/common/presentation/src/components/querying/query-link/hooks/use-open-paths/use-open-paths.ts:49` |
| `useCallback(…)` | 2 | `filter(…)`, `toStatedSelecting` | `projects/common/presentation/src/components/querying/query-link/hooks/use-stated-query/use-stated-query.ts:44` |
| `onKeyDown` | 2 | `readWidth`, `setWidth` | `projects/common/presentation/src/components/querying/query-results/components/result-cards/hooks/use-card-widths/use-card-widths.ts:23` |
| `findRowEnd` | 2 | `readColumns`, `find(…)` | `projects/common/presentation/src/components/querying/query-results/components/result-cards/hooks/use-card-widths/use-card-widths.ts:97` |
| `findHeldTotal` | 2 | `findPageTotal`, `toReadKey` | `projects/common/presentation/src/components/querying/query-results/hooks/use-query-read/hooks/use-facet-reads/use-facet-reads.ts:31` |
| `ResultsEntries` | 2 | `map(…)`, `map(…)` | `projects/common/presentation/src/components/querying/query-results/components/results-view/components/results-entries/results-entries.tsx:27` |
| `toShownColumns` | 2 | `expandFacets`, `filter(…)` | `projects/common/presentation/src/components/querying/query-results/hooks/use-shown-columns/use-shown-columns.ts:31` |
| `readFacet` | 2 | `answer`, `toFacet` | `projects/common/presentation/src/components/querying/query-results/query-results.fixtures.ts:130` |
| `readRows` | 2 | `answer`, `toRows` | `projects/common/presentation/src/components/querying/query-results/query-results.fixtures.ts:135` |
| `countFilterNodes` | 1 | `toSentValues` | `projects/common/presentation/src/components/querying/query-link/hooks/use-query-catalog/use-query-catalog.ts:68` |
| `setSlice` | 1 | `toFirstPage` | `projects/common/presentation/src/components/querying/query-link/hooks/use-query-catalog/use-query-catalog.ts:185` |
| `onOpenChange` | 1 | `setOpenId(…)` | `projects/common/presentation/src/components/querying/query-strip/hooks/use-strip-menu/use-strip-menu.ts:23` |
| `splitFacets` | 1 | `expandFacets` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index.ts:116` |
| `findTypedRule` | 1 | `find(…)` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/hooks/use-value-comparisons/use-value-comparisons.ts:44` |
| `listColumns` | 1 | `find(…)` | `projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-rows/use-menu-rows.ts:43` |
| `listOpenRows` | 1 | `toHeaded` | `projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-rows/use-menu-rows.ts:144` |
| `QueryOptionBox` | 1 | `toState` | `projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/components/query-option-box/query-option-box.tsx:23` |
| `QueryOptionButtons` | 1 | `map(…)` | `projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/components/query-option-line/components/query-option-buttons/query-option-buttons.tsx:20` |
| `onChange` | 1 | `toStep` | `projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/components/query-option-line/components/query-option-slider/hooks/use-query-option-slider/use-query-option-slider.ts:31` |
| `QueryOptionSlider` | 1 | `useQueryOptionSlider` | `projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/components/query-option-line/components/query-option-slider/query-option-slider.tsx:22` |
| `useInputTabStop` | 1 | `useEffect(…)` | `projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/components/query-option-line/hooks/use-input-tab-stop/use-input-tab-stop.ts:10` |
| `toLinks` | 1 | `map(…)` | `projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/components/query-option-line/query-option-line.tsx:166` |
| `toColumnStep` | 1 | `filter(…)` | `projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-keys/use-menu-keys.ts:175` |
| `useQueryOptionHandlers` | 1 | `useMenuKeys` | `projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/hooks/use-query-option-handlers/use-query-option-handlers.ts:22` |
| `onKeyDown` | 1 | `leaveInput` | `projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/hooks/use-query-option-handlers/use-query-option-handlers.ts:66` |
| `map(…)` | 1 | `map(…)` | `projects/common/presentation/src/components/querying/query-menu-tree/components/query-menu-columns/query-menu-columns.tsx:56` |
| `QuerySearch` | 1 | `useEffect(…)` | `projects/common/presentation/src/components/querying/query-menu-tree/components/query-search/query-search.tsx:35` |
| `enterColumns` | 1 | `moveTo` | `projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-query-menu-focus/use-query-menu-focus.ts:63` |
| `onRowFocus` | 1 | `clear` | `projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-query-menu-highlight/use-query-menu-highlight.ts:51` |
| `onCheck` | 1 | `handlePress` | `projects/common/presentation/src/components/querying/query-menu-tree/query-menu-tree.tsx:140` |
| `findMatchingView` | 1 | `isSame` | `projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/view-strip/hooks/use-shown-view/use-shown-view.ts:39` |
| `toViewed` | 1 | `listOwnRules` | `projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/view-strip/hooks/use-shown-view/use-shown-view.ts:212` |
| `lenient` | 1 | `transform(…)` | `projects/common/presentation/src/components/querying/query-link/query-link.constants.ts:18` |
| `transform(…)` | 1 | `filter(…)` | `projects/common/presentation/src/components/querying/query-link/query-link.constants.ts:94` |
| `toFacetPage` | 1 | `toPathKey` | `projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:58` |
| `latestSortFacets` | 1 | `find(…)` | `projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:97` |
| `listChosenRules` | 1 | `toRuleKey` | `projects/common/presentation/src/components/querying/query-link/query-rules.utilities.ts:69` |
| `listMissingRules` | 1 | `isRequiredRule` | `projects/common/presentation/src/components/querying/query-link/query-rules.utilities.ts:90` |
| `find(…)` | 1 | `some(…)` | `projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:98` |
| `toChosenSorting` | 1 | `isRanked` | `projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:217` |
| `withRequiredFilters` | 1 | `listMissingRules` | `projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:340` |
| `QueryMenuPopover` | 1 | `useStripMenu` | `projects/common/presentation/src/components/querying/query-strip/components/query-menu-popover/query-menu-popover.tsx:39` |
| `handleValueChange` | 1 | `close` | `projects/common/presentation/src/components/querying/query-strip/components/query-menu-popover/query-menu-popover.tsx:56` |
| `anonymous` | 1 | `goTo` | `projects/common/presentation/src/components/querying/query-pager/components/query-pager-menu/query-pager-menu.tsx:79` |
| `toSingle(…)` | 1 | `goTo` | `projects/common/presentation/src/components/querying/query-pager/components/query-pager-menu/query-pager-menu.tsx:96` |
| `toItems` | 1 | `toLabel` | `projects/common/presentation/src/components/querying/query-pager/components/query-pager-menu/query-pager-menu.tsx:109` |
| `toStep` | 1 | `toPart` | `projects/common/presentation/src/components/querying/query-pager/query-pager.tsx:58` |
| `toPager` | 1 | `toDefaultPageSize` | `projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/page-strip/hooks/use-pager/use-pager.ts:27` |
| `toWrittenQuery` | 1 | `keepRequired` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-attribute-picks/use-attribute-picks.ts:418` |
| `moveFacet` | 1 | `writeFacets` | `projects/common/presentation/src/components/querying/query-bar/components/facet-actions/hooks/use-facet-edits/use-facet-edits.ts:180` |
| `toItems` | 1 | `to` | `projects/common/presentation/src/components/querying/query-bar/components/facet-actions/facet-actions.tsx:97` |
| `QueryFacetLocked` | 1 | `useTapTooltip` | `projects/common/presentation/src/components/querying/query-strip/components/query-facet/components/query-facet-locked/query-facet-locked.tsx:34` |
| `map(…)` | 1 | `toButton` | `projects/common/presentation/src/components/querying/query-strip/components/query-facet/query-facet.tsx:147` |
| `onRemove` | 1 | `remember` | `projects/common/presentation/src/components/querying/query-strip/hooks/use-removal-focus/use-removal-focus.ts:41` |
| `markStripLines` | 1 | `setLineFlags` | `projects/common/presentation/src/components/querying/query-strip/hooks/use-strip-lines/use-strip-lines.ts:47` |
| `update` | 1 | `markStripLines` | `projects/common/presentation/src/components/querying/query-strip/hooks/use-strip-lines/use-strip-lines.ts:63` |
| `PresentationStrips` | 1 | `isDrawn` | `projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/presentation-strips.tsx:40` |
| `toCollapseHandlers` | 1 | `toHandler` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-attribute-strip/use-attribute-strip.ts:90` |
| `anonymous` | 1 | `expandFacets` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-attribute-strip/use-attribute-strip.ts:106` |
| `toText` | 1 | `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-row/attribute-row.tsx:164` |
| `anonymous` | 1 | `handleKeyDown` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-tree/attribute-tree.tsx:154` |
| `AttributeResults` | 1 | `useAttributeRows` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-results/attribute-results.tsx:33` |
| `listMatches` | 1 | `toListed` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-state/hooks/use-attribute-matches/use-attribute-matches.ts:34` |
| `leaveOnKey` | 1 | `focusColumn` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-menu-navigation/hooks/use-column-focus/use-column-focus.ts:69` |
| `map(…)` | 1 | `toLink` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/attribute-list/components/sheet-row/sheet-row.tsx:150` |
| `getRangeMode` | 1 | `getPeriod` | `projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/hooks/use-date-periods/use-date-periods.ts:167` |
| `listPeriodCells` | 1 | `getPeriod` | `projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/hooks/use-date-periods/use-date-periods.ts:220` |
| `resolveMode` | 1 | `listOfferedModes` | `projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/hooks/use-date-periods/use-date-periods.ts:265` |
| `shiftMonthCursor` | 1 | `getPeriod` | `projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/hooks/use-date-periods/use-date-periods.ts:288` |
| `DatePickerFooter` | 1 | `useDatePeriods` | `projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/components/date-picker-footer/date-picker-footer.tsx:36` |
| `handleDayClick` | 1 | `handleCommit` | `projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/date-picker-panel.tsx:69` |
| `anonymous` | 1 | `close` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/components/date-row/date-row.tsx:54` |
| `map(…)` | 1 | `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/components/date-row/date-row.tsx:63` |
| `map(…)` | 1 | `toLocked` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/picked-list.tsx:151` |
| `map(…)` | 1 | `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/picked-list.tsx:152` |
| `anonymous` | 1 | `toNext` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/picked-list.tsx:168` |
| `map(…)` | 1 | `toLocked` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/picked-list.tsx:179` |
| `toGroups` | 1 | `toPicks` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/picked-list.tsx:225` |
| `useOpenAttributes` | 1 | `useEffect(…)` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/hooks/use-open-attributes/use-open-attributes.ts:15` |
| `goTo` | 1 | `setOpened(…)` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/hooks/use-open-attributes/use-open-attributes.ts:26` |
| `SheetButtons` | 1 | `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-buttons/sheet-buttons.tsx:26` |
| `SheetBar` | 1 | `filter(…)` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-bar/sheet-bar.tsx:29` |
| `SheetBack` | 1 | `useEffect(…)` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-back/sheet-back.tsx:23` |
| `anonymous` | 1 | `goBack` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-list/sheet-list.tsx:70` |
| `SheetTabs` | 1 | `filter(…)` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-tabs/sheet-tabs.tsx:24` |
| `useSheetRows` | 1 | `usePickedCount` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/hooks/use-sheet-rows/use-sheet-rows.ts:16` |
| `anonymous` | 1 | `turnTo` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/query-sheet.tsx:152` |
| `anonymous` | 1 | `turnTo` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/query-sheet.tsx:172` |
| `toSheetEntries` | 1 | `flatMap(…)` | `projects/common/presentation/src/components/querying/query-bar/components/arrangement-sheet/hooks/use-sheet-entries/use-sheet-entries.ts:47` |
| `toStrips` | 1 | `filter(…)` | `projects/common/presentation/src/components/querying/query-bar/components/arrangement-sheet/hooks/use-sheet-entries/use-sheet-entries.ts:104` |
| `useCompactFocus` | 1 | `useEffect(…)` | `projects/common/presentation/src/components/querying/query-bar/components/arrangement-sheet/hooks/use-compact-focus/use-compact-focus.ts:13` |
| `usePhoneLayout` | 1 | `useEffect(…)` | `projects/common/presentation/src/components/querying/query-bar/components/arrangement-sheet/hooks/use-phone-layout/use-phone-layout.ts:12` |
| `useSheetCatalog` | 1 | `withoutGrid` | `projects/common/presentation/src/components/querying/query-bar/components/arrangement-sheet/hooks/use-sheet-catalog/use-sheet-catalog.ts:15` |
| `BoundsForm` | 1 | `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/components/bounds-form/bounds-form.tsx:34` |
| `ComparisonSelect` | 1 | `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/components/comparison-select/comparison-select.tsx:19` |
| `anonymous` | 1 | `toggle` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/components/option-groups/hooks/use-option-groups/use-option-groups.ts:55` |
| `onTick` | 1 | `toggleOption` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/components/option-groups/hooks/use-option-groups/use-option-groups.ts:77` |
| `write` | 1 | `toRule` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/value-panel.tsx:80` |
| `anonymous` | 1 | `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/value-panel.tsx:275` |
| `expect` | 1 | `setState(…)` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/value-panel.tsx:334` |
| `ValueInputs` | 1 | `useQueryCatalog` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/value-panel.tsx:341` |
| `useOptionRequests` | 1 | `useQueryCatalog` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-option-requests/use-option-requests.ts:15` |
| `onSubmit` | 1 | `setState(…)` | `projects/common/presentation/src/components/querying/query-bar/components/search-box/hooks/use-search-text/use-search-text.ts:55` |
| `onType` | 1 | `setState(…)` | `projects/common/presentation/src/components/querying/query-bar/components/search-box/hooks/use-search-text/use-search-text.ts:69` |
| `write` | 1 | `toSearchRules` | `projects/common/presentation/src/components/querying/query-bar/components/search-box/search-box.tsx:48` |
| `useBarStrips` | 1 | `useDateFacet` | `projects/common/presentation/src/components/querying/query-bar/query-bar.tsx:227` |
| `createApiReader` | 1 | `createBatch` | `projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:32` |
| `anonymous` | 1 | `postOperation` | `projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:39` |
| `isRetried` | 1 | `isPassingFailure` | `projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:129` |
| `postOperation` | 1 | `ApiError.constructor` | `projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:134` |
| `toBatches` | 1 | `isFull` | `projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:225` |
| `toOwnData` | 1 | `map(…)` | `projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:258` |
| `toNamedAttributes` | 1 | `toWords` | `projects/common/presentation/src/components/querying/query-link/hooks/use-loading-catalog/use-loading-catalog.ts:121` |
| `useCatalogQuery` | 1 | `useLoadingCatalog` | `projects/common/presentation/src/components/querying/query-link/hooks/use-catalog-query/use-catalog-query.ts:13` |
| `readLinkDays` | 1 | `isRelativePeriod` | `projects/common/presentation/src/components/querying/query-link/hooks/use-date-rules/use-date-rules.ts:36` |
| `toDatedRules` | 1 | `readRules` | `projects/common/presentation/src/components/querying/query-link/hooks/use-date-rules/use-date-rules.ts:53` |
| `toDatesSearch` | 1 | `toDatedRules` | `projects/common/presentation/src/components/querying/query-link/hooks/use-date-rules/use-date-rules.ts:67` |
| `expandFacet` | 1 | `withOpenPaths` | `projects/common/presentation/src/components/querying/query-link/hooks/use-open-paths/hooks/use-open-facets/use-open-facets.ts:45` |
| `useOpenPaths` | 1 | `useOpenFacets` | `projects/common/presentation/src/components/querying/query-link/hooks/use-open-paths/use-open-paths.ts:19` |
| `toTickedDisplay` | 1 | `filter(…)` | `projects/common/presentation/src/components/querying/query-link/hooks/use-stated-query/use-stated-query.ts:103` |
| `formatMeasure` | 1 | `formatValue` | `projects/common/presentation/src/components/querying/query-results/hooks/use-result-format/use-result-format.ts:30` |
| `HeadingItem` | 1 | `useResultFormat` | `projects/common/presentation/src/components/querying/query-results/components/heading-facet/components/heading-item/heading-item.tsx:60` |
| `onDoubleClick` | 1 | `setWidth` | `projects/common/presentation/src/components/querying/query-results/components/result-cards/hooks/use-card-widths/use-card-widths.ts:20` |
| `addEventListener(…)` | 1 | `setWidth` | `projects/common/presentation/src/components/querying/query-results/components/result-cards/hooks/use-card-widths/use-card-widths.ts:57` |
| `keepPacked` | 1 | `anonymous` | `projects/common/presentation/src/components/querying/query-results/components/result-cards/hooks/use-masonry/use-masonry.ts:27` |
| `packResized` | 1 | `packCards` | `projects/common/presentation/src/components/querying/query-results/components/result-cards/hooks/use-masonry/use-masonry.ts:120` |
| `useTableRow` | 1 | `useResultFormat` | `projects/common/presentation/src/components/querying/query-results/components/results-table/hooks/use-table-row/use-table-row.ts:16` |
| `follow` | 1 | `clipRows` | `projects/common/presentation/src/components/querying/query-results/components/results-table/hooks/use-table-sticky/use-table-sticky.ts:51` |
| `keepClipped` | 1 | `clipRows` | `projects/common/presentation/src/components/querying/query-results/components/results-table/hooks/use-table-sticky/use-table-sticky.ts:61` |
| `SizedTable` | 1 | `map(…)` | `projects/common/presentation/src/components/querying/query-results/components/results-table/components/sized-table/sized-table.tsx:27` |
| `PinnedTable` | 1 | `useTableSticky` | `projects/common/presentation/src/components/querying/query-results/components/results-table/components/pinned-table/pinned-table.tsx:26` |
| `ResultsTable` | 1 | `map(…)` | `projects/common/presentation/src/components/querying/query-results/components/results-table/results-table.tsx:50` |
| `toFacetRead` | 1 | `toReadKey` | `projects/common/presentation/src/components/querying/query-results/hooks/use-query-read/use-query-read.utilities.ts:12` |
| `toRowsRead` | 1 | `toReadKey` | `projects/common/presentation/src/components/querying/query-results/hooks/use-query-read/use-query-read.utilities.ts:46` |
| `findHeadings` | 1 | `filter(…)` | `projects/common/presentation/src/components/querying/query-results/hooks/use-results/hooks/use-held-reads/use-held-reads.ts:31` |
| `useCallback(…)` | 1 | `setCounted(…)` | `projects/common/presentation/src/components/querying/query-results/hooks/use-results/use-results.ts:48` |
| `map(…)` | 1 | `from(…)` | `projects/common/presentation/src/components/querying/query-results/components/facet-skeleton/facet-skeleton.tsx:82` |
| `useHeadingPaging` | 1 | `useOpenFacets` | `projects/common/presentation/src/components/querying/query-link/hooks/use-heading-paging/use-heading-paging.ts:14` |
| `paginate` | 1 | `toPathKey` | `projects/common/presentation/src/components/querying/query-link/hooks/use-heading-paging/use-heading-paging.ts:26` |
| `turn` | 1 | `toRowsHeight` | `projects/common/presentation/src/components/querying/query-results/components/facet-footer/hooks/use-kept-height/use-kept-height.ts:26` |
| `FooterRow` | 1 | `useResultFormat` | `projects/common/presentation/src/components/querying/query-results/components/facet-footer/facet-footer.tsx:179` |
| `map(…)` | 1 | `toPathKey` | `projects/common/presentation/src/components/querying/query-results/components/results-view/components/results-entries/results-entries.tsx:60` |
| `HeadingLead` | 1 | `useResultFormat` | `projects/common/presentation/src/components/querying/query-results/components/heading-facet/components/heading-list/components/heading-lead/heading-lead.tsx:26` |
| `toHeadingEntries` | 1 | `toPathKey` | `projects/common/presentation/src/components/querying/query-results/components/heading-facet/components/heading-list/hooks/use-heading-entries/use-heading-entries.ts:30` |
| `map(…)` | 1 | `toPathKey` | `projects/common/presentation/src/components/querying/query-results/components/heading-facet/components/heading-list/heading-list.tsx:66` |
| `useEffect(…)` | 1 | `toPathKey` | `projects/common/presentation/src/components/querying/query-results/components/heading-facet/components/heading-list/heading-list.tsx:122` |
| `writeQuery` | 1 | `map(…)` | `projects/common/presentation/src/components/querying/query-bar/query-bar.fixtures.ts:136` |
| `toSample` | 1 | `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/attribute-menu.fixtures.ts:12` |
| `value` | 1 | `toSample` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/attribute-menu.fixtures.ts:27` |
| `renderCells` | 1 | `some(…)` | `projects/common/presentation/src/components/querying/query-results/query-results.fixtures.ts:97` |
| `hold` | 1 | `anonymous` | `projects/common/presentation/src/components/querying/query-results/query-results.fixtures.ts:147` |

</details>
<!-- callidescope:end -->
