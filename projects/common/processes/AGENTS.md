# processes

Run every child process through `ExecutionService`, so a test replaces one class and never `node:child_process`.

## Modules

- `execution`: `ExecutionService` and its utilities (`requireSuccess`, `requireVariable`, `describeError`, `commandLine`).
- `supervisor`: `SupervisorService`, which runs a `sequence` of commands that stops at the first failure, `detach`es one that outlives this process, and `wait`s.
- `nx`: `NxService`, which writes the project `graph` and `showProjects`.
- `git`, `github`, `helm`, `pnpm`: `GitService`, `GithubService`, `HelmService` and `PnpmService`, each running its tool with `run`, `runAsync` and `runOrThrow` so a caller names a subcommand, not an executable; `PnpmService` adds `exec` and `GithubService` adds `api`.
- `locator`: `LocatorService`, which `locate`s a command on `PATH` and reports the `platform`.

`ProcessesModule` imports every module and exports them, so an importer gets each service.
