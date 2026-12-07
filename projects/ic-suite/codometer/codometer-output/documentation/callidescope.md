<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/codometer/codometer-output`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 179 |
| Files | 46 |
| Calls traced | 359 |
| Call stacks | 2 |
| Deepest stack | 4 |
| Stacks through recursion | 0 |
| Unfollowable calls | 4 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 11 |
| `maximumCallableBreadth` | 16 |

### Call stacks (depth)

**1. `MarkdownService.syncAnchoredBlock`** — depth ≥ 4 · orphan-root

```text
🚀 MarkdownService.syncAnchoredBlock(…): boolean [projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown.service.ts:63]
  └─> MarkdownService.syncAnchoredBlock(args: SyncAnchoredBlockArguments): boolean [projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown.service.ts:154]
     ↳ Splices the anchored block into a file, or in check mode reports whether it is current.
    └─> MarkdownService.buildBlockRegex(args: { endMarker: string; startMarker: string; }): RegExp [projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown.service.ts:105]
       ↳ Build the matcher for a block delimited by the configured markers.
      └─> MarkdownService.escapeRegex(input: string): string [projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown.service.ts:117]
         ↳ Escape a configured marker so it can be searched for literally.
```

**2. `MarkdownService.wrapInAnchors`** — depth 2 · orphan-root

```text
🚀 MarkdownService.wrapInAnchors(content?: string | undefined): string [projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown.service.ts:70]
  └─> MarkdownService.wrapInAnchors(args: WrapInAnchorsArguments): string [projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown.service.ts:192]
     ↳ Wrap rendered markdown in the configured anchor markers.
```

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `MarkdownService.buildBadgeGroups` | 16 | `MarkdownService.filter(…)`, `MarkdownBadgeService.buildRepositoryGroup`, `MarkdownBadgeService.buildTargetsGroup`, `MarkdownGroupsService.buildTypescriptGroup`, `MarkdownGroupsService.buildJavascriptGroup`, `MarkdownGroupsService.buildPythonGroup`, `MarkdownGroupsService.buildJsonGroup`, `MarkdownGroupsService.buildYamlGroup`, `MarkdownGroupsService.buildTomlGroup`, `MarkdownGroupsService.buildShellGroup`, `MarkdownGroupsService.buildSqlGroup`, `MarkdownGroupsService.buildHclGroup`, `MarkdownGroupsService.buildCssGroup`, `MarkdownBadgeService.buildCustomGroup`, `MarkdownGroupsService.buildJupyterGroup`, `MarkdownGroupsService.buildMarkdownGroup` | `projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown.service.ts:78` |
| `ChangesService.collectProjectRows` | 7 | `ChangesService.readProjectName`, `ChangesService.readBaseline`, `ChangesService.readReport`, `ChangesService.map(…)`, `ChangesService.map(…)`, `ChangesService.buildBaselineRow`, `ChangesService.map(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/changes/changes.service.ts:80` |
| `RenderService.renderSection` | 6 | `RenderService.groupByProject(…)`, `RenderService.groupByProject`, `RenderService.groupByProject(…)`, `RenderService.flatMap(…)`, `RenderService.readProjects`, `RenderService.renderComparison` | `projects/ic-suite/codometer/codometer-output/src/modules/render/render.service.ts:212` |

<details>
<summary>92 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `MarkdownService.syncAnchoredBlock` | 6 | `MissingMarkdownPathError.constructor`, `MarkdownService.readExisting`, `MarkdownService.wrapInAnchors`, `MarkdownService.buildBlockRegex`, `MarkdownService.writeMarkdownFile`, `MarkdownService.replace(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown.service.ts:154` |
| `RenderService.renderProject` | 5 | `RenderService.every(…)`, `RenderService.filter(…)`, `RenderService.readIsOpen`, `RenderService.renderFailures`, `RenderService.map(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render/render.service.ts:127` |
| `ChangesService.collect` | 4 | `ChangesService.map(…)`, `ChangesService.readReportPaths`, `ChangesService.flatMap(…)`, `ChangesService.flatMap(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/changes/changes.service.ts:249` |
| `RenderService.readProjectsLackingBaseline` | 4 | `RenderService.groupByProject(…)`, `RenderService.groupByProject`, `RenderService.map(…)`, `RenderService.filter(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render/render.service.ts:62` |
| `ConfigurationListingService.findConfigurationFiles` | 4 | `ConfigurationListingService.resolveWalkExclusions`, `DiscoveryService.discoverFiles`, `ConfigurationListingService.toSorted(…)`, `ConfigurationListingService.filter(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/configuration-listing/configuration-listing.service.ts:140` |
| `MarkdownBadgeService.buildRepositoryGroup` | 4 | `MarkdownBadgeService.buildGroup`, `MarkdownBadgeService.buildBadge`, `RenderFormatService.formatBytes`, `MarkdownBadgeService.buildCustomBadges` | `projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown-badge.service.ts:109` |
| `ChangesService.map(…)` | 3 | `ChangesService.readBreach`, `ChangesService.readLabel`, `ChangesService.readGoverningLimit` | `projects/ic-suite/codometer/codometer-output/src/modules/changes/changes.service.ts:175` |
| `ChangesService.readReportPaths` | 3 | `ChangesService.flatMap(…)`, `ChangesService.map(…)`, `ChangesService.flatMap(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/changes/changes.service.ts:224` |
| `RenderService.renderRow` | 3 | `RenderService.readStatus`, `RenderFormatService.formatValue`, `RenderFormatService.formatDelta` | `projects/ic-suite/codometer/codometer-output/src/modules/render/render.service.ts:159` |
| `RenderConfigurationService.renderDirectory` | 3 | `RenderConfigurationService.renderNames`, `RenderConfigurationService.map(…)`, `RenderConfigurationService.map(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/configuration-listing/render-configuration.service.ts:32` |
| `RenderConfigurationService.renderLimitsTable` | 3 | `RenderConfigurationService.renderRow`, `RenderConfigurationService.map(…)`, `RenderConfigurationService.map(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/configuration-listing/render-configuration.service.ts:60` |
| `RenderConfigurationService.render` | 3 | `RenderConfigurationService.renderRootError`, `RenderConfigurationService.renderLimitsTable`, `RenderConfigurationService.map(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/configuration-listing/render-configuration.service.ts:108` |
| `MarkdownGroupsService.buildCssGroup` | 3 | `MarkdownBadgeService.buildGroup`, `MarkdownBadgeService.buildBadge`, `MarkdownBadgeService.buildCustomBadges` | `projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown-groups.service.ts:28` |
| `MarkdownGroupsService.buildHclGroup` | 3 | `MarkdownBadgeService.buildGroup`, `MarkdownBadgeService.buildBadge`, `MarkdownBadgeService.buildCustomBadges` | `projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown-groups.service.ts:58` |
| `MarkdownGroupsService.buildJsonGroup` | 3 | `MarkdownBadgeService.buildGroup`, `MarkdownBadgeService.buildBadge`, `MarkdownBadgeService.buildCustomBadges` | `projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown-groups.service.ts:114` |
| `MarkdownGroupsService.buildJupyterGroup` | 3 | `MarkdownBadgeService.buildGroup`, `MarkdownBadgeService.buildBadge`, `MarkdownBadgeService.buildCustomBadges` | `projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown-groups.service.ts:139` |
| `MarkdownGroupsService.buildMarkdownGroup` | 3 | `MarkdownBadgeService.buildGroup`, `MarkdownBadgeService.buildBadge`, `MarkdownBadgeService.buildCustomBadges` | `projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown-groups.service.ts:200` |
| `MarkdownGroupsService.buildPythonGroup` | 3 | `MarkdownBadgeService.buildGroup`, `MarkdownBadgeService.buildBadge`, `MarkdownBadgeService.buildCustomBadges` | `projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown-groups.service.ts:237` |
| `MarkdownGroupsService.buildShellGroup` | 3 | `MarkdownBadgeService.buildGroup`, `MarkdownBadgeService.buildBadge`, `MarkdownBadgeService.buildCustomBadges` | `projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown-groups.service.ts:270` |
| `MarkdownGroupsService.buildSqlGroup` | 3 | `MarkdownBadgeService.buildGroup`, `MarkdownBadgeService.buildBadge`, `MarkdownBadgeService.buildCustomBadges` | `projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown-groups.service.ts:310` |
| `MarkdownGroupsService.buildTomlGroup` | 3 | `MarkdownBadgeService.buildGroup`, `MarkdownBadgeService.buildBadge`, `MarkdownBadgeService.buildCustomBadges` | `projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown-groups.service.ts:334` |
| `MarkdownGroupsService.buildTypescriptGroup` | 3 | `MarkdownBadgeService.buildGroup`, `MarkdownBadgeService.buildBadge`, `MarkdownBadgeService.buildCustomBadges` | `projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown-groups.service.ts:354` |
| `MarkdownGroupsService.buildYamlGroup` | 3 | `MarkdownBadgeService.buildGroup`, `MarkdownBadgeService.buildBadge`, `MarkdownBadgeService.buildCustomBadges` | `projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown-groups.service.ts:373` |
| `MarkdownService.sync` | 3 | `MarkdownService.scopeCustomStatistics`, `MarkdownService.renderDocument`, `MarkdownService.buildAnchorHelpers` | `projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown.service.ts:260` |
| `DeliveryService.deliverConsole` | 3 | `JsonService.render`, `MarkdownService.renderBlock`, `DeliveryService.readTargetSizes` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/delivery.service.ts:35` |
| `DeliveryService.deliverMarkdown` | 3 | `DeliveryService.touchesFiles`, `MarkdownService.sync`, `DeliveryService.readTargetSizes` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/delivery.service.ts:84` |
| `DeliveryService.deliver` | 3 | `DeliveryService.deliverConsole`, `DeliveryService.deliverJson`, `DeliveryService.deliverMarkdown` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/delivery.service.ts:133` |
| `DocumentsService.emit` | 3 | `DocumentsService.wrap`, `DocumentsService.readDocument`, `DocumentsService.splice` | `projects/ic-suite/codometer/codometer-output/src/modules/documents/documents.service.ts:43` |
| `ReportService.buildMetrics` | 3 | `ReportService.buildMetricName`, `ReportService.map(…)`, `ReportService.readUnit` | `projects/ic-suite/codometer/codometer-output/src/modules/report/report.service.ts:48` |
| `ChangesService.readBaseline` | 2 | `ChangesService.readReport`, `ChangesService.map(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/changes/changes.service.ts:124` |
| `ChangesService.readBreach` | 2 | `ChangesService.filter(…)`, `ChangesService.some(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/changes/changes.service.ts:141` |
| `ChangesService.readGoverningLimit` | 2 | `ChangesService.filter(…)`, `ChangesService.map(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/changes/changes.service.ts:156` |
| `ChangesService.readReport` | 2 | `ChangesService.parseReport`, `ChangesService.flatMap(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/changes/changes.service.ts:195` |
| `RenderFormatService.formatValue` | 2 | `RenderFormatService.formatBytes`, `RenderFormatService.formatCount` | `projects/ic-suite/codometer/codometer-output/src/modules/render/render-format.service.ts:45` |
| `RenderService.readProjects` | 2 | `RenderService.map(…)`, `RenderService.map(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render/render.service.ts:53` |
| `RenderService.renderComparison` | 2 | `RenderService.readProjectsLackingBaseline`, `RenderService.listProjects` | `projects/ic-suite/codometer/codometer-output/src/modules/render/render.service.ts:85` |
| `RenderService.filter(…)` | 2 | `RenderService.hasChanged`, `RenderService.lacksBaseline` | `projects/ic-suite/codometer/codometer-output/src/modules/render/render.service.ts:135` |
| `ConfigurationListingService.formatLimitValue` | 2 | `RenderFormatService.formatBytes`, `RenderFormatService.formatCount` | `projects/ic-suite/codometer/codometer-output/src/modules/configuration-listing/configuration-listing.service.ts:81` |
| `ConfigurationListingService.describeConfigurations` | 2 | `ConfigurationListingService.findConfigurationFiles`, `ConfigurationListingService.describeConfiguration` | `projects/ic-suite/codometer/codometer-output/src/modules/configuration-listing/configuration-listing.service.ts:118` |
| `JsonService.sync` | 2 | `JsonService.render`, `JsonService.readExisting` | `projects/ic-suite/codometer/codometer-output/src/modules/json/json.service.ts:54` |
| `MarkdownBadgeService.buildCustomBadges` | 2 | `MarkdownBadgeService.map(…)`, `MarkdownBadgeService.filter(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown-badge.service.ts:53` |
| `MarkdownBadgeService.buildCustomGroup` | 2 | `MarkdownBadgeService.buildCustomBadges`, `MarkdownBadgeService.buildGroup` | `projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown-badge.service.ts:67` |
| `MarkdownBadgeService.buildCustomStatisticInstancesSection` | 2 | `MarkdownBadgeService.map(…)`, `MarkdownBadgeService.filter(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown-badge.service.ts:80` |
| `MarkdownBadgeService.map(…)` | 2 | `MarkdownBadgeService.map(…)`, `MarkdownBadgeService.buildGroup` | `projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown-badge.service.ts:85` |
| `MarkdownBadgeService.buildTargetsGroup` | 2 | `MarkdownBadgeService.buildGroup`, `MarkdownBadgeService.map(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown-badge.service.ts:129` |
| `MarkdownBadgeService.map(…)` | 2 | `MarkdownBadgeService.buildBadge`, `MarkdownBadgeService.formatTargetSize` | `projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown-badge.service.ts:140` |
| `MarkdownGroupsService.buildJavascriptGroup` | 2 | `MarkdownBadgeService.buildGroup`, `MarkdownBadgeService.buildBadge` | `projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown-groups.service.ts:80` |
| `MarkdownService.scopeCustomStatistics` | 2 | `MarkdownService.map(…)`, `MarkdownService.filter(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown.service.ts:135` |
| `MarkdownService.renderBadges` | 2 | `MarkdownService.renderDocument`, `MarkdownService.scopeCustomStatistics` | `projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown.service.ts:216` |
| `MarkdownService.renderBlock` | 2 | `MarkdownService.wrapInAnchors`, `MarkdownService.renderBadges` | `projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown.service.ts:228` |
| `MarkdownService.renderDocument` | 2 | `MarkdownService.buildBadgeGroups`, `MarkdownBadgeService.buildCustomStatisticInstancesSection` | `projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown.service.ts:238` |
| `DeliveryService.deliverJson` | 2 | `DeliveryService.touchesFiles`, `JsonService.sync` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/delivery.service.ts:62` |
| `DestinationsService.resolveMarkdown` | 2 | `DestinationsService.findConfiguredOutput`, `DestinationsService.resolvePath` | `projects/ic-suite/codometer/codometer-output/src/modules/destinations/destinations.service.ts:98` |
| `DestinationsService.listOutputPaths` | 2 | `DestinationsService.map(…)`, `DestinationsService.filter(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/destinations/destinations.service.ts:167` |
| `DestinationsService.resolveDestinations` | 2 | `DestinationsService.resolveJson`, `DestinationsService.resolveMarkdown` | `projects/ic-suite/codometer/codometer-output/src/modules/destinations/destinations.service.ts:195` |
| `ReportService.build` | 2 | `ReportService.indexLimits`, `ReportService.buildMetrics` | `projects/ic-suite/codometer/codometer-output/src/modules/report/report.service.ts:105` |
| `ChangesService.map(…)` | 1 | `ChangesService.buildMeasuredRow` | `projects/ic-suite/codometer/codometer-output/src/modules/changes/changes.service.ts:90` |
| `ChangesService.readLabel` | 1 | `ChangesService.find(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/changes/changes.service.ts:167` |
| `ChangesService.readMetrics` | 1 | `ChangesService.map(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/changes/changes.service.ts:174` |
| `ChangesService.flatMap(…)` | 1 | `ChangesService.readMetrics` | `projects/ic-suite/codometer/codometer-output/src/modules/changes/changes.service.ts:216` |
| `ChangesService.map(…)` | 1 | `ChangesService.collectProjectRows` | `projects/ic-suite/codometer/codometer-output/src/modules/changes/changes.service.ts:250` |
| `RenderFormatService.formatDelta` | 1 | `RenderFormatService.formatValue` | `projects/ic-suite/codometer/codometer-output/src/modules/render/render-format.service.ts:38` |
| `RenderService.readIsOpen` | 1 | `RenderService.some(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render/render.service.ts:45` |
| `RenderService.filter(…)` | 1 | `RenderService.every(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render/render.service.ts:66` |
| `RenderService.every(…)` | 1 | `RenderService.lacksBaseline` | `projects/ic-suite/codometer/codometer-output/src/modules/render/render.service.ts:66` |
| `RenderService.renderFailures` | 1 | `RenderService.map(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render/render.service.ts:110` |
| `RenderService.every(…)` | 1 | `RenderService.lacksBaseline` | `projects/ic-suite/codometer/codometer-output/src/modules/render/render.service.ts:133` |
| `RenderService.map(…)` | 1 | `RenderService.renderRow` | `projects/ic-suite/codometer/codometer-output/src/modules/render/render.service.ts:152` |
| `RenderService.listProjects` | 1 | `RenderService.map(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/render/render.service.ts:199` |
| `RenderService.flatMap(…)` | 1 | `RenderService.renderProject` | `projects/ic-suite/codometer/codometer-output/src/modules/render/render.service.ts:219` |
| `ConfigurationListingService.describeConfiguration` | 1 | `ConfigurationService.loadConfigurationFile` | `projects/ic-suite/codometer/codometer-output/src/modules/configuration-listing/configuration-listing.service.ts:51` |
| `ConfigurationListingService.resolveWalkExclusions` | 1 | `ConfigurationService.loadConfigurationFile` | `projects/ic-suite/codometer/codometer-output/src/modules/configuration-listing/configuration-listing.service.ts:90` |
| `ConfigurationListingService.toLimitRows` | 1 | `ConfigurationListingService.flatMap(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/configuration-listing/configuration-listing.service.ts:161` |
| `ConfigurationListingService.flatMap(…)` | 1 | `ConfigurationListingService.map(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/configuration-listing/configuration-listing.service.ts:164` |
| `ConfigurationListingService.map(…)` | 1 | `ConfigurationListingService.formatLimitValue` | `projects/ic-suite/codometer/codometer-output/src/modules/configuration-listing/configuration-listing.service.ts:165` |
| `RenderConfigurationService.map(…)` | 1 | `RenderConfigurationService.renderRow` | `projects/ic-suite/codometer/codometer-output/src/modules/configuration-listing/render-configuration.service.ts:68` |
| `RenderConfigurationService.map(…)` | 1 | `RenderConfigurationService.renderDirectory` | `projects/ic-suite/codometer/codometer-output/src/modules/configuration-listing/render-configuration.service.ts:135` |
| `MarkdownBadgeService.buildBadge` | 1 | `MarkdownBadgeService.encodeValue` | `projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown-badge.service.ts:42` |
| `MarkdownBadgeService.map(…)` | 1 | `MarkdownBadgeService.buildBadge` | `projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown-badge.service.ts:59` |
| `MarkdownBadgeService.map(…)` | 1 | `MarkdownBadgeService.locateInstance` | `projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown-badge.service.ts:87` |
| `MarkdownBadgeService.formatTargetSize` | 1 | `RenderFormatService.formatBytes` | `projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown-badge.service.ts:163` |
| `MarkdownService.syncAnchoredBlock` | 1 | `MarkdownService.syncAnchoredBlock` | `projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown.service.ts:63` |
| `MarkdownService.wrapInAnchors` | 1 | `MarkdownService.wrapInAnchors` | `projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown.service.ts:70` |
| `MarkdownService.buildBlockRegex` | 1 | `MarkdownService.escapeRegex` | `projects/ic-suite/codometer/codometer-output/src/modules/markdown/markdown.service.ts:105` |
| `DeliveryService.readTargetSizes` | 1 | `DeliveryService.flatMap(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/delivery/delivery.service.ts:109` |
| `DestinationsService.findConfiguredOutput` | 1 | `DestinationsService.find(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/destinations/destinations.service.ts:39` |
| `DestinationsService.resolveJson` | 1 | `DestinationsService.findConfiguredOutput` | `projects/ic-suite/codometer/codometer-output/src/modules/destinations/destinations.service.ts:50` |
| `DestinationsService.resolveConsoleMarkdown` | 1 | `DestinationsService.resolveMarkdown` | `projects/ic-suite/codometer/codometer-output/src/modules/destinations/destinations.service.ts:186` |
| `DestinationsService.selectScope` | 1 | `DestinationsService.some(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/destinations/destinations.service.ts:213` |
| `DocumentsService.splice` | 1 | `DocumentsService.filter(…)` | `projects/ic-suite/codometer/codometer-output/src/modules/documents/documents.service.ts:80` |
| `ReportService.map(…)` | 1 | `ReportService.buildLimit` | `projects/ic-suite/codometer/codometer-output/src/modules/report/report.service.ts:60` |
| `ReportService.indexLimits` | 1 | `ReportService.buildMetricName` | `projects/ic-suite/codometer/codometer-output/src/modules/report/report.service.ts:76` |

</details>
<!-- callidescope:end -->
