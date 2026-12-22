<!-- coinagerie:start -->

## 🪙 Coinagerie

The words this project uses, regenerated with this project's `coinagerie-check:write` Nx target.

- **advisory**: A published vulnerability report from the registry `pnpm audit` reads. An advisory override is a `name@range` key in `pnpm-workspace.yaml` that exists only to answer one, and `DependencyOverridesService` removes it once none does.
- **apart**: Distinguishable from one another. Only a test comment uses it, saying two validation failures were once told apart by message text and are now told apart by structured data; it names no code of its own.
- **codeql**: GitHub's code scanning engine, whose default-setup workflow run and GitHub Advanced Security check run `VerifyCodeqlService` polls and verifies on pull requests.
- **conclusion**: The terminal outcome reported by the GitHub Actions or Checks API for a completed run (such as `success`, `failure`, or `neutral`), evaluated by `VerifyCodeqlService`.
- **crash**: An abnormal non-zero exit of a child tool or persistent worker process before it returns a structured verdict, reported as a task failure by the batch executors in `oxlint/batch-executor.ts` and `dependency-cruiser/batch-executor.ts`.
- **crlf**: Carriage-return plus line-feed, the Windows line ending. The ESLint worker's line reader sets `crlfDelay` to infinity so a CRLF pair always counts as one line break in the messages it exchanges with the runner, in `eslint.worker.ts`.
- **db**: The file extension of an Nx task database, such as the `other-v3.db` a test writes beside the cache.
- **derivation**: A command that computes a generated file or block from other files in the repository, so its `check` finds drift and its `write` repairs it.
- **drive**: To feed one persistent ESLint worker project after project and collect each verdict, as `driveWorker` does in `eslint.runner.ts`; everyday "drive" suggests steering, here it is a loop over a work queue.
- **elapse**: The cumulative polling time (`elapsedMilliseconds`) spent waiting for CodeQL runs and checks to settle before hitting the startup or maximum wait timeout in `VerifyCodeqlService`.
- **fatal**: An ESLint result severity above an ordinary error, such as a file that could not be parsed. The worker counts `fatalErrorCount` beside `errorCount` and fails a project on either, in `eslint.worker.ts`.
- **gc**: The garbage collector, exposed to a persistent ESLint worker by `--expose-gc` so it can free a finished project's TypeScript program before starting the next; called as `globalThis.gc` in `eslint.worker.ts`.
- **gigabyte**: The unit of the memory budget for one persistent ESLint worker, `GIGABYTES_PER_WORKER` in `eslint.constants.ts`, which with the CPU count bounds the worker pool size in `chooseWorkerCount`.
- **grace**: The initial startup window (`STARTUP_GRACE_MILLISECONDS`) during which `VerifyCodeqlService` waits for GitHub to create a CodeQL run or check run before failing for a missing check.
- **heap**: The V8 memory one persistent ESLint worker may fill before it crashes, capped by `WORKER_HEAP_MEGABYTES` in `eslint.constants.ts` and passed as `--max-old-space-size`.
- **heaviest**: First in the scheduling order: the projects whose roots match `HEAVY_ROOT_PATTERNS` run before the rest so a large project never straggles at the tail, by `orderTasksHeaviestFirst` in `eslint.utilities.ts`.
- **heavy**: Large to lint, as the roots listed in `HEAVY_ROOT_PATTERNS` in `eslint.constants.ts` are; they are handed to a worker first.
- **megabyte**: The unit of a worker's heap limit, `WORKER_HEAP_MEGABYTES` in `eslint.constants.ts`; the memory budget that also covers what sits outside the heap is in gigabytes.
- **occupy**: To hold a path as a regular file or directory, so `agent-instructions write` refuses to put a link there.
- **overlong**: A skill description holding more words than the `skill-descriptions` check allows, which it names with its word count.
- **pluto**: The Kubernetes API-version linter that scans the rendered Helm charts for deprecated or removed `apiVersion`s: a removed one fails the check, a deprecated one prints and passes. Defined as the `pluto` target in `nx.json` and applied to this project by its `name:integration` tag, reading what `deployment:helm-render` writes.
- **prerelease**: A version with a suffix such as `-beta.1`, which an advisory's range may name and `DependencyOverridesService` therefore matches too.
- **race**: Waiting for an upload or its time limit, whichever settles first.
- **repro**: Short test identifier for a batch finding whose solo rerun exited zero (`batch-executor.unit.test.ts`).
- **reproduce**: To emit the same finding when a failed project from a batched linter run is re-executed alone for its human-readable report (`explain` in the batch executors).
- **screenshot**: An image or GIF of a web application committed under its `documentation/screenshots/`, which `pull-request-screenshots` posts at the top of a pull request's Testing section, named from its file.
- **trial**: The resolution `DependencyOverridesService` makes with every advisory override removed, to audit what the dependency tree would be without them. It then restores the lockfile and removes only the stale ones.
- **unpatched**: Patch files `DependencyOverridesService` stopped listing because nothing resolves to the version they patch once a stale override is gone.
- **vulnerable**: Covered by at least one advisory in the audit of the trial resolution. An override whose range matches a vulnerable version stays.

<!-- coinagerie:end -->
