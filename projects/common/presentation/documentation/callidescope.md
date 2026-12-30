<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/common/presentation`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 880 |
| Files | 280 |
| Calls traced | 645 |
| Call stacks | 193 |
| Deepest stack | 3 |
| Stacks through recursion | 0 |
| Unfollowable calls | 468 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 3 |
| `maximumCallableBreadth` | 7 |

### Call stacks (depth)

**1. `QueryOptionLine`** — depth ≥ 3 · orphan-root

```text
🚀 QueryOptionLine(properties: Readonly<QueryOptionLineProperties>): ReactNode [projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/components/query-option-line/query-option-line.tsx:40]
   ↳ Renders a row's own line: its mark, icon, name, note, input, trailing text or count, and links.
  └─> useInputTabStop(isTabbable: boolean): UseInputTabStopResult [projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/components/query-option-line/hooks/use-input-tab-stop/use-input-tab-stop.ts:10]
     ↳ Returns the ref of a row's controls, which join the tab order only while tabbable.
    └─> useEffect(…)(): void [projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/components/query-option-line/hooks/use-input-tab-stop/use-input-tab-stop.ts:23]
```

**2. `QueryOption`** — depth ≥ 3 · orphan-root

```text
🚀 QueryOption(properties: Readonly<QueryOptionProperties>): ReactNode [projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/query-option.tsx:33]
   ↳ Renders one row of a menu's tree, then the rows beneath it when it is open, as its group.
  └─> useQueryOptionHandlers(…): UseQueryOptionHandlersResult [projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/hooks/use-query-option-handlers/use-query-option-handlers.ts:22]
     ↳ Tells a row's own clicks, focus and keys from those of what it holds.
    └─> useMenuKeys(): UseMenuKeysResult [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-keys/use-menu-keys.ts:16]
       ↳ Reads what a key or press does to a menu row.
```

**3. `QueryMenuTree`** — depth ≥ 3 · orphan-root

```text
🚀 QueryMenuTree(properties: Readonly<QueryMenuTreeProperties>): ReactNode [projects/common/presentation/src/components/querying/query-menu-tree/query-menu-tree.tsx:62]
   ↳ Renders a searchable tree of options: a press picks a leaf, or opens a branch.
  └─> useQueryMenuOpen(…): UseQueryMenuOpenResult [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-query-menu-open/use-query-menu-open.ts:13]
     ↳ Holds a menu's open branches: those open by default, as the reader left them.
    └─> useMenuRows(): UseMenuRowsResult [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-rows/use-menu-rows.ts:19]
       ↳ Lists and nests a menu tree's rows.
```

<details>
<summary>190 more call stacks</summary>

**4. `findUnknownSlug`** — depth 3 · orphan-root

```text
🚀 findUnknownSlug(catalog: QueryCatalog, value: QueryState): QueryUnknownSlug | undefined [projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:84]
   ↳ The first slug the query names that the catalog lacks, so that no read is made for it.
  └─> listNamedSlugs(…): { kind: string; known: readonly QueryCatalogOption[]; slugs: readonly string[]; }[] [projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:145]
     ↳ Every slug the query names, by the kind of catalog option it must be.
    └─> toOffered(…): Record<"group" | "sort" | "filter" | "select", QueryCatalogOption[]> [projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:240]
       ↳ What each strip offers: its attributes, and for sorting the extra sorts.
```

**5. `QueryPagerMenu`** — depth ≥ 3 · orphan-root

```text
🚀 QueryPagerMenu(properties: Readonly<QueryPagerMenuProperties>): ReactNode [projects/common/presentation/src/components/querying/query-pager/components/query-pager-menu/query-pager-menu.tsx:34]
   ↳ Renders a pager's menu: the page sizes, then every page, searchable, in branches when many.
  └─> toItems(…): QueryMenuNode[] [projects/common/presentation/src/components/querying/query-pager/components/query-pager-menu/query-pager-menu.tsx:109]
     ↳ Every page, or branches of them, since thousands of rows freeze a browser.
    └─> toLabel(first: number, last: number): string [projects/common/presentation/src/components/querying/query-pager/components/query-pager-menu/query-pager-menu.tsx:144]
       ↳ The rows from one to another, as a menu says them.
```

**6. `QueryPager`** — depth 3 · orphan-root

```text
🚀 QueryPager(properties: Readonly<QueryPagerProperties>): ReactNode [projects/common/presentation/src/components/querying/query-pager/query-pager.tsx:38]
   ↳ Renders a pager as one facet: a step back, the rows shown, opening the sizes and pages, and a step on.
  └─> toStep(name: string, arrow: string, next: number | undefined): ReactElement [projects/common/presentation/src/components/querying/query-pager/query-pager.tsx:58]
    └─> toPart(button: ReactElement): ReactElement [projects/common/presentation/src/components/querying/query-pager/query-pager.tsx:49]
```

**7. `QueryActions`** — depth ≥ 3 · orphan-root

```text
🚀 QueryActions(properties: Readonly<QueryActionsProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/facet-actions/components/query-actions/query-actions.tsx:47]
   ↳ Renders the actions of a facet of Group, Sort or Filter. A required facet has no Remove, and a required filter no Or….
  └─> toItems(…): (FacetMenuItem | undefined)[] [projects/common/presentation/src/components/querying/query-bar/components/facet-actions/components/query-actions/query-actions.tsx:96]
     ↳ The menu's rows, in order.
    └─> to(next: QueryState): (() => void) | undefined [projects/common/presentation/src/components/querying/query-bar/components/facet-actions/components/query-actions/query-actions.tsx:113]
```

**8. `QueryFacetLocked`** — depth ≥ 3 · orphan-root

```text
🚀 QueryFacetLocked(properties: Readonly<QueryFacetLockedProperties>): ReactNode [projects/common/presentation/src/components/querying/query-strip/components/query-facet/components/query-facet-locked/query-facet-locked.tsx:34]
   ↳ Renders a facet as a button that opens nothing, a tooltip saying why it is locked.
  └─> useTapTooltip(): UseTapTooltipResult [projects/common/presentation/src/components/querying/query-strip/components/query-facet/components/query-facet-locked/hooks/use-tap-tooltip/use-tap-tooltip.ts:16]
     ↳ Lets a tap open and close a tooltip, which by itself answers only a mouse and the keyboard.
    └─> useCallback(…)(next: boolean, { reason }: { reason: string; }): void [projects/common/presentation/src/components/querying/query-strip/components/query-facet/components/query-facet-locked/hooks/use-tap-tooltip/use-tap-tooltip.ts:29]
```

**9. `QueryFacet`** — depth 3 · orphan-root

```text
🚀 QueryFacet(properties: Readonly<QueryFacetProperties>): ReactNode [projects/common/presentation/src/components/querying/query-strip/components/query-facet/query-facet.tsx:35]
   ↳ Renders one facet as joined buttons, each opening a menu; one with actions opens them from its name.
  └─> map(…)(…): ReactElement<unknown, string | JSXElementConstructor<any>> [projects/common/presentation/src/components/querying/query-strip/components/query-facet/query-facet.tsx:154]
    └─> toButton(segment: QueryFacetSegmentModel, arrow?: ReactNode): ReactElement [projects/common/presentation/src/components/querying/query-strip/components/query-facet/query-facet.tsx:52]
```

**10. `observeStripLines`** — depth 3 · orphan-root

```text
🚀 observeStripLines(root: HTMLDivElement): () => void [projects/common/presentation/src/components/querying/query-strip/hooks/use-strip-lines/use-strip-lines.ts:62]
   ↳ Marks which items begin and end a line, again on changes, until unmounted.
  └─> markStripLines(root: HTMLElement): void [projects/common/presentation/src/components/querying/query-strip/hooks/use-strip-lines/use-strip-lines.ts:47]
     ↳ Flags the items that open and close a line, until no opener moves: flagging one drops its join, which can push items…
    └─> setLineFlags(items: readonly HTMLElement[]): boolean [projects/common/presentation/src/components/querying/query-strip/hooks/use-strip-lines/use-strip-lines.ts:87]
       ↳ Writes each item's flags from its top edge; whether any opener changed.
```

**11. `update`** — depth 3 · orphan-root

```text
🚀 update(): void [projects/common/presentation/src/components/querying/query-strip/hooks/use-strip-lines/use-strip-lines.ts:63]
  └─> markStripLines(root: HTMLElement): void [projects/common/presentation/src/components/querying/query-strip/hooks/use-strip-lines/use-strip-lines.ts:47]
     ↳ Flags the items that open and close a line, until no opener moves: flagging one drops its join, which can push items…
    └─> setLineFlags(items: readonly HTMLElement[]): boolean [projects/common/presentation/src/components/querying/query-strip/hooks/use-strip-lines/use-strip-lines.ts:87]
       ↳ Writes each item's flags from its top edge; whether any opener changed.
```

**12. `QueryStrip`** — depth ≥ 3 · orphan-root

```text
🚀 QueryStrip(properties: Readonly<QueryStripProperties>): ReactNode [projects/common/presentation/src/components/querying/query-strip/query-strip.tsx:54]
   ↳ Renders a strip: an opener with its menu, joined to a button per facet.
  └─> useFacetKeys(ids: readonly string[]): UseFacetKeysResult [projects/common/presentation/src/components/querying/query-strip/hooks/use-facet-keys/use-facet-keys.ts:12]
     ↳ Keys facets so that one moved or replaced stays mounted, keeping its focus.
    └─> every(…)(id: string, index: number): boolean [projects/common/presentation/src/components/querying/query-strip/hooks/use-facet-keys/use-facet-keys.ts:19]
```

**13. `SelectStrip`** — depth ≥ 3 · orphan-root

```text
🚀 SelectStrip(properties: Readonly<QueryBarStripProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/select-strip/select-strip.tsx:19]
   ↳ Renders the select strip: the attributes each item returns, and the metrics each group does.
  └─> toReplaceMenu(…)(next: string): void [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/select-strip/select-strip.tsx:71]
    └─> map(…)(entry: string): string [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/select-strip/select-strip.tsx:74]
```

**14. `toRows`** — depth 3 · orphan-root

```text
🚀 toRows(…): AttributeRowModel[] [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-row/hooks/use-attribute-rows/use-attribute-rows.ts:174]
   ↳ Each node's row: its box, what is picked, and why it cannot be.
  └─> headSections(rows: readonly AttributeRowModel[]): AttributeRowModel[] [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-row/hooks/use-attribute-rows/use-attribute-rows.ts:44]
     ↳ Rows with a heading on each value that starts a section.
    └─> map(…)({ attribute, path, trail }: AttributeRowModel): string | undefined [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-row/hooks/use-attribute-rows/use-attribute-rows.ts:46]
```

**15. `AttributeRow`** — depth ≥ 3 · orphan-root

```text
🚀 AttributeRow(properties: Readonly<AttributeRowProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-row/attribute-row.tsx:57]
   ↳ Renders a row, blocked when ticking it would pass a limit, as a tree item unless drawn another way.
  └─> useBlockedRow(): UseBlockedRowResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-row/hooks/use-blocked-row/use-blocked-row.ts:16]
     ↳ Blocks a row whose tick would pass a limit.
    └─> useQueryCatalog(): UseQueryCatalogResult [projects/common/presentation/src/components/querying/query-link/hooks/use-query-catalog/use-query-catalog.ts:33]
       ↳ Reads the catalog and writes slices of the query.
```

**16. `SheetRow`** — depth ≥ 3 · orphan-root

```text
🚀 SheetRow(properties: Readonly<SheetRowProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/attribute-list/components/sheet-row/sheet-row.tsx:36]
   ↳ Renders a finger-tall row of the sheet: box, name, note, link, count, picks beneath, place and any reason it is blocked.
  └─> map(…)(reference: { href: string; label: string; spoken: string; }): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/attribute-list/components/sheet-row/sheet-row.tsx:150]
    └─> toLink(…): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/attribute-list/components/sheet-row/sheet-row.tsx:183]
       ↳ One of the attribute's references.
```

**17. `DateRow`** — depth ≥ 3 · orphan-root

```text
🚀 DateRow(properties: Readonly<DateRowProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/components/date-row/date-row.tsx:24]
   ↳ Renders the date range as a row: back, its title, forward and Today, the picker opening in place.
  └─> map(…)(part: QueryFacetSegmentModel): JSX.Element [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/components/date-row/date-row.tsx:63]
    └─> map(…)(day: string, at: number): JSX.Element [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/components/date-row/date-row.tsx:88]
```

**18. `PickedList`** — depth ≥ 3 · orphan-root

```text
🚀 PickedList(properties: Readonly<PickedListProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/picked-list.tsx:56]
   ↳ Renders what is picked in order: names open actions, beside operators and values, the parts of an "or" together.
  └─> toGroups(…): { key: string; picks: SheetPick[]; }[] [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/picked-list.tsx:225]
     ↳ The picks, with the parts of each "or" where its first one is.
    └─> toPicks(rules: readonly { either?: string | undefined; field: string; }[]): SheetPick[] [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/picked-list.tsx:268]
       ↳ Each rule or level as a pick, keyed so that moving keeps it.
```

**19. `SheetAttributes`** — depth ≥ 3 · orphan-root

```text
🚀 SheetAttributes(properties: Readonly<SheetAttributesProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/sheet-attributes.tsx:35]
   ↳ Renders a tab of the sheet: search, what is picked in order, then every attribute under its root's heading.
  └─> useMenuNavigation(…): UseMenuNavigationResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-menu-navigation/use-menu-navigation.ts:23]
     ↳ Keeps what a menu has open and searched, and where the focus goes next.
    └─> useColumnFocus(): UseColumnFocusResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-menu-navigation/hooks/use-column-focus/use-column-focus.ts:13]
       ↳ Moves focus between an attribute menu's columns with the keyboard.
```

**20. `QuerySheet`** — depth ≥ 3 · orphan-root

```text
🚀 QuerySheet(properties: Readonly<QuerySheetProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/query-sheet.tsx:59]
   ↳ Renders the strips as buttons that open a sheet, and an ellipsis that lists them all.
  └─> useSheetRows(): UseSheetRowsResult [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/hooks/use-sheet-rows/use-sheet-rows.ts:24]
     ↳ Puts the attribute strips and the entries in one order, a desktop's or its reverse.
    └─> usePickedCount(): UsePickedCountResult [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/hooks/use-picked-count/use-picked-count.ts:10]
       ↳ Counts what the query has picked.
```

**21. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(next: QuerySheetView, button: HTMLElement): void [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/query-sheet.tsx:110]
  └─> toShown(…): Readonly<{ entry?: QuerySheetEntry | undefined; held: string | undefined; }> [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/query-sheet.tsx:222]
     ↳ The entry a view draws, and the name of the button that opens it.
    └─> find(…)({ strip }: QuerySheetRow): boolean [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/query-sheet.tsx:230]
```

**22. `AttributeMenu`** — depth ≥ 3 · orphan-root

```text
🚀 AttributeMenu(properties: Readonly<AttributeMenuProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/attribute-menu.tsx:62]
   ↳ Renders attributes in columns, searched and ticked by pointer or keyboard: roots, their attributes and, in Filter,…
  └─> useMenuNavigation(…): UseMenuNavigationResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-menu-navigation/use-menu-navigation.ts:23]
     ↳ Keeps what a menu has open and searched, and where the focus goes next.
    └─> useColumnFocus(): UseColumnFocusResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-menu-navigation/hooks/use-column-focus/use-column-focus.ts:13]
       ↳ Moves focus between an attribute menu's columns with the keyboard.
```

**23. `AttributeQueryStrip`** — depth ≥ 3 · orphan-root

```text
🚀 AttributeQueryStrip(properties: Readonly<AttributeQueryStripProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/attribute-query-strip.tsx:55]
   ↳ Renders a group, sort or filter strip over the attributes: the opener opens their menu, each facet its actions,…
  └─> useStripDrawing(): UseStripDrawingResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-strip-drawing/use-strip-drawing.ts:20]
     ↳ Works out what a strip draws of its catalog and query.
    └─> useQuerySlices(): UseQuerySlicesResult [projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:29]
       ↳ Reads and fills in what a query's slices name.
```

**24. `OptionGroups`** — depth ≥ 3 · orphan-root

```text
🚀 OptionGroups(properties: Readonly<OptionGroupsProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/components/option-groups/option-groups.tsx:40]
   ↳ Renders an attribute's own values, then each step's ready-made ranges, as rows to tick in named groups that open and…
  └─> useOptionGroups(properties: Readonly<UseOptionGroupsProperties>): UseOptionGroupsResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/components/option-groups/hooks/use-option-groups/use-option-groups.ts:30]
     ↳ Gives the groups to tick under an attribute's inputs: its own values, then one for each step that has ready-made ranges.
    └─> toValuesGroup(…): OptionGroupBinding | undefined [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/components/option-groups/hooks/use-option-groups/use-option-groups.ts:254]
       ↳ The group of the attribute's own values, where it lists any.
```

**25. `SearchBox`** — depth ≥ 3 · orphan-root

```text
🚀 SearchBox(properties: Readonly<SearchBoxProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/search-box/search-box.tsx:26]
   ↳ Renders the search box, which writes a rule for each way it searches, any of which may match.
  └─> listWritten(…): ReadonlySet<QueryFilterRule> [projects/common/presentation/src/components/querying/query-bar/components/search-box/search-box.tsx:133]
     ↳ The rules the box writes: its own, less any moved to another attribute.
    └─> map(…)({ field }: QuerySearchWay): string [projects/common/presentation/src/components/querying/query-bar/components/search-box/search-box.tsx:137]
```

**26. `write`** — depth ≥ 3 · orphan-root

```text
🚀 write(typed: string): string | undefined [projects/common/presentation/src/components/querying/query-bar/components/search-box/search-box.tsx:47]
  └─> toSearchRules(…): readonly QueryFilterRule[] [projects/common/presentation/src/components/querying/query-bar/components/search-box/search-box.tsx:163]
     ↳ The rules after a search, or the same ones when it changes nothing.
    └─> findSearchText(written: ReadonlySet<QueryFilterRule>): string [projects/common/presentation/src/components/querying/query-bar/components/search-box/search-box.tsx:122]
       ↳ What the box shows: the first text of the rules it writes.
```

**27. `QueryBar`** — depth ≥ 3 · orphan-root

```text
🚀 QueryBar(properties: Readonly<QueryBarProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/query-bar.tsx:100]
   ↳ Renders the query bar: a search box, then the strips over one query, or a sheet in their place.
  └─> useCompactFocus(value: QueryState): UseCompactFocusResult [projects/common/presentation/src/components/querying/query-bar/components/arrangement-sheet/hooks/use-compact-focus/use-compact-focus.ts:13]
     ↳ Moves the focus to what takes the control's place as Compact is turned on or off.
    └─> useEffect(…)(): void [projects/common/presentation/src/components/querying/query-bar/components/arrangement-sheet/hooks/use-compact-focus/use-compact-focus.ts:32]
```

**28. `anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 anonymous(…): Promise<TResult> [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:34]
  └─> postOperations(…): Promise<ApiAnswer[]> [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:105]
     ↳ Posts operations in one request, for the answer to each.
    └─> map(…)(_operation: string, at: number): { body: unknown; status: number; } [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:130]
```

**29. `sendWaiting`** — depth ≥ 3 · orphan-root

```text
🚀 sendWaiting(url: string, waiting: WaitingOperation[]): void [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:155]
   ↳ Sends the operations still wanted; a request stops once nothing in it is.
  └─> postOperations(…): Promise<ApiAnswer[]> [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:105]
     ↳ Posts operations in one request, for the answer to each.
    └─> map(…)(_operation: string, at: number): { body: unknown; status: number; } [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:130]
```

**30. `toDatesSearch`** — depth 3 · orphan-root

```text
🚀 toDatesSearch(…): TSearch [projects/common/presentation/src/components/querying/query-link/hooks/use-date-rules/use-date-rules.ts:67]
   ↳ The link showing these days.
  └─> toDatedRules(…): QueryFilterRule[] [projects/common/presentation/src/components/querying/query-link/hooks/use-date-rules/use-date-rules.ts:53]
     ↳ The rules with the days' one in place of any there was, last; none for no days.
    └─> readRules(filter: readonly QueryFilterRule[] | undefined): QueryFilterRule[] [projects/common/presentation/src/components/querying/query-link/query-rules.utilities.ts:63]
       ↳ A filter's rules but the days: what the strips and the reads take.
```

**31. `changeQuery`** — depth ≥ 3 · orphan-root

```text
🚀 changeQuery(next: QueryState, options: QueryNavigationOptions | undefined): void [projects/common/presentation/src/components/querying/query-link/hooks/use-open-paths/use-open-paths.ts:39]
  └─> fitOpen(value: QueryState): QueryState [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:14]
     ↳ The query with only the first open paths the link has room for.
    └─> toEncodedLength(text: string): number [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:116]
       ↳ How long text is once written into a link's search.
```

**32. `expandAll`** — depth ≥ 3 · orphan-root

```text
🚀 expandAll(level: number): void [projects/common/presentation/src/components/querying/query-link/hooks/use-open-paths/use-open-paths.ts:49]
  └─> fitOpen(value: QueryState): QueryState [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:14]
     ↳ The query with only the first open paths the link has room for.
    └─> toEncodedLength(text: string): number [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:116]
       ↳ How long text is once written into a link's search.
```

**33. `toTickedDisplay`** — depth 3 · orphan-root

```text
🚀 toTickedDisplay(…): TSlug[] [projects/common/presentation/src/components/querying/query-link/hooks/use-stated-query/use-stated-query.ts:103]
   ↳ The display options with a layout's ticks in place of those it shows.
  └─> filter(…)(slug: TSlug): boolean [projects/common/presentation/src/components/querying/query-link/hooks/use-stated-query/use-stated-query.ts:121]
    └─> isCleared(slug: TSlug): boolean [projects/common/presentation/src/components/querying/query-link/hooks/use-stated-query/use-stated-query.ts:117]
```

**34. `look`** — depth 3 · orphan-root

```text
🚀 look(): void [projects/common/presentation/src/components/querying/query-results/hooks/use-results/hooks/use-held-reads/use-held-reads.ts:61]
   ↳ Scrolls once the heading is settled, or the wait is up.
  └─> findHeadings(kept: string): HTMLElement[] [projects/common/presentation/src/components/querying/query-results/hooks/use-results/hooks/use-held-reads/use-held-reads.ts:31]
     ↳ Every drawing of a path key's heading.
    └─> filter(…)(heading: HTMLElement): boolean [projects/common/presentation/src/components/querying/query-results/hooks/use-results/hooks/use-held-reads/use-held-reads.ts:37]
```

**35. `LevelSkeleton`** — depth ≥ 3 · orphan-root

```text
🚀 LevelSkeleton(properties: Readonly<LevelSkeletonProperties>): ReactNode [projects/common/presentation/src/components/querying/query-results/components/level-footer/components/level-skeleton/level-skeleton.tsx:45]
   ↳ Renders the shape of a page not yet read, as table rows or cards, hidden from assistive technology.
  └─> map(…)(place: number): JSX.Element [projects/common/presentation/src/components/querying/query-results/components/level-footer/components/level-skeleton/level-skeleton.tsx:80]
    └─> from(…)(_: unknown, column: number): JSX.Element [projects/common/presentation/src/components/querying/query-results/components/level-footer/components/level-skeleton/level-skeleton.tsx:101]
```

**36. `LevelFooter`** — depth ≥ 3 · orphan-root

```text
🚀 LevelFooter<TRow>(properties: Readonly<LevelFooterProperties<TRow>>): ReactNode [projects/common/presentation/src/components/querying/query-results/components/level-footer/level-footer.tsx:49]
   ↳ Renders what ends a level: skeletons until read, empty or failed, or an opened heading's pager.
  └─> useHeadingPaging(properties: Readonly<UseHeadingPagingProperties>): UseHeadingPagingResult [projects/common/presentation/src/components/querying/query-link/hooks/use-heading-paging/use-heading-paging.ts:14]
     ↳ Pages an opened heading, telling of a size change so that it can be kept in view.
    └─> useOpenLevels(): UseOpenLevelsResult [projects/common/presentation/src/components/querying/query-link/hooks/use-open-paths/hooks/use-open-levels/use-open-levels.ts:13]
       ↳ Opens, collapses and lists the headings drawn.
```

**37. `ResultsView`** — depth ≥ 3 · orphan-root

```text
🚀 ResultsView<TRow>(properties: Readonly<ResultsViewProperties<TRow>>): ReactNode [projects/common/presentation/src/components/querying/query-results/components/results-view/results-view.tsx:32]
   ↳ Reads the rows at a path, and draws them as table rows or cards.
  └─> useQueryRead(…): UseQueryReadResult<TAnswer> [projects/common/presentation/src/components/querying/query-results/hooks/use-query-read/use-query-read.ts:15]
     ↳ Reads through the query client. Another page keeps the total while its own answer is awaited.
    └─> useLevelReads(): UseLevelReadsResult [projects/common/presentation/src/components/querying/query-results/hooks/use-query-read/hooks/use-level-reads/use-level-reads.ts:15]
       ↳ Finds the total a page's read holds.
```

**38. `HeadingList`** — depth ≥ 3 · orphan-root

```text
🚀 HeadingList<TRow>(properties: Readonly<HeadingListProperties<TRow>>): ReactNode [projects/common/presentation/src/components/querying/query-results/components/heading-level/components/heading-list/heading-list.tsx:41]
   ↳ Renders the headings read, noting which are drawn, and what ends the level.
  └─> map(…)(entry: HeadingEntry): { key: string; node: JSX.Element; } [projects/common/presentation/src/components/querying/query-results/components/heading-level/components/heading-list/heading-list.tsx:64]
    └─> toPathKey(path: readonly string[]): string [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:78]
       ↳ The name a heading's path goes by in the query's `open`.
```

**39. `HeadingLevel`** — depth ≥ 3 · orphan-root

```text
🚀 HeadingLevel<TRow>(properties: Readonly<HeadingLevelProperties<TRow>>): ReactNode [projects/common/presentation/src/components/querying/query-results/components/heading-level/heading-level.tsx:32]
   ↳ Reads one grouping level's headings; an open one draws the next level, or the rows at the last.
  └─> useQueryRead(…): UseQueryReadResult<TAnswer> [projects/common/presentation/src/components/querying/query-results/hooks/use-query-read/use-query-read.ts:15]
     ↳ Reads through the query client. Another page keeps the total while its own answer is awaited.
    └─> useLevelReads(): UseLevelReadsResult [projects/common/presentation/src/components/querying/query-results/hooks/use-query-read/hooks/use-level-reads/use-level-reads.ts:15]
       ↳ Finds the total a page's read holds.
```

**40. `QueryResults`** — depth 3 · orphan-root

```text
🚀 QueryResults<TRow>(properties: Readonly<QueryResultsProperties<TRow>>): ReactNode [projects/common/presentation/src/components/querying/query-results/query-results.tsx:37]
   ↳ Renders the results of a query as one table, or cards, under lazy headings when grouped.
  └─> toQueryInput(state: QueryState, pageSizes?: readonly number[]): QueryInputShape [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:68]
     ↳ The query as the API takes it: no layout or display, the page named, and the slices copied as plain mutable lists.
    └─> listSortLevels(levels: readonly QuerySortLevel[], isScored: boolean): QuerySortLevel[] [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:44]
       ↳ The sort levels, less relevance while nothing is scored.
```

**41. `value`** — depth 3 · orphan-root

```text
🚀 value(…): Attribute [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/attribute-menu.fixtures.ts:27]
  └─> toSample(…): Attribute [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/attribute-menu.fixtures.ts:12]
     ↳ An attribute or value that Filter, Group and Sort all offer.
    └─> map(…)([parent, order]: readonly [string, number]): { order: number; slug: string; } [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/attribute-menu.fixtures.ts:22]
```

**42. `toLevelOptions`** — depth 3 · orphan-root

```text
🚀 toLevelOptions(…): QueryPageRead<QueryLevelAnswer> [projects/common/presentation/src/components/querying/query-results/query-results.fixtures.ts:161]
   ↳ Reads one page of the headings at a path as the drawn results do.
  └─> toQueryInput(state: QueryState, pageSizes?: readonly number[]): QueryInputShape [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:68]
     ↳ The query as the API takes it: no layout or display, the page named, and the slices copied as plain mutable lists.
    └─> listSortLevels(levels: readonly QuerySortLevel[], isScored: boolean): QuerySortLevel[] [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:44]
       ↳ The sort levels, less relevance while nothing is scored.
```

**43. `toRowsOptions`** — depth 3 · orphan-root

```text
🚀 toRowsOptions(…): QueryPageRead<QueryRowsAnswer<TRow>> [projects/common/presentation/src/components/querying/query-results/query-results.fixtures.ts:181]
   ↳ Reads one page of the rows at a path as the drawn results do.
  └─> toQueryInput(state: QueryState, pageSizes?: readonly number[]): QueryInputShape [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:68]
     ↳ The query as the API takes it: no layout or display, the page named, and the slices copied as plain mutable lists.
    └─> listSortLevels(levels: readonly QuerySortLevel[], isScored: boolean): QuerySortLevel[] [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:44]
       ↳ The sort levels, less relevance while nothing is scored.
```

**44. `toSettings`** — depth 3 · orphan-root

```text
🚀 toSettings(…): QueryResultsSettings<Item> [projects/common/presentation/src/components/querying/query-results/query-results.fixtures.ts:196]
   ↳ What a level is drawn with, over fake reads.
  └─> toQueryInput(state: QueryState, pageSizes?: readonly number[]): QueryInputShape [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:68]
     ↳ The query as the API takes it: no layout or display, the page named, and the slices copied as plain mutable lists.
    └─> listSortLevels(levels: readonly QuerySortLevel[], isScored: boolean): QuerySortLevel[] [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:44]
       ↳ The sort levels, less relevance while nothing is scored.
```

**45. `countFilterNodes`** — depth 2 · orphan-root

```text
🚀 countFilterNodes(rules: readonly QueryFilterRule[]): number [projects/common/presentation/src/components/querying/query-link/hooks/use-query-catalog/use-query-catalog.ts:63]
   ↳ The nodes the API counts against its cap: the tree's, and each value but a range's.
  └─> toSentValues({ operator, values }: QueryFilterRule): string[] [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:123]
     ↳ A finished rule's values, less blank ones; a range keeps both places.
```

**46. `setSlice`** — depth 2 · orphan-root

```text
🚀 setSlice(…): QueryState [projects/common/presentation/src/components/querying/query-link/hooks/use-query-catalog/use-query-catalog.ts:180]
   ↳ The query with one slice set or removed, returning pages to the first and closing headings the change redraws.
  └─> toFirstPage(…): { page: number; size: TSize; } | undefined [projects/common/presentation/src/components/querying/query-link/hooks/use-query-catalog/use-query-catalog.ts:242]
     ↳ The first page at the size held; none for the standard size, where one is given.
```

**47. `toOverReason`** — depth 2 · orphan-root

```text
🚀 toOverReason(…): string | undefined [projects/common/presentation/src/components/querying/query-link/hooks/use-query-catalog/use-query-catalog.ts:252]
   ↳ Why a toggled query passes a limit by growing; clears never do.
  └─> toFilterLimitReason(maximum: number): string [projects/common/presentation/src/components/querying/query-link/hooks/use-query-catalog/use-query-catalog.ts:237]
     ↳ Why a change may not grow the filter past its cap.
```

**48. `toRankedQuery`** — depth 2 · orphan-root

```text
🚀 toRankedQuery(next: QueryState): QueryState [projects/common/presentation/src/components/querying/query-link/hooks/use-query-catalog/use-query-catalog.ts:310]
   ↳ The query less a relevance sort that nothing scores for.
  └─> hasScoredRule(value: QueryState): boolean [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:20]
     ↳ Whether a finished rule scores its matches, so relevance can sort.
```

**49. `onOpenChange`** — depth 2 · orphan-root

```text
🚀 onOpenChange(open: boolean): void [projects/common/presentation/src/components/querying/query-strip/hooks/use-strip-menu/use-strip-menu.ts:23]
  └─> setOpenId(…)(current: string | undefined): string | undefined [projects/common/presentation/src/components/querying/query-strip/hooks/use-strip-menu/use-strip-menu.ts:24]
```

**50. `indexAttributes`** — depth 2 · orphan-root

```text
🚀 indexAttributes(attributes: readonly MenuAttribute[]): AttributeIndex [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index.ts:39]
   ↳ Looks the attributes up once, for every row and tick that follows.
  └─> toChildren(attributes: readonly Attribute[]): Map<string, Attribute[]> [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index.ts:138]
     ↳ Each parent's children, in the order of their link to it.
```

**51. `splitLevels`** — depth 2 · orphan-root

```text
🚀 splitLevels(…): string[] [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index.ts:106]
   ↳ The levels, writing out any root that holds an attribute or its step, so that a change to it leaves the root's others.
  └─> expandLevels(…): string[] [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/attribute-index.utilities.ts:24]
     ↳ A grouping's levels or a sort's fields as the APIs count them: a root as its attributes, disabled too, each once.
```

**52. `findTypedRule`** — depth ≥ 2 · orphan-root

```text
🚀 findTypedRule(…): QueryFilterRule | undefined [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/hooks/use-value-comparisons/use-value-comparisons.ts:44]
   ↳ The rule typing an attribute's value, in the filter named.
  └─> find(…)(rule: QueryFilterRule): boolean [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/hooks/use-value-comparisons/use-value-comparisons.ts:59]
```

**53. `listChoices`** — depth ≥ 2 · orphan-root

```text
🚀 listChoices(…): FacetChoice[] [projects/common/presentation/src/components/querying/query-bar/components/facet-actions/components/facet-operator/hooks/use-operator-choices/use-operator-choices.ts:45]
   ↳ What a filter can compare by, or a group level step by, each with the query it would make.
  └─> listSteps(…): FacetChoice[] [projects/common/presentation/src/components/querying/query-bar/components/facet-actions/components/facet-operator/hooks/use-operator-choices/use-operator-choices.ts:91]
     ↳ A group level's steps, each grouping by it in place of the old one.
```

**54. `FacetOperator`** — depth ≥ 2 · orphan-root

```text
🚀 FacetOperator(properties: Readonly<FacetOperatorProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/facet-actions/components/facet-operator/facet-operator.tsx:47]
   ↳ Renders a filter's operator, or a group level's step, opening the list of those it can change to.
  └─> useAttributeIndex(): UseAttributeIndexResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index.ts:17]
     ↳ Indexes the catalog's attributes and counts their levels.
```

**55. `listRows`** — depth 2 · orphan-root

```text
🚀 listRows(…): QueryMenuDrawn [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-rows/use-menu-rows.ts:190]
   ↳ The rows to draw: open branches as a tree, or a search's first matches.
  └─> listOpenRows(items: readonly QueryMenuNode[], open: readonly string[]): QueryMenuRow[] [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-rows/use-menu-rows.ts:120]
     ↳ A row per node, followed by its children's while it is open.
```

**56. `toChecked`** — depth 2 · orphan-root

```text
🚀 toChecked(…): boolean | "mixed" [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-values/use-menu-values.ts:86]
   ↳ A row's box: its own pick, or how many of the leaves it stands for are.
  └─> toPickState(values: readonly string[], picked: readonly string[]): "mixed" | boolean [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-values/use-menu-values.ts:153]
     ↳ Whether all, some or none of some values are picked.
```

**57. `toCounts`** — depth 2 · orphan-root

```text
🚀 toCounts(node: QueryMenuNode, picked: readonly string[]): string | undefined [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-values/use-menu-values.ts:107]
   ↳ How many of a branch's options and checkable branches are picked, as `picked/total`, or nothing when none are.
  └─> listValues(nodes: readonly QueryMenuNode[]): string[] [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-values/use-menu-values.ts:75]
     ↳ The distinct values of some nodes.
```

**58. `toggleAll`** — depth ≥ 2 · orphan-root

```text
🚀 toggleAll(…): string[] | undefined [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-values/use-menu-values.ts:123]
   ↳ The picks with values all added, or cleared when all were; nothing when none or capped.
  └─> filter(…)(value: string): boolean [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-values/use-menu-values.ts:132]
```

**59. `QueryOptionBox`** — depth 2 · orphan-root

```text
🚀 QueryOptionBox(properties: Readonly<QueryOptionBoxProperties>): ReactNode [projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/components/query-option-box/query-option-box.tsx:23]
   ↳ Renders a row's box: a tick when checked, a dash when mixed, else empty.
  └─> toState(checked: "mixed" | boolean): string [projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/components/query-option-box/query-option-box.tsx:63]
     ↳ What a box's state is named.
```

**60. `QueryOptionButtons`** — depth 2 · orphan-root

```text
🚀 QueryOptionButtons(properties: Readonly<QueryOptionButtonsProperties>): ReactNode [projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/components/query-option-line/components/query-option-buttons/query-option-buttons.tsx:20]
   ↳ Renders one button per choice, the picked one filled.
  └─> map(…)(option: QueryMenuInputOption): JSX.Element [projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/components/query-option-line/components/query-option-buttons/query-option-buttons.tsx:43]
```

**61. `onChange`** — depth ≥ 2 · orphan-root

```text
🚀 onChange(next: number | readonly number[]): void [projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/components/query-option-line/components/query-option-slider/hooks/use-query-option-slider/use-query-option-slider.ts:31]
  └─> toStep(…): number [projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/components/query-option-line/components/query-option-slider/hooks/use-query-option-slider/use-query-option-slider.ts:51]
     ↳ The nearest step of the range, to the step's decimals, so 0.1 thrice reads 0.3.
```

**62. `QueryOptionSlider`** — depth ≥ 2 · orphan-root

```text
🚀 QueryOptionSlider(properties: Readonly<QueryOptionSliderProperties>): ReactNode [projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/components/query-option-line/components/query-option-slider/query-option-slider.tsx:22]
   ↳ Draws a number as a slider with a readout, written as it is dragged.
  └─> useQueryOptionSlider(input: Readonly<QueryMenuSliderInput>): UseQueryOptionSliderResult [projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/components/query-option-line/components/query-option-slider/hooks/use-query-option-slider/use-query-option-slider.ts:11]
     ↳ Gives a slider's number, held while dragged, writing each step as it is reached.
```

**63. `pressInputOrLink`** — depth 2 · orphan-root

```text
🚀 pressInputOrLink(element: Element, row: QueryMenuRow, event: Readonly<Modifiers>): boolean [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-keys/use-menu-keys.ts:77]
   ↳ Focuses a row's input or follows its link, and says whether it had either.
  └─> focusInput(slot: Element | null): void [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-keys/use-menu-keys.ts:49]
     ↳ Focuses the picked control of a row's input, else its first.
```

**64. `readKey`** — depth ≥ 2 · orphan-root

```text
🚀 readKey(…): QueryMenuKeyAction | undefined [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-keys/use-menu-keys.ts:101]
   ↳ What a key does on the row at an index, if anything: arrows move, Enter and Space press.
  └─> toStep(key: string, rows: readonly QueryMenuRow[], index: number): string | undefined [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-keys/use-menu-keys.ts:143]
     ↳ The row Down or Up moves to.
```

**65. `onKeyDown`** — depth ≥ 2 · orphan-root

```text
🚀 onKeyDown(event: KeyboardEvent<HTMLElement>): void [projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/hooks/use-query-option-handlers/use-query-option-handlers.ts:66]
  └─> leaveInput(event: KeyboardEvent<HTMLElement>): void [projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/hooks/use-query-option-handlers/use-query-option-handlers.ts:94]
     ↳ Takes Escape from a row's input back to the row, keeping the menu open.
```

**66. `QuerySearch`** — depth 2 · orphan-root

```text
🚀 QuerySearch(properties: Readonly<QuerySearchProperties>): ReactNode [projects/common/presentation/src/components/querying/query-menu-tree/components/query-search/query-search.tsx:35]
   ↳ Renders a menu's search box, a combobox which keeps the focus over its tree.
  └─> useEffect(…)(): void [projects/common/presentation/src/components/querying/query-menu-tree/components/query-search/query-search.tsx:58]
```

**67. `followKey`** — depth ≥ 2 · orphan-root

```text
🚀 followKey(…): void [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-query-menu-focus/use-query-menu-focus.ts:35]
  └─> moveTo(key: string): void [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-query-menu-focus/use-query-menu-focus.ts:30]
```

**68. `onRowFocus`** — depth ≥ 2 · orphan-root

```text
🚀 onRowFocus(key: string): void [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-query-menu-highlight/use-query-menu-highlight.ts:51]
  └─> clear(): void [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-query-menu-highlight/use-query-menu-highlight.ts:47]
```

**69. `onKeyDown`** — depth ≥ 2 · orphan-root

```text
🚀 onKeyDown(event: KeyboardEvent<HTMLInputElement>): void [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-query-menu-highlight/use-query-menu-highlight.ts:55]
  └─> toEndMove(key: string, rows: readonly QueryMenuRow[]): QueryMenuKeyAction | undefined [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-query-menu-highlight/use-query-menu-highlight.ts:137]
     ↳ Where Down or Up comes in while no row is highlighted.
```

**70. `onCheck`** — depth ≥ 2 · orphan-root

```text
🚀 onCheck(checked: QueryMenuRow): void [projects/common/presentation/src/components/querying/query-menu-tree/query-menu-tree.tsx:126]
  └─> handlePress(row: QueryMenuRow, isCheck?: boolean): void [projects/common/presentation/src/components/querying/query-menu-tree/query-menu-tree.tsx:102]
```

**71. `findMatchingView`** — depth 2 · orphan-root

```text
🚀 findMatchingView(…): string | undefined [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/view-strip/hooks/use-shown-view/use-shown-view.ts:37]
   ↳ The first view the query filters, groups and sorts as, whichever was picked.
  └─> isSame(left: unknown, right: unknown, only?: ReadonlySet<string>): boolean [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/view-strip/hooks/use-shown-view/use-shown-view.ts:50]
     ↳ Whether two values hold the same, an absent key as good as undefined.
```

**72. `toLinkedViews`** — depth ≥ 2 · orphan-root

```text
🚀 toLinkedViews(…): QueryCatalogNodeOption[] [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/view-strip/hooks/use-shown-view/use-shown-view.ts:100]
   ↳ The views, each row drawn as a link where one is given.
  └─> toViewed(…): QueryState [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/view-strip/hooks/use-shown-view/use-shown-view.ts:205]
     ↳ The query with a view's slices in place of all but its required rules.
```

**73. `toShownView`** — depth ≥ 2 · orphan-root

```text
🚀 toShownView(…): string | undefined [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/view-strip/hooks/use-shown-view/use-shown-view.ts:152]
   ↳ The picked view, unless the query no longer matches what it sets.
  └─> isSame(left: unknown, right: unknown, only?: ReadonlySet<string>): boolean [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/view-strip/hooks/use-shown-view/use-shown-view.ts:50]
     ↳ Whether two values hold the same, an absent key as good as undefined.
```

**74. `lenient`** — depth 2 · orphan-root

```text
🚀 lenient(…): z.ZodOptional<z.ZodPipe<z.ZodUnknown, z.ZodTransform<z.output<TSchema> | undefined, unknown>>> [projects/common/presentation/src/components/querying/query-link/query-link.constants.ts:17]
   ↳ Drops an invalid part of the search instead of failing it.
  └─> transform(…)(value: unknown): z.core.output<TSchema> | undefined [projects/common/presentation/src/components/querying/query-link/query-link.constants.ts:24]
```

**75. `transform(…)`** — depth 2 · orphan-root

```text
🚀 transform(…)(…): { rules: QueryFilterRule[]; } | undefined [projects/common/presentation/src/components/querying/query-link/query-link.constants.ts:121]
  └─> filter(…)(rule: QueryFilterRule | undefined): rule is QueryFilterRule [projects/common/presentation/src/components/querying/query-link/query-link.constants.ts:122]
```

**76. `findRequired`** — depth 2 · orphan-root

```text
🚀 findRequired(…): { only: Set<QueryFilterRule>; required: Set<QueryFilterRule>; } [projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:63]
   ↳ The rules meeting a required filter, and those that alone meet theirs.
  └─> isRequiredRule(rule: QueryFilterRule, { attributes }: QueryCatalog): boolean [projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:108]
     ↳ Whether a rule meets a required filter: on its attribute, no alternative, finished.
```

**77. `toChosen`** — depth 2 · orphan-root

```text
🚀 toChosen(…): QueryState [projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:180]
   ↳ A changed query less the defaults drawn with it; a view's removed sort becomes no levels.
  └─> toChosenGrouping(…): { levels: readonly string[]; } | undefined [projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:203]
     ↳ The grouping the reader chose; no levels says they removed the default, and lasts as long as the view.
```

**78. `withOpen`** — depth 2 · orphan-root

```text
🚀 withOpen(value: QueryState, path: readonly string[], isOpen: boolean): QueryState [projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:303]
   ↳ Opens a heading at its first page, or closes it and what it holds.
  └─> toPathKey(path: readonly string[]): string [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:78]
     ↳ The name a heading's path goes by in the query's `open`.
```

**79. `withRequiredFilters`** — depth ≥ 2 · orphan-root

```text
🚀 withRequiredFilters(…): QueryState [projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:320]
   ↳ The query with each required filter's default it lacks, else itself. Without its own filter, it starts from its view's.
  └─> isRequiredRule(rule: QueryFilterRule, { attributes }: QueryCatalog): boolean [projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:108]
     ↳ Whether a rule meets a required filter: on its attribute, no alternative, finished.
```

**80. `toSelectMenu`** — depth ≥ 2 · orphan-root

```text
🚀 toSelectMenu(…): SelectMenu [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/select-strip/hooks/use-select-menu/use-select-menu.ts:144]
   ↳ The menu of what can be selected; metrics only when the catalog holds some.
  └─> toRows(…): { headings: Map<QueryCatalogNodeOption, QueryCatalogNodeOption[]>; rows: QueryCatalogNodeOption[]; } [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/select-strip/hooks/use-select-menu/use-select-menu.ts:76]
     ↳ The menu's options as first met: one standing for each heading, over its members, and the rest at the top.
```

**81. `blocks`** — depth 2 · orphan-root

```text
🚀 blocks(added: readonly string[]): boolean [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/select-strip/hooks/use-select-menu/use-select-menu.ts:236]
  └─> filter(…)(entry: string): boolean [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/select-strip/hooks/use-select-menu/use-select-menu.ts:237]
```

**82. `toSharedChoices`** — depth ≥ 2 · orphan-root

```text
🚀 toSharedChoices(…): SelectChoices [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/select-strip/hooks/use-select-menu/use-select-menu.ts:251]
   ↳ The selectable, under their root's name. One not itself selectable is a branch picking its values.
  └─> addChoice(…): void [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/select-strip/hooks/use-select-menu/use-select-menu.ts:38]
     ↳ Lists one attribute, with its selectable values beneath it.
```

**83. `QueryMenuPopover`** — depth ≥ 2 · orphan-root

```text
🚀 QueryMenuPopover(properties: Readonly<QueryMenuPopoverProperties>): ReactNode [projects/common/presentation/src/components/querying/query-strip/components/query-menu-popover/query-menu-popover.tsx:39]
   ↳ Renders a trigger that opens a tree, or a panel, in a popover.
  └─> useStripMenu(): UseStripMenuResult [projects/common/presentation/src/components/querying/query-strip/hooks/use-strip-menu/use-strip-menu.ts:12]
     ↳ Holds one menu's open state, so that opening it closes the strip's others; alone, its own.
```

**84. `handleValueChange`** — depth ≥ 2 · orphan-root

```text
🚀 handleValueChange(next: string[]): void [projects/common/presentation/src/components/querying/query-strip/components/query-menu-popover/query-menu-popover.tsx:56]
  └─> close(): void [projects/common/presentation/src/components/querying/query-strip/components/query-menu-popover/query-menu-popover.tsx:53]
```

**85. `toCallerMenu`** — depth 2 · orphan-root

```text
🚀 toCallerMenu(…): Pick<QueryMenuModel, "value" | "items" | "onValueChange"> [projects/common/presentation/src/components/querying/query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes.ts:52]
   ↳ A menu ticking the caller's rows after the catalog's, valued apart, each change handed to whose rows it toggles.
  └─> map(…)(entry: string): string [projects/common/presentation/src/components/querying/query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes.ts:66]
```

**86. `onValueChange`** — depth ≥ 2 · orphan-root

```text
🚀 onValueChange(next: string[]): void [projects/common/presentation/src/components/querying/query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes.ts:71]
  └─> splitCallerValues(values: readonly string[]): Record<"catalog" | "own", string[]> [projects/common/presentation/src/components/querying/query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes.ts:32]
     ↳ A menu's values apart: the caller's as they gave them, then the catalog's.
```

**87. `toReplaceMenu`** — depth ≥ 2 · orphan-root

```text
🚀 toReplaceMenu(…): QueryMenuModel [projects/common/presentation/src/components/querying/query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes.ts:216]
   ↳ The single-pick menu that replaces one pick: it offers no other pick, and picking the current one again changes nothing.
  └─> toFree(nodes: readonly QueryMenuNode[], others: ReadonlySet<string>): QueryMenuNode[] [projects/common/presentation/src/components/querying/query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes.ts:129]
     ↳ The nodes less others' picks and emptied folders. A pick that nests free rows stays as their folder.
```

**88. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/common/presentation/src/components/querying/query-pager/components/query-pager-menu/query-pager-menu.tsx:79]
  └─> goTo(next: { page: number; size: number; }): void [projects/common/presentation/src/components/querying/query-pager/components/query-pager-menu/query-pager-menu.tsx:55]
```

**89. `toPager`** — depth 2 · orphan-root

```text
🚀 toPager(…): Omit<QueryPagerProperties, "className"> [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/page-strip/hooks/use-pager/use-pager.ts:27]
   ↳ What pages the results: the page and size shown, and how to move.
  └─> toDefaultPageSize(sizes?: readonly number[]): number [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:58]
     ↳ The default page size where offered, else the first size offered.
```

**90. `pickedSlugs`** — depth 2 · orphan-root

```text
🚀 pickedSlugs(…): ReadonlySet<string> [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-attribute-picks/use-attribute-picks.ts:86]
   ↳ What the query ticks: values in Filter, from the filter named or from those that must all match; attributes in Group…
  └─> readRules(…): { required: ReadonlySet<QueryFilterRule>; ticks: ReadonlyMap<QueryFilterRule, readonly string[]>; } [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-attribute-picks/use-attribute-picks.ts:111]
     ↳ What each rule of picked values ticks, and the rules that must stay.
```

**91. `toggleFilter`** — depth 2 · orphan-root

```text
🚀 toggleFilter(…): QueryState [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-attribute-picks/use-attribute-picks.ts:235]
   ↳ Ticks or clears a box in Filter. Gives the query itself when nothing may change.
  └─> readRules(…): { required: ReadonlySet<QueryFilterRule>; ticks: ReadonlyMap<QueryFilterRule, readonly string[]>; } [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-attribute-picks/use-attribute-picks.ts:111]
     ↳ What each rule of picked values ticks, and the rules that must stay.
```

**92. `toPlaces`** — depth 2 · orphan-root

```text
🚀 toPlaces(…): ReadonlyMap<string, number> [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-attribute-picks/use-attribute-picks.ts:353]
   ↳ Where each picked attribute, and each level itself, comes in the order.
  └─> toLevels(…): readonly QuerySortLevel[] [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-attribute-picks/use-attribute-picks.ts:326]
     ↳ A query's grouping or sorting levels, shaped alike.
```

**93. `toWrittenQuery`** — depth 2 · orphan-root

```text
🚀 toWrittenQuery(…): QueryState [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-attribute-picks/use-attribute-picks.ts:416]
   ↳ The query with an attribute's rule replaced, added or, with none, removed. A required filter is never removed.
  └─> keepRequired(…): readonly QueryFilterRule[] [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-attribute-picks/use-attribute-picks.ts:48]
     ↳ Changed rules with any required filter they lost put back, else `previous`.
```

**94. `keepOnly`** — depth ≥ 2 · orphan-root

```text
🚀 keepOnly(…): QueryState [projects/common/presentation/src/components/querying/query-bar/components/facet-actions/hooks/use-facet-edits/use-facet-edits.ts:146]
   ↳ The query with one facet and the required ones, else itself. One part of an "or" filter stays alone, as a plain filter.
  └─> keepFilter({ attributes }: AttributeIndex, query: QueryState, at: number): QueryState [projects/common/presentation/src/components/querying/query-bar/components/facet-actions/hooks/use-facet-edits/use-facet-edits.ts:112]
     ↳ The query with one filter, made plain, and the required ones.
```

**95. `moveLevel`** — depth ≥ 2 · orphan-root

```text
🚀 moveLevel(…): QueryState [projects/common/presentation/src/components/querying/query-bar/components/facet-actions/hooks/use-facet-edits/use-facet-edits.ts:174]
   ↳ The query with a level one place earlier or later, else itself.
  └─> writeLevels(…): QueryState [projects/common/presentation/src/components/querying/query-bar/components/facet-actions/hooks/use-facet-edits/use-facet-edits.ts:295]
     ↳ The query with these levels.
```

**96. `removeFacet`** — depth ≥ 2 · orphan-root

```text
🚀 removeFacet(…): QueryState [projects/common/presentation/src/components/querying/query-bar/components/facet-actions/hooks/use-facet-edits/use-facet-edits.ts:204]
   ↳ The query without a facet, else itself where it is required. An "or" filter left with one part is plain again.
  └─> tidyFilters(query: QueryState): QueryState [projects/common/presentation/src/components/querying/query-bar/components/facet-actions/hooks/use-facet-edits/use-facet-edits.ts:269]
     ↳ Makes each "or" filter of one part plain, bar the search box's. Run as menus close.
```

**97. `FacetMenu`** — depth 2 · orphan-root

```text
🚀 FacetMenu(properties: Readonly<FacetMenuProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/facet-actions/components/facet-menu/facet-menu.tsx:40]
   ↳ Renders a facet's actions as a menu that hands the focus back to its button.
  └─> useStripMenu(): UseStripMenuResult [projects/common/presentation/src/components/querying/query-strip/hooks/use-strip-menu/use-strip-menu.ts:12]
     ↳ Holds one menu's open state, so that opening it closes the strip's others; alone, its own.
```

**98. `SelectActions`** — depth 2 · orphan-root

```text
🚀 SelectActions(properties: Readonly<SelectActionsProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/facet-actions/components/select-actions/select-actions.tsx:40]
   ↳ Renders a Select facet's actions: Replace, the moves, Only and Remove.
  └─> useStripMenu(): UseStripMenuResult [projects/common/presentation/src/components/querying/query-strip/hooks/use-strip-menu/use-strip-menu.ts:12]
     ↳ Holds one menu's open state, so that opening it closes the strip's others; alone, its own.
```

**99. `onRemove`** — depth ≥ 2 · orphan-root

```text
🚀 onRemove(): void [projects/common/presentation/src/components/querying/query-strip/hooks/use-removal-focus/use-removal-focus.ts:46]
  └─> remember(): void [projects/common/presentation/src/components/querying/query-strip/hooks/use-removal-focus/use-removal-focus.ts:29]
```

**100. `onRemove`** — depth 2 · orphan-root

```text
🚀 onRemove(): void [projects/common/presentation/src/components/querying/query-strip/hooks/use-removal-focus/use-removal-focus.ts:58]
  └─> remember(): void [projects/common/presentation/src/components/querying/query-strip/hooks/use-removal-focus/use-removal-focus.ts:29]
```

**101. `DisplayStrip`** — depth ≥ 2 · orphan-root

```text
🚀 DisplayStrip(…): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/display-strip/display-strip.tsx:16]
   ↳ Renders the display strip: how the results are presented, ticked in its menu alone, or nothing when the catalog offers…
  └─> useMenuNodes(): UseMenuNodesResult [projects/common/presentation/src/components/querying/query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes.ts:16]
     ↳ Builds the menu rows of attributes, options and callers.
```

**102. `LayoutStrip`** — depth ≥ 2 · orphan-root

```text
🚀 LayoutStrip(…): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/layout-strip/layout-strip.tsx:18]
   ↳ Renders the layout strip: the one layout the results are drawn in.
  └─> useQueryCatalog(): UseQueryCatalogResult [projects/common/presentation/src/components/querying/query-link/hooks/use-query-catalog/use-query-catalog.ts:33]
     ↳ Reads the catalog and writes slices of the query.
```

**103. `toListOptions`** — depth 2 · orphan-root

```text
🚀 toListOptions(…): QueryFacetOptions [projects/common/presentation/src/components/querying/query-strip/hooks/use-list-options/use-list-options.ts:28]
   ↳ The move, only and remove handlers of one item, each undefined where it can do nothing.
  └─> moveBy(step: -1 | 1): (() => void) | undefined [projects/common/presentation/src/components/querying/query-strip/hooks/use-list-options/use-list-options.ts:33]
```

**104. `onRemove`** — depth ≥ 2 · orphan-root

```text
🚀 onRemove(): void [projects/common/presentation/src/components/querying/query-strip/hooks/use-list-options/use-list-options.ts:57]
  └─> filter(…)(_item: T, other: number): boolean [projects/common/presentation/src/components/querying/query-strip/hooks/use-list-options/use-list-options.ts:58]
```

**105. `handleMove`** — depth ≥ 2 · orphan-root

```text
🚀 handleMove(next: readonly string[]): void [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/select-strip/select-strip.tsx:52]
  └─> filter(…)(entry: string): boolean [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/select-strip/select-strip.tsx:54]
```

**106. `ViewStrip`** — depth ≥ 2 · orphan-root

```text
🚀 ViewStrip(properties: Readonly<ViewStripProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/view-strip/view-strip.tsx:36]
   ↳ Renders the view strip: a preset view of the query, or Custom while none is picked.
  └─> useMenuKeys(): UseMenuKeysResult [projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-keys/use-menu-keys.ts:16]
     ↳ Reads what a key or press does to a menu row.
```

**107. `PresentationStrips`** — depth 2 · orphan-root

```text
🚀 PresentationStrips(properties: Readonly<PresentationStripsProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/presentation-strips.tsx:41]
   ↳ Renders the strips of how results are shown: layout, display, view and select.
  └─> isDrawn(name: NonNullable<PresentationStripsProperties["only"]>): boolean [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/presentation-strips.tsx:56]
```

**108. `SheetSetting`** — depth ≥ 2 · orphan-root

```text
🚀 SheetSetting(properties: Readonly<SheetSettingProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/arrangement-sheet/components/sheet-setting/sheet-setting.tsx:30]
   ↳ Renders one listed strip's setting in place: its opener's menu, or the pager.
  └─> useQueryCatalog(): UseQueryCatalogResult [projects/common/presentation/src/components/querying/query-link/hooks/use-query-catalog/use-query-catalog.ts:33]
     ↳ Reads the catalog and writes slices of the query.
```

**109. `toCollapseHandlers`** — depth 2 · orphan-root

```text
🚀 toCollapseHandlers(…): CollapseHandlers [projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-attribute-strip/use-attribute-strip.ts:89]
   ↳ Collapse all and Expand all, which only a grouping's headings take.
  └─> toHandler<Result>(handle: (level: number) => Result): (at: number) => Result [projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-attribute-strip/use-attribute-strip.ts:104]
```

**110. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(at: number): Result [projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-attribute-strip/use-attribute-strip.ts:105]
  └─> expandLevels(…): string[] [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/attribute-index.utilities.ts:24]
     ↳ A grouping's levels or a sort's fields as the APIs count them: a root as its attributes, disabled too, each once.
```

**111. `toDrawing`** — depth ≥ 2 · orphan-root

```text
🚀 toDrawing(…): QueryDrawing [projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-attribute-strip/use-attribute-strip.ts:121]
   ↳ What is drawn of a query: the standing default sort among its levels.
  └─> hasScoredRule(value: QueryState): boolean [projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:20]
     ↳ Whether a finished rule scores its matches, so relevance can sort.
```

**112. `toFacets`** — depth ≥ 2 · orphan-root

```text
🚀 toFacets(…): QueryFacetModel[] [projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-attribute-strip/use-attribute-strip.ts:204]
   ↳ The facets: their names, actions, operators or steps, and values.
  └─> toFacetOrder(strip: AttributeStrip, { filtering, grouping, sorting }: QueryState): number[] [projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-attribute-strip/use-attribute-strip.ts:174]
     ↳ Each facet's place in the query, in the order drawn: an "or" together.
```

**113. `toWritten`** — depth ≥ 2 · orphan-root

```text
🚀 toWritten(…): QueryState [projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-attribute-strip/use-attribute-strip.ts:368]
   ↳ The caller's query with what a change touched, on page one, never writing a default sort where it would stand.
  └─> toOwnGrouping(…): { levels: readonly string[]; } | undefined [projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-attribute-strip/use-attribute-strip.ts:279]
     ↳ A change over the standing default grouping: what it adds takes the default's place, and the default alone is no…
```

**114. `toMenuAttributes`** — depth 2 · orphan-root

```text
🚀 toMenuAttributes(…): readonly MenuAttribute[] [projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-menu-attributes/use-menu-attributes.ts:62]
   ↳ The menus' attributes: other sorts under Results, and what Sort must know of exclusive sets and the standing default.
  └─> toWithResults({ attributes, sorts }: QueryCatalog, isScored: boolean): MenuAttribute[] [projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-menu-attributes/use-menu-attributes.ts:113]
     ↳ The attributes, then the sorts that are none of them, under Results.
```

**115. `toggleLevel`** — depth ≥ 2 · orphan-root

```text
🚀 toggleLevel(…): QueryState [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-level-toggle/use-level-toggle.ts:33]
   ↳ Ticks or clears a box in Group or Sort. Gives the query itself when nothing may change.
  └─> toLevelMembers(…): { isDisabled: boolean; levels: AttributeLevel[]; picked: ReadonlySet<string>; } [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-level-toggle/use-level-toggle.ts:80]
     ↳ Each level's attributes, all that are picked, and a disabled path.
```

**116. `AttributeTree`** — depth ≥ 2 · orphan-root

```text
🚀 AttributeTree(properties: Readonly<AttributeTreeProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-tree/attribute-tree.tsx:46]
   ↳ Renders rows as a tree with one tab stop, moved through by the arrow keys.
  └─> useCallback(…)(item: HTMLDivElement): () => void [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-tree/attribute-tree.tsx:57]
```

**117. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(event: KeyboardEvent<HTMLDivElement>): void [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-tree/attribute-tree.tsx:154]
  └─> handleKeyDown(event: KeyboardEvent<HTMLDivElement>, row: AttributeRowModel): void [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-tree/attribute-tree.tsx:73]
```

**118. `AttributeResults`** — depth ≥ 2 · orphan-root

```text
🚀 AttributeResults(properties: Readonly<AttributeResultsProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-results/attribute-results.tsx:33]
   ↳ Renders a search's matches, each with its path, or that there are none.
  └─> useAttributeRows(): UseAttributeRowsResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-row/hooks/use-attribute-rows/use-attribute-rows.ts:14]
     ↳ Works out what each row of an attribute menu draws and does.
```

**119. `listMatches`** — depth 2 · orphan-root

```text
🚀 listMatches(…): { isCut: boolean; paths: { path: string[]; trail: string; }[]; } [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-state/hooks/use-attribute-matches/use-attribute-matches.ts:33]
   ↳ Every listed node whose name holds the text, in menu order, with the names above it. Cut where a menu search is.
  └─> toListed({ index, strip, }: AttributeView): { above: Attribute[]; node: Attribute; }[] [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-state/hooks/use-attribute-matches/use-attribute-matches.ts:60]
     ↳ Every node a strip lists, depth first, with those above it.
```

**120. `AttributeState`** — depth ≥ 2 · orphan-root

```text
🚀 AttributeState(properties: Readonly<AttributeStateProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-state/attribute-state.tsx:51]
   ↳ Works out once, for a menu or a sheet, what its rows are drawn from and what a tick writes.
  └─> useAttributeMatches(): UseAttributeMatchesResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-state/hooks/use-attribute-matches/use-attribute-matches.ts:14]
     ↳ Lists the attributes and values a menu search matches.
```

**121. `leaveOnKey`** — depth ≥ 2 · orphan-root

```text
🚀 leaveOnKey(…): void [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-menu-navigation/hooks/use-column-focus/use-column-focus.ts:67]
   ↳ Escape closes the menu. Left leaves the inputs, once there is nothing in them or a calendar to move over.
  └─> focusColumn(root: HTMLElement | null, { ifLost, level }: ColumnFocus): void [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-menu-navigation/hooks/use-column-focus/use-column-focus.ts:32]
     ↳ Focuses a column: its tab stop, else its first control.
```

**122. `show`** — depth ≥ 2 · orphan-root

```text
🚀 show(row: AttributeRowModel, byKey: boolean): void [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-menu-navigation/use-menu-navigation.ts:55]
  └─> focus(request: ColumnFocus): void [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-menu-navigation/use-menu-navigation.ts:48]
```

**123. `toFacetName`** — depth ≥ 2 · orphan-root

```text
🚀 toFacetName(…): FacetName [projects/common/presentation/src/components/querying/query-bar/components/facet-actions/components/facet-name/hooks/use-facet-name/use-facet-name.ts:39]
   ↳ A facet in words for strips, menus and sheets; what is not loaded keeps its slug.
  └─> toPicked(…): Pick<FacetName, "operator" | "values"> [projects/common/presentation/src/components/querying/query-bar/components/facet-actions/components/facet-name/hooks/use-facet-name/use-facet-name.ts:121]
     ↳ A filter over picked values in words; any value's are its exceptions.
```

**124. `ScopeNotice`** — depth ≥ 2 · orphan-root

```text
🚀 ScopeNotice(properties: Readonly<ScopeNoticeProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/scope-notice/scope-notice.tsx:26]
   ↳ Renders that one "or" filter alone is edited, naming its parts, with a way back to all filters.
  └─> useAttributeIndex(): UseAttributeIndexResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index.ts:17]
     ↳ Indexes the catalog's attributes and counts their levels.
```

**125. `SheetChip`** — depth ≥ 2 · orphan-root

```text
🚀 SheetChip(properties: Readonly<SheetChipProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/attribute-list/components/sheet-chip/sheet-chip.tsx:25]
   ↳ Renders a value as a chip with its count, then its note, link and why it is blocked.
  └─> useAttributeIndex(): UseAttributeIndexResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index.ts:17]
     ↳ Indexes the catalog's attributes and counts their levels.
```

**126. `AttributeValues`** — depth ≥ 2 · orphan-root

```text
🚀 AttributeValues(properties: Readonly<AttributeValuesProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/attribute-list/components/attribute-values/attribute-values.tsx:33]
   ↳ Renders an open attribute's inputs or its values as chips, or why it has none.
  └─> useAttributePaths(): UseAttributePathsResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-tree/hooks/use-attribute-paths/use-attribute-paths.ts:9]
     ↳ Lists the paths through an attribute tree.
```

**127. `AttributeSection`** — depth ≥ 2 · orphan-root

```text
🚀 AttributeSection(properties: Readonly<AttributeSectionProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/attribute-list/components/attribute-section/attribute-section.tsx:24]
   ↳ Renders a root's heading, with its box, then its attributes.
  └─> useAttributePaths(): UseAttributePathsResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-tree/hooks/use-attribute-paths/use-attribute-paths.ts:9]
     ↳ Lists the paths through an attribute tree.
```

**128. `AttributeList`** — depth ≥ 2 · orphan-root

```text
🚀 AttributeList(properties: Readonly<AttributeListProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/attribute-list/attribute-list.tsx:24]
   ↳ Renders shortcuts to each root, then every attribute under its root's heading; in Filter one opens its values or inputs…
  └─> useAttributePaths(): UseAttributePathsResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-tree/hooks/use-attribute-paths/use-attribute-paths.ts:9]
     ↳ Lists the paths through an attribute tree.
```

**129. `getRangeMode`** — depth 2 · orphan-root

```text
🚀 getRangeMode(range: DateRangeValue): DatePickerMode [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/hooks/use-date-periods/use-date-periods.ts:167]
   ↳ The finest mode whose span the range is, or the day mode for a range that is none of them.
  └─> getPeriod(mode: DatePickerMode, day: string, offset?: number): DateRangeValue [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/hooks/use-date-periods/use-date-periods.ts:125]
     ↳ The span of a mode that holds a day, moved a number of spans along.
```

**130. `listPeriodCells`** — depth 2 · orphan-root

```text
🚀 listPeriodCells(mode: GridMode, cursor: number): PeriodCell[] [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/hooks/use-date-periods/use-date-periods.ts:220]
   ↳ The cells of the month or year grid at a cursor: the year, or the first year of twelve.
  └─> getPeriod(mode: DatePickerMode, day: string, offset?: number): DateRangeValue [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/hooks/use-date-periods/use-date-periods.ts:125]
     ↳ The span of a mode that holds a day, moved a number of spans along.
```

**131. `listWeekCells`** — depth 2 · orphan-root

```text
🚀 listWeekCells(cursor: string): PeriodCell[] [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/hooks/use-date-periods/use-date-periods.ts:249]
   ↳ The weeks, Sunday to Saturday, that touch the month a cursor opens: one pill each.
  └─> getPeriod(mode: DatePickerMode, day: string, offset?: number): DateRangeValue [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/hooks/use-date-periods/use-date-periods.ts:125]
     ↳ The span of a mode that holds a day, moved a number of spans along.
```

**132. `resolveMode`** — depth 2 · orphan-root

```text
🚀 resolveMode(mode: DatePickerMode, smallest?: DatePickerMode): DatePickerMode [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/hooks/use-date-periods/use-date-periods.ts:265]
   ↳ The mode kept: the one asked for, or the smallest offered.
  └─> listOfferedModes(smallest?: DatePickerMode): DatePickerMode[] [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/hooks/use-date-periods/use-date-periods.ts:204]
     ↳ The modes offered: none smaller than the smallest period.
```

**133. `shiftMonthCursor`** — depth 2 · orphan-root

```text
🚀 shiftMonthCursor(cursor: string, direction: -1 | 1): string [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/hooks/use-date-periods/use-date-periods.ts:288]
   ↳ Where the arrows move the week grid's cursor: a month.
  └─> getPeriod(mode: DatePickerMode, day: string, offset?: number): DateRangeValue [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/hooks/use-date-periods/use-date-periods.ts:125]
     ↳ The span of a mode that holds a day, moved a number of spans along.
```

**134. `DatePickerFooter`** — depth ≥ 2 · orphan-root

```text
🚀 DatePickerFooter(properties: Readonly<DatePickerFooterProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/components/date-picker-footer/date-picker-footer.tsx:36]
   ↳ Renders the range as text with its day count, a hint, and a button to the current period.
  └─> useDatePeriods(): UseDatePeriodsResult [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/hooks/use-date-periods/use-date-periods.ts:22]
     ↳ Reads, writes and steps through the date picker's days and periods.
```

**135. `DatePickerModes`** — depth ≥ 2 · orphan-root

```text
🚀 DatePickerModes(properties: Readonly<DatePickerModesProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/components/date-picker-modes/date-picker-modes.tsx:28]
   ↳ Renders the strip of modes, from Day to Year, that sets how a click picks days.
  └─> useDatePeriods(): UseDatePeriodsResult [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/hooks/use-date-periods/use-date-periods.ts:22]
     ↳ Reads, writes and steps through the date picker's days and periods.
```

**136. `DatePickerPeriods`** — depth ≥ 2 · orphan-root

```text
🚀 DatePickerPeriods(properties: Readonly<DatePickerPeriodsProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/components/date-picker-periods/date-picker-periods.tsx:27]
   ↳ Renders a grid of months or years, with arrows between years; a cell picks its span.
  └─> useDatePeriods(): UseDatePeriodsResult [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/hooks/use-date-periods/use-date-periods.ts:22]
     ↳ Reads, writes and steps through the date picker's days and periods.
```

**137. `DatePickerWeeks`** — depth ≥ 2 · orphan-root

```text
🚀 DatePickerWeeks(properties: Readonly<DatePickerWeeksProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/components/date-picker-weeks/date-picker-weeks.tsx:27]
   ↳ Renders a pill for each week touching a month, such as Nov 22 – 28, with arrows between months; a pill picks its week.
  └─> useDatePeriods(): UseDatePeriodsResult [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/hooks/use-date-periods/use-date-periods.ts:22]
     ↳ Reads, writes and steps through the date picker's days and periods.
```

**138. `DatePickerPanel`** — depth ≥ 2 · orphan-root

```text
🚀 DatePickerPanel(properties: Readonly<DatePickerPanelProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/date-picker-panel.tsx:38]
   ↳ Renders mode pills over the calendar, week pills or grid of its mode; every pick applies at once.
  └─> useDatePeriods(): UseDatePeriodsResult [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/hooks/use-date-periods/use-date-periods.ts:22]
     ↳ Reads, writes and steps through the date picker's days and periods.
```

**139. `handleDayClick`** — depth ≥ 2 · orphan-root

```text
🚀 handleDayClick(date: Date): void [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/date-picker-panel.tsx:69]
  └─> handleCommit(next: DateRangeValue): void [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/date-picker-panel.tsx:64]
```

**140. `handleToday`** — depth ≥ 2 · orphan-root

```text
🚀 handleToday(): void [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/date-picker-panel.tsx:85]
  └─> handleCommit(next: DateRangeValue): void [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/date-picker-panel.tsx:64]
```

**141. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(event: KeyboardEvent<HTMLDivElement>): void [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/components/date-row/date-row.tsx:54]
  └─> close(): void [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/components/date-row/date-row.tsx:40]
```

**142. `PickedFacet`** — depth ≥ 2 · orphan-root

```text
🚀 PickedFacet(properties: Readonly<PickedFacetProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/components/picked-facet/picked-facet.tsx:57]
   ↳ Renders one pick: its place, its name opening its actions, its operator or step, and in Filter its values.
  └─> useAttributeIndex(): UseAttributeIndexResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index.ts:17]
     ↳ Indexes the catalog's attributes and counts their levels.
```

**143. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(): void [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/picked-list.tsx:168]
  └─> toNext(drawn: readonly SheetPick[], removed: SheetPick): string [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/picked-list.tsx:259]
     ↳ The one drawn next, or before, by its place once a pick is removed.
```

**144. `goTo`** — depth ≥ 2 · orphan-root

```text
🚀 goTo(path: readonly string[]): void [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/hooks/use-open-attributes/use-open-attributes.ts:26]
  └─> setOpened(…)(last: ReadonlySet<string>): Set<string> [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/hooks/use-open-attributes/use-open-attributes.ts:31]
```

**145. `SheetButtons`** — depth 2 · orphan-root

```text
🚀 SheetButtons(properties: Readonly<SheetButtonsProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-buttons/sheet-buttons.tsx:28]
   ↳ Renders a button per strip, each with a count of what is picked.
  └─> map(…)(row: QuerySheetRow): JSX.Element [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-buttons/sheet-buttons.tsx:50]
```

**146. `SheetBar`** — depth 2 · orphan-root

```text
🚀 SheetBar(properties: Readonly<SheetBarProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-bar/sheet-bar.tsx:28]
   ↳ Renders the buttons that open the sheet: floating at the bottom of a phone, or in the page.
  └─> filter(…)({ isListedOnly, view }: QuerySheetRow): boolean [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-bar/sheet-bar.tsx:36]
```

**147. `SheetBack`** — depth 2 · orphan-root

```text
🚀 SheetBack(properties: Readonly<SheetBackProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-back/sheet-back.tsx:23]
   ↳ Renders the way back to the list of every strip, taking the focus from the row that led here.
  └─> useEffect(…)(): void [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-back/sheet-back.tsx:37]
```

**148. `SheetList`** — depth ≥ 2 · orphan-root

```text
🚀 SheetList(properties: Readonly<SheetListProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-list/sheet-list.tsx:34]
   ↳ Renders every strip as a list, or the entry picked from it.
  └─> useEffect(…)(): void [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-list/sheet-list.tsx:52]
```

**149. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(event: KeyboardEvent<HTMLDivElement>): void [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-list/sheet-list.tsx:68]
  └─> goBack(): void [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-list/sheet-list.tsx:47]
```

**150. `SheetTabs`** — depth 2 · orphan-root

```text
🚀 SheetTabs(properties: Readonly<SheetTabsProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-tabs/sheet-tabs.tsx:22]
   ↳ Renders the attribute strips as tabs, beside the way back to every strip.
  └─> filter(…)({ view }: QuerySheetRow): boolean [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-tabs/sheet-tabs.tsx:56]
```

**151. `toRows`** — depth ≥ 2 · orphan-root

```text
🚀 toRows(options: Readonly<SheetRowsOptions>): QuerySheetRow[] [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/hooks/use-sheet-rows/use-sheet-rows.ts:29]
  └─> map(…)(…): { count: number; icon: LucideIcon | null | undefined; name: string; strip: AttributeStrip; value: string; view: { menu: AttributeStrip; }; } [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/hooks/use-sheet-rows/use-sheet-rows.ts:33]
```

**152. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(isOpen: boolean, details: DrawerRootChangeEventDetails): void [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/query-sheet.tsx:120]
  └─> isPageEscape({ event, reason, }: DrawerRootChangeEventDetails): boolean [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/query-sheet.tsx:191]
     ↳ Whether an Escape was pressed outside any dialog, as in the page.
```

**153. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(event: KeyboardEvent<HTMLDivElement>): void [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/query-sheet.tsx:148]
  └─> turnTo(next?: QuerySheetView): void [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/query-sheet.tsx:88]
```

**154. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(next: string | undefined): void [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/query-sheet.tsx:167]
  └─> turnTo(next?: QuerySheetView): void [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/query-sheet.tsx:88]
```

**155. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/query-sheet.tsx:177]
  └─> turnTo(next?: QuerySheetView): void [projects/common/presentation/src/components/querying/query-bar/components/query-sheet/query-sheet.tsx:88]
```

**156. `AttributeColumns`** — depth ≥ 2 · orphan-root

```text
🚀 AttributeColumns(properties: Readonly<AttributeColumnsProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-columns/attribute-columns.tsx:46]
   ↳ Renders the roots, then what each open row holds, scrolling sideways inside itself so the page never does.
  └─> useAttributePaths(): UseAttributePathsResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-tree/hooks/use-attribute-paths/use-attribute-paths.ts:9]
     ↳ Lists the paths through an attribute tree.
```

**157. `RowActions`** — depth 2 · orphan-root

```text
🚀 RowActions(properties: Readonly<RowActionsProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/facet-actions/components/row-actions/row-actions.tsx:32]
   ↳ Renders the "⋮" at the end of an attribute menu's row that has a facet, opening that facet's actions.
  └─> map(…)({ either: held, field }: QueryFilterRule): boolean [projects/common/presentation/src/components/querying/query-bar/components/facet-actions/components/row-actions/row-actions.tsx:52]
```

**158. `SheetStrips`** — depth ≥ 2 · orphan-root

```text
🚀 SheetStrips(properties: Readonly<SheetStripsProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/arrangement-sheet/components/sheet-strips/sheet-strips.tsx:49]
   ↳ Renders the sheet of Group, Filter and Sort over the query as drawn, writing back what it changes.
  └─> useQuerySlices(): UseQuerySlicesResult [projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:29]
     ↳ Reads and fills in what a query's slices name.
```

**159. `toSheetEntries`** — depth ≥ 2 · orphan-root

```text
🚀 toSheetEntries(…): QuerySheetEntry[] [projects/common/presentation/src/components/querying/query-bar/components/arrangement-sheet/hooks/use-sheet-entries/use-sheet-entries.ts:51]
   ↳ The strips drawn in place that the catalog offers, each with its setting.
  └─> flatMap(…)(this: undefined, { name, slug }: QueryCatalogOption): string[] [projects/common/presentation/src/components/querying/query-bar/components/arrangement-sheet/hooks/use-sheet-entries/use-sheet-entries.ts:75]
```

**160. `toStrips`** — depth 2 · orphan-root

```text
🚀 toStrips(hidden: readonly string[]): AttributeStrip[] [projects/common/presentation/src/components/querying/query-bar/components/arrangement-sheet/hooks/use-sheet-entries/use-sheet-entries.ts:114]
   ↳ The attribute strips the sheet draws: all but those the page hides.
  └─> filter(…)(strip: AttributeStrip): boolean [projects/common/presentation/src/components/querying/query-bar/components/arrangement-sheet/hooks/use-sheet-entries/use-sheet-entries.ts:115]
```

**161. `ArrangementSheet`** — depth ≥ 2 · orphan-root

```text
🚀 ArrangementSheet(properties: Readonly<ArrangementSheetProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/arrangement-sheet/arrangement-sheet.tsx:65]
   ↳ Renders the strips' compact form: a sheet of every strip, opened from a bar.
  └─> useAttributeIndex(): UseAttributeIndexResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index.ts:17]
     ↳ Indexes the catalog's attributes and counts their levels.
```

**162. `BoundsForm`** — depth 2 · orphan-root

```text
🚀 BoundsForm(properties: Readonly<BoundsFormProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/components/bounds-form/bounds-form.tsx:34]
   ↳ Renders a filter's number boxes, applied by Enter or Apply.
  └─> map(…)(…): JSX.Element [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/components/bounds-form/bounds-form.tsx:71]
```

**163. `ComparisonSelect`** — depth 2 · orphan-root

```text
🚀 ComparisonSelect(properties: Readonly<ComparisonSelectProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/components/comparison-select/comparison-select.tsx:19]
   ↳ Renders the select of a typed attribute's comparisons.
  └─> map(…)(comparison: AttributeComparison): JSX.Element [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/components/comparison-select/comparison-select.tsx:50]
```

**164. `OptionGroup`** — depth ≥ 2 · orphan-root

```text
🚀 OptionGroup(properties: Readonly<OptionGroupProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/components/option-groups/components/option-group/option-group.tsx:44]
   ↳ Renders a group's name, with how many are picked, over its options as rows to tick.
  └─> useQueryCatalog(): UseQueryCatalogResult [projects/common/presentation/src/components/querying/query-link/hooks/use-query-catalog/use-query-catalog.ts:33]
     ↳ Reads the catalog and writes slices of the query.
```

**165. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/components/option-groups/hooks/use-option-groups/use-option-groups.ts:55]
  └─> toggle(field: string): void [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/components/option-groups/hooks/use-option-groups/use-option-groups.ts:45]
```

**166. `onTick`** — depth ≥ 2 · orphan-root

```text
🚀 onTick(slug: string): void [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/components/option-groups/hooks/use-option-groups/use-option-groups.ts:77]
  └─> toggleOption(…): QueryState [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/components/option-groups/hooks/use-option-groups/use-option-groups.ts:113]
     ↳ The query with an option ticked or cleared: one filter, in the options' order, gone with its last one.
```

**167. `ValuePanel`** — depth ≥ 2 · orphan-root

```text
🚀 ValuePanel(properties: Readonly<ValuePanelProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/value-panel.tsx:45]
   ↳ Renders a comparison and the inputs for a number, duration, text or date, over its own values and any ready-made ranges.
  └─> useAttributePicks(): UseAttributePicksResult [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-attribute-picks/use-attribute-picks.ts:25]
     ↳ Reads what the query picks, and writes ticks and typed rules, keeping required filters.
```

**168. `write`** — depth ≥ 2 · orphan-root

```text
🚀 write(typed: string | readonly string[]): string | readonly string[] | undefined [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/value-panel.tsx:80]
  └─> toRule(…): QueryFilterRule [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/value-panel.tsx:303]
     ↳ The rule a comparison writes of these values, in the filter named.
```

**169. `anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 anonymous(): void [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/value-panel.tsx:275]
  └─> map(…)(…): string [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/value-panel.tsx:279]
```

**170. `expect`** — depth ≥ 2 · orphan-root

```text
🚀 expect(own: string): void [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/value-panel.tsx:334]
  └─> setState(…)(…): { own: string; count: number; seen: string; } [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/value-panel.tsx:335]
```

**171. `ValueInputs`** — depth ≥ 2 · orphan-root

```text
🚀 ValueInputs(…): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/value-panel.tsx:341]
   ↳ The inputs for the attribute's kind, or why a full filter takes none.
  └─> useQueryCatalog(): UseQueryCatalogResult [projects/common/presentation/src/components/querying/query-link/hooks/use-query-catalog/use-query-catalog.ts:33]
     ↳ Reads the catalog and writes slices of the query.
```

**172. `PageStrip`** — depth ≥ 2 · orphan-root

```text
🚀 PageStrip(properties: Readonly<PageStripProperties>): ReactNode [projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/page-strip/page-strip.tsx:24]
   ↳ Renders the page strip: the rows shown, a step to the page before or after, and the page sizes and pages.
  └─> useQueryCatalog(): UseQueryCatalogResult [projects/common/presentation/src/components/querying/query-link/hooks/use-query-catalog/use-query-catalog.ts:33]
     ↳ Reads the catalog and writes slices of the query.
```

**173. `onSubmit`** — depth ≥ 2 · orphan-root

```text
🚀 onSubmit(): void [projects/common/presentation/src/components/querying/query-bar/components/search-box/hooks/use-search-text/use-search-text.ts:55]
  └─> setState(…)(…): { isPending: false; sent: readonly string[]; seen: string; text: string; } [projects/common/presentation/src/components/querying/query-bar/components/search-box/hooks/use-search-text/use-search-text.ts:60]
```

**174. `onType`** — depth ≥ 2 · orphan-root

```text
🚀 onType(next: string): void [projects/common/presentation/src/components/querying/query-bar/components/search-box/hooks/use-search-text/use-search-text.ts:69]
  └─> setState(…)(…): { isPending: true; text: string; seen: string; sent: readonly string[]; } [projects/common/presentation/src/components/querying/query-bar/components/search-box/hooks/use-search-text/use-search-text.ts:70]
```

**175. `drawStrips`** — depth ≥ 2 · orphan-root

```text
🚀 drawStrips(properties: BarStripsProperties): ReactNode [projects/common/presentation/src/components/querying/query-bar/query-bar.tsx:234]
  └─> map(…)(name: AttributeStrip): JSX.Element [projects/common/presentation/src/components/querying/query-bar/query-bar.tsx:266]
```

**176. `createApiReader`** — depth 2 · orphan-root

```text
🚀 createApiReader({ name, url, }: Readonly<{ name?: string; url: string; }>): QueryApi [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:28]
   ↳ Makes the request function for the GraphQL API at `url`.
  └─> createBatch(url: string): SendOperation [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:76]
     ↳ Makes what sends the operations given at about the same time in as few requests as the API takes.
```

**177. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(…): Promise<ApiAnswer | undefined> [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:79]
  └─> anonymous(…): void [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:86]
```

**178. `isRetried`** — depth 2 · orphan-root

```text
🚀 isRetried(failureCount: number, error: Error): boolean [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:100]
   ↳ Whether to send again: a failure that may pass, up to the limit.
  └─> isPassingFailure(error: unknown): boolean [projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:66]
     ↳ Whether reading again may work: a network failure or a server error, never a refusal.
```

**179. `readLinkDays`** — depth 2 · orphan-root

```text
🚀 readLinkDays(filter: readonly QueryFilterRule[] | undefined): LinkDays | undefined [projects/common/presentation/src/components/querying/query-link/hooks/use-date-rules/use-date-rules.ts:36]
   ↳ The link's date rule as written, a word unresolved, or nothing.
  └─> isRelativePeriod(value: string): value is RelativePeriod [projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/date-picker.utilities.ts:10]
     ↳ Whether a value names a current period.
```

**180. `collapseLevel`** — depth 2 · orphan-root

```text
🚀 collapseLevel(value: QueryState, level: number): QueryState [projects/common/presentation/src/components/querying/query-link/hooks/use-open-paths/hooks/use-open-levels/use-open-levels.ts:35]
   ↳ Closes every heading of a level, counted from 0, and what they hold.
  └─> withOpenPaths(value: QueryState, entries: readonly (readonly [string, number])[]): QueryState [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:83]
     ↳ The query with these headings open; none leaves no `open` behind.
```

**181. `expandLevel`** — depth 2 · orphan-root

```text
🚀 expandLevel(value: QueryState, keys: readonly string[]): QueryState [projects/common/presentation/src/components/querying/query-link/hooks/use-open-paths/hooks/use-open-levels/use-open-levels.ts:45]
   ↳ Opens headings, in the order given, each keeping any page it was on.
  └─> withOpenPaths(value: QueryState, entries: readonly (readonly [string, number])[]): QueryState [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:83]
     ↳ The query with these headings open; none leaves no `open` behind.
```

**182. `withHeadingPagination`** — depth 2 · orphan-root

```text
🚀 withHeadingPagination(…): QueryState [projects/common/presentation/src/components/querying/query-link/hooks/use-open-paths/hooks/use-open-levels/use-open-levels.ts:103]
   ↳ Another page of an opened heading, or another size that keeps it drawn.
  └─> toPathKey(path: readonly string[]): string [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:78]
     ↳ The name a heading's path goes by in the query's `open`.
```

**183. `HeadingItem`** — depth ≥ 2 · orphan-root

```text
🚀 HeadingItem(properties: Readonly<HeadingItemProperties>): ReactNode [projects/common/presentation/src/components/querying/query-results/components/heading-level/components/heading-item/heading-item.tsx:49]
   ↳ Renders one heading, a row or a card; only an open one draws what it holds.
  └─> useResultFormat(): UseResultFormatResult [projects/common/presentation/src/components/querying/query-results/hooks/use-result-format/use-result-format.ts:9]
     ↳ Words and lays out what the results draw.
```

**184. `findHeldTotal`** — depth 2 · orphan-root

```text
🚀 findHeldTotal(…): number | undefined [projects/common/presentation/src/components/querying/query-results/hooks/use-query-read/hooks/use-level-reads/use-level-reads.ts:31]
   ↳ The total of the top level or rows a query shows, from any page held.
  └─> findPageTotal(client: QueryClient, queryKey: QueryReadKey): number | undefined [projects/common/presentation/src/components/querying/query-results/hooks/use-query-read/hooks/use-level-reads/use-level-reads.ts:54]
     ↳ The total of a level or its rows, from any page of it the client holds.
```

**185. `paginate`** — depth ≥ 2 · orphan-root

```text
🚀 paginate(pagination: { page: number; size: number; }): void [projects/common/presentation/src/components/querying/query-link/hooks/use-heading-paging/use-heading-paging.ts:26]
  └─> toPathKey(path: readonly string[]): string [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:78]
     ↳ The name a heading's path goes by in the query's `open`.
```

**186. `turn`** — depth ≥ 2 · orphan-root

```text
🚀 turn(pagination: { page: number; size: number; }): void [projects/common/presentation/src/components/querying/query-results/components/level-footer/hooks/use-kept-height/use-kept-height.ts:26]
  └─> toRowsHeight(footer: Element, pathKey: string): number [projects/common/presentation/src/components/querying/query-results/components/level-footer/hooks/use-kept-height/use-kept-height.ts:50]
     ↳ How tall the rows between a level's heading row and its footer row are.
```

**187. `FooterRow`** — depth ≥ 2 · orphan-root

```text
🚀 FooterRow(…): ReactNode [projects/common/presentation/src/components/querying/query-results/components/level-footer/level-footer.tsx:179]
   ↳ The table's row of a level's status and pager, indented as its level.
  └─> useResultFormat(): UseResultFormatResult [projects/common/presentation/src/components/querying/query-results/hooks/use-result-format/use-result-format.ts:9]
     ↳ Words and lays out what the results draw.
```

**188. `ResultsEntries`** — depth ≥ 2 · orphan-root

```text
🚀 ResultsEntries<TRow>(properties: Readonly<ResultsEntriesProperties<TRow>>): ReactNode [projects/common/presentation/src/components/querying/query-results/components/results-view/components/results-entries/results-entries.tsx:25]
   ↳ Renders a page of rows as the application's cells in table rows, or as its cards in a grid.
  └─> useResultFormat(): UseResultFormatResult [projects/common/presentation/src/components/querying/query-results/hooks/use-result-format/use-result-format.ts:9]
     ↳ Words and lays out what the results draw.
```

**189. `toHeadingEntries`** — depth 2 · orphan-root

```text
🚀 toHeadingEntries(…): HeadingEntry[] [projects/common/presentation/src/components/querying/query-results/components/heading-level/components/heading-list/hooks/use-heading-entries/use-heading-entries.ts:30]
   ↳ Each heading with its path, whether it is open, and what toggles it.
  └─> toPathKey(path: readonly string[]): string [projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:78]
     ↳ The name a heading's path goes by in the query's `open`.
```

**190. `ResultsTable`** — depth 2 · orphan-root

```text
🚀 ResultsTable(properties: Readonly<ResultsTableProperties>): ReactNode [projects/common/presentation/src/components/querying/query-results/components/results-table/results-table.tsx:32]
   ↳ Renders the one table of the results under a sticky header. It scrolls in its own box.
  └─> map(…)({ name, slug }: QueryCatalogOption): JSX.Element [projects/common/presentation/src/components/querying/query-results/components/results-table/results-table.tsx:64]
```

**191. `readLevel`** — depth 2 · orphan-root

```text
🚀 readLevel(…): Promise<QueryLevelAnswer> [projects/common/presentation/src/components/querying/query-results/query-results.fixtures.ts:120]
  └─> answer<TAnswer>(given: TAnswer): Promise<TAnswer> [projects/common/presentation/src/components/querying/query-results/query-results.fixtures.ts:111]
     ↳ Answers once the gate open when it was asked opens.
```

**192. `readRows`** — depth 2 · orphan-root

```text
🚀 readRows(…): Promise<{ rows: Item[]; total: number; }> [projects/common/presentation/src/components/querying/query-results/query-results.fixtures.ts:125]
  └─> answer<TAnswer>(given: TAnswer): Promise<TAnswer> [projects/common/presentation/src/components/querying/query-results/query-results.fixtures.ts:111]
     ↳ Answers once the gate open when it was asked opens.
```

**193. `hold`** — depth 2 · orphan-root

```text
🚀 hold(): () => void [projects/common/presentation/src/components/querying/query-results/query-results.fixtures.ts:136]
  └─> anonymous(resolve: (value: void | PromiseLike<void>) => void): void [projects/common/presentation/src/components/querying/query-results/query-results.fixtures.ts:138]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `FacetOperator` | 7 | `useAttributeIndex`, `useQueryCatalog`, `useOperatorChoices`, `useValueComparisons`, `useStripMenu`, `find(…)`, `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/facet-actions/components/facet-operator/facet-operator.tsx:47` |
| `QueryMenuTree` | 7 | `useMenuValues`, `useMenuRows`, `useQueryMenuOpen`, `useQueryMenuFocus`, `useQueryMenuPicks`, `useQueryMenuHighlight`, `map(…)` | `projects/common/presentation/src/components/querying/query-menu-tree/query-menu-tree.tsx:62` |
| `toggleFilter` | 7 | `readRules`, `toChange`, `toClearedRules`, `toTickedRules`, `toJoin`, `toJoinedRules`, `keepRequired` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-attribute-picks/use-attribute-picks.ts:235` |

<details>
<summary>262 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `PickedList` | 7 | `useAttributePicks`, `toGroups`, `flatMap(…)`, `useEffect(…)`, `map(…)`, `map(…)`, `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/picked-list.tsx:56` |
| `ArrangementSheet` | 7 | `useAttributeIndex`, `useQueryCatalog`, `useQuerySlices`, `useSheetEntries`, `useShownView`, `useSelectMenu`, `toSheetEntries(…)` | `projects/common/presentation/src/components/querying/query-bar/components/arrangement-sheet/arrangement-sheet.tsx:65` |
| `useOptionGroups` | 7 | `toValuesGroup`, `toSteps`, `toOpened`, `toToggle`, `findPicks`, `toOptionRows`, `toRulesWithOneMore` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/components/option-groups/hooks/use-option-groups/use-option-groups.ts:30` |
| `ValuePanel` | 7 | `useAttributePicks`, `useValueComparisons`, `useAttributeIndex`, `useRevision`, `find(…)`, `toRule`, `toProbe` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/value-panel.tsx:45` |
| `useResults` | 7 | `useLevelReads`, `useHeldReads`, `useState(…)`, `toRequest`, `toQueryInput`, `useCallback(…)`, `useEffect(…)` | `projects/common/presentation/src/components/querying/query-results/hooks/use-results/use-results.ts:19` |
| `toQueryInput` | 6 | `listSortLevels`, `hasScoredRule`, `toClause`, `toSentValues`, `joinAlternatives`, `toDefaultPageSize` | `projects/common/presentation/src/components/querying/query-bar/query-bar.utilities.ts:68` |
| `useQueryMenuHighlight` | 6 | `useMenuValues`, `useMenuKeys`, `useMenuRows`, `filter(…)`, `find(…)`, `useEffect(…)` | `projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-query-menu-highlight/use-query-menu-highlight.ts:23` |
| `QueryStrip` | 6 | `useStripLines`, `useMenuNodes`, `useFacetKeys`, `map(…)`, `useRemovalFocus`, `map(…)` | `projects/common/presentation/src/components/querying/query-strip/query-strip.tsx:54` |
| `SelectStrip` | 6 | `useAttributeIndex`, `useQueryCatalog`, `useListOptions`, `useMenuNodes`, `useSelectMenu`, `toReplaceMenu(…)` | `projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/select-strip/select-strip.tsx:19` |
| `ViewStrip` | 6 | `useMenuKeys`, `useQueryCatalog`, `useQuerySlices`, `useShownView`, `useMenuNodes`, `toSingle(…)` | `projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/view-strip/view-strip.tsx:36` |
| `toMenuAttributes` | 6 | `toWithResults`, `expandLevels`, `map(…)`, `filter(…)`, `toLoneDefault`, `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-menu-attributes/use-menu-attributes.ts:62` |
| `toRows` | 6 | `toWaiting`, `boxState`, `toBox`, `toBeneath`, `toStandingReason`, `headSections` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-row/hooks/use-attribute-rows/use-attribute-rows.ts:174` |
| `useStripDrawing` | 6 | `useQuerySlices`, `useAttributeIndex`, `useAttributeStrip`, `useMenuAttributes`, `useFacetName`, `useValueComparisons` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-strip-drawing/use-strip-drawing.ts:20` |
| `OptionGroups` | 6 | `useAttributePaths`, `useAttributePicks`, `useAttributeRows`, `map(…)`, `useOptionGroups`, `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/components/option-groups/option-groups.tsx:40` |
| `QueryBar` | 6 | `useQueryCatalog`, `useSheetCatalog`, `useCompactFocus`, `useBarStrips`, `useOptionRequests`, `useEffect(…)` | `projects/common/presentation/src/components/querying/query-bar/query-bar.tsx:100` |
| `HeadingList` | 6 | `useQuerySlices`, `useHeadingEntries`, `map(…)`, `useEffect(…)`, `map(…)`, `map(…)` | `projects/common/presentation/src/components/querying/query-results/components/heading-level/components/heading-list/heading-list.tsx:41` |
| `indexAttributes` | 5 | `toChildren`, `toOffered`, `toDeepestFirst`, `toCovered`, `toRanged` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index.ts:39` |
| `QueryOptionLine` | 5 | `useMenuValues`, `useInputTabStop`, `toMark`, `toLinks`, `toTrailing` | `projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/components/query-option-line/query-option-line.tsx:40` |
| `QueryOption` | 5 | `useMenuValues`, `useMenuRows`, `useQueryOptionHandlers`, `toAttributes`, `map(…)` | `projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/query-option.tsx:33` |
| `toggleLevel` | 5 | `toLevelMembers`, `every(…)`, `toRemainingLevels`, `toRemovable`, `from(…)` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-level-toggle/use-level-toggle.ts:33` |
| `toFacetName` | 5 | `toPicked`, `find(…)`, `toTyped`, `toStepName`, `toName` | `projects/common/presentation/src/components/querying/query-bar/components/facet-actions/components/facet-name/hooks/use-facet-name/use-facet-name.ts:39` |
| `AttributeMenu` | 5 | `useColumnFocus`, `useAttributeIndex`, `useMenuNavigation`, `toOpeningAttribute`, `useEffect(…)` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/attribute-menu.tsx:62` |
| `AttributeQueryStrip` | 5 | `useFacetEdits`, `useQueryCatalog`, `useAttributeStrip`, `useStripDrawing`, `useEditedFilter` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/attribute-query-strip.tsx:55` |
| `SearchBox` | 5 | `useQueryCatalog`, `listWritten`, `findSearchText`, `toSearchRules`, `useSearchText` | `projects/common/presentation/src/components/querying/query-bar/components/search-box/search-box.tsx:26` |
| `sendWaiting` | 5 | `toBatches`, `postOperations`, `map(…)`, `addEventListener(…)`, `then(…)` | `projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:155` |
| `LevelFooter` | 5 | `useLevelEnd`, `useHeadingPaging`, `toLevelPage`, `useKeptHeight`, `toPathKey` | `projects/common/presentation/src/components/querying/query-results/components/level-footer/level-footer.tsx:49` |
| `toLevelOptions` | 5 | `toDefaultPageSize`, `toRequest`, `toQueryInput`, `toLevelPage`, `toLevelRead` | `projects/common/presentation/src/components/querying/query-results/query-results.fixtures.ts:161` |
| `toRowsOptions` | 5 | `toDefaultPageSize`, `toRequest`, `toQueryInput`, `toLevelPage`, `toRowsRead` | `projects/common/presentation/src/components/querying/query-results/query-results.fixtures.ts:181` |
| `toOverReason` | 4 | `toFilterLimitReason`, `expandLevels`, `map(…)`, `map(…)` | `projects/common/presentation/src/components/querying/query-link/hooks/use-query-catalog/use-query-catalog.ts:252` |
| `useQueryMenuFocus` | 4 | `useMenuValues`, `useMenuKeys`, `some(…)`, `useEffect(…)` | `projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-query-menu-focus/use-query-menu-focus.ts:14` |
| `toShownView` | 4 | `isSame`, `toFiltering`, `filter(…)`, `filter(…)` | `projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/view-strip/hooks/use-shown-view/use-shown-view.ts:152` |
| `QueryPagerMenu` | 4 | `useMenuNodes`, `toItems`, `map(…)`, `toSingle(…)` | `projects/common/presentation/src/components/querying/query-pager/components/query-pager-menu/query-pager-menu.tsx:34` |
| `removeFacet` | 4 | `tidyFilters`, `isRequiredLevel`, `isLoneDefault`, `writeLevels` | `projects/common/presentation/src/components/querying/query-bar/components/facet-actions/hooks/use-facet-edits/use-facet-edits.ts:204` |
| `toWritten` | 4 | `toOwnGrouping`, `toNextLevels`, `toChosenBeside`, `toOwnLevels` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-attribute-strip/use-attribute-strip.ts:368` |
| `AttributeRow` | 4 | `useAttributeIndex`, `useAttributeRows`, `useBlockedRow`, `toText` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-row/attribute-row.tsx:57` |
| `AttributeTree` | 4 | `useCallback(…)`, `map(…)`, `findIndex(…)`, `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-tree/attribute-tree.tsx:46` |
| `AttributeState` | 4 | `useAttributeMatches`, `useAttributePicks`, `useLevelToggle`, `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-state/attribute-state.tsx:51` |
| `useMenuNavigation` | 4 | `useColumnFocus`, `useCallback(…)`, `useEffect(…)`, `useEffect(…)` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-menu-navigation/use-menu-navigation.ts:23` |
| `SheetRow` | 4 | `useAttributeIndex`, `toText`, `map(…)`, `toArrow` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/attribute-list/components/sheet-row/sheet-row.tsx:36` |
| `AttributeList` | 4 | `useAttributePaths`, `useAttributeRows`, `map(…)`, `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/attribute-list/attribute-list.tsx:24` |
| `QuerySheet` | 4 | `useFacetEdits`, `useSheetRows`, `useSheetView`, `toShown` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/query-sheet.tsx:59` |
| `AttributeColumns` | 4 | `useAttributePaths`, `useAttributeRows`, `useEffect(…)`, `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-columns/attribute-columns.tsx:46` |
| `RowActions` | 4 | `map(…)`, `map(…)`, `map(…)`, `useEffect(…)` | `projects/common/presentation/src/components/querying/query-bar/components/facet-actions/components/row-actions/row-actions.tsx:32` |
| `SheetStrips` | 4 | `useQuerySlices`, `useQueryCatalog`, `useAttributeStrip`, `useMenuAttributes` | `projects/common/presentation/src/components/querying/query-bar/components/arrangement-sheet/components/sheet-strips/sheet-strips.tsx:49` |
| `withHeadingPagination` | 4 | `toPathKey`, `toHeldRows`, `resized`, `withOpenPaths` | `projects/common/presentation/src/components/querying/query-link/hooks/use-open-paths/hooks/use-open-levels/use-open-levels.ts:103` |
| `look` | 4 | `findHeadings`, `hasPendingRead`, `stop`, `scrollToHeading` | `projects/common/presentation/src/components/querying/query-results/hooks/use-results/hooks/use-held-reads/use-held-reads.ts:61` |
| `LevelSkeleton` | 4 | `useResultFormat`, `from(…)`, `map(…)`, `map(…)` | `projects/common/presentation/src/components/querying/query-results/components/level-footer/components/level-skeleton/level-skeleton.tsx:45` |
| `listChoices` | 3 | `listSteps`, `toPickingComparisons`, `toCompared` | `projects/common/presentation/src/components/querying/query-bar/components/facet-actions/components/facet-operator/hooks/use-operator-choices/use-operator-choices.ts:45` |
| `listRows` | 3 | `listOpenRows`, `listMatches`, `noteShared` | `projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-rows/use-menu-rows.ts:190` |
| `toChecked` | 3 | `toPickState`, `listValues`, `listLeaves` | `projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-values/use-menu-values.ts:86` |
| `toCounts` | 3 | `listValues`, `listLeaves`, `filter(…)` | `projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-values/use-menu-values.ts:107` |
| `readKey` | 3 | `toStep`, `toBranchMove`, `isPress` | `projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-keys/use-menu-keys.ts:101` |
| `onKeyDown` | 3 | `toEndMove`, `isRowKey`, `isBoxKey` | `projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-query-menu-highlight/use-query-menu-highlight.ts:55` |
| `useQueryMenuOpen` | 3 | `useMenuRows`, `filter(…)`, `map(…)` | `projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-query-menu-open/use-query-menu-open.ts:13` |
| `toLinkedViews` | 3 | `toViewed`, `toLink(…)`, `toLink` | `projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/view-strip/hooks/use-shown-view/use-shown-view.ts:100` |
| `findUnknownSlug` | 3 | `listFilterSlugs`, `listNamedSlugs`, `find(…)` | `projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:84` |
| `withOpen` | 3 | `toPathKey`, `filter(…)`, `withOpenPaths` | `projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:303` |
| `toSelectMenu` | 3 | `toRows`, `toSections`, `flatMap(…)` | `projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/select-strip/hooks/use-select-menu/use-select-menu.ts:144` |
| `toReplaceMenu` | 3 | `toFree`, `toSingle(…)`, `toSingle` | `projects/common/presentation/src/components/querying/query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes.ts:216` |
| `QueryPager` | 3 | `toRange`, `toStep`, `toPart` | `projects/common/presentation/src/components/querying/query-pager/query-pager.tsx:38` |
| `pickedSlugs` | 3 | `readRules`, `toLevels`, `toMembers` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-attribute-picks/use-attribute-picks.ts:86` |
| `keepOnly` | 3 | `keepFilter`, `isRequiredLevel`, `writeLevels` | `projects/common/presentation/src/components/querying/query-bar/components/facet-actions/hooks/use-facet-edits/use-facet-edits.ts:146` |
| `FacetMenu` | 3 | `useStripMenu`, `map(…)`, `filter(…)` | `projects/common/presentation/src/components/querying/query-bar/components/facet-actions/components/facet-menu/facet-menu.tsx:40` |
| `QueryActions` | 3 | `useAttributePicks`, `useFacetEdits`, `toItems` | `projects/common/presentation/src/components/querying/query-bar/components/facet-actions/components/query-actions/query-actions.tsx:47` |
| `LayoutStrip` | 3 | `useQueryCatalog`, `useMenuNodes`, `toSingle(…)` | `projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/layout-strip/layout-strip.tsx:18` |
| `toDrawing` | 3 | `hasScoredRule`, `listSortLevels`, `toChosenBeside` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-attribute-strip/use-attribute-strip.ts:121` |
| `useBlockedRow` | 3 | `useQueryCatalog`, `useAttributePicks`, `useLevelToggle` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-row/hooks/use-blocked-row/use-blocked-row.ts:16` |
| `ScopeNotice` | 3 | `useAttributeIndex`, `useFacetName`, `useValueComparisons` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/scope-notice/scope-notice.tsx:26` |
| `AttributeValues` | 3 | `useAttributePaths`, `useAttributeRows`, `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/attribute-list/components/attribute-values/attribute-values.tsx:33` |
| `AttributeSection` | 3 | `useAttributePaths`, `useAttributeRows`, `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/attribute-list/components/attribute-section/attribute-section.tsx:24` |
| `DatePickerModes` | 3 | `useDatePeriods`, `filter(…)`, `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/components/date-picker-modes/date-picker-modes.tsx:28` |
| `DatePickerPeriods` | 3 | `useDatePeriods`, `useState(…)`, `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/components/date-picker-periods/date-picker-periods.tsx:27` |
| `DatePickerWeeks` | 3 | `useDatePeriods`, `useState(…)`, `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/components/date-picker-weeks/date-picker-weeks.tsx:27` |
| `DatePickerPanel` | 3 | `useDatePeriods`, `useState(…)`, `useState(…)` | `projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/date-picker-panel.tsx:38` |
| `PickedFacet` | 3 | `useAttributeIndex`, `useFacetName`, `useValueComparisons` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/components/picked-facet/picked-facet.tsx:57` |
| `SheetAttributes` | 3 | `useAttributeIndex`, `useMenuNavigation`, `useOpenAttributes` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/sheet-attributes.tsx:35` |
| `toRows` | 3 | `map(…)`, `map(…)`, `filter(…)` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/hooks/use-sheet-rows/use-sheet-rows.ts:29` |
| `toOpeningAttribute` | 3 | `find(…)`, `map(…)`, `find(…)` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/attribute-menu.tsx:194` |
| `OptionGroup` | 3 | `useQueryCatalog`, `useAttributeIndex`, `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/components/option-groups/components/option-group/option-group.tsx:44` |
| `toSearchRules` | 3 | `findSearchText`, `filter(…)`, `toEditedValues` | `projects/common/presentation/src/components/querying/query-bar/components/search-box/search-box.tsx:163` |
| `anonymous` | 3 | `anonymous`, `then(…)`, `anonymous` | `projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:79` |
| `toKnownQuery` | 3 | `toKnownRules`, `filter(…)`, `filter(…)` | `projects/common/presentation/src/components/querying/query-link/query-rules.utilities.ts:77` |
| `useStatedQuery` | 3 | `useQueryCatalog`, `useCallback(…)`, `useCallback(…)` | `projects/common/presentation/src/components/querying/query-link/hooks/use-stated-query/use-stated-query.ts:13` |
| `toTickedDisplay` | 3 | `some(…)`, `filter(…)`, `filter(…)` | `projects/common/presentation/src/components/querying/query-link/hooks/use-stated-query/use-stated-query.ts:103` |
| `HeadingItem` | 3 | `useResultFormat`, `useQueryCatalog`, `map(…)` | `projects/common/presentation/src/components/querying/query-results/components/heading-level/components/heading-item/heading-item.tsx:49` |
| `useQueryRead` | 3 | `useLevelReads`, `useEffect(…)`, `toError` | `projects/common/presentation/src/components/querying/query-results/hooks/use-query-read/use-query-read.ts:15` |
| `ResultsEntries` | 3 | `useResultFormat`, `map(…)`, `map(…)` | `projects/common/presentation/src/components/querying/query-results/components/results-view/components/results-entries/results-entries.tsx:25` |
| `ResultsView` | 3 | `useQueryRead`, `toRowsRead`, `toLevelPage` | `projects/common/presentation/src/components/querying/query-results/components/results-view/results-view.tsx:32` |
| `HeadingLevel` | 3 | `useQueryRead`, `toLevelRead`, `toLevelPage` | `projects/common/presentation/src/components/querying/query-results/components/heading-level/heading-level.tsx:32` |
| `QueryResults` | 3 | `toDefaultPageSize`, `toRequest`, `toQueryInput` | `projects/common/presentation/src/components/querying/query-results/query-results.tsx:37` |
| `toSettings` | 3 | `toRequest`, `toQueryInput`, `toMemory` | `projects/common/presentation/src/components/querying/query-results/query-results.fixtures.ts:196` |
| `expandGrouping` | 2 | `expandLevels`, `isRoot` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/attribute-index.utilities.ts:6` |
| `expandSorting` | 2 | `expandLevels`, `isRoot` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/attribute-index.utilities.ts:68` |
| `toRankedQuery` | 2 | `hasScoredRule`, `listSortLevels` | `projects/common/presentation/src/components/querying/query-link/hooks/use-query-catalog/use-query-catalog.ts:310` |
| `toggleAll` | 2 | `filter(…)`, `filter(…)` | `projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-values/use-menu-values.ts:123` |
| `pressInputOrLink` | 2 | `focusInput`, `clickLink` | `projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-menu-keys/use-menu-keys.ts:77` |
| `useQueryMenuPicks` | 2 | `useMenuValues`, `filter(…)` | `projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-query-menu-picks/use-query-menu-picks.ts:14` |
| `fitOpen` | 2 | `toEncodedLength`, `withOpenPaths` | `projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:14` |
| `readQuery` | 2 | `fitOpen`, `latestSortLevels` | `projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:36` |
| `findRequired` | 2 | `isRequiredRule`, `filter(…)` | `projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:63` |
| `listNamedSlugs` | 2 | `toOffered`, `canScore` | `projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:145` |
| `toChosen` | 2 | `toChosenGrouping`, `toChosenSorting` | `projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:180` |
| `toCallerMenu` | 2 | `map(…)`, `toCallerNodes` | `projects/common/presentation/src/components/querying/query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes.ts:52` |
| `onValueChange` | 2 | `splitCallerValues`, `toChanges` | `projects/common/presentation/src/components/querying/query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes.ts:71` |
| `toPlaces` | 2 | `toLevels`, `toMembers` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-attribute-picks/use-attribute-picks.ts:353` |
| `useTapTooltip` | 2 | `useCallback(…)`, `useMemo(…)` | `projects/common/presentation/src/components/querying/query-strip/components/query-facet/components/query-facet-locked/hooks/use-tap-tooltip/use-tap-tooltip.ts:16` |
| `QueryFacet` | 2 | `toButton`, `map(…)` | `projects/common/presentation/src/components/querying/query-strip/components/query-facet/query-facet.tsx:35` |
| `useFacetKeys` | 2 | `every(…)`, `toFacetKeys` | `projects/common/presentation/src/components/querying/query-strip/hooks/use-facet-keys/use-facet-keys.ts:12` |
| `useRemovalFocus` | 2 | `map(…)`, `useEffect(…)` | `projects/common/presentation/src/components/querying/query-strip/hooks/use-removal-focus/use-removal-focus.ts:16` |
| `observeStripLines` | 2 | `getBoxElement`, `markStripLines` | `projects/common/presentation/src/components/querying/query-strip/hooks/use-strip-lines/use-strip-lines.ts:62` |
| `SheetSetting` | 2 | `useQueryCatalog`, `usePager` | `projects/common/presentation/src/components/querying/query-bar/components/arrangement-sheet/components/sheet-setting/sheet-setting.tsx:30` |
| `toFacets` | 2 | `toFacetOrder`, `toSegments` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-attribute-strip/use-attribute-strip.ts:204` |
| `headSections` | 2 | `map(…)`, `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-row/hooks/use-attribute-rows/use-attribute-rows.ts:44` |
| `show` | 2 | `focus`, `setSearch` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-menu-navigation/use-menu-navigation.ts:55` |
| `SheetChip` | 2 | `useAttributeIndex`, `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/attribute-list/components/sheet-chip/sheet-chip.tsx:25` |
| `listWeekCells` | 2 | `getPeriod`, `formatWeekLabel` | `projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/hooks/use-date-periods/use-date-periods.ts:249` |
| `handleToday` | 2 | `handleCommit`, `toRelativeRange` | `projects/common/presentation/src/components/querying/query-bar/components/date-facet/components/date-picker/components/date-picker-panel/date-picker-panel.tsx:85` |
| `DateRow` | 2 | `useDateFacet`, `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/components/date-row/date-row.tsx:24` |
| `useEffect(…)` | 2 | `map(…)`, `requestAnimationFrame(…)` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-attributes/components/picked-list/picked-list.tsx:99` |
| `SheetList` | 2 | `useEffect(…)`, `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-list/sheet-list.tsx:34` |
| `anonymous` | 2 | `turnTo`, `toShown` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/query-sheet.tsx:110` |
| `anonymous` | 2 | `isPageEscape`, `turnTo` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/query-sheet.tsx:120` |
| `toShown` | 2 | `find(…)`, `find(…)` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/query-sheet.tsx:222` |
| `useEditedFilter` | 2 | `useAttributeStrip`, `useEffect(…)` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-edited-filter/use-edited-filter.ts:16` |
| `PageStrip` | 2 | `useQueryCatalog`, `usePager` | `projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/page-strip/page-strip.tsx:24` |
| `useSearchText` | 2 | `useEffect(…)`, `useEffect(…)` | `projects/common/presentation/src/components/querying/query-bar/components/search-box/hooks/use-search-text/use-search-text.ts:15` |
| `listWritten` | 2 | `map(…)`, `filter(…)` | `projects/common/presentation/src/components/querying/query-bar/components/search-box/search-box.tsx:133` |
| `drawStrips` | 2 | `map(…)`, `filter(…)` | `projects/common/presentation/src/components/querying/query-bar/query-bar.tsx:234` |
| `anonymous` | 2 | `postOperations`, `readData` | `projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:34` |
| `readDates` | 2 | `isRelativePeriod`, `toRelativeRange` | `projects/common/presentation/src/components/querying/query-link/query-rules.utilities.ts:41` |
| `collapseLevel` | 2 | `withOpenPaths`, `filter(…)` | `projects/common/presentation/src/components/querying/query-link/hooks/use-open-paths/hooks/use-open-levels/use-open-levels.ts:35` |
| `changeQuery` | 2 | `fitOpen`, `setRefusal(…)` | `projects/common/presentation/src/components/querying/query-link/hooks/use-open-paths/use-open-paths.ts:39` |
| `expandAll` | 2 | `fitOpen`, `setRefusal(…)` | `projects/common/presentation/src/components/querying/query-link/hooks/use-open-paths/use-open-paths.ts:49` |
| `useCallback(…)` | 2 | `filter(…)`, `toStatedSelecting` | `projects/common/presentation/src/components/querying/query-link/hooks/use-stated-query/use-stated-query.ts:44` |
| `findHeldTotal` | 2 | `findPageTotal`, `toReadKey` | `projects/common/presentation/src/components/querying/query-results/hooks/use-query-read/hooks/use-level-reads/use-level-reads.ts:31` |
| `readLevel` | 2 | `answer`, `toLevel` | `projects/common/presentation/src/components/querying/query-results/query-results.fixtures.ts:120` |
| `readRows` | 2 | `answer`, `toRows` | `projects/common/presentation/src/components/querying/query-results/query-results.fixtures.ts:125` |
| `countFilterNodes` | 1 | `toSentValues` | `projects/common/presentation/src/components/querying/query-link/hooks/use-query-catalog/use-query-catalog.ts:63` |
| `setSlice` | 1 | `toFirstPage` | `projects/common/presentation/src/components/querying/query-link/hooks/use-query-catalog/use-query-catalog.ts:180` |
| `onOpenChange` | 1 | `setOpenId(…)` | `projects/common/presentation/src/components/querying/query-strip/hooks/use-strip-menu/use-strip-menu.ts:23` |
| `splitLevels` | 1 | `expandLevels` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index.ts:106` |
| `findTypedRule` | 1 | `find(…)` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/value-panel/hooks/use-value-comparisons/use-value-comparisons.ts:44` |
| `QueryOptionBox` | 1 | `toState` | `projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/components/query-option-box/query-option-box.tsx:23` |
| `QueryOptionButtons` | 1 | `map(…)` | `projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/components/query-option-line/components/query-option-buttons/query-option-buttons.tsx:20` |
| `onChange` | 1 | `toStep` | `projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/components/query-option-line/components/query-option-slider/hooks/use-query-option-slider/use-query-option-slider.ts:31` |
| `QueryOptionSlider` | 1 | `useQueryOptionSlider` | `projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/components/query-option-line/components/query-option-slider/query-option-slider.tsx:22` |
| `useInputTabStop` | 1 | `useEffect(…)` | `projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/components/query-option-line/hooks/use-input-tab-stop/use-input-tab-stop.ts:10` |
| `toLinks` | 1 | `map(…)` | `projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/components/query-option-line/query-option-line.tsx:151` |
| `useQueryOptionHandlers` | 1 | `useMenuKeys` | `projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/hooks/use-query-option-handlers/use-query-option-handlers.ts:22` |
| `onKeyDown` | 1 | `leaveInput` | `projects/common/presentation/src/components/querying/query-menu-tree/components/query-option/hooks/use-query-option-handlers/use-query-option-handlers.ts:66` |
| `QuerySearch` | 1 | `useEffect(…)` | `projects/common/presentation/src/components/querying/query-menu-tree/components/query-search/query-search.tsx:35` |
| `followKey` | 1 | `moveTo` | `projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-query-menu-focus/use-query-menu-focus.ts:35` |
| `onRowFocus` | 1 | `clear` | `projects/common/presentation/src/components/querying/query-menu-tree/hooks/use-query-menu-highlight/use-query-menu-highlight.ts:51` |
| `onCheck` | 1 | `handlePress` | `projects/common/presentation/src/components/querying/query-menu-tree/query-menu-tree.tsx:126` |
| `findMatchingView` | 1 | `isSame` | `projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/view-strip/hooks/use-shown-view/use-shown-view.ts:37` |
| `lenient` | 1 | `transform(…)` | `projects/common/presentation/src/components/querying/query-link/query-link.constants.ts:17` |
| `transform(…)` | 1 | `filter(…)` | `projects/common/presentation/src/components/querying/query-link/query-link.constants.ts:121` |
| `toLevelPage` | 1 | `toPathKey` | `projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:58` |
| `latestSortLevels` | 1 | `find(…)` | `projects/common/presentation/src/components/querying/query-link/query-link.utilities.ts:97` |
| `find(…)` | 1 | `some(…)` | `projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:96` |
| `withRequiredFilters` | 1 | `isRequiredRule` | `projects/common/presentation/src/components/querying/query-link/hooks/use-query-slices/use-query-slices.ts:320` |
| `blocks` | 1 | `filter(…)` | `projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/select-strip/hooks/use-select-menu/use-select-menu.ts:236` |
| `toSharedChoices` | 1 | `addChoice` | `projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/select-strip/hooks/use-select-menu/use-select-menu.ts:251` |
| `QueryMenuPopover` | 1 | `useStripMenu` | `projects/common/presentation/src/components/querying/query-strip/components/query-menu-popover/query-menu-popover.tsx:39` |
| `handleValueChange` | 1 | `close` | `projects/common/presentation/src/components/querying/query-strip/components/query-menu-popover/query-menu-popover.tsx:56` |
| `anonymous` | 1 | `goTo` | `projects/common/presentation/src/components/querying/query-pager/components/query-pager-menu/query-pager-menu.tsx:79` |
| `toSingle(…)` | 1 | `goTo` | `projects/common/presentation/src/components/querying/query-pager/components/query-pager-menu/query-pager-menu.tsx:96` |
| `toItems` | 1 | `toLabel` | `projects/common/presentation/src/components/querying/query-pager/components/query-pager-menu/query-pager-menu.tsx:109` |
| `toStep` | 1 | `toPart` | `projects/common/presentation/src/components/querying/query-pager/query-pager.tsx:58` |
| `toPager` | 1 | `toDefaultPageSize` | `projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/page-strip/hooks/use-pager/use-pager.ts:27` |
| `toWrittenQuery` | 1 | `keepRequired` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-attribute-picks/use-attribute-picks.ts:416` |
| `moveLevel` | 1 | `writeLevels` | `projects/common/presentation/src/components/querying/query-bar/components/facet-actions/hooks/use-facet-edits/use-facet-edits.ts:174` |
| `toItems` | 1 | `to` | `projects/common/presentation/src/components/querying/query-bar/components/facet-actions/components/query-actions/query-actions.tsx:96` |
| `SelectActions` | 1 | `useStripMenu` | `projects/common/presentation/src/components/querying/query-bar/components/facet-actions/components/select-actions/select-actions.tsx:40` |
| `QueryFacetLocked` | 1 | `useTapTooltip` | `projects/common/presentation/src/components/querying/query-strip/components/query-facet/components/query-facet-locked/query-facet-locked.tsx:34` |
| `map(…)` | 1 | `toButton` | `projects/common/presentation/src/components/querying/query-strip/components/query-facet/query-facet.tsx:154` |
| `onRemove` | 1 | `remember` | `projects/common/presentation/src/components/querying/query-strip/hooks/use-removal-focus/use-removal-focus.ts:46` |
| `onRemove` | 1 | `remember` | `projects/common/presentation/src/components/querying/query-strip/hooks/use-removal-focus/use-removal-focus.ts:58` |
| `markStripLines` | 1 | `setLineFlags` | `projects/common/presentation/src/components/querying/query-strip/hooks/use-strip-lines/use-strip-lines.ts:47` |
| `update` | 1 | `markStripLines` | `projects/common/presentation/src/components/querying/query-strip/hooks/use-strip-lines/use-strip-lines.ts:63` |
| `DisplayStrip` | 1 | `useMenuNodes` | `projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/display-strip/display-strip.tsx:16` |
| `toListOptions` | 1 | `moveBy` | `projects/common/presentation/src/components/querying/query-strip/hooks/use-list-options/use-list-options.ts:28` |
| `onRemove` | 1 | `filter(…)` | `projects/common/presentation/src/components/querying/query-strip/hooks/use-list-options/use-list-options.ts:57` |
| `handleMove` | 1 | `filter(…)` | `projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/select-strip/select-strip.tsx:52` |
| `toReplaceMenu(…)` | 1 | `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/components/select-strip/select-strip.tsx:71` |
| `PresentationStrips` | 1 | `isDrawn` | `projects/common/presentation/src/components/querying/query-bar/components/presentation-strips/presentation-strips.tsx:41` |
| `toCollapseHandlers` | 1 | `toHandler` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-attribute-strip/use-attribute-strip.ts:89` |
| `anonymous` | 1 | `expandLevels` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-query-strip/hooks/use-attribute-strip/use-attribute-strip.ts:105` |
| `toText` | 1 | `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-row/attribute-row.tsx:164` |
| `anonymous` | 1 | `handleKeyDown` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-tree/attribute-tree.tsx:154` |
| `AttributeResults` | 1 | `useAttributeRows` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-results/attribute-results.tsx:33` |
| `listMatches` | 1 | `toListed` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/components/attribute-state/hooks/use-attribute-matches/use-attribute-matches.ts:33` |
| `leaveOnKey` | 1 | `focusColumn` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/hooks/use-menu-navigation/hooks/use-column-focus/use-column-focus.ts:67` |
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
| `SheetButtons` | 1 | `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-buttons/sheet-buttons.tsx:28` |
| `SheetBar` | 1 | `filter(…)` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-bar/sheet-bar.tsx:28` |
| `SheetBack` | 1 | `useEffect(…)` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-back/sheet-back.tsx:23` |
| `anonymous` | 1 | `goBack` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-list/sheet-list.tsx:68` |
| `SheetTabs` | 1 | `filter(…)` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/components/sheet-tabs/sheet-tabs.tsx:22` |
| `useSheetRows` | 1 | `usePickedCount` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/hooks/use-sheet-rows/use-sheet-rows.ts:24` |
| `anonymous` | 1 | `turnTo` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/query-sheet.tsx:148` |
| `anonymous` | 1 | `turnTo` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/query-sheet.tsx:167` |
| `anonymous` | 1 | `turnTo` | `projects/common/presentation/src/components/querying/query-bar/components/query-sheet/query-sheet.tsx:177` |
| `toSheetEntries` | 1 | `flatMap(…)` | `projects/common/presentation/src/components/querying/query-bar/components/arrangement-sheet/hooks/use-sheet-entries/use-sheet-entries.ts:51` |
| `toStrips` | 1 | `filter(…)` | `projects/common/presentation/src/components/querying/query-bar/components/arrangement-sheet/hooks/use-sheet-entries/use-sheet-entries.ts:114` |
| `useCompactFocus` | 1 | `useEffect(…)` | `projects/common/presentation/src/components/querying/query-bar/components/arrangement-sheet/hooks/use-compact-focus/use-compact-focus.ts:13` |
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
| `write` | 1 | `toSearchRules` | `projects/common/presentation/src/components/querying/query-bar/components/search-box/search-box.tsx:47` |
| `useBarStrips` | 1 | `useDateFacet` | `projects/common/presentation/src/components/querying/query-bar/query-bar.tsx:229` |
| `createApiReader` | 1 | `createBatch` | `projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:28` |
| `isRetried` | 1 | `isPassingFailure` | `projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:100` |
| `postOperations` | 1 | `map(…)` | `projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:105` |
| `readData` | 1 | `ApiError.constructor` | `projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:137` |
| `addEventListener(…)` | 1 | `every(…)` | `projects/common/presentation/src/components/querying/query-client/query-client.utilities.ts:165` |
| `readLinkDays` | 1 | `isRelativePeriod` | `projects/common/presentation/src/components/querying/query-link/hooks/use-date-rules/use-date-rules.ts:36` |
| `toDatedRules` | 1 | `readRules` | `projects/common/presentation/src/components/querying/query-link/hooks/use-date-rules/use-date-rules.ts:53` |
| `toDatesSearch` | 1 | `toDatedRules` | `projects/common/presentation/src/components/querying/query-link/hooks/use-date-rules/use-date-rules.ts:67` |
| `expandLevel` | 1 | `withOpenPaths` | `projects/common/presentation/src/components/querying/query-link/hooks/use-open-paths/hooks/use-open-levels/use-open-levels.ts:45` |
| `useOpenPaths` | 1 | `useOpenLevels` | `projects/common/presentation/src/components/querying/query-link/hooks/use-open-paths/use-open-paths.ts:19` |
| `filter(…)` | 1 | `isCleared` | `projects/common/presentation/src/components/querying/query-link/hooks/use-stated-query/use-stated-query.ts:121` |
| `filter(…)` | 1 | `isCleared` | `projects/common/presentation/src/components/querying/query-link/hooks/use-stated-query/use-stated-query.ts:122` |
| `toLevelRead` | 1 | `toReadKey` | `projects/common/presentation/src/components/querying/query-results/hooks/use-query-read/use-query-read.utilities.ts:12` |
| `toRowsRead` | 1 | `toReadKey` | `projects/common/presentation/src/components/querying/query-results/hooks/use-query-read/use-query-read.utilities.ts:46` |
| `findHeadings` | 1 | `filter(…)` | `projects/common/presentation/src/components/querying/query-results/hooks/use-results/hooks/use-held-reads/use-held-reads.ts:31` |
| `useCallback(…)` | 1 | `setCounted(…)` | `projects/common/presentation/src/components/querying/query-results/hooks/use-results/use-results.ts:46` |
| `useHeadingPaging` | 1 | `useOpenLevels` | `projects/common/presentation/src/components/querying/query-link/hooks/use-heading-paging/use-heading-paging.ts:14` |
| `paginate` | 1 | `toPathKey` | `projects/common/presentation/src/components/querying/query-link/hooks/use-heading-paging/use-heading-paging.ts:26` |
| `map(…)` | 1 | `from(…)` | `projects/common/presentation/src/components/querying/query-results/components/level-footer/components/level-skeleton/level-skeleton.tsx:80` |
| `turn` | 1 | `toRowsHeight` | `projects/common/presentation/src/components/querying/query-results/components/level-footer/hooks/use-kept-height/use-kept-height.ts:26` |
| `FooterRow` | 1 | `useResultFormat` | `projects/common/presentation/src/components/querying/query-results/components/level-footer/level-footer.tsx:179` |
| `toHeadingEntries` | 1 | `toPathKey` | `projects/common/presentation/src/components/querying/query-results/components/heading-level/components/heading-list/hooks/use-heading-entries/use-heading-entries.ts:30` |
| `map(…)` | 1 | `toPathKey` | `projects/common/presentation/src/components/querying/query-results/components/heading-level/components/heading-list/heading-list.tsx:64` |
| `useEffect(…)` | 1 | `toPathKey` | `projects/common/presentation/src/components/querying/query-results/components/heading-level/components/heading-list/heading-list.tsx:100` |
| `ResultsTable` | 1 | `map(…)` | `projects/common/presentation/src/components/querying/query-results/components/results-table/results-table.tsx:32` |
| `toSample` | 1 | `map(…)` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/attribute-menu.fixtures.ts:12` |
| `value` | 1 | `toSample` | `projects/common/presentation/src/components/querying/query-bar/components/attribute-menu/attribute-menu.fixtures.ts:27` |
| `hold` | 1 | `anonymous` | `projects/common/presentation/src/components/querying/query-results/query-results.fixtures.ts:136` |

</details>
<!-- callidescope:end -->
