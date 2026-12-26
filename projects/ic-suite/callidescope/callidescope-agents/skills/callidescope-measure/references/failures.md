# Acting on a callidescope failure

Read which failure occurred first; most of the work is that.

| The run said                              | It is                                                                                                     |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `🚨 [DEPTH n > limit]`                    | A **finding** about the code. Fix the layering                                                            |
| A breadth row over the limit              | A **finding**. Split the callable                                                                         |
| A React metric over its limit             | A **finding**. Refactor that tree                                                                         |
| `🔬 Found stale reports`                  | **Drift**. Re-run `--write`                                                                               |
| `🔬 Failed to compare the call stacks`    | `compare` could not compare: the logged `reason` says why                                                 |
| `## Read nothing of its own (0 files)`    | A gate judged a project whose files it never read; its verdict means nothing                              |
| `🔬 Rejected a project it could not read` | A project's tsconfig is missing at `projectTsconfigPath` or did not parse                                 |
| `🔬 Traced nothing`                       | The run saw no code at all                                                                                |
| `🔬 Rejected the command line`            | A mistake in the flags                                                                                    |
| `🔬 Rejected a project configuration`     | A workspace or project configuration file is missing, unknown, incomplete, or sets a workspace-only field |

Open the file for the failure: findings and `Read nothing of its own` in
[gate-failures.md](failure-modes/gate-failures.md), drift in
[stale-reports.md](failure-modes/stale-reports.md), and the four runs that produced no
verdict in [rejected-runs.md](failure-modes/rejected-runs.md).

The bottom five mean the run never produced a verdict on the code. None writes
a destination, so the checkout is unchanged, and no finding (or absence of
one) from such a run should be believed.

**Never raise a limit, add an exclusion, or relax a rule to make a failure
go away.** A failed gate is a finding.

## Whose problem a finding is

A depth or breadth row is about the code, so the fix belongs in the code. Turn
to configuration only when the measurement itself is wrong (a missing
entry-point rule, a cross-cutting logger inflating numbers); see
[entry-points-and-exclusions.md](configuration/entry-points-and-exclusions.md).
