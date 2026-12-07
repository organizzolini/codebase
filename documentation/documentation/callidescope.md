<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `documentation`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 33 |
| Files | 16 |
| Calls traced | 31 |
| Call stacks | 1 |
| Deepest stack | 6 |
| Stacks through recursion | 0 |
| Unfollowable calls | 1 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 6 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `RefreshDocumentationCommand.run`** — depth 6 · decorated-method

```text
🚀 RefreshDocumentationCommand.run(): Promise<void> [documentation/src/modules/refresh-documentation/refresh-documentation.command.ts:39]
   ↳ Refreshes the documentation, failing the process when that fails.
  └─> RefreshDocumentationService.refresh(): Promise<boolean> [documentation/src/modules/refresh-documentation/refresh-documentation.service.ts:189]
     ↳ Runs OpenWiki with rate-limit-aware retries, restores the `openwiki` symlink, reports the outcome, and always deletes…
    └─> RefreshDocumentationService.runWithRetries(attempts: OpenWikiAttempt[]): Promise<boolean> [documentation/src/modules/refresh-documentation/refresh-documentation.service.ts:163]
       ↳ Runs OpenWiki until no page is skipped or the attempts run out; a retry resumes skipped pages.
      └─> RefreshDocumentationService.run(): Promise<OpenWikiAttempt> [documentation/src/modules/refresh-documentation/refresh-documentation.service.ts:140]
         ↳ Runs OpenWiki once, relaying its output as it prints and reading it afterward.
        └─> ExecutionService.executeAsync(command: Command, options?: ExecutionOptions): Promise<ExecutionResult> [projects/common/processes/src/modules/execution/execution.service.ts:229]
           ↳ Runs a command to completion without blocking. Never rejects.
          └─> ExecutionService.openOutput(options: ExecutionOptions): number | undefined [projects/common/processes/src/modules/execution/execution.service.ts:101]
             ↳ Opens the file a `{ file }` output writes to, or returns nothing for the other modes.
```

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `RefreshDocumentationService.report` | 5 | `RefreshDocumentationService.some(…)`, `RefreshDocumentationService.classifyWikiChanges`, `RefreshDocumentationService.appendToStepFile`, `renderSummary`, `countPages` | `documentation/src/modules/refresh-documentation/refresh-documentation.service.ts:113` |
| `RefreshDocumentationService.runWithRetries` | 4 | `RefreshDocumentationService.run`, `isComplete`, `retryDelay`, `madeProgress` | `documentation/src/modules/refresh-documentation/refresh-documentation.service.ts:163` |
| `RefreshDocumentationService.refresh` | 4 | `RefreshDocumentationService.exposeWiki`, `RefreshDocumentationService.runWithRetries`, `RefreshDocumentationService.restoreWiki`, `RefreshDocumentationService.report` | `documentation/src/modules/refresh-documentation/refresh-documentation.service.ts:189` |

<details>
<summary>10 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `RefreshDocumentationService.classifyWikiChanges` | 3 | `ExecutionService.execute`, `classifyChanges`, `parseChangedPaths` | `documentation/src/modules/refresh-documentation/refresh-documentation.service.ts:79` |
| `countPages` | 2 | `map(…)`, `findLast(…)` | `documentation/src/modules/refresh-documentation/refresh-documentation.utilities.ts:34` |
| `madeProgress` | 2 | `countPages`, `some(…)` | `documentation/src/modules/refresh-documentation/refresh-documentation.utilities.ts:49` |
| `parseChangedPaths` | 2 | `map(…)`, `filter(…)` | `documentation/src/modules/refresh-documentation/refresh-documentation.utilities.ts:59` |
| `renderSummary` | 2 | `map(…)`, `countPages` | `documentation/src/modules/refresh-documentation/refresh-documentation.utilities.ts:67` |
| `RefreshDocumentationService.run` | 2 | `ExecutionService.executeAsync`, `scanOutput` | `documentation/src/modules/refresh-documentation/refresh-documentation.service.ts:140` |
| `classifyChanges` | 1 | `every(…)` | `documentation/src/modules/refresh-documentation/refresh-documentation.utilities.ts:20` |
| `map(…)` | 1 | `attemptResult` | `documentation/src/modules/refresh-documentation/refresh-documentation.utilities.ts:72` |
| `scanOutput` | 1 | `map(…)` | `documentation/src/modules/refresh-documentation/refresh-documentation.utilities.ts:126` |
| `RefreshDocumentationCommand.run` | 1 | `RefreshDocumentationService.refresh` | `documentation/src/modules/refresh-documentation/refresh-documentation.command.ts:39` |

</details>
<!-- callidescope:end -->
