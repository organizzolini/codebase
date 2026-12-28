# Keeping Tests Fast

Read when a suite or a CI leg is slow, or before adding a heavy test. The rule behind all of it: **find where the time goes before changing anything, and change one thing at a time.**

## Find the cost

Time the suite per project and per file, not as a whole. A CI job's log prints each project's `Duration` with its split (`import`, `environment`, `setup`, `tests`), and the check-runs API gives each job's wall time. A cache hit hides a project's cost, so judge a change on a run where that project's own files changed, and read several runs: one runner can swing a leg by minutes.

To see inside one test file, profile it and read the time by source module:

```bash
pnpm exec vitest run --config configuration/vitest.config.ts <file> \
  --pool=forks --execArgv=--cpu-prof --execArgv=--cpu-prof-dir=<dir>
```

Read **inclusive** time for the project's own functions as well as self time. Self time points at one hot call; inclusive time points at a whole pass that should not run for this test, which is usually the larger cost.

## Do only what the assertion reads

- **Limit a sweep to the families it asserts on**, and pass that limit to every pass. A harness option that reaches only the first pass leaves the later passes doing everything.
- **Compute only what a family reads.** Name each family's inputs in one table, so a sweep of some families asks for no more.
- **Share one expensive sweep** among the tests that read it: cache it per request and per family set, as the caelundas `runPipelineWindow` does.
- **Send each distinct request once.** When a recorded or generated list repeats a read, check the read once and compare every entry with that answer. Assert how many entries the list holds, so none is dropped unseen.
- **Skip foreign key checks while seeding** rows the test builds itself, by inserting them as the administrator with `session_replication_role = replica`. Never do it when a constraint is what the test proves.
- **Step a page's clock instead of waiting** for its animations and delays, as `caelundas-web`'s `runPageClock` does: one `act` per frame, so a late request still shows, and no more frames than the assertion needs, since each one renders the page.
- **Shorten a simulated wait** by mocking its attempt count to a few. A fake `sleep` costs nothing, but each attempt still does its real work, such as reading a file, so thousands of them pass locally and time out on a busy runner.
- **Measure before and after back to back**, on the same files and cores with nothing else running, and report both numbers. An earlier baseline does not compare: a machine's speed drifts by more than most changes save. Run each version again in the opposite order when the gain is within the spread of repeated runs, and check the files you did not touch: if their time moved too, the machine changed. A change that does not move the number is not an improvement.
- **Split a file only when it is the long pole**, still running after every other worker has finished. Otherwise the same work moves to another worker, and the extra file adds its own import and setup, so the suite can get slower while its slowest file gets faster.

## Switches that look free

None of these is a safe win on a jsdom suite with style assertions. Try one on the **whole suite** and count failures before keeping it.

- **`pool: "vmThreads"`** lacks globals such as `TransformStream`, so every file fails to load.
- **`happy-dom` instead of `jsdom`** saves about 13% and fails tests that read modern CSS (`max()`, `color-mix()`, `inset()`), computed colors, and layout. Do not weaken those tests to pass; the environment is the wrong trade.
- **A heavy import** is rarely the cause. Time `import()` of the suspect package on its own before blaming it.

Web applications' unit tests already run with `isolate: false`, which shares modules and globals between files. It holds only under the [shared registry rules](../../../../projects/common/testing/AGENTS.md#shared-module-registry), such as resetting the registry in a file that uses `vi.mock`; other tests stay isolated. Turning it on elsewhere without them breaks tests with "multiple elements" and null-router errors.

## Size a timeout from data

A timeout guards against a hang, so it sits a margin above the slowest passing run, never a round number from a bad day. Probe a suite with `--testTimeout=5000`: the tests that fail on time alone are the ones that need their own limit. Give each such test an explicit timeout of about twice to three times its slowest CI time, and lower the project's default to match what is left. Size a job's `timeout-minutes` from a **cold** run, since a cache hit hides it. A CI leg runs its projects' suites side by side, so a heavier suite slows its neighbors: when a test you did not touch starts timing out, compare the leg's suite durations with `main`'s and cut what you added before raising the limit. Before calling a timeout flaky because `main` is green, find the suite in that run's log: a project marked `[remote cache]` replayed an older result, so only a run that executed the test says how long it takes. A page test that times out only there can also be a page that never stops rendering, which a fast machine hides: count the component's renders after it settles before blaming the runner. Never write "temporary" in a limit: size it, and say what it was sized from.
