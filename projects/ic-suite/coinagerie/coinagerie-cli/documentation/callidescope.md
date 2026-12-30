<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/coinagerie/coinagerie-cli`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 33 |
| Files | 20 |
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
🚀 MeasureCommand.run(directories: string[], options?: MeasureCommandOptions): Promise<void> [projects/ic-suite/coinagerie/coinagerie-cli/src/modules/measure/measure.command.ts:186]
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
  └─> BranchComparisonService.compareReferences(args: CompareReferencesArguments): Promise<CoinagerieComparison> [projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:187]
     ↳ The words the head has that the base lacks, moved, or redefined.
    └─> BranchComparisonService.measureSides(…): Promise<Record<Side, CoinagerieMeasurement>> [projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:124]
       ↳ The words of each side, over the folders named or every project.
      └─> BranchComparisonService.askSides(…): Promise<ExchangeResults<SideOutcome>> [projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:61]
         ↳ Runs the side script for both sides at once, each on its own workspace.
        └─> SidesService.exchange(…): Promise<ExchangeResults<Output>> [projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:275]
           ↳ Runs a script for each side at once, exchanging JSON files with it.
          └─> SidesService.settle(results: SideResults, scrub: (text: string) => string): SideResults [projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:207]
             ↳ Passes both sides' logs on, then throws if either failed.
            └─> SidesService.requireSuccess(results: SideResults): SideResults [projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:192]
               ↳ Throws once both have ended, if either did not exit 0.
              └─> SidesFailedError.constructor(failures: SideFailure[]): SidesFailedError [projects/common/processes/src/modules/snapshots/modules/sides/sides.constants.ts:89]
                └─> SidesFailedError.map(…)(failure: SideFailure): string [projects/common/processes/src/modules/snapshots/modules/sides/sides.constants.ts:91]
                  └─> SidesFailedError.describe([side, result]: SideFailure): string [projects/common/processes/src/modules/snapshots/modules/sides/sides.constants.ts:97]
                     ↳ One side's line of the failure message.
                    └─> SidesFailedError.describeSignal(side: Side, signal: NodeJS.Signals, stderr: string): string [projects/common/processes/src/modules/snapshots/modules/sides/sides.constants.ts:112]
                       ↳ A killed side's line, with the end of what it logged.
```

**3. `main`** — depth 2 · module-bootstrap

```text
🚀 main(): Promise<void> [projects/ic-suite/coinagerie/coinagerie-cli/src/coinagerie-cli.main.ts:13]
   ↳ Boots the command-line host. Diagnostics go to standard error, which must be chosen before the logger is first built.
  └─> createCommandFactoryOptions(…): Readonly<CommandFactoryRunOptions> [projects/ic-suite/coinagerie/coinagerie-cli/src/coinagerie-cli.constants.ts:12]
     ↳ Builds the options for `CommandFactory.run`, creating the logger when called.
```

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `MeasureCommand.run` | 5 | `MeasureCommand.reportResult`, `RunService.measureDirectory`, `MeasureCommand.refuseDirectories`, `MeasureCommand.reportVerdicts`, `RunService.measureDirectories` | `projects/ic-suite/coinagerie/coinagerie-cli/src/modules/measure/measure.command.ts:186` |
| `CompareCommand.run` | 4 | `ComparisonDeliveryService.readDestination`, `BranchComparisonService.compareReferences`, `ComparisonDeliveryService.deliver`, `ComparisonReportService.render` | `projects/ic-suite/coinagerie/coinagerie-cli/src/modules/compare/compare.command.ts:92` |
| `findDirectoriesRefusal` | 3 | `ConfigurationPathRequiredError.constructor`, `find(…)`, `findModeConflict` | `projects/ic-suite/coinagerie/coinagerie-cli/src/modules/measure/measure.constants.ts:22` |

<details>
<summary>3 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `MeasureCommand.refuseDirectories` | 1 | `findDirectoriesRefusal` | `projects/ic-suite/coinagerie/coinagerie-cli/src/modules/measure/measure.command.ts:43` |
| `MeasureCommand.reportVerdicts` | 1 | `MeasureCommand.every(…)` | `projects/ic-suite/coinagerie/coinagerie-cli/src/modules/measure/measure.command.ts:79` |
| `main` | 1 | `createCommandFactoryOptions` | `projects/ic-suite/coinagerie/coinagerie-cli/src/coinagerie-cli.main.ts:13` |

</details>
<!-- callidescope:end -->
