<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `deployment`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 240 |
| Files | 88 |
| Calls traced | 364 |
| Call stacks | 15 |
| Deepest stack | 6 |
| Stacks through recursion | 1 |
| Unfollowable calls | 13 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 6 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `CopyDataCommand.run`** — depth 6 · decorated-method

```text
🚀 CopyDataCommand.run(_passedParameters: string[], options?: CopyDataOptions): Promise<void> [deployment/src/modules/helm-releases/modules/cluster-jobs/modules/copy-data/copy-data.command.ts:101]
   ↳ Starts the Job and prints how to follow it, or exits 1 saying why not.
  └─> ClusterJobsService.start(job: ClusterJob, root?: string): string [deployment/src/modules/helm-releases/modules/cluster-jobs/cluster-jobs.service.ts:179]
     ↳ Starts the Job, without waiting.
    └─> HelmReleasesService.discover(root?: string): HelmRelease[] [deployment/src/modules/helm-releases/helm-releases.service.ts:197]
       ↳ Finds each chart's release with base values, plus `<chart>-<project>` for every project that owns a `helm-values.yaml`…
      └─> HelmReleasesService.chartRelease(root: string, directory: string, namespaces: Map<string, string>): HelmRelease [deployment/src/modules/helm-releases/helm-releases.service.ts:92]
         ↳ The release of one chart with its base values alone.
        └─> HelmReleasesService.hasEmptyImageTag(chartDirectory: string, values: string[]): boolean [deployment/src/modules/helm-releases/helm-releases.service.ts:123]
           ↳ Whether the last values file to set `image.tag` leaves it empty.
          └─> HelmReleasesService.readYaml(file: string): unknown [deployment/src/modules/helm-releases/helm-releases.service.ts:169]
             ↳ Reads a YAML file, or `undefined` when it does not exist.
```

**2. `IngestDataCommand.run`** — depth 6 · decorated-method

```text
🚀 IngestDataCommand.run(passedParameters: string[], options?: IngestDataOptions): Promise<void> [deployment/src/modules/helm-releases/modules/cluster-jobs/modules/ingest-data/ingest-data.command.ts:74]
   ↳ Starts the Job and prints how to follow it, or exits 1 saying why not.
  └─> ClusterJobsService.start(job: ClusterJob, root?: string): string [deployment/src/modules/helm-releases/modules/cluster-jobs/cluster-jobs.service.ts:179]
     ↳ Starts the Job, without waiting.
    └─> HelmReleasesService.discover(root?: string): HelmRelease[] [deployment/src/modules/helm-releases/helm-releases.service.ts:197]
       ↳ Finds each chart's release with base values, plus `<chart>-<project>` for every project that owns a `helm-values.yaml`…
      └─> HelmReleasesService.chartRelease(root: string, directory: string, namespaces: Map<string, string>): HelmRelease [deployment/src/modules/helm-releases/helm-releases.service.ts:92]
         ↳ The release of one chart with its base values alone.
        └─> HelmReleasesService.hasEmptyImageTag(chartDirectory: string, values: string[]): boolean [deployment/src/modules/helm-releases/helm-releases.service.ts:123]
           ↳ Whether the last values file to set `image.tag` leaves it empty.
          └─> HelmReleasesService.readYaml(file: string): unknown [deployment/src/modules/helm-releases/helm-releases.service.ts:169]
             ↳ Reads a YAML file, or `undefined` when it does not exist.
```

**3. `HelmLintCommand.run`** — depth 6 · decorated-method

```text
🚀 HelmLintCommand.run(): Promise<void> [deployment/src/modules/helm-releases/modules/helm-lint/helm-lint.command.ts:41]
   ↳ Lints the releases, and exits with the outcome.
  └─> HelmLintService.lint(root?: string): number [deployment/src/modules/helm-releases/modules/helm-lint/helm-lint.service.ts:27]
     ↳ Lints each release, stopping at the first that fails, and returns its status.
    └─> HelmReleasesService.discover(root?: string): HelmRelease[] [deployment/src/modules/helm-releases/helm-releases.service.ts:197]
       ↳ Finds each chart's release with base values, plus `<chart>-<project>` for every project that owns a `helm-values.yaml`…
      └─> HelmReleasesService.chartRelease(root: string, directory: string, namespaces: Map<string, string>): HelmRelease [deployment/src/modules/helm-releases/helm-releases.service.ts:92]
         ↳ The release of one chart with its base values alone.
        └─> HelmReleasesService.hasEmptyImageTag(chartDirectory: string, values: string[]): boolean [deployment/src/modules/helm-releases/helm-releases.service.ts:123]
           ↳ Whether the last values file to set `image.tag` leaves it empty.
          └─> HelmReleasesService.readYaml(file: string): unknown [deployment/src/modules/helm-releases/helm-releases.service.ts:169]
             ↳ Reads a YAML file, or `undefined` when it does not exist.
```

<details>
<summary>12 more call stacks</summary>

**4. `HelmRenderCommand.run`** — depth 6 · decorated-method

```text
🚀 HelmRenderCommand.run(_passedParameters: string[], options?: HelmRenderOptions): Promise<void> [deployment/src/modules/helm-releases/modules/helm-render/helm-render.command.ts:53]
   ↳ Renders the releases, and exits with the outcome.
  └─> HelmRenderService.render(directory: string, root?: string): void [deployment/src/modules/helm-releases/modules/helm-render/helm-render.service.ts:33]
     ↳ Templates each release into `<directory>/<release>.yaml`, failing on the first error.
    └─> HelmReleasesService.discover(root?: string): HelmRelease[] [deployment/src/modules/helm-releases/helm-releases.service.ts:197]
       ↳ Finds each chart's release with base values, plus `<chart>-<project>` for every project that owns a `helm-values.yaml`…
      └─> HelmReleasesService.chartRelease(root: string, directory: string, namespaces: Map<string, string>): HelmRelease [deployment/src/modules/helm-releases/helm-releases.service.ts:92]
         ↳ The release of one chart with its base values alone.
        └─> HelmReleasesService.hasEmptyImageTag(chartDirectory: string, values: string[]): boolean [deployment/src/modules/helm-releases/helm-releases.service.ts:123]
           ↳ Whether the last values file to set `image.tag` leaves it empty.
          └─> HelmReleasesService.readYaml(file: string): unknown [deployment/src/modules/helm-releases/helm-releases.service.ts:169]
             ↳ Reads a YAML file, or `undefined` when it does not exist.
```

**5. `LandCommitCommand.run`** — depth 6 · decorated-method

```text
🚀 LandCommitCommand.run(): Promise<void> [deployment/src/modules/land-commit/land-commit.command.ts:41]
   ↳ Lands the commit and exits with the outcome.
  └─> LandCommitService.run(): Promise<number> [deployment/src/modules/land-commit/land-commit.service.ts:125]
     ↳ Commits the reports and lands them. Returns the exit code.
    └─> LandCommitService.landWhenFree(): LandOutcome [deployment/src/modules/land-commit/land-commit.service.ts:111]
       ↳ Lands the commit if the merge queue is empty.
      └─> LandCommitService.landOn(tip: string): LandOutcome [deployment/src/modules/land-commit/land-commit.service.ts:83]
         ↳ Moves the commit onto `tip` and pushes it.
        └─> LandCommitService.succeeds(command: Command): boolean [deployment/src/modules/land-commit/land-commit.service.ts:118]
           ↳ Runs a command, streaming its output, and reports whether it succeeded.
          └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
             ↳ Runs a command to completion, returning its output and exit code.
```

**6. `LandReleaseCommand.run`** — depth 6 · decorated-method

```text
🚀 LandReleaseCommand.run(): Promise<void> [deployment/src/modules/land-commit/modules/land-release/land-release.command.ts:43]
   ↳ Lands the release commits and exits with the outcome.
  └─> LandReleaseService.run(): Promise<number> [deployment/src/modules/land-commit/modules/land-release/land-release.service.ts:342]
     ↳ Lands the pending release commits, or leaves them to a newer release while the merge queue is busy.
    └─> LandReleaseService.landOrHandOver(): string | undefined [deployment/src/modules/land-commit/modules/land-release/land-release.service.ts:256]
       ↳ Lands the pending commits or hands them over, unless it has to wait.
      └─> LandReleaseService.fetchPending(): string | undefined [deployment/src/modules/land-commit/modules/land-release/land-release.service.ts:85]
         ↳ Fetches the pending release commits, or nothing when all have landed.
        └─> ExecutionService.executeOrThrow(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:371]
           ↳ Runs a command and throws unless it exits 0, as `set -e` would.
          └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
             ↳ Runs a command to completion, returning its output and exit code.
```

**7. `PushImagesCommand.run`** — depth 6 · decorated-method

```text
🚀 PushImagesCommand.run(): Promise<void> [deployment/src/modules/push-images/push-images.command.ts:42]
   ↳ Pushes and tags, and exits with the outcome.
  └─> PushImagesService.run(): Promise<number> [deployment/src/modules/push-images/push-images.service.ts:385]
     ↳ Pushes, then tags. Returns the push's exit code, so a failed push tags nothing.
    └─> PushImagesService.isCurrent({ file, inputs, repository, tag, }: ImageValues): Promise<boolean> [deployment/src/modules/push-images/push-images.service.ts:66]
       ↳ Whether the deployed image was built from the checkout's inputs.
      └─> ImageInputsService.unchangedSince(revision: string, project: string, inputs: readonly string[]): boolean [deployment/src/modules/push-images/modules/image-inputs/image-inputs.service.ts:40]
         ↳ Whether no input changed from `revision` to `HEAD`. A revision this repository lacks counts as a change.
        └─> ImageInputsService.listedBy(args: readonly string[]): string[] | undefined [deployment/src/modules/push-images/modules/image-inputs/image-inputs.service.ts:26]
           ↳ The files a git command lists, or `undefined` when it fails.
          └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
             ↳ Runs a command to completion, returning its output and exit code.
```

**8. `LinkPackagesCommand.run`** — depth ≥ 6 · decorated-method

```text
🚀 LinkPackagesCommand.run(): Promise<void> [deployment/src/modules/release-group/modules/link-packages/link-packages.command.ts:44]
   ↳ Links the release group, and exits with the outcome.
  └─> LinkPackagesService.run(): Promise<number> [deployment/src/modules/release-group/modules/link-packages/link-packages.service.ts:268]
     ↳ Records each published version that has no storage record yet.
    └─> ReleaseGroupService.readPublished(): ReleaseGroupMember[] [deployment/src/modules/release-group/release-group.service.ts:159]
       ↳ Lists the group's members that are not `private`: the ones published to a registry.
      └─> ReleaseGroupService.readGroup(): ReleaseGroupMember[] [deployment/src/modules/release-group/release-group.service.ts:119]
         ↳ Lists each project in the Nx release group.
        └─> NxService.graph(file: string): void [projects/common/processes/src/modules/nx/nx.service.ts:57]
           ↳ Writes the project graph to `file`.
          └─> ExecutionService.requireSuccess(result: ExecutionResult, line: string): string [projects/common/processes/src/modules/execution/execution.service.ts:393]
             ↳ Returns a finished process's stdout, or throws naming the failed command, as `set -e` did in the shell scripts these…
```

**9. `PublishPackagesCommand.run`** — depth ≥ 6 · decorated-method

```text
🚀 PublishPackagesCommand.run(): Promise<void> [deployment/src/modules/release-group/modules/publish-packages/publish-packages.command.ts:44]
   ↳ Publishes and mirrors the release group, and exits with the outcome.
  └─> PublishPackagesService.run(): Promise<number> [deployment/src/modules/release-group/modules/publish-packages/publish-packages.service.ts:304]
     ↳ Publishes to npm, then mirrors, each package GitHub Packages lacks.
    └─> ReleaseGroupService.readPublished(): ReleaseGroupMember[] [deployment/src/modules/release-group/release-group.service.ts:159]
       ↳ Lists the group's members that are not `private`: the ones published to a registry.
      └─> ReleaseGroupService.readGroup(): ReleaseGroupMember[] [deployment/src/modules/release-group/release-group.service.ts:119]
         ↳ Lists each project in the Nx release group.
        └─> NxService.graph(file: string): void [projects/common/processes/src/modules/nx/nx.service.ts:57]
           ↳ Writes the project graph to `file`.
          └─> ExecutionService.requireSuccess(result: ExecutionResult, line: string): string [projects/common/processes/src/modules/execution/execution.service.ts:393]
             ↳ Returns a finished process's stdout, or throws naming the failed command, as `set -e` did in the shell scripts these…
```

**10. `TagCodebaseCommand.run`** — depth 6 · decorated-method

```text
🚀 TagCodebaseCommand.run(_passedParameters: string[], options?: TagCodebaseOptions): Promise<void> [deployment/src/modules/tag-codebase/tag-codebase.command.ts:55]
   ↳ Releases the codebase, and exits with the outcome.
  └─> TagCodebaseService.run(options?: TagCodebaseOptions): Promise<number> [deployment/src/modules/tag-codebase/tag-codebase.service.ts:184]
     ↳ Commits, tags and releases the codebase, then lands the commit if the merge queue is empty. A dry run only previews.
    └─> SemanticReleaseService.readNextRelease(): Promise<NextRelease | undefined> [deployment/src/modules/tag-codebase/modules/semantic-release/semantic-release.service.ts:68]
       ↳ Says what semantic-release would release next, or nothing when no commit asks for a release.
      └─> SemanticReleaseService.describeFailure(error: unknown): string (cycle) [deployment/src/modules/tag-codebase/modules/semantic-release/semantic-release.service.ts:43]
         ↳ Says what failed, listing each failure an aggregate gathers.
        └─> SemanticReleaseService.map(…)(failure: unknown): string (cycle) [deployment/src/modules/tag-codebase/modules/semantic-release/semantic-release.service.ts:48]
          └─> ExecutionService.describeError(error: unknown): string [projects/common/processes/src/modules/execution/execution.service.ts:193]
             ↳ Says what went wrong, from anything a failed step threw.
```

**11. `VersionPackagesCommand.run`** — depth 6 · decorated-method

```text
🚀 VersionPackagesCommand.run(): Promise<void> [deployment/src/modules/version-packages/version-packages.command.ts:44]
   ↳ Versions the release group, and exits with the outcome.
  └─> VersionPackagesService.run(): Promise<number> [deployment/src/modules/version-packages/version-packages.service.ts:96]
     ↳ Brings in earlier releases' commits, then pushes missed tags before versioning, since Nx would otherwise bump an…
    └─> LandReleaseService.tryToLand(): void [deployment/src/modules/land-commit/modules/land-release/land-release.service.ts:377]
       ↳ Lands the pending release commits if the merge queue is empty. Prints a failure, since `run` tries again later.
      └─> LandReleaseService.fetchPending(): string | undefined [deployment/src/modules/land-commit/modules/land-release/land-release.service.ts:85]
         ↳ Fetches the pending release commits, or nothing when all have landed.
        └─> ExecutionService.executeOrThrow(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:371]
           ↳ Runs a command and throws unless it exits 0, as `set -e` would.
          └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
             ↳ Runs a command to completion, returning its output and exit code.
```

**12. `TagPackagesCommand.run`** — depth 5 · decorated-method

```text
🚀 TagPackagesCommand.run(): Promise<void> [deployment/src/modules/tag-packages/tag-packages.command.ts:43]
   ↳ Tags and pushes, and exits with the outcome.
  └─> TagPackagesService.run(): Promise<number> [deployment/src/modules/tag-packages/tag-packages.service.ts:221]
     ↳ Tags and pushes each newly versioned package. Returns the last rejected push's code, or 0.
    └─> ReleaseGroupService.readGroup(): ReleaseGroupMember[] [deployment/src/modules/release-group/release-group.service.ts:119]
       ↳ Lists each project in the Nx release group.
      └─> NxService.graph(file: string): void [projects/common/processes/src/modules/nx/nx.service.ts:57]
         ↳ Writes the project graph to `file`.
        └─> ExecutionService.requireSuccess(result: ExecutionResult, line: string): string [projects/common/processes/src/modules/execution/execution.service.ts:393]
           ↳ Returns a finished process's stdout, or throws naming the failed command, as `set -e` did in the shell scripts these…
```

**13. `PushImagesService.pushWaiting`** — depth 5 · orphan-root

```text
🚀 PushImagesService.pushWaiting(): Promise<number> [deployment/src/modules/push-images/push-images.service.ts:172]
   ↳ Pushes waiting images in turn, emptying the queue on a failure.
  └─> PushImagesService.pushImage(…): Promise<number> [deployment/src/modules/push-images/push-images.service.ts:133]
     ↳ Pushes one image unless released and in the registry, adding its digest to `subjects`. Returns the push's exit code.
    └─> PushImagesService.needsPush(reference: string, dryRun: boolean): boolean [deployment/src/modules/push-images/push-images.service.ts:120]
       ↳ Whether to push an image: not once released and in the registry, nor on a dry run. Says why not.
      └─> PushImagesService.isReleased(reference: string): boolean [deployment/src/modules/push-images/push-images.service.ts:105]
         ↳ Whether an image's version has its release tag.
        └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
           ↳ Runs a command to completion, returning its output and exit code.
```

**14. `main`** — depth 2 · module-bootstrap

```text
🚀 main(): Promise<void> [deployment/src/deployment.main.ts:9]
   ↳ Bootstraps the deployment CLI application.
  └─> createCommandFactoryOptions(options?: CommandLoggingOptions): CommandFactoryOptions [projects/common/observability/src/modules/logger/logger.utilities.ts:15]
     ↳ Builds the options a command line's main file gives `CommandFactory.run`.
```

**15. `transform(…)`** — depth 2 · orphan-root

```text
🚀 transform(…)(…): { name: string; namespace: string; uid: string; finished: boolean; } [deployment/src/modules/helm-releases/modules/cluster-jobs/cluster-jobs.constants.ts:46]
  └─> some(…)({ status: state, type }: { status: string; type: string; }): boolean [deployment/src/modules/helm-releases/modules/cluster-jobs/cluster-jobs.constants.ts:49]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `LandReleaseService.carryEarlierReleases` | 8 | `MainTipService.head`, `LandReleaseService.fetchPending`, `MainTipService.fetchTip`, `LandReleaseService.requireLatest`, `LandReleaseService.landedAfter`, `LandReleaseService.apply`, `LandReleaseService.findLastLanded`, `ExecutionService.executeOrThrow` | `deployment/src/modules/land-commit/modules/land-release/land-release.service.ts:303` |
| `LinkPackagesService.run` | 8 | `LinkPackagesService.readInputs`, `LinkPackagesService.map(…)`, `ReleaseGroupService.readPublished`, `LinkPackagesService.readNewlyPublished`, `ReleaseGroupService.npmRegistry`, `ReleaseGroupService.isRehearsal`, `LinkPackagesService.runInParallel(…)`, `ReleaseGroupService.runInParallel` | `deployment/src/modules/release-group/modules/link-packages/link-packages.service.ts:268` |
| `LinkPackagesService.runInParallel(…)` | 8 | `ReleaseGroupService.specifier`, `LinkPackagesService.packedDigest`, `LinkPackagesService.tarballDigest`, `ReleaseGroupService.isOnNpm`, `rehearsalMessage`, `LinkPackagesService.hasStorageRecord`, `alreadyLinkedMessage`, `LinkPackagesService.createStorageRecord` | `deployment/src/modules/release-group/modules/link-packages/link-packages.service.ts:296` |

<details>
<summary>112 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `PublishPackagesService.run` | 8 | `PublishPackagesService.readInputs`, `ReleaseGroupService.readPublished`, `PublishPackagesService.refuseUnsealedRehearsal`, `PublishPackagesService.prepareMirrors`, `PublishPackagesService.readRemaining`, `PublishPackagesService.publishToNpm`, `PublishPackagesService.runInParallel(…)`, `ReleaseGroupService.runInParallel` | `deployment/src/modules/release-group/modules/publish-packages/publish-packages.service.ts:304` |
| `TagCodebaseService.run` | 8 | `SemanticReleaseService.readNextRelease`, `TagCodebaseService.requireVariable`, `TagCodebaseService.ensureGithubRelease`, `TagCodebaseService.writeRelease`, `TagCodebaseService.commitReleasedFiles`, `releaseCommitMessage`, `TagCodebaseService.pushRelease`, `LandReleaseService.tryToLand` | `deployment/src/modules/tag-codebase/tag-codebase.service.ts:184` |
| `ClusterJobsService.create` | 7 | `ExecutionService.execute`, `ExecutionService.requireSuccess`, `ExecutionService.commandLine`, `ClusterJobsService.find(…)`, `ClusterJobsService.requireNoneRunning`, `ClusterJobsService.clearFinished`, `ExecutionService.executeOrThrow` | `deployment/src/modules/helm-releases/modules/cluster-jobs/cluster-jobs.service.ts:75` |
| `ClusterJobsService.start` | 7 | `ClusterJobsService.selectRelease`, `HelmReleasesService.discover`, `ClusterJobsService.render`, `HelmReleasesService.chartArguments`, `ClusterJobsService.requireNoneRunning`, `ClusterJobsService.create`, `startedJobMessage` | `deployment/src/modules/helm-releases/modules/cluster-jobs/cluster-jobs.service.ts:179` |
| `PushImagesService.pushImage` | 7 | `PushImagesService.readVersion`, `PushImagesService.needsPush`, `pushingMessage`, `ExecutionService.executeAsync`, `pushArguments`, `ExecutionService.stderrOf`, `PushImagesService.readRegistry` | `deployment/src/modules/push-images/push-images.service.ts:133` |
| `LandReleaseService.findLastLanded` | 6 | `LandReleaseService.map(…)`, `ExecutionService.requireSuccess`, `ExecutionService.execute`, `LandReleaseService.map(…)`, `LandReleaseService.filter(…)`, `LandReleaseService.findLast(…)` | `deployment/src/modules/land-commit/modules/land-release/land-release.service.ts:110` |
| `PublishPackagesService.publishToNpm` | 6 | `ReleaseGroupService.npmRegistry`, `authenticationLine`, `ExecutionService.execute`, `PublishPackagesService.flatMap(…)`, `ReleaseGroupService.isRehearsal`, `PublishPackagesService.map(…)` | `deployment/src/modules/release-group/modules/publish-packages/publish-packages.service.ts:142` |
| `PublishPackagesService.runInParallel(…)` | 6 | `PublishPackagesService.mirrorName`, `PublishPackagesService.packRenamed`, `ExecutionService.stderrOf`, `ExecutionService.executeAsync`, `mirroringMessage`, `ReleaseGroupService.specifier` | `deployment/src/modules/release-group/modules/publish-packages/publish-packages.service.ts:320` |
| `TagPackagesService.run` | 6 | `ReleaseGroupService.readGroup`, `TagPackagesService.tagBaselines`, `TagPackagesService.tagNewVersions`, `pushingTagsMessage`, `TagPackagesService.map(…)`, `TagPackagesService.pushWithRetries` | `deployment/src/modules/tag-packages/tag-packages.service.ts:221` |
| `ImageBuildFilesService.run` | 6 | `ReleaseGroupService.readGroup`, `ReleaseGroupService.readManifest`, `ImageBuildFilesService.latestTag`, `ImageBuildFilesService.buildFilesChangedSince`, `bumpedMessage`, `ImageBuildFilesService.writePatchBump` | `deployment/src/modules/version-packages/modules/image-build-files/image-build-files.service.ts:96` |
| `VersionPackagesService.run` | 6 | `VersionPackagesService.pointRemoteAtToken`, `LandReleaseService.tryToLand`, `LandReleaseService.carryEarlierReleases`, `TagPackagesService.run`, `VersionPackagesService.releaseWithoutConfiguration`, `ImageBuildFilesService.run` | `deployment/src/modules/version-packages/version-packages.service.ts:96` |
| `HelmReleasesService.discover` | 5 | `HelmReleasesService.applicationNamespaces`, `HelmReleasesService.chartDirectories`, `HelmReleasesService.map(…)`, `HelmReleasesService.chartRelease`, `HelmReleasesService.projectRelease` | `deployment/src/modules/helm-releases/helm-releases.service.ts:197` |
| `LandReleaseService.hasWaitingRelease` | 5 | `ExecutionService.requireVariable`, `ExecutionService.execute`, `deploymentRunsPath`, `waitingReleasesFilter`, `ExecutionService.stderrOf` | `deployment/src/modules/land-commit/modules/land-release/land-release.service.ts:155` |
| `LandReleaseService.landOnMain` | 5 | `MainTipService.fetchTip`, `LandReleaseService.findLastLanded`, `ExecutionService.executeOrThrow`, `LandReleaseService.apply`, `ExecutionService.execute` | `deployment/src/modules/land-commit/modules/land-release/land-release.service.ts:202` |
| `LandReleaseService.landOrHandOver` | 5 | `LandReleaseService.fetchPending`, `MainTipService.isQueueBusy`, `LandReleaseService.hasWaited`, `LandReleaseService.landOnMain`, `LandReleaseService.hasWaitingRelease` | `deployment/src/modules/land-commit/modules/land-release/land-release.service.ts:256` |
| `ReleaseGroupService.readGroup` | 5 | `NxService.graph`, `ReleaseGroupService.membersFrom`, `NxService.showProjects`, `ReleaseGroupService.releasePatterns`, `ExecutionService.describeError` | `deployment/src/modules/release-group/release-group.service.ts:119` |
| `TagCodebaseService.ensureGithubRelease` | 5 | `TagCodebaseService.requireVariable`, `ReleaseGroupService.readManifest`, `ExecutionService.execute`, `ExecutionService.executeOrThrow`, `TagCodebaseService.readNewestNotes` | `deployment/src/modules/tag-codebase/tag-codebase.service.ts:83` |
| `TagPackagesService.tagBaselines` | 5 | `ReleaseGroupService.readManifest`, `ExecutionService.requireSuccess`, `ExecutionService.execute`, `TagPackagesService.createTag`, `TagPackagesService.parentOfAddition` | `deployment/src/modules/tag-packages/tag-packages.service.ts:162` |
| `HelmRenderService.render` | 4 | `HelmReleasesService.discover`, `HelmReleasesService.chartArguments`, `ExecutionService.requireSuccess`, `HelmService.template` | `deployment/src/modules/helm-releases/modules/helm-render/helm-render.service.ts:33` |
| `LandReleaseService.requireLatest` | 4 | `LandReleaseService.filter(…)`, `ExecutionService.executeOrThrow`, `ExecutionService.execute`, `releasedLaterMessage` | `deployment/src/modules/land-commit/modules/land-release/land-release.service.ts:269` |
| `LandReleaseService.tryToLand` | 4 | `LandReleaseService.fetchPending`, `MainTipService.isQueueBusy`, `LandReleaseService.landOnMain`, `ExecutionService.describeError` | `deployment/src/modules/land-commit/modules/land-release/land-release.service.ts:377` |
| `PushImagesService.isCurrent` | 4 | `PushImagesService.readRegistry`, `ExecutionService.describeError`, `ImageInputsService.unchangedSince`, `keptMessage` | `deployment/src/modules/push-images/push-images.service.ts:66` |
| `PushImagesService.needsPush` | 4 | `PushImagesService.isReleased`, `PushImagesService.registryHas`, `skippedMessage`, `dryRunPushMessage` | `deployment/src/modules/push-images/push-images.service.ts:120` |
| `PushImagesService.readRegistry` | 4 | `ExecutionService.execute`, `unreadableMessage`, `ExecutionService.stderrOf`, `retryingDigestMessage` | `deployment/src/modules/push-images/push-images.service.ts:266` |
| `PushImagesService.run` | 4 | `PushImagesService.readImages`, `PushImagesService.isCurrent`, `PushImagesService.pushImages`, `PushImagesService.writeTags` | `deployment/src/modules/push-images/push-images.service.ts:385` |
| `LinkPackagesService.createStorageRecord` | 4 | `LinkPackagesService.parse`, `ExecutionService.executeAsync`, `linkingMessage`, `ExecutionService.stderrOf` | `deployment/src/modules/release-group/modules/link-packages/link-packages.service.ts:66` |
| `PublishPackagesService.runInParallel(…)` | 4 | `ReleaseGroupService.readManifest`, `PublishPackagesService.mirrorName`, `ExecutionService.executeAsync`, `alreadyMirroredMessage` | `deployment/src/modules/release-group/modules/publish-packages/publish-packages.service.ts:242` |
| `PublishPackagesService.refuseUnsealedRehearsal` | 4 | `ReleaseGroupService.isRehearsal`, `ReleaseGroupService.readManifest`, `ReleaseGroupService.npmRegistry`, `unsealedMessage` | `deployment/src/modules/release-group/modules/publish-packages/publish-packages.service.ts:272` |
| `TagPackagesService.parentOfAddition` | 4 | `TagPackagesService.findLast(…)`, `ExecutionService.requireSuccess`, `ExecutionService.execute`, `noBaselineMessage` | `deployment/src/modules/tag-packages/tag-packages.service.ts:58` |
| `TagPackagesService.pushWithRetries` | 4 | `TagPackagesService.retryDelay`, `ExecutionService.execute`, `retryingMessage`, `TagPackagesService.anonymous` | `deployment/src/modules/tag-packages/tag-packages.service.ts:92` |
| `TagPackagesService.tagNewVersions` | 4 | `ReleaseGroupService.readManifest`, `ExecutionService.execute`, `TagPackagesService.createTag`, `TagPackagesService.releasedCommit` | `deployment/src/modules/tag-packages/tag-packages.service.ts:188` |
| `VersionPackagesService.pointRemoteAtToken` | 4 | `ExecutionService.requireVariable`, `ExecutionService.requireSuccess`, `ExecutionService.execute`, `authenticatedRemote` | `deployment/src/modules/version-packages/version-packages.service.ts:49` |
| `HelmReleasesService.chartDirectories` | 3 | `HelmReleasesService.map(…)`, `HelmReleasesService.map(…)`, `HelmReleasesService.toSorted(…)` | `deployment/src/modules/helm-releases/helm-releases.service.ts:71` |
| `ClusterJobsService.requireNoneRunning` | 3 | `ExecutionService.executeOrThrow`, `ClusterJobsService.find(…)`, `runningJobMessage` | `deployment/src/modules/helm-releases/modules/cluster-jobs/cluster-jobs.service.ts:125` |
| `ClusterJobsService.selectRelease` | 3 | `ClusterJobsService.map(…)`, `ClusterJobsService.filter(…)`, `unknownProjectMessage` | `deployment/src/modules/helm-releases/modules/cluster-jobs/cluster-jobs.service.ts:149` |
| `CopyDataCommand.run` | 3 | `ClusterJobsService.start`, `CopyDataCommand.map(…)`, `ExecutionService.describeError` | `deployment/src/modules/helm-releases/modules/cluster-jobs/modules/copy-data/copy-data.command.ts:101` |
| `HelmLintService.lint` | 3 | `HelmReleasesService.discover`, `HelmService.lint`, `HelmReleasesService.chartArguments` | `deployment/src/modules/helm-releases/modules/helm-lint/helm-lint.service.ts:27` |
| `LandCommitService.commitChanges` | 3 | `ExecutionService.requireSuccess`, `ExecutionService.execute`, `LandCommitService.succeeds` | `deployment/src/modules/land-commit/land-commit.service.ts:44` |
| `LandCommitService.landOn` | 3 | `LandCommitService.succeeds`, `LandCommitService.hasConflicts`, `MainTipService.fetchTip` | `deployment/src/modules/land-commit/land-commit.service.ts:83` |
| `LandCommitService.landWhenFree` | 3 | `MainTipService.isQueueBusy`, `LandCommitService.landOn`, `MainTipService.fetchTip` | `deployment/src/modules/land-commit/land-commit.service.ts:111` |
| `LandReleaseService.hasWaited` | 3 | `LandReleaseService.findLastLanded`, `MainTipService.fetchTip`, `ExecutionService.executeOrThrow` | `deployment/src/modules/land-commit/modules/land-release/land-release.service.ts:144` |
| `LandReleaseService.landedAfter` | 3 | `LandReleaseService.map(…)`, `LandReleaseService.filter(…)`, `ExecutionService.executeOrThrow` | `deployment/src/modules/land-commit/modules/land-release/land-release.service.ts:182` |
| `ReleaseGroupService.runInParallel` | 3 | `ReleaseGroupService.from(…)`, `ReleaseGroupService.flatMap(…)`, `ReleaseGroupService.every(…)` | `deployment/src/modules/release-group/release-group.service.ts:169` |
| `LinkPackagesService.tarballDigest` | 3 | `LinkPackagesService.parse`, `ExecutionService.executeAsync`, `ExecutionService.stderrOf` | `deployment/src/modules/release-group/modules/link-packages/link-packages.service.ts:219` |
| `PublishPackagesService.readRemaining` | 3 | `PublishPackagesService.runInParallel(…)`, `ReleaseGroupService.runInParallel`, `PublishPackagesService.filter(…)` | `deployment/src/modules/release-group/modules/publish-packages/publish-packages.service.ts:234` |
| `SemanticReleaseService.readNextRelease` | 3 | `SemanticReleaseService.loadConfiguration`, `localRepositoryEnvironment`, `SemanticReleaseService.describeFailure` | `deployment/src/modules/tag-codebase/modules/semantic-release/semantic-release.service.ts:68` |
| `TagCodebaseService.commitReleasedFiles` | 3 | `TagCodebaseService.flatMap(…)`, `ExecutionService.executeOrThrow`, `ExecutionService.execute` | `deployment/src/modules/tag-codebase/tag-codebase.service.ts:52` |
| `TagPackagesService.releasedCommit` | 3 | `ExecutionService.requireSuccess`, `ExecutionService.execute`, `ExecutionService.requireVariable` | `deployment/src/modules/tag-packages/tag-packages.service.ts:121` |
| `ImageBuildFilesService.latestTag` | 3 | `ImageBuildFilesService.find(…)`, `ExecutionService.requireSuccess`, `ExecutionService.execute` | `deployment/src/modules/version-packages/modules/image-build-files/image-build-files.service.ts:60` |
| `HelmReleasesService.chartRelease` | 2 | `HelmReleasesService.readYaml`, `HelmReleasesService.hasEmptyImageTag` | `deployment/src/modules/helm-releases/helm-releases.service.ts:92` |
| `HelmReleasesService.projectRelease` | 2 | `HelmReleasesService.readYaml`, `HelmReleasesService.hasEmptyImageTag` | `deployment/src/modules/helm-releases/helm-releases.service.ts:138` |
| `HelmReleasesService.chartArguments` | 2 | `HelmReleasesService.flatMap(…)`, `HelmReleasesService.flatMap(…)` | `deployment/src/modules/helm-releases/helm-releases.service.ts:178` |
| `ClusterJobsService.render` | 2 | `ClusterJobsService.map(…)`, `ExecutionService.executeOrThrow` | `deployment/src/modules/helm-releases/modules/cluster-jobs/cluster-jobs.service.ts:98` |
| `IngestDataCommand.run` | 2 | `ClusterJobsService.start`, `ExecutionService.describeError` | `deployment/src/modules/helm-releases/modules/cluster-jobs/modules/ingest-data/ingest-data.command.ts:74` |
| `HelmLintCommand.run` | 2 | `HelmLintService.lint`, `ExecutionService.describeError` | `deployment/src/modules/helm-releases/modules/helm-lint/helm-lint.command.ts:41` |
| `HelmRenderCommand.run` | 2 | `HelmRenderService.render`, `ExecutionService.describeError` | `deployment/src/modules/helm-releases/modules/helm-render/helm-render.command.ts:53` |
| `MainTipService.fetchTip` | 2 | `ExecutionService.requireSuccess`, `ExecutionService.execute` | `deployment/src/modules/main-tip/main-tip.service.ts:25` |
| `MainTipService.head` | 2 | `ExecutionService.requireSuccess`, `ExecutionService.execute` | `deployment/src/modules/main-tip/main-tip.service.ts:44` |
| `MainTipService.isQueueBusy` | 2 | `ExecutionService.execute`, `ExecutionService.stderrOf` | `deployment/src/modules/main-tip/main-tip.service.ts:54` |
| `LandCommitService.run` | 2 | `LandCommitService.commitChanges`, `LandCommitService.landWhenFree` | `deployment/src/modules/land-commit/land-commit.service.ts:125` |
| `LandCommitCommand.run` | 2 | `LandCommitService.run`, `ExecutionService.describeError` | `deployment/src/modules/land-commit/land-commit.command.ts:41` |
| `LandReleaseService.apply` | 2 | `ExecutionService.execute`, `conflictMessage` | `deployment/src/modules/land-commit/modules/land-release/land-release.service.ts:59` |
| `LandReleaseService.run` | 2 | `LandReleaseService.landOrHandOver`, `ExecutionService.describeError` | `deployment/src/modules/land-commit/modules/land-release/land-release.service.ts:342` |
| `LandReleaseCommand.run` | 2 | `LandReleaseService.run`, `ExecutionService.describeError` | `deployment/src/modules/land-commit/modules/land-release/land-release.command.ts:43` |
| `ImageInputsService.unchangedSince` | 2 | `ImageInputsService.listedBy`, `ImageInputsService.includes` | `deployment/src/modules/push-images/modules/image-inputs/image-inputs.service.ts:40` |
| `PushImagesService.pushImages` | 2 | `PushImagesService.recordSubjects`, `PushImagesService.find(…)` | `deployment/src/modules/push-images/push-images.service.ts:166` |
| `PushImagesService.readImages` | 2 | `PushImagesService.readInputs`, `invalidImageMessage` | `deployment/src/modules/push-images/push-images.service.ts:202` |
| `PushImagesCommand.run` | 2 | `PushImagesService.run`, `ExecutionService.describeError` | `deployment/src/modules/push-images/push-images.command.ts:42` |
| `ReleaseGroupService.isOnNpm` | 2 | `ExecutionService.executeAsync`, `ReleaseGroupService.npmRegistry` | `deployment/src/modules/release-group/release-group.service.ts:82` |
| `ReleaseGroupService.readPublished` | 2 | `ReleaseGroupService.filter(…)`, `ReleaseGroupService.readGroup` | `deployment/src/modules/release-group/release-group.service.ts:159` |
| `LinkPackagesService.hasStorageRecord` | 2 | `ExecutionService.executeAsync`, `LinkPackagesService.some(…)` | `deployment/src/modules/release-group/modules/link-packages/link-packages.service.ts:127` |
| `LinkPackagesService.readNewlyPublished` | 2 | `LinkPackagesService.map(…)`, `LinkPackagesService.filter(…)` | `deployment/src/modules/release-group/modules/link-packages/link-packages.service.ts:201` |
| `LinkPackagesCommand.run` | 2 | `LinkPackagesService.run`, `ExecutionService.describeError` | `deployment/src/modules/release-group/modules/link-packages/link-packages.command.ts:44` |
| `PublishPackagesCommand.run` | 2 | `PublishPackagesService.run`, `ExecutionService.describeError` | `deployment/src/modules/release-group/modules/publish-packages/publish-packages.command.ts:44` |
| `SemanticReleaseService.describeFailure` | 2 | `SemanticReleaseService.map(…)`, `ExecutionService.describeError` | `deployment/src/modules/tag-codebase/modules/semantic-release/semantic-release.service.ts:43` |
| `TagCodebaseCommand.run` | 2 | `TagCodebaseService.run`, `ExecutionService.describeError` | `deployment/src/modules/tag-codebase/tag-codebase.command.ts:55` |
| `TagPackagesCommand.run` | 2 | `TagPackagesService.run`, `ExecutionService.describeError` | `deployment/src/modules/tag-packages/tag-packages.command.ts:43` |
| `ImageBuildFilesService.buildFilesChangedSince` | 2 | `ExecutionService.requireSuccess`, `ExecutionService.execute` | `deployment/src/modules/version-packages/modules/image-build-files/image-build-files.service.ts:40` |
| `VersionPackagesCommand.run` | 2 | `VersionPackagesService.run`, `ExecutionService.describeError` | `deployment/src/modules/version-packages/version-packages.command.ts:44` |
| `HelmReleasesService.applicationNamespaces` | 1 | `HelmReleasesService.readYaml` | `deployment/src/modules/helm-releases/helm-releases.service.ts:44` |
| `HelmReleasesService.hasEmptyImageTag` | 1 | `HelmReleasesService.readYaml` | `deployment/src/modules/helm-releases/helm-releases.service.ts:123` |
| `transform(…)` | 1 | `some(…)` | `deployment/src/modules/helm-releases/modules/cluster-jobs/cluster-jobs.constants.ts:46` |
| `ClusterJobsService.clearFinished` | 1 | `ExecutionService.executeOrThrow` | `deployment/src/modules/helm-releases/modules/cluster-jobs/cluster-jobs.service.ts:46` |
| `LandCommitService.hasConflicts` | 1 | `ExecutionService.execute` | `deployment/src/modules/land-commit/land-commit.service.ts:71` |
| `LandCommitService.succeeds` | 1 | `ExecutionService.execute` | `deployment/src/modules/land-commit/land-commit.service.ts:118` |
| `LandReleaseService.fetchPending` | 1 | `ExecutionService.executeOrThrow` | `deployment/src/modules/land-commit/modules/land-release/land-release.service.ts:85` |
| `ImageInputsService.includes` | 1 | `ImageInputsService.some(…)` | `deployment/src/modules/push-images/modules/image-inputs/image-inputs.service.ts:19` |
| `ImageInputsService.listedBy` | 1 | `ExecutionService.execute` | `deployment/src/modules/push-images/modules/image-inputs/image-inputs.service.ts:26` |
| `PushImagesService.isReleased` | 1 | `ExecutionService.execute` | `deployment/src/modules/push-images/push-images.service.ts:105` |
| `PushImagesService.pushWaiting` | 1 | `PushImagesService.pushImage` | `deployment/src/modules/push-images/push-images.service.ts:172` |
| `PushImagesService.readVersion` | 1 | `invalidVersionMessage` | `deployment/src/modules/push-images/push-images.service.ts:306` |
| `PushImagesService.registryHas` | 1 | `ExecutionService.execute` | `deployment/src/modules/push-images/push-images.service.ts:344` |
| `PushImagesService.writeTags` | 1 | `PushImagesService.readVersion` | `deployment/src/modules/push-images/push-images.service.ts:357` |
| `ReleaseGroupService.membersFrom` | 1 | `ReleaseGroupService.map(…)` | `deployment/src/modules/release-group/release-group.service.ts:49` |
| `ReleaseGroupService.isRehearsal` | 1 | `ReleaseGroupService.npmRegistry` | `deployment/src/modules/release-group/release-group.service.ts:99` |
| `ReleaseGroupService.filter(…)` | 1 | `ReleaseGroupService.readManifest` | `deployment/src/modules/release-group/release-group.service.ts:161` |
| `ReleaseGroupService.from(…)` | 1 | `ExecutionService.describeError` | `deployment/src/modules/release-group/release-group.service.ts:178` |
| `ReleaseGroupService.specifier` | 1 | `ReleaseGroupService.readManifest` | `deployment/src/modules/release-group/release-group.service.ts:203` |
| `LinkPackagesService.packedDigest` | 1 | `ExecutionService.executeAsync` | `deployment/src/modules/release-group/modules/link-packages/link-packages.service.ts:152` |
| `LinkPackagesService.readInputs` | 1 | `LinkPackagesService.read` | `deployment/src/modules/release-group/modules/link-packages/link-packages.service.ts:185` |
| `LinkPackagesService.read` | 1 | `ExecutionService.requireVariable` | `deployment/src/modules/release-group/modules/link-packages/link-packages.service.ts:186` |
| `PublishPackagesService.packRenamed` | 1 | `ExecutionService.executeAsync` | `deployment/src/modules/release-group/modules/publish-packages/publish-packages.service.ts:69` |
| `PublishPackagesService.prepareMirrors` | 1 | `authenticationLine` | `deployment/src/modules/release-group/modules/publish-packages/publish-packages.service.ts:121` |
| `PublishPackagesService.readInputs` | 1 | `ExecutionService.requireVariable` | `deployment/src/modules/release-group/modules/publish-packages/publish-packages.service.ts:201` |
| `SemanticReleaseService.map(…)` | 1 | `SemanticReleaseService.describeFailure` | `deployment/src/modules/tag-codebase/modules/semantic-release/semantic-release.service.ts:48` |
| `TagCodebaseService.pushRelease` | 1 | `ExecutionService.executeOrThrow` | `deployment/src/modules/tag-codebase/tag-codebase.service.ts:115` |
| `TagCodebaseService.requireVariable` | 1 | `ExecutionService.requireVariable` | `deployment/src/modules/tag-codebase/tag-codebase.service.ts:147` |
| `TagCodebaseService.writeRelease` | 1 | `ReleaseGroupService.readManifest` | `deployment/src/modules/tag-codebase/tag-codebase.service.ts:155` |
| `TagPackagesService.createTag` | 1 | `ExecutionService.execute` | `deployment/src/modules/tag-packages/tag-packages.service.ts:46` |
| `ImageBuildFilesService.writePatchBump` | 1 | `noVersionLineMessage` | `deployment/src/modules/version-packages/modules/image-build-files/image-build-files.service.ts:77` |
| `VersionPackagesService.releaseWithoutConfiguration` | 1 | `ExecutionService.execute` | `deployment/src/modules/version-packages/version-packages.service.ts:75` |
| `main` | 1 | `createCommandFactoryOptions` | `deployment/src/deployment.main.ts:9` |

</details>
<!-- callidescope:end -->
