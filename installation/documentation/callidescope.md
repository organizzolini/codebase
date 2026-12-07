<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `installation`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 358 |
| Files | 122 |
| Calls traced | 513 |
| Call stacks | 19 |
| Deepest stack | 14 |
| Stacks through recursion | 0 |
| Unfollowable calls | 19 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | none |

### Call stacks (depth)

**1. `SetupCommand.run`** — depth ≥ 14 · decorated-method

```text
🚀 SetupCommand.run(): Promise<void> [installation/src/modules/setup/setup.command.ts:40]
   ↳ Sets up the machine.
  └─> SetupService.setUp(): Promise<void> [installation/src/modules/setup/setup.service.ts:100]
     ↳ Runs the steps for this operating system, stopping at the first that fails.
    └─> SetupService.setUpMac(): Promise<void> [installation/src/modules/setup/setup.service.ts:82]
       ↳ Sets up a developer's Mac.
      └─> SoftwareService.installSoftware(): Promise<void> [installation/src/modules/software/software.service.ts:64]
         ↳ Installs what this operating system gets, then makes SSH signatures verifiable.
        └─> SoftwareService.installWithHomebrew(): Promise<void> [installation/src/modules/software/software.service.ts:51]
           ↳ Installs what a Mac with Homebrew gets, in order.
          └─> SoftwareNamedService.install(names: readonly string[]): void [installation/src/modules/software/modules/tooling/software-named.service.ts:129]
             ↳ Installs the named software, a project group standing for its tools, in the order named, and puts it on `PATH` for…
            └─> SoftwareNamedService.installPostgresClient(): void [installation/src/modules/software/modules/tooling/software-named.service.ts:71]
               ↳ Installs PostgreSQL 18's client and checks that it is the one found first.
              └─> SoftwareDatabaseService.installPostgres(): void [installation/src/modules/software/modules/tooling/software-database.service.ts:188]
                 ↳ Installs PostgreSQL 18 unless its tools are already present.
                └─> SoftwareDatabaseService.installPostgresClient(): void [installation/src/modules/software/modules/tooling/software-database.service.ts:100]
                   ↳ Installs PostgreSQL 18 on this machine, however its package manager does.
                  └─> SoftwareDatabaseService.installPostgresWithApt(): void [installation/src/modules/software/modules/tooling/software-database.service.ts:126]
                     ↳ Installs PostgreSQL 18 from the PostgreSQL apt repository, as root or through `sudo`.
                    └─> SoftwareDatabaseService.addAptRepository(codename: string): void [installation/src/modules/software/modules/tooling/software-database.service.ts:49]
                       ↳ Adds the PostgreSQL apt source and its signing key.
                      └─> SoftwareDatabaseService.asRoot(command: string, args: string[]): void [installation/src/modules/software/modules/tooling/software-database.service.ts:84]
                         ↳ Runs a command as root: directly when this process is root, else through `sudo`.
                        └─> ExecutionService.executeOrThrow(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:293]
                           ↳ Runs a command and throws unless it exits 0, as `set -e` would.
                          └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:134]
                             ↳ Runs a command to completion, returning its output and exit code.
```

**2. `SoftwareCommand.run`** — depth ≥ 12 · decorated-method

```text
🚀 SoftwareCommand.run(names?: readonly string[]): Promise<void> [installation/src/modules/software/software.command.ts:43]
   ↳ Installs the named software, or all of it when none is named.
  └─> SoftwareService.installSoftware(): Promise<void> [installation/src/modules/software/software.service.ts:64]
     ↳ Installs what this operating system gets, then makes SSH signatures verifiable.
    └─> SoftwareService.installWithHomebrew(): Promise<void> [installation/src/modules/software/software.service.ts:51]
       ↳ Installs what a Mac with Homebrew gets, in order.
      └─> SoftwareNamedService.install(names: readonly string[]): void [installation/src/modules/software/modules/tooling/software-named.service.ts:129]
         ↳ Installs the named software, a project group standing for its tools, in the order named, and puts it on `PATH` for…
        └─> SoftwareNamedService.installPostgresClient(): void [installation/src/modules/software/modules/tooling/software-named.service.ts:71]
           ↳ Installs PostgreSQL 18's client and checks that it is the one found first.
          └─> SoftwareDatabaseService.installPostgres(): void [installation/src/modules/software/modules/tooling/software-database.service.ts:188]
             ↳ Installs PostgreSQL 18 unless its tools are already present.
            └─> SoftwareDatabaseService.installPostgresClient(): void [installation/src/modules/software/modules/tooling/software-database.service.ts:100]
               ↳ Installs PostgreSQL 18 on this machine, however its package manager does.
              └─> SoftwareDatabaseService.installPostgresWithApt(): void [installation/src/modules/software/modules/tooling/software-database.service.ts:126]
                 ↳ Installs PostgreSQL 18 from the PostgreSQL apt repository, as root or through `sudo`.
                └─> SoftwareDatabaseService.addAptRepository(codename: string): void [installation/src/modules/software/modules/tooling/software-database.service.ts:49]
                   ↳ Adds the PostgreSQL apt source and its signing key.
                  └─> SoftwareDatabaseService.asRoot(command: string, args: string[]): void [installation/src/modules/software/modules/tooling/software-database.service.ts:84]
                     ↳ Runs a command as root: directly when this process is root, else through `sudo`.
                    └─> ExecutionService.executeOrThrow(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:293]
                       ↳ Runs a command and throws unless it exits 0, as `set -e` would.
                      └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:134]
                         ↳ Runs a command to completion, returning its output and exit code.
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
                └─> InstalledSkillsProcessService.run(command: ProcessCommand): ProcessResult [installation/src/modules/dependencies/modules/installed-skills/installed-skills-process.service.ts:32]
                   ↳ Runs one process to completion in the current directory, returning whether it started and its exit status.
                  └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:134]
                     ↳ Runs a command to completion, returning its output and exit code.
```

<details>
<summary>16 more call stacks</summary>

**4. `SharedNxCacheCommand.run`** — depth ≥ 10 · decorated-method

```text
🚀 SharedNxCacheCommand.run(_parameters: string[], options?: Partial<ServerOptions>): Promise<void> [installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache.command.ts:73]
   ↳ Serves until SIGINT or SIGTERM, then closes the server.
  └─> SharedNxCacheServerService.start(options: ServerOptions): Promise<RunningServer> [installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache-server.service.ts:215]
     ↳ Listens on 127.0.0.1, evicts now, and evicts hourly until `close` is called.
    └─> SharedNxCacheServerService.createServer(…)(…): void [installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache-server.service.ts:222]
      └─> SharedNxCacheServerService.handle(exchange: Exchange): Promise<void> [installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache-server.service.ts:100]
         ↳ Routes one request.
        └─> SharedNxCacheServerService.put(exchange: Exchange, hash: string): Promise<void> [installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache-server.service.ts:134]
           ↳ Stores the body of a `PUT`.
          └─> SharedNxCacheServerService.settle(exchange: Exchange, hash: string, outcome: WriteOutcome): Promise<void> [installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache-server.service.ts:173]
             ↳ Copies a stored upload to a writable bucket, then answers for its outcome.
            └─> SharedNxCacheRemoteService.store(hash: string, body: Readable): Promise<void> [installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache-remote.service.ts:122]
               ↳ Uploads `body` under `hash` unless read-only or already there; failures are logged, not thrown.
              └─> SharedNxCacheRemoteService.writable(): boolean [installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache-remote.service.ts:155]
                 ↳ Whether uploads are switched on, and a bucket is there to take them.
                └─> SharedNxCacheRemoteService.enabled(): boolean [installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache-remote.service.ts:90]
                   ↳ Whether a bucket is configured.
                  └─> SharedNxCacheRemoteService.target(hash: string): undefined | { client: AwsClient; url: string; } [installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache-remote.service.ts:63]
                     ↳ A signing client and the url of the object for `hash`, or undefined without a bucket.
```

**5. `LocalServicesCommand.run`** — depth 7 · decorated-method

```text
🚀 LocalServicesCommand.run(): Promise<void> [installation/src/modules/local-services/local-services.command.ts:40]
   ↳ Starts the local services.
  └─> LocalServicesService.startLocalServices(): Promise<void> [installation/src/modules/local-services/local-services.service.ts:110]
     ↳ Starts the Docker daemon when needed, then the Postgres container.
    └─> LocalServicesService.ensureDaemon(): Promise<boolean> [installation/src/modules/local-services/local-services.service.ts:48]
       ↳ Makes sure a daemon answers, starting one when this machine can.
      └─> LocalServicesService.startDaemon(): Promise<boolean> [installation/src/modules/local-services/local-services.service.ts:85]
         ↳ Starts a daemon of its own, detached, and waits for it to answer.
        └─> SupervisorService.detach(command: Command): void [projects/common/processes/src/modules/supervisor/supervisor.service.ts:33]
           ↳ Starts a command that keeps running after this process, and returns without waiting for it.
          └─> ExecutionService.startDetached(command: Command): void [projects/common/processes/src/modules/execution/execution.service.ts:308]
             ↳ Starts a command that outlives this process, without waiting. Never throws: a command that never starts goes unreported.
            └─> ExecutionService.on(…)(): void [projects/common/processes/src/modules/execution/execution.service.ts:317]
```

**6. `UpgradeDependenciesCommand.run`** — depth 6 · decorated-method

```text
🚀 UpgradeDependenciesCommand.run(): Promise<void> [installation/src/modules/dependencies/modules/upgrade-dependencies/upgrade-dependencies.command.ts:79]
   ↳ Runs every upgrade in turn, then reports what came of them.
  └─> UpgradeDependenciesService.attempt(step: UpgradeStep): Promise<UpgradeOutcome> [installation/src/modules/dependencies/modules/upgrade-dependencies/upgrade-dependencies.service.ts:181]
     ↳ Runs one upgrade, undoing it if it fails.
    └─> UpgradeDependenciesService.work(step: UpgradeStep): Promise<UpgradeWork> [installation/src/modules/dependencies/modules/upgrade-dependencies/upgrade-dependencies.service.ts:154]
       ↳ Carries a step out: its commands in order, or its task, which throws on failure.
      └─> UpgradeNodeService.upgrade(): Promise<string> [installation/src/modules/dependencies/modules/upgrade-dependencies/modules/upgrade-node/upgrade-node.service.ts:55]
         ↳ Writes the newest release of the current major, if newer.
        └─> UpgradeNodeService.fetchReleases(): Promise<string[]> [installation/src/modules/dependencies/modules/upgrade-dependencies/modules/upgrade-node/upgrade-node.service.ts:37]
           ↳ Every release Node.js has published, as `v` and three numbers.
          └─> UpgradeNodeService.map(…)(release: { version: string; }): string [installation/src/modules/dependencies/modules/upgrade-dependencies/modules/upgrade-node/upgrade-node.service.ts:46]
```

**7. `SessionWorktreeNameCommand.run`** — depth 6 · decorated-method

```text
🚀 SessionWorktreeNameCommand.run(): Promise<void> [installation/src/modules/session-worktree-name/session-worktree-name.command.ts:45]
   ↳ Prints the worktree report and sets exit code 1 when the name breaks the convention, without forcing an early exit.
  └─> SessionWorktreeNameService.findViolations(): string[] [installation/src/modules/session-worktree-name/session-worktree-name.service.ts:91]
     ↳ Lists how the current worktree breaks the convention: a non-kebab-case name, or, inside the main checkout, not being…
    └─> SessionWorktreeNameService.findLinkedWorktree(): LinkedWorktree | undefined [installation/src/modules/session-worktree-name/session-worktree-name.service.ts:41]
       ↳ Returns the linked worktree the current directory roots, or undefined.
      └─> SessionWorktreeNameService.readGit(args: readonly string[]): string [installation/src/modules/session-worktree-name/session-worktree-name.service.ts:79]
         ↳ What `git` printed, trimmed, or an empty string when it failed.
        └─> SessionWorktreeNameGitService.run(args: readonly string[]): GitResult [installation/src/modules/session-worktree-name/session-worktree-name-git.service.ts:31]
           ↳ Runs `git` with these arguments in the current directory, returning whether it started, its status, and its output.
          └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:134]
             ↳ Runs a command to completion, returning its output and exit code.
```

**8. `ShellConfigurationCommand.run`** — depth ≥ 6 · decorated-method

```text
🚀 ShellConfigurationCommand.run(): Promise<void> [installation/src/modules/shell-configuration/shell-configuration.command.ts:40]
   ↳ Configures the shell.
  └─> ShellConfigurationService.configureShell(): void [installation/src/modules/shell-configuration/shell-configuration.service.ts:160]
     ↳ Configures the startup files of the shell this process was started from.
    └─> ShellConfigurationService.configureStartupFile(file: string): void [installation/src/modules/shell-configuration/shell-configuration.service.ts:97]
       ↳ Configures one startup file.
      └─> ShellConfigurationService.findNvmPrefix(): string [installation/src/modules/shell-configuration/shell-configuration.service.ts:116]
         ↳ Where Homebrew put nvm, which its startup script is sourced from.
        └─> ExecutionService.executeOrThrow(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:293]
           ↳ Runs a command and throws unless it exits 0, as `set -e` would.
          └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:134]
             ↳ Runs a command to completion, returning its output and exit code.
```

**9. `DependenciesCommand.run`** — depth 5 · decorated-method

```text
🚀 DependenciesCommand.run(): Promise<void> [installation/src/modules/dependencies/dependencies.command.ts:39]
   ↳ Installs the dependencies.
  └─> DependenciesService.installDependencies(): void [installation/src/modules/dependencies/dependencies.service.ts:53]
     ↳ Installs every dependency.
    └─> DependenciesService.resetNxCache(): void [installation/src/modules/dependencies/dependencies.service.ts:36]
       ↳ Resets the Nx cache unless already running inside an Nx task. `nx reset` would delete the workspace data of the process…
      └─> ExecutionService.executeOrThrow(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:293]
         ↳ Runs a command and throws unless it exits 0, as `set -e` would.
        └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:134]
           ↳ Runs a command to completion, returning its output and exit code.
```

**10. `UpdateReuiSkillCommand.run`** — depth 5 · decorated-method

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

**11. `SessionBranchNameCommand.run`** — depth 5 · decorated-method

```text
🚀 SessionBranchNameCommand.run(): Promise<void> [installation/src/modules/session-branch-name/session-branch-name.command.ts:46]
   ↳ Prints the branch report and sets exit code 1 when the branch breaks the convention, without forcing an early exit.
  └─> SessionBranchNameService.judgeCurrentBranch(): SessionBranchNameResult [installation/src/modules/session-branch-name/session-branch-name.service.ts:50]
     ↳ Whether the checked-out branch follows the convention, if there is one.
    └─> SessionBranchNameService.readCurrentBranch(): string [installation/src/modules/session-branch-name/session-branch-name.service.ts:41]
       ↳ The checked-out branch, or an empty string when there is none to ask about.
      └─> SessionBranchNameGitService.run(args: readonly string[]): GitResult [installation/src/modules/session-branch-name/session-branch-name-git.service.ts:31]
         ↳ Runs `git` with these arguments in the current directory, returning whether it started, its status, and its output.
        └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:134]
           ↳ Runs a command to completion, returning its output and exit code.
```

**12. `KubeconfigCommand.run`** — depth 5 · decorated-method

```text
🚀 KubeconfigCommand.run(): Promise<void> [installation/src/modules/setup/modules/kubeconfig/kubeconfig.command.ts:40]
   ↳ Downloads the kubeconfig.
  └─> KubeconfigService.downloadKubeconfig(): void [installation/src/modules/setup/modules/kubeconfig/kubeconfig.service.ts:99]
     ↳ Downloads the kubeconfig, unless this workspace has one or cannot get it.
    └─> KubeconfigService.download(): string | undefined [installation/src/modules/setup/modules/kubeconfig/kubeconfig.service.ts:67]
       ↳ The decoded kubeconfig of the cluster, or nothing after saying why.
      └─> KubeconfigService.ask(args: string[]): unknown [installation/src/modules/setup/modules/kubeconfig/kubeconfig.service.ts:48]
         ↳ Runs `linode-cli` and returns its parsed JSON, or says why it cannot.
        └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:134]
           ↳ Runs a command to completion, returning its output and exit code.
```

**13. `UpgradeDependenciesService.upgrade`** — depth 5 · orphan-root

```text
🚀 UpgradeDependenciesService.upgrade(): Promise<string> [installation/src/modules/dependencies/modules/upgrade-dependencies/upgrade-dependencies.service.ts:71]
  └─> UpdateReuiSkillService.update(): Promise<void> [installation/src/modules/dependencies/modules/installed-skills/modules/update-reui-skill/update-reui-skill.service.ts:180]
     ↳ Refreshes the skill, printing the retry command instead of failing.
    └─> UpdateReuiSkillService.refresh(root: string): Promise<void> [installation/src/modules/dependencies/modules/installed-skills/modules/update-reui-skill/update-reui-skill.service.ts:147]
       ↳ Fetches, compares, and writes only when the pin or the folder differs.
      └─> UpdateReuiSkillService.fetchBundle(skillDirectory: string): Promise<SkillBundle> [installation/src/modules/dependencies/modules/installed-skills/modules/update-reui-skill/update-reui-skill.service.ts:48]
         ↳ Fetches the bundle and refuses one that is empty, unsafe, or without `SKILL.md`.
        └─> UpdateReuiSkillService.map(…)(…): { content: Buffer<ArrayBuffer>; path: string; } [installation/src/modules/dependencies/modules/installed-skills/modules/update-reui-skill/update-reui-skill.service.ts:66]
```

**14. `EnvironmentFilesCommand.run`** — depth 4 · decorated-method

```text
🚀 EnvironmentFilesCommand.run(): Promise<void> [installation/src/modules/environment-files/environment-files.command.ts:39]
   ↳ Creates the environment files.
  └─> EnvironmentFilesService.createEnvironmentFiles(): void [installation/src/modules/environment-files/environment-files.service.ts:105]
     ↳ Bootstraps every project's `.env` from its `.env.default`.
    └─> EnvironmentFilesService.findTargets(): EnvironmentFileTarget[] [installation/src/modules/environment-files/environment-files.service.ts:83]
       ↳ Lists every directory Git knows holds a `.env.default`, sorted and unique.
      └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:134]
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
      └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:134]
         ↳ Runs a command to completion, returning its output and exit code.
```

**16. `run`** — depth 4 · orphan-root

```text
🚀 run(command: ProcessCommand): ProcessResult [installation/src/modules/dependencies/modules/installed-skills/installed-skills-fixtures.utilities.ts:67]
  └─> answerGit(args: readonly string[]): ProcessResult [installation/src/modules/dependencies/modules/installed-skills/installed-skills-fixtures.utilities.ts:58]
    └─> isDirty(args: readonly string[]): boolean [installation/src/modules/dependencies/modules/installed-skills/installed-skills-fixtures.utilities.ts:44]
      └─> isLockfileDirty(): boolean [installation/src/modules/dependencies/modules/installed-skills/installed-skills-fixtures.utilities.ts:40]
```

**17. `VscodeSettingsCommand.run`** — depth 3 · decorated-method

```text
🚀 VscodeSettingsCommand.run(passedParameters: string[], _options?: Record<string, unknown>): Promise<void> [installation/src/modules/shell-configuration/modules/vscode-settings/vscode-settings.command.ts:87]
   ↳ Runs the vscode-settings sync command in check or write mode.
  └─> VscodeSettingsCommand.synchronize(mode: "check" | "write"): Promise<boolean> [installation/src/modules/shell-configuration/modules/vscode-settings/vscode-settings.command.ts:109]
     ↳ Synchronizes the Machine settings and reports success without exiting.
    └─> VscodeSettingsCommand.readMachineSettings(): VscodeSettings [installation/src/modules/shell-configuration/modules/vscode-settings/vscode-settings.command.ts:66]
       ↳ Reads the Machine settings, which do not exist until something writes them.
```

**18. `SharedNxCacheServerService.close`** — depth ≥ 3 · orphan-root

```text
🚀 SharedNxCacheServerService.close(): Promise<void> [installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache-server.service.ts:242]
  └─> SharedNxCacheServerService.anonymous(resolve: (value: void | PromiseLike<void>) => void): void [installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache-server.service.ts:244]
    └─> SharedNxCacheServerService.close(…)(): void [installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache-server.service.ts:245]
```

**19. `lockSkills`** — depth 2 · orphan-root

```text
🚀 lockSkills(workspace: string, skillNames: string[]): void [installation/src/modules/dependencies/modules/installed-skills/installed-skills-fixtures.utilities.ts:88]
   ↳ Writes a lockfile declaring exactly these skills.
  └─> map(…)(name: string): [string, { source: string; }] [installation/src/modules/dependencies/modules/installed-skills/installed-skills-fixtures.utilities.ts:93]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `renderPullRequestBody` | 8 | `flatMap(…)`, `filter(…)`, `map(…)`, `map(…)`, `filter(…)`, `map(…)`, `map(…)`, `flatMap(…)` | `installation/src/modules/dependencies/modules/upgrade-dependencies/upgrade-dependencies.utilities.ts:14` |
| `SoftwareNamedService.installTool` | 8 | `LocatorService.platform`, `SoftwareBrewService.installOrCheck`, `SoftwareNamedService.filter(…)`, `ReleaseArchivesService.install`, `SoftwareNamedService.filter(…)`, `SoftwareGoToolsService.install`, `SoftwareNamedService.filter(…)`, `SoftwareHelmPluginsService.install` | `installation/src/modules/software/modules/tooling/software-named.service.ts:82` |
| `UpgradeDependenciesService.attempt` | 7 | `UpgradeDependenciesService.snapshot`, `UpgradeDependenciesService.work`, `UpgradeDependenciesService.git`, `warningsOf`, `UpgradeDependenciesService.undo`, `unrestoredMessage`, `UpgradeDependenciesService.tail` | `installation/src/modules/dependencies/modules/upgrade-dependencies/upgrade-dependencies.service.ts:181` |

<details>
<summary>187 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `ReleaseArchivesService.install` | 7 | `LocatorService.locate`, `ReleaseArchivesService.resolveArchitecture`, `ReleaseArchivesService.resolveTemplate`, `ExecutionService.executeOrThrow`, `ReleaseArchivesService.fetch`, `ReleaseArchivesService.place`, `ExecutionService.execute` | `installation/src/modules/release-archives/release-archives.service.ts:165` |
| `SoftwareLinuxService.installLinuxTools` | 7 | `SoftwareLinuxService.attempt(…)`, `SoftwareLinuxService.attempt`, `SoftwareLinuxService.attempt(…)`, `SoftwareLinuxService.attempt(…)`, `SoftwareLinuxService.attempt(…)`, `SoftwareLinuxService.attempt(…)`, `SoftwareLinuxService.attempt(…)` | `installation/src/modules/software/modules/platform/software-linux.service.ts:52` |
| `SoftwareService.installWithHomebrew` | 7 | `SoftwarePythonService.installPython`, `SoftwareOllamaService.installOllama`, `SoftwareDockerService.installDocker`, `SoftwareGpgService.installGpgSigning`, `SoftwareInfraService.installInfrastructureTools`, `SoftwareNamedService.install`, `SoftwareDatabaseService.installDatabaseTools` | `installation/src/modules/software/software.service.ts:51` |
| `SetupService.setUpMac` | 7 | `ShellConfigurationService.configureShell`, `SoftwareService.installSoftware`, `EnvironmentFilesService.createEnvironmentFiles`, `RemoteCacheService.setUpRemoteCache`, `KubeconfigService.downloadKubeconfig`, `DependenciesService.installDependencies`, `SetupService.printCompletion` | `installation/src/modules/setup/setup.service.ts:82` |
| `InstalledSkillsService.restoreSkills` | 6 | `InstalledSkillsService.git`, `InstalledSkillsService.hasChanges`, `InstalledSkillsService.findCleanSkillFolders`, `InstalledSkillsService.runRestore`, `InstalledSkillsService.revertTrackedChanges`, `InstalledSkillsService.verifyRestoration` | `installation/src/modules/dependencies/modules/installed-skills/installed-skills.service.ts:188` |
| `UpgradePythonService.upgrade` | 6 | `UpgradePythonService.newest`, `currentVersion`, `withRequiredVersion`, `withToolVersions`, `SupervisorService.sequence`, `stderrOf` | `installation/src/modules/dependencies/modules/upgrade-dependencies/modules/upgrade-python/upgrade-python.service.ts:80` |
| `RemoteCacheService.setUpRemoteCache` | 6 | `RemoteCacheService.environmentFile`, `alreadyConfiguredMessage`, `LocatorService.locate`, `RemoteCacheService.createKey`, `RemoteCacheService.writeEnvironmentFile`, `keyCreatedMessage` | `installation/src/modules/setup/modules/remote-cache/remote-cache.service.ts:137` |
| `ShellConfigurationService.configureStartupFile` | 6 | `ShellConfigurationService.appendBlock`, `ShellConfigurationService.buildNvmBlock`, `ShellConfigurationService.findNvmPrefix`, `ShellConfigurationService.appendCompletions`, `ShellConfigurationService.appendTerraformCompletion`, `ShellConfigurationService.removeProcessesBlock` | `installation/src/modules/shell-configuration/shell-configuration.service.ts:97` |
| `SoftwareNamedService.validate` | 6 | `SoftwareNamedService.filter(…)`, `unknownNamesMessage`, `LocatorService.platform`, `SoftwareNamedService.find(…)`, `SoftwareNamedService.expand`, `archiveToolOnMacMessage` | `installation/src/modules/software/modules/tooling/software-named.service.ts:107` |
| `UpdateReuiSkillService.refresh` | 5 | `UpdateReuiSkillService.fetchBundle`, `UpdateReuiSkillService.readLock`, `UpdateReuiSkillService.hashFiles`, `UpdateReuiSkillService.readInstalledFiles`, `UpdateReuiSkillService.install` | `installation/src/modules/dependencies/modules/installed-skills/modules/update-reui-skill/update-reui-skill.service.ts:147` |
| `UpgradeDependenciesService.work` | 5 | `SupervisorService.sequence`, `stderrOf`, `UpgradeNodeService.upgrade`, `UpgradePnpmService.upgrade`, `UpgradePythonService.upgrade` | `installation/src/modules/dependencies/modules/upgrade-dependencies/upgrade-dependencies.service.ts:154` |
| `SharedNxCacheStorageService.evict` | 5 | `SharedNxCacheStorageService.measure`, `SharedNxCacheStorageService.toSorted(…)`, `SharedNxCacheStorageService.filter(…)`, `SharedNxCacheStorageService.reduce(…)`, `SharedNxCacheStorageService.map(…)` | `installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache-storage.service.ts:121` |
| `SharedNxCacheStorageService.write` | 5 | `SharedNxCacheStorageService.prepare`, `SharedNxCacheStorageService.on(…)`, `SharedNxCacheStorageService.entryPath`, `SharedNxCacheStorageService.explainFailure`, `SharedNxCacheStorageService.discard` | `installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache-storage.service.ts:194` |
| `SharedNxCacheServerService.get` | 5 | `SharedNxCacheStorageService.exists`, `SharedNxCacheServerService.pull`, `SharedNxCacheServerService.reply`, `SharedNxCacheStorageService.touch`, `SharedNxCacheStorageService.read` | `installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache-server.service.ts:82` |
| `SshSigningService.configureSshSigning` | 5 | `SshSigningService.readGitSetting`, `SshSigningService.installSshKeygen`, `SshSigningService.readSignerKey`, `SshSigningService.writeAllowedSigners`, `GitService.setGlobalConfig` | `installation/src/modules/ssh-signing/ssh-signing.service.ts:143` |
| `SoftwareDatabaseService.installPostgresClient` | 5 | `LocatorService.platform`, `ExecutionService.executeOrThrow`, `LocatorService.locate`, `SoftwareDatabaseService.isRoot`, `SoftwareDatabaseService.installPostgresWithApt` | `installation/src/modules/software/modules/tooling/software-database.service.ts:100` |
| `SoftwareDockerService.installDocker` | 5 | `LocatorService.locate`, `ExecutionService.executeOrThrow`, `SoftwareDockerService.isRunning`, `SoftwareDockerService.readVersion`, `SoftwareDockerService.startDaemon` | `installation/src/modules/software/modules/runtimes/software-docker.service.ts:78` |
| `SoftwareOllamaService.installOllama` | 5 | `SoftwareBrewService.installOrCheck`, `SoftwareOllamaService.isRunning`, `SoftwareOllamaService.start`, `SoftwareOllamaService.waitUntilReady`, `ExecutionService.executeOrThrow` | `installation/src/modules/software/modules/runtimes/software-ollama.service.ts:78` |
| `SoftwareHelmPluginsService.install` | 5 | `SoftwareHelmPluginsService.isInstalled`, `LocatorService.platform`, `ExecutionService.executeOrThrow`, `SoftwareHelmPluginsService.fetch`, `ExecutionService.execute` | `installation/src/modules/software/modules/tooling/software-helm-plugins.service.ts:95` |
| `SoftwareInfraService.buildVersionLines` | 5 | `SoftwareInfraService.read`, `SoftwareInfraService.readMerged`, `SoftwareInfraService.readTerraformVersion`, `SoftwareInfraService.readTrivyVersion`, `SoftwareInfraService.readKubectlVersion` | `installation/src/modules/software/modules/tooling/software-infra.service.ts:32` |
| `InstalledSkillsCommand.write` | 4 | `InstalledSkillsCommand.isSet`, `InstalledSkillsService.findMissingSkills`, `InstalledSkillsCommand.announceRestoration`, `InstalledSkillsService.restoreSkills` | `installation/src/modules/dependencies/modules/installed-skills/installed-skills.command.ts:126` |
| `UpgradeNodeService.upgrade` | 4 | `UpgradeNodeService.fetchReleases`, `UpgradeNodeService.toSorted(…)`, `UpgradeNodeService.filter(…)`, `PackageManifestService.replace` | `installation/src/modules/dependencies/modules/upgrade-dependencies/modules/upgrade-node/upgrade-node.service.ts:55` |
| `UpgradeDependenciesService.undo` | 4 | `UpgradeDependenciesService.git`, `stderrOf`, `SupervisorService.sequence`, `UpgradeDependenciesService.tail` | `installation/src/modules/dependencies/modules/upgrade-dependencies/upgrade-dependencies.service.ts:127` |
| `UpgradeDependenciesCommand.run` | 4 | `UpgradeDependenciesService.attempt`, `UpgradeDependenciesCommand.conclude`, `UpgradeDependenciesService.finish`, `UpgradeDependenciesCommand.some(…)` | `installation/src/modules/dependencies/modules/upgrade-dependencies/upgrade-dependencies.command.ts:79` |
| `SessionWorktreeNameService.findViolations` | 4 | `SessionWorktreeNameService.findLinkedWorktree`, `describeInvalidName`, `SessionWorktreeNameService.isIgnored`, `describeUnignoredWorktree` | `installation/src/modules/session-worktree-name/session-worktree-name.service.ts:91` |
| `KubeconfigService.downloadKubeconfig` | 4 | `alreadyConfiguredMessage`, `LocatorService.locate`, `KubeconfigService.download`, `kubeconfigCreatedMessage` | `installation/src/modules/setup/modules/kubeconfig/kubeconfig.service.ts:99` |
| `RemoteCacheService.createKey` | 4 | `ExecutionService.execute`, `RemoteCacheService.keyLabel`, `keyFailedMessage`, `RemoteCacheService.parse` | `installation/src/modules/setup/modules/remote-cache/remote-cache.service.ts:51` |
| `SharedNxCacheServerService.handle` | 4 | `SharedNxCacheServerService.validate`, `SharedNxCacheServerService.put`, `SharedNxCacheServerService.get`, `SharedNxCacheServerService.reply` | `installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache-server.service.ts:100` |
| `SharedNxCacheServerService.put` | 4 | `SharedNxCacheServerService.reply`, `SharedNxCacheStorageService.exists`, `SharedNxCacheStorageService.write`, `SharedNxCacheServerService.settle` | `installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache-server.service.ts:134` |
| `SharedNxCacheServerService.settle` | 4 | `SharedNxCacheRemoteService.writable`, `SharedNxCacheRemoteService.store`, `SharedNxCacheStorageService.read`, `SharedNxCacheServerService.reply` | `installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache-server.service.ts:173` |
| `ReleaseArchivesService.fetch` | 4 | `ReleaseArchivesService.download`, `ReleaseArchivesService.resolveTemplate`, `ReleaseArchivesService.verify`, `ReleaseArchivesService.unpack` | `installation/src/modules/release-archives/release-archives.service.ts:46` |
| `SoftwarePythonService.installUv` | 4 | `LocatorService.locate`, `ExecutionService.executeOrThrow`, `SoftwarePythonService.readUvVersion`, `SoftwareBrewService.listOutdated` | `installation/src/modules/software/modules/runtimes/software-python.service.ts:45` |
| `SoftwareDockerService.startDaemon` | 4 | `ExecutionService.executeOrThrow`, `SoftwareDockerService.isRunning`, `SupervisorService.wait`, `SoftwareDockerService.readVersion` | `installation/src/modules/software/modules/runtimes/software-docker.service.ts:48` |
| `SoftwareGoToolsService.install` | 4 | `LocatorService.locate`, `LocatorService.platform`, `SoftwareBrewService.installOrCheck`, `ExecutionService.executeOrThrow` | `installation/src/modules/software/modules/tooling/software-go-tools.service.ts:42` |
| `SoftwareGpgService.installGpgSigning` | 4 | `SoftwareGpgService.installGpg`, `SoftwareGpgService.configureAgent`, `SoftwareGpgService.findSigningKeyId`, `SoftwareGpgService.configureSigning` | `installation/src/modules/software/modules/tooling/software-gpg.service.ts:130` |
| `SoftwareNamedService.install` | 4 | `SoftwareNamedService.validate`, `SoftwareNamedService.expand`, `SoftwareNamedService.installPostgresClient`, `SoftwareNamedService.installTool` | `installation/src/modules/software/modules/tooling/software-named.service.ts:129` |
| `SoftwareService.installSoftware` | 4 | `LocatorService.platform`, `SoftwareService.installWithHomebrew`, `SoftwareLinuxService.installLinuxTools`, `SshSigningService.configureSshSigning` | `installation/src/modules/software/software.service.ts:64` |
| `InstalledSkillsService.findCleanSkillFolders` | 3 | `InstalledSkillsService.filter(…)`, `InstalledSkillsService.map(…)`, `InstalledSkillsService.readLockedSkillNames` | `installation/src/modules/dependencies/modules/installed-skills/installed-skills.service.ts:48` |
| `InstalledSkillsCommand.check` | 3 | `InstalledSkillsService.findMissingSkills`, `InstalledSkillsCommand.print`, `InstalledSkillsCommand.isCloudAgent` | `installation/src/modules/dependencies/modules/installed-skills/installed-skills.command.ts:67` |
| `UpdateReuiSkillService.fetchBundle` | 3 | `UpdateReuiSkillService.map(…)`, `UpdateReuiSkillService.find(…)`, `UpdateReuiSkillService.some(…)` | `installation/src/modules/dependencies/modules/installed-skills/modules/update-reui-skill/update-reui-skill.service.ts:48` |
| `UpgradePnpmService.upgrade` | 3 | `ExecutionService.execute`, `stderrOf`, `PackageManifestService.replace` | `installation/src/modules/dependencies/modules/upgrade-dependencies/modules/upgrade-pnpm/upgrade-pnpm.service.ts:36` |
| `EnvironmentFilesService.createEnvironmentFiles` | 3 | `EnvironmentFilesService.findTargets`, `EnvironmentFilesService.createEnvironmentFile`, `EnvironmentFilesService.addWorkspaceVariable` | `installation/src/modules/environment-files/environment-files.service.ts:105` |
| `LocalServicesService.ensureDaemon` | 3 | `LocalServicesService.isDaemonRunning`, `LocatorService.locate`, `LocalServicesService.startDaemon` | `installation/src/modules/local-services/local-services.service.ts:48` |
| `LocalServicesService.startDaemon` | 3 | `SupervisorService.detach`, `LocalServicesService.isDaemonRunning`, `SupervisorService.wait` | `installation/src/modules/local-services/local-services.service.ts:85` |
| `SharedNxCacheRemoteService.store` | 3 | `SharedNxCacheRemoteService.target`, `SharedNxCacheRemoteService.writable`, `SharedNxCacheRemoteService.send` | `installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache-remote.service.ts:122` |
| `SharedNxCacheStorageService.exists` | 3 | `SharedNxCacheStorageService.catch(…)`, `SharedNxCacheStorageService.then(…)`, `SharedNxCacheStorageService.entryPath` | `installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache-storage.service.ts:169` |
| `SharedNxCacheServerService.start` | 3 | `SharedNxCacheServerService.createServer(…)`, `SharedNxCacheServerService.anonymous`, `SharedNxCacheServerService.evict` | `installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache-server.service.ts:215` |
| `ShellConfigurationService.appendCompletions` | 3 | `ShellConfigurationService.readStartupFile`, `ShellConfigurationService.map(…)`, `ShellConfigurationService.filter(…)` | `installation/src/modules/shell-configuration/shell-configuration.service.ts:56` |
| `ReleaseArchivesService.verify` | 3 | `ExecutionService.executeOrThrow`, `ReleaseArchivesService.resolveTemplate`, `ReleaseArchivesService.findPublishedChecksum` | `installation/src/modules/release-archives/release-archives.service.ts:141` |
| `SoftwareBrewService.installOrCheck` | 3 | `LocatorService.locate`, `ExecutionService.executeOrThrow`, `SoftwareBrewService.listOutdated` | `installation/src/modules/software/modules/platform/software-brew.service.ts:33` |
| `SoftwarePythonService.installPythonThroughUv` | 3 | `SoftwarePythonService.hasSupportedPython`, `ExecutionService.execute`, `ExecutionService.executeOrThrow` | `installation/src/modules/software/modules/runtimes/software-python.service.ts:86` |
| `SoftwareDatabaseService.installPostgresWithApt` | 3 | `SoftwareDatabaseService.addAptRepository`, `SoftwareDatabaseService.asRoot`, `SoftwareDatabaseService.linkPostgresTools` | `installation/src/modules/software/modules/tooling/software-database.service.ts:126` |
| `SoftwareDatabaseService.installPostgres` | 3 | `SoftwareDatabaseService.hasPostgres18`, `SoftwareDatabaseService.installPostgresClient`, `SoftwareDatabaseService.readVersion` | `installation/src/modules/software/modules/tooling/software-database.service.ts:188` |
| `SoftwareDatabaseService.installSquawk` | 3 | `LocatorService.locate`, `ExecutionService.executeOrThrow`, `SoftwareDatabaseService.readVersion` | `installation/src/modules/software/modules/tooling/software-database.service.ts:210` |
| `SoftwareOllamaService.start` | 3 | `ExecutionService.execute`, `ExecutionService.executeOrThrow`, `SupervisorService.detach` | `installation/src/modules/software/modules/runtimes/software-ollama.service.ts:48` |
| `SoftwareGpgService.installGpg` | 3 | `LocatorService.locate`, `ExecutionService.executeOrThrow`, `ExecutionService.execute` | `installation/src/modules/software/modules/tooling/software-gpg.service.ts:106` |
| `SetupService.setUpLinux` | 3 | `EnvironmentFilesService.createEnvironmentFiles`, `SoftwareService.installSoftware`, `LocalServicesService.startLocalServices` | `installation/src/modules/setup/setup.service.ts:73` |
| `SetupService.setUp` | 3 | `LocatorService.platform`, `SetupService.setUpMac`, `SetupService.setUpLinux` | `installation/src/modules/setup/setup.service.ts:100` |
| `VscodeSettingsCommand.synchronize` | 3 | `VscodeSettingsCommand.readMachineSettings`, `VscodeSettingsCommand.findDrift`, `VscodeSettingsCommand.write` | `installation/src/modules/shell-configuration/modules/vscode-settings/vscode-settings.command.ts:109` |
| `DependenciesService.installDependencies` | 2 | `ExecutionService.executeOrThrow`, `DependenciesService.resetNxCache` | `installation/src/modules/dependencies/dependencies.service.ts:53` |
| `InstalledSkillsService.revertTrackedChanges` | 2 | `InstalledSkillsService.hasChanges`, `InstalledSkillsService.git` | `installation/src/modules/dependencies/modules/installed-skills/installed-skills.service.ts:85` |
| `InstalledSkillsService.findMissingSkills` | 2 | `InstalledSkillsService.filter(…)`, `InstalledSkillsService.readLockedSkillNames` | `installation/src/modules/dependencies/modules/installed-skills/installed-skills.service.ts:159` |
| `InstalledSkillsCommand.synchronize` | 2 | `InstalledSkillsCommand.write`, `InstalledSkillsCommand.check` | `installation/src/modules/dependencies/modules/installed-skills/installed-skills.command.ts:184` |
| `UpdateReuiSkillService.hashFiles` | 2 | `UpdateReuiSkillService.toSorted(…)`, `UpdateReuiSkillService.from(…)` | `installation/src/modules/dependencies/modules/installed-skills/modules/update-reui-skill/update-reui-skill.service.ts:88` |
| `UpdateReuiSkillService.readInstalledFiles` | 2 | `UpdateReuiSkillService.map(…)`, `UpdateReuiSkillService.filter(…)` | `installation/src/modules/dependencies/modules/installed-skills/modules/update-reui-skill/update-reui-skill.service.ts:113` |
| `UpgradePythonService.newest` | 2 | `ExecutionService.execute`, `stderrOf` | `installation/src/modules/dependencies/modules/upgrade-dependencies/modules/upgrade-python/upgrade-python.service.ts:51` |
| `warningsOf` | 2 | `filter(…)`, `map(…)` | `installation/src/modules/dependencies/modules/upgrade-dependencies/upgrade-dependencies.utilities.ts:83` |
| `skippedBullet` | 2 | `code`, `reasonOf` | `installation/src/modules/dependencies/modules/upgrade-dependencies/upgrade-dependencies.utilities.ts:128` |
| `UpgradeDependenciesService.snapshot` | 2 | `UpgradeDependenciesService.git`, `stderrOf` | `installation/src/modules/dependencies/modules/upgrade-dependencies/upgrade-dependencies.service.ts:95` |
| `UpgradeDependenciesService.finish` | 2 | `UpgradeDependenciesService.git`, `renderPullRequestBody` | `installation/src/modules/dependencies/modules/upgrade-dependencies/upgrade-dependencies.service.ts:233` |
| `EnvironmentFilesService.findTargets` | 2 | `ExecutionService.execute`, `EnvironmentFilesService.map(…)` | `installation/src/modules/environment-files/environment-files.service.ts:83` |
| `LocalServicesService.startLocalServices` | 2 | `LocalServicesService.ensureDaemon`, `NxService.run` | `installation/src/modules/local-services/local-services.service.ts:110` |
| `SessionBranchNameService.judgeCurrentBranch` | 2 | `SessionBranchNameService.readCurrentBranch`, `SessionBranchNameService.readBranchNameRules` | `installation/src/modules/session-branch-name/session-branch-name.service.ts:50` |
| `KubeconfigService.ask` | 2 | `ExecutionService.execute`, `linodeFailedMessage` | `installation/src/modules/setup/modules/kubeconfig/kubeconfig.service.ts:48` |
| `KubeconfigService.download` | 2 | `KubeconfigService.ask`, `KubeconfigService.find(…)` | `installation/src/modules/setup/modules/kubeconfig/kubeconfig.service.ts:67` |
| `SharedNxCacheRemoteService.fetch` | 2 | `SharedNxCacheRemoteService.target`, `SharedNxCacheRemoteService.send` | `installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache-remote.service.ts:95` |
| `SharedNxCacheStorageService.touch` | 2 | `SharedNxCacheStorageService.catch(…)`, `SharedNxCacheStorageService.entryPath` | `installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache-storage.service.ts:182` |
| `SharedNxCacheServerService.authorized` | 2 | `SharedNxCacheServerService.digest`, `SharedNxCacheServerService.expectedToken` | `installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache-server.service.ts:54` |
| `SharedNxCacheServerService.pull` | 2 | `SharedNxCacheRemoteService.fetch`, `SharedNxCacheStorageService.write` | `installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache-server.service.ts:116` |
| `SharedNxCacheServerService.validate` | 2 | `SharedNxCacheServerService.reply`, `SharedNxCacheServerService.authorized` | `installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache-server.service.ts:194` |
| `SharedNxCacheServerService.evict` | 2 | `SharedNxCacheServerService.catch(…)`, `SharedNxCacheStorageService.evict` | `installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache-server.service.ts:217` |
| `SharedNxCacheServerService.createServer(…)` | 2 | `SharedNxCacheServerService.catch(…)`, `SharedNxCacheServerService.handle` | `installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache-server.service.ts:222` |
| `SharedNxCacheCommand.run` | 2 | `SharedNxCacheServerService.start`, `SharedNxCacheCommand.anonymous` | `installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache.command.ts:73` |
| `ShellConfigurationService.appendTerraformCompletion` | 2 | `LocatorService.locate`, `ShellConfigurationService.appendBlock` | `installation/src/modules/shell-configuration/shell-configuration.service.ts:73` |
| `ShellConfigurationService.configureShell` | 2 | `ShellConfigurationService.configureStartupFile`, `ShellConfigurationService.printManualInstructions` | `installation/src/modules/shell-configuration/shell-configuration.service.ts:160` |
| `ReleaseArchivesService.place` | 2 | `ExecutionService.executeOrThrow`, `ReleaseArchivesService.resolveTemplate` | `installation/src/modules/release-archives/release-archives.service.ts:73` |
| `SshSigningService.installSshKeygen` | 2 | `LocatorService.locate`, `ExecutionService.execute` | `installation/src/modules/ssh-signing/ssh-signing.service.ts:49` |
| `SshSigningService.readSignerKey` | 2 | `ExecutionService.execute`, `readSshPublicKey` | `installation/src/modules/ssh-signing/ssh-signing.service.ts:95` |
| `SoftwarePythonService.hasSupportedPython` | 2 | `LocatorService.locate`, `ExecutionService.execute` | `installation/src/modules/software/modules/runtimes/software-python.service.ts:36` |
| `SoftwarePythonService.installPython` | 2 | `SoftwarePythonService.installUv`, `SoftwarePythonService.installPythonThroughUv` | `installation/src/modules/software/modules/runtimes/software-python.service.ts:77` |
| `SoftwareDatabaseService.addAptRepository` | 2 | `ExecutionService.executeOrThrow`, `SoftwareDatabaseService.asRoot` | `installation/src/modules/software/modules/tooling/software-database.service.ts:49` |
| `SoftwareDatabaseService.asRoot` | 2 | `ExecutionService.executeOrThrow`, `SoftwareDatabaseService.isRoot` | `installation/src/modules/software/modules/tooling/software-database.service.ts:84` |
| `SoftwareDatabaseService.hasPostgres18` | 2 | `LocatorService.locate`, `ExecutionService.execute` | `installation/src/modules/software/modules/tooling/software-database.service.ts:92` |
| `SoftwareDatabaseService.installDatabaseTools` | 2 | `SoftwareDatabaseService.installSquawk`, `SoftwareDatabaseService.installPostgres` | `installation/src/modules/software/modules/tooling/software-database.service.ts:182` |
| `SoftwareOllamaService.waitUntilReady` | 2 | `SoftwareOllamaService.isRunning`, `SupervisorService.wait` | `installation/src/modules/software/modules/runtimes/software-ollama.service.ts:63` |
| `SoftwareGpgService.configureSigning` | 2 | `GitService.getConfig`, `GitService.setGlobalConfig` | `installation/src/modules/software/modules/tooling/software-gpg.service.ts:72` |
| `SoftwareGpgService.findSigningKeyId` | 2 | `ExecutionService.execute`, `SoftwareGpgService.find(…)` | `installation/src/modules/software/modules/tooling/software-gpg.service.ts:89` |
| `SoftwareHelmPluginsService.fetch` | 2 | `ExecutionService.executeOrThrow`, `SoftwareHelmPluginsService.dropInstallHook` | `installation/src/modules/software/modules/tooling/software-helm-plugins.service.ts:46` |
| `SoftwareHelmPluginsService.isInstalled` | 2 | `SoftwareHelmPluginsService.some(…)`, `ExecutionService.execute` | `installation/src/modules/software/modules/tooling/software-helm-plugins.service.ts:84` |
| `SoftwareInfraService.installInfrastructureTools` | 2 | `SoftwareBrewService.installOrCheck`, `SoftwareInfraService.buildVersionLines` | `installation/src/modules/software/modules/tooling/software-infra.service.ts:107` |
| `SoftwareNamedService.installPostgresClient` | 2 | `SoftwareDatabaseService.installPostgres`, `ExecutionService.execute` | `installation/src/modules/software/modules/tooling/software-named.service.ts:71` |
| `SoftwareCommand.run` | 2 | `SoftwareNamedService.install`, `SoftwareService.installSoftware` | `installation/src/modules/software/software.command.ts:43` |
| `run` | 2 | `answerGit`, `restore` | `installation/src/modules/dependencies/modules/installed-skills/installed-skills-fixtures.utilities.ts:67` |
| `DependenciesService.resetNxCache` | 1 | `ExecutionService.executeOrThrow` | `installation/src/modules/dependencies/dependencies.service.ts:36` |
| `DependenciesCommand.run` | 1 | `DependenciesService.installDependencies` | `installation/src/modules/dependencies/dependencies.command.ts:39` |
| `InstalledSkillsProcessService.run` | 1 | `ExecutionService.execute` | `installation/src/modules/dependencies/modules/installed-skills/installed-skills-process.service.ts:32` |
| `InstalledSkillsService.filter(…)` | 1 | `InstalledSkillsService.hasChanges` | `installation/src/modules/dependencies/modules/installed-skills/installed-skills.service.ts:52` |
| `InstalledSkillsService.git` | 1 | `InstalledSkillsProcessService.run` | `installation/src/modules/dependencies/modules/installed-skills/installed-skills.service.ts:59` |
| `InstalledSkillsService.hasChanges` | 1 | `InstalledSkillsService.git` | `installation/src/modules/dependencies/modules/installed-skills/installed-skills.service.ts:64` |
| `InstalledSkillsService.runRestore` | 1 | `InstalledSkillsProcessService.run` | `installation/src/modules/dependencies/modules/installed-skills/installed-skills.service.ts:110` |
| `InstalledSkillsService.verifyRestoration` | 1 | `InstalledSkillsService.findMissingSkills` | `installation/src/modules/dependencies/modules/installed-skills/installed-skills.service.ts:127` |
| `InstalledSkillsCommand.run` | 1 | `InstalledSkillsCommand.synchronize` | `installation/src/modules/dependencies/modules/installed-skills/installed-skills.command.ts:166` |
| `UpdateReuiSkillService.update` | 1 | `UpdateReuiSkillService.refresh` | `installation/src/modules/dependencies/modules/installed-skills/modules/update-reui-skill/update-reui-skill.service.ts:180` |
| `UpdateReuiSkillCommand.run` | 1 | `UpdateReuiSkillService.update` | `installation/src/modules/dependencies/modules/installed-skills/modules/update-reui-skill/update-reui-skill.command.ts:40` |
| `PackageManifestService.replace` | 1 | `PackageManifestService.current` | `installation/src/modules/dependencies/modules/upgrade-dependencies/modules/package-manifest/package-manifest.service.ts:44` |
| `UpgradeNodeService.fetchReleases` | 1 | `UpgradeNodeService.map(…)` | `installation/src/modules/dependencies/modules/upgrade-dependencies/modules/upgrade-node/upgrade-node.service.ts:37` |
| `withRequiredVersion` | 1 | `nextVersion` | `installation/src/modules/dependencies/modules/upgrade-dependencies/modules/upgrade-python/upgrade-python.utilities.ts:26` |
| `map(…)` | 1 | `skippedBullet` | `installation/src/modules/dependencies/modules/upgrade-dependencies/upgrade-dependencies.utilities.ts:35` |
| `map(…)` | 1 | `detailBullet` | `installation/src/modules/dependencies/modules/upgrade-dependencies/upgrade-dependencies.utilities.ts:38` |
| `map(…)` | 1 | `quoteSkipped` | `installation/src/modules/dependencies/modules/upgrade-dependencies/upgrade-dependencies.utilities.ts:62` |
| `flatMap(…)` | 1 | `map(…)` | `installation/src/modules/dependencies/modules/upgrade-dependencies/upgrade-dependencies.utilities.ts:71` |
| `map(…)` | 1 | `code` | `installation/src/modules/dependencies/modules/upgrade-dependencies/upgrade-dependencies.utilities.ts:73` |
| `UpgradeDependenciesService.upgrade` | 1 | `UpdateReuiSkillService.update` | `installation/src/modules/dependencies/modules/upgrade-dependencies/upgrade-dependencies.service.ts:71` |
| `UpgradeDependenciesService.git` | 1 | `ExecutionService.execute` | `installation/src/modules/dependencies/modules/upgrade-dependencies/upgrade-dependencies.service.ts:90` |
| `UpgradeDependenciesService.tail` | 1 | `stderrOf` | `installation/src/modules/dependencies/modules/upgrade-dependencies/upgrade-dependencies.service.ts:109` |
| `UpgradeDependenciesCommand.conclude` | 1 | `skippedAnnotation` | `installation/src/modules/dependencies/modules/upgrade-dependencies/upgrade-dependencies.command.ts:51` |
| `EnvironmentFilesCommand.run` | 1 | `EnvironmentFilesService.createEnvironmentFiles` | `installation/src/modules/environment-files/environment-files.command.ts:39` |
| `LocalServicesService.isDaemonRunning` | 1 | `ExecutionService.execute` | `installation/src/modules/local-services/local-services.service.ts:80` |
| `LocalServicesCommand.run` | 1 | `LocalServicesService.startLocalServices` | `installation/src/modules/local-services/local-services.command.ts:40` |
| `SessionBranchNameGitService.run` | 1 | `ExecutionService.execute` | `installation/src/modules/session-branch-name/session-branch-name-git.service.ts:31` |
| `SessionBranchNameService.readCurrentBranch` | 1 | `SessionBranchNameGitService.run` | `installation/src/modules/session-branch-name/session-branch-name.service.ts:41` |
| `SessionBranchNameCommand.run` | 1 | `SessionBranchNameService.judgeCurrentBranch` | `installation/src/modules/session-branch-name/session-branch-name.command.ts:46` |
| `SessionWorktreeNameGitService.run` | 1 | `ExecutionService.execute` | `installation/src/modules/session-worktree-name/session-worktree-name-git.service.ts:31` |
| `SessionWorktreeNameService.findLinkedWorktree` | 1 | `SessionWorktreeNameService.readGit` | `installation/src/modules/session-worktree-name/session-worktree-name.service.ts:41` |
| `SessionWorktreeNameService.isIgnored` | 1 | `SessionWorktreeNameGitService.run` | `installation/src/modules/session-worktree-name/session-worktree-name.service.ts:66` |
| `SessionWorktreeNameService.readGit` | 1 | `SessionWorktreeNameGitService.run` | `installation/src/modules/session-worktree-name/session-worktree-name.service.ts:79` |
| `SessionWorktreeNameCommand.run` | 1 | `SessionWorktreeNameService.findViolations` | `installation/src/modules/session-worktree-name/session-worktree-name.command.ts:45` |
| `KubeconfigCommand.run` | 1 | `KubeconfigService.downloadKubeconfig` | `installation/src/modules/setup/modules/kubeconfig/kubeconfig.command.ts:40` |
| `RemoteCacheCommand.run` | 1 | `RemoteCacheService.setUpRemoteCache` | `installation/src/modules/setup/modules/remote-cache/remote-cache.command.ts:40` |
| `SharedNxCacheRemoteService.enabled` | 1 | `SharedNxCacheRemoteService.target` | `installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache-remote.service.ts:90` |
| `SharedNxCacheRemoteService.writable` | 1 | `SharedNxCacheRemoteService.enabled` | `installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache-remote.service.ts:155` |
| `SharedNxCacheStorageService.discard` | 1 | `SharedNxCacheStorageService.anonymous` | `installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache-storage.service.ts:45` |
| `SharedNxCacheStorageService.measure` | 1 | `SharedNxCacheStorageService.catch(…)` | `installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache-storage.service.ts:75` |
| `SharedNxCacheStorageService.read` | 1 | `SharedNxCacheStorageService.entryPath` | `installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache-storage.service.ts:177` |
| `SharedNxCacheServerService.catch(…)` | 1 | `SharedNxCacheServerService.reply` | `installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache-server.service.ts:223` |
| `SharedNxCacheServerService.close` | 1 | `SharedNxCacheServerService.anonymous` | `installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache-server.service.ts:242` |
| `SharedNxCacheServerService.anonymous` | 1 | `SharedNxCacheServerService.close(…)` | `installation/src/modules/setup/modules/shared-nx-cache/shared-nx-cache-server.service.ts:244` |
| `ShellConfigurationService.appendBlock` | 1 | `ShellConfigurationService.readStartupFile` | `installation/src/modules/shell-configuration/shell-configuration.service.ts:47` |
| `ShellConfigurationService.filter(…)` | 1 | `LocatorService.locate` | `installation/src/modules/shell-configuration/shell-configuration.service.ts:63` |
| `ShellConfigurationService.findNvmPrefix` | 1 | `ExecutionService.executeOrThrow` | `installation/src/modules/shell-configuration/shell-configuration.service.ts:116` |
| `ShellConfigurationService.printManualInstructions` | 1 | `ShellConfigurationService.findNvmPrefix` | `installation/src/modules/shell-configuration/shell-configuration.service.ts:123` |
| `ShellConfigurationService.removeProcessesBlock` | 1 | `ShellConfigurationService.readStartupFile` | `installation/src/modules/shell-configuration/shell-configuration.service.ts:145` |
| `ShellConfigurationCommand.run` | 1 | `ShellConfigurationService.configureShell` | `installation/src/modules/shell-configuration/shell-configuration.command.ts:40` |
| `ReleaseArchivesService.download` | 1 | `ExecutionService.executeOrThrow` | `installation/src/modules/release-archives/release-archives.service.ts:39` |
| `ReleaseArchivesService.resolveArchitecture` | 1 | `LocatorService.platform` | `installation/src/modules/release-archives/release-archives.service.ts:100` |
| `ReleaseArchivesService.unpack` | 1 | `ExecutionService.executeOrThrow` | `installation/src/modules/release-archives/release-archives.service.ts:124` |
| `readSshPublicKey` | 1 | `readString` | `installation/src/modules/ssh-signing/ssh-signing.utilities.ts:21` |
| `SshSigningService.readGitSetting` | 1 | `GitService.getConfig` | `installation/src/modules/ssh-signing/ssh-signing.service.ts:90` |
| `SshSigningService.writeAllowedSigners` | 1 | `formatAllowedSigner` | `installation/src/modules/ssh-signing/ssh-signing.service.ts:120` |
| `SoftwareBrewService.listOutdated` | 1 | `ExecutionService.execute` | `installation/src/modules/software/modules/platform/software-brew.service.ts:56` |
| `SoftwarePythonService.readUvVersion` | 1 | `ExecutionService.execute` | `installation/src/modules/software/modules/runtimes/software-python.service.ts:70` |
| `SoftwareDatabaseService.linkPostgresTools` | 1 | `ExecutionService.executeOrThrow` | `installation/src/modules/software/modules/tooling/software-database.service.ts:150` |
| `SoftwareDatabaseService.readVersion` | 1 | `ExecutionService.execute` | `installation/src/modules/software/modules/tooling/software-database.service.ts:171` |
| `SoftwareLinuxService.attempt(…)` | 1 | `ReleaseArchivesService.install` | `installation/src/modules/software/modules/platform/software-linux.service.ts:54` |
| `SoftwareLinuxService.attempt(…)` | 1 | `SoftwarePythonService.installPythonThroughUv` | `installation/src/modules/software/modules/platform/software-linux.service.ts:59` |
| `SoftwareLinuxService.attempt(…)` | 1 | `ExecutionService.executeOrThrow` | `installation/src/modules/software/modules/platform/software-linux.service.ts:62` |
| `SoftwareLinuxService.attempt(…)` | 1 | `ExecutionService.executeOrThrow` | `installation/src/modules/software/modules/platform/software-linux.service.ts:68` |
| `SoftwareLinuxService.attempt(…)` | 1 | `SoftwareDatabaseService.installSquawk` | `installation/src/modules/software/modules/platform/software-linux.service.ts:73` |
| `SoftwareLinuxService.attempt(…)` | 1 | `SoftwareDatabaseService.installPostgres` | `installation/src/modules/software/modules/platform/software-linux.service.ts:76` |
| `SoftwareDockerService.isRunning` | 1 | `ExecutionService.execute` | `installation/src/modules/software/modules/runtimes/software-docker.service.ts:38` |
| `SoftwareDockerService.readVersion` | 1 | `ExecutionService.execute` | `installation/src/modules/software/modules/runtimes/software-docker.service.ts:43` |
| `SoftwareOllamaService.isRunning` | 1 | `ExecutionService.execute` | `installation/src/modules/software/modules/runtimes/software-ollama.service.ts:40` |
| `SoftwareGpgService.configureAgent` | 1 | `ExecutionService.executeOrThrow` | `installation/src/modules/software/modules/tooling/software-gpg.service.ts:43` |
| `SoftwareHelmPluginsService.dropInstallHook` | 1 | `SoftwareHelmPluginsService.findIndex(…)` | `installation/src/modules/software/modules/tooling/software-helm-plugins.service.ts:36` |
| `SoftwareInfraService.read` | 1 | `ExecutionService.execute` | `installation/src/modules/software/modules/tooling/software-infra.service.ts:50` |
| `SoftwareInfraService.readKubectlVersion` | 1 | `SoftwareInfraService.read` | `installation/src/modules/software/modules/tooling/software-infra.service.ts:57` |
| `SoftwareInfraService.readMerged` | 1 | `ExecutionService.execute` | `installation/src/modules/software/modules/tooling/software-infra.service.ts:65` |
| `SoftwareInfraService.readTerraformVersion` | 1 | `SoftwareInfraService.read` | `installation/src/modules/software/modules/tooling/software-infra.service.ts:74` |
| `SoftwareInfraService.readTrivyVersion` | 1 | `SoftwareInfraService.readMerged` | `installation/src/modules/software/modules/tooling/software-infra.service.ts:96` |
| `SoftwareNamedService.expand` | 1 | `SoftwareNamedService.flatMap(…)` | `installation/src/modules/software/modules/tooling/software-named.service.ts:64` |
| `SetupService.printCompletion` | 1 | `SetupService.find(…)` | `installation/src/modules/setup/setup.service.ts:49` |
| `SetupCommand.run` | 1 | `SetupService.setUp` | `installation/src/modules/setup/setup.command.ts:40` |
| `VscodeSettingsCommand.run` | 1 | `VscodeSettingsCommand.synchronize` | `installation/src/modules/shell-configuration/modules/vscode-settings/vscode-settings.command.ts:87` |
| `restore` | 1 | `installSkill` | `installation/src/modules/dependencies/modules/installed-skills/installed-skills-fixtures.utilities.ts:23` |
| `isDirty` | 1 | `isLockfileDirty` | `installation/src/modules/dependencies/modules/installed-skills/installed-skills-fixtures.utilities.ts:44` |
| `answerGit` | 1 | `isDirty` | `installation/src/modules/dependencies/modules/installed-skills/installed-skills-fixtures.utilities.ts:58` |
| `lockSkills` | 1 | `map(…)` | `installation/src/modules/dependencies/modules/installed-skills/installed-skills-fixtures.utilities.ts:88` |

</details>
<!-- callidescope:end -->
