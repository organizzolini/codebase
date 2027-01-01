<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/callidescope/callidescope-output`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 266 |
| Files | 48 |
| Calls traced | 313 |
| Call stacks | 30 |
| Deepest stack | 13 |
| Stacks through recursion | 0 |
| Unfollowable calls | 3 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 13 |
| `maximumCallableBreadth` | 7 |

### Call stacks (depth)

**1. `ComparisonReportService.render`** — depth ≥ 13 · exported

```text
🚀 ComparisonReportService.render(args: RenderComparisonArguments): string | undefined [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:453]
   ↳ A comparison as markdown, never longer than asked: empty when nothing changed, and `undefined` when a limit leaves no…
  └─> ComparisonReportService.countFitting(…): number [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:55]
     ↳ The most items that fit, by bisection: more items rarely shorten a report, until all drop the note.
    └─> ComparisonReportService.renderKept(…): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:266]
       ↳ Every section of a report showing the first `kept` items.
      └─> ComparisonReportService.renderProjects(shown: readonly ComparisonItem[]): string[] [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:305]
         ↳ A section for each project with rows or stacks to show.
        └─> ComparisonReportService.flatMap(…)(this: undefined, name: string): string[] [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:312]
          └─> ComparisonReportService.renderProject(projectName: string, items: readonly ComparisonItem[]): string[] [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:290]
             ↳ One project's tables and stacks.
            └─> ComparisonReportService.renderTables(items: readonly ComparisonItem[]): string[] [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:388]
               ↳ One project's two tables, its rows named apart.
              └─> ComparisonReportService.renderUpdateTable(…): string[] [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:424]
                 ↳ The table of callables whose depth or breadth moved.
                └─> ComparisonReportService.map(…)(update: CallStackUpdate): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:431]
                  └─> ComparisonReportService.describeAffected(update: CallStackUpdate, label: (address: string) => string): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:77]
                     ↳ Why a row names the entry points it does, or none.
                    └─> ComparisonReportService.renderEntryPoints(entryPoints: readonly string[], itself: boolean): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:225]
                       ↳ The entry points a cause moved, itself first, a long list folded.
                      └─> ComparisonReportService.labelNames(addresses: readonly string[]): (address: string) => string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:120]
                         ↳ Names each address by its callable, adding the file where two would match.
                        └─> ComparisonItemsService.shortenAddress(address: string): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/modules/comparison-items/comparison-items.service.ts:415]
                           ↳ The `Type.member` of an address.
```

**2. `WriteDestinationsService.syncDestinations`** — depth ≥ 12 · exported

```text
🚀 WriteDestinationsService.syncDestinations(args: SyncDestinationsArguments): string[] [projects/ic-suite/callidescope/callidescope-output/src/modules/write-destinations/write-destinations.service.ts:110]
   ↳ Writes every configured destination, returning the stale ones.
  └─> WriteDestinationsService.syncProjectDestinations(args: SyncDestinationsArguments): string[] [projects/ic-suite/callidescope/callidescope-output/src/modules/write-destinations/write-destinations.service.ts:42]
     ↳ Writes the destinations each project declared for itself, returning the stale ones.
    └─> WriteDestinationsService.syncProjectSections(args: SyncProjectSectionsArguments): string[] [projects/ic-suite/callidescope/callidescope-output/src/modules/write-destinations/write-destinations.service.ts:69]
       ↳ Writes one project's declared destinations, returning the stale ones.
      └─> MarkdownReportService.renderProjectSection(args: RenderProjectSectionArguments): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:299]
         ↳ Renders one project's section, for splicing into its own README.
        └─> MarkdownReportService.renderStacks(args: RenderStacksArguments): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:388]
           ↳ Renders every stack, drawn as a diagram when asked, otherwise the first few openly and the rest behind a disclosure, so…
          └─> MarkdownReportService.map(…)(stack: CallStack, index: number): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:397]
            └─> MarkdownReportService.renderStack(args: { index: number; stack: CallStack; }): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:196]
               ↳ Renders one stack: a labelled heading line and its tree in a fence.
              └─> ReportService.renderStackTree(stack: { frames: readonly StackFrame[]; }): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:139]
                 ↳ Renders every frame of a stack, entry point first, from anything holding a frame list, not only a full `CallStack`.
                └─> ReportService.map(…)(frame: StackFrame, depth: number): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:141]
                  └─> ReportService.renderFrame(args: { depth: number; frame: StackFrame; }): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:44]
                     ↳ Renders one frame at its indentation, with whatever it says about itself.
                    └─> ReportService.shortenSummary(summary: string): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:84]
                       ↳ Shortens a summary to fit an indented frame, keeping the opening sentence whole, or cutting on a word and marking it.
                      └─> ReportService.readFirstSentence(summary: string): string | undefined [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:37]
                         ↳ Reads a summary's opening sentence, when it has more than one.
```

**3. `MarkdownReportService.renderRun`** — depth 10 · exported

```text
🚀 MarkdownReportService.renderRun(args: RenderRunArguments): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:341]
   ↳ Renders a whole run, for a terminal or a report file. Opens with the summary, the project index, and the headroom.
  └─> MarkdownReportService.renderRunBreadthAndFindings(…): string[] [projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:168]
     ↳ Renders the run's breadth section and any React results below it.
    └─> MarkdownReportService.renderCallableBreadths(…): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:61]
       ↳ Renders each callable's breadth, the first few openly and the rest behind a disclosure, shared by project and run…
      └─> MarkdownReportService.map(…)(report: CallableBreadthReport): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:73]
        └─> MarkdownReportService.toRow(report: CallableBreadthReport): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:67]
          └─> MarkdownReportService.map(…)(callee: WideCallableCallee): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:68]
            └─> MarkdownReportService.toCell(text: string): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:65]
              └─> ReportService.renderCodeCell(text: string): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:105]
                 ↳ Renders a code span for a table cell, where a bare pipe would end the cell.
                └─> ReportService.renderCodeSpan(text: string): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:112]
                   ↳ Renders text as a code span on one line, fenced by more backticks than it holds.
                  └─> ReportService.map(…)(run: string): number [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:115]
```

<details>
<summary>27 more call stacks</summary>

**4. `AddressReportService.renderDepthReports`** — depth 10 · exported

```text
🚀 AddressReportService.renderDepthReports(args: RenderDepthReportsArguments): string [projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:252]
   ↳ Renders several callables' traced paths as one document. JSON is always an array, whatever the address count.
  └─> AddressReportService.map(…)(report: DepthReport): string [projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:262]
    └─> AddressReportService.renderDepth(args: RenderDepthArguments): string [projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:206]
       ↳ Renders the paths traced above and below one callable.
      └─> AddressReportService.renderDepthStacks(…): string [projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:86]
         ↳ Renders one direction's paths as headed, fenced trees.
        └─> AddressReportService.map(…)(stack: CallAddressStack, index: number): string [projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:97]
          └─> ReportService.renderStackTree(stack: { frames: readonly StackFrame[]; }): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:139]
             ↳ Renders every frame of a stack, entry point first, from anything holding a frame list, not only a full `CallStack`.
            └─> ReportService.map(…)(frame: StackFrame, depth: number): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:141]
              └─> ReportService.renderFrame(args: { depth: number; frame: StackFrame; }): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:44]
                 ↳ Renders one frame at its indentation, with whatever it says about itself.
                └─> ReportService.shortenSummary(summary: string): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:84]
                   ↳ Shortens a summary to fit an indented frame, keeping the opening sentence whole, or cutting on a word and marking it.
                  └─> ReportService.readFirstSentence(summary: string): string | undefined [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:37]
                     ↳ Reads a summary's opening sentence, when it has more than one.
```

**5. `MarkdownReportService.renderFindings`** — depth 9 · exported

```text
🚀 MarkdownReportService.renderFindings(args: ReactResultsArguments): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:269]
   ↳ Renders the two findings a gate weighs, and nothing else, so a failed pipeline shows why it decided.
  └─> MarkdownReportService.renderStacks(args: RenderStacksArguments): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:388]
     ↳ Renders every stack, drawn as a diagram when asked, otherwise the first few openly and the rest behind a disclosure, so…
    └─> MarkdownReportService.map(…)(stack: CallStack, index: number): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:397]
      └─> MarkdownReportService.renderStack(args: { index: number; stack: CallStack; }): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:196]
         ↳ Renders one stack: a labelled heading line and its tree in a fence.
        └─> ReportService.renderStackTree(stack: { frames: readonly StackFrame[]; }): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:139]
           ↳ Renders every frame of a stack, entry point first, from anything holding a frame list, not only a full `CallStack`.
          └─> ReportService.map(…)(frame: StackFrame, depth: number): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:141]
            └─> ReportService.renderFrame(args: { depth: number; frame: StackFrame; }): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:44]
               ↳ Renders one frame at its indentation, with whatever it says about itself.
              └─> ReportService.shortenSummary(summary: string): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:84]
                 ↳ Shortens a summary to fit an indented frame, keeping the opening sentence whole, or cutting on a word and marking it.
                └─> ReportService.readFirstSentence(summary: string): string | undefined [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:37]
                   ↳ Reads a summary's opening sentence, when it has more than one.
```

**6. `MarkdownReportService.renderProjectSection`** — depth 9 · exported

```text
🚀 MarkdownReportService.renderProjectSection(args: RenderProjectSectionArguments): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:299]
   ↳ Renders one project's section, for splicing into its own README.
  └─> MarkdownReportService.renderStacks(args: RenderStacksArguments): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:388]
     ↳ Renders every stack, drawn as a diagram when asked, otherwise the first few openly and the rest behind a disclosure, so…
    └─> MarkdownReportService.map(…)(stack: CallStack, index: number): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:397]
      └─> MarkdownReportService.renderStack(args: { index: number; stack: CallStack; }): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:196]
         ↳ Renders one stack: a labelled heading line and its tree in a fence.
        └─> ReportService.renderStackTree(stack: { frames: readonly StackFrame[]; }): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:139]
           ↳ Renders every frame of a stack, entry point first, from anything holding a frame list, not only a full `CallStack`.
          └─> ReportService.map(…)(frame: StackFrame, depth: number): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:141]
            └─> ReportService.renderFrame(args: { depth: number; frame: StackFrame; }): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:44]
               ↳ Renders one frame at its indentation, with whatever it says about itself.
              └─> ReportService.shortenSummary(summary: string): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:84]
                 ↳ Shortens a summary to fit an indented frame, keeping the opening sentence whole, or cutting on a word and marking it.
                └─> ReportService.readFirstSentence(summary: string): string | undefined [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:37]
                   ↳ Reads a summary's opening sentence, when it has more than one.
```

**7. `MarkdownReportService.renderStacks`** — depth 8 · exported

```text
🚀 MarkdownReportService.renderStacks(args: RenderStacksArguments): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:388]
   ↳ Renders every stack, drawn as a diagram when asked, otherwise the first few openly and the rest behind a disclosure, so…
  └─> MarkdownReportService.map(…)(stack: CallStack, index: number): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:397]
    └─> MarkdownReportService.renderStack(args: { index: number; stack: CallStack; }): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:196]
       ↳ Renders one stack: a labelled heading line and its tree in a fence.
      └─> ReportService.renderStackTree(stack: { frames: readonly StackFrame[]; }): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:139]
         ↳ Renders every frame of a stack, entry point first, from anything holding a frame list, not only a full `CallStack`.
        └─> ReportService.map(…)(frame: StackFrame, depth: number): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:141]
          └─> ReportService.renderFrame(args: { depth: number; frame: StackFrame; }): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:44]
             ↳ Renders one frame at its indentation, with whatever it says about itself.
            └─> ReportService.shortenSummary(summary: string): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:84]
               ↳ Shortens a summary to fit an indented frame, keeping the opening sentence whole, or cutting on a word and marking it.
              └─> ReportService.readFirstSentence(summary: string): string | undefined [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:37]
                 ↳ Reads a summary's opening sentence, when it has more than one.
```

**8. `AddressReportService.renderBreadthReports`** — depth 8 · exported

```text
🚀 AddressReportService.renderBreadthReports(args: RenderBreadthReportsArguments): string [projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:191]
   ↳ Renders several callables' direct calls as one document. JSON is always an array, whatever the address count.
  └─> AddressReportService.map(…)(report: BreadthReport): string [projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:201]
    └─> AddressReportService.renderBreadth(args: RenderBreadthArguments): string [projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:155]
       ↳ Renders one callable's direct callers and callees.
      └─> AddressReportService.renderBreadthDiagram(args: RenderBreadthArguments): string [projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:63]
         ↳ Draws every callee and caller as one diagram, the target as a stadium.
        └─> MermaidReportService.renderStacks(args: { stacks: readonly FramedStack[]; }): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/mermaid-report/mermaid-report.service.ts:178]
           ↳ Draws every stack that fits, deepest first, and says what did not.
          └─> MermaidReportService.addStack(args: { diagram: MermaidDiagram; stack: FramedStack; }): void [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/mermaid-report/mermaid-report.service.ts:67]
             ↳ Draws one stack into the diagram, reusing whatever it already holds.
            └─> MermaidReportService.addFrame(…): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/mermaid-report/mermaid-report.service.ts:39]
               ↳ Draws one frame, or returns the identifier it already has.
              └─> MermaidReportService.renderLabel(frame: StackFrame): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/mermaid-report/mermaid-report.service.ts:104]
                 ↳ Renders a frame's label, escaping what mermaid would read as syntax.
```

**9. `AddressReportService.renderDepth`** — depth 8 · exported

```text
🚀 AddressReportService.renderDepth(args: RenderDepthArguments): string [projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:206]
   ↳ Renders the paths traced above and below one callable.
  └─> AddressReportService.renderDepthStacks(…): string [projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:86]
     ↳ Renders one direction's paths as headed, fenced trees.
    └─> AddressReportService.map(…)(stack: CallAddressStack, index: number): string [projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:97]
      └─> ReportService.renderStackTree(stack: { frames: readonly StackFrame[]; }): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:139]
         ↳ Renders every frame of a stack, entry point first, from anything holding a frame list, not only a full `CallStack`.
        └─> ReportService.map(…)(frame: StackFrame, depth: number): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:141]
          └─> ReportService.renderFrame(args: { depth: number; frame: StackFrame; }): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:44]
             ↳ Renders one frame at its indentation, with whatever it says about itself.
            └─> ReportService.shortenSummary(summary: string): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:84]
               ↳ Shortens a summary to fit an indented frame, keeping the opening sentence whole, or cutting on a word and marking it.
              └─> ReportService.readFirstSentence(summary: string): string | undefined [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:37]
                 ↳ Reads a summary's opening sentence, when it has more than one.
```

**10. `AddressReportService.renderBreadth`** — depth 6 · exported

```text
🚀 AddressReportService.renderBreadth(args: RenderBreadthArguments): string [projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:155]
   ↳ Renders one callable's direct callers and callees.
  └─> AddressReportService.renderBreadthDiagram(args: RenderBreadthArguments): string [projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:63]
     ↳ Draws every callee and caller as one diagram, the target as a stadium.
    └─> MermaidReportService.renderStacks(args: { stacks: readonly FramedStack[]; }): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/mermaid-report/mermaid-report.service.ts:178]
       ↳ Draws every stack that fits, deepest first, and says what did not.
      └─> MermaidReportService.addStack(args: { diagram: MermaidDiagram; stack: FramedStack; }): void [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/mermaid-report/mermaid-report.service.ts:67]
         ↳ Draws one stack into the diagram, reusing whatever it already holds.
        └─> MermaidReportService.addFrame(…): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/mermaid-report/mermaid-report.service.ts:39]
           ↳ Draws one frame, or returns the identifier it already has.
          └─> MermaidReportService.renderLabel(frame: StackFrame): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/mermaid-report/mermaid-report.service.ts:104]
             ↳ Renders a frame's label, escaping what mermaid would read as syntax.
```

**11. `MermaidReportService.renderReactResults`** — depth 5 · exported

```text
🚀 MermaidReportService.renderReactResults(args: { results: readonly ReactResult[]; }): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/mermaid-report/mermaid-report.service.ts:169]
   ↳ Draws each React result as a stack, sharing nodes at the same source location.
  └─> MermaidReportService.renderStacks(args: { stacks: readonly FramedStack[]; }): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/mermaid-report/mermaid-report.service.ts:178]
     ↳ Draws every stack that fits, deepest first, and says what did not.
    └─> MermaidReportService.addStack(args: { diagram: MermaidDiagram; stack: FramedStack; }): void [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/mermaid-report/mermaid-report.service.ts:67]
       ↳ Draws one stack into the diagram, reusing whatever it already holds.
      └─> MermaidReportService.addFrame(…): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/mermaid-report/mermaid-report.service.ts:39]
         ↳ Draws one frame, or returns the identifier it already has.
        └─> MermaidReportService.renderLabel(frame: StackFrame): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/mermaid-report/mermaid-report.service.ts:104]
           ↳ Renders a frame's label, escaping what mermaid would read as syntax.
```

**12. `WorkspaceReportService.renderProjectIndex`** — depth 5 · exported

```text
🚀 WorkspaceReportService.renderProjectIndex(args: RenderProjectIndexArguments): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/workspace-report/workspace-report.service.ts:146]
   ↳ Renders one row per project: what it measured, and its limit as a bare number, since only one origin is reachable.
  └─> WorkspaceReportService.buildRows(args: RenderProjectIndexArguments): ProjectIndexRow[] [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/workspace-report/workspace-report.service.ts:85]
     ↳ Reads each project's report and resolved limits into one row, so both sections render from the same rows.
    └─> WorkspaceReportService.map(…)(…): { deepest: number; headroom: number; limit: number; projectName: string; reactResultCount: number; widest: number; } [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/workspace-report/workspace-report.service.ts:86]
      └─> WorkspaceReportService.widestBreadth(report: ProjectReport): number [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/workspace-report/workspace-report.service.ts:72]
         ↳ The widest single callable a project declares, or zero when it has none.
        └─> WorkspaceReportService.reduce(…)(widest: number, candidate: CallableBreadthReport): number [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/workspace-report/workspace-report.service.ts:74]
```

**13. `ReportService.renderStackTree`** — depth 5 · exported

```text
🚀 ReportService.renderStackTree(stack: { frames: readonly StackFrame[]; }): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:139]
   ↳ Renders every frame of a stack, entry point first, from anything holding a frame list, not only a full `CallStack`.
  └─> ReportService.map(…)(frame: StackFrame, depth: number): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:141]
    └─> ReportService.renderFrame(args: { depth: number; frame: StackFrame; }): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:44]
       ↳ Renders one frame at its indentation, with whatever it says about itself.
      └─> ReportService.shortenSummary(summary: string): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:84]
         ↳ Shortens a summary to fit an indented frame, keeping the opening sentence whole, or cutting on a word and marking it.
        └─> ReportService.readFirstSentence(summary: string): string | undefined [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:37]
           ↳ Reads a summary's opening sentence, when it has more than one.
```

**14. `ProjectReportsService.findOwnedFindings`** — depth 5 · exported

```text
🚀 ProjectReportsService.findOwnedFindings(args: FindOwnedFindingsArguments): OwnedFindings [projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:99]
   ↳ Picks the findings a named set of projects owns, and nothing else. A named project with no reports contributes nothing.
  └─> ProjectReportsService.findDeepStacks(…): DeepStackFinding[] [projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:78]
     ↳ Picks the stacks a run should fail on, deepest first, each judged against its owning project's own limit.
    └─> ProjectReportsService.flatMap(…)(this: undefined, report: ProjectReport): DeepStackFinding[] [projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:83]
      └─> ProjectReportsService.findProjectDeepStacks(args: { limit: number; report: ProjectReport; }): DeepStackFinding[] [projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:31]
         ↳ Picks the stacks one project's own depth limit fails on.
        └─> ProjectReportsService.map(…)(stack: CallStack): DeepStackFinding [projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:37]
```

**15. `MermaidReportService.renderStacks`** — depth 4 · exported

```text
🚀 MermaidReportService.renderStacks(args: { stacks: readonly FramedStack[]; }): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/mermaid-report/mermaid-report.service.ts:178]
   ↳ Draws every stack that fits, deepest first, and says what did not.
  └─> MermaidReportService.addStack(args: { diagram: MermaidDiagram; stack: FramedStack; }): void [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/mermaid-report/mermaid-report.service.ts:67]
     ↳ Draws one stack into the diagram, reusing whatever it already holds.
    └─> MermaidReportService.addFrame(…): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/mermaid-report/mermaid-report.service.ts:39]
       ↳ Draws one frame, or returns the identifier it already has.
      └─> MermaidReportService.renderLabel(frame: StackFrame): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/mermaid-report/mermaid-report.service.ts:104]
         ↳ Renders a frame's label, escaping what mermaid would read as syntax.
```

**16. `WorkspaceReportService.buildRows`** — depth 4 · exported

```text
🚀 WorkspaceReportService.buildRows(args: RenderProjectIndexArguments): ProjectIndexRow[] [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/workspace-report/workspace-report.service.ts:85]
   ↳ Reads each project's report and resolved limits into one row, so both sections render from the same rows.
  └─> WorkspaceReportService.map(…)(…): { deepest: number; headroom: number; limit: number; projectName: string; reactResultCount: number; widest: number; } [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/workspace-report/workspace-report.service.ts:86]
    └─> WorkspaceReportService.widestBreadth(report: ProjectReport): number [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/workspace-report/workspace-report.service.ts:72]
       ↳ The widest single callable a project declares, or zero when it has none.
      └─> WorkspaceReportService.reduce(…)(widest: number, candidate: CallableBreadthReport): number [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/workspace-report/workspace-report.service.ts:74]
```

**17. `OutputMarkdownService.sync`** — depth ≥ 4 · exported

```text
🚀 OutputMarkdownService.sync(args: SyncMarkdownArguments): boolean [projects/ic-suite/callidescope/callidescope-output/src/modules/output-markdown/output-markdown.service.ts:164]
   ↳ Syncs the configured markdown destination with the current findings.
  └─> OutputMarkdownService.syncAnchoredBlock(args: SyncAnchoredBlockArguments): boolean [projects/ic-suite/callidescope/callidescope-output/src/modules/output-markdown/output-markdown.service.ts:190]
     ↳ Splices the anchored block into a file, appending or creating it as needed, and in check mode only reports drift.
    └─> OutputMarkdownService.buildBlockPattern(destination: SyncAnchoredBlockArguments["destination"]): RegExp [projects/ic-suite/callidescope/callidescope-output/src/modules/output-markdown/output-markdown.service.ts:53]
       ↳ Builds the pattern matching everything between the two anchors.
      └─> OutputMarkdownService.escapePattern(value: string): string [projects/ic-suite/callidescope/callidescope-output/src/modules/output-markdown/output-markdown.service.ts:62]
         ↳ Escapes a marker so it can sit inside a pattern.
```

**18. `ProjectReportsService.findDeepStacks`** — depth 4 · exported

```text
🚀 ProjectReportsService.findDeepStacks(…): DeepStackFinding[] [projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:78]
   ↳ Picks the stacks a run should fail on, deepest first, each judged against its owning project's own limit.
  └─> ProjectReportsService.flatMap(…)(this: undefined, report: ProjectReport): DeepStackFinding[] [projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:83]
    └─> ProjectReportsService.findProjectDeepStacks(args: { limit: number; report: ProjectReport; }): DeepStackFinding[] [projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:31]
       ↳ Picks the stacks one project's own depth limit fails on.
      └─> ProjectReportsService.map(…)(stack: CallStack): DeepStackFinding [projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:37]
```

**19. `ProjectReportsService.findWideCallables`** — depth 4 · exported

```text
🚀 ProjectReportsService.findWideCallables(…): WideCallableFinding[] [projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:140]
   ↳ Picks the callables a run should fail on, widest first, each judged by its declaring project.
  └─> ProjectReportsService.flatMap(…)(this: undefined, report: ProjectReport): WideCallableFinding[] [projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:145]
    └─> ProjectReportsService.findProjectWideCallables(args: { limit: number; report: ProjectReport; }): WideCallableFinding[] [projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:46]
       ↳ Picks the callables one project's own breadth limit fails on.
      └─> ProjectReportsService.map(…)(breadth: CallableBreadthReport): WideCallableFinding [projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:52]
```

**20. `OutputMarkdownService.syncAnchoredBlock`** — depth ≥ 4 · orphan-root

```text
🚀 OutputMarkdownService.syncAnchoredBlock(…): boolean [projects/ic-suite/callidescope/callidescope-output/src/modules/output-markdown/output-markdown.service.ts:148]
  └─> OutputMarkdownService.syncAnchoredBlock(args: SyncAnchoredBlockArguments): boolean [projects/ic-suite/callidescope/callidescope-output/src/modules/output-markdown/output-markdown.service.ts:190]
     ↳ Splices the anchored block into a file, appending or creating it as needed, and in check mode only reports drift.
    └─> OutputMarkdownService.buildBlockPattern(destination: SyncAnchoredBlockArguments["destination"]): RegExp [projects/ic-suite/callidescope/callidescope-output/src/modules/output-markdown/output-markdown.service.ts:53]
       ↳ Builds the pattern matching everything between the two anchors.
      └─> OutputMarkdownService.escapePattern(value: string): string [projects/ic-suite/callidescope/callidescope-output/src/modules/output-markdown/output-markdown.service.ts:62]
         ↳ Escapes a marker so it can sit inside a pattern.
```

**21. `WorkspaceReportService.renderHeadroom`** — depth 3 · exported

```text
🚀 WorkspaceReportService.renderHeadroom(rows: readonly ProjectIndexRow[]): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/workspace-report/workspace-report.service.ts:125]
   ↳ Counts how many projects sit in each headroom bucket.
  └─> WorkspaceReportService.map(…)(row: ProjectIndexRow): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/workspace-report/workspace-report.service.ts:126]
    └─> WorkspaceReportService.bucketFor(row: ProjectIndexRow): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/workspace-report/workspace-report.service.ts:49]
       ↳ Sorts a project's headroom into its scoreboard bucket.
```

**22. `ReportService.renderCodeCell`** — depth 3 · exported

```text
🚀 ReportService.renderCodeCell(text: string): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:105]
   ↳ Renders a code span for a table cell, where a bare pipe would end the cell.
  └─> ReportService.renderCodeSpan(text: string): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:112]
     ↳ Renders text as a code span on one line, fenced by more backticks than it holds.
    └─> ReportService.map(…)(run: string): number [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:115]
```

**23. `OutputMarkdownService.syncAnchoredBlock`** — depth ≥ 3 · exported

```text
🚀 OutputMarkdownService.syncAnchoredBlock(args: SyncAnchoredBlockArguments): boolean [projects/ic-suite/callidescope/callidescope-output/src/modules/output-markdown/output-markdown.service.ts:190]
   ↳ Splices the anchored block into a file, appending or creating it as needed, and in check mode only reports drift.
  └─> OutputMarkdownService.buildBlockPattern(destination: SyncAnchoredBlockArguments["destination"]): RegExp [projects/ic-suite/callidescope/callidescope-output/src/modules/output-markdown/output-markdown.service.ts:53]
     ↳ Builds the pattern matching everything between the two anchors.
    └─> OutputMarkdownService.escapePattern(value: string): string [projects/ic-suite/callidescope/callidescope-output/src/modules/output-markdown/output-markdown.service.ts:62]
       ↳ Escapes a marker so it can sit inside a pattern.
```

**24. `ProjectReportsService.findUnreadProjects`** — depth 3 · exported

```text
🚀 ProjectReportsService.findUnreadProjects(…): string[] [projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:124]
   ↳ Picks the named projects a run opened no file of its own from, judged by their file count rather than callables.
  └─> ProjectReportsService.filter(…)(projectName: string): boolean [projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:130]
    └─> ProjectReportsService.find(…)(report: ProjectReport): boolean [projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:131]
```

**25. `ReportFindingsService.reportFindings`** — depth 3 · exported

```text
🚀 ReportFindingsService.reportFindings(args: ReportFindingsArguments): void [projects/ic-suite/callidescope/callidescope-output/src/modules/report-findings/report-findings.service.ts:149]
   ↳ Weighs every finding a run can produce and fails on any of them, announcing each kind separately so its fix is clear.
  └─> ReportFindingsService.reportDeepStacks(args: ReportFindingsArguments): boolean [projects/ic-suite/callidescope/callidescope-output/src/modules/report-findings/report-findings.service.ts:31]
     ↳ Names the stacks that ran deeper than allowed. Reported whether or not the run gates on them; only a depth gate fails.
    └─> ReportFindingsService.map(…)(stack: DeepStackFinding): number [projects/ic-suite/callidescope/callidescope-output/src/modules/report-findings/report-findings.service.ts:40]
```

**26. `ComparisonReportService.anonymous`** — depth 3 · orphan-root

```text
🚀 ComparisonReportService.anonymous(address: string): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:131]
  └─> ComparisonReportService.formatName(name: string): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:110]
     ↳ A name as HTML code, holding nothing markdown, HTML or a table would read.
    └─> ComparisonReportService.replaceAll(…)(character: string): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:113]
```

**27. `ReportService.renderCodeSpan`** — depth 2 · exported

```text
🚀 ReportService.renderCodeSpan(text: string): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:112]
   ↳ Renders text as a code span on one line, fenced by more backticks than it holds.
  └─> ReportService.map(…)(run: string): number [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:115]
```

**28. `ReportService.renderRenderStackTree`** — depth 2 · exported

```text
🚀 ReportService.renderRenderStackTree(frames: readonly ReactFrame[]): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:123]
   ↳ Renders each render node in the same indented frame style as a call stack.
  └─> ReportService.map(…)(frame: ReactFrame, depth: number): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:125]
```

**29. `OutputJsonService.sync`** — depth 2 · exported

```text
🚀 OutputJsonService.sync(args: SyncJsonArguments): boolean [projects/ic-suite/callidescope/callidescope-output/src/modules/output-json/output-json.service.ts:60]
   ↳ Syncs the configured JSON file with the findings: writes in write mode, and in check mode reports whether it is current.
  └─> OutputJsonService.buildReport(args: BuildReportArguments): string [projects/ic-suite/callidescope/callidescope-output/src/modules/output-json/output-json.service.ts:49]
     ↳ Renders the JSON report for the traced findings, ending with a newline so formatters and check mode agree.
```

**30. `OutputMarkdownService.wrapInAnchors`** — depth 2 · orphan-root

```text
🚀 OutputMarkdownService.wrapInAnchors(override: string | undefined): string [projects/ic-suite/callidescope/callidescope-output/src/modules/output-markdown/output-markdown.service.ts:155]
  └─> OutputMarkdownService.wrapInAnchors(args: WrapInAnchorsArguments): string [projects/ic-suite/callidescope/callidescope-output/src/modules/output-markdown/output-markdown.service.ts:220]
     ↳ Wraps content in the configured anchors.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `MarkdownReportService.renderRun` | 7 | `MarkdownReportService.subsectionPrefix`, `WorkspaceReportService.buildRows`, `MarkdownReportService.renderSummaryTable`, `WorkspaceReportService.renderProjectIndex`, `WorkspaceReportService.renderHeadroom`, `MarkdownReportService.renderStacks`, `MarkdownReportService.renderRunBreadthAndFindings` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:341` |
| `ComparisonReportService.renderStack` | 7 | `ComparisonReportService.map(…)`, `ComparisonReportService.labelNames`, `ComparisonReportService.map(…)`, `ComparisonReportService.find(…)`, `ComparisonReportService.formatName`, `ComparisonReportService.flatMap(…)`, `ComparisonReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:316` |
| `ComparisonReportService.render` | 7 | `ComparisonItemsService.nameProjects`, `ComparisonItemsService.listItems`, `ComparisonReportService.renderKept`, `ComparisonReportService.countFitting`, `ComparisonReportService.renderNote`, `ComparisonReportService.find(…)`, `ComparisonReportService.countChanges` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:453` |

<details>
<summary>136 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `ComparisonItemsService.listChanges` | 6 | `ComparisonItemsService.map(…)`, `ComparisonItemsService.map(…)`, `ComparisonItemsService.map(…)`, `ComparisonItemsService.filter(…)`, `ComparisonItemsService.map(…)`, `ComparisonItemsService.filter(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/modules/comparison-items/comparison-items.service.ts:194` |
| `ComparisonItemsService.listCounts` | 6 | `ComparisonItemsService.countRows`, `ComparisonItemsService.countDepths`, `ComparisonItemsService.countBreadths`, `ComparisonItemsService.countRoles`, `ComparisonItemsService.map(…)`, `ComparisonItemsService.filter(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/modules/comparison-items/comparison-items.service.ts:327` |
| `ComparisonItemsService.nameProjects` | 6 | `ComparisonItemsService.flatMap(…)`, `ComparisonItemsService.map(…)`, `ComparisonItemsService.map(…)`, `ComparisonItemsService.map(…)`, `ComparisonItemsService.map(…)`, `ComparisonItemsService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/modules/comparison-items/comparison-items.service.ts:365` |
| `ComparisonReportService.renderTables` | 6 | `ComparisonReportService.filter(…)`, `ComparisonReportService.filter(…)`, `ComparisonReportService.labelRows`, `ComparisonReportService.renderChangeTable`, `ComparisonReportService.renderUpdateTable`, `ComparisonReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:388` |
| `MarkdownReportService.renderProjectSection` | 5 | `MarkdownReportService.renderSummaryTable`, `MarkdownReportService.renderProjectLimits`, `WorkspaceReportService.limitsFor`, `MarkdownReportService.renderStacks`, `MarkdownReportService.renderCallableBreadths` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:299` |
| `OutputMarkdownService.syncAnchoredBlock` | 5 | `MissingMarkdownPathError.constructor`, `OutputMarkdownService.readExisting`, `OutputMarkdownService.wrapInAnchors`, `OutputMarkdownService.buildBlockPattern`, `OutputMarkdownService.spliceBlock` | `projects/ic-suite/callidescope/callidescope-output/src/modules/output-markdown/output-markdown.service.ts:190` |
| `ProjectReportsService.findOwnedFindings` | 5 | `ProjectReportsService.filter(…)`, `ProjectReportsService.map(…)`, `ProjectReportsService.filter(…)`, `ProjectReportsService.findDeepStacks`, `ProjectReportsService.findWideCallables` | `projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:99` |
| `ReportFindingsService.reportReactResults` | 5 | `ReportFindingsService.filter(…)`, `ReportFindingsService.filter(…)`, `ReportFindingsService.map(…)`, `ReportFindingsService.map(…)`, `ReportFindingsService.some(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report-findings/report-findings.service.ts:64` |
| `ReportFindingsService.reportFindings` | 5 | `ReportFindingsService.reportStaleness`, `ReportFindingsService.reportDeepStacks`, `ReportFindingsService.reportReactResults`, `ReportFindingsService.reportWideCallables`, `ReportFindingsService.reportEmptyTrace` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report-findings/report-findings.service.ts:149` |
| `ComparisonItemsService.foldTails` | 5 | `ComparisonItemsService.keyOf`, `ComparisonItemsService.map(…)`, `ComparisonItemsService.map(…)`, `ComparisonItemsService.map(…)`, `ComparisonItemsService.filter(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/modules/comparison-items/comparison-items.service.ts:136` |
| `ComparisonItemsService.listStacks` | 5 | `ComparisonItemsService.foldTails`, `ComparisonItemsService.findStacks`, `ComparisonItemsService.listProjectsByName`, `ComparisonItemsService.toSorted(…)`, `ComparisonItemsService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/modules/comparison-items/comparison-items.service.ts:248` |
| `ComparisonReportService.map(…)` | 5 | `ComparisonReportService.filter(…)`, `ComparisonReportService.labelNames`, `ComparisonReportService.map(…)`, `ComparisonReportService.flatMap(…)`, `ComparisonReportService.formatName` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:200` |
| `ComparisonReportService.renderProject` | 5 | `ComparisonReportService.filter(…)`, `ComparisonReportService.filter(…)`, `ComparisonReportService.formatName`, `ComparisonReportService.renderTables`, `ComparisonReportService.renderStacks` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:290` |
| `AddressReportService.renderBreadthDiagram` | 4 | `AddressReportService.toFrame`, `AddressReportService.map(…)`, `AddressReportService.map(…)`, `MermaidReportService.renderStacks` | `projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:63` |
| `ComparisonItemsService.findStacks` | 4 | `ComparisonItemsService.map(…)`, `ComparisonItemsService.filter(…)`, `ComparisonItemsService.map(…)`, `ComparisonItemsService.flatMap(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/modules/comparison-items/comparison-items.service.ts:102` |
| `ComparisonItemsService.listItems` | 4 | `ComparisonItemsService.listChanges`, `ComparisonItemsService.map(…)`, `ComparisonItemsService.listUnresolved`, `ComparisonItemsService.listStacks` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/modules/comparison-items/comparison-items.service.ts:345` |
| `ComparisonReportService.renderEntryOnly` | 4 | `ComparisonReportService.filter(…)`, `ComparisonReportService.map(…)`, `ComparisonReportService.listProjects`, `ComparisonReportService.renderDetails` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:198` |
| `ComparisonReportService.renderKept` | 4 | `ComparisonReportService.renderHeading`, `ComparisonReportService.renderProjects`, `ComparisonReportService.renderEntryOnly`, `ComparisonReportService.renderNote` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:266` |
| `ComparisonReportService.renderStacks` | 4 | `ComparisonItemsService.groupStacks`, `ComparisonReportService.some(…)`, `ComparisonReportService.renderDetails`, `ComparisonReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:351` |
| `WriteDestinationsService.syncDestinations` | 4 | `OutputJsonService.sync`, `OutputMarkdownService.sync`, `MarkdownReportService.renderRun`, `WriteDestinationsService.syncProjectDestinations` | `projects/ic-suite/callidescope/callidescope-output/src/modules/write-destinations/write-destinations.service.ts:110` |
| `MermaidReportService.renderStacks` | 3 | `MermaidReportService.countNewCallables`, `MermaidReportService.addStack`, `MermaidReportService.renderDiagram` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/mermaid-report/mermaid-report.service.ts:178` |
| `WorkspaceReportService.renderProjectIndex` | 3 | `WorkspaceReportService.buildRows`, `WorkspaceReportService.some(…)`, `WorkspaceReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/workspace-report/workspace-report.service.ts:146` |
| `ReportService.renderFrame` | 3 | `ReportService.renderSignature`, `ReportService.renderMarkers`, `ReportService.shortenSummary` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:44` |
| `MarkdownReportService.renderCallableBreadths` | 3 | `MarkdownReportService.renderTable`, `MarkdownReportService.map(…)`, `MarkdownReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:61` |
| `MarkdownReportService.renderReactResults` | 3 | `MarkdownReportService.map(…)`, `MermaidReportService.renderReactResults`, `MarkdownReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:136` |
| `MarkdownReportService.renderFindings` | 3 | `MarkdownReportService.renderStacks`, `MarkdownReportService.renderWideCallableLines`, `MarkdownReportService.renderReactResults` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:269` |
| `AddressReportService.renderBreadth` | 3 | `AddressReportService.buildBreadthPayload`, `AddressReportService.renderBreadthDiagram`, `AddressReportService.renderReferenceTable` | `projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:155` |
| `AddressReportService.renderDepth` | 3 | `AddressReportService.buildDepthPayload`, `MermaidReportService.renderStacks`, `AddressReportService.renderDepthStacks` | `projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:206` |
| `OutputMarkdownService.spliceBlock` | 3 | `OutputMarkdownService.replace(…)`, `OutputMarkdownService.appendBlock`, `OutputMarkdownService.replaceOrphanedBlock` | `projects/ic-suite/callidescope/callidescope-output/src/modules/output-markdown/output-markdown.service.ts:110` |
| `ComparisonItemsService.countBreadths` | 3 | `ComparisonItemsService.map(…)`, `ComparisonItemsService.filter(…)`, `ComparisonItemsService.filter(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/modules/comparison-items/comparison-items.service.ts:29` |
| `ComparisonReportService.describeAffected` | 3 | `ComparisonReportService.renderEntryPoints`, `ComparisonItemsService.shortenAddress`, `ComparisonReportService.labelNames` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:77` |
| `ComparisonReportService.flatMap(…)` | 3 | `ComparisonReportService.toSorted(…)`, `ComparisonReportService.map(…)`, `ComparisonReportService.filter(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:203` |
| `ComparisonReportService.renderProjects` | 3 | `ComparisonReportService.listProjects`, `ComparisonReportService.filter(…)`, `ComparisonReportService.flatMap(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:305` |
| `ComparisonReportService.map(…)` | 3 | `ComparisonReportService.markName`, `ComparisonReportService.formatName`, `ComparisonItemsService.shortenAddress` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:340` |
| `MermaidReportService.countNewCallables` | 2 | `MermaidReportService.filter(…)`, `MermaidReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/mermaid-report/mermaid-report.service.ts:90` |
| `MermaidReportService.renderReactResults` | 2 | `MermaidReportService.renderStacks`, `MermaidReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/mermaid-report/mermaid-report.service.ts:169` |
| `WorkspaceReportService.buildRows` | 2 | `WorkspaceReportService.map(…)`, `WorkspaceReportService.toSorted(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/workspace-report/workspace-report.service.ts:85` |
| `WorkspaceReportService.map(…)` | 2 | `WorkspaceReportService.limitsFor`, `WorkspaceReportService.widestBreadth` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/workspace-report/workspace-report.service.ts:86` |
| `WorkspaceReportService.renderHeadroom` | 2 | `WorkspaceReportService.map(…)`, `WorkspaceReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/workspace-report/workspace-report.service.ts:125` |
| `MarkdownReportService.toRow` | 2 | `MarkdownReportService.toCell`, `MarkdownReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:67` |
| `MarkdownReportService.map(…)` | 2 | `MarkdownReportService.renderReactResultLabel`, `ReportService.renderRenderStackTree` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:155` |
| `MarkdownReportService.renderRunBreadthAndFindings` | 2 | `MarkdownReportService.renderCallableBreadths`, `MarkdownReportService.renderReactResults` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:168` |
| `MarkdownReportService.renderStack` | 2 | `ReportService.renderCodeSpan`, `ReportService.renderStackTree` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:196` |
| `MarkdownReportService.renderStacks` | 2 | `MermaidReportService.renderStacks`, `MarkdownReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:388` |
| `AddressReportService.renderBreadthReports` | 2 | `AddressReportService.map(…)`, `AddressReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:191` |
| `AddressReportService.renderDepthReports` | 2 | `AddressReportService.map(…)`, `AddressReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:252` |
| `OutputJsonService.sync` | 2 | `OutputJsonService.buildReport`, `OutputJsonService.readExisting` | `projects/ic-suite/callidescope/callidescope-output/src/modules/output-json/output-json.service.ts:60` |
| `OutputMarkdownService.sync` | 2 | `OutputMarkdownService.syncAnchoredBlock`, `OutputMarkdownService.buildHelpers` | `projects/ic-suite/callidescope/callidescope-output/src/modules/output-markdown/output-markdown.service.ts:164` |
| `ProjectReportsService.findProjectDeepStacks` | 2 | `ProjectReportsService.map(…)`, `ProjectReportsService.filter(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:31` |
| `ProjectReportsService.findProjectWideCallables` | 2 | `ProjectReportsService.map(…)`, `ProjectReportsService.filter(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:46` |
| `ProjectReportsService.findDeepStacks` | 2 | `ProjectReportsService.toSorted(…)`, `ProjectReportsService.flatMap(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:78` |
| `ProjectReportsService.flatMap(…)` | 2 | `ProjectReportsService.findProjectDeepStacks`, `ProjectReportsService.readProjectLimits` | `projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:83` |
| `ProjectReportsService.findWideCallables` | 2 | `ProjectReportsService.toSorted(…)`, `ProjectReportsService.flatMap(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:140` |
| `ProjectReportsService.flatMap(…)` | 2 | `ProjectReportsService.findProjectWideCallables`, `ProjectReportsService.readProjectLimits` | `projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:145` |
| `ReportFindingsService.reportDeepStacks` | 2 | `ReportFindingsService.map(…)`, `ReportFindingsService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report-findings/report-findings.service.ts:31` |
| `ReportFindingsService.reportWideCallables` | 2 | `ReportFindingsService.map(…)`, `ReportFindingsService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report-findings/report-findings.service.ts:123` |
| `ComparisonItemsService.map(…)` | 2 | `ComparisonItemsService.filter(…)`, `ComparisonItemsService.flatMap(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/modules/comparison-items/comparison-items.service.ts:49` |
| `ComparisonItemsService.countRoles` | 2 | `ComparisonItemsService.filter(…)`, `ComparisonItemsService.filter(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/modules/comparison-items/comparison-items.service.ts:72` |
| `ComparisonItemsService.countRows` | 2 | `ComparisonItemsService.filter(…)`, `ComparisonItemsService.filter(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/modules/comparison-items/comparison-items.service.ts:89` |
| `ComparisonItemsService.listProjectsByName` | 2 | `ComparisonItemsService.map(…)`, `ComparisonItemsService.shortenAddress` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/modules/comparison-items/comparison-items.service.ts:223` |
| `ComparisonItemsService.map(…)` | 2 | `ComparisonItemsService.rename`, `ComparisonItemsService.name` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/modules/comparison-items/comparison-items.service.ts:405` |
| `ComparisonReportService.anonymous` | 2 | `ComparisonItemsService.shortenAddress`, `ComparisonReportService.formatName` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:131` |
| `ComparisonReportService.labelRows` | 2 | `ComparisonReportService.labelNames`, `ComparisonReportService.flatMap(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:142` |
| `ComparisonReportService.listProjects` | 2 | `ComparisonReportService.toSorted(…)`, `ComparisonReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:157` |
| `ComparisonReportService.renderChangeTable` | 2 | `ComparisonReportService.renderTable`, `ComparisonReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:169` |
| `ComparisonReportService.renderEntryPoints` | 2 | `ComparisonReportService.labelNames`, `ComparisonReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:225` |
| `ComparisonReportService.renderHeading` | 2 | `ComparisonReportService.countChanges`, `ComparisonReportService.renderUnresolved` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:252` |
| `ComparisonReportService.renderUnresolved` | 2 | `ComparisonReportService.filter(…)`, `ComparisonReportService.flatMap(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:403` |
| `ComparisonReportService.flatMap(…)` | 2 | `ComparisonReportService.map(…)`, `ComparisonReportService.filter(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:405` |
| `ComparisonReportService.renderUpdateTable` | 2 | `ComparisonReportService.renderTable`, `ComparisonReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:424` |
| `ComparisonReportService.map(…)` | 2 | `ComparisonReportService.formatDepth`, `ComparisonReportService.describeAffected` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:431` |
| `WriteDestinationsService.syncProjectSections` | 2 | `OutputMarkdownService.sync`, `MarkdownReportService.renderProjectSection` | `projects/ic-suite/callidescope/callidescope-output/src/modules/write-destinations/write-destinations.service.ts:69` |
| `MermaidReportService.addFrame` | 1 | `MermaidReportService.renderLabel` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/mermaid-report/mermaid-report.service.ts:39` |
| `MermaidReportService.addStack` | 1 | `MermaidReportService.addFrame` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/mermaid-report/mermaid-report.service.ts:67` |
| `MermaidReportService.renderReactResultAsStack` | 1 | `MermaidReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/mermaid-report/mermaid-report.service.ts:115` |
| `MermaidReportService.map(…)` | 1 | `MermaidReportService.renderReactResultFrame` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/mermaid-report/mermaid-report.service.ts:117` |
| `MermaidReportService.map(…)` | 1 | `MermaidReportService.renderReactResultAsStack` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/mermaid-report/mermaid-report.service.ts:171` |
| `WorkspaceReportService.widestBreadth` | 1 | `WorkspaceReportService.reduce(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/workspace-report/workspace-report.service.ts:72` |
| `WorkspaceReportService.map(…)` | 1 | `WorkspaceReportService.bucketFor` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/workspace-report/workspace-report.service.ts:126` |
| `WorkspaceReportService.map(…)` | 1 | `WorkspaceReportService.filter(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/workspace-report/workspace-report.service.ts:132` |
| `ReportService.shortenSummary` | 1 | `ReportService.readFirstSentence` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:84` |
| `ReportService.renderCodeCell` | 1 | `ReportService.renderCodeSpan` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:105` |
| `ReportService.renderCodeSpan` | 1 | `ReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:112` |
| `ReportService.renderRenderStackTree` | 1 | `ReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:123` |
| `ReportService.renderStackTree` | 1 | `ReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:139` |
| `ReportService.map(…)` | 1 | `ReportService.renderFrame` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:141` |
| `MarkdownReportService.toCell` | 1 | `ReportService.renderCodeCell` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:65` |
| `MarkdownReportService.map(…)` | 1 | `MarkdownReportService.toCell` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:68` |
| `MarkdownReportService.map(…)` | 1 | `MarkdownReportService.toRow` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:73` |
| `MarkdownReportService.map(…)` | 1 | `MarkdownReportService.toRow` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:88` |
| `MarkdownReportService.renderProjectLimits` | 1 | `MarkdownReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:107` |
| `MarkdownReportService.map(…)` | 1 | `MarkdownReportService.renderLimitCell` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:111` |
| `MarkdownReportService.map(…)` | 1 | `MarkdownReportService.renderReactResultLabel` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:140` |
| `MarkdownReportService.renderWideCallableLines` | 1 | `MarkdownReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:240` |
| `MarkdownReportService.map(…)` | 1 | `ReportService.renderCodeSpan` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:249` |
| `MarkdownReportService.map(…)` | 1 | `MarkdownReportService.renderStack` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:397` |
| `AddressReportService.map(…)` | 1 | `AddressReportService.toFrame` | `projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:74` |
| `AddressReportService.map(…)` | 1 | `AddressReportService.toFrame` | `projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:77` |
| `AddressReportService.renderDepthStacks` | 1 | `AddressReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:86` |
| `AddressReportService.map(…)` | 1 | `ReportService.renderStackTree` | `projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:97` |
| `AddressReportService.renderReferenceTable` | 1 | `AddressReportService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:118` |
| `AddressReportService.map(…)` | 1 | `ReportService.renderCodeCell` | `projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:127` |
| `AddressReportService.map(…)` | 1 | `AddressReportService.buildBreadthPayload` | `projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:194` |
| `AddressReportService.map(…)` | 1 | `AddressReportService.renderBreadth` | `projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:201` |
| `AddressReportService.map(…)` | 1 | `AddressReportService.buildDepthPayload` | `projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:255` |
| `AddressReportService.map(…)` | 1 | `AddressReportService.renderDepth` | `projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:262` |
| `OutputMarkdownService.buildBlockPattern` | 1 | `OutputMarkdownService.escapePattern` | `projects/ic-suite/callidescope/callidescope-output/src/modules/output-markdown/output-markdown.service.ts:53` |
| `OutputMarkdownService.syncAnchoredBlock` | 1 | `OutputMarkdownService.syncAnchoredBlock` | `projects/ic-suite/callidescope/callidescope-output/src/modules/output-markdown/output-markdown.service.ts:148` |
| `OutputMarkdownService.wrapInAnchors` | 1 | `OutputMarkdownService.wrapInAnchors` | `projects/ic-suite/callidescope/callidescope-output/src/modules/output-markdown/output-markdown.service.ts:155` |
| `ProjectReportsService.findUnreadProjects` | 1 | `ProjectReportsService.filter(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:124` |
| `ProjectReportsService.filter(…)` | 1 | `ProjectReportsService.find(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/project-reports/project-reports.service.ts:130` |
| `ComparisonItemsService.countDepths` | 1 | `ComparisonItemsService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/modules/comparison-items/comparison-items.service.ts:46` |
| `ComparisonItemsService.filter(…)` | 1 | `ComparisonItemsService.isEntryOnly` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/modules/comparison-items/comparison-items.service.ts:108` |
| `ComparisonItemsService.map(…)` | 1 | `ComparisonItemsService.keyOf` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/modules/comparison-items/comparison-items.service.ts:151` |
| `ComparisonItemsService.map(…)` | 1 | `ComparisonItemsService.keyOf` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/modules/comparison-items/comparison-items.service.ts:153` |
| `ComparisonItemsService.filter(…)` | 1 | `ComparisonItemsService.isEntryOnly` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/modules/comparison-items/comparison-items.service.ts:205` |
| `ComparisonItemsService.filter(…)` | 1 | `ComparisonItemsService.isEntryOnly` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/modules/comparison-items/comparison-items.service.ts:213` |
| `ComparisonItemsService.toSorted(…)` | 1 | `ComparisonItemsService.keyShared` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/modules/comparison-items/comparison-items.service.ts:253` |
| `ComparisonItemsService.map(…)` | 1 | `ComparisonItemsService.shortenAddress` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/modules/comparison-items/comparison-items.service.ts:259` |
| `ComparisonItemsService.listUnresolved` | 1 | `ComparisonItemsService.map(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/modules/comparison-items/comparison-items.service.ts:274` |
| `ComparisonItemsService.groupStacks` | 1 | `ComparisonItemsService.keyShared` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/modules/comparison-items/comparison-items.service.ts:308` |
| `ComparisonItemsService.rename` | 1 | `ComparisonItemsService.name` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/modules/comparison-items/comparison-items.service.ts:392` |
| `ComparisonItemsService.map(…)` | 1 | `ComparisonItemsService.rename` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/modules/comparison-items/comparison-items.service.ts:398` |
| `ComparisonItemsService.map(…)` | 1 | `ComparisonItemsService.rename` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/modules/comparison-items/comparison-items.service.ts:399` |
| `ComparisonItemsService.map(…)` | 1 | `ComparisonItemsService.name` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/modules/comparison-items/comparison-items.service.ts:400` |
| `ComparisonReportService.countChanges` | 1 | `ComparisonItemsService.listCounts` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:42` |
| `ComparisonReportService.countFitting` | 1 | `ComparisonReportService.renderKept` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:55` |
| `ComparisonReportService.formatName` | 1 | `ComparisonReportService.replaceAll(…)` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:110` |
| `ComparisonReportService.labelNames` | 1 | `ComparisonItemsService.shortenAddress` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:120` |
| `ComparisonReportService.map(…)` | 1 | `ComparisonReportService.formatDepth` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:179` |
| `ComparisonReportService.flatMap(…)` | 1 | `ComparisonReportService.renderProject` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:312` |
| `ComparisonReportService.map(…)` | 1 | `ComparisonReportService.markName` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:323` |
| `ComparisonReportService.map(…)` | 1 | `ComparisonReportService.renderStack` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:362` |
| `ComparisonReportService.renderTable` | 1 | `ComparisonReportService.renderDetails` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:367` |
| `ComparisonReportService.map(…)` | 1 | `ComparisonReportService.formatName` | `projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:408` |
| `WriteDestinationsService.syncProjectDestinations` | 1 | `WriteDestinationsService.syncProjectSections` | `projects/ic-suite/callidescope/callidescope-output/src/modules/write-destinations/write-destinations.service.ts:42` |

</details>
<!-- callidescope:end -->
