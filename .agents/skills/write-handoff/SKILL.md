---
name: write-handoff
description: "Use when asked to write or post a handoff, the brief another session reads to implement a spec and its tickets."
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
3. **How to run this**: a numbered list naming each skill in call order, from
   AGENTS.md's
   [Implementation Is Continuous](../../../AGENTS.md#implementation-is-continuous),
   [Review Every Pull Request](../../../AGENTS.md#review-every-pull-request), and
   [Submitting](../../../AGENTS.md#submitting). Name them; a list an agent "may
   find useful" is a list it skips. Add what those sections leave open:
   - Export each parent issue's plan to a local scratch file first, since
     [subagent-driven-development](../subagent-driven-development/SKILL.md)
     keys its workspace and ledger off a plan file path.
   - With several pull requests: an open pull request counts as finished, so
     start the next without waiting on review; dispatch a stacked one once the
     one beneath it is open, and typecheck the upper layers after rebasing a
     lower one; a blocked one does not end the run; close by reporting one row
     per pull request with its branch, link, and status.
4. **Testing seams**: point `test-driven-development` at the spec's testing
   decisions as the seams to test through. Without them, a session told to run
   uninterrupted stops to ask before its first test.
5. **Issue status**: each commit sub-issue moves to In progress when its work
   starts and closes right after its commit lands, a pull
   request's `Closes #N` closes its parent on merge, and the spec stays open
   until every parent is merged and every acceptance item holds (see
   [Marking work in progress](../../../documentation/agents/issue-tracker.md#marking-work-in-progress)).
6. **Models**, only where one matters: `subagent-driven-development` picks one
   per subagent. Name a step that must stay in the main session (one that
   touches production, say), and never assign a subagent a model above
   Opus/Sol level.
