# Comparing a Branch with Main

Read this when a change moves or restructures code across many projects and is meant to change no behavior. Passing gates is not enough evidence there, because the same change can edit the gates and the tests that judge it.

## Set Up Two Copies

Check out the merge base and the branch in two worktrees of their own, and install and build both. Where a project needs a database, start one throwaway container on an unused port and give both copies the same data. Never point either at a database someone else uses.

## Compare What Each Copy Does

| Compare            | How                                                                                                                                                                                           |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The gates          | Every limit, and [a deliberately broken instance](../../conformetry-validate/references/instances.md#patterns-exclude-tags) in each project. A looser limit or a missed break is a regression |
| Tests              | The list of test names. Each one missing from the branch needs a reason, such as a test that moved with its subject                                                                           |
| Published packages | The exported names of each built package                                                                                                                                                      |
| Command-line tools | `--help`, then real output on the same input                                                                                                                                                  |
| APIs               | The raw response to the same requests against the same data                                                                                                                                   |
| Web pages          | Each page's visible text and a screenshot, from a production build                                                                                                                            |

## Read a Difference

- **Run `main` against itself first.** Random ids, timestamps, and ties in an ordering differ between two runs of the same code, so they are not findings.
- **Check `main` before calling something a regression.** A page that is blank on both copies is an older bug: report it apart from this change.
- **A looser gate is a finding even when every output matches.** Restore it before merging, and raise what cannot be restored to the user.

Remove both worktrees, the container, and any server afterwards.
