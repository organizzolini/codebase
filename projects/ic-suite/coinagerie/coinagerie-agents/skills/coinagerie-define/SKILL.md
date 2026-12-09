---
name: coinagerie-define
description: "List, check, or write a coinagerie glossary and define its words; act on a failed check; configure excluded words and families."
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

`--config <path>` is required on every run and names the configuration file,
relative to the working directory. A run scans the folder the file sits in.

```bash
coinagerie --config coinagerie.config.ts            # print the code's words, definitions empty
coinagerie --config coinagerie.config.ts --check    # read-only: exits 1 on a missing or stale word
coinagerie --config coinagerie.config.ts --write    # add missing words bare, drop stale ones
coinagerie batch <directories...> --project-configuration-path coinagerie.config.ts [--write]
```

- `--check` and `--write` never combine, and each needs a destination: an
  `outputs` entry in the configuration, or `--output-json` / `--output-markdown`.
- **missing**: the code uses a word the destination lacks. **stale**: the
  destination lists a word the code no longer uses.
- **A green check allows empty definitions.** It proves the words are listed,
  not defined, so a passing check is where defining starts.
- `--write` adds each missing word as an empty bullet, keeps every existing
  definition, and **deletes each stale word with its definition**. Read the
  stale list first (a rename is the case that loses text; see
  [failures](references/failures.md)), then re-run `--check`.
- `batch` judges many folders in one process and prints a JSON array of
  `directory`, `ok`, and a `report` of `missing` and `stale`.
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
5. **Check the file still parses.** Run `--check`. Definitions never change its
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
