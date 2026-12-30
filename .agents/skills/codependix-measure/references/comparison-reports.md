# Comparing a branch

```bash
codependix compare --config <path> --base origin/main
nx run <project>:codependix-compare --base=origin/main --output-style=static
```

`--base` is compared at the point where the branch left it. It defaults to
origin's default branch, else `main`; in the Nx target, to `defaultBase` in
`nx.json` first. A local branch wins over origin's of that name, even a stale
one: name `origin/main` to avoid that. A shallow clone may share no commit with it: fetch more
history, or name a ref that does.

Packages come from the nearest `node_modules` at or above the working directory;
Yarn Plug'n'Play is not supported. Each side's heap is 30% of the memory there
is, not counting what other programs use:
`NODE_OPTIONS=--max-old-space-size=<megabytes>` sets a smaller one.

| Flag                       | Meaning                                                  |
| -------------------------- | -------------------------------------------------------- |
| `--head <ref>`             | Compared instead of the working tree                     |
| `--projects`, `--tags`     | Compare only the selected projects, as for `measure`     |
| `--maximum-characters <n>` | Leave whole rows out to fit, saying how many             |
| `--output <file>`          | Write the markdown to a file, empty when nothing changed |

The Nx target takes `--base`, `--head`, `--maximumCharacters`, and `--output`,
and compares its own project. The target of the project holding the workspace
configuration compares every project the branch affects or deleted, and refuses
a `--head` that is not checked out.

Both sides are measured under the after side's configuration, with the packages
installed now. A file git sees as renamed is followed, so moving it shows none
of its imports. A project is followed when its name stayed, or when over half of
its files moved to one folder; any other is one deleted and one created.

## Reading the report

The counts come first: dependencies added and removed (and how many of them
test files make), then cycles new, changed, and gone. Then, in order:

- **Cycles.** A cycle is a set of nodes that all reach one another. Sets sharing
  two or more members are one **changed** cycle, listed with what it is now and
  what joined or left. **New** and **Gone** have no such match on the other side.
  Look here first.
- **Nx project dependencies.** One line per project that gained or lost one.
- **One section per project**, holding its NestJS modules, then its file
  imports. Each line names one importer and everything it gained and lost.

Within a section:

- A module of that project is named alone; one of another project carries it, as
  `ConfigurationModule (input)`. Two modules of one name carry their file.
- Files are named from the project's root, and imported files by the shortest
  ending no other file of the project shares.
- Imports made by test files are only counted, last in the section. Projects
  where nothing else changed share one closing line,
  `Only test imports changed: a (3), b (1)`.
- A new or deleted project's file imports are one count.
- A long line becomes a nested list, and a long list is folded: open it before
  saying something is absent.

A renamed module class reads as one module removed and another added.
