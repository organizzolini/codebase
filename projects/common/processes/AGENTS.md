# processes

Run every child process through `ExecutionService`, so a test replaces one class and never `node:child_process`.

## Modules

- `execution`: `ExecutionService`. Its callers share its `requireSuccess`, `requireVariable`, `describeError`, `commandLine` and `stderrOf` methods, which a fake inherits unchanged.
- `supervisor`: `SupervisorService`, which runs a `sequence` of commands that stops at the first failure, `detach`es one that outlives this process, `time`s a step, printing how long it took, and `wait`s.
- `nx`: `NxService`, which `run`s `pnpm exec nx`, writes the project `graph`, `showProjects`, and `listAffected`, the projects whose task `nx affected` would run.
- `nx/modules/nx-executor`: `NxExecutorService`, which runs a command-line tool (an `NxTool`) as an Nx executor: `runProject` for one project, `runBatch` for every project Nx batches. `holdersOf`, `ownersOf` and `parseReport` help a tool say which projects its output charges.
- `git`, `github`, `helm`: `GitService` (`getConfig`, `setGlobalConfig`), `GithubService` (`downloadRunArtifact`, and `findComment` and `upsertComment` for a pull request comment known by its hidden marker and author) and `HelmService` (`lint`, `template`), the commands more than one caller shares. A command only one caller runs goes through `ExecutionService`.
- `snapshots`: `SnapshotsService`, which `open`s both sides of a branch as temporary folders named from the caller's `prefix`, `readEntry`s one and `remove`s them. It never touches the repository's index or working tree. `open` first removes its own prefix's folders over a day old, which a run ended by Ctrl-C leaves. The user's own clean and smudge filters still run. Unreachable objects are left in the object store.
- `snapshots/modules/links`: `LinksService`, which `link`s a snapshot's `node_modules` folders: workspace packages to its own copies, others to the installed ones. Both sides therefore use the packages installed now, so a branch that changes a dependency's version has its base measured with the new one. A folder with `{{` in its name is a template, so nothing is linked there. `SnapshotsService.open` never calls it.
- `snapshots/modules/sides`: `SidesService`, which `run`s a command for each side of a branch at once, in the checkout, and waits for both before throwing `SidesFailedError`.
- `locator`: `LocatorService`, which `locate`s a command on `PATH` and reports the `platform`.

`ProcessesModule` imports every module and exports them, so an importer gets each service.

A published package cannot depend on this private one: it declares it a devDependency and lists it in its Vite `bundledPackages`, which takes the types from this project's `build`.
