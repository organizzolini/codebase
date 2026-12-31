# 🧪 Testing

The shared test code every project's tests can import.

## Purpose

Tests across the workspace repeated the same boilerplate: a Vitest setup file
copied into every project, hand-rolled temporary directories, output capture,
and environment edits. This package holds that code once, laid out as
subpath exports.

| Entry                           | Holds                                                                                                        | Depends on                       |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------ | -------------------------------- |
| `@codebase/testing`             | Temporary directories, output and exit-code capture, environment overrides, the fixed clock, fixtures, mocks | nothing in the workspace         |
| `@codebase/testing/setup`       | The shared Vitest setup file, which the base config lists                                                    | nothing in the workspace         |
| `@codebase/testing/end-to-end`  | Tarball sandbox and Verdaccio plugin runners that test packed packages as a consumer installs them           | `@codebase/processes`, Verdaccio |
| `@codebase/testing/file-system` | The `mockFileSystem` factory helper, kept free of `node:fs` imports                                          | nothing in the workspace         |
| `@codebase/testing/nestjs`      | The testing-module builder, module boot, main checks, and Nx tree                                            | `@codebase/observability`        |
| `@codebase/testing/react`       | The route and hook helpers and the `matchMedia` stand-in                                                     | TanStack Router                  |
| `@codebase/testing/react/setup` | The shared jsdom setup: `matchMedia` and `ResizeObserver` stand-ins, cleanup                                 | Testing Library                  |
| `@codebase/testing/test-server` | `registerTestServer`, for a mock server the React setup runs                                                 | nothing in the workspace         |

## Usage

Add the package as a development dependency:

```jsonc
// package.json
"devDependencies": { "@codebase/testing": "workspace:*" }
```

A project whose shipped `testing/` files import it lists it under
`dependencies` instead.

### Core

```ts
import {
  captureExitCode,
  captureOutput,
  createTemporaryDirectory,
  mockDates,
  overrideEnvironment,
  loadTypescriptInChildren,
} from "@codebase/testing";

describe("the command line", () => {
  mockDates();

  it("writes its report", async () => {
    const directory = createTemporaryDirectory("report");
    const output = captureOutput();
    const exitCode = captureExitCode();
    overrideEnvironment({ LOG_LEVEL: "silent" });

    await run(["report", directory]);

    expect(output.stdout()).toContain("written");
    expect(exitCode()).toBeUndefined();
  });
});
```

`createFileTree({ "src/a.ts": "..." }, { git: true, symlinks: { "link": "src" } })`
writes a temporary tree and returns its root, removed with the test; `parent`
makes the root inside a directory you name instead, for a spawned command that
must resolve its packages from the workspace. `writeFileTree(root, files)`
writes into a directory you already hold.

Every helper that changes global state undoes it once the test finishes, so a
test cannot leak a directory, a stream spy, an exit code, or a variable into
the next. `useTemporaryDirectory` is the suite-level variant: one directory
from the suite's first test to its last. `useWorkingDirectory(directory)`
makes `process.cwd()` return any path, real or not, until the test finishes.

`loadFixture(import.meta.url, "fixtures/page.html")` reads a fixture relative
to the test file. `mockChildProcess` and `mockPartially` build `vi.mock`
factories, `mockStandardInputTerminal` sets whether standard input reads as a
terminal, `stubFetch` queues responses for `fetch`, and `answerPrompts`
queues answers for the `promptsMock` stand-in of the `prompts` package. The
shared setup file already mocks `prompts` with it, so a test needs no
`vi.mock("prompts")` of its own.

#### Mocking the file system

`mockFileSystem` builds the module a `vi.mock` factory returns, served as named
exports and as `default`, so code written either way reads one set of stubs.
`vi.mock` hoists above static imports, so the factory loads the helper from its
own entry, `@codebase/testing/file-system`, with `vi.importActual`. A
dynamic `import()` of the package makes `@nx/enforce-module-boundaries` forbid
every static import of `@codebase/testing` in the same project, but
`vi.importActual` is a call, not an import expression, so the rule passes
without a disable comment. The entry loads nothing that imports `node:fs`:

```ts
import fs from "node:fs";

import { vi } from "vitest";

import type * as FileSystemHelpers from "@codebase/testing/file-system";

vi.mock("node:fs", async () => {
  const { mockFileSystem } = await vi.importActual<typeof FileSystemHelpers>(
    "@codebase/testing/file-system",
  );

  return mockFileSystem(); // bare stubs: no real function runs
});

vi.mock("node:fs/promises", async (importOriginal) => {
  const { mockFileSystem } = await vi.importActual<typeof FileSystemHelpers>(
    "@codebase/testing/file-system",
  );

  return mockFileSystem(await importOriginal()); // real, until a result is staged
});

it("reads the config", () => {
  vi.mocked(fs.readFileSync).mockReturnValue("name = 1");
});
```

#### Mocking `node:child_process`

`mockChildProcess` wraps every starter in a spy that runs the real process until
a test stages a result; `mockExecFile(actual, decide)` instead replaces
`execFile` with a fake that starts nothing and exits as `decide` says
(`processFailure` builds its `error`). Load the helper with `vi.importActual`
and a type import, never a dynamic `import()`, for the reason given above:

```ts
import { vi } from "vitest";

import type * as Testing from "@codebase/testing";

vi.mock("node:child_process", async (importOriginal) => {
  const { mockChildProcess } =
    await vi.importActual<typeof Testing>("@codebase/testing");

  return mockChildProcess(await importOriginal());
});
```

#### Checking a command line's main file

`describeCommandMain`, from `@codebase/testing/nestjs`, registers the checks
a command line's main file must pass: it runs its root module once with buffered logs,
logs where it should, and a failed command is logged and fails the process.

```ts
import { CommandFactory } from "nest-commander";

import { describeCommandMain } from "@codebase/testing/nestjs";

describeCommandMain({
  commandFactory: CommandFactory,
  importMain: async () => import("./example-cli.main"),
  rootModuleName: "ExampleCliModule",
});
```

Give `logsToStandardError: true` when standard output carries only results.

#### Checking shipped agent skills

`describeShippedSkills(directory)` registers the checks every skill in a
directory must pass to work once installed: front matter the skills tool can
read, a name matching its directory, lengths within the caps, and links that
stay inside the skill.

```ts
import path from "node:path";

import { describeShippedSkills } from "@codebase/testing";

describeShippedSkills(path.resolve(import.meta.dirname, "../skills"));
```

#### Checking an Nx plugin

`describePluginManifest` registers the checks an Nx plugin's `executors.json`
and `generators.json` must pass to load once installed: each module and schema
they name is on disk, built, exported, and in the tarball.
`describePluginRegistration` checks that a workspace's `nx.json` hashes the
given source file, but not its test, into every target the plugin infers.

```ts
import path from "node:path";

import { describePluginManifest } from "@codebase/testing";

describePluginManifest({
  executors: ["compare", "measure"],
  name: "@codometer/nx",
  packageDirectory: path.resolve(import.meta.dirname, ".."),
});
```

### End to end

```ts
import {
  createTarballSandboxRunner,
  startVerdaccioPluginRunner,
} from "@codebase/testing/end-to-end";

const sandbox = await createTarballSandboxRunner({
  packages: ["@codometer/cli"],
  workspaceRoot,
});
const { exitCode } = await sandbox.command("codometer", ["--help"]).run();
sandbox.dispose();

const registry = await startVerdaccioPluginRunner({
  localScopes: ["@conformetry"],
});
await registry.publish({ packages: ["@conformetry/nx"], workspaceRoot });
const workspace = await registry.createWorkspace({
  dependencies: { nx: "22.0.0" },
  packages: ["@conformetry/nx"],
});
workspace.registerPlugin("@conformetry/nx");
await workspace.runTarget("project:gate");
await registry.stop();
```

`findUndeclaredImports(installedPackageDirectory)` names each package its built
files import and its manifest does not declare, such as one a bundled private
package brings in.

`runSourceCommand({ entry, args, directory, tsconfig, environment, timeout })`
runs a TypeScript entry as a command line would run, through
`node --import @swc-node/register/esm-register`, and resolves
`{ exitCode, stdout, stderr }`. Color is forced off, the environment is
sanitized, the timeout defaults to 120 seconds, and a failing or stopped run is
a result (exit code 1 when it never exited), never a throw. `tsconfig` sets
`SWC_NODE_PROJECT`, which swc-node reads ahead of `TS_NODE_PROJECT`. Run it
from a directory inside the workspace: `@swc-node/register` resolves from the
working directory, so a `os.tmpdir()` one fails on Linux. Its hook also resolves from there,
so an absolute loader path would not help; pass `parent` to `createFileTree` to
put a spawned root inside the workspace.

Both runners test packed artifacts: run the `pack` target first, so
`dist/tarballs` holds them. Commands receive only a sanitized environment, a
timeout, and captured output, and a failing command is a result with an
`exitCode`, never a throw. The registry takes a free port and temporary
storage, and publishes the tarballs as packed, under a dist-tag. Name the
scopes of the packages you publish in `localScopes`: the registry proxies
npmjs, and refuses a version npmjs already holds.

### Nest

```ts
import { buildTestingModule } from "@codebase/testing/nestjs";

const { instance, mock } = await buildTestingModule(ExportCommand, {
  mocks: [PostgresqlUtilitiesService],
});
mock(PostgresqlUtilitiesService).dump.mockResolvedValue(undefined);
```

`bootModule(MainModule)` compiles the root module with its real providers and
closes it once the test finishes, so "boots the root module" is one line.

`buildTestingModule` always provides a deep mock of observability's
`LoggerService`, and a dependency nothing provides fails the build, so
resolving the class is itself the wiring check an "is defined" test used to
stand in for. A module gets no test of its own: a service test that resolves
the class, or the root module's boot, proves its wiring. `expectLoggerContext`,
which builds the class the same way and asserts its logger context, comes from
[`@codebase/observability/testing`](../observability/README.md#testing-helpers).

### Recipes by test kind

| Kind            | Reach for                                                                                                                                                       |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Command         | `buildTestingModule`, `answerPrompts`, `captureOutput`, `captureStandardOutput`, `captureExitCode`, `mockProcessExit`, `expectProcessExitOne`, `mockFileSystem` |
| Command main    | `describeCommandMain`                                                                                                                                           |
| Module          | `bootModule`                                                                                                                                                    |
| Nx executor     | `createExecutorContext`, `createTaskGraph`, `describePluginManifest`, `describePluginRegistration`, `countApplicationContexts` (from `/nestjs`)                 |
| Integration     | `createFileTree`, `createTemporaryDirectory`, `useWorkingDirectory`, `overrideEnvironment`, `loadTypescriptInChildren`, `mockDates`                             |
| End-to-end CLI  | `runSourceCommand` over a `createFileTree({ ... }, { git: true })` root, or `createTarballSandboxRunner` for packed output                                      |
| Utilities       | `mockPartially`, `stubFetch`, `loadFixture`, `mockDates`                                                                                                        |
| Child process   | `mockChildProcess`, `mockExecFile`, `processFailure`                                                                                                            |
| Example folders | `listExampleNames`, `stageExample` with `removeStagedExample`, `findGuideGaps` (all from `/end-to-end`)                                                         |

### Postgres

`startDatabaseTestingModule` starts a migrated throwaway Postgres and compiles
a Nest testing module connected to it; `startPostgresContainer` starts the
container alone. Both are exported by `@codebase/persistence/testing`. See
the [persistence README](../persistence/README.md#integration-tests) for the
options. Docker must be running.

### React

```ts
import { renderRoute } from "@codebase/testing/react";

await renderRoute(getRouter(), "/search");
```

`renderRoute` swaps the root route's document shell for one that renders the
page alone, so no test has to mock `__root`. `readChangedMembers` names the
members of a hook's result that a rerender replaces, none when it stays stable.

`@codebase/testing/react/setup` empties the page before a file, gives `findBy` and
`waitFor` four seconds, unmounts after each test, and runs the mock server registered with `registerTestServer`
(`{ reset, start, stop }`): started before a file's tests, reset after each, and
stopped after the last. A later registration replaces the server, though the one
a file started is the one it resets and stops. The
`test-server` entry reaches neither React nor jsdom, so Node tests can import
it. The `TestServer` type comes from `@codebase/testing/test-server/types`.

## Dependency rules

- The core, `/setup`, and `/react` entries import nothing from the
  workspace. `/nestjs` imports `@codebase/observability`, for the
  `LoggerService` token and `LoggerServiceContract` type its module builder
  mocks; it is the package's only workspace dependency.
- `@codebase/observability/testing` imports `/nestjs` back. The module-boundary
  rule allows that one cycle, and observability's `implicitDependencies:
  ["!testing"]` keeps it out of the task graph: this package's build waits on
  observability's, never the reverse. Observability lists this package's
  source as a `testing-source` named input, so its cached tasks still rerun
  when the builder changes.
- Adapters that need `interface`, `persistence`, or `observability` live with
  those packages and are exported from their `/testing` entries.
- A project tagged `framework:react` may import this package from its tests
  and `testing/` harnesses only.

## Test

```bash
nx run testing:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../../configuration/ic-suite/conformetry-templates/nestjs-service-project) conformetry template.
