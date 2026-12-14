# coinagerie-core

Coinagerie's analysis: tokenizing source files by language, then discovering, splitting, and folding what they hold into a sorted list of headwords. It depends on `@coinagerie/input`.

## Modules

- `languages/` — Picks the tokenizer for a file by extension (`LanguagesService`).
  - `modules/` — One tokenizer and keyword list per language (`CssService`, `HclService`, `JsonService`, `PythonService`, `ShellService`, `SqlService`, `TomlService`, `TypescriptService`, `YamlService`), and the shared lexical `scanner`.
- `vocabulary/` — The coinagerie pipeline: from a configuration to the sorted words the code uses (`VocabularyService`).
  - `modules/` — `discovery` lists the files a run scans, `folding` folds a word's surface forms into one headword, and `words` splits names into the words a glossary lists.
