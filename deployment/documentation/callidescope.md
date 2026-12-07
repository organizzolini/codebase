<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `deployment`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 148 |
| Files | 65 |
| Calls traced | 222 |
| Call stacks | 8 |
| Deepest stack | 6 |
| Stacks through recursion | 1 |
| Unfollowable calls | 9 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 6 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `HelmLintCommand.run`** — depth 6 · decorated-method

```text
🚀 HelmLintCommand.run(): Promise<void> [deployment/src/modules/helm-lint/helm-lint.command.ts:40]
   ↳ Lints the releases, and exits with the outcome.
  └─> HelmLintService.lint(root?: string): number [deployment/src/modules/helm-lint/helm-lint.service.ts:27]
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

**2. `HelmRenderCommand.run`** — depth 6 · decorated-method

```text
🚀 HelmRenderCommand.run(_passedParameters: string[], options?: HelmRenderOptions): Promise<void> [deployment/src/modules/helm-render/helm-render.command.ts:52]
   ↳ Renders the releases, and exits with the outcome.
  └─> HelmRenderService.render(directory: string, root?: string): void [deployment/src/modules/helm-render/helm-render.service.ts:32]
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

**3. `LinkPackagesCommand.run`** — depth ≥ 6 · decorated-method

```text
🚀 LinkPackagesCommand.run(): Promise<void> [deployment/src/modules/link-packages/link-packages.command.ts:43]
   ↳ Links the release group, and exits with the outcome.
  └─> LinkPackagesService.run(): Promise<number> [deployment/src/modules/link-packages/link-packages.service.ts:216]
     ↳ Records each published version that has no storage record yet.
    └─> ReleaseGroupService.readPublished(): ReleaseGroupMember[] [deployment/src/modules/release-group/release-group.service.ts:175]
       ↳ Lists the group's members that are not `private`: the ones published to a registry.
      └─> ReleaseGroupService.readGroup(): ReleaseGroupMember[] [deployment/src/modules/release-group/release-group.service.ts:138]
         ↳ Lists each project in the Nx release group.
        └─> NxService.graph(file: string): void [projects/common/processes/src/modules/nx/nx.service.ts:27]
           ↳ Writes the project graph to `file`.
          └─> requireSuccess(result: ExecutionResult, line: string): string [projects/common/processes/src/modules/execution/execution.utilities.ts:71]
             ↳ Returns a finished process's stdout, or throws naming the failed command, as `set -e` did in the shell scripts these…
```

<details>
<summary>5 more call stacks</summary>

**4. `PublishPackagesCommand.run`** — depth ≥ 6 · decorated-method

```text
🚀 PublishPackagesCommand.run(): Promise<void> [deployment/src/modules/publish-packages/publish-packages.command.ts:43]
   ↳ Publishes and mirrors the release group, and exits with the outcome.
  └─> PublishPackagesService.run(): Promise<number> [deployment/src/modules/publish-packages/publish-packages.service.ts:254]
     ↳ Publishes to npm, then mirrors; re-runs skip what exists.
    └─> ReleaseGroupService.readPublished(): ReleaseGroupMember[] [deployment/src/modules/release-group/release-group.service.ts:175]
       ↳ Lists the group's members that are not `private`: the ones published to a registry.
      └─> ReleaseGroupService.readGroup(): ReleaseGroupMember[] [deployment/src/modules/release-group/release-group.service.ts:138]
         ↳ Lists each project in the Nx release group.
        └─> NxService.graph(file: string): void [projects/common/processes/src/modules/nx/nx.service.ts:27]
           ↳ Writes the project graph to `file`.
          └─> requireSuccess(result: ExecutionResult, line: string): string [projects/common/processes/src/modules/execution/execution.utilities.ts:71]
             ↳ Returns a finished process's stdout, or throws naming the failed command, as `set -e` did in the shell scripts these…
```

**5. `PushImagesCommand.run`** — depth 6 · decorated-method

```text
🚀 PushImagesCommand.run(): Promise<void> [deployment/src/modules/push-images/push-images.command.ts:42]
   ↳ Pushes and tags, and exits with the outcome.
  └─> PushImagesService.run(): number [deployment/src/modules/push-images/push-images.service.ts:245]
     ↳ Pushes, then tags. Returns the push's exit code, so a failed push tags nothing.
    └─> PushImagesService.pushImages(images: readonly ImageValues[]): number [deployment/src/modules/push-images/push-images.service.ts:128]
       ↳ Pushes each image the registry lacks, or with `DRY_RUN=1` only says which.
      └─> PushImagesService.pushImage({ document, file }: ImageValues, dryRun: boolean, subjects: string[]): number [deployment/src/modules/push-images/push-images.service.ts:90]
         ↳ Pushes one image unless the registry holds it, and on success adds its digest to `subjects`.
        └─> PushImagesService.readVersion(file: string): string [deployment/src/modules/push-images/push-images.service.ts:172]
           ↳ Reads the version of the project a values file belongs to: the `package.json` beside its `infrastructure` folder.
          └─> invalidVersionMessage(version: string): string [deployment/src/modules/push-images/push-images.constants.ts:51]
             ↳ Reports a version that cannot be a release's.
```

**6. `TagCodebaseCommand.run`** — depth 6 · decorated-method

```text
🚀 TagCodebaseCommand.run(_passedParameters: string[], options?: TagCodebaseOptions): Promise<void> [deployment/src/modules/tag-codebase/tag-codebase.command.ts:54]
   ↳ Releases the codebase, and exits with the outcome.
  └─> TagCodebaseService.run(options?: TagCodebaseOptions): Promise<number> [deployment/src/modules/tag-codebase/tag-codebase.service.ts:38]
     ↳ Runs semantic-release, or steps aside when `main` has moved.
    └─> SemanticReleaseService.release(options?: ReleaseOptions): Promise<boolean> [deployment/src/modules/tag-codebase/modules/semantic-release/semantic-release.service.ts:67]
       ↳ Runs semantic-release over the release configuration, with Husky's hooks off, and says whether it finished.
      └─> SemanticReleaseService.describeFailure(error: unknown): string (cycle) [deployment/src/modules/tag-codebase/modules/semantic-release/semantic-release.service.ts:42]
         ↳ Says what failed, listing each failure an aggregate gathers.
        └─> SemanticReleaseService.map(…)(failure: unknown): string (cycle) [deployment/src/modules/tag-codebase/modules/semantic-release/semantic-release.service.ts:47]
          └─> describeError(error: unknown): string [projects/common/processes/src/modules/execution/execution.utilities.ts:42]
             ↳ Says what went wrong, from anything a failed step threw.
```

**7. `VersionPackagesCommand.run`** — depth 6 · decorated-method

```text
🚀 VersionPackagesCommand.run(): Promise<void> [deployment/src/modules/version-packages/version-packages.command.ts:44]
   ↳ Versions the release group, and exits with the outcome.
  └─> VersionPackagesService.run(): Promise<number> [deployment/src/modules/version-packages/version-packages.service.ts:100]
     ↳ Pushes missed tags before versioning, since Nx would otherwise bump an untagged version again.
    └─> TagPackagesService.run(): Promise<number> [deployment/src/modules/tag-packages/tag-packages.service.ts:266]
       ↳ Commits leftover versions, then tags and pushes each newly versioned package.
      └─> TagPackagesService.commitLeftoverVersions(): LeftoverOutcome [deployment/src/modules/tag-packages/tag-packages.service.ts:56]
         ↳ Commits and pushes any versions semantic-release left uncommitted.
        └─> TagPackagesService.mustStream(executable: string, args: readonly string[]): void [deployment/src/modules/tag-packages/tag-packages.service.ts:114]
           ↳ Streams a command, failing the step when it fails.
          └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:134]
             ↳ Runs a command to completion, returning its output and exit code.
```

**8. `TagPackagesCommand.run`** — depth 5 · decorated-method

```text
🚀 TagPackagesCommand.run(): Promise<void> [deployment/src/modules/tag-packages/tag-packages.command.ts:43]
   ↳ Commits leftover versions, tags, and pushes, and exits with the outcome.
  └─> TagPackagesService.run(): Promise<number> [deployment/src/modules/tag-packages/tag-packages.service.ts:266]
     ↳ Commits leftover versions, then tags and pushes each newly versioned package.
    └─> TagPackagesService.commitLeftoverVersions(): LeftoverOutcome [deployment/src/modules/tag-packages/tag-packages.service.ts:56]
       ↳ Commits and pushes any versions semantic-release left uncommitted.
      └─> TagPackagesService.mustStream(executable: string, args: readonly string[]): void [deployment/src/modules/tag-packages/tag-packages.service.ts:114]
         ↳ Streams a command, failing the step when it fails.
        └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:134]
           ↳ Runs a command to completion, returning its output and exit code.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `LinkPackagesService.run` | 8 | `LinkPackagesService.readInputs`, `LinkPackagesService.map(…)`, `ReleaseGroupService.readPublished`, `LinkPackagesService.filter(…)`, `ReleaseGroupService.npmRegistry`, `ReleaseGroupService.isRehearsal`, `LinkPackagesService.runInParallel(…)`, `ReleaseGroupService.runInParallel` | `deployment/src/modules/link-packages/link-packages.service.ts:216` |
| `PublishPackagesService.run` | 8 | `PublishPackagesService.readInputs`, `PublishPackagesService.map(…)`, `ReleaseGroupService.readPublished`, `PublishPackagesService.refuseUnsealedRehearsal`, `PublishPackagesService.publishToNpm`, `PublishPackagesService.prepareMirrors`, `PublishPackagesService.runInParallel(…)`, `ReleaseGroupService.runInParallel` | `deployment/src/modules/publish-packages/publish-packages.service.ts:254` |
| `LinkPackagesService.runInParallel(…)` | 7 | `ReleaseGroupService.specifier`, `LinkPackagesService.tarballDigest`, `ReleaseGroupService.isOnNpm`, `rehearsalMessage`, `LinkPackagesService.hasStorageRecord`, `alreadyLinkedMessage`, `LinkPackagesService.createStorageRecord` | `deployment/src/modules/link-packages/link-packages.service.ts:249` |

<details>
<summary>70 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `PushImagesService.pushImage` | 7 | `PushImagesService.readVersion`, `PushImagesService.registryHas`, `skippedMessage`, `dryRunPushMessage`, `ExecutionService.execute`, `pushArguments`, `PushImagesService.digestOf` | `deployment/src/modules/push-images/push-images.service.ts:90` |
| `TagPackagesService.run` | 7 | `TagPackagesService.commitLeftoverVersions`, `ReleaseGroupService.readGroup`, `TagPackagesService.tagBaselines`, `TagPackagesService.tagNewVersions`, `pushingMessage`, `TagPackagesService.map(…)`, `TagPackagesService.pushWithRetries` | `deployment/src/modules/tag-packages/tag-packages.service.ts:266` |
| `VersionPackagesService.run` | 7 | `VersionPackagesService.pointRemoteAtToken`, `MainTipService.head`, `MainTipService.hasMovedFrom`, `MainTipService.stepAsideFrom`, `TagPackagesService.run`, `VersionPackagesService.releaseWithoutConfiguration`, `ImageBuildFilesService.run` | `deployment/src/modules/version-packages/version-packages.service.ts:100` |
| `PublishPackagesService.publishToNpm` | 6 | `ReleaseGroupService.npmRegistry`, `authenticationLine`, `ExecutionService.execute`, `PublishPackagesService.flatMap(…)`, `ReleaseGroupService.isRehearsal`, `PublishPackagesService.map(…)` | `deployment/src/modules/publish-packages/publish-packages.service.ts:138` |
| `PublishPackagesService.runInParallel(…)` | 6 | `ReleaseGroupService.readManifest`, `ExecutionService.executeAsync`, `alreadyMirroredMessage`, `PublishPackagesService.packRenamed`, `stderrOf`, `mirroringMessage` | `deployment/src/modules/publish-packages/publish-packages.service.ts:271` |
| `TagPackagesService.commitLeftoverVersions` | 6 | `TagPackagesService.mustStream`, `TagPackagesService.versionedFiles`, `ExecutionService.execute`, `MainTipService.head`, `MainTipService.hasMovedFrom`, `MainTipService.stepAsideFrom` | `deployment/src/modules/tag-packages/tag-packages.service.ts:56` |
| `ImageBuildFilesService.run` | 6 | `ReleaseGroupService.readGroup`, `ReleaseGroupService.readManifest`, `ImageBuildFilesService.latestTag`, `ImageBuildFilesService.buildFilesChangedSince`, `bumpedMessage`, `ImageBuildFilesService.writePatchBump` | `deployment/src/modules/version-packages/modules/image-build-files/image-build-files.service.ts:93` |
| `HelmReleasesService.discover` | 5 | `HelmReleasesService.applicationNamespaces`, `HelmReleasesService.chartDirectories`, `HelmReleasesService.map(…)`, `HelmReleasesService.chartRelease`, `HelmReleasesService.projectRelease` | `deployment/src/modules/helm-releases/helm-releases.service.ts:197` |
| `ReleaseGroupService.readGroup` | 5 | `NxService.graph`, `ReleaseGroupService.membersFrom`, `NxService.showProjects`, `ReleaseGroupService.releasePatterns`, `describeError` | `deployment/src/modules/release-group/release-group.service.ts:138` |
| `TagPackagesService.tagBaselines` | 5 | `ReleaseGroupService.readManifest`, `requireSuccess`, `ExecutionService.execute`, `TagPackagesService.createTag`, `TagPackagesService.parentOfAddition` | `deployment/src/modules/tag-packages/tag-packages.service.ts:200` |
| `HelmRenderService.render` | 4 | `HelmReleasesService.discover`, `HelmReleasesService.chartArguments`, `requireSuccess`, `HelmService.template` | `deployment/src/modules/helm-render/helm-render.service.ts:32` |
| `LinkPackagesService.createStorageRecord` | 4 | `LinkPackagesService.parse`, `ExecutionService.executeAsync`, `linkingMessage`, `stderrOf` | `deployment/src/modules/link-packages/link-packages.service.ts:70` |
| `PublishPackagesService.refuseUnsealedRehearsal` | 4 | `ReleaseGroupService.isRehearsal`, `ReleaseGroupService.readManifest`, `ReleaseGroupService.npmRegistry`, `unsealedMessage` | `deployment/src/modules/publish-packages/publish-packages.service.ts:222` |
| `TagCodebaseService.run` | 4 | `SemanticReleaseService.release`, `MainTipService.head`, `MainTipService.hasMovedFrom`, `MainTipService.stepAsideFrom` | `deployment/src/modules/tag-codebase/tag-codebase.service.ts:38` |
| `TagPackagesService.parentOfAddition` | 4 | `TagPackagesService.findLast(…)`, `requireSuccess`, `ExecutionService.execute`, `noBaselineMessage` | `deployment/src/modules/tag-packages/tag-packages.service.ts:127` |
| `TagPackagesService.pushWithRetries` | 4 | `TagPackagesService.retryDelay`, `ExecutionService.execute`, `retryingMessage`, `TagPackagesService.anonymous` | `deployment/src/modules/tag-packages/tag-packages.service.ts:160` |
| `VersionPackagesService.pointRemoteAtToken` | 4 | `requireVariable`, `requireSuccess`, `ExecutionService.execute`, `authenticatedRemote` | `deployment/src/modules/version-packages/version-packages.service.ts:53` |
| `HelmReleasesService.chartDirectories` | 3 | `HelmReleasesService.map(…)`, `HelmReleasesService.map(…)`, `HelmReleasesService.toSorted(…)` | `deployment/src/modules/helm-releases/helm-releases.service.ts:71` |
| `HelmLintService.lint` | 3 | `HelmReleasesService.discover`, `HelmService.lint`, `HelmReleasesService.chartArguments` | `deployment/src/modules/helm-lint/helm-lint.service.ts:27` |
| `ReleaseGroupService.map(…)` | 3 | `ReleaseGroupService.acquire`, `ReleaseGroupService.settle`, `ReleaseGroupService.release` | `deployment/src/modules/release-group/release-group.service.ts:211` |
| `LinkPackagesService.tarballDigest` | 3 | `LinkPackagesService.parse`, `ExecutionService.executeAsync`, `stderrOf` | `deployment/src/modules/link-packages/link-packages.service.ts:169` |
| `PushImagesService.run` | 3 | `PushImagesService.readImages`, `PushImagesService.pushImages`, `PushImagesService.writeTags` | `deployment/src/modules/push-images/push-images.service.ts:245` |
| `MainTipService.stepAsideFrom` | 3 | `requireVariable`, `ExecutionService.execute`, `superseded` | `deployment/src/modules/main-tip/main-tip.service.ts:81` |
| `TagPackagesService.tagNewVersions` | 3 | `ReleaseGroupService.readManifest`, `ExecutionService.execute`, `TagPackagesService.createTag` | `deployment/src/modules/tag-packages/tag-packages.service.ts:226` |
| `ImageBuildFilesService.latestTag` | 3 | `ImageBuildFilesService.find(…)`, `requireSuccess`, `ExecutionService.execute` | `deployment/src/modules/version-packages/modules/image-build-files/image-build-files.service.ts:58` |
| `HelmReleasesService.chartRelease` | 2 | `HelmReleasesService.readYaml`, `HelmReleasesService.hasEmptyImageTag` | `deployment/src/modules/helm-releases/helm-releases.service.ts:92` |
| `HelmReleasesService.projectRelease` | 2 | `HelmReleasesService.readYaml`, `HelmReleasesService.hasEmptyImageTag` | `deployment/src/modules/helm-releases/helm-releases.service.ts:138` |
| `HelmReleasesService.chartArguments` | 2 | `HelmReleasesService.flatMap(…)`, `HelmReleasesService.flatMap(…)` | `deployment/src/modules/helm-releases/helm-releases.service.ts:178` |
| `HelmLintCommand.run` | 2 | `HelmLintService.lint`, `describeError` | `deployment/src/modules/helm-lint/helm-lint.command.ts:40` |
| `HelmRenderCommand.run` | 2 | `HelmRenderService.render`, `describeError` | `deployment/src/modules/helm-render/helm-render.command.ts:52` |
| `ReleaseGroupService.isOnNpm` | 2 | `ExecutionService.executeAsync`, `ReleaseGroupService.npmRegistry` | `deployment/src/modules/release-group/release-group.service.ts:101` |
| `ReleaseGroupService.readPublished` | 2 | `ReleaseGroupService.filter(…)`, `ReleaseGroupService.readGroup` | `deployment/src/modules/release-group/release-group.service.ts:175` |
| `LinkPackagesService.hasStorageRecord` | 2 | `ExecutionService.executeAsync`, `LinkPackagesService.some(…)` | `deployment/src/modules/link-packages/link-packages.service.ts:131` |
| `LinkPackagesCommand.run` | 2 | `LinkPackagesService.run`, `describeError` | `deployment/src/modules/link-packages/link-packages.command.ts:43` |
| `PublishPackagesCommand.run` | 2 | `PublishPackagesService.run`, `describeError` | `deployment/src/modules/publish-packages/publish-packages.command.ts:43` |
| `PushImagesService.digestOf` | 2 | `ExecutionService.execute`, `noDigestMessage` | `deployment/src/modules/push-images/push-images.service.ts:51` |
| `PushImagesService.pushImages` | 2 | `PushImagesService.pushImage`, `PushImagesService.recordSubjects` | `deployment/src/modules/push-images/push-images.service.ts:128` |
| `PushImagesCommand.run` | 2 | `PushImagesService.run`, `describeError` | `deployment/src/modules/push-images/push-images.command.ts:42` |
| `MainTipService.hasMovedFrom` | 2 | `ExecutionService.execute`, `stderrOf` | `deployment/src/modules/main-tip/main-tip.service.ts:46` |
| `MainTipService.head` | 2 | `requireSuccess`, `ExecutionService.execute` | `deployment/src/modules/main-tip/main-tip.service.ts:69` |
| `SemanticReleaseService.describeFailure` | 2 | `SemanticReleaseService.map(…)`, `describeError` | `deployment/src/modules/tag-codebase/modules/semantic-release/semantic-release.service.ts:42` |
| `SemanticReleaseService.release` | 2 | `SemanticReleaseService.loadConfiguration`, `SemanticReleaseService.describeFailure` | `deployment/src/modules/tag-codebase/modules/semantic-release/semantic-release.service.ts:67` |
| `TagCodebaseCommand.run` | 2 | `TagCodebaseService.run`, `describeError` | `deployment/src/modules/tag-codebase/tag-codebase.command.ts:54` |
| `TagPackagesCommand.run` | 2 | `TagPackagesService.run`, `describeError` | `deployment/src/modules/tag-packages/tag-packages.command.ts:43` |
| `ImageBuildFilesService.buildFilesChangedSince` | 2 | `requireSuccess`, `ExecutionService.execute` | `deployment/src/modules/version-packages/modules/image-build-files/image-build-files.service.ts:40` |
| `VersionPackagesCommand.run` | 2 | `VersionPackagesService.run`, `describeError` | `deployment/src/modules/version-packages/version-packages.command.ts:44` |
| `HelmReleasesService.applicationNamespaces` | 1 | `HelmReleasesService.readYaml` | `deployment/src/modules/helm-releases/helm-releases.service.ts:44` |
| `HelmReleasesService.hasEmptyImageTag` | 1 | `HelmReleasesService.readYaml` | `deployment/src/modules/helm-releases/helm-releases.service.ts:123` |
| `ReleaseGroupService.settle` | 1 | `describeError` | `deployment/src/modules/release-group/release-group.service.ts:50` |
| `ReleaseGroupService.membersFrom` | 1 | `ReleaseGroupService.map(…)` | `deployment/src/modules/release-group/release-group.service.ts:68` |
| `ReleaseGroupService.isRehearsal` | 1 | `ReleaseGroupService.npmRegistry` | `deployment/src/modules/release-group/release-group.service.ts:118` |
| `ReleaseGroupService.filter(…)` | 1 | `ReleaseGroupService.readManifest` | `deployment/src/modules/release-group/release-group.service.ts:177` |
| `ReleaseGroupService.runInParallel` | 1 | `ReleaseGroupService.map(…)` | `deployment/src/modules/release-group/release-group.service.ts:185` |
| `ReleaseGroupService.acquire` | 1 | `ReleaseGroupService.anonymous` | `deployment/src/modules/release-group/release-group.service.ts:191` |
| `ReleaseGroupService.specifier` | 1 | `ReleaseGroupService.readManifest` | `deployment/src/modules/release-group/release-group.service.ts:241` |
| `LinkPackagesService.readInputs` | 1 | `LinkPackagesService.read` | `deployment/src/modules/link-packages/link-packages.service.ts:153` |
| `LinkPackagesService.read` | 1 | `requireVariable` | `deployment/src/modules/link-packages/link-packages.service.ts:154` |
| `PublishPackagesService.packRenamed` | 1 | `ExecutionService.executeAsync` | `deployment/src/modules/publish-packages/publish-packages.service.ts:65` |
| `PublishPackagesService.prepareMirrors` | 1 | `authenticationLine` | `deployment/src/modules/publish-packages/publish-packages.service.ts:117` |
| `PublishPackagesService.readInputs` | 1 | `requireVariable` | `deployment/src/modules/publish-packages/publish-packages.service.ts:188` |
| `PushImagesService.readImages` | 1 | `PushImagesService.pushesImage` | `deployment/src/modules/push-images/push-images.service.ts:148` |
| `PushImagesService.readVersion` | 1 | `invalidVersionMessage` | `deployment/src/modules/push-images/push-images.service.ts:172` |
| `PushImagesService.registryHas` | 1 | `ExecutionService.execute` | `deployment/src/modules/push-images/push-images.service.ts:210` |
| `PushImagesService.writeTags` | 1 | `PushImagesService.readVersion` | `deployment/src/modules/push-images/push-images.service.ts:223` |
| `SemanticReleaseService.map(…)` | 1 | `SemanticReleaseService.describeFailure` | `deployment/src/modules/tag-codebase/modules/semantic-release/semantic-release.service.ts:47` |
| `TagPackagesService.createTag` | 1 | `ExecutionService.execute` | `deployment/src/modules/tag-packages/tag-packages.service.ts:95` |
| `TagPackagesService.mustStream` | 1 | `ExecutionService.execute` | `deployment/src/modules/tag-packages/tag-packages.service.ts:114` |
| `TagPackagesService.versionedFiles` | 1 | `TagPackagesService.flatMap(…)` | `deployment/src/modules/tag-packages/tag-packages.service.ts:254` |
| `ImageBuildFilesService.writePatchBump` | 1 | `noVersionLineMessage` | `deployment/src/modules/version-packages/modules/image-build-files/image-build-files.service.ts:74` |
| `VersionPackagesService.releaseWithoutConfiguration` | 1 | `ExecutionService.execute` | `deployment/src/modules/version-packages/version-packages.service.ts:79` |

</details>
<!-- callidescope:end -->
