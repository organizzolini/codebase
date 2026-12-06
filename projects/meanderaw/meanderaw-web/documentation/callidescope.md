<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/meanderaw/meanderaw-web`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 297 |
| Files | 129 |
| Calls traced | 282 |
| Call stacks | 38 |
| Deepest stack | 6 |
| Stacks through recursion | 0 |
| Unfollowable calls | 35 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 6 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `IndexPage`** — depth ≥ 6 · declared

```text
🚀 IndexPage(): ReactNode [projects/meanderaw/meanderaw-web/src/routes/index.tsx:312]
   ↳ Renders the landing page's heading.
  └─> useMemo(…)(…): { filter: MeanderFilterGroupInput; repeats: number; size: number; sort: MeanderSortInput[]; } [projects/meanderaw/meanderaw-web/src/routes/index.tsx:337]
    └─> toFilterInput(group: FilterGroup | undefined, rows: RowsFilter): MeanderFilterGroupInput [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-model.utilities.ts:93]
       ↳ Words the rows rule and the tree as the API's filter argument: the rows rule ANDed with the tree, whatever the tree's…
      └─> toTreeInput(group: FilterGroup | undefined): MeanderFilterGroupInput | undefined [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-model.utilities.ts:227]
         ↳ Words a tree as the API's group input, or none when it holds no rule.
        └─> toRuleInput(rule: FilterRule): MeanderFilterRuleInput [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-model.utilities.ts:205]
           ↳ Words a rule's value as the API's input holds it.
          └─> toSorted(…)(a: number, b: number): number [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-model.utilities.ts:220]
```

**2. `GalleryFilters`** — depth ≥ 6 · orphan-root

```text
🚀 GalleryFilters(properties: Readonly<GalleryFiltersProperties>): ReactNode [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/gallery-filters.tsx:44]
   ↳ Renders one button group: the Filter button, whose popover picks an attribute, and a chip for each rule, edited in its…
  └─> useFilterQuery(…): UseFilterQueryResult [projects/meanderaw/meanderaw-web/src/hooks/use-filter-query/use-filter-query.ts:22]
     ↳ Holds the Filters tree the link stands for, and writes the link once an edit changes it.
    └─> useState(…)(): GalleryFilterQuery [projects/meanderaw/meanderaw-web/src/hooks/use-filter-query/use-filter-query.ts:28]
      └─> toFilterQuery(link: FilterLink, fields: readonly FilterField[]): GalleryFilterQuery [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-query.utilities.ts:158]
         ↳ Builds the Filters tree the link stands for: rows, repeats, then the tree's rules under its combinator.
        └─> createTrails(…): Map<string, string[]> [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-cascader/gallery-cascader.utilities.ts:48]
           ↳ Maps each field's key to its branches, outermost first: category, then a large submatrix's script and letter or noun.
          └─> locateSubCategory(name: string): string[] [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-cascader/gallery-cascader.utilities.ts:84]
             ↳ Names a submatrix characteristic's sub-categories from its name: Letter, script, letter; else the noun counted.
```

**3. `GalleryGroupBy`** — depth ≥ 6 · orphan-root

```text
🚀 GalleryGroupBy(properties: Readonly<GalleryGroupByProperties>): ReactNode [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-group-by/gallery-group-by.tsx:46]
   ↳ Renders the Group button, whose cascader ticks fields into levels, and a button beside it for each level.
  └─> useMemo(…)(): CascaderNode<unknown>[] [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-group-by/gallery-group-by.tsx:52]
    └─> createFieldNodes(fields: readonly PickerField[]): CascaderNode[] [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-cascader/gallery-cascader.utilities.ts:21]
       ↳ Builds the cascader's tree: a branch per category, shape first, with a sub-category branch each in a large submatrix.
      └─> nestBranches(…): Node[] [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-cascader/gallery-cascader.utilities.ts:101]
         ↳ Nests leaves into branches along their trails, leaves before branches.
        └─> toSorted(…)(…): number [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-cascader/gallery-cascader.utilities.ts:105]
          └─> rankTrail(trail: readonly string[]): string [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-cascader/gallery-cascader.utilities.ts:161]
             ↳ Orders a trail: by its category, shape first, then the rest of it.
```

<details>
<summary>35 more call stacks</summary>

**4. `GallerySort`** — depth ≥ 6 · orphan-root

```text
🚀 GallerySort(properties: Readonly<GallerySortProperties>): ReactNode [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-sort/gallery-sort.tsx:53]
   ↳ Renders the Sort button, whose cascader ticks fields into sorts, and a segment with a menu for each.
  └─> useMemo(…)(): CascaderNode<unknown>[] [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-sort/gallery-sort.tsx:63]
    └─> createFieldNodes(fields: readonly PickerField[]): CascaderNode[] [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-cascader/gallery-cascader.utilities.ts:21]
       ↳ Builds the cascader's tree: a branch per category, shape first, with a sub-category branch each in a large submatrix.
      └─> nestBranches(…): Node[] [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-cascader/gallery-cascader.utilities.ts:101]
         ↳ Nests leaves into branches along their trails, leaves before branches.
        └─> toSorted(…)(…): number [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-cascader/gallery-cascader.utilities.ts:105]
          └─> rankTrail(trail: readonly string[]): string [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-cascader/gallery-cascader.utilities.ts:161]
             ↳ Orders a trail: by its category, shape first, then the rest of it.
```

**5. `GroupedGallery`** — depth ≥ 6 · orphan-root

```text
🚀 GroupedGallery(properties: Readonly<GroupedGalleryProperties>): ReactNode [projects/meanderaw/meanderaw-web/src/components/gallery/grouped-gallery/grouped-gallery.tsx:53]
   ↳ Renders the meanders of the pages showing under a header wherever a group begins, the cards of each group in a masonry.
  └─> useMemo(…)(): GroupedItem[] [projects/meanderaw/meanderaw-web/src/components/gallery/grouped-gallery/grouped-gallery.tsx:77]
    └─> buildGroupedItems(…): GroupedItem[] [projects/meanderaw/meanderaw-web/src/components/gallery/grouped-gallery/grouped-gallery.utilities.ts:18]
       ↳ Lays the meanders out as one flat list: rows of cards, and a header for each level wherever a group's keys change.
      └─> readSteps(…): GroupStep[] [projects/meanderaw/meanderaw-web/src/components/gallery/grouped-gallery/grouped-gallery.utilities.ts:124]
         ↳ The levels a meander falls under, outermost first, each with the id the group's header carries.
        └─> readHeld(meander: GalleryMeander, field: string): number [projects/meanderaw/meanderaw-web/src/components/gallery/grouped-gallery/grouped-gallery.utilities.ts:108]
           ↳ What a meander holds for a level: a characteristic it does not hold counts as 0.
          └─> find(…)(…): boolean [projects/meanderaw/meanderaw-web/src/components/gallery/grouped-gallery/grouped-gallery.utilities.ts:117]
```

**6. `next`** — depth ≥ 6 · orphan-root

```text
🚀 next(): void [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:97]
  └─> select(page: number): void [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:78]
    └─> show(target: PageWindow, shouldScroll: boolean): void [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:50]
      └─> readPage(…): Promise<void> [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.utilities.ts:46]
         ↳ Reads a page past the offset its number makes and keeps it; a failed read keeps its error and steps back.
        └─> catch(…)(error: unknown): void [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.utilities.ts:74]
          └─> setState(…)(…): { failure: { error: unknown; range: PageWindow; }; range: PageWindow; first: MeandersPage; pages: Readonly<Record<number, MeandersPage>>; } [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.utilities.ts:76]
```

**7. `previous`** — depth ≥ 6 · orphan-root

```text
🚀 previous(): void [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:101]
  └─> select(page: number): void [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:78]
    └─> show(target: PageWindow, shouldScroll: boolean): void [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:50]
      └─> readPage(…): Promise<void> [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.utilities.ts:46]
         ↳ Reads a page past the offset its number makes and keeps it; a failed read keeps its error and steps back.
        └─> catch(…)(error: unknown): void [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.utilities.ts:74]
          └─> setState(…)(…): { failure: { error: unknown; range: PageWindow; }; range: PageWindow; first: MeandersPage; pages: Readonly<Record<number, MeandersPage>>; } [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.utilities.ts:76]
```

**8. `loader`** — depth 6 · orphan-root

```text
🚀 loader(…): Promise<{ characteristics: { category: string; description: string; isPattern: boolean; key: string; meanderCount: number; name: string; valueType: string; valueCounts: Array<{ meanderCount: number; value: number; }>; }[]; ... 7 more ...; sorts: SortEntry[]; }> [projects/meanderaw/meanderaw-web/src/routes/index.tsx:87]
  └─> findGallery(…): Promise<{ groups: GalleryGroup[] | undefined; page: MeandersPage; }> [projects/meanderaw/meanderaw-web/src/components/gallery/meander-gallery/meanders-api.utilities.ts:52]
     ↳ Reads the groups of a grouped gallery, when it is grouped, with its first page of meanders, ordered by the levels, then…
    └─> toFilterInput(group: FilterGroup | undefined, rows: RowsFilter): MeanderFilterGroupInput [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-model.utilities.ts:93]
       ↳ Words the rows rule and the tree as the API's filter argument: the rows rule ANDed with the tree, whatever the tree's…
      └─> toTreeInput(group: FilterGroup | undefined): MeanderFilterGroupInput | undefined [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-model.utilities.ts:227]
         ↳ Words a tree as the API's group input, or none when it holds no rule.
        └─> toRuleInput(rule: FilterRule): MeanderFilterRuleInput [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-model.utilities.ts:205]
           ↳ Words a rule's value as the API's input holds it.
          └─> toSorted(…)(a: number, b: number): number [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-model.utilities.ts:220]
```

**9. `handleQueryChange`** — depth ≥ 5 · orphan-root

```text
🚀 handleQueryChange(next: GalleryFilterQuery): void [projects/meanderaw/meanderaw-web/src/hooks/use-filter-query/use-filter-query.ts:41]
  └─> fromFilterQuery(query: GalleryFilterQuery, fields: readonly FilterField[]): FilterLink [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-query.utilities.ts:94]
     ↳ Reads the Filters tree as the link holds it, rows and repeats at their defaults when unfinished.
    └─> findRequired(…): [GalleryFilterRule | undefined, GalleryFilterRule | undefined] [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-query.utilities.ts:201]
       ↳ The rule nodes on rows and on repeats, if the tree holds them.
      └─> filter(…)(candidate: GalleryFilterNode): candidate is GalleryFilterRule [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-query.utilities.ts:204]
        └─> isRequiredNode(node: GalleryFilterNode): node is GalleryFilterRule [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-query.utilities.ts:228]
           ↳ Whether a node is a rule on rows or repeats.
```

**10. `handleBeforeChange`** — depth 5 · orphan-root

```text
🚀 handleBeforeChange(next: GalleryFilterQuery): boolean [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/gallery-filters.tsx:61]
  └─> isQueryAllowed(query: GalleryFilterQuery, fields: readonly FilterField[]): boolean [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-query.utilities.ts:126]
     ↳ Whether an edit may land: rows and repeats once each, no negated rule, and finished rules within the nesting and size…
    └─> toLinkNodes(…): FilterNode[] [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-query.utilities.ts:297]
       ↳ Reads the finished rules and groups under a group, leaving out the empty.
      └─> toLinkRule(…): FilterRule | undefined [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-query.utilities.ts:328]
         ↳ Reads one rule as the link holds it, or none while it is unfinished, negated, or on a field the catalog lacks.
        └─> findOperator(field: FilterField | undefined, operator: string): FilterOperator | undefined [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-query.utilities.ts:184]
           ↳ The operator a node names, if the field takes it.
```

**11. `GalleryView`** — depth 5 · orphan-root

```text
🚀 GalleryView(properties: Readonly<GalleryViewProperties>): ReactNode [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-view/gallery-view.tsx:44]
   ↳ Renders the View strip, whose cascader lists named presets, and the Display strip beside it, which sets the layout.
  └─> describeView(presets: readonly ViewPreset[], current: ViewState): string [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-view/gallery-view.utilities.ts:46]
     ↳ What the View button says: the name of the preset in force, else Custom.
    └─> find(…)(preset: ViewPreset): boolean [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-view/gallery-view.utilities.ts:51]
      └─> isPresetActive(preset: ViewPreset, current: ViewState): boolean [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-view/gallery-view.utilities.ts:59]
         ↳ Whether every part of the state is as the preset has it.
        └─> every(…)(key: keyof ViewState): boolean [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-view/gallery-view.utilities.ts:64]
```

**12. `append`** — depth ≥ 5 · orphan-root

```text
🚀 append(): void [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:90]
  └─> show(target: PageWindow, shouldScroll: boolean): void [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:50]
    └─> readPage(…): Promise<void> [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.utilities.ts:46]
       ↳ Reads a page past the offset its number makes and keeps it; a failed read keeps its error and steps back.
      └─> catch(…)(error: unknown): void [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.utilities.ts:74]
        └─> setState(…)(…): { failure: { error: unknown; range: PageWindow; }; range: PageWindow; first: MeandersPage; pages: Readonly<Record<number, MeandersPage>>; } [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.utilities.ts:76]
```

**13. `retry`** — depth ≥ 5 · orphan-root

```text
🚀 retry(): void [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:105]
  └─> show(target: PageWindow, shouldScroll: boolean): void [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:50]
    └─> readPage(…): Promise<void> [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.utilities.ts:46]
       ↳ Reads a page past the offset its number makes and keeps it; a failed read keeps its error and steps back.
      └─> catch(…)(error: unknown): void [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.utilities.ts:74]
        └─> setState(…)(…): { failure: { error: unknown; range: PageWindow; }; range: PageWindow; first: MeandersPage; pages: Readonly<Record<number, MeandersPage>>; } [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.utilities.ts:76]
```

**14. `GalleryBody`** — depth 5 · orphan-root

```text
🚀 GalleryBody(…): ReactNode [projects/meanderaw/meanderaw-web/src/routes/index.tsx:133]
   ↳ Renders the meanders of the pages showing, in groups when grouped, and asks for the next page at the end.
  └─> useEndReached(onReach: () => void, isEnabled: boolean): UseEndReachedResult [projects/meanderaw/meanderaw-web/src/hooks/use-end-reached/use-end-reached.ts:13]
     ↳ Calls back when the element handed to it comes into view, while enabled; enabling it again asks again.
    └─> useEffect(…)(): () => void [projects/meanderaw/meanderaw-web/src/hooks/use-end-reached/use-end-reached.ts:30]
      └─> anonymous(entries: IntersectionObserverEntry[]): void [projects/meanderaw/meanderaw-web/src/hooks/use-end-reached/use-end-reached.ts:32]
        └─> some(…)({ isIntersecting }: IntersectionObserverEntry): boolean [projects/meanderaw/meanderaw-web/src/hooks/use-end-reached/use-end-reached.ts:33]
```

**15. `onSelect`** — depth ≥ 4 · orphan-root

```text
🚀 onSelect(): void [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-sort/gallery-sort.tsx:148]
  └─> handleReverse(index: number): void [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-sort/gallery-sort.tsx:84]
    └─> reverseSort(sorts: readonly SortEntry[], index: number): SortEntry[] [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-sort/gallery-sort.utilities.ts:63]
       ↳ Flips the direction of the sort at a place, leaving the rest as they are.
      └─> map(…)(entry: SortEntry, position: number): SortEntry [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-sort/gallery-sort.utilities.ts:67]
```

**16. `Masonry`** — depth 4 · orphan-root

```text
🚀 Masonry(properties: Readonly<MasonryProperties>): ReactNode [projects/meanderaw/meanderaw-web/src/components/layout/masonry/masonry.tsx:24]
   ↳ Renders cards in columns of their own, so none leaves a gap beside a taller one; dealt round-robin, they read left to…
  └─> map(…)(…): React.JSX.Element [projects/meanderaw/meanderaw-web/src/components/layout/masonry/masonry.tsx:45]
    └─> map(…)(…): string [projects/meanderaw/meanderaw-web/src/components/layout/masonry/masonry.tsx:47]
      └─> keyOf(card: ReactNode): string [projects/meanderaw/meanderaw-web/src/components/layout/masonry/masonry.utilities.ts:25]
         ↳ The key of a card, empty for text.
```

**17. `MeanderCharacteristics`** — depth 4 · orphan-root

```text
🚀 MeanderCharacteristics(properties: Readonly<MeanderCharacteristicsProperties>): ReactNode [projects/meanderaw/meanderaw-web/src/components/meander/meander-characteristics/meander-characteristics.tsx:36]
   ↳ Renders characteristics as pills, active ones first and always shown, at most four otherwise, the rest under a +N hover…
  └─> listCharacteristics(…): CharacteristicPill[] [projects/meanderaw/meanderaw-web/src/components/meander/meander-characteristics/meander-characteristics.utilities.ts:16]
     ↳ Lists what a meander holds, active characteristics first, each part by name, with catalog descriptions.
    └─> map(…)(…): { description: string | undefined; isNumeric: boolean; key: string; name: string; value: number; } [projects/meanderaw/meanderaw-web/src/components/meander/meander-characteristics/meander-characteristics.utilities.ts:22]
      └─> find(…)(…): boolean [projects/meanderaw/meanderaw-web/src/components/meander/meander-characteristics/meander-characteristics.utilities.ts:23]
```

**18. `MeanderGallery`** — depth ≥ 4 · orphan-root

```text
🚀 MeanderGallery(properties: Readonly<MeanderGalleryProperties>): ReactNode [projects/meanderaw/meanderaw-web/src/components/gallery/meander-gallery/meander-gallery.tsx:40]
   ↳ Renders the meanders of the pages showing as a masonry of cards.
  └─> useElementBox(): UseElementBoxResult [projects/meanderaw/meanderaw-web/src/hooks/use-element-box/use-element-box.ts:11]
     ↳ Measures an element as it appears and as it is resized: its width, and its distance from the top of the page.
    └─> useEffect(…)(): () => void [projects/meanderaw/meanderaw-web/src/hooks/use-element-box/use-element-box.ts:21]
      └─> anonymous(entries: ResizeObserverEntry[]): void [projects/meanderaw/meanderaw-web/src/hooks/use-element-box/use-element-box.ts:22]
```

**19. `loaderDeps`** — depth 4 · orphan-root

```text
🚀 loaderDeps(…): { filter: FilterGroup | undefined; group: string[] | undefined; repeats: number; rows: RowsFilter; size: number; sort: { direction: "asc" | "desc"; field: string; }[] | undefined; } [projects/meanderaw/meanderaw-web/src/routes/index.tsx:75]
  └─> sanitizeRows(rows: RowsFilter | undefined): RowsFilter [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-rows.utilities.ts:15]
     ↳ Keeps a linked rows rule that is a whole-number comparison, ranges low first; else the default.
    └─> hasSoundValue({ operator, value }: RowsFilter): boolean [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-rows.utilities.ts:41]
       ↳ Whether the value suits the operator: whole numbers, a pair for a range.
      └─> every(…)(number: number): boolean [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-rows.utilities.ts:45]
```

**20. `transform(…)`** — depth 3 · orphan-root

```text
🚀 transform(…)(…): { filter?: FilterGroup | undefined; group?: string[] | undefined; repeats?: number | undefined; rows?: { operator: "between" | "eq" | ... 6 more ... | "ne"; value: string | ... 2 more ... | [...]; } | undefined; size?: number | undefined; view?: "grid" | ... 1 more ... | undefined; } & { ...; } [projects/meanderaw/meanderaw-web/src/hooks/use-gallery-search/use-gallery-search.constants.ts:121]
  └─> readSorts(…): { direction: "asc" | "desc"; field: string; }[] [projects/meanderaw/meanderaw-web/src/hooks/use-gallery-search/use-gallery-search.utilities.ts:11]
     ↳ Reads a link's sorts: a list, each field once and capped; or a lone field with the link's direction.
    └─> readEntry(item: unknown): undefined | { direction: "asc" | "desc"; field: string; } [projects/meanderaw/meanderaw-web/src/hooks/use-gallery-search/use-gallery-search.utilities.ts:60]
       ↳ Reads one sort of a link: a field and a direction, ascending when it is no direction; nothing for anything else.
```

**21. `onSelect`** — depth ≥ 3 · orphan-root

```text
🚀 onSelect(): void [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-group-by/gallery-group-by.tsx:130]
  └─> handleToggle(key: string): void [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-group-by/gallery-group-by.tsx:61]
    └─> filter(…)(level: string): boolean [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-group-by/gallery-group-by.tsx:63]
```

**22. `GalleryPager`** — depth 3 · orphan-root

```text
🚀 GalleryPager(properties: Readonly<GalleryPagerProperties>): ReactNode [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-pager/gallery-pager.tsx:47]
   ↳ Renders the Page button, whose menu sets the size and goes to a page, joined to chevrons around the range.
  └─> describeRange(…): string [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-pager/gallery-pager.utilities.ts:7]
     ↳ Words the range the pages showing cover: "1 to 48 of 182,397", or "0 of 0" for none.
    └─> format(count: number): string [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-pager/gallery-pager.utilities.ts:29]
       ↳ Words a count with its thousands set apart.
```

**23. `onSelect`** — depth ≥ 3 · orphan-root

```text
🚀 onSelect(): void [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-sort/gallery-sort.tsx:156]
  └─> handleToggle(key: string): void [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-sort/gallery-sort.tsx:71]
    └─> some(…)({ field }: SortEntry): boolean [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-sort/gallery-sort.tsx:72]
```

**24. `MeanderCard`** — depth ≥ 3 · orphan-root

```text
🚀 MeanderCard(properties: Readonly<MeanderCardProperties>): ReactNode [projects/meanderaw/meanderaw-web/src/components/meander/meander-card/meander-card.tsx:38]
   ↳ Renders one meander: its drawing on top, then its Code and the characteristics it holds as pills.
  └─> useEffect(…)(): () => void [projects/meanderaw/meanderaw-web/src/components/meander/meander-card/meander-card.tsx:66]
    └─> setTimeout(…)(): void [projects/meanderaw/meanderaw-web/src/components/meander/meander-card/meander-card.tsx:70]
```

**25. `GalleryControls`** — depth 3 · orphan-root

```text
🚀 GalleryControls(…): ReactNode [projects/meanderaw/meanderaw-web/src/routes/index.tsx:215]
   ↳ Renders the toolbar's controls, which flow inline: View, Group, Sort, the filter strip, and the pager.
  └─> useMemo(…)(): FilterField[] [projects/meanderaw/meanderaw-web/src/routes/index.tsx:247]
    └─> createFilterFields(characteristics: readonly GalleryCharacteristic[]): FilterField[] [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-model.utilities.ts:46]
       ↳ Builds the picker's fields: the shape fields, then the catalog.
```

**26. `transform(…)`** — depth 2 · orphan-root

```text
🚀 transform(…)(levels: unknown[]): string[] [projects/meanderaw/meanderaw-web/src/hooks/use-gallery-search/use-gallery-search.constants.ts:91]
  └─> filter(…)(level: unknown): level is string [projects/meanderaw/meanderaw-web/src/hooks/use-gallery-search/use-gallery-search.constants.ts:94]
```

**27. `FilterChipRow`** — depth 2 · orphan-root

```text
🚀 FilterChipRow(): ReactNode [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-chip-row/filter-chip-row.tsx:15]
   ↳ Draws a chip for each rule of the tree, nested ones too, as children of the surrounding button group.
  └─> map(…)(rule: FilterRule<GalleryFilterValue>, index: number): React.JSX.Element [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-chip-row/filter-chip-row.tsx:32]
```

**28. `validateRepeats`** — depth 2 · orphan-root

```text
🚀 validateRepeats(context: FilterValidateContext<GalleryFilterValue>): string | undefined [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-fields.utilities.ts:102]
   ↳ Refuses a repeats value that is no whole number from the least to the most.
  └─> every(…)(value: unknown): boolean [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-fields.utilities.ts:106]
```

**29. `validateWholeNumbers`** — depth 2 · orphan-root

```text
🚀 validateWholeNumbers(context: FilterValidateContext<GalleryFilterValue>): string | undefined [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-fields.utilities.ts:121]
   ↳ Refuses a fraction for a field that counts whole things.
  └─> every(…)(value: unknown): boolean [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-fields.utilities.ts:125]
```

**30. `GallerySegment`** — depth 2 · orphan-root

```text
🚀 GallerySegment(properties: Readonly<GallerySegmentProperties>): ReactNode [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-cascader/components/gallery-segment/gallery-segment.tsx:35]
   ↳ Renders a label button and an ellipsis menu beside it, for the button group it sits in.
  └─> map(…)(…): React.JSX.Element [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-cascader/components/gallery-segment/gallery-segment.tsx:81]
```

**31. `onSelect`** — depth ≥ 2 · orphan-root

```text
🚀 onSelect(): void [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-group-by/gallery-group-by.tsx:114]
  └─> moveItem<Item>(items: readonly Item[], index: number, step: -1 | 1): Item[] [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-cascader/components/gallery-segment/gallery-segment.utilities.ts:8]
     ↳ Moves the item at an index one step, or leaves the list as it is at an end.
```

**32. `onSelect`** — depth ≥ 2 · orphan-root

```text
🚀 onSelect(): void [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-group-by/gallery-group-by.tsx:122]
  └─> moveItem<Item>(items: readonly Item[], index: number, step: -1 | 1): Item[] [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-cascader/components/gallery-segment/gallery-segment.utilities.ts:8]
     ↳ Moves the item at an index one step, or leaves the list as it is at an end.
```

**33. `PageList`** — depth 2 · orphan-root

```text
🚀 PageList(properties: Readonly<PageListProperties>): ReactNode [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-pager/components/page-list/page-list.tsx:34]
   ↳ Renders the menu's list of every page, mounting only those in view, a check on each showing.
  └─> startOffset(first: number): number [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-pager/components/page-list/page-list.utilities.ts:10]
     ↳ Where the list starts: a little above the first page showing, in pixels.
```

**34. `PageSizes`** — depth 2 · orphan-root

```text
🚀 PageSizes(properties: Readonly<PageSizesProperties>): ReactNode [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-pager/components/page-sizes/page-sizes.tsx:27]
   ↳ Renders the menu's sizes to show per page, a check on the one showing.
  └─> map(…)(option: number): React.JSX.Element [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-pager/components/page-sizes/page-sizes.tsx:52]
```

**35. `onSelect`** — depth ≥ 2 · orphan-root

```text
🚀 onSelect(): void [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-sort/gallery-sort.tsx:133]
  └─> moveItem<Item>(items: readonly Item[], index: number, step: -1 | 1): Item[] [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-cascader/components/gallery-segment/gallery-segment.utilities.ts:8]
     ↳ Moves the item at an index one step, or leaves the list as it is at an end.
```

**36. `onSelect`** — depth ≥ 2 · orphan-root

```text
🚀 onSelect(): void [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-sort/gallery-sort.tsx:141]
  └─> moveItem<Item>(items: readonly Item[], index: number, step: -1 | 1): Item[] [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-cascader/components/gallery-segment/gallery-segment.utilities.ts:8]
     ↳ Moves the item at an index one step, or leaves the list as it is at an end.
```

**37. `handleCopy`** — depth ≥ 2 · orphan-root

```text
🚀 handleCopy(): void [projects/meanderaw/meanderaw-web/src/components/meander/meander-card/meander-card.tsx:53]
  └─> catch(…)(): void [projects/meanderaw/meanderaw-web/src/components/meander/meander-card/meander-card.tsx:59]
```

**38. `GroupedItem`** — depth 2 · orphan-root

```text
🚀 GroupedItem(properties: Readonly<GroupedItemProperties>): ReactNode [projects/meanderaw/meanderaw-web/src/components/gallery/grouped-item/grouped-item.tsx:30]
   ↳ Renders one row of the grouped list: a header, or cards.
  └─> map(…)(…): React.JSX.Element [projects/meanderaw/meanderaw-web/src/components/gallery/grouped-item/grouped-item.tsx:75]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `fromFilterQuery` | 8 | `findRequired`, `toLinkRule`, `toLinkNodes`, `filter(…)`, `toFieldMap`, `isWithinLimits`, `readRepeats`, `sanitizeRows` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-query.utilities.ts:94` |
| `loader` | 8 | `findCharacteristics`, `resolveSorts`, `sanitizeFilter`, `createFilterFields`, `sanitizeRows`, `resolveGrouping`, `createGroupFields`, `findGallery` | `projects/meanderaw/meanderaw-web/src/routes/index.tsx:87` |
| `IndexPage` | 8 | `useGallerySearch`, `useMemo(…)`, `useMeanders`, `useMemo(…)`, `useMemo(…)`, `resolveGrouping`, `useEffect(…)`, `useEffect(…)` | `projects/meanderaw/meanderaw-web/src/routes/index.tsx:312` |

<details>
<summary>136 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `isQueryAllowed` | 6 | `toLinkNodes`, `filter(…)`, `toFieldMap`, `countOf`, `some(…)`, `isWithinLimits` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-query.utilities.ts:126` |
| `findGallery` | 6 | `toFilterInput`, `findMeanderGroups`, `map(…)`, `findMeanders`, `toSortInput`, `toSequenceSorts` | `projects/meanderaw/meanderaw-web/src/components/gallery/meander-gallery/meanders-api.utilities.ts:52` |
| `ensureRequiredRules` | 5 | `toRequiredNodes`, `find(…)`, `find(…)`, `filter(…)`, `filter(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-query.utilities.ts:65` |
| `GalleryView` | 5 | `createViewPresets`, `map(…)`, `filter(…)`, `createViewNodes`, `describeView` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-view/gallery-view.tsx:44` |
| `GroupedGallery` | 5 | `useElementBox`, `getColumnCount`, `useMemo(…)`, `useMemo(…)`, `map(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/grouped-gallery/grouped-gallery.tsx:53` |
| `keepUsableNodes` | 4 | `find(…)`, `typeOfValue`, `hasSoundNumbers`, `normalizeRule` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-model.utilities.ts:133` |
| `createFieldNodes` | 4 | `createTrails`, `nestBranches(…)`, `nestBranches`, `map(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-cascader/gallery-cascader.utilities.ts:21` |
| `toFilterQuery` | 4 | `createTrails`, `toFieldPath`, `toRequiredNodes`, `toQueryNodes` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-query.utilities.ts:158` |
| `toLinkRule` | 4 | `findOperator`, `readNumbers`, `readOther`, `normalizeRule` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-query.utilities.ts:328` |
| `useFilterQuery` | 4 | `useState(…)`, `isSameFilterLink`, `fromFilterQuery`, `toFilterQuery` | `projects/meanderaw/meanderaw-web/src/hooks/use-filter-query/use-filter-query.ts:22` |
| `createFilterQueryFields` | 4 | `createTrails`, `nestBranches(…)`, `nestBranches`, `map(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-fields.utilities.ts:39` |
| `GalleryFilters` | 4 | `useFilterQuery`, `useMemo(…)`, `countActiveRules`, `renderFiltersButton` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/gallery-filters.tsx:44` |
| `GallerySort` | 4 | `useMemo(…)`, `useMemo(…)`, `map(…)`, `map(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-sort/gallery-sort.tsx:53` |
| `MeanderCharacteristics` | 4 | `splitPills`, `listCharacteristics`, `map(…)`, `map(…)` | `projects/meanderaw/meanderaw-web/src/components/meander/meander-characteristics/meander-characteristics.tsx:36` |
| `MeanderCard` | 4 | `readDrawingSize`, `formatCode`, `useEffect(…)`, `toSvgDataUri` | `projects/meanderaw/meanderaw-web/src/components/meander/meander-card/meander-card.tsx:38` |
| `buildGroupedItems` | 4 | `readSteps`, `findIndex(…)`, `toCards`, `toHeaders` | `projects/meanderaw/meanderaw-web/src/components/gallery/grouped-gallery/grouped-gallery.utilities.ts:18` |
| `show` | 4 | `fitsWindow`, `listMissing`, `finally(…)`, `readPage` | `projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:50` |
| `sanitizeRows` | 3 | `hasSoundValue`, `normalizeRule`, `toRowsRule` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-rows.utilities.ts:15` |
| `sanitizeFilter` | 3 | `pruneGroup`, `keepUsableNodes`, `isWithinLimits` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-model.utilities.ts:73` |
| `toFilterInput` | 3 | `toTreeInput`, `toRuleInput`, `toRowsRule` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-model.utilities.ts:93` |
| `toTreeInput` | 3 | `isFinished`, `toRuleInput`, `toGroupInput` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-model.utilities.ts:227` |
| `findRequired` | 3 | `filter(…)`, `find(…)`, `find(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-query.utilities.ts:201` |
| `handleQueryChange` | 3 | `ensureRequiredRules`, `fromFilterQuery`, `isSameFilterLink` | `projects/meanderaw/meanderaw-web/src/hooks/use-filter-query/use-filter-query.ts:41` |
| `resolveSorts` | 3 | `some(…)`, `some(…)`, `some(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-sort/gallery-sort.utilities.ts:41` |
| `MeanderGallery` | 3 | `useElementBox`, `getColumnCount`, `map(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/meander-gallery/meander-gallery.tsx:40` |
| `findMeanderGroups` | 3 | `queryApi`, `parseGroups`, `map(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/meander-gallery/meanders-api.utilities.ts:89` |
| `readPage` | 3 | `catch(…)`, `then(…)`, `findMeanders` | `projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.utilities.ts:46` |
| `useMemo(…)` | 3 | `toFilterInput`, `toSortInput`, `toSequenceSorts` | `projects/meanderaw/meanderaw-web/src/routes/index.tsx:337` |
| `isWithinLimits` | 2 | `measureDepth`, `countEntries` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-limits.utilities.ts:29` |
| `readSorts` | 2 | `readEntry`, `some(…)` | `projects/meanderaw/meanderaw-web/src/hooks/use-gallery-search/use-gallery-search.utilities.ts:11` |
| `nestBranches` | 2 | `toSorted(…)`, `nestFrom` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-cascader/gallery-cascader.utilities.ts:101` |
| `countActiveRules` | 2 | `fromFilterQuery`, `countRules` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-query.utilities.ts:52` |
| `GalleryGroupBy` | 2 | `useMemo(…)`, `map(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-group-by/gallery-group-by.tsx:46` |
| `createGroupFields` | 2 | `map(…)`, `map(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-group-by/gallery-group-by.utilities.ts:16` |
| `toSequenceSorts` | 2 | `map(…)`, `filter(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-group-by/gallery-group-by.utilities.ts:62` |
| `PageList` | 2 | `startOffset`, `map(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-pager/components/page-list/page-list.tsx:34` |
| `createSortFields` | 2 | `map(…)`, `map(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-sort/gallery-sort.utilities.ts:16` |
| `handleToggle` | 2 | `some(…)`, `filter(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-sort/gallery-sort.tsx:71` |
| `createViewPresets` | 2 | `map(…)`, `filter(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-view/gallery-view.utilities.ts:33` |
| `Masonry` | 2 | `dealColumns`, `map(…)` | `projects/meanderaw/meanderaw-web/src/components/layout/masonry/masonry.tsx:24` |
| `map(…)` | 2 | `map(…)`, `map(…)` | `projects/meanderaw/meanderaw-web/src/components/layout/masonry/masonry.tsx:45` |
| `listCharacteristics` | 2 | `toSorted(…)`, `map(…)` | `projects/meanderaw/meanderaw-web/src/components/meander/meander-characteristics/meander-characteristics.utilities.ts:16` |
| `handleCopy` | 2 | `catch(…)`, `then(…)` | `projects/meanderaw/meanderaw-web/src/components/meander/meander-card/meander-card.tsx:53` |
| `indexGroups` | 2 | `map(…)`, `map(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/grouped-gallery/grouped-gallery.utilities.ts:64` |
| `readSteps` | 2 | `find(…)`, `readHeld` | `projects/meanderaw/meanderaw-web/src/components/gallery/grouped-gallery/grouped-gallery.utilities.ts:124` |
| `useEndReached` | 2 | `useEffect(…)`, `useEffect(…)` | `projects/meanderaw/meanderaw-web/src/hooks/use-end-reached/use-end-reached.ts:13` |
| `useMeanders` | 2 | `resolvePaging`, `useEffect(…)` | `projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:24` |
| `GalleryBody` | 2 | `listActiveKeys`, `useEndReached` | `projects/meanderaw/meanderaw-web/src/routes/index.tsx:133` |
| `GalleryControls` | 2 | `useGallerySearch`, `useMemo(…)` | `projects/meanderaw/meanderaw-web/src/routes/index.tsx:215` |
| `hasSoundValue` | 1 | `every(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-rows.utilities.ts:41` |
| `countRules` | 1 | `isFinished` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-model.utilities.ts:29` |
| `hasSoundNumbers` | 1 | `every(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-model.utilities.ts:110` |
| `toRuleInput` | 1 | `toSorted(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-model.utilities.ts:205` |
| `toSortInput` | 1 | `map(…)` | `projects/meanderaw/meanderaw-web/src/hooks/use-gallery-search/use-gallery-search.utilities.ts:47` |
| `transform(…)` | 1 | `filter(…)` | `projects/meanderaw/meanderaw-web/src/hooks/use-gallery-search/use-gallery-search.constants.ts:91` |
| `transform(…)` | 1 | `readSorts` | `projects/meanderaw/meanderaw-web/src/hooks/use-gallery-search/use-gallery-search.constants.ts:121` |
| `createTrails` | 1 | `locateSubCategory` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-cascader/gallery-cascader.utilities.ts:48` |
| `toSorted(…)` | 1 | `rankTrail` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-cascader/gallery-cascader.utilities.ts:105` |
| `toFieldPath` | 1 | `map(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-cascader/gallery-cascader.utilities.ts:115` |
| `nestFrom` | 1 | `humanizeCategory` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-cascader/gallery-cascader.utilities.ts:122` |
| `find(…)` | 1 | `isRequiredNode` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-query.utilities.ts:73` |
| `find(…)` | 1 | `isRequiredNode` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-query.utilities.ts:77` |
| `filter(…)` | 1 | `isRequiredNode` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-query.utilities.ts:86` |
| `filter(…)` | 1 | `isRequiredNode` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-query.utilities.ts:106` |
| `countOf` | 1 | `filter(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-query.utilities.ts:130` |
| `filter(…)` | 1 | `isRequiredNode` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-query.utilities.ts:132` |
| `filter(…)` | 1 | `isRequiredNode` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-query.utilities.ts:135` |
| `some(…)` | 1 | `hasNegation` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-query.utilities.ts:142` |
| `filter(…)` | 1 | `isRequiredNode` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-query.utilities.ts:204` |
| `hasNegation` | 1 | `some(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-query.utilities.ts:219` |
| `some(…)` | 1 | `hasNegation` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-query.utilities.ts:222` |
| `toLinkNodes` | 1 | `toLinkRule` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-query.utilities.ts:297` |
| `useState(…)` | 1 | `toFilterQuery` | `projects/meanderaw/meanderaw-web/src/hooks/use-filter-query/use-filter-query.ts:28` |
| `FilterChipRow` | 1 | `map(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-chip-row/filter-chip-row.tsx:15` |
| `map(…)` | 1 | `toQueryField` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-fields.utilities.ts:46` |
| `toQueryField` | 1 | `operatorsOf` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-fields.utilities.ts:76` |
| `validateRepeats` | 1 | `every(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-fields.utilities.ts:102` |
| `validateWholeNumbers` | 1 | `every(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-query/filter-fields.utilities.ts:121` |
| `useMemo(…)` | 1 | `createFilterQueryFields` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/gallery-filters.tsx:55` |
| `handleBeforeChange` | 1 | `isQueryAllowed` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/gallery-filters.tsx:61` |
| `GallerySegment` | 1 | `map(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-cascader/components/gallery-segment/gallery-segment.tsx:35` |
| `useMemo(…)` | 1 | `createFieldNodes` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-group-by/gallery-group-by.tsx:52` |
| `labelOf` | 1 | `find(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-group-by/gallery-group-by.tsx:56` |
| `handleToggle` | 1 | `filter(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-group-by/gallery-group-by.tsx:61` |
| `map(…)` | 1 | `labelOf` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-group-by/gallery-group-by.tsx:106` |
| `onSelect` | 1 | `moveItem` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-group-by/gallery-group-by.tsx:114` |
| `onSelect` | 1 | `moveItem` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-group-by/gallery-group-by.tsx:122` |
| `onSelect` | 1 | `handleToggle` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-group-by/gallery-group-by.tsx:130` |
| `resolveGrouping` | 1 | `some(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-group-by/gallery-group-by.utilities.ts:43` |
| `PageSizes` | 1 | `map(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-pager/components/page-sizes/page-sizes.tsx:27` |
| `describeRange` | 1 | `format` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-pager/gallery-pager.utilities.ts:7` |
| `GalleryPager` | 1 | `describeRange` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-pager/gallery-pager.tsx:47` |
| `reverseSort` | 1 | `map(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-sort/gallery-sort.utilities.ts:63` |
| `useMemo(…)` | 1 | `createSortFields` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-sort/gallery-sort.tsx:60` |
| `useMemo(…)` | 1 | `createFieldNodes` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-sort/gallery-sort.tsx:63` |
| `labelOf` | 1 | `find(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-sort/gallery-sort.tsx:66` |
| `handleReverse` | 1 | `reverseSort` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-sort/gallery-sort.tsx:84` |
| `map(…)` | 1 | `labelOf` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-sort/gallery-sort.tsx:125` |
| `onSelect` | 1 | `moveItem` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-sort/gallery-sort.tsx:133` |
| `onSelect` | 1 | `moveItem` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-sort/gallery-sort.tsx:141` |
| `onSelect` | 1 | `handleReverse` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-sort/gallery-sort.tsx:148` |
| `onSelect` | 1 | `handleToggle` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-sort/gallery-sort.tsx:156` |
| `createViewNodes` | 1 | `map(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-view/gallery-view.utilities.ts:19` |
| `filter(…)` | 1 | `every(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-view/gallery-view.utilities.ts:38` |
| `describeView` | 1 | `find(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-view/gallery-view.utilities.ts:46` |
| `find(…)` | 1 | `isPresetActive` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-view/gallery-view.utilities.ts:51` |
| `isPresetActive` | 1 | `every(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-view/gallery-view.utilities.ts:59` |
| `filter(…)` | 1 | `isPresetActive` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-view/gallery-view.tsx:97` |
| `useElementBox` | 1 | `useEffect(…)` | `projects/meanderaw/meanderaw-web/src/hooks/use-element-box/use-element-box.ts:11` |
| `useEffect(…)` | 1 | `anonymous` | `projects/meanderaw/meanderaw-web/src/hooks/use-element-box/use-element-box.ts:21` |
| `dealColumns` | 1 | `from(…)` | `projects/meanderaw/meanderaw-web/src/components/layout/masonry/masonry.utilities.ts:12` |
| `map(…)` | 1 | `keyOf` | `projects/meanderaw/meanderaw-web/src/components/layout/masonry/masonry.tsx:47` |
| `map(…)` | 1 | `keyOf` | `projects/meanderaw/meanderaw-web/src/components/layout/masonry/masonry.tsx:51` |
| `map(…)` | 1 | `find(…)` | `projects/meanderaw/meanderaw-web/src/components/meander/meander-characteristics/meander-characteristics.utilities.ts:22` |
| `splitPills` | 1 | `filter(…)` | `projects/meanderaw/meanderaw-web/src/components/meander/meander-characteristics/meander-characteristics.utilities.ts:44` |
| `useEffect(…)` | 1 | `setTimeout(…)` | `projects/meanderaw/meanderaw-web/src/components/meander/meander-card/meander-card.tsx:66` |
| `GroupedItem` | 1 | `map(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/grouped-item/grouped-item.tsx:30` |
| `readHeld` | 1 | `find(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/grouped-gallery/grouped-gallery.utilities.ts:108` |
| `toHeaders` | 1 | `map(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/grouped-gallery/grouped-gallery.utilities.ts:161` |
| `map(…)` | 1 | `describeKey` | `projects/meanderaw/meanderaw-web/src/components/gallery/grouped-gallery/grouped-gallery.utilities.ts:170` |
| `useMemo(…)` | 1 | `indexGroups` | `projects/meanderaw/meanderaw-web/src/components/gallery/grouped-gallery/grouped-gallery.tsx:75` |
| `useMemo(…)` | 1 | `buildGroupedItems` | `projects/meanderaw/meanderaw-web/src/components/gallery/grouped-gallery/grouped-gallery.tsx:77` |
| `findCharacteristics` | 1 | `queryApi` | `projects/meanderaw/meanderaw-web/src/components/gallery/meander-gallery/meanders-api.utilities.ts:42` |
| `findMeanders` | 1 | `queryApi` | `projects/meanderaw/meanderaw-web/src/components/gallery/meander-gallery/meanders-api.utilities.ts:104` |
| `useEffect(…)` | 1 | `anonymous` | `projects/meanderaw/meanderaw-web/src/hooks/use-end-reached/use-end-reached.ts:30` |
| `anonymous` | 1 | `some(…)` | `projects/meanderaw/meanderaw-web/src/hooks/use-end-reached/use-end-reached.ts:32` |
| `then(…)` | 1 | `setState(…)` | `projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.utilities.ts:66` |
| `catch(…)` | 1 | `setState(…)` | `projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.utilities.ts:74` |
| `select` | 1 | `show` | `projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:78` |
| `append` | 1 | `show` | `projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:90` |
| `next` | 1 | `select` | `projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:97` |
| `previous` | 1 | `select` | `projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:101` |
| `retry` | 1 | `show` | `projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:105` |
| `loaderDeps` | 1 | `sanitizeRows` | `projects/meanderaw/meanderaw-web/src/routes/index.tsx:75` |
| `useMemo(…)` | 1 | `createFilterFields` | `projects/meanderaw/meanderaw-web/src/routes/index.tsx:247` |
| `useMemo(…)` | 1 | `createGroupFields` | `projects/meanderaw/meanderaw-web/src/routes/index.tsx:347` |

</details>
<!-- callidescope:end -->
