<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/codependix/codependix-output`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 243 |
| Files | 43 |
| Calls traced | 306 |
| Call stacks | 33 |
| Deepest stack | 12 |
| Stacks through recursion | 0 |
| Unfollowable calls | 2 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 12 |
| `maximumCallableBreadth` | 7 |

### Call stacks (depth)

**1. `CombinedOutputService.writeCombined`** — depth 12 · exported

```text
🚀 CombinedOutputService.writeCombined(args: CombinedOutputRunArguments): void [projects/ic-suite/codependix/codependix-output/src/modules/combined-output/combined-output.service.ts:156]
   ↳ Produces the console print and any JSON or Markdown files a run asked for, even when no graph type is active.
  └─> CombinedOutputService.printConsole(args: CombinedOutputRunArguments): void [projects/ic-suite/codependix/codependix-output/src/modules/combined-output/combined-output.service.ts:46]
     ↳ Prints whatever `--format` asked for. Never touches a file.
    └─> CombinedOutputService.renderMarkdown(args: CombinedOutputRunArguments): string [projects/ic-suite/codependix/codependix-output/src/modules/combined-output/combined-output.service.ts:83]
       ↳ Builds the combined Markdown document's content from every active type, then the boundary report when one was carried.
      └─> BoundaryOutcomeReportService.renderMarkdown(report: BoundaryReport): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:218]
         ↳ Renders a report as Markdown: findings under each charged project, workspace-wide failures once, first.
        └─> BoundaryOutcomeReportService.map(…)(project: string): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:246]
          └─> BoundaryOutcomeReportService.renderProjectGroup(args: { project: string; report: BoundaryReport; }): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:111]
             ↳ The bullets of every finding charged to one project, violations first.
            └─> BoundaryOutcomeReportService.map(…)(violation: BoundaryReportViolation): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:119]
              └─> BoundaryOutcomeReportService.renderViolation(…): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:139]
                 ↳ One violation as the line the log and the Markdown report both print.
                └─> BoundaryReportService.renderViolation(…): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:90]
                   ↳ One violation's log and Markdown line: level, charged projects, message. Defined once so they cannot drift apart.
                  └─> BoundaryReportService.describeCharge(…): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:27]
                     ↳ Words who a finding is charged to.
                    └─> BoundaryReportService.isChargedToEveryProject(…): boolean [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:49]
                       ↳ Whether a charge names every one of several judged projects, compared as sets. One judged project is never "all".
                      └─> BoundaryReportService.every(…)(project: string): boolean [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:58]
```

**2. `ComparisonReportService.render`** — depth ≥ 12 · exported

```text
🚀 ComparisonReportService.render(…): string | undefined [projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:467]
   ↳ A comparison as markdown, never longer than asked: empty when nothing changed, and `undefined` when a limit leaves no…
  └─> ComparisonReportService.listRows(comparison: CodependixComparison): ComparisonRow[] [projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:311]
     ↳ Every row a report can show, the ones that matter most first.
    └─> ComparisonReportService.listCycles(comparison: CodependixComparison): ComparisonRow[] [projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:206]
       ↳ Every cycle that is new, then changed, then gone.
      └─> ComparisonReportService.listNewOrGoneCycles(kind: "created" | "deleted", word: string): ComparisonRow[] [projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:218]
        └─> ComparisonReportService.flatMap(…)(…): ComparisonRow[] [projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:222]
          └─> ComparisonReportService.map(…)(members: readonly MeasuredNode[]): ComparisonRow [projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:223]
            └─> ComparisonReportService.formatMembers(members: readonly MeasuredNode[]): string[] [projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:212]
              └─> ComparisonReportService.map(…)(member: MeasuredNode): string [projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:213]
                └─> ComparisonReportService.formatNode(node: MeasuredNode, { own, projectFiles, repeated }: NamingContext): string [projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:173]
                   ↳ A node by its name, with its project unless that is its section's, and its file if need be.
                  └─> ComparisonReportService.map(…)(place: string): string [projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:188]
                    └─> ComparisonReportService.formatName(name: string): string [projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:160]
                       ↳ A name as HTML code, holding nothing markdown or HTML would read.
                      └─> ComparisonReportService.replaceAll(…)(character: string): string [projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:163]
```

**3. `ReportingService.reportPassOutcomes`** — depth 10 · exported

```text
🚀 ReportingService.reportPassOutcomes(…): boolean [projects/ic-suite/codependix/codependix-output/src/modules/reporting/reporting.service.ts:214]
   ↳ Weighs what each pass found, reporting neither over the other. `selectedProjects` are the projects the boundary pass…
  └─> ReportingService.reportBoundaries(outcome: BoundaryFindings, judgedProjects: readonly string[]): boolean [projects/ic-suite/codependix/codependix-output/src/modules/reporting/reporting.service.ts:112]
     ↳ Logs a boundary pass's findings and reports whether the run should fail.
    └─> ReportingService.reportBoundaryNotes(notes: BoundaryFindings): void [projects/ic-suite/codependix/codependix-output/src/modules/reporting/reporting.service.ts:63]
       ↳ Warns about findings charged only to a dependency of the judged projects. They are reported, never failing the run.
      └─> BoundaryOutcomeReportService.renderFailures(…): string[] [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:205]
         ↳ One line per failure, with its level, charge, and error. Notes name their dependency.
        └─> BoundaryOutcomeReportService.map(…)(failure: JudgedBoundaryFinding<BoundaryCheckFailure>): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:209]
          └─> BoundaryOutcomeReportService.renderFailure(…): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:86]
             ↳ One failure as its log line, naming the project owning the code it broke on, when that is another project.
            └─> BoundaryReportService.renderViolation(…): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:90]
               ↳ One violation's log and Markdown line: level, charged projects, message. Defined once so they cannot drift apart.
              └─> BoundaryReportService.describeCharge(…): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:27]
                 ↳ Words who a finding is charged to.
                └─> BoundaryReportService.isChargedToEveryProject(…): boolean [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:49]
                   ↳ Whether a charge names every one of several judged projects, compared as sets. One judged project is never "all".
                  └─> BoundaryReportService.every(…)(project: string): boolean [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:58]
```

<details>
<summary>30 more call stacks</summary>

**4. `BoundaryOutcomeReportService.renderMarkdown`** — depth 9 · exported

```text
🚀 BoundaryOutcomeReportService.renderMarkdown(report: BoundaryReport): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:218]
   ↳ Renders a report as Markdown: findings under each charged project, workspace-wide failures once, first.
  └─> BoundaryOutcomeReportService.map(…)(project: string): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:246]
    └─> BoundaryOutcomeReportService.renderProjectGroup(args: { project: string; report: BoundaryReport; }): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:111]
       ↳ The bullets of every finding charged to one project, violations first.
      └─> BoundaryOutcomeReportService.map(…)(violation: BoundaryReportViolation): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:119]
        └─> BoundaryOutcomeReportService.renderViolation(…): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:139]
           ↳ One violation as the line the log and the Markdown report both print.
          └─> BoundaryReportService.renderViolation(…): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:90]
             ↳ One violation's log and Markdown line: level, charged projects, message. Defined once so they cannot drift apart.
            └─> BoundaryReportService.describeCharge(…): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:27]
               ↳ Words who a finding is charged to.
              └─> BoundaryReportService.isChargedToEveryProject(…): boolean [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:49]
                 ↳ Whether a charge names every one of several judged projects, compared as sets. One judged project is never "all".
                └─> BoundaryReportService.every(…)(project: string): boolean [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:58]
```

**5. `ReportingService.reportBoundaries`** — depth 9 · exported

```text
🚀 ReportingService.reportBoundaries(outcome: BoundaryFindings, judgedProjects: readonly string[]): boolean [projects/ic-suite/codependix/codependix-output/src/modules/reporting/reporting.service.ts:112]
   ↳ Logs a boundary pass's findings and reports whether the run should fail.
  └─> ReportingService.reportBoundaryNotes(notes: BoundaryFindings): void [projects/ic-suite/codependix/codependix-output/src/modules/reporting/reporting.service.ts:63]
     ↳ Warns about findings charged only to a dependency of the judged projects. They are reported, never failing the run.
    └─> BoundaryOutcomeReportService.renderFailures(…): string[] [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:205]
       ↳ One line per failure, with its level, charge, and error. Notes name their dependency.
      └─> BoundaryOutcomeReportService.map(…)(failure: JudgedBoundaryFinding<BoundaryCheckFailure>): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:209]
        └─> BoundaryOutcomeReportService.renderFailure(…): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:86]
           ↳ One failure as its log line, naming the project owning the code it broke on, when that is another project.
          └─> BoundaryReportService.renderViolation(…): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:90]
             ↳ One violation's log and Markdown line: level, charged projects, message. Defined once so they cannot drift apart.
            └─> BoundaryReportService.describeCharge(…): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:27]
               ↳ Words who a finding is charged to.
              └─> BoundaryReportService.isChargedToEveryProject(…): boolean [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:49]
                 ↳ Whether a charge names every one of several judged projects, compared as sets. One judged project is never "all".
                └─> BoundaryReportService.every(…)(project: string): boolean [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:58]
```

**6. `DeliveryService.deliverGraphOutput`** — depth ≥ 8 · exported

```text
🚀 DeliveryService.deliverGraphOutput(args: DeliverGraphOutputArguments): ProjectRunResult [projects/ic-suite/codependix/codependix-output/src/modules/delivery/delivery.service.ts:403]
   ↳ Delivers whichever destinations a resolved graph output names.
  └─> DeliveryService.deliverMarkdown(…): void [projects/ic-suite/codependix/codependix-output/src/modules/delivery/delivery.service.ts:168]
     ↳ Delivers a Markdown destination, recording it as stale if needed.
    └─> DeliveryService.writeAnchoredMarkdown(…): void [projects/ic-suite/codependix/codependix-output/src/modules/delivery/delivery.service.ts:341]
       ↳ Splices content into a named anchor block on write.
      └─> DeliveryService.spliceAnchorThroughDescriptor(…): void [projects/ic-suite/codependix/codependix-output/src/modules/delivery/delivery.service.ts:309]
         ↳ Reads an open file, then rewrites its anchor block, or adds the section when the anchor is absent.
        └─> DeliveryService.writeAutoCreatedAnchorSection(…): boolean [projects/ic-suite/codependix/codependix-output/src/modules/delivery/delivery.service.ts:372]
           ↳ Auto-creates a missing anchor's section and writes it. Throws when no `markdownSection` was supplied.
          └─> AnchorsService.insertAnchorSection(args: AnchorSectionInsertArguments): string [projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.service.ts:115]
             ↳ Auto-creates a missing anchor's section, appending the heading only when none exists.
            └─> AnchorsService.wrapInAnchors(anchorName: string, content: string): string [projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.service.ts:162]
               ↳ Wraps content in a fresh pair of markers, for placing a new anchor by hand.
              └─> buildStartMarker(anchorName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.constants.ts:6]
                 ↳ Opening marker of a named anchor, unlike conformetry's markers.
```

**7. `BoundaryOutcomeReportService.renderFailures`** — depth 7 · exported

```text
🚀 BoundaryOutcomeReportService.renderFailures(…): string[] [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:205]
   ↳ One line per failure, with its level, charge, and error. Notes name their dependency.
  └─> BoundaryOutcomeReportService.map(…)(failure: JudgedBoundaryFinding<BoundaryCheckFailure>): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:209]
    └─> BoundaryOutcomeReportService.renderFailure(…): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:86]
       ↳ One failure as its log line, naming the project owning the code it broke on, when that is another project.
      └─> BoundaryReportService.renderViolation(…): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:90]
         ↳ One violation's log and Markdown line: level, charged projects, message. Defined once so they cannot drift apart.
        └─> BoundaryReportService.describeCharge(…): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:27]
           ↳ Words who a finding is charged to.
          └─> BoundaryReportService.isChargedToEveryProject(…): boolean [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:49]
             ↳ Whether a charge names every one of several judged projects, compared as sets. One judged project is never "all".
            └─> BoundaryReportService.every(…)(project: string): boolean [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:58]
```

**8. `BoundaryReportService.renderNotes`** — depth 6 · exported

```text
🚀 BoundaryReportService.renderNotes(violations: readonly BoundaryViolation[]): string[] [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:66]
   ↳ One line per note — a violation charged only to a dependency of the projects a run judges — marked as not failing.
  └─> BoundaryReportService.map(…)(violation: BoundaryViolation): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:67]
    └─> BoundaryReportService.renderViolation(…): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:90]
       ↳ One violation's log and Markdown line: level, charged projects, message. Defined once so they cannot drift apart.
      └─> BoundaryReportService.describeCharge(…): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:27]
         ↳ Words who a finding is charged to.
        └─> BoundaryReportService.isChargedToEveryProject(…): boolean [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:49]
           ↳ Whether a charge names every one of several judged projects, compared as sets. One judged project is never "all".
          └─> BoundaryReportService.every(…)(project: string): boolean [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:58]
```

**9. `BoundaryReportService.renderViolations`** — depth 6 · exported

```text
🚀 BoundaryReportService.renderViolations(violations: readonly BoundaryViolation[]): string[] [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:108]
   ↳ One line per violation: its level and the projects it is charged to, not the workspace.
  └─> BoundaryReportService.map(…)(violation: BoundaryViolation): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:109]
    └─> BoundaryReportService.renderViolation(…): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:90]
       ↳ One violation's log and Markdown line: level, charged projects, message. Defined once so they cannot drift apart.
      └─> BoundaryReportService.describeCharge(…): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:27]
         ↳ Words who a finding is charged to.
        └─> BoundaryReportService.isChargedToEveryProject(…): boolean [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:49]
           ↳ Whether a charge names every one of several judged projects, compared as sets. One judged project is never "all".
          └─> BoundaryReportService.every(…)(project: string): boolean [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:58]
```

**10. `MermaidService.renderFileImports`** — depth 5 · exported

```text
🚀 MermaidService.renderFileImports(…): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:119]
   ↳ Renders a project's file imports, one diagram for each language it holds, named where it holds two.
  └─> MermaidService.renderPythonImportGraph(graph: PythonImportGraph): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:233]
     ↳ Renders a Python import graph as a fenced mermaid diagram.
    └─> MermaidService.map(…)(fileName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:241]
      └─> MermaidService.renderFileNode(fileName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:63]
         ↳ Renders one file as a mermaid node, labelled with its path.
        └─> MermaidService.toFileIdentifier(fileName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:102]
           ↳ Turns a file path into an identifier mermaid accepts.
```

**11. `PathReportService.render`** — depth 5 · exported

```text
🚀 PathReportService.render(args: PathReportArguments): string [projects/ic-suite/codependix/codependix-output/src/modules/path-report/path-report.service.ts:106]
   ↳ Renders combined path query results according to the selected format.
  └─> PathReportService.renderMermaid(results: CombinedPathResults): string [projects/ic-suite/codependix/codependix-output/src/modules/path-report/path-report.service.ts:59]
     ↳ Renders every active graph type's path as a Mermaid diagram.
    └─> PathReportService.renderMermaidSection(entry: PathQueryResult): string [projects/ic-suite/codependix/codependix-output/src/modules/path-report/path-report.service.ts:73]
       ↳ Renders a single path entry as a Mermaid diagram block or no-path message.
      └─> PathReportService.map(…)(node: string): string [projects/ic-suite/codependix/codependix-output/src/modules/path-report/path-report.service.ts:82]
        └─> PathReportService.toMermaidId(name: string): string [projects/ic-suite/codependix/codependix-output/src/modules/path-report/path-report.service.ts:99]
           ↳ Converts a node name to a safe Mermaid identifier.
```

**12. `AnchorsService.checkAnchor`** — depth ≥ 4 · exported

```text
🚀 AnchorsService.checkAnchor(args: AnchorLocationArguments & { freshContent: string; }): AnchorCheckResult [projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.service.ts:85]
   ↳ Compares a Markdown file's anchor against a freshly computed export.
  └─> AnchorsService.extractAnchorContent(args: AnchorLocationArguments): string | undefined [projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.service.ts:102]
     ↳ Reads a named anchor's current content, or `undefined` when it is absent.
    └─> AnchorsService.buildAnchorPattern(anchorName: string): RegExp [projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.service.ts:47]
       ↳ Builds the pattern matching a named anchor block and its inner content.
      └─> AnchorsService.escapeForPattern(value: string): string [projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.service.ts:55]
         ↳ Escapes a string so it can be embedded literally in a regular expression.
```

**13. `AnchorsService.replaceAnchorContent`** — depth ≥ 4 · exported

```text
🚀 AnchorsService.replaceAnchorContent(args: AnchorLocationArguments & { newContent: string; }): string [projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.service.ts:144]
   ↳ Replaces a named anchor's content in place. Output is canonical, so writing twice is idempotent.
  └─> AnchorsService.hasAnchor(args: AnchorLocationArguments): boolean [projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.service.ts:107]
     ↳ Whether a named anchor block is present in a file's content.
    └─> AnchorsService.buildAnchorPattern(anchorName: string): RegExp [projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.service.ts:47]
       ↳ Builds the pattern matching a named anchor block and its inner content.
      └─> AnchorsService.escapeForPattern(value: string): string [projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.service.ts:55]
         ↳ Escapes a string so it can be embedded literally in a regular expression.
```

**14. `BoundaryReportService.renderViolation`** — depth 4 · exported

```text
🚀 BoundaryReportService.renderViolation(…): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:90]
   ↳ One violation's log and Markdown line: level, charged projects, message. Defined once so they cannot drift apart.
  └─> BoundaryReportService.describeCharge(…): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:27]
     ↳ Words who a finding is charged to.
    └─> BoundaryReportService.isChargedToEveryProject(…): boolean [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:49]
       ↳ Whether a charge names every one of several judged projects, compared as sets. One judged project is never "all".
      └─> BoundaryReportService.every(…)(project: string): boolean [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:58]
```

**15. `MermaidService.renderFileImportsWorkspaceGraph`** — depth 4 · exported

```text
🚀 MermaidService.renderFileImportsWorkspaceGraph(workspaceGraph: FileImportsWorkspaceGraph): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:141]
   ↳ Renders the whole-workspace file-level import graph as a mermaid diagram.
  └─> MermaidService.map(…)(fileName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:151]
    └─> MermaidService.renderFileNode(fileName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:63]
       ↳ Renders one file as a mermaid node, labelled with its path.
      └─> MermaidService.toFileIdentifier(fileName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:102]
         ↳ Turns a file path into an identifier mermaid accepts.
```

**16. `MermaidService.renderNeighborhood`** — depth 4 · exported

```text
🚀 MermaidService.renderNeighborhood(neighborhood: Neighborhood): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:183]
   ↳ Renders a neighborhood as a fenced mermaid diagram.
  └─> MermaidService.map(…)(nodeName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:196]
    └─> MermaidService.renderProjectNode(projectName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:85]
       ↳ Declares one project node, labelled with the project name it stands for.
      └─> MermaidService.toProjectIdentifier(projectName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:107]
         ↳ Turns a project name into an identifier mermaid accepts.
```

**17. `MermaidService.renderNestjsModulesWorkspaceGraph`** — depth 4 · exported

```text
🚀 MermaidService.renderNestjsModulesWorkspaceGraph(workspaceGraph: NestjsModulesWorkspaceGraph): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:211]
   ↳ Renders the whole-workspace NestJS module graph as a mermaid diagram.
  └─> MermaidService.map(…)(moduleName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:221]
    └─> MermaidService.renderQualifiedModuleNode(qualifiedModuleName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:90]
       ↳ Renders one qualified module name as a mermaid node.
      └─> MermaidService.toQualifiedModuleIdentifier(qualifiedModuleName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:112]
         ↳ Turns a qualified module name into an identifier mermaid accepts.
```

**18. `MermaidService.renderPythonImportGraph`** — depth 4 · exported

```text
🚀 MermaidService.renderPythonImportGraph(graph: PythonImportGraph): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:233]
   ↳ Renders a Python import graph as a fenced mermaid diagram.
  └─> MermaidService.map(…)(fileName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:241]
    └─> MermaidService.renderFileNode(fileName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:63]
       ↳ Renders one file as a mermaid node, labelled with its path.
      └─> MermaidService.toFileIdentifier(fileName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:102]
         ↳ Turns a file path into an identifier mermaid accepts.
```

**19. `MermaidService.renderTypescriptImportGraph`** — depth 4 · exported

```text
🚀 MermaidService.renderTypescriptImportGraph(graph: TypescriptImportGraph): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:248]
   ↳ Renders a TypeScript import graph as a fenced mermaid diagram.
  └─> MermaidService.map(…)(fileName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:256]
    └─> MermaidService.renderFileNode(fileName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:63]
       ↳ Renders one file as a mermaid node, labelled with its path.
      └─> MermaidService.toFileIdentifier(fileName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:102]
         ↳ Turns a file path into an identifier mermaid accepts.
```

**20. `MermaidService.renderWorkspaceGraph`** — depth 4 · exported

```text
🚀 MermaidService.renderWorkspaceGraph(workspaceGraph: WorkspaceGraph): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:263]
   ↳ Renders the Workspace Graph as a fenced mermaid diagram.
  └─> MermaidService.map(…)(projectName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:271]
    └─> MermaidService.renderProjectNode(projectName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:85]
       ↳ Declares one project node, labelled with the project name it stands for.
      └─> MermaidService.toProjectIdentifier(projectName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:107]
         ↳ Turns a project name into an identifier mermaid accepts.
```

**21. `AnchorsService.extractAnchorContent`** — depth 3 · exported

```text
🚀 AnchorsService.extractAnchorContent(args: AnchorLocationArguments): string | undefined [projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.service.ts:102]
   ↳ Reads a named anchor's current content, or `undefined` when it is absent.
  └─> AnchorsService.buildAnchorPattern(anchorName: string): RegExp [projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.service.ts:47]
     ↳ Builds the pattern matching a named anchor block and its inner content.
    └─> AnchorsService.escapeForPattern(value: string): string [projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.service.ts:55]
       ↳ Escapes a string so it can be embedded literally in a regular expression.
```

**22. `AnchorsService.hasAnchor`** — depth 3 · exported

```text
🚀 AnchorsService.hasAnchor(args: AnchorLocationArguments): boolean [projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.service.ts:107]
   ↳ Whether a named anchor block is present in a file's content.
  └─> AnchorsService.buildAnchorPattern(anchorName: string): RegExp [projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.service.ts:47]
     ↳ Builds the pattern matching a named anchor block and its inner content.
    └─> AnchorsService.escapeForPattern(value: string): string [projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.service.ts:55]
       ↳ Escapes a string so it can be embedded literally in a regular expression.
```

**23. `AnchorsService.insertAnchorSection`** — depth 3 · exported

```text
🚀 AnchorsService.insertAnchorSection(args: AnchorSectionInsertArguments): string [projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.service.ts:115]
   ↳ Auto-creates a missing anchor's section, appending the heading only when none exists.
  └─> AnchorsService.wrapInAnchors(anchorName: string, content: string): string [projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.service.ts:162]
     ↳ Wraps content in a fresh pair of markers, for placing a new anchor by hand.
    └─> buildStartMarker(anchorName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.constants.ts:6]
       ↳ Opening marker of a named anchor, unlike conformetry's markers.
```

**24. `BoundaryReportService.describeCharge`** — depth 3 · exported

```text
🚀 BoundaryReportService.describeCharge(…): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:27]
   ↳ Words who a finding is charged to.
  └─> BoundaryReportService.isChargedToEveryProject(…): boolean [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:49]
     ↳ Whether a charge names every one of several judged projects, compared as sets. One judged project is never "all".
    └─> BoundaryReportService.every(…)(project: string): boolean [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:58]
```

**25. `MermaidService.renderModuleGraph`** — depth 3 · exported

```text
🚀 MermaidService.renderModuleGraph(graph: NestjsModuleGraph): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:160]
   ↳ Renders a project's NestJS module graph as a fenced mermaid diagram.
  └─> MermaidService.map(…)(node: NestjsModuleGraphNode): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:169]
    └─> MermaidService.renderModuleNode(moduleName: string, graph: NestjsModuleGraph): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:68]
       ↳ Renders a module as a plain node, or a rounded one when it is ambient.
```

**26. `ReportingService.reportOutcome`** — depth 3 · exported

```text
🚀 ReportingService.reportOutcome(outcome: GraphRunOutcome): boolean [projects/ic-suite/codependix/codependix-output/src/modules/reporting/reporting.service.ts:172]
   ↳ Logs an outcome's failures and stale exports, and reports whether the run should fail.
  └─> ReportingService.flatMap(…)(…): [string, { anchor?: string; difference: StaleExportDifference; path: string; project: string; }][] [projects/ic-suite/codependix/codependix-output/src/modules/reporting/reporting.service.ts:187]
    └─> ReportingService.map(…)(…): [string, { anchor?: string; difference: StaleExportDifference; path: string; project: string; }] [projects/ic-suite/codependix/codependix-output/src/modules/reporting/reporting.service.ts:188]
```

**27. `AnchorsService.wrapInAnchors`** — depth 2 · exported

```text
🚀 AnchorsService.wrapInAnchors(anchorName: string, content: string): string [projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.service.ts:162]
   ↳ Wraps content in a fresh pair of markers, for placing a new anchor by hand.
  └─> buildStartMarker(anchorName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.constants.ts:6]
     ↳ Opening marker of a named anchor, unlike conformetry's markers.
```

**28. `BoundaryReportService.isChargedToEveryProject`** — depth 2 · exported

```text
🚀 BoundaryReportService.isChargedToEveryProject(…): boolean [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:49]
   ↳ Whether a charge names every one of several judged projects, compared as sets. One judged project is never "all".
  └─> BoundaryReportService.every(…)(project: string): boolean [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:58]
```

**29. `BoundaryReportService.renderSummary`** — depth 2 · exported

```text
🚀 BoundaryReportService.renderSummary(violations: readonly BoundaryViolation[]): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:75]
   ↳ One summary line for a run. Counts rules as well as violations: one rule with forty edges is one decision.
  └─> BoundaryReportService.map(…)(violation: BoundaryViolation): string [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-report.service.ts:80]
```

**30. `BoundaryOutcomeReportService.buildReport`** — depth 2 · exported

```text
🚀 BoundaryOutcomeReportService.buildReport(args: BoundaryReportArguments): BoundaryReport [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:172]
   ↳ Reduces a pass's findings to the `--format json` object.
  └─> BoundaryOutcomeReportService.map(…)(failure: JudgedBoundaryFinding<BoundaryCheckFailure>): BoundaryReportFailure [projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:174]
```

**31. `CombinedOutputService.resolveFormat`** — depth 2 · exported

```text
🚀 CombinedOutputService.resolveFormat(value: string | undefined): { errors: string[]; format: CombinedOutputFormat; } [projects/ic-suite/codependix/codependix-output/src/modules/combined-output/combined-output.service.ts:130]
   ↳ Reads `--format` into what the run prints, defaulting to `FORMAT_MARKDOWN` when absent.
  └─> CombinedOutputService.find(…)(name: "json" | "markdown"): boolean [projects/ic-suite/codependix/codependix-output/src/modules/combined-output/combined-output.service.ts:138]
```

**32. `PathReportService.resolveFormat`** — depth 2 · exported

```text
🚀 PathReportService.resolveFormat(value: string | undefined): { errors: string[]; format: PathFormat; } [projects/ic-suite/codependix/codependix-output/src/modules/path-report/path-report.service.ts:122]
   ↳ Reads `--format` into what the run prints, falling back to `FORMAT_MARKDOWN` when the flag was left off entirely.
  └─> PathReportService.find(…)(name: "json" | "markdown" | "mermaid"): boolean [projects/ic-suite/codependix/codependix-output/src/modules/path-report/path-report.service.ts:130]
```

**33. `ReportingService.reportSuccess`** — depth 2 · exported

```text
🚀 ReportingService.reportSuccess(…): void [projects/ic-suite/codependix/codependix-output/src/modules/reporting/reporting.service.ts:251]
   ↳ Logs what each pass that ran verified, and nothing for one that did not.
  └─> ReportingService.reportJudgedLevels(…): void [projects/ic-suite/codependix/codependix-output/src/modules/reporting/reporting.service.ts:80]
     ↳ Logs that every boundary holds, or warns which levels nothing was judged at.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `ComparisonReportService.listProjectRows` | 7 | `ComparisonReportService.listModules`, `ComparisonReportService.listFileImports`, `ComparisonReportService.countTests`, `ComparisonReportService.findChangedProjects`, `ComparisonReportService.placeRows`, `ComparisonReportService.listTestRows`, `ComparisonReportService.listTestOnly` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:296` |
| `AnchorsService.replaceAnchorContent` | 6 | `AnchorsService.hasAnchor`, `AnchorNotFoundError.constructor`, `buildStartMarker`, `buildEndMarker`, `AnchorsService.replace(…)`, `AnchorsService.buildAnchorPattern` | `projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.service.ts:144` |
| `BoundaryOutcomeReportService.renderMarkdown` | 6 | `BoundaryOutcomeReportService.findWorkspaceFailures`, `BoundaryOutcomeReportService.flatMap(…)`, `BoundaryOutcomeReportService.flatMap(…)`, `BoundaryOutcomeReportService.findProjectFailures`, `BoundaryOutcomeReportService.renderWorkspaceGroup`, `BoundaryOutcomeReportService.map(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:218` |

<details>
<summary>142 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `BoundaryOutcomeReportService.renderProjectGroup` | 5 | `BoundaryOutcomeReportService.map(…)`, `BoundaryOutcomeReportService.filter(…)`, `BoundaryOutcomeReportService.map(…)`, `BoundaryOutcomeReportService.filter(…)`, `BoundaryOutcomeReportService.findProjectFailures` | `projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:111` |
| `MermaidService.renderNeighborhood` | 5 | `MermaidService.sortNames`, `MermaidService.map(…)`, `MermaidService.map(…)`, `MermaidService.toProjectIdentifier`, `MermaidService.some(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:183` |
| `findRepeated` | 5 | `flatMap(…)`, `flatMap(…)`, `identifyDeclaration`, `map(…)`, `filter(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.constants.ts:62` |
| `ComparisonLayoutService.render` | 5 | `ComparisonLayoutService.map(…)`, `ComparisonLayoutService.renderKept`, `ComparisonLayoutService.find(…)`, `ComparisonLayoutService.renderWithin`, `ComparisonLayoutService.renderNote` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/modules/comparison-layout/comparison-layout.service.ts:167` |
| `ComparisonReportService.countChanges` | 5 | `ComparisonReportService.countDependencies`, `describeCounts`, `ComparisonReportService.flatMap(…)`, `ComparisonReportService.flatMap(…)`, `ComparisonReportService.flatMap(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:51` |
| `ComparisonReportService.countDependencies` | 5 | `ComparisonReportService.countTestImports`, `describeCounts`, `ComparisonReportService.flatMap(…)`, `ComparisonReportService.flatMap(…)`, `ComparisonReportService.map(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:65` |
| `ComparisonReportService.describeImport` | 5 | `ownerOf`, `ComparisonReportService.map(…)`, `ComparisonReportService.formatName`, `fromRoot`, `shortestEnding` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:109` |
| `ComparisonReportService.listRows` | 5 | `ComparisonReportService.listSources(…)`, `ComparisonReportService.listSources`, `ComparisonReportService.listCycles`, `ComparisonReportService.map(…)`, `ComparisonReportService.listProjectRows` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:311` |
| `ReportingService.reportBoundaries` | 5 | `ReportingService.filterVerdict`, `BoundaryOutcomeReportService.renderFailures`, `BoundaryReportService.renderSummary`, `BoundaryReportService.renderViolations`, `ReportingService.reportBoundaryNotes` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/reporting.service.ts:112` |
| `AnchorsService.insertAnchorSection` | 4 | `AnchorsService.wrapInAnchors`, `AnchorsService.escapeForPattern`, `AnchorsService.appendCodependixSection`, `AnchorsService.insertIntoCodependixSection` | `projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.service.ts:115` |
| `CombinedOutputService.writeCombined` | 4 | `CombinedOutputService.printConsole`, `CombinedOutputService.writeFile`, `CombinedOutputService.renderJson`, `CombinedOutputService.renderMarkdown` | `projects/ic-suite/codependix/codependix-output/src/modules/combined-output/combined-output.service.ts:156` |
| `DeliveryService.checkAnchoredMarkdown` | 4 | `AnchorNotFoundError.constructor`, `AnchorsService.hasAnchor`, `AnchorsService.checkAnchor`, `DeliveryService.classifyDifference` | `projects/ic-suite/codependix/codependix-output/src/modules/delivery/delivery.service.ts:51` |
| `DeliveryService.deliverMarkdown` | 4 | `DeliveryService.readFileOrEmpty`, `DeliveryService.classifyDifference`, `DeliveryService.checkAnchoredMarkdown`, `DeliveryService.writeAnchoredMarkdown` | `projects/ic-suite/codependix/codependix-output/src/modules/delivery/delivery.service.ts:168` |
| `DeliveryService.spliceAnchorThroughDescriptor` | 4 | `AnchorsService.hasAnchor`, `DeliveryService.writeAutoCreatedAnchorSection`, `AnchorsService.replaceAnchorContent`, `DeliveryService.overwriteDescriptor` | `projects/ic-suite/codependix/codependix-output/src/modules/delivery/delivery.service.ts:309` |
| `DeliveryService.deliverGraphOutput` | 4 | `DeliveryService.resolveJsonDelivery`, `DeliveryService.resolveMarkdownDelivery`, `DeliveryService.deliverJson`, `DeliveryService.deliverMarkdown` | `projects/ic-suite/codependix/codependix-output/src/modules/delivery/delivery.service.ts:403` |
| `ComparisonReportService.formatNode` | 4 | `ComparisonReportService.formatName`, `ComparisonReportService.map(…)`, `identifyDeclaration`, `fromRoot` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:173` |
| `ComparisonReportService.listFileImports` | 4 | `ComparisonReportService.flatMap(…)`, `ComparisonReportService.listSources(…)`, `ComparisonReportService.listSources`, `ComparisonReportService.listed` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:249` |
| `AnchorsService.buildAnchorPattern` | 3 | `AnchorsService.escapeForPattern`, `buildStartMarker`, `buildEndMarker` | `projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.service.ts:47` |
| `CombinedOutputService.renderMarkdown` | 3 | `AnchorsService.insertAnchorSection`, `BoundaryOutcomeReportService.renderMarkdown`, `BoundaryOutcomeReportService.buildReport` | `projects/ic-suite/codependix/codependix-output/src/modules/combined-output/combined-output.service.ts:83` |
| `DeliveryService.writeAutoCreatedAnchorSection` | 3 | `AnchorNotFoundError.constructor`, `AnchorsService.insertAnchorSection`, `DeliveryService.overwriteDescriptor` | `projects/ic-suite/codependix/codependix-output/src/modules/delivery/delivery.service.ts:372` |
| `MermaidService.renderWorkspaceGraph` | 3 | `MermaidService.map(…)`, `MermaidService.map(…)`, `MermaidService.some(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:263` |
| `PathReportService.renderMermaidSection` | 3 | `buildNoPathMessage`, `PathReportService.map(…)`, `PathReportService.toMermaidId` | `projects/ic-suite/codependix/codependix-output/src/modules/path-report/path-report.service.ts:73` |
| `ComparisonLayoutService.formatRow` | 3 | `ComparisonLayoutService.filter(…)`, `ComparisonLayoutService.map(…)`, `ComparisonLayoutService.flatMap(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/modules/comparison-layout/comparison-layout.service.ts:39` |
| `ComparisonLayoutService.renderKept` | 3 | `ComparisonLayoutService.flatMap(…)`, `ComparisonLayoutService.map(…)`, `ComparisonLayoutService.renderNote` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/modules/comparison-layout/comparison-layout.service.ts:92` |
| `ComparisonReportService.listCycles` | 3 | `findRepeated`, `ComparisonReportService.flatMap(…)`, `ComparisonReportService.listNewOrGoneCycles` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:206` |
| `ComparisonReportService.listModules` | 3 | `findRepeated`, `ComparisonReportService.listSources(…)`, `ComparisonReportService.listSources` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:271` |
| `ComparisonReportService.listSources` | 3 | `ComparisonReportService.gather`, `ComparisonReportService.map(…)`, `ComparisonReportService.toSorted(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:332` |
| `ComparisonReportService.listTestOnly` | 3 | `ComparisonReportService.map(…)`, `ComparisonReportService.toSorted(…)`, `ComparisonReportService.filter(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:363` |
| `ComparisonReportService.render` | 3 | `ComparisonReportService.listRows`, `ComparisonLayoutService.render`, `ComparisonReportService.countChanges` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:467` |
| `ReportingService.reportOutcome` | 3 | `ReportingService.filter(…)`, `ReportingService.map(…)`, `ReportingService.flatMap(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/reporting.service.ts:172` |
| `ReportingService.reportPassOutcomes` | 3 | `ReportingService.reportOutcome`, `ReportingService.reportBoundaries`, `ReportingService.map(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/reporting.service.ts:214` |
| `AnchorsService.checkAnchor` | 2 | `AnchorsService.extractAnchorContent`, `AnchorNotFoundError.constructor` | `projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.service.ts:85` |
| `AnchorsService.wrapInAnchors` | 2 | `buildStartMarker`, `buildEndMarker` | `projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.service.ts:162` |
| `BoundaryOutcomeReportService.map(…)` | 2 | `BoundaryOutcomeReportService.renderBullet`, `BoundaryOutcomeReportService.renderViolation` | `projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:119` |
| `BoundaryOutcomeReportService.map(…)` | 2 | `BoundaryOutcomeReportService.renderBullet`, `BoundaryOutcomeReportService.renderFailure` | `projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:124` |
| `BoundaryOutcomeReportService.renderWorkspaceGroup` | 2 | `BoundaryOutcomeReportService.map(…)`, `BoundaryOutcomeReportService.findWorkspaceFailures` | `projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:155` |
| `BoundaryOutcomeReportService.map(…)` | 2 | `BoundaryOutcomeReportService.renderBullet`, `BoundaryOutcomeReportService.renderFailure` | `projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:156` |
| `BoundaryOutcomeReportService.buildReport` | 2 | `BoundaryOutcomeReportService.map(…)`, `BoundaryOutcomeReportService.map(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:172` |
| `CombinedOutputService.printConsole` | 2 | `CombinedOutputService.renderJson`, `CombinedOutputService.renderMarkdown` | `projects/ic-suite/codependix/codependix-output/src/modules/combined-output/combined-output.service.ts:46` |
| `CombinedOutputService.resolveFormat` | 2 | `CombinedOutputService.find(…)`, `CombinedOutputService.map(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/combined-output/combined-output.service.ts:130` |
| `DeliveryService.deliverJson` | 2 | `DeliveryService.readFileOrEmpty`, `DeliveryService.classifyDifference` | `projects/ic-suite/codependix/codependix-output/src/modules/delivery/delivery.service.ts:135` |
| `DeliveryService.writeAnchoredMarkdown` | 2 | `DeliveryService.openAnchoredMarkdown`, `DeliveryService.spliceAnchorThroughDescriptor` | `projects/ic-suite/codependix/codependix-output/src/modules/delivery/delivery.service.ts:341` |
| `MermaidService.renderFileImports` | 2 | `MermaidService.renderPythonImportGraph`, `MermaidService.renderTypescriptImportGraph` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:119` |
| `MermaidService.renderFileImportsWorkspaceGraph` | 2 | `MermaidService.map(…)`, `MermaidService.renderFileEdges` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:141` |
| `MermaidService.renderModuleGraph` | 2 | `MermaidService.map(…)`, `MermaidService.map(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:160` |
| `MermaidService.renderNestjsModulesWorkspaceGraph` | 2 | `MermaidService.map(…)`, `MermaidService.map(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:211` |
| `MermaidService.renderPythonImportGraph` | 2 | `MermaidService.map(…)`, `MermaidService.renderFileEdges` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:233` |
| `MermaidService.renderTypescriptImportGraph` | 2 | `MermaidService.map(…)`, `MermaidService.renderFileEdges` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:248` |
| `PathReportService.renderMarkdown` | 2 | `buildNoPathMessage`, `PathReportService.map(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/path-report/path-report.service.ts:39` |
| `PathReportService.render` | 2 | `PathReportService.renderMermaid`, `PathReportService.renderMarkdown` | `projects/ic-suite/codependix/codependix-output/src/modules/path-report/path-report.service.ts:106` |
| `PathReportService.resolveFormat` | 2 | `PathReportService.find(…)`, `PathReportService.map(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/path-report/path-report.service.ts:122` |
| `describeCounts` | 2 | `map(…)`, `filter(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.constants.ts:19` |
| `shortestEnding` | 2 | `map(…)`, `find(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.constants.ts:40` |
| `ComparisonLayoutService.nestGroup` | 2 | `ComparisonLayoutService.formatGroup`, `ComparisonLayoutService.map(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/modules/comparison-layout/comparison-layout.service.ts:57` |
| `ComparisonLayoutService.flatMap(…)` | 2 | `ComparisonLayoutService.renderSection`, `ComparisonLayoutService.filter(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/modules/comparison-layout/comparison-layout.service.ts:98` |
| `ComparisonLayoutService.renderSection` | 2 | `ComparisonLayoutService.map(…)`, `ComparisonLayoutService.map(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/modules/comparison-layout/comparison-layout.service.ts:122` |
| `ComparisonLayoutService.map(…)` | 2 | `ComparisonLayoutService.renderBlock`, `ComparisonLayoutService.filter(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/modules/comparison-layout/comparison-layout.service.ts:126` |
| `ComparisonReportService.countTests` | 2 | `ComparisonReportService.selectImports`, `ownerOf` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:88` |
| `ComparisonReportService.findChangedProjects` | 2 | `ComparisonReportService.map(…)`, `ComparisonReportService.map(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:128` |
| `ComparisonReportService.isTestImport` | 2 | `ownerOf`, `fromRoot` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:196` |
| `ComparisonReportService.map(…)` | 2 | `ComparisonReportService.row`, `ComparisonReportService.formatMembers` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:223` |
| `ComparisonReportService.map(…)` | 2 | `ComparisonReportService.row`, `ComparisonReportService.formatMembers` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:231` |
| `ComparisonReportService.listSources(…)` | 2 | `ownerOf`, `ComparisonReportService.format` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:279` |
| `ComparisonReportService.listTestRows` | 2 | `ComparisonReportService.map(…)`, `ComparisonReportService.filter(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:386` |
| `ComparisonReportService.placeRows` | 2 | `ComparisonReportService.map(…)`, `ComparisonReportService.toSorted(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:407` |
| `ComparisonReportService.filter(…)` | 2 | `ownerOf`, `ComparisonReportService.isTestImport` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:430` |
| `ReportingService.filterVerdict` | 2 | `ReportingService.filter(…)`, `ReportingService.filter(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/reporting.service.ts:45` |
| `ReportingService.reportBoundaryNotes` | 2 | `BoundaryOutcomeReportService.renderFailures`, `BoundaryReportService.renderNotes` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/reporting.service.ts:63` |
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
| `BoundaryOutcomeReportService.renderFailures` | 1 | `BoundaryOutcomeReportService.map(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:205` |
| `BoundaryOutcomeReportService.map(…)` | 1 | `BoundaryOutcomeReportService.renderFailure` | `projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:209` |
| `BoundaryOutcomeReportService.map(…)` | 1 | `BoundaryOutcomeReportService.renderProjectGroup` | `projects/ic-suite/codependix/codependix-output/src/modules/boundary-report/boundary-outcome-report.service.ts:246` |
| `CombinedOutputService.renderJson` | 1 | `BoundaryOutcomeReportService.buildReport` | `projects/ic-suite/codependix/codependix-output/src/modules/combined-output/combined-output.service.ts:59` |
| `DeliveryService.openAnchoredMarkdown` | 1 | `AnchorNotFoundError.constructor` | `projects/ic-suite/codependix/codependix-output/src/modules/delivery/delivery.service.ts:227` |
| `MermaidService.renderFileEdges` | 1 | `MermaidService.map(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:53` |
| `MermaidService.map(…)` | 1 | `MermaidService.toFileIdentifier` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:57` |
| `MermaidService.renderFileNode` | 1 | `MermaidService.toFileIdentifier` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:63` |
| `MermaidService.renderProjectEdge` | 1 | `MermaidService.toProjectIdentifier` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:78` |
| `MermaidService.renderProjectNode` | 1 | `MermaidService.toProjectIdentifier` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:85` |
| `MermaidService.renderQualifiedModuleNode` | 1 | `MermaidService.toQualifiedModuleIdentifier` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:90` |
| `MermaidService.sortNames` | 1 | `MermaidService.toSorted(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:95` |
| `MermaidService.map(…)` | 1 | `MermaidService.renderFileNode` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:151` |
| `MermaidService.map(…)` | 1 | `MermaidService.renderModuleNode` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:169` |
| `MermaidService.map(…)` | 1 | `MermaidService.renderProjectNode` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:196` |
| `MermaidService.map(…)` | 1 | `MermaidService.renderProjectEdge` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:197` |
| `MermaidService.map(…)` | 1 | `MermaidService.renderQualifiedModuleNode` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:221` |
| `MermaidService.map(…)` | 1 | `MermaidService.toQualifiedModuleIdentifier` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:225` |
| `MermaidService.map(…)` | 1 | `MermaidService.renderFileNode` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:241` |
| `MermaidService.map(…)` | 1 | `MermaidService.renderFileNode` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:256` |
| `MermaidService.map(…)` | 1 | `MermaidService.renderProjectNode` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:271` |
| `MermaidService.map(…)` | 1 | `MermaidService.renderProjectEdge` | `projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:274` |
| `PathReportService.renderMermaid` | 1 | `PathReportService.renderMermaidSection` | `projects/ic-suite/codependix/codependix-output/src/modules/path-report/path-report.service.ts:59` |
| `PathReportService.map(…)` | 1 | `PathReportService.toMermaidId` | `projects/ic-suite/codependix/codependix-output/src/modules/path-report/path-report.service.ts:82` |
| `find(…)` | 1 | `filter(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.constants.ts:49` |
| `ComparisonLayoutService.map(…)` | 1 | `ComparisonLayoutService.formatGroup` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/modules/comparison-layout/comparison-layout.service.ts:46` |
| `ComparisonLayoutService.flatMap(…)` | 1 | `ComparisonLayoutService.nestGroup` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/modules/comparison-layout/comparison-layout.service.ts:51` |
| `ComparisonLayoutService.map(…)` | 1 | `ComparisonLayoutService.formatGroup` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/modules/comparison-layout/comparison-layout.service.ts:73` |
| `ComparisonLayoutService.renderBlock` | 1 | `ComparisonLayoutService.map(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/modules/comparison-layout/comparison-layout.service.ts:77` |
| `ComparisonLayoutService.renderWithin` | 1 | `ComparisonLayoutService.renderKept` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/modules/comparison-layout/comparison-layout.service.ts:138` |
| `ComparisonLayoutService.map(…)` | 1 | `ComparisonLayoutService.formatRow` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/modules/comparison-layout/comparison-layout.service.ts:173` |
| `ComparisonReportService.countTestImports` | 1 | `ComparisonReportService.filter(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:79` |
| `ComparisonReportService.filter(…)` | 1 | `ComparisonReportService.isTestImport` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:82` |
| `ComparisonReportService.map(…)` | 1 | `fromRoot` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:115` |
| `ComparisonReportService.map(…)` | 1 | `ownerOf` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:134` |
| `ComparisonReportService.formatName` | 1 | `ComparisonReportService.replaceAll(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:160` |
| `ComparisonReportService.map(…)` | 1 | `ComparisonReportService.formatName` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:188` |
| `ComparisonReportService.formatMembers` | 1 | `ComparisonReportService.map(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:212` |
| `ComparisonReportService.map(…)` | 1 | `ComparisonReportService.formatNode` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:213` |
| `ComparisonReportService.listNewOrGoneCycles` | 1 | `ComparisonReportService.flatMap(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:218` |
| `ComparisonReportService.flatMap(…)` | 1 | `ComparisonReportService.map(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:222` |
| `ComparisonReportService.flatMap(…)` | 1 | `ComparisonReportService.map(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:230` |
| `ComparisonReportService.flatMap(…)` | 1 | `ComparisonReportService.summarizeProjects` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:255` |
| `ComparisonReportService.listed` | 1 | `ComparisonReportService.selectImports` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:258` |
| `ComparisonReportService.listSources(…)` | 1 | `ComparisonReportService.describeImport` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:265` |
| `ComparisonReportService.format` | 1 | `ComparisonReportService.formatNode` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:274` |
| `ComparisonReportService.listSources(…)` | 1 | `ComparisonReportService.formatName` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:314` |
| `ComparisonReportService.gather` | 1 | `ComparisonReportService.map(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:337` |
| `ComparisonReportService.map(…)` | 1 | `ComparisonReportService.formatChanges` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:359` |
| `ComparisonReportService.map(…)` | 1 | `ComparisonReportService.formatName` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:371` |
| `ComparisonReportService.map(…)` | 1 | `ComparisonReportService.formatName` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:411` |
| `ComparisonReportService.selectImports` | 1 | `ComparisonReportService.filter(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:421` |
| `ComparisonReportService.summarizeProjects` | 1 | `ComparisonReportService.flatMap(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:437` |
| `ComparisonReportService.flatMap(…)` | 1 | `ComparisonReportService.filter(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:442` |
| `ReportingService.flatMap(…)` | 1 | `ReportingService.map(…)` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/reporting.service.ts:187` |
| `ReportingService.reportSuccess` | 1 | `ReportingService.reportJudgedLevels` | `projects/ic-suite/codependix/codependix-output/src/modules/reporting/reporting.service.ts:251` |

</details>
<!-- callidescope:end -->
