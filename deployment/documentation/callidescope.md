<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `deployment`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 247 |
| Files | 89 |
| Calls traced | 360 |
| Call stacks | 16 |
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
  └─> ClusterJobsService.start(job: ClusterJob, root?: string): string [deployment/src/modules/helm-releases/modules/cluster-jobs/cluster-jobs.service.ts:183]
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

**2. `GrowVolumeCommand.run`** — depth 6 · decorated-method

```text
🚀 GrowVolumeCommand.run(_passedParameters: string[], { dryRun }?: GrowVolumeOptions): Promise<void> [deployment/src/modules/helm-releases/modules/cluster-jobs/modules/grow-volume/grow-volume.command.ts:53]
   ↳ Grows the volume and prints its size, or exits 1 saying why not.
  └─> GrowVolumeService.check(): PostgresVolume [deployment/src/modules/helm-releases/modules/cluster-jobs/modules/grow-volume/grow-volume.service.ts:179]
     ↳ Measures the volume, and stops nothing.
    └─> GrowVolumeService.readVolume(): PostgresVolume [deployment/src/modules/helm-releases/modules/cluster-jobs/modules/grow-volume/grow-volume.service.ts:127]
       ↳ Measures the volume, in the claim's words and in the filesystem's.
      └─> GrowVolumeService.read(...resources: string[]): unknown [deployment/src/modules/helm-releases/modules/cluster-jobs/modules/grow-volume/grow-volume.service.ts:122]
         ↳ Reads resources as JSON.
        └─> GrowVolumeService.kubectl(...given: string[]): string [deployment/src/modules/helm-releases/modules/cluster-jobs/modules/grow-volume/grow-volume.service.ts:92]
           ↳ Runs `kubectl` in the cluster's namespace, and throws when it fails.
          └─> ExecutionService.requireSuccess(result: ExecutionResult, line: string): string [projects/common/processes/src/modules/execution/execution.service.ts:393]
             ↳ Returns a finished process's stdout, or throws naming the failed command, as `set -e` did in the shell scripts these…
```

**3. `IngestDataCommand.run`** — depth 6 · decorated-method

```text
🚀 IngestDataCommand.run(passedParameters: string[], options?: IngestDataOptions): Promise<void> [deployment/src/modules/helm-releases/modules/cluster-jobs/modules/ingest-data/ingest-data.command.ts:74]
   ↳ Starts the Job and prints how to follow it, or exits 1 saying why not.
  └─> ClusterJobsService.start(job: ClusterJob, root?: string): string [deployment/src/modules/helm-releases/modules/cluster-jobs/cluster-jobs.service.ts:183]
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

<details>
<summary>13 more call stacks</summary>

**4. `HelmLintCommand.run`** — depth 6 · decorated-method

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

**5. `HelmRenderCommand.run`** — depth 6 · decorated-method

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

**6. `LandCommitCommand.run`** — depth 6 · decorated-method

```text
🚀 LandCommitCommand.run(): Promise<void> [deployment/src/modules/land-commit/land-commit.command.ts:43]
   ↳ Lands the commit and exits with the outcome.
  └─> LandCommitService.run(): Promise<number> [deployment/src/modules/land-commit/land-commit.service.ts:178]
     ↳ Commits the reports and lands them. Returns the exit code.
    └─> LandCommitService.landWhenFree(): LandOutcome [deployment/src/modules/land-commit/land-commit.service.ts:117]
       ↳ Lands the commit if no merge or release is under way.
      └─> LandCommitService.releaseOf(tip: string): ReleaseState [deployment/src/modules/land-commit/land-commit.service.ts:135]
         ↳ How the tip's release stands. One not listed yet is running, unless the tip's message skipped it.
        └─> LandCommitService.skipsWorkflows(commit: string): boolean [deployment/src/modules/land-commit/land-commit.service.ts:164]
           ↳ Whether the commit's message keeps GitHub from starting any workflow.
          └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
             ↳ Runs a command to completion, returning its output and exit code.
```

**7. `PushImagesCommand.run`** — depth 6 · decorated-method

```text
🚀 PushImagesCommand.run(): Promise<void> [deployment/src/modules/push-images/push-images.command.ts:43]
   ↳ Pushes and tags, and exits with the outcome.
  └─> PushImagesService.run(): Promise<number> [deployment/src/modules/push-images/push-images.service.ts:388]
     ↳ Pushes, then tags, or steps aside when `main` moved. Returns the push's exit code, so a failed push tags nothing.
    └─> PushImagesService.isCurrent({ file, inputs, repository, tag, }: ImageValues): Promise<boolean> [deployment/src/modules/push-images/push-images.service.ts:69]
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
  └─> TagCodebaseService.run(options?: TagCodebaseOptions): Promise<number> [deployment/src/modules/tag-codebase/tag-codebase.service.ts:38]
     ↳ Runs semantic-release once the merge queue is empty, unless `main` moved. A dry run only previews, without waiting.
    └─> SemanticReleaseService.release(options?: ReleaseOptions): Promise<boolean> [deployment/src/modules/tag-codebase/modules/semantic-release/semantic-release.service.ts:67]
       ↳ Runs semantic-release over the release configuration, with Husky's hooks off, and says whether it finished.
      └─> SemanticReleaseService.describeFailure(error: unknown): string (cycle) [deployment/src/modules/tag-codebase/modules/semantic-release/semantic-release.service.ts:42]
         ↳ Says what failed, listing each failure an aggregate gathers.
        └─> SemanticReleaseService.map(…)(failure: unknown): string (cycle) [deployment/src/modules/tag-codebase/modules/semantic-release/semantic-release.service.ts:47]
          └─> ExecutionService.describeError(error: unknown): string [projects/common/processes/src/modules/execution/execution.service.ts:193]
             ↳ Says what went wrong, from anything a failed step threw.
```

**11. `VersionPackagesCommand.run`** — depth 6 · decorated-method

```text
🚀 VersionPackagesCommand.run(): Promise<void> [deployment/src/modules/version-packages/version-packages.command.ts:45]
   ↳ Versions the release group, and exits with the outcome.
  └─> VersionPackagesService.run(): Promise<number> [deployment/src/modules/version-packages/version-packages.service.ts:96]
     ↳ Pushes missed tags before versioning, since Nx would otherwise bump an untagged version again.
    └─> TagPackagesService.run(): Promise<number> [deployment/src/modules/tag-packages/tag-packages.service.ts:267]
       ↳ Commits leftover versions, then tags and pushes each newly versioned package.
      └─> TagPackagesService.commitLeftoverVersions(): LeftoverOutcome [deployment/src/modules/tag-packages/tag-packages.service.ts:56]
         ↳ Commits and pushes any versions semantic-release left uncommitted.
        └─> TagPackagesService.mustStream(executable: string, args: readonly string[]): void [deployment/src/modules/tag-packages/tag-packages.service.ts:114]
           ↳ Streams a command, failing the step when it fails.
          └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
             ↳ Runs a command to completion, returning its output and exit code.
```

**12. `TagPackagesCommand.run`** — depth 5 · decorated-method

```text
🚀 TagPackagesCommand.run(): Promise<void> [deployment/src/modules/tag-packages/tag-packages.command.ts:44]
   ↳ Commits leftover versions, tags, and pushes, and exits with the outcome.
  └─> TagPackagesService.run(): Promise<number> [deployment/src/modules/tag-packages/tag-packages.service.ts:267]
     ↳ Commits leftover versions, then tags and pushes each newly versioned package.
    └─> TagPackagesService.commitLeftoverVersions(): LeftoverOutcome [deployment/src/modules/tag-packages/tag-packages.service.ts:56]
       ↳ Commits and pushes any versions semantic-release left uncommitted.
      └─> TagPackagesService.mustStream(executable: string, args: readonly string[]): void [deployment/src/modules/tag-packages/tag-packages.service.ts:114]
         ↳ Streams a command, failing the step when it fails.
        └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
           ↳ Runs a command to completion, returning its output and exit code.
```

**13. `PushImagesService.pushWaiting`** — depth 5 · orphan-root

```text
🚀 PushImagesService.pushWaiting(): Promise<number> [deployment/src/modules/push-images/push-images.service.ts:175]
   ↳ Pushes waiting images in turn, emptying the queue on a failure.
  └─> PushImagesService.pushImage(…): Promise<number> [deployment/src/modules/push-images/push-images.service.ts:136]
     ↳ Pushes one image unless released and in the registry, adding its digest to `subjects`. Returns the push's exit code.
    └─> PushImagesService.needsPush(reference: string, dryRun: boolean): boolean [deployment/src/modules/push-images/push-images.service.ts:123]
       ↳ Whether to push an image: not once released and in the registry, nor on a dry run. Says why not.
      └─> PushImagesService.isReleased(reference: string): boolean [deployment/src/modules/push-images/push-images.service.ts:108]
         ↳ Whether an image's version has its release tag. One without it may hold older code, from a run that stepped aside.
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
🚀 transform(…)(…): { finished: boolean; name: string; namespace: string; uid: string; } [deployment/src/modules/helm-releases/modules/cluster-jobs/cluster-jobs.constants.ts:40]
  └─> some(…)({ status: state, type }: { status: string; type: string; }): boolean [deployment/src/modules/helm-releases/modules/cluster-jobs/cluster-jobs.constants.ts:42]
```

**16. `transform(…)`** — depth 2 · orphan-root

```text
🚀 transform(…)(…): string[] [deployment/src/modules/helm-releases/modules/cluster-jobs/modules/grow-volume/grow-volume.constants.ts:118]
  └─> map(…)(…): string [deployment/src/modules/helm-releases/modules/cluster-jobs/modules/grow-volume/grow-volume.constants.ts:123]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `LinkPackagesService.run` | 8 | `LinkPackagesService.readInputs`, `LinkPackagesService.map(…)`, `ReleaseGroupService.readPublished`, `LinkPackagesService.readNewlyPublished`, `ReleaseGroupService.npmRegistry`, `ReleaseGroupService.isRehearsal`, `LinkPackagesService.runInParallel(…)`, `ReleaseGroupService.runInParallel` | `deployment/src/modules/release-group/modules/link-packages/link-packages.service.ts:268` |
| `LinkPackagesService.runInParallel(…)` | 8 | `ReleaseGroupService.specifier`, `LinkPackagesService.packedDigest`, `LinkPackagesService.tarballDigest`, `ReleaseGroupService.isOnNpm`, `rehearsalMessage`, `LinkPackagesService.hasStorageRecord`, `alreadyLinkedMessage`, `LinkPackagesService.createStorageRecord` | `deployment/src/modules/release-group/modules/link-packages/link-packages.service.ts:296` |
| `PublishPackagesService.run` | 8 | `PublishPackagesService.readInputs`, `ReleaseGroupService.readPublished`, `PublishPackagesService.refuseUnsealedRehearsal`, `PublishPackagesService.prepareMirrors`, `PublishPackagesService.readRemaining`, `PublishPackagesService.publishToNpm`, `PublishPackagesService.runInParallel(…)`, `ReleaseGroupService.runInParallel` | `deployment/src/modules/release-group/modules/publish-packages/publish-packages.service.ts:304` |

<details>
<summary>114 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `GrowVolumeCommand.run` | 7 | `GrowVolumeService.check`, `isGrown`, `grownMessage`, `readyMessage`, `GrowVolumeService.grow`, `GrowVolumeService.confirm`, `ExecutionService.describeError` | `deployment/src/modules/helm-releases/modules/cluster-jobs/modules/grow-volume/grow-volume.command.ts:53` |
| `PushImagesService.pushImage` | 7 | `PushImagesService.readVersion`, `PushImagesService.needsPush`, `pushingMessage`, `ExecutionService.executeAsync`, `pushArguments`, `ExecutionService.stderrOf`, `PushImagesService.readRegistry` | `deployment/src/modules/push-images/push-images.service.ts:136` |
| `PushImagesService.run` | 7 | `PushImagesService.readImages`, `MainTipService.head`, `MainTipService.fetchTip`, `MainTipService.stepAsideFrom`, `PushImagesService.isCurrent`, `PushImagesService.pushImages`, `PushImagesService.writeTags` | `deployment/src/modules/push-images/push-images.service.ts:388` |
| `TagPackagesService.run` | 7 | `TagPackagesService.commitLeftoverVersions`, `ReleaseGroupService.readGroup`, `TagPackagesService.tagBaselines`, `TagPackagesService.tagNewVersions`, `pushingMessage`, `TagPackagesService.map(…)`, `TagPackagesService.pushWithRetries` | `deployment/src/modules/tag-packages/tag-packages.service.ts:267` |
| `VersionPackagesService.run` | 7 | `VersionPackagesService.pointRemoteAtToken`, `MainTipService.head`, `MainTipService.fetchTip`, `MainTipService.stepAsideFrom`, `TagPackagesService.run`, `VersionPackagesService.releaseWithoutConfiguration`, `ImageBuildFilesService.run` | `deployment/src/modules/version-packages/version-packages.service.ts:96` |
| `ClusterJobsService.start` | 6 | `ClusterJobsService.selectRelease`, `HelmReleasesService.discover`, `ClusterJobsService.render`, `HelmReleasesService.chartArguments`, `ClusterJobsService.create`, `startedJobMessage` | `deployment/src/modules/helm-releases/modules/cluster-jobs/cluster-jobs.service.ts:183` |
| `PublishPackagesService.publishToNpm` | 6 | `ReleaseGroupService.npmRegistry`, `authenticationLine`, `ExecutionService.execute`, `PublishPackagesService.flatMap(…)`, `ReleaseGroupService.isRehearsal`, `PublishPackagesService.map(…)` | `deployment/src/modules/release-group/modules/publish-packages/publish-packages.service.ts:142` |
| `PublishPackagesService.runInParallel(…)` | 6 | `PublishPackagesService.mirrorName`, `PublishPackagesService.packRenamed`, `ExecutionService.stderrOf`, `ExecutionService.executeAsync`, `mirroringMessage`, `ReleaseGroupService.specifier` | `deployment/src/modules/release-group/modules/publish-packages/publish-packages.service.ts:320` |
| `TagPackagesService.commitLeftoverVersions` | 6 | `TagPackagesService.mustStream`, `TagPackagesService.versionedFiles`, `ExecutionService.execute`, `MainTipService.head`, `MainTipService.fetchTip`, `MainTipService.stepAsideFrom` | `deployment/src/modules/tag-packages/tag-packages.service.ts:56` |
| `ImageBuildFilesService.run` | 6 | `ReleaseGroupService.readGroup`, `ReleaseGroupService.readManifest`, `ImageBuildFilesService.latestTag`, `ImageBuildFilesService.buildFilesChangedSince`, `bumpedMessage`, `ImageBuildFilesService.writePatchBump` | `deployment/src/modules/version-packages/modules/image-build-files/image-build-files.service.ts:96` |
| `HelmReleasesService.discover` | 5 | `HelmReleasesService.applicationNamespaces`, `HelmReleasesService.chartDirectories`, `HelmReleasesService.map(…)`, `HelmReleasesService.chartRelease`, `HelmReleasesService.projectRelease` | `deployment/src/modules/helm-releases/helm-releases.service.ts:197` |
| `ClusterJobsService.create` | 5 | `ExecutionService.execute`, `ExecutionService.requireSuccess`, `ExecutionService.commandLine`, `ClusterJobsService.clearFinished`, `ExecutionService.executeOrThrow` | `deployment/src/modules/helm-releases/modules/cluster-jobs/cluster-jobs.service.ts:87` |
| `GrowVolumeService.expand` | 5 | `GrowVolumeService.map(…)`, `GrowVolumeService.filter(…)`, `GrowVolumeService.read`, `GrowVolumeService.hibernate`, `GrowVolumeService.waitFor` | `deployment/src/modules/helm-releases/modules/cluster-jobs/modules/grow-volume/grow-volume.service.ts:56` |
| `GrowVolumeService.listWork` | 5 | `GrowVolumeService.read`, `GrowVolumeService.runInPostgres`, `GrowVolumeService.map(…)`, `ClusterJobsService.listRunning`, `GrowVolumeService.map(…)` | `deployment/src/modules/helm-releases/modules/cluster-jobs/modules/grow-volume/grow-volume.service.ts:102` |
| `GrowVolumeService.check` | 5 | `GrowVolumeService.read`, `GrowVolumeService.readVolume`, `isGrown`, `GrowVolumeService.listWork`, `busyMessage` | `deployment/src/modules/helm-releases/modules/cluster-jobs/modules/grow-volume/grow-volume.service.ts:179` |
| `GrowVolumeService.grow` | 5 | `GrowVolumeService.expand`, `ExecutionService.describeError`, `GrowVolumeService.start`, `stoppedMessage`, `failedMessage` | `deployment/src/modules/helm-releases/modules/cluster-jobs/modules/grow-volume/grow-volume.service.ts:209` |
| `LandCommitService.releaseOf` | 5 | `ExecutionService.requireVariable`, `ExecutionService.execute`, `deploymentRunsPath`, `ExecutionService.stderrOf`, `LandCommitService.skipsWorkflows` | `deployment/src/modules/land-commit/land-commit.service.ts:135` |
| `ReleaseGroupService.readGroup` | 5 | `NxService.graph`, `ReleaseGroupService.membersFrom`, `NxService.showProjects`, `ReleaseGroupService.releasePatterns`, `ExecutionService.describeError` | `deployment/src/modules/release-group/release-group.service.ts:119` |
| `TagCodebaseService.run` | 5 | `SemanticReleaseService.release`, `MainTipService.head`, `MainTipService.hasMovedAfterQueueWait`, `MainTipService.stepAsideFrom`, `MainTipService.fetchTip` | `deployment/src/modules/tag-codebase/tag-codebase.service.ts:38` |
| `TagPackagesService.tagBaselines` | 5 | `ReleaseGroupService.readManifest`, `ExecutionService.requireSuccess`, `ExecutionService.execute`, `TagPackagesService.createTag`, `TagPackagesService.parentOfAddition` | `deployment/src/modules/tag-packages/tag-packages.service.ts:201` |
| `GrowVolumeService.confirm` | 4 | `GrowVolumeService.readVolume`, `isGrown`, `notGrownMessage`, `grewMessage` | `deployment/src/modules/helm-releases/modules/cluster-jobs/modules/grow-volume/grow-volume.service.ts:194` |
| `HelmRenderService.render` | 4 | `HelmReleasesService.discover`, `HelmReleasesService.chartArguments`, `ExecutionService.requireSuccess`, `HelmService.template` | `deployment/src/modules/helm-releases/modules/helm-render/helm-render.service.ts:33` |
| `LandCommitService.landWhenFree` | 4 | `MainTipService.isQueueBusy`, `MainTipService.fetchTip`, `LandCommitService.releaseOf`, `LandCommitService.landOn` | `deployment/src/modules/land-commit/land-commit.service.ts:117` |
| `PushImagesService.isCurrent` | 4 | `PushImagesService.readRegistry`, `ExecutionService.describeError`, `ImageInputsService.unchangedSince`, `keptMessage` | `deployment/src/modules/push-images/push-images.service.ts:69` |
| `PushImagesService.needsPush` | 4 | `PushImagesService.isReleased`, `PushImagesService.registryHas`, `skippedMessage`, `dryRunPushMessage` | `deployment/src/modules/push-images/push-images.service.ts:123` |
| `PushImagesService.readRegistry` | 4 | `ExecutionService.execute`, `unreadableMessage`, `ExecutionService.stderrOf`, `retryingDigestMessage` | `deployment/src/modules/push-images/push-images.service.ts:269` |
| `LinkPackagesService.createStorageRecord` | 4 | `LinkPackagesService.parse`, `ExecutionService.executeAsync`, `linkingMessage`, `ExecutionService.stderrOf` | `deployment/src/modules/release-group/modules/link-packages/link-packages.service.ts:66` |
| `PublishPackagesService.runInParallel(…)` | 4 | `ReleaseGroupService.readManifest`, `PublishPackagesService.mirrorName`, `ExecutionService.executeAsync`, `alreadyMirroredMessage` | `deployment/src/modules/release-group/modules/publish-packages/publish-packages.service.ts:242` |
| `PublishPackagesService.refuseUnsealedRehearsal` | 4 | `ReleaseGroupService.isRehearsal`, `ReleaseGroupService.readManifest`, `ReleaseGroupService.npmRegistry`, `unsealedMessage` | `deployment/src/modules/release-group/modules/publish-packages/publish-packages.service.ts:272` |
| `TagPackagesService.parentOfAddition` | 4 | `TagPackagesService.findLast(…)`, `ExecutionService.requireSuccess`, `ExecutionService.execute`, `noBaselineMessage` | `deployment/src/modules/tag-packages/tag-packages.service.ts:127` |
| `TagPackagesService.pushWithRetries` | 4 | `TagPackagesService.retryDelay`, `ExecutionService.execute`, `retryingMessage`, `TagPackagesService.anonymous` | `deployment/src/modules/tag-packages/tag-packages.service.ts:161` |
| `VersionPackagesService.pointRemoteAtToken` | 4 | `ExecutionService.requireVariable`, `ExecutionService.requireSuccess`, `ExecutionService.execute`, `authenticatedRemote` | `deployment/src/modules/version-packages/version-packages.service.ts:49` |
| `HelmReleasesService.chartDirectories` | 3 | `HelmReleasesService.map(…)`, `HelmReleasesService.map(…)`, `HelmReleasesService.toSorted(…)` | `deployment/src/modules/helm-releases/helm-releases.service.ts:71` |
| `ClusterJobsService.selectRelease` | 3 | `ClusterJobsService.map(…)`, `ClusterJobsService.filter(…)`, `unknownProjectMessage` | `deployment/src/modules/helm-releases/modules/cluster-jobs/cluster-jobs.service.ts:133` |
| `ClusterJobsService.listRunning` | 3 | `ExecutionService.executeOrThrow`, `ClusterJobsService.map(…)`, `ClusterJobsService.filter(…)` | `deployment/src/modules/helm-releases/modules/cluster-jobs/cluster-jobs.service.ts:162` |
| `CopyDataCommand.run` | 3 | `ClusterJobsService.start`, `CopyDataCommand.map(…)`, `ExecutionService.describeError` | `deployment/src/modules/helm-releases/modules/cluster-jobs/modules/copy-data/copy-data.command.ts:101` |
| `GrowVolumeService.kubectl` | 3 | `ExecutionService.requireSuccess`, `ExecutionService.execute`, `ExecutionService.commandLine` | `deployment/src/modules/helm-releases/modules/cluster-jobs/modules/grow-volume/grow-volume.service.ts:92` |
| `HelmLintService.lint` | 3 | `HelmReleasesService.discover`, `HelmService.lint`, `HelmReleasesService.chartArguments` | `deployment/src/modules/helm-releases/modules/helm-lint/helm-lint.service.ts:27` |
| `MainTipService.stepAsideFrom` | 3 | `ExecutionService.requireVariable`, `ExecutionService.execute`, `superseded` | `deployment/src/modules/main-tip/main-tip.service.ts:121` |
| `LandCommitService.commitChanges` | 3 | `ExecutionService.requireSuccess`, `ExecutionService.execute`, `LandCommitService.succeeds` | `deployment/src/modules/land-commit/land-commit.service.ts:50` |
| `LandCommitService.landOn` | 3 | `LandCommitService.succeeds`, `LandCommitService.hasConflicts`, `MainTipService.fetchTip` | `deployment/src/modules/land-commit/land-commit.service.ts:89` |
| `ReleaseGroupService.runInParallel` | 3 | `ReleaseGroupService.from(…)`, `ReleaseGroupService.flatMap(…)`, `ReleaseGroupService.every(…)` | `deployment/src/modules/release-group/release-group.service.ts:169` |
| `LinkPackagesService.tarballDigest` | 3 | `LinkPackagesService.parse`, `ExecutionService.executeAsync`, `ExecutionService.stderrOf` | `deployment/src/modules/release-group/modules/link-packages/link-packages.service.ts:219` |
| `PublishPackagesService.readRemaining` | 3 | `PublishPackagesService.runInParallel(…)`, `ReleaseGroupService.runInParallel`, `PublishPackagesService.filter(…)` | `deployment/src/modules/release-group/modules/publish-packages/publish-packages.service.ts:234` |
| `TagPackagesService.tagNewVersions` | 3 | `ReleaseGroupService.readManifest`, `ExecutionService.execute`, `TagPackagesService.createTag` | `deployment/src/modules/tag-packages/tag-packages.service.ts:227` |
| `ImageBuildFilesService.latestTag` | 3 | `ImageBuildFilesService.find(…)`, `ExecutionService.requireSuccess`, `ExecutionService.execute` | `deployment/src/modules/version-packages/modules/image-build-files/image-build-files.service.ts:60` |
| `HelmReleasesService.chartRelease` | 2 | `HelmReleasesService.readYaml`, `HelmReleasesService.hasEmptyImageTag` | `deployment/src/modules/helm-releases/helm-releases.service.ts:92` |
| `HelmReleasesService.projectRelease` | 2 | `HelmReleasesService.readYaml`, `HelmReleasesService.hasEmptyImageTag` | `deployment/src/modules/helm-releases/helm-releases.service.ts:138` |
| `HelmReleasesService.chartArguments` | 2 | `HelmReleasesService.flatMap(…)`, `HelmReleasesService.flatMap(…)` | `deployment/src/modules/helm-releases/helm-releases.service.ts:178` |
| `ClusterJobsService.clearFinished` | 2 | `ExecutionService.executeOrThrow`, `runningJobMessage` | `deployment/src/modules/helm-releases/modules/cluster-jobs/cluster-jobs.service.ts:46` |
| `ClusterJobsService.render` | 2 | `ClusterJobsService.map(…)`, `ExecutionService.executeOrThrow` | `deployment/src/modules/helm-releases/modules/cluster-jobs/cluster-jobs.service.ts:107` |
| `transform(…)` | 2 | `map(…)`, `filter(…)` | `deployment/src/modules/helm-releases/modules/cluster-jobs/modules/grow-volume/grow-volume.constants.ts:118` |
| `GrowVolumeService.readVolume` | 2 | `GrowVolumeService.read`, `GrowVolumeService.runInPostgres` | `deployment/src/modules/helm-releases/modules/cluster-jobs/modules/grow-volume/grow-volume.service.ts:127` |
| `GrowVolumeService.start` | 2 | `GrowVolumeService.hibernate`, `GrowVolumeService.waitFor` | `deployment/src/modules/helm-releases/modules/cluster-jobs/modules/grow-volume/grow-volume.service.ts:152` |
| `IngestDataCommand.run` | 2 | `ClusterJobsService.start`, `ExecutionService.describeError` | `deployment/src/modules/helm-releases/modules/cluster-jobs/modules/ingest-data/ingest-data.command.ts:74` |
| `HelmLintCommand.run` | 2 | `HelmLintService.lint`, `ExecutionService.describeError` | `deployment/src/modules/helm-releases/modules/helm-lint/helm-lint.command.ts:41` |
| `HelmRenderCommand.run` | 2 | `HelmRenderService.render`, `ExecutionService.describeError` | `deployment/src/modules/helm-releases/modules/helm-render/helm-render.command.ts:53` |
| `MainTipService.fetchTip` | 2 | `ExecutionService.execute`, `ExecutionService.stderrOf` | `deployment/src/modules/main-tip/main-tip.service.ts:49` |
| `MainTipService.hasMovedAfterQueueWait` | 2 | `MainTipService.isQueueBusy`, `MainTipService.fetchTip` | `deployment/src/modules/main-tip/main-tip.service.ts:71` |
| `MainTipService.head` | 2 | `ExecutionService.requireSuccess`, `ExecutionService.execute` | `deployment/src/modules/main-tip/main-tip.service.ts:89` |
| `MainTipService.isQueueBusy` | 2 | `ExecutionService.execute`, `ExecutionService.stderrOf` | `deployment/src/modules/main-tip/main-tip.service.ts:99` |
| `LandCommitService.run` | 2 | `LandCommitService.commitChanges`, `LandCommitService.landWhenFree` | `deployment/src/modules/land-commit/land-commit.service.ts:178` |
| `LandCommitCommand.run` | 2 | `LandCommitService.run`, `ExecutionService.describeError` | `deployment/src/modules/land-commit/land-commit.command.ts:43` |
| `ImageInputsService.unchangedSince` | 2 | `ImageInputsService.listedBy`, `ImageInputsService.includes` | `deployment/src/modules/push-images/modules/image-inputs/image-inputs.service.ts:40` |
| `PushImagesService.pushImages` | 2 | `PushImagesService.recordSubjects`, `PushImagesService.find(…)` | `deployment/src/modules/push-images/push-images.service.ts:169` |
| `PushImagesService.readImages` | 2 | `PushImagesService.readInputs`, `invalidImageMessage` | `deployment/src/modules/push-images/push-images.service.ts:205` |
| `PushImagesCommand.run` | 2 | `PushImagesService.run`, `ExecutionService.describeError` | `deployment/src/modules/push-images/push-images.command.ts:43` |
| `ReleaseGroupService.isOnNpm` | 2 | `ExecutionService.executeAsync`, `ReleaseGroupService.npmRegistry` | `deployment/src/modules/release-group/release-group.service.ts:82` |
| `ReleaseGroupService.readPublished` | 2 | `ReleaseGroupService.filter(…)`, `ReleaseGroupService.readGroup` | `deployment/src/modules/release-group/release-group.service.ts:159` |
| `LinkPackagesService.hasStorageRecord` | 2 | `ExecutionService.executeAsync`, `LinkPackagesService.some(…)` | `deployment/src/modules/release-group/modules/link-packages/link-packages.service.ts:127` |
| `LinkPackagesService.readNewlyPublished` | 2 | `LinkPackagesService.map(…)`, `LinkPackagesService.filter(…)` | `deployment/src/modules/release-group/modules/link-packages/link-packages.service.ts:201` |
| `LinkPackagesCommand.run` | 2 | `LinkPackagesService.run`, `ExecutionService.describeError` | `deployment/src/modules/release-group/modules/link-packages/link-packages.command.ts:44` |
| `PublishPackagesCommand.run` | 2 | `PublishPackagesService.run`, `ExecutionService.describeError` | `deployment/src/modules/release-group/modules/publish-packages/publish-packages.command.ts:44` |
| `SemanticReleaseService.describeFailure` | 2 | `SemanticReleaseService.map(…)`, `ExecutionService.describeError` | `deployment/src/modules/tag-codebase/modules/semantic-release/semantic-release.service.ts:42` |
| `SemanticReleaseService.release` | 2 | `SemanticReleaseService.loadConfiguration`, `SemanticReleaseService.describeFailure` | `deployment/src/modules/tag-codebase/modules/semantic-release/semantic-release.service.ts:67` |
| `TagCodebaseCommand.run` | 2 | `TagCodebaseService.run`, `ExecutionService.describeError` | `deployment/src/modules/tag-codebase/tag-codebase.command.ts:55` |
| `TagPackagesCommand.run` | 2 | `TagPackagesService.run`, `ExecutionService.describeError` | `deployment/src/modules/tag-packages/tag-packages.command.ts:44` |
| `ImageBuildFilesService.buildFilesChangedSince` | 2 | `ExecutionService.requireSuccess`, `ExecutionService.execute` | `deployment/src/modules/version-packages/modules/image-build-files/image-build-files.service.ts:40` |
| `VersionPackagesCommand.run` | 2 | `VersionPackagesService.run`, `ExecutionService.describeError` | `deployment/src/modules/version-packages/version-packages.command.ts:45` |
| `HelmReleasesService.applicationNamespaces` | 1 | `HelmReleasesService.readYaml` | `deployment/src/modules/helm-releases/helm-releases.service.ts:44` |
| `HelmReleasesService.hasEmptyImageTag` | 1 | `HelmReleasesService.readYaml` | `deployment/src/modules/helm-releases/helm-releases.service.ts:123` |
| `transform(…)` | 1 | `some(…)` | `deployment/src/modules/helm-releases/modules/cluster-jobs/cluster-jobs.constants.ts:40` |
| `GrowVolumeService.hibernate` | 1 | `GrowVolumeService.kubectl` | `deployment/src/modules/helm-releases/modules/cluster-jobs/modules/grow-volume/grow-volume.service.ts:82` |
| `GrowVolumeService.read` | 1 | `GrowVolumeService.kubectl` | `deployment/src/modules/helm-releases/modules/cluster-jobs/modules/grow-volume/grow-volume.service.ts:122` |
| `GrowVolumeService.runInPostgres` | 1 | `GrowVolumeService.kubectl` | `deployment/src/modules/helm-releases/modules/cluster-jobs/modules/grow-volume/grow-volume.service.ts:140` |
| `GrowVolumeService.waitFor` | 1 | `GrowVolumeService.kubectl` | `deployment/src/modules/helm-releases/modules/cluster-jobs/modules/grow-volume/grow-volume.service.ts:160` |
| `LandCommitService.hasConflicts` | 1 | `ExecutionService.execute` | `deployment/src/modules/land-commit/land-commit.service.ts:77` |
| `LandCommitService.skipsWorkflows` | 1 | `ExecutionService.execute` | `deployment/src/modules/land-commit/land-commit.service.ts:164` |
| `LandCommitService.succeeds` | 1 | `ExecutionService.execute` | `deployment/src/modules/land-commit/land-commit.service.ts:171` |
| `ImageInputsService.includes` | 1 | `ImageInputsService.some(…)` | `deployment/src/modules/push-images/modules/image-inputs/image-inputs.service.ts:19` |
| `ImageInputsService.listedBy` | 1 | `ExecutionService.execute` | `deployment/src/modules/push-images/modules/image-inputs/image-inputs.service.ts:26` |
| `PushImagesService.isReleased` | 1 | `ExecutionService.execute` | `deployment/src/modules/push-images/push-images.service.ts:108` |
| `PushImagesService.pushWaiting` | 1 | `PushImagesService.pushImage` | `deployment/src/modules/push-images/push-images.service.ts:175` |
| `PushImagesService.readVersion` | 1 | `invalidVersionMessage` | `deployment/src/modules/push-images/push-images.service.ts:309` |
| `PushImagesService.registryHas` | 1 | `ExecutionService.execute` | `deployment/src/modules/push-images/push-images.service.ts:347` |
| `PushImagesService.writeTags` | 1 | `PushImagesService.readVersion` | `deployment/src/modules/push-images/push-images.service.ts:360` |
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
| `SemanticReleaseService.map(…)` | 1 | `SemanticReleaseService.describeFailure` | `deployment/src/modules/tag-codebase/modules/semantic-release/semantic-release.service.ts:47` |
| `TagPackagesService.createTag` | 1 | `ExecutionService.execute` | `deployment/src/modules/tag-packages/tag-packages.service.ts:95` |
| `TagPackagesService.mustStream` | 1 | `ExecutionService.execute` | `deployment/src/modules/tag-packages/tag-packages.service.ts:114` |
| `TagPackagesService.versionedFiles` | 1 | `TagPackagesService.flatMap(…)` | `deployment/src/modules/tag-packages/tag-packages.service.ts:255` |
| `ImageBuildFilesService.writePatchBump` | 1 | `noVersionLineMessage` | `deployment/src/modules/version-packages/modules/image-build-files/image-build-files.service.ts:77` |
| `VersionPackagesService.releaseWithoutConfiguration` | 1 | `ExecutionService.execute` | `deployment/src/modules/version-packages/version-packages.service.ts:75` |
| `main` | 1 | `createCommandFactoryOptions` | `deployment/src/deployment.main.ts:9` |

</details>
<!-- callidescope:end -->
