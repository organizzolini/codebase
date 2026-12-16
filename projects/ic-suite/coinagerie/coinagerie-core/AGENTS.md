# coinagerie-core

Coinagerie's analysis: tokenizing source files by language, then discovering, splitting, and folding what they hold into a sorted list of headwords. It depends on `@coinagerie/interface`, `@coinagerie/input`, and `@coinagerie/output`.

## Modules

- `run/` — The whole run: `RunService` collects a project's vocabulary and prints, checks, or writes it (`collect`), or does so for many projects in turn (`batch`), judging or rewriting through one private `judge`. It takes the working directory as an argument, returns the notices its host logs, and the verdict it reports. A user refusal never throws: `collect` returns it as an entry with `failed: true`, and `batch` as a verdict with `ok: false`. Only a tool fault throws. A refusal a host raises before any run starts (`--project-configuration-path` missing on `batch`) stays with the host.
- `languages/` — Picks the tokenizer for a file by extension (`LanguagesService`).
  - `modules/` — One tokenizer per language (`CssService`, `HclService`, `JsonService`, `PythonService`, `ShellService`, `SqlService`, `TomlService`, `TypescriptService`, `YamlService`), and the shared lexical `scanner`.
- `vocabulary/` — The coinagerie pipeline: from a configuration to the sorted words the code uses (`VocabularyService`).
  - `modules/` — `discovery` lists the files a run scans, `folding` folds a word's surface forms into one headword, and `words` splits names into the words a glossary lists.
