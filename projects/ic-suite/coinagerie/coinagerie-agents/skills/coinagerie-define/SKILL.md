---
name: coinagerie-define
description: "List, check, write, or compare coinagerie glossaries and define their words; act on a failed check; configure excluded words and families."
license: MIT
---

# Defining a codebase's words

Coinagerie lists the words a codebase uses, one headword each, and keeps a
glossary of them in step with the code. Collecting the words is automatic
bookkeeping; the work is defining the new ones. So the flow is two steps:

1. **Run coinagerie** to find the words that need a definition.
2. **Define each one well**: what it means in this codebase.

To judge the words and definitions a whole change added, use the
`coinagerie-review` skill.

## Step 1: find the words

Coinagerie reads names, never prose: identifiers (object keys, enum members,
and JSON or YAML keys included) plus folder and file names without their
extension. Comments, strings, and regular expressions contribute nothing.

Two commands: `measure` checks, writes, or prints the words the code uses now;
`compare` says how they differ between two git refs.

`measure` needs `--config <path>`, a configuration file relative to the working
directory. It is never searched for, and the folder it sits in is the one
scanned.

```bash
coinagerie measure --config coinagerie.config.ts                    # check: exit 1 on a missing or stale word
coinagerie measure --config coinagerie.config.ts --write            # add missing words bare, drop stale ones
coinagerie measure --config coinagerie.config.ts --format markdown  # print the words, definitions empty; or json
```

- `--check` is the default. It never combines with `--write` or `--format`.
  Checking and writing need a destination: an `outputs` entry in the
  configuration, or `--output-json` / `--output-markdown`.
- **missing**: the code uses a word the destination lacks. **stale**: the
  destination lists a word the code no longer uses.
- **A green check allows empty definitions.** It proves the words are listed,
  not defined, so a passing check is where defining starts.
- `--write` adds each missing word as an empty bullet, keeps every existing
  definition, and **deletes each stale word with its definition**. Read the
  stale list first (a rename is the case that loses text; see
  [failures](references/failures.md)), then check again.

For several folders at once, name them, with the path to the configuration
inside each. Add `--write` to rewrite them:

```bash
coinagerie measure packages/widgets packages/gadgets --project-configuration-path coinagerie.config.ts
```

It prints a JSON array of `directory`, `ok`, and `report`, a text naming the
missing and stale words, and exits 1 when any folder failed. The one-folder
flags, such as `--config` and `--format`, are refused here.

- Headwords are folded: plurals join their singular and inflections their
  lemma, so `settings` is listed as `set` and `configured` as `configure`.
  `configuration` and `configure` stay two words.

The gaps are the bare `- **word**:` bullets in markdown and the `""` values in
JSON:

```bash
grep -A1 -E '^- \*\*[^*]+\*\*:$' glossary.md   # a bare bullet followed by an indented line is defined
jq -r 'to_entries[] | select(.value == "") | .key' glossary.json
```

A failed check, a refused glossary, a rejected configuration, or a word that
should not be listed: see [failures](references/failures.md) and
[configuration](references/configuration.md).

## Compare two refs

```bash
coinagerie compare --project-configuration-path coinagerie.config.ts
```

It reports the words that differ between the point where the branch left its
base and the working tree, uncommitted files included. A
**project** is any folder holding a configuration at that path. It writes no
glossary and exits 0 whatever changed; with no change it prints
`No words changed.`

| Flag                       | Does                                                          |
| -------------------------- | ------------------------------------------------------------- |
| `--base <ref>`             | compares from where the branch left this ref                  |
| `--head <ref>`             | compares this ref instead of the working tree                 |
| `--output <file>`          | writes the report to a file, left empty when nothing changed  |
| `--maximum-characters <n>` | shortens the report to fit, saying how many words it left out |

Name directories after `compare` to look at those projects only. A word that
moved to a project you did not name then reads as deleted, so compare
everything when moves matter.

`--base` defaults to origin's default branch, else `main`; in the Nx target,
to `defaultBase` in `nx.json` first. A local branch wins over origin's of
that name, even a stale one: name `origin/main` to avoid that.

It needs a git repository with packages installed. Packages come from the
nearest `node_modules` at or above the working directory; Yarn Plug'n'Play is
not supported. Each side's heap is 30% of the memory there is, not counting what
other programs use: `NODE_OPTIONS=--max-old-space-size=<megabytes>` sets a
smaller one. Each ref is
measured with its own configuration, and both with the packages installed now.

### Reading the comparison

The report opens with counts, such as `1 moved · 1 redefined · 2 created
(1 undefined) · 1 deleted`, then a section for each kind that has words:

| Section       | Means                                                            | Shown as                                                                                           |
| ------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| **Moved**     | a word left one project and joined another                       | the route, `widgets` → `gadgets`; undefined ones first; before and after if the definition changed |
| **Redefined** | a project kept the word under another definition                 | before and after                                                                                   |
| **Created**   | a project gained a word it did not have                          | `(undefined)` ones first, the others with their definition                                         |
| **Deleted**   | a project's code no longer uses the word, and no other gained it | the word only, not its definition                                                                  |

- **undefined** means the project's glossaries, at the head or in the working
  tree, give the word no definition. Those are the ones to write.
- **also in** on a created word names other projects that already list it:
  read their definition before writing a new one.
- Definitions come from each project's glossaries. A glossary entry the code
  does not use is not a word, and a change of line wrapping is not a change.
- A project is followed to another folder when its name stayed, or when over
  half of its files moved there, and reports nothing by itself. Any other is
  one project deleted and one created.

## Step 2: define each word

A definition tells a reader who has never seen this code what the word means
**here**. The glossary exists because every reader would otherwise infer a
different meaning from usage, so a definition is the one reading the codebase
stands behind.

### What a definition holds

Up to three parts, in order, a sentence or two each:

1. **The meaning here.** What the thing is, does, holds, or decides in this
   codebase, concretely enough that a reader could point at it.
2. **Against everyday English.** Only when this codebase's use differs from the
   ordinary sense: say what the ordinary word suggests, then how this use
   departs. A word used in its ordinary sense gets part 1 alone, kept short; a
   contrast invented for the sake of the template misleads.
3. **Where it lives.** The code that defines it, by symbol and file
   (`HoldService` in `hold.service.ts`) or by folder. A name outlasts an edit;
   a line number does not. Name the definition's home, not every use.

**Never restate the word.** Remove the headword from the sentence: what remains
must still say something. "A hold is something that holds" fails; so does
defining by a synonym that is itself undefined.

```markdown
- **hold**: A reservation that keeps one copy aside for one patron until
  pickup. Everyday "hold" suggests a grip or a delay; here it is a record with
  an expiry, never an action. Created by `HoldService` in `hold.service.ts`;
  its lifetime is `HOLD_WINDOW` in `hold.constants.ts`.
```

### Procedure

1. **Pick the gaps.** Start with the words that carry domain meaning. Plain
   programming words (`index`, `value`) get one short sentence, or belong in
   `exclude.words` if they never mean anything specific here.
2. **Find the word's home.** Search for the headword **and its forms**: folded
   headwords may not appear literally, and identifiers contribute pieces
   (`CallGateService` contributes `gate`). Look for a type, class, constant,
   folder, or file named after it, then the docs beside that code and the tests
   that show it used.
3. **Write only what the code shows.** A wrong definition does more harm than a
   bare bullet, which is at least findable. When the code does not make the
   meaning clear, leave the bullet bare and say so in your report.
4. **Several meanings.** Define the dominant one and name the other in the same
   definition. A word that only completes a larger name (`service` in
   `HoldService`) is defined by how this codebase uses the suffix.
5. **Check the file still parses.** Run `measure` again. Definitions never change its
   verdict, but a parse failure shows up there.

### Formats

- **Markdown**: a block between `<!-- coinagerie:start -->` and
  `<!-- coinagerie:end -->`, one `- **word**: Definition.` bullet per word.
  Continue on following lines, each indented by at least one space; a line at
  the left margin inside the block is refused. A definition may start on the
  line after the bare bullet. A file with no anchors gets the block appended on
  the first write.
- **JSON**: a flat object sorted by word; the value is the definition string,
  with `\n` for a line break.
- **Leave the bold headword exactly as written**, except to follow a rename in
  the code. Editing it otherwise creates a new word, and the next `--write`
  deletes the old bullet with its definition.
- A word in two glossaries is defined where it is listed. Nothing copies a
  definition between destinations, and a word the parent glossary already holds
  is usually excluded from the child.

### Common mistakes

| Mistake                                        | Repair                                                     |
| ---------------------------------------------- | ---------------------------------------------------------- |
| restating the word                             | say what it is, does, or decides                           |
| the dictionary meaning of the English word     | give the meaning here, and the contrast only if it differs |
| explaining the implementation line by line     | state what it is for; point at the code for how            |
| a line number as the location                  | the symbol and file name                                   |
| a guess presented as fact                      | leave it bare until the code or its author says            |
| a line at the left margin in a long definition | indent every continuation line                             |
| excluding a word so `--check` passes           | decide the word; an excluded word loses its definition     |
