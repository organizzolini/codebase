# Comparing a branch

```bash
npx @callidescope/cli compare --config callidescope.config.ts --base origin/main
```

| Flag                       | Meaning                                                       |
| -------------------------- | ------------------------------------------------------------- |
| `--base <ref>`             | Where the branch left this ref. Its default is below          |
| `--head <ref>`             | Compared instead of the working tree                          |
| `-d, --directories`        | Comma-separated project directories. Every project if omitted |
| `--maximum-characters <n>` | Leaves items out to fit, and says how many                    |
| `--output [file]`          | Writes the report to a file, empty when nothing changed       |

To compare one commit, give it and its parent: `--base <sha>^ --head <sha>`.

`--base` defaults to origin's default branch, else `main`; in the Nx target,
to `defaultBase` in `nx.json` first. A local branch wins over origin's of
that name, even a stale one: name `origin/main` to avoid that.

It needs a git repository with installed packages. Packages come from the
nearest `node_modules` at or above the working directory; Yarn Plug'n'Play is
not supported. Each side's heap is 30% of the memory there is, not counting what
other programs use: `NODE_OPTIONS=--max-old-space-size=<megabytes>` sets a
smaller one. Comparing every
project of a large workspace takes much memory and time: name directories while
working. `share no commit` in a shallow clone means fetching history (`git fetch
--unshallow`) or naming a ref that has it.

The Nx `callidescope-compare` target takes `base`, `head`, `output`, and
`maximumCharacters`. On the project holding the workspace configuration it
covers every project the branch affects or deletes.

## Reading the report

A stack is named by its **entry point**, the function it starts at, and exists
when that function calls something. **Depth** counts the functions on its
longest chain, **breadth** the functions one calls directly. `at least 13` is a
floor: a call on the path could not be followed.

**Created and deleted** are stacks only one side has. The note
`existed, made no call before` or `still there, makes no call now` means the
function is on both sides.

**The header** counts stacks `created` and `deleted`; rows `deeper` and
`shallower`, adding `(n entry points)` when they moved another number of them;
callables `wider` and `narrower`; and functions `now` or `no longer` entry
points.

**Depth and breadth** has a row for each callable that is wider or narrower, or
that caused a stack's depth to move. An empty Depth cell means its depth did not
change; an empty Breadth cell, that its breadth did not, or that its project was
not one compared. A new or removed callable gets no row: one that is no entry
point shows only as a frame of a stack. The last column, **Entry points
affected**:

| It says                              | Meaning                                                           |
| ------------------------------------ | ----------------------------------------------------------------- |
| names, or `itself`                   | This callable is the cause: those stacks moved because of it      |
| `counted under X`                    | It moved with X's stack. Read X's row; this is not a second cause |
| `none: depth unchanged`              | Only its breadth moved                                            |
| `none: no stack moved because of it` | Its depth moved, but no entry point's depth followed              |

**The cause** is the last callable on the deeper path, present on both sides,
whose own depth moved: start a review there.

**Stacks, entry point first** shows the chains that are new or deeper, bold
marking what changed. A chain that is the tail of a longer one is not repeated,
and names separated by commas are entry points sharing the rest of the line.
A line opening `` in `project`: `` starts in that project: the section it sits
under is another's, or the entry point's name is in more than one.

**Only started or stopped being an entry point** lists functions on both sides
whose role alone changed: `now` or `no longer`. No code was added or removed
under those names, so expect a long list when the entry-point rules change.

**Entry points not found**, **Ambiguous**, and **Invalid** name declared
addresses that resolve to no single function, and on which side.

```text
**Call stacks:** 1 created · 2 deeper (3 entry points) · 2 wider

| Callable                   | Depth | Breadth | Entry points affected             |
| -------------------------- | ----- | ------- | --------------------------------- |
| FooService.read            | 2 → 4 | 1 → 3   | 3 entry points                    |
| FooService.parse           | 1 → 3 | 1 → 2   | counted under FooService.read     |

- FooCommand.run, BarCommand.run → FooService.read → FooService.parse → parseLine
```

After reading, judge the new or deeper stacks with the `callidescope-review`
skill.
