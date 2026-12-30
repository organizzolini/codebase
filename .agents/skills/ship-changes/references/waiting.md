# Waiting

Read when a step waits on Continuous Integration, the merge queue, or a release. Run the watcher in the background (`run_in_background`); its `sleep` is fine there, and its exit wakes the session. It ends on the first state that needs action, so decide from the word it prints:

| Output        | Meaning                                | Next                               |
| ------------- | -------------------------------------- | ---------------------------------- |
| `MERGED`      | The pull request merged                | Step 4                             |
| `CLOSED`      | Closed without merging                 | Report; do not reopen              |
| `CONFLICTING` | `mergeable_state` is `dirty`           | Step 2                             |
| `EJECTED`     | A `merge_group` run for it failed      | Step 3, with that run's logs       |
| `FAILED`      | A check run on the head failed         | Step 1                             |
| `GREEN`       | No pending or failed check on the head | Step 3 (only with `WATCH_GREEN=1`) |
| `TIMEOUT`     | About an hour passed with no change    | Re-arm once, then report as stuck  |

```bash
pr=<n>
since=<UTC time just before enqueueing, from `date -u +%FT%TZ`>
for i in $(seq 1 180); do
  read -r state merged merge_state head < <(gh api "repos/{owner}/{repo}/pulls/$pr" --jq '"\(.state) \(.merged) \(.mergeable_state) \(.head.sha)"')
  if [ "$state" = closed ]; then [ "$merged" = true ] && echo MERGED || echo CLOSED; exit; fi
  [ "$merge_state" = dirty ] && { echo CONFLICTING; exit; }
  ejected=$(gh api "repos/{owner}/{repo}/actions/runs?event=merge_group&per_page=20" --jq "[.workflow_runs[] | select(.head_branch | test(\"pr-$pr-\")) | select(.conclusion == \"failure\" and .created_at >= \"$since\")] | length")
  [ "${ejected:-0}" != 0 ] && { echo EJECTED; exit; }
  read -r failed pending < <(gh api "repos/{owner}/{repo}/commits/$head/check-runs?per_page=100" --jq '"\([.check_runs[] | select(.conclusion == "failure")] | length) \([.check_runs[] | select(.status != "completed")] | length)"')
  [ "${failed:-0}" != 0 ] && { echo FAILED; exit; }
  [ "${WATCH_GREEN:-0}" = 1 ] && [ "${pending:-1}" = 0 ] && [ "$merge_state" = clean ] && { echo "GREEN $head"; exit; }
  sleep 20
done
echo TIMEOUT
```

Take `since` again on every enqueue: failed runs from an earlier attempt stay listed, and without it a second attempt reads as `EJECTED` at once.

`GREEN` names the commit it saw. A push made while the watcher runs can leave it reporting the commit before, so enqueue only when that is still the pull request's head, and otherwise start the watcher again.

Set `WATCH_GREEN=1` only while waiting to enqueue; once queued, a clean head is expected and the watcher must keep waiting for `MERGED` or `EJECTED`. Also arm `subscribe_pr_activity` on the pull request, which delivers review comments and queue events the watcher does not read.

Wait for a release by its tag, never by a run: a deployment run ends green without releasing when `main` moved during it. In the background, loop on `git fetch -q --tags origin main; git tag --contains <merge sha> 'v*'` until it prints a tag, or until the `Releases` job of a Continuous Deployment run on `main` created after the merge fails. Judge that job, not the run: the run also fails when its `Infrastructure` job does, which can be another pull request's Terraform and stops no release.
