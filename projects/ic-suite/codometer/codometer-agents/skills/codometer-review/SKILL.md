---
name: codometer-review
description: "Review a change by what codometer says it added, by kind. Use when reviewing a branch or PR, or asking whether new code is necessary."
license: MIT
---

# Reviewing a change with codometer

A limit gate answers "did a number pass a ceiling?". This skill answers the
question no gate can: **what kind of code did this change add, and does that mix
make sense for what it set out to do?** Passing is not the bar. A change can sit
under every limit and still add forty interfaces, no behavior, and no tests.

The judgment is yours. Codometer supplies the numbers, and this skill says how to
read them. It never replaces the gate: run `codometer-measure` for that, which
also covers a breach. Related views of the same change live in
`callidescope-review` (call stacks), `coinagerie-review` (new words), and
`codependix-review` (dependency edges). A finding that shows in two views is
stronger than one that shows in one.

## Get the comparison

Ask codometer what the branch did, from the repository root:

```bash
codometer compare --base main --config codometer.config.ts
```

`--config` is required, and `--base` defaults to origin's default branch, else
`main`. On a stacked branch, give its parent branch as `--base`. It needs no
build and writes nothing. Both sides use the packages installed now, so on a
branch that changes dependencies the base is measured against the new versions.

Read **Problems** first, when there is one: breached limits, and what could not
be read or measured. A file it says could not be parsed may have no row and is
not under "Also changed", so read it in the diff. Then the table says which
items were created, updated, deleted and moved; "Also changed" names files with
no row; "Bundle sizes" shows what builds changed, given `--baseline`; and "All
metrics" folds away the source metrics that changed. That is what happened, not
whether it should have: take each created item and grown metric, and judge below
whether the change needed it.

The command needs a configuration that declares `changes`; one that only
measures a project is refused. If the repository has none, do not add one just
to review: use the method below. Use it too when you want one metric on both
sides.

### Metric by metric

Measure each project the change touched, from its own folder, at both refs. A
project with no configuration of its own is covered by the root's: measure the
repository root for it, as the block does. **Pass no `--output-*` flag**: a
report written into the tree is noise in the diff, and some linters read it. The
base goes in a throwaway git worktree, so both sides are measured on one Node
runtime:

```bash
(
  set -e
  project=packages/widgets base=$(mktemp -d) out=$(mktemp -d)
  [ -f "$project/codometer.config.ts" ] || project=.
  git worktree add --detach "$base" "$(git merge-base main HEAD)"
  trap 'git worktree remove --force "$base"' EXIT
  echo '{"targets":[]}' > "$out/before.json"
  if [ -d "$base/$project" ]; then
    (cd "$base/$project" && codometer --config codometer.config.ts --format json) > "$out/before.json"
  fi
  (cd "$project" && codometer --config codometer.config.ts --format json) > "$out/after.json"
  for side in before after; do
    jq -S '[.targets[].metrics[] | {(.name): .value}] | add' "$out/$side.json" > "$out/$side.flat.json"
  done
  diff "$out/before.flat.json" "$out/after.flat.json"
)
```

It stops at the first failure, and `diff` exits `1` when the sides differ. A
project the branch adds has no before, so its `before` is `null`. A worktree has
no installed dependencies, so install them there first if the configuration
imports any. The metric `name` is stable across runs and is the join key. A
metric present before and absent now was removed, which is worth saying.

## Read by kind, not by total

"+420 lines" says almost nothing. Take each kind of addition and ask whether the
change's stated purpose required it. Metric paths are `typescript.<name>` for
interfaces, enums, decorators, doc comments, and generic declarations,
`javascript.<name>` for classes, functions, methods, constants, imports, exports,
external packages, and test files, and `custom.<label>` for counters the
configuration declares, such as static methods. `references/kinds-and-ratios.md`
holds the full healthy-versus-suspicious table. The headlines:

- **Interfaces and types** grew with no matching behavior: shapes, not substance.
- **Classes or services** grew beside an unchanged one doing nearly the same job.
- **Decorators or generics** grew with nothing new using them.
- **Static methods** grew where a dependency is being hidden behind `static`.
- **Doc comments** grew while code stood still: prose standing in for clear names.
- **External packages** grew for a few lines the standard library already offers.
- **Files and folders** grew as many tiny files, or a folder holding one file.
- **Tests** did not move with source, or moved enormously for tiny source.
- **Compiled size** grew from code that only tests use.

## Ratios worth a glance

Compare each to the project's own history, never to a universal target.

- **Behavior to contract**: classes and functions against interfaces and types.
- **Source to test**: source files against test files.
- **Public to private**: exports and doc comments against internal declarations.
- **Dependencies per line**: external packages added against lines added.

## Headroom and comment budgets

The change section holds neither. Run
`codometer --config codometer.config.ts --format json` in each touched project,
and at the root for one with no configuration of its own.

A limit that held is written out exactly like one that did not, so the report
shows how much room is left. A metric that used most of its remaining room in one
change is worth a sentence even when green. Never suggest raising the limit.

A `custom.<label>` metric for a comment budget carries `instances` naming each
over-budget block's file and line. Each is a place where prose is standing in for
structure: a long explanation of code that should have been named or split. A
`tree` selector's instances name directories instead; read a breadth breach as a
folder whose parts belong under the unit that uses them. A project's own
`maximumBreadth` that was raised, rather than lowered or left, is a finding.

## Questions to ask

1. Is every kind that grew something the change's purpose required?
2. Is anything duplicated: new code beside code that does nearly the same thing?
3. Are the new interfaces and generics real boundaries, or one-use wrappers?
4. Did tests move with the code?
5. Did anything get removed? Good changes often shrink one kind as another grows.
   A pure addition to a mature project deserves more suspicion than a swap.
6. Which limits lost most of their headroom, and was that intended?

## Caveats

- **Compressed sizes depend on the Node runtime's bundled zlib.** A size delta
  with no source change is the runtime, not the change. Compare byte sizes only
  across runs on one runtime.
- **Fixtures, generated files, and vendored code inflate counts.** Say so rather
  than flagging them, and never "fix" one by editing generated output.
- **A new file count alone proves nothing.** Eight small files for a real module
  are fine; the mix is what matters.
- **A source-only run has no sizes.** `--check limits` and a bare run measure the
  source tree. Compiled-input metrics exist only where the build was present.
- **A metric that moved because a configuration changed** is a different review:
  loosening a limit or an exclusion in the same change is itself a finding.

## Report

Keep it short and ranked: three findings that matter beat thirty nits. Quote the
numbers instead of pointing at them, mark each finding as a **refactor**, a
**question**, or **fine as is**, and say plainly which views you could not gather.
`references/kinds-and-ratios.md` has the shape and three worked examples.
