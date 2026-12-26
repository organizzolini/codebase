# processes

Run every child process through `ExecutionService`, so a test replaces one class and never `node:child_process`.

## Modules

- `execution`: `ExecutionService`. Its callers share its `requireSuccess`, `requireVariable`, `describeError`, `commandLine` and `stderrOf` methods, which a fake inherits unchanged.
- `supervisor`: `SupervisorService`, which runs a `sequence` of commands that stops at the first failure, `detach`es one that outlives this process, `time`s a step, printing how long it took, and `wait`s.
- `nx`: `NxService`, which `run`s the workspace's installed Nx with `node` (naming no package manager), writes the project `graph`, `showProjects`, and `listAffected`, the projects whose task `nx affected` would run.
- `git`, `github`, `helm`: `GitService` (`getConfig`, `setGlobalConfig`), `GithubService` (`downloadRunArtifact`, and `findComment` and `upsertComment` for a pull request comment known by its hidden marker and author) and `HelmService` (`lint`, `template`), the commands more than one caller shares. A command only one caller runs goes through `ExecutionService`.
- `snapshots`: `SnapshotsService`, which `open`s both sides of a branch as temporary folders named from the caller's `prefix`, `prepare`s a side to be run (a git repository of its own, then `LinksService.link`, in that order), `readEntry`s one and `remove`s them. It never touches the repository's index or working tree. Its folders come from `ScratchService`. The user's own clean and smudge filters still run. Unreachable objects are left in the object store.
- `snapshots/modules/links`: `LinksService`, which `link`s a snapshot's `node_modules` folders: workspace packages to its own copies, others to the installed ones. Both sides therefore use the packages installed now, so a branch that changes a dependency's version has its base measured with the new one. `SnapshotsService.open` never calls it; `SnapshotsService.prepare` does.
- `snapshots/modules/scratch`: `ScratchService`, which `create`s a temporary folder named from a caller's `prefix`, first removing that prefix's folders over a day old, which a run ended by Ctrl-C leaves. `SnapshotsService.open` and `SidesService.exchange` both use it.
- `snapshots/modules/sides`: `SidesService`, whose `exchange` runs a Node script for each side of a branch at once, as `node <script> <request file> <output file>`, and returns each side's output, checked against the caller's schema. Callbacks get each side's `Snapshot` and its `Side` name. It waits for both sides before throwing `SidesFailedError`, which says when one was killed by a signal. Its temporary folder comes from `ScratchService`, named from the caller's `prefix`. It starts the scripts from this process's working folder with its `execArgv` less the inspector, `--watch`, `--test`, `--check`, `--eval`, `--print` and `--input-type` flags, without the `GIT_LOCATION_VARIABLES`, adds SWC's ESM loader for a `.ts` script when no flag and no `NODE_OPTIONS` entry names a TypeScript loader (swc-node, `tsx` or `ts-node`) (a host that compiles in-process, as Nx does, names none), passes their logs to standard error, even when a side fails, and throws `SideOutputError` naming each side with a missing or malformed output. No error names the temporary folder.
- `snapshots/modules/comparison-delivery`: `ComparisonDeliveryService`, which `readDestination`s where a comparison's report goes, refusing a bad limit or missing folder before anything is compared, then `deliver`s the report, or `deliverNothing`. The caller gives the sentence printed when nothing changed.
- `locator`: `LocatorService`, which `locate`s a command on `PATH` and reports the `platform`.

`ProcessesModule` imports every module and exports them, so an importer gets each service.

A published package cannot depend on this private one: it declares it a devDependency and lists it in its Vite `bundledPackages`, which takes the types from this project's `build`.
