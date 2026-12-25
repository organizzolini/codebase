---
name: callidescope-review
description: "Review a change by reading its call stacks as sentences: names, layers, domains. Use when reviewing a diff, branch, or PR."
license: MIT
---

# Reviewing a change through its call stacks

The depth and breadth gate is deterministic: it says a stack is too long or a
callable too wide. This skill is the judgment-based counterpart. A call stack is
a **sentence the code says about itself**, and a change can pass every limit
while saying something that does not make sense. Read the stacks the change
touched, top to bottom, and decide whether they read.

## 1. Get the changed stacks

1. **Trace the touched projects.** Scope a fresh run to the directories the
   diff touched, and print it rather than writing it:

   ```bash
   callidescope measure --config callidescope.config.ts --directories packages/foo,packages/bar --format markdown
   ```

   It exits non-zero on a breach, with the report printed all the same.

   The run also traces each project's dependency closure. Judge only the
   stacks whose root lives in a touched project, as the gate does.

2. **Compare against the base.** Take the same stacks from the base git ref:
   the committed report if the project publishes one (its `write.markdown`
   destination, read with `git show <base>:<path>`), or a second run in a
   worktree checked out at the base. Compare stacks and counts, not bytes: the
   committed block has other tables around the stacks, and every frame's
   `file:line` moves with any edit above it. Never regenerate a committed
   report on the branch to compare; run to standard output.

3. **Look at stacks the gate never printed.** Callidescope reports only stacks
   over a limit, so a short, badly named stack never appears in a green run.
   For every new or renamed entry point in the diff, run `depth` on it and read
   it anyway:

   ```bash
   callidescope depth --config callidescope.config.ts --addresses src/foo.service.ts#FooService.bar
   ```

   `breadth` on the same address lists direct callers and callees, which is
   what step 5 of the read-aloud test needs. See `callidescope-trace` for the
   addresses, output, and flags.

If a run is refused, read nothing of the project's own files, or traces nothing,
it says nothing about the change. Say so in the report; see the failures
reference in `callidescope-trace`.

## 2. The read-aloud test

Say each hop as "X asks Y to ...":

```text
ImportCommand.run         "the import command runs"
  ImportService.ingest    "by asking the service to ingest"
    RowMapper.map         "which maps each row"
      Database.save       "then saves it"
```

That reads. This does not:

```text
ImportCommand.run
  ImportService.handle        handle what?
    ImportManager.process     manager of the service?
      ImportHelper.doWork     a helper doing "work"
        Database.save
```

Three frames do the job of one, and their names say nothing a reader can use.
Ask of each changed stack:

1. Does each hop say a true, single thing?
2. Could a newcomer predict the next frame's name from the previous one?
3. Is there a frame that exists only so the layer above has something to call?
4. Does the stack cross a domain boundary in the middle, and was that deliberate?
5. Would `breadth` list callers of a renamed callable that would be surprised?

## 3. Symptom, cause, change

| Symptom in the stack                                                         | Likely cause                                                    | Change                                                               |
| ---------------------------------------------------------------------------- | --------------------------------------------------------------- | -------------------------------------------------------------------- |
| Generic name (`handle`, `process`, `run`, `doWork`, `execute`, `helper`)     | Name describes position, not purpose                            | Rename to what it decides or produces                                |
| Adjacent near-synonyms (`Manager`/`Service`, `Handler`/`Processor`)          | A forwarding layer                                              | Fold one into the other                                              |
| Summary restates the name, or the signature takes and returns the same value | Pass-through                                                    | Remove it; call the next frame directly                              |
| A frame from another domain mid-stack                                        | Misplaced responsibility, or a dependency that should not exist | Move it, or cut the dependency (`codependix-review` reads the graph) |
| Callee names jump levels (`saveRow` beside `reconcileLedger`)                | Mixed abstraction levels in one callable                        | Extract so each callable stays at one level                          |
| The summary has to be read to understand the frame                           | The name is not carrying weight                                 | Rename; the summary is documentation                                 |
| `orphan-root` kind on a new callable                                         | Dead code, or a missing entry-point rule                        | Delete it, or add the rule that should claim it                      |
| A new word in a stack name that no other name uses                           | Vocabulary drift                                                | Compare with `coinagerie-review`                                     |

## 4. Rename, fold, or extract

Prefer the smallest fix, in this order:

1. **Rename** when the name is wrong but the callable does one thing.
2. **Fold** when a frame has one caller and one callee and adds no decision.
   `breadth` confirms "one caller" instead of assuming it.
3. **Extract** when a frame cannot be named because it does two things, or when
   its callees split into two groups sharing no concern.

Before moving anything, run `breadth` and `depth` on the callable to see every
caller the change touches. A refactor moves the call graph and every `file:line`,
so any committed report goes stale; re-run its write command once the change
lands (see `callidescope-trace`), and format before regenerating.

## 5. What is not a finding

- **A depth near its limit** is a prompt, not a verdict. Ask which frame could go
  without losing a decision; if none, the depth is earned.
- **A `≥ n` depth is a floor.** Something unfollowable stopped the walk. Do not
  report it as a defect, and do not trust a small number next to it as complete.
- **A one- or two-frame stack** is fine; what matters is that the names read.
- **Recursion** is collapsed before measuring. Do not ask for it to be removed.
- **Never answer a finding by raising a limit** or lowering one to lock a stack
  in. A limit describes the shape the repository wants; the stack is what moves.

## 6. Report

Keep it short and ranked; thirty nits bury the three that matter.

```markdown
## Callidescope review: <branch or PR title>

**Scope:** <projects touched>, base `<ref>`. **Stacks read:** <N changed, M new entry points>.

1. **<One-line finding>** — rename | fold | extract | question · <project>
   - Stack: <the frames, quoted>
   - Why it does not read: <the sentence that breaks>
   - Smallest change: <the fix>

**Looked at and fine:** <stacks checked and not flagged, one line>
```

Rank by: findings that two kinds of evidence agree on (a stack plus a new word,
a new edge, or a size jump) first; wrong-domain frames next; synonym and generic
names after; the rest last. Mark each finding a rename, a fold, an extract, or
a question. Questions go to the user; the others are made on the branch. State
any view you could not gather.

Worked examples, including one where two kinds of evidence agree, are in
`references/examples.md`.
