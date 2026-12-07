<!-- coinagerie:start -->

## 🪙 Coinagerie

The words this project uses, regenerated with this project's `coinagerie-check:write` Nx target.

- **crash**: An abnormal non-zero exit of a child tool or persistent worker process before it returns a structured verdict, reported as a task failure by `runEslintPool` in `eslint.runner.ts`.
- **crlf**: Line-ending handling option (`crlfDelay: Infinity`) passed to Node's `readline.createInterface` in `eslint.worker.ts` so CRLF and LF delimiters split identically.
- **db**: The file extension of an Nx task database, such as the `other-v3.db` a test writes beside the cache.
- **derivation**: A command that computes a generated file or block from other files in the repository, so its `check` finds drift and its `write` repairs it.
- **drive**: To feed queued tasks one by one over a child worker's standard input and collect verdicts from its standard output until the queue empties (`driveWorker` in `eslint.runner.ts`).
- **fatal**: A parse-stopping ESLint diagnostic counted on `LintResult.fatalErrorCount` in `eslint.worker.ts`, failing the task alongside rule errors.
- **gc**: V8's optional `globalThis.gc` garbage-collection hook invoked after clearing TypeScript parser caches in `eslint.worker.ts` so long-lived workers stay within memory bounds.
- **gigabyte**: Unit (GiB) used by `GIGABYTES_PER_WORKER` in `eslint.constants.ts` to cap how many concurrent persistent ESLint workers fit in system memory.
- **heaviest**: Priority ordering (`orderTasksHeaviestFirst` in `eslint.utilities.ts`) that schedules the largest TypeScript projects at the start of an ESLint batch so none straggle at the tail.
- **heavy**: A project root listed in `HEAVY_ROOT_PATTERNS` in `eslint.constants.ts` because its large React or CLI source tree dominates batch wall-clock time.
- **occupy**: To hold a path as a regular file or directory, so `agent-instructions write` refuses to put a link there.
- **overlong**: A skill description holding more words than the `skill-descriptions` check allows, which it names with its word count.
- **pluto**:
- **repro**: Short test identifier for a batch finding whose solo rerun exited zero (`batch-executor.unit.test.ts`).
- **reproduce**: To emit the same finding when a failed project from a batched linter run is re-executed alone for its human-readable report (`explain` in the batch executors).

<!-- coinagerie:end -->
