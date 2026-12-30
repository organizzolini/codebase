<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/coinagerie/coinagerie-core`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 149 |
| Files | 58 |
| Calls traced | 178 |
| Call stacks | 10 |
| Deepest stack | 13 |
| Stacks through recursion | 1 |
| Unfollowable calls | 4 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 13 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `SideMeasurementService.measure`** — depth ≥ 13 · orphan-root

```text
🚀 SideMeasurementService.measure(args: readonly string[]): Promise<void> [projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/comparison/modules/side-measurement/side-measurement.service.ts:57]
   ↳ Measures what the first file asks for, and writes it into the second.
  └─> MeasurementService.measure(args: MeasureArguments): Promise<CoinagerieMeasurement> [projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/measurement/measurement.service.ts:116]
     ↳ The words and definitions of each project asked for, or of every one.
    └─> MeasurementService.measureProject(args: MeasureArguments, directory: string): Promise<MeasuredProject> [projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/measurement/measurement.service.ts:85]
       ↳ One project's words, each with the definition its glossary gives.
      └─> DeliveryService.readDefinitions(destinations: DeliveryDestination[]): Glossary [projects/ic-suite/coinagerie/coinagerie-output/src/modules/delivery/delivery.service.ts:105]
         ↳ The definition the destinations give each word they list, the first that has one winning.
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

**2. `MeasurementService.measure`** — depth ≥ 12 · exported

```text
🚀 MeasurementService.measure(args: MeasureArguments): Promise<CoinagerieMeasurement> [projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/measurement/measurement.service.ts:116]
   ↳ The words and definitions of each project asked for, or of every one.
  └─> MeasurementService.measureProject(args: MeasureArguments, directory: string): Promise<MeasuredProject> [projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/measurement/measurement.service.ts:85]
     ↳ One project's words, each with the definition its glossary gives.
    └─> DeliveryService.readDefinitions(destinations: DeliveryDestination[]): Glossary [projects/ic-suite/coinagerie/coinagerie-output/src/modules/delivery/delivery.service.ts:105]
       ↳ The definition the destinations give each word they list, the first that has one winning.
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

**3. `RunService.measureDirectories`** — depth ≥ 12 · exported

```text
🚀 RunService.measureDirectories(args: MeasureDirectoriesArguments): Promise<DirectoryVerdict[]> [projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:290]
   ↳ Judges or rewrites each named project in turn, one verdict apiece.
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

<details>
<summary>7 more call stacks</summary>

**4. `RunService.measureDirectory`** — depth ≥ 12 · exported

```text
🚀 RunService.measureDirectory(options: MeasureOptions, workingDirectory: string): Promise<MeasureResult> [projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:334]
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

**5. `BranchComparisonService.compareReferences`** — depth ≥ 9 · exported

```text
🚀 BranchComparisonService.compareReferences(args: CompareReferencesArguments): Promise<CoinagerieComparison> [projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:187]
   ↳ The words the head has that the base lacks, moved, or redefined.
  └─> SnapshotsService.open(args: CompareArguments): Branch [projects/common/processes/src/modules/snapshots/snapshots.service.ts:267]
     ↳ Writes out the branch and the point where it left `base` into temporary folders named from `prefix`, which the caller…
    └─> SnapshotsService.resolve({ base, head, workingDirectory, }: Omit<CompareArguments, "prefix">): Revisions [projects/common/processes/src/modules/snapshots/snapshots.service.ts:325]
       ↳ The commits to compare: the head's, and where it left the base.
      └─> SnapshotsService.resolveBase(…): { baseCommit: string; baseName: string; } [projects/common/processes/src/modules/snapshots/snapshots.service.ts:142]
         ↳ The base's name and commit: the one named, or origin's of that name.
        └─> SnapshotsService.resolveCommit(root: string, reference: string): string | undefined [projects/common/processes/src/modules/snapshots/snapshots.service.ts:162]
           ↳ The commit a ref names, if any. A leading `-` would read as an option.
          └─> SnapshotsService.findCommit(root: string, args: string[]): string | undefined [projects/common/processes/src/modules/snapshots/snapshots.service.ts:112]
             ↳ The commit git answers with, if any.
            └─> SnapshotsService.run({ args, directory, index }: GitArguments): ExecutionResult [projects/common/processes/src/modules/snapshots/snapshots.service.ts:174]
               ↳ Runs git with an argument list, never a shell. Never throws.
              └─> ExecutionService.readEnvironmentWithout(names: ReadonlySet<string>): NodeJS.ProcessEnv [projects/common/processes/src/modules/execution/execution.service.ts:383]
                 ↳ This process's environment, less the variables named.
                └─> ExecutionService.filter(…)([name]: [string, string | undefined]): boolean [projects/common/processes/src/modules/execution/execution.service.ts:385]
```

**6. `MeasurementService.readProject`** — depth ≥ 8 · exported

```text
🚀 MeasurementService.readProject(args: LoadConfigurationArguments): Promise<ReadProject> [projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/measurement/measurement.service.ts:138]
   ↳ One project's configuration, loaded, and the words collected under it.
  └─> VocabularyService.collect(configuration: ResolvedCoinagerieConfiguration): Promise<string[]> [projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/vocabulary.service.ts:115]
     ↳ Every word the configured files use, sorted and de-duplicated.
    └─> VocabularyService.listFiles(configuration: ResolvedCoinagerieConfiguration): string[] [projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/vocabulary.service.ts:81]
       ↳ The files to read; none is refused, since every definition would be stale.
      └─> DiscoveryService.discover(args: DiscoverArguments): string[] [projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/modules/discovery/discovery.service.ts:145]
         ↳ Every file the run scans, relative to the root, sorted so the same tree yields the same list on every machine.
        └─> DiscoveryService.walk(args: WalkArguments): string[] (cycle) [projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/modules/discovery/discovery.service.ts:100]
           ↳ Every unignored file under one folder, as absolute paths. Symbolic links are skipped, so nothing is read twice or loops.
          └─> DiscoveryService.flatMap(…)(this: undefined, entry: Dirent<string>): string[] (cycle) [projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/modules/discovery/discovery.service.ts:115]
            └─> IgnoreRulesService.isIgnored(scopes: IgnoreScope[], relativePath: string): boolean [projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/modules/discovery/ignore-rules.service.ts:47]
               ↳ Whether the scopes ignore a repository-relative path.
              └─> IgnoreRulesService.toScopedPath(scope: IgnoreScope, relativePath: string): string | undefined [projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/modules/discovery/ignore-rules.service.ts:27]
                 ↳ A path as a scope sees it, or `undefined` when it lies outside the scope.
```

**7. `LanguagesService.constructor`** — depth 6 · orphan-root

```text
🚀 LanguagesService.constructor(…): LanguagesService [projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/languages.service.ts:22]
  └─> LanguagesService.set(…)(content: string, filePath: string): string[] [projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/languages.service.ts:31]
    └─> TypescriptService.tokenize(content: string, filePath: string): string[] [projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/typescript/typescript.service.ts:63]
       ↳ Every identifier in a source file, in order, repeats kept. The path only picks the dialect (TSX, JSX, or plain).
      └─> TypescriptService.visit(node: ts.Node): void [projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/typescript/typescript.service.ts:73]
        └─> TypescriptService.readIdentifier(node: ts.Node): string | undefined [projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/typescript/typescript.service.ts:46]
           ↳ The identifier a node spells, or `undefined` when it spells none.
          └─> TypescriptService.isQuotedName(node: ts.Node): node is ts.StringLiteral [projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/typescript/typescript.service.ts:34]
             ↳ Whether a node is a string literal naming a key, such as `"quoted-key"`.
```

**8. `ComparisonService.compare`** — depth 5 · exported

```text
🚀 ComparisonService.compare(args: CompareArguments): CoinagerieComparison [projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/comparison/comparison.service.ts:162]
   ↳ What the after side's words differ from the before's in.
  └─> ComparisonService.classify(…): CoinagerieComparison [projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/comparison/comparison.service.ts:42]
     ↳ Sorts each word's changes into the four lists.
    └─> listByDefinition(entries: readonly ProjectDefinition[]): WordListing[] [projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/comparison/comparison.constants.ts:23]
       ↳ The projects of each definition, in the order first met.
      └─> map(…)(definition: string): { definition: string; projects: string[]; } [projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/comparison/comparison.constants.ts:27]
        └─> map(…)({ project }: ProjectDefinition): string [projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/comparison/comparison.constants.ts:31]
```

**9. `LexicalLanguagesService.constructor`** — depth 5 · orphan-root

```text
🚀 LexicalLanguagesService.constructor(scannerService: ScannerService): LexicalLanguagesService [projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/lexical-languages/lexical-languages.service.ts:16]
  └─> LexicalLanguagesService.set(…)(content: string): string[] [projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/lexical-languages/lexical-languages.service.ts:19]
    └─> ScannerService.scan(content: string, grammar: LexicalGrammar): string[] [projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/lexical-languages/modules/scanner/scanner.service.ts:104]
       ↳ Every identifier in a file written in the grammar's language, in the order written, repeats kept.
      └─> ScannerService.readToken(…): LexicalToken | undefined [projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/lexical-languages/modules/scanner/scanner.service.ts:66]
         ↳ The token at `index`, or `undefined` when only punctuation is there.
        └─> ScannerService.matchAt(pattern: RegExp, content: string, index: number): null | RegExpExecArray [projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/lexical-languages/modules/scanner/scanner.service.ts:55]
           ↳ Whether the text at `index` matches a sticky pattern.
```

**10. `BranchComparisonService.projectOf`** — depth 2 · orphan-root

```text
🚀 BranchComparisonService.projectOf(file: string): string | undefined [projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:204]
  └─> projectOf(file: string, configurationPath: string): string | undefined [projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/measurement/measurement.constants.ts:24]
     ↳ The folder a configuration file belongs to, templates aside.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `RunService.measureDirectory` | 8 | `RunService.prepare`, `RunService.selectMode`, `RunService.print`, `RunService.checkOrWrite`, `RunService.failed`, `RunService.checkEntries`, `RunService.reportWritten`, `RunService.isFilesystemRefusal` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:334` |
| `DiscoveryService.discover` | 7 | `DiscoveryService.findRepositoryRoot`, `DiscoveryService.map(…)`, `DiscoveryService.filter(…)`, `DiscoveryService.map(…)`, `DiscoveryService.filter(…)`, `DiscoveryService.walk`, `DiscoveryService.readAncestorScopes` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/modules/discovery/discovery.service.ts:145` |
| `BranchComparisonService.measureSides` | 6 | `BranchComparisonService.directoriesBySide`, `BranchComparisonService.askSides`, `BranchComparisonService.filter(…)`, `BranchComparisonService.readSides(…)`, `SidesService.readSides`, `BranchComparisonService.requireProjects` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:124` |

<details>
<summary>69 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `BranchComparisonService.compareReferences` | 6 | `SnapshotsService.open`, `SnapshotsService.prepare`, `ProjectMovesService.pairProjects`, `BranchComparisonService.measureSides`, `ComparisonService.compare`, `SnapshotsService.remove` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:187` |
| `VocabularyService.collect` | 6 | `VocabularyService.excludedHeadwords`, `VocabularyService.listFiles`, `VocabularyService.collectFile`, `FoldingService.headword`, `VocabularyService.matchesPattern`, `VocabularyService.filter(…)` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/vocabulary.service.ts:115` |
| `ComparisonService.classify` | 5 | `ComparisonService.toSorted(…)`, `listByDefinition`, `ComparisonService.filter(…)`, `ComparisonService.map(…)`, `listRedefinitions` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/comparison/comparison.service.ts:42` |
| `BranchComparisonService.requireProjects` | 5 | `BranchComparisonService.map(…)`, `BranchComparisonService.map(…)`, `BranchComparisonService.filter(…)`, `MissingComparedProjectError.constructor`, `NoComparedProjectError.constructor` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:155` |
| `MeasurementService.measureProject` | 5 | `MeasurementService.readProject`, `DeliveryService.readDefinitions`, `ProjectMovesService.readName`, `MeasurementService.map(…)`, `UnmeasuredProjectError.constructor` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/measurement/measurement.service.ts:85` |
| `RunService.prepare` | 5 | `RunService.rejectionOf`, `RunService.failed`, `ConfigurationPathRequiredError.constructor`, `MeasurementService.readProject`, `RunService.overridesFrom` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:156` |
| `ComparisonService.matchProjects` | 4 | `ComparisonService.map(…)`, `ComparisonService.map(…)`, `ComparisonService.map(…)`, `ComparisonService.filter(…)` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/comparison/comparison.service.ts:137` |
| `DiscoveryService.walk` | 4 | `DiscoveryService.toPosix`, `IgnoreRulesService.readScope`, `DiscoveryService.flatMap(…)`, `DiscoveryService.filter(…)` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/modules/discovery/discovery.service.ts:100` |
| `MeasurementService.listGlossary` | 4 | `ConfigurationService.loadConfiguration`, `ProjectMovesService.readName`, `DeliveryService.readDefinitions`, `UnmeasuredProjectError.constructor` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/measurement/measurement.service.ts:46` |
| `MeasurementService.measure` | 4 | `MeasurementService.map(…)`, `MeasurementService.listProjects`, `MeasurementService.measureProject`, `MeasurementService.listGlossary` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/measurement/measurement.service.ts:116` |
| `RunService.checkOrWrite` | 4 | `RunService.filter(…)`, `DeliveryService.check`, `RunService.filter(…)`, `DeliveryService.write` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:93` |
| `SideMeasurementService.measure` | 4 | `SideMeasurementService.readRequest`, `MeasurementService.measure`, `SideMeasurementService.describeFailure`, `writeOutcome` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/comparison/modules/side-measurement/side-measurement.service.ts:57` |
| `ComparisonService.compare` | 3 | `ComparisonService.gatherWords`, `ComparisonService.matchProjects`, `ComparisonService.classify` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/comparison/comparison.service.ts:162` |
| `BranchComparisonService.directoriesBySide` | 3 | `BranchComparisonService.map(…)`, `BranchComparisonService.map(…)`, `BranchComparisonService.map(…)` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:88` |
| `DiscoveryService.readAncestorScopes` | 3 | `DiscoveryService.filter(…)`, `DiscoveryService.toPosix`, `DiscoveryService.flatMap(…)` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/modules/discovery/discovery.service.ts:73` |
| `DiscoveryService.flatMap(…)` | 3 | `IgnoreRulesService.isIgnored`, `DiscoveryService.isExcludedFolder`, `DiscoveryService.walk` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/modules/discovery/discovery.service.ts:115` |
| `YamlService.tokenize` | 3 | `YamlService.isInsideBlock`, `YamlService.readLine`, `YamlService.filter(…)` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/yaml/yaml.service.ts:85` |
| `WordsService.splitIdentifier` | 3 | `WordsService.filter(…)`, `WordsService.map(…)`, `WordsService.flatMap(…)` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/modules/words/words.service.ts:40` |
| `VocabularyService.collectFile` | 3 | `WordsService.splitPath`, `LanguagesService.tokenizerFor`, `VocabularyService.flatMap(…)` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/vocabulary.service.ts:39` |
| `VocabularyService.listFiles` | 3 | `DiscoveryService.discover`, `VocabularyService.map(…)`, `InvalidConfigurationError.constructor` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/vocabulary.service.ts:81` |
| `RunService.print` | 3 | `ReconciliationService.reconcile`, `JsonService.render`, `MarkdownService.render` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:196` |
| `RunService.measureDirectories` | 3 | `MeasurementService.readProject`, `RunService.checkOrWrite`, `RunService.verdictOf` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:290` |
| `listByDefinition` | 2 | `map(…)`, `map(…)` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/comparison/comparison.constants.ts:23` |
| `map(…)` | 2 | `map(…)`, `filter(…)` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/comparison/comparison.constants.ts:27` |
| `ComparisonService.gatherWords` | 2 | `ComparisonService.toSorted(…)`, `ComparisonService.gatherWord` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/comparison/comparison.service.ts:106` |
| `DiscoveryService.isExcludedFolder` | 2 | `DiscoveryService.toPosix`, `DiscoveryService.some(…)` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/modules/discovery/discovery.service.ts:52` |
| `DiscoveryService.isSelected` | 2 | `DiscoveryService.some(…)`, `DiscoveryService.some(…)` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/modules/discovery/discovery.service.ts:63` |
| `ScannerService.readToken` | 2 | `ScannerService.matchAt`, `ScannerService.isKey` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/lexical-languages/modules/scanner/scanner.service.ts:66` |
| `YamlService.readLine` | 2 | `YamlService.indentOf`, `YamlService.matchRule` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/yaml/yaml.service.ts:60` |
| `LanguagesService.set(…)` | 2 | `TypescriptService.tokenize`, `YamlService.tokenize` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/languages.service.ts:31` |
| `MeasurementService.listProjects` | 2 | `DiscoveryService.discover`, `MeasurementService.flatMap(…)` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/measurement/measurement.service.ts:69` |
| `MeasurementService.readProject` | 2 | `ConfigurationService.loadConfiguration`, `VocabularyService.collect` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/measurement/measurement.service.ts:138` |
| `RunService.checkEntries` | 2 | `RunService.succeeded`, `RunService.map(…)` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:65` |
| `RunService.reportWritten` | 2 | `RunService.succeeded`, `RunService.map(…)` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:230` |
| `RunService.verdictOf` | 2 | `RunService.relative`, `RunService.map(…)` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:255` |
| `ComparisonService.toSorted(…)` | 1 | `compareKeys` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/comparison/comparison.service.ts:50` |
| `ComparisonService.gatherWord` | 1 | `collapse` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/comparison/comparison.service.ts:80` |
| `ComparisonService.toSorted(…)` | 1 | `compareKeys` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/comparison/comparison.service.ts:110` |
| `writeOutcome` | 1 | `map(…)` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/comparison/modules/side-measurement/side-measurement.constants.ts:47` |
| `nameFolder` | 1 | `followLinks` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.constants.ts:19` |
| `BranchComparisonService.askSides` | 1 | `SidesService.exchange` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:61` |
| `BranchComparisonService.map(…)` | 1 | `nameFolder` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:102` |
| `BranchComparisonService.map(…)` | 1 | `ProjectMovesService.findFolderBefore` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:114` |
| `BranchComparisonService.map(…)` | 1 | `nameFolder` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:117` |
| `BranchComparisonService.projectOf` | 1 | `projectOf` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:204` |
| `IgnoreRulesService.isIgnored` | 1 | `IgnoreRulesService.toScopedPath` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/modules/discovery/ignore-rules.service.ts:47` |
| `DiscoveryService.flatMap(…)` | 1 | `IgnoreRulesService.readScope` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/modules/discovery/discovery.service.ts:81` |
| `DiscoveryService.map(…)` | 1 | `DiscoveryService.toPosix` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/modules/discovery/discovery.service.ts:156` |
| `DiscoveryService.filter(…)` | 1 | `DiscoveryService.isSelected` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/modules/discovery/discovery.service.ts:159` |
| `ScannerService.scan` | 1 | `ScannerService.readToken` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/lexical-languages/modules/scanner/scanner.service.ts:104` |
| `LexicalLanguagesService.constructor` | 1 | `LexicalLanguagesService.set(…)` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/lexical-languages/lexical-languages.service.ts:16` |
| `LexicalLanguagesService.set(…)` | 1 | `ScannerService.scan` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/lexical-languages/lexical-languages.service.ts:19` |
| `TypescriptService.readIdentifier` | 1 | `TypescriptService.isQuotedName` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/typescript/typescript.service.ts:46` |
| `TypescriptService.tokenize` | 1 | `TypescriptService.visit` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/typescript/typescript.service.ts:63` |
| `TypescriptService.visit` | 1 | `TypescriptService.readIdentifier` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/typescript/typescript.service.ts:73` |
| `YamlService.isInsideBlock` | 1 | `YamlService.indentOf` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/yaml/yaml.service.ts:33` |
| `LanguagesService.constructor` | 1 | `LanguagesService.set(…)` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/languages.service.ts:22` |
| `LanguagesService.tokenizerFor` | 1 | `LexicalLanguagesService.tokenizerFor` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/languages.service.ts:52` |
| `FoldingService.headword` | 1 | `FoldingService.fold` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/modules/folding/folding.service.ts:41` |
| `WordsService.filter(…)` | 1 | `WordsService.isTerm` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/modules/words/words.service.ts:45` |
| `WordsService.splitPath` | 1 | `WordsService.splitIdentifier` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/modules/words/words.service.ts:51` |
| `VocabularyService.flatMap(…)` | 1 | `WordsService.splitIdentifier` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/vocabulary.service.ts:54` |
| `VocabularyService.excludedHeadwords` | 1 | `FoldingService.headword` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/vocabulary.service.ts:63` |
| `VocabularyService.matchesPattern` | 1 | `VocabularyService.some(…)` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/vocabulary.service.ts:100` |
| `MeasurementService.flatMap(…)` | 1 | `projectOf` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/measurement/measurement.service.ts:77` |
| `RunService.map(…)` | 1 | `RunService.failure` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:77` |
| `RunService.failed` | 1 | `RunService.failure` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:117` |
| `RunService.rejectionOf` | 1 | `findModeConflict` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:205` |
| `RunService.map(…)` | 1 | `RunService.relative` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:275` |

</details>
<!-- callidescope:end -->
