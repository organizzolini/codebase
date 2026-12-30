<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/codometer/codometer-output`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 214 |
| Files | 56 |
| Calls traced | 419 |
| Call stacks | 2 |
| Deepest stack | 4 |
| Stacks through recursion | 0 |
| Unfollowable calls | 7 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 11 |
| `maximumCallableBreadth` | 7 |

### Call stacks (depth)

**1. `MarkdownService.syncAnchoredBlock`** — depth ≥ 4 · orphan-root

```text
🚀 MarkdownService.syncAnchoredBlock(…): boolean [projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/markdown.service.ts:63]
  └─> MarkdownService.syncAnchoredBlock(args: SyncAnchoredBlockArguments): boolean [projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/markdown.service.ts:182]
     ↳ Splices the anchored block into a file, or in check mode reports whether it is current.
    └─> MarkdownService.buildBlockRegex(args: { endMarker: string; startMarker: string; }): RegExp [projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/markdown.service.ts:94]
       ↳ Build the matcher for a block delimited by the configured markers.
      └─> MarkdownService.escapeRegex(input: string): string [projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/markdown.service.ts:140]
         ↳ Escape a configured marker so it can be searched for literally.
```

**2. `MarkdownService.wrapInAnchors`** — depth 2 · orphan-root

```text
🚀 MarkdownService.wrapInAnchors(content?: string | undefined): string [projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/markdown.service.ts:70]
  └─> MarkdownService.wrapInAnchors(args: WrapInAnchorsArguments): string [projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/markdown.service.ts:220]
     ↳ Wrap rendered markdown in the configured anchor markers.
```

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `MarkdownService.buildBadgeGroups` | 7 | `MarkdownService.joinNonEmptyGroups`, `MarkdownBadgeService.buildRepositoryGroup`, `MarkdownBadgeService.buildTargetsGroup`, `MarkdownService.buildSourceAndDataGroups`, `MarkdownService.buildScriptAndStyleGroups`, `MarkdownBadgeService.buildCustomGroup`, `MarkdownService.buildNotebookAndProseGroups` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/markdown.service.ts:78` |
| `RenderService.renderChanges` | 7 | `ChangeTableService.renderTable`, `SectionFitService.fit`, `MetricTablesService.renderFold`, `ChangeProblemsService.renderProblems`, `MetricTablesService.renderSizes`, `ChangeTableService.renderUnchanged`, `ChangeTableService.renderUnlisted` | `projects/ic-suite/codometer/codometer-output/src/modules/render/render.service.ts:35` |
| `MarkdownService.buildSourceAndDataGroups` | 6 | `MarkdownGroupsService.buildTypescriptGroup`, `MarkdownGroupsService.buildJavascriptGroup`, `MarkdownGroupsService.buildPythonGroup`, `MarkdownGroupsService.buildJsonGroup`, `MarkdownGroupsService.buildYamlGroup`, `MarkdownGroupsService.buildTomlGroup` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/markdown.service.ts:126` |

<details>
<summary>112 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `MarkdownService.syncAnchoredBlock` | 6 | `MissingMarkdownPathError.constructor`, `MarkdownService.readExisting`, `MarkdownService.wrapInAnchors`, `MarkdownService.buildBlockRegex`, `MarkdownService.writeMarkdownFile`, `MarkdownService.replace(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/markdown.service.ts:182` |
| `ChangeTableService.shortenRepeats` | 6 | `ChangeTableService.groupBy(…)`, `RenderFormatService.groupBy`, `ChangeTableService.groupBy(…)`, `ChangeTableService.countEndings`, `ChangeTableService.map(…)`, `ChangeTableService.shortestEnd` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/change-table/change-table.service.ts:173` |
| `ComparisonService.compare` | 6 | `ComparisonService.map(…)`, `ComparisonService.readMetrics`, `ComparisonService.readFailedMetricNames`, `ComparisonService.map(…)`, `ComparisonService.map(…)`, `ComparisonService.buildBaselineRow` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/metric-tables/modules/comparison/comparison.service.ts:145` |
| `SectionFitService.fit` | 6 | `SectionFitService.map(…)`, `SectionFitService.readPieces`, `SectionFitService.flatMap(…)`, `SectionFitService.filter(…)`, `SectionFitService.shorten`, `SectionFitService.map(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/section-fit/section-fit.service.ts:53` |
| `MarkdownBadgeService.buildRepositoryGroup` | 4 | `MarkdownBadgeService.buildGroup`, `MarkdownBadgeService.buildBadge`, `RenderFormatService.formatBytes`, `MarkdownBadgeService.buildCustomBadges` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/modules/markdown-badge/markdown-badge.service.ts:116` |
| `MarkdownService.buildScriptAndStyleGroups` | 4 | `MarkdownGroupsService.buildShellGroup`, `MarkdownGroupsService.buildSqlGroup`, `MarkdownGroupsService.buildHclGroup`, `MarkdownGroupsService.buildCssGroup` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/markdown.service.ts:114` |
| `ChangeTableService.nameItems` | 4 | `ChangeTableService.map(…)`, `ChangeTableService.groupBy(…)`, `RenderFormatService.groupBy`, `ChangeTableService.shortenRepeats` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/change-table/change-table.service.ts:73` |
| `ChangeTableService.renderWhere` | 4 | `ChangeTableService.map(…)`, `ChangeTableService.toSorted(…)`, `ChangeTableService.groupBy(…)`, `RenderFormatService.groupBy` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/change-table/change-table.service.ts:162` |
| `ComparisonService.readFailedMetricNames` | 4 | `ComparisonService.map(…)`, `ComparisonService.filter(…)`, `ComparisonService.filter(…)`, `ComparisonService.flatMap(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/metric-tables/modules/comparison/comparison.service.ts:83` |
| `MetricTablesService.renderProject` | 4 | `MetricTablesService.filter(…)`, `MetricTablesService.some(…)`, `RenderFormatService.formatHtmlCode`, `MetricTablesService.map(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/metric-tables/metric-tables.service.ts:63` |
| `MetricTablesService.renderProjects` | 4 | `MetricTablesService.flatMap(…)`, `MetricTablesService.toSorted(…)`, `MetricTablesService.groupBy(…)`, `RenderFormatService.groupBy` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/metric-tables/metric-tables.service.ts:81` |
| `MetricTablesService.renderRow` | 4 | `MetricTablesService.readStatus`, `RenderFormatService.formatValue`, `RenderFormatService.formatDelta`, `MetricTablesService.map(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/metric-tables/metric-tables.service.ts:105` |
| `MarkdownGroupsService.buildCssGroup` | 3 | `MarkdownBadgeService.buildGroup`, `MarkdownBadgeService.buildBadge`, `MarkdownBadgeService.buildCustomBadges` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/modules/markdown-groups/markdown-groups.service.ts:28` |
| `MarkdownGroupsService.buildHclGroup` | 3 | `MarkdownBadgeService.buildGroup`, `MarkdownBadgeService.buildBadge`, `MarkdownBadgeService.buildCustomBadges` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/modules/markdown-groups/markdown-groups.service.ts:58` |
| `MarkdownGroupsService.buildJsonGroup` | 3 | `MarkdownBadgeService.buildGroup`, `MarkdownBadgeService.buildBadge`, `MarkdownBadgeService.buildCustomBadges` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/modules/markdown-groups/markdown-groups.service.ts:114` |
| `MarkdownGroupsService.buildJupyterGroup` | 3 | `MarkdownBadgeService.buildGroup`, `MarkdownBadgeService.buildBadge`, `MarkdownBadgeService.buildCustomBadges` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/modules/markdown-groups/markdown-groups.service.ts:139` |
| `MarkdownGroupsService.buildMarkdownGroup` | 3 | `MarkdownBadgeService.buildGroup`, `MarkdownBadgeService.buildBadge`, `MarkdownBadgeService.buildCustomBadges` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/modules/markdown-groups/markdown-groups.service.ts:200` |
| `MarkdownGroupsService.buildPythonGroup` | 3 | `MarkdownBadgeService.buildGroup`, `MarkdownBadgeService.buildBadge`, `MarkdownBadgeService.buildCustomBadges` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/modules/markdown-groups/markdown-groups.service.ts:237` |
| `MarkdownGroupsService.buildShellGroup` | 3 | `MarkdownBadgeService.buildGroup`, `MarkdownBadgeService.buildBadge`, `MarkdownBadgeService.buildCustomBadges` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/modules/markdown-groups/markdown-groups.service.ts:270` |
| `MarkdownGroupsService.buildSqlGroup` | 3 | `MarkdownBadgeService.buildGroup`, `MarkdownBadgeService.buildBadge`, `MarkdownBadgeService.buildCustomBadges` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/modules/markdown-groups/markdown-groups.service.ts:310` |
| `MarkdownGroupsService.buildTomlGroup` | 3 | `MarkdownBadgeService.buildGroup`, `MarkdownBadgeService.buildBadge`, `MarkdownBadgeService.buildCustomBadges` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/modules/markdown-groups/markdown-groups.service.ts:334` |
| `MarkdownGroupsService.buildTypescriptGroup` | 3 | `MarkdownBadgeService.buildGroup`, `MarkdownBadgeService.buildBadge`, `MarkdownBadgeService.buildCustomBadges` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/modules/markdown-groups/markdown-groups.service.ts:354` |
| `MarkdownGroupsService.buildYamlGroup` | 3 | `MarkdownBadgeService.buildGroup`, `MarkdownBadgeService.buildBadge`, `MarkdownBadgeService.buildCustomBadges` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/modules/markdown-groups/markdown-groups.service.ts:373` |
| `MarkdownService.sync` | 3 | `MarkdownService.scopeCustomStatistics`, `MarkdownService.renderDocument`, `MarkdownService.buildAnchorHelpers` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/markdown.service.ts:288` |
| `DeliveryService.deliverConsole` | 3 | `JsonService.render`, `MarkdownService.renderBlock`, `DeliveryService.readTargetSizes` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/delivery.service.ts:36` |
| `DeliveryService.deliverMarkdown` | 3 | `DeliveryService.touchesFiles`, `MarkdownService.sync`, `DeliveryService.readTargetSizes` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/delivery.service.ts:85` |
| `DeliveryService.deliver` | 3 | `DeliveryService.deliverConsole`, `DeliveryService.deliverJson`, `DeliveryService.deliverMarkdown` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/delivery.service.ts:134` |
| `DocumentsService.emit` | 3 | `DocumentsService.wrap`, `DocumentsService.readDocument`, `DocumentsService.splice` | `projects/ic-suite/codometer/codometer-output/src/modules/documents/documents.service.ts:57` |
| `RenderConfigurationService.renderDirectory` | 3 | `RenderConfigurationService.renderNames`, `RenderConfigurationService.map(…)`, `RenderConfigurationService.map(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render-configuration/render-configuration.service.ts:48` |
| `RenderConfigurationService.renderLimitsTable` | 3 | `RenderConfigurationService.renderRow`, `RenderConfigurationService.map(…)`, `RenderConfigurationService.map(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render-configuration/render-configuration.service.ts:76` |
| `RenderConfigurationService.render` | 3 | `RenderConfigurationService.renderRootError`, `RenderConfigurationService.renderLimitsTable`, `RenderConfigurationService.map(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render-configuration/render-configuration.service.ts:124` |
| `ChangeProblemsService.readBreaches` | 3 | `ChangeProblemsService.flatMap(…)`, `ChangeProblemsService.readBreach`, `ChangeProblemsService.isFailOverWarn` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/change-problems/change-problems.service.ts:56` |
| `ChangeProblemsService.renderLine` | 3 | `ChangeProblemsService.filter(…)`, `ChangeProblemsService.map(…)`, `ChangeProblemsService.filter(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/change-problems/change-problems.service.ts:98` |
| `ChangeProblemsService.renderProblems` | 3 | `ChangeProblemsService.readBreaches`, `ChangeProblemsService.renderBreaches`, `ChangeProblemsService.map(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/change-problems/change-problems.service.ts:114` |
| `ChangeTableService.renderRow` | 3 | `ChangeTableService.find(…)`, `ChangeTableService.renderWhere`, `ChangeTableService.map(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/change-table/change-table.service.ts:110` |
| `ChangeTableService.renderRows` | 3 | `ChangeTableService.groupBy(…)`, `RenderFormatService.groupBy`, `ChangeTableService.map(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/change-table/change-table.service.ts:130` |
| `ChangeTableService.renderTable` | 3 | `ChangeTableService.renderRows(…)`, `ChangeTableService.renderRows`, `ChangeTableService.renderRows(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/change-table/change-table.service.ts:217` |
| `ChangeTableService.renderUnchanged` | 3 | `ChangeTableService.map(…)`, `ChangeTableService.filter(…)`, `ChangeTableService.map(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/change-table/change-table.service.ts:227` |
| `ComparisonService.map(…)` | 3 | `ComparisonService.readBreach`, `ComparisonService.readLabel`, `ComparisonService.readGoverningLimit` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/metric-tables/modules/comparison/comparison.service.ts:129` |
| `MetricTablesService.readSizeChange` | 3 | `RenderFormatService.formatValue`, `MetricTablesService.showsChange`, `RenderFormatService.formatDelta` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/metric-tables/metric-tables.service.ts:31` |
| `MetricTablesService.renderProjectSizes` | 3 | `ComparisonService.compare`, `RenderFormatService.formatCode`, `MetricTablesService.flatMap(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/metric-tables/metric-tables.service.ts:88` |
| `JsonService.sync` | 2 | `JsonService.render`, `JsonService.readExisting` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/json/json.service.ts:54` |
| `RenderFormatService.formatCode` | 2 | `RenderFormatService.flatten`, `RenderFormatService.map(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render-format/render-format.service.ts:47` |
| `RenderFormatService.formatValue` | 2 | `RenderFormatService.formatBytes`, `RenderFormatService.formatCount` | `projects/ic-suite/codometer/codometer-output/src/modules/render-format/render-format.service.ts:83` |
| `MarkdownBadgeService.buildCustomGroup` | 2 | `MarkdownBadgeService.buildCustomBadges`, `MarkdownBadgeService.buildGroup` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/modules/markdown-badge/markdown-badge.service.ts:74` |
| `MarkdownBadgeService.buildCustomStatisticInstancesSection` | 2 | `MarkdownBadgeService.map(…)`, `MarkdownBadgeService.filter(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/modules/markdown-badge/markdown-badge.service.ts:87` |
| `MarkdownBadgeService.map(…)` | 2 | `MarkdownBadgeService.map(…)`, `MarkdownBadgeService.buildGroup` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/modules/markdown-badge/markdown-badge.service.ts:92` |
| `MarkdownBadgeService.buildTargetsGroup` | 2 | `MarkdownBadgeService.buildGroup`, `MarkdownBadgeService.map(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/modules/markdown-badge/markdown-badge.service.ts:136` |
| `MarkdownBadgeService.map(…)` | 2 | `MarkdownBadgeService.buildBadge`, `MarkdownBadgeService.formatTargetSize` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/modules/markdown-badge/markdown-badge.service.ts:147` |
| `MarkdownGroupsService.buildJavascriptGroup` | 2 | `MarkdownBadgeService.buildGroup`, `MarkdownBadgeService.buildBadge` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/modules/markdown-groups/markdown-groups.service.ts:80` |
| `MarkdownService.buildNotebookAndProseGroups` | 2 | `MarkdownGroupsService.buildJupyterGroup`, `MarkdownGroupsService.buildMarkdownGroup` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/markdown.service.ts:104` |
| `MarkdownService.scopeCustomStatistics` | 2 | `MarkdownService.map(…)`, `MarkdownService.filter(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/markdown.service.ts:163` |
| `MarkdownService.renderBadges` | 2 | `MarkdownService.renderDocument`, `MarkdownService.scopeCustomStatistics` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/markdown.service.ts:244` |
| `MarkdownService.renderBlock` | 2 | `MarkdownService.wrapInAnchors`, `MarkdownService.renderBadges` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/markdown.service.ts:256` |
| `MarkdownService.renderDocument` | 2 | `MarkdownService.buildBadgeGroups`, `MarkdownBadgeService.buildCustomStatisticInstancesSection` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/markdown.service.ts:266` |
| `DeliveryService.deliverJson` | 2 | `DeliveryService.touchesFiles`, `JsonService.sync` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/delivery.service.ts:63` |
| `DocumentsService.splice` | 2 | `DocumentsService.findMarker`, `DocumentsService.filter(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/documents/documents.service.ts:102` |
| `RenderConfigurationService.formatLimitValue` | 2 | `RenderFormatService.formatBytes`, `RenderFormatService.formatCount` | `projects/ic-suite/codometer/codometer-output/src/modules/render-configuration/render-configuration.service.ts:41` |
| `ChangeProblemsService.readBreach` | 2 | `ChangeProblemsService.toSorted(…)`, `ChangeProblemsService.filter(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/change-problems/change-problems.service.ts:40` |
| `ChangeProblemsService.renderBreaches` | 2 | `ChangeProblemsService.map(…)`, `ChangeProblemsService.filter(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/change-problems/change-problems.service.ts:74` |
| `ChangeProblemsService.map(…)` | 2 | `RenderFormatService.formatValue`, `ChangeProblemsService.renderLine` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/change-problems/change-problems.service.ts:82` |
| `ChangeProblemsService.map(…)` | 2 | `ChangeProblemsService.renderLine`, `RenderFormatService.formatCode` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/change-problems/change-problems.service.ts:123` |
| `ChangeTableService.link` | 2 | `RenderFormatService.formatCode`, `ChangeTableService.map(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/change-table/change-table.service.ts:56` |
| `ChangeTableService.renderNames` | 2 | `ChangeTableService.nameItems`, `ChangeTableService.map(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/change-table/change-table.service.ts:96` |
| `ComparisonService.readBreach` | 2 | `ComparisonService.filter(…)`, `ComparisonService.some(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/metric-tables/modules/comparison/comparison.service.ts:70` |
| `ComparisonService.readGoverningLimit` | 2 | `ComparisonService.filter(…)`, `ComparisonService.map(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/metric-tables/modules/comparison/comparison.service.ts:103` |
| `MetricTablesService.flatMap(…)` | 2 | `MetricTablesService.readSizeChange`, `RenderFormatService.formatCode` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/metric-tables/metric-tables.service.ts:93` |
| `MetricTablesService.showsChange` | 2 | `MetricTablesService.hasChanged`, `RenderFormatService.formatValue` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/metric-tables/metric-tables.service.ts:124` |
| `MetricTablesService.renderFold` | 2 | `MetricTablesService.renderProjects`, `MetricTablesService.flatMap(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/metric-tables/metric-tables.service.ts:148` |
| `MetricTablesService.renderSizes` | 2 | `MetricTablesService.some(…)`, `MetricTablesService.flatMap(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/metric-tables/metric-tables.service.ts:165` |
| `RenderFormatService.formatCell` | 1 | `RenderFormatService.flatten` | `projects/ic-suite/codometer/codometer-output/src/modules/render-format/render-format.service.ts:40` |
| `RenderFormatService.formatDelta` | 1 | `RenderFormatService.formatValue` | `projects/ic-suite/codometer/codometer-output/src/modules/render-format/render-format.service.ts:66` |
| `RenderFormatService.formatHtmlCode` | 1 | `RenderFormatService.flatten` | `projects/ic-suite/codometer/codometer-output/src/modules/render-format/render-format.service.ts:73` |
| `MarkdownBadgeService.buildBadge` | 1 | `MarkdownBadgeService.encodeValue` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/modules/markdown-badge/markdown-badge.service.ts:42` |
| `MarkdownBadgeService.buildCustomBadges` | 1 | `MarkdownBadgeService.buildBadge` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/modules/markdown-badge/markdown-badge.service.ts:53` |
| `MarkdownBadgeService.map(…)` | 1 | `MarkdownBadgeService.locateInstance` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/modules/markdown-badge/markdown-badge.service.ts:94` |
| `MarkdownBadgeService.formatTargetSize` | 1 | `RenderFormatService.formatBytes` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/modules/markdown-badge/markdown-badge.service.ts:170` |
| `MarkdownService.syncAnchoredBlock` | 1 | `MarkdownService.syncAnchoredBlock` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/markdown.service.ts:63` |
| `MarkdownService.wrapInAnchors` | 1 | `MarkdownService.wrapInAnchors` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/markdown.service.ts:70` |
| `MarkdownService.buildBlockRegex` | 1 | `MarkdownService.escapeRegex` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/markdown.service.ts:94` |
| `MarkdownService.joinNonEmptyGroups` | 1 | `MarkdownService.filter(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/modules/markdown/markdown.service.ts:145` |
| `DeliveryService.readTargetSizes` | 1 | `DeliveryService.flatMap(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/delivery.service.ts:110` |
| `RenderConfigurationService.map(…)` | 1 | `RenderConfigurationService.renderRow` | `projects/ic-suite/codometer/codometer-output/src/modules/render-configuration/render-configuration.service.ts:84` |
| `RenderConfigurationService.map(…)` | 1 | `RenderConfigurationService.renderDirectory` | `projects/ic-suite/codometer/codometer-output/src/modules/render-configuration/render-configuration.service.ts:151` |
| `RenderConfigurationService.toLimitRows` | 1 | `RenderConfigurationService.flatMap(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render-configuration/render-configuration.service.ts:160` |
| `RenderConfigurationService.flatMap(…)` | 1 | `RenderConfigurationService.map(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render-configuration/render-configuration.service.ts:163` |
| `RenderConfigurationService.map(…)` | 1 | `RenderConfigurationService.formatLimitValue` | `projects/ic-suite/codometer/codometer-output/src/modules/render-configuration/render-configuration.service.ts:164` |
| `ChangeProblemsService.map(…)` | 1 | `RenderFormatService.formatCode` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/change-problems/change-problems.service.ts:104` |
| `ChangeTableService.map(…)` | 1 | `ChangeTableService.link` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/change-table/change-table.service.ts:103` |
| `ChangeTableService.map(…)` | 1 | `RenderFormatService.formatCell` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/change-table/change-table.service.ts:126` |
| `ChangeTableService.map(…)` | 1 | `ChangeTableService.renderRow` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/change-table/change-table.service.ts:142` |
| `ChangeTableService.renderType` | 1 | `ChangeTableService.filter(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/change-table/change-table.service.ts:149` |
| `ChangeTableService.map(…)` | 1 | `RenderFormatService.formatCode` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/change-table/change-table.service.ts:168` |
| `ChangeTableService.renderRows(…)` | 1 | `ChangeTableService.renderNames` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/change-table/change-table.service.ts:219` |
| `ChangeTableService.map(…)` | 1 | `ChangeTableService.renderType` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/change-table/change-table.service.ts:240` |
| `ChangeTableService.renderUnlisted` | 1 | `ChangeTableService.map(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/change-table/change-table.service.ts:246` |
| `ChangeTableService.map(…)` | 1 | `ChangeTableService.link` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/change-table/change-table.service.ts:252` |
| `ComparisonService.flatMap(…)` | 1 | `ComparisonService.map(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/metric-tables/modules/comparison/comparison.service.ts:96` |
| `ComparisonService.readLabel` | 1 | `ComparisonService.find(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/metric-tables/modules/comparison/comparison.service.ts:114` |
| `ComparisonService.readMetrics` | 1 | `ComparisonService.flatMap(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/metric-tables/modules/comparison/comparison.service.ts:119` |
| `ComparisonService.flatMap(…)` | 1 | `ComparisonService.readTargetMetrics` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/metric-tables/modules/comparison/comparison.service.ts:121` |
| `ComparisonService.readTargetMetrics` | 1 | `ComparisonService.map(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/metric-tables/modules/comparison/comparison.service.ts:128` |
| `ComparisonService.map(…)` | 1 | `ComparisonService.buildMeasuredRow` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/metric-tables/modules/comparison/comparison.service.ts:156` |
| `MetricTablesService.filter(…)` | 1 | `MetricTablesService.hasChanged` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/metric-tables/metric-tables.service.ts:64` |
| `MetricTablesService.map(…)` | 1 | `MetricTablesService.renderRow` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/metric-tables/metric-tables.service.ts:74` |
| `MetricTablesService.flatMap(…)` | 1 | `MetricTablesService.renderProject` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/metric-tables/metric-tables.service.ts:84` |
| `MetricTablesService.map(…)` | 1 | `RenderFormatService.formatCell` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/metric-tables/metric-tables.service.ts:118` |
| `MetricTablesService.flatMap(…)` | 1 | `ComparisonService.compare` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/metric-tables/metric-tables.service.ts:150` |
| `MetricTablesService.flatMap(…)` | 1 | `MetricTablesService.renderProjectSizes` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/metric-tables/metric-tables.service.ts:171` |
| `SectionFitService.shorten` | 1 | `SectionFitService.reduce(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/section-fit/section-fit.service.ts:31` |
| `SectionFitService.flatMap(…)` | 1 | `SectionFitService.readPieces` | `projects/ic-suite/codometer/codometer-output/src/modules/render/modules/section-fit/section-fit.service.ts:81` |
| `ReportsService.read` | 1 | `ReportsService.parseReport` | `projects/ic-suite/codometer/codometer-output/src/modules/reports/reports.service.ts:43` |

</details>
<!-- callidescope:end -->
