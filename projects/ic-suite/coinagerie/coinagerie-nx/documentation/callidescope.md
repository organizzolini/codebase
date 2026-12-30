<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/coinagerie/coinagerie-nx`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 32 |
| Files | 23 |
| Calls traced | 34 |
| Call stacks | 3 |
| Deepest stack | 13 |
| Stacks through recursion | 0 |
| Unfollowable calls | 1 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 13 |
| `maximumCallableBreadth` | 7 |

### Call stacks (depth)

**1. `checkBatchExecutor`** — depth ≥ 13 · orphan-root

```text
🚀 checkBatchExecutor(…): Promise<Record<string, CheckBatchTaskResult>> [projects/ic-suite/coinagerie/coinagerie-nx/src/executors/check/batch-executor.ts:14]
   ↳ Judges every Nx-batched task in one in-process run. Each task still passes or fails alone.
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

**2. `checkExecutor`** — depth ≥ 13 · orphan-root

```text
🚀 checkExecutor(…): Promise<{ success: boolean; }> [projects/ic-suite/coinagerie/coinagerie-nx/src/executors/check/executor.ts:14]
   ↳ Judges one project's glossaries against its code's words, in this process.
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

**3. `anonymous`** — depth ≥ 6 · orphan-root

```text
🚀 anonymous(…): Promise<CreateNodesResultArray> [projects/ic-suite/coinagerie/coinagerie-nx/src/index.ts:33]
  └─> PluginService.inferTargets(args: InferTargetsArguments): Map<string, InferredTargets> [projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/plugin.service.ts:96]
     ↳ Infers a check target onto each project holding a configuration at the configured path, reading options once per…
    └─> OptionsService.resolvePluginOptions(options: unknown): CoinageriePluginOptions [projects/ic-suite/coinagerie/coinagerie-nx/src/modules/options/options.service.ts:80]
       ↳ Resolves the effective plugin options from an untrusted value, throwing when the registration names no…
      └─> OptionsService.readInputs(options: Record<string, unknown>): PluginInput[] [projects/ic-suite/coinagerie/coinagerie-nx/src/modules/options/options.service.ts:43]
         ↳ Reads inputs from an untrusted record.
        └─> OptionsService.flatMap(…)(this: undefined, entry: unknown): PluginInput[] [projects/ic-suite/coinagerie/coinagerie-nx/src/modules/options/options.service.ts:50]
          └─> OptionsService.isInputObject(value: unknown): value is Exclude<PluginInput, string> [projects/ic-suite/coinagerie/coinagerie-nx/src/modules/options/options.service.ts:30]
             ↳ Narrows an untrusted value to an Nx input object, such as `{ env }`.
```

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `checkBatchExecutor` | 7 | `openRunContext`, `CheckService.groupTasks`, `catch(…)`, `RunService.batch`, `map(…)`, `CheckService.settle`, `printFailures` | `projects/ic-suite/coinagerie/coinagerie-nx/src/executors/check/batch-executor.ts:14` |
| `checkExecutor` | 7 | `openRunContext`, `CheckService.resolveTask`, `catch(…)`, `RunService.batch`, `CheckService.settle`, `map(…)`, `every(…)` | `projects/ic-suite/coinagerie/coinagerie-nx/src/executors/check/executor.ts:14` |
| `OptionsService.resolvePluginOptions` | 4 | `CommandOptionRemovedError.constructor`, `OptionsService.readString`, `ConfigurationPathRequiredError.constructor`, `OptionsService.readInputs` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/options/options.service.ts:80` |

<details>
<summary>10 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `PluginService.inferTargets` | 3 | `OptionsService.resolvePluginOptions`, `PluginService.isProject`, `PluginService.buildCheckTarget` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/plugin.service.ts:96` |
| `anonymous` | 3 | `resolvePluginService`, `PluginService.inferTargets`, `flatMap(…)` | `projects/ic-suite/coinagerie/coinagerie-nx/src/index.ts:33` |
| `OptionsService.readInputs` | 2 | `OptionsService.isUnknownArray`, `OptionsService.flatMap(…)` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/options/options.service.ts:43` |
| `CheckService.refuseRemovedCommand` | 1 | `CommandOptionRemovedError.constructor` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/check/check.service.ts:32` |
| `CheckService.groupTasks` | 1 | `CheckService.refuseRemovedCommand` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/check/check.service.ts:44` |
| `CheckService.resolveTask` | 1 | `CheckService.refuseRemovedCommand` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/check/check.service.ts:84` |
| `CheckService.settle` | 1 | `CheckService.find(…)` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/check/check.service.ts:108` |
| `OptionsService.flatMap(…)` | 1 | `OptionsService.isInputObject` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/options/options.service.ts:50` |
| `PluginService.isProject` | 1 | `PluginService.isNamedPackage` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/plugin.service.ts:78` |
| `resolvePluginService` | 1 | `resolvePluginContext` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/plugin-context.utilities.ts:26` |

</details>
<!-- callidescope:end -->
