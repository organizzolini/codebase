# processes

Run every child process through `ExecutionService`, so a test replaces one class and never `node:child_process`.

## Modules

- `execution`: `ExecutionService` and its utilities (`requireSuccess`, `requireVariable`, `describeError`, `commandLine`).
- `process-supervisor`: `ProcessSupervisorService`, which runs a `sequence` of commands that stops at the first failure, `detach`es one that outlives this process, and `wait`s.
- `command-locator`: `CommandLocatorService`, which `locate`s a command on `PATH` and reports the `platform`.

`ProcessesModule` imports all three and exports them, so an importer gets each service.
