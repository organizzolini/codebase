---
name: coinagerie-review
description: "Review a change by the glossary words it adds: define, reuse, or fix them. Use when reviewing a branch or PR."
license: MIT
---

# Reviewing a change by its new words

`coinagerie measure` is deterministic: it says the glossary is in step with the
code. It cannot say whether the words the change introduced are the right ones. This
skill is the semantic counterpart. If a change added words, each should be a
well-defined concept, or give way to a word the codebase already has.

A passing `measure` allows empty definitions, so it is where this review
starts, never where it ends. The `coinagerie-define` skill owns the
mechanics: running the tool, writing definitions, failures, and configuration.
Other toolchains have their own review skills (`callidescope-review`,
`codometer-review`, `codependix-review`); a finding seen in two views outranks
one seen in one.

## Get the changed words

```bash
coinagerie compare --project-configuration-path coinagerie.config.ts --base <ref>
```

It compares every folder holding a configuration at that path, from where the
branch left `<ref>` (`main` by default) to the working tree, and writes no
glossary. No `--write` is needed to see new words. Compare every project, not
only the touched ones, or a moved word reads as deleted. The
`coinagerie-define` skill covers the flags and failures.

| Section                  | Review it as                                                       |
| ------------------------ | ------------------------------------------------------------------ |
| **Created**, `undefined` | a new word nobody defined: sort it below                           |
| **Created**, defined     | a new word: sort it, then read its definition                      |
| `also in ...`            | another project already lists the word: reuse that meaning         |
| **Moved**                | does the word belong there, and did its definition survive?        |
| **Redefined**            | read the new text as a definition; is the change true of the code? |
| **Deleted**              | a removal, or a rename that lost its text?                         |

## Sort each created word

| Bin                             | How to tell                                                         | Action                                                                              |
| ------------------------------- | ------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| **Defined concept**             | Names a thing this codebase owns, with a home (type, folder, const) | Define it with `coinagerie-define`, in the same commit as the code                  |
| **Synonym of an existing word** | A glossary in scope (this folder's or a parent's) already says this | Change the code to the existing word, then `measure --write` drops the stale bullet |
| **Plain programming word**      | `index`, `value`, `item`: no specific meaning here                  | One short sentence, or an `exclude.words` entry if the owner agrees                 |
| **Accident**                    | A typo, an abbreviation (`cfg`), or a lemmatizer artifact           | Fix the spelling or write the word out                                              |

Headwords are folded: `settings` is listed as `set`, a plural as its singular,
`configured` as `configure`. Search identifiers for the stem before calling a
word invented, and search inside camelCase names (`CallGateService` gives
`gate`).

## Read the set, not only the words

- **One or two new words** is ordinary: bin each.
- **Many new words in one folder** means an invented subdomain. If they only
  make sense together, define them together, and tell the user a vocabulary
  arrived. If most are synonyms, the change did not read the codebase.
- **Near-spellings of one idea** (`config`/`configuration`, `meander`/
  `meandering`) are two names for one thing. Pick one.
- **A concept another glossary already defines**, re-coined here. Reuse the
  original or lift the definition where both can see it.
- **A deleted word** that was really a rename. `measure --write` deletes a
  stale word with its definition, and the comparison shows only the word. Read
  the old glossary (`git show <ref>:<glossary>`, with the commit the branch
  left), and put the text on the new word.

## Read the definitions the change wrote

Each should say what the thing is, does, or decides **here**; never restate its
word; and name its home by symbol and file, never a line number. Explaining the
implementation line by line is describing the wrong thing. A bare bullet is
acceptable only for a plain programming word; otherwise it is a follow-up the
report must name.

## Never

- Add to `exclude.words` or `fold` just to make a word vanish: that hides the
  smell, and an excluded word loses its definition on the next write.
- Widen `exclude.paths` until nothing is new.
- Call a branch reviewed because `measure` passes.

## Report

Rank: (1) words that signal a subdomain or re-coined concept, (2) a lost
definition, (3) synonyms, (4) bare bullets and weak definitions, (5) accidents.
Mark each **rename**, **definition**, or **question**; questions go to the user.
Quote evidence, and state anything you could not compare. See
`references/report.md` for the shape and `references/examples.md` for two
worked reviews.
