## Compliance CLI

The Compliance CLI owns Continuous Compliance checks that read or update
GitHub issues, pull requests, and repository governance metadata. It is the
pull request end of a change's way to `main`; the commit and push checks live in
`integration`. It also owns
the pull request template and the copies of it embedded in the pull request
skill files. It has six commands:

- `pull-request` — one run per pull request or merge group: it writes parent
  issue references and labels (pull request events only), then validates title,
  body, labels, assignees, release significance, and the issues it closes
  together.
- `issue` — labels and assigns a new issue, puts one issue or every open issue
  in step with its parents, and audits it, chosen by event or arguments.
- `pull-request-status` — moves the issues a pull request closes, and its own
  project card, to In progress, or to In review once it is ready to merge.
- `audit-files` — CODEOWNERS and workflow security.
- `organization-project` — adds issues and pull requests to the project.
- `pull-request-template` — checks or writes the pull request template into the
  skill files that embed it. It reads files only, so it needs no token.

## Run a command

Run the CLI directly through Nx:

```bash
nx run compliance:start:pull-request          # CI: reads the event environment
nx run compliance:start:pull-request-status   # CI: reads the event environment
nx run compliance:start:issue
nx run compliance:start:issue-audit           # issue --all
nx run compliance:start:audit-files
nx run compliance:start:organization-project
```

Locally, `pull-request <number>`, `pull-request-status <number>` and
`issue <number>` are read-only; add `write` (`pull-request <number> write`) to
also write.

`pull-request-status` moves the project card only when the `PROJECT_TOKEN`
repository secret is set, since a workflow's own token cannot write organization
projects. Use a fine-grained token owned by the organization, with read and write
on organization Projects and read on this repository's Pull requests. Without it,
the issues still move and the card is skipped.

Commands that need GitHub access use the `gh` CLI and the current repository
authentication. The organization-project command manually adds all issues and
pull requests from `organizzolini/codebase` that are not already in the
organization's `codebase` project. It requires project write access and can be
rerun safely. Workflow invocations provide event data and tokens through
environment variables.

## Start

```bash
nx run compliance:start
```

## Test

```bash
nx run compliance:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-command-project](../../configuration/conformetry-templates/nestjs-command-project) conformetry template.
