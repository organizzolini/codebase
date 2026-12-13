# processes

Run every child process through `ExecutionService`, so a test replaces one class and never `node:child_process`.

## Modules

- `execution`: `ExecutionService`. Its callers share the utilities in `src/processes.utilities.ts` (`requireSuccess`, `requireVariable`, `describeError`, `commandLine`, `stderrOf`).
- `supervisor`: `SupervisorService`, which runs a `sequence` of commands that stops at the first failure, `detach`es one that outlives this process, and `wait`s.
- `nx`: `NxService`, which `run`s `pnpm exec nx`, writes the project `graph` and `showProjects`.
- `git`, `github`, `helm`: `GitService` (`getConfig`, `setGlobalConfig`), `GithubService` (`downloadRunArtifact`) and `HelmService` (`lint`, `template`), the commands more than one caller shares. A command only one caller runs goes through `ExecutionService`.
- `locator`: `LocatorService`, which `locate`s a command on `PATH` and reports the `platform`.

`ProcessesModule` imports every module and exports them, so an importer gets each service.
