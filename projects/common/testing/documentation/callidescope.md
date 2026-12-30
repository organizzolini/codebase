<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/common/testing`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 524 |
| Files | 92 |
| Calls traced | 628 |
| Call stacks | 56 |
| Deepest stack | 7 |
| Stacks through recursion | 0 |
| Unfollowable calls | 110 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 7 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `usePackedRegistry`** — depth ≥ 7 · orphan-root

```text
🚀 usePackedRegistry(options: PackedRegistryOptions): PackedRegistry [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:36]
   ↳ Starts a registry and publishes packed tarballs to it before the suite, then stops it after. Call inside `describe`.
  └─> beforeAll(…)(): Promise<void> [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:41]
    └─> startVerdaccioPluginRunner(options?: VerdaccioPluginRunnerOptions): Promise<VerdaccioPluginRunner> [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:34]
       ↳ Starts an ephemeral Verdaccio registry on a free local port.
      └─> connect(…): Promise<{ readonly port: number; readonly registryUrl: string; readonly token: string; }> [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:103]
         ↳ Listens on a free port and signs up an ephemeral registry user.
        └─> listen(server: Server): Promise<void> [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:169]
           ↳ Listens on a free local port chosen by the operating system.
          └─> anonymous(…): void [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:170]
            └─> listen(…)(): void [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:172]
```

**2. `describeApplicationBundle`** — depth ≥ 7 · orphan-root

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
🚀 describe(…)(): void [projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:25]
  └─> describe(…)(): void [projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:104]
    └─> describe(…)(): void [projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:141]
      └─> beforeEach(…)(): void [projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:142]
        └─> overrideEnvironment(overrides: Readonly<Record<string, string | undefined>>): void [projects/common/testing/src/modules/capture/capture.utilities.ts:90]
           ↳ Sets environment variables for the running test, removing any given as `undefined`, and restores each to its prior…
          └─> onTestFinished(…)(): void [projects/common/testing/src/modules/capture/capture.utilities.ts:96]
            └─> setVariable(name: string, value: string | undefined): void [projects/common/testing/src/modules/capture/capture.utilities.ts:111]
               ↳ Sets one environment variable, or removes it for `undefined`.
```

<details>
<summary>53 more call stacks</summary>

**4. `describe(…)`** — depth 7 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/command/modules/example-run/example-run.utilities.unit.test.ts:17]
  └─> describe(…)(): void [projects/common/testing/src/modules/command/modules/example-run/example-run.utilities.unit.test.ts:18]
    └─> it(…)(): void [projects/common/testing/src/modules/command/modules/example-run/example-run.utilities.unit.test.ts:19]
      └─> createFileTree(files: Readonly<Record<string, string>>, options?: FileTreeOptions): string [projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.ts:11]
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
🚀 describe(…)(): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.unit.test.ts:17]
  └─> describe(…)(): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.unit.test.ts:18]
    └─> it(…)(): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.unit.test.ts:19]
      └─> createFileTree(files: Readonly<Record<string, string>>, options?: FileTreeOptions): string [projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.ts:11]
         ↳ Creates a temporary directory holding `files`, keyed by relative path, and returns its root, removed once the test…
        └─> createTemporaryDirectory(label: string, parent?: string): string [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:15]
           ↳ Creates an empty directory for the running test, removed once it finishes. `parent` holds it instead of the system…
          └─> onTestFinished(…)(): void [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:21]
            └─> removeDirectory(directory: string): void [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:87]
               ↳ Removes a directory and everything in it, if it is still there.
```

**9. `describe(…)`** — depth ≥ 7 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.unit.test.ts:25]
  └─> describe(…)(): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.unit.test.ts:33]
    └─> it(…)(): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.unit.test.ts:34]
      └─> createFileTree(files: Readonly<Record<string, string>>, options?: FileTreeOptions): string [projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.ts:11]
         ↳ Creates a temporary directory holding `files`, keyed by relative path, and returns its root, removed once the test…
        └─> createTemporaryDirectory(label: string, parent?: string): string [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:15]
           ↳ Creates an empty directory for the running test, removed once it finishes. `parent` holds it instead of the system…
          └─> onTestFinished(…)(): void [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:21]
            └─> removeDirectory(directory: string): void [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:87]
               ↳ Removes a directory and everything in it, if it is still there.
```

**10. `usePackedSandbox`** — depth ≥ 6 · orphan-root

```text
🚀 usePackedSandbox(options: PackedSandboxOptions): PackedSandbox [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:72]
   ↳ Installs packed tarballs before the suite and removes them after it.
  └─> beforeAll(…)(): Promise<void> [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:82]
    └─> createTarballSandboxRunner(options: TarballSandboxOptions): Promise<TarballSandboxRunner> [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.ts:24]
       ↳ Installs packed tarballs from files into a fresh temporary project, so a test runs them exactly as a consumer would.
      └─> findTarballs(directory: string, packages: readonly string[]): string[] [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.ts:84]
         ↳ Finds each package's newest `<flat-name>-<version>.tgz` in a directory (`@scope/name` flattens to `scope-name`), in the…
        └─> map(…)(name: string): string [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.ts:90]
          └─> toSorted(…)(a: string, b: string): number [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.ts:97]
```

**11. `describeShippedSkills`** — depth ≥ 6 · orphan-root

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

**12. `describe(…)`** — depth ≥ 6 · orphan-root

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

**13. `describe(…)`** — depth ≥ 6 · orphan-root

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

**14. `describe(…)`** — depth ≥ 5 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/command/command.utilities.unit.test.ts:17]
  └─> describe(…)(): void [projects/common/testing/src/modules/command/command.utilities.unit.test.ts:48]
    └─> it(…)(): void [projects/common/testing/src/modules/command/command.utilities.unit.test.ts:49]
      └─> sanitizeEnvironment(…): Record<string, string> [projects/common/testing/src/modules/command/command.utilities.ts:73]
         ↳ Builds a child-process environment from the inherited keys alone, so `NX_*`, `npm_config_*` and tokens never leak in;…
        └─> flatMap(…)(this: undefined, key: string): (readonly [string, string])[] [projects/common/testing/src/modules/command/command.utilities.ts:77]
```

**15. `describe(…)`** — depth 5 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/fake-process-runner/fake-process-runner.utilities.unit.test.ts:12]
  └─> it(…)(): void [projects/common/testing/src/modules/fake-process-runner/fake-process-runner.utilities.unit.test.ts:31]
    └─> expect(…)(): never [projects/common/testing/src/modules/fake-process-runner/fake-process-runner.utilities.unit.test.ts:32]
      └─> answerFor<Result>(answer: ScriptedAnswer<Result>, call: number): Result [projects/common/testing/src/modules/fake-process-runner/fake-process-runner.utilities.ts:9]
         ↳ Picks the answer for the given call, the last one repeating.
        └─> isSequence<Result>(answer: ScriptedAnswer<Result>): answer is readonly Result[] [projects/common/testing/src/modules/fake-process-runner/fake-process-runner.utilities.ts:32]
           ↳ Tells a sequence of answers from a single one.
```

**16. `describe(…)`** — depth ≥ 5 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/testing-module/testing-module.utilities.unit.test.ts:16]
  └─> describe(…)(): void [projects/common/testing/src/modules/testing-module/testing-module.utilities.unit.test.ts:17]
    └─> it(…)(): Promise<void> [projects/common/testing/src/modules/testing-module/testing-module.utilities.unit.test.ts:18]
      └─> bootModule(module: DynamicModule | Type<unknown>): Promise<TestingModule> [projects/common/testing/src/modules/testing-module/testing-module.utilities.ts:19]
         ↳ Boots a root module with its real providers, closing it once the running test finishes.
        └─> onTestFinished(…)(): Promise<void> [projects/common/testing/src/modules/testing-module/testing-module.utilities.ts:26]
```

**17. `publish`** — depth ≥ 4 · orphan-root

```text
🚀 publish(…): Promise<void> [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:64]
  └─> findTarballs(directory: string, packages: readonly string[]): string[] [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.ts:84]
     ↳ Finds each package's newest `<flat-name>-<version>.tgz` in a directory (`@scope/name` flattens to `scope-name`), in the…
    └─> map(…)(name: string): string [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.ts:90]
      └─> toSorted(…)(a: string, b: string): number [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.ts:97]
```

**18. `describe(…)`** — depth 4 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/browser-stand-ins/browser-stand-ins.utilities.unit.test.ts:7]
  └─> describe(…)(): void [projects/common/testing/src/modules/browser-stand-ins/browser-stand-ins.utilities.unit.test.ts:8]
    └─> it(…)(): void [projects/common/testing/src/modules/browser-stand-ins/browser-stand-ins.utilities.unit.test.ts:9]
      └─> matchMediaStandIn(query: string): MediaQueryList [projects/common/testing/src/modules/browser-stand-ins/browser-stand-ins.utilities.ts:7]
         ↳ A jsdom stand-in for `window.matchMedia`, which components read on render: every query reports no match and no listener…
```

**19. `describe(…)`** — depth ≥ 4 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/command/modules/source-command/source-command.utilities.integration.test.ts:14]
  └─> it(…)(): Promise<void> [projects/common/testing/src/modules/command/modules/source-command/source-command.utilities.integration.test.ts:15]
    └─> runSourceCommand(options: SourceCommandOptions): Promise<SourceCommandResult> [projects/common/testing/src/modules/command/modules/source-command/source-command.utilities.ts:11]
       ↳ Runs a TypeScript entry through swc in a child process, with color off and a sanitized environment; it never throws.
      └─> createCommand(…): Command [projects/common/testing/src/modules/command/command.utilities.ts:20]
         ↳ Describes one child process: chain `inDirectory`, `withEnvironment` and `withTimeout`, then `run` it.
```

**20. `describe(…)`** — depth ≥ 4 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/command/modules/source-command/source-command.utilities.unit.test.ts:35]
  └─> it(…)(): Promise<void> [projects/common/testing/src/modules/command/modules/source-command/source-command.utilities.unit.test.ts:46]
    └─> runSourceCommand(options: SourceCommandOptions): Promise<SourceCommandResult> [projects/common/testing/src/modules/command/modules/source-command/source-command.utilities.ts:11]
       ↳ Runs a TypeScript entry through swc in a child process, with color off and a sanitized environment; it never throws.
      └─> createCommand(…): Command [projects/common/testing/src/modules/command/command.utilities.ts:20]
         ↳ Describes one child process: chain `inDirectory`, `withEnvironment` and `withTimeout`, then `run` it.
```

**21. `describe(…)`** — depth 4 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/testing/entries.unit.test.ts:44]
  └─> it(…)(): void [projects/common/testing/testing/entries.unit.test.ts:45]
    └─> reachablePackages(entry: string): string[] [projects/common/testing/testing/entries.unit.test.ts:11]
       ↳ Walks relative imports and re-exports from an entry, collecting bare specifiers.
      └─> filter(…)(candidate: string): boolean [projects/common/testing/testing/entries.unit.test.ts:31]
```

**22. `run`** — depth 3 · orphan-root

```text
🚀 run(…): Promise<{ exitCode: number | undefined; stderr: string; stdout: string; timedOut: boolean; }> [projects/common/testing/src/modules/command/command.utilities.ts:38]
  └─> ExecutionService.executeAsync(command: Command, options?: ExecutionOptions): Promise<ExecutionResult> [projects/common/processes/src/modules/execution/execution.service.ts:292]
     ↳ Runs a command to completion without blocking. Never rejects.
    └─> ExecutionService.resolveSpawnOptions(…): SpawnOptions [projects/common/processes/src/modules/execution/execution.service.ts:124]
       ↳ A child's folder, environment, deadline and three standard streams.
```

**23. `generate`** — depth ≥ 3 · orphan-root

```text
🚀 generate(…): Promise<CommandResult> [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.functions.ts:63]
  └─> command(name: string, args?: readonly string[]): Command [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.functions.ts:57]
    └─> createCommand(…): Command [projects/common/testing/src/modules/command/command.utilities.ts:20]
       ↳ Describes one child process: chain `inDirectory`, `withEnvironment` and `withTimeout`, then `run` it.
```

**24. `runTarget`** — depth ≥ 3 · orphan-root

```text
🚀 runTarget(target: string, args?: readonly string[] | undefined): Promise<CommandResult> [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.functions.ts:81]
  └─> command(name: string, args?: readonly string[]): Command [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.functions.ts:57]
    └─> createCommand(…): Command [projects/common/testing/src/modules/command/command.utilities.ts:20]
       ↳ Describes one child process: chain `inDirectory`, `withEnvironment` and `withTimeout`, then `run` it.
```

**25. `createWorkspace`** — depth ≥ 3 · orphan-root

```text
🚀 createWorkspace(workspaceOptions: ConsumerWorkspaceOptions): Promise<ConsumerWorkspace> [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:53]
  └─> bootstrapConsumerWorkspace(…): Promise<ConsumerWorkspace> [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.functions.ts:15]
     ↳ Creates a clean Nx consumer workspace in `directory` and installs it.
    └─> map(…)(name: string): [string, string] [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.functions.ts:22]
```

**26. `mockFileSystem`** — depth 3 · orphan-root

```text
🚀 mockFileSystem(actual?: Readonly<Record<string, unknown>>): FileSystemMock [projects/common/testing/src/modules/file-system-mock/file-system-mock.utilities.ts:10]
   ↳ Builds a file-system `vi.mock` factory's module, served as named and `default` exports; given the real module,…
  └─> map(…)([name, value]: [string, unknown]): [string, unknown] [projects/common/testing/src/modules/file-system-mock/file-system-mock.utilities.ts:19]
    └─> isFunction(value: unknown): value is (...parameters: never[]) => unknown [projects/common/testing/src/modules/file-system-mock/file-system-mock.utilities.ts:31]
       ↳ Whether a module member is a function, which a spy can wrap.
```

**27. `describe(…)`** — depth 3 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/browser-stand-ins/modules/test-server/test-server.utilities.unit.test.ts:10]
  └─> it(…)(): void [projects/common/testing/src/modules/browser-stand-ins/modules/test-server/test-server.utilities.unit.test.ts:11]
    └─> onTestFinished(…)(): void [projects/common/testing/src/modules/browser-stand-ins/modules/test-server/test-server.utilities.unit.test.ts:18]
```

**28. `describe(…)`** — depth ≥ 3 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.unit.test.ts:90]
  └─> it(…)(): void [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.unit.test.ts:113]
    └─> every(…)(m: string): boolean [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.unit.test.ts:115]
```

**29. `describe(…)`** — depth 3 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/file-system-mock/file-system-mock.utilities.unit.test.ts:35]
  └─> it(…)(): void [projects/common/testing/src/modules/file-system-mock/file-system-mock.utilities.unit.test.ts:36]
    └─> existsThroughDefault(file: string): boolean [projects/common/testing/testing/fixtures/sample-file-reader.ts:5]
       ↳ Reads through the default export, as code that writes `import fs from "node:fs"` does.
```

**30. `describe(…)`** — depth 3 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/workspace-tree/workspace-tree.utilities.unit.test.ts:7]
  └─> it(…)(): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/workspace-tree/workspace-tree.utilities.unit.test.ts:8]
    └─> createWorkspaceTree(files?: Readonly<Record<string, string>>): Tree [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/workspace-tree/workspace-tree.utilities.ts:11]
       ↳ Builds an in-memory Nx workspace holding each given file at its workspace path, for testing a generator, executor, or…
```

**31. `describe(…)`** — depth 3 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/browser-stand-ins/modules/route-render/route-render.utilities.unit.test.tsx:46]
  └─> it(…)(): Promise<void> [projects/common/testing/src/modules/browser-stand-ins/modules/route-render/route-render.utilities.unit.test.tsx:51]
    └─> renderRoute(router: AnyRouter, path: string): Promise<RenderResult> [projects/common/testing/src/modules/browser-stand-ins/modules/route-render/route-render.utilities.tsx:12]
       ↳ Renders a router at a path, running its loader.
```

**32. `describe(…)`** — depth ≥ 3 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/testing/react-setup-after-reset.unit.test.ts:48]
  └─> describe(…)(): Promise<void> [projects/common/testing/testing/react-setup-after-reset.unit.test.ts:51]
    └─> registerTestServer(server: TestServer): void [projects/common/testing/src/modules/browser-stand-ins/modules/test-server/test-server.utilities.ts:11]
       ↳ Registers the server the React setup starts before a file's tests, resets after each and stops after the last.
```

**33. `describe(…)`** — depth ≥ 3 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/testing/react-setup-without-server.unit.test.ts:10]
  └─> describe(…)(): Promise<void> [projects/common/testing/testing/react-setup-without-server.unit.test.ts:13]
    └─> it(…)(): Promise<void> [projects/common/testing/testing/react-setup-without-server.unit.test.ts:16]
```

**34. `describe(…)`** — depth ≥ 3 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/testing/react-setup.unit.test.tsx:42]
  └─> describe(…)(): Promise<void> [projects/common/testing/testing/react-setup.unit.test.tsx:45]
    └─> it(…)(): void [projects/common/testing/testing/react-setup.unit.test.tsx:56]
```

**35. `inDirectory`** — depth 2 · orphan-root

```text
🚀 inDirectory(next: string): Command [projects/common/testing/src/modules/command/command.utilities.ts:36]
  └─> createCommand(…): Command [projects/common/testing/src/modules/command/command.utilities.ts:20]
     ↳ Describes one child process: chain `inDirectory`, `withEnvironment` and `withTimeout`, then `run` it.
```

**36. `withEnvironment`** — depth 2 · orphan-root

```text
🚀 withEnvironment(variables: Readonly<Record<string, string>>): Command [projects/common/testing/src/modules/command/command.utilities.ts:59]
  └─> createCommand(…): Command [projects/common/testing/src/modules/command/command.utilities.ts:20]
     ↳ Describes one child process: chain `inDirectory`, `withEnvironment` and `withTimeout`, then `run` it.
```

**37. `withTimeout`** — depth 2 · orphan-root

```text
🚀 withTimeout(milliseconds: number): Command [projects/common/testing/src/modules/command/command.utilities.ts:64]
  └─> createCommand(…): Command [projects/common/testing/src/modules/command/command.utilities.ts:20]
     ↳ Describes one child process: chain `inDirectory`, `withEnvironment` and `withTimeout`, then `run` it.
```

**38. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(): void [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:56]
  └─> removeDirectory(directory: string): void [projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:87]
     ↳ Removes a directory and everything in it, if it is still there.
```

**39. `command`** — depth ≥ 2 · orphan-root

```text
🚀 command(command: string, args?: readonly string[] | undefined): Command [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.ts:72]
  └─> createCommand(…): Command [projects/common/testing/src/modules/command/command.utilities.ts:20]
     ↳ Describes one child process: chain `inDirectory`, `withEnvironment` and `withTimeout`, then `run` it.
```

**40. `registerPlugin`** — depth 2 · orphan-root

```text
🚀 registerPlugin(plugin: string, options: Readonly<Record<string, unknown>> | undefined): void [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.functions.ts:65]
  └─> some(…)(entry: string | { options?: unknown; plugin: string; }): boolean [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.functions.ts:70]
```

**41. `command`** — depth ≥ 2 · orphan-root

```text
🚀 command(command: string, args: readonly string[] | undefined): Command [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:91]
  └─> current(): TarballSandboxRunner [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:74]
```

**42. `get directory`** — depth 2 · orphan-root

```text
🚀 get directory(): string [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:92]
  └─> current(): TarballSandboxRunner [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:74]
```

**43. `run`** — depth ≥ 2 · orphan-root

```text
🚀 run(directory: string, args: readonly string[]): Promise<CommandResult> [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:95]
  └─> current(): TarballSandboxRunner [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:74]
```

**44. `get sandbox`** — depth 2 · orphan-root

```text
🚀 get sandbox(): TarballSandboxRunner [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:103]
  └─> current(): TarballSandboxRunner [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:74]
```

**45. `beforeAll(…)`** — depth ≥ 2 · orphan-root

```text
🚀 beforeAll(…)(): Promise<void> [projects/common/testing/src/react-setup.ts:45]
  └─> importHolderModule(): Promise<typeof holderModule> [projects/common/testing/src/react-setup.ts:79]
     ↳ Imports the holder afresh, as a file that reset the modules filled a new one.
```

**46. `afterAll(…)`** — depth ≥ 2 · orphan-root

```text
🚀 afterAll(…)(): Promise<void> [projects/common/testing/src/react-setup.ts:63]
  └─> importHolderModule(): Promise<typeof holderModule> [projects/common/testing/src/react-setup.ts:79]
     ↳ Imports the holder afresh, as a file that reset the modules filled a new one.
```

**47. `beforeEach(…)`** — depth 2 · orphan-root

```text
🚀 beforeEach(…)(): void [projects/common/testing/src/setup.ts:33]
  └─> mockImplementation(…)(): void [projects/common/testing/src/setup.ts:35]
```

**48. `map(…)`** — depth ≥ 2 · orphan-root

```text
🚀 map(…)(…): string [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.unit.test.ts:86]
  └─> messageOfRead(read: () => unknown): string [projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.unit.test.ts:21]
     ↳ The message a read throws, or an empty string when it does not throw.
```

**49. `hoisted(…)`** — depth 2 · orphan-root

```text
🚀 hoisted(…)(…): { createCommand: Mock<(command: string, args?: readonly string[], settings?: { readonly directory?: string; readonly environment?: Readonly<Record<string, string>>; readonly timeout?: number; }) => Command>; run: Mock<...>; } [projects/common/testing/src/modules/command/modules/source-command/source-command.utilities.unit.test.ts:10]
  └─> fn(…)(): Command [projects/common/testing/src/modules/command/modules/source-command/source-command.utilities.unit.test.ts:20]
```

**50. `mock(…)`** — depth ≥ 2 · orphan-root

```text
🚀 mock(…)(…): Promise<typeof CommandUtilities> [projects/common/testing/src/modules/command/modules/source-command/source-command.utilities.unit.test.ts:25]
  └─> mockPartially<Module extends object>(actual: Module, overrides: Partial<Module>): Module [projects/common/testing/src/modules/mocks/mocks.utilities.ts:94]
     ↳ Replaces only the given members of a module, keeping the rest of the real module, for a `vi.mock` factory.
```

**51. `mock(…)`** — depth ≥ 2 · orphan-root

```text
🚀 mock(…)(…): Promise<ChildProcessMock> [projects/common/testing/src/modules/mocks/mocks.utilities.unit.test.ts:27]
  └─> mockChildProcess(actual: typeof ChildProcess): ChildProcessMock [projects/common/testing/src/modules/mocks/mocks.utilities.ts:36]
     ↳ The `node:child_process` module with each process-starting function wrapped in a spy that runs the real process until a…
```

**52. `mock(…)`** — depth ≥ 2 · orphan-root

```text
🚀 mock(…)(…): Promise<typeof TemporaryDirectory> [projects/common/testing/src/modules/mocks/mocks.utilities.unit.test.ts:35]
  └─> mockPartially<Module extends object>(actual: Module, overrides: Partial<Module>): Module [projects/common/testing/src/modules/mocks/mocks.utilities.ts:94]
     ↳ Replaces only the given members of a module, keeping the rest of the real module, for a `vi.mock` factory.
```

**53. `bundle`** — depth 2 · orphan-root

```text
🚀 bundle(): Promise<void> [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.unit.test.ts:16]
  └─> writeFileTree(root: string, files: Readonly<Record<string, string>>): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.ts:45]
     ↳ Writes each file under `root`, keyed by relative path, creating the directories on the way.
```

**54. `describe(…)`** — depth 2 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.unit.test.ts:52]
  └─> it(…)(): void [projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.unit.test.ts:53]
```

**55. `describe(…)`** — depth 2 · orphan-root

```text
🚀 describe(…)(): void [projects/common/testing/testing/setup.unit.test.ts:12]
  └─> it(…)(): void [projects/common/testing/testing/setup.unit.test.ts:15]
```

**56. `reset`** — depth 2 · orphan-root

```text
🚀 reset(): Promise<void> [projects/common/testing/testing/react-setup.unit.test.tsx:12]
  └─> anonymous(resolve: (value: unknown) => void): void [projects/common/testing/testing/react-setup.unit.test.tsx:14]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `describe(…)` | 8 | `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)`, `describe(…)`, `it(…)` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:104` |
| `describe(…)` | 8 | `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it.each([ ["a final line break", "out\n", "err\n", "out", "err"], ["a final CRLF", "out\r\n", "err\r\n", "out", "err"], ["only one of several", "a\n\n", "b\n\n", "a\n", "b\n"], ["interior breaks", "a\nb", "c\nd", "a\nb", "c\nd"], ])(…)`, `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:71` |
| `describe(…)` | 8 | `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.unit.test.ts:8` |

<details>
<summary>300 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `describe(…)` | 8 | `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/testing/setup.unit.test.ts:12` |
| `describe(…)` | 7 | `useTemporaryDirectory`, `beforeAll(…)`, `afterAll(…)`, `describe(…)`, `describe(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.unit.test.ts:15` |
| `describe(…)` | 7 | `beforeEach(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/command/modules/source-command/source-command.utilities.unit.test.ts:35` |
| `describe(…)` | 7 | `describe(…)`, `describe(…)`, `describe(…)`, `describe(…)`, `describe(…)`, `describe(…)`, `describe(…)` | `projects/common/testing/src/modules/mocks/mocks.utilities.unit.test.ts:52` |
| `describe(…)` | 7 | `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/testing/react-setup.unit.test.tsx:45` |
| `createTarballSandboxRunner` | 6 | `findTarballs`, `makeDirectory`, `readNames`, `map(…)`, `createCommand`, `dispose` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.ts:24` |
| `describe(…)` | 6 | `afterEach(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/tarball-sandbox/tarball-sandbox.utilities.unit.test.ts:57` |
| `describe(…)` | 6 | `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/fake-process-runner/fake-process-runner.utilities.unit.test.ts:12` |
| `describe(…)` | 6 | `it(…)`, `it(…)`, `it(…)`, `it(…)`, `describe(…)`, `it(…)` | `projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.unit.test.ts:105` |
| `describe(…)` | 6 | `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.unit.test.ts:31` |
| `describe(…)` | 5 | `useTemporaryDirectory`, `beforeAll(…)`, `describeContents`, `describeOmissions`, `describeInvalidRun` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.ts:32` |
| `describe.each(shippedSkills)(…)` | 5 | `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.ts:31` |
| `describe(…)` | 5 | `describe(…)`, `describe(…)`, `describe(…)`, `describe(…)`, `describe(…)` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:25` |
| `describe(…)` | 5 | `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:18` |
| `describe(…)` | 5 | `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.unit.test.ts:52` |
| `describe(…)` | 5 | `it(…)`, `it(…)`, `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.unit.test.ts:90` |
| `run` | 4 | `ExecutionService.executeAsync`, `ExecutionService.constructor`, `withLocalBinaries`, `sanitizeEnvironment` | `projects/common/testing/src/modules/command/command.utilities.ts:38` |
| `startVerdaccioPluginRunner` | 4 | `makeDirectory`, `createServer`, `connect`, `stop` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:34` |
| `FakeProcessRunner.capture` | 4 | `FakeProcessRunner.record`, `lookUp`, `answerFor`, `FakeProcessRunner.take` | `projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.ts:56` |
| `FakeProcessRunner.stream` | 4 | `FakeProcessRunner.record`, `lookUp`, `answerFor`, `FakeProcessRunner.take` | `projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.ts:90` |
| `describeOmissions` | 4 | `it(…)`, `it(…)`, `it.each(SHARED_PACKAGES)(…)`, `it(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.ts:112` |
| `describe(…)` | 4 | `describe(…)`, `describe(…)`, `describe(…)`, `describe(…)` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:17` |
| `createFixtureTarball` | 4 | `ExecutionService.constructor`, `ExecutionService.requireSuccess`, `ExecutionService.executeAsync`, `ExecutionService.commandLine` | `projects/common/testing/testing/tarball-fixture.ts:18` |
| `it(…)` | 4 | `FakeProcessRunner.constructor`, `succeeded`, `failed`, `FakeProcessRunner.capture` | `projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.unit.test.ts:37` |
| `describe(…)` | 4 | `it(…)`, `it(…)`, `it(…)`, `describe(…)` | `projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.unit.test.ts:19` |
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
| `findBrokenLinks` | 3 | `flatMap(…)`, `filter(…)`, `map(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.ts:69` |
| `beforeEach(…)` | 3 | `mockImplementation(…)`, `mockImplementation(…)`, `mockImplementation(…)` | `projects/common/testing/src/setup.ts:33` |
| `describe(…)` | 3 | `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:26` |
| `it(…)` | 3 | `mockProcessExit`, `expect(…)`, `expect(…)` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:75` |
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
| `describe(…)` | 3 | `describe(…)`, `describe(…)`, `describe(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.unit.test.ts:17` |
| `describe(…)` | 3 | `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.unit.test.ts:85` |
| `describe(…)` | 3 | `describe(…)`, `describe(…)`, `describe(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.unit.test.ts:25` |
| `describe(…)` | 3 | `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.unit.test.ts:71` |
| `describe(…)` | 3 | `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/testing-module/testing-module.utilities.unit.test.ts:17` |
| `describe(…)` | 3 | `afterEach(…)`, `it(…)`, `it(…)` | `projects/common/testing/src/modules/browser-stand-ins/modules/route-render/route-render.utilities.unit.test.tsx:46` |
| `describe(…)` | 3 | `it(…)`, `it(…)`, `it(…)` | `projects/common/testing/testing/entries.unit.test.ts:44` |
| `it(…)` | 3 | `map(…)`, `filter(…)`, `reachablePackages` | `projects/common/testing/testing/entries.unit.test.ts:45` |
| `describe(…)` | 3 | `registerTestServer`, `it(…)`, `it(…)` | `projects/common/testing/testing/react-setup-after-reset.unit.test.ts:51` |
| `createTemporaryDirectory` | 2 | `makeDirectory`, `onTestFinished(…)` | `projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:15` |
| `createFileTree` | 2 | `createTemporaryDirectory`, `writeFileTree` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.ts:11` |
| `listExampleNames` | 2 | `map(…)`, `filter(…)` | `projects/common/testing/src/modules/command/modules/example-run/example-run.utilities.ts:31` |
| `createWorkspace` | 2 | `makeDirectory`, `bootstrapConsumerWorkspace` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:53` |
| `publish` | 2 | `findTarballs`, `publishTarball` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:64` |
| `connect` | 2 | `listen`, `createRegistryToken` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.ts:103` |
| `usePackedRegistry` | 2 | `beforeAll(…)`, `afterAll(…)` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:36` |
| `usePackedSandbox` | 2 | `beforeAll(…)`, `afterAll(…)` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:72` |
| `mockProcessExit` | 2 | `mockImplementation(…)`, `onTestFinished(…)` | `projects/common/testing/src/modules/capture/capture.utilities.ts:72` |
| `overrideEnvironment` | 2 | `onTestFinished(…)`, `setVariable` | `projects/common/testing/src/modules/capture/capture.utilities.ts:90` |
| `mockDates` | 2 | `beforeEach(…)`, `afterEach(…)` | `projects/common/testing/src/modules/mocks/mocks.utilities.ts:55` |
| `mockExecFile` | 2 | `mockChildProcess`, `fn(…)` | `projects/common/testing/src/modules/mocks/mocks.utilities.ts:70` |
| `it(…)` | 2 | `filter(…)`, `listNames` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.ts:127` |
| `it(…)` | 2 | `filter(…)`, `listFiles` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.ts:144` |
| `describeShippedSkills` | 2 | `readShippedSkills`, `describe(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.ts:23` |
| `describe(…)` | 2 | `it(…)`, `describe.each(shippedSkills)(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.ts:26` |
| `readShippedSkills` | 2 | `map(…)`, `filter(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.ts:88` |
| `describe(…)` | 2 | `it(…)`, `it(…)` | `projects/common/testing/src/modules/browser-stand-ins/browser-stand-ins.utilities.unit.test.ts:8` |
| `it(…)` | 2 | `matchMediaStandIn`, `expect(…)` | `projects/common/testing/src/modules/browser-stand-ins/browser-stand-ins.utilities.unit.test.ts:18` |
| `it(…)` | 2 | `onTestFinished(…)`, `registerTestServer` | `projects/common/testing/src/modules/browser-stand-ins/modules/test-server/test-server.utilities.unit.test.ts:11` |
| `describe(…)` | 2 | `it(…)`, `it(…)` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:52` |
| `describe(…)` | 2 | `it(…)`, `it(…)` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:74` |
| `it(…)` | 2 | `mockProcessExit`, `expect(…)` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:82` |
| `describe(…)` | 2 | `it(…)`, `it(…)` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:90` |
| `it(…)` | 2 | `expectProcessExitOne(…)`, `expectProcessExitOne` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:91` |
| `it(…)` | 2 | `expectProcessExitOne(…)`, `expectProcessExitOne` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:97` |
| `describe(…)` | 2 | `beforeEach(…)`, `it(…)` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:141` |
| `describe(…)` | 2 | `it(…)`, `it(…)` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:48` |
| `describe(…)` | 2 | `it(…)`, `it(…)` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:188` |
| `it(…)` | 2 | `createFileTree`, `listExampleNames` | `projects/common/testing/src/modules/command/modules/example-run/example-run.utilities.unit.test.ts:19` |
| `describe(…)` | 2 | `it(…)`, `it(…)` | `projects/common/testing/src/modules/command/modules/example-run/example-run.utilities.unit.test.ts:32` |
| `it(…)` | 2 | `createFileTree`, `findGuideGaps` | `projects/common/testing/src/modules/command/modules/example-run/example-run.utilities.unit.test.ts:33` |
| `it(…)` | 2 | `createFileTree`, `findGuideGaps` | `projects/common/testing/src/modules/command/modules/example-run/example-run.utilities.unit.test.ts:44` |
| `describe(…)` | 2 | `it(…)`, `it(…)` | `projects/common/testing/src/modules/command/modules/example-run/example-run.utilities.unit.test.ts:56` |
| `it(…)` | 2 | `createFileTree`, `stageExample` | `projects/common/testing/src/modules/command/modules/example-run/example-run.utilities.unit.test.ts:57` |
| `beforeAll(…)` | 2 | `createFixtureTarball`, `startVerdaccioPluginRunner` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.unit.test.ts:19` |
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
| `describe(…)` | 2 | `useTemporaryDirectory`, `it(…)` | `projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.unit.test.ts:89` |
| `describe(…)` | 2 | `beforeEach(…)`, `it(…)` | `projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.unit.test.ts:127` |
| `it(…)` | 2 | `createFileTree`, `writeFileTree` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.unit.test.ts:19` |
| `it(…)` | 2 | `createTemporaryDirectory`, `loadFixture` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.unit.test.ts:86` |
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
| `it(…)` | 2 | `renderRoute`, `getRouter` | `projects/common/testing/src/modules/browser-stand-ins/modules/route-render/route-render.utilities.unit.test.tsx:51` |
| `it(…)` | 2 | `renderRoute`, `getRouter` | `projects/common/testing/src/modules/browser-stand-ins/modules/route-render/route-render.utilities.unit.test.tsx:61` |
| `describe(…)` | 2 | `describe(…)`, `it(…)` | `projects/common/testing/testing/react-setup-without-server.unit.test.ts:10` |
| `describe(…)` | 2 | `describe(…)`, `it(…)` | `projects/common/testing/testing/react-setup.unit.test.tsx:42` |
| `inDirectory` | 1 | `createCommand` | `projects/common/testing/src/modules/command/command.utilities.ts:36` |
| `withEnvironment` | 1 | `createCommand` | `projects/common/testing/src/modules/command/command.utilities.ts:59` |
| `withTimeout` | 1 | `createCommand` | `projects/common/testing/src/modules/command/command.utilities.ts:64` |
| `sanitizeEnvironment` | 1 | `flatMap(…)` | `projects/common/testing/src/modules/command/command.utilities.ts:73` |
| `onTestFinished(…)` | 1 | `removeDirectory` | `projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:21` |
| `useTemporaryDirectory` | 1 | `beforeAll(…)` | `projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:49` |
| `beforeAll(…)` | 1 | `makeDirectory` | `projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:52` |
| `anonymous` | 1 | `removeDirectory` | `projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:56` |
| `useWorkingDirectory` | 1 | `onTestFinished(…)` | `projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.ts:76` |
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
| `beforeAll(…)` | 1 | `startVerdaccioPluginRunner` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:41` |
| `beforeAll(…)` | 1 | `createTarballSandboxRunner` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:82` |
| `command` | 1 | `current` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:91` |
| `get directory` | 1 | `current` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:92` |
| `run` | 1 | `current` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:95` |
| `get sandbox` | 1 | `current` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.ts:103` |
| `runSourceCommand` | 1 | `createCommand` | `projects/common/testing/src/modules/command/modules/source-command/source-command.utilities.ts:11` |
| `map(…)` | 1 | `isFunction` | `projects/common/testing/src/modules/file-system-mock/file-system-mock.utilities.ts:19` |
| `captureExitCode` | 1 | `onTestFinished(…)` | `projects/common/testing/src/modules/capture/capture.utilities.ts:12` |
| `mockImplementation(…)` | 1 | `toText` | `projects/common/testing/src/modules/capture/capture.utilities.ts:32` |
| `mockImplementation(…)` | 1 | `toText` | `projects/common/testing/src/modules/capture/capture.utilities.ts:38` |
| `expectProcessExitOne` | 1 | `mockProcessExit` | `projects/common/testing/src/modules/capture/capture.utilities.ts:58` |
| `onTestFinished(…)` | 1 | `setVariable` | `projects/common/testing/src/modules/capture/capture.utilities.ts:96` |
| `answerFor` | 1 | `isSequence` | `projects/common/testing/src/modules/fake-process-runner/fake-process-runner.utilities.ts:9` |
| `FakeProcessRunner.record` | 1 | `lookUp` | `projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.ts:39` |
| `FakeProcessRunner.captureAsync` | 1 | `FakeProcessRunner.capture` | `projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.ts:72` |
| `FakeProcessRunner.captureToFile` | 1 | `FakeProcessRunner.capture` | `projects/common/testing/src/modules/fake-process-runner/fake-process-runner.service.ts:82` |
| `answerPrompts` | 1 | `onTestFinished(…)` | `projects/common/testing/src/modules/mocks/mocks.utilities.ts:22` |
| `stubFetch` | 1 | `onTestFinished(…)` | `projects/common/testing/src/modules/mocks/mocks.utilities.ts:116` |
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
| `it(…)` | 1 | `findBrokenLinks` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.ts:58` |
| `map(…)` | 1 | `isRecord` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities.ts:91` |
| `bootModule` | 1 | `onTestFinished(…)` | `projects/common/testing/src/modules/testing-module/testing-module.utilities.ts:19` |
| `buildTestingModule` | 1 | `map(…)` | `projects/common/testing/src/modules/testing-module/testing-module.utilities.ts:37` |
| `beforeAll(…)` | 1 | `importHolderModule` | `projects/common/testing/src/react-setup.ts:45` |
| `afterAll(…)` | 1 | `importHolderModule` | `projects/common/testing/src/react-setup.ts:63` |
| `describe(…)` | 1 | `describe(…)` | `projects/common/testing/src/modules/browser-stand-ins/browser-stand-ins.utilities.unit.test.ts:7` |
| `it(…)` | 1 | `matchMediaStandIn` | `projects/common/testing/src/modules/browser-stand-ins/browser-stand-ins.utilities.unit.test.ts:9` |
| `describe(…)` | 1 | `it(…)` | `projects/common/testing/src/modules/browser-stand-ins/modules/test-server/test-server.utilities.unit.test.ts:10` |
| `flushed` | 1 | `anonymous` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:14` |
| `anonymous` | 1 | `write(…)` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:15` |
| `it(…)` | 1 | `captureOutput` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:27` |
| `it(…)` | 1 | `captureOutput` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:38` |
| `it(…)` | 1 | `flushed` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:46` |
| `it(…)` | 1 | `captureExitCode` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:55` |
| `it(…)` | 1 | `overrideEnvironment` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:108` |
| `it(…)` | 1 | `overrideEnvironment` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:120` |
| `it(…)` | 1 | `overrideEnvironment` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:130` |
| `beforeEach(…)` | 1 | `overrideEnvironment` | `projects/common/testing/src/modules/capture/capture.utilities.unit.test.ts:142` |
| `it(…)` | 1 | `withoutNodeWarnings` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:23` |
| `it(…)` | 1 | `withoutNodeWarnings` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:27` |
| `it(…)` | 1 | `withoutNodeWarnings` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:33` |
| `it(…)` | 1 | `withoutNodeWarnings` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:37` |
| `it(…)` | 1 | `withoutNodeWarnings` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:43` |
| `it(…)` | 1 | `sanitizeEnvironment` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:49` |
| `it(…)` | 1 | `sanitizeEnvironment` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:61` |
| `it(…)` | 1 | `createCommand` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:74` |
| `it(…)` | 1 | `createCommand` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:90` |
| `it(…)` | 1 | `createCommand` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:102` |
| `it(…)` | 1 | `createCommand` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:115` |
| `it.each([ ["a final line break", "out\n", "err\n", "out", "err"], ["a final CRLF", "out\r\n", "err\r\n", "out", "err"], ["only one of several", "a\n\n", "b\n\n", "a\n", "b\n"], ["interior breaks", "a\nb", "c\nd", "a\nb", "c\nd"], ])(…)` | 1 | `createCommand` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:130` |
| `it(…)` | 1 | `createCommand` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:145` |
| `it(…)` | 1 | `createCommand` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:153` |
| `it(…)` | 1 | `createCommand` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:164` |
| `it(…)` | 1 | `withLocalBinaries` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:189` |
| `it(…)` | 1 | `withLocalBinaries` | `projects/common/testing/src/modules/command/command.utilities.unit.test.ts:203` |
| `describe(…)` | 1 | `it(…)` | `projects/common/testing/src/modules/command/modules/example-run/example-run.utilities.unit.test.ts:18` |
| `it(…)` | 1 | `startVerdaccioPluginRunner` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.unit.test.ts:163` |
| `it(…)` | 1 | `startVerdaccioPluginRunner` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/nx-plugin-sandbox.utilities.unit.test.ts:173` |
| `map(…)` | 1 | `messageOfRead` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.unit.test.ts:86` |
| `it(…)` | 1 | `every(…)` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.unit.test.ts:113` |
| `it(…)` | 1 | `installedVersion` | `projects/common/testing/src/modules/command/modules/nx-plugin-sandbox/modules/packed-sandbox/packed-sandbox.utilities.unit.test.ts:118` |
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
| `it(…)` | 1 | `createTemporaryDirectory` | `projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.unit.test.ts:22` |
| `it(…)` | 1 | `createTemporaryDirectory` | `projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.unit.test.ts:37` |
| `beforeEach(…)` | 1 | `createTemporaryDirectory` | `projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.unit.test.ts:46` |
| `it(…)` | 1 | `useWorkingDirectory` | `projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.unit.test.ts:106` |
| `it(…)` | 1 | `useWorkingDirectory` | `projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.unit.test.ts:116` |
| `beforeEach(…)` | 1 | `useWorkingDirectory` | `projects/common/testing/src/modules/temporary-directory/temporary-directory.utilities.unit.test.ts:128` |
| `describe(…)` | 1 | `it(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.unit.test.ts:18` |
| `it(…)` | 1 | `createFileTree` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.unit.test.ts:34` |
| `it(…)` | 1 | `createFileTree` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.unit.test.ts:49` |
| `it(…)` | 1 | `createFileTree` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.unit.test.ts:55` |
| `it(…)` | 1 | `createFileTree` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.unit.test.ts:63` |
| `it(…)` | 1 | `createFileTree` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.unit.test.ts:70` |
| `it(…)` | 1 | `loadFixture` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.unit.test.ts:101` |
| `it(…)` | 1 | `expect(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.unit.test.ts:107` |
| `expect(…)` | 1 | `loadFixture` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/file-tree.utilities.unit.test.ts:108` |
| `bundle` | 1 | `writeFileTree` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.unit.test.ts:16` |
| `describe(…)` | 1 | `it(…)` | `projects/common/testing/src/modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities.unit.test.ts:52` |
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
