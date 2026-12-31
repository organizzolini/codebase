# Testing: Shared Test Code Package

## Quick Start

**Type**: TypeScript library package (`@codebase/testing`)

**Purpose**: The test boilerplate and utilities every project shares, so
tests stop copying setup files, temporary directories, and capture code. See
[README.md](README.md) for each entry's API.

## Architecture Overview

### Entries

```text
src/
  index.ts          # @codebase/testing: the core, no workspace dependencies
  setup.ts          # @codebase/testing/setup: the shared Vitest setup file
  end-to-end.ts     # @codebase/testing/end-to-end: tarball sandbox and Verdaccio runners (processes, Verdaccio)
  file-system.ts    # @codebase/testing/file-system: mockFileSystem, for a vi.mock factory
  nestjs.ts         # @codebase/testing/nestjs: module builder, module assertions, main checks, Nx tree
  react.ts          # @codebase/testing/react: route render and matchMedia stand-in
  react-setup.ts    # @codebase/testing/react/setup: the shared jsdom setup
  modules/          # Domain modules and nested modules, each helper with its unit test
    browser-stand-ins/modules/
      test-server/  # @codebase/testing/test-server and /test-server/types, which have no entry file (src/ is full)
testing/            # Shared fixtures and entry-level unit tests
```

## Development

### Rules this package holds

- **Import only `@codebase/observability` from the workspace, and only from
  `/nestjs`.** The module builder needs its `LoggerService` token and
  `LoggerServiceContract` type; every other entry stays free of workspace
  imports. Owner-specific adapters belong to their owning packages and are
  exported from those packages' `/testing` entries.
- **Never let observability's build wait on this one.** Observability imports
  `/nestjs` back, and its `implicitDependencies: ["!testing"]` is what keeps
  that edge out of the task graph; this package's own `^build` waits on
  observability's, which is the one direction the graph keeps.
- **Undo every global change when the test finishes.** Register the undo with
  `onTestFinished` (or a `beforeAll` teardown) inside the helper, never in the
  caller.
- **Test each helper through its public interface**, by what a caller
  observes: files on disk, captured text, resolved instances, thrown
  assertions.
- **Never add a `framework:*` tag.** A framework tag pulls the package into
  that framework's conformetry templates and module-boundary rules.

### Recipes by test kind

- **Command**: `buildTestingModule`, `answerPrompts` (the setup already mocks
  `prompts`), `captureOutput`, `captureExitCode`, `mockProcessExit`,
  `expectProcessExitOne`, `mockFileSystem`.
- **Command main**: `describeCommandMain`.
- **Module**: `bootModule`.
- **Nx executor**: `createExecutorContext`, `createTaskGraph`,
  `describePluginManifest`, `describePluginRegistration`,
  `countApplicationContexts`.
- **Integration**: `createFileTree`, `createTemporaryDirectory`,
  `useWorkingDirectory`, `overrideEnvironment`, `loadTypescriptInChildren`,
  `mockDates`.
- **End-to-end CLI**: `runSourceCommand` over a `createFileTree` root (core
  stays free of `@codebase/processes`, so it lives in `/end-to-end`).
- **Utilities**: `mockPartially`, `stubFetch`, `loadFixture`.
- **Scripted process runner**: `FakeProcessRunner` answers `capture`,
  `captureAsync`, `captureToFile`, and `stream` from a script, with
  `succeeded`/`failed` results.

`mockFileSystem` is built inside a `vi.mock` factory with
`vi.importActual("@codebase/testing/file-system")`, since `vi.mock` hoists above static imports and a dynamic `import()` of
the package trips `@nx/enforce-module-boundaries`.

### Key Commands

```bash
nx run testing:typecheck-code,lint-code,format-code,deprecate-code,guard-code
nx run testing:vitest:unit
nx run testing:type-coverage
```

`route-render.utilities.tsx` is left out of type coverage, as each web
application's own `render-route.tsx` was: TanStack Router's router types are
built on `any`.

## Shared Module Registry

Every web application's unit tests (`*.unit.test.*`) run with `isolate: false`:
one worker keeps its modules and globals from file to file. Other test files stay
isolated. Every web application, generated ones included, takes this from
`@codebase/configuration/vitest-react.config`, which lists
`@codebase/testing/react/setup` before an application's own setup, so the
application's stand-ins win. CI does not shuffle, so a leak shows up later as a
flaky failure in some other file.

- A unit test file that uses `vi.mock` or `vi.doMock` resets the registry, so
  the mock reaches modules an earlier file loaded. ESLint names a file that
  forgets. The shared setup sees the reset and empties the registry again after
  the file:

  ```ts
  vi.hoisted(() => {
    vi.resetModules();
  });
  ```

- Restore whatever a file changes, never at the end of a test body, which a
  failure skips: use `onTestFinished` inside a test, `afterEach`, `afterAll`, or a
  cleanup returned from `beforeAll`. That covers stubbed globals
  (`vi.unstubAllGlobals`), prototype properties, and module-level stores and
  caches.
- In a file that resets, a static import of a module the setup files also load,
  such as `testing/viewport`, is a second copy, so state set through it never
  reaches the setup's copy.
- The shared setup runs the mock server registered with `registerTestServer`. A
  reset drops the registration too, so one made only from an application's
  `setup.ts` is lost in that file. A test that uses the API imports the helper
  that registers the server, in its own module graph: for GraphQL,
  `@codebase/interface/testing`, or the application's own helper that wraps it,
  such as Caelundas's `testing/api/graphql-api.ts`.

Check a new or changed unit test with a few shuffled runs from the application's
folder:

```bash
pnpm exec vitest run --config configuration/vitest.config.ts --project unit --sequence.shuffle
```

A run prints its seed. Record a failing one, and replay it by adding
`--sequence.seed=<seed>`.
