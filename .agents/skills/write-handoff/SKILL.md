---
name: write-handoff
description: "Use when asked to write or post a handoff, when planning work that another session will implement, or when a spec and its tickets are ready for implementation."
---

# Write a Handoff

A planning session ends where an implementation session begins, and whatever the
handoff does not say, the next agent invents. It is also the only record that the
plan was approved, which is what makes an uninterrupted implementation run
legitimate. Write it only when the user asks, after the spec and tickets exist,
then stop.

## The Comment

Post it as a comment on the **spec issue**, headed `# Handoff`, never as a file:
the next session cannot be pointed at a temporary directory, and a reboot may
empty it. On the issue, the next session gets the plan, the tickets, and the
brief from one link. Link the spec, tickets, and commits rather than restating
them, and leave out secrets, personal details, and local filesystem paths: this
repository is public.

It holds these parts, in order:

1. **What it delivers**: one or two sentences, and a link to the spec.
2. **Pull requests**: how many the work becomes (see
   [Pull Request Size](../../../AGENTS.md#pull-request-size)), the branch name or
   at least the type and scopes each title takes (a squashed title is all
   semantic-release sees), and the statement that **every one of them is this
   session's job**: the run ends when each is open or merged. With more than one,
   give the order: which run in parallel off `main`, which stack with
   [gh-stack](../gh-stack/SKILL.md), and which must wait for a lower one to merge
   and deploy.
3. **How to run this**: a numbered list naming each skill in call order. Name
   them; a list an agent "may find useful" is a list it skips. The usual run:
   1. [using-git-worktrees](../using-git-worktrees/SKILL.md) for the worktree
      and branch.
   2. Export the parent issue's plan to a local scratch file, since
      [subagent-driven-development](../subagent-driven-development/SKILL.md)
      keys its workspace and ledger off a plan file path.
   3. `subagent-driven-development` at task granularity: a fresh subagent per
      commit sub-issue, one after another on the branch, each running
      [test-driven-development](../test-driven-development/SKILL.md).
   4. [validate-code](../validate-code/SKILL.md), then
      [submit-changes](../submit-changes/SKILL.md).
   5. [review-change](../review-change/SKILL.md), the step sessions most often
      skip, and its fixes.
4. **Testing seams**: point `test-driven-development` at the spec's testing
   decisions as the seams to test through. Without them, a session told to run
   uninterrupted stops to ask before its first test.
5. **Closing**: each commit sub-issue closes right after its commit lands, a pull
   request's `Closes #N` closes its parent on merge, and the spec stays open
   until every parent is merged and every acceptance item holds (see
   [Marking work in progress](../../../documentation/agents/issue-tracker.md#marking-work-in-progress)).
6. **Models**, only where one matters: `subagent-driven-development` picks one
   per subagent. Name a step that must stay in the main session (one that
   touches production, say), and never assign a subagent the highest-reasoning
   tier.
