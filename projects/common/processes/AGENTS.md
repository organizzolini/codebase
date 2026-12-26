# processes

Run every child process through `ExecutionService`, so a test replaces one class and never `node:child_process`.

## Modules

- `execution`: `ExecutionService`. Its callers share its `requireSuccess`, `requireVariable`, `describeError`, `commandLine` and `stderrOf` methods, which a fake inherits unchanged.
- `supervisor`: `SupervisorService`, which runs a `sequence` of commands that stops at the first failure, `detach`es one that outlives this process, `time`s a step, printing how long it took, and `wait`s.
- `nx`: `NxService`, which `run`s `pnpm exec nx`, writes the project `graph` and `showProjects`.
- `nx-executor`: `NxExecutorService`, which runs a command-line tool (an `NxTool`) as an Nx executor: `runProject` for one project, `runBatch` for every project Nx batches. `holdersOf`, `ownersOf` and `parseReport` help a tool say which projects its output charges.
- `git`, `github`, `helm`: `GitService` (`getConfig`, `setGlobalConfig`), `GithubService` (`downloadRunArtifact`) and `HelmService` (`lint`, `template`), the commands more than one caller shares. A command only one caller runs goes through `ExecutionService`.
- `locator`: `LocatorService`, which `locate`s a command on `PATH` and reports the `platform`.

`ProcessesModule` imports every module and exports them, so an importer gets each service.
