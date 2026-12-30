---
name: review-changes
description: "Use when a pull request is about to open or has just opened, after a branch's last commit, or when asked to review a change, a branch, or a PR. Runs ponytail-review and all five IC-Suite *-review skills on every change."
---

# Review a Change

**Passing the checks is not a review.** `codometer-measure`, `codependix-measure`,
`coinagerie-measure`, `conformetry-validate`, and the `callidescope` gate say a
number cleared a ceiling. They cannot say whether a call stack reads, whether an
added interface is needed, whether a new word means anything, or whether a new
dependency belongs. This skill runs the reviews that can, in one pass, so none
is left out.

Run it once per pull request before it is ready to merge: after the last commit
and before [create-pull-request](../create-pull-request/SKILL.md), or as the next
step once the pull request is open when opening first saves progress. Run it
again after a fix wave.

## The Views

The IC-Suite toolchains measure the whole workspace, code and Markdown alike,
so every change runs all six views, wherever it lands:

| View           | Skill                                                  | What it asks of the change                                                  |
| -------------- | ------------------------------------------------------ | --------------------------------------------------------------------------- |
| Whole change   | [ponytail-review](../ponytail-review/SKILL.md)         | Is it right, safe, tested, and lean?                                        |
| Call stacks    | [callidescope-review](../callidescope-review/SKILL.md) | Do the stacks it changed read as sentences?                                 |
| Measurements   | [codometer-review](../codometer-review/SKILL.md)       | Does the mix of what it added make sense?                                   |
| Terms          | [coinagerie-review](../coinagerie-review/SKILL.md)     | Is each new word well defined, or does an existing one fit?                 |
| Dependencies   | [codependix-review](../codependix-review/SKILL.md)     | Does each new edge between files, modules, or packages belong?              |
| Generated code | [conformetry-review](../conformetry-review/SKILL.md)   | Did new files come from the right generator, and were templates left alone? |

"Small", "simple", "only Markdown", and "the checks passed" are not reasons
to skip a view; a view with nothing to say reports "none".

## Run It

1. **Read the diff** with `git diff --stat main...HEAD` to name the branch and
   its base.
2. **Dispatch one read-only reviewer subagent** for all six views, with an
   explicit model scaled to the diff (a mid-tier one for most branches). Its
   prompt names the branch and base, lists each view's skill to read and follow
   in table order, and asks for the report below. For a diff of a few lines,
   run the views yourself instead.
   The skills write `codometer`, `callidescope` and the like as bare commands,
   which are not on this workspace's path. Run
   `NODE_OPTIONS='' node --import @swc-node/register/esm-register projects/ic-suite/<tool>/<tool>-cli/src/<tool>-cli.main.ts`
   with `--config configuration/ic-suite/<tool>.config.ts`, and fetch `main`
   first: a stale one reports other pull requests' changes as this branch's.
   When `callidescope-measure` fails with zero stacks and zero callables over
   their limits, a component tree breached: find the `dom-breadth`-style
   heading that reads `n > limit`, since the `floor` ones do not fail.
3. **Fix what the report finds**, then re-run only the views whose findings you
   fixed. Never raise a limit, exclude a word, ignore an instance, or relax a
   rule to clear a finding; raise one that cannot be fixed to the user.
4. **Record it** in the pull request's 📝 Details: one bullet naming the views
   run and what the review changed. When the review follows opening, update the
   description once its fixes are pushed.

## The Report

The reviewer returns, per view in table order:

- **View**: its name.
- **Findings**: each with its file and line, what reads wrong, and the fix;
  or "none".

Then one closing line: the findings that showed in two or more views, which
outrank the rest and are fixed first.

## Red Flags

| Thought                                                  | Reality                                                      |
| -------------------------------------------------------- | ------------------------------------------------------------ |
| "Every IC-Suite check is green"                          | The checks are the floor this review starts from.            |
| "The change is not in the IC-Suite" or "it is only docs" | The toolchains measure everything. Run every view.           |
| "The handoff or prompt did not ask for a review"         | It runs for every pull request, asked or not.                |
| "It is a one-commit fix"                                 | Then the report is short. Run it.                            |
| "I reviewed it while writing it"                         | The author's read is not a view. Run the skills.             |
| "I will list it as a follow-up"                          | Findings are fixed on this branch or raised to the user now. |
