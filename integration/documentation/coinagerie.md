<!-- coinagerie:start -->

## 🪙 Coinagerie

The words this project uses, regenerated with this project's `coinagerie-measure:write` Nx target.

- **aggregator**: An Nx target that does nothing but depend on other targets, forwarding them its configuration.
- **apart**: Distinguishable from one another. Only a test comment uses it, saying two validation failures were once told apart by message text and are now told apart by structured data; it names no code of its own.
- **codeql**: GitHub's code scanning engine, whose default-setup workflow run and GitHub Advanced Security check run `VerifyCodeqlService` polls and verifies on pull requests.
- **conclusion**: The terminal outcome reported by the GitHub Actions or Checks API for a completed run (such as `success`, `failure`, or `neutral`), evaluated by `VerifyCodeqlService`.
- **crash**: An abnormal non-zero exit of a child tool before it returns a structured verdict, which `NxExecutorService` in `@codebase/processes` reports as a failure of every task in the batch.
- **db**: The file extension of an Nx task database, such as the `other-v3.db` a test writes beside the cache.
- **derivation**: A command that computes a generated file or block from other files in the repository, so its `check` finds drift and its `write` repairs it.
- **elapse**: The cumulative polling time (`elapsedMilliseconds`) spent waiting for CodeQL runs and checks to settle before hitting the startup or maximum wait timeout in `VerifyCodeqlService`.
- **grace**: The initial startup window (`STARTUP_GRACE_MILLISECONDS`) during which `VerifyCodeqlService` waits for GitHub to create a CodeQL run or check run before failing for a missing check.
- **occupy**: To hold a path as a regular file or directory, so `agent-instructions write` refuses to put a link there.
- **overlong**: A skill description holding more words than the `skill-descriptions` check allows, which it names with its word count.
- **pluto**: The Kubernetes API-version linter that scans the rendered Helm charts for deprecated or removed `apiVersion`s: a removed one fails the check, a deprecated one prints and passes. Defined as the `pluto` target in `nx.json` and applied to this project by its `name:integration` tag, reading what `deployment:helm-render` writes.
- **race**: Waiting for an upload or its time limit, whichever settles first.
- **repro**: Short test identifier for a batch finding whose solo rerun exited zero (`batch-executor.unit.test.ts`).
- **reproduce**: To emit the same finding when a failed project from a batched linter run is re-executed alone for its human-readable report (`explain` in `NxExecutorService`, of `@codebase/processes`).
- **screenshot**: An image or GIF of a web application committed under its `documentation/screenshots/`, which `pull-request-screenshots` posts at the top of a pull request's Testing section, named from its file.

<!-- coinagerie:end -->
