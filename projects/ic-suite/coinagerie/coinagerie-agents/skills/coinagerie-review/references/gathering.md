# Gathering the changed words

## Several projects

Run the update once per touched folder, each with its own configuration:

```bash
coinagerie --config packages/widgets/coinagerie.config.ts --write
coinagerie --config packages/gadgets/coinagerie.config.ts --write
```

or judge many folders in one process without reading output by hand:

```bash
coinagerie batch packages/widgets packages/gadgets --project-configuration-path coinagerie.config.ts
```

`batch` prints a JSON array of `directory`, `ok`, and `report`, where the report
names each destination's `missing` and `stale` words. It finds out of-step
glossaries; it does not show definitions.

## A branch that never rewrote its glossary

If the glossary diff is empty but the change added names, the glossary was not
written. Run `--write`, diff again, and keep the result or revert it as the
review calls for. A bare run with `--format json` shows the code's words
without touching any file.

## What each diff line means

| Line                              | Meaning                                                |
| --------------------------------- | ------------------------------------------------------ |
| added `- **word**:` (bare)        | new word, undefined: a follow-up unless it is plain    |
| added bullet with indented prose  | new word with a definition: review the prose           |
| removed bullet with a definition  | a word left the code with its text: rename or removal? |
| edited prose under a kept word    | the change redefined it: read it as a definition       |

Paired lines with the same prose under a different headword are a rename done
right; a removed bullet with no matching added one is the lost-definition case.
