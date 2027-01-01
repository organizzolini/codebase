<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/common/testing`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 647 |
| Files | 110 |
| Calls traced | 773 |
| Call stacks | 98 |
| Deepest stack | 7 |
| Stacks through recursion | 0 |
| Unfollowable calls | 129 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 7 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `usePackedRegistry`** — depth ≥ 7 · exported

```text
🚀 usePackedRegistry(options: PackedRegistryOptions): PackedRegistry [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:75]
   ↳ Starts a registry and publishes packed tarballs to it before the suite, then stops it after. Call inside `describe`.
  └─> beforeAll(…)(): Promise<void> [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:80]
    └─> startVerdaccioPluginRunner(options?: VerdaccioPluginRunnerOptions): Promise<VerdaccioPluginRunner> [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:34]
       ↳ Starts an ephemeral Verdaccio registry on a free local port.
      └─> connect(…): Promise<{ readonly port: number; readonly registryUrl: string; readonly token: string; }> [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:103]
         ↳ Listens on a free port and signs up an ephemeral registry user.
        └─> listen(server: Server): Promise<void> [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:169]
           ↳ Listens on a free local port chosen by the operating system.
          └─> anonymous(…): void [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:170]
            └─> listen(…)(): void [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:172]
```

**2. `describeApplicationBundle`** — depth ≥ 7 · exported

```text
🚀 describeApplicationBundle(expectations: ApplicationBundleExpectations): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.ts:26]
   ↳ Builds an application and checks what its image would ship.
  └─> describe(…)(): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.ts:32]
    └─> describeOmissions(built: BuiltBundle, workspaceRoot: string, maximumFileBytes: number): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.ts:112]
       ↳ Checks what the build leaves out.
      └─> it.each(SHARED_PACKAGES)(…)(…): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.ts:137]
        └─> missingDependencies(manifestPath: string, built: BuiltBundle): string[] [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.ts:171]
           ↳ The dependencies of a shared package that the build should carry but does not.
          └─> filter(…)(name: string): boolean [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.ts:186]
            └─> some(…)(entry: string): boolean [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.ts:192]
```

**3. `describe(…)`** — depth ≥ 7 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:27]
  └─> describe(…)(): void [projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:177]
    └─> describe(…)(): void [projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:214]
      └─> beforeEach(…)(): void [projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:215]
        └─> overrideEnvironment(overrides: Readonly<Record<string, string | undefined>>): void [projects/common/testing/src/modules/capture/capture.utilities.ts:138]
           ↳ Sets environment variables for the running test, removing any given as `undefined`, and restores each to its prior…
          └─> onTestFinished(…)(): void [projects/common/testing/src/modules/capture/capture.utilities.ts:144]
            └─> setVariable(name: string, value: string | undefined): void [projects/common/testing/src/modules/capture/capture.utilities.ts:159]
               ↳ Sets one environment variable, or removes it for `undefined`.
```

<details>
<summary>95 more call stacks</summary>

**4. `describe(…)`** — depth 7 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/command/modules/example-run/example-run.utilities.unit.test.ts:17]
  └─> describe(…)(): void [projects/common/testing/src/modules/command/modules/example-run/example-run.utilities.unit.test.ts:18]
    └─> it(…)(): void [projects/common/testing/src/modules/command/modules/example-run/example-run.utilities.unit.test.ts:19]
      └─> createFileTree(files: Readonly<Record<string, string>>, options?: FileTreeOptions): string [projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.ts:12]
         ↳ Creates a temporary directory holding `files`, keyed by relative path, and returns its root, removed once the test…
        └─> createTemporaryDirectory(label: string, parent?: string): string [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:15]
           ↳ Creates an empty directory for the running test, removed once it finishes. `parent` holds it instead of the system…
          └─> onTestFinished(…)(): void [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:21]
            └─> removeDirectory(directory: string): void [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:87]
               ↳ Removes a directory and everything in it, if it is still there.
```

**5. `describe(…)`** — depth ≥ 7 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.unit.test.ts:15]
  └─> beforeAll(…)(): Promise<void> [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.unit.test.ts:19]
    └─> startVerdaccioPluginRunner(options?: VerdaccioPluginRunnerOptions): Promise<VerdaccioPluginRunner> [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:34]
       ↳ Starts an ephemeral Verdaccio registry on a free local port.
      └─> connect(…): Promise<{ readonly port: number; readonly registryUrl: string; readonly token: string; }> [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:103]
         ↳ Listens on a free port and signs up an ephemeral registry user.
        └─> listen(server: Server): Promise<void> [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:169]
           ↳ Listens on a free local port chosen by the operating system.
          └─> anonymous(…): void [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:170]
            └─> listen(…)(): void [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:172]
```

**6. `describe(…)`** — depth ≥ 7 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.unit.test.ts:18]
  └─> describe(…)(): void [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.unit.test.ts:19]
    └─> it(…)(): void [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.unit.test.ts:38]
      └─> expect(…)(): string[] [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.unit.test.ts:39]
        └─> findTarballs(directory: string, packages: readonly string[]): string[] [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.ts:84]
           ↳ Finds each package's newest `<flat-name>-<version>.tgz` in a directory (`@scope/name` flattens to `scope-name`), in the…
          └─> map(…)(name: string): string [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.ts:90]
            └─> toSorted(…)(a: string, b: string): number [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.ts:97]
```

**7. `describe(…)`** — depth 7 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.unit.test.ts:18]
  └─> describe(…)(): void [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.unit.test.ts:19]
    └─> describe(…)(): void [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.unit.test.ts:43]
      └─> beforeEach(…)(): void [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.unit.test.ts:46]
        └─> createTemporaryDirectory(label: string, parent?: string): string [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:15]
           ↳ Creates an empty directory for the running test, removed once it finishes. `parent` holds it instead of the system…
          └─> onTestFinished(…)(): void [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:21]
            └─> removeDirectory(directory: string): void [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:87]
               ↳ Removes a directory and everything in it, if it is still there.
```

**8. `describe(…)`** — depth 7 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.unit.test.ts:18]
  └─> describe(…)(): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.unit.test.ts:19]
    └─> it(…)(): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.unit.test.ts:20]
      └─> createFileTree(files: Readonly<Record<string, string>>, options?: FileTreeOptions): string [projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.ts:12]
         ↳ Creates a temporary directory holding `files`, keyed by relative path, and returns its root, removed once the test…
        └─> createTemporaryDirectory(label: string, parent?: string): string [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:15]
           ↳ Creates an empty directory for the running test, removed once it finishes. `parent` holds it instead of the system…
          └─> onTestFinished(…)(): void [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:21]
            └─> removeDirectory(directory: string): void [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:87]
               ↳ Removes a directory and everything in it, if it is still there.
```

**9. `describe(…)`** — depth ≥ 7 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.unit.test.ts:91]
  └─> describe(…)(): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.unit.test.ts:92]
    └─> it(…)(): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.unit.test.ts:93]
      └─> readReferences(packageDirectory: string): PluginReference[] [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.ts:134]
         ↳ Every module and schema a package's manifests name, or must.
        └─> flatMap(…)(…): { entry: string; field: string; folder: string; value: unknown; }[] [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.ts:138]
          └─> flatMap(…)(…): { entry: string; field: string; folder: string; value: unknown; }[] [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.ts:140]
            └─> readRecord(value: unknown): Record<string, unknown> [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.ts:205]
               ↳ Narrows a parsed value to an object, one without fields for any other.
```

**10. `describe(…)`** — depth ≥ 7 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.unit.test.ts:25]
  └─> describe(…)(): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.unit.test.ts:33]
    └─> it(…)(): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.unit.test.ts:34]
      └─> createFileTree(files: Readonly<Record<string, string>>, options?: FileTreeOptions): string [projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.ts:12]
         ↳ Creates a temporary directory holding `files`, keyed by relative path, and returns its root, removed once the test…
        └─> createTemporaryDirectory(label: string, parent?: string): string [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:15]
           ↳ Creates an empty directory for the running test, removed once it finishes. `parent` holds it instead of the system…
          └─> onTestFinished(…)(): void [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:21]
            └─> removeDirectory(directory: string): void [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:87]
               ↳ Removes a directory and everything in it, if it is still there.
```

**11. `usePackedSandbox`** — depth ≥ 6 · exported

```text
🚀 usePackedSandbox(options: PackedSandboxOptions): PackedSandbox [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:111]
   ↳ Installs packed tarballs before the suite and removes them after it.
  └─> beforeAll(…)(): Promise<void> [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:121]
    └─> createTarballSandboxRunner(options: TarballSandboxOptions): Promise<TarballSandboxRunner> [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.ts:24]
       ↳ Installs packed tarballs from files into a fresh temporary project, so a test runs them exactly as a consumer would.
      └─> findTarballs(directory: string, packages: readonly string[]): string[] [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.ts:84]
         ↳ Finds each package's newest `<flat-name>-<version>.tgz` in a directory (`@scope/name` flattens to `scope-name`), in the…
        └─> map(…)(name: string): string [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.ts:90]
          └─> toSorted(…)(a: string, b: string): number [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.ts:97]
```

**12. `describePluginRegistration`** — depth ≥ 6 · exported

```text
🚀 describePluginRegistration(registration: PluginRegistration): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.ts:54]
   ↳ Checks that a plugin's registration hashes the given source file, but not its test, into every target it infers.
  └─> describe(…)(): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.ts:59]
    └─> it.each([
      [
        "makes a change to the plugin's source invalidate",
        `${source}.ts`,
        true,
      ],
      ["keeps the plugin's tests out of", `${source}.unit.test.ts`, false],
    ])(…)(_: string, filePath: string, isInput: boolean): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.ts:67]
      └─> readRegisteredInputs(…): string[] [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.ts:161]
         ↳ The input globs a plugin's registration adds, from the workspace root.
        └─> map(…)(entry: object | null): Record<string, unknown> [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.ts:167]
          └─> readRecord(value: unknown): Record<string, unknown> [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.ts:205]
             ↳ Narrows a parsed value to an object, one without fields for any other.
```

**13. `describeShippedSkills`** — depth ≥ 6 · exported

```text
🚀 describeShippedSkills(skillsDirectory: string): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.ts:23]
   ↳ Checks that every skill in a directory works once installed.
  └─> describe(…)(): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.ts:26]
    └─> describe.each(shippedSkills)(…)(skill: ShippedSkill): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.ts:31]
      └─> it(…)(): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.ts:58]
        └─> findBrokenLinks(skill: Pick<ShippedSkill, "body" | "root">): string[] [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.ts:69]
           ↳ Names each link an installed copy could not follow.
          └─> flatMap(…)(this: undefined, target: string): string[] [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.ts:75]
```

**14. `describe(…)`** — depth 6 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/capture/loader.utilities.unit.test.ts:10]
  └─> it(…)(): void [projects/common/testing/src/modules/capture/loader.utilities.unit.test.ts:11]
    └─> loadTypescriptInChildren(tsconfig: string): void [projects/common/testing/src/modules/capture/loader.utilities.ts:12]
       ↳ Gives node processes the test starts a TypeScript loader, whatever their folder.
      └─> overrideEnvironment(overrides: Readonly<Record<string, string | undefined>>): void [projects/common/testing/src/modules/capture/capture.utilities.ts:138]
         ↳ Sets environment variables for the running test, removing any given as `undefined`, and restores each to its prior…
        └─> onTestFinished(…)(): void [projects/common/testing/src/modules/capture/capture.utilities.ts:144]
          └─> setVariable(name: string, value: string | undefined): void [projects/common/testing/src/modules/capture/capture.utilities.ts:159]
             ↳ Sets one environment variable, or removes it for `undefined`.
```

**15. `describe(…)`** — depth ≥ 6 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.unit.test.ts:8]
  └─> it(…)(): void [projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.unit.test.ts:19]
    └─> expect(…)(): FakeProcessResult [projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.unit.test.ts:22]
      └─> FakeProcessRunner.capture(executable: string, args: readonly string[]): FakeProcessResult [projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.ts:56]
         ↳ Answers a captured call from the script, and records it.
        └─> FakeProcessRunner.record(executable: string, args: readonly string[]): string [projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.ts:39]
           ↳ Records a call, runs its effect, and counts how often its line ran.
          └─> lookUp(…): Value | undefined [projects/common/testing/src/modules/fake-process-runner/fake-process-runner.utilities.ts:39]
             ↳ Finds the exact entry, else the longest matching `*` prefix.
```

**16. `describe(…)`** — depth ≥ 6 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/mocks/mocks.utilities.unit.test.ts:52]
  └─> describe(…)(): void [projects/common/testing/src/modules/mocks/mocks.utilities.unit.test.ts:124]
    └─> it(…)(): void [projects/common/testing/src/modules/mocks/mocks.utilities.unit.test.ts:125]
      └─> createTemporaryDirectory(label: string, parent?: string): string [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:15]
         ↳ Creates an empty directory for the running test, removed once it finishes. `parent` holds it instead of the system…
        └─> onTestFinished(…)(): void [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:21]
          └─> removeDirectory(directory: string): void [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:87]
             ↳ Removes a directory and everything in it, if it is still there.
```

**17. `startVerdaccioPluginRunner`** — depth ≥ 5 · exported

```text
🚀 startVerdaccioPluginRunner(options?: VerdaccioPluginRunnerOptions): Promise<VerdaccioPluginRunner> [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:34]
   ↳ Starts an ephemeral Verdaccio registry on a free local port.
  └─> connect(…): Promise<{ readonly port: number; readonly registryUrl: string; readonly token: string; }> [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:103]
     ↳ Listens on a free port and signs up an ephemeral registry user.
    └─> listen(server: Server): Promise<void> [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:169]
       ↳ Listens on a free local port chosen by the operating system.
      └─> anonymous(…): void [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:170]
        └─> listen(…)(): void [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:172]
```

**18. `describePluginManifest`** — depth ≥ 5 · exported

```text
🚀 describePluginManifest(manifest: PluginManifest): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.ts:20]
   ↳ Checks that an Nx plugin loads once installed, from a tarball holding only what was built and listed.
  └─> readReferences(packageDirectory: string): PluginReference[] [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.ts:134]
     ↳ Every module and schema a package's manifests name, or must.
    └─> flatMap(…)(…): { entry: string; field: string; folder: string; value: unknown; }[] [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.ts:138]
      └─> flatMap(…)(…): { entry: string; field: string; folder: string; value: unknown; }[] [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.ts:140]
        └─> readRecord(value: unknown): Record<string, unknown> [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.ts:205]
           ↳ Narrows a parsed value to an object, one without fields for any other.
```

**19. `describeCommandMain`** — depth ≥ 5 · exported

```text
🚀 describeCommandMain(main: CommandMain): void [projects/common/testing/src/modules/testing-module/modules/command-main/command-main.utilities.ts:19]
   ↳ Checks that a main file runs its root module once with buffered logs, and that a failed command is logged and fails the…
  └─> describe(…)(): void [projects/common/testing/src/modules/testing-module/modules/command-main/command-main.utilities.ts:20]
    └─> it(…)(): Promise<void> [projects/common/testing/src/modules/testing-module/modules/command-main/command-main.utilities.ts:29]
      └─> runMain(main: CommandMain): Promise<[RootModule, CommandMainOptions]> [projects/common/testing/src/modules/testing-module/modules/command-main/command-main.utilities.ts:68]
         ↳ Runs the main file, answering what it gave the command factory.
        └─> waitFor(…)(): void [projects/common/testing/src/modules/testing-module/modules/command-main/command-main.utilities.ts:74]
```

**20. `describe(…)`** — depth ≥ 5 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/browser-stand-ins/modules/hook-render/hook-render.utilities.unit.test.ts:48]
  └─> it(…)(): void [projects/common/testing/src/modules/browser-stand-ins/modules/hook-render/hook-render.utilities.unit.test.ts:49]
    └─> readChangedMembers(…)(): { built: () => void; kept: () => void; } [projects/common/testing/src/modules/browser-stand-ins/modules/hook-render/hook-render.utilities.unit.test.ts:50]
      └─> useMixed(): { built: () => void; kept: () => void; } [projects/common/testing/src/modules/browser-stand-ins/modules/hook-render/hook-render.utilities.unit.test.ts:37]
         ↳ Keeps one function, and builds the other on every render.
        └─> useCallback(…)(): void [projects/common/testing/src/modules/browser-stand-ins/modules/hook-render/hook-render.utilities.unit.test.ts:38]
```

**21. `describe(…)`** — depth ≥ 5 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/command/command.utilities.unit.test.ts:18]
  └─> describe(…)(): void [projects/common/testing/src/modules/command/command.utilities.unit.test.ts:49]
    └─> it(…)(): void [projects/common/testing/src/modules/command/command.utilities.unit.test.ts:50]
      └─> sanitizeEnvironment(…): Record<string, string> [projects/common/testing/src/modules/command/command.utilities.ts:85]
         ↳ Builds a child-process environment from the inherited keys alone, so `NX_*`, `npm_config_*` and tokens never leak in;…
        └─> flatMap(…)(this: undefined, key: string): (readonly [string, string])[] [projects/common/testing/src/modules/command/command.utilities.ts:89]
```

**22. `describe(…)`** — depth ≥ 5 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.unit.test.ts:95]
  └─> it(…)(): void [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.unit.test.ts:127]
    └─> createTemporaryDirectory(label: string, parent?: string): string [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:15]
       ↳ Creates an empty directory for the running test, removed once it finishes. `parent` holds it instead of the system…
      └─> onTestFinished(…)(): void [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:21]
        └─> removeDirectory(directory: string): void [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:87]
           ↳ Removes a directory and everything in it, if it is still there.
```

**23. `describe(…)`** — depth 5 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/fake-process-runner/fake-process-runner.utilities.unit.test.ts:12]
  └─> it(…)(): void [projects/common/testing/src/modules/fake-process-runner/fake-process-runner.utilities.unit.test.ts:31]
    └─> expect(…)(): never [projects/common/testing/src/modules/fake-process-runner/fake-process-runner.utilities.unit.test.ts:32]
      └─> answerFor<Result>(answer: ScriptedAnswer<Result>, call: number): Result [projects/common/testing/src/modules/fake-process-runner/fake-process-runner.utilities.ts:9]
         ↳ Picks the answer for the given call, the last one repeating.
        └─> isSequence<Result>(answer: ScriptedAnswer<Result>): answer is readonly Result[] [projects/common/testing/src/modules/fake-process-runner/fake-process-runner.utilities.ts:32]
           ↳ Tells a sequence of answers from a single one.
```

**24. `describe(…)`** — depth 5 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/mocks/modules/nx-execution/nx-execution.utilities.unit.test.ts:8]
  └─> describe(…)(): void [projects/common/testing/src/modules/mocks/modules/nx-execution/nx-execution.utilities.unit.test.ts:32]
    └─> it(…)(): void [projects/common/testing/src/modules/mocks/modules/nx-execution/nx-execution.utilities.unit.test.ts:33]
      └─> createTaskGraph(target: string, projects: readonly string[]): TaskGraph [projects/common/testing/src/modules/mocks/modules/nx-execution/nx-execution.utilities.ts:23]
         ↳ Builds the task graph of one `target` task for each project.
        └─> map(…)(…): [string, { cache: true; id: string; outputs: never[]; overrides: {}; parallelism: true; target: { project: string; target: string; }; }] [projects/common/testing/src/modules/mocks/modules/nx-execution/nx-execution.utilities.ts:32]
```

**25. `describe(…)`** — depth ≥ 5 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/testing-module/testing-module.utilities.unit.test.ts:16]
  └─> describe(…)(): void [projects/common/testing/src/modules/testing-module/testing-module.utilities.unit.test.ts:17]
    └─> it(…)(): Promise<void> [projects/common/testing/src/modules/testing-module/testing-module.utilities.unit.test.ts:18]
      └─> bootModule(module: DynamicModule | Type<unknown>): Promise<TestingModule> [projects/common/testing/src/modules/testing-module/testing-module.utilities.ts:19]
         ↳ Boots a root module with its real providers, closing it once the running test finishes.
        └─> onTestFinished(…)(): Promise<void> [projects/common/testing/src/modules/testing-module/testing-module.utilities.ts:26]
```

**26. `describe(…)`** — depth ≥ 5 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/testing-module/modules/application-contexts/application-contexts.utilities.unit.test.ts:23]
  └─> it(…)(): Promise<void> [projects/common/testing/src/modules/testing-module/modules/application-contexts/application-contexts.utilities.unit.test.ts:24]
    └─> countApplicationContexts<Boot extends unknown[]>(factory: ContextFactory<Boot>): ApplicationContexts [projects/common/testing/src/modules/testing-module/modules/application-contexts/application-contexts.utilities.ts:14]
       ↳ Counts the contexts the running test boots through its own `NestFactory` and closes, for code that must close each one…
      └─> mockImplementation(…)(...boot: Boot): Promise<INestApplicationContext> [projects/common/testing/src/modules/testing-module/modules/application-contexts/application-contexts.utilities.ts:22]
        └─> mockImplementation(…)(): Promise<void> [projects/common/testing/src/modules/testing-module/modules/application-contexts/application-contexts.utilities.ts:27]
```

**27. `createFileTree`** — depth 4 · exported

```text
🚀 createFileTree(files: Readonly<Record<string, string>>, options?: FileTreeOptions): string [projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.ts:12]
   ↳ Creates a temporary directory holding `files`, keyed by relative path, and returns its root, removed once the test…
  └─> createTemporaryDirectory(label: string, parent?: string): string [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:15]
     ↳ Creates an empty directory for the running test, removed once it finishes. `parent` holds it instead of the system…
    └─> onTestFinished(…)(): void [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:21]
      └─> removeDirectory(directory: string): void [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:87]
         ↳ Removes a directory and everything in it, if it is still there.
```

**28. `createTarballSandboxRunner`** — depth ≥ 4 · exported

```text
🚀 createTarballSandboxRunner(options: TarballSandboxOptions): Promise<TarballSandboxRunner> [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.ts:24]
   ↳ Installs packed tarballs from files into a fresh temporary project, so a test runs them exactly as a consumer would.
  └─> findTarballs(directory: string, packages: readonly string[]): string[] [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.ts:84]
     ↳ Finds each package's newest `<flat-name>-<version>.tgz` in a directory (`@scope/name` flattens to `scope-name`), in the…
    └─> map(…)(name: string): string [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.ts:90]
      └─> toSorted(…)(a: string, b: string): number [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.ts:97]
```

**29. `loadTypescriptInChildren`** — depth 4 · exported

```text
🚀 loadTypescriptInChildren(tsconfig: string): void [projects/common/testing/src/modules/capture/loader.utilities.ts:12]
   ↳ Gives node processes the test starts a TypeScript loader, whatever their folder.
  └─> overrideEnvironment(overrides: Readonly<Record<string, string | undefined>>): void [projects/common/testing/src/modules/capture/capture.utilities.ts:138]
     ↳ Sets environment variables for the running test, removing any given as `undefined`, and restores each to its prior…
    └─> onTestFinished(…)(): void [projects/common/testing/src/modules/capture/capture.utilities.ts:144]
      └─> setVariable(name: string, value: string | undefined): void [projects/common/testing/src/modules/capture/capture.utilities.ts:159]
         ↳ Sets one environment variable, or removes it for `undefined`.
```

**30. `FakeProcessRunner.captureAsync`** — depth ≥ 4 · exported

```text
🚀 FakeProcessRunner.captureAsync(executable: string, args: readonly string[]): Promise<FakeProcessResult> [projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.ts:72]
   ↳ Answers a call made without blocking exactly as `capture` would.
  └─> FakeProcessRunner.capture(executable: string, args: readonly string[]): FakeProcessResult [projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.ts:56]
     ↳ Answers a captured call from the script, and records it.
    └─> FakeProcessRunner.record(executable: string, args: readonly string[]): string [projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.ts:39]
       ↳ Records a call, runs its effect, and counts how often its line ran.
      └─> lookUp(…): Value | undefined [projects/common/testing/src/modules/fake-process-runner/fake-process-runner.utilities.ts:39]
         ↳ Finds the exact entry, else the longest matching `*` prefix.
```

**31. `FakeProcessRunner.captureToFile`** — depth ≥ 4 · exported

```text
🚀 FakeProcessRunner.captureToFile(executable: string, args: readonly string[]): FakeProcessResult [projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.ts:82]
   ↳ Answers like `capture`, minus the output; an effect writes the file.
  └─> FakeProcessRunner.capture(executable: string, args: readonly string[]): FakeProcessResult [projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.ts:56]
     ↳ Answers a captured call from the script, and records it.
    └─> FakeProcessRunner.record(executable: string, args: readonly string[]): string [projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.ts:39]
       ↳ Records a call, runs its effect, and counts how often its line ran.
      └─> lookUp(…): Value | undefined [projects/common/testing/src/modules/fake-process-runner/fake-process-runner.utilities.ts:39]
         ↳ Finds the exact entry, else the longest matching `*` prefix.
```

**32. `publish`** — depth ≥ 4 · orphan-root

```text
🚀 publish(…): Promise<void> [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:64]
  └─> findTarballs(directory: string, packages: readonly string[]): string[] [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.ts:84]
     ↳ Finds each package's newest `<flat-name>-<version>.tgz` in a directory (`@scope/name` flattens to `scope-name`), in the…
    └─> map(…)(name: string): string [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.ts:90]
      └─> toSorted(…)(a: string, b: string): number [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.ts:97]
```

**33. `describe(…)`** — depth 4 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/browser-stand-ins/browser-stand-ins.utilities.unit.test.ts:7]
  └─> describe(…)(): void [projects/common/testing/src/modules/browser-stand-ins/browser-stand-ins.utilities.unit.test.ts:8]
    └─> it(…)(): void [projects/common/testing/src/modules/browser-stand-ins/browser-stand-ins.utilities.unit.test.ts:9]
      └─> matchMediaStandIn(query: string): MediaQueryList [projects/common/testing/src/modules/browser-stand-ins/browser-stand-ins.utilities.ts:7]
         ↳ A jsdom stand-in for `window.matchMedia`, which components read on render: every query reports no match and no listener…
```

**34. `describe(…)`** — depth ≥ 4 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/command/modules/source-command/source-command.utilities.integration.test.ts:14]
  └─> it(…)(): Promise<void> [projects/common/testing/src/modules/command/modules/source-command/source-command.utilities.integration.test.ts:15]
    └─> runSourceCommand(options: SourceCommandOptions): Promise<SourceCommandResult> [projects/common/testing/src/modules/command/modules/source-command/source-command.utilities.ts:11]
       ↳ Runs a TypeScript entry through swc in a child process, with color off and a sanitized environment; it never throws.
      └─> createCommand(…): Command [projects/common/testing/src/modules/command/command.utilities.ts:22]
         ↳ Describes one child process: chain `inDirectory`, `withEnvironment` and `withTimeout`, then `run` it.
```

**35. `describe(…)`** — depth ≥ 4 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/command/modules/source-command/source-command.utilities.unit.test.ts:35]
  └─> it(…)(): Promise<void> [projects/common/testing/src/modules/command/modules/source-command/source-command.utilities.unit.test.ts:46]
    └─> runSourceCommand(options: SourceCommandOptions): Promise<SourceCommandResult> [projects/common/testing/src/modules/command/modules/source-command/source-command.utilities.ts:11]
       ↳ Runs a TypeScript entry through swc in a child process, with color off and a sanitized environment; it never throws.
      └─> createCommand(…): Command [projects/common/testing/src/modules/command/command.utilities.ts:22]
         ↳ Describes one child process: chain `inDirectory`, `withEnvironment` and `withTimeout`, then `run` it.
```

**36. `describe(…)`** — depth 4 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/testing/entries.unit.test.ts:44]
  └─> it(…)(): void [projects/common/testing/testing/entries.unit.test.ts:45]
    └─> reachablePackages(entry: string): string[] [projects/common/testing/testing/entries.unit.test.ts:11]
       ↳ Walks relative imports and re-exports from an entry, collecting bare specifiers.
      └─> filter(…)(candidate: string): boolean [projects/common/testing/testing/entries.unit.test.ts:31]
```

**37. `createTemporaryDirectory`** — depth 3 · exported

```text
🚀 createTemporaryDirectory(label: string, parent?: string): string [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:15]
   ↳ Creates an empty directory for the running test, removed once it finishes. `parent` holds it instead of the system…
  └─> onTestFinished(…)(): void [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:21]
    └─> removeDirectory(directory: string): void [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:87]
       ↳ Removes a directory and everything in it, if it is still there.
```

**38. `useTemporaryDirectory`** — depth 3 · exported

```text
🚀 useTemporaryDirectory(label: string): () => string [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:49]
   ↳ Creates one empty directory before the suite's first test, removed after it.
  └─> beforeAll(…)(): () => void [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:52]
    └─> makeDirectory(label: string, parent?: string): string [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:32]
       ↳ Makes a fresh directory under the real path of `parent`, created when missing, or of the system's temporary directory.
```

**39. `stageExample`** — depth 3 · exported

```text
🚀 stageExample(options: StageExampleOptions): string [projects/common/testing/src/modules/command/modules/example-run/example-run.utilities.ts:50]
   ↳ Copies a directory into a fresh temporary one and returns its root.
  └─> onTestFinished(…)(): void [projects/common/testing/src/modules/command/modules/example-run/example-run.utilities.ts:62]
    └─> removeStagedExample(root: string): void [projects/common/testing/src/modules/command/modules/example-run/example-run.utilities.ts:45]
       ↳ Removes a staged copy, whether or not the run that made it passed.
```

**40. `findTarballs`** — depth 3 · exported

```text
🚀 findTarballs(directory: string, packages: readonly string[]): string[] [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.ts:84]
   ↳ Finds each package's newest `<flat-name>-<version>.tgz` in a directory (`@scope/name` flattens to `scope-name`), in the…
  └─> map(…)(name: string): string [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.ts:90]
    └─> toSorted(…)(a: string, b: string): number [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.ts:97]
```

**41. `mockFileSystem`** — depth 3 · exported

```text
🚀 mockFileSystem(actual?: Readonly<Record<string, unknown>>): FileSystemMock [projects/common/testing/src/modules/file-system-mock/file-system-mock.utilities.ts:10]
   ↳ Builds a file-system `vi.mock` factory's module, served as named and `default` exports; given the real module,…
  └─> map(…)([name, value]: [string, unknown]): [string, unknown] [projects/common/testing/src/modules/file-system-mock/file-system-mock.utilities.ts:19]
    └─> isFunction(value: unknown): value is (...parameters: never[]) => unknown [projects/common/testing/src/modules/file-system-mock/file-system-mock.utilities.ts:31]
       ↳ Whether a module member is a function, which a spy can wrap.
```

**42. `captureOutput`** — depth 3 · exported

```text
🚀 captureOutput(): CapturedOutput [projects/common/testing/src/modules/capture/capture.utilities.ts:27]
   ↳ Captures stdout and stderr for the running test, keeping writes off the real streams and restoring both afterwards.
  └─> mockImplementation(…)(chunk: string | Uint8Array): true [projects/common/testing/src/modules/capture/capture.utilities.ts:32]
    └─> toText(chunk: string | Uint8Array): string [projects/common/testing/src/modules/capture/capture.utilities.ts:168]
       ↳ The text a stream write carried, whether it was a string or bytes.
```

**43. `captureStandardOutput`** — depth ≥ 3 · exported

```text
🚀 captureStandardOutput(action: () => Promise<unknown>): Promise<string> [projects/common/testing/src/modules/capture/capture.utilities.ts:58]
   ↳ Runs the action and returns all it wrote to stdout, kept off the real stream.
  └─> mockImplementation(…)(chunk: string | Uint8Array): true [projects/common/testing/src/modules/capture/capture.utilities.ts:64]
    └─> toText(chunk: string | Uint8Array): string [projects/common/testing/src/modules/capture/capture.utilities.ts:168]
       ↳ The text a stream write carried, whether it was a string or bytes.
```

**44. `expectProcessExitOne`** — depth 3 · exported

```text
🚀 expectProcessExitOne(action: () => Promise<void> | void): Promise<void> [projects/common/testing/src/modules/capture/capture.utilities.ts:82]
   ↳ Asserts that the action exits the process with code 1, then restores `process.exit`.
  └─> mockProcessExit(): MockInstance<typeof process.exit> [projects/common/testing/src/modules/capture/capture.utilities.ts:96]
     ↳ Makes `process.exit` throw `Error("process.exit:<code>")`; the spy is restored after the test.
    └─> mockImplementation(…)(code?: null | number | string): never [projects/common/testing/src/modules/capture/capture.utilities.ts:99]
```

**45. `overrideEnvironment`** — depth 3 · exported

```text
🚀 overrideEnvironment(overrides: Readonly<Record<string, string | undefined>>): void [projects/common/testing/src/modules/capture/capture.utilities.ts:138]
   ↳ Sets environment variables for the running test, removing any given as `undefined`, and restores each to its prior…
  └─> onTestFinished(…)(): void [projects/common/testing/src/modules/capture/capture.utilities.ts:144]
    └─> setVariable(name: string, value: string | undefined): void [projects/common/testing/src/modules/capture/capture.utilities.ts:159]
       ↳ Sets one environment variable, or removes it for `undefined`.
```

**46. `FakeProcessRunner.capture`** — depth ≥ 3 · exported

```text
🚀 FakeProcessRunner.capture(executable: string, args: readonly string[]): FakeProcessResult [projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.ts:56]
   ↳ Answers a captured call from the script, and records it.
  └─> FakeProcessRunner.record(executable: string, args: readonly string[]): string [projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.ts:39]
     ↳ Records a call, runs its effect, and counts how often its line ran.
    └─> lookUp(…): Value | undefined [projects/common/testing/src/modules/fake-process-runner/fake-process-runner.utilities.ts:39]
       ↳ Finds the exact entry, else the longest matching `*` prefix.
```

**47. `FakeProcessRunner.stream`** — depth ≥ 3 · exported

```text
🚀 FakeProcessRunner.stream(executable: string, args: readonly string[], input?: string): number [projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.ts:90]
   ↳ Records a streamed call, and ends it with its scripted exit code.
  └─> FakeProcessRunner.record(executable: string, args: readonly string[]): string [projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.ts:39]
     ↳ Records a call, runs its effect, and counts how often its line ran.
    └─> lookUp(…): Value | undefined [projects/common/testing/src/modules/fake-process-runner/fake-process-runner.utilities.ts:39]
       ↳ Finds the exact entry, else the longest matching `*` prefix.
```

**48. `countApplicationContexts`** — depth 3 · exported

```text
🚀 countApplicationContexts<Boot extends unknown[]>(factory: ContextFactory<Boot>): ApplicationContexts [projects/common/testing/src/modules/testing-module/modules/application-contexts/application-contexts.utilities.ts:14]
   ↳ Counts the contexts the running test boots through its own `NestFactory` and closes, for code that must close each one…
  └─> mockImplementation(…)(...boot: Boot): Promise<INestApplicationContext> [projects/common/testing/src/modules/testing-module/modules/application-contexts/application-contexts.utilities.ts:22]
    └─> mockImplementation(…)(): Promise<void> [projects/common/testing/src/modules/testing-module/modules/application-contexts/application-contexts.utilities.ts:27]
```

**49. `run`** — depth 3 · orphan-root

```text
🚀 run(…): Promise<{ exitCode: number | undefined; stderr: string; stdout: string; timedOut: boolean; }> [projects/common/testing/src/modules/command/command.utilities.ts:40]
  └─> ExecutionService.executeAsync(command: Command, options?: ExecutionOptions): Promise<ExecutionResult> [projects/common/processes/src/modules/execution/execution.service.ts:300]
     ↳ Runs a command to completion without blocking. Never rejects.
    └─> ExecutionService.resolveSpawnOptions(…): SpawnOptions [projects/common/processes/src/modules/execution/execution.service.ts:128]
       ↳ A child's folder, environment, deadline and three standard streams.
```

**50. `generate`** — depth ≥ 3 · orphan-root

```text
🚀 generate(…): Promise<CommandResult> [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.functions.ts:63]
  └─> command(name: string, args?: readonly string[]): Command [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.functions.ts:57]
    └─> createCommand(…): Command [projects/common/testing/src/modules/command/command.utilities.ts:22]
       ↳ Describes one child process: chain `inDirectory`, `withEnvironment` and `withTimeout`, then `run` it.
```

**51. `runTarget`** — depth ≥ 3 · orphan-root

```text
🚀 runTarget(target: string, args?: readonly string[] | undefined): Promise<CommandResult> [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.functions.ts:81]
  └─> command(name: string, args?: readonly string[]): Command [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.functions.ts:57]
    └─> createCommand(…): Command [projects/common/testing/src/modules/command/command.utilities.ts:22]
       ↳ Describes one child process: chain `inDirectory`, `withEnvironment` and `withTimeout`, then `run` it.
```

**52. `createWorkspace`** — depth ≥ 3 · orphan-root

```text
🚀 createWorkspace(workspaceOptions: ConsumerWorkspaceOptions): Promise<ConsumerWorkspace> [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:53]
  └─> bootstrapConsumerWorkspace(…): Promise<ConsumerWorkspace> [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.functions.ts:15]
     ↳ Creates a clean Nx consumer workspace in `directory` and installs it.
    └─> map(…)(name: string): [string, string] [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.functions.ts:22]
```

**53. `describe(…)`** — depth 3 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/browser-stand-ins/modules/test-server/test-server.utilities.unit.test.ts:10]
  └─> it(…)(): void [projects/common/testing/src/modules/browser-stand-ins/modules/test-server/test-server.utilities.unit.test.ts:11]
    └─> onTestFinished(…)(): void [projects/common/testing/src/modules/browser-stand-ins/modules/test-server/test-server.utilities.unit.test.ts:18]
```

**54. `describe(…)`** — depth 3 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/file-system-mock/file-system-mock.utilities.unit.test.ts:35]
  └─> it(…)(): void [projects/common/testing/src/modules/file-system-mock/file-system-mock.utilities.unit.test.ts:36]
    └─> existsThroughDefault(file: string): boolean [projects/common/testing/testing/fixtures/sample-file-reader.ts:5]
       ↳ Reads through the default export, as code that writes `import fs from "node:fs"` does.
```

**55. `describe(…)`** — depth 3 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/workspace-tree/workspace-tree.utilities.unit.test.ts:7]
  └─> it(…)(): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/workspace-tree/workspace-tree.utilities.unit.test.ts:8]
    └─> createWorkspaceTree(files?: Readonly<Record<string, string>>): Tree [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/workspace-tree/workspace-tree.utilities.ts:11]
       ↳ Builds an in-memory Nx workspace holding each given file at its workspace path, for testing a generator, executor, or…
```

**56. `describe(…)`** — depth 3 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/browser-stand-ins/modules/route-render/route-render.utilities.unit.test.tsx:46]
  └─> it(…)(): Promise<void> [projects/common/testing/src/modules/browser-stand-ins/modules/route-render/route-render.utilities.unit.test.tsx:51]
    └─> renderRoute(router: AnyRouter, path: string): Promise<RenderResult> [projects/common/testing/src/modules/browser-stand-ins/modules/route-render/route-render.utilities.tsx:12]
       ↳ Renders a router at a path, running its loader.
```

**57. `describe(…)`** — depth ≥ 3 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/testing/react-setup-after-reset.unit.test.ts:48]
  └─> describe(…)(): Promise<void> [projects/common/testing/testing/react-setup-after-reset.unit.test.ts:51]
    └─> registerTestServer(server: TestServer): void [projects/common/testing/src/modules/browser-stand-ins/modules/test-server/test-server.utilities.ts:11]
       ↳ Registers the server the React setup starts before a file's tests, resets after each and stops after the last.
```

**58. `describe(…)`** — depth ≥ 3 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/testing/react-setup-without-server.unit.test.ts:10]
  └─> describe(…)(): Promise<void> [projects/common/testing/testing/react-setup-without-server.unit.test.ts:13]
    └─> it(…)(): Promise<void> [projects/common/testing/testing/react-setup-without-server.unit.test.ts:16]
```

**59. `describe(…)`** — depth ≥ 3 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/testing/react-setup.unit.test.tsx:42]
  └─> describe(…)(): Promise<void> [projects/common/testing/testing/react-setup.unit.test.tsx:45]
    └─> it(…)(): void [projects/common/testing/testing/react-setup.unit.test.tsx:56]
```

**60. `sanitizeEnvironment`** — depth 2 · exported

```text
🚀 sanitizeEnvironment(…): Record<string, string> [projects/common/testing/src/modules/command/command.utilities.ts:85]
   ↳ Builds a child-process environment from the inherited keys alone, so `NX_*`, `npm_config_*` and tokens never leak in;…
  └─> flatMap(…)(this: undefined, key: string): (readonly [string, string])[] [projects/common/testing/src/modules/command/command.utilities.ts:89]
```

**61. `useWorkingDirectory`** — depth 2 · exported

```text
🚀 useWorkingDirectory(directory: string): void [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:76]
   ↳ Makes `process.cwd()` return `directory` for the running test, real or not, and restores it afterwards.
  └─> onTestFinished(…)(): void [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:79]
```

**62. `findGuideGaps`** — depth 2 · exported

```text
🚀 findGuideGaps(exampleName: string, options: GuideGapOptions): string[] [projects/common/testing/src/modules/command/modules/example-run/example-run.utilities.ts:14]
   ↳ Names what is missing from one example's guide: its README, and its link in the package guide's index.
  └─> filter(…)(problem: string): boolean [projects/common/testing/src/modules/command/modules/example-run/example-run.utilities.ts:27]
```

**63. `listExampleNames`** — depth 2 · exported

```text
🚀 listExampleNames(directory: string, excluded?: Iterable<string>): string[] [projects/common/testing/src/modules/command/modules/example-run/example-run.utilities.ts:31]
   ↳ Lists the folders in `directory`, alphabetically, minus any in `excluded`.
  └─> map(…)(entry: fs.Dirent<string>): string [projects/common/testing/src/modules/command/modules/example-run/example-run.utilities.ts:40]
```

**64. `findUndeclaredImports`** — depth 2 · exported

```text
🚀 findUndeclaredImports(directory: string): string[] [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:27]
   ↳ The packages an installed package's built files import and its manifest does not declare, as a bundled private package…
  └─> map(…)(match: RegExpExecArray): string [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:51]
```

**65. `runSourceCommand`** — depth ≥ 2 · exported

```text
🚀 runSourceCommand(options: SourceCommandOptions): Promise<SourceCommandResult> [projects/common/testing/src/modules/command/modules/source-command/source-command.utilities.ts:11]
   ↳ Runs a TypeScript entry through swc in a child process, with color off and a sanitized environment; it never throws.
  └─> createCommand(…): Command [projects/common/testing/src/modules/command/command.utilities.ts:22]
     ↳ Describes one child process: chain `inDirectory`, `withEnvironment` and `withTimeout`, then `run` it.
```

**66. `captureExitCode`** — depth 2 · exported

```text
🚀 captureExitCode(): () => typeof process.exitCode [projects/common/testing/src/modules/capture/capture.utilities.ts:12]
   ↳ Clears `process.exitCode` for the running test, so a command's code cannot leak; returns a reader.
  └─> onTestFinished(…)(): void [projects/common/testing/src/modules/capture/capture.utilities.ts:15]
```

**67. `mockProcessExit`** — depth 2 · exported

```text
🚀 mockProcessExit(): MockInstance<typeof process.exit> [projects/common/testing/src/modules/capture/capture.utilities.ts:96]
   ↳ Makes `process.exit` throw `Error("process.exit:<code>")`; the spy is restored after the test.
  └─> mockImplementation(…)(code?: null | number | string): never [projects/common/testing/src/modules/capture/capture.utilities.ts:99]
```

**68. `answerPrompts`** — depth 2 · exported

```text
🚀 answerPrompts(...answers: readonly PromptAnswers[]): void [projects/common/testing/src/modules/mocks/mocks.utilities.ts:22]
   ↳ Queues the answers the next `prompts` calls resolve with, one object per call, and drops any left unused once the…
  └─> onTestFinished(…)(): void [projects/common/testing/src/modules/mocks/mocks.utilities.ts:27]
```

**69. `mockDates`** — depth 2 · exported

```text
🚀 mockDates(date?: Date): void [projects/common/testing/src/modules/mocks/mocks.utilities.ts:55]
   ↳ Fakes timers at a fixed system time around each test, restoring real timers after. Call it inside a `describe`.
  └─> beforeEach(…)(): void [projects/common/testing/src/modules/mocks/mocks.utilities.ts:56]
```

**70. `mockExecFile`** — depth ≥ 2 · exported

```text
🚀 mockExecFile(…): ExecFileMock [projects/common/testing/src/modules/mocks/mocks.utilities.ts:70]
   ↳ `node:child_process` with `execFile` replaced by a fake that starts nothing: it asks `decide` how each call exits, then…
  └─> mockChildProcess(actual: typeof ChildProcess): ChildProcessMock [projects/common/testing/src/modules/mocks/mocks.utilities.ts:36]
     ↳ The `node:child_process` module with each process-starting function wrapped in a spy that runs the real process until a…
```

**71. `stubFetch`** — depth 2 · exported

```text
🚀 stubFetch(…): Mock<{ (input: RequestInfo | URL, init?: RequestInit): Promise<Response>; (input: string | URL | Request, init?: RequestInit): Promise<Response>; }> [projects/common/testing/src/modules/mocks/mocks.utilities.ts:116]
   ↳ Replaces global `fetch` with a mock that answers each request with the next response or error, in order, and restores…
  └─> onTestFinished(…)(): void [projects/common/testing/src/modules/mocks/mocks.utilities.ts:131]
```

**72. `createTaskGraph`** — depth 2 · exported

```text
🚀 createTaskGraph(target: string, projects: readonly string[]): TaskGraph [projects/common/testing/src/modules/mocks/modules/nx-execution/nx-execution.utilities.ts:23]
   ↳ Builds the task graph of one `target` task for each project.
  └─> map(…)(…): [string, { cache: true; id: string; outputs: never[]; overrides: {}; parallelism: true; target: { project: string; target: string; }; }] [projects/common/testing/src/modules/mocks/modules/nx-execution/nx-execution.utilities.ts:32]
```

**73. `bootModule`** — depth 2 · exported

```text
🚀 bootModule(module: DynamicModule | Type<unknown>): Promise<TestingModule> [projects/common/testing/src/modules/testing-module/testing-module.utilities.ts:19]
   ↳ Boots a root module with its real providers, closing it once the running test finishes.
  └─> onTestFinished(…)(): Promise<void> [projects/common/testing/src/modules/testing-module/testing-module.utilities.ts:26]
```

**74. `buildTestingModule`** — depth 2 · exported

```text
🚀 buildTestingModule(…): Promise<BuiltTestingModule<Target>> [projects/common/testing/src/modules/testing-module/testing-module.utilities.ts:37]
   ↳ Compiles a testing module around the class, with a logger mock and a deep mock per `mocks` class; resolving fails on…
  └─> map(…)(token: Type<unknown>): { provide: Type<unknown>; useValue: object; } [projects/common/testing/src/modules/testing-module/testing-module.utilities.ts:48]
```

**75. `readChangedMembers`** — depth ≥ 2 · exported

```text
🚀 readChangedMembers(useHook: () => object, options?: RenderHookOptions<undefined>): string[] [projects/common/testing/src/modules/browser-stand-ins/modules/hook-render/hook-render.utilities.ts:11]
   ↳ The members of a hook's result that a rerender with equal inputs replaces or drops. A stable hook gives none.
  └─> filter(…)(name: string): boolean [projects/common/testing/src/modules/browser-stand-ins/modules/hook-render/hook-render.utilities.ts:23]
```

**76. `inDirectory`** — depth 2 · orphan-root

```text
🚀 inDirectory(next: string): Command [projects/common/testing/src/modules/command/command.utilities.ts:38]
  └─> createCommand(…): Command [projects/common/testing/src/modules/command/command.utilities.ts:22]
     ↳ Describes one child process: chain `inDirectory`, `withEnvironment` and `withTimeout`, then `run` it.
```

**77. `withEnvironment`** — depth 2 · orphan-root

```text
🚀 withEnvironment(variables: Readonly<Record<string, string>>): Command [projects/common/testing/src/modules/command/command.utilities.ts:61]
  └─> createCommand(…): Command [projects/common/testing/src/modules/command/command.utilities.ts:22]
     ↳ Describes one child process: chain `inDirectory`, `withEnvironment` and `withTimeout`, then `run` it.
```

**78. `withTimeout`** — depth 2 · orphan-root

```text
🚀 withTimeout(milliseconds: number): Command [projects/common/testing/src/modules/command/command.utilities.ts:66]
  └─> createCommand(…): Command [projects/common/testing/src/modules/command/command.utilities.ts:22]
     ↳ Describes one child process: chain `inDirectory`, `withEnvironment` and `withTimeout`, then `run` it.
```

**79. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(): void [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:56]
  └─> removeDirectory(directory: string): void [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:87]
     ↳ Removes a directory and everything in it, if it is still there.
```

**80. `command`** — depth ≥ 2 · orphan-root

```text
🚀 command(command: string, args?: readonly string[] | undefined): Command [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.ts:72]
  └─> createCommand(…): Command [projects/common/testing/src/modules/command/command.utilities.ts:22]
     ↳ Describes one child process: chain `inDirectory`, `withEnvironment` and `withTimeout`, then `run` it.
```

**81. `registerPlugin`** — depth 2 · orphan-root

```text
🚀 registerPlugin(plugin: string, options: Readonly<Record<string, unknown>> | undefined): void [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.functions.ts:65]
  └─> some(…)(entry: string | { options?: unknown; plugin: string; }): boolean [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.functions.ts:70]
```

**82. `command`** — depth ≥ 2 · orphan-root

```text
🚀 command(command: string, args: readonly string[] | undefined): Command [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:130]
  └─> current(): TarballSandboxRunner [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:113]
```

**83. `get directory`** — depth 2 · orphan-root

```text
🚀 get directory(): string [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:131]
  └─> current(): TarballSandboxRunner [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:113]
```

**84. `run`** — depth ≥ 2 · orphan-root

```text
🚀 run(directory: string, args: readonly string[]): Promise<CommandResult> [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:134]
  └─> current(): TarballSandboxRunner [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:113]
```

**85. `get sandbox`** — depth 2 · orphan-root

```text
🚀 get sandbox(): TarballSandboxRunner [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:142]
  └─> current(): TarballSandboxRunner [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:113]
```

**86. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(isTerminal: boolean): void [projects/common/testing/src/modules/capture/capture.utilities.ts:117]
  └─> onTestFinished(…)(): void [projects/common/testing/src/modules/capture/capture.utilities.ts:124]
```

**87. `beforeAll(…)`** — depth ≥ 2 · orphan-root

```text
🚀 beforeAll(…)(): Promise<void> [projects/common/testing/src/react-setup.ts:45]
  └─> importHolderModule(): Promise<typeof holderModule> [projects/common/testing/src/react-setup.ts:79]
     ↳ Imports the holder afresh, as a file that reset the modules filled a new one.
```

**88. `afterAll(…)`** — depth ≥ 2 · orphan-root

```text
🚀 afterAll(…)(): Promise<void> [projects/common/testing/src/react-setup.ts:63]
  └─> importHolderModule(): Promise<typeof holderModule> [projects/common/testing/src/react-setup.ts:79]
     ↳ Imports the holder afresh, as a file that reset the modules filled a new one.
```

**89. `beforeEach(…)`** — depth 2 · orphan-root

```text
🚀 beforeEach(…)(): void [projects/common/testing/src/setup.ts:33]
  └─> mockImplementation(…)(): void [projects/common/testing/src/setup.ts:35]
```

**90. `map(…)`** — depth ≥ 2 · orphan-root

```text
🚀 map(…)(…): string [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.unit.test.ts:91]
  └─> messageOfRead(read: () => unknown): string [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.unit.test.ts:26]
     ↳ The message a read throws, or an empty string when it does not throw.
```

**91. `hoisted(…)`** — depth 2 · orphan-root

```text
🚀 hoisted(…)(…): { createCommand: Mock<(command: string, args?: readonly string[], settings?: { readonly directory?: string; readonly environment?: Readonly<Record<string, string>>; readonly timeout?: number; }) => Command>; run: Mock<...>; } [projects/common/testing/src/modules/command/modules/source-command/source-command.utilities.unit.test.ts:10]
  └─> fn(…)(): Command [projects/common/testing/src/modules/command/modules/source-command/source-command.utilities.unit.test.ts:20]
```

**92. `mock(…)`** — depth ≥ 2 · orphan-root

```text
🚀 mock(…)(…): Promise<typeof CommandUtilities> [projects/common/testing/src/modules/command/modules/source-command/source-command.utilities.unit.test.ts:25]
  └─> mockPartially<Module extends object>(actual: Module, overrides: Partial<Module>): Module [projects/common/testing/src/modules/mocks/mocks.utilities.ts:94]
     ↳ Replaces only the given members of a module, keeping the rest of the real module, for a `vi.mock` factory.
```

**93. `mock(…)`** — depth ≥ 2 · orphan-root

```text
🚀 mock(…)(…): Promise<ChildProcessMock> [projects/common/testing/src/modules/mocks/mocks.utilities.unit.test.ts:27]
  └─> mockChildProcess(actual: typeof ChildProcess): ChildProcessMock [projects/common/testing/src/modules/mocks/mocks.utilities.ts:36]
     ↳ The `node:child_process` module with each process-starting function wrapped in a spy that runs the real process until a…
```

**94. `mock(…)`** — depth ≥ 2 · orphan-root

```text
🚀 mock(…)(…): Promise<typeof TemporaryDirectory> [projects/common/testing/src/modules/mocks/mocks.utilities.unit.test.ts:35]
  └─> mockPartially<Module extends object>(actual: Module, overrides: Partial<Module>): Module [projects/common/testing/src/modules/mocks/mocks.utilities.ts:94]
     ↳ Replaces only the given members of a module, keeping the rest of the real module, for a `vi.mock` factory.
```

**95. `bundle`** — depth 2 · orphan-root

```text
🚀 bundle(): Promise<void> [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.unit.test.ts:16]
  └─> writeFileTree(root: string, files: Readonly<Record<string, string>>): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.ts:51]
     ↳ Writes each file under `root`, keyed by relative path, creating the directories on the way.
```

**96. `describe(…)`** — depth 2 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.unit.test.ts:52]
  └─> it(…)(): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.unit.test.ts:53]
```

**97. `describe(…)`** — depth 2 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/testing/setup.unit.test.ts:12]
  └─> it(…)(): void [projects/common/testing/testing/setup.unit.test.ts:15]
```

**98. `reset`** — depth 2 · orphan-root

```text
🚀 reset(): Promise<void> [projects/common/testing/testing/react-setup.unit.test.tsx:12]
  └─> anonymous(resolve: (value: unknown) => void): void [projects/common/testing/testing/react-setup.unit.test.tsx:14]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `describe(…)` | 8 | `describe(…)`, `describe(…)`, `describe(…)`, `describe(…)`, `describe(…)`, `describe(…)`, `describe(…)`, `describe(…)` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:27` |
| `describe(…)` | 8 | `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)`, `describe(…)`, `it(…)` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:177` |
| `describe(…)` | 8 | `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it.each([ ["a final line break", "out\n", "err\n", "out", "err"], ["a final CRLF", "out\r\n", "err\r\n", "out", "err"], ["only one of several", "a\n\n", "b\n\n", "a\n", "b\n"], ["interior breaks", "a\nb", "c\nd", "a\nb", "c\nd"], ])(…)`, `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:72` |

<details>
<summary>373 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `describe(…)` | 8 | `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.unit.test.ts:8` |
| `describe(…)` | 8 | `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/testing/setup.unit.test.ts:12` |
| `readRegisteredInputs` | 7 | `find(…)`, `map(…)`, `filter(…)`, `readList`, `readJson`, `map(…)`, `readRecord` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.ts:161` |
| `describe(…)` | 7 | `useTemporaryDirectory`, `beforeAll(…)`, `afterAll(…)`, `describe(…)`, `describe(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.unit.test.ts:15` |
| `describe(…)` | 7 | `beforeEach(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/command/modules/source-command/source-command.utilities.unit.test.ts:35` |
| `describe(…)` | 7 | `describe(…)`, `describe(…)`, `describe(…)`, `describe(…)`, `describe(…)`, `describe(…)`, `describe(…)` | `projects/common/testing/src/modules/mocks/mocks.utilities.unit.test.ts:52` |
| `describe(…)` | 7 | `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.unit.test.ts:32` |
| `describe(…)` | 7 | `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/testing/react-setup.unit.test.tsx:45` |
| `createTarballSandboxRunner` | 6 | `findTarballs`, `makeDirectory`, `readNames`, `map(…)`, `createCommand`, `dispose` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.ts:24` |
| `describe(…)` | 6 | `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.unit.test.ts:95` |
| `describe(…)` | 6 | `afterEach(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.unit.test.ts:57` |
| `describe(…)` | 6 | `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/fake-process-runner/fake-process-runner.utilities.unit.test.ts:12` |
| `describe(…)` | 6 | `it(…)`, `it(…)`, `it(…)`, `it(…)`, `describe(…)`, `it(…)` | `projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.unit.test.ts:105` |
| `describe(…)` | 5 | `useTemporaryDirectory`, `beforeAll(…)`, `describeContents`, `describeOmissions`, `describeInvalidRun` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.ts:32` |
| `describe(…)` | 5 | `it.each([ ["executors", executors], ["generators", generators], ])(…)`, `it.each(references.filter(({ field }) => MODULE_NAMES.has(field)))(…)`, `filter(…)`, `it.each(references.filter(({ field }) => field === "schema"))(…)`, `filter(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.ts:24` |
| `describe.each(shippedSkills)(…)` | 5 | `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.ts:31` |
| `describe(…)` | 5 | `beforeEach(…)`, `afterEach(…)`, `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/testing-module/modules/command-main/command-main.utilities.ts:20` |
| `describe(…)` | 5 | `describe(…)`, `describe(…)`, `describe(…)`, `describe(…)`, `describe(…)` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:18` |
| `describe(…)` | 5 | `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:19` |
| `describe(…)` | 5 | `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.unit.test.ts:52` |
| `run` | 4 | `ExecutionService.executeAsync`, `ExecutionService.constructor`, `withLocalBinaries`, `sanitizeEnvironment` | `projects/common/testing/src/modules/command/command.utilities.ts:40` |
| `createFileTree` | 4 | `createTemporaryDirectory`, `writeFileTree`, `initializeRepository`, `linkFiles` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.ts:12` |
| `startVerdaccioPluginRunner` | 4 | `makeDirectory`, `createServer`, `connect`, `stop` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:34` |
| `findUndeclaredImports` | 4 | `map(…)`, `flatMap(…)`, `map(…)`, `filter(…)` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:27` |
| `FakeProcessRunner.capture` | 4 | `FakeProcessRunner.record`, `lookUp`, `answerFor`, `FakeProcessRunner.take` | `projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.ts:56` |
| `FakeProcessRunner.stream` | 4 | `FakeProcessRunner.record`, `lookUp`, `answerFor`, `FakeProcessRunner.take` | `projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.ts:90` |
| `describeOmissions` | 4 | `it(…)`, `it(…)`, `it.each(SHARED_PACKAGES)(…)`, `it(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.ts:112` |
| `findModuleProblems` | 4 | `readJson`, `readRecord`, `flatMap(…)`, `resolveExport` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.ts:78` |
| `describe(…)` | 4 | `beforeAll(…)`, `afterAll(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:136` |
| `createFixtureTarball` | 4 | `ExecutionService.constructor`, `ExecutionService.requireSuccess`, `ExecutionService.executeAsync`, `ExecutionService.commandLine` | `projects/common/testing/testing/tarball-fixture.ts:18` |
| `it(…)` | 4 | `FakeProcessRunner.constructor`, `succeeded`, `failed`, `FakeProcessRunner.capture` | `projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.unit.test.ts:37` |
| `describe(…)` | 4 | `it(…)`, `it(…)`, `it(…)`, `describe(…)` | `projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.unit.test.ts:19` |
| `describe(…)` | 4 | `describe(…)`, `describe(…)`, `describe(…)`, `describe(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.unit.test.ts:91` |
| `describe(…)` | 4 | `it(…)`, `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/testing-module/testing-module.utilities.unit.test.ts:46` |
| `describe(…)` | 4 | `describe(…)`, `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/testing/react-setup-after-reset.unit.test.ts:48` |
| `stageExample` | 3 | `makeDirectory`, `onTestFinished(…)`, `writeFileTree` | `projects/common/testing/src/modules/command/modules/example-run/example-run.utilities.ts:50` |
| `map(…)` | 3 | `toSorted(…)`, `map(…)`, `filter(…)` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.ts:90` |
| `assertClosure` | 3 | `map(…)`, `map(…)`, `filter(…)` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.ts:116` |
| `readNames` | 3 | `readManifest`, `assertClosure`, `map(…)` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.ts:156` |
| `bootstrapConsumerWorkspace` | 3 | `map(…)`, `createCommand`, `describeWorkspace` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.functions.ts:15` |
| `mockFileSystem` | 3 | `map(…)`, `map(…)`, `filter(…)` | `projects/common/testing/src/modules/file-system-mock/file-system-mock.utilities.ts:10` |
| `captureOutput` | 3 | `mockImplementation(…)`, `mockImplementation(…)`, `onTestFinished(…)` | `projects/common/testing/src/modules/capture/capture.utilities.ts:27` |
| `describeContents` | 3 | `it(…)`, `it(…)`, `it.each(packages)(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.ts:62` |
| `missingDependencies` | 3 | `map(…)`, `filter(…)`, `filter(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.ts:171` |
| `findSchemaProblems` | 3 | `readList`, `readJson`, `some(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.ts:112` |
| `flatMap(…)` | 3 | `readRecord`, `map(…)`, `filter(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.ts:140` |
| `findBrokenLinks` | 3 | `flatMap(…)`, `filter(…)`, `map(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.ts:69` |
| `beforeEach(…)` | 3 | `mockImplementation(…)`, `mockImplementation(…)`, `mockImplementation(…)` | `projects/common/testing/src/setup.ts:33` |
| `describe(…)` | 3 | `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/browser-stand-ins/modules/hook-render/hook-render.utilities.unit.test.ts:48` |
| `it(…)` | 3 | `readChangedMembers(…)`, `readChangedMembers`, `readChangedMembers(…)` | `projects/common/testing/src/modules/browser-stand-ins/modules/hook-render/hook-render.utilities.unit.test.ts:57` |
| `describe(…)` | 3 | `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:28` |
| `it(…)` | 3 | `mockProcessExit`, `expect(…)`, `expect(…)` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:104` |
| `describe(…)` | 3 | `mockStandardInputTerminal`, `it.each([true, false])(…)`, `it(…)` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:119` |
| `describe(…)` | 3 | `describe(…)`, `describe(…)`, `describe(…)` | `projects/common/testing/src/modules/command/modules/example-run/example-run.utilities.unit.test.ts:17` |
| `it(…)` | 3 | `createFileTree`, `stageExample`, `removeStagedExample` | `projects/common/testing/src/modules/command/modules/example-run/example-run.utilities.unit.test.ts:77` |
| `describe(…)` | 3 | `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.unit.test.ts:109` |
| `describe(…)` | 3 | `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.unit.test.ts:19` |
| `it(…)` | 3 | `createTemporaryDirectory`, `createFixtureTarball`, `findTarballs` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.unit.test.ts:20` |
| `it(…)` | 3 | `createTemporaryDirectory`, `createFixtureTarball`, `expect(…)` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.unit.test.ts:44` |
| `it(…)` | 3 | `createTemporaryDirectory`, `createFixtureTarball`, `createTarballSandboxRunner` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.unit.test.ts:65` |
| `it(…)` | 3 | `createTemporaryDirectory`, `createFixtureTarball`, `createTarballSandboxRunner` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.unit.test.ts:95` |
| `it(…)` | 3 | `createTemporaryDirectory`, `createFixtureTarball`, `createTarballSandboxRunner` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.unit.test.ts:112` |
| `it(…)` | 3 | `createTemporaryDirectory`, `createFixtureTarball`, `createTarballSandboxRunner` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.unit.test.ts:126` |
| `it(…)` | 3 | `FakeProcessRunner.constructor`, `succeeded`, `FakeProcessRunner.capture` | `projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.unit.test.ts:9` |
| `it(…)` | 3 | `FakeProcessRunner.constructor`, `succeeded`, `FakeProcessRunner.capture` | `projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.unit.test.ts:27` |
| `it(…)` | 3 | `FakeProcessRunner.constructor`, `succeeded`, `FakeProcessRunner.captureAsync` | `projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.unit.test.ts:47` |
| `it(…)` | 3 | `FakeProcessRunner.constructor`, `succeeded`, `FakeProcessRunner.captureToFile` | `projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.unit.test.ts:55` |
| `it(…)` | 3 | `FakeProcessRunner.constructor`, `succeeded`, `FakeProcessRunner.capture` | `projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.unit.test.ts:61` |
| `describe(…)` | 3 | `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/file-system-mock/file-system-mock.utilities.unit.test.ts:35` |
| `describe(…)` | 3 | `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/mocks/mocks.utilities.unit.test.ts:159` |
| `describe(…)` | 3 | `describe(…)`, `describe(…)`, `it(…)` | `projects/common/testing/src/modules/mocks/mocks.utilities.unit.test.ts:186` |
| `describe(…)` | 3 | `mockDates`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/mocks/mocks.utilities.unit.test.ts:187` |
| `describe(…)` | 3 | `describe(…)`, `describe(…)`, `describe(…)` | `projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.unit.test.ts:18` |
| `describe(…)` | 3 | `beforeEach(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.unit.test.ts:43` |
| `describe(…)` | 3 | `describe(…)`, `it(…)`, `describe(…)` | `projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.unit.test.ts:63` |
| `describe(…)` | 3 | `useTemporaryDirectory`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.unit.test.ts:66` |
| `describe(…)` | 3 | `describe(…)`, `describe(…)`, `describe(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.unit.test.ts:18` |
| `describe(…)` | 3 | `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.unit.test.ts:97` |
| `describe(…)` | 3 | `describe(…)`, `describe(…)`, `describe(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.unit.test.ts:25` |
| `describe(…)` | 3 | `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.unit.test.ts:71` |
| `describe(…)` | 3 | `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/testing-module/testing-module.utilities.unit.test.ts:17` |
| `describe(…)` | 3 | `afterEach(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/browser-stand-ins/modules/route-render/route-render.utilities.unit.test.tsx:46` |
| `describe(…)` | 3 | `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/testing/entries.unit.test.ts:44` |
| `it(…)` | 3 | `map(…)`, `filter(…)`, `reachablePackages` | `projects/common/testing/testing/entries.unit.test.ts:45` |
| `describe(…)` | 3 | `registerTestServer`, `it(…)`, `it(…)` | `projects/common/testing/testing/react-setup-after-reset.unit.test.ts:51` |
| `createTemporaryDirectory` | 2 | `makeDirectory`, `onTestFinished(…)` | `projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:15` |
| `listExampleNames` | 2 | `map(…)`, `filter(…)` | `projects/common/testing/src/modules/command/modules/example-run/example-run.utilities.ts:31` |
| `createWorkspace` | 2 | `makeDirectory`, `bootstrapConsumerWorkspace` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:53` |
| `publish` | 2 | `findTarballs`, `publishTarball` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:64` |
| `connect` | 2 | `listen`, `createRegistryToken` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:103` |
| `usePackedRegistry` | 2 | `beforeAll(…)`, `afterAll(…)` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:75` |
| `usePackedSandbox` | 2 | `beforeAll(…)`, `afterAll(…)` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:111` |
| `mockProcessExit` | 2 | `mockImplementation(…)`, `onTestFinished(…)` | `projects/common/testing/src/modules/capture/capture.utilities.ts:96` |
| `overrideEnvironment` | 2 | `onTestFinished(…)`, `setVariable` | `projects/common/testing/src/modules/capture/capture.utilities.ts:138` |
| `mockDates` | 2 | `beforeEach(…)`, `afterEach(…)` | `projects/common/testing/src/modules/mocks/mocks.utilities.ts:55` |
| `mockExecFile` | 2 | `mockChildProcess`, `fn(…)` | `projects/common/testing/src/modules/mocks/mocks.utilities.ts:70` |
| `it(…)` | 2 | `filter(…)`, `listNames` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.ts:127` |
| `it(…)` | 2 | `filter(…)`, `listFiles` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.ts:144` |
| `describePluginManifest` | 2 | `readReferences`, `describe(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.ts:20` |
| ``it.each([ [ "makes a change to the plugin's source invalidate", `${source}.ts`, true, ], ["keeps the plugin's tests out of", `${source}.unit.test.ts`, false], ])(…)`` | 2 | `some(…)`, `readRegisteredInputs` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.ts:67` |
| `flatMap(…)` | 2 | `flatMap(…)`, `readCollection` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.ts:138` |
| `readCollection` | 2 | `readRecord`, `readJson` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.ts:178` |
| `describeShippedSkills` | 2 | `readShippedSkills`, `describe(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.ts:23` |
| `describe(…)` | 2 | `it(…)`, `describe.each(shippedSkills)(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.ts:26` |
| `readShippedSkills` | 2 | `map(…)`, `filter(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.ts:88` |
| `countApplicationContexts` | 2 | `mockImplementation(…)`, `onTestFinished(…)` | `projects/common/testing/src/modules/testing-module/modules/application-contexts/application-contexts.utilities.ts:14` |
| `it(…)` | 2 | `captureExitCode`, `runMain` | `projects/common/testing/src/modules/testing-module/modules/command-main/command-main.utilities.ts:45` |
| `describe(…)` | 2 | `it(…)`, `it(…)` | `projects/common/testing/src/modules/browser-stand-ins/browser-stand-ins.utilities.unit.test.ts:8` |
| `it(…)` | 2 | `matchMediaStandIn`, `expect(…)` | `projects/common/testing/src/modules/browser-stand-ins/browser-stand-ins.utilities.unit.test.ts:18` |
| `it(…)` | 2 | `readChangedMembers(…)`, `readChangedMembers` | `projects/common/testing/src/modules/browser-stand-ins/modules/hook-render/hook-render.utilities.unit.test.ts:49` |
| `it(…)` | 2 | `readChangedMembers(…)`, `readChangedMembers` | `projects/common/testing/src/modules/browser-stand-ins/modules/hook-render/hook-render.utilities.unit.test.ts:53` |
| `it(…)` | 2 | `onTestFinished(…)`, `registerTestServer` | `projects/common/testing/src/modules/browser-stand-ins/modules/test-server/test-server.utilities.unit.test.ts:11` |
| `describe(…)` | 2 | `it(…)`, `it(…)` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:54` |
| `it(…)` | 2 | `captureStandardOutput(…)`, `captureStandardOutput` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:55` |
| `it(…)` | 2 | `captureStandardOutput(…)`, `captureStandardOutput` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:67` |
| `describe(…)` | 2 | `it(…)`, `it(…)` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:81` |
| `describe(…)` | 2 | `it(…)`, `it(…)` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:103` |
| `it(…)` | 2 | `mockProcessExit`, `expect(…)` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:111` |
| `describe(…)` | 2 | `it(…)`, `it(…)` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:163` |
| `it(…)` | 2 | `expectProcessExitOne(…)`, `expectProcessExitOne` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:164` |
| `it(…)` | 2 | `expectProcessExitOne(…)`, `expectProcessExitOne` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:170` |
| `describe(…)` | 2 | `beforeEach(…)`, `it(…)` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:214` |
| `describe(…)` | 2 | `it(…)`, `it(…)` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:49` |
| `describe(…)` | 2 | `it(…)`, `it(…)` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:212` |
| `it(…)` | 2 | `createFileTree`, `listExampleNames` | `projects/common/testing/src/modules/command/modules/example-run/example-run.utilities.unit.test.ts:19` |
| `describe(…)` | 2 | `it(…)`, `it(…)` | `projects/common/testing/src/modules/command/modules/example-run/example-run.utilities.unit.test.ts:32` |
| `it(…)` | 2 | `createFileTree`, `findGuideGaps` | `projects/common/testing/src/modules/command/modules/example-run/example-run.utilities.unit.test.ts:33` |
| `it(…)` | 2 | `createFileTree`, `findGuideGaps` | `projects/common/testing/src/modules/command/modules/example-run/example-run.utilities.unit.test.ts:44` |
| `describe(…)` | 2 | `it(…)`, `it(…)` | `projects/common/testing/src/modules/command/modules/example-run/example-run.utilities.unit.test.ts:56` |
| `it(…)` | 2 | `createFileTree`, `stageExample` | `projects/common/testing/src/modules/command/modules/example-run/example-run.utilities.unit.test.ts:57` |
| `beforeAll(…)` | 2 | `createFixtureTarball`, `startVerdaccioPluginRunner` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.unit.test.ts:19` |
| `it(…)` | 2 | `createTemporaryDirectory`, `findUndeclaredImports` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.unit.test.ts:127` |
| `describe(…)` | 2 | `describe(…)`, `describe(…)` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.unit.test.ts:18` |
| `it(…)` | 2 | `createTemporaryDirectory`, `createTarballSandboxRunner` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.unit.test.ts:143` |
| `describe(…)` | 2 | `it(…)`, `it(…)` | `projects/common/testing/src/modules/command/modules/source-command/source-command.utilities.integration.test.ts:14` |
| `it(…)` | 2 | `runSourceCommand`, `withoutNodeWarnings` | `projects/common/testing/src/modules/command/modules/source-command/source-command.utilities.integration.test.ts:15` |
| `it(…)` | 2 | `FakeProcessRunner.constructor`, `expect(…)` | `projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.unit.test.ts:19` |
| `it(…)` | 2 | `FakeProcessRunner.constructor`, `FakeProcessRunner.stream` | `projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.unit.test.ts:73` |
| `it(…)` | 2 | `succeeded`, `failed` | `projects/common/testing/src/modules/fake-process-runner/fake-process-runner.utilities.unit.test.ts:13` |
| `it(…)` | 2 | `existsThroughDefault`, `readThroughNamed` | `projects/common/testing/src/modules/file-system-mock/file-system-mock.utilities.unit.test.ts:36` |
| `describe(…)` | 2 | `it(…)`, `it(…)` | `projects/common/testing/src/modules/mocks/mocks.utilities.unit.test.ts:53` |
| `describe(…)` | 2 | `it(…)`, `it(…)` | `projects/common/testing/src/modules/mocks/mocks.utilities.unit.test.ts:81` |
| `it(…)` | 2 | `mockExecFile(…)`, `mockExecFile` | `projects/common/testing/src/modules/mocks/mocks.utilities.unit.test.ts:82` |
| `it(…)` | 2 | `mockExecFile(…)`, `mockExecFile` | `projects/common/testing/src/modules/mocks/mocks.utilities.unit.test.ts:101` |
| `describe(…)` | 2 | `it(…)`, `it(…)` | `projects/common/testing/src/modules/mocks/mocks.utilities.unit.test.ts:132` |
| `it(…)` | 2 | `stubFetch`, `textOf` | `projects/common/testing/src/modules/mocks/mocks.utilities.unit.test.ts:135` |
| `describe(…)` | 2 | `mockDates`, `it(…)` | `projects/common/testing/src/modules/mocks/mocks.utilities.unit.test.ts:202` |
| `describe(…)` | 2 | `describe(…)`, `describe(…)` | `projects/common/testing/src/modules/mocks/modules/nx-execution/nx-execution.utilities.unit.test.ts:8` |
| `describe(…)` | 2 | `it(…)`, `it(…)` | `projects/common/testing/src/modules/mocks/modules/nx-execution/nx-execution.utilities.unit.test.ts:9` |
| `describe(…)` | 2 | `useTemporaryDirectory`, `it(…)` | `projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.unit.test.ts:89` |
| `describe(…)` | 2 | `beforeEach(…)`, `it(…)` | `projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.unit.test.ts:127` |
| `it(…)` | 2 | `createFileTree`, `writeFileTree` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.unit.test.ts:20` |
| `it(…)` | 2 | `createTemporaryDirectory`, `loadFixture` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.unit.test.ts:98` |
| `describe(…)` | 2 | `it(…)`, `it(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.unit.test.ts:92` |
| `it(…)` | 2 | `map(…)`, `readReferences` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.unit.test.ts:93` |
| `it(…)` | 2 | `createFileTree`, `readReferences` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.unit.test.ts:107` |
| `it(…)` | 2 | `createFileTree`, `findModuleProblems` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.unit.test.ts:130` |
| `describe(…)` | 2 | `it(…)`, `it(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.unit.test.ts:157` |
| `it(…)` | 2 | `createFileTree`, `findSchemaProblems` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.unit.test.ts:158` |
| `describe(…)` | 2 | `it(…)`, `it.each([ ["no front matter", "Body"], ["front matter that is not a mapping", "---\njust text\n---\nBody"], ])(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.unit.test.ts:33` |
| `it(…)` | 2 | `createFileTree`, `readShippedSkills` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.unit.test.ts:34` |
| `it.each([ ["no front matter", "Body"], ["front matter that is not a mapping", "---\njust text\n---\nBody"], ])(…)` | 2 | `createFileTree`, `readShippedSkills` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.unit.test.ts:62` |
| `it(…)` | 2 | `createFileTree`, `findBrokenLinks` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.unit.test.ts:72` |
| `it(…)` | 2 | `createFileTree`, `findBrokenLinks` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.unit.test.ts:80` |
| `it(…)` | 2 | `createFileTree`, `findBrokenLinks` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.unit.test.ts:88` |
| `describe(…)` | 2 | `it(…)`, `it(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/workspace-tree/workspace-tree.utilities.unit.test.ts:7` |
| `describe(…)` | 2 | `describe(…)`, `describe(…)` | `projects/common/testing/src/modules/testing-module/testing-module.utilities.unit.test.ts:16` |
| `it(…)` | 2 | `buildTestingModule`, `SampleGreeterService.greet` | `projects/common/testing/src/modules/testing-module/testing-module.utilities.unit.test.ts:47` |
| `it(…)` | 2 | `buildTestingModule`, `SampleGreeterService.greet` | `projects/common/testing/src/modules/testing-module/testing-module.utilities.unit.test.ts:70` |
| `describe(…)` | 2 | `it(…)`, `it(…)` | `projects/common/testing/src/modules/testing-module/modules/application-contexts/application-contexts.utilities.unit.test.ts:23` |
| `it(…)` | 2 | `buildFactory`, `countApplicationContexts` | `projects/common/testing/src/modules/testing-module/modules/application-contexts/application-contexts.utilities.unit.test.ts:24` |
| `it(…)` | 2 | `buildFactory`, `countApplicationContexts` | `projects/common/testing/src/modules/testing-module/modules/application-contexts/application-contexts.utilities.unit.test.ts:36` |
| `it(…)` | 2 | `renderRoute`, `getRouter` | `projects/common/testing/src/modules/browser-stand-ins/modules/route-render/route-render.utilities.unit.test.tsx:51` |
| `it(…)` | 2 | `renderRoute`, `getRouter` | `projects/common/testing/src/modules/browser-stand-ins/modules/route-render/route-render.utilities.unit.test.tsx:61` |
| `describe(…)` | 2 | `describe(…)`, `it(…)` | `projects/common/testing/testing/react-setup-without-server.unit.test.ts:10` |
| `describe(…)` | 2 | `describe(…)`, `it(…)` | `projects/common/testing/testing/react-setup.unit.test.tsx:42` |
| `inDirectory` | 1 | `createCommand` | `projects/common/testing/src/modules/command/command.utilities.ts:38` |
| `withEnvironment` | 1 | `createCommand` | `projects/common/testing/src/modules/command/command.utilities.ts:61` |
| `withTimeout` | 1 | `createCommand` | `projects/common/testing/src/modules/command/command.utilities.ts:66` |
| `sanitizeEnvironment` | 1 | `flatMap(…)` | `projects/common/testing/src/modules/command/command.utilities.ts:85` |
| `onTestFinished(…)` | 1 | `removeDirectory` | `projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:21` |
| `useTemporaryDirectory` | 1 | `beforeAll(…)` | `projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:49` |
| `beforeAll(…)` | 1 | `makeDirectory` | `projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:52` |
| `anonymous` | 1 | `removeDirectory` | `projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:56` |
| `useWorkingDirectory` | 1 | `onTestFinished(…)` | `projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:76` |
| `initializeRepository` | 1 | `filter(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.ts:66` |
| `findGuideGaps` | 1 | `filter(…)` | `projects/common/testing/src/modules/command/modules/example-run/example-run.utilities.ts:14` |
| `onTestFinished(…)` | 1 | `removeStagedExample` | `projects/common/testing/src/modules/command/modules/example-run/example-run.utilities.ts:62` |
| `command` | 1 | `createCommand` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.ts:72` |
| `findTarballs` | 1 | `map(…)` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.ts:84` |
| `readManifest` | 1 | `createCommand` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.ts:141` |
| `command` | 1 | `createCommand` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.functions.ts:57` |
| `generate` | 1 | `command` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.functions.ts:63` |
| `registerPlugin` | 1 | `some(…)` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.functions.ts:65` |
| `runTarget` | 1 | `command` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.functions.ts:81` |
| `stop` | 1 | `closeServer` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:41` |
| `closeServer` | 1 | `anonymous` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:93` |
| `anonymous` | 1 | `close(…)` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:94` |
| `createServer` | 1 | `map(…)` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:145` |
| `listen` | 1 | `anonymous` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:169` |
| `anonymous` | 1 | `listen(…)` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:170` |
| `publishTarball` | 1 | `createCommand` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:179` |
| `beforeAll(…)` | 1 | `startVerdaccioPluginRunner` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:80` |
| `beforeAll(…)` | 1 | `createTarballSandboxRunner` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:121` |
| `command` | 1 | `current` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:130` |
| `get directory` | 1 | `current` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:131` |
| `run` | 1 | `current` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:134` |
| `get sandbox` | 1 | `current` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:142` |
| `runSourceCommand` | 1 | `createCommand` | `projects/common/testing/src/modules/command/modules/source-command/source-command.utilities.ts:11` |
| `map(…)` | 1 | `isFunction` | `projects/common/testing/src/modules/file-system-mock/file-system-mock.utilities.ts:19` |
| `captureExitCode` | 1 | `onTestFinished(…)` | `projects/common/testing/src/modules/capture/capture.utilities.ts:12` |
| `mockImplementation(…)` | 1 | `toText` | `projects/common/testing/src/modules/capture/capture.utilities.ts:32` |
| `mockImplementation(…)` | 1 | `toText` | `projects/common/testing/src/modules/capture/capture.utilities.ts:38` |
| `captureStandardOutput` | 1 | `mockImplementation(…)` | `projects/common/testing/src/modules/capture/capture.utilities.ts:58` |
| `mockImplementation(…)` | 1 | `toText` | `projects/common/testing/src/modules/capture/capture.utilities.ts:64` |
| `expectProcessExitOne` | 1 | `mockProcessExit` | `projects/common/testing/src/modules/capture/capture.utilities.ts:82` |
| `anonymous` | 1 | `onTestFinished(…)` | `projects/common/testing/src/modules/capture/capture.utilities.ts:117` |
| `onTestFinished(…)` | 1 | `setVariable` | `projects/common/testing/src/modules/capture/capture.utilities.ts:144` |
| `loadTypescriptInChildren` | 1 | `overrideEnvironment` | `projects/common/testing/src/modules/capture/loader.utilities.ts:12` |
| `answerFor` | 1 | `isSequence` | `projects/common/testing/src/modules/fake-process-runner/fake-process-runner.utilities.ts:9` |
| `FakeProcessRunner.record` | 1 | `lookUp` | `projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.ts:39` |
| `FakeProcessRunner.captureAsync` | 1 | `FakeProcessRunner.capture` | `projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.ts:72` |
| `FakeProcessRunner.captureToFile` | 1 | `FakeProcessRunner.capture` | `projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.ts:82` |
| `answerPrompts` | 1 | `onTestFinished(…)` | `projects/common/testing/src/modules/mocks/mocks.utilities.ts:22` |
| `stubFetch` | 1 | `onTestFinished(…)` | `projects/common/testing/src/modules/mocks/mocks.utilities.ts:116` |
| `createTaskGraph` | 1 | `map(…)` | `projects/common/testing/src/modules/mocks/modules/nx-execution/nx-execution.utilities.ts:23` |
| `describeApplicationBundle` | 1 | `describe(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.ts:26` |
| `beforeAll(…)` | 1 | `runInvalidEnvironment` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.ts:43` |
| `it(…)` | 1 | `every(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.ts:81` |
| `describeInvalidRun` | 1 | `it(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.ts:102` |
| `it(…)` | 1 | `filter(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.ts:117` |
| `filter(…)` | 1 | `some(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.ts:120` |
| `it.each(SHARED_PACKAGES)(…)` | 1 | `missingDependencies` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.ts:137` |
| `listFiles` | 1 | `flatMap(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.ts:154` |
| `flatMap(…)` | 1 | `listFiles` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.ts:155` |
| `listNames` | 1 | `flatMap(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.ts:163` |
| `flatMap(…)` | 1 | `listNames` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.ts:164` |
| `filter(…)` | 1 | `some(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.ts:186` |
| `runInvalidEnvironment` | 1 | `writeFileTree` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.ts:197` |
| `it.each([ ["executors", executors], ["generators", generators], ])(…)` | 1 | `readCollection` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.ts:28` |
| `it.each(references.filter(({ field }) => MODULE_NAMES.has(field)))(…)` | 1 | `findModuleProblems` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.ts:36` |
| `it.each(references.filter(({ field }) => field === "schema"))(…)` | 1 | `findSchemaProblems` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.ts:43` |
| `describePluginRegistration` | 1 | `describe(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.ts:54` |
| `describe(…)` | 1 | ``it.each([ [ "makes a change to the plugin's source invalidate", `${source}.ts`, true, ], ["keeps the plugin's tests out of", `${source}.unit.test.ts`, false], ])(…)`` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.ts:59` |
| `readReferences` | 1 | `flatMap(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.ts:134` |
| `map(…)` | 1 | `readRecord` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.ts:167` |
| `it(…)` | 1 | `findBrokenLinks` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.ts:58` |
| `map(…)` | 1 | `isRecord` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.ts:91` |
| `mockImplementation(…)` | 1 | `mockImplementation(…)` | `projects/common/testing/src/modules/testing-module/modules/application-contexts/application-contexts.utilities.ts:22` |
| `describeCommandMain` | 1 | `describe(…)` | `projects/common/testing/src/modules/testing-module/modules/command-main/command-main.utilities.ts:19` |
| `it(…)` | 1 | `runMain` | `projects/common/testing/src/modules/testing-module/modules/command-main/command-main.utilities.ts:29` |
| `it(…)` | 1 | `runMain` | `projects/common/testing/src/modules/testing-module/modules/command-main/command-main.utilities.ts:37` |
| `runMain` | 1 | `waitFor(…)` | `projects/common/testing/src/modules/testing-module/modules/command-main/command-main.utilities.ts:68` |
| `bootModule` | 1 | `onTestFinished(…)` | `projects/common/testing/src/modules/testing-module/testing-module.utilities.ts:19` |
| `buildTestingModule` | 1 | `map(…)` | `projects/common/testing/src/modules/testing-module/testing-module.utilities.ts:37` |
| `beforeAll(…)` | 1 | `importHolderModule` | `projects/common/testing/src/react-setup.ts:45` |
| `afterAll(…)` | 1 | `importHolderModule` | `projects/common/testing/src/react-setup.ts:63` |
| `readChangedMembers` | 1 | `filter(…)` | `projects/common/testing/src/modules/browser-stand-ins/modules/hook-render/hook-render.utilities.ts:11` |
| `describe(…)` | 1 | `describe(…)` | `projects/common/testing/src/modules/browser-stand-ins/browser-stand-ins.utilities.unit.test.ts:7` |
| `it(…)` | 1 | `matchMediaStandIn` | `projects/common/testing/src/modules/browser-stand-ins/browser-stand-ins.utilities.unit.test.ts:9` |
| `useMixed` | 1 | `useCallback(…)` | `projects/common/testing/src/modules/browser-stand-ins/modules/hook-render/hook-render.utilities.unit.test.ts:37` |
| `readChangedMembers(…)` | 1 | `useMixed` | `projects/common/testing/src/modules/browser-stand-ins/modules/hook-render/hook-render.utilities.unit.test.ts:50` |
| `readChangedMembers(…)` | 1 | `useDropped` | `projects/common/testing/src/modules/browser-stand-ins/modules/hook-render/hook-render.utilities.unit.test.ts:54` |
| `readChangedMembers(…)` | 1 | `useShared` | `projects/common/testing/src/modules/browser-stand-ins/modules/hook-render/hook-render.utilities.unit.test.ts:58` |
| `readChangedMembers(…)` | 1 | `useShared` | `projects/common/testing/src/modules/browser-stand-ins/modules/hook-render/hook-render.utilities.unit.test.ts:60` |
| `describe(…)` | 1 | `it(…)` | `projects/common/testing/src/modules/browser-stand-ins/modules/test-server/test-server.utilities.unit.test.ts:10` |
| `flushed` | 1 | `anonymous` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:16` |
| `anonymous` | 1 | `write(…)` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:17` |
| `it(…)` | 1 | `captureOutput` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:29` |
| `it(…)` | 1 | `captureOutput` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:40` |
| `it(…)` | 1 | `flushed` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:48` |
| `it(…)` | 1 | `captureExitCode` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:84` |
| `beforeAll(…)` | 1 | `mockStandardInputTerminal` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:139` |
| `it(…)` | 1 | `overrideEnvironment` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:181` |
| `it(…)` | 1 | `overrideEnvironment` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:193` |
| `it(…)` | 1 | `overrideEnvironment` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:203` |
| `beforeEach(…)` | 1 | `overrideEnvironment` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:215` |
| `describe(…)` | 1 | `it(…)` | `projects/common/testing/src/modules/capture/loader.utilities.unit.test.ts:10` |
| `it(…)` | 1 | `loadTypescriptInChildren` | `projects/common/testing/src/modules/capture/loader.utilities.unit.test.ts:11` |
| `it(…)` | 1 | `withoutNodeWarnings` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:24` |
| `it(…)` | 1 | `withoutNodeWarnings` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:28` |
| `it(…)` | 1 | `withoutNodeWarnings` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:34` |
| `it(…)` | 1 | `withoutNodeWarnings` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:38` |
| `it(…)` | 1 | `withoutNodeWarnings` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:44` |
| `it(…)` | 1 | `sanitizeEnvironment` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:50` |
| `it(…)` | 1 | `sanitizeEnvironment` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:62` |
| `it(…)` | 1 | `createCommand` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:75` |
| `it(…)` | 1 | `createCommand` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:91` |
| `it(…)` | 1 | `createCommand` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:103` |
| `it(…)` | 1 | `createCommand` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:116` |
| `it.each([ ["a final line break", "out\n", "err\n", "out", "err"], ["a final CRLF", "out\r\n", "err\r\n", "out", "err"], ["only one of several", "a\n\n", "b\n\n", "a\n", "b\n"], ["interior breaks", "a\nb", "c\nd", "a\nb", "c\nd"], ])(…)` | 1 | `createCommand` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:131` |
| `it(…)` | 1 | `createCommand` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:146` |
| `it(…)` | 1 | `createCommand` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:154` |
| `it(…)` | 1 | `createCommand` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:165` |
| `describe(…)` | 1 | `it.each([ [ "a task that passed", "\n> nx run a:check\n\nReport\n\n> quoted\n\n\n\n NX Successfully ran target check for project a\n\n\n Run duration: 1s\n", "Report\n\n> quoted", ], [ "a task that failed", "\n> nx run a:check\n\n\n> a:check\nReport\n\n\n Run duration: 1s\n", "Report", ], [ "a log line", "\n> nx run a:check\n\nINFO: b\nReport\n", "INFO: b\nReport", ], ["a silent task", "\n> nx run a:check\n\n\n\n", ""], ])(…)` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:189` |
| `it.each([ [ "a task that passed", "\n> nx run a:check\n\nReport\n\n> quoted\n\n\n\n NX Successfully ran target check for project a\n\n\n Run duration: 1s\n", "Report\n\n> quoted", ], [ "a task that failed", "\n> nx run a:check\n\n\n> a:check\nReport\n\n\n Run duration: 1s\n", "Report", ], [ "a log line", "\n> nx run a:check\n\nINFO: b\nReport\n", "INFO: b\nReport", ], ["a silent task", "\n> nx run a:check\n\n\n\n", ""], ])(…)` | 1 | `readTaskOutput` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:207` |
| `it(…)` | 1 | `withLocalBinaries` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:213` |
| `it(…)` | 1 | `withLocalBinaries` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:227` |
| `describe(…)` | 1 | `it(…)` | `projects/common/testing/src/modules/command/modules/example-run/example-run.utilities.unit.test.ts:18` |
| `it(…)` | 1 | `startVerdaccioPluginRunner` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.unit.test.ts:163` |
| `it(…)` | 1 | `startVerdaccioPluginRunner` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.unit.test.ts:173` |
| `map(…)` | 1 | `messageOfRead` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.unit.test.ts:91` |
| `it(…)` | 1 | `every(…)` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.unit.test.ts:118` |
| `it(…)` | 1 | `installedVersion` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.unit.test.ts:123` |
| `it(…)` | 1 | `expect(…)` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.unit.test.ts:38` |
| `expect(…)` | 1 | `findTarballs` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.unit.test.ts:39` |
| `expect(…)` | 1 | `findTarballs` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.unit.test.ts:51` |
| `it(…)` | 1 | `runSourceCommand` | `projects/common/testing/src/modules/command/modules/source-command/source-command.utilities.integration.test.ts:34` |
| `hoisted(…)` | 1 | `fn(…)` | `projects/common/testing/src/modules/command/modules/source-command/source-command.utilities.unit.test.ts:10` |
| `mock(…)` | 1 | `mockPartially` | `projects/common/testing/src/modules/command/modules/source-command/source-command.utilities.unit.test.ts:25` |
| `it(…)` | 1 | `runSourceCommand` | `projects/common/testing/src/modules/command/modules/source-command/source-command.utilities.unit.test.ts:46` |
| `it(…)` | 1 | `runSourceCommand` | `projects/common/testing/src/modules/command/modules/source-command/source-command.utilities.unit.test.ts:60` |
| `it(…)` | 1 | `runSourceCommand` | `projects/common/testing/src/modules/command/modules/source-command/source-command.utilities.unit.test.ts:71` |
| `it(…)` | 1 | `runSourceCommand` | `projects/common/testing/src/modules/command/modules/source-command/source-command.utilities.unit.test.ts:85` |
| `it(…)` | 1 | `runSourceCommand` | `projects/common/testing/src/modules/command/modules/source-command/source-command.utilities.unit.test.ts:94` |
| `it(…)` | 1 | `runSourceCommand` | `projects/common/testing/src/modules/command/modules/source-command/source-command.utilities.unit.test.ts:109` |
| `expect(…)` | 1 | `FakeProcessRunner.capture` | `projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.unit.test.ts:22` |
| `it(…)` | 1 | `answerFor` | `projects/common/testing/src/modules/fake-process-runner/fake-process-runner.utilities.unit.test.ts:22` |
| `it(…)` | 1 | `answerFor` | `projects/common/testing/src/modules/fake-process-runner/fake-process-runner.utilities.unit.test.ts:26` |
| `it(…)` | 1 | `expect(…)` | `projects/common/testing/src/modules/fake-process-runner/fake-process-runner.utilities.unit.test.ts:31` |
| `expect(…)` | 1 | `answerFor` | `projects/common/testing/src/modules/fake-process-runner/fake-process-runner.utilities.unit.test.ts:32` |
| `it(…)` | 1 | `lookUp` | `projects/common/testing/src/modules/fake-process-runner/fake-process-runner.utilities.unit.test.ts:35` |
| `it(…)` | 1 | `lookUp` | `projects/common/testing/src/modules/fake-process-runner/fake-process-runner.utilities.unit.test.ts:39` |
| `it(…)` | 1 | `existsThroughDefault` | `projects/common/testing/src/modules/file-system-mock/file-system-mock.utilities.unit.test.ts:46` |
| `it(…)` | 1 | `readThroughPromises` | `projects/common/testing/src/modules/file-system-mock/file-system-mock.utilities.unit.test.ts:50` |
| `mock(…)` | 1 | `mockChildProcess` | `projects/common/testing/src/modules/mocks/mocks.utilities.unit.test.ts:27` |
| `mock(…)` | 1 | `mockPartially` | `projects/common/testing/src/modules/mocks/mocks.utilities.unit.test.ts:35` |
| `describe(…)` | 1 | `it(…)` | `projects/common/testing/src/modules/mocks/mocks.utilities.unit.test.ts:114` |
| `it(…)` | 1 | `processFailure` | `projects/common/testing/src/modules/mocks/mocks.utilities.unit.test.ts:115` |
| `describe(…)` | 1 | `it(…)` | `projects/common/testing/src/modules/mocks/mocks.utilities.unit.test.ts:124` |
| `it(…)` | 1 | `createTemporaryDirectory` | `projects/common/testing/src/modules/mocks/mocks.utilities.unit.test.ts:125` |
| `it(…)` | 1 | `answerPrompts` | `projects/common/testing/src/modules/mocks/mocks.utilities.unit.test.ts:160` |
| `it(…)` | 1 | `answerPrompts` | `projects/common/testing/src/modules/mocks/mocks.utilities.unit.test.ts:171` |
| `it(…)` | 1 | `createExecutorContext` | `projects/common/testing/src/modules/mocks/modules/nx-execution/nx-execution.utilities.unit.test.ts:10` |
| `it(…)` | 1 | `createExecutorContext` | `projects/common/testing/src/modules/mocks/modules/nx-execution/nx-execution.utilities.unit.test.ts:21` |
| `describe(…)` | 1 | `it(…)` | `projects/common/testing/src/modules/mocks/modules/nx-execution/nx-execution.utilities.unit.test.ts:32` |
| `it(…)` | 1 | `createTaskGraph` | `projects/common/testing/src/modules/mocks/modules/nx-execution/nx-execution.utilities.unit.test.ts:33` |
| `it(…)` | 1 | `createTemporaryDirectory` | `projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.unit.test.ts:22` |
| `it(…)` | 1 | `createTemporaryDirectory` | `projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.unit.test.ts:37` |
| `beforeEach(…)` | 1 | `createTemporaryDirectory` | `projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.unit.test.ts:46` |
| `it(…)` | 1 | `useWorkingDirectory` | `projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.unit.test.ts:106` |
| `it(…)` | 1 | `useWorkingDirectory` | `projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.unit.test.ts:116` |
| `beforeEach(…)` | 1 | `useWorkingDirectory` | `projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.unit.test.ts:128` |
| `describe(…)` | 1 | `it(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.unit.test.ts:19` |
| `it(…)` | 1 | `createFileTree` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.unit.test.ts:35` |
| `it(…)` | 1 | `createFileTree` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.unit.test.ts:50` |
| `it(…)` | 1 | `createFileTree` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.unit.test.ts:56` |
| `it(…)` | 1 | `createFileTree` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.unit.test.ts:64` |
| `it(…)` | 1 | `createFileTree` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.unit.test.ts:75` |
| `it(…)` | 1 | `createFileTree` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.unit.test.ts:82` |
| `it(…)` | 1 | `loadFixture` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.unit.test.ts:113` |
| `it(…)` | 1 | `expect(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.unit.test.ts:119` |
| `expect(…)` | 1 | `loadFixture` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.unit.test.ts:120` |
| `bundle` | 1 | `writeFileTree` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.unit.test.ts:16` |
| `describe(…)` | 1 | `it(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.unit.test.ts:52` |
| `describe(…)` | 1 | `it(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.unit.test.ts:129` |
| `it(…)` | 1 | `findSchemaProblems` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.unit.test.ts:167` |
| `describe(…)` | 1 | `it.each(["@bare/nx", "@absent/nx"])(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.unit.test.ts:174` |
| `it.each(["@bare/nx", "@absent/nx"])(…)` | 1 | `readRegisteredInputs` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities.unit.test.ts:175` |
| `describe(…)` | 1 | `it(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.unit.test.ts:26` |
| `it(…)` | 1 | `readShippedSkills` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.unit.test.ts:27` |
| `it(…)` | 1 | `createWorkspaceTree` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/workspace-tree/workspace-tree.utilities.unit.test.ts:8` |
| `it(…)` | 1 | `createWorkspaceTree` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/workspace-tree/workspace-tree.utilities.unit.test.ts:15` |
| `SampleGreeterService.greet` | 1 | `SampleClockService.now` | `projects/common/testing/testing/fixtures/sample-greeter.service.ts:18` |
| `it(…)` | 1 | `bootModule` | `projects/common/testing/src/modules/testing-module/testing-module.utilities.unit.test.ts:18` |
| `it(…)` | 1 | `bootModule` | `projects/common/testing/src/modules/testing-module/testing-module.utilities.unit.test.ts:36` |
| `it(…)` | 1 | `buildTestingModule` | `projects/common/testing/src/modules/testing-module/testing-module.utilities.unit.test.ts:57` |
| `it(…)` | 1 | `buildTestingModule` | `projects/common/testing/src/modules/testing-module/testing-module.utilities.unit.test.ts:82` |
| `reachablePackages` | 1 | `filter(…)` | `projects/common/testing/testing/entries.unit.test.ts:11` |
| `it(…)` | 1 | `reachablePackages` | `projects/common/testing/testing/entries.unit.test.ts:62` |
| `it(…)` | 1 | `reachablePackages` | `projects/common/testing/testing/entries.unit.test.ts:71` |
| `describe(…)` | 1 | `it(…)` | `projects/common/testing/testing/react-setup-without-server.unit.test.ts:13` |
| `reset` | 1 | `anonymous` | `projects/common/testing/testing/react-setup.unit.test.tsx:12` |

</details>
<!-- callidescope:end -->
