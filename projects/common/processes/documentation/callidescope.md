<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/common/processes`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 43 |
| Files | 38 |
| Calls traced | 31 |
| Call stacks | 0 |
| Deepest stack | 0 |
| Stacks through recursion | 0 |
| Unfollowable calls | 0 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | none |

### Call stacks (depth)

None.

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `ExecutionService.executeAsync` | 12 | `ExecutionService.openOutput`, `resolveEnvironment`, `resolveStdio`, `ExecutionService.on(…)`, `ExecutionService.setTimeout(…)`, `ExecutionService.drain`, `ExecutionService.feed`, `buildResult`, `describeSignal`, `ExecutionService.settle`, `describeThrown`, `ExecutionService.closeOutput` | `projects/common/processes/src/modules/execution/execution.service.ts:229` |
| `ExecutionService.executeOrThrow` | 3 | `ExecutionService.execute`, `requireSuccess`, `commandLine` | `projects/common/processes/src/modules/execution/execution.service.ts:293` |
| `NxService.graph` | 2 | `requireSuccess`, `ExecutionService.execute` | `projects/common/processes/src/modules/nx/nx.service.ts:27` |

<details>
<summary>11 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `NxService.showProjects` | 2 | `requireSuccess`, `ExecutionService.execute` | `projects/common/processes/src/modules/nx/nx.service.ts:43` |
| `ExecutionService.startDetached` | 1 | `ExecutionService.on(…)` | `projects/common/processes/src/modules/execution/execution.service.ts:308` |
| `GitService.getConfig` | 1 | `ExecutionService.execute` | `projects/common/processes/src/modules/git/git.service.ts:24` |
| `GitService.setGlobalConfig` | 1 | `ExecutionService.executeOrThrow` | `projects/common/processes/src/modules/git/git.service.ts:39` |
| `GithubService.downloadRunArtifact` | 1 | `ExecutionService.execute` | `projects/common/processes/src/modules/github/github.service.ts:23` |
| `HelmService.lint` | 1 | `ExecutionService.execute` | `projects/common/processes/src/modules/helm/helm.service.ts:23` |
| `HelmService.template` | 1 | `ExecutionService.execute` | `projects/common/processes/src/modules/helm/helm.service.ts:33` |
| `NxService.run` | 1 | `ExecutionService.execute` | `projects/common/processes/src/modules/nx/nx.service.ts:35` |
| `SupervisorService.detach` | 1 | `ExecutionService.startDetached` | `projects/common/processes/src/modules/supervisor/supervisor.service.ts:33` |
| `SupervisorService.sequence` | 1 | `ExecutionService.execute` | `projects/common/processes/src/modules/supervisor/supervisor.service.ts:41` |
| `SupervisorService.wait` | 1 | `SupervisorService.anonymous` | `projects/common/processes/src/modules/supervisor/supervisor.service.ts:72` |

</details>
<!-- callidescope:end -->
