---
name: write-tests
description: "Write tests the way this codebase does: test kinds and names, the Nx commands, the @codebase/testing helpers, and the mocking standard. Use when adding or changing a test, mocking a dependency, testing a component, route, or packed package, or migrating an older suite."
license: MIT
---

# Write Tests

What a test looks like here. The **process** — red, green, refactor — is the [test-driven-development skill](../test-driven-development/SKILL.md); read its `npm test` as `nx run <project>:vitest:<kind>`. The **gates** a change must clear — coverage, type coverage, compiled size — are in [local-validation](../triage-integration/references/local-validation.md#quality-gates).

## Test Kinds

| Kind        | File name                  | Tests                                                                                           |
| ----------- | -------------------------- | ----------------------------------------------------------------------------------------------- |
| Unit        | `*.unit.test.ts(x)`        | One class, function, component, or hook, with its collaborators mocked                          |
| Integration | `*.integration.test.ts(x)` | Real I/O: a temporary directory, a Postgres container, a route rendered through the real router |
| End-to-end  | `*.end-to-end.test.ts`     | A whole command line or server, run from source                                                 |
| Packed      | `*.packed.test.ts`         | The published tarball, installed the way a consumer installs it                                 |

Put the test beside the file it tests. A conformetry generator scaffolds the first test in the right shape, so start new code with [conformetry-generate](../conformetry-generate/SKILL.md).

## Run Tests

```bash
nx run <project>:vitest:unit
nx run <project>:vitest:integration
nx run <project>:vitest:end-to-end
nx run <project>:end-to-end                   # packed tests
nx affected --target=vitest --base=main
```

For one kind across several projects, name the configuration: `nx run-many --targets=vitest --configuration=unit --projects=<a>,<b>`. `--targets=vitest:unit` matches nothing and still exits 0, so read the test counts, never the exit code alone.

After changing a query builder, run every integration test of each project that calls it, not only the files that name it: a wrong clause shows up in whichever test reads those rows.

There is no `test` target. `vitest:end-to-end` runs end-to-end tests against source; the separate `end-to-end` target runs packed tests, as [end-to-end.md](references/end-to-end.md) describes.

## Reach for a Helper First

`@codebase/testing` holds the shared plumbing, and any project may depend on it. Its [README](../../../projects/common/testing/README.md) is the reference for every helper, with an example per subpath and a **Recipes by test kind** table; read that rather than writing setup by hand.

| Job                                                | Helper                                                                                                                      |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Build a Nest class with its dependencies mocked    | `buildTestingModule` (`/nestjs`) — see [nestjs.md](references/nestjs.md)                                                    |
| Assert a logger context                            | `expectLoggerContext` (`@codebase/observability/testing`)                                                                   |
| Real files                                         | `createTemporaryDirectory`, `useTemporaryDirectory`, `createFileTree`, `useWorkingDirectory`                                |
| Output, exit codes, environment, clock, fixtures   | `captureOutput`, `captureExitCode`, `mockProcessExit`, `overrideEnvironment`, `mockDates`, `loadFixture`                    |
| Child processes, `fetch`, prompts, partial modules | `mockChildProcess`, `mockExecFile`, `stubFetch`, `answerPrompts`, `mockPartially` — see [mocking.md](references/mocking.md) |
| Routes and browser APIs                            | `renderRoute`, `matchMediaStandIn` (`/react`) — see [react.md](references/react.md)                                         |
| Packed packages                                    | `createTarballSandboxRunner`, `startVerdaccioPluginRunner` (`/end-to-end`)                                                  |
| GraphQL and Postgres                               | `@codebase/interface/testing`, `@codebase/persistence/testing`                                                              |

List each package a test imports as a development dependency. Domain fixture builders stay in the suite's own `testing/` folder; only generic helpers belong in the shared package.

## What Gets No Unit Test

**A `*.module.ts` and a `*.constants.ts` have no unit test.** A module is wiring that its services' tests and the booted application prove, and a test of a constant repeats its value. When a constants file holds a function worth testing, the function belongs in the service that uses it: move it there as a method and test it there.

## The Mocking Standard

- **Real over mocked.** Write to a directory from `createTemporaryDirectory` and assert what is on disk; render through the real router; boot the real module when wiring is the question. Mock the file system only for a case a real directory cannot produce, such as a permission error, and then through `mockFileSystem`.
- **Mock collaborators, not the subject.** `buildTestingModule`'s `mocks` gives every named class a typed deep mock. Never hand-write a stub object.
- **One factory per module.** `vi.mock` is hoisted and cannot be wrapped, so its factory returns a shared helper's result — `mockChildProcess(await importOriginal())`, `mockPartially(...)` — rather than a module written out per file.
- **Moving code moves its tests.** Deleting a utilities file with its test, as when it becomes a service method or a hook, drops branch coverage below the 96% gate. Port each case to the new home and run `nx run <project>:vitest --configuration=coverage` before pushing, since `vitest:unit` does not enforce the threshold. Deleting a finished feature needs the same run: its well-tested code leaves the average, and the gate then fails on gaps that were already there. Cover those gaps, never lower the gate. Replacing a component with a shared one moves its tests too: list the old test names before deleting them, prove each behavior through the new component, and tell the user of any it loses.
- **Deleting well-covered code lowers coverage.** The percentage falls though no test was lost, so before opening a pull request that deletes code, run `nx run <project>:vitest:coverage` on each project it shrank, and cover real behavior no test reaches.
- **A fallback that can never run lowers coverage too.** Each `??`, `?.` or default is a branch, and a project can sit within a tenth of a percent of the 96% gate. When a change adds any, run `nx run <project>:vitest:coverage`, since the unit and integration targets do not check it, and reshape the code so the impossible case needs no fallback.
- **Run lint `--configuration=write` before the tests.** Its autofix can rewrite `toHaveBeenCalledOnce()` into `toHaveBeenCalledExactlyOnceWith()`, which fails for a click handler that receives the event; assert such a handler by call count so the rewrite cannot change what it proves.
- **Assert behavior.** Check what the code returned, wrote, printed, or called with, not that a mock exists. A dependency nothing provides already fails `buildTestingModule`, so do not add an "is defined" test.

## Writing the Test

- `describe` the class or function itself (`describe(UserCard, …)`), and name each `it` for the behavior it proves.
- Start async tests with `expect.hasAssertions()`.
- Prefer `toStrictEqual` for values, and type-guard a mock's call arguments rather than casting them ([mocking.md](references/mocking.md#asserting-call-arguments)).
- Keep fixtures minimal and specific to the assertion.
- Test a resumable command by stopping it partway, resuming it, and comparing the stored result with an uninterrupted run's. A first run that finishes proves nothing about resuming, because the next one starts fresh anyway.
- Fix clocks and random sources for time- or math-heavy logic so a branch test stays stable.
- Control the order of asynchronous work; never rely on it. Have the stand-in hold a response until the test releases it, and await the request itself. A fixed delay, a default `vi.waitFor` limit, or an assumption that one request leaves before another passes locally and fails on the slower CI runner. Requests the code sends together reach a mock in any order, so sort what it recorded before comparing.
- Run git in a test with every `GIT_*` variable taken out of its environment. A commit hook sets `GIT_DIR`, which outranks `-C` and the working directory, so a test that commits to a temporary repository commits to this one instead.
- When code picks one of several candidates, run its test with the candidates in reverse order too. Whichever comes first wins by accident, and a test in one order never shows it.
- Give a slow test its own timeout, sized from CI, rather than raising the project's default ([performance.md](references/performance.md)).

## References

- [nestjs.md](references/nestjs.md) — `buildTestingModule`, repositories, module wiring
- [mocking.md](references/mocking.md) — `vi.mock` factories, the file system, child processes, call arguments
- [react.md](references/react.md) — components, hooks, and routes
- [end-to-end.md](references/end-to-end.md) — source and packed end-to-end tests
- [performance.md](references/performance.md) — finding what makes a suite slow, and sizing its timeouts
- [legacy-tests.md](references/legacy-tests.md) — moving an older suite onto the shared helpers
