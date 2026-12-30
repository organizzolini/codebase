# Acting on a failed coinagerie check

Read which kind of failure occurred before reaching for the configuration.

| Logged as                                    | Kind                                 | Fix                                                          |
| -------------------------------------------- | ------------------------------------ | ------------------------------------------------------------ |
| `Found a glossary out of step with the code` | missing and stale words              | the sections below                                           |
| `Refused a glossary it cannot parse`         | a malformed destination              | fix the line the error names                                 |
| `Rejected the configuration`                 | a configuration fault                | see [configuration](configuration.md)                        |
| `Rejected the command line`                  | a flag missing or unusable           | add the `--config` it asks for, or drop the conflicting flag |
| `Found no glossary destination to check`     | no `outputs` and no destination flag | add a destination                                            |
| `Failed to compare the vocabulary`           | `compare` could not run              | see [a comparison that fails](#a-comparison-that-fails)      |

## Missing words

Decide each named word, one at a time:

| The word is...                                     | Response                                                |
| -------------------------------------------------- | ------------------------------------------------------- |
| a real term of the codebase                        | `--write` adds it bare, then define it                  |
| a language keyword or boilerplate, same everywhere | an `exclude.words` entry, with that reason              |
| a headword nobody wrote (`set` from `settings`)    | a `fold` entry mapping it to the word people mean       |
| a singular trimmed as plural (`pisces` losing `s`) | an `unfolded` entry naming the word as written          |
| an accident: a typo, a throwaway name              | rename it in the code                                   |
| from files that are not the codebase's own words   | an `exclude.paths` glob for generated or vendored files |

Search the code for the word **and its forms** (plural, `-ing`, `-ed`, the
pieces of camelCase names): folding means the headword may not appear
literally. Define each word that carries meaning in the same change that adds
it.

## Stale words

`--write` deletes a stale word **with its definition**. Ask why it went stale:

- **Renamed.** The definition belongs to the new word. Before any write, edit
  the old bullet's bold headword to the new word by hand; the check then passes
  without a write. After a write already deleted it, recover the text from the
  glossary's version history.
- **Removed on purpose, or newly excluded.** Write; the deletion is the intent.
- **The scan moved, not the code.** Dozens of stale words after a change to
  `include`, `exclude.paths`, a checkout, or a missing build step mean the
  scanned set shrank. Restore the scan and check again: a write here deletes
  every definition the shrunken scan no longer sees. A scan that finds no file
  at all is refused instead, naming the `include`, and writes nothing.

Read the stale list before every write; after it, check again.

## A glossary it cannot parse

Nothing was written. Causes: a line in the block that is neither a bullet nor
indented continuation, a word listed twice, no space after the colon, a
missing, doubled, or reversed anchor, invalid JSON, or a non-string value. Fix
the named line by hand and every definition around it survives. Deleting the
block or file makes the next write start with every definition empty.

## A comparison that fails

The `reason` says which of these it is.

| Reason says                                   | Fix                                                        |
| --------------------------------------------- | ---------------------------------------------------------- |
| `has no node_modules`                         | install the packages first                                 |
| `is not inside a git repository`              | run it inside the repository                               |
| `names no commit of this repository`          | fetch the ref, or pass a `--base` or `--head` you have     |
| `share no commit`                             | a shallow clone: `git fetch --unshallow`                   |
| `neither side holds a project with <path>`    | correct `--project-configuration-path`                     |
| `neither side holds a project at <folder>`    | correct the folder named                                   |
| `could not be measured`                       | see the two sides, below                                   |
| `exited <code>`                               | fix what it printed, on the side it names, as below        |
| `was killed by <signal>`                      | likely out of memory: free some, or name fewer directories |
| `--output is in a folder that does not exist` | create the folder first                                    |
| `--maximum-characters takes a whole number`   | pass a whole number above zero                             |
| `is too small to hold any of the report`      | raise `--maximum-characters`                               |

The reason names the side that failed:

- **the side after** is the working tree, or `--head`. Fix the configuration or
  glossary it names there; with `--head`, commit the fix on that ref.
- **the side before the branch** is the commit the branch left. No edit in your
  branch changes it. Get the fix onto the base branch and merge it into yours,
  pass another `--base`, or install what that side needs: it is measured with
  the packages installed now.

## Disagreement between machines

- **Passes locally, fails in CI.** The scanned sets differ: a generated or
  build folder present in one and ignored in the other, an uncommitted glossary
  or configuration, or a different working directory. Run
  `coinagerie measure --config <path> --format json` in both and compare.
- **A cached pass survives an edit.** A file the configuration reads from
  elsewhere, such as a parent glossary, must be declared an input of the check.
- **A word reappears as missing after a parent glossary changed.** A child
  whose `exclude.words` reads the parent's words lists everything the parent
  drops. Move the definition down deliberately, or restore the parent's entry.

## Impulses to turn into decisions

| Impulse                                            | Instead                                                       |
| -------------------------------------------------- | ------------------------------------------------------------- |
| exclude every missing word so the check goes green | decide each word above; an excluded word loses its definition |
| widen `exclude.paths` until nothing is missing     | exclude only files that are not the codebase's own words      |
| run `--write` and move on                          | read the stale list; edit each renamed headword first         |
| delete the block and regenerate                    | fix the line the error names                                  |
| call a passing check finished                      | a green check allows empty definitions; define what you added |
