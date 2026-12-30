<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/codependix/codependix-output`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 139 |
| Files | 35 |
| Calls traced | 165 |
| Call stacks | 0 |
| Deepest stack | 0 |
| Stacks through recursion | 0 |
| Unfollowable calls | 1 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 12 |
| `maximumCallableBreadth` | 7 |

### Call stacks (depth)

None.

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `AnchorsService.replaceAnchorContent` | 6 | `AnchorsService.hasAnchor`, `AnchorNotFoundError.constructor`, `buildStartMarker`, `buildEndMarker`, `AnchorsService.replace(…)`, `AnchorsService.buildAnchorPattern` | `projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.service.ts:144` |
| `BoundaryOutcomeReportService.renderMarkdown` | 6 | `BoundaryOutcomeReportService.findWorkspaceFailures`, `BoundaryOutcomeReportService.flatMap(…)`, `BoundaryOutcomeReportService.flatMap(…)`, `BoundaryOutcomeReportService.findProjectFailures`, `BoundaryOutcomeReportService.renderWorkspaceGroup`, `BoundaryOutcomeReportService.map(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:215` |
| `BoundaryOutcomeReportService.renderProjectGroup` | 5 | `BoundaryOutcomeReportService.map(…)`, `BoundaryOutcomeReportService.filter(…)`, `BoundaryOutcomeReportService.map(…)`, `BoundaryOutcomeReportService.filter(…)`, `BoundaryOutcomeReportService.findProjectFailures` | `projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:111` |

<details>
<summary>79 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `MermaidService.renderNeighborhood` | 5 | `MermaidService.sortNames`, `MermaidService.map(…)`, `MermaidService.map(…)`, `MermaidService.toProjectIdentifier`, `MermaidService.some(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:159` |
| `ReportingService.reportBoundaries` | 5 | `ReportingService.filterVerdict`, `BoundaryOutcomeReportService.renderFailures`, `BoundaryReportService.renderSummary`, `BoundaryReportService.renderViolations`, `ReportingService.reportBoundaryNotes` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/reporting.service.ts:81` |
| `AnchorsService.insertAnchorSection` | 4 | `AnchorsService.wrapInAnchors`, `AnchorsService.escapeForPattern`, `AnchorsService.appendCodependixSection`, `AnchorsService.insertIntoCodependixSection` | `projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.service.ts:115` |
| `CombinedOutputService.writeCombined` | 4 | `CombinedOutputService.printConsole`, `CombinedOutputService.writeFile`, `CombinedOutputService.renderJson`, `CombinedOutputService.renderMarkdown` | `projects/ic-suite/codependix/codependix-output/src/modules/combined-output/combined-output.service.ts:159` |
| `DeliveryService.checkAnchoredMarkdown` | 4 | `AnchorNotFoundError.constructor`, `AnchorsService.hasAnchor`, `AnchorsService.checkAnchor`, `DeliveryService.classifyDifference` | `projects/ic-suite/codependix/codependix-output/src/modules/delivery/delivery.service.ts:51` |
| `DeliveryService.deliverMarkdown` | 4 | `DeliveryService.readFileOrEmpty`, `DeliveryService.classifyDifference`, `DeliveryService.checkAnchoredMarkdown`, `DeliveryService.writeAnchoredMarkdown` | `projects/ic-suite/codependix/codependix-output/src/modules/delivery/delivery.service.ts:168` |
| `DeliveryService.spliceAnchorThroughDescriptor` | 4 | `AnchorsService.hasAnchor`, `DeliveryService.writeAutoCreatedAnchorSection`, `AnchorsService.replaceAnchorContent`, `DeliveryService.overwriteDescriptor` | `projects/ic-suite/codependix/codependix-output/src/modules/delivery/delivery.service.ts:309` |
| `DeliveryService.deliverGraphOutput` | 4 | `DeliveryService.resolveJsonDelivery`, `DeliveryService.resolveMarkdownDelivery`, `DeliveryService.deliverJson`, `DeliveryService.deliverMarkdown` | `projects/ic-suite/codependix/codependix-output/src/modules/delivery/delivery.service.ts:403` |
| `AnchorsService.buildAnchorPattern` | 3 | `AnchorsService.escapeForPattern`, `buildStartMarker`, `buildEndMarker` | `projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.service.ts:47` |
| `CombinedOutputService.renderMarkdown` | 3 | `AnchorsService.insertAnchorSection`, `BoundaryOutcomeReportService.renderMarkdown`, `BoundaryOutcomeReportService.buildReport` | `projects/ic-suite/codependix/codependix-output/src/modules/combined-output/combined-output.service.ts:86` |
| `DeliveryService.writeAutoCreatedAnchorSection` | 3 | `AnchorNotFoundError.constructor`, `AnchorsService.insertAnchorSection`, `DeliveryService.overwriteDescriptor` | `projects/ic-suite/codependix/codependix-output/src/modules/delivery/delivery.service.ts:372` |
| `MermaidService.renderWorkspaceGraph` | 3 | `MermaidService.map(…)`, `MermaidService.map(…)`, `MermaidService.some(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:239` |
| `PathReportService.renderMermaidSection` | 3 | `buildNoPathMessage`, `PathReportService.map(…)`, `PathReportService.toMermaidId` | `projects/ic-suite/codependix/codependix-output/src/modules/path-report/path-report.service.ts:73` |
| `ReportingService.reportOutcome` | 3 | `ReportingService.filter(…)`, `ReportingService.map(…)`, `ReportingService.flatMap(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/reporting.service.ts:135` |
| `ReportingService.reportPassOutcomes` | 3 | `ReportingService.reportOutcome`, `ReportingService.reportBoundaries`, `ReportingService.map(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/reporting.service.ts:177` |
| `AnchorsService.checkAnchor` | 2 | `AnchorsService.extractAnchorContent`, `AnchorNotFoundError.constructor` | `projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.service.ts:85` |
| `AnchorsService.wrapInAnchors` | 2 | `buildStartMarker`, `buildEndMarker` | `projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.service.ts:162` |
| `BoundaryOutcomeReportService.map(…)` | 2 | `BoundaryOutcomeReportService.renderBullet`, `BoundaryOutcomeReportService.renderViolation` | `projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:119` |
| `BoundaryOutcomeReportService.map(…)` | 2 | `BoundaryOutcomeReportService.renderBullet`, `BoundaryOutcomeReportService.renderFailure` | `projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:124` |
| `BoundaryOutcomeReportService.renderWorkspaceGroup` | 2 | `BoundaryOutcomeReportService.map(…)`, `BoundaryOutcomeReportService.findWorkspaceFailures` | `projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:155` |
| `BoundaryOutcomeReportService.map(…)` | 2 | `BoundaryOutcomeReportService.renderBullet`, `BoundaryOutcomeReportService.renderFailure` | `projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:156` |
| `BoundaryOutcomeReportService.buildReport` | 2 | `BoundaryOutcomeReportService.map(…)`, `BoundaryOutcomeReportService.map(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:172` |
| `CombinedOutputService.printConsole` | 2 | `CombinedOutputService.renderJson`, `CombinedOutputService.renderMarkdown` | `projects/ic-suite/codependix/codependix-output/src/modules/combined-output/combined-output.service.ts:49` |
| `CombinedOutputService.resolveFormat` | 2 | `CombinedOutputService.find(…)`, `CombinedOutputService.map(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/combined-output/combined-output.service.ts:133` |
| `DeliveryService.deliverJson` | 2 | `DeliveryService.readFileOrEmpty`, `DeliveryService.classifyDifference` | `projects/ic-suite/codependix/codependix-output/src/modules/delivery/delivery.service.ts:135` |
| `DeliveryService.writeAnchoredMarkdown` | 2 | `DeliveryService.openAnchoredMarkdown`, `DeliveryService.spliceAnchorThroughDescriptor` | `projects/ic-suite/codependix/codependix-output/src/modules/delivery/delivery.service.ts:341` |
| `MermaidService.renderFileImportsWorkspaceGraph` | 2 | `MermaidService.map(…)`, `MermaidService.renderFileEdges` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:117` |
| `MermaidService.renderModuleGraph` | 2 | `MermaidService.map(…)`, `MermaidService.map(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:136` |
| `MermaidService.renderNestjsModulesWorkspaceGraph` | 2 | `MermaidService.map(…)`, `MermaidService.map(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:187` |
| `MermaidService.renderPythonImportGraph` | 2 | `MermaidService.map(…)`, `MermaidService.renderFileEdges` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:209` |
| `MermaidService.renderTypescriptImportGraph` | 2 | `MermaidService.map(…)`, `MermaidService.renderFileEdges` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:224` |
| `PathReportService.renderMarkdown` | 2 | `buildNoPathMessage`, `PathReportService.map(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/path-report/path-report.service.ts:39` |
| `PathReportService.render` | 2 | `PathReportService.renderMermaid`, `PathReportService.renderMarkdown` | `projects/ic-suite/codependix/codependix-output/src/modules/path-report/path-report.service.ts:106` |
| `PathReportService.resolveFormat` | 2 | `PathReportService.find(…)`, `PathReportService.map(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/path-report/path-report.service.ts:122` |
| `ReportingService.filterVerdict` | 2 | `ReportingService.filter(…)`, `ReportingService.filter(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/reporting.service.ts:41` |
| `ReportingService.reportBoundaryNotes` | 2 | `BoundaryOutcomeReportService.renderFailures`, `BoundaryReportService.renderNotes` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/reporting.service.ts:59` |
| `AnchorsService.extractAnchorContent` | 1 | `AnchorsService.buildAnchorPattern` | `projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.service.ts:102` |
| `AnchorsService.hasAnchor` | 1 | `AnchorsService.buildAnchorPattern` | `projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.service.ts:107` |
| `BoundaryReportService.describeCharge` | 1 | `BoundaryReportService.isChargedToEveryProject` | `projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:27` |
| `BoundaryReportService.isChargedToEveryProject` | 1 | `BoundaryReportService.every(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:49` |
| `BoundaryReportService.renderNotes` | 1 | `BoundaryReportService.map(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:66` |
| `BoundaryReportService.map(…)` | 1 | `BoundaryReportService.renderViolation` | `projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:67` |
| `BoundaryReportService.renderSummary` | 1 | `BoundaryReportService.map(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:75` |
| `BoundaryReportService.renderViolation` | 1 | `BoundaryReportService.describeCharge` | `projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:90` |
| `BoundaryReportService.renderViolations` | 1 | `BoundaryReportService.map(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:108` |
| `BoundaryReportService.map(…)` | 1 | `BoundaryReportService.renderViolation` | `projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:109` |
| `BoundaryOutcomeReportService.findProjectFailures` | 1 | `BoundaryOutcomeReportService.filter(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:38` |
| `BoundaryOutcomeReportService.filter(…)` | 1 | `BoundaryOutcomeReportService.isWorkspaceWide` | `projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:42` |
| `BoundaryOutcomeReportService.findWorkspaceFailures` | 1 | `BoundaryOutcomeReportService.filter(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:47` |
| `BoundaryOutcomeReportService.filter(…)` | 1 | `BoundaryOutcomeReportService.isWorkspaceWide` | `projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:50` |
| `BoundaryOutcomeReportService.isWorkspaceWide` | 1 | `BoundaryReportService.isChargedToEveryProject` | `projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:56` |
| `BoundaryOutcomeReportService.renderBullet` | 1 | `BoundaryOutcomeReportService.map(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:70` |
| `BoundaryOutcomeReportService.renderFailure` | 1 | `BoundaryReportService.renderViolation` | `projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:86` |
| `BoundaryOutcomeReportService.renderViolation` | 1 | `BoundaryReportService.renderViolation` | `projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:139` |
| `BoundaryOutcomeReportService.renderFailures` | 1 | `BoundaryOutcomeReportService.map(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:202` |
| `BoundaryOutcomeReportService.map(…)` | 1 | `BoundaryOutcomeReportService.renderFailure` | `projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:206` |
| `BoundaryOutcomeReportService.map(…)` | 1 | `BoundaryOutcomeReportService.renderProjectGroup` | `projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:240` |
| `CombinedOutputService.renderJson` | 1 | `BoundaryOutcomeReportService.buildReport` | `projects/ic-suite/codependix/codependix-output/src/modules/combined-output/combined-output.service.ts:62` |
| `DeliveryService.openAnchoredMarkdown` | 1 | `AnchorNotFoundError.constructor` | `projects/ic-suite/codependix/codependix-output/src/modules/delivery/delivery.service.ts:227` |
| `MermaidService.renderFileEdges` | 1 | `MermaidService.map(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:51` |
| `MermaidService.map(…)` | 1 | `MermaidService.toFileIdentifier` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:55` |
| `MermaidService.renderFileNode` | 1 | `MermaidService.toFileIdentifier` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:61` |
| `MermaidService.renderProjectEdge` | 1 | `MermaidService.toProjectIdentifier` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:76` |
| `MermaidService.renderProjectNode` | 1 | `MermaidService.toProjectIdentifier` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:83` |
| `MermaidService.renderQualifiedModuleNode` | 1 | `MermaidService.toQualifiedModuleIdentifier` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:88` |
| `MermaidService.sortNames` | 1 | `MermaidService.toSorted(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:93` |
| `MermaidService.map(…)` | 1 | `MermaidService.renderFileNode` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:127` |
| `MermaidService.map(…)` | 1 | `MermaidService.renderModuleNode` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:145` |
| `MermaidService.map(…)` | 1 | `MermaidService.renderProjectNode` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:172` |
| `MermaidService.map(…)` | 1 | `MermaidService.renderProjectEdge` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:173` |
| `MermaidService.map(…)` | 1 | `MermaidService.renderQualifiedModuleNode` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:197` |
| `MermaidService.map(…)` | 1 | `MermaidService.toQualifiedModuleIdentifier` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:201` |
| `MermaidService.map(…)` | 1 | `MermaidService.renderFileNode` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:217` |
| `MermaidService.map(…)` | 1 | `MermaidService.renderFileNode` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:232` |
| `MermaidService.map(…)` | 1 | `MermaidService.renderProjectNode` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:247` |
| `MermaidService.map(…)` | 1 | `MermaidService.renderProjectEdge` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:250` |
| `PathReportService.renderMermaid` | 1 | `PathReportService.renderMermaidSection` | `projects/ic-suite/codependix/codependix-output/src/modules/path-report/path-report.service.ts:59` |
| `PathReportService.map(…)` | 1 | `PathReportService.toMermaidId` | `projects/ic-suite/codependix/codependix-output/src/modules/path-report/path-report.service.ts:82` |
| `ReportingService.flatMap(…)` | 1 | `ReportingService.map(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/reporting.service.ts:150` |

</details>
<!-- callidescope:end -->
