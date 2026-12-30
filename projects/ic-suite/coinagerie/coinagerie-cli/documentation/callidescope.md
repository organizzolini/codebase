<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/coinagerie/coinagerie-cli`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 21 |
| Files | 18 |
| Calls traced | 5 |
| Call stacks | 3 |
| Deepest stack | 13 |
| Stacks through recursion | 0 |
| Unfollowable calls | 2 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 13 |
| `maximumCallableBreadth` | 5 |

### Call stacks (depth)

**1. `BatchCommand.run`** — depth ≥ 13 · decorated-method

```text
🚀 BatchCommand.run(directories: string[], options?: BatchCommandOptions): Promise<void> [projects/ic-suite/coinagerie/coinagerie-cli/src/modules/batch/batch.command.ts:65]
   ↳ Judges or rewrites each named project, then prints every verdict.
  └─> RunService.batch(args: BatchArguments): Promise<BatchVerdict[]> [projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:309]
     ↳ Judges or rewrites each named project in turn, one verdict apiece.
    └─> RunService.judge(…): GlossaryDifference[] | undefined [projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:134]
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

**2. `CollectCommand.run`** — depth ≥ 13 · decorated-method

```text
🚀 CollectCommand.run(_passedParameters: string[], options?: CollectOptions): Promise<void> [projects/ic-suite/coinagerie/coinagerie-cli/src/modules/collect/collect.command.ts:130]
   ↳ Runs the collect for the working directory: logs its entries, prints its glossary, and sets the exit code.
  └─> RunService.collect(options: CollectOptions, workingDirectory: string): Promise<CollectResult> [projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:353]
     ↳ Collects the vocabulary of the project at `workingDirectory` and prints, checks, or writes it, as the options ask.
    └─> RunService.judge(…): GlossaryDifference[] | undefined [projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:134]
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
| `BatchCommand.run` | 3 | `ConfigurationPathRequiredError.constructor`, `RunService.batch`, `BatchCommand.every(…)` | `projects/ic-suite/coinagerie/coinagerie-cli/src/modules/batch/batch.command.ts:65` |
| `CollectCommand.run` | 1 | `RunService.collect` | `projects/ic-suite/coinagerie/coinagerie-cli/src/modules/collect/collect.command.ts:130` |
| `main` | 1 | `createCommandFactoryOptions` | `projects/ic-suite/coinagerie/coinagerie-cli/src/coinagerie-cli.main.ts:13` |
<!-- callidescope:end -->
