<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/callidescope/callidescope-output`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 163 |
| Files | 39 |
| Calls traced | 173 |
| Call stacks | 2 |
| Deepest stack | 4 |
| Stacks through recursion | 0 |
| Unfollowable calls | 1 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 13 |
| `maximumCallableBreadth` | 7 |

### Call stacks (depth)

**1. `OutputMarkdownService.syncAnchoredBlock`** — depth ≥ 4 · orphan-root

```text
🚀 OutputMarkdownService.syncAnchoredBlock(…): boolean [projects/ic-suite/callidescope/callidescope-output/src/modules/output-markdown/output-markdown.service.ts:148]
  └─> OutputMarkdownService.syncAnchoredBlock(args: SyncAnchoredBlockArguments): boolean [projects/ic-suite/callidescope/callidescope-output/src/modules/output-markdown/output-markdown.service.ts:190]
     ↳ Splices the anchored block into a file, appending or creating it as needed, and in check mode only reports drift.
    └─> OutputMarkdownService.buildBlockPattern(destination: SyncAnchoredBlockArguments["destination"]): RegExp [projects/ic-suite/callidescope/callidescope-output/src/modules/output-markdown/output-markdown.service.ts:53]
       ↳ Builds the pattern matching everything between the two anchors.
      └─> OutputMarkdownService.escapePattern(value: string): string [projects/ic-suite/callidescope/callidescope-output/src/modules/output-markdown/output-markdown.service.ts:62]
         ↳ Escapes a marker so it can sit inside a pattern.
```

**2. `OutputMarkdownService.wrapInAnchors`** — depth 2 · orphan-root

```text
🚀 OutputMarkdownService.wrapInAnchors(override: string | undefined): string [projects/ic-suite/callidescope/callidescope-output/src/modules/output-markdown/output-markdown.service.ts:155]
  └─> OutputMarkdownService.wrapInAnchors(args: WrapInAnchorsArguments): string [projects/ic-suite/callidescope/callidescope-output/src/modules/output-markdown/output-markdown.service.ts:220]
     ↳ Wraps content in the configured anchors.
```

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `MarkdownReportService.renderRun` | 7 | `MarkdownReportService.subsectionPrefix`, `WorkspaceReportService.buildRows`, `MarkdownReportService.renderSummaryTable`, `WorkspaceReportService.renderProjectIndex`, `WorkspaceReportService.renderHeadroom`, `MarkdownReportService.renderStacksAs`, `MarkdownReportService.renderRunBreadthAndFindings` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:355` |
| `MarkdownReportService.renderProjectSection` | 5 | `MarkdownReportService.renderSummaryTable`, `MarkdownReportService.renderProjectLimits`, `WorkspaceReportService.limitsFor`, `MarkdownReportService.renderStacksAs`, `MarkdownReportService.renderCallableBreadths` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:313` |
| `OutputMarkdownService.syncAnchoredBlock` | 5 | `MissingMarkdownPathError.constructor`, `OutputMarkdownService.readExisting`, `OutputMarkdownService.wrapInAnchors`, `OutputMarkdownService.buildBlockPattern`, `OutputMarkdownService.spliceBlock` | `projects/ic-suite/callidescope/callidescope-output/src/modules/output-markdown/output-markdown.service.ts:190` |

<details>
<summary>81 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `ReportFindingsService.reportReactResults` | 5 | `ReportFindingsService.filter(…)`, `ReportFindingsService.filter(…)`, `ReportFindingsService.map(…)`, `ReportFindingsService.map(…)`, `ReportFindingsService.some(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report-findings/report-findings.service.ts:64` |
| `ReportFindingsService.reportFindings` | 5 | `ReportFindingsService.reportStaleness`, `ReportFindingsService.reportDeepStacks`, `ReportFindingsService.reportReactResults`, `ReportFindingsService.reportWideCallables`, `ReportFindingsService.reportEmptyTrace` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report-findings/report-findings.service.ts:149` |
| `AddressReportService.renderBreadthDiagram` | 4 | `AddressReportService.toFrame`, `AddressReportService.map(…)`, `AddressReportService.map(…)`, `MermaidReportService.renderStacks` | `projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:60` |
| `ProjectReportsService.buildSummary` | 4 | `ProjectReportsService.filter(…)`, `ProjectReportsService.filter(…)`, `ProjectReportsService.reduce(…)`, `ProjectReportsService.filter(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:133` |
| `ProjectReportsService.build` | 4 | `ProjectReportsService.buildStacks`, `ProjectReportsService.buildCallableBreadths`, `ProjectReportsService.countReactResultsByProject`, `ProjectReportsService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:275` |
| `ProjectReportsService.findOwnedFindings` | 4 | `ProjectReportsService.filter(…)`, `ProjectReportsService.filter(…)`, `ProjectReportsService.findDeepStacks`, `ProjectReportsService.findWideCallables` | `projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:332` |
| `WriteDestinationsService.syncDestinations` | 4 | `OutputJsonService.sync`, `OutputMarkdownService.sync`, `MarkdownReportService.renderRun`, `WriteDestinationsService.syncProjectDestinations` | `projects/ic-suite/callidescope/callidescope-output/src/modules/write-destinations/write-destinations.service.ts:110` |
| `MermaidReportService.renderStacks` | 3 | `MermaidReportService.countNewCallables`, `MermaidReportService.addStack`, `MermaidReportService.renderDiagram` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/mermaid-report.service.ts:173` |
| `ReportService.renderFrame` | 3 | `ReportService.renderSignature`, `ReportService.renderMarkers`, `ReportService.shortenSummary` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:44` |
| `WorkspaceReportService.renderProjectIndex` | 3 | `WorkspaceReportService.buildRows`, `WorkspaceReportService.some(…)`, `WorkspaceReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/workspace-report.service.ts:147` |
| `MarkdownReportService.renderCallableBreadths` | 3 | `MarkdownReportService.renderTable`, `MarkdownReportService.map(…)`, `MarkdownReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:61` |
| `MarkdownReportService.renderReactResults` | 3 | `MarkdownReportService.map(…)`, `MermaidReportService.renderReactResults`, `MarkdownReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:136` |
| `MarkdownReportService.renderFindings` | 3 | `MarkdownReportService.renderStacks`, `MarkdownReportService.renderWideCallableLines`, `MarkdownReportService.renderReactResults` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:283` |
| `AddressReportService.renderBreadth` | 3 | `AddressReportService.buildBreadthPayload`, `AddressReportService.renderBreadthDiagram`, `AddressReportService.renderReferenceTable` | `projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:152` |
| `AddressReportService.renderDepth` | 3 | `AddressReportService.buildDepthPayload`, `MermaidReportService.renderStacks`, `AddressReportService.renderDepthStacks` | `projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:203` |
| `OutputMarkdownService.spliceBlock` | 3 | `OutputMarkdownService.replace(…)`, `OutputMarkdownService.appendBlock`, `OutputMarkdownService.replaceOrphanedBlock` | `projects/ic-suite/callidescope/callidescope-output/src/modules/output-markdown/output-markdown.service.ts:110` |
| `ProjectReportsService.map(…)` | 3 | `ProjectReportsService.toSorted(…)`, `ProjectReportsService.toSorted(…)`, `ProjectReportsService.buildSummary` | `projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:283` |
| `MermaidReportService.countNewCallables` | 2 | `MermaidReportService.filter(…)`, `MermaidReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/mermaid-report.service.ts:85` |
| `MermaidReportService.renderReactResults` | 2 | `MermaidReportService.renderStacks`, `MermaidReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/mermaid-report.service.ts:164` |
| `WorkspaceReportService.buildRows` | 2 | `WorkspaceReportService.map(…)`, `WorkspaceReportService.toSorted(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/workspace-report.service.ts:86` |
| `WorkspaceReportService.map(…)` | 2 | `WorkspaceReportService.limitsFor`, `WorkspaceReportService.widestBreadth` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/workspace-report.service.ts:87` |
| `WorkspaceReportService.renderHeadroom` | 2 | `WorkspaceReportService.map(…)`, `WorkspaceReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/workspace-report.service.ts:126` |
| `MarkdownReportService.toRow` | 2 | `MarkdownReportService.tableCell`, `MarkdownReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:67` |
| `MarkdownReportService.map(…)` | 2 | `MarkdownReportService.renderReactResultLabel`, `ReportService.renderRenderStackTree` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:155` |
| `MarkdownReportService.renderRunBreadthAndFindings` | 2 | `MarkdownReportService.renderCallableBreadths`, `MarkdownReportService.renderReactResults` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:168` |
| `MarkdownReportService.renderStacksAs` | 2 | `MermaidReportService.renderStacks`, `MarkdownReportService.renderStacks` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:213` |
| `AddressReportService.renderBreadthReports` | 2 | `AddressReportService.map(…)`, `AddressReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:188` |
| `AddressReportService.renderDepthReports` | 2 | `AddressReportService.map(…)`, `AddressReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:249` |
| `OutputJsonService.sync` | 2 | `OutputJsonService.buildReport`, `OutputJsonService.readExisting` | `projects/ic-suite/callidescope/callidescope-output/src/modules/output-json/output-json.service.ts:60` |
| `OutputMarkdownService.sync` | 2 | `OutputMarkdownService.syncAnchoredBlock`, `OutputMarkdownService.buildHelpers` | `projects/ic-suite/callidescope/callidescope-output/src/modules/output-markdown/output-markdown.service.ts:164` |
| `ProjectReportsService.buildCallableBreadths` | 2 | `ProjectReportsService.flatMap(…)`, `SignaturesService.read` | `projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:47` |
| `ProjectReportsService.buildStacks` | 2 | `ProjectReportsService.readDepth`, `PathsService.buildDeepestPath` | `projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:87` |
| `ProjectReportsService.findProjectDeepStacks` | 2 | `ProjectReportsService.map(…)`, `ProjectReportsService.filter(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:191` |
| `ProjectReportsService.findProjectWideCallables` | 2 | `ProjectReportsService.map(…)`, `ProjectReportsService.filter(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:206` |
| `ProjectReportsService.findReactResultOwner` | 2 | `ProjectReportsService.toSorted(…)`, `ProjectReportsService.filter(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:222` |
| `ProjectReportsService.findDeepStacks` | 2 | `ProjectReportsService.toSorted(…)`, `ProjectReportsService.flatMap(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:311` |
| `ProjectReportsService.flatMap(…)` | 2 | `ProjectReportsService.findProjectDeepStacks`, `ProjectReportsService.readProjectLimits` | `projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:316` |
| `ProjectReportsService.filter(…)` | 2 | `ProjectReportsService.findReactResultOwner`, `ProjectReportsService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:336` |
| `ProjectReportsService.findWideCallables` | 2 | `ProjectReportsService.toSorted(…)`, `ProjectReportsService.flatMap(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:372` |
| `ProjectReportsService.flatMap(…)` | 2 | `ProjectReportsService.findProjectWideCallables`, `ProjectReportsService.readProjectLimits` | `projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:377` |
| `ReportFindingsService.reportDeepStacks` | 2 | `ReportFindingsService.map(…)`, `ReportFindingsService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report-findings/report-findings.service.ts:31` |
| `ReportFindingsService.reportWideCallables` | 2 | `ReportFindingsService.map(…)`, `ReportFindingsService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report-findings/report-findings.service.ts:123` |
| `WriteDestinationsService.syncProjectSections` | 2 | `OutputMarkdownService.sync`, `MarkdownReportService.renderProjectSection` | `projects/ic-suite/callidescope/callidescope-output/src/modules/write-destinations/write-destinations.service.ts:69` |
| `MermaidReportService.addFrame` | 1 | `MermaidReportService.renderLabel` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/mermaid-report.service.ts:34` |
| `MermaidReportService.addStack` | 1 | `MermaidReportService.addFrame` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/mermaid-report.service.ts:62` |
| `MermaidReportService.renderReactResultAsStack` | 1 | `MermaidReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/mermaid-report.service.ts:110` |
| `MermaidReportService.map(…)` | 1 | `MermaidReportService.renderReactResultFrame` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/mermaid-report.service.ts:112` |
| `MermaidReportService.map(…)` | 1 | `MermaidReportService.renderReactResultAsStack` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/mermaid-report.service.ts:166` |
| `ReportService.shortenSummary` | 1 | `ReportService.readFirstSentence` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:84` |
| `ReportService.renderRenderStackTree` | 1 | `ReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:105` |
| `ReportService.renderStackTree` | 1 | `ReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:121` |
| `ReportService.map(…)` | 1 | `ReportService.renderFrame` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:123` |
| `WorkspaceReportService.widestBreadth` | 1 | `WorkspaceReportService.reduce(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/workspace-report.service.ts:73` |
| `WorkspaceReportService.map(…)` | 1 | `WorkspaceReportService.bucketFor` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/workspace-report.service.ts:127` |
| `WorkspaceReportService.map(…)` | 1 | `WorkspaceReportService.filter(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/workspace-report.service.ts:133` |
| `MarkdownReportService.map(…)` | 1 | `MarkdownReportService.tableCell` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:68` |
| `MarkdownReportService.map(…)` | 1 | `MarkdownReportService.toRow` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:73` |
| `MarkdownReportService.map(…)` | 1 | `MarkdownReportService.toRow` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:88` |
| `MarkdownReportService.renderProjectLimits` | 1 | `MarkdownReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:107` |
| `MarkdownReportService.map(…)` | 1 | `MarkdownReportService.renderLimitCell` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:111` |
| `MarkdownReportService.map(…)` | 1 | `MarkdownReportService.renderReactResultLabel` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:140` |
| `MarkdownReportService.renderStack` | 1 | `ReportService.renderStackTree` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:196` |
| `MarkdownReportService.renderWideCallableLines` | 1 | `MarkdownReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:254` |
| `MarkdownReportService.renderStacks` | 1 | `MarkdownReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:402` |
| `MarkdownReportService.map(…)` | 1 | `MarkdownReportService.renderStack` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:407` |
| `AddressReportService.map(…)` | 1 | `AddressReportService.toFrame` | `projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:71` |
| `AddressReportService.map(…)` | 1 | `AddressReportService.toFrame` | `projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:74` |
| `AddressReportService.renderDepthStacks` | 1 | `AddressReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:83` |
| `AddressReportService.map(…)` | 1 | `ReportService.renderStackTree` | `projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:94` |
| `AddressReportService.renderReferenceTable` | 1 | `AddressReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:115` |
| `AddressReportService.map(…)` | 1 | `AddressReportService.buildBreadthPayload` | `projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:191` |
| `AddressReportService.map(…)` | 1 | `AddressReportService.renderBreadth` | `projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:198` |
| `AddressReportService.map(…)` | 1 | `AddressReportService.buildDepthPayload` | `projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:252` |
| `AddressReportService.map(…)` | 1 | `AddressReportService.renderDepth` | `projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:259` |
| `OutputMarkdownService.buildBlockPattern` | 1 | `OutputMarkdownService.escapePattern` | `projects/ic-suite/callidescope/callidescope-output/src/modules/output-markdown/output-markdown.service.ts:53` |
| `OutputMarkdownService.syncAnchoredBlock` | 1 | `OutputMarkdownService.syncAnchoredBlock` | `projects/ic-suite/callidescope/callidescope-output/src/modules/output-markdown/output-markdown.service.ts:148` |
| `OutputMarkdownService.wrapInAnchors` | 1 | `OutputMarkdownService.wrapInAnchors` | `projects/ic-suite/callidescope/callidescope-output/src/modules/output-markdown/output-markdown.service.ts:155` |
| `ProjectReportsService.filter(…)` | 1 | `ProjectReportsService.some(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:150` |
| `ProjectReportsService.findUnreadProjects` | 1 | `ProjectReportsService.filter(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:356` |
| `ProjectReportsService.filter(…)` | 1 | `ProjectReportsService.find(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:362` |
| `WriteDestinationsService.syncProjectDestinations` | 1 | `WriteDestinationsService.syncProjectSections` | `projects/ic-suite/callidescope/callidescope-output/src/modules/write-destinations/write-destinations.service.ts:42` |

</details>
<!-- callidescope:end -->
