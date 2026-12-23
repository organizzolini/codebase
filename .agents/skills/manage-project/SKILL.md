---
name: manage-project
description: "Keep the GitHub Project board filled in: each issue's Status, Priority, and Effort. Use when starting or finishing work on an issue, after filing issues, when estimating effort or choosing a priority, or when the board shows an item missing a field."
license: MIT
---

# Manage Project

The board is the organization project [codebase](https://github.com/orgs/organizzolini/projects/1). Issues and pull requests join it automatically, and a closed issue becomes **Done** by itself. Everything else on the board is a field, and **an item with an empty field is unfinished work on the item**, not a style choice.

Its views are one per project area (`caelundas`, `lexico`, `ic-suite`, …), plus `tickets` and `changes`. They filter on `scope:*` labels, so the labels from [issue-tracker](../../../documentation/agents/issue-tracker.md) place an item in a view and the fields below order it within one.

## Fields

| Field    | Set on                                                   | Values                             | Who sets it                                                 |
| -------- | -------------------------------------------------------- | ---------------------------------- | ----------------------------------------------------------- |
| Status   | Spec, parent issue, and commit sub-issue                 | Todo, In progress, In review, Done | You set In progress when work starts; the rest is automatic |
| Priority | Spec and any standalone issue                            | Urgent, High, Medium, Low          | The agent that files it; never changed after                |
| Effort   | Parent issue (one pull request) and any standalone issue | Low, Medium, High                  | The agent that plans or files it                            |

Never invent a value outside the list. If a field has no option you need, say so rather than editing the field.

All three are written on the issue through repo-scoped REST, and the board shows them. The organization also defines **Start date** and **Target date** issue fields, which this repository does not use.

### Estimating effort

Effort is the work a pull request carries, measured in planned commits and modules touched. It is an estimate for ordering work, so choose fast and move on.

| Effort | Shape                                                        |
| ------ | ------------------------------------------------------------ |
| Low    | One commit, with its tests                                   |
| Medium | Two to four commits in one module                            |
| High   | Five or more commits, or more than one module in one project |

`High` is a normal size, not by itself a signal to split; see [Pull Request Size](../../../AGENTS.md#pull-request-size).

### Choosing priority

Priority is how soon the work matters. Decide it yourself and do not ask the user: a value they gave wins; otherwise pick from this table, and when two rows fit, take the lower one.

| Priority | Shape                                                                         |
| -------- | ----------------------------------------------------------------------------- |
| Urgent   | Something broken on `main` or in production, a security hole, or a blocked CI |
| High     | The user asked for it in this session, or it blocks other planned work        |
| Medium   | Planned features and improvements with no deadline                            |
| Low      | Cleanup, nice-to-haves, and backlog ideas                                     |

**Never change a Priority that is already set.** The user re-prioritizes on the board, so a set value may be theirs even on an issue an agent filed. If one looks wrong, say so in your report and leave it.

## Fill the Board

- **When you file or plan an issue**, set Effort on every parent issue and standalone issue, and Priority on every root issue (a spec or a standalone issue) as part of filing it: `compliance issue` fails a root issue without one as soon as it opens.
- **Before a pull request leaves draft**, both fields must be filled: `compliance pull-request` fails until the issue it closes has an Effort and the root of that issue's hierarchy has a Priority. If that root is an older issue with no Priority, fill the empty field from [Choosing priority](#choosing-priority) and say so in your report; never overwrite one that is set.
- **When you start work**, [set Status to In progress](#set-status) on the commit sub-issue, or on the issue the pull request closes when it has none. Do it before the first failing test, and again as each later sub-issue starts. Continuous Compliance starts the open issues above it.
- **Once a pull request is open**, Continuous Compliance sets the issues it closes to In progress, then to In review when every check passes. Never set In review by hand.
- **When work finishes**, close the issue. The board marks it Done; there is nothing to set.
- **When you find an open item with no Effort**, estimate it. Do not pad: a wrong Effort is corrected by the next reader, a missing one is not noticed.

## Set a Field

### Set Status

```bash
gh api -X PATCH repos/{owner}/{repo}/issues/<number> -f status="In progress" --jq .status.name
```

It prints the new status. Write it only to an open issue, since a status reopens a closed one.

### Set Priority or Effort

These go through the issue-field endpoint, and take the option **name**, not its id. Read the field first, and write Priority only while it is empty.

**Use `POST`, never `PUT`.** `PUT` replaces every field on the issue with the ones you send, so setting Priority with it silently erases Effort. `POST` adds or updates only the fields you name:

```bash
# read: prints the Priority already set, or nothing when it is empty
gh api repos/Organizzolini/codebase/issues/<number>/issue-field-values \
  --jq '.[] | select(.issue_field_name == "Priority") | .single_select_option.name'
# set
echo '{"issue_field_values":[{"field_id":46460698,"value":"Medium"}]}' |
  gh api -X POST repos/Organizzolini/codebase/issues/<number>/issue-field-values --input -
# clear it
gh api -X DELETE repos/Organizzolini/codebase/issues/<number>/issue-field-values/46460698
```

`46460698` is the Effort field's id and `46460695` is Priority's; re-read `gh api orgs/organizzolini/issue-fields` if the endpoint rejects either.

## Milestones

**This repository does not use milestones.** The unit of planning is the spec, a root Feature or Bug issue, and it carries what a milestone cannot: an Issue Type, labels, sub-issues with a progress bar, dependencies, a `# Handoff` comment, and its own Status and Effort on the board. One milestone has ever existed (`Conformetry Migration`, closed), and nothing reads it.

Do not set a milestone on an issue or pull request unless the user asks. If one is created, it groups several specs under one shippable outcome and sits **above** them; it never replaces the spec. Assign it to specs only (`gh issue edit <n> --milestone "<name>"`) so the milestone's progress bar counts specs, not every commit.

## Resources

- [issue-tracker](../../../documentation/agents/issue-tracker.md) — Issue Types, labels, planning shape, marking work in progress
- [link-issue skill](../link-issue/SKILL.md) — filing the issue a pull request closes
