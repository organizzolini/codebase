<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/meanderaw/meanderaw-web`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 352 |
| Files | 136 |
| Calls traced | 284 |
| Call stacks | 58 |
| Deepest stack | 6 |
| Stacks through recursion | 1 |
| Unfollowable calls | 100 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 6 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `IndexPage`** — depth ≥ 6 · declared

```text
🚀 IndexPage(): ReactNode [projects/meanderaw/meanderaw-web/src/routes/index.tsx:314]
   ↳ Renders the landing page's heading.
  └─> useMemo(…)(…): { filter: MeanderFilterGroupInput; repeats: number; size: number; sort: MeanderSortInput[]; } [projects/meanderaw/meanderaw-web/src/routes/index.tsx:339]
    └─> toFilterInput(group: FilterGroup | undefined, rows: RowsFilter): MeanderFilterGroupInput [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-model.utilities.ts:81]
       ↳ Words the rows rule and the tree as the API's filter argument: the rows rule ANDed with the tree, whatever the tree's…
      └─> toTreeInput(group: FilterGroup | undefined): MeanderFilterGroupInput | undefined [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-model.utilities.ts:210]
         ↳ Words a tree as the API's group input, or none when it holds no rule.
        └─> toRuleInput(rule: FilterRule): MeanderFilterRuleInput [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-model.utilities.ts:188]
           ↳ Words a rule's value as the API's input holds it.
          └─> toSorted(…)(a: number, b: number): number [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-model.utilities.ts:203]
```

**2. `GalleryFilters`** — depth ≥ 6 · orphan-root

```text
🚀 GalleryFilters(properties: Readonly<GalleryFiltersProperties>): ReactNode [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/gallery-filters.tsx:42]
   ↳ Renders one button group: the Filter button, whose popover picks an attribute, and a chip for each rule, edited in its…
  └─> useFilterQuery(…): UseFilterQueryResult [projects/meanderaw/meanderaw-web/src/hooks/use-filter-query/use-filter-query.ts:20]
     ↳ Holds the Filters tree the link stands for, and writes the link once an edit changes it.
    └─> useFilterChecks(): UseFilterChecksResult [projects/meanderaw/meanderaw-web/src/hooks/filters/use-filter-checks/use-filter-checks.ts:24]
       ↳ Checks a query or a link.
      └─> useLinkNodes(): UseLinkNodesResult [projects/meanderaw/meanderaw-web/src/hooks/filters/use-link-nodes/use-link-nodes.ts:17]
         ↳ Reads the finished rules and groups a link holds.
        └─> useLinkRule(): UseLinkRuleResult [projects/meanderaw/meanderaw-web/src/hooks/filters/use-link-nodes/hooks/use-link-rule/use-link-rule.ts:21]
           ↳ Reads one rule as the link holds it.
          └─> useMemo(…)(…): { toLinkRule: (node: GalleryFilterRule, fields: ReadonlyMap<string, FilterField>) => FilterRule | undefined; } [projects/meanderaw/meanderaw-web/src/hooks/filters/use-link-nodes/hooks/use-link-rule/use-link-rule.ts:27]
```

**3. `loader`** — depth 6 · orphan-root

```text
🚀 loader(…): Promise<{ characteristics: { category: string; description: string; isPattern: boolean; key: string; meanderCount: number; name: string; valueType: string; valueCounts: Array<{ meanderCount: number; value: number; }>; }[]; ... 7 more ...; sorts: SortEntry[]; }> [projects/meanderaw/meanderaw-web/src/routes/index.tsx:87]
  └─> findGallery(…): Promise<{ groups: GalleryGroup[] | undefined; page: MeandersPage; }> [projects/meanderaw/meanderaw-web/src/components/gallery/meander-gallery/meanders-api.utilities.ts:52]
     ↳ Reads the groups of a grouped gallery, when it is grouped, with its first page of meanders, ordered by the levels, then…
    └─> toFilterInput(group: FilterGroup | undefined, rows: RowsFilter): MeanderFilterGroupInput [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-model.utilities.ts:81]
       ↳ Words the rows rule and the tree as the API's filter argument: the rows rule ANDed with the tree, whatever the tree's…
      └─> toTreeInput(group: FilterGroup | undefined): MeanderFilterGroupInput | undefined [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-model.utilities.ts:210]
         ↳ Words a tree as the API's group input, or none when it holds no rule.
        └─> toRuleInput(rule: FilterRule): MeanderFilterRuleInput [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-model.utilities.ts:188]
           ↳ Words a rule's value as the API's input holds it.
          └─> toSorted(…)(a: number, b: number): number [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-model.utilities.ts:203]
```

<details>
<summary>55 more call stacks</summary>

**4. `countActiveRules`** — depth ≥ 5 · orphan-root

```text
🚀 countActiveRules(query: GalleryFilterQuery, fields: readonly FilterField[]): number [projects/meanderaw/meanderaw-web/src/hooks/filters/use-filter-reading/use-filter-reading.ts:90]
   ↳ Counts the link's finished rules, excluding rows and repeats.
  └─> fromFilterQuery(query: GalleryFilterQuery, fields: readonly FilterField[]): FilterLink [projects/meanderaw/meanderaw-web/src/hooks/filters/use-filter-reading/use-filter-reading.ts:58]
     ↳ Reads the Filters tree as the link holds it, defaulting unfinished rules.
    └─> sanitizeRows(rows: RowsFilter | undefined): RowsFilter [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-rows.utilities.ts:15]
       ↳ Keeps a linked rows rule that is a whole-number comparison, ranges low first; else the default.
      └─> hasSoundValue({ operator, value }: RowsFilter): boolean [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-rows.utilities.ts:41]
         ↳ Whether the value suits the operator: whole numbers, a pair for a range.
        └─> every(…)(number: number): boolean [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-rows.utilities.ts:45]
```

**5. `GalleryBody`** — depth ≥ 5 · orphan-root

```text
🚀 GalleryBody(…): ReactNode [projects/meanderaw/meanderaw-web/src/routes/index.tsx:133]
   ↳ Renders the meanders of the pages showing, in groups when grouped, and asks for the next page at the end.
  └─> useEndReached(onReach: () => void, isEnabled: boolean): UseEndReachedResult [projects/meanderaw/meanderaw-web/src/hooks/use-end-reached/use-end-reached.ts:13]
     ↳ Calls back when the element handed to it comes into view, while enabled; enabling it again asks again.
    └─> useEffect(…)(): () => void [projects/meanderaw/meanderaw-web/src/hooks/use-end-reached/use-end-reached.ts:30]
      └─> anonymous(entries: IntersectionObserverEntry[]): void [projects/meanderaw/meanderaw-web/src/hooks/use-end-reached/use-end-reached.ts:32]
        └─> some(…)({ isIntersecting }: IntersectionObserverEntry): boolean [projects/meanderaw/meanderaw-web/src/hooks/use-end-reached/use-end-reached.ts:33]
```

**6. `isQueryAllowed`** — depth ≥ 4 · orphan-root

```text
🚀 isQueryAllowed(query: GalleryFilterQuery, fields: readonly FilterField[]): boolean [projects/meanderaw/meanderaw-web/src/hooks/filters/use-filter-checks/use-filter-checks.ts:51]
   ↳ Whether an edit may land within the API's nesting and size limits.
  └─> some(…)(node: FilterNode<GalleryFilterValue>): boolean [projects/meanderaw/meanderaw-web/src/hooks/filters/use-filter-checks/use-filter-checks.ts:67]
    └─> hasNegation(node: GalleryFilterNode): boolean (cycle) [projects/meanderaw/meanderaw-web/src/hooks/filters/use-filter-checks/use-filter-checks.ts:43]
       ↳ Whether a node or descendant is negated, which the link cannot hold.
      └─> some(…)(child: FilterNode<GalleryFilterValue>): boolean (cycle) [projects/meanderaw/meanderaw-web/src/hooks/filters/use-filter-checks/use-filter-checks.ts:46]
```

**7. `createFilterQueryFields`** — depth ≥ 4 · orphan-root

```text
🚀 createFilterQueryFields(fields: readonly FilterField[]): GalleryFilterField[] [projects/meanderaw/meanderaw-web/src/hooks/filters/use-filter-query-fields/use-filter-query-fields.ts:120]
   ↳ Builds Filters fields: category branches, shape first, rows and repeats leading.
  └─> map(…)(field: FilterField): { leaf: GalleryFilterField; trail: string[]; } [projects/meanderaw/meanderaw-web/src/hooks/filters/use-filter-query-fields/use-filter-query-fields.ts:127]
    └─> toQueryField(field: FilterField): GalleryFilterField [projects/meanderaw/meanderaw-web/src/hooks/filters/use-filter-query-fields/use-filter-query-fields.ts:95]
       ↳ The Filters leaf drawn for a field; rows and repeats are fixed.
      └─> operatorsOf(field: FilterField): FilterOperator[] [projects/meanderaw/meanderaw-web/src/hooks/filters/use-filter-query-fields/use-filter-query-fields.ts:51]
         ↳ The operators a field takes: repeats only equals; others by kind.
```

**8. `GalleryGroupBy`** — depth ≥ 4 · orphan-root

```text
🚀 GalleryGroupBy(properties: Readonly<GalleryGroupByProperties>): ReactNode [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-group-by/gallery-group-by.tsx:46]
   ↳ Renders the Group button, whose cascader ticks fields into levels, and a button beside it for each level.
  └─> useFieldNodes(): UseFieldNodesResult [projects/meanderaw/meanderaw-web/src/hooks/cascader/use-field-nodes/use-field-nodes.ts:16]
     ↳ Builds the cascader's tree of fields.
    └─> useCategoryTrails(): UseCategoryTrailsResult [projects/meanderaw/meanderaw-web/src/hooks/cascader/use-category-trails/use-category-trails.ts:19]
       ↳ Maps fields to their cascader trails.
      └─> useMemo(…)(…): { createTrails: (fields: readonly Pick<PickerField, "category" | "key" | "label">[]) => Map<string, string[]>; locateSubCategory: (name: string) => string[]; toFieldPath: (trail: readonly string[], key: string) => string[]; } [projects/meanderaw/meanderaw-web/src/hooks/cascader/use-category-trails/use-category-trails.ts:25]
```

**9. `GallerySort`** — depth ≥ 4 · orphan-root

```text
🚀 GallerySort(properties: Readonly<GallerySortProperties>): ReactNode [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-sort/gallery-sort.tsx:53]
   ↳ Renders the Sort button, whose cascader ticks fields into sorts, and a segment with a menu for each.
  └─> useFieldNodes(): UseFieldNodesResult [projects/meanderaw/meanderaw-web/src/hooks/cascader/use-field-nodes/use-field-nodes.ts:16]
     ↳ Builds the cascader's tree of fields.
    └─> useCategoryTrails(): UseCategoryTrailsResult [projects/meanderaw/meanderaw-web/src/hooks/cascader/use-category-trails/use-category-trails.ts:19]
       ↳ Maps fields to their cascader trails.
      └─> useMemo(…)(…): { createTrails: (fields: readonly Pick<PickerField, "category" | "key" | "label">[]) => Map<string, string[]>; locateSubCategory: (name: string) => string[]; toFieldPath: (trail: readonly string[], key: string) => string[]; } [projects/meanderaw/meanderaw-web/src/hooks/cascader/use-category-trails/use-category-trails.ts:25]
```

**10. `describeView`** — depth 4 · orphan-root

```text
🚀 describeView(presets: readonly ViewPreset[], current: ViewState): string [projects/meanderaw/meanderaw-web/src/hooks/gallery/use-gallery-view/use-gallery-view.ts:42]
   ↳ What the View button says: the active preset's name, else Custom.
  └─> find(…)(preset: ViewPreset): boolean [projects/meanderaw/meanderaw-web/src/hooks/gallery/use-gallery-view/use-gallery-view.ts:47]
    └─> isPresetActive(preset: ViewPreset, current: ViewState): boolean [projects/meanderaw/meanderaw-web/src/hooks/gallery/use-gallery-view/use-gallery-view.ts:30]
       ↳ Whether every part of the state is as the preset has it.
      └─> every(…)(key: keyof ViewState): boolean [projects/meanderaw/meanderaw-web/src/hooks/gallery/use-gallery-view/use-gallery-view.ts:35]
```

**11. `GroupedGallery`** — depth ≥ 4 · orphan-root

```text
🚀 GroupedGallery(properties: Readonly<GroupedGalleryProperties>): ReactNode [projects/meanderaw/meanderaw-web/src/components/gallery/grouped-gallery/grouped-gallery.tsx:53]
   ↳ Renders the meanders of the pages showing under a header wherever a group begins, the cards of each group in a masonry.
  └─> useGroupedItems(): UseGroupedItemsResult [projects/meanderaw/meanderaw-web/src/hooks/gallery/use-grouped-items/use-grouped-items.ts:19]
     ↳ Lays meanders out as cards under group headers.
    └─> useGroupSteps(): UseGroupStepsResult [projects/meanderaw/meanderaw-web/src/hooks/gallery/use-group-steps/use-group-steps.ts:13]
       ↳ Reads the levels a meander falls under.
      └─> useMemo(…)(…): { describeKey: (field: GroupField | undefined, value: string) => string; readSteps: (meander: GalleryMeander, grouping: readonly string[], fields: readonly GroupField[]) => GroupStep[]; } [projects/meanderaw/meanderaw-web/src/hooks/gallery/use-group-steps/use-group-steps.ts:19]
```

**12. `MeanderGallery`** — depth ≥ 4 · orphan-root

```text
🚀 MeanderGallery(properties: Readonly<MeanderGalleryProperties>): ReactNode [projects/meanderaw/meanderaw-web/src/components/gallery/meander-gallery/meander-gallery.tsx:39]
   ↳ Renders the meanders of the pages showing as a masonry of cards.
  └─> useElementBox(): UseElementBoxResult [projects/meanderaw/meanderaw-web/src/hooks/use-element-box/use-element-box.ts:11]
     ↳ Measures an element as it appears and as it is resized: its width, and its distance from the top of the page.
    └─> useEffect(…)(): () => void [projects/meanderaw/meanderaw-web/src/hooks/use-element-box/use-element-box.ts:21]
      └─> anonymous(entries: ResizeObserverEntry[]): void [projects/meanderaw/meanderaw-web/src/hooks/use-element-box/use-element-box.ts:22]
```

**13. `next`** — depth ≥ 4 · orphan-root

```text
🚀 next(): void [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:100]
  └─> select(page: number): void [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:81]
    └─> show(target: PageWindow, shouldScroll: boolean): void [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:53]
      └─> finally(…)(): void [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:75]
```

**14. `previous`** — depth ≥ 4 · orphan-root

```text
🚀 previous(): void [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:104]
  └─> select(page: number): void [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:81]
    └─> show(target: PageWindow, shouldScroll: boolean): void [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:53]
      └─> finally(…)(): void [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:75]
```

**15. `loaderDeps`** — depth 4 · orphan-root

```text
🚀 loaderDeps(…): { filter: FilterGroup | undefined; group: string[] | undefined; repeats: number; rows: RowsFilter; size: number; sort: { direction: "asc" | "desc"; field: string; }[] | undefined; } [projects/meanderaw/meanderaw-web/src/routes/index.tsx:75]
  └─> sanitizeRows(rows: RowsFilter | undefined): RowsFilter [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-rows.utilities.ts:15]
     ↳ Keeps a linked rows rule that is a whole-number comparison, ranges low first; else the default.
    └─> hasSoundValue({ operator, value }: RowsFilter): boolean [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-rows.utilities.ts:41]
       ↳ Whether the value suits the operator: whole numbers, a pair for a range.
      └─> every(…)(number: number): boolean [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-rows.utilities.ts:45]
```

**16. `transform(…)`** — depth 3 · orphan-root

```text
🚀 transform(…)(…): { filter?: FilterGroup | undefined; group?: string[] | undefined; repeats?: number | undefined; rows?: { operator: "between" | "eq" | ... 6 more ... | "ne"; value: string | ... 2 more ... | [...]; } | undefined; size?: number | undefined; view?: "grid" | ... 1 more ... | undefined; } & { ...; } [projects/meanderaw/meanderaw-web/src/hooks/use-gallery-search/use-gallery-search.constants.ts:123]
  └─> readSorts(…): { direction: "asc" | "desc"; field: string; }[] [projects/meanderaw/meanderaw-web/src/hooks/use-gallery-search/use-gallery-search.utilities.ts:11]
     ↳ Reads a link's sorts: a list, each field once and capped; or a lone field with the link's direction.
    └─> readEntry(item: unknown): undefined | { direction: "asc" | "desc"; field: string; } [projects/meanderaw/meanderaw-web/src/hooks/use-gallery-search/use-gallery-search.utilities.ts:60]
       ↳ Reads one sort of a link: a field and a direction, ascending when it is no direction; nothing for anything else.
```

**17. `findRequired`** — depth 3 · orphan-root

```text
🚀 findRequired(…): [GalleryFilterRule | undefined, GalleryFilterRule | undefined] [projects/meanderaw/meanderaw-web/src/hooks/filters/use-required-rules/use-required-rules.ts:69]
   ↳ The rows and repeats rule nodes, if the tree holds them.
  └─> filter(…)(candidate: GalleryFilterNode): candidate is GalleryFilterRule [projects/meanderaw/meanderaw-web/src/hooks/filters/use-required-rules/use-required-rules.ts:72]
    └─> isRequiredNode(node: GalleryFilterNode): node is GalleryFilterRule [projects/meanderaw/meanderaw-web/src/hooks/filters/use-required-rules/use-required-rules.ts:57]
       ↳ Whether a node is a rule on rows or repeats.
```

**18. `ensureRequiredRules`** — depth 3 · orphan-root

```text
🚀 ensureRequiredRules(query: GalleryFilterQuery): GalleryFilterQuery [projects/meanderaw/meanderaw-web/src/hooks/filters/use-required-rules/use-required-rules.ts:84]
   ↳ Restores default rows and repeats, once each, atop a tree.
  └─> find(…)(node: FilterNode<GalleryFilterValue>): boolean [projects/meanderaw/meanderaw-web/src/hooks/filters/use-required-rules/use-required-rules.ts:92]
    └─> isRequiredNode(node: GalleryFilterNode): node is GalleryFilterRule [projects/meanderaw/meanderaw-web/src/hooks/filters/use-required-rules/use-required-rules.ts:57]
       ↳ Whether a node is a rule on rows or repeats.
```

**19. `nestBranches`** — depth ≥ 3 · orphan-root

```text
🚀 nestBranches(…): Node[] [projects/meanderaw/meanderaw-web/src/hooks/cascader/use-branch-nesting/use-branch-nesting.ts:78]
   ↳ Nests leaves into branches along their trails, leaves before branches.
  └─> toSorted(…)(…): number [projects/meanderaw/meanderaw-web/src/hooks/cascader/use-branch-nesting/use-branch-nesting.ts:82]
    └─> rankTrail(trail: readonly string[]): string [projects/meanderaw/meanderaw-web/src/hooks/cascader/use-branch-nesting/use-branch-nesting.ts:29]
       ↳ Orders a trail by category, shape first, then the rest.
```

**20. `onSelect`** — depth ≥ 3 · orphan-root

```text
🚀 onSelect(): void [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-group-by/gallery-group-by.tsx:137]
  └─> handleToggle(key: string): void [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-group-by/gallery-group-by.tsx:68]
    └─> filter(…)(level: string): boolean [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-group-by/gallery-group-by.tsx:70]
```

**21. `PageList`** — depth ≥ 3 · orphan-root

```text
🚀 PageList(properties: Readonly<PageListProperties>): ReactNode [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-pager/components/page-list/page-list.tsx:35]
   ↳ Renders the menu's list of every page, mounting only those in view, a check on each showing.
  └─> usePageOffset(): UsePageOffsetResult [projects/meanderaw/meanderaw-web/src/hooks/gallery/use-page-offset/use-page-offset.ts:15]
     ↳ Finds where the page list starts, in pixels.
    └─> useMemo(…)(): { startOffset: (first: number) => number; } [projects/meanderaw/meanderaw-web/src/hooks/gallery/use-page-offset/use-page-offset.ts:21]
```

**22. `GalleryPager`** — depth ≥ 3 · orphan-root

```text
🚀 GalleryPager(properties: Readonly<GalleryPagerProperties>): ReactNode [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-pager/gallery-pager.tsx:47]
   ↳ Renders the Page button, whose menu sets the size and goes to a page, joined to chevrons around the range.
  └─> usePagerRange(): UsePagerRangeResult [projects/meanderaw/meanderaw-web/src/hooks/gallery/use-pager-range/use-pager-range.ts:10]
     ↳ Words the range the pages showing cover.
    └─> useMemo(…)(…): { describeRange: (range: Readonly<{ first: number; last: number; size: number; total: number; }>) => string; } [projects/meanderaw/meanderaw-web/src/hooks/gallery/use-pager-range/use-pager-range.ts:16]
```

**23. `createViewPresets`** — depth 3 · orphan-root

```text
🚀 createViewPresets(characteristics: readonly GalleryCharacteristic[]): ViewPreset[] [projects/meanderaw/meanderaw-web/src/hooks/gallery/use-gallery-view/use-gallery-view.ts:54]
   ↳ Lists the presets the catalog can answer: those whose characteristics it holds.
  └─> filter(…)(preset: ViewPreset): boolean [projects/meanderaw/meanderaw-web/src/hooks/gallery/use-gallery-view/use-gallery-view.ts:59]
    └─> every(…)(key: string): boolean [projects/meanderaw/meanderaw-web/src/hooks/gallery/use-gallery-view/use-gallery-view.ts:60]
```

**24. `GalleryView`** — depth ≥ 3 · orphan-root

```text
🚀 GalleryView(properties: Readonly<GalleryViewProperties>): ReactNode [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-view/gallery-view.tsx:39]
   ↳ Renders the View strip, whose cascader lists named presets, and the Display strip beside it, which sets the layout.
  └─> useGalleryView(): UseGalleryViewResult [projects/meanderaw/meanderaw-web/src/hooks/gallery/use-gallery-view/use-gallery-view.ts:20]
     ↳ Builds the view nodes and presets, and words the current view.
    └─> useMemo(…)(…): { createViewNodes: (presets: readonly ViewPreset[]) => CascaderNode[]; createViewPresets: (characteristics: readonly GalleryCharacteristic[]) => ViewPreset[]; describeView: (presets: readonly ViewPreset[], current: ViewState) => string; isPresetActive: (preset: ViewPreset, current: ViewState) => boolean; } [projects/meanderaw/meanderaw-web/src/hooks/gallery/use-gallery-view/use-gallery-view.ts:26]
```

**25. `readSteps`** — depth 3 · orphan-root

```text
🚀 readSteps(…): GroupStep[] [projects/meanderaw/meanderaw-web/src/hooks/gallery/use-group-steps/use-group-steps.ts:52]
   ↳ A meander's group levels, outermost first, each with its header id.
  └─> readHeld(meander: GalleryMeander, field: string): number [projects/meanderaw/meanderaw-web/src/hooks/gallery/use-group-steps/use-group-steps.ts:36]
     ↳ What a meander holds for a level; a missing characteristic counts 0.
    └─> find(…)(…): boolean [projects/meanderaw/meanderaw-web/src/hooks/gallery/use-group-steps/use-group-steps.ts:46]
```

**26. `buildGroupedItems`** — depth ≥ 3 · orphan-root

```text
🚀 buildGroupedItems(…): GroupedItem[] [projects/meanderaw/meanderaw-web/src/hooks/gallery/use-grouped-items/use-grouped-items.ts:66]
   ↳ Lays meanders out as a flat list of cards and headers.
  └─> toHeaders(…): GroupedItem[] [projects/meanderaw/meanderaw-web/src/hooks/gallery/use-grouped-items/use-grouped-items.ts:41]
     ↳ Headers from the first changed level, marking groups continued from earlier pages.
    └─> map(…)(step: GroupStep, index: number): GroupedItem [projects/meanderaw/meanderaw-web/src/hooks/gallery/use-grouped-items/use-grouped-items.ts:50]
```

**27. `Masonry`** — depth ≥ 3 · orphan-root

```text
🚀 Masonry(properties: Readonly<MasonryProperties>): ReactNode [projects/meanderaw/meanderaw-web/src/components/layout/masonry/masonry.tsx:25]
   ↳ Renders cards in columns of their own, so none leaves a gap beside a taller one; dealt round-robin, they read left to…
  └─> useMasonry(): UseMasonryResult [projects/meanderaw/meanderaw-web/src/hooks/layout/use-masonry/use-masonry.ts:11]
     ↳ Deals cards into columns and reads a card's key.
    └─> useMemo(…)(…): { dealColumns: <T>(items: readonly T[], count: number) => T[][]; keyOf: (card: ReactNode) => string; } [projects/meanderaw/meanderaw-web/src/hooks/layout/use-masonry/use-masonry.ts:17]
```

**28. `listCharacteristics`** — depth 3 · orphan-root

```text
🚀 listCharacteristics(…): CharacteristicPill[] [projects/meanderaw/meanderaw-web/src/hooks/meander/use-meander-characteristics/use-meander-characteristics.ts:44]
   ↳ Lists a meander's characteristics, active first, with catalog descriptions.
  └─> map(…)(…): { description: string | undefined; isNumeric: boolean; key: string; name: string; value: number; } [projects/meanderaw/meanderaw-web/src/hooks/meander/use-meander-characteristics/use-meander-characteristics.ts:50]
    └─> find(…)(…): boolean [projects/meanderaw/meanderaw-web/src/hooks/meander/use-meander-characteristics/use-meander-characteristics.ts:51]
```

**29. `MeanderCharacteristics`** — depth ≥ 3 · orphan-root

```text
🚀 MeanderCharacteristics(properties: Readonly<MeanderCharacteristicsProperties>): ReactNode [projects/meanderaw/meanderaw-web/src/components/meander/meander-characteristics/meander-characteristics.tsx:33]
   ↳ Renders characteristics as pills, active ones first and always shown, at most four otherwise, the rest under a +N hover…
  └─> useMeanderCharacteristics(): UseMeanderCharacteristicsResult [projects/meanderaw/meanderaw-web/src/hooks/meander/use-meander-characteristics/use-meander-characteristics.ts:17]
     ↳ Lists a meander's characteristics and splits the pills.
    └─> useMemo(…)(…): { listCharacteristics: (held: GalleryMeander["characteristics"], catalog: readonly GalleryCharacteristic[], activeKeys?: readonly string[]) => CharacteristicPill[]; splitPills: (pills: readonly CharacteristicPill[], activeKeys: readonly string[]) => { hidden: CharacteristicPill[]; shown: CharacteristicPill[]; }; } [projects/meanderaw/meanderaw-web/src/hooks/meander/use-meander-characteristics/use-meander-characteristics.ts:23]
```

**30. `MeanderCard`** — depth ≥ 3 · orphan-root

```text
🚀 MeanderCard(properties: Readonly<MeanderCardProperties>): ReactNode [projects/meanderaw/meanderaw-web/src/components/meander/meander-card/meander-card.tsx:34]
   ↳ Renders one meander: its drawing on top, then its Code and the characteristics it holds as pills.
  └─> useMeanderCard(): UseMeanderCardResult [projects/meanderaw/meanderaw-web/src/hooks/meander/use-meander-card/use-meander-card.ts:13]
     ↳ Words a meander's code and wraps its drawing.
    └─> useMemo(…)(…): { formatCode: (code: string, repeats: number) => string; readDrawingSize: (svg: string) => DrawingSize; toSvgDataUri: (svg: string) => string; } [projects/meanderaw/meanderaw-web/src/hooks/meander/use-meander-card/use-meander-card.ts:19]
```

**31. `readPage`** — depth ≥ 3 · orphan-root

```text
🚀 readPage(…): Promise<void> [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/hooks/use-page-reader/use-page-reader.ts:29]
   ↳ Reads and keeps a page; failure keeps its error, steps back.
  └─> catch(…)(error: unknown): void [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/hooks/use-page-reader/use-page-reader.ts:58]
    └─> setState(…)(…): { failure: { error: unknown; range: PageWindow; }; range: PageWindow; first: MeandersPage; pages: Readonly<Record<number, MeandersPage>>; } [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/hooks/use-page-reader/use-page-reader.ts:60]
```

**32. `append`** — depth ≥ 3 · orphan-root

```text
🚀 append(): void [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:93]
  └─> show(target: PageWindow, shouldScroll: boolean): void [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:53]
    └─> finally(…)(): void [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:75]
```

**33. `retry`** — depth ≥ 3 · orphan-root

```text
🚀 retry(): void [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:108]
  └─> show(target: PageWindow, shouldScroll: boolean): void [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:53]
    └─> finally(…)(): void [projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:75]
```

**34. `GalleryControls`** — depth 3 · orphan-root

```text
🚀 GalleryControls(…): ReactNode [projects/meanderaw/meanderaw-web/src/routes/index.tsx:217]
   ↳ Renders the toolbar's controls, which flow inline: View, Group, Sort, the filter strip, and the pager.
  └─> useMemo(…)(): FilterField[] [projects/meanderaw/meanderaw-web/src/routes/index.tsx:249]
    └─> createFilterFields(characteristics: readonly GalleryCharacteristic[]): FilterField[] [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-model.utilities.ts:29]
       ↳ Builds the picker's fields: the shape fields, then the catalog.
```

**35. `transform(…)`** — depth 2 · orphan-root

```text
🚀 transform(…)(levels: unknown[]): string[] [projects/meanderaw/meanderaw-web/src/hooks/use-gallery-search/use-gallery-search.constants.ts:93]
  └─> filter(…)(level: unknown): level is string [projects/meanderaw/meanderaw-web/src/hooks/use-gallery-search/use-gallery-search.constants.ts:96]
```

**36. `toLinkRule`** — depth 2 · orphan-root

```text
🚀 toLinkRule(…): FilterRule | undefined [projects/meanderaw/meanderaw-web/src/hooks/filters/use-link-nodes/hooks/use-link-rule/use-link-rule.ts:78]
   ↳ Reads one rule as the link holds it; none if unusable.
  └─> findOperator(field: FilterField | undefined, operator: string): FilterOperator | undefined [projects/meanderaw/meanderaw-web/src/hooks/filters/use-link-nodes/hooks/use-link-rule/use-link-rule.ts:31]
     ↳ The operator a node names, if the field takes it.
```

**37. `toFieldPath`** — depth 2 · orphan-root

```text
🚀 toFieldPath(trail: readonly string[], key: string): string[] [projects/meanderaw/meanderaw-web/src/hooks/cascader/use-category-trails/use-category-trails.ts:45]
   ↳ A filter field's path: branch ids along a trail, then the key.
  └─> map(…)(_: string, index: number): string [projects/meanderaw/meanderaw-web/src/hooks/cascader/use-category-trails/use-category-trails.ts:47]
```

**38. `createTrails`** — depth 2 · orphan-root

```text
🚀 createTrails(…): Map<string, string[]> [projects/meanderaw/meanderaw-web/src/hooks/cascader/use-category-trails/use-category-trails.ts:54]
   ↳ Maps each field key to its branches, outermost first.
  └─> locateSubCategory(name: string): string[] [projects/meanderaw/meanderaw-web/src/hooks/cascader/use-category-trails/use-category-trails.ts:29]
     ↳ Names a submatrix's sub-categories: script and letter, else the noun.
```

**39. `validateRepeats`** — depth 2 · orphan-root

```text
🚀 validateRepeats(context: FilterValidateContext<GalleryFilterValue>): string | undefined [projects/meanderaw/meanderaw-web/src/hooks/filters/use-filter-query-fields/use-filter-query-fields.ts:67]
   ↳ Refuses a repeats value outside the whole-number minimum-to-maximum range.
  └─> every(…)(value: unknown): boolean [projects/meanderaw/meanderaw-web/src/hooks/filters/use-filter-query-fields/use-filter-query-fields.ts:71]
```

**40. `validateWholeNumbers`** — depth 2 · orphan-root

```text
🚀 validateWholeNumbers(context: FilterValidateContext<GalleryFilterValue>): string | undefined [projects/meanderaw/meanderaw-web/src/hooks/filters/use-filter-query-fields/use-filter-query-fields.ts:83]
   ↳ Refuses a fraction for a field that counts whole things.
  └─> every(…)(value: unknown): boolean [projects/meanderaw/meanderaw-web/src/hooks/filters/use-filter-query-fields/use-filter-query-fields.ts:87]
```

**41. `countRules`** — depth 2 · orphan-root

```text
🚀 countRules(group: FilterGroup): number [projects/meanderaw/meanderaw-web/src/hooks/filters/use-rule-count/use-rule-count.ts:23]
   ↳ Counts the rules in a tree, however deeply nested.
  └─> isFinished(rule: FilterRule): boolean [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-model.utilities.ts:53]
     ↳ Whether a rule is complete; a lattice rule awaiting its text is kept, yet neither counts nor reaches the API.
```

**42. `toFilterQuery`** — depth ≥ 2 · orphan-root

```text
🚀 toFilterQuery(link: FilterLink, fields: readonly FilterField[]): GalleryFilterQuery [projects/meanderaw/meanderaw-web/src/hooks/filters/use-filter-writing/use-filter-writing.ts:69]
   ↳ Builds the Filters tree the link stands for: rows, repeats, then rules.
  └─> toQueryNodes(…): GalleryFilterNode[] [projects/meanderaw/meanderaw-web/src/hooks/filters/use-filter-writing/use-filter-writing.ts:36]
     ↳ Filters nodes for link nodes, each id drawn from its parent's place.
```

**43. `FilterChipRow`** — depth 2 · orphan-root

```text
🚀 FilterChipRow(): ReactNode [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-chip-row/filter-chip-row.tsx:15]
   ↳ Draws a chip for each rule of the tree, nested ones too, as children of the surrounding button group.
  └─> map(…)(rule: FilterRule<GalleryFilterValue>, index: number): React.JSX.Element [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-chip-row/filter-chip-row.tsx:32]
```

**44. `createFieldNodes`** — depth ≥ 2 · orphan-root

```text
🚀 createFieldNodes(fields: readonly PickerField[]): CascaderNode[] [projects/meanderaw/meanderaw-web/src/hooks/cascader/use-field-nodes/use-field-nodes.ts:29]
   ↳ Builds the cascader tree: category branches, shape first, submatrices nested.
  └─> nestBranches(…)(…): CascaderNode<unknown> [projects/meanderaw/meanderaw-web/src/hooks/cascader/use-field-nodes/use-field-nodes.ts:44]
```

**45. `GallerySegment`** — depth 2 · orphan-root

```text
🚀 GallerySegment(properties: Readonly<GallerySegmentProperties>): ReactNode [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-cascader/components/gallery-segment/gallery-segment.tsx:35]
   ↳ Renders a label button and an ellipsis menu beside it, for the button group it sits in.
  └─> map(…)(…): React.JSX.Element [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-cascader/components/gallery-segment/gallery-segment.tsx:81]
```

**46. `describeRange`** — depth 2 · orphan-root

```text
🚀 describeRange(…): string [projects/meanderaw/meanderaw-web/src/hooks/gallery/use-pager-range/use-pager-range.ts:26]
   ↳ Words the shown range, like "1 to 48 of 182,397".
  └─> format(count: number): string [projects/meanderaw/meanderaw-web/src/hooks/gallery/use-pager-range/use-pager-range.ts:20]
     ↳ Words a count with its thousands set apart.
```

**47. `PageSizes`** — depth 2 · orphan-root

```text
🚀 PageSizes(properties: Readonly<PageSizesProperties>): ReactNode [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-pager/components/page-sizes/page-sizes.tsx:27]
   ↳ Renders the menu's sizes to show per page, a check on the one showing.
  └─> map(…)(option: number): React.JSX.Element [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-pager/components/page-sizes/page-sizes.tsx:52]
```

**48. `reverseSort`** — depth 2 · orphan-root

```text
🚀 reverseSort(sorts: readonly SortEntry[], index: number): SortEntry[] [projects/meanderaw/meanderaw-web/src/hooks/gallery/use-gallery-sort/use-gallery-sort.ts:26]
   ↳ Flips the sort direction at a place, leaving others unchanged.
  └─> map(…)(entry: SortEntry, position: number): SortEntry [projects/meanderaw/meanderaw-web/src/hooks/gallery/use-gallery-sort/use-gallery-sort.ts:30]
```

**49. `createSortFields`** — depth 2 · orphan-root

```text
🚀 createSortFields(characteristics: readonly GalleryCharacteristic[]): PickerField[] [projects/meanderaw/meanderaw-web/src/hooks/gallery/use-gallery-sort/use-gallery-sort.ts:39]
   ↳ Builds the checklist's fields: the shape fields, then the catalog.
  └─> map(…)(…): PickerField [projects/meanderaw/meanderaw-web/src/hooks/gallery/use-gallery-sort/use-gallery-sort.ts:44]
```

**50. `toggleSort`** — depth 2 · orphan-root

```text
🚀 toggleSort(sorts: readonly SortEntry[], key: string): SortEntry[] [projects/meanderaw/meanderaw-web/src/hooks/gallery/use-gallery-sort/use-gallery-sort.ts:65]
   ↳ Appends a field ascending, up to the maximum, or removes it.
  └─> some(…)({ field }: SortEntry): boolean [projects/meanderaw/meanderaw-web/src/hooks/gallery/use-gallery-sort/use-gallery-sort.ts:69]
```

**51. `onSelect`** — depth ≥ 2 · orphan-root

```text
🚀 onSelect(): void [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-sort/gallery-sort.tsx:145]
  └─> handleReverse(index: number): void [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-sort/gallery-sort.tsx:81]
```

**52. `onSelect`** — depth ≥ 2 · orphan-root

```text
🚀 onSelect(): void [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-sort/gallery-sort.tsx:153]
  └─> handleToggle(key: string): void [projects/meanderaw/meanderaw-web/src/components/gallery/gallery-sort/gallery-sort.tsx:77]
```

**53. `createViewNodes`** — depth 2 · orphan-root

```text
🚀 createViewNodes(presets: readonly ViewPreset[]): CascaderNode[] [projects/meanderaw/meanderaw-web/src/hooks/gallery/use-gallery-view/use-gallery-view.ts:66]
   ↳ Builds the cascader's views: each preset a leaf with its description.
  └─> map(…)(preset: ViewPreset): CascaderNode [projects/meanderaw/meanderaw-web/src/hooks/gallery/use-gallery-view/use-gallery-view.ts:69]
```

**54. `indexGroups`** — depth 2 · orphan-root

```text
🚀 indexGroups(groups: readonly GalleryGroup[]): Map<string, GroupExtent> [projects/meanderaw/meanderaw-web/src/hooks/gallery/use-group-index/use-group-index.ts:22]
   ↳ Notes each group's count and preceding meanders, by its header id.
  └─> map(…)(group: GalleryGroup): { group: GalleryGroup; parent: string; } [projects/meanderaw/meanderaw-web/src/hooks/gallery/use-group-index/use-group-index.ts:29]
```

**55. `dealColumns`** — depth 2 · orphan-root

```text
🚀 dealColumns<T>(items: readonly T[], count: number): T[][] [projects/meanderaw/meanderaw-web/src/hooks/layout/use-masonry/use-masonry.ts:27]
   ↳ Deals items round-robin into columns, so the first sit side by side.
  └─> from(…)(): never[] [projects/meanderaw/meanderaw-web/src/hooks/layout/use-masonry/use-masonry.ts:30]
```

**56. `splitPills`** — depth 2 · orphan-root

```text
🚀 splitPills(…): { hidden: CharacteristicPill[]; shown: CharacteristicPill[]; } [projects/meanderaw/meanderaw-web/src/hooks/meander/use-meander-characteristics/use-meander-characteristics.ts:27]
   ↳ Splits pills into shown (active, then up to four) and +N hidden.
  └─> filter(…)({ key }: CharacteristicPill): boolean [projects/meanderaw/meanderaw-web/src/hooks/meander/use-meander-characteristics/use-meander-characteristics.ts:31]
```

**57. `handleCopy`** — depth ≥ 2 · orphan-root

```text
🚀 handleCopy(): void [projects/meanderaw/meanderaw-web/src/components/meander/meander-card/meander-card.tsx:51]
  └─> catch(…)(): void [projects/meanderaw/meanderaw-web/src/components/meander/meander-card/meander-card.tsx:57]
```

**58. `GroupedItem`** — depth 2 · orphan-root

```text
🚀 GroupedItem(properties: Readonly<GroupedItemProperties>): ReactNode [projects/meanderaw/meanderaw-web/src/components/gallery/grouped-item/grouped-item.tsx:30]
   ↳ Renders one row of the grouped list: a header, or cards.
  └─> map(…)(…): React.JSX.Element [projects/meanderaw/meanderaw-web/src/components/gallery/grouped-item/grouped-item.tsx:75]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `loader` | 8 | `findCharacteristics`, `resolveSorts`, `sanitizeFilter`, `createFilterFields`, `sanitizeRows`, `resolveGrouping`, `createGroupFields`, `findGallery` | `projects/meanderaw/meanderaw-web/src/routes/index.tsx:87` |
| `IndexPage` | 8 | `useGallerySearch`, `useMemo(…)`, `useMeanders`, `useMemo(…)`, `useMemo(…)`, `resolveGrouping`, `useEffect(…)`, `useEffect(…)` | `projects/meanderaw/meanderaw-web/src/routes/index.tsx:314` |
| `GallerySort` | 7 | `useGallerySort`, `useMoveItem`, `useFieldNodes`, `useMemo(…)`, `useMemo(…)`, `map(…)`, `map(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-sort/gallery-sort.tsx:53` |

<details>
<summary>141 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `GroupedGallery` | 7 | `useMeanderGallery`, `useGroupedItems`, `useGroupIndex`, `useElementBox`, `useMemo(…)`, `useMemo(…)`, `map(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/grouped-gallery/grouped-gallery.tsx:53` |
| `GalleryFilters` | 6 | `useFilterChecks`, `useFilterReading`, `useFilterQueryFields`, `useFiltersButton`, `useFilterQuery`, `useMemo(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/gallery-filters.tsx:42` |
| `findGallery` | 6 | `toFilterInput`, `findMeanderGroups`, `map(…)`, `findMeanders`, `toSortInput`, `toSequenceSorts` | `projects/meanderaw/meanderaw-web/src/components/gallery/meander-gallery/meanders-api.utilities.ts:52` |
| `ensureRequiredRules` | 5 | `toRequiredNodes`, `find(…)`, `find(…)`, `filter(…)`, `filter(…)` | `projects/meanderaw/meanderaw-web/src/hooks/filters/use-required-rules/use-required-rules.ts:84` |
| `useFilterQuery` | 5 | `useFilterWriting`, `useFilterChecks`, `useFilterReading`, `useRequiredRules`, `useState(…)` | `projects/meanderaw/meanderaw-web/src/hooks/use-filter-query/use-filter-query.ts:20` |
| `keepUsableNodes` | 4 | `find(…)`, `typeOfValue`, `hasSoundNumbers`, `normalizeRule` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-model.utilities.ts:116` |
| `toLinkRule` | 4 | `findOperator`, `readNumbers`, `readOther`, `normalizeRule` | `projects/meanderaw/meanderaw-web/src/hooks/filters/use-link-nodes/hooks/use-link-rule/use-link-rule.ts:78` |
| `isQueryAllowed` | 4 | `filter(…)`, `countOf`, `some(…)`, `isWithinLimits` | `projects/meanderaw/meanderaw-web/src/hooks/filters/use-filter-checks/use-filter-checks.ts:51` |
| `useFilterReading` | 4 | `useRequiredRules`, `useLinkNodes`, `useRuleCount`, `useMemo(…)` | `projects/meanderaw/meanderaw-web/src/hooks/filters/use-filter-reading/use-filter-reading.ts:33` |
| `fromFilterQuery` | 4 | `filter(…)`, `isWithinLimits`, `readRepeats`, `sanitizeRows` | `projects/meanderaw/meanderaw-web/src/hooks/filters/use-filter-reading/use-filter-reading.ts:58` |
| `GalleryGroupBy` | 4 | `useMoveItem`, `useFieldNodes`, `useMemo(…)`, `map(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-group-by/gallery-group-by.tsx:46` |
| `useMeanders` | 4 | `usePagingState`, `usePageReader`, `usePagingWindow`, `useEffect(…)` | `projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:21` |
| `sanitizeRows` | 3 | `hasSoundValue`, `normalizeRule`, `toRowsRule` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-rows.utilities.ts:15` |
| `sanitizeFilter` | 3 | `pruneGroup`, `keepUsableNodes`, `isWithinLimits` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-model.utilities.ts:61` |
| `toFilterInput` | 3 | `toTreeInput`, `toRuleInput`, `toRowsRule` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-model.utilities.ts:81` |
| `toTreeInput` | 3 | `isFinished`, `toRuleInput`, `toGroupInput` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-model.utilities.ts:210` |
| `findRequired` | 3 | `filter(…)`, `find(…)`, `find(…)` | `projects/meanderaw/meanderaw-web/src/hooks/filters/use-required-rules/use-required-rules.ts:69` |
| `useFilterChecks` | 3 | `useRequiredRules`, `useLinkNodes`, `useMemo(…)` | `projects/meanderaw/meanderaw-web/src/hooks/filters/use-filter-checks/use-filter-checks.ts:24` |
| `useFilterQueryFields` | 3 | `useCategoryTrails`, `useBranchNesting`, `useMemo(…)` | `projects/meanderaw/meanderaw-web/src/hooks/filters/use-filter-query-fields/use-filter-query-fields.ts:38` |
| `useFilterWriting` | 3 | `useRequiredRules`, `useCategoryTrails`, `useMemo(…)` | `projects/meanderaw/meanderaw-web/src/hooks/filters/use-filter-writing/use-filter-writing.ts:23` |
| `useFieldNodes` | 3 | `useCategoryTrails`, `useBranchNesting`, `useMemo(…)` | `projects/meanderaw/meanderaw-web/src/hooks/cascader/use-field-nodes/use-field-nodes.ts:16` |
| `resolveSorts` | 3 | `some(…)`, `some(…)`, `some(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-sort/gallery-sort.utilities.ts:14` |
| `GalleryView` | 3 | `useGalleryView`, `map(…)`, `filter(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-view/gallery-view.tsx:39` |
| `buildGroupedItems` | 3 | `findIndex(…)`, `toCards`, `toHeaders` | `projects/meanderaw/meanderaw-web/src/hooks/gallery/use-grouped-items/use-grouped-items.ts:66` |
| `MeanderCharacteristics` | 3 | `useMeanderCharacteristics`, `map(…)`, `map(…)` | `projects/meanderaw/meanderaw-web/src/components/meander/meander-characteristics/meander-characteristics.tsx:33` |
| `MeanderGallery` | 3 | `useMeanderGallery`, `useElementBox`, `map(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/meander-gallery/meander-gallery.tsx:39` |
| `findMeanderGroups` | 3 | `queryApi`, `parseGroups`, `map(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/meander-gallery/meanders-api.utilities.ts:89` |
| `readPage` | 3 | `catch(…)`, `then(…)`, `findMeanders` | `projects/meanderaw/meanderaw-web/src/hooks/use-meanders/hooks/use-page-reader/use-page-reader.ts:29` |
| `useMemo(…)` | 3 | `toFilterInput`, `toSortInput`, `toSequenceSorts` | `projects/meanderaw/meanderaw-web/src/routes/index.tsx:339` |
| `isWithinLimits` | 2 | `measureDepth`, `countEntries` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-limits.utilities.ts:27` |
| `readSorts` | 2 | `readEntry`, `some(…)` | `projects/meanderaw/meanderaw-web/src/hooks/use-gallery-search/use-gallery-search.utilities.ts:11` |
| `useLinkNodes` | 2 | `useLinkRule`, `useMemo(…)` | `projects/meanderaw/meanderaw-web/src/hooks/filters/use-link-nodes/use-link-nodes.ts:17` |
| `nestBranches` | 2 | `toSorted(…)`, `nestFrom` | `projects/meanderaw/meanderaw-web/src/hooks/cascader/use-branch-nesting/use-branch-nesting.ts:78` |
| `createFilterQueryFields` | 2 | `nestBranches(…)`, `map(…)` | `projects/meanderaw/meanderaw-web/src/hooks/filters/use-filter-query-fields/use-filter-query-fields.ts:120` |
| `createFieldNodes` | 2 | `nestBranches(…)`, `map(…)` | `projects/meanderaw/meanderaw-web/src/hooks/cascader/use-field-nodes/use-field-nodes.ts:29` |
| `createGroupFields` | 2 | `map(…)`, `map(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-group-by/gallery-group-by.utilities.ts:14` |
| `toSequenceSorts` | 2 | `map(…)`, `filter(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-group-by/gallery-group-by.utilities.ts:60` |
| `PageList` | 2 | `usePageOffset`, `map(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-pager/components/page-list/page-list.tsx:35` |
| `createSortFields` | 2 | `map(…)`, `map(…)` | `projects/meanderaw/meanderaw-web/src/hooks/gallery/use-gallery-sort/use-gallery-sort.ts:39` |
| `toggleSort` | 2 | `some(…)`, `filter(…)` | `projects/meanderaw/meanderaw-web/src/hooks/gallery/use-gallery-sort/use-gallery-sort.ts:65` |
| `createViewPresets` | 2 | `map(…)`, `filter(…)` | `projects/meanderaw/meanderaw-web/src/hooks/gallery/use-gallery-view/use-gallery-view.ts:54` |
| `indexGroups` | 2 | `map(…)`, `map(…)` | `projects/meanderaw/meanderaw-web/src/hooks/gallery/use-group-index/use-group-index.ts:22` |
| `readSteps` | 2 | `find(…)`, `readHeld` | `projects/meanderaw/meanderaw-web/src/hooks/gallery/use-group-steps/use-group-steps.ts:52` |
| `useGroupedItems` | 2 | `useGroupSteps`, `useMemo(…)` | `projects/meanderaw/meanderaw-web/src/hooks/gallery/use-grouped-items/use-grouped-items.ts:19` |
| `Masonry` | 2 | `useMasonry`, `map(…)` | `projects/meanderaw/meanderaw-web/src/components/layout/masonry/masonry.tsx:25` |
| `map(…)` | 2 | `map(…)`, `map(…)` | `projects/meanderaw/meanderaw-web/src/components/layout/masonry/masonry.tsx:47` |
| `listCharacteristics` | 2 | `toSorted(…)`, `map(…)` | `projects/meanderaw/meanderaw-web/src/hooks/meander/use-meander-characteristics/use-meander-characteristics.ts:44` |
| `MeanderCard` | 2 | `useMeanderCard`, `useEffect(…)` | `projects/meanderaw/meanderaw-web/src/components/meander/meander-card/meander-card.tsx:34` |
| `handleCopy` | 2 | `catch(…)`, `then(…)` | `projects/meanderaw/meanderaw-web/src/components/meander/meander-card/meander-card.tsx:51` |
| `useEndReached` | 2 | `useEffect(…)`, `useEffect(…)` | `projects/meanderaw/meanderaw-web/src/hooks/use-end-reached/use-end-reached.ts:13` |
| `GalleryBody` | 2 | `useMeanderGallery`, `useEndReached` | `projects/meanderaw/meanderaw-web/src/routes/index.tsx:133` |
| `GalleryControls` | 2 | `useGallerySearch`, `useMemo(…)` | `projects/meanderaw/meanderaw-web/src/routes/index.tsx:217` |
| `hasSoundValue` | 1 | `every(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-rows.utilities.ts:41` |
| `hasSoundNumbers` | 1 | `every(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-model.utilities.ts:100` |
| `toRuleInput` | 1 | `toSorted(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-model/filter-model.utilities.ts:188` |
| `toSortInput` | 1 | `map(…)` | `projects/meanderaw/meanderaw-web/src/hooks/use-gallery-search/use-gallery-search.utilities.ts:45` |
| `transform(…)` | 1 | `filter(…)` | `projects/meanderaw/meanderaw-web/src/hooks/use-gallery-search/use-gallery-search.constants.ts:93` |
| `transform(…)` | 1 | `readSorts` | `projects/meanderaw/meanderaw-web/src/hooks/use-gallery-search/use-gallery-search.constants.ts:123` |
| `useLinkRule` | 1 | `useMemo(…)` | `projects/meanderaw/meanderaw-web/src/hooks/filters/use-link-nodes/hooks/use-link-rule/use-link-rule.ts:21` |
| `useRequiredRules` | 1 | `useMemo(…)` | `projects/meanderaw/meanderaw-web/src/hooks/filters/use-required-rules/use-required-rules.ts:23` |
| `filter(…)` | 1 | `isRequiredNode` | `projects/meanderaw/meanderaw-web/src/hooks/filters/use-required-rules/use-required-rules.ts:72` |
| `find(…)` | 1 | `isRequiredNode` | `projects/meanderaw/meanderaw-web/src/hooks/filters/use-required-rules/use-required-rules.ts:92` |
| `find(…)` | 1 | `isRequiredNode` | `projects/meanderaw/meanderaw-web/src/hooks/filters/use-required-rules/use-required-rules.ts:96` |
| `filter(…)` | 1 | `isRequiredNode` | `projects/meanderaw/meanderaw-web/src/hooks/filters/use-required-rules/use-required-rules.ts:105` |
| `hasNegation` | 1 | `some(…)` | `projects/meanderaw/meanderaw-web/src/hooks/filters/use-filter-checks/use-filter-checks.ts:43` |
| `some(…)` | 1 | `hasNegation` | `projects/meanderaw/meanderaw-web/src/hooks/filters/use-filter-checks/use-filter-checks.ts:46` |
| `countOf` | 1 | `filter(…)` | `projects/meanderaw/meanderaw-web/src/hooks/filters/use-filter-checks/use-filter-checks.ts:55` |
| `some(…)` | 1 | `hasNegation` | `projects/meanderaw/meanderaw-web/src/hooks/filters/use-filter-checks/use-filter-checks.ts:67` |
| `useBranchNesting` | 1 | `useMemo(…)` | `projects/meanderaw/meanderaw-web/src/hooks/cascader/use-branch-nesting/use-branch-nesting.ts:11` |
| `nestFrom` | 1 | `humanizeCategory` | `projects/meanderaw/meanderaw-web/src/hooks/cascader/use-branch-nesting/use-branch-nesting.ts:37` |
| `toSorted(…)` | 1 | `rankTrail` | `projects/meanderaw/meanderaw-web/src/hooks/cascader/use-branch-nesting/use-branch-nesting.ts:82` |
| `useCategoryTrails` | 1 | `useMemo(…)` | `projects/meanderaw/meanderaw-web/src/hooks/cascader/use-category-trails/use-category-trails.ts:19` |
| `toFieldPath` | 1 | `map(…)` | `projects/meanderaw/meanderaw-web/src/hooks/cascader/use-category-trails/use-category-trails.ts:45` |
| `createTrails` | 1 | `locateSubCategory` | `projects/meanderaw/meanderaw-web/src/hooks/cascader/use-category-trails/use-category-trails.ts:54` |
| `validateRepeats` | 1 | `every(…)` | `projects/meanderaw/meanderaw-web/src/hooks/filters/use-filter-query-fields/use-filter-query-fields.ts:67` |
| `validateWholeNumbers` | 1 | `every(…)` | `projects/meanderaw/meanderaw-web/src/hooks/filters/use-filter-query-fields/use-filter-query-fields.ts:83` |
| `toQueryField` | 1 | `operatorsOf` | `projects/meanderaw/meanderaw-web/src/hooks/filters/use-filter-query-fields/use-filter-query-fields.ts:95` |
| `map(…)` | 1 | `toQueryField` | `projects/meanderaw/meanderaw-web/src/hooks/filters/use-filter-query-fields/use-filter-query-fields.ts:127` |
| `useRuleCount` | 1 | `useMemo(…)` | `projects/meanderaw/meanderaw-web/src/hooks/filters/use-rule-count/use-rule-count.ts:13` |
| `countRules` | 1 | `isFinished` | `projects/meanderaw/meanderaw-web/src/hooks/filters/use-rule-count/use-rule-count.ts:23` |
| `countActiveRules` | 1 | `fromFilterQuery` | `projects/meanderaw/meanderaw-web/src/hooks/filters/use-filter-reading/use-filter-reading.ts:90` |
| `useFiltersButton` | 1 | `useMemo(…)` | `projects/meanderaw/meanderaw-web/src/hooks/filters/use-filters-button/use-filters-button.ts:19` |
| `toFilterQuery` | 1 | `toQueryNodes` | `projects/meanderaw/meanderaw-web/src/hooks/filters/use-filter-writing/use-filter-writing.ts:69` |
| `FilterChipRow` | 1 | `map(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-filters/components/filter-chip-row/filter-chip-row.tsx:15` |
| `useMoveItem` | 1 | `useMemo(…)` | `projects/meanderaw/meanderaw-web/src/hooks/gallery/use-move-item/use-move-item.ts:10` |
| `GallerySegment` | 1 | `map(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-cascader/components/gallery-segment/gallery-segment.tsx:35` |
| `labelOf` | 1 | `find(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-group-by/gallery-group-by.tsx:63` |
| `handleToggle` | 1 | `filter(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-group-by/gallery-group-by.tsx:68` |
| `map(…)` | 1 | `labelOf` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-group-by/gallery-group-by.tsx:113` |
| `onSelect` | 1 | `handleToggle` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-group-by/gallery-group-by.tsx:137` |
| `resolveGrouping` | 1 | `some(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-group-by/gallery-group-by.utilities.ts:41` |
| `usePagerRange` | 1 | `useMemo(…)` | `projects/meanderaw/meanderaw-web/src/hooks/gallery/use-pager-range/use-pager-range.ts:10` |
| `describeRange` | 1 | `format` | `projects/meanderaw/meanderaw-web/src/hooks/gallery/use-pager-range/use-pager-range.ts:26` |
| `usePageOffset` | 1 | `useMemo(…)` | `projects/meanderaw/meanderaw-web/src/hooks/gallery/use-page-offset/use-page-offset.ts:15` |
| `PageSizes` | 1 | `map(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-pager/components/page-sizes/page-sizes.tsx:27` |
| `GalleryPager` | 1 | `usePagerRange` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-pager/gallery-pager.tsx:47` |
| `useGallerySort` | 1 | `useMemo(…)` | `projects/meanderaw/meanderaw-web/src/hooks/gallery/use-gallery-sort/use-gallery-sort.ts:16` |
| `reverseSort` | 1 | `map(…)` | `projects/meanderaw/meanderaw-web/src/hooks/gallery/use-gallery-sort/use-gallery-sort.ts:26` |
| `labelOf` | 1 | `find(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-sort/gallery-sort.tsx:72` |
| `map(…)` | 1 | `labelOf` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-sort/gallery-sort.tsx:122` |
| `onSelect` | 1 | `handleReverse` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-sort/gallery-sort.tsx:145` |
| `onSelect` | 1 | `handleToggle` | `projects/meanderaw/meanderaw-web/src/components/gallery/gallery-sort/gallery-sort.tsx:153` |
| `useGalleryView` | 1 | `useMemo(…)` | `projects/meanderaw/meanderaw-web/src/hooks/gallery/use-gallery-view/use-gallery-view.ts:20` |
| `isPresetActive` | 1 | `every(…)` | `projects/meanderaw/meanderaw-web/src/hooks/gallery/use-gallery-view/use-gallery-view.ts:30` |
| `describeView` | 1 | `find(…)` | `projects/meanderaw/meanderaw-web/src/hooks/gallery/use-gallery-view/use-gallery-view.ts:42` |
| `find(…)` | 1 | `isPresetActive` | `projects/meanderaw/meanderaw-web/src/hooks/gallery/use-gallery-view/use-gallery-view.ts:47` |
| `filter(…)` | 1 | `every(…)` | `projects/meanderaw/meanderaw-web/src/hooks/gallery/use-gallery-view/use-gallery-view.ts:59` |
| `createViewNodes` | 1 | `map(…)` | `projects/meanderaw/meanderaw-web/src/hooks/gallery/use-gallery-view/use-gallery-view.ts:66` |
| `useGroupIndex` | 1 | `useMemo(…)` | `projects/meanderaw/meanderaw-web/src/hooks/gallery/use-group-index/use-group-index.ts:12` |
| `useGroupSteps` | 1 | `useMemo(…)` | `projects/meanderaw/meanderaw-web/src/hooks/gallery/use-group-steps/use-group-steps.ts:13` |
| `readHeld` | 1 | `find(…)` | `projects/meanderaw/meanderaw-web/src/hooks/gallery/use-group-steps/use-group-steps.ts:36` |
| `toHeaders` | 1 | `map(…)` | `projects/meanderaw/meanderaw-web/src/hooks/gallery/use-grouped-items/use-grouped-items.ts:41` |
| `useMeanderGallery` | 1 | `useMemo(…)` | `projects/meanderaw/meanderaw-web/src/hooks/gallery/use-meander-gallery/use-meander-gallery.ts:20` |
| `useElementBox` | 1 | `useEffect(…)` | `projects/meanderaw/meanderaw-web/src/hooks/use-element-box/use-element-box.ts:11` |
| `useEffect(…)` | 1 | `anonymous` | `projects/meanderaw/meanderaw-web/src/hooks/use-element-box/use-element-box.ts:21` |
| `useMasonry` | 1 | `useMemo(…)` | `projects/meanderaw/meanderaw-web/src/hooks/layout/use-masonry/use-masonry.ts:11` |
| `dealColumns` | 1 | `from(…)` | `projects/meanderaw/meanderaw-web/src/hooks/layout/use-masonry/use-masonry.ts:27` |
| `useMeanderCard` | 1 | `useMemo(…)` | `projects/meanderaw/meanderaw-web/src/hooks/meander/use-meander-card/use-meander-card.ts:13` |
| `useMeanderCharacteristics` | 1 | `useMemo(…)` | `projects/meanderaw/meanderaw-web/src/hooks/meander/use-meander-characteristics/use-meander-characteristics.ts:17` |
| `splitPills` | 1 | `filter(…)` | `projects/meanderaw/meanderaw-web/src/hooks/meander/use-meander-characteristics/use-meander-characteristics.ts:27` |
| `map(…)` | 1 | `find(…)` | `projects/meanderaw/meanderaw-web/src/hooks/meander/use-meander-characteristics/use-meander-characteristics.ts:50` |
| `useEffect(…)` | 1 | `setTimeout(…)` | `projects/meanderaw/meanderaw-web/src/components/meander/meander-card/meander-card.tsx:64` |
| `GroupedItem` | 1 | `map(…)` | `projects/meanderaw/meanderaw-web/src/components/gallery/grouped-item/grouped-item.tsx:30` |
| `findCharacteristics` | 1 | `queryApi` | `projects/meanderaw/meanderaw-web/src/components/gallery/meander-gallery/meanders-api.utilities.ts:42` |
| `findMeanders` | 1 | `queryApi` | `projects/meanderaw/meanderaw-web/src/components/gallery/meander-gallery/meanders-api.utilities.ts:104` |
| `useEffect(…)` | 1 | `anonymous` | `projects/meanderaw/meanderaw-web/src/hooks/use-end-reached/use-end-reached.ts:30` |
| `anonymous` | 1 | `some(…)` | `projects/meanderaw/meanderaw-web/src/hooks/use-end-reached/use-end-reached.ts:32` |
| `usePageReader` | 1 | `useMemo(…)` | `projects/meanderaw/meanderaw-web/src/hooks/use-meanders/hooks/use-page-reader/use-page-reader.ts:19` |
| `then(…)` | 1 | `setState(…)` | `projects/meanderaw/meanderaw-web/src/hooks/use-meanders/hooks/use-page-reader/use-page-reader.ts:50` |
| `catch(…)` | 1 | `setState(…)` | `projects/meanderaw/meanderaw-web/src/hooks/use-meanders/hooks/use-page-reader/use-page-reader.ts:58` |
| `usePagingState` | 1 | `useMemo(…)` | `projects/meanderaw/meanderaw-web/src/hooks/use-meanders/hooks/use-paging-state/use-paging-state.ts:12` |
| `usePagingWindow` | 1 | `useMemo(…)` | `projects/meanderaw/meanderaw-web/src/hooks/use-meanders/hooks/use-paging-window/use-paging-window.ts:12` |
| `show` | 1 | `finally(…)` | `projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:53` |
| `select` | 1 | `show` | `projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:81` |
| `append` | 1 | `show` | `projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:93` |
| `next` | 1 | `select` | `projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:100` |
| `previous` | 1 | `select` | `projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:104` |
| `retry` | 1 | `show` | `projects/meanderaw/meanderaw-web/src/hooks/use-meanders/use-meanders.ts:108` |
| `loaderDeps` | 1 | `sanitizeRows` | `projects/meanderaw/meanderaw-web/src/routes/index.tsx:75` |
| `useMemo(…)` | 1 | `createFilterFields` | `projects/meanderaw/meanderaw-web/src/routes/index.tsx:249` |
| `useMemo(…)` | 1 | `createGroupFields` | `projects/meanderaw/meanderaw-web/src/routes/index.tsx:349` |

</details>
<!-- callidescope:end -->
