---
name: triage-integration
description: "Diagnose and fix a failed local hook or red CI check: fetch the logs, name the failing target and project, and fix the root cause without suppressing it. Use when a commit is rejected, a push fails, a CI check goes red, or when asked to validate the code locally."
argument-hint: "Optional: paste failure logs, or name a workflow or run URL to fetch"
---

# Triage Integration Failures

Find which check failed and why, fix the root cause, and prove the fix with the same check. **CI is where the full suite runs**, so a red check on a new pull request is expected work, not a mistake. To run the suite on this machine instead, because the person asked, follow [local-validation.md](references/local-validation.md).

## Rules

- **Fix the cause.** Never a disable comment, a loosened compiler option, an ignore entry added only to pass, a raised limit, a weakened test, or `--no-verify`.
- **Commit and push the fix when you opened the pull request, or when the task that sent you here is committing or shipping**, then let CI judge it. Collect every failure of a run first, so one push answers them all. Otherwise leave the fix unstaged for the user to review.
- **Fix only what the failure names.** A failure in a file outside the change, or one that also fails on `origin/main`, is not yours: report it instead of fixing it here.

## Step 1: Get the Logs

**A local hook.** The output names the hook that failed. For `pre-commit`, the full output is in `last-lint-staged-output.log` at the workspace root. [hooks.md](references/hooks.md) says what each hook runs and how to reproduce it.

**A CI check.** Fetch only the run the user named, or every failing check on the head commit:

```bash
gh run view <run-id> --log-failed
gh api --allow-escape-sequences "repos/{owner}/{repo}/actions/jobs/<job-id>/logs" # one job; without the flag it prints only a refusal
gh api "repos/{owner}/{repo}/commits/$(git rev-parse HEAD)/check-runs" \
  --jq '.check_runs[] | select(.conclusion == "failure") | "\(.name) \(.html_url)"'
```

In a cloud session without `gh`, use the GitHub MCP `get_job_logs` tool. CI's Static leg runs `typecheck-code,format-code,deprecate-code`, its Lint leg `lint-code`, and its Guard leg the sync checks of `guard-code`. `callidescope-measure`, `codependix-measure`, `codometer-measure`, `coinagerie-measure` and `conformetry-validate` each have a leg of their own. All run with `--configuration=check` over `nx affected`. A `Comply` failure is pull request metadata: see [create-pull-request](../create-pull-request/SKILL.md), and fire a fresh event rather than re-running, since a re-run replays the old payload.

## Step 2: Name the Failure

From the output, name the **Nx target** (`oxfmt`, `eslint`, `typecheck`, `spell-check`, `codependix-measure`, …), the **project**, and the **tool's own message**. One import cycle can crash the Nx plugin worker and fail dozens of tasks at once; look for the first error, not the count.

## Step 3: Fix It

Run the failing target's `write` configuration where it has one — formatting, lint autofixes, knip, markdownlint, and every sync check:

```bash
pnpm exec nx run-many --targets=<target> --projects=<project> --configuration=write
```

Everything else is a manual fix. [tool-fixes.md](references/tool-fixes.md) has each tool's configuration, the manual fix for each, the sync checks and what they keep in step, and common symptoms. The IC-suite gates each have their own triage skill, named there.

## Step 4: Prove It

Re-run only the target that failed, on the project that failed, and repeat until it passes: a first fix often uncovers the next error behind it.

```bash
sem --will-cite --id codebase-nx --jobs 3 --fg pnpm exec nx run <project>:<target>:<configuration>
```

The configuration is `check` for a static target. For `vitest` it is `unit`, `integration`, or `coverage`, whichever failed: `vitest:check` silently runs coverage.

Do not run the rest of the suite. CI does that on the next push.

A failure that comes and goes is not proven unrelated by one passing rerun, nor by one failure on `main`. Run the single test five or more times on the branch and on `origin/main`: a branch that fails more often has made a race likelier, so find the race and fix it. Log from the failure path only, since a log or wait before it changes the timing and hides the race.

## Step 5: Report

```text
Errors Found
- <hook or CI check>: <target> (<project>) — <message>

Fixes Implemented
- <write command, or the manual change>
- Files changed: <list> (pushed, or unstaged)

Validation
- <check command> — ✅ passed locally; CI <passed | running>

Remaining Actions
- <none | what the user still has to do>
```

## References

- [hooks.md](references/hooks.md) — What each Husky hook and lint-staged run checks, and how to reproduce it
- [tool-fixes.md](references/tool-fixes.md) — Per-tool configuration and fixes, sync checks, common symptoms
- [local-validation.md](references/local-validation.md) — The full suite, its quality gates, and how to run it here when asked
- [raising-coverage.md](references/raising-coverage.md) — Closing a coverage gap with tests of behavior
- [comparing-with-main.md](references/comparing-with-main.md) — Proving a large move changed no behavior
- [ship-changes](../ship-changes/SKILL.md) — Known CI flakes and when to re-run, for a pull request on its way to `main`
