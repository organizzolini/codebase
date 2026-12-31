<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/coinagerie/coinagerie-cli`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 30 |
| Files | 19 |
| Calls traced | 15 |
| Call stacks | 3 |
| Deepest stack | 13 |
| Stacks through recursion | 0 |
| Unfollowable calls | 3 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 13 |
| `maximumCallableBreadth` | 5 |

### Call stacks (depth)

**1. `MeasureCommand.run`** — depth ≥ 13 · decorated-method

```text
🚀 MeasureCommand.run(directories: string[], options?: MeasureCommandOptions): Promise<void> [projects/ic-suite/coinagerie/coinagerie-cli/src/modules/measure/measure.command.ts:187]
   ↳ Runs what the command line asked for, then says what it found.
  └─> RunService.measureDirectory(options: MeasureOptions, workingDirectory: string): Promise<MeasureResult> [projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:334]
     ↳ Collects the vocabulary of the project at `workingDirectory` and prints, checks, or writes it, as the options ask.
    └─> RunService.checkOrWrite(…): GlossaryDifference[] | undefined [projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:93]
       ↳ Checks or writes the destinations, keeping what a check found out of step or a write changed; none without a…
      └─> DeliveryService.check(args: DeliverArguments): GlossaryDifference[] [projects/ic-suite/coinagerie/coinagerie-output/src/modules/delivery/delivery.service.ts:95]
         ↳ How each destination differs from the vocabulary, writing nothing.
        └─> DeliveryService.readAll(destinations: DeliveryDestination[]): ReadDestination[] [projects/ic-suite/coinagerie/coinagerie-output/src/modules/delivery/delivery.service.ts:76]
           ↳ Reads and parses every destination, throwing before anything is written.
          └─> DeliveryService.map(…)(…): { content: string | undefined; destination: DeliveryDestination; glossary: Glossary; } [projects/ic-suite/coinagerie/coinagerie-output/src/modules/delivery/delivery.service.ts:77]
            └─> MarkdownService.read(content: string | undefined, filePath: string): Glossary | undefined [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:226]
               ↳ Reads a destination's glossary; a missing file holds none.
              └─> MarkdownService.parse(content: string, filePath: string): Glossary | undefined [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:201]
                 ↳ The glossary in a file's block, or `undefined` without anchors.
                └─> MarkdownService.forEach(…)(text: string, index: number): void [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:217]
                  └─> MarkdownService.readLine(state: BlockParserState, text: string, line: number): void [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:166]
                     ↳ Reads one line of the block, or refuses it.
                    └─> MarkdownService.readBullet(…): void [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:103]
                       ↳ Reads one bullet, starting a new word.
                      └─> MarkdownService.fail(state: Pick<BlockParserState, "filePath">, line: number, reason: string): never [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:46]
                         ↳ Fails a parse, naming the file and the one-indexed line.
                        └─> MalformedGlossaryError.constructor(location: MalformedGlossaryLocation): MalformedGlossaryError [projects/ic-suite/coinagerie/coinagerie-interface/src/modules/coinagerie-interface/coinagerie-interface.constants.ts:400]
```

**2. `CompareCommand.run`** — depth ≥ 11 · decorated-method

```text
🚀 CompareCommand.run(directories: string[], options: CompareCommandOptions): Promise<void> [projects/ic-suite/coinagerie/coinagerie-cli/src/modules/compare/compare.command.ts:92]
   ↳ Compares the two refs, then prints the report or writes it.
  └─> ComparisonReportService.render(…): string | undefined [projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.service.ts:157]
     ↳ A comparison as markdown, never longer than asked: empty when nothing changed, and `undefined` when a limit leaves no…
    └─> ComparisonReportService.listRows({ created, deleted, moved, redefined, }: CoinagerieComparison): ComparisonRow[] [projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.service.ts:127]
       ↳ Every row a report can show, the ones that matter most first.
      └─> MovedRowsService.list(moved: readonly MovedWord[]): ComparisonRow[] [projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/moved-rows/moved-rows.service.ts:117]
         ↳ The rows of the moved words, first those nothing defines where they went.
        └─> MovedRowsService.listChanged(moved: readonly MovedWord[], isOpen: boolean): ComparisonRow[] [projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/moved-rows/moved-rows.service.ts:65]
           ↳ The words whose definition moved with them.
          └─> MovedRowsService.toMovedRow(entry: MovedWord, isOpen: boolean): ComparisonRow [projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/moved-rows/moved-rows.service.ts:101]
             ↳ A word whose definition changed with it.
            └─> MovedRowsService.describeSide(label: string, listings: readonly WordListing[]): string [projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/moved-rows/moved-rows.service.ts:39]
               ↳ One side's definitions, naming projects where they differ.
              └─> MovedRowsService.map(…)({ definition, projects }: WordListing): string [projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/moved-rows/moved-rows.service.ts:44]
                └─> formatProjects(projects: readonly string[]): string [projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.constants.ts:48]
                   ↳ The projects by name, a long list cut short.
                  └─> escapeText(text: string): string [projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.constants.ts:22]
                     ↳ Text with every character of markup written as itself.
                    └─> replaceAll(…)(character: string): string [projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.constants.ts:25]
```

**3. `main`** — depth 2 · module-bootstrap

```text
🚀 main(): Promise<void> [projects/ic-suite/coinagerie/coinagerie-cli/src/coinagerie-cli.main.ts:14]
   ↳ Boots the command-line host. Diagnostics go to standard error, which must be chosen before the logger is first built.
  └─> createCommandFactoryOptions(options?: CommandLoggingOptions): CommandFactoryOptions [projects/common/observability/src/modules/logger/logger.utilities.ts:15]
     ↳ Builds the options a command line's main file gives `CommandFactory.run`.
```

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `MeasureCommand.run` | 5 | `MeasureCommand.reportResult`, `RunService.measureDirectory`, `MeasureCommand.refuseDirectories`, `MeasureCommand.reportVerdicts`, `RunService.measureDirectories` | `projects/ic-suite/coinagerie/coinagerie-cli/src/modules/measure/measure.command.ts:187` |
| `CompareCommand.run` | 4 | `ComparisonDeliveryService.readDestination`, `BranchComparisonService.compareReferences`, `ComparisonDeliveryService.deliver`, `ComparisonReportService.render` | `projects/ic-suite/coinagerie/coinagerie-cli/src/modules/compare/compare.command.ts:92` |
| `findDirectoriesRefusal` | 3 | `ConfigurationPathRequiredError.constructor`, `find(…)`, `findModeConflict` | `projects/ic-suite/coinagerie/coinagerie-cli/src/modules/measure/measure.constants.ts:22` |

<details>
<summary>3 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `MeasureCommand.refuseDirectories` | 1 | `findDirectoriesRefusal` | `projects/ic-suite/coinagerie/coinagerie-cli/src/modules/measure/measure.command.ts:43` |
| `MeasureCommand.reportVerdicts` | 1 | `MeasureCommand.every(…)` | `projects/ic-suite/coinagerie/coinagerie-cli/src/modules/measure/measure.command.ts:80` |
| `main` | 1 | `createCommandFactoryOptions` | `projects/ic-suite/coinagerie/coinagerie-cli/src/coinagerie-cli.main.ts:14` |

</details>
<!-- callidescope:end -->
