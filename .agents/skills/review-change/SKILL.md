---
name: review-change
description: "Use before opening or updating a pull request, after a branch's last commit, or when asked to review a change, a branch, or a PR. Runs ponytail-review and every IC-Suite *-review skill the change touched."
---

# Review a Change

**Passing the checks is not a review.** `codometer-limit`, `codependix-bound`,
`coinagerie-check`, `conformetry-validate`, and the `callidescope` gate say a
number cleared a ceiling. They cannot say whether a call stack reads, whether an
added interface is needed, whether a new word means anything, or whether a new
dependency belongs. This skill runs the reviews that can, in one pass, so none
is left out.

Run it once per pull request, after the last commit and before
[create-pull-request](../create-pull-request/SKILL.md), and again after a fix
wave that changed code.

## The Views

| View | Skill | Run it when the change |
| --- | --- | --- |
| Whole change | [ponytail-review](../ponytail-review/SKILL.md) | always |
| Call stacks | [callidescope-review](../callidescope-review/SKILL.md) | adds, removes, renames, or moves a function or method |
| Measurements | [codometer-review](../codometer-review/SKILL.md) | adds or removes code, tests, or comments |
| Terms | [coinagerie-review](../coinagerie-review/SKILL.md) | adds a new identifier or domain word |
| Dependencies | [codependix-review](../codependix-review/SKILL.md) | adds or removes an import, or a package dependency |
| Generated code | [conformetry-review](../conformetry-review/SKILL.md) | touches a generated instance, a generator, or a template |

A view whose condition the diff cannot meet is skipped with that condition as
the reason: a Markdown-only change skips every view but the whole change.
"Small", "simple", and "the checks passed" are not reasons.

## Run It

1. **List the views** from the table against `git diff --stat main...HEAD`, each
   marked run or skipped with its reason.
2. **Dispatch one read-only reviewer subagent** for the views to run, with an
   explicit model scaled to the diff (a mid-tier one for most branches). Its
   prompt names the branch and base, lists each view's skill to read and follow
   in table order, and asks for the report below. For a diff of a few lines,
   run the views yourself instead.
3. **Fix what the report finds**, then re-run only the views whose findings you
   fixed. Never raise a limit, exclude a word, ignore an instance, or relax a
   rule to clear a finding; raise one that cannot be fixed to the user.
4. **Record it** in the pull request's 📝 Details: one bullet naming the views
   run, the views skipped, and what the review changed.

## The Report

The reviewer returns, per view in table order:

- **View**: run or skipped (with the reason).
- **Findings**: each with its file and line, what reads wrong, and the fix;
  or "none".

Then one closing line: the findings that showed in two or more views, which
outrank the rest and are fixed first.

## Red Flags

| Thought | Reality |
| --- | --- |
| "Every IC-Suite check is green" | The checks are the floor this review starts from. |
| "The handoff or prompt did not ask for a review" | It runs for every pull request, asked or not. |
| "It is a one-commit fix" | Then the report is short. Run it. |
| "I reviewed it while writing it" | The author's read is not a view. Run the skills. |
| "I will list it as a follow-up" | Findings are fixed on this branch or raised to the user now. |
