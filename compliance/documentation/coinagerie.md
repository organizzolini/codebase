<!-- coinagerie:start -->

## 🪙 Coinagerie

The words this project uses, regenerated with this project's `coinagerie-check:write` Nx target.

- **analyzer**: A codometer or callidescope component that inspects one input language's source to produce measurements, such as a TypeScript or Python analyzer.
- **conclusion**: How GitHub says a finished check run ended, read by `checkRunPagesSchema` in `pull-request-readiness.constants.ts`, such as `success`, `skipped` or `failure`. It is null while the check is still running.
- **mergeable**: Whether GitHub would let a pull request merge now, given its conflicts, required checks and review threads. `MERGEABLE_STATES` in `pull-request-readiness.constants.ts` lists the states that count.
- **repair**: Bringing issues back in step with their tree: closing what is open under a closed issue, and starting the waiting ancestors of one in progress. `IssueHierarchyService` does it.
- **screenshot**: An image or GIF of a web application committed under its `documentation/screenshots/`. `integration` posts it at the top of a pull request's Testing section, and the body rules leave that block out.
- **surplus**: Command-line arguments beyond the ones the pull-request command takes, which it rejects.
- **verb**: The `gh label` action a reconciliation step runs, `create` or `edit`.
- **vocabulary**: The set of `type:` and `scope:` labels the repository should hold, derived from `conventional.config.cjs`.

<!-- coinagerie:end -->
