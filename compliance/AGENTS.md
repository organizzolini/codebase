# compliance

The pull request end of a change's way to `main`. Owns Continuous Compliance
commands that read or update GitHub issue and pull request metadata, enforce
repository governance, and own the pull request template and its derived
copies. The commit and push checks live in `integration`.

## Commands

This project owns six commands, each backed by one service per concern:

- `pull-request` (`src/modules/pull-request/`): merge-group context
  resolution, non-closing parent references and label reconciliation (pull
  request events only), then one aggregated validation of title, body,
  labels/assignees, release significance, and the issues it closes (each passes
  the issue audit; the issue it is built for has an Effort, and that issue's
  root has a Priority). Merge groups never write. Locally
  it is read-only unless `write` is given.
- `issue` (`src/modules/issue/`): labels and assigns a new issue, puts one
  issue or every open issue (`--all`) in step with its parents, and audits it,
  chosen by event or arguments. `issue-hierarchy` closes what is open under a
  closed issue and starts the waiting ancestors of one in progress. It walks
  the whole tree in one run, since a write with the workflow's token triggers
  no other run. A `closed` or `status_changed` event repairs without auditing.
- `pull-request-status` (`src/modules/pull-request-status/`): moves the issues a
  pull request closes to In progress, or to In review once every check
  passed and nothing conflicts, or back to Todo if it closed unmerged, through
  `issue-hierarchy`, which brings open sub-issues along. Continuous Compliance
  and Continuous Integration both end with it, because `workflow_run` fails zizmor.
  It ignores `mergeable_state`, which the workflow's token reads as `blocked`.
  It leaves the status alone while mergeability is unknown, as it is in the
  merge queue. GitHub starts no `pull_request` run on a pull request with a
  conflict, so the Pull Request Status workflow runs `--all` on each push to
  `main` and every 15 minutes. `pull_request_target` would fail zizmor. That sweep
  returns an issue to Todo only if its status has not changed since the pull
  request closed, so an issue taken up again stays put. It skips forks.
- `audit-files`: repository governance checks.
- `organization-project`: manual synchronization of repository issues and pull
  requests into the organization project.
- `pull-request-template` (`src/modules/pull-request-template/`): checks or
  writes the pull request template into the skill files that embed it. It owns
  the template beside `pull-request`'s body check, and needs no token.

Codebase-file reconciliation and codebase-only checks live in `integration`,
not here (the pull request template is the exception, owned here).

## Start

```bash
nx run compliance:start
```

## Test

```bash
nx run compliance:vitest
```

## 👔 Conformetry

Generated from the `nestjs-command-project` template in `configuration/ic-suite/conformetry-templates/`.
