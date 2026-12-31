# Stacked pull requests

Read when a pull request's base is another branch, or `gh stack view --json` finds a stack (exit 2 means it is not in one). Command flags and exit codes live in [gh-stack](../../gh-stack/SKILL.md); this file covers what landing a stack adds.

## Land the stack as one unit

`gh pr merge` cannot merge a stack. Use `gh stack merge`, which merges atomically: every unmerged pull request up to and including the one named, or none.

```bash
gh stack merge <top-pr> --yes --squash
```

- Name the **top** pull request to land the whole stack. Name a lower one to land only a prefix, and only when the user asked for a partial landing.
- Under this repository's merge queue the whole set enters the queue together. If the queue ejects one, it ejects every pull request above it, so a failure at layer N returns layers N and up to step 1.
- The layers below an ejected one still merge. GitHub then points the lowest layer left at `main` and rebases its branch itself.
- A merge group may exceed its maximum size (6) by up to 50%, so a stack fits one group up to 9 entries and otherwise splits across groups, which is normal.
- GitHub evaluates reviews, CODEOWNERS, status checks, and code scanning against the **stack base** (`main`) and requires every layer below to qualify. One layer short of approval or green blocks the whole merge. Bypassing is unsupported; never pass `--admin`.
- Each layer squashes to its own commit titled by its own pull request, so each layer carries its own release significance. Compute the expected release **per layer** in step 4; they usually release together through one run on the tip.
- Exit 9 means stacked pull requests are not enabled on the repository: report it to the user.

### Without the `gh stack` extension

Where `gh stack` is missing, as in a cloud session, use REST. Register the pull requests as a stack, bottom first, as soon as the second one opens: until then GitHub neither merges them together nor scans the upper ones with CodeQL.

```bash
gh api -X POST repos/{owner}/{repo}/stacks -F 'pull_requests[]=<bottom>' -F 'pull_requests[]=<next>' --jq .number
gh api -X POST repos/{owner}/{repo}/stacks/<stack>/add -F 'pull_requests[]=<top>'
gh api -X PUT repos/{owner}/{repo}/pulls/<top-pr>/merge-async -f merge_action=merge_queue -f sha=<top head> --jq .details.uuid
gh api repos/{owner}/{repo}/pulls/<top-pr>/merge-async/<uuid> --jq .status   # until not `pending`
```

`enqueued` means the whole stack is in the queue, and `failed` says which rule refused it. A refusal that calls required checks `expected` means a re-run has not finished: let it, then ask again. The plain `merge` endpoint does not take a stack.

When GitHub has rebased a layer, the local branch no longer matches. Fetch it. When the squash commit's tree equals the lower branch's last tip, the rebased tip's tree must equal your old tip's own. Otherwise compare `git rev-parse origin/<branch>^{tree}` with the tree `git merge-tree --write-tree <old tip> <the main it was rebased from>` prints. When they are equal nothing was lost: keep the old tip on a backup branch, then `git reset --hard origin/<branch>`.

To pass on a fix from a lower layer, or from `main`, merge each branch into the one above it, bottom first. The queue squashes each layer, so merge commits do not stop it.

## Step 1 across layers

- Compare check names on **every** layer against the ruleset's required list (see Step 1 in [SKILL.md](../SKILL.md#1-green-ci)). A layer showing only a few names, such as CodeQL and its `Analyze` jobs, which run against `main` as well, is conflicting or draft.
- Draft pull requests skip Continuous Integration entirely. `gh stack submit` opens drafts, so mark each layer ready per layer: `gh api -X POST repos/{owner}/{repo}/pulls/<n>/ccr/ready_for_review` in a Claude Code session, or `gh pr ready <n>` elsewhere.
- After any change to a lower layer, run `nx run <project>:typecheck` on **each** layer above it. A rebase replays cleanly while leaving upper layers type-broken, and vitest stays green because it does not typecheck.

## Step 2 across layers

Stacks need linear history, so use the stack's own commands instead of merging `main`:

```bash
gh stack sync --remote origin     # fetch, fast-forward trunk, cascade-rebase, push, refresh PR state
gh stack rebase --remote origin   # on exit 3; resolve, `git add`, `gh stack rebase --continue`
gh stack push --remote origin
```

- Run `gh stack` non-interactively: `view --json`, `submit --auto`, `checkout <target>`; never `modify`, `switch`, or a bare `init`/`add`.
- `sync` exiting 0 with `Sync aborted` means local and remote stacks diverged and nothing changed. Follow the divergence recovery in gh-stack's troubleshooting reference.
- Resolve generated-file conflicts at the layer that owns them, then regenerate, as in the main steps; `rerere` replays the resolution on the layers above.
- A conflict in hand-written code is still a **raise to the user**.

## After the bottom layer lands

GitHub rebases the remaining layers itself. Run `gh stack sync --prune`, then re-read `gh stack view --json`: every merged layer shows `isMerged`, and the rest show `needsRebase: false`. If `gh stack sync` leaves a layer pointed back at `main` but still carrying the squashed layer's commits, replay only its own with `git rebase -S --onto origin/main <old lower tip> <branch>` and push with `--force-with-lease`; it is conflict-free because the squash's tree equals the lower tip's. A queued layer never needs pushing again; leave it alone, and never `unstack` while a layer is queued.

A pull request stacked only by its base branch, outside `gh stack`, keeps its merge history: GitHub points it at `main` and reports it `dirty`, because its merge base is still the old `main`. When the squash commit's tree equals the lower branch's last tip (`git rev-parse <squash>^{tree} <lower tip>^{tree}`), record it with `git merge -s ours <squash>`, then `git merge origin/main` for anything that landed after. The first merge leaves the tree byte for byte as it was, so the checks it passed still hold and nothing is force-pushed.

Either way the lower layer's original commits stay on the branch. When one is more significant than the upper title, such as a `feat` under a `fix`, `Comply` fails with "title is not release-significant enough". Do not raise the title, which would release the wrong version. Once every lower layer has merged, merge `main` into the branch, keep that tip on a backup branch, and `git cherry-pick -S` the upper layer's own commits onto the same `main`. When `git diff` between the two tips is empty, push to the same branch with `--force-with-lease`: the pull request keeps its number and its place in the stack. Only when the branch is not yours to rewrite, open a new pull request and close the old one with a link.

When the lower branch gained commits the upper one never took, or `main` moved before the squash, the squash commit's tree differs from the lower branch's last tip and `-s ours` would lose changes. Compute the merge from the last lower commit the upper branch contains, so only the upper branch's own changes are replayed:

```bash
tree=$(git merge-tree --write-tree --merge-base=<that commit> origin/main HEAD)   # non-zero exit: resolve by hand
git diff --stat origin/main "$tree"                                              # must list only the upper branch's changes
git merge --no-commit --no-ff origin/main                                        # its conflicts are replaced by the next line
git read-tree -u --reset "$tree"
```

Then validate and commit the merge. Nothing is force-pushed.

## Order across independent stacks and pull requests

Stacks and standalone pull requests with no shared branch enter the queue in parallel. Same-scope changes collide on `README.md` generated blocks, so expect step 2 for whichever lands second.
