<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `installation`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 392 |
| Files | 144 |
| Calls traced | 580 |
| Call stacks | 18 |
| Deepest stack | 17 |
| Stacks through recursion | 0 |
| Unfollowable calls | 20 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `SetupCommand.run`** — depth ≥ 17 · decorated-method

```text
🚀 SetupCommand.run(): Promise<void> [installation/src/modules/setup/setup.command.ts:40]
   ↳ Sets up the machine.
  └─> SetupService.setUp(): Promise<void> [installation/src/modules/setup/setup.service.ts:105]
     ↳ Runs the steps for this operating system, stopping at the first that fails.
    └─> SetupService.time(…)(): Promise<void> [installation/src/modules/setup/setup.service.ts:111]
      └─> SetupService.setUpLinux(): Promise<void> [installation/src/modules/setup/setup.service.ts:74]
         ↳ Sets up a Linux machine: the files, the software it can have, and the services.
        └─> SetupService.time(…)(): Promise<void> [installation/src/modules/setup/setup.service.ts:76]
          └─> SoftwareService.installSoftware(): Promise<void> [installation/src/modules/software/software.service.ts:41]
             ↳ Installs what this operating system gets, then makes SSH signatures verifiable.
            └─> SoftwareMacService.installWithHomebrew(): Promise<void> [installation/src/modules/software/modules/software-mac/software-mac.service.ts:44]
               ↳ Installs what a Mac with Homebrew gets, in order.
              └─> SoftwareNamedService.install(names: readonly string[]): Promise<void> [installation/src/modules/software/modules/software-named/software-named.service.ts:129]
                 ↳ Installs the named software, a project group standing for its tools, in the order named, and puts it on `PATH` for…
                └─> SoftwareNamedService.installPostgresClient(): Promise<void> [installation/src/modules/software/modules/software-named/software-named.service.ts:71]
                   ↳ Installs PostgreSQL 19's client and checks that it is the one found first.
                  └─> SoftwareDatabaseService.installPostgres(): Promise<void> [installation/src/modules/software/modules/software-database/software-database.service.ts:186]
                     ↳ Installs PostgreSQL 19 unless its tools are already present.
                    └─> SoftwareDatabaseService.installPostgresClient(): Promise<void> [installation/src/modules/software/modules/software-database/software-database.service.ts:98]
                       ↳ Installs PostgreSQL 19 on this machine, however its package manager does.
                      └─> SoftwareDatabaseService.installPostgresWithApt(): Promise<void> [installation/src/modules/software/modules/software-database/software-database.service.ts:124]
                         ↳ Installs PostgreSQL 19 from the PostgreSQL apt repository, as root or through `sudo`.
                        └─> SoftwareDatabaseService.addAptRepository(codename: string): Promise<void> [installation/src/modules/software/modules/software-database/software-database.service.ts:50]
                           ↳ Adds the PostgreSQL apt source and its signing key.
                          └─> SoftwareDatabaseService.asRoot(command: string, args: string[]): Promise<void> [installation/src/modules/software/modules/software-database/software-database.service.ts:83]
                             ↳ Runs a command as root: directly when this process is root, else through `sudo`.
                            └─> ExecutionService.executeAsyncOrThrow(command: Command, options?: ExecutionOptions): Promise<ExecutionResult> [projects/common/processes/src/modules/execution/execution.service.ts:359]
                               ↳ Runs a command without blocking, and rejects unless it exits 0.
                              └─> ExecutionService.executeAsync(command: Command, options?: ExecutionOptions): Promise<ExecutionResult> [projects/common/processes/src/modules/execution/execution.service.ts:300]
                                 ↳ Runs a command to completion without blocking. Never rejects.
                                └─> ExecutionService.resolveSpawnOptions(…): SpawnOptions [projects/common/processes/src/modules/execution/execution.service.ts:128]
                                   ↳ A child's folder, environment, deadline and three standard streams.
```

**2. `SoftwareCommand.run`** — depth ≥ 13 · decorated-method

```text
🚀 SoftwareCommand.run(names?: readonly string[]): Promise<void> [installation/src/modules/software/software.command.ts:43]
   ↳ Installs the named software, or all of it when none is named.
  └─> SoftwareService.installSoftware(): Promise<void> [installation/src/modules/software/software.service.ts:41]
     ↳ Installs what this operating system gets, then makes SSH signatures verifiable.
    └─> SoftwareMacService.installWithHomebrew(): Promise<void> [installation/src/modules/software/modules/software-mac/software-mac.service.ts:44]
       ↳ Installs what a Mac with Homebrew gets, in order.
      └─> SoftwareNamedService.install(names: readonly string[]): Promise<void> [installation/src/modules/software/modules/software-named/software-named.service.ts:129]
         ↳ Installs the named software, a project group standing for its tools, in the order named, and puts it on `PATH` for…
        └─> SoftwareNamedService.installPostgresClient(): Promise<void> [installation/src/modules/software/modules/software-named/software-named.service.ts:71]
           ↳ Installs PostgreSQL 19's client and checks that it is the one found first.
          └─> SoftwareDatabaseService.installPostgres(): Promise<void> [installation/src/modules/software/modules/software-database/software-database.service.ts:186]
             ↳ Installs PostgreSQL 19 unless its tools are already present.
            └─> SoftwareDatabaseService.installPostgresClient(): Promise<void> [installation/src/modules/software/modules/software-database/software-database.service.ts:98]
               ↳ Installs PostgreSQL 19 on this machine, however its package manager does.
              └─> SoftwareDatabaseService.installPostgresWithApt(): Promise<void> [installation/src/modules/software/modules/software-database/software-database.service.ts:124]
                 ↳ Installs PostgreSQL 19 from the PostgreSQL apt repository, as root or through `sudo`.
                └─> SoftwareDatabaseService.addAptRepository(codename: string): Promise<void> [installation/src/modules/software/modules/software-database/software-database.service.ts:50]
                   ↳ Adds the PostgreSQL apt source and its signing key.
                  └─> SoftwareDatabaseService.asRoot(command: string, args: string[]): Promise<void> [installation/src/modules/software/modules/software-database/software-database.service.ts:83]
                     ↳ Runs a command as root: directly when this process is root, else through `sudo`.
                    └─> ExecutionService.executeAsyncOrThrow(command: Command, options?: ExecutionOptions): Promise<ExecutionResult> [projects/common/processes/src/modules/execution/execution.service.ts:359]
                       ↳ Runs a command without blocking, and rejects unless it exits 0.
                      └─> ExecutionService.executeAsync(command: Command, options?: ExecutionOptions): Promise<ExecutionResult> [projects/common/processes/src/modules/execution/execution.service.ts:300]
                         ↳ Runs a command to completion without blocking. Never rejects.
                        └─> ExecutionService.resolveSpawnOptions(…): SpawnOptions [projects/common/processes/src/modules/execution/execution.service.ts:128]
                           ↳ A child's folder, environment, deadline and three standard streams.
```

**3. `InstalledSkillsCommand.run`** — depth 10 · decorated-method

```text
🚀 InstalledSkillsCommand.run(passedParameters: string[]): Promise<void> [installation/src/modules/dependencies/modules/installed-skills/installed-skills.command.ts:166]
   ↳ Runs the installed-skills command in check or write mode.
  └─> InstalledSkillsCommand.synchronize(mode: "check" | "write"): Promise<boolean> [installation/src/modules/dependencies/modules/installed-skills/installed-skills.command.ts:184]
     ↳ Checks or restores the installed skills, reporting success.
    └─> InstalledSkillsCommand.write(): boolean [installation/src/modules/dependencies/modules/installed-skills/installed-skills.command.ts:126]
       ↳ Restores the missing locked skills, never reporting failure.
      └─> InstalledSkillsService.restoreSkills(): void [installation/src/modules/dependencies/modules/installed-skills/installed-skills.service.ts:188]
         ↳ Restores every locked skill, then undoes the restore's rewrites to tracked files. Never fails: an outage only warns.
        └─> InstalledSkillsService.findCleanSkillFolders(lockfilePath: string): string[] [installation/src/modules/dependencies/modules/installed-skills/installed-skills.service.ts:48]
           ↳ The locked skill folders with no uncommitted changes right now.
          └─> InstalledSkillsService.filter(…)(folder: string): boolean [installation/src/modules/dependencies/modules/installed-skills/installed-skills.service.ts:52]
            └─> InstalledSkillsService.hasChanges(target: string): boolean [installation/src/modules/dependencies/modules/installed-skills/installed-skills.service.ts:64]
               ↳ Whether `git` reports uncommitted changes under one path.
              └─> InstalledSkillsService.git(...args: string[]): ProcessResult [installation/src/modules/dependencies/modules/installed-skills/installed-skills.service.ts:59]
                 ↳ Runs one `git` query or command, without printing anything.
                └─> InstalledSkillsProcessService.run(command: ProcessCommand): ProcessResult [installation/src/modules/dependencies/modules/installed-skills/modules/installed-skills-process/installed-skills-process.service.ts:35]
                   ↳ Runs one process to completion in the current directory, returning whether it started and its exit status.
                  └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
                     ↳ Runs a command to completion, returning its output and exit code.
```

<details>
<summary>15 more call stacks</summary>

**4. `SharedNxCacheCommand.run`** — depth ≥ 10 · decorated-method

```text
🚀 SharedNxCacheCommand.run(_parameters: string[], options?: Partial<ServerOptions>): Promise<void> [installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache.command.ts:73]
   ↳ Serves until SIGINT or SIGTERM, then closes the server.
  └─> SharedNxCacheServerService.start(options: ServerOptions): Promise<RunningServer> [installation/src/modules/setup/modules/shared-nx-cache/modules/shared-nx-cache-server/shared-nx-cache-server.service.ts:216]
     ↳ Listens on 127.0.0.1, evicts now, and evicts hourly until `close` is called.
    └─> SharedNxCacheServerService.createServer(…)(…): void [installation/src/modules/setup/modules/shared-nx-cache/modules/shared-nx-cache-server/shared-nx-cache-server.service.ts:223]
      └─> SharedNxCacheServerService.handle(exchange: Exchange): Promise<void> [installation/src/modules/setup/modules/shared-nx-cache/modules/shared-nx-cache-server/shared-nx-cache-server.service.ts:101]
         ↳ Routes one request.
        └─> SharedNxCacheServerService.put(exchange: Exchange, hash: string): Promise<void> [installation/src/modules/setup/modules/shared-nx-cache/modules/shared-nx-cache-server/shared-nx-cache-server.service.ts:135]
           ↳ Stores the body of a `PUT`.
          └─> SharedNxCacheServerService.settle(exchange: Exchange, hash: string, outcome: WriteOutcome): Promise<void> [installation/src/modules/setup/modules/shared-nx-cache/modules/shared-nx-cache-server/shared-nx-cache-server.service.ts:174]
             ↳ Copies a stored upload to a writable bucket, then answers for its outcome.
            └─> SharedNxCacheRemoteService.store(hash: string, body: Readable): Promise<void> [installation/src/modules/setup/modules/shared-nx-cache/modules/shared-nx-cache-server/modules/shared-nx-cache-remote/shared-nx-cache-remote.service.ts:127]
               ↳ Uploads `body` under `hash` unless read-only or already there; failures are logged, not thrown.
              └─> SharedNxCacheRemoteService.writable(): boolean [installation/src/modules/setup/modules/shared-nx-cache/modules/shared-nx-cache-server/modules/shared-nx-cache-remote/shared-nx-cache-remote.service.ts:160]
                 ↳ Whether uploads are switched on, and a bucket is there to take them.
                └─> SharedNxCacheRemoteService.enabled(): boolean [installation/src/modules/setup/modules/shared-nx-cache/modules/shared-nx-cache-server/modules/shared-nx-cache-remote/shared-nx-cache-remote.service.ts:95]
                   ↳ Whether a bucket is configured.
                  └─> SharedNxCacheRemoteService.target(hash: string): undefined | { client: AwsClient; url: string; } [installation/src/modules/setup/modules/shared-nx-cache/modules/shared-nx-cache-server/modules/shared-nx-cache-remote/shared-nx-cache-remote.service.ts:68]
                     ↳ A signing client and the url of the object for `hash`, or undefined without a bucket.
```

**5. `LocalServicesCommand.run`** — depth ≥ 9 · decorated-method

```text
🚀 LocalServicesCommand.run(): Promise<void> [installation/src/modules/setup/modules/local-services/local-services.command.ts:40]
   ↳ Starts the local services.
  └─> LocalServicesService.startLocalServices(): Promise<boolean> [installation/src/modules/setup/modules/local-services/local-services.service.ts:150]
     ↳ Starts the local services, saying whether Postgres started, else why.
    └─> LocalServicesService.hold(…)(): Promise<void> [installation/src/modules/setup/modules/local-services/local-services.service.ts:154]
      └─> LocalServicesService.start(): Promise<boolean> [installation/src/modules/setup/modules/local-services/local-services.service.ts:97]
         ↳ Starts the daemon, gets the image, starts Postgres, then checks its roles.
        └─> LocalServicesService.ensureDaemon(): Promise<boolean> [installation/src/modules/setup/modules/local-services/local-services.service.ts:56]
           ↳ Makes sure a daemon answers, starting one when this machine can.
          └─> LocalServicesService.startDaemon(): Promise<boolean> [installation/src/modules/setup/modules/local-services/local-services.service.ts:125]
             ↳ Starts a daemon of its own, detached, and waits for it to answer.
            └─> SupervisorService.detach(command: Command): void [projects/common/processes/src/modules/supervisor/supervisor.service.ts:33]
               ↳ Starts a command that keeps running after this process, and returns without waiting for it.
              └─> ExecutionService.startDetached(command: Command): void [projects/common/processes/src/modules/execution/execution.service.ts:421]
                 ↳ Starts a command that outlives this process, without waiting. Never throws: a command that never starts goes unreported.
                └─> ExecutionService.on(…)(): void [projects/common/processes/src/modules/execution/execution.service.ts:430]
```

**6. `UpgradeDependenciesCommand.run`** — depth 6 · decorated-method

```text
🚀 UpgradeDependenciesCommand.run(): Promise<void> [installation/src/modules/dependencies/modules/upgrade-dependencies/upgrade-dependencies.command.ts:79]
   ↳ Runs every upgrade in turn, then reports what came of them.
  └─> UpgradeDependenciesService.attempt(step: UpgradeStep): Promise<UpgradeOutcome> [installation/src/modules/dependencies/modules/upgrade-dependencies/upgrade-dependencies.service.ts:175]
     ↳ Runs one upgrade, undoing it if it fails.
    └─> UpgradeDependenciesService.work(step: UpgradeStep): Promise<UpgradeWork> [installation/src/modules/dependencies/modules/upgrade-dependencies/upgrade-dependencies.service.ts:148]
       ↳ Carries a step out: its commands in order, or its task, which throws on failure.
      └─> UpgradeNodeService.upgrade(): Promise<string> [installation/src/modules/dependencies/modules/upgrade-dependencies/modules/upgrade-node/upgrade-node.service.ts:55]
         ↳ Writes the newest release of the current major, if newer.
        └─> UpgradeNodeService.fetchReleases(): Promise<string[]> [installation/src/modules/dependencies/modules/upgrade-dependencies/modules/upgrade-node/upgrade-node.service.ts:37]
           ↳ Every release Node.js has published, as `v` and three numbers.
          └─> UpgradeNodeService.map(…)(release: { version: string; }): string [installation/src/modules/dependencies/modules/upgrade-dependencies/modules/upgrade-node/upgrade-node.service.ts:46]
```

**7. `ShellConfigurationCommand.run`** — depth ≥ 6 · decorated-method

```text
🚀 ShellConfigurationCommand.run(): Promise<void> [installation/src/modules/shell-configuration/shell-configuration.command.ts:40]
   ↳ Configures the shell.
  └─> ShellConfigurationService.configureShell(): void [installation/src/modules/shell-configuration/shell-configuration.service.ts:175]
     ↳ Configures the startup files of the shell this process was started from.
    └─> ShellConfigurationService.configureStartupFile(file: string): void [installation/src/modules/shell-configuration/shell-configuration.service.ts:98]
       ↳ Configures one startup file.
      └─> ShellConfigurationService.findNvmPrefix(): string [installation/src/modules/shell-configuration/shell-configuration.service.ts:118]
         ↳ Where Homebrew put nvm, which its startup script is sourced from.
        └─> ExecutionService.executeOrThrow(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:371]
           ↳ Runs a command and throws unless it exits 0, as `set -e` would.
          └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
             ↳ Runs a command to completion, returning its output and exit code.
```

**8. `DependenciesCommand.run`** — depth 5 · decorated-method

```text
🚀 DependenciesCommand.run(): Promise<void> [installation/src/modules/dependencies/dependencies.command.ts:39]
   ↳ Installs the dependencies.
  └─> DependenciesService.installDependencies(): void [installation/src/modules/dependencies/dependencies.service.ts:53]
     ↳ Installs every dependency.
    └─> DependenciesService.resetNxCache(): void [installation/src/modules/dependencies/dependencies.service.ts:36]
       ↳ Resets the Nx cache unless already running inside an Nx task. `nx reset` would delete the workspace data of the process…
      └─> ExecutionService.executeOrThrow(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:371]
         ↳ Runs a command and throws unless it exits 0, as `set -e` would.
        └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
           ↳ Runs a command to completion, returning its output and exit code.
```

**9. `UpdateReuiSkillCommand.run`** — depth 5 · decorated-method

```text
🚀 UpdateReuiSkillCommand.run(): Promise<void> [installation/src/modules/dependencies/modules/installed-skills/modules/update-reui-skill/update-reui-skill.command.ts:40]
   ↳ Refreshes the skill.
  └─> UpdateReuiSkillService.update(): Promise<void> [installation/src/modules/dependencies/modules/installed-skills/modules/update-reui-skill/update-reui-skill.service.ts:180]
     ↳ Refreshes the skill, printing the retry command instead of failing.
    └─> UpdateReuiSkillService.refresh(root: string): Promise<void> [installation/src/modules/dependencies/modules/installed-skills/modules/update-reui-skill/update-reui-skill.service.ts:147]
       ↳ Fetches, compares, and writes only when the pin or the folder differs.
      └─> UpdateReuiSkillService.fetchBundle(skillDirectory: string): Promise<SkillBundle> [installation/src/modules/dependencies/modules/installed-skills/modules/update-reui-skill/update-reui-skill.service.ts:48]
         ↳ Fetches the bundle and refuses one that is empty, unsafe, or without `SKILL.md`.
        └─> UpdateReuiSkillService.map(…)(…): { content: Buffer<ArrayBuffer>; path: string; } [installation/src/modules/dependencies/modules/installed-skills/modules/update-reui-skill/update-reui-skill.service.ts:66]
```

**10. `SessionWorktreeNameCommand.run`** — depth 5 · decorated-method

```text
🚀 SessionWorktreeNameCommand.run(): Promise<void> [installation/src/modules/session-worktree-name/session-worktree-name.command.ts:45]
   ↳ Prints the worktree report and sets exit code 1 when the name breaks the convention, without forcing an early exit.
  └─> SessionWorktreeNameService.findViolations(): string[] [installation/src/modules/session-worktree-name/session-worktree-name.service.ts:93]
     ↳ Lists how the current worktree breaks the convention: a non-kebab-case name, or, inside the main checkout, not being…
    └─> SessionWorktreeNameService.findLinkedWorktree(): LinkedWorktree | undefined [installation/src/modules/session-worktree-name/session-worktree-name.service.ts:42]
       ↳ Returns the linked worktree the current directory roots, or undefined.
      └─> SessionWorktreeNameService.readGit(args: readonly string[]): string [installation/src/modules/session-worktree-name/session-worktree-name.service.ts:81]
         ↳ What `git` printed, trimmed, or an empty string when it failed.
        └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
           ↳ Runs a command to completion, returning its output and exit code.
```

**11. `KubeconfigCommand.run`** — depth 5 · decorated-method

```text
🚀 KubeconfigCommand.run(): Promise<void> [installation/src/modules/setup/modules/kubeconfig/kubeconfig.command.ts:40]
   ↳ Downloads the kubeconfig.
  └─> KubeconfigService.writeKubeconfig(): void [installation/src/modules/setup/modules/kubeconfig/kubeconfig.service.ts:175]
     ↳ Writes the variable's kubeconfig when it is set.
    └─> KubeconfigService.download(): string | undefined [installation/src/modules/setup/modules/kubeconfig/kubeconfig.service.ts:97]
       ↳ The decoded kubeconfig of the cluster, or nothing after saying why.
      └─> KubeconfigService.ask(args: string[]): unknown [installation/src/modules/setup/modules/kubeconfig/kubeconfig.service.ts:56]
         ↳ Runs `linode-cli` and returns its parsed JSON, or says why it cannot.
        └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
           ↳ Runs a command to completion, returning its output and exit code.
```

**12. `UpgradeDependenciesService.upgrade`** — depth 5 · orphan-root

```text
🚀 UpgradeDependenciesService.upgrade(): Promise<string> [installation/src/modules/dependencies/modules/upgrade-dependencies/upgrade-dependencies.service.ts:65]
  └─> UpdateReuiSkillService.update(): Promise<void> [installation/src/modules/dependencies/modules/installed-skills/modules/update-reui-skill/update-reui-skill.service.ts:180]
     ↳ Refreshes the skill, printing the retry command instead of failing.
    └─> UpdateReuiSkillService.refresh(root: string): Promise<void> [installation/src/modules/dependencies/modules/installed-skills/modules/update-reui-skill/update-reui-skill.service.ts:147]
       ↳ Fetches, compares, and writes only when the pin or the folder differs.
      └─> UpdateReuiSkillService.fetchBundle(skillDirectory: string): Promise<SkillBundle> [installation/src/modules/dependencies/modules/installed-skills/modules/update-reui-skill/update-reui-skill.service.ts:48]
         ↳ Fetches the bundle and refuses one that is empty, unsafe, or without `SKILL.md`.
        └─> UpdateReuiSkillService.map(…)(…): { content: Buffer<ArrayBuffer>; path: string; } [installation/src/modules/dependencies/modules/installed-skills/modules/update-reui-skill/update-reui-skill.service.ts:66]
```

**13. `SessionBranchNameCommand.run`** — depth 4 · decorated-method

```text
🚀 SessionBranchNameCommand.run(): Promise<void> [installation/src/modules/session-branch-name/session-branch-name.command.ts:46]
   ↳ Prints the branch report and sets exit code 1 when the branch breaks the convention, without forcing an early exit.
  └─> SessionBranchNameService.judgeCurrentBranch(): SessionBranchNameResult [installation/src/modules/session-branch-name/session-branch-name.service.ts:54]
     ↳ Whether the checked-out branch follows the convention, if there is one.
    └─> SessionBranchNameService.readCurrentBranch(): string [installation/src/modules/session-branch-name/session-branch-name.service.ts:42]
       ↳ The checked-out branch, or an empty string when there is none to ask about.
      └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
         ↳ Runs a command to completion, returning its output and exit code.
```

**14. `EnvironmentFilesCommand.run`** — depth 4 · decorated-method

```text
🚀 EnvironmentFilesCommand.run(): Promise<void> [installation/src/modules/setup/modules/environment-files/environment-files.command.ts:39]
   ↳ Creates the environment files.
  └─> EnvironmentFilesService.createEnvironmentFiles(): void [installation/src/modules/setup/modules/environment-files/environment-files.service.ts:105]
     ↳ Bootstraps every project's `.env` from its `.env.default`.
    └─> EnvironmentFilesService.findTargets(): EnvironmentFileTarget[] [installation/src/modules/setup/modules/environment-files/environment-files.service.ts:83]
       ↳ Lists every directory Git knows holds a `.env.default`, sorted and unique.
      └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
         ↳ Runs a command to completion, returning its output and exit code.
```

**15. `RemoteCacheCommand.run`** — depth 4 · decorated-method

```text
🚀 RemoteCacheCommand.run(): Promise<void> [installation/src/modules/setup/modules/remote-cache/remote-cache.command.ts:40]
   ↳ Sets up the remote cache key.
  └─> RemoteCacheService.setUpRemoteCache(): void [installation/src/modules/setup/modules/remote-cache/remote-cache.service.ts:137]
     ↳ Creates the read-only key and its file, unless this machine has them or cannot make them.
    └─> RemoteCacheService.createKey(): undefined | { access_key: string; secret_key: string; } [installation/src/modules/setup/modules/remote-cache/remote-cache.service.ts:51]
       ↳ Asks `linode-cli` for a key that can only read the bucket; says why when it cannot.
      └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
         ↳ Runs a command to completion, returning its output and exit code.
```

**16. `VscodeSettingsCommand.run`** — depth 3 · decorated-method

```text
🚀 VscodeSettingsCommand.run(passedParameters: string[], _options?: Record<string, unknown>): Promise<void> [installation/src/modules/shell-configuration/modules/vscode-settings/vscode-settings.command.ts:87]
   ↳ Runs the vscode-settings sync command in check or write mode.
  └─> VscodeSettingsCommand.synchronize(mode: "check" | "write"): Promise<boolean> [installation/src/modules/shell-configuration/modules/vscode-settings/vscode-settings.command.ts:109]
     ↳ Synchronizes the Machine settings and reports success without exiting.
    └─> VscodeSettingsCommand.readMachineSettings(): VscodeSettings [installation/src/modules/shell-configuration/modules/vscode-settings/vscode-settings.command.ts:66]
       ↳ Reads the Machine settings, which do not exist until something writes them.
```

**17. `SharedNxCacheServerService.close`** — depth ≥ 3 · orphan-root

```text
🚀 SharedNxCacheServerService.close(): Promise<void> [installation/src/modules/setup/modules/shared-nx-cache/modules/shared-nx-cache-server/shared-nx-cache-server.service.ts:243]
  └─> SharedNxCacheServerService.anonymous(resolve: (value: void | PromiseLike<void>) => void): void [installation/src/modules/setup/modules/shared-nx-cache/modules/shared-nx-cache-server/shared-nx-cache-server.service.ts:245]
    └─> SharedNxCacheServerService.close(…)(): void [installation/src/modules/setup/modules/shared-nx-cache/modules/shared-nx-cache-server/shared-nx-cache-server.service.ts:246]
```

**18. `main`** — depth 2 · module-bootstrap

```text
🚀 main(): Promise<void> [installation/src/installation.main.ts:12]
   ↳ Bootstraps the installation CLI application.
  └─> createCommandFactoryOptions(options?: CommandLoggingOptions): CommandFactoryOptions [projects/common/observability/src/modules/logger/logger.utilities.ts:15]
     ↳ Builds the options a command line's main file gives `CommandFactory.run`.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `UpgradeDependenciesReportService.renderPullRequestBody` | 8 | `UpgradeDependenciesReportService.flatMap(…)`, `UpgradeDependenciesReportService.filter(…)`, `UpgradeDependenciesReportService.map(…)`, `UpgradeDependenciesReportService.map(…)`, `UpgradeDependenciesReportService.filter(…)`, `UpgradeDependenciesReportService.map(…)`, `UpgradeDependenciesReportService.map(…)`, `UpgradeDependenciesReportService.flatMap(…)` | `installation/src/modules/dependencies/modules/upgrade-dependencies/modules/upgrade-dependencies-report/upgrade-dependencies-report.service.ts:70` |
| `SoftwareNamedService.installTool` | 8 | `LocatorService.platform`, `SoftwareBrewService.installOrCheck`, `SoftwareNamedService.filter(…)`, `ReleaseArchivesService.install`, `SoftwareNamedService.filter(…)`, `SoftwareGoToolsService.install`, `SoftwareNamedService.filter(…)`, `SoftwareHelmPluginsService.install` | `installation/src/modules/software/modules/software-named/software-named.service.ts:82` |
| `UpgradeDependenciesService.attempt` | 7 | `UpgradeDependenciesService.snapshot`, `UpgradeDependenciesService.work`, `UpgradeDependenciesService.git`, `UpgradeDependenciesReportService.warningsOf`, `UpgradeDependenciesService.undo`, `unrestoredMessage`, `UpgradeDependenciesService.tail` | `installation/src/modules/dependencies/modules/upgrade-dependencies/upgrade-dependencies.service.ts:175` |

<details>
<summary>211 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `ShellConfigurationService.configureStartupFile` | 7 | `ShellConfigurationService.appendBlock`, `ShellConfigurationService.buildNvmBlock`, `ShellConfigurationService.findNvmPrefix`, `ShellConfigurationService.upgradeNodeOptionsBlock`, `ShellConfigurationService.appendCompletions`, `ShellConfigurationService.appendTerraformCompletion`, `ShellConfigurationService.removeProcessesBlock` | `installation/src/modules/shell-configuration/shell-configuration.service.ts:98` |
| `ReleaseArchivesService.install` | 7 | `LocatorService.locate`, `ReleaseArchivesService.readVersion`, `ReleaseArchivesService.prepare`, `ReleaseArchivesService.fetch`, `ReleaseArchivesService.place`, `ExecutionService.executeAsync`, `ReleaseArchivesService.warnIfNotFirst` | `installation/src/modules/release-archives/release-archives.service.ts:224` |
| `SoftwareMacService.installWithHomebrew` | 7 | `SoftwarePythonService.installPython`, `SoftwareOllamaService.installOllama`, `SoftwareDockerService.installDocker`, `SoftwareGpgService.installGpgSigning`, `SoftwareInfraService.installInfrastructureTools`, `SoftwareNamedService.install`, `SoftwareDatabaseService.installDatabaseTools` | `installation/src/modules/software/modules/software-mac/software-mac.service.ts:44` |
| `SetupService.setUpMac` | 7 | `ShellConfigurationService.configureShell`, `SoftwareService.installSoftware`, `EnvironmentFilesService.createEnvironmentFiles`, `RemoteCacheService.setUpRemoteCache`, `KubeconfigService.writeKubeconfig`, `DependenciesService.installDependencies`, `SetupService.printCompletion` | `installation/src/modules/setup/setup.service.ts:87` |
| `InstalledSkillsService.restoreSkills` | 6 | `InstalledSkillsService.git`, `InstalledSkillsService.hasChanges`, `InstalledSkillsService.findCleanSkillFolders`, `InstalledSkillsService.runRestore`, `InstalledSkillsService.revertTrackedChanges`, `InstalledSkillsService.verifyRestoration` | `installation/src/modules/dependencies/modules/installed-skills/installed-skills.service.ts:188` |
| `UpgradePythonService.upgrade` | 6 | `UpgradePythonService.newest`, `UpgradePythonService.currentVersion`, `UpgradePythonService.withRequiredVersion`, `UpgradePythonService.withToolVersions`, `SupervisorService.sequence`, `ExecutionService.stderrOf` | `installation/src/modules/dependencies/modules/upgrade-dependencies/modules/upgrade-python/upgrade-python.service.ts:93` |
| `KubeconfigService.writeKubeconfig` | 6 | `KubeconfigService.storeGiven`, `alreadyConfiguredMessage`, `LocatorService.locate`, `KubeconfigService.download`, `KubeconfigService.store`, `kubeconfigCreatedMessage` | `installation/src/modules/setup/modules/kubeconfig/kubeconfig.service.ts:175` |
| `PostgresImageService.pull` | 6 | `PostgresImageService.loginFolder`, `PostgresImageService.clearLogin`, `PostgresImageService.configureDocker`, `ExecutionService.execute`, `ExecutionService.stderrOf`, `NxService.run` | `installation/src/modules/setup/modules/local-services/modules/postgres-image/postgres-image.service.ts:119` |
| `RemoteCacheService.setUpRemoteCache` | 6 | `RemoteCacheService.environmentFile`, `alreadyConfiguredMessage`, `LocatorService.locate`, `RemoteCacheService.createKey`, `RemoteCacheService.writeEnvironmentFile`, `keyCreatedMessage` | `installation/src/modules/setup/modules/remote-cache/remote-cache.service.ts:137` |
| `SoftwareLinuxService.installUvTools` | 6 | `SoftwareLinuxService.filter(…)`, `SoftwareLinuxService.installRelease`, `SoftwareLinuxService.attempt(…)`, `SoftwareLinuxService.attempt`, `SoftwareLinuxService.attempt(…)`, `SoftwareLinuxService.attempt(…)` | `installation/src/modules/software/modules/software-linux/software-linux.service.ts:65` |
| `SoftwareLinuxService.installLinuxTools` | 6 | `SoftwareLinuxService.map(…)`, `SoftwareLinuxService.filter(…)`, `SoftwareLinuxService.installUvTools`, `SoftwareLinuxService.attempt(…)`, `SoftwareLinuxService.attempt`, `SoftwareLinuxService.attempt(…)` | `installation/src/modules/software/modules/software-linux/software-linux.service.ts:101` |
| `SoftwareNamedService.validate` | 6 | `SoftwareNamedService.filter(…)`, `unknownNamesMessage`, `LocatorService.platform`, `SoftwareNamedService.find(…)`, `SoftwareNamedService.expand`, `archiveToolOnMacMessage` | `installation/src/modules/software/modules/software-named/software-named.service.ts:107` |
| `UpdateReuiSkillService.refresh` | 5 | `UpdateReuiSkillService.fetchBundle`, `UpdateReuiSkillService.readLock`, `UpdateReuiSkillService.hashFiles`, `UpdateReuiSkillService.readInstalledFiles`, `UpdateReuiSkillService.install` | `installation/src/modules/dependencies/modules/installed-skills/modules/update-reui-skill/update-reui-skill.service.ts:147` |
| `UpgradeDependenciesService.work` | 5 | `SupervisorService.sequence`, `ExecutionService.stderrOf`, `UpgradeNodeService.upgrade`, `UpgradePnpmService.upgrade`, `UpgradePythonService.upgrade` | `installation/src/modules/dependencies/modules/upgrade-dependencies/upgrade-dependencies.service.ts:148` |
| `LocalServicesLockService.take` | 5 | `LocalServicesLockService.claimsIn`, `LocalServicesLockService.isHeld`, `LocalServicesLockService.claim`, `LocalServicesLockService.some(…)`, `LocalServicesLockService.filter(…)` | `installation/src/modules/setup/modules/local-services/modules/local-services-lock/local-services-lock.service.ts:136` |
| `LocalServicesService.start` | 5 | `PostgresImageService.clearLogin`, `LocalServicesService.ensureDaemon`, `PostgresImageService.ensureImage`, `NxService.run`, `PostgresRolesService.reportMissingRoles` | `installation/src/modules/setup/modules/local-services/local-services.service.ts:97` |
| `SharedNxCacheStorageService.evict` | 5 | `SharedNxCacheStorageService.measure`, `SharedNxCacheStorageService.toSorted(…)`, `SharedNxCacheStorageService.filter(…)`, `SharedNxCacheStorageService.reduce(…)`, `SharedNxCacheStorageService.map(…)` | `installation/src/modules/setup/modules/shared-nx-cache/modules/shared-nx-cache-server/modules/shared-nx-cache-storage/shared-nx-cache-storage.service.ts:121` |
| `SharedNxCacheStorageService.write` | 5 | `SharedNxCacheStorageService.prepare`, `SharedNxCacheStorageService.on(…)`, `SharedNxCacheStorageService.entryPath`, `SharedNxCacheStorageService.explainFailure`, `SharedNxCacheStorageService.discard` | `installation/src/modules/setup/modules/shared-nx-cache/modules/shared-nx-cache-server/modules/shared-nx-cache-storage/shared-nx-cache-storage.service.ts:194` |
| `SharedNxCacheServerService.get` | 5 | `SharedNxCacheStorageService.exists`, `SharedNxCacheServerService.pull`, `SharedNxCacheServerService.reply`, `SharedNxCacheStorageService.touch`, `SharedNxCacheStorageService.read` | `installation/src/modules/setup/modules/shared-nx-cache/modules/shared-nx-cache-server/shared-nx-cache-server.service.ts:83` |
| `SshSigningService.configureSshSigning` | 5 | `SshSigningService.readGitSetting`, `SshSigningService.installSshKeygen`, `SshSigningService.readSignerKey`, `SshSigningService.writeAllowedSigners`, `GitService.setGlobalConfig` | `installation/src/modules/ssh-signing/ssh-signing.service.ts:165` |
| `SoftwareDatabaseService.installPostgresClient` | 5 | `LocatorService.platform`, `ExecutionService.executeOrThrow`, `LocatorService.locate`, `SoftwareDatabaseService.isRoot`, `SoftwareDatabaseService.installPostgresWithApt` | `installation/src/modules/software/modules/software-database/software-database.service.ts:98` |
| `SoftwareHelmPluginsService.install` | 5 | `SoftwareHelmPluginsService.isInstalled`, `LocatorService.platform`, `ExecutionService.executeOrThrow`, `SoftwareHelmPluginsService.fetch`, `ExecutionService.execute` | `installation/src/modules/software/modules/software-named/modules/software-helm-plugins/software-helm-plugins.service.ts:95` |
| `SoftwareDockerService.installDocker` | 5 | `LocatorService.locate`, `ExecutionService.executeOrThrow`, `SoftwareDockerService.isRunning`, `SoftwareDockerService.readVersion`, `SoftwareDockerService.startDaemon` | `installation/src/modules/software/modules/software-mac/modules/software-docker/software-docker.service.ts:78` |
| `SoftwareInfraService.buildVersionLines` | 5 | `SoftwareInfraService.read`, `SoftwareInfraService.readMerged`, `SoftwareInfraService.readTerraformVersion`, `SoftwareInfraService.readTrivyVersion`, `SoftwareInfraService.readKubectlVersion` | `installation/src/modules/software/modules/software-mac/modules/software-infra/software-infra.service.ts:32` |
| `SoftwareOllamaService.installOllama` | 5 | `SoftwareBrewService.installOrCheck`, `SoftwareOllamaService.isRunning`, `SoftwareOllamaService.start`, `SoftwareOllamaService.waitUntilReady`, `ExecutionService.executeOrThrow` | `installation/src/modules/software/modules/software-mac/modules/software-ollama/software-ollama.service.ts:78` |
| `InstalledSkillsCommand.write` | 4 | `InstalledSkillsCommand.isSet`, `InstalledSkillsService.findMissingSkills`, `InstalledSkillsCommand.announceRestoration`, `InstalledSkillsService.restoreSkills` | `installation/src/modules/dependencies/modules/installed-skills/installed-skills.command.ts:126` |
| `UpgradeNodeService.upgrade` | 4 | `UpgradeNodeService.fetchReleases`, `UpgradeNodeService.toSorted(…)`, `UpgradeNodeService.filter(…)`, `PackageManifestService.replace` | `installation/src/modules/dependencies/modules/upgrade-dependencies/modules/upgrade-node/upgrade-node.service.ts:55` |
| `UpgradeDependenciesService.undo` | 4 | `UpgradeDependenciesService.git`, `ExecutionService.stderrOf`, `SupervisorService.sequence`, `UpgradeDependenciesService.tail` | `installation/src/modules/dependencies/modules/upgrade-dependencies/upgrade-dependencies.service.ts:121` |
| `UpgradeDependenciesCommand.run` | 4 | `UpgradeDependenciesService.attempt`, `UpgradeDependenciesCommand.conclude`, `UpgradeDependenciesService.finish`, `UpgradeDependenciesCommand.some(…)` | `installation/src/modules/dependencies/modules/upgrade-dependencies/upgrade-dependencies.command.ts:79` |
| `SessionWorktreeNameService.findViolations` | 4 | `SessionWorktreeNameService.findLinkedWorktree`, `describeInvalidName`, `SessionWorktreeNameService.isIgnored`, `describeUnignoredWorktree` | `installation/src/modules/session-worktree-name/session-worktree-name.service.ts:93` |
| `KubeconfigService.storeGiven` | 4 | `KubeconfigService.decode`, `oldKubeconfigMessage`, `KubeconfigService.store`, `givenKubeconfigMessage` | `installation/src/modules/setup/modules/kubeconfig/kubeconfig.service.ts:152` |
| `PostgresRolesService.reportMissingRoles` | 4 | `PostgresRolesService.isReady`, `PostgresRolesService.inContainer`, `PostgresRolesService.find(…)`, `ExecutionService.stderrOf` | `installation/src/modules/setup/modules/local-services/modules/postgres-roles/postgres-roles.service.ts:66` |
| `RemoteCacheService.createKey` | 4 | `ExecutionService.execute`, `RemoteCacheService.keyLabel`, `keyFailedMessage`, `RemoteCacheService.parse` | `installation/src/modules/setup/modules/remote-cache/remote-cache.service.ts:51` |
| `SharedNxCacheServerService.handle` | 4 | `SharedNxCacheServerService.validate`, `SharedNxCacheServerService.put`, `SharedNxCacheServerService.get`, `SharedNxCacheServerService.reply` | `installation/src/modules/setup/modules/shared-nx-cache/modules/shared-nx-cache-server/shared-nx-cache-server.service.ts:101` |
| `SharedNxCacheServerService.put` | 4 | `SharedNxCacheServerService.reply`, `SharedNxCacheStorageService.exists`, `SharedNxCacheStorageService.write`, `SharedNxCacheServerService.settle` | `installation/src/modules/setup/modules/shared-nx-cache/modules/shared-nx-cache-server/shared-nx-cache-server.service.ts:135` |
| `SharedNxCacheServerService.settle` | 4 | `SharedNxCacheRemoteService.writable`, `SharedNxCacheRemoteService.store`, `SharedNxCacheStorageService.read`, `SharedNxCacheServerService.reply` | `installation/src/modules/setup/modules/shared-nx-cache/modules/shared-nx-cache-server/shared-nx-cache-server.service.ts:174` |
| `ReleaseArchivesService.fetch` | 4 | `ReleaseArchivesService.download`, `ReleaseArchivesService.resolveTemplate`, `ReleaseArchivesService.verify`, `ReleaseArchivesService.unpack` | `installation/src/modules/release-archives/release-archives.service.ts:55` |
| `ReleaseArchivesService.verify` | 4 | `ReleaseArchivesService.download`, `ReleaseArchivesService.resolveTemplate`, `ExecutionService.executeAsyncOrThrow`, `ReleaseArchivesService.findPublishedChecksum` | `installation/src/modules/release-archives/release-archives.service.ts:179` |
| `SoftwarePythonService.installUv` | 4 | `LocatorService.locate`, `ExecutionService.executeOrThrow`, `SoftwarePythonService.readUvVersion`, `SoftwareBrewService.listOutdated` | `installation/src/modules/software/modules/software-python/software-python.service.ts:45` |
| `SoftwareGoToolsService.install` | 4 | `LocatorService.locate`, `LocatorService.platform`, `SoftwareBrewService.installOrCheck`, `ExecutionService.executeOrThrow` | `installation/src/modules/software/modules/software-named/modules/software-go-tools/software-go-tools.service.ts:42` |
| `SoftwareNamedService.install` | 4 | `SoftwareNamedService.validate`, `SoftwareNamedService.expand`, `SoftwareNamedService.installPostgresClient`, `SoftwareNamedService.installTool` | `installation/src/modules/software/modules/software-named/software-named.service.ts:129` |
| `SoftwareDockerService.startDaemon` | 4 | `ExecutionService.executeOrThrow`, `SoftwareDockerService.isRunning`, `SupervisorService.wait`, `SoftwareDockerService.readVersion` | `installation/src/modules/software/modules/software-mac/modules/software-docker/software-docker.service.ts:48` |
| `SoftwareGpgService.installGpgSigning` | 4 | `SoftwareGpgService.installGpg`, `SoftwareGpgService.configureAgent`, `SoftwareGpgService.findSigningKeyId`, `SoftwareGpgService.configureSigning` | `installation/src/modules/software/modules/software-mac/modules/software-gpg/software-gpg.service.ts:130` |
| `SoftwareService.installSoftware` | 4 | `LocatorService.platform`, `SoftwareMacService.installWithHomebrew`, `SoftwareLinuxService.installLinuxTools`, `SshSigningService.configureSshSigning` | `installation/src/modules/software/software.service.ts:41` |
| `SetupService.setUpLinux` | 4 | `EnvironmentFilesService.createEnvironmentFiles`, `SetupService.time(…)`, `SupervisorService.time`, `SetupService.time(…)` | `installation/src/modules/setup/setup.service.ts:74` |
| `SetupService.setUp` | 4 | `LocatorService.platform`, `SetupService.setUpMac`, `SetupService.time(…)`, `SupervisorService.time` | `installation/src/modules/setup/setup.service.ts:105` |
| `InstalledSkillsService.findCleanSkillFolders` | 3 | `InstalledSkillsService.filter(…)`, `InstalledSkillsService.map(…)`, `InstalledSkillsService.readLockedSkillNames` | `installation/src/modules/dependencies/modules/installed-skills/installed-skills.service.ts:48` |
| `InstalledSkillsCommand.check` | 3 | `InstalledSkillsService.findMissingSkills`, `InstalledSkillsCommand.print`, `InstalledSkillsCommand.isCloudAgent` | `installation/src/modules/dependencies/modules/installed-skills/installed-skills.command.ts:67` |
| `UpdateReuiSkillService.fetchBundle` | 3 | `UpdateReuiSkillService.map(…)`, `UpdateReuiSkillService.find(…)`, `UpdateReuiSkillService.some(…)` | `installation/src/modules/dependencies/modules/installed-skills/modules/update-reui-skill/update-reui-skill.service.ts:48` |
| `UpgradePnpmService.upgrade` | 3 | `ExecutionService.execute`, `ExecutionService.stderrOf`, `PackageManifestService.replace` | `installation/src/modules/dependencies/modules/upgrade-dependencies/modules/upgrade-pnpm/upgrade-pnpm.service.ts:36` |
| `EnvironmentFilesService.createEnvironmentFiles` | 3 | `EnvironmentFilesService.findTargets`, `EnvironmentFilesService.createEnvironmentFile`, `EnvironmentFilesService.addWorkspaceVariable` | `installation/src/modules/setup/modules/environment-files/environment-files.service.ts:105` |
| `LocalServicesLockService.hold` | 3 | `LocalServicesLockService.take`, `SupervisorService.wait`, `LocalServicesLockService.reportHolder` | `installation/src/modules/setup/modules/local-services/modules/local-services-lock/local-services-lock.service.ts:169` |
| `PostgresImageService.ensureImage` | 3 | `PostgresImageService.exists`, `PostgresImageService.build`, `PostgresImageService.pull` | `installation/src/modules/setup/modules/local-services/modules/postgres-image/postgres-image.service.ts:181` |
| `LocalServicesService.ensureDaemon` | 3 | `LocalServicesService.isDaemonRunning`, `LocatorService.locate`, `LocalServicesService.startDaemon` | `installation/src/modules/setup/modules/local-services/local-services.service.ts:56` |
| `LocalServicesService.startDaemon` | 3 | `SupervisorService.detach`, `LocalServicesService.isDaemonRunning`, `SupervisorService.wait` | `installation/src/modules/setup/modules/local-services/local-services.service.ts:125` |
| `LocalServicesService.startLocalServices` | 3 | `LocalServicesService.hold(…)`, `LocalServicesLockService.hold`, `ExecutionService.describeError` | `installation/src/modules/setup/modules/local-services/local-services.service.ts:150` |
| `SharedNxCacheRemoteService.store` | 3 | `SharedNxCacheRemoteService.target`, `SharedNxCacheRemoteService.writable`, `SharedNxCacheRemoteService.send` | `installation/src/modules/setup/modules/shared-nx-cache/modules/shared-nx-cache-server/modules/shared-nx-cache-remote/shared-nx-cache-remote.service.ts:127` |
| `SharedNxCacheStorageService.exists` | 3 | `SharedNxCacheStorageService.catch(…)`, `SharedNxCacheStorageService.then(…)`, `SharedNxCacheStorageService.entryPath` | `installation/src/modules/setup/modules/shared-nx-cache/modules/shared-nx-cache-server/modules/shared-nx-cache-storage/shared-nx-cache-storage.service.ts:169` |
| `SharedNxCacheServerService.start` | 3 | `SharedNxCacheServerService.createServer(…)`, `SharedNxCacheServerService.anonymous`, `SharedNxCacheServerService.evict` | `installation/src/modules/setup/modules/shared-nx-cache/modules/shared-nx-cache-server/shared-nx-cache-server.service.ts:216` |
| `ShellConfigurationService.appendCompletions` | 3 | `ShellConfigurationService.readStartupFile`, `ShellConfigurationService.map(…)`, `ShellConfigurationService.filter(…)` | `installation/src/modules/shell-configuration/shell-configuration.service.ts:57` |
| `ReleaseArchivesService.prepare` | 3 | `ReleaseArchivesService.resolveArchitecture`, `ExecutionService.executeAsyncOrThrow`, `ReleaseArchivesService.resolveTemplate` | `installation/src/modules/release-archives/release-archives.service.ts:112` |
| `SoftwareDatabaseService.installPostgresWithApt` | 3 | `SoftwareDatabaseService.addAptRepository`, `SoftwareDatabaseService.asRoot`, `SoftwareDatabaseService.linkPostgresTools` | `installation/src/modules/software/modules/software-database/software-database.service.ts:124` |
| `SoftwareDatabaseService.installPostgres` | 3 | `SoftwareDatabaseService.hasCurrentPostgres`, `SoftwareDatabaseService.installPostgresClient`, `SoftwareDatabaseService.readVersion` | `installation/src/modules/software/modules/software-database/software-database.service.ts:186` |
| `SoftwareDatabaseService.installSquawk` | 3 | `LocatorService.locate`, `ExecutionService.executeAsyncOrThrow`, `SoftwareDatabaseService.readVersion` | `installation/src/modules/software/modules/software-database/software-database.service.ts:208` |
| `SoftwareBrewService.installOrCheck` | 3 | `LocatorService.locate`, `ExecutionService.executeOrThrow`, `SoftwareBrewService.listOutdated` | `installation/src/modules/software/modules/software-brew/software-brew.service.ts:33` |
| `SoftwarePythonService.installPythonThroughUv` | 3 | `SoftwarePythonService.hasSupportedPython`, `ExecutionService.execute`, `ExecutionService.executeAsyncOrThrow` | `installation/src/modules/software/modules/software-python/software-python.service.ts:86` |
| `SoftwareGpgService.installGpg` | 3 | `LocatorService.locate`, `ExecutionService.executeOrThrow`, `ExecutionService.execute` | `installation/src/modules/software/modules/software-mac/modules/software-gpg/software-gpg.service.ts:106` |
| `SoftwareOllamaService.start` | 3 | `ExecutionService.execute`, `ExecutionService.executeOrThrow`, `SupervisorService.detach` | `installation/src/modules/software/modules/software-mac/modules/software-ollama/software-ollama.service.ts:48` |
| `VscodeSettingsCommand.synchronize` | 3 | `VscodeSettingsCommand.readMachineSettings`, `VscodeSettingsCommand.findDrift`, `VscodeSettingsCommand.write` | `installation/src/modules/shell-configuration/modules/vscode-settings/vscode-settings.command.ts:109` |
| `DependenciesService.installDependencies` | 2 | `ExecutionService.executeOrThrow`, `DependenciesService.resetNxCache` | `installation/src/modules/dependencies/dependencies.service.ts:53` |
| `InstalledSkillsService.revertTrackedChanges` | 2 | `InstalledSkillsService.hasChanges`, `InstalledSkillsService.git` | `installation/src/modules/dependencies/modules/installed-skills/installed-skills.service.ts:85` |
| `InstalledSkillsService.findMissingSkills` | 2 | `InstalledSkillsService.filter(…)`, `InstalledSkillsService.readLockedSkillNames` | `installation/src/modules/dependencies/modules/installed-skills/installed-skills.service.ts:159` |
| `InstalledSkillsCommand.synchronize` | 2 | `InstalledSkillsCommand.write`, `InstalledSkillsCommand.check` | `installation/src/modules/dependencies/modules/installed-skills/installed-skills.command.ts:184` |
| `UpdateReuiSkillService.hashFiles` | 2 | `UpdateReuiSkillService.toSorted(…)`, `UpdateReuiSkillService.from(…)` | `installation/src/modules/dependencies/modules/installed-skills/modules/update-reui-skill/update-reui-skill.service.ts:88` |
| `UpdateReuiSkillService.readInstalledFiles` | 2 | `UpdateReuiSkillService.map(…)`, `UpdateReuiSkillService.filter(…)` | `installation/src/modules/dependencies/modules/installed-skills/modules/update-reui-skill/update-reui-skill.service.ts:113` |
| `UpgradeDependenciesReportService.skippedBullet` | 2 | `UpgradeDependenciesReportService.code`, `UpgradeDependenciesReportService.reasonOf` | `installation/src/modules/dependencies/modules/upgrade-dependencies/modules/upgrade-dependencies-report/upgrade-dependencies-report.service.ts:60` |
| `UpgradeDependenciesReportService.warningsOf` | 2 | `UpgradeDependenciesReportService.filter(…)`, `UpgradeDependenciesReportService.map(…)` | `installation/src/modules/dependencies/modules/upgrade-dependencies/modules/upgrade-dependencies-report/upgrade-dependencies-report.service.ts:142` |
| `UpgradePythonService.newest` | 2 | `ExecutionService.execute`, `ExecutionService.stderrOf` | `installation/src/modules/dependencies/modules/upgrade-dependencies/modules/upgrade-python/upgrade-python.service.ts:42` |
| `UpgradeDependenciesService.snapshot` | 2 | `UpgradeDependenciesService.git`, `ExecutionService.stderrOf` | `installation/src/modules/dependencies/modules/upgrade-dependencies/upgrade-dependencies.service.ts:89` |
| `UpgradeDependenciesService.finish` | 2 | `UpgradeDependenciesService.git`, `UpgradeDependenciesReportService.renderPullRequestBody` | `installation/src/modules/dependencies/modules/upgrade-dependencies/upgrade-dependencies.service.ts:227` |
| `SessionBranchNameService.judgeCurrentBranch` | 2 | `SessionBranchNameService.readCurrentBranch`, `SessionBranchNameService.readBranchNameRules` | `installation/src/modules/session-branch-name/session-branch-name.service.ts:54` |
| `EnvironmentFilesService.findTargets` | 2 | `ExecutionService.execute`, `EnvironmentFilesService.map(…)` | `installation/src/modules/setup/modules/environment-files/environment-files.service.ts:83` |
| `KubeconfigService.ask` | 2 | `ExecutionService.execute`, `linodeFailedMessage` | `installation/src/modules/setup/modules/kubeconfig/kubeconfig.service.ts:56` |
| `KubeconfigService.download` | 2 | `KubeconfigService.ask`, `KubeconfigService.find(…)` | `installation/src/modules/setup/modules/kubeconfig/kubeconfig.service.ts:97` |
| `LocalServicesLockService.isHeld` | 2 | `LocalServicesLockService.isAlive`, `LocalServicesLockService.startTimeOf` | `installation/src/modules/setup/modules/local-services/modules/local-services-lock/local-services-lock.service.ts:87` |
| `PostgresRolesService.isReady` | 2 | `PostgresRolesService.inContainer`, `SupervisorService.wait` | `installation/src/modules/setup/modules/local-services/modules/postgres-roles/postgres-roles.service.ts:43` |
| `SharedNxCacheRemoteService.fetch` | 2 | `SharedNxCacheRemoteService.target`, `SharedNxCacheRemoteService.send` | `installation/src/modules/setup/modules/shared-nx-cache/modules/shared-nx-cache-server/modules/shared-nx-cache-remote/shared-nx-cache-remote.service.ts:100` |
| `SharedNxCacheStorageService.touch` | 2 | `SharedNxCacheStorageService.catch(…)`, `SharedNxCacheStorageService.entryPath` | `installation/src/modules/setup/modules/shared-nx-cache/modules/shared-nx-cache-server/modules/shared-nx-cache-storage/shared-nx-cache-storage.service.ts:182` |
| `SharedNxCacheServerService.authorized` | 2 | `SharedNxCacheServerService.digest`, `SharedNxCacheServerService.expectedToken` | `installation/src/modules/setup/modules/shared-nx-cache/modules/shared-nx-cache-server/shared-nx-cache-server.service.ts:55` |
| `SharedNxCacheServerService.pull` | 2 | `SharedNxCacheRemoteService.fetch`, `SharedNxCacheStorageService.write` | `installation/src/modules/setup/modules/shared-nx-cache/modules/shared-nx-cache-server/shared-nx-cache-server.service.ts:117` |
| `SharedNxCacheServerService.validate` | 2 | `SharedNxCacheServerService.reply`, `SharedNxCacheServerService.authorized` | `installation/src/modules/setup/modules/shared-nx-cache/modules/shared-nx-cache-server/shared-nx-cache-server.service.ts:195` |
| `SharedNxCacheServerService.evict` | 2 | `SharedNxCacheServerService.catch(…)`, `SharedNxCacheStorageService.evict` | `installation/src/modules/setup/modules/shared-nx-cache/modules/shared-nx-cache-server/shared-nx-cache-server.service.ts:218` |
| `SharedNxCacheServerService.createServer(…)` | 2 | `SharedNxCacheServerService.catch(…)`, `SharedNxCacheServerService.handle` | `installation/src/modules/setup/modules/shared-nx-cache/modules/shared-nx-cache-server/shared-nx-cache-server.service.ts:223` |
| `SharedNxCacheCommand.run` | 2 | `SharedNxCacheServerService.start`, `SharedNxCacheCommand.anonymous` | `installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache.command.ts:73` |
| `ShellConfigurationService.appendTerraformCompletion` | 2 | `LocatorService.locate`, `ShellConfigurationService.appendBlock` | `installation/src/modules/shell-configuration/shell-configuration.service.ts:74` |
| `ShellConfigurationService.configureShell` | 2 | `ShellConfigurationService.configureStartupFile`, `ShellConfigurationService.printManualInstructions` | `installation/src/modules/shell-configuration/shell-configuration.service.ts:175` |
| `SshSigningService.installSshKeygen` | 2 | `LocatorService.locate`, `ExecutionService.execute` | `installation/src/modules/ssh-signing/ssh-signing.service.ts:54` |
| `SshSigningService.readSignerKey` | 2 | `ExecutionService.execute`, `SshSigningService.readSshPublicKey` | `installation/src/modules/ssh-signing/ssh-signing.service.ts:100` |
| `ReleaseArchivesService.place` | 2 | `ExecutionService.executeAsyncOrThrow`, `ReleaseArchivesService.resolveTemplate` | `installation/src/modules/release-archives/release-archives.service.ts:85` |
| `SoftwareDatabaseService.addAptRepository` | 2 | `ExecutionService.executeAsyncOrThrow`, `SoftwareDatabaseService.asRoot` | `installation/src/modules/software/modules/software-database/software-database.service.ts:50` |
| `SoftwareDatabaseService.asRoot` | 2 | `ExecutionService.executeAsyncOrThrow`, `SoftwareDatabaseService.isRoot` | `installation/src/modules/software/modules/software-database/software-database.service.ts:83` |
| `SoftwareDatabaseService.hasCurrentPostgres` | 2 | `LocatorService.locate`, `ExecutionService.execute` | `installation/src/modules/software/modules/software-database/software-database.service.ts:90` |
| `SoftwareDatabaseService.installDatabaseTools` | 2 | `SoftwareDatabaseService.installSquawk`, `SoftwareDatabaseService.installPostgres` | `installation/src/modules/software/modules/software-database/software-database.service.ts:180` |
| `SoftwarePythonService.hasSupportedPython` | 2 | `LocatorService.locate`, `ExecutionService.execute` | `installation/src/modules/software/modules/software-python/software-python.service.ts:36` |
| `SoftwarePythonService.installPython` | 2 | `SoftwarePythonService.installUv`, `SoftwarePythonService.installPythonThroughUv` | `installation/src/modules/software/modules/software-python/software-python.service.ts:77` |
| `SoftwareLinuxService.attempt` | 2 | `SoftwareLinuxService.time(…)`, `SupervisorService.time` | `installation/src/modules/software/modules/software-linux/software-linux.service.ts:42` |
| `SoftwareLinuxService.installRelease` | 2 | `SoftwareLinuxService.attempt(…)`, `SoftwareLinuxService.attempt` | `installation/src/modules/software/modules/software-linux/software-linux.service.ts:58` |
| `SoftwareHelmPluginsService.fetch` | 2 | `ExecutionService.executeOrThrow`, `SoftwareHelmPluginsService.dropInstallHook` | `installation/src/modules/software/modules/software-named/modules/software-helm-plugins/software-helm-plugins.service.ts:46` |
| `SoftwareHelmPluginsService.isInstalled` | 2 | `SoftwareHelmPluginsService.some(…)`, `ExecutionService.execute` | `installation/src/modules/software/modules/software-named/modules/software-helm-plugins/software-helm-plugins.service.ts:84` |
| `SoftwareNamedService.installPostgresClient` | 2 | `SoftwareDatabaseService.installPostgres`, `ExecutionService.execute` | `installation/src/modules/software/modules/software-named/software-named.service.ts:71` |
| `SoftwareGpgService.configureSigning` | 2 | `GitService.getConfig`, `GitService.setGlobalConfig` | `installation/src/modules/software/modules/software-mac/modules/software-gpg/software-gpg.service.ts:72` |
| `SoftwareGpgService.findSigningKeyId` | 2 | `ExecutionService.execute`, `SoftwareGpgService.find(…)` | `installation/src/modules/software/modules/software-mac/modules/software-gpg/software-gpg.service.ts:89` |
| `SoftwareInfraService.installInfrastructureTools` | 2 | `SoftwareBrewService.installOrCheck`, `SoftwareInfraService.buildVersionLines` | `installation/src/modules/software/modules/software-mac/modules/software-infra/software-infra.service.ts:107` |
| `SoftwareOllamaService.waitUntilReady` | 2 | `SoftwareOllamaService.isRunning`, `SupervisorService.wait` | `installation/src/modules/software/modules/software-mac/modules/software-ollama/software-ollama.service.ts:63` |
| `SoftwareCommand.run` | 2 | `SoftwareNamedService.install`, `SoftwareService.installSoftware` | `installation/src/modules/software/software.command.ts:43` |
| `DependenciesService.resetNxCache` | 1 | `ExecutionService.executeOrThrow` | `installation/src/modules/dependencies/dependencies.service.ts:36` |
| `DependenciesCommand.run` | 1 | `DependenciesService.installDependencies` | `installation/src/modules/dependencies/dependencies.command.ts:39` |
| `InstalledSkillsProcessService.run` | 1 | `ExecutionService.execute` | `installation/src/modules/dependencies/modules/installed-skills/modules/installed-skills-process/installed-skills-process.service.ts:35` |
| `InstalledSkillsService.filter(…)` | 1 | `InstalledSkillsService.hasChanges` | `installation/src/modules/dependencies/modules/installed-skills/installed-skills.service.ts:52` |
| `InstalledSkillsService.git` | 1 | `InstalledSkillsProcessService.run` | `installation/src/modules/dependencies/modules/installed-skills/installed-skills.service.ts:59` |
| `InstalledSkillsService.hasChanges` | 1 | `InstalledSkillsService.git` | `installation/src/modules/dependencies/modules/installed-skills/installed-skills.service.ts:64` |
| `InstalledSkillsService.runRestore` | 1 | `InstalledSkillsProcessService.run` | `installation/src/modules/dependencies/modules/installed-skills/installed-skills.service.ts:110` |
| `InstalledSkillsService.verifyRestoration` | 1 | `InstalledSkillsService.findMissingSkills` | `installation/src/modules/dependencies/modules/installed-skills/installed-skills.service.ts:127` |
| `InstalledSkillsCommand.run` | 1 | `InstalledSkillsCommand.synchronize` | `installation/src/modules/dependencies/modules/installed-skills/installed-skills.command.ts:166` |
| `UpdateReuiSkillService.update` | 1 | `UpdateReuiSkillService.refresh` | `installation/src/modules/dependencies/modules/installed-skills/modules/update-reui-skill/update-reui-skill.service.ts:180` |
| `UpdateReuiSkillCommand.run` | 1 | `UpdateReuiSkillService.update` | `installation/src/modules/dependencies/modules/installed-skills/modules/update-reui-skill/update-reui-skill.command.ts:40` |
| `UpgradeDependenciesReportService.map(…)` | 1 | `UpgradeDependenciesReportService.skippedBullet` | `installation/src/modules/dependencies/modules/upgrade-dependencies/modules/upgrade-dependencies-report/upgrade-dependencies-report.service.ts:91` |
| `UpgradeDependenciesReportService.map(…)` | 1 | `UpgradeDependenciesReportService.detailBullet` | `installation/src/modules/dependencies/modules/upgrade-dependencies/modules/upgrade-dependencies-report/upgrade-dependencies-report.service.ts:94` |
| `UpgradeDependenciesReportService.map(…)` | 1 | `UpgradeDependenciesReportService.quoteSkipped` | `installation/src/modules/dependencies/modules/upgrade-dependencies/modules/upgrade-dependencies-report/upgrade-dependencies-report.service.ts:121` |
| `UpgradeDependenciesReportService.flatMap(…)` | 1 | `UpgradeDependenciesReportService.map(…)` | `installation/src/modules/dependencies/modules/upgrade-dependencies/modules/upgrade-dependencies-report/upgrade-dependencies-report.service.ts:130` |
| `UpgradeDependenciesReportService.map(…)` | 1 | `UpgradeDependenciesReportService.code` | `installation/src/modules/dependencies/modules/upgrade-dependencies/modules/upgrade-dependencies-report/upgrade-dependencies-report.service.ts:132` |
| `PackageManifestService.replace` | 1 | `PackageManifestService.current` | `installation/src/modules/dependencies/modules/upgrade-dependencies/modules/package-manifest/package-manifest.service.ts:44` |
| `UpgradeNodeService.fetchReleases` | 1 | `UpgradeNodeService.map(…)` | `installation/src/modules/dependencies/modules/upgrade-dependencies/modules/upgrade-node/upgrade-node.service.ts:37` |
| `UpgradePythonService.withRequiredVersion` | 1 | `UpgradePythonService.nextVersion` | `installation/src/modules/dependencies/modules/upgrade-dependencies/modules/upgrade-python/upgrade-python.service.ts:123` |
| `UpgradeDependenciesService.upgrade` | 1 | `UpdateReuiSkillService.update` | `installation/src/modules/dependencies/modules/upgrade-dependencies/upgrade-dependencies.service.ts:65` |
| `UpgradeDependenciesService.git` | 1 | `ExecutionService.execute` | `installation/src/modules/dependencies/modules/upgrade-dependencies/upgrade-dependencies.service.ts:84` |
| `UpgradeDependenciesService.tail` | 1 | `ExecutionService.stderrOf` | `installation/src/modules/dependencies/modules/upgrade-dependencies/upgrade-dependencies.service.ts:103` |
| `UpgradeDependenciesCommand.conclude` | 1 | `skippedAnnotation` | `installation/src/modules/dependencies/modules/upgrade-dependencies/upgrade-dependencies.command.ts:51` |
| `SessionBranchNameService.readCurrentBranch` | 1 | `ExecutionService.execute` | `installation/src/modules/session-branch-name/session-branch-name.service.ts:42` |
| `SessionBranchNameCommand.run` | 1 | `SessionBranchNameService.judgeCurrentBranch` | `installation/src/modules/session-branch-name/session-branch-name.command.ts:46` |
| `SessionWorktreeNameService.findLinkedWorktree` | 1 | `SessionWorktreeNameService.readGit` | `installation/src/modules/session-worktree-name/session-worktree-name.service.ts:42` |
| `SessionWorktreeNameService.isIgnored` | 1 | `ExecutionService.execute` | `installation/src/modules/session-worktree-name/session-worktree-name.service.ts:67` |
| `SessionWorktreeNameService.readGit` | 1 | `ExecutionService.execute` | `installation/src/modules/session-worktree-name/session-worktree-name.service.ts:81` |
| `SessionWorktreeNameCommand.run` | 1 | `SessionWorktreeNameService.findViolations` | `installation/src/modules/session-worktree-name/session-worktree-name.command.ts:45` |
| `EnvironmentFilesCommand.run` | 1 | `EnvironmentFilesService.createEnvironmentFiles` | `installation/src/modules/setup/modules/environment-files/environment-files.command.ts:39` |
| `KubeconfigCommand.run` | 1 | `KubeconfigService.writeKubeconfig` | `installation/src/modules/setup/modules/kubeconfig/kubeconfig.command.ts:40` |
| `LocalServicesLockService.claim` | 1 | `LocalServicesLockService.startTimeOf` | `installation/src/modules/setup/modules/local-services/modules/local-services-lock/local-services-lock.service.ts:41` |
| `LocalServicesLockService.claimsIn` | 1 | `LocalServicesLockService.filter(…)` | `installation/src/modules/setup/modules/local-services/modules/local-services-lock/local-services-lock.service.ts:61` |
| `LocalServicesLockService.reportHolder` | 1 | `LocalServicesLockService.claimsIn` | `installation/src/modules/setup/modules/local-services/modules/local-services-lock/local-services-lock.service.ts:112` |
| `LocalServicesLockService.startTimeOf` | 1 | `ExecutionService.execute` | `installation/src/modules/setup/modules/local-services/modules/local-services-lock/local-services-lock.service.ts:122` |
| `PostgresImageService.build` | 1 | `ExecutionService.execute` | `installation/src/modules/setup/modules/local-services/modules/postgres-image/postgres-image.service.ts:49` |
| `PostgresImageService.configureDocker` | 1 | `PostgresImageService.readConfig` | `installation/src/modules/setup/modules/local-services/modules/postgres-image/postgres-image.service.ts:85` |
| `PostgresImageService.exists` | 1 | `ExecutionService.execute` | `installation/src/modules/setup/modules/local-services/modules/postgres-image/postgres-image.service.ts:105` |
| `PostgresImageService.clearLogin` | 1 | `PostgresImageService.loginFolder` | `installation/src/modules/setup/modules/local-services/modules/postgres-image/postgres-image.service.ts:172` |
| `PostgresRolesService.inContainer` | 1 | `ExecutionService.execute` | `installation/src/modules/setup/modules/local-services/modules/postgres-roles/postgres-roles.service.ts:35` |
| `LocalServicesService.isDaemonRunning` | 1 | `ExecutionService.execute` | `installation/src/modules/setup/modules/local-services/local-services.service.ts:88` |
| `LocalServicesService.hold(…)` | 1 | `LocalServicesService.start` | `installation/src/modules/setup/modules/local-services/local-services.service.ts:154` |
| `LocalServicesCommand.run` | 1 | `LocalServicesService.startLocalServices` | `installation/src/modules/setup/modules/local-services/local-services.command.ts:40` |
| `RemoteCacheCommand.run` | 1 | `RemoteCacheService.setUpRemoteCache` | `installation/src/modules/setup/modules/remote-cache/remote-cache.command.ts:40` |
| `SharedNxCacheRemoteService.enabled` | 1 | `SharedNxCacheRemoteService.target` | `installation/src/modules/setup/modules/shared-nx-cache/modules/shared-nx-cache-server/modules/shared-nx-cache-remote/shared-nx-cache-remote.service.ts:95` |
| `SharedNxCacheRemoteService.writable` | 1 | `SharedNxCacheRemoteService.enabled` | `installation/src/modules/setup/modules/shared-nx-cache/modules/shared-nx-cache-server/modules/shared-nx-cache-remote/shared-nx-cache-remote.service.ts:160` |
| `SharedNxCacheStorageService.discard` | 1 | `SharedNxCacheStorageService.anonymous` | `installation/src/modules/setup/modules/shared-nx-cache/modules/shared-nx-cache-server/modules/shared-nx-cache-storage/shared-nx-cache-storage.service.ts:45` |
| `SharedNxCacheStorageService.measure` | 1 | `SharedNxCacheStorageService.catch(…)` | `installation/src/modules/setup/modules/shared-nx-cache/modules/shared-nx-cache-server/modules/shared-nx-cache-storage/shared-nx-cache-storage.service.ts:75` |
| `SharedNxCacheStorageService.read` | 1 | `SharedNxCacheStorageService.entryPath` | `installation/src/modules/setup/modules/shared-nx-cache/modules/shared-nx-cache-server/modules/shared-nx-cache-storage/shared-nx-cache-storage.service.ts:177` |
| `SharedNxCacheServerService.catch(…)` | 1 | `SharedNxCacheServerService.reply` | `installation/src/modules/setup/modules/shared-nx-cache/modules/shared-nx-cache-server/shared-nx-cache-server.service.ts:224` |
| `SharedNxCacheServerService.close` | 1 | `SharedNxCacheServerService.anonymous` | `installation/src/modules/setup/modules/shared-nx-cache/modules/shared-nx-cache-server/shared-nx-cache-server.service.ts:243` |
| `SharedNxCacheServerService.anonymous` | 1 | `SharedNxCacheServerService.close(…)` | `installation/src/modules/setup/modules/shared-nx-cache/modules/shared-nx-cache-server/shared-nx-cache-server.service.ts:245` |
| `ShellConfigurationService.appendBlock` | 1 | `ShellConfigurationService.readStartupFile` | `installation/src/modules/shell-configuration/shell-configuration.service.ts:48` |
| `ShellConfigurationService.filter(…)` | 1 | `LocatorService.locate` | `installation/src/modules/shell-configuration/shell-configuration.service.ts:64` |
| `ShellConfigurationService.findNvmPrefix` | 1 | `ExecutionService.executeOrThrow` | `installation/src/modules/shell-configuration/shell-configuration.service.ts:118` |
| `ShellConfigurationService.printManualInstructions` | 1 | `ShellConfigurationService.findNvmPrefix` | `installation/src/modules/shell-configuration/shell-configuration.service.ts:125` |
| `ShellConfigurationService.removeProcessesBlock` | 1 | `ShellConfigurationService.readStartupFile` | `installation/src/modules/shell-configuration/shell-configuration.service.ts:147` |
| `ShellConfigurationService.upgradeNodeOptionsBlock` | 1 | `ShellConfigurationService.readStartupFile` | `installation/src/modules/shell-configuration/shell-configuration.service.ts:160` |
| `ShellConfigurationCommand.run` | 1 | `ShellConfigurationService.configureShell` | `installation/src/modules/shell-configuration/shell-configuration.command.ts:40` |
| `SshSigningService.readGitSetting` | 1 | `GitService.getConfig` | `installation/src/modules/ssh-signing/ssh-signing.service.ts:95` |
| `SshSigningService.writeAllowedSigners` | 1 | `SshSigningService.formatAllowedSigner` | `installation/src/modules/ssh-signing/ssh-signing.service.ts:142` |
| `SshSigningService.readSshPublicKey` | 1 | `SshSigningService.readString` | `installation/src/modules/ssh-signing/ssh-signing.service.ts:202` |
| `ReleaseArchivesService.download` | 1 | `ExecutionService.executeAsyncOrThrow` | `installation/src/modules/release-archives/release-archives.service.ts:43` |
| `ReleaseArchivesService.readVersion` | 1 | `ExecutionService.executeAsync` | `installation/src/modules/release-archives/release-archives.service.ts:124` |
| `ReleaseArchivesService.resolveArchitecture` | 1 | `LocatorService.platform` | `installation/src/modules/release-archives/release-archives.service.ts:137` |
| `ReleaseArchivesService.unpack` | 1 | `ExecutionService.executeAsyncOrThrow` | `installation/src/modules/release-archives/release-archives.service.ts:161` |
| `ReleaseArchivesService.warnIfNotFirst` | 1 | `LocatorService.locate` | `installation/src/modules/release-archives/release-archives.service.ts:211` |
| `SoftwareDatabaseService.linkPostgresTools` | 1 | `ExecutionService.executeAsyncOrThrow` | `installation/src/modules/software/modules/software-database/software-database.service.ts:153` |
| `SoftwareDatabaseService.readVersion` | 1 | `ExecutionService.execute` | `installation/src/modules/software/modules/software-database/software-database.service.ts:169` |
| `SoftwareBrewService.listOutdated` | 1 | `ExecutionService.execute` | `installation/src/modules/software/modules/software-brew/software-brew.service.ts:56` |
| `SoftwarePythonService.readUvVersion` | 1 | `ExecutionService.execute` | `installation/src/modules/software/modules/software-python/software-python.service.ts:70` |
| `SoftwareLinuxService.attempt(…)` | 1 | `ReleaseArchivesService.install` | `installation/src/modules/software/modules/software-linux/software-linux.service.ts:59` |
| `SoftwareLinuxService.attempt(…)` | 1 | `SoftwarePythonService.installPythonThroughUv` | `installation/src/modules/software/modules/software-linux/software-linux.service.ts:72` |
| `SoftwareLinuxService.attempt(…)` | 1 | `ExecutionService.executeAsyncOrThrow` | `installation/src/modules/software/modules/software-linux/software-linux.service.ts:76` |
| `SoftwareLinuxService.attempt(…)` | 1 | `ExecutionService.executeAsyncOrThrow` | `installation/src/modules/software/modules/software-linux/software-linux.service.ts:84` |
| `SoftwareLinuxService.map(…)` | 1 | `SoftwareLinuxService.installRelease` | `installation/src/modules/software/modules/software-linux/software-linux.service.ts:104` |
| `SoftwareLinuxService.attempt(…)` | 1 | `SoftwareDatabaseService.installSquawk` | `installation/src/modules/software/modules/software-linux/software-linux.service.ts:107` |
| `SoftwareLinuxService.attempt(…)` | 1 | `SoftwareDatabaseService.installPostgres` | `installation/src/modules/software/modules/software-linux/software-linux.service.ts:110` |
| `SoftwareHelmPluginsService.dropInstallHook` | 1 | `SoftwareHelmPluginsService.findIndex(…)` | `installation/src/modules/software/modules/software-named/modules/software-helm-plugins/software-helm-plugins.service.ts:36` |
| `SoftwareNamedService.expand` | 1 | `SoftwareNamedService.flatMap(…)` | `installation/src/modules/software/modules/software-named/software-named.service.ts:64` |
| `SoftwareDockerService.isRunning` | 1 | `ExecutionService.execute` | `installation/src/modules/software/modules/software-mac/modules/software-docker/software-docker.service.ts:38` |
| `SoftwareDockerService.readVersion` | 1 | `ExecutionService.execute` | `installation/src/modules/software/modules/software-mac/modules/software-docker/software-docker.service.ts:43` |
| `SoftwareGpgService.configureAgent` | 1 | `ExecutionService.executeOrThrow` | `installation/src/modules/software/modules/software-mac/modules/software-gpg/software-gpg.service.ts:43` |
| `SoftwareInfraService.read` | 1 | `ExecutionService.execute` | `installation/src/modules/software/modules/software-mac/modules/software-infra/software-infra.service.ts:50` |
| `SoftwareInfraService.readKubectlVersion` | 1 | `SoftwareInfraService.read` | `installation/src/modules/software/modules/software-mac/modules/software-infra/software-infra.service.ts:57` |
| `SoftwareInfraService.readMerged` | 1 | `ExecutionService.execute` | `installation/src/modules/software/modules/software-mac/modules/software-infra/software-infra.service.ts:65` |
| `SoftwareInfraService.readTerraformVersion` | 1 | `SoftwareInfraService.read` | `installation/src/modules/software/modules/software-mac/modules/software-infra/software-infra.service.ts:74` |
| `SoftwareInfraService.readTrivyVersion` | 1 | `SoftwareInfraService.readMerged` | `installation/src/modules/software/modules/software-mac/modules/software-infra/software-infra.service.ts:96` |
| `SoftwareOllamaService.isRunning` | 1 | `ExecutionService.execute` | `installation/src/modules/software/modules/software-mac/modules/software-ollama/software-ollama.service.ts:40` |
| `SetupService.printCompletion` | 1 | `SetupService.find(…)` | `installation/src/modules/setup/setup.service.ts:50` |
| `SetupService.time(…)` | 1 | `SoftwareService.installSoftware` | `installation/src/modules/setup/setup.service.ts:76` |
| `SetupService.time(…)` | 1 | `LocalServicesService.startLocalServices` | `installation/src/modules/setup/setup.service.ts:79` |
| `SetupService.time(…)` | 1 | `SetupService.setUpLinux` | `installation/src/modules/setup/setup.service.ts:111` |
| `SetupCommand.run` | 1 | `SetupService.setUp` | `installation/src/modules/setup/setup.command.ts:40` |
| `VscodeSettingsCommand.run` | 1 | `VscodeSettingsCommand.synchronize` | `installation/src/modules/shell-configuration/modules/vscode-settings/vscode-settings.command.ts:87` |
| `main` | 1 | `createCommandFactoryOptions` | `installation/src/installation.main.ts:12` |

</details>
<!-- callidescope:end -->
