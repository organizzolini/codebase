<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/codometer/codometer-nx`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 40 |
| Files | 23 |
| Calls traced | 44 |
| Call stacks | 3 |
| Deepest stack | 7 |
| Stacks through recursion | 0 |
| Unfollowable calls | 0 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | none |

### Call stacks (depth)

**1. `measureBatchExecutor`** — depth 7 · orphan-root

```text
🚀 measureBatchExecutor(…): Promise<Record<string, MeasureBatchTaskResult>> [projects/ic-suite/codometer/codometer-nx/src/executors/measure/batch-executor.ts:14]
   ↳ Measures every Nx-batched task in one process per distinct measurement.
  └─> runBatch(…): Promise<Record<string, MeasureBatchTaskResult>> [projects/ic-suite/codometer/codometer-nx/src/executors/measure/executor.utilities.ts:89]
     ↳ Measures every task of a batch, one process per distinct measurement.
    └─> runGroup(…): Promise<Record<string, MeasureBatchTaskResult>> [projects/ic-suite/codometer/codometer-nx/src/executors/measure/executor.utilities.ts:109]
       ↳ Measures a group in one run, judging each project by its verdict; a lone project is judged by its exit code.
      └─> runAlone(…): Promise<MeasureBatchTaskResult> [projects/ic-suite/codometer/codometer-nx/src/executors/measure/executor.utilities.ts:196]
         ↳ Measures one project from its own root, judged by the exit code alone.
        └─> buildCommand(…): string [projects/ic-suite/codometer/codometer-nx/src/executors/measure/executor.utilities.ts:22]
           ↳ The shell command of one measurement: directories first, then the flags, the bare `--output-*` ones last so they take…
          └─> map(…)(directory: string): string [projects/ic-suite/codometer/codometer-nx/src/executors/measure/executor.utilities.ts:31]
            └─> quote(argument: string): string [projects/ic-suite/codometer/codometer-nx/src/executors/measure/executor.utilities.ts:191]
               ↳ Quotes one argument for the shell the command line is started through.
```

**2. `anonymous`** — depth ≥ 6 · orphan-root

```text
🚀 anonymous(…): Promise<CreateNodesResultArray> [projects/ic-suite/codometer/codometer-nx/src/index.ts:35]
  └─> PluginService.inferTargets(args: InferTargetsArguments): Map<string, InferredTargets> [projects/ic-suite/codometer/codometer-nx/src/modules/plugin/plugin.service.ts:133]
     ↳ Infers a limit and a weigh target onto each project holding a configuration at the configured path, reading options…
    └─> OptionsService.resolvePluginOptions(options: unknown): CodometerPluginOptions [projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:80]
       ↳ Resolves the effective plugin options from an untrusted value, throwing when the registration names no…
      └─> OptionsService.readInputs(options: Record<string, unknown>): PluginInput[] [projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:44]
         ↳ Reads inputs from an untrusted record.
        └─> OptionsService.flatMap(…)(this: undefined, entry: unknown): PluginInput[] [projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:51]
          └─> OptionsService.isInputObject(value: unknown): value is Exclude<PluginInput, string> [projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:31]
             ↳ Narrows an untrusted value to an Nx input object, such as `{ env }`.
```

**3. `measureExecutor`** — depth 6 · orphan-root

```text
🚀 measureExecutor(…): Promise<{ success: boolean; }> [projects/ic-suite/codometer/codometer-nx/src/executors/measure/executor.ts:14]
   ↳ Measures one project and fails the task when codometer says the run failed. Runs when batching is off.
  └─> runGroup(…): Promise<Record<string, MeasureBatchTaskResult>> [projects/ic-suite/codometer/codometer-nx/src/executors/measure/executor.utilities.ts:109]
     ↳ Measures a group in one run, judging each project by its verdict; a lone project is judged by its exit code.
    └─> runAlone(…): Promise<MeasureBatchTaskResult> [projects/ic-suite/codometer/codometer-nx/src/executors/measure/executor.utilities.ts:196]
       ↳ Measures one project from its own root, judged by the exit code alone.
      └─> buildCommand(…): string [projects/ic-suite/codometer/codometer-nx/src/executors/measure/executor.utilities.ts:22]
         ↳ The shell command of one measurement: directories first, then the flags, the bare `--output-*` ones last so they take…
        └─> map(…)(directory: string): string [projects/ic-suite/codometer/codometer-nx/src/executors/measure/executor.utilities.ts:31]
          └─> quote(argument: string): string [projects/ic-suite/codometer/codometer-nx/src/executors/measure/executor.utilities.ts:191]
             ↳ Quotes one argument for the shell the command line is started through.
```

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `runGroup` | 6 | `runAlone`, `runProcess`, `buildCommand`, `map(…)`, `parseVerdicts`, `map(…)` | `projects/ic-suite/codometer/codometer-nx/src/executors/measure/executor.utilities.ts:109` |
| `PluginService.inferTargets` | 4 | `OptionsService.resolvePluginOptions`, `PluginService.isProject`, `PluginService.buildLimitTarget`, `PluginService.buildWeighTarget` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/plugin.service.ts:133` |
| `OptionsService.resolvePluginOptions` | 3 | `OptionsService.readString`, `ConfigurationPathRequiredError.constructor`, `OptionsService.readInputs` | `projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:80` |

<details>
<summary>17 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `anonymous` | 3 | `resolvePluginService`, `PluginService.inferTargets`, `flatMap(…)` | `projects/ic-suite/codometer/codometer-nx/src/index.ts:35` |
| `runProcess` | 3 | `on(…)`, `on(…)`, `anonymous` | `projects/ic-suite/codometer/codometer-nx/src/executors/measure/executor.utilities.ts:217` |
| `OptionsService.readInputs` | 2 | `OptionsService.isUnknownArray`, `OptionsService.flatMap(…)` | `projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:44` |
| `buildCommand` | 2 | `map(…)`, `quote` | `projects/ic-suite/codometer/codometer-nx/src/executors/measure/executor.utilities.ts:22` |
| `runBatch` | 2 | `groupTasks`, `runGroup` | `projects/ic-suite/codometer/codometer-nx/src/executors/measure/executor.utilities.ts:89` |
| `parseVerdicts` | 2 | `filter(…)`, `isVerdictList` | `projects/ic-suite/codometer/codometer-nx/src/executors/measure/executor.utilities.ts:178` |
| `runAlone` | 2 | `runProcess`, `buildCommand` | `projects/ic-suite/codometer/codometer-nx/src/executors/measure/executor.utilities.ts:196` |
| `measureBatchExecutor` | 2 | `runBatch`, `printFailures` | `projects/ic-suite/codometer/codometer-nx/src/executors/measure/batch-executor.ts:14` |
| `OptionsService.flatMap(…)` | 1 | `OptionsService.isInputObject` | `projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:51` |
| `PluginService.isProject` | 1 | `PluginService.isNamedPackage` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/plugin.service.ts:115` |
| `resolvePluginService` | 1 | `resolvePluginContext` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/plugin-context.utilities.ts:15` |
| `map(…)` | 1 | `quote` | `projects/ic-suite/codometer/codometer-nx/src/executors/measure/executor.utilities.ts:31` |
| `groupTasks` | 1 | `describeOptions` | `projects/ic-suite/codometer/codometer-nx/src/executors/measure/executor.utilities.ts:55` |
| `map(…)` | 1 | `find(…)` | `projects/ic-suite/codometer/codometer-nx/src/executors/measure/executor.utilities.ts:132` |
| `isVerdictList` | 1 | `every(…)` | `projects/ic-suite/codometer/codometer-nx/src/executors/measure/executor.utilities.ts:167` |
| `every(…)` | 1 | `isVerdict` | `projects/ic-suite/codometer/codometer-nx/src/executors/measure/executor.utilities.ts:170` |
| `measureExecutor` | 1 | `runGroup` | `projects/ic-suite/codometer/codometer-nx/src/executors/measure/executor.ts:14` |

</details>
<!-- callidescope:end -->
