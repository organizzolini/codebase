# processes

Run every child process through `ExecutionService`, so a test replaces one class and never `node:child_process`.

## Modules

- `execution`: `ExecutionService`. Its callers share its `requireSuccess`, `requireVariable`, `describeError`, `commandLine` and `stderrOf` methods, which a fake inherits unchanged.
- `supervisor`: `SupervisorService`, which runs a `sequence` of commands that stops at the first failure, `detach`es one that outlives this process, and `wait`s.
- `nx`: `NxService`, which `run`s `pnpm exec nx`, writes the project `graph` and `showProjects`.
- `git`, `github`, `helm`: `GitService` (`getConfig`, `setGlobalConfig`), `GithubService` (`downloadRunArtifact`, and `findComment` and `upsertComment` for a pull request comment known by its hidden marker and author) and `HelmService` (`lint`, `template`), the commands more than one caller shares. A command only one caller runs goes through `ExecutionService`.
- `snapshots`: `SnapshotsService`, which `open`s both sides of a branch as temporary folders named from the caller's `prefix`, `readEntry`s one and `remove`s them.
- `snapshots/modules/links`: `LinksService`, which `link`s a snapshot's `node_modules` folders: workspace packages to its own copies, others to the installed ones. `SnapshotsService.open` never calls it.
- `snapshots/modules/sides`: `SidesService`, which `run`s a command for each side of a branch at once, in the checkout, and waits for both before throwing `SidesFailedError`.
- `locator`: `LocatorService`, which `locate`s a command on `PATH` and reports the `platform`.

`ProcessesModule` imports every module and exports them, so an importer gets each service.
